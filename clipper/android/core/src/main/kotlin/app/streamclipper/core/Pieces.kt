package app.streamclipper.core

import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.min

/**
 * Hands speech to the speech reader the way it likes it. Given about a minute at once it skips whole sentences, so it
 * gets pieces that are cut where it is quietest and overlap, and then listens again wherever it may have missed something.
 */
object Pieces {
    private const val LENGTH = 18.0; private const val SLACK = 4.0; private const val OVERLAP = 2.5; private const val STEP = 0.02; private const val HOLE = 1.2

    private class Level(x: FloatArray, rate: Int) {
        private val hop = (rate * STEP).toInt(); private val sums = DoubleArray(x.size / hop + 1)
        init { for (i in 1 until sums.size) { var s = 0.0; for (k in (i - 1) * hop until i * hop) s += x[k] * x[k]; sums[i] = sums[i - 1] + s } }
        /** Loudness of the fifth of a second around a moment. */
        fun at(t: Double): Double { val i = (t / STEP).toInt(); val a = (i - 5).coerceIn(0, sums.size - 2); val b = (i + 5).coerceIn(a + 1, sums.size - 1); return 10 * log10((sums[b] - sums[a]) / ((b - a) * hop) + 1e-9) }
    }

    /** Where to cut, in seconds. Empty for a short recording. */
    fun cuts(x: FloatArray, rate: Int): List<Double> {
        val total = x.size.toDouble() / rate; if (total <= LENGTH * 1.35) return emptyList()
        val level = Level(x, rate); val n = ceil(total / LENGTH).toInt(); val each = total / n
        return (1 until n).map { k -> generateSequence(k * each - SLACK) { it + STEP }.takeWhile { it <= k * each + SLACK }.minByOrNull { level.at(it) + abs(it - k * each) * 0.8 }!! }
    }

    /** Reads everything. [read] gets sound and hands back words timed from its start. */
    fun read(x: FloatArray, rate: Int, tick: (Double) -> Unit = {}, read: (FloatArray) -> List<Word>): List<Word> {
        val total = x.size.toDouble() / rate; if (total < 0.3) return emptyList()
        fun part(from: Double, to: Double): List<Word> {
            val a = (max(0.0, from) * rate).toInt(); val b = (min(total, to) * rate).toInt(); var top = 0f; for (i in a until b) top = max(top, abs(x[i])); if (top < 1e-4f) return emptyList()
            val gain = min(30f, 0.9f / top); val at = a.toDouble() / rate               // very quiet sound gives it trouble too
            return read(FloatArray(b - a) { x[a + it] * gain }).map { it.copy(start = it.start + at, end = it.end + at) }
        }
        val edges = listOf(0.0) + cuts(x, rate) + total; val out = ArrayList<Word>()
        for (k in 1 until edges.size) {
            for (w in part(edges[k - 1] - OVERLAP, edges[k] + OVERLAP)) {
                if ((k > 1 && w.start < edges[k - 1]) || (k < edges.size - 1 && w.start >= edges[k])) continue
                // A word right on the cut may be heard in both pieces, a touch earlier in one than in the other.
                val before = out.lastOrNull(); if (before == null || Names.letters(before.text) != Names.letters(w.text) || abs(before.start - w.start) > 0.2) out += w
            }
            tick(k / (edges.size - 1.0))
        }
        if (out.isEmpty()) return out
        // A skipped sentence leaves a hole in which it is as loud as speech.
        val level = Level(x, rate); val usual = out.map { level.at(it.start + 0.1) }.sorted()[out.size / 2]; val more = ArrayList<Word>()
        for (i in 0..out.size) {
            var a = if (i == 0) 0.0 else max(out[i - 1].end, out[i - 1].start + 0.35); val end = if (i == out.size) total else out[i].start
            while (end - a >= HOLE) {
                val b = if (end - a > 14) a + 12 else end; val loud = generateSequence(a) { it + 0.1 }.takeWhile { it < b }.map(level::at).sorted().toList()
                if (loud[loud.size * 3 / 4] > usual - 10) {
                    // One or two words by themselves are more likely made up than missed.
                    var run = ArrayList<Word>(); fun keep() { if (run.size >= 3) more += run; run = ArrayList() }
                    for (w in part(a - 0.3, b + 0.3)) if (w.start >= a - 0.05 && w.start < b - 0.12) { if (run.isNotEmpty() && w.start - run.last().end > 1) keep(); run += w }; keep()
                }
                a = b
            }
        }
        val all = (out + more).sortedBy { it.start }
        return all.mapIndexed { i, w -> val next = all.getOrNull(i + 1); if (next != null && w.end > next.start) w.copy(end = max(w.start + 0.02, next.start)) else w }
    }
}
