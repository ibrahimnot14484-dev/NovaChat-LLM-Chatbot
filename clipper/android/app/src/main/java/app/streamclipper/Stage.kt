package app.streamclipper

import android.graphics.Bitmap
import android.graphics.SurfaceTexture
import android.media.MediaCodec
import android.media.MediaCodecList
import android.media.MediaExtractor
import android.media.MediaFormat
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.EGLExt
import android.opengl.GLES11Ext
import android.opengl.GLES20.*
import android.opengl.GLUtils
import android.opengl.Matrix
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.SystemClock
import android.util.Log
import android.view.Surface
import app.streamclipper.core.Picture
import java.io.File
import java.io.IOException
import java.nio.ByteBuffer
import java.nio.ByteOrder

/** A picture on the graphics chip. Row 0 is the top. */
class Texture(val id: Int, val w: Int, val h: Int, val target: Int = 0)

/**
 * A drawing context on the phone's graphics chip, for one thread only.
 * @param window where finished frames go: the video encoder, or nowhere when only looking at a video
 */
class Stage(window: Surface?) : AutoCloseable {
    private val display = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY)
    private val surface: android.opengl.EGLSurface
    private val context: android.opengl.EGLContext
    private val square = ByteBuffer.allocateDirect(32).order(ByteOrder.nativeOrder()).asFloatBuffer().put(floatArrayOf(0f, 0f, 1f, 0f, 0f, 1f, 1f, 1f)).also { it.rewind() }
    /** A way of drawing, and where its settings are. */
    private class Look(val id: Int) {
        private fun at(name: String) = glGetUniformLocation(id, name)
        val t = at("t"); val src = at("src"); val dst = at("dst"); val m = at("m"); val dx = at("dx"); val dy = at("dy"); val size = at("size"); val alpha = at("alpha"); val rich = at("rich")
    }
    private val programs = HashMap<String, Look>()

    init {
        val v = IntArray(2); must(EGL14.eglInitialize(display, v, 0, v, 1), "start graphics")
        val found = arrayOfNulls<EGLConfig>(1); val kind = if (window == null) EGL14.EGL_PBUFFER_BIT else EGL14.EGL_WINDOW_BIT
        val want = intArrayOf(EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8, EGL14.EGL_ALPHA_SIZE, 8, EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT, EGL14.EGL_SURFACE_TYPE, kind,
            if (window == null) EGL14.EGL_NONE else 0x3142 /* EGL_RECORDABLE_ANDROID */, 1, EGL14.EGL_NONE)
        must(EGL14.eglChooseConfig(display, want, 0, found, 0, 1, v, 0) && v[0] > 0, "pick a format")
        context = EGL14.eglCreateContext(display, found[0], EGL14.EGL_NO_CONTEXT, intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE), 0)
        surface = if (window == null) EGL14.eglCreatePbufferSurface(display, found[0], intArrayOf(EGL14.EGL_WIDTH, 1, EGL14.EGL_HEIGHT, 1, EGL14.EGL_NONE), 0) else EGL14.eglCreateWindowSurface(display, found[0], window, intArrayOf(EGL14.EGL_NONE), 0)
        must(surface != EGL14.EGL_NO_SURFACE && EGL14.eglMakeCurrent(display, surface, surface, context), "open a canvas")
        glPixelStorei(GL_PACK_ALIGNMENT, 1); glDisable(GL_DITHER)
    }
    private fun must(ok: Boolean, what: String) { if (!ok) throw IOException("Graphics could not $what (${EGL14.eglGetError()})") }

    fun send(seconds: Double) { EGLExt.eglPresentationTimeANDROID(display, surface, (seconds * 1e9).toLong()); must(EGL14.eglSwapBuffers(display, surface), "hand over a frame") }

    private fun program(name: String, outside: Boolean): Look = programs.getOrPut("$name$outside") {
        fun compile(type: Int, text: String) = glCreateShader(type).also { s -> glShaderSource(s, text); glCompileShader(s); val ok = IntArray(1); glGetShaderiv(s, GL_COMPILE_STATUS, ok, 0); if (ok[0] == 0) throw IOException("Shader $name: ${glGetShaderInfoLog(s)}") }
        val head = (if (outside) "#extension GL_OES_EGL_image_external : require\n" else "") + "precision highp float;\nuniform ${if (outside) "samplerExternalOES" else "sampler2D"} t; varying vec2 v; uniform vec2 dx, dy, size; uniform float alpha, rich;\n"
        Look(glCreateProgram().also { p -> glAttachShader(p, compile(GL_VERTEX_SHADER, CORNERS)); glAttachShader(p, compile(GL_FRAGMENT_SHADER, head + LOOKS[name]!!)); glBindAttribLocation(p, 0, "a"); glLinkProgram(p)
            val ok = IntArray(1); glGetProgramiv(p, GL_LINK_STATUS, ok, 0); if (ok[0] == 0) throw IOException("Shader $name: ${glGetProgramInfoLog(p)}") })
    }

    fun texture(w: Int, h: Int, pixels: Bitmap? = null): Texture {
        val id = IntArray(1); glGenTextures(1, id, 0); glBindTexture(GL_TEXTURE_2D, id[0])
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR); glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_LINEAR); glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE); glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_CLAMP_TO_EDGE)
        if (pixels != null) GLUtils.texImage2D(GL_TEXTURE_2D, 0, pixels, 0) else glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA, w, h, 0, GL_RGBA, GL_UNSIGNED_BYTE, null)
        return Texture(id[0], w, h)
    }
    fun drop(t: Texture) { glDeleteTextures(1, intArrayOf(t.id), 0) }

    /** A texture that can also be drawn on. */
    inner class Canvas(val w: Int, val h: Int) {
        val picture = texture(w, h); private val frame = IntArray(1)
        init { glGenFramebuffers(1, frame, 0); glBindFramebuffer(GL_FRAMEBUFFER, frame[0]); glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, picture.id, 0); if (glCheckFramebufferStatus(GL_FRAMEBUFFER) != GL_FRAMEBUFFER_COMPLETE) throw IOException("Graphics could not make a canvas of $w by $h") }
        fun use() { glBindFramebuffer(GL_FRAMEBUFFER, frame[0]); glViewport(0, 0, w, h) }
        private val bytes = ByteBuffer.allocateDirect(w * h * 4).order(ByteOrder.nativeOrder())
        fun read(): Picture { glBindFramebuffer(GL_FRAMEBUFFER, frame[0]); bytes.rewind(); glReadPixels(0, 0, w, h, GL_RGBA, GL_UNSIGNED_BYTE, bytes); val b = ByteArray(w * h * 4); bytes.rewind(); bytes.get(b); return Picture(w, h, b) }
    }
    fun window(w: Int, h: Int) { glBindFramebuffer(GL_FRAMEBUFFER, 0); glViewport(0, 0, w, h) }

    /**
     * Draws part of [t]. Both rectangles are x, y, width, height with y going down; [from] in shares of the picture,
     * [to] in shares of the canvas.
     * @param up true for the window, whose first row is at the bottom
     */
    fun draw(look: String, t: Texture, from: DoubleArray, to: DoubleArray, outW: Double, outH: Double, matrix: FloatArray = SAME, up: Boolean = false, alpha: Float = 1f, rich: Float = 0f, step: Double = 1.0) {
        val p = program(look, t.target == GLES11Ext.GL_TEXTURE_EXTERNAL_OES); glUseProgram(p.id)
        glActiveTexture(GL_TEXTURE0); glBindTexture(if (t.target == 0) GL_TEXTURE_2D else t.target, t.id); glUniform1i(p.t, 0)
        glUniform4f(p.src, from[0].toFloat(), from[1].toFloat(), from[2].toFloat(), from[3].toFloat())
        val s = if (up) -1 else 1; glUniform4f(p.dst, (to[0] * 2 - 1).toFloat(), (s * (to[1] * 2 - 1)).toFloat(), (to[2] * 2).toFloat(), (s * to[3] * 2).toFloat())
        glUniformMatrix4fv(p.m, 1, false, matrix, 0)
        // How far apart neighbouring output pixels are on the picture.
        val x = (from[2] / (to[2] * outW) * step).toFloat(); val y = (from[3] / (to[3] * outH) * step).toFloat()
        glUniform2f(p.dx, matrix[0] * x, matrix[1] * x); glUniform2f(p.dy, matrix[4] * y, matrix[5] * y)
        glUniform2f(p.size, t.w.toFloat(), t.h.toFloat()); glUniform1f(p.alpha, alpha); glUniform1f(p.rich, rich)
        glEnableVertexAttribArray(0); glBindBuffer(GL_ARRAY_BUFFER, 0); glVertexAttribPointer(0, 2, GL_FLOAT, false, 8, square); glDrawArrays(GL_TRIANGLE_STRIP, 0, 4)
    }
    fun check() { val e = glGetError(); if (e != GL_NO_ERROR) throw IOException("Graphics error $e") }

    override fun close() {
        EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT)
        EGL14.eglDestroySurface(display, surface); EGL14.eglDestroyContext(display, context); EGL14.eglReleaseThread()
    }

    companion object {
        val SAME = FloatArray(16).also { Matrix.setIdentityM(it, 0) }
        val ALL = doubleArrayOf(0.0, 0.0, 1.0, 1.0)
        private const val CORNERS = "attribute vec2 a; uniform vec4 src, dst; uniform mat4 m; varying vec2 v;\nvoid main() { gl_Position = vec4(dst.xy + a * dst.zw, 0., 1.); v = (m * vec4(src.xy + a * src.zw, 0., 1.)).xy; }"
        private const val RICH = "vec3 pop(vec3 c) { c = (c - .5) * (1. + .05 * rich) + .5; float g = dot(c, vec3(.2126, .7152, .0722)); return clamp(mix(vec3(g), c, 1. + .12 * rich), 0., 1.); }\n"
        private fun taps(n: Int) = "void main() { vec4 c = vec4(0.); for (int i = 0; i < $n; i++) for (int j = 0; j < $n; j++) c += texture2D(t, v + dx * ((float(i) + .5) / $n. - .5) + dy * ((float(j) + .5) / $n. - .5)); c /= ${n * n}.; gl_FragColor = vec4(pop(c.rgb) * alpha, 1.); }"
        private val LOOKS = mapOf(
            "plain" to "void main() { gl_FragColor = texture2D(t, v) * alpha; }",
            "shrink" to RICH + taps(2), "average" to RICH + taps(5),
            // Catmull-Rom: keeps edges crisp when a part of the video is enlarged.
            "sharp" to RICH + """vec3 at(float x, float y) { return texture2D(t, vec2(x, y)).rgb; }
void main() {
  vec2 p = v * size, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2;
  vec2 a = (c - 1.) / size, b = (c + w2 / w) / size, d = (c + 2.) / size;
  vec3 r = (at(a.x, a.y) * w0.x + at(b.x, a.y) * w.x + at(d.x, a.y) * w3.x) * w0.y + (at(a.x, b.y) * w0.x + at(b.x, b.y) * w.x + at(d.x, b.y) * w3.x) * w.y + (at(a.x, d.y) * w0.x + at(b.x, d.y) * w.x + at(d.x, d.y) * w3.x) * w3.y;
  gl_FragColor = vec4(pop(r), 1.);
}""",
            "soft" to "void main() { vec4 c = texture2D(t, v) * .227; c += (texture2D(t, v + dx * 1.385) + texture2D(t, v - dx * 1.385)) * .3162; c += (texture2D(t, v + dx * 3.231) + texture2D(t, v - dx * 3.231)) * .0703; gl_FragColor = c; }",
            "softer" to "void main() { vec4 c = texture2D(t, v) * .227; c += (texture2D(t, v + dy * 1.385) + texture2D(t, v - dy * 1.385)) * .3162; c += (texture2D(t, v + dy * 3.231) + texture2D(t, v - dy * 3.231)) * .0703; gl_FragColor = c; }")
    }
}

