package app.streamclipper

import android.content.Context
import android.graphics.Bitmap
import android.media.MediaCodec
import android.media.MediaCodecInfo.CodecCapabilities
import android.media.MediaCodecInfo.CodecProfileLevel
import android.media.MediaCodecInfo.EncoderCapabilities
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import android.opengl.GLES20.*
import android.os.SystemClock
import android.util.Log
import android.view.Surface
import app.streamclipper.core.Box
import app.streamclipper.core.Camera
import app.streamclipper.core.Detector
import app.streamclipper.core.Glance
import app.streamclipper.core.Layer
import app.streamclipper.core.Picture
import app.streamclipper.core.Plan
import app.streamclipper.core.Sample
import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.File
import java.io.IOException
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.Callable
import java.util.concurrent.Future
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** What is where in a stretch of video. Kept next to the clip, so changing the framing later is quick. */
class Scan(val w: Int, val h: Int, val samples: List<Sample>, val glances: List<Glance>, val webcam: Box?) {
    val aspect get() = w.toDouble() / h

    fun save(f: File) = DataOutputStream(f.outputStream().buffered(1 shl 16)).use { o ->
        fun put(b: Box) { o.writeDouble(b.x); o.writeDouble(b.y); o.writeDouble(b.w); o.writeDouble(b.h); o.writeDouble(b.score) }
        o.writeInt(1); o.writeInt(w); o.writeInt(h); o.writeInt(samples.size)
        for (s in samples) { o.writeDouble(s.t); for (l in listOf(s.faces, s.people)) { o.writeInt(l.size); l.forEach(::put) } }
        o.writeInt(glances.size); for (g in glances) { o.writeDouble(g.t); o.write(g.rgb) }
        o.writeBoolean(webcam != null); webcam?.let(::put)
    }

    companion object {
        /** Seconds between two looks for faces. */
        internal var every = 0.2

        /** For a video that could not be watched: its size, and nothing in it. */
        fun blind(f: File, rotation: Int): Scan = MediaExtractor().run { try {
            setDataSource(f.path); val v = (0 until trackCount).map(::getTrackFormat).firstOrNull { it.getString(MediaFormat.KEY_MIME)?.startsWith("video/") == true } ?: throw IOException("The video part is missing")
            val w = v.getInteger(MediaFormat.KEY_WIDTH); val h = v.getInteger(MediaFormat.KEY_HEIGHT); if (rotation % 180 == 0) Scan(w, h, emptyList(), emptyList(), null) else Scan(h, w, emptyList(), emptyList(), null)
        } finally { release() } }

        fun load(f: File): Scan = DataInputStream(f.inputStream().buffered(1 shl 16)).use { i ->
            fun box() = Box(i.readDouble(), i.readDouble(), i.readDouble(), i.readDouble(), i.readDouble())
            if (i.readInt() != 1) throw IOException("old"); val w = i.readInt(); val h = i.readInt()
            val s = List(i.readInt()) { val t = i.readDouble(); Sample(t, List(i.readInt()) { box() }, List(i.readInt()) { box() }) }
            val g = List(i.readInt()) { val t = i.readDouble(); Glance(t, ByteArray(Glance.GW * Glance.GH * 3).also(i::readFully)) }
            Scan(w, h, s, g, if (i.readBoolean()) box() else null)
        }

        /** Watches the video once: every picture very small for cuts and action, five a second for faces and people. */
        fun of(c: Context, file: File, from: Double, to: Double, rotation: Int, stopped: () -> Boolean, tick: (Double) -> Unit): Scan {
            val eyes = ThreadPoolExecutor(1, 1, 1, TimeUnit.SECONDS, ArrayBlockingQueue(5)) { r, e -> e.queue.put(r) }      // wait when it is behind
            val detector = Detector(c.assets.open("models/yunet.onnx").use { it.readBytes() }, c.assets.open("models/yolox_nano.onnx").use { it.readBytes() }, 2)
            try {
                Stage(null).use { stage ->
                    Film(file, stage, rotation, to).use { film ->
                        val k = 640.0 / max(film.w, film.h); val big = stage.Canvas((film.w * k / 2).roundToInt() * 2, (film.h * k / 2).roundToInt() * 2); val tiny = stage.Canvas(Glance.GW, Glance.GH)
                        val glances = ArrayList<Glance>(); val seen = ArrayList<Future<Sample>>(); val still = ArrayList<Picture>(); var last = -9.0; var people = -9.0
                        while (film.next(from - 0.02, 30.0)) {
                            if (stopped()) throw Stopped()
                            big.use(); stage.draw("shrink", film.picture, Stage.ALL, Stage.ALL, big.w.toDouble(), big.h.toDouble(), film.matrix)
                            tiny.use(); stage.draw("average", big.picture, Stage.ALL, Stage.ALL, tiny.w.toDouble(), tiny.h.toDouble())
                            val t = film.time; val p = tiny.read(); glances += Glance(t, ByteArray(p.w * p.h * 3) { p.rgba[it / 3 * 4 + it % 3] })
                            if (t - last >= every - 0.01) {
                                last = t; val look = big.read(); val wide = t - people >= every * 2 - 0.01; if (wide) people = t
                                if (still.size < 24 && t - from >= still.size * (to - from) / 24) still += look
                                seen += eyes.submit(Callable { val f = detector.faces(look); Sample(t, f, if (wide && f.none { it.h > 0.08 }) detector.people(look) else emptyList()) })
                            }
                            if (glances.size % 15 == 0) tick(((t - from) / (to - from)).coerceIn(0.0, 1.0))
                        }
                        stage.check(); if (glances.isEmpty()) throw IOException("That part of the video has no picture")
                        val samples = seen.map { it.get() }; val webcam = Camera.webcam(samples, still, film.w.toDouble() / film.h)
                        Log.i(TAG, "watched ${film.w}x${film.h}: ${glances.size} pictures, ${samples.size} looks, ${samples.count { it.faces.isNotEmpty() }} with a face, ${samples.count { it.people.isNotEmpty() }} with a person, webcam $webcam")
                        return Scan(film.w, film.h, samples, glances, webcam)
                    }
                }
            } finally { eyes.shutdown(); eyes.awaitTermination(5, TimeUnit.SECONDS); detector.close() }
        }
    }
}

