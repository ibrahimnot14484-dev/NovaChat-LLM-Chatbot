package app.streamclipper

import android.content.Context
import android.net.Uri
import android.os.SystemClock
import android.util.Log
import app.streamclipper.core.Energy
import app.streamclipper.core.Framing
import app.streamclipper.core.Moment
import app.streamclipper.core.Moments
import app.streamclipper.core.Soft
import app.streamclipper.core.Sound
import app.streamclipper.core.Style
import app.streamclipper.core.Words
import com.yausername.youtubedl_android.YoutubeDLException
import java.io.File
import java.io.IOException
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.Callable
import java.util.concurrent.ExecutionException
import java.util.concurrent.Executors
import java.util.concurrent.Future
import kotlin.concurrent.thread
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import org.json.JSONArray
import org.json.JSONObject

/** What the person asked for. */
class Request(val link: String?, val file: Uri?, val count: Int, val length: Double, val headline: String, val captions: Boolean, val style: Style, val tighten: Boolean, val reader: Speech.Reader)

/** Makes clips, and remembers them. There is one, and it keeps going when the screen is closed. */
object Engine {
    private const val PAD = 7.0
    /** Sizes to draw at: the second one is for phones whose video chip refuses the first. */
    internal var widths = listOf(1080, 720)
    private lateinit var c: Context; private lateinit var root: File; private lateinit var speech: Speech
    private class Item(val clip: Clip, var step: String = "Waiting", var share: Double = 0.0, var failed: String = "", var busy: Boolean = true)
    private val items = ArrayList<Item>()                     // newest job first, clips in order
    @Volatile private var stop = false
    private var busy = false; private var step = ""; private var share = 0.0; private var error = ""; private var details = ""; private var reading = -1.0
    private val draw = Executors.newSingleThreadExecutor()
    /** Called often, from any thread, whenever something on the page should change. */
    @Volatile var changed: () -> Unit = {}

    /** Not in the cache folder: when the phone is nearly full, Android empties that one, even while the app works. */
    private val work get() = File(c.noBackupFilesDir, "work")

    @Synchronized fun open(context: Context) {
        if (::c.isInitialized) return
        c = context.applicationContext; root = File(c.filesDir, "clips").apply { mkdirs() }; speech = Speech(c); work.deleteRecursively()
        if (Speech.crashedLastTime(c)) error = "The phone closed the app while it was writing captions, most likely for lack of memory. Quick captions are chosen now. Please try again."
        root.listFiles()?.sortedByDescending { it.name.substringBefore('-') + (999 - (it.name.substringAfter('-').toIntOrNull() ?: 0)) }?.forEach { d -> val k = Clip.load(d); if (k != null && k.ready) items += Item(k, "", 1.0, busy = false) else d.deleteRecursively() }
        trim()
        thread { runCatching { Tools.prepare(c); if (!working) Tools.update(c) }.onFailure { Log.w(TAG, "prepare", it) } }
    }

    /** Older clips stay, but give up the files that are only needed for changing them. */
    private fun trim() = items.filter { it.clip.ready && !it.busy }.drop(12).forEach { it.clip.source.delete(); it.clip.scan.delete() }

    @Synchronized fun state(): JSONObject {
        val a = JSONArray()
        for (i in items) { val k = i.clip
            a.put(JSONObject().put("id", k.id).put("title", k.title).put("step", i.step).put("share", i.share).put("failed", i.failed).put("busy", i.busy).put("ready", k.ready).put("version", k.version).put("seconds", k.seconds).put("headline", k.headline).put("captions", k.captions)
                .put("style", k.style.name).put("framing", k.framing.name).put("tighten", k.tighten).put("split", k.split).put("saved", k.saved).put("editable", k.editable).put("note", k.note).put("took", k.took)
                .put("text", if (k.ready) k.text() else "").put("quotes", JSONArray(k.quotes)).put("start", k.start).put("end", k.end).put("from", k.from).put("to", k.to)) }
        return JSONObject().put("busy", busy).put("step", step).put("share", share).put("error", if (error == "SIGN_IN") "" else error).put("signIn", error == "SIGN_IN").put("signedIn", Tools.signedIn()).put("details", details).put("reading", reading).put("clips", a)
            .put("readers", JSONObject().put("best", speech.has(Speech.Reader.BEST)).put("small", speech.has(Speech.Reader.SMALL)).put("suggested", speech.suggested().name).put("tooBig", speech.tooBig).put("inside", speech.inside))
    }
    /** One line for the notification, and how far along it all is, 0 to 100. */
    @Synchronized fun summary(): Pair<String, Int> {
        val now = items.filter { it.busy }; val mine = items.filter { it.clip.id.startsWith(job) }
        return when {
            busy && now.any { it.step != "Waiting" } -> "${mine.count { !it.busy && it.clip.ready }} of ${mine.size} clips ready" to (total() * 100).toInt()
            busy -> step to (total() * 100).toInt()
            now.isNotEmpty() -> "Making your changes" to (now.sumOf { it.share } / now.size * 100).toInt()
            else -> "" to 100
        }
    }
    private var job = "-"
    private fun total(): Double { val n = items.filter { it.clip.id.startsWith(job) }; return if (n.isEmpty()) share * 0.2 else 0.2 + 0.8 * n.sumOf { if (it.busy) it.share else 1.0 } / n.size }
    private fun say(text: String, part: Double = -1.0) { synchronized(this) { if (text.isNotEmpty()) step = text; share = part }; changed() }
    private fun Item.say(text: String, part: Double) { synchronized(Engine) { step = text; share = part }; changed() }