/** Plays a video file onto a texture, as fast as the phone can. */
class Film(file: File, private val stage: Stage, rotation: Int, private val until: Double) : AutoCloseable {
    private val reader = MediaExtractor(); private val info = MediaCodec.BufferInfo()
    private val post = HandlerThread("frames").apply { start() }; private val lock = Object(); private var fresh = false
    private val outside: Texture; private val canvas: SurfaceTexture; private val surface: Surface; private val codec: MediaCodec
    private class Ready(val index: Int, val time: Double)
    private val ready = ArrayDeque<Ready>(); private var fed = false; private var over = false
    /** Size of the upright picture. */
    val w: Int; val h: Int
    /** When the picture that is on the texture now was filmed. */
    var time = -1.0; private set
    val picture get() = outside
    val matrix = FloatArray(16); private val turn = FloatArray(16); private val own = FloatArray(16)

    init {
        reader.setDataSource(file.path)
        val track = (0 until reader.trackCount).firstOrNull { reader.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("video/") == true } ?: throw IOException("The video part is missing")
        reader.selectTrack(track); val f = reader.getTrackFormat(track); val fw = f.getInteger(MediaFormat.KEY_WIDTH); val fh = f.getInteger(MediaFormat.KEY_HEIGHT)
        w = if (rotation % 180 == 0) fw else fh; h = if (rotation % 180 == 0) fh else fw
        if (f.containsKey(MediaFormat.KEY_ROTATION)) f.setInteger(MediaFormat.KEY_ROTATION, 0)
        val id = IntArray(1); glGenTextures(1, id, 0); val kind = GLES11Ext.GL_TEXTURE_EXTERNAL_OES; glBindTexture(kind, id[0])
        glTexParameteri(kind, GL_TEXTURE_MIN_FILTER, GL_LINEAR); glTexParameteri(kind, GL_TEXTURE_MAG_FILTER, GL_LINEAR); glTexParameteri(kind, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE); glTexParameteri(kind, GL_TEXTURE_WRAP_T, GL_CLAMP_TO_EDGE)
        outside = Texture(id[0], fw, fh, kind); canvas = SurfaceTexture(id[0])
        canvas.setOnFrameAvailableListener({ synchronized(lock) { fresh = true; lock.notifyAll() } }, Handler(post.looper)); surface = Surface(canvas)
        // From "upright, y down" to the frame as it was stored, then to y up.
        val t = when (rotation) { 90 -> floatArrayOf(0f, -1f, 1f, 0f, 0f, 1f); 180 -> floatArrayOf(-1f, 0f, 0f, -1f, 1f, 1f); 270 -> floatArrayOf(0f, 1f, -1f, 0f, 1f, 0f); else -> floatArrayOf(1f, 0f, 0f, 1f, 0f, 0f) }
        Matrix.setIdentityM(turn, 0); turn[0] = t[0]; turn[1] = -t[1]; turn[4] = t[2]; turn[5] = -t[3]; turn[12] = t[4]; turn[13] = 1 - t[5]
        codec = try { open(f) } catch (e: Exception) { surface.release(); canvas.release(); reader.release(); post.quitSafely(); throw e }
    }

