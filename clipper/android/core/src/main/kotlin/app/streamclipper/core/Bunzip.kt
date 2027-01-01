package app.streamclipper.core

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

/**
 * Unpacks bzip2 on several cores. A bzip2 file is a row of blocks that do not need each other, but nothing says where
 * they are, so they are found by the 48-bit mark each starts with. It can sit at any bit. Checksums are not looked at:
 * whoever uses this must check the whole file.
 */
class Bunzip(private val raw: InputStream, cores: Int) : InputStream() {
    private val pool = Executors.newFixedThreadPool(cores); private val room = Semaphore(cores * 2); private val queue = LinkedBlockingQueue<Future<Block.Out>>(); private val end = Block.Out(ByteArray(0), 0)
    private val desk = ThreadLocal.withInitial { Block() }
    private val finder = thread {
        try { split { b, bit -> room.acquire(); queue += pool.submit(Callable { desk.get()!!.read(b, bit) }) }; queue += CompletableFuture.completedFuture(end) }
        catch (e: Throwable) { queue += CompletableFuture<Block.Out>().apply { completeExceptionally(e) } }
    }
    private var now = end; private var at = 0; private var over = false

    override fun read(): Int { val b = ByteArray(1); return if (read(b, 0, 1) < 0) -1 else b[0].toInt() and 255 }
    override fun read(b: ByteArray, off: Int, len: Int): Int {
        while (at >= now.size) {
            if (over) return -1
            now = try { queue.take().get() } catch (e: ExecutionException) { over = true; throw e.cause as? IOException ?: IOException(e.cause) }
            at = 0; if (now === end) over = true else room.release()
        }
        val n = min(len, now.size - at); System.arraycopy(now.bytes, at, b, off, n); at += n; return n
    }
    override fun close() { finder.interrupt(); pool.shutdownNow(); raw.close() }

    /** Hands over every block: the bytes it is in, and the bit its contents start at. */
    private fun split(take: (ByteArray, Int) -> Unit) {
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
                    if (from >= 0) take(hold.copyOfRange((from / 8 - base).toInt(), ((p + 7) / 8 - base).toInt()), (from and 7).toInt() + 48)
                    from = if (k < 8) p else -1
                }
            }
            held += n; val drop = (if (from >= 0) (from / 8 - base).toInt() else held - 8).coerceIn(0, held)
            if (drop > 0) { System.arraycopy(hold, drop, hold, 0, held - drop); held -= drop; base += drop }
        }
        if (from >= 0) throw IOException("The file ends too early")
    }

    private companion object {
        const val CHUNK = 1 shl 16
        const val MASK = 0xffffffffffffL; const val BLOCK = 0x314159265359L; const val LAST = 0x177245385090L
        /** For a byte inside a mark: at which of the 8 places, for either mark, it would fit. */
        fun table(byte: Int) = IntArray(256) { v -> var m = 0; for (k in 0 until 16) if ((((if (k < 8) BLOCK else LAST) shl (k and 7)) ushr (byte * 8)).toInt() and 255 == v) m = m or (1 shl k); m }
        val FIRST = table(1); val SECOND = table(2)
    }
}

/** Unpacks one block. Plain loops over plain arrays, because a phone has to do this for hundreds of megabytes. */
internal class Block {
    class Out(val bytes: ByteArray, val size: Int)
    private val chain = IntArray(MOST); private val pick = ByteArray(18_002); private val order = ByteArray(256); private val count = IntArray(256); private val lengths = IntArray(SYMBOLS)
    /** For each code book: what the next [FAST] bits mean (symbol * 32 + length), or 0 if the code is longer. Then the slow way for those. */
    private val quick = Array(6) { IntArray(1 shl FAST) }; private val last = Array(6) { IntArray(22) }; private val shift = Array(6) { IntArray(22) }; private val symbols = Array(6) { IntArray(SYMBOLS) }
    private var src = ByteArray(0); private var at = 0; private var bits = 0L; private var have = 0

    private fun bad(): Nothing = throw IOException("The file is damaged")
    private fun get(n: Int): Int { while (have < n) { bits = (bits shl 8) or (if (at < src.size) src[at].toLong() and 255 else 0); at++; have += 8 }; have -= n; return (bits ushr have).toInt() and ((1 shl n) - 1) }

