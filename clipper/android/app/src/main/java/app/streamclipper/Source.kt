package app.streamclipper

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import android.util.Log
import app.streamclipper.core.Fetch
import app.streamclipper.core.Heat
import app.streamclipper.core.Moments
import app.streamclipper.core.Names
import java.io.BufferedOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.IOException
import java.io.InputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.util.concurrent.ConcurrentHashMap
import kotlin.concurrent.thread
import kotlin.math.log10
import kotlin.math.min
import org.json.JSONArray
import org.json.JSONObject

/** Where a video comes from. Both kinds can hand over the loudness of any part, and cut out any part as a small file. */
abstract class Source(protected val c: Context, protected val stopped: () -> Boolean) : AutoCloseable {
    abstract val title: String
    abstract val duration: Double
    open val heat: List<Heat> = emptyList()
    open val names: Names by lazy { Names.of(title) }
    /** Quarter turns needed to stand the picture upright, for videos filmed on a phone. */
    open val rotation = 0

    /**
     * Loudness every half second over the whole video. Only [spans] are listened to if given; the rest counts as
     * ordinary.
     */
    abstract fun loudness(spans: List<Pair<Double, Double>>?, tick: (Double) -> Unit): FloatArray

    /** Saves about [start] to [end] as a Matroska file whose clock is the clock of the whole video. */
    abstract fun section(start: Double, end: Double, out: File, tick: (Double) -> Unit)
    override fun close() {}

    /** Adds a stretch of sound to [into], starting at [from] seconds. */
    protected fun listen(args: List<String>, from: Double, into: FloatArray, most: Int = Int.MAX_VALUE, tick: (Int) -> Unit = {}) {
        val n = (RATE * Moments.HOP).toInt(); val buf = ByteArray(n * 2); var at = (from / Moments.HOP).toInt(); var made = 0
        try { Tools.ffmpeg(c, args + listOf("-vn", "-ac", "1", "-ar", "$RATE", "-f", "s16le", "-"), stopped) { i ->
            while (made < most && at < into.size) {
                var got = 0; while (got < buf.size) { val r = i.read(buf, got, buf.size - got); if (r < 0) break; got += r }
                if (got < buf.size / 2) break
                var s = 0.0; for (k in 0 until got / 2) { val v = ((buf[k * 2].toInt() and 255) or (buf[k * 2 + 1].toInt() shl 8)) / 32768.0; s += v * v }
                into[at++] = (10 * log10(s / (got / 2) + 1e-9)).toFloat(); if (++made % 20 == 0) tick(made)
            }
            i.copyTo(java.io.OutputStream.nullOutputStream())
        } } catch (_: NoTrack) { }          // a silent video is equally quiet everywhere
    }
    /** Parts nobody listened to get the usual loudness, so they never look like a reaction. */
    protected fun filled(a: FloatArray): FloatArray { val s = a.filter { !it.isNaN() }.sorted(); val mid = if (s.isEmpty()) -60f else s[s.size / 2]; for (i in a.indices) if (a[i].isNaN()) a[i] = mid; return a }

    protected companion object { const val RATE = 8000; fun sec(t: Double): String = String.format(java.util.Locale.US, "%.4f", t) }
}

/** A link to YouTube, Twitch, Kick or any other site yt-dlp knows. */
class LinkSource(c: Context, private val link: String, stopped: () -> Boolean, private val work: File) : Source(c, stopped) {
    private class Track(val j: JSONObject) {
        private fun text(k: String) = j.optString(k, "").takeIf { it != "null" } ?: ""
        val url = text("url"); val protocol = text("protocol"); val box = text("container")
        val hasPicture = text("vcodec") != "none"; val hasSound = text("acodec") != "none"          // some sites do not say: then it may have both
        val avc = text("vcodec").startsWith("avc"); val hdr = text("dynamic_range").let { it.isNotEmpty() && it != "SDR" }
        val side = min(j.optInt("width", 0).let { if (it == 0) 9999 else it }, j.optInt("height", 0).let { if (it == 0) 9999 else it }).let { if (it == 9999) 0 else it }
        val rate = j.optDouble("tbr", 0.0).let { if (it.isNaN()) 0.0 else it }; val sound = j.optDouble("abr", 0.0).let { if (it.isNaN() || it == 0.0) rate else it }
        val language = j.optInt("language_preference", -1); val squashed = text("format_id").contains("drc") || text("format_note").contains("DRC")
        val headers = HashMap<String, String>().also { m -> j.optJSONObject("http_headers")?.let { h -> h.keys().forEach { k -> m[k] = h.getString(k) } } }
        val list = protocol.startsWith("m3u8"); val indexed = protocol == "https" && (box == "mp4_dash" || box == "m4a_dash")
        val usable = url.startsWith("http") && (list || protocol.startsWith("http")) && !protocol.contains("dash_segments")
    }
    private val info: JSONObject
    private val picture: Track?; private val sound: Track?; private val small: Track?
    private val indexes = ConcurrentHashMap<String, Fetch.Index>()