    private fun open(f: MediaFormat): MediaCodec {
        val mime = f.getString(MediaFormat.KEY_MIME)!!; var last: Exception? = null
        val names = MediaCodecList(MediaCodecList.REGULAR_CODECS).codecInfos.filter { !it.isEncoder && !it.isAlias && it.supportedTypes.any { t -> t.equals(mime, true) } && !it.name.contains("secure") }.sortedBy { if (it.isHardwareAccelerated) 0 else 1 }.map { it.name }
        for (name in names) for (hurry in listOf(true, false)) {
            val g = MediaFormat(f); if (hurry) { g.setInteger(MediaFormat.KEY_PRIORITY, 1); g.setInteger(MediaFormat.KEY_OPERATING_RATE, 480) }
            // HDR videos from a phone's own camera would look washed out.
            if (Build.VERSION.SDK_INT >= 31 && f.containsKey(MediaFormat.KEY_COLOR_TRANSFER) && f.getInteger(MediaFormat.KEY_COLOR_TRANSFER) in listOf(MediaFormat.COLOR_TRANSFER_ST2084, MediaFormat.COLOR_TRANSFER_HLG)) g.setInteger(MediaFormat.KEY_COLOR_TRANSFER_REQUEST, MediaFormat.COLOR_TRANSFER_SDR_VIDEO)
            var c: MediaCodec? = null
            try { c = MediaCodec.createByCodecName(name); c.configure(g, surface, null, 0); c.start(); Log.i(TAG, "decoding $mime with $name"); return c } catch (e: Exception) { last = e; runCatching { c?.release() } }
        }
        throw IOException("This phone cannot decode this kind of video ($mime)", last)
    }

