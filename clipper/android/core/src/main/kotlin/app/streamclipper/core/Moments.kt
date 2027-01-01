package app.streamclipper.core

import kotlin.math.abs
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/** One bar of YouTube's "most replayed" graph. */
data class Heat(val start: Double, val end: Double, val value: Double)

/** A stretch of the video worth a clip. [score] only means something next to the others. */
data class Moment(val start: Double, val end: Double, val peak: Double, val score: Double)

object Moments {
    const val HOP = 0.5

    /** Loudness in decibels for every [hop] seconds of 16-bit sound. */
    fun levels(pcm: ShortArray, rate: Int, hop: Double = HOP, channels: Int = 1): FloatArray {
        val n = (rate * hop).toInt() * channels
        return FloatArray((pcm.size + n - 1) / n) { k -> var s = 0.0; val b = min(pcm.size, (k + 1) * n); for (i in k * n until b) { val v = pcm[i] / 32768.0; s += v * v }; db(s / max(1, b - k * n)) }
    }
    private fun db(power: Double) = (10 * log10(power + 1e-9)).toFloat()

    /** 0 to 1: how much louder each moment is than what is normal around it. Steady noise scores nothing. */
    fun excitement(levels: FloatArray): DoubleArray {
        val n = levels.size; if (n == 0) return DoubleArray(0)
        val half = (60 / HOP).toInt(); val step = (5 / HOP).toInt()
        val base = (0 until n step step).map { c -> levels.copyOfRange(max(0, c - half), min(n, c + half)).also { it.sort() }.let { it[it.size / 2].toDouble() } }
        val jump = DoubleArray(n) { i -> val k = i / step; val f = (i % step).toDouble() / step; val b = base[k] * (1 - f) + (base.getOrNull(k + 1) ?: base[k]) * f; (levels[i] - max(b, -50.0)).coerceIn(0.0, 20.0) }
        val soft = DoubleArray(n) { i -> (i - 3 until i + 3).sumOf { jump.getOrElse(it) { 0.0 } } / 6 }
        val top = soft.sortedArray()[((n - 1) * 0.995).toInt()] + 1e-6
        return DoubleArray(n) { min(1.0, soft[it] / max(top, 3.0)) }
    }

    /** The replay graph as a smooth curve, without the opening, which everyone "replays" because everyone starts there. */
    fun heat(map: List<Heat>, duration: Double): DoubleArray {
        val n = max(1, (duration / HOP).toInt()); val skip = min(30.0, duration * 0.05); val mid = map.map { (it.start + it.end) / 2 }
        val top = map.filter { it.end > skip }.maxOfOrNull { it.value }?.coerceAtLeast(1e-6) ?: 1.0; var k = 0
        return DoubleArray(n) { i ->
            val t = i * HOP; if (t < skip) return@DoubleArray 0.0
            while (k < mid.size - 1 && mid[k + 1] < t) k++
            val v = when { t <= mid[0] -> map[0].value; k == mid.size - 1 -> map[k].value
                else -> { val f = (t - mid[k]) / (mid[k + 1] - mid[k]); map[k].value * (1 - f) + map[k + 1].value * f } }
            min(1.0, v / top)
        }
    }

    /** Best stretches that do not overlap. The peak sits late, so the build-up is in the clip. */
    fun pick(curve: DoubleArray, duration: Double, count: Int, length: Double, offset: Double = 0.0): List<Moment> {
        if (duration <= length * 1.3) { val i = curve.indices.maxByOrNull { curve[it] } ?: 0; return listOf(Moment(offset, offset + duration, offset + i * HOP, curve.getOrElse(i) { 0.0 })) }
        val left = curve.copyOf(); val out = ArrayList<Moment>(); val gap = (length / HOP).toInt()
        while (out.size < count) {
            val i = left.indices.maxByOrNull { left[it] } ?: break
            if (left[i] <= 0.05) break
            val s = (i * HOP - length * 0.62).coerceIn(0.0, duration - length)
            out += Moment(offset + s, offset + s + length, offset + i * HOP, left[i])
            for (j in max(0, i - gap) until min(left.size, i + gap)) left[j] = 0.0
        }
        return out
    }

    /** On a very long video one bar of the graph covers minutes. These are the stretches to listen to more closely. */
    fun windows(map: List<Heat>, duration: Double, count: Int, length: Double): List<Moment> {
        val skip = min(30.0, duration * 0.05)
        return map.filter { it.end > skip + length }.sortedByDescending { it.value }.take(count)
            .map { Moment(max(0.0, it.start - length * 0.5), min(duration, it.end + length * 0.5), (it.start + it.end) / 2, it.value) }
    }

