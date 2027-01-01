package app.streamclipper

import android.content.Context
import android.util.Log
import android.webkit.CookieManager
import com.yausername.ffmpeg.FFmpeg
import com.yausername.youtubedl_android.YoutubeDL
import com.yausername.youtubedl_android.YoutubeDLException
import com.yausername.youtubedl_android.YoutubeDLRequest
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.InterruptedIOException
import java.util.concurrent.TimeUnit
import java.util.concurrent.locks.ReentrantLock
import kotlin.concurrent.thread

const val TAG = "StreamClipper"
const val YOUTUBE = "https://www.youtube.com"

class Stopped : InterruptedIOException("Stopped")
/** ffmpeg looked for a picture or for sound, and the file has none. */
class NoTrack(why: Throwable) : IOException("That video has no picture or no sound.", why)

/** Runs the two programs the app carries: yt-dlp finds the video behind a link, ffmpeg cuts and joins. */
object Tools {
    private var ready = false
    /** Held while yt-dlp runs or is being replaced, because those two must not overlap. */
    private val using = ReentrantLock()

    /** Unpacks them, which takes a few seconds after an install. */
    @Synchronized fun prepare(c: Context) {
        if (ready) return
        YoutubeDL.getInstance().init(c.applicationContext); FFmpeg.getInstance().init(c.applicationContext); ready = true
    }

    /** Video sites change often, so an old downloader stops working. Looks once a day, or at once after trouble. */
    fun update(c: Context, now: Boolean = false): Boolean {
        val p = c.getSharedPreferences("app", 0)
        if (!now && System.currentTimeMillis() - p.getLong("updated", 0) < 86_400_000) return false
        if (!using.tryLock()) return false
        return try {
            prepare(c); val s = YoutubeDL.getInstance().updateYoutubeDL(c.applicationContext, YoutubeDL.UpdateChannel._STABLE)
            p.edit().putLong("updated", System.currentTimeMillis()).apply(); s == YoutubeDL.UpdateStatus.DONE
        } catch (e: Exception) { Log.w(TAG, "update", e); false } finally { using.unlock() }
    }

    fun signedIn() = Cookies.signedIn(CookieManager.getInstance().getCookie(YOUTUBE))

    fun ytdlp(c: Context, link: String, options: YoutubeDLRequest.() -> Unit, progress: (Float) -> Unit = {}): String {
        prepare(c); val mine = using.tryLock(25, TimeUnit.SECONDS)            // an update that hangs must not hold everything up
        val r = YoutubeDLRequest(link).addOption("--no-playlist").addOption("--no-warnings").addOption("--no-mtime"); r.options()
        var cookies: File? = null
        try {
            if (Cookies.isYouTube(link) && signedIn()) {
                // Private to this app, used for YouTube only, and gone when the download ends.
                cookies = File.createTempFile("session", null, c.noBackupFilesDir)
                cookies.writeText(Cookies.file(CookieManager.getInstance().getCookie(YOUTUBE), System.currentTimeMillis() / 1000 + 31536000))
                r.addOption("--cookies", cookies.path)
            }
            return YoutubeDL.getInstance().execute(r, "clipper", false) { percent, _, _ -> progress(percent) }.out
        } catch (e: YoutubeDL.CanceledException) { throw Stopped() } finally { cookies?.delete(); if (mine) using.unlock() }
    }
    fun stopYtdlp() { YoutubeDL.getInstance().destroyProcessById("clipper") }

    /** Runs ffmpeg and hands over what it writes to standard output, if anything. */
    fun ffmpeg(c: Context, args: List<String>, stopped: () -> Boolean = { false }, read: (InputStream) -> Unit = { it.copyTo(java.io.OutputStream.nullOutputStream()) }) {
        prepare(c)
        val packages = File(c.noBackupFilesDir, "youtubedl-android/packages"); val bin = c.applicationInfo.nativeLibraryDir
        val p = ProcessBuilder(listOf("$bin/libffmpeg.so", "-hide_banner", "-nostdin", "-loglevel", "error") + args)
            .apply { environment()["LD_LIBRARY_PATH"] = listOf("ffmpeg", "python").joinToString(":") { "$packages/$it/usr/lib" }; environment()["TMPDIR"] = c.cacheDir.path }.start()
        val errors = StringBuilder(); val listen = thread { p.errorStream.bufferedReader().forEachLine { if (errors.length < 4000) errors.appendLine(it) } }
        val watch = thread { try { while (p.isAlive) { if (stopped()) p.destroyForcibly(); Thread.sleep(100) } } catch (_: InterruptedException) { } }
        try {
            p.outputStream.close(); read(p.inputStream); val code = p.waitFor(); listen.join(2000)
            if (stopped()) throw Stopped()
            if (code != 0) {
                val e = IOException("ffmpeg: ${errors.trim().lines().takeLast(4).joinToString(" ").ifEmpty { "stopped with code $code" }}")
                throw if (errors.contains("Stream map '' matches no streams") || errors.contains("does not contain any stream")) NoTrack(e.also { Log.w(TAG, "ffmpeg: ${errors.take(1500)}") }) else e
            }
            if (errors.isNotEmpty()) Log.w(TAG, "ffmpeg: ${errors.take(500)}")
        } finally { p.destroyForcibly(); watch.interrupt() }
    }

    const val OFFLINE = "No internet connection."

    /** What went wrong, in words for a person. "SIGN_IN" makes the page offer YouTube's sign-in. */
    fun explain(e: Throwable): String {
        val text = e.message ?: e.javaClass.simpleName; val last = text.lines().lastOrNull { it.startsWith("ERROR:") }?.substring(6)?.trim() ?: text
        return when {
            last.contains("not a bot") || last.contains("confirm your age") -> if (signedIn()) "YouTube still refuses, even though you are signed in. Wait an hour, or switch between Wi-Fi and mobile data, then try again." else "SIGN_IN"
            last.contains("resolve host") || last.contains("No address associated") || e is java.net.UnknownHostException -> OFFLINE
            last.contains("No space left") || text.contains("ENOSPC") -> "The phone is out of storage space."
            e is OutOfMemoryError -> "The phone ran out of memory. Close other apps and try again."
            else -> last.take(300)
        }
    }
    val refusals = listOf(YoutubeDLException::class.java, app.streamclipper.core.Fetch.Refused::class.java)
}