    /** Waits for one more decoded picture. False when there are none left. */
    private fun decode(): Boolean {
        val began = SystemClock.elapsedRealtime()
        while (!over) {
            while (!fed) {
                val i = codec.dequeueInputBuffer(0); if (i < 0) break
                val n = reader.readSampleData(codec.getInputBuffer(i)!!, 0)
                if (n < 0 || reader.sampleTime / 1e6 > until + 1) { codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); fed = true } else { codec.queueInputBuffer(i, 0, n, reader.sampleTime, 0); reader.advance() }
            }
            val o = codec.dequeueOutputBuffer(info, 10_000)
            if (o >= 0) {
                if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) { over = true; if (info.size == 0) { codec.releaseOutputBuffer(o, false); return false } }
                if (info.size == 0) { codec.releaseOutputBuffer(o, false); continue }
                ready += Ready(o, info.presentationTimeUs / 1e6); return true
            }
            if (SystemClock.elapsedRealtime() - began > 12_000) throw IOException("The video decoder stopped responding")
        }
        return false
    }

    private fun latch(r: Ready) {
        codec.releaseOutputBuffer(r.index, true)
        synchronized(lock) { val end = SystemClock.elapsedRealtime() + 5000; while (!fresh) { val left = end - SystemClock.elapsedRealtime(); if (left <= 0) throw IOException("A picture got lost on its way to the screen"); lock.wait(left) }; fresh = false }
        canvas.updateTexImage(); canvas.getTransformMatrix(own); Matrix.multiplyMM(matrix, 0, own, 0, turn, 0); time = r.time
    }

    /** The next picture, at most [rate] a second. */
    fun next(from: Double, rate: Double): Boolean {
        while (true) {
            if (ready.isEmpty() && !decode()) return false
            val r = ready.removeFirst(); if (r.time > until) { codec.releaseOutputBuffer(r.index, false); return false }
            if (r.time < from || (time >= 0 && r.time - time < 0.8 / rate)) { codec.releaseOutputBuffer(r.index, false); continue }
            latch(r); return true
        }
    }

    /** Puts the last picture filmed at or before [t] on the texture. True if it is a new one. */
    fun show(t: Double): Boolean {
        var best: Ready? = null
        while (true) {
            if (ready.isEmpty() && !decode()) break
            val r = ready.first()
            if (r.time > t + 0.003) { if (time < 0 && best == null) best = ready.removeFirst(); break }
            ready.removeFirst(); best?.let { codec.releaseOutputBuffer(it.index, false) }; best = r
        }
        if (best == null) { if (time < 0) throw IOException("The video part is empty"); return false }
        latch(best); return true
    }

    override fun close() {
        runCatching { codec.stop() }; runCatching { codec.release() }; surface.release(); canvas.release(); reader.release(); post.quitSafely()
        glDeleteTextures(1, intArrayOf(outside.id), 0)
    }
}