    init {
        if (!link.matches(Regex("(?i)https?://\\S+"))) throw IOException("Paste a full link starting with https://")
        val out = Tools.ytdlp(c, link, { addOption("--dump-single-json") }); info = JSONObject(out.substring(out.indexOf('{').coerceAtLeast(0)))
        if (info.optString("_type") == "playlist") throw IOException("That link is a playlist or channel. Paste a link to one video.")
        if (info.optBoolean("is_live")) throw IOException("That stream is still live. Paste the link once it has ended.")
        val all = (info.optJSONArray("formats") ?: JSONArray()).let { a -> (0 until a.length()).map { Track(a.getJSONObject(it)) } }.filter { it.usable }
        // 1080p is all a clip can show. H.264 first, because every phone decodes it quickly.
        picture = all.filter { it.hasPicture && it.side <= 1088 }.maxByOrNull { (if (it.hdr) 0.0 else 1e6) + it.side * (if (it.avc) 1.35 else 1.0) * 100 + (if (it.indexed || it.list) 5000 else 0) + it.rate / 1000 }
        val voices = all.filter { it.hasSound && !it.hasPicture && !it.squashed }.let { v -> val top = v.maxOfOrNull { it.language }; v.filter { it.language == top } }
        fun direct(t: Track) = if (t.indexed || t.list) 1000.0 else 0.0
        sound = if (picture?.hasSound == true) picture else voices.maxByOrNull { direct(it) + if (it.sound <= 170) it.sound else 0.0 }
        small = voices.minByOrNull { it.sound.let { s -> if (s < 30) 999.0 else s } - direct(it) } ?: all.filter { it.hasSound }.minByOrNull { it.rate - direct(it) } ?: sound
    }

    override val title = info.optString("title")
    override val duration = info.optDouble("duration", 0.0).let { if (it.isNaN()) 0.0 else it }
    override val heat = (info.optJSONArray("heatmap") ?: JSONArray()).let { a -> (0 until a.length()).map { i -> a.getJSONObject(i).let { Heat(it.getDouble("start_time"), it.getDouble("end_time"), it.getDouble("value")) } } }
    override val names by lazy {
        fun list(k: String) = (info.optJSONArray(k) ?: JSONArray()).let { a -> (0 until a.length()).map { a.optString(it) } }
        val chapters = (info.optJSONArray("chapters") ?: JSONArray()).let { a -> (0 until a.length()).map { a.getJSONObject(it).optString("title") } }
        Names.of(title, list("tags"), info.optString("description"), info.optString("channel"), chapters.filter { it.length < 40 } + listOf(info.optString("uploader")))
    }

    private fun index(t: Track) = indexes.getOrPut(t.url) { Fetch(t.headers, stopped).let { if (t.list) it.hls(t.url) else it.dash(t.url) } }

