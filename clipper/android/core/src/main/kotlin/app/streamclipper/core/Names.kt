package app.streamclipper.core

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * Speech models write names the way they sound ("Baruch Khalifa"). This puts them right, using the video's own
 * title, tags and description first and then a list of famous names.
 */
class Names private constructor(private val entries: List<Entry>) {
    /** @param part just a piece of a longer name that is known too, like the Khalifa of Burj Khalifa */
    private class Entry(val words: List<String>, val own: Boolean, val part: Boolean = false) {
        val plain = words.map(::letters); val whole = plain.joinToString("")
        val sounds = words.map(::sound); val all = sounds.joinToString("")
        /** Parts that are telling enough to recognise a name by. */
        val telling = BooleanArray(words.size) { plain[it].length >= 4 && plain[it] !in COMMON }
    }

    /** What was heard, worked out once per word. */
    private class Heard(val words: List<Word>) {
        val plain = words.map { letters(it.text) }; val sounds = words.map { sound(it.text) }; val common = BooleanArray(words.size) { plain[it] in COMMON }
        /** A name is said in one go: no sentence end or long pause inside it. */
        val ends = BooleanArray(words.size) { it == words.lastIndex || words[it].text.last() in ".!?" || words[it + 1].start - words[it].end > 0.6 }
    }

    fun fix(words: List<Word>): List<Word> {
        if (words.isEmpty() || entries.isEmpty()) return words
        val h = Heard(words)
        class Hit(val from: Int, val to: Int, val entry: Entry, val score: Double)
        val hits = ArrayList<Hit>()
        for (e in entries) {
            val n = e.words.size
            for (size in max(1, n - 1)..n + 2) for (a in 0..words.size - size) {
                val b = a + size; var i = a; while (i < b - 1 && !h.ends[i]) i++
                if (i < b - 1) continue
                val score = score(e, h, a, b)
                if (score > 0) hits += Hit(a, b, e, score + (if (e.own) 0.05 else 0.0) + 0.3 * (n - 1) + 0.001 * size)      // longer names are safer
            }
        }
        hits.sortByDescending { it.score }
        val taken = BooleanArray(words.size); val chosen = HashMap<Int, Hit>()
        for (h in hits) if ((h.from until h.to).none { taken[it] }) { for (i in h.from until h.to) taken[i] = true; chosen[h.from] = h }
        val out = ArrayList<Word>(); var i = 0
        while (i < words.size) {
            val h = chosen[i]
            if (h == null) { out += words[i++]; continue }
            out += write(words.subList(h.from, h.to), h.entry); i = h.to
        }
        return out
    }

    /** 0 when this stretch is not the name; otherwise how sure. Names already right score highest, which protects them. */
    private fun score(e: Entry, h: Heard, a: Int, b: Int): Double {
        val size = b - a; val n = e.words.size
        if (same(h, a, b, e.whole)) return if (e.part) 1.0 else 2.0           // "Barooz Khalifa" has a right piece, but is not right yet
        if (n >= 2 && size == n) {
            // One part is clearly right ("Khalifa"), so the other only has to sound roughly alike.
            val sure = BooleanArray(n) { e.telling[it] && !h.common[a + it] && like(h.sounds[a + it], e.sounds[it], 0.88) >= 0.88 }
            if (sure.any { it }) {
                val each = DoubleArray(n) { like(h.sounds[a + it], e.sounds[it]) }
                if ((0 until n).all { sure[it] || (sameStart(h.sounds[a + it], e.sounds[it]) && each[it] >= 0.3 && h.plain[a + it].length > 1 && h.plain[a + it] !in TINY) }) return 0.6 + 0.4 * each.average()
            }
        }
        if (n >= 2 && size == n + 1) for (k in 0 until n) {            // "Bar rules Khalifa", "Burj Kali fa"
            fun part(j: Int) = when { j < k -> h.sounds[a + j]; j == k -> h.sounds[a + k] + h.sounds[a + k + 1]; else -> h.sounds[a + j + 1] }
            val sure = BooleanArray(n) { it != k && e.telling[it] && e.plain[it].length >= 5 && like(part(it), e.sounds[it], 0.95) >= 0.95 }
            if (sure.none { it } || h.plain[a + k] in TINY) continue
            val each = DoubleArray(n) { like(part(it), e.sounds[it]) }
            if (each[k] >= 0.5 && (0 until n).all { sure[it] || (sameStart(part(it), e.sounds[it]) && each[it] >= 0.3) }) return 0.55 + 0.4 * each.average()
        }
        // No part is certain: the whole thing has to sound right, and must not already be ordinary words.
        if (e.all.length < 5) return 0.0
        var first = a; while (first < b - 1 && h.sounds[first].isEmpty()) first++
        if (!sameStart(h.sounds[first], e.all)) return 0.0
        val ordinary = (a until b).any { h.common[it] && h.plain[it] !in e.plain }
        val need = min(0.985, (if (e.own) 0.86 else if (n == 1) 0.96 else 0.93) + (if (ordinary) 0.1 else 0.0) + (if (size != n) 0.02 else 0.0))
        val s = like(if (size == 1) h.sounds[a] else buildString { for (i in a until b) append(h.sounds[i]) }, e.all, need)
        return if (s >= need) s else 0.0
    }