    val working get() = busy || synchronized(this) { items.any { it.busy } }
    fun cancel() { stop = true; Tools.stopYtdlp(); say("Stopping") }
    @Synchronized fun remove(id: String) { val i = items.firstOrNull { it.clip.id == id && !it.busy } ?: return; items -= i; i.clip.dir.deleteRecursively(); changed() }
    @Synchronized fun find(id: String) = items.firstOrNull { it.clip.id == id }?.clip
    @Synchronized fun saved(id: String, place: String) { find(id)?.let { it.saved = true; it.place = place; it.save() }; changed() }
    @Synchronized fun forget() { error = ""; changed() }

    @Synchronized fun start(r: Request): Boolean {
        if (busy) return false
        busy = true; stop = false; error = ""; details = ""; step = "Starting"; share = -1.0; job = System.currentTimeMillis().toString()
        thread(name = "job") {
            val began = SystemClock.elapsedRealtime()
            try { make(r, began) } catch (e: Throwable) {
                Log.w(TAG, "job", e); synchronized(this) { if (!stop) error = Tools.explain(c, e) }
                // The site may have changed. A newer downloader often fixes it next time.
                if (!stop && Tools.refusals.any { it.isInstance(e) } && error != "SIGN_IN") thread { Tools.update(c, now = true) }
            } finally { synchronized(this) { items.filter { it.busy && it.clip.version == 0 }.forEach { it.clip.dir.deleteRecursively(); items -= it }; items.forEach { it.busy = false }; busy = false; reading = -1.0; trim() }; work.deleteRecursively(); changed() }
        }
        return true
    }

    /** To the millisecond, so it is never written like 1.0E-4, which ffmpeg cannot read. */
    private fun exact(t: Double) = Math.round(t * 1000) / 1000.0
    private fun clock(from: Long) = "%.0f s".format((SystemClock.elapsedRealtime() - from) / 1000.0)
    @Synchronized private fun log(text: String) { details += (if (details.isEmpty()) "" else "\n") + text; Log.i(TAG, text) }