    override fun loudness(spans: List<Pair<Double, Double>>?, tick: (Double) -> Unit): FloatArray {
        val out = FloatArray((duration / Moments.HOP).toInt() + 1) { Float.NaN }; val t = small ?: return filled(out)
        try {
            if (!t.indexed && !t.list) throw IOException("no index")
            val ix = index(t); val groups = ArrayList<List<Fetch.Part>>()
            if (spans != null) spans.forEach { (a, b) -> groups += ix.between(a, b) }
            else {
                // All of it, or whole minutes spread over a very long stream.
                val want = Fetch.spaced(ix.parts, MOST, t.sound.coerceAtLeast(64.0) * 125); var run = ArrayList<Fetch.Part>()
                for (p in want) { if (run.isNotEmpty() && (p.start - run.last().end > 1 || p.end - run.first().start > 1800)) { groups += run; run = ArrayList() }; run += p }; if (run.isNotEmpty()) groups += run
            }
            val use = groups.filter { it.isNotEmpty() }; val total = use.sumOf { g -> g.last().end - g.first().start }; var before = 0.0
            for ((k, g) in use.withIndex()) {
                val f = File(work, "listen$k"); val long = g.last().end - g.first().start
                try { Fetch(t.headers, stopped).save(ix.head, g, f) { tick((before + it * long * 0.8) / total) }; listen(listOf("-i", f.path), g.first().start, out, (long / Moments.HOP).toInt() + 1) } finally { f.delete() }
                before += long; tick(before / total)
            }
        } catch (e: IOException) {
            if (stopped() || e.message.orEmpty().contains("ENOSPC")) throw e
            Log.w(TAG, "sound in pieces", e); val f = File(work, "listen")          // the slow way, which works for more sites
            Tools.ytdlp(c, link, { addOption("-f", "bestaudio[abr<=70]/bestaudio/worst").addOption("-o", "$f.%(ext)s") }) { tick(it / 100.0) }
            val got = work.listFiles { _, n -> n.startsWith("listen.") && !n.endsWith(".part") }?.firstOrNull() ?: throw e
            try { listen(listOf("-i", got.path), 0.0, out) } finally { got.delete() }
        }
        return filled(out)
    }

    override fun section(start: Double, end: Double, out: File, tick: (Double) -> Unit) {
        val v = picture ?: throw IOException("This link has no video."); val a = sound?.takeIf { it !== v }
        try { direct(v, a, start, end, out, tick); return } catch (e: Exception) { if (stopped()) throw e; Log.w(TAG, "section in pieces", e) }
        try { Tools.ffmpeg(c, byUrl(v, start, end) + (a?.let { byUrl(it, start, end) } ?: emptyList()) + maps(a != null) + listOf("-copyts", "-avoid_negative_ts", "disabled", "-y", "-f", "matroska", out.path), stopped); if (out.length() > 50_000) return }
        catch (e: Exception) { if (stopped()) throw e; Log.w(TAG, "section by ffmpeg", e) }
        val part = File(work, out.name + ".dl")
        Tools.ytdlp(c, link, { addOption("-f", "bv*[height<=1080][vcodec^=avc]+ba[ext=m4a]/b[height<=1080][vcodec^=avc]/bv*[height<=1080]+ba/b").addOption("--merge-output-format", "mkv")
            .addOption("--download-sections", String.format(java.util.Locale.US, "*%.1f-%.1f", start, end)).addOption("-o", "$part.%(ext)s") }) { tick(it / 100.0) }
        val got = work.listFiles { _, n -> n.startsWith(part.name) && !n.endsWith(".part") && !n.endsWith(".ytdl") }?.firstOrNull() ?: throw IOException("The download did not finish.")
        try { Tools.ffmpeg(c, listOf("-i", got.path, "-map", "0:v:0", "-map", "0:a:0?", "-c", "copy", "-output_ts_offset", sec(start), "-y", "-f", "matroska", out.path), stopped) } finally { got.delete() }
    }

    private fun maps(two: Boolean) = listOf("-map", "0:v:0", "-map", if (two) "1:a:0" else "0:a:0?", "-c", "copy")
    private fun byUrl(t: Track, start: Double, end: Double): List<String> {
        if (t.list) throw IOException("not for playlists")
        return listOf("-headers", t.headers.entries.joinToString("") { "${it.key}: ${it.value}\r\n" }, "-ss", sec(start), "-t", sec(end - start), "-i", t.url)
    }

    private fun direct(v: Track, a: Track?, start: Double, end: Double, out: File, tick: (Double) -> Unit) {
        val tracks = listOfNotNull(v, a); if (tracks.any { !it.indexed && !it.list }) throw IOException("no index")
        val files = tracks.indices.map { File(work, "${out.name}.$it") }; val done = DoubleArray(2); val at = DoubleArray(2); val errors = ConcurrentHashMap<Int, Throwable>()
        try {
            tracks.mapIndexed { i, t -> thread {
                try {
                    val ix = index(t); val want = ix.between(start, end); if (want.isEmpty()) throw IOException("That part of the video is not there"); at[i] = want.first().start
                    Fetch(t.headers) { stopped() || errors.isNotEmpty() }.save(ix.head, want, files[i]) { done[i] = it; tick(if (a == null) done[0] else done[0] * 0.92 + done[1] * 0.08) }
                } catch (e: Throwable) { errors.putIfAbsent(0, e) }
            } }.forEach { it.join() }
            errors[0]?.let { throw it }
            // Each file starts at the time its list says, whatever its own clock shows. Most of that goes on the output: ffmpeg
            // takes a big jump at the input for a fault in the stream (Twitch and Kick use that kind) and undoes it.
            val inputs = tracks.indices.flatMap { listOf("-itsoffset", sec(at[it] - at[0]), "-i", files[it].path) }
            Tools.ffmpeg(c, inputs + maps(a != null) + listOf("-output_ts_offset", sec(at[0]), "-avoid_negative_ts", "disabled", "-y", "-f", "matroska", out.path), stopped)
        } finally { files.forEach { it.delete() } }
    }

