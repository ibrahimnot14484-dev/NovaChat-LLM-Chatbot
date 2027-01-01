package app.streamclipper.core

import com.sun.net.httpserver.HttpServer
import java.io.File
import java.io.IOException
import java.net.InetSocketAddress
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger
import org.junit.Assume.assumeTrue
import kotlin.math.abs
import kotlin.test.*

class FetchTest {
    private val dir = File.createTempFile("fetch", "").also { it.delete(); it.mkdirs() }
    private var trouble = 0; private val calls = AtomicInteger(); private var longest = 0L
    private val server = HttpServer.create(InetSocketAddress("127.0.0.1", 0), 0).apply {
        executor = Executors.newCachedThreadPool()
        createContext("/") { x ->
            val n = calls.incrementAndGet(); val f = File(dir, x.requestURI.path.trim('/'))
            when {
                !f.exists() -> x.sendResponseHeaders(404, -1)
                trouble > 0 && n % trouble == 0 -> x.sendResponseHeaders(503, -1)
                else -> { val r = x.requestHeaders.getFirst("Range")?.removePrefix("bytes=")?.split('-')?.map { it.toLong() }; val all = f.readBytes()
                    val a = r?.get(0) ?: 0; val b = minOf(r?.get(1) ?: Long.MAX_VALUE, all.size - 1L); synchronized(dir) { longest = maxOf(longest, b - a) }
                    if (b < a) { x.sendResponseHeaders(416, -1); return@createContext x.close() }
                    if (r != null) x.responseHeaders.add("Content-Range", "bytes $a-$b/${all.size}"); x.sendResponseHeaders(if (r != null) 206 else 200, b - a + 1); x.responseBody.write(all, a.toInt(), (b - a + 1).toInt()) }
            }
            x.close()
        }
        start()
    }
    private val base = "http://127.0.0.1:${server.address.port}"
    @AfterTest fun tidy() { server.stop(0); dir.deleteRecursively() }

    private fun sh(vararg c: String): String { val p = ProcessBuilder(*c).directory(dir).redirectErrorStream(true).start(); val s = String(p.inputStream.readAllBytes()); assertEquals(0, p.waitFor(), s); return s }
    /** A minute and a half whose picture gets brighter with time, so any frame tells when it is from. */
    private fun film(vararg out: String) {
        assumeTrue(runCatching { ProcessBuilder("ffmpeg", "-version").start().waitFor() == 0 }.getOrDefault(false))
        sh("ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=black:s=160x90:r=10:d=90,geq=lum='16+2*T':cb=128:cr=128", "-f", "lavfi", "-i", "sine=440:r=44100:d=90", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "10", "-g", "50", "-keyint_min", "50", "-sc_threshold", "0", "-c:a", "aac", *out)
    }
    private fun check(file: String, from: Double, to: Double, shift: Double?) {
        val off = if (shift == null) arrayOf("-copyts") else emptyArray(); val set = if (shift == null) emptyArray() else arrayOf("-output_ts_offset", "$shift")
        sh("ffmpeg", "-v", "error", "-y", *off, "-i", file, "-map", "0", "-c", "copy", *set, "x.mkv")
        val t = sh("ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0", "x.mkv").trim().lines().map { it.trim(',').toDouble() }.sorted()
        assertTrue(t.first() <= from + 0.05 && t.first() > from - 6 && t.last() > to - 0.2 && t.last() < to + 6, "${t.first()} to ${t.last()}")
        val luma = ProcessBuilder("ffmpeg", "-v", "error", "-i", "x.mkv", "-vf", "scale=1:1", "-pix_fmt", "gray", "-f", "rawvideo", "-").directory(dir).start().inputStream.readAllBytes().map { it.toInt() and 255 }
        // Brightness says when the frame was filmed (studio range 16 to 235 comes out as 0 to 255).
        for (i in luma.indices step 20) assertTrue(abs((luma[i] * 219 / 255.0) / 2 - t[i]) < 1.3, "frame $i: ${luma[i]} at ${t[i]}")
    }

