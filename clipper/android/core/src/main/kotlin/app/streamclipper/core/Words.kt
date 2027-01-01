package app.streamclipper.core

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/** One spoken word. Times are seconds. */
data class Word(val text: String, val start: Double, val end: Double, val loud: Boolean = false)

/** A few words shown together. */
data class Burst(val words: List<Word>, val start: Double, val end: Double)

object Words {
    /** Builds words from a speech model's pieces, where a leading space starts a new word. */
    fun fromTokens(tokens: Array<String>, times: FloatArray, total: Double): List<Word> {
        val out = ArrayList<Word>()
        var text = StringBuilder(); var start = 0.0; var last = 0.0
        fun flush(next: Double) {
            val t = text.toString().trim()
            if (t.any { it.isLetterOrDigit() }) out += Word(t, start, min(next, last + 0.32))
            else if (t.isNotEmpty() && out.isNotEmpty()) out[out.lastIndex] = out.last().let { it.copy(text = it.text + t) }
            text = StringBuilder()
        }
        for (i in tokens.indices) {
            val raw = tokens[i].replace('▁', ' ')
            if (raw.startsWith("<") && raw.endsWith(">")) continue
            val at = times.getOrElse(i) { last.toFloat() }.toDouble()
            if (raw.startsWith(" ") && text.isNotBlank()) flush(at)
            if (text.isBlank()) start = at
            text.append(raw)
            if (raw.any { it.isLetterOrDigit() }) last = at        // a full stop can be timed long after the word
        }
        flush(total)
        return out
    }

    /** The lines most likely to stop someone scrolling, for use as a headline: shouted, short, with a name or a number. */
    fun quotes(words: List<Word>, most: Int = 3): List<String> = phrases(words).filter { p -> p.size in 3..9 }.map { p ->
        val text = p.joinToString(" ") { it.text }.trim(',', '.', ' ')
        val names = p.drop(1).count { it.text[0].isUpperCase() && it.text.length > 2 && !it.text.startsWith("I'") }
        text.replaceFirstChar(Char::uppercase) to p.count { it.loud } * 0.8 / p.size + min(2, names) * 0.7 + (if (p.last().text.last() in "!?") 0.5 else 0.0) + (if (p.any { w -> w.text.any(Char::isDigit) }) 0.3 else 0.0) + p.size * 0.04
    }.distinctBy { it.first.lowercase() }.sortedByDescending { it.second }.take(most).map { it.first }

    /** Sentences, or runs of speech separated by a pause. Clips start and end on these. */
    fun phrases(words: List<Word>, pause: Double = 0.55): List<List<Word>> {
        val out = ArrayList<MutableList<Word>>()
        for (w in words) {
            val prev = out.lastOrNull()?.last()
            if (prev == null || w.start - prev.end > pause || prev.text.last() in ".!?") out += mutableListOf(w) else out.last() += w
        }
        return out
    }

    /** What is drawn: no commas or full stops, which look like clutter in big captions. */
    fun shown(text: String) = text.trim().trim('.', ',', ';', ':', '"', '“', '”', '-', '–', '—', '(', ')', '…').ifEmpty { text.trim() }

    /**
     * Splits speech into bursts of up to [most] words. Looks at the whole run at once, so it avoids
     * leaving single words behind, and breaks where the speaker does.
     */
    fun bursts(words: List<Word>, most: Int = 4, room: Int = 20): List<Burst> {
        val n = words.size
        if (n == 0) return emptyList()
        val len = words.map { shown(it.text).length }
        val best = DoubleArray(n + 1) { Double.MAX_VALUE }; val from = IntArray(n + 1); best[0] = 0.0
        for (end in 1..n) for (size in 1..min(most, end)) {
            val a = end - size
            if (best[a] == Double.MAX_VALUE) continue
            var chars = size - 1; for (i in a until end) chars += len[i]
            if (size > 1 && chars > room) continue
            var cost = when (size) { 1 -> if (chars >= 8) 0.7 else 1.6; 2 -> 0.35; 3 -> 0.25; else -> 0.45 } + abs(chars - 12) * 0.03
            for (i in a until end - 1) {                                 // things that should not be inside a burst
                if (words[i].text.last() in ".!?") cost += 3.0 else if (words[i].text.last() in ",;:") cost += 1.0
                val gap = words[i + 1].start - words[i].end
                if (gap > 0.35) cost += 2.0 + gap * 2
            }
            if (end < n && words[end - 1].text.last() !in ".!?,;:" && words[end].start - words[end - 1].end < 0.2 &&
                shown(words[end - 1].text).lowercase() in clingy) cost += 0.8      // "the / dog" reads badly
            if (best[a] + cost < best[end]) { best[end] = best[a] + cost; from[end] = a }
        }
        val cuts = ArrayList<Int>(); var at = n
        while (at > 0) { cuts += at; at = from[at] }
        cuts += 0; cuts.reverse()
        return (1 until cuts.size).map { k ->
            val w = words.subList(cuts[k - 1], cuts[k]); val next = words.getOrNull(cuts[k])?.start ?: Double.MAX_VALUE
            Burst(w, w.first().start, if (next - w.last().end < 0.7) next else w.last().end + 0.4)
        }
    }

    private val clingy = setOf("a", "an", "the", "my", "your", "his", "her", "our", "their", "to", "of", "in", "on", "at", "for", "and", "i", "i'm", "is", "this", "that's", "it's")

    /** Keeps the timing when a person fixes words; spreads new words over the same stretch if the count changed. */
    fun retime(words: List<Word>, text: String, duration: Double): List<Word> {
        val t = text.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
        if (t.isEmpty()) return emptyList()
        val old = words.map { it.text }
        // Line up what did not change, so that one added word does not move all the others.
        val lcs = Array(old.size + 1) { IntArray(t.size + 1) }
        for (i in old.indices.reversed()) for (j in t.indices.reversed())
            lcs[i][j] = if (same(old[i], t[j])) lcs[i + 1][j + 1] + 1 else max(lcs[i + 1][j], lcs[i][j + 1])
        val out = ArrayList<Word>(); var i = 0; var j = 0; var i0 = 0; var j0 = 0
        fun spread(a: Int, b: Int, c: Int, d: Int) {                          // old[a, b) became t[c, d)
            if (c == d) return
            if (b - a == d - c) { for (k in 0 until d - c) out += words[a + k].copy(text = t[c + k]); return }
            val s = if (a < b) words[a].start else out.lastOrNull()?.end ?: max(0.0, (words.firstOrNull()?.start ?: 0.0) - 0.3 * (d - c))
            val e = if (a < b) words[b - 1].end else max(s + 0.12 * (d - c), words.getOrNull(b)?.start ?: min(duration, s + 0.3 * (d - c)))
            val size = (c until d).sumOf { t[it].length + 1 }; var at = s
            for (k in c until d) { val to = at + (e - s) * (t[k].length + 1) / size; out += Word(t[k], at, to); at = to }
        }
        while (i < old.size && j < t.size) when {
            same(old[i], t[j]) -> { spread(i0, i, j0, j); out += words[i].copy(text = t[j]); i++; j++; i0 = i; j0 = j }
            lcs[i + 1][j] >= lcs[i][j + 1] -> i++
            else -> j++
        }
        spread(i0, old.size, j0, t.size)
        for (k in 1 until out.size) if (out[k].start < out[k - 1].start) out[k] = out[k].copy(start = out[k - 1].start, end = max(out[k].end, out[k - 1].start + 0.05))
        return out
    }

    private fun same(a: String, b: String) = shown(a).equals(shown(b), ignoreCase = true)
}