    private fun same(h: Heard, a: Int, b: Int, whole: String): Boolean {
        var at = 0; for (i in a until b) { if (!whole.startsWith(h.plain[i], at)) return false; at += h.plain[i].length }; return at == whole.length
    }

    private fun write(heard: List<Word>, e: Entry): List<Word> {
        val last = heard.last().text; val tail = last.takeLastWhile { it in ".,!?;:" }
        val own = last.trimEnd('.', ',', '!', '?', ';', ':').let { if (Regex("['’]s$").containsMatchIn(it) && !e.words.last().endsWith("s")) "'s" else "" }
        val texts = e.words.toMutableList().also { it[it.lastIndex] = it.last() + (if (heard.size == e.words.size) own else "") + tail }
        if (texts.size == heard.size) return heard.mapIndexed { i, w -> w.copy(text = texts[i]) }
        val from = heard.first().start; val span = heard.last().end - from; val size = texts.sumOf { it.length + 1 }; var at = from
        return texts.map { t -> val s = at; at += span * (t.length + 1) / size; Word(t, s, at) }
    }

    companion object {
        /** Names from the video itself, plus the built-in list. */
        fun of(title: String = "", tags: List<String> = emptyList(), description: String = "", channel: String = "", extra: List<String> = emptyList(), famous: Boolean = true): Names {
            val own = LinkedHashSet<List<String>>()
            fun add(text: String) {
                val w = split(text)
                if (w.isEmpty() || w.size > 4 || w.all { letters(it) in COMMON || letters(it).length < 2 } || w.any { letters(it).isEmpty() }) return
                own += w.map { if (it == it.lowercase()) it.replaceFirstChar(Char::uppercase) else it }
            }
            (tags + channel + extra).forEach(::add)
            for (line in (listOf(title) + description.take(1500).lines()).filter { "http" !in it }) for (part in line.split(Regex("[^\\p{L}\\p{N}'’. ]+|\\. "))) {
                // Neighbouring words that are not everyday English are most likely a name.
                var run = ArrayList<String>()
                for (w in split(part) + "") {
                    if (w.isNotEmpty() && letters(w) !in COMMON && letters(w).length > 1 && (line === title || w[0].isUpperCase())) run += w
                    else { if (run.isNotEmpty()) { if (run.size in 2..3) add(run.joinToString(" ")); if (run.size != 2 || run.any { letters(it).length > 6 }) run.forEach { if (letters(it).length >= 5) add(it) } }; run = ArrayList() }
                }
            }
            val known = own.map { w -> w.joinToString("") { letters(it) } }.toSet(); val others = if (famous) FAMOUS.filter { w -> w.joinToString("") { letters(it) } !in known } else emptyList()
            val inside = (own + others).filter { it.size > 1 }.flatten().map(::letters).toSet()
            val all = own.take(120).map { Entry(it, true, it.size == 1 && letters(it[0]) in inside) } + others.map { Entry(it, false, it.size == 1 && letters(it[0]) in inside) }
            return Names(all)
        }

        private fun split(s: String) = s.replace(Regex("(?<=[a-z])(?=[A-Z][a-z])"), if (s.startsWith("I") && s.startsWith("ISh")) "" else " ")
            .split(Regex("[^\\p{L}\\p{N}'’]+")).filter { it.isNotEmpty() }

        private fun lines(name: String) = Names::class.java.getResourceAsStream("/$name")!!.bufferedReader().readLines().filter { it.isNotBlank() && !it.startsWith("#") }
        private val COMMON: Set<String> by lazy { lines("common.txt").flatMap { it.split(' ') }.toSet() }
        private val FAMOUS: List<List<String>> by lazy { lines("famous.txt").flatMap { it.split(',') }.map { it.trim().split(' ') }.filter { w -> w[0].isNotEmpty() && w.any { letters(it) !in COMMON } } }
        private val TINY = setOf("a", "an", "the", "i", "is", "it", "to", "of", "in", "on", "at", "and", "or", "my", "we", "he", "she", "you", "so", "no", "yo", "oh", "not", "was", "are", "am", "be", "by", "for", "with", "this", "that", "but", "just", "like", "like", "if", "do", "me", "us", "its", "his", "her")

        private val OWNER = Regex("['’]s\\b")
        fun letters(s: String): String {
            val low = s.lowercase().let { if ('\'' in it || '’' in it) it.replace(OWNER, "") else it }
            return (if (low.all { it < '\u0080' }) low else java.text.Normalizer.normalize(low, java.text.Normalizer.Form.NFD)).filter { it in 'a'..'z' || it in '0'..'9' }
        }

        private val PAIRS = listOf("tch" to "C", "sch" to "S", "sh" to "S", "ch" to "C", "th" to "T", "ph" to "f", "kh" to "k", "gh" to "g", "ck" to "k", "qu" to "kw", "wh" to "w", "zh" to "J", "dge" to "J", "dg" to "J", "x" to "ks")

        /** A rough spelling of how a word sounds. Lower-case vowels are vowels; everything else is a consonant. */
        fun sound(word: String): String {
            val s = letters(word); val out = StringBuilder(); var i = 0
            while (i < s.length) {
                val pair = PAIRS.firstOrNull { s.startsWith(it.first, i) }
                val add: String
                if (pair != null) { add = pair.second; i += pair.first.length } else {
                    val c = s[i]; val next = s.getOrNull(i + 1)
                    add = when {
                        c == 'c' -> if (next != null && next in "eiy") "s" else "k"
                        c == 'g' && next != null && next in "ei" -> "g"
                        c == 'j' -> "J"
                        c == 'q' -> "k"
                        c == 'y' -> if (i == 0) "y" else "i"
                        c == 'h' && i > 0 -> ""
                        c == 'e' && i == s.length - 1 && i > 1 && s[i - 1] !in VOWELS -> ""        // silent e
                        else -> c.toString()
                    }
                    i++
                }
                for (ch in add) if (out.lastOrNull() != ch && !(ch in VOWELS && out.lastOrNull()?.let { it in VOWELS } == true)) out.append(ch)
            }
            return out.toString()
        }

        private const val VOWELS = "aeiou"
        private val KIN = listOf("szSCJT", "bpvf", "dtT", "kgC", "mn", "lr", "wv", "yJ")
        private fun weight(c: Char) = if (c in VOWELS) 0.35 else 1.0
        private fun swap(a: Char, b: Char) = when {
            a == b -> 0.0
            a in VOWELS && b in VOWELS -> 0.2
            a in VOWELS || b in VOWELS -> 1.2
            KIN.any { a in it && b in it } -> 0.45
            else -> 1.0
        }

        private val SWAP by lazy { Array(128) { a -> DoubleArray(128) { b -> swap(a.toChar(), b.toChar()) } } }
        private val WEIGHT = DoubleArray(128) { weight(it.toChar()) }
        private fun heft(s: String): Double { var w = 0.0; for (c in s) w += WEIGHT[c.code]; return w }

        /** 1 for the same sound, 0 for nothing in common. May stop early and say 0 when it cannot reach [least]. */
        fun like(a: String, b: String, least: Double = 0.0): Double {
            if (a.isEmpty() || b.isEmpty()) return 0.0
            val x = heft(a); val y = heft(b); val most = max(x, y); val room = (1 - least) * most + 1e-9
            if (least > 0 && 0.85 * abs(x - y) > room) return 0.0
            var up = DoubleArray(b.length + 1); var row = DoubleArray(b.length + 1)
            for (j in 1..b.length) up[j] = up[j - 1] + WEIGHT[b[j - 1].code]
            for (i in 1..a.length) {
                val c = a[i - 1].code; val w = WEIGHT[c]; val costs = SWAP[c]; row[0] = up[0] + w; var low = row[0]
                for (j in 1..b.length) { val d = b[j - 1].code; val v = min(up[j - 1] + costs[d], min(up[j] + w * 0.85, row[j - 1] + WEIGHT[d] * 0.85)); row[j] = v; if (v < low) low = v }
                if (least > 0 && low > room) return 0.0
                val t = up; up = row; row = t
            }
            return max(0.0, 1 - up[b.length] / most)
        }

        private fun sameStart(a: String, b: String): Boolean {
            val x = a.firstOrNull() ?: return false; val y = b.firstOrNull() ?: return false
            return x == y || (x in VOWELS && y in VOWELS) || KIN.any { x in it && y in it && x !in "lrwvyJ" }
        }
    }
}
