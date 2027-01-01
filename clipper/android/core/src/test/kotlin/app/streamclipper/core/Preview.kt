package app.streamclipper.core

import java.io.DataInputStream
import java.io.File

/** Runs the real planning on a video on this computer. Words come from a tab-separated file: start, end, text. */
object Preview {
    fun run(vararg cmd: String): ByteArray { val p = ProcessBuilder(*cmd).redirectError(ProcessBuilder.Redirect.INHERIT).start(); val b = p.inputStream.readAllBytes(); check(p.waitFor() == 0) { cmd.take(8) }; return b }

    @JvmStatic fun main(a: Array<String>) {
        val (video, words, out) = a; val models = a[3]; val framing = Framing.valueOf(a.getOrElse(4) { "AUTO" }); val headline = a.getOrElse(5) { "" }
        val dims = String(run("ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", video)).trim().split('x').map { it.toInt() }
        val (w, h) = dims; val aspect = w.toDouble() / h; val dw = 640; val dh = (640 / aspect / 2).toInt() * 2; var t0 = System.nanoTime()
        fun lap(s: String) { System.err.println("$s ${(System.nanoTime() - t0) / 1000000} ms"); t0 = System.nanoTime() }
        val small = run("ffmpeg", "-v", "error", "-i", video, "-vf", "fps=30,scale=${Glance.GW}:${Glance.GH}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"); val gs = Glance.GW * Glance.GH * 3
        val glances = (0 until small.size / gs).map { Glance(it / 30.0, small.copyOfRange(it * gs, (it + 1) * gs)) }
        val big = run("ffmpeg", "-v", "error", "-i", video, "-vf", "fps=5,scale=$dw:$dh", "-pix_fmt", "rgba", "-f", "rawvideo", "-"); val bs = dw * dh * 4
        val pics = (0 until big.size / bs).map { it / 5.0 to Picture(dw, dh, big.copyOfRange(it * bs, (it + 1) * bs)) }; lap("frames")
        val det = Detector(File("$models/yunet.onnx").readBytes(), File("$models/yolox_nano.onnx").readBytes(), 4); lap("load")
        val samples = pics.map { (t, p) -> val f = det.faces(p); Sample(t, f, if (f.none { it.h > 0.08 }) det.people(p) else emptyList()) }; lap("detect ${pics.size}")
        val pcm = run("ffmpeg", "-v", "error", "-i", video, "-vn", "-ac", "2", "-ar", "48000", "-f", "s16le", "-").let { b -> val d = java.nio.ByteBuffer.wrap(b).order(java.nio.ByteOrder.LITTLE_ENDIAN).asShortBuffer(); ShortArray(d.remaining()).also { d.get(it) } }
        val level = Moments.levels(pcm, 48000, 0.1, 2); val end = glances.last().t
        var said = File(words).readLines().filter { it.isNotBlank() }.map { it.split('\t').let { (s, e, t) -> Word(t, s.toDouble(), e.toDouble()) } }
        said = Energy.mark(Names.of(title = a.getOrElse(6) { "" }).fix(said), level, 0.0)
        val peak = level.indices.maxBy { level[it] } * 0.1; val edit = Edit.tighten(0.0, end, said, level, 0.0, peak)
        val cam = Camera.webcam(samples, pics.map { it.second }.filterIndexed { i, _ -> i % maxOf(1, pics.size / 24) == 0 }, aspect)
        val punches = Energy.punches(said, edit, level, 0.0)
        val shot = Camera.plan(samples, glances, 0.0, end, aspect, 0.3, framing, cam, punches); lap("plan")
        System.err.println("faces ${samples.count { it.faces.isNotEmpty() }}/${samples.size} people ${samples.count { it.people.isNotEmpty() }} webcam $cam cuts ${shot.cuts.map { "%.2f".format(it) }} punches ${punches.map { "%.1f".format(it) }} keep ${edit.keep.map { "%.1f-%.1f".format(it.first, it.second) }} captions at ${Camera.captions(samples, shot, edit)}")
        val plan = Plan(edit, shot, Words.bursts(edit.words(said)), headline, Style.POP, captionY = Camera.captions(samples, shot, edit))
        System.err.println(plan.bursts.joinToString(" | ") { b -> b.words.joinToString(" ") { Words.shown(it.text) + if (it.loud) "*" else "" } })
        File("$out.path.csv").writeText((0..(end * 10).toInt()).joinToString("\n") { i -> val f = shot.at(i / 10.0); "${i / 10.0},${f.blurred},${f.layers[0].let { "%.3f,%.3f,%.3f,%.3f".format(it.sx, it.sy, it.sw, it.sh) }}" })
        val sound = Sound.build(pcm, 0.0, edit); File("$out.pcm").outputStream().use { o -> val b = java.nio.ByteBuffer.allocate(sound.size * 2).order(java.nio.ByteOrder.LITTLE_ENDIAN); b.asShortBuffer().put(sound); o.write(b.array()) }
        run("ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", "48000", "-ac", "2", "-i", "$out.pcm", "$out.wav"); File("$out.ass").writeText(Soft.subtitles(plan))
        val cmd = Soft.command(video, "$out.wav", "$out.ass", a.getOrElse(7) { "." }, "$out.mp4", plan, w, h); run("ffmpeg", "-v", "error", *cmd.toTypedArray()); lap("render")
    }
}
