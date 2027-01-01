package app.streamclipper

import app.streamclipper.core.Camera
import app.streamclipper.core.Edit
import app.streamclipper.core.Energy
import app.streamclipper.core.Framing
import app.streamclipper.core.Plan
import app.streamclipper.core.Style
import app.streamclipper.core.Word
import app.streamclipper.core.Words
import java.io.File
import kotlin.math.min
import org.json.JSONArray
import org.json.JSONObject

/** One clip: a folder on the phone with the finished video and what is needed to change it later. Times are the whole video's. */
class Clip(val dir: File) {
    val id: String get() = dir.name
    var title = ""; var headline = ""; var captions = true; var style = Style.POP; var framing = Framing.AUTO; var tighten = true; var rotation = 0
    /** What was downloaded, and the part of it that is the clip. */
    var from = 0.0; var to = 0.0; var start = 0.0; var end = 0.0; var peak = 0.0
    var words = emptyList<Word>(); var quotes = emptyList<String>(); var seconds = 0.0; var split = false; var saved = false; var place = ""; var version = 0; var note = ""; var took = ""

    val video get() = File(dir, "clip.mp4"); val thumb get() = File(dir, "thumb.jpg"); val source get() = File(dir, "source.mkv"); val scan get() = File(dir, "scan.bin")
    val ready get() = version > 0 && video.exists()
    val editable get() = source.exists()

    fun save() {
        val w = JSONArray(); words.forEach { w.put(JSONArray().put(it.text).put(it.start).put(it.end).put(it.loud)) }
        val j = JSONObject().put("title", title).put("headline", headline).put("captions", captions).put("style", style.name).put("framing", framing.name).put("tighten", tighten).put("rotation", rotation)
            .put("from", from).put("to", to).put("start", start).put("end", end).put("peak", peak).put("words", w).put("quotes", JSONArray(quotes)).put("seconds", seconds).put("split", split).put("saved", saved).put("place", place).put("version", version).put("note", note).put("took", took)
        dir.mkdirs(); val t = File(dir, "clip.part"); t.writeText(j.toString()); t.renameTo(File(dir, "clip.json"))
    }

    /** The words that are in the clip, one line per burst-sized phrase, for the page's text box. */
    fun text() = inside().let { w -> Words.phrases(w, 0.9).joinToString("\n") { p -> p.joinToString(" ") { it.text } } }
    private fun inside() = words.filter { it.end > start + 0.05 && it.start < end - 0.05 }

    /** Keeps the timing of every word that was not changed. */
    fun retext(text: String) {
        val now = inside(); if (text.split(Regex("\\s+")).filter { it.isNotEmpty() } == now.map { it.text }) return
        val moved = Words.retime(now.map { it.copy(start = it.start - start, end = it.end - start) }, text, end - start).map { it.copy(start = it.start + start, end = it.end + start) }
        words = (words.filter { it.end <= start + 0.05 } + moved + words.filter { it.start >= end - 0.05 }).sortedBy { it.start }
    }

    /** @param level loudness every 0.1 s from [from] */
    fun plan(scan: Scan, level: FloatArray): Plan {
        val edit = if (tighten) Edit.tighten(start, end, words, level, from, peak) else Edit(listOf(start to end))
        val sharp = (0.42 * scan.h.coerceAtMost(1440) / 1080).coerceIn(0.1, 0.42)           // a small picture cannot be enlarged as much
        val shot = Camera.plan(scan.samples, scan.glances, edit.start, edit.end, scan.aspect, sharp, framing, scan.webcam, Energy.punches(words, edit, level, from))
        split = shot.split; seconds = edit.length
        return Plan(edit, shot, if (captions) Words.bursts(edit.words(words)) else emptyList(), headline, style, Camera.cover(scan.samples, shot, edit, peak) ?: min(1.2, edit.length / 3), Camera.captions(scan.samples, shot, edit))
    }

    companion object {
        fun load(dir: File): Clip? = try {
            val j = JSONObject(File(dir, "clip.json").readText()); val w = j.getJSONArray("words"); val q = j.getJSONArray("quotes")
            Clip(dir).apply {
                title = j.getString("title"); headline = j.getString("headline"); captions = j.getBoolean("captions"); style = Style.valueOf(j.getString("style")); framing = Framing.valueOf(j.getString("framing")); tighten = j.getBoolean("tighten"); rotation = j.getInt("rotation")
                from = j.getDouble("from"); to = j.getDouble("to"); start = j.getDouble("start"); end = j.getDouble("end"); peak = j.getDouble("peak"); quotes = (0 until q.length()).map { q.getString(it) }
                words = (0 until w.length()).map { i -> w.getJSONArray(i).let { Word(it.getString(0), it.getDouble(1), it.getDouble(2), it.getBoolean(3)) } }
                seconds = j.getDouble("seconds"); split = j.getBoolean("split"); saved = j.getBoolean("saved"); place = j.optString("place"); version = j.getInt("version"); note = j.getString("note"); took = j.getString("took")
            }
        } catch (e: Exception) { null }
    }
}