/** Turns drawn pictures into an H.264 file with the phone's video chip. */
private class Recorder(out: File, val w: Int, val h: Int) : AutoCloseable {
    private val codec = MediaCodec.createEncoderByType("video/avc"); val surface: Surface
    private val muxer: MediaMuxer; private var track = -1; private val info = MediaCodec.BufferInfo(); private var written = 0

    init {
        var made: Surface? = null; var last: Exception? = null
        for (attempt in 0..2) try {
            val f = MediaFormat.createVideoFormat("video/avc", w, h)
            f.setInteger(MediaFormat.KEY_COLOR_FORMAT, CodecCapabilities.COLOR_FormatSurface); f.setInteger(MediaFormat.KEY_BIT_RATE, if (w >= 1080) 10_000_000 else 6_000_000); f.setInteger(MediaFormat.KEY_FRAME_RATE, 30); f.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 2)
            if (attempt < 2) { f.setInteger(MediaFormat.KEY_COLOR_STANDARD, MediaFormat.COLOR_STANDARD_BT709); f.setInteger(MediaFormat.KEY_COLOR_RANGE, MediaFormat.COLOR_RANGE_LIMITED); f.setInteger(MediaFormat.KEY_COLOR_TRANSFER, MediaFormat.COLOR_TRANSFER_SDR_VIDEO)
                f.setInteger(MediaFormat.KEY_BITRATE_MODE, EncoderCapabilities.BITRATE_MODE_VBR) }
            if (attempt < 1) { f.setInteger(MediaFormat.KEY_PROFILE, CodecProfileLevel.AVCProfileHigh); f.setInteger(MediaFormat.KEY_LEVEL, CodecProfileLevel.AVCLevel42); f.setInteger(MediaFormat.KEY_PRIORITY, 1); f.setInteger(MediaFormat.KEY_OPERATING_RATE, 240) }
            codec.reset(); codec.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE); made = codec.createInputSurface(); codec.start(); break
        } catch (e: Exception) { last = e; made?.release(); made = null; Log.w(TAG, "encoder attempt $attempt", e) }
        surface = made ?: run { codec.release(); throw IOException("The video encoder did not start", last) }
        muxer = MediaMuxer(out.path, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    }

    /** Writes what is finished. At the [end], waits for everything. */
    fun drain(end: Boolean) {
        if (end) codec.signalEndOfInputStream(); var heard = SystemClock.elapsedRealtime()
        while (true) {
            val o = codec.dequeueOutputBuffer(info, if (end) 10_000 else 0)
            if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { track = muxer.addTrack(codec.outputFormat); muxer.start() }
            else if (o >= 0) {
                heard = SystemClock.elapsedRealtime()
                if (info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG == 0 && info.size > 0) { if (track < 0) throw IOException("The video encoder gave no format"); muxer.writeSampleData(track, codec.getOutputBuffer(o)!!, info); written++ }
                codec.releaseOutputBuffer(o, false); if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) return
            } else if (!end) return else if (SystemClock.elapsedRealtime() - heard > 15_000) throw IOException("The video encoder stopped responding")
        }
    }
    fun finish(frames: Int) { drain(true); if (written < frames * 0.95) throw IOException("The video encoder lost pictures ($written of $frames)"); muxer.stop() }
    override fun close() { runCatching { codec.stop() }; runCatching { codec.release() }; surface.release(); runCatching { muxer.release() } }
}