    /**
     * Moves the cuts so a clip starts where someone starts talking and ends when they have finished.
     * All times are on the same clock; [lo] and [hi] are the limits of what was downloaded.
     */
    fun snap(m: Moment, phrases: List<List<Word>>, lo: Double, hi: Double): Pair<Double, Double> {
        val length = m.end - m.start
        fun gapBefore(i: Int) = phrases[i].first().start - (phrases.getOrNull(i - 1)?.last()?.end ?: (phrases[i].first().start - 1.5))
        fun gapAfter(i: Int) = (phrases.getOrNull(i + 1)?.first()?.start ?: (phrases[i].last().end + 1.5)) - phrases[i].last().end
        val starts = phrases.indices.filter { phrases[it].first().start in m.start - 6..min(m.start + 5, m.peak - 1) }
            .map { phrases[it].first().start - 0.12 to -abs(phrases[it].first().start - m.start) * 0.14 + min(1.5, gapBefore(it)) * 0.6 } + (m.start to -0.5)
        val ends = phrases.indices.filter { phrases[it].last().end in max(m.end - 5, m.peak + 1.5)..m.end + 6 }
            .map { i -> phrases[i].last().end + min(0.45, max(0.1, gapAfter(i) - 0.08)) to -abs(phrases[i].last().end - m.end) * 0.14 + min(1.5, gapAfter(i)) * 0.6 + (if (phrases[i].last().text.last() in ".!?") 0.35 else 0.0) } + (m.end to -0.5)
        var best = m.start to m.end; var most = -1e9
        for ((s, a) in starts) for ((e, b) in ends) {
            val size = e - s; if (size < min(length * 0.6, 8.0) || size > length * 1.4 + 2) continue
            val v = a + b - abs(size - length) / length * 0.8
            if (v > most) { most = v; best = s to e }
        }
        return max(lo, best.first) to min(hi, best.second)
    }
}

/** The stretches of the source that stay in the clip, joined end to end. */
class Edit(val keep: List<Pair<Double, Double>>) {
    val length = keep.sumOf { it.second - it.first }
    val start get() = keep.first().first
    val end get() = keep.last().second

    /** Where a moment of the source ends up in the clip, or null if it was cut out. */
    fun out(t: Double): Double? { var at = 0.0; for ((a, b) in keep) { if (t < a) return null; if (t < b) return at + t - a; at += b - a }; return null }
    fun near(t: Double): Double { var at = 0.0; for ((a, b) in keep) { if (t < a) return at; if (t < b) return at + t - a; at += b - a }; return at }
    fun source(t: Double): Double { var at = 0.0; for ((a, b) in keep) { if (t < at + b - a) return a + t - at; at += b - a }; return end }

    fun words(words: List<Word>): List<Word> = words.filter { w -> keep.any { (a, b) -> w.end > a + 0.05 && w.start < b - 0.05 } }.map { it.copy(start = near(it.start), end = near(it.end)) }.filter { it.end - it.start > 0.02 }

    companion object {
        /**
         * Takes out dead air: pauses where nobody talks and nothing else is going on.
         * @param level loudness every 0.1 s from [from]
         */
        fun tighten(start: Double, end: Double, words: List<Word>, level: FloatArray, from: Double, peak: Double): Edit {
            val said = words.filter { it.end > start && it.start < end }
            if (said.size < 4) return Edit(listOf(start to end))
            fun loud(a: Double, b: Double): List<Float> = level.toList().subList(((a - from) * 10).toInt().coerceIn(0, level.size), ((b - from) * 10).toInt().coerceIn(0, level.size))
            val talk = said.flatMap { loud(it.start, it.end + 0.1) }.sorted(); if (talk.isEmpty()) return Edit(listOf(start to end))
            val normal = talk[talk.size / 2]; val keep = ArrayList<Pair<Double, Double>>(); var a = start
            for (i in 1 until said.size) {
                val p = said[i - 1].end; val q = said[i].start
                if (q - p < 0.9 || peak in p - 0.5..q + 0.5) continue
                val gap = loud(p + 0.2, q - 0.15); if (gap.isEmpty() || gap.sorted()[(gap.size * 0.9).toInt().coerceAtMost(gap.size - 1)] > normal - 9) continue
                keep += a to p + 0.25; a = q - 0.18
            }
            keep += a to end
            return Edit(keep.filter { it.second - it.first > 0.3 })
        }
    }
}

object Energy {
    /** Marks the words that were shouted, and finds where the picture should punch in. Times as in [words]. */
    fun mark(words: List<Word>, level: FloatArray, from: Double): List<Word> {
        if (words.size < 5) return words
        val each = words.map { w -> val a = ((w.start - from) * 10).toInt().coerceIn(0, max(0, level.size - 1)); val b = (((w.end - from) * 10).toInt() + 1).coerceIn(a + 1, max(a + 1, level.size)); level.copyOfRange(a, min(b, level.size)).maxOrNull() ?: -90f }
        val s = each.sorted(); val mid = s[s.size / 2]; val high = s[(s.size * 0.88).toInt()]
        return words.mapIndexed { i, w -> w.copy(loud = each[i] >= max(high, mid + 3f)) }
    }