    private companion object { const val MOST = 260_000_000L }
}

/** A video on the phone, opened through Android's file picker. ffmpeg reads it through a tiny server inside the app. */
class FileSource(c: Context, uri: Uri, stopped: () -> Boolean) : Source(c, stopped) {
    private val fd: ParcelFileDescriptor = c.contentResolver.openFileDescriptor(uri, "r") ?: throw IOException("That video could not be opened.")
    private val channel = FileInputStream(fd.fileDescriptor).channel
    private val size = channel.size()
    private val server = ServerSocket(0, 8, InetAddress.getByName("127.0.0.1"))
    private val key = java.util.UUID.randomUUID().toString()            // so no other app can read the video
    private val url = "http://127.0.0.1:${server.localPort}/$key"
    override val title: String = c.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null }?.substringBeforeLast('.') ?: "Video"
    override val duration: Double
    override val rotation: Int

    init {
        thread(isDaemon = true) { while (!server.isClosed) try { val s = server.accept(); thread(isDaemon = true) { runCatching { s.use(::serve) } } } catch (_: IOException) { break } }
        MediaMetadataRetriever().use { m ->
            try { m.setDataSource(fd.fileDescriptor) } catch (e: RuntimeException) { close(); throw IOException("This phone cannot read that video.") }
            duration = (m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toDoubleOrNull() ?: 0.0) / 1000
            rotation = m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION)?.toIntOrNull() ?: 0
        }
    }

    private fun serve(s: java.net.Socket) {
        val lines = ArrayList<String>(); val i = s.getInputStream().bufferedReader(Charsets.ISO_8859_1); while (true) { val l = i.readLine() ?: return; if (l.isEmpty()) break; lines += l }
        val o = BufferedOutputStream(s.getOutputStream(), 1 shl 16)
        if (lines.isEmpty() || lines[0].split(' ').getOrNull(1) != "/$key") { o.write("HTTP/1.1 404 No\r\nConnection: close\r\n\r\n".toByteArray()); o.flush(); return }
        val r = lines.firstOrNull { it.startsWith("Range:", true) }?.substringAfter("bytes=")?.trim()?.split('-'); val a = r?.get(0)?.toLongOrNull() ?: 0L; val b = min(size - 1, r?.getOrNull(1)?.toLongOrNull() ?: Long.MAX_VALUE)
        o.write(("HTTP/1.1 ${if (r == null) "200 OK" else "206 Partial Content"}\r\nAccept-Ranges: bytes\r\nContent-Length: ${b - a + 1}\r\n" + (if (r == null) "" else "Content-Range: bytes $a-$b/$size\r\n") + "Connection: close\r\n\r\n").toByteArray())
        val buf = java.nio.ByteBuffer.allocate(1 shl 18); var at = a
        while (at <= b) { buf.clear(); if (b - at + 1 < buf.capacity()) buf.limit((b - at + 1).toInt()); val n = channel.read(buf, at); if (n <= 0) break; o.write(buf.array(), 0, n); at += n }
        o.flush()
    }

    override fun loudness(spans: List<Pair<Double, Double>>?, tick: (Double) -> Unit): FloatArray {
        val out = FloatArray((duration / Moments.HOP).toInt() + 1) { Float.NaN }; listen(listOf("-i", url), 0.0, out) { tick(it / out.size.toDouble()) }; return filled(out)
    }
    override fun section(start: Double, end: Double, out: File, tick: (Double) -> Unit) =
        Tools.ffmpeg(c, listOf("-noautorotate", "-ss", sec(start), "-t", sec(end - start), "-i", url, "-map", "0:v:0", "-map", "0:a:0?", "-c", "copy", "-output_ts_offset", sec(start), "-avoid_negative_ts", "disabled", "-y", "-f", "matroska", out.path), stopped)
    override fun close() { runCatching { server.close() }; runCatching { fd.close() } }
}
