package app.streamclipper.core

import kotlin.math.max
import kotlin.math.min

/**
 * Speech models write names the way they sound ("Baruch Khalifa"). This puts them right, using the video's own
 * title, tags and description first and then a list of famous names.
 */
class Names private constructor(private val entries: List<Entry>) {
    private class Entry(val words: List<String>, val own: Boolean) {
        val plain = words.map(::letters)
        val sounds = words.map(::sound)
        val all = sounds.flatten()
    }

    fun fix(words: List<Word>): List<Word> {
        if (words.isEmpty() || entries.isEmpty()) return words
        val sounds = words.map { sound(it.text) }; val plain = words.map { letters(it.text) }
        class Hit(val from: Int, val to: Int, val entry: Entry, val score: Double)
        val hits = ArrayList<Hit>()
        for (e in entries) {
            val n = e.words.size
            for (size in max(1, n - 1)..n + 2) for (a in 0..words.size - size) {
                val b = a + size
                // A name is said in one go: no sentence end or long pause inside it.
                if ((a until b - 1).any { words[it].text.last() in ".!?" || words[it + 1].start - words[it].end > 0.6 }) continue
                val score = score(e, plain, sounds, a, b)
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
    private fun score(e: Entry, plain: List<String>, sounds: List<List<Char>>, a: Int, b: Int): Double {
        val size = b - a; val n = e.words.size
        if ((a until b).joinToString("") { plain[it] } == e.plain.joinToString("")) return 2.0
        if (n >= 2 && size == n) {
            // One part is clearly right ("Khalifa"), so the other only has to sound roughly alike.
            val each = (0 until n).map { like(sounds[a + it], e.sounds[it]) }
            val sure = (0 until n).filter { each[it] >= 0.88 && e.plain[it].length >= 4 && e.plain[it] !in COMMON && (plain[a + it] !in COMMON) }
            if (sure.isNotEmpty() && (0 until n).all { it in sure || (sameStart(sounds[a + it], e.sounds[it]) && each[it] >= 0.3 && plain[a + it].length > 1 && plain[a + it] !in TINY) })
                return 0.6 + 0.4 * each.average()
        }
        if (n >= 2 && size == n + 1) {            // "Bar rules Khalifa", "Burj Kali fa"
            for (k in 0 until n) {
                val joined = ArrayList<List<Char>>(); var at = a
                for (j in 0 until n) { joined += if (j == k) sounds[at] + sounds[at + 1] else sounds[at]; at += if (j == k) 2 else 1 }
                val each = (0 until n).map { like(joined[it], e.sounds[it]) }
                val sure = (0 until n).filter { it != k && each[it] >= 0.95 && e.plain[it].length >= 5 && e.plain[it] !in COMMON }
                val first = a + k
                if (sure.isNotEmpty() && each[k] >= 0.5 && plain[first] !in TINY && (0 until n).all { it in sure || (sameStart(joined[it], e.sounds[it]) && each[it] >= 0.3) })
                    return 0.55 + 0.4 * each.average()
            }
        }
        // No part is certain: the whole thing has to sound right, and must not already be ordinary words.
        if (e.all.size < 5) return 0.0
        val heard = (a until b).flatMap { sounds[it] }
        val s = like(heard, e.all)
        val ordinary = (a until b).count { plain[it] in COMMON && plain[it] !in e.plain }
        val need = (if (e.own) 0.86 else if (n == 1) 0.96 else 0.93) + (if (ordinary > 0) 0.1 else 0.0) + (if (size != n) 0.02 else 0.0)
        return if (s >= min(need, 0.985) && sameStart(heard, e.all)) s else 0.0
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
            val known = own.map { w -> w.joinToString("") { letters(it) } }.toSet()
            val all = own.take(120).map { Entry(it, true) } + (if (famous) FAMOUS else emptyList()).filter { w -> w.joinToString("") { letters(it) } !in known }.map { Entry(it, false) }
            return Names(all)
        }

        private fun split(s: String) = s.replace(Regex("(?<=[a-z])(?=[A-Z][a-z])"), if (s.startsWith("I") && s.startsWith("ISh")) "" else " ")
            .split(Regex("[^\\p{L}\\p{N}'’]+")).filter { it.isNotEmpty() }

        private fun lines(name: String) = Names::class.java.getResourceAsStream("/$name")!!.bufferedReader().readLines().filter { it.isNotBlank() && !it.startsWith("#") }
        private val COMMON: Set<String> by lazy { lines("common.txt").flatMap { it.split(' ') }.toSet() }
        private val FAMOUS: List<List<String>> by lazy { lines("famous.txt").flatMap { it.split(',') }.map { it.trim().split(' ') }.filter { w -> w[0].isNotEmpty() && w.any { letters(it) !in COMMON } } }
        private val TINY = setOf("a", "an", "the", "i", "is", "it", "to", "of", "in", "on", "at", "and", "or", "my", "we", "he", "she", "you", "so", "no", "yo", "oh", "not", "was", "are", "am", "be", "by", "for", "with", "this", "that", "but", "just", "like", "like", "if", "do", "me", "us", "its", "his", "her")

        fun letters(s: String) = java.text.Normalizer.normalize(s.lowercase().replace(Regex("['’]s\\b"), ""), java.text.Normalizer.Form.NFD).filter { it in 'a'..'z' || it in '0'..'9' }

        private val PAIRS = listOf("tch" to "C", "sch" to "S", "sh" to "S", "ch" to "C", "th" to "T", "ph" to "f", "kh" to "k", "gh" to "g", "ck" to "k", "qu" to "kw", "wh" to "w", "zh" to "J", "dge" to "J", "dg" to "J", "x" to "ks")

        /** A rough spelling of how a word sounds. Lower-case vowels are vowels; everything else is a consonant. */
        fun sound(word: String): List<Char> {
            val s = letters(word); val out = ArrayList<Char>(); var i = 0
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
                for (ch in add) if (out.lastOrNull() != ch && !(ch in VOWELS && out.lastOrNull()?.let { it in VOWELS } == true)) out += ch
            }
            return out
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

        /** 1 for the same sound, 0 for nothing in common. */
        fun like(a: List<Char>, b: List<Char>): Double {
            if (a.isEmpty() || b.isEmpty()) return 0.0
            val d = Array(a.size + 1) { DoubleArray(b.size + 1) }
            for (i in 1..a.size) d[i][0] = d[i - 1][0] + weight(a[i - 1])
            for (j in 1..b.size) d[0][j] = d[0][j - 1] + weight(b[j - 1])
            for (i in 1..a.size) for (j in 1..b.size)
                d[i][j] = min(d[i - 1][j - 1] + swap(a[i - 1], b[j - 1]), min(d[i - 1][j] + weight(a[i - 1]) * 0.85, d[i][j - 1] + weight(b[j - 1]) * 0.85))
            return max(0.0, 1 - d[a.size][b.size] / max(a.sumOf(::weight), b.sumOf(::weight)))
        }

        private fun sameStart(a: List<Char>, b: List<Char>): Boolean {
            val x = a.firstOrNull() ?: return false; val y = b.firstOrNull() ?: return false
            return x == y || (x in VOWELS && y in VOWELS) || KIN.any { x in it && y in it && x !in "lrwvyJ" }
        }
    }
}
