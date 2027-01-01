package app.streamclipper.core

/** YouTube's own automatic captions ("json3"), used when the speech model is not on the phone. */
object YouTubeCaptions {
    private val event = Regex("\"tStartMs\"\\s*:\\s*(\\d+)")
    private val seg = Regex("\\{\\s*\"utf8\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"(?:\\s*,\\s*\"tOffsetMs\"\\s*:\\s*(\\d+))?")

    fun parse(json: String): List<Word> {
        val starts = event.findAll(json).toList(); val raw = ArrayList<Pair<String, Double>>()
        for ((i, e) in starts.withIndex()) {
            val to = starts.getOrNull(i + 1)?.range?.first ?: json.length
            for (s in seg.findAll(json.substring(e.range.last, to))) {
                val at = (e.groupValues[1].toLong() + (s.groupValues[2].toLongOrNull() ?: 0)) / 1000.0
                val text = unescape(s.groupValues[1]).replace(Regex("\\[[^]]*]|>>|♪"), " ").trim()     // [Music], [ __ ]
                val parts = text.split(Regex("\\s+")).filter { it.isNotEmpty() }
                parts.forEachIndexed { k, p -> raw += p to at + k * 0.2 }
            }
        }
        raw.sortBy { it.second }
        return raw.mapIndexed { i, (t, at) -> Word(t, at, minOf(raw.getOrNull(i + 1)?.second ?: (at + 0.5), at + 0.6)) }
    }

    private fun unescape(s: String) = Regex("\\\\(u([0-9a-fA-F]{4})|.)").replace(s) {
        if (it.groupValues[2].isNotEmpty()) it.groupValues[2].toInt(16).toChar().toString()
        else when (it.groupValues[1]) { "n", "t", "r" -> " "; else -> it.groupValues[1] }
    }
}
