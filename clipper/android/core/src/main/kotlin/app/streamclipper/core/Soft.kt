package app.streamclipper.core

import java.util.Locale
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.min

enum class Style { POP, BOX, CLEAN }

/** One clip, ready to be drawn. Times of words, bursts and the [cover] picture are in the finished clip. [captionY] is the middle of the captions. */
class Plan(val edit: Edit, val shot: Shot, val bursts: List<Burst>, val headline: String, val style: Style, val cover: Double = min(1.2, edit.length / 3), val captionY: Double = if (shot.split) shot.seam else 1320.0) {
    val headlineY = if (shot.split) shot.seam + 150 else 250.0
}

/**
 * Draws a clip with ffmpeg on the processor. Slower and plainer than the phone's graphics chip, which is used first,
 * but it behaves the same on every phone.
 */
object Soft {
    private fun f(v: Double) = String.format(Locale.US, "%.4f", v).trimEnd('0').trimEnd('.')

    /** @param rotate quarter turns needed to stand the picture upright */
    fun command(input: String, sound: String, ass: String, fonts: String, output: String, p: Plan, w: Int, h: Int, small: Boolean = false, rotate: Int = 0): List<String> {
        val k = if (small) 2.0 / 3 else 1.0; val ow = even(1080 * k); val oh = even(1920 * k); val g = StringBuilder(); val parts = p.edit.keep
        val turn = when (rotate) { 90 -> "transpose=1,"; 180 -> "hflip,vflip,"; 270 -> "transpose=2,"; else -> "" }
        val pick = parts.joinToString("+") { (a, b) -> "between(t,${f(a)},${f(b - 0.001)})" }; var shift = ""
        var gone = parts[0].first; for (i in 1 until parts.size) { val cut = parts[i].first - parts[i - 1].second; shift += "-gte(T,${f(parts[i].first)})*${f(cut)}"; gone += cut }
        g.append("[0:v]${turn}select='$pick',setpts='(T-${f(parts[0].first)}$shift)/TB',fps=30,split=2[a][b];")
        val times = (0..(p.edit.length * 30).toInt()).map { it / 30.0 }; val frames = times.map { p.shot.at(p.edit.source(it)) }
        val layers = frames.maxOf { it.layers.size }; val wide = frames.map { it.blurred }
        // Behind: a soft, dark copy, seen when the picture does not fill the screen.
        g.append("[a]scale=${even(ow / 8.0)}:${even(oh / 8.0)}:force_original_aspect_ratio=increase,crop=${even(ow / 8.0)}:${even(oh / 8.0)},boxblur=6:2,eq=brightness=-0.18,scale=$ow:$oh[s0];")
        val kinds = ArrayList<Triple<Int, Boolean, String>>()
        if (wide.any { !it }) for (l in 0 until layers) kinds += Triple(l, false, "n$l")
        if (wide.any { it }) kinds += Triple(0, true, "w")
        g.append("[b]split=${kinds.size}" + kinds.joinToString("") { "[i${it.third}]" } + ";"); var last = "s0"
        for ((l, blurred, name) in kinds) {
            val at = frames.indices.filter { wide[it] == blurred && frames[it].layers.size > l }; val first = frames[at[0]].layers[l]
            val sw = at.map { frames[it].layers[l].sw }.sorted()[at.size / 2]; val sh = at.map { frames[it].layers[l].sh }.sorted()[at.size / 2]
            val x = frames.map { fr -> val y = fr.layers.getOrNull(l).takeIf { _ -> fr.blurred == blurred } ?: first; (y.sx + y.sw / 2 - sw / 2).coerceIn(0.0, 1 - sw) * w }
            val y = frames.map { fr -> val z = fr.layers.getOrNull(l).takeIf { _ -> fr.blurred == blurred } ?: first; (z.sy + z.sh / 2 - sh / 2).coerceIn(0.0, 1 - sh) * h }
            g.append("[i$name]crop=w=${even(sw * w)}:h=${even(sh * h)}:x='${path(times, x)}':y='${path(times, y)}',scale=${even(first.dw * k)}:${even(first.dh * k)}:flags=bicubic,setsar=1[o$name];")
            val on = if (wide.all { it == blurred }) "" else ":enable='" + runs(times, wide, blurred) + "'"
            g.append("[$last][o$name]overlay=x=${(first.dx * k).roundToInt()}:y=${(first.dy * k).roundToInt()}$on[m$name];"); last = "m$name"
        }
        g.append("[$last]eq=contrast=1.05:saturation=1.1,ass=filename='${esc(ass)}':fontsdir='${esc(fonts)}'[v]")
        // No jump ahead with -ss: it counts from the start of the file, and the file is a piece whose clock started hours ago.
        return listOf("-y", "-hide_banner", "-noautorotate", "-copyts", "-i", input, "-i", sound, "-filter_complex", g.toString(), "-map", "[v]", "-map", "1:a",
            "-t", f(p.edit.length), "-c:v", "libx264", "-preset", "superfast", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", output)
    }

    private fun even(v: Double) = max(2, (v / 2).roundToInt() * 2)
    private fun esc(s: String) = s.replace("\\", "/").replace(":", "\\:").replace("'", "")
    private fun runs(t: List<Double>, v: List<Boolean>, want: Boolean): String {
        val out = ArrayList<String>(); var a = -1
        for (i in 0..v.size) { val on = i < v.size && v[i] == want; if (on && a < 0) a = i; if (!on && a >= 0) { out += "between(t,${f(t[a] - 0.01)},${f(if (i < v.size) t[i] - 0.011 else 1e6)})"; a = -1 } }
        return out.joinToString("+")
    }

    /** A camera move as a sum of straight pieces, which ffmpeg can work out for itself. */
    private fun path(t: List<Double>, v: List<Double>): String {
        val at = ArrayList<Int>()
        fun part(a: Int, b: Int) { var worst = 0.0; var i = -1; for (k in a + 1 until b) { val d = abs(v[a] + (v[b] - v[a]) * (k - a) / (b - a) - v[k]); if (d > worst) { worst = d; i = k } }; if (worst > 1.5) { part(a, i); part(i, b) } else at += b }
        at += 0; part(0, v.lastIndex)
        if (at.size <= 2 && abs(v.first() - v.last()) < 1) return f(v[0])
        return (1 until at.size).joinToString("+") { val a = at[it - 1]; val b = at[it]; "gte(t,${f(t[a] - 0.0001)})*lt(t,${f(if (it == at.size - 1) 1e6 else t[b] - 0.0001)})*(${f(v[a])}+(t-${f(t[a])})*${f((v[b] - v[a]) / (t[b] - t[a]))})" }
    }

    /** The captions and headline as a subtitle file. */
    fun subtitles(p: Plan): String {
        fun time(t: Double): String { val c = (max(0.0, t) * 100).roundToInt(); return String.format(Locale.US, "%d:%02d:%02d.%02d", c / 360000, c / 6000 % 60, c / 100 % 60, c % 100) }
        fun clean(s: String) = s.replace("\\", "").replace("{", "(").replace("}", ")")
        val s = StringBuilder("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n")
        s.append("Style: Word,Anton,214,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,1,10,4,5,40,40,0,1\nStyle: Head,Anton,96,&H00111111,&H00111111,&H00FFFFFF,&H00FFFFFF,0,0,0,0,100,100,0,0,3,14,0,5,60,60,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
        for (b in p.bursts) for ((i, w) in b.words.withIndex()) {
            val to = b.words.getOrNull(i + 1)?.start ?: b.end; if (to <= w.start) continue
            val chars = b.words.sumOf { Words.shown(it.text).length + 1 }; val scale = if (chars > 16) 16 * 100 / chars else 100
            val line = b.words.mapIndexed { j, x -> val word = clean(Words.shown(x.text).uppercase()); if (j == i && p.style != Style.CLEAN) "{\\c${if (x.loud) "&H3C5AFF&" else "&H00E6FF&"}}$word{\\c&HFFFFFF&}" else word }.joinToString(" ")
            val pop = if (i == 0) "\\fscx${scale * 82 / 100}\\fscy${scale * 82 / 100}\\t(0,90,\\fscx${scale * 106 / 100}\\fscy${scale * 106 / 100})\\t(90,150,\\fscx$scale\\fscy$scale)" else "\\fscx$scale\\fscy$scale"
            s.append("Dialogue: 1,${time(if (i == 0) b.start else w.start)},${time(to)},Word,,0,0,0,,{\\pos(540,${p.captionY.roundToInt()})$pop}$line\n")
        }
        if (p.headline.isNotBlank()) s.append("Dialogue: 2,${time(0.0)},${time(p.edit.length)},Head,,0,0,0,,{\\pos(540,${p.headlineY.roundToInt()})}${wrap(clean(p.headline), 24).joinToString("\\N")}\n")
        return s.toString()
    }

    fun wrap(text: String, room: Int): List<String> {
        val out = ArrayList<String>()
        for (w in text.trim().split(Regex("\\s+"))) if (out.isNotEmpty() && out.last().length + 1 + w.length <= room) out[out.lastIndex] = out.last() + " " + w else out += w
        return out
    }
}