    fun read(from: ByteArray, bit: Int): Out {
        src = from; at = bit / 8; bits = 0; have = 0; get(bit % 8); get(16); get(16)
        if (get(1) != 0) throw IOException("This kind of bzip2 is too old"); val origin = get(24)
        var used = 0; val groups = get(16); for (i in 0 until 16) if (groups ushr (15 - i) and 1 == 1) { val m = get(16); for (j in 0 until 16) if (m ushr (15 - j) and 1 == 1) order[used++] = (i * 16 + j).toByte() }
        val books = get(3); val picks = get(15); if (used == 0 || books !in 2..6 || picks == 0) bad()
        val front = intArrayOf(0, 1, 2, 3, 4, 5)
        for (i in 0 until picks) { var j = 0; while (get(1) == 1) if (++j >= books) bad(); val v = front[j]; while (j > 0) { front[j] = front[j - 1]; j-- }; front[0] = v; if (i < pick.size) pick[i] = v.toByte() }
        for (b in 0 until books) { var n = get(5); for (i in 0 until used + 2) { while (true) { if (n !in 1..20) bad(); if (get(1) == 0) break; n += if (get(1) == 0) 1 else -1 }; lengths[i] = n }; book(b, used + 2) }
        return unwind(symbols(used + 1, min(picks, pick.size)), origin)
    }

    private fun book(b: Int, size: Int) {
        val q = quick[b]; val l = last[b]; val s = shift[b]; val sym = symbols[b]; q.fill(0); l.fill(-1); var code = 0; var put = 0
        for (n in 1..20) {
            s[n] = code - put
            for (i in 0 until size) if (lengths[i] == n) { if (code ushr n != 0) bad(); sym[put++] = i; if (n <= FAST) { val a = code shl (FAST - n); java.util.Arrays.fill(q, a, a + (1 shl (FAST - n)), i shl 5 or n) }; code++ }
            l[n] = code - 1; code = code shl 1
        }
    }

    /** The coded part: fills [chain] with the block's bytes, still in their sorted order, and says how many there are. */
    private fun symbols(end: Int, picks: Int): Int {
        val src = src; val size = src.size; val chain = chain; val order = order; val count = count; count.fill(0)
        var b = bits; var h = have; var p = at; var n = 0; var group = 0; var left = 0; var run = 0; var weight = 1; var q = quick[0]; var book = 0
        while (true) {
            if (left == 0) { if (group == picks) bad(); book = pick[group++].toInt(); q = quick[book]; left = 50 }
            left--; if (h < 20) do { b = (b shl 8) or (if (p < size) src[p].toLong() and 255 else 0); p++; h += 8 } while (h <= 56)
            val look = q[(b ushr (h - FAST)).toInt() and ((1 shl FAST) - 1)]; var x = look ushr 5
            if (look != 0) h -= look and 31
            else { val l = last[book]; var k = FAST; var v: Int; do { if (++k > 20) bad(); v = (b ushr (h - k)).toInt() and ((1 shl k) - 1) } while (v > l[k]); h -= k; v -= shift[book][k]; if (v < 0 || v >= SYMBOLS) bad(); x = symbols[book][v] }
            if (x < 2) { run += weight shl x; weight = weight shl 1; if (run > MOST) bad(); continue }          // the first byte of the list again, this many times
            if (run > 0) { if (n + run > MOST) bad(); val c = order[0].toInt() and 255; java.util.Arrays.fill(chain, n, n + run, c); count[c] += run; n += run; run = 0; weight = 1 }
            if (x == end) break
            var j = x - 1; val c = order[j]; if (j < 12) while (j > 0) { order[j] = order[j - 1]; j-- } else System.arraycopy(order, 0, order, 1, j)
            order[0] = c; if (n == MOST) bad(); val v = c.toInt() and 255; chain[n++] = v; count[v]++
        }
        if (p - h / 8 > size) bad(); return n
    }

    /** Puts the bytes back in their own order, and runs of one byte back to their length. */
    private fun unwind(n: Int, origin: Int): Out {
        if (origin >= n) bad(); val chain = chain; val count = count; var sum = 0
        for (i in 0..255) { val c = count[i]; count[i] = sum; sum += c }
        for (i in 0 until n) { val k = count[chain[i] and 255]++; chain[k] = chain[k] or (i shl 8) }
        var out = ByteArray(n + n / 16 + 300); var w = 0; var t = chain[origin] ushr 8; var same = 0; var before = -1
        for (i in 0 until n) {
            t = chain[t]; val c = t and 255; t = t ushr 8; if (w + 256 > out.size) out = out.copyOf(out.size * 2)
            if (same == 4) { java.util.Arrays.fill(out, w, w + c, before.toByte()); w += c; same = 0; before = -1 }
            else { out[w++] = c.toByte(); if (c == before) same++ else { same = 1; before = c } }
        }
        return Out(out, w)
    }

    private companion object { const val MOST = 900_000; const val FAST = 11; const val SYMBOLS = 258 }
}
