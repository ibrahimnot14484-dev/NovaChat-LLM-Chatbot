package app.streamclipper.core

import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.io.InputStream
import java.util.concurrent.Callable
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ExecutionException
import java.util.concurrent.Executors
import java.util.concurrent.Future
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.Semaphore
import kotlin.concurrent.thread
import kotlin.math.min
import org.apache.commons.compress.compressors.bzip2.BZip2CompressorInputStream

/**
 * Unpacks bzip2 on several cores. A bzip2 file is a row of blocks that do not need each other, but nothing says where
 * they are, so they are found by the 48-bit mark each starts with. It can sit at any bit. Every block is then
 * unpacked as a small file of its own.
 */
class Bunzip(private val raw: InputStream, cores: Int) : InputStream() {
    private val pool = Executors.newFixedThreadPool(cores); private val room = Semaphore(cores * 2); private val queue = LinkedBlockingQueue<Future<ByteArray>>(); private val end = ByteArray(0)
    private val finder = thread {
        try { split { b -> room.acquire(); queue += pool.submit(Callable { unpack(b) }) }; queue += CompletableFuture.completedFuture(end) }
        catch (e: Throwable) { queue += CompletableFuture<ByteArray>().apply { completeExceptionally(e) } }
    }
    private var now = end; private var at = 0; private var over = false

    override fun read(): Int { val b = ByteArray(1); return if (read(b, 0, 1) < 0) -1 else b[0].toInt() and 255 }
    override fun read(b: ByteArray, off: Int, len: Int): Int {
        while (at >= now.size) {
            if (over) return -1
            now = try { queue.take().get() } catch (e: ExecutionException) { over = true; throw e.cause as? IOException ?: IOException(e.cause) }
            at = 0; if (now === end) over = true else room.release()
        }
        val n = min(len, now.size - at); System.arraycopy(now, at, b, off, n); at += n; return n
    }
    override fun close() { finder.interrupt(); pool.shutdownNow(); raw.close() }

    private fun split(take: (ByteArray) -> Unit) {
        var hold = ByteArray(1 shl 21); var held = 0; var base = 0L          // hold[0] is byte number base of the file
        var from = -1L; var w = 0L                                          // first bit of the block being read; the last 8 bytes
        while (true) {
            if (held + CHUNK > hold.size) hold = hold.copyOf(hold.size * 2)
            val n = raw.read(hold, held, CHUNK); if (n < 0) break
            if (base == 0L && held == 0 && n >= 3 && String(hold, 0, 3, Charsets.ISO_8859_1) != "BZh") throw IOException("This is not a bzip2 file")
            for (i in held until held + n) {
                w = (w shl 8) or (hold[i].toLong() and 255)
                val fits = FIRST[(w ushr 8).toInt() and 255] and SECOND[(w ushr 16).toInt() and 255]; if (fits == 0) continue
                for (k in 0 until 16) if (fits ushr k and 1 == 1 && (w ushr (k and 7)) and MASK == (if (k < 8) BLOCK else LAST)) {
                    val p = (base + i + 1) * 8 - (k and 7) - 48; if (p < 0) continue
                    if (from >= 0) take(alone(hold, from - base * 8, p - base * 8))
                    from = if (k < 8) p else -1
                }
            }
            held += n; val drop = (if (from >= 0) (from / 8 - base).toInt() else held - 8).coerceIn(0, held)
            if (drop > 0) { System.arraycopy(hold, drop, hold, 0, held - drop); held -= drop; base += drop }
        }
        if (from >= 0) throw IOException("The file ends too early")
    }

    /** Bits [a] to [b] as a complete little bzip2 file. */
    private fun alone(s: ByteArray, a: Long, b: Long): ByteArray {
        val bits = (b - a).toInt(); val whole = bits / 8; val out = ByteArray(4 + (bits + 48 + 32 + 7) / 8); val shift = (a and 7).toInt(); val p = (a / 8).toInt()
        out[0] = 'B'.code.toByte(); out[1] = 'Z'.code.toByte(); out[2] = 'h'.code.toByte(); out[3] = '9'.code.toByte()
        fun byte(i: Int) = (((s[p + i].toInt() and 255) shl shift) or (if (shift == 0) 0 else (s[p + i + 1].toInt() and 255) ushr (8 - shift))) and 255
        for (i in 0 until whole) out[4 + i] = byte(i).toByte()
        var at = 4 + whole; var left = bits % 8; var acc = if (left > 0) (byte(whole) ushr (8 - left)).toLong() else 0L
        fun put(v: Long, n: Int) { for (k in n - 1 downTo 0) { acc = (acc shl 1) or ((v ushr k) and 1); if (++left == 8) { out[at++] = acc.toByte(); acc = 0; left = 0 } } }
        var sum = 0L; for (i in 10..13) sum = (sum shl 8) or (out[i].toLong() and 255)          // with one block, the checksum of the file is that of the block
        put(LAST, 48); put(sum, 32); if (left > 0) put(0, 8 - left); return out
    }

    private fun unpack(b: ByteArray): ByteArray {
        val out = ByteArrayOutputStream(900_000); val buf = ByteArray(1 shl 16)
        BZip2CompressorInputStream(ByteArrayInputStream(b)).use { i -> while (true) { val n = i.read(buf); if (n < 0) break; out.write(buf, 0, n) } }
        return out.toByteArray()
    }

    private companion object {
        const val CHUNK = 1 shl 16
        const val MASK = 0xffffffffffffL; const val BLOCK = 0x314159265359L; const val LAST = 0x177245385090L
        /** For a byte inside a mark: at which of the 8 places, for either mark, it would fit. */
        fun table(byte: Int) = IntArray(256) { v -> var m = 0; for (k in 0 until 16) if ((((if (k < 8) BLOCK else LAST) shl (k and 7)) ushr (byte * 8)).toInt() and 255 == v) m = m or (1 shl k); m }
        val FIRST = table(1); val SECOND = table(2)
    }
}
