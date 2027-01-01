package app.streamclipper;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.yausername.ffmpeg.FFmpeg;
import com.yausername.youtubedl_android.YoutubeDL;
import com.yausername.youtubedl_android.YoutubeDLRequest;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import kotlin.Unit;

/** Shows the website from the app's own files and does what a web page cannot: download links and save to the gallery. */
public class MainActivity extends Activity {
    // Reserved by Google for content an app serves to itself; nothing is fetched from it.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String PAGE = "https://" + HOST + "/site/index.html";
    private static final Map<String, String> TYPES = Map.of("html", "text/html", "js", "text/javascript",
            "mjs", "text/javascript", "json", "application/json", "wasm", "application/wasm", "ttf", "font/ttf");

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private static final String YOUTUBE = "https://www.youtube.com";
    private static final String SIGN_IN = "https://accounts.google.com/ServiceLogin?service=youtube&continue="
            + "https%3A%2F%2Fwww.youtube.com%2Fsignin%3Faction_handle_signin%3Dtrue%26app%3Dm%26next%3D%252F";

    private FrameLayout root;
    private LinearLayout signIn;
    private WebView signInWeb;
    private int signInCall;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private File work;
    private String link, shared;
    private boolean downloaderReady;
    private Uri saving;
    private OutputStream savingTo;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        work = new File(getCacheDir(), "work");
        shared = linkIn(getIntent());

        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        web.addJavascriptInterface(new Bridge(), "ClipperApp");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Picker());
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.coral));
        root.addView(web);
        root.setOnApplyWindowInsetsListener(this::keepClearOfBars);
        setContentView(root);
        web.loadUrl(PAGE);
    }

    private WindowInsets keepClearOfBars(View v, WindowInsets insets) {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        }
        v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
        return insets.consumeSystemWindowInsets();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String l = linkIn(intent);
        if (l != null) web.evaluateJavascript("self.clipperLink?.(" + JSONObject.quote(l) + ")", null);
    }

    private static String linkIn(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return null;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        Matcher m = Pattern.compile("https?://\\S+").matcher(text == null ? "" : text);
        return m.find() ? m.group() : null;
    }

    // ------------------------------------------------------------ signing in to YouTube

    /** Google's own sign-in page, in a separate view that has no access to this app's bridge. */
    private void openSignIn(int id) {
        if (signIn != null) closeSignIn();
        signInCall = id;
        int pad = Math.round(12 * getResources().getDisplayMetrics().density);
        TextView where = new TextView(this);
        where.setTextSize(16);
        where.setTextColor(0xFF21110E);
        where.setPadding(pad, pad, pad, pad);
        where.setSingleLine(true);
        Button close = new Button(this);
        close.setText("Close");
        close.setOnClickListener(v -> closeSignIn());
        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(android.view.Gravity.CENTER_VERTICAL);
        bar.addView(where, new LinearLayout.LayoutParams(0, -2, 1));
        bar.addView(close);
        signInWeb = new WebView(this);
        signInWeb.getSettings().setJavaScriptEnabled(true);
        signInWeb.getSettings().setDomStorageEnabled(true);
        signInWeb.getSettings().setAllowFileAccess(false);
        signInWeb.getSettings().setAllowContentAccess(false);
        signInWeb.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !"https".equals(request.getUrl().getScheme());       // stay here, and never open other apps
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                where.setText(Uri.parse(url).getHost());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (Cookies.isYouTube(url) && signedIn()) view.post(MainActivity.this::closeSignIn);
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                closeSignIn();
                return true;
            }
        });
        signIn = new LinearLayout(this);
        signIn.setOrientation(LinearLayout.VERTICAL);
        signIn.setBackgroundColor(getColor(R.color.coral));
        signIn.addView(bar);
        signIn.addView(signInWeb, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(signIn);
        signInWeb.loadUrl(SIGN_IN);
    }

    private void closeSignIn() {
        if (signIn == null) return;
        root.removeView(signIn);
        signInWeb.destroy();
        signIn = null;
        signInWeb = null;
        CookieManager.getInstance().flush();
        script("clipperReply(" + signInCall + ",true," + signedIn() + ")");
    }

    private static boolean signedIn() {
        return Cookies.signedIn(CookieManager.getInstance().getCookie(YOUTUBE));
    }

    @Override
    public void onBackPressed() {
        if (signIn == null) super.onBackPressed();
        else if (signInWeb.canGoBack()) signInWeb.goBack();
        else closeSignIn();
    }

    @Override
    protected void onDestroy() {
        worker.shutdownNow();
        web.destroy();
        super.onDestroy();
    }

    // ------------------------------------------------------------ the page and its files

    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = String.valueOf(u.getPath()).substring(1), type = TYPES.get(path.substring(path.lastIndexOf('.') + 1));
            try {
                InputStream in;
                if (path.startsWith("work/")) in = new FileInputStream(new File(work, new File(path).getName()));
                else if (path.startsWith("site/") && !path.contains("..")) in = getAssets().open(path);
                else throw new IOException("unknown path");
                return new WebResourceResponse(type == null ? "application/octet-stream" : type, null, 200, "OK",
                        Map.of("Cache-Control", "no-store"), in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (HOST.equals(request.getUrl().getHost())) return false;
            open(new Intent(Intent.ACTION_VIEW, request.getUrl()));      // never show other sites next to the bridge
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            android.widget.Toast.makeText(MainActivity.this, "The page ran out of memory and restarted. Try fewer or shorter clips.", android.widget.Toast.LENGTH_LONG).show();
            recreate();
            return true;
        }
    }

    private void forgetSignIn() {
        CookieManager.getInstance().removeAllCookies(null);
        CookieManager.getInstance().flush();
    }

    private void open(Intent intent) {
        try { startActivity(intent); } catch (RuntimeException ignored) { /* no app can open it */ }
    }

    private class Picker extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (picker != null) picker.onReceiveValue(null);
            picker = callback;
            try {
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("video/*"), 1);
            } catch (RuntimeException e) {
                picker = null;
                return false;
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (picker == null) return;
        picker.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
        picker = null;
    }

    // ------------------------------------------------------------ what the page can ask for

    private class Bridge {
        @JavascriptInterface
        public void call(int id, String method, String json) {
            if (method.equals("signIn")) { runOnUiThread(() -> openSignIn(id)); return; }
            worker.execute(() -> {
                String value = "null";
                boolean ok = true;
                try {
                    Object v = answer(id, method, new JSONObject(json));
                    if (v != null) value = v instanceof JSONObject || v instanceof Boolean ? v.toString() : JSONObject.quote(v.toString());
                } catch (Throwable e) {
                    android.util.Log.w("StreamClipper", method, e);
                    ok = false;
                    value = JSONObject.quote(explain(e));
                }
                script("clipperReply(" + id + "," + ok + "," + value + ")");
            });
        }
    }

    private void script(String js) {
        runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(js, null); });
    }

    private void tell(int id, float percent, String text) {
        script("clipperProgress(" + id + "," + (percent < 0 ? -1 : percent / 100) + "," + JSONObject.quote(text) + ")");
    }

    private Object answer(int id, String method, JSONObject a) throws Exception {
        switch (method) {
            case "ready": String s = shared; shared = null; return s;
            case "signedIn": return signedIn();
            case "signOut": runOnUiThread(this::forgetSignIn); return null;
            case "info": return info(id, a.getString("link"));
            case "audio": return audio(id);
            case "section": return section(id, a.getDouble("start"), a.getDouble("end"));
            case "saveStart": saveStart(a.getString("filename")); return null;
            case "saveChunk": savingTo.write(Base64.decode(a.getString("data"), Base64.DEFAULT)); return null;
            case "saveEnd": return saveEnd();
            case "share": share(Uri.parse(a.getString("uri"))); return null;
            default: throw new IOException("Unknown request");
        }
    }

    private static String explain(Throwable e) {
        String text = String.valueOf(e.getMessage()), last = text;
        for (String line : text.split("\n")) if (line.startsWith("ERROR:")) last = line.substring(6).trim();
        if (last.contains("not a bot") || last.contains("confirm your age"))
            return signedIn() ? "YouTube still refuses, even though you are signed in. Wait an hour, or switch between Wi-Fi and mobile data, then try again."
                    : "SIGN_IN";       // the page shows its sign-in button
        if (last.contains("resolve host") || last.contains("No address associated")) return "No internet connection.";
        if (last.contains("No space left") || text.contains("ENOSPC")) return "The phone is out of storage space.";
        return last.length() > 300 ? last.substring(0, 300) : last;
    }

    // ------------------------------------------------------------ downloading

    private void prepare(int id) throws Exception {
        if (downloaderReady) return;
        tell(id, -1, "Setting up the downloader, first time only");
        YoutubeDL.getInstance().init(getApplicationContext());
        FFmpeg.getInstance().init(getApplicationContext());
        tell(id, -1, "Checking for downloader updates");
        // Video sites change often, so an old downloader stops working.
        try { YoutubeDL.getInstance().updateYoutubeDL(getApplicationContext(), YoutubeDL.UpdateChannel._STABLE); }
        catch (Exception e) { android.util.Log.w("StreamClipper", "update", e); }
        downloaderReady = true;
    }

    private String download(int id, YoutubeDLRequest r) throws Exception {
        r.addOption("--no-playlist").addOption("--no-warnings").addOption("--no-mtime");
        File cookies = null;
        try {
            if (Cookies.isYouTube(link) && signedIn()) {
                // Private to this app, used for YouTube only, and gone when the download ends.
                cookies = File.createTempFile("session", null, getNoBackupFilesDir());
                long year = System.currentTimeMillis() / 1000 + 31536000;
                Files.write(cookies.toPath(), Cookies.file(CookieManager.getInstance().getCookie(YOUTUBE), year).getBytes(StandardCharsets.UTF_8));
                r.addOption("--cookies", cookies.getPath());
            }
            return YoutubeDL.getInstance().execute(r, "clipper", false, (percent, eta, line) -> {
                if (percent > 0) tell(id, percent, eta > 0 ? "About " + (eta < 90 ? eta + " seconds" : eta / 60 + " minutes") + " left" : "");
                return Unit.INSTANCE;
            }).getOut();
        } finally {
            if (cookies != null) cookies.delete();
        }
    }

    /** The details from info() are reused, so the site is asked once; if they have gone stale, ask again. */
    private void fetch(int id, java.util.function.Consumer<YoutubeDLRequest> options) throws Exception {
        try {
            YoutubeDLRequest r = new YoutubeDLRequest(List.of());
            r.addOption("--load-info-json", new File(work, "info.json").getPath());
            options.accept(r);
            download(id, r);
        } catch (com.yausername.youtubedl_android.YoutubeDLException e) {
            YoutubeDLRequest r = new YoutubeDLRequest(link);
            options.accept(r);
            download(id, r);
        }
    }

    private void clear(String prefix) {
        File[] files = work.listFiles((d, n) -> n.startsWith(prefix));
        if (files != null) for (File f : files) f.delete();
    }

    private String made(String prefix) throws IOException {
        File[] files = work.listFiles((d, n) -> n.startsWith(prefix) && !n.endsWith(".part") && !n.endsWith(".ytdl"));
        if (files == null || files.length == 0) throw new IOException("The download did not finish.");
        return "/work/" + files[0].getName();
    }

    private JSONObject info(int id, String url) throws Exception {
        if (!url.matches("(?i)https?://\\S+")) throw new IOException("Paste a full link starting with https://");
        prepare(id);
        work.mkdirs();
        clear("");
        link = url;
        tell(id, -1, "Asking the site about the video");
        YoutubeDLRequest r = new YoutubeDLRequest(url);
        r.addOption("--dump-single-json");
        String out = download(id, r);
        JSONObject all = new JSONObject(out.substring(out.indexOf('{')));
        if ("playlist".equals(all.optString("_type"))) throw new IOException("That link is a playlist or channel. Paste a link to one video.");
        if (all.optBoolean("is_live")) throw new IOException("That stream is still live. Paste the link once it has ended.");
        Files.write(new File(work, "info.json").toPath(), all.toString().getBytes(StandardCharsets.UTF_8));
        return new JSONObject().put("title", all.optString("title")).put("duration", all.optDouble("duration", 0))
                .put("heatmap", all.optJSONArray("heatmap"));
    }

    private String audio(int id) throws Exception {
        clear("audio");
        // Only loudness is measured, so a small track will do.
        fetch(id, r -> r.addOption("-f", "bestaudio[abr<=70]/bestaudio/worst").addOption("-o", work + "/audio.%(ext)s"));
        return made("audio");
    }

    private String section(int id, double start, double end) throws Exception {
        clear("section");
        tell(id, -1, "");
        fetch(id, r -> r
                // H.264 first: nearly every phone can decode it quickly.
                .addOption("-f", "bv*[height<=1080][vcodec^=avc]+ba[ext=m4a]/b[height<=1080][vcodec^=avc]/bv*[height<=1080]+ba/b")
                .addOption("--merge-output-format", "mp4/mkv")
                .addOption("--download-sections", String.format(Locale.US, "*%.1f-%.1f", start, end))
                .addOption("-o", work + "/section.%(ext)s"));
        return made("section");
    }

    // ------------------------------------------------------------ saving and sharing

    private void saveStart(String name) throws IOException {
        dropUnfinished();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Video.Media.DISPLAY_NAME, name.replaceAll("[^A-Za-z0-9._-]", "_"));
        v.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
        v.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Stream Clipper");
        v.put(MediaStore.Video.Media.IS_PENDING, 1);
        ContentResolver c = getContentResolver();
        saving = c.insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v);
        savingTo = saving == null ? null : c.openOutputStream(saving);
        if (savingTo == null) throw new IOException("The gallery did not accept the clip.");
    }

    private void dropUnfinished() {
        if (saving == null) return;
        try { savingTo.close(); } catch (IOException | RuntimeException ignored) { /* already broken */ }
        getContentResolver().delete(saving, null, null);
        saving = null;
    }

    private String saveEnd() throws IOException {
        savingTo.close();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Video.Media.IS_PENDING, 0);
        getContentResolver().update(saving, v, null, null);
        String uri = saving.toString();
        saving = null;
        return uri;
    }

    private void share(Uri uri) {
        Intent send = new Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, uri)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        runOnUiThread(() -> open(Intent.createChooser(send, "Share clip")));
    }
}
