package app.streamclipper

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.view.View
import android.view.WindowInsets
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import app.streamclipper.core.Style
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileInputStream
import java.io.IOException
import java.util.concurrent.Executors
import kotlin.math.min
import org.json.JSONObject

/** Shows the app's page and passes its wishes on to the engine. */
class MainActivity : Activity() {
    private val worker = Executors.newSingleThreadExecutor(); private val main = Handler(Looper.getMainLooper())
    private lateinit var root: FrameLayout; private lateinit var web: WebView; private var signIn: LinearLayout? = null; private var signInWeb: WebView? = null
    private var shared: String? = null; private var picked: Uri? = null; @Volatile private var visible = false; private var lost = false; private var falls = 0; @Volatile private var queued = false

    private val news = { WorkService.refresh(visible); push() }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state); Engine.open(this); shared = linkIn(intent)
        root = FrameLayout(this).apply { setBackgroundColor(getColor(R.color.coral)); setOnApplyWindowInsetsListener(::clear) }; setContentView(root); show()
        Engine.changed = news
    }

    @SuppressLint("SetJavaScriptEnabled") private fun show() {
        web = WebView(this).apply { settings.javaScriptEnabled = true; settings.domStorageEnabled = true; settings.allowFileAccess = false; settings.allowContentAccess = false; settings.mediaPlaybackRequiresUserGesture = false
            addJavascriptInterface(Bridge(), "ClipperApp"); webViewClient = Pages(); loadUrl("https://$HOST/site/index.html") }
        root.addView(web, 0)
    }

    private fun revive() { if (lost && visible && !isDestroyed) { lost = false; show() } }

    private fun clear(v: View, w: WindowInsets): WindowInsets {
        if (Build.VERSION.SDK_INT >= 30) { val i = w.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime()); v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED }
        @Suppress("DEPRECATION") run { v.setPadding(w.systemWindowInsetLeft, w.systemWindowInsetTop, w.systemWindowInsetRight, w.systemWindowInsetBottom); return w.consumeSystemWindowInsets() }
    }

    /** Sends the page the latest state, a few times a second at most. */
    private fun push() { if (queued) return; queued = true; main.postDelayed({ queued = false; if (visible) script("show(${Engine.state()})") }, 180) }
    private fun script(js: String) = runOnUiThread { if (!isDestroyed && !lost) web.evaluateJavascript(js, null) }

    override fun onStart() { super.onStart(); visible = true; revive(); push() }
    override fun onStop() { visible = false; super.onStop() }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); linkIn(i)?.let { script("link(${JSONObject.quote(it)})") } }
    override fun onDestroy() { if (Engine.changed === news) Engine.changed = { WorkService.refresh(false) }; worker.shutdownNow(); if (!lost) web.destroy(); super.onDestroy() }
    private fun linkIn(i: Intent?) = if (i?.action != Intent.ACTION_SEND) null else Regex("https?://\\S+").find(i.getStringExtra(Intent.EXTRA_TEXT) ?: "")?.value
    private fun open(i: Intent) { try { startActivity(i) } catch (_: RuntimeException) { /* no app can open it */ } }

    // ------------------------------------------------------------ the page and its files

    private inner class Pages : WebViewClient() {
        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            if (request.url.host != HOST) return null
            val path = request.url.path.orEmpty().trim('/')
            return try {
                val parts = path.split('/')
                val i = when {
                    ".." in path -> throw IOException("no")
                    parts[0] == "clip" && parts.size == 3 -> Engine.find(parts[1])?.let { FileInputStream(if (parts[2] == "video.mp4") it.video else it.thumb) } ?: throw IOException("no clip")
                    parts[0] == "site" || parts[0] == "fonts" -> assets.open(path)
                    else -> throw IOException("no")
                }
                WebResourceResponse(TYPES[path.substringAfterLast('.')] ?: "application/octet-stream", if (path.endsWith("html") || path.endsWith("js")) "utf-8" else null, 200, "OK", mapOf("Cache-Control" to "no-store"), i)
            } catch (e: IOException) { WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, ByteArrayInputStream(ByteArray(0))) }
        }
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (request.url.host == HOST) return false
            open(Intent(Intent.ACTION_VIEW, request.url)); return true            // never show other sites next to the bridge
        }
        override fun onPageFinished(view: WebView, url: String) { push(); shared?.let { script("link(${JSONObject.quote(it)})") }; shared = null }
        /** Android may close the page to save memory, or it may crash. The engine carries on, and the page returns when someone looks. */
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean { if (!lost) { lost = true; root.removeView(web); web.destroy(); main.postDelayed(::revive, 500L * min(20, ++falls)) }; return true }
    }

    // ------------------------------------------------------------ what the page can ask for

    private inner class Bridge {
        @JavascriptInterface fun call(what: String, json: String) {
            val j = JSONObject(json)
            when (what) {
                "pick" -> runOnUiThread { try { startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("video/*"), 1) } catch (_: RuntimeException) { toast("This phone has no file picker.") } }
                "signIn" -> runOnUiThread(::openSignIn)
                "signOut" -> runOnUiThread { CookieManager.getInstance().removeAllCookies(null); CookieManager.getInstance().flush(); push() }
                else -> worker.execute { try { act(what, j) } catch (e: Exception) { android.util.Log.w(TAG, what, e); toast(Tools.explain(this@MainActivity, e)) } }
            }
        }
    }
    private fun toast(text: String) = script("toast(${JSONObject.quote(text)})")

    private fun act(what: String, j: JSONObject) { when (what) {
        "make" -> {
            val link = j.optString("link").trim().ifEmpty { null }; val file = if (link == null) picked else null; if (link == null && file == null) { toast("Paste a link or choose a video first."); return }
            val style = j.optString("style", "POP"); val reader = Speech.Reader.entries.firstOrNull { it.name == j.optString("reader") } ?: Speech(this).suggested()
            if (Engine.start(Request(link, file, j.optInt("count", 3).coerceIn(1, 10), j.optDouble("length", 30.0).coerceIn(10.0, 90.0), j.optString("headline").trim(), style != "NONE", if (style == "NONE") Style.POP else Style.valueOf(style), j.optBoolean("tighten", true), reader))) working()
        }
        "cancel" -> Engine.cancel()
        "forget" -> Engine.forget()
        "remove" -> Engine.remove(j.getString("id"))
        "edit" -> if (Engine.edit(j.getString("id"), j)) working()
        "save" -> { val k = Engine.find(j.getString("id")) ?: return; Engine.saved(k.id, gallery(k).toString()); toast("Saved to your gallery, in Movies / Stream Clipper.") }
        "share" -> { val k = Engine.find(j.getString("id")) ?: return; val u = gallery(k); Engine.saved(k.id, u.toString())
            runOnUiThread { open(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Share clip")) } }
    } }

    private fun working() = runOnUiThread {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 2)
        WorkService.start(this)
    }

    /** A notification from before the person said yes was never shown. */
    override fun onRequestPermissionsResult(request: Int, names: Array<out String>, answers: IntArray) = WorkService.refresh(visible, atOnce = true)

    /** Copies a clip to the phone's gallery, unless it is there already. */
    private fun gallery(k: Clip): Uri {
        if (k.saved && k.place.isNotEmpty()) runCatching { Uri.parse(k.place).also { contentResolver.openFileDescriptor(it, "r")!!.close() } }.onSuccess { return it }
        val name = (k.headline.ifEmpty { k.title }).replace(Regex("[^\\p{L}\\p{N} ]+"), "").trim().take(50).ifEmpty { "Clip" } + " ${k.id.substringAfter('-')}-${k.version}"
        val v = ContentValues().apply { put(MediaStore.Video.Media.DISPLAY_NAME, "$name.mp4"); put(MediaStore.Video.Media.MIME_TYPE, "video/mp4"); put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Stream Clipper"); put(MediaStore.Video.Media.IS_PENDING, 1) }
        val u = contentResolver.insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v) ?: throw IOException("The gallery did not accept the clip.")
        try { contentResolver.openOutputStream(u)!!.use { o -> k.video.inputStream().use { it.copyTo(o, 1 shl 16) } } } catch (e: Exception) { contentResolver.delete(u, null, null); throw e }
        contentResolver.update(u, ContentValues().apply { put(MediaStore.Video.Media.IS_PENDING, 0) }, null, null); return u
    }

    @Deprecated("Deprecated in Java") override fun onActivityResult(request: Int, result: Int, data: Intent?) {
        val u = data?.data ?: return; if (request != 1 || result != RESULT_OK) return
        picked = u; val name = contentResolver.query(u, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } ?: "Your video"; script("picked(${JSONObject.quote(name)})")
    }

    // ------------------------------------------------------------ signing in to YouTube

    /** Google's own sign-in page, in a separate view that has no access to this app's bridge. */
    @SuppressLint("SetJavaScriptEnabled") private fun openSignIn() {
        if (signIn != null) closeSignIn()
        val pad = (12 * resources.displayMetrics.density).toInt()
        val where = TextView(this).apply { textSize = 16f; setTextColor(0xFF21110E.toInt()); setPadding(pad, pad, pad, pad); isSingleLine = true }
        val bar = LinearLayout(this).apply { gravity = android.view.Gravity.CENTER_VERTICAL; addView(where, LinearLayout.LayoutParams(0, -2, 1f)); addView(Button(context).apply { text = "Close"; setOnClickListener { closeSignIn() } }) }
        val page = WebView(this).apply { settings.javaScriptEnabled = true; settings.domStorageEnabled = true; settings.allowFileAccess = false; settings.allowContentAccess = false
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = request.url.scheme != "https"       // stay here, and never open other apps
                override fun onPageStarted(view: WebView, url: String, icon: Bitmap?) { where.text = Uri.parse(url).host }
                override fun onPageFinished(view: WebView, url: String) { if (Cookies.isYouTube(url) && Tools.signedIn()) view.post(::closeSignIn) }
                override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean { closeSignIn(); return true }
            } }
        signInWeb = page; signIn = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(getColor(R.color.coral)); addView(bar); addView(page, LinearLayout.LayoutParams(-1, 0, 1f)) }
        root.addView(signIn); page.loadUrl(SIGN_IN)
    }
    private fun closeSignIn() {
        val s = signIn ?: return; root.removeView(s); signInWeb?.destroy(); signIn = null; signInWeb = null; CookieManager.getInstance().flush()
        script("signedIn(${Tools.signedIn()})"); push()
    }

    @Deprecated("Deprecated in Java") override fun onBackPressed() {
        when { signIn == null -> moveTaskToBack(true); signInWeb?.canGoBack() == true -> signInWeb?.goBack(); else -> closeSignIn() }
    }

    private companion object {
        /** Reserved by Google for content an app serves to itself; nothing is fetched from it. */
        const val HOST = "appassets.androidplatform.net"
        const val SIGN_IN = "https://accounts.google.com/ServiceLogin?service=youtube&continue=https%3A%2F%2Fwww.youtube.com%2Fsignin%3Faction_handle_signin%3Dtrue%26app%3Dm%26next%3D%252F"
        val TYPES = mapOf("html" to "text/html", "js" to "text/javascript", "ttf" to "font/ttf", "mp4" to "video/mp4", "jpg" to "image/jpeg")
    }
}
