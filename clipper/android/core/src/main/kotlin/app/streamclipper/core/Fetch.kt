package app.streamclipper.core

import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.io.InterruptedIOException
import java.io.RandomAccessFile
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL
import java.nio.ByteBuffer
import java.util.concurrent.Callable
import java.util.concurrent.ExecutionException
import java.util.concurrent.Executors
import java.util.concurrent.Semaphore
import java.util.concurrent.atomic.AtomicReference
import kotlin.math.max
import kotlin.math.min

/**
 * Downloads only the wanted seconds of a long video, several pieces at a time. Video sites slow down one long
 * download, which is what made short clips of long streams take so long.
 */
class Fetch(private val headers: Map<String, String> = emptyMap(), private val stopped: () -> Boolean = { false }) {
    class Refused(val code: Int) : IOException("The site answered $code")
    class Part(val url: String, val start: Double, val end: Double, val from: Long, val size: Long)

    /** Where each few seconds of a file are. [head] goes in front of any of them to make a playable file. */
    class Index(val head: ByteArray, val parts: List<Part>) {
        fun between(start: Double, end: Double) = parts.filter { it.end > start + 0.001 && it.start < end }
    }

    private fun <T> trying(work: () -> T): T {
        var wait = 300L; var last: IOException? = null
        repeat(5) {
            if (stopped() || Thread.currentThread().isInterrupted) throw InterruptedIOException("Stopped")
            try { return work() }
            catch (e: Refused) { if (e.code in 400..499 && e.code != 429 && e.code != 408) throw e; last = e }
            catch (e: InterruptedIOException) { if (e !is java.net.SocketTimeoutException) throw e; last = e }
            catch (e: IOException) { last = e }
            Thread.sleep(wait); wait = min(4000, wait * 2)
        }
        throw last!!
    }

    private fun ask(url: String, from: Long, to: Long) = (URL(url).openConnection() as HttpURLConnection).also { c ->
        c.connectTimeout = 12000; c.readTimeout = 15000
        for ((k, v) in headers) if (!k.equals("Accept-Encoding", true)) c.setRequestProperty(k, v)
        c.setRequestProperty("Accept-Encoding", "identity")
        if (to >= 0) c.setRequestProperty("Range", "bytes=$from-$to")
    }

    /** Where a link leads in the end. */
    private fun lead(url: String): String = trying {
        var at = url
        repeat(8) {
            val c = ask(at, 0, 0); c.instanceFollowRedirects = false; val code = c.responseCode; val next = c.getHeaderField("Location"); c.disconnect()
            if (code >= 400) throw Refused(code)
            if (code < 300 || next == null) return@trying at
            at = URL(URL(at), next).toString()
        }
        throw IOException("The link goes round in circles")
    }

    /** Bytes [from] to [to], both included; everything when [to] is negative. */
    fun bytes(url: String, from: Long = 0, to: Long = -1): ByteArray = trying {
        val c = ask(url, from, to); val code = c.responseCode
        if (code != 206 && !(code == 200 && from == 0L)) { c.disconnect(); throw Refused(code) }
        val want = if (to >= 0) to - from + 1 else Long.MAX_VALUE; val out = ByteArrayOutputStream(if (to >= 0) want.toInt() else max(65536, c.contentLength)); val buf = ByteArray(65536)
        c.inputStream.use { i -> while (out.size() < want) { if (stopped()) throw InterruptedIOException("Stopped"); val n = i.read(buf, 0, min(buf.size.toLong(), want - out.size()).toInt()); if (n < 0) break; out.write(buf, 0, n) } }
        // A dropped connection can look like a normal end.
        val promised = if (code == 206) c.getHeaderField("Content-Range")?.substringAfter('/')?.toLongOrNull()?.let { min(want, it - from) } else c.contentLengthLong.takeIf { it > 0 }?.let { min(want, it) }
        if (promised != null && out.size() < promised) throw IOException("The download was cut off")
        out.toByteArray()
    }

    /** Runs [work] on everything, [WIDE] at a time, and hands over the results in order. */
    private fun <A, B> spread(items: List<A>, work: (A) -> B, take: (B) -> Unit) {
        val pool = Executors.newFixedThreadPool(WIDE); val room = Semaphore(WIDE * 3)
        try {
            val jobs = ArrayDeque<java.util.concurrent.Future<B>>(); var next = 0
            while (next < items.size || jobs.isNotEmpty()) {
                while (next < items.size && room.tryAcquire()) { val x = items[next++]; jobs += pool.submit(Callable { work(x) }) }
                take(jobs.removeFirst().get()); room.release()
            }
        } catch (e: ExecutionException) { throw e.cause ?: e } finally { pool.shutdownNow() }
    }

    /** Saves the parts one after the other, with [head] in front. [tick] hears how much has arrived, 0 to 1. */
    fun save(head: ByteArray, parts: List<Part>, out: File, tick: (Double) -> Unit = {}) {
        if (parts.isEmpty()) throw IOException("That part of the video is not there")
        class Piece(val url: String, val from: Long, val to: Long)
        val pieces = ArrayList<Piece>(); var i = 0
        while (i < parts.size) {                     // parts next to each other in the same file are fetched as one stretch
            val p = parts[i++]; if (p.size < 0) { pieces += Piece(p.url, 0, -1); continue }
            var end = p.from + p.size; while (i < parts.size && parts[i].url == p.url && parts[i].from == end) end += parts[i++].size
            for (a in p.from until end step PIECE) pieces += Piece(p.url, a, min(end, a + PIECE) - 1)
        }
        var done = 0
        RandomAccessFile(out, "rw").use { f -> f.setLength(0); f.write(head)
            spread(pieces, { bytes(it.url, it.from, it.to) }) { f.write(it); tick(++done / pieces.size.toDouble()) } }
    }