    @Test fun `a few seconds out of a youtube style file`() {
        film("-map", "0:v", "-f", "dash", "-single_file", "1", "-seg_duration", "5", "-global_sidx", "1", "m.mpd"); val f = dir.listFiles()!!.first { it.name.endsWith(".mp4") || it.name.endsWith(".m4s") }.name; trouble = 4
        val get = Fetch(); val ix = get.dash("$base/$f"); assertEquals(18, ix.parts.size); assertEquals(90.0, ix.parts.last().end, 0.2)
        get.save(ix.head, ix.between(41.0, 52.0), File(dir, "cut.mp4")); check("cut.mp4", 41.0, 52.0, null); assertTrue(longest < 1 shl 21)
    }
    @Test fun `a few seconds out of a twitch style playlist`() {
        film("-f", "hls", "-hls_time", "5", "-hls_list_size", "0", "-hls_segment_filename", "s%d.ts", "m.m3u8"); trouble = 5
        val get = Fetch(); val ix = get.hls("$base/m.m3u8"); val want = ix.between(33.0, 47.0); var last = 0.0
        get.save(ix.head, want, File(dir, "cut.ts")) { last = it }; assertEquals(1.0, last); check("cut.ts", 33.0, 47.0, want.first().start)
    }
    @Test fun `a playlist of mp4 pieces`() {
        film("-f", "hls", "-hls_time", "5", "-hls_list_size", "0", "-hls_segment_type", "fmp4", "-hls_flags", "single_file", "m.m3u8")
        val get = Fetch(); val ix = get.hls("$base/m.m3u8"); assertTrue(ix.head.isNotEmpty()); val want = ix.between(20.0, 31.0)
        get.save(ix.head, want, File(dir, "cut.mp4")); check("cut.mp4", 20.0, 31.0, null)
    }
    @Test fun `a big download asks for the way once, and again when it stops working`() {
        val all = kotlin.random.Random(3).nextBytes(23_456_789); File(dir, "big").writeBytes(all); var asked = 0; val used = AtomicInteger()
        server.createContext("/go") { x -> asked++; x.responseHeaders.add("Location", "/way/$asked"); x.sendResponseHeaders(302, -1); x.close() }
        server.createContext("/way") { x -> val old = x.requestURI.path.endsWith("/1") && used.incrementAndGet() > 5
            val (a, b) = x.requestHeaders.getFirst("Range").removePrefix("bytes=").split('-').map { it.toInt() }
            if (old) x.sendResponseHeaders(403, -1) else { x.responseHeaders.add("Content-Range", "bytes $a-$b/${all.size}"); x.sendResponseHeaders(206, b - a + 1L); x.responseBody.write(all, a, b - a + 1) }; x.close() }
        val got = java.io.ByteArrayOutputStream(); Fetch().stream("$base/go", 1000, all.size.toLong()) { got.write(it) }
        assertContentEquals(all.copyOfRange(1000, all.size), got.toByteArray()); assertEquals(2, asked)
    }
    @Test fun `trouble is reported, not hidden`() {
        assertEquals(404, assertFailsWith<Fetch.Refused> { Fetch().bytes("$base/none") }.code)
        File(dir, "a.m3u8").writeText("#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI=\"k\"\n#EXTINF:5,\na.ts\n"); assertFailsWith<IOException> { Fetch().hls("$base/a.m3u8") }
        File(dir, "b.mp4").writeBytes(ByteArray(300000) { 1 }); assertFailsWith<IOException> { Fetch().dash("$base/b.mp4") }
        assertFailsWith<IOException> { Fetch(stopped = { true }).bytes("$base/b.mp4") }
    }
    @Test fun `a very long stream is sampled in whole minutes`() {
        val p = (0 until 720 * 6).map { Fetch.Part("u", it * 10.0, it * 10 + 10.0, 0, -1) }
        assertEquals(p.size, Fetch.spaced(p, 1_000_000_000, 20000.0).size); val few = Fetch.spaced(p, 250_000_000, 20000.0)
        assertEquals(p.size / 4, few.size); assertEquals(6, few.count { it.start < 240 })
    }
}
