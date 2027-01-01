package app.streamclipper.core

import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.io.File
import java.io.IOException
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.zip.CRC32
import java.util.zip.DeflaterOutputStream
import kotlin.math.abs
import kotlin.math.sin
import kotlin.random.Random
import kotlin.test.*

class ShrunkTest {
    private val dir = File.createTempFile("shrunk", "").also { it.delete(); it.mkdirs() }; private val r = Random(4)
    @AfterTest fun tidy() { dir.deleteRecursively() }
    private fun squeeze(b: ByteArray) = ByteArrayOutputStream().also { o -> DeflaterOutputStream(o).use { it.write(b) } }.toByteArray()
    private fun bytes(f: (DataOutputStream) -> Unit) = ByteArrayOutputStream().also { f(DataOutputStream(it)) }.toByteArray()

    /** A table as the tool on the computer writes it, and what has to come out of it. */
    private fun matrix(rows: Int, cols: Int, turned: Boolean, zero: Int): Pair<ByteArray, ByteArray> {
        val lanes = if (turned) cols else rows; val kinds = 3; val kind = IntArray(lanes) { r.nextInt(kinds) }; val step = IntArray(lanes) { r.nextInt(256, 9000) }; val low = intArrayOf(-3, -12, -100); val many = intArrayOf(7, 25, 201)
        val freq = Array(kinds) { k -> IntArray(many[k]) { 1 }.also { f -> var left = 4096 - f.size; while (left > 0) { val s = (many[k] / 2 + r.nextInt(-many[k] / 2, many[k] / 2 + 1) * r.nextDouble()).toInt(); val n = minOf(left, 9); f[s] += n; left -= n } } }
        val from = freq.map { f -> IntArray(f.size).also { for (i in 1 until f.size) it[i] = it[i - 1] + f[i - 1] } }; val draw = freq.map { f -> f.indices.flatMap { s -> List(f[s]) { s } } }
        val sym = IntArray(rows * cols) { i -> draw[kind[if (turned) i % cols else i / cols]][r.nextInt(4096)] }
        val plain = ByteArray(rows * cols) { i -> val l = if (turned) i % cols else i / cols; (Math.floorDiv((sym[i] + low[kind[l]]) * (step[l] * 256) + 32768, 65536) + zero).coerceIn(0, 255).toByte() }
        val head = bytes { h -> step.forEach { h.writeShort(it) }; kind.forEach { h.writeByte(it) }; h.writeByte(kinds); for (k in 0 until kinds) { h.writeShort(low[k]); h.writeShort(many[k]); freq[k].forEach { h.writeShort(it) } } }
        val packed = bytes { o ->
            o.writeByte('M'.code); o.writeInt(rows); o.writeInt(cols); o.writeByte(if (turned) 1 else 0); o.writeByte(zero); o.writeInt(head.size); squeeze(head).let { o.writeInt(it.size); o.write(it) }
            val high = maxOf(1, (1 shl 17) / cols)
            for (a in 0 until rows step high) {
                val back = ArrayList<Int>(); val x = longArrayOf(32768, 32768); val n = minOf(high, rows - a) * cols
                for (i in n - 1 downTo 0) { val k = kind[if (turned) i % cols else a + i / cols]; val s = sym[a * cols + i]; val f = freq[k][s].toLong(); var y = x[i and 1]; if (y >= f shl 19) { back += (y shr 8).toInt() and 255; back += y.toInt() and 255; y = y shr 16 }; x[i and 1] = (y / f shl 12) + y % f + from[k][s] }
                for (j in 1 downTo 0) for (q in 3 downTo 0) back += (x[j] shr (8 * q)).toInt() and 255
                o.writeInt(back.size); for (b in back.reversed()) o.writeByte(b)
            }
        }
        return packed to plain
    }
    private fun file(name: String, vararg parts: Pair<ByteArray, ByteArray>, harm: Int = 0) = bytes { o -> o.writeByte('F'.code); o.writeByte(name.length); o.writeBytes(name); val c = CRC32(); for ((p, b) in parts) { o.write(p); c.update(b) }; o.writeByte('C'.code); o.writeInt(c.value.toInt() + harm) }
    private fun plain(b: ByteArray) = bytes { o -> o.writeByte('B'.code); o.writeInt(b.size); squeeze(b).let { o.writeInt(it.size); o.write(it) } } to b
    private fun pack(vararg files: ByteArray) = "SCR1".toByteArray() + files.fold(ByteArray(0)) { a, b -> a + b } + 'E'.code.toByte()

    @Test fun `tables of numbers come out as the tool meant them`() {
        for (cores in listOf(1, 4)) {
            val a = r.nextBytes(70_001); val b = ByteArray(0); val m = matrix(700, 1024, false, 131); val t = matrix(1030, 512, true, 3); val odd = matrix(3, 333, false, 255)
            Shrunk.open(pack(file("x", plain(a), m, plain(b), t, odd), file("left out", plain(a)), file("y", plain(a))).inputStream(), dir, cores) { if (it == "y") "z" else it.takeIf { it == "x" } }
            assertContentEquals(a + m.second + t.second + odd.second, File(dir, "x").readBytes()); assertContentEquals(a, File(dir, "z").readBytes()); assertEquals(setOf("x", "z"), dir.list()!!.toSet())
        }
    }
    @Test fun `waves are worked out`() {
        val f = floatArrayOf(1f, 0.25f, 0.001f); val rows = 1001; val w = bytes { o -> o.writeByte('W'.code); o.writeInt(rows); o.writeInt(500); o.writeInt(3); f.forEach { o.writeFloat(it) } }
        val b = ByteBuffer.allocate(rows * 24).order(ByteOrder.LITTLE_ENDIAN).also { for (p in 500 downTo -500) for (x in f) { it.putFloat(StrictMath.sin((p * x).toDouble()).toFloat()); it.putFloat(StrictMath.cos((p * x).toDouble()).toFloat()) } }.array()
        Shrunk.open(pack(file("w", w to b)).inputStream(), dir, 3); val got = ByteBuffer.wrap(File(dir, "w").readBytes()).order(ByteOrder.LITTLE_ENDIAN); assertEquals(rows * 24, got.capacity()); assertTrue(abs(got.getFloat(0) - sin(500f)) < 1e-6)
    }
    @Test fun `a damaged one is refused`() {
        val m = matrix(300, 1024, false, 100); val good = pack(file("x", m)); fun bad(b: ByteArray) { assertFailsWith<IOException> { Shrunk.open(b.inputStream(), dir, 2) } }
        bad(pack(file("x", m, harm = 1))); bad(good.copyOf(good.size / 2)); bad(r.nextBytes(3000)); bad("SCR1".toByteArray() + r.nextBytes(3000)); repeat(40) { bad(good.copyOf().also { b -> val i = r.nextInt(7, good.size - 1); b[i] = (b[i] + r.nextInt(1, 255)).toByte() }) }
        Shrunk.open(good.inputStream(), dir, 2); assertContentEquals(m.second, File(dir, "x").readBytes())
    }
}