    fun punches(words: List<Word>, edit: Edit, level: FloatArray, from: Double): List<Double> {
        val out = ArrayList<Double>(); val most = max(1, (edit.length / 6).toInt())
        val loud = words.filter { it.loud && it.start > edit.start + 1.2 && it.start < edit.end - 1.2 }.sortedByDescending { w -> level.getOrElse(((w.start + 0.1 - from) * 10).toInt()) { -90f } }
        for (w in loud) if (out.size < most && out.none { abs(it - w.start) < 4.2 } && edit.keep.any { (a, b) -> w.start > a + 0.1 && w.start < b - 0.9 }) out += w.start - 0.03
        return out.sorted()
    }
}

/** Joins the kept parts of the sound and brings it to the level short videos are played at. 48 kHz, two channels. */
object Sound {
    const val RATE = 48000

    /** @param pcm the sound from [from] on */
    fun build(pcm: ShortArray, from: Double, edit: Edit): ShortArray {
        val total = (edit.length * RATE).toInt(); val out = FloatArray(total * 2); var at = 0; val fade = RATE / 120
        for ((k, part) in edit.keep.withIndex()) {
            val a = ((part.first - from) * RATE).toInt(); val n = min(((part.second - part.first) * RATE).toInt(), total - at)
            for (i in 0 until n) {
                val near = min(i + 1, n - i); val edge = if (near < fade && !(k == 0 && i > fade && near == n - i && edit.keep.size == 1)) near.toFloat() / fade else 1f
                for (c in 0..1) { val s = (a + i) * 2 + c; if (s in pcm.indices) out[(at + i) * 2 + c] = pcm[s] / 32768f * edge }
            }
            at += n
        }
        level(out)
        val tail = min(total, RATE / 4); for (i in 0 until tail) for (c in 0..1) { val j = (total - 1 - i) * 2 + c; out[j] *= i.toFloat() / tail }
        return ShortArray(out.size) { (out[it] * 32767).toInt().coerceIn(-32768, 32767).toShort() }
    }

    /** About -14 LUFS, with a limiter so loud reactions do not crackle. */
    private fun level(x: FloatArray) {
        val loud = loudness(x); if (loud < -70) return
        val gain = Math.pow(10.0, ((-14 - loud).coerceIn(-20.0, 18.0)) / 20).toFloat(); val top = 0.89f
        val ahead = RATE / 200; val n = x.size / 2; val release = Math.exp(-1.0 / (RATE * 0.09)).toFloat(); var g = 1f
        val need = FloatArray(n) { i -> val p = max(abs(x[i * 2]), abs(x[i * 2 + 1])) * gain; if (p > top) top / p else 1f }
        // The smallest gain needed in the next few milliseconds, found with a sliding window.
        val queue = IntArray(n); var head = 0; var tail = 0; val low = FloatArray(n)
        for (i in 0 until n + ahead) { if (i < n) { while (tail > head && need[queue[tail - 1]] >= need[i]) tail--; queue[tail++] = i }; val at = i - ahead; if (at >= 0) { while (queue[head] < at) head++; low[at] = need[queue[head]] } }
        for (i in 0 until n) { g = if (low[i] < g) g + (low[i] - g) * 0.06f else min(low[i], 1 - (1 - g) * release); val k = gain * min(g, need[i]); x[i * 2] *= k; x[i * 2 + 1] *= k }
    }

    /** Loudness as broadcasters measure it (ITU-R BS.1770), in LUFS. */
    fun loudness(x: FloatArray): Double {
        val a1 = doubleArrayOf(1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585); val a2 = doubleArrayOf(1.0, -2.0, 1.0, -1.99004745483398, 0.99007225036621)
        val n = x.size / 2; val hop = RATE / 10; val power = DoubleArray(n / hop)
        for (c in 0..1) { var p1 = 0.0; var p2 = 0.0; var q1 = 0.0; var q2 = 0.0
            for (i in 0 until power.size * hop) {
                val v = x[i * 2 + c] - a1[3] * p1 - a1[4] * p2; val y = a1[0] * v + a1[1] * p1 + a1[2] * p2; p2 = p1; p1 = v
                val u = y - a2[3] * q1 - a2[4] * q2; val z = a2[0] * u + a2[1] * q1 + a2[2] * q2; q2 = q1; q1 = u
                power[i / hop] += z * z / hop
            } }
        val blocks = (0..power.size - 4).map { (power[it] + power[it + 1] + power[it + 2] + power[it + 3]) / 4 }.filter { -0.691 + 10 * log10(it + 1e-12) > -70 }
        if (blocks.isEmpty()) return -99.0
        val gate = -0.691 + 10 * log10(blocks.average()) - 10; val kept = blocks.filter { -0.691 + 10 * log10(it) > gate }
        return -0.691 + 10 * log10(if (kept.isEmpty()) blocks.average() else kept.average())
    }
}
