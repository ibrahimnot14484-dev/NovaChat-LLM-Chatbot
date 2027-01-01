package app.streamclipper.core

import com.sun.net.httpserver.HttpServer
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.net.InetSocketAddress
import java.security.MessageDigest
import java.util.concurrent.Executors
import kotlin.random.Random
import kotlin.test.*
import org.apache.commons.compress.archivers.tar.TarArchiveEntry
import org.apache.commons.compress.archivers.tar.TarArchiveOutputStream
import org.apache.commons.compress.compressors.bzip2.BZip2CompressorOutputStream

class PackTest {
    private val dir = File.createTempFile("pack", "").also { it.delete(); it.mkdirs() }; private val part = File(dir, "p"); private val out = File(dir, "out")
    private val big = Random(1).nextBytes(5_300_000); private val words = "a b c\n".repeat(900).toByteArray()
    private var file = ByteArrayOutputStream().also { b -> TarArchiveOutputStream(BZip2CompressorOutputStream(b)).use { t ->
        for ((n, d) in listOf("x/test/0.wav" to ByteArray(70000), "x/encoder.onnx" to big, "x/tokens.txt" to words)) { t.putArchiveEntry(TarArchiveEntry(n).apply { size = d.size.toLong() }); t.write(d); t.closeArchiveEntry() } } }.toByteArray()
    private val sha = MessageDigest.getInstance("SHA-256").digest(file).joinToString("") { "%02x".format(it) }
    private var sent = 0L; private var limit = Long.MAX_VALUE
    private val server = HttpServer.create(InetSocketAddress("127.0.0.1", 0), 0).apply { executor = Executors.newCachedThreadPool()
        createContext("/") { x -> val (a, b) = x.requestHeaders.getFirst("Range").removePrefix("bytes=").split('-').map { it.toInt() }
            if (b > limit) x.sendResponseHeaders(404, -1) else { x.responseHeaders.add("Content-Range", "bytes $a-$b/${file.size}"); x.sendResponseHeaders(206, b - a + 1L); x.responseBody.write(file, a, b - a + 1); synchronized(dir) { sent += b - a + 1 } }; x.close() }; start() }
    @AfterTest fun tidy() { server.stop(0); dir.deleteRecursively() }
    private fun get(stopped: () -> Boolean = { false }, progress: (Double) -> Unit = {}) = Pack.get("http://127.0.0.1:${server.address.port}/f", file.size.toLong(), sha, part, out, { if (it == "tokens.txt") "t" else it.takeIf { n -> n.startsWith("enc") } }, stopped, progress)
    private fun right() { assertEquals(setOf("t", "encoder.onnx"), out.list()!!.toSet()); assertContentEquals(big, File(out, "encoder.onnx").readBytes()); assertContentEquals(words, File(out, "t").readBytes()); assertFalse(part.exists()) }

    @Test fun `unpacking on several cores gives the same bytes`() {
        val r = Random(5); fun squeeze(d: ByteArray, level: Int) = ByteArrayOutputStream().also { o -> BZip2CompressorOutputStream(o, level).use { it.write(d) } }.toByteArray()
        fun check(packed: ByteArray, plain: ByteArray) { for (cores in listOf(1, 4)) assertContentEquals(plain, Bunzip(packed.inputStream(), cores).use { it.readBytes() }) }
        for (size in listOf(0, 1, 50, 99_999, 100_001, 3_000_000)) for (level in listOf(1, 9)) for (kind in 0..2) {
            val d = ByteArray(size) { i -> when (kind) { 0 -> r.nextInt().toByte(); 1 -> (i / 70_000).toByte(); else -> "the cat sat on the mat and "[(i * 7 + i / 13) % 27].code.toByte() } }; check(squeeze(d, level), d)
        }
        val a = r.nextBytes(1_500_000); val b = ByteArray(400_000) { 7 }; check(squeeze(a, 9) + squeeze(b, 3), a + b)              // two files one after the other
        val cut = squeeze(a, 9).let { it.copyOf(it.size / 2) }; assertFailsWith<IOException> { Bunzip(cut.inputStream(), 3).use { it.readBytes() } }
        assertFailsWith<IOException> { Bunzip(ByteArray(5000).inputStream(), 3).use { it.readBytes() } }
    }
    @Test fun `unpacks what is wanted`() { var last = 0.0; get { assertTrue(it >= last - 1e-9); last = it }; right(); assertTrue(last > 0.95, "$last") }
    @Test fun `carries on after a broken download`() {
        limit = 4_500_000; assertFailsWith<IOException> { get() }; val had = part.length(); assertTrue(had in 1L until file.size, "$had"); assertFalse(out.exists())
        limit = Long.MAX_VALUE; sent = 0; get(); right(); assertTrue(sent <= file.size - had + 1, "asked for $sent again")
    }
    @Test fun `stops when told to`() { assertFailsWith<IOException> { get({ part.length() > 0 }) }; get(); right() }
    @Test fun `a damaged file is thrown away`() {
        val good = file; file = file.copyOf().also { it[3_000_000] = (it[3_000_000] + 1).toByte() }; assertFailsWith<IOException> { get() }; assertFalse(part.exists()); assertFalse(out.exists()); file = good; get(); right()
    }
}