    /** One whole file, from byte [from] to its known [size], in order. */
    fun stream(url: String, from: Long, size: Long, take: (ByteArray) -> Unit) {
        if (from >= size) return
        // Asks for the way once instead of for every piece. Where it leads stops working after a while: then ask again.
        val way = AtomicReference(lead(url))
        spread((from until size step PIECE).toList(), { a ->
            val b = min(size, a + PIECE) - 1; val now = way.get()
            try { bytes(now, a, b) } catch (e: Refused) { synchronized(way) { if (way.get() === now) way.set(lead(url)) }; bytes(way.get(), a, b) }
        }, take)
    }

    // ------------------------------------------------------------ one big MP4 with an index (YouTube)

    fun dash(url: String): Index {
        var head = bytes(url, 0, 262143)
        while (true) {
            val need = ArrayList<Long>(); val ix = parse(url, head, need); if (ix != null) return ix
            if (need.isEmpty() || need[0] > 30_000_000 || need[0] <= head.size) throw IOException("This file has no index")
            val more = bytes(url, head.size.toLong(), need[0] - 1); if (more.isEmpty()) throw IOException("This file has no index")
            head += more
        }
    }

    private fun parse(url: String, b: ByteArray, need: ArrayList<Long>): Index? {
        val d = ByteBuffer.wrap(b); var at = 0L; val keep = ByteArrayOutputStream(); var moov = false
        while (true) {
            if (at + 16 > b.size) { need += at + 65536; return null }
            val p = at.toInt(); var size = d.getInt(p).toLong() and 0xffffffffL; val type = String(b, p + 4, 4, Charsets.ISO_8859_1)
            if (size == 1L) size = d.getLong(p + 8); if (size < 8) throw IOException("This is not an MP4 file")
            if (type == "moof" || type == "mdat") throw IOException("This file has no index")
            if (at + size > b.size) { need += at + size; return null }
            if (type == "ftyp" || type == "moov") { keep.write(b, p, size.toInt()); moov = moov || type == "moov" }
            if (type == "sidx") {
                if (!moov) throw IOException("This file has no index")
                val v = b[p + 8].toInt(); val scale = (d.getInt(p + 16).toLong() and 0xffffffffL).toDouble(); var q = p + 20
                var time = if (v == 0) d.getInt(q).toLong() and 0xffffffffL else d.getLong(q); q += if (v == 0) 4 else 8
                var from = at + size + if (v == 0) d.getInt(q).toLong() and 0xffffffffL else d.getLong(q); q += if (v == 0) 4 else 8
                val n = d.getShort(q + 2).toInt() and 0xffff; q += 4; val parts = ArrayList<Part>(n)
                repeat(n) {
                    val ref = d.getInt(q); if (ref < 0) throw IOException("This index is nested"); val dur = d.getInt(q + 4).toLong() and 0xffffffffL; q += 12
                    parts += Part(url, time / scale, (time + dur) / scale, from, ref.toLong()); time += dur; from += ref
                }
                return Index(keep.toByteArray(), parts)
            }
            at += size
        }
    }

    // ------------------------------------------------------------ a list of small files (Twitch, Kick and most others)

    fun hls(url: String): Index {
        val lines = String(bytes(url)).lines().map { it.trim() }; val parts = ArrayList<Part>(); var head = ByteArray(0); var time = 0.0; var length = 0.0; var size = -1L; var from = 0L; var next = 0L
        if (lines.none { it == "#EXTM3U" }) throw IOException("This is not a playlist")
        fun full(u: String) = URI(url).resolve(u.replace(" ", "%20").replace("|", "%7C")).toString()
        fun attribute(line: String, name: String) = Regex("$name=(\"([^\"]*)\"|[^,]*)").find(line)?.let { it.groupValues[2].ifEmpty { it.groupValues[1] }.trim('"') }
        for (l in lines) when {
            l.startsWith("#EXT-X-STREAM-INF") -> throw IOException("This playlist only lists other playlists")
            l.startsWith("#EXT-X-KEY") && attribute(l, "METHOD") != "NONE" -> throw IOException("This video is locked")
            l.startsWith("#EXT-X-MAP") -> {
                if (head.isNotEmpty()) throw IOException("This video changes format")
                val r = attribute(l, "BYTERANGE")?.split('@'); val u = full(attribute(l, "URI")!!)
                head = if (r == null) bytes(u) else { val a = r.getOrElse(1) { "0" }.toLong(); bytes(u, a, a + r[0].toLong() - 1) }
            }
            l.startsWith("#EXTINF:") -> length = l.substring(8).substringBefore(',').toDouble()
            l.startsWith("#EXT-X-BYTERANGE:") -> { val r = l.substring(17).split('@'); size = r[0].toLong(); from = r.getOrNull(1)?.toLong() ?: next }
            l.isNotEmpty() && !l.startsWith("#") -> { parts += Part(full(l), time, time + length, from, size); time += length; next = from + max(0, size); size = -1; from = 0 }
        }
        return Index(head, parts)
    }

    companion object {
        private const val WIDE = 6
        private const val PIECE = 1L shl 21

        /**
         * Which parts to listen to so the total stays under [most] bytes: whole minutes, evenly spread.
         * @param perSecond bytes per second, when the parts do not say how big they are
         */
        fun spaced(parts: List<Part>, most: Long, perSecond: Double): List<Part> {
            val all = parts.sumOf { if (it.size > 0) it.size.toDouble() else (it.end - it.start) * perSecond }; val every = Math.ceil(all / most).toInt()
            return if (every <= 1) parts else parts.filter { (it.start / 60).toInt() % every == 0 }
        }
    }
}