    private fun make(r: Request, began: Long) {
        val work = work.apply { deleteRecursively(); mkdirs() }; val halt = { stop }
        // The speech reader gets ready alongside everything else.
        val side = Executors.newSingleThreadExecutor(); val reader = side.submit { if (r.captions && !speech.has(r.reader)) { val t = SystemClock.elapsedRealtime(); speech.install(r.reader, halt) { p -> synchronized(this) { reading = p }; changed() }; synchronized(this) { reading = -1.0 }; log("Speech reader ready in ${clock(t)}") } }
        val lanes = List(4) { Executors.newSingleThreadExecutor() }
        try {
            var t = SystemClock.elapsedRealtime(); say(if (r.link != null) "Looking up the video" else "Opening the video")
            source(r, work, halt).use { src ->
                log("Looked up in ${clock(t)}"); t = SystemClock.elapsedRealtime(); say("Finding the best moments"); val found = choose(src, r.count, r.length) { say("", it) }; log("Moments found in ${clock(t)}")
                if (stop) throw Stopped()
                val mine = found.mapIndexed { n, m -> Item(Clip(File(root, "$job-${n + 1}")).apply { title = src.title; headline = r.headline; captions = r.captions; style = r.style; tighten = r.tighten; rotation = src.rotation
                    from = exact(max(0.0, m.start - PAD)); to = exact(min(src.duration, m.end + PAD)); start = m.start; end = m.end; peak = m.peak; dir.mkdirs() }) }
                synchronized(this) { items.addAll(0, mine); step = "Making clips"; share = -1.0 }; changed()
                var first: Throwable? = null
                // Four lanes: while one clip is drawn, the next is watched, the one after is listened to, and another downloads.
                val last = mine.map { i ->
                    val times = ArrayList<String>()
                    fun <T> Future<*>?.then(lane: java.util.concurrent.ExecutorService, name: String, work: () -> T): Future<T> = lane.submit(Callable { this?.get(); if (stop) throw Stopped(); val s = SystemClock.elapsedRealtime(); work().also { times += "$name ${clock(s)}" } })
                    val got = null.then(lanes[0], "download") { i.say("Downloading", 0.02); src.section(i.clip.from, i.clip.to, i.clip.source) { p -> i.say("Downloading", p * 0.25) } }
                    val heard = got.then(lanes[1], "listen") { listen(i, src, r, m = found[mine.indexOf(i)], reader) }
                    val seen = heard.then(lanes[2], "watch") { i.say("Following the action", 0.42); watch(i) { p -> i.say("Following the action", 0.42 + p * 0.28) } }
                    i to seen.then(lanes[3], "draw") { finish(i, heard.get(), seen.get()) { p -> i.say("Making the video", 0.7 + p * 0.3) }; i.clip.took = times.joinToString(", "); i.clip.save() }
                }
                for ((i, f) in last) try { f.get(); log("Clip ${mine.indexOf(i) + 1}: ${i.clip.took}"); synchronized(this) { i.busy = false; i.step = "" }; changed() } catch (e: ExecutionException) {
                    var x: Throwable = e; while (x is ExecutionException && x.cause != null) x = x.cause!!
                    if (stop) throw Stopped(); Log.w(TAG, "clip", x); if (first == null) first = x; synchronized(this) { i.busy = false; i.failed = Tools.explain(c, x).let { if (it == "SIGN_IN") "YouTube refused this part." else it } }; changed()
                }
                if (mine.none { it.clip.ready }) { synchronized(this) { items -= mine.toSet() }; mine.forEach { it.clip.dir.deleteRecursively() }; throw first!! }
                log("All done in ${clock(began)}")
            }
        } finally { (lanes + side).forEach { it.shutdownNow() }; speech.close() }
    }

    private fun source(r: Request, work: File, halt: () -> Boolean): Source {
        if (r.link == null) return FileSource(c, r.file!!, halt)
        try { return LinkSource(c, r.link, halt, work) } catch (e: YoutubeDLException) {
            // Video sites change, and a newer downloader often knows how to deal with it.
            if (stop || Tools.explain(c, e) in listOf("SIGN_IN", Tools.OFFLINE)) throw e
            say("Updating the downloader"); if (!Tools.update(c, now = true)) throw e
            say("Looking up the video again"); return LinkSource(c, r.link, halt, work)
        }
    }

    private fun choose(src: Source, count: Int, length: Double, tick: (Double) -> Unit): List<Moment> {
        val d = src.duration; if (d < 3) throw IOException("This video is too short to clip."); val most = min(count, max(1, (d / (length * 1.1)).toInt())); val map = src.heat
        if (d <= length * 1.3) return listOf(Moment(0.0, d, d / 2, 1.0))
        val curve = when {
            map.size < 5 -> Moments.excitement(src.loudness(null, tick))
            map[1].end - map[1].start <= 20 -> Moments.heat(map, d)                 // the replay graph is fine enough by itself
            else -> {
                val spans = Moments.windows(map, d, most + 2, length); val join = ArrayList<Pair<Double, Double>>()
                for (s in spans.sortedBy { it.start }) if (join.isNotEmpty() && s.start <= join.last().second) join[join.lastIndex] = join.last().first to max(join.last().second, s.end) else join += s.start to s.end
                val loud = try { Moments.excitement(src.loudness(join, tick)) } catch (e: IOException) { if (stop) throw e; Log.w(TAG, "loudness", e); null }
                if (loud == null) Moments.heat(map, d) else DoubleArray(loud.size) { i -> val t = i * Moments.HOP; spans.filter { t in it.start + length * 0.5..it.end - length * 0.5 }.maxOfOrNull { it.score * (0.45 + 0.55 * loud[i]) } ?: 0.0 }
            }
        }
        return Moments.pick(curve, d, most, length).ifEmpty { listOf(Moment(d / 2 - length / 2, d / 2 + length / 2, d / 2, 0.0)) }
    }

