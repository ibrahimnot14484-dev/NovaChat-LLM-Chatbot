package app.streamclipper.core

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/** A small picture, 4 bytes a pixel in the order red, green, blue, anything. */
class Picture(val w: Int, val h: Int, val rgba: ByteArray)

/** All values are shares of the picture, 0 to 1. */
data class Box(val x: Double, val y: Double, val w: Double, val h: Double, val score: Double = 1.0) {
    val cx get() = x + w / 2
    val cy get() = y + h / 2
    fun overlap(o: Box): Double {
        val i = max(0.0, min(x + w, o.x + o.w) - max(x, o.x)) * max(0.0, min(y + h, o.y + o.h) - max(y, o.y))
        return i / (w * h + o.w * o.h - i + 1e-9)
    }
}

/** Finds faces (YuNet) and people (YOLOX-nano). Both are small enough to run many times a second on a phone. */
class Detector(faceModel: ByteArray, personModel: ByteArray, threads: Int = 2) : AutoCloseable {
    private val env = OrtEnvironment.getEnvironment()
    private val options = OrtSession.SessionOptions().apply { setIntraOpNumThreads(threads) }
    private val face = env.createSession(faceModel, options)
    private val person = env.createSession(personModel, options)

    private fun buffer(size: Int): FloatBuffer = ByteBuffer.allocateDirect(size * 4).order(ByteOrder.nativeOrder()).asFloatBuffer()
    private var faceIn: FloatBuffer? = null; private var faceW = 0; private var faceH = 0
    private val personIn = buffer(3 * SIDE * SIDE)

    fun faces(p: Picture): List<Box> {
        val w = (p.w + 31) / 32 * 32; val h = (p.h + 31) / 32 * 32
        if (w != faceW || h != faceH) { faceIn = buffer(3 * w * h); faceW = w; faceH = h }
        val b = faceIn!!; val n = w * h
        for (y in 0 until p.h) for (x in 0 until p.w) {                     // blue, green, red planes, 0 to 255
            val s = (y * p.w + x) * 4; val d = y * w + x
            b.put(d, (p.rgba[s + 2].toInt() and 255).toFloat()); b.put(n + d, (p.rgba[s + 1].toInt() and 255).toFloat()); b.put(2 * n + d, (p.rgba[s].toInt() and 255).toFloat())
        }
        val found = ArrayList<Box>()
        OnnxTensor.createTensor(env, b, longArrayOf(1, 3, h.toLong(), w.toLong())).use { t ->
            face.run(mapOf("input" to t)).use { r ->
                fun out(name: String) = (r.get(name).get() as OnnxTensor).floatBuffer
                for (stride in intArrayOf(8, 16, 32)) {
                    val cls = out("cls_$stride"); val obj = out("obj_$stride"); val box = out("bbox_$stride"); val cols = w / stride
                    for (i in 0 until cols * (h / stride)) {
                        val score = sqrt(cls[i].coerceIn(0f, 1f) * obj[i].coerceIn(0f, 1f)).toDouble()
                        if (score < 0.6) continue
                        val cx = (i % cols + box[i * 4]) * stride; val cy = (i / cols + box[i * 4 + 1]) * stride
                        val bw = exp(box[i * 4 + 2]) * stride; val bh = exp(box[i * 4 + 3]) * stride
                        found += Box((cx - bw / 2.0) / p.w, (cy - bh / 2.0) / p.h, bw.toDouble() / p.w, bh.toDouble() / p.h, score)
                    }
                }
            }
        }
        return best(found, 0.3)
    }

    fun people(p: Picture): List<Box> {
        val k = min(SIDE.toDouble() / p.w, SIDE.toDouble() / p.h); val w = (p.w * k).toInt(); val h = (p.h * k).toInt(); val n = SIDE * SIDE
        for (y in 0 until SIDE) for (x in 0 until SIDE) {
            val d = y * SIDE + x
            if (x >= w || y >= h) { personIn.put(d, 114f); personIn.put(n + d, 114f); personIn.put(2 * n + d, 114f); continue }
            val s = (min(p.h - 1, (y / k).toInt()) * p.w + min(p.w - 1, (x / k).toInt())) * 4
            personIn.put(d, (p.rgba[s + 2].toInt() and 255).toFloat()); personIn.put(n + d, (p.rgba[s + 1].toInt() and 255).toFloat()); personIn.put(2 * n + d, (p.rgba[s].toInt() and 255).toFloat())
        }
        val found = ArrayList<Box>()
        OnnxTensor.createTensor(env, personIn, longArrayOf(1, 3, SIDE.toLong(), SIDE.toLong())).use { t ->
            person.run(mapOf("images" to t)).use { r ->
                val o = (r.get(0) as OnnxTensor).floatBuffer; var i = 0
                for (stride in intArrayOf(8, 16, 32)) { val cols = SIDE / stride
                    for (gy in 0 until cols) for (gx in 0 until cols) {
                        val a = i++ * 85; val score = (o[a + 4] * o[a + 5]).toDouble()
                        if (score < 0.4) continue
                        val cx = (o[a] + gx) * stride / k; val cy = (o[a + 1] + gy) * stride / k; val bw = exp(o[a + 2].toDouble()) * stride / k; val bh = exp(o[a + 3].toDouble()) * stride / k
                        val x0 = ((cx - bw / 2) / p.w).coerceIn(0.0, 1.0); val y0 = ((cy - bh / 2) / p.h).coerceIn(0.0, 1.0)
                        found += Box(x0, y0, ((cx + bw / 2) / p.w).coerceIn(0.0, 1.0) - x0, ((cy + bh / 2) / p.h).coerceIn(0.0, 1.0) - y0, score)
                    }
                }
            }
        }
        return best(found, 0.5)
    }

    private fun best(all: List<Box>, limit: Double): List<Box> {
        val out = ArrayList<Box>()
        for (b in all.sortedByDescending { it.score }) if (b.w > 0 && b.h > 0 && out.none { it.overlap(b) > limit }) out += b
        return out
    }

    override fun close() { face.close(); person.close(); options.close() }

    private companion object { const val SIDE = 416 }
}