/** Draws a planned clip. The result has no sound yet. */
object Render {
    fun run(c: Context, source: File, rotation: Int, plan: Plan, out: File, thumb: File, w: Int, stopped: () -> Boolean, tick: (Double) -> Unit) {
        val h = w * 16 / 9; val frames = ceil(plan.edit.length * 30 - 0.01).toInt()
        Recorder(out, w, h).use { rec -> Stage(rec.surface).use { stage -> Film(source, stage, rotation, plan.edit.end + 0.2).use { film ->
            val now = stage.Canvas(film.w, film.h); val type = Type(c, stage, plan); val a = stage.Canvas(144, 256); val b = stage.Canvas(144, 256)
            val cover = (plan.cover * 30).roundToInt().coerceIn(0, frames - 1); glBlendFunc(GL_ONE, GL_ONE_MINUS_SRC_ALPHA)
            for (n in 0 until frames) {
                if (stopped()) throw Stopped()
                val t = n / 30.0; val s = plan.edit.source(t + 0.001); val fresh = film.show(s); val f = plan.shot.at(s); glDisable(GL_BLEND)
                if (fresh) { now.use(); stage.draw("plain", film.picture, Stage.ALL, Stage.ALL, film.w.toDouble(), film.h.toDouble(), film.matrix) }
                if (f.blurred) {
                    // A soft, dark copy fills the space around a picture that is not tall enough.
                    val aspect = film.w.toDouble() / film.h; val sw = min(1.0, 0.5625 / aspect); val sh = min(1.0, aspect / 0.5625); val mid = f.layers[0].let { it.sx + it.sw / 2 }
                    a.use(); stage.draw("average", now.picture, doubleArrayOf((mid - sw / 2).coerceIn(0.0, 1 - sw), (1 - sh) / 2, sw, sh), Stage.ALL, 144.0, 256.0)
                    for (step in doubleArrayOf(1.0, 2.0, 3.0)) { b.use(); stage.draw("soft", a.picture, Stage.ALL, Stage.ALL, 144.0, 256.0, step = step); a.use(); stage.draw("softer", b.picture, Stage.ALL, Stage.ALL, 144.0, 256.0, step = step) }
                    stage.window(w, h); stage.draw("plain", a.picture, Stage.ALL, Stage.ALL, w.toDouble(), h.toDouble(), up = true, alpha = 0.5f)
                } else stage.window(w, h)
                for (l in f.layers) layer(stage, now.picture, l, w, h)
                glEnable(GL_BLEND); type.draw(t)
                if (n == cover) picture(w, h, thumb)
                stage.send(t); rec.drain(false); if (n % 10 == 0) { stage.check(); tick(n.toDouble() / frames) }
            }
            rec.finish(frames); Log.i(TAG, "drew $frames pictures, $w wide")
        } } }
    }

    private fun layer(stage: Stage, t: Texture, l: Layer, w: Int, h: Int) {
        val zoom = l.dw * w / Camera.W / (l.sw * t.w)
        stage.draw(if (zoom > 0.8) "sharp" else "shrink", t, doubleArrayOf(l.sx, l.sy, l.sw, l.sh), doubleArrayOf(l.dx / Camera.W, l.dy / Camera.H, l.dw / Camera.W, l.dh / Camera.H), w.toDouble(), h.toDouble(), up = true, rich = 1f)
    }

    private fun picture(w: Int, h: Int, out: File) {
        val px = java.nio.ByteBuffer.allocateDirect(w * h * 4).order(java.nio.ByteOrder.nativeOrder()); glReadPixels(0, 0, w, h, GL_RGBA, GL_UNSIGNED_BYTE, px); px.rewind()
        val b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); b.copyPixelsFromBuffer(px); val small = Bitmap.createScaledBitmap(b, 360, 640, true); b.recycle()
        val up = Bitmap.createBitmap(small, 0, 0, 360, 640, android.graphics.Matrix().apply { preScale(1f, -1f) }, false); out.outputStream().use { up.compress(Bitmap.CompressFormat.JPEG, 82, it) }; small.recycle(); up.recycle()
    }
}
