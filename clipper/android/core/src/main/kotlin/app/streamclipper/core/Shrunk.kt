package app.streamclipper.core

import java.io.DataInputStream
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.ArrayDeque
import java.util.concurrent.Callable
import java.util.concurrent.ExecutionException
import java.util.concurrent.Executors
import java.util.concurrent.Future
import java.util.concurrent.FutureTask
import java.util.zip.CRC32
import java.util.zip.Inflater

/**
 * Unpacks a speech reader that tools/small_reader.py made small. Its big tables of numbers keep only the digits that matter for
 * reading speech, and come out in the form the speech engine knows, so the engine runs as before.
 *
 * The file: "SCR1", then pieces that start with a letter. F name: a file starts. B: plain bytes, deflated. W: rows of sines and
 * cosines, which are worked out here. M: a table of numbers. C: checksum of the file that ends here. E: the end.
 */
object Shrunk {
    private const val PART = 1 shl 17                   // numbers that one core works on at a time

    /** @param want picks files by name and says what to call them in [dir]. Null leaves one out */
    fun open(input: InputStream, dir: File, cores: Int, want: (String) -> String? = { it }) {
        val d = DataInputStream(input); if (d.readInt() != 0x53435231) throw IOException("not a speech reader")
        val pool = Executors.newFixedThreadPool(cores) { r -> Thread(r).apply { isDaemon = true } }; var out: OutputStream? = null; val sum = CRC32(); val line = ArrayDeque<Future<ByteArray>>()
        fun write(leave: Int) { while (line.size > leave) { val b = try { line.poll()!!.get() } catch (e: ExecutionException) { throw IOException("damaged", e.cause) }; sum.update(b); out?.write(b) } }
        try {
            while (true) {
                when (d.readByte().toInt().toChar()) {
                    'F' -> { val n = ByteArray(d.readUnsignedByte()).also { d.readFully(it) }; val name = want(String(n)); out = name?.let { File(dir, File(it).name).outputStream() }; sum.reset() }
                    'B' -> { val size = d.readInt(); val b = bytes(d); line += FutureTask { inflate(b, size) }.also { it.run() } }
                    'W' -> { val rows = d.readInt(); val first = d.readInt(); val f = FloatArray(d.readInt()) { d.readFloat() }; for (a in 0 until rows step 200) { val n = minOf(200, rows - a); line += pool.submit(Callable { waves(f, first - a, n) }) }; write(3 * cores) }
                    'M' -> { val m = Matrix(d); repeat(m.parts) { k -> val b = bytes(d); line += pool.submit(Callable { m.part(k, b) }); write(6 * cores) } }
                    'C' -> { write(0); val right = d.readInt() == sum.value.toInt(); out?.close(); out = null; if (!right) throw IOException("damaged") }
                    'E' -> return
                    else -> throw IOException("damaged")
                }
            }
        } catch (e: RuntimeException) { throw IOException("damaged", e) } finally { pool.shutdownNow(); out?.close() }
    }
    private fun bytes(d: DataInputStream): ByteArray { val n = d.readInt(); if (n !in 0..(1 shl 26)) throw IOException("damaged"); return ByteArray(n).also { d.readFully(it) } }
    private fun inflate(b: ByteArray, size: Int): ByteArray { val z = Inflater(); try { z.setInput(b); val r = ByteArray(size); var n = 0; while (n < size) { val k = z.inflate(r, n, size - n); if (k <= 0) throw IOException("damaged"); n += k }; return r } finally { z.end() } }

    /** Row p holds sin(p f0), cos(p f0), sin(p f1), ... as little-endian floats, for p = first, first - 1, ... StrictMath gives the same on every phone. */
    private fun waves(f: FloatArray, first: Int, rows: Int): ByteArray {
        val r = ByteArray(rows * f.size * 8); var at = 0
        fun put(v: Double) { val i = v.toFloat().toRawBits(); r[at] = i.toByte(); r[at + 1] = (i shr 8).toByte(); r[at + 2] = (i shr 16).toByte(); r[at + 3] = (i shr 24).toByte(); at += 4 }
        for (p in first downTo first - rows + 1) for (x in f) { val a = (p.toFloat() * x).toDouble(); put(StrictMath.sin(a)); put(StrictMath.cos(a)) }
        return r
    }

    /**
     * A table of bytes. Each was rounded to a multiple of a step, which goes with its row, or with its column if [turned]. The multiples
     * are written with rANS, 12 bits of probability, two states taking turns; rows (or columns) of like size share a table of probabilities.
     */
    private class Matrix(d: DataInputStream) {
        val rows = d.readInt(); val cols = d.readInt(); val turned = d.readByte().toInt() == 1; val zero = d.readUnsignedByte(); private val lanes = if (turned) cols else rows
        private val step: IntArray; private val kind: IntArray; private val low: IntArray; private val code: Array<IntArray>
        private val high = (PART / cols).coerceAtLeast(1); val parts = (rows + high - 1) / high
        init {
            if (rows !in 1..65536 || cols !in 1..65536) throw IOException("damaged")
            val size = d.readInt(); if (size !in 0..(1 shl 24)) throw IOException("damaged"); val h = DataInputStream(inflate(bytes(d), size).inputStream())
            step = IntArray(lanes) { h.readUnsignedShort() shl 8 }; kind = IntArray(lanes) { h.readUnsignedByte() }; val kinds = h.readUnsignedByte(); low = IntArray(kinds)
            code = Array(kinds) { k ->
                low[k] = h.readShort().toInt(); val n = h.readUnsignedShort(); if (n !in 1..256) throw IOException("damaged"); val t = IntArray(4096); var at = 0
                for (s in 0 until n) { val f = h.readUnsignedShort(); for (i in 0 until f) t[at + i] = ((f - 1) shl 20) or (i shl 8) or s; at += f }
                if (at != 4096) throw IOException("damaged"); t
            }
        }
        fun part(k: Int, b: ByteArray): ByteArray {
            val from = k * high; val n = minOf(high, rows - from); val r = ByteArray(n * cols); var at = 8; var i = 0
            fun int(p: Int) = (b[p].toInt() and 255) or ((b[p + 1].toInt() and 255) shl 8) or ((b[p + 2].toInt() and 255) shl 16) or ((b[p + 3].toInt() and 255) shl 24)
            var x = int(0); var y = int(4)
            for (row in from until from + n) {
                var t = code[0]; var s = 0; var l = 0; if (!turned) { val c = kind[row]; t = code[c]; l = low[c]; s = step[row] }
                for (col in 0 until cols) {
                    if (turned) { val c = kind[col]; t = code[c]; l = low[c]; s = step[col] }
                    val e = t[x and 4095]; var z = ((e ushr 20) + 1) * (x ushr 12) + ((e ushr 8) and 4095)
                    if (z < 32768) { z = (z shl 16) or (b[at].toInt() and 255) or ((b[at + 1].toInt() and 255) shl 8); at += 2 }
                    x = y; y = z
                    val v = ((((e and 255) + l) * s + 32768) shr 16) + zero; r[i++] = (if (v < 0) 0 else if (v > 255) 255 else v).toByte()
                }
            }
            if (at != b.size || x != 32768 || y != 32768) throw IOException("damaged"); return r
        }
    }
}