    /** The section's sound: 48 kHz stereo for the clip, and 16 kHz mono for reading. */
    private class Heard(val full: ShortArray, val mono: FloatArray, val level: FloatArray)
    private fun hear(k: Clip): Heard {
        val a = File(k.dir, "a48"); val b = File(k.dir, "a16"); val filter = "atrim=start=${k.from},asetpts=PTS-${k.from}/TB,aresample=async=1:first_pts=0"
        try {
            for (again in listOf(true, false)) try {
                Tools.ffmpeg(c, listOf("-copyts", "-i", k.source.path, "-map", "0:a:0", "-af", filter, "-ac", "2", "-ar", "48000", "-f", "s16le", "-y", a.path, "-map", "0:a:0", "-af", filter, "-ac", "1", "-ar", "16000", "-f", "s16le", "-y", b.path), { stop }); break
            } catch (e: NoTrack) { a.writeBytes(ByteArray(((k.to - k.from) * 48000).toInt() * 4)); b.writeBytes(ByteArray(((k.to - k.from) * 16000).toInt() * 2)); break }
            // Anything else is a fault, and a clip that lost its sound is worse than being told.
            catch (e: IOException) { if (stop || !again) throw e; Log.w(TAG, "sound", e); Thread.sleep(1500) }
            fun shorts(f: File): ShortArray { val s = ByteBuffer.wrap(f.readBytes()).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); return ShortArray(s.remaining()).also { s.get(it) } }
            val full = shorts(a); val mono = shorts(b); return Heard(full, FloatArray(mono.size) { mono[it] / 32768f }, Moments.levels(full, 48000, 0.1, 2))
        } finally { a.delete(); b.delete() }
    }

    private fun listen(i: Item, src: Source, r: Request, m: Moment, reader: Future<*>): Heard {
        val k = i.clip; i.say("Listening", 0.26); val h = hear(k)
        if (r.captions) try {
            i.say(if (reader.isDone) "Writing captions" else "Waiting for the speech reader", 0.3); reader.get(); i.say("Writing captions", 0.32)
            k.words = Energy.mark(src.names.fix(speech.listen(r.reader, h.mono, { stop }) { i.say("Writing captions", 0.32 + it * 0.1) }).map { it.copy(start = it.start + k.from, end = it.end + k.from) }, h.level, k.from)
        } catch (e: Exception) { if (stop) throw Stopped(); Log.w(TAG, "captions", e); k.note = "No captions: " + Tools.explain(c, (e as? ExecutionException)?.cause ?: e) }
        // The exact loudest moment near the peak, then cuts between sentences.
        val near = h.level.indices.filter { abs(k.from + it * 0.1 - m.peak) < 4 }.maxByOrNull { h.level[it] }; if (near != null) k.peak = k.from + near * 0.1
        val (s, e) = Moments.snap(Moment(m.start, m.end, k.peak, 1.0), Words.phrases(k.words), k.from, k.to); k.start = s; k.end = e
        k.quotes = Words.quotes(k.words.filter { it.end > s && it.start < e }); return h
    }

    private fun watch(i: Item, tick: (Double) -> Unit): Scan {
        val k = i.clip
        for (again in listOf(true, false)) try { return Scan.of(c, k.source, max(k.from, k.start - 1.5), min(k.to, k.end + 1.5), k.rotation, { stop }, tick).also { it.save(k.scan) } }
        catch (e: Exception) { if (stop || e is Stopped) throw Stopped(); Log.w(TAG, "watch", e); if (again) Thread.sleep(1500) else log("Looking for people failed: ${e.message}") }
        return Scan.blind(k.source, k.rotation)           // no reason to lose the clip
    }

    private fun finish(i: Item, h: Heard, scan: Scan, tick: (Double) -> Unit) {
        val k = i.clip; val p = c.getSharedPreferences("app", 0); val plan = k.plan(scan, h.level); val sound = File(k.dir, "sound.wav"); val out = File(k.dir, "new.mp4"); val pic = File(k.dir, "pic.mp4"); val thumb = File(k.dir, "thumb.new")
        try {
            val pcm = Sound.build(h.full, k.from, plan.edit); wav(sound, pcm); var done = false; val trouble = p.getInt("drawing", 0)      // counts draws that never came back
            for ((n, w) in widths.withIndex()) {
                if (done || trouble >= 2 || (trouble == 1 && n == 0)) continue
                p.edit().putInt("drawing", trouble + 1).commit()
                try { Render.run(c, k.source, k.rotation, plan, pic, thumb, w, { stop }) { tick(it * 0.93) }; done = true } catch (e: Exception) { if (e is Stopped) throw e; Log.w(TAG, "draw $w", e); log("Drawing $w wide failed: ${e.message}") } finally { p.edit().putInt("drawing", trouble).commit() }
            }
            if (done) Tools.ffmpeg(c, listOf("-i", pic.path, "-i", sound.path, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-y", out.path), { stop })
            else {
                val fonts = File(c.filesDir, "fonts").apply { mkdirs() }; File(fonts, "Anton-Regular.ttf").let { f -> if (!f.exists()) c.assets.open("fonts/Anton-Regular.ttf").use { a -> f.outputStream().use { a.copyTo(it) } } }
                val ass = File(k.dir, "text.ass").apply { writeText(Soft.subtitles(plan)) }; val flip = k.rotation % 180 != 0
                Tools.ffmpeg(c, Soft.command(k.source.path, sound.path, ass.path, fonts.path, out.path, plan, if (flip) scan.h else scan.w, if (flip) scan.w else scan.h, small = true, rotate = k.rotation).filter { it != "-hide_banner" }, { stop }); ass.delete()
                Tools.ffmpeg(c, listOf("-ss", "${exact(plan.cover)}", "-i", out.path, "-frames:v", "1", "-vf", "scale=360:640", "-f", "mjpeg", "-y", thumb.path), { stop })
            }
            synchronized(this) { if (!out.renameTo(k.video)) throw IOException("The clip could not be saved."); thumb.renameTo(k.thumb); k.version++; k.saved = false }; k.save()
        } finally { sound.delete(); pic.delete(); out.delete(); thumb.delete() }
    }

    private fun wav(f: File, pcm: ShortArray) {
        val b = ByteBuffer.allocate(44 + pcm.size * 2).order(ByteOrder.LITTLE_ENDIAN); val n = pcm.size * 2
        b.put("RIFF".toByteArray()).putInt(36 + n).put("WAVEfmt ".toByteArray()).putInt(16).putShort(1).putShort(2).putInt(48000).putInt(192000).putShort(4).putShort(16).put("data".toByteArray()).putInt(n)
        b.asShortBuffer().put(pcm); f.writeBytes(b.array())
    }

    /** Makes a finished clip again with the person's changes. */
    fun edit(id: String, j: JSONObject): Boolean {
        val i = synchronized(this) { items.firstOrNull { it.clip.id == id && !it.busy && it.clip.editable }?.also { it.busy = true; it.failed = ""; it.step = "Waiting"; it.share = 0.0 } } ?: return false
        if (!busy) stop = false; changed()
        draw.execute {
            val old = Clip.load(i.clip.dir); val k = i.clip
            try {
                val t = SystemClock.elapsedRealtime(); i.say("Making your changes", 0.02); if (j.has("text")) k.retext(j.getString("text"))
                k.headline = j.optString("headline", k.headline).trim(); k.style = Style.valueOf(j.optString("style", k.style.name)); k.captions = j.optBoolean("captions", k.captions); k.framing = Framing.valueOf(j.optString("framing", k.framing.name)); k.tighten = j.optBoolean("tighten", k.tighten)
                k.start = (k.start + j.optDouble("earlier", 0.0) * -1).coerceIn(k.from, k.end - 3); k.end = (k.end + j.optDouble("later", 0.0)).coerceIn(k.start + 3, k.to)
                val h = hear(k); var scan = runCatching { Scan.load(k.scan) }.getOrNull()
                if (scan == null || scan.glances.first().t > k.start + 0.1 || scan.glances.last().t < k.end - 0.1) scan = watch(i) { i.say("Following the action", it * 0.4) }
                finish(i, h, scan) { i.say("Making the video", 0.4 + it * 0.6) }; k.took = "changed in ${clock(t)}"; k.save()
            } catch (e: Throwable) { Log.w(TAG, "edit", e); synchronized(this) { i.failed = if (stop) "" else "The change did not work: " + Tools.explain(c, e); if (old != null) { val at = items.indexOf(i); if (at >= 0) items[at] = Item(old, "", 1.0, i.failed, false) } } }
            finally { synchronized(this) { i.busy = false; i.step = "" }; changed() }
        }
        return true
    }
}
