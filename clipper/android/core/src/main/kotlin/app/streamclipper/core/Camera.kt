package app.streamclipper.core

import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sqrt

/** What was found at one moment. */
class Sample(val t: Double, val faces: List<Box>, val people: List<Box>)

/** A tiny copy of a frame, [GW] by [GH], red, green and blue one after the other. Used for cuts and for where the action is. */
class Glance(val t: Double, val rgb: ByteArray) {
    val luma = FloatArray(GW * GH) { i -> 0.3f * (rgb[i * 3].toInt() and 255) + 0.59f * (rgb[i * 3 + 1].toInt() and 255) + 0.11f * (rgb[i * 3 + 2].toInt() and 255) }
    companion object { const val GW = 64; const val GH = 36 }
}

/** A piece of the source and where it goes on the 1080 by 1920 picture. */
data class Layer(val sx: Double, val sy: Double, val sw: Double, val sh: Double, val dx: Double, val dy: Double, val dw: Double, val dh: Double)

/** Everything drawn at one moment, apart from text. */
class Frame(val blurred: Boolean, val layers: List<Layer>)

enum class Framing { AUTO, FACE, FULL, CENTER, CAM_TL, CAM_TR, CAM_BL, CAM_BR }

/** Where the camera looks through a clip. Ask [at] for any moment of the source. */
class Shot(val split: Boolean, private val from: Double, private val frames: List<Frame>, val seam: Double, val cuts: List<Double>) {
    fun at(t: Double): Frame = frames[((t - from) * RATE + 0.5).toInt().coerceIn(0, frames.lastIndex)]
    companion object { const val RATE = 30.0 }
}

object Camera {
    const val W = 1080.0
    const val H = 1920.0
    private const val ACTION = 0.62

    fun cuts(g: List<Glance>): List<Double> {
        val out = ArrayList<Double>()
        val diffs = DoubleArray(g.size) { i -> if (i == 0) 0.0 else g[i].luma.indices.sumOf { abs(g[i].luma[it] - g[i - 1].luma[it]).toDouble() } / g[i].luma.size }
        for (i in 1 until g.size) {
            val diff = diffs[i]
            if (diff < 5 || alike(g[i - 1], g[i]) > 0.6) continue
            // When the camera is swung round, every frame is different. A cut is one big step between two calm stretches.
            val around = ((i - 4..i - 1) + (i + 1..i + 4)).filter { it in 1..g.lastIndex }.map { diffs[it] }.sorted()
            if (around.isNotEmpty() && diff < 2.5 * around[around.size / 2] + 2) continue
            // A camera flash or firework looks like a cut, but the old picture comes straight back.
            if ((i + 1..min(g.lastIndex, i + 3)).any { alike(g[i - 1], g[it]) > 0.75 } || (max(0, i - 4)..i - 2).any { alike(g[it], g[i]) > 0.75 }) continue
            if (out.isEmpty() || g[i].t - out.last() > 0.25) out += g[i].t
        }
        return out
    }

    private fun alike(a: Glance, b: Glance): Double {
        val ma = a.luma.average(); val mb = b.luma.average(); var xy = 0.0; var xx = 1e-6; var yy = 1e-6
        for (i in a.luma.indices) { val x = a.luma[i] - ma; val y = b.luma[i] - mb; xy += x * y; xx += x * x; yy += y * y }
        return xy / sqrt(xx * yy)
    }

    /**
     * @param aspect width of the source divided by its height
     * @param sharp how much of the height can be cropped away before it looks soft, 0 to 1
     */
    fun plan(samples: List<Sample>, glances: List<Glance>, from: Double, to: Double, aspect: Double, sharp: Double = 0.3,
             framing: Framing = Framing.AUTO, webcam: Box? = null, punches: List<Double> = emptyList()): Shot {
        val n = max(2, ceil((to - from) * Shot.RATE).toInt() + 1); val cuts = cuts(glances).filter { it > from + 0.1 && it < to - 0.1 }
        fun time(i: Int) = from + i / Shot.RATE
        val zoom = punch(punches, n, from)
        fun whole(f: (Int) -> Frame) = List(n, f)

        if (framing == Framing.FULL) return Shot(false, from, whole { Frame(true, listOf(fit(aspect))) }, 0.0, cuts)
        if (framing == Framing.CENTER || (framing == Framing.AUTO && aspect <= 0.72))
            return Shot(false, from, whole { i -> Frame(false, listOf(crop(0.5, 0.5, 1 / zoom[i], aspect, 0.0, H))) }, 0.0, cuts)

        val inside = samples.filter { it.t in from..to }
        val cam = when (framing) {
            Framing.AUTO -> webcam
            Framing.CAM_TL -> Box(0.0, 0.0, 0.27, 0.3); Framing.CAM_TR -> Box(0.73, 0.0, 0.27, 0.3)
            Framing.CAM_BL -> Box(0.0, 0.7, 0.27, 0.3); Framing.CAM_BR -> Box(0.73, 0.7, 0.27, 0.3)
            else -> null
        }
        if (cam != null) return split(cam, inside, n, from, aspect, zoom, cuts)

        // Follow whoever is on screen. Every scene is planned by itself, so the camera never slides across a cut.
        val frames = arrayOfNulls<Frame>(n); val edges = listOf(from) + cuts + (to + 1)
        for (k in 1 until edges.size) {
            val i0 = ceil((edges[k - 1] - from) * Shot.RATE - 0.01).toInt().coerceIn(0, n); val i1 = if (k == edges.size - 1) n else ceil((edges[k] - from) * Shot.RATE - 0.01).toInt().coerceIn(0, n)
            if (i1 <= i0) continue
            scene(inside.filter { it.t >= edges[k - 1] - 0.02 && it.t < edges[k] - 0.02 }, glances.filter { it.t >= edges[k - 1] - 0.001 && it.t < edges[k] - 0.001 }, aspect, sharp, framing == Framing.FACE, i0, i1, ::time, zoom, frames)
        }
        return Shot(false, from, frames.map { it ?: Frame(false, listOf(crop(0.5, 0.5, 1.0, aspect, 0.0, H))) }, 0.0, cuts)
    }

    /** When the clip shows a face best, for its cover picture, in seconds into the clip. Null when no face is in view. */
    fun cover(samples: List<Sample>, shot: Shot, edit: Edit, peak: Double): Double? = samples.mapNotNull { s ->
        val at = edit.out(s.t) ?: return@mapNotNull null
        val best = s.faces.maxOfOrNull { f -> shot.at(s.t).layers.maxOf { l ->
            val whole = f.x >= l.sx && f.x + f.w <= l.sx + l.sw && f.y >= l.sy && f.y + f.h <= l.sy + l.sh
            if (whole) f.score * f.score * min(0.4, f.h / l.sh * l.dh / H) else 0.0
        } } ?: 0.0
        if (best > 0) at to best * (if (abs(s.t - peak) < 3) 1.25 else 1.0) else null
    }.maxByOrNull { it.second }?.first

    /** Heights for the middle of the captions, best liked first, and how much of the face each must save to be used instead of the first. */
    private val PLACES = listOf(1320.0 to 0.0, 1410.0 to 0.04, 600.0 to 0.1, 960.0 to 0.14)

    /** How high the captions go. Usually low, but never across someone's eyes for most of the clip if there is room elsewhere. */
    fun captions(samples: List<Sample>, shot: Shot, edit: Edit): Double {
        if (shot.split) return shot.seam
        val inside = samples.filter { edit.out(it.t) != null }; if (inside.isEmpty()) return PLACES[0].first
        // From the eyebrows to the mouth of the biggest face in view, on the finished picture.
        val seen = inside.mapNotNull { s -> s.faces.flatMap { f -> shot.at(s.t).layers.filter { f.cx > it.sx && f.cx < it.sx + it.sw }.map { l -> l.dy + (f.y + f.h * 0.2 - l.sy) / l.sh * l.dh to l.dy + (f.y + f.h * 0.95 - l.sy) / l.sh * l.dh } }.maxByOrNull { it.second - it.first } }
        return PLACES.minByOrNull { (y, price) -> price + seen.sumOf { (a, b) -> max(0.0, min(b, y + 150) - max(a, y - 150)) / (b - a) } / inside.size }!!.first
    }

    // ------------------------------------------------------------ following people

    private class Target(val t: Double, val x: Double, val y: Double, val size: Double)

    private fun scene(samples: List<Sample>, glances: List<Glance>, aspect: Double, sharp: Double, mustFollow: Boolean, i0: Int, i1: Int, time: (Int) -> Double, zoom: DoubleArray, out: Array<Frame?>) {
        val targets = targets(samples, aspect); val half = CROP / aspect / 2
        val length = time(i1 - 1) - time(i0)
        // Stretches with nobody in view for a while: show the action instead, or the wide picture.
        class Part(val a: Int, val b: Int, val people: List<Target>)
        val parts = ArrayList<Part>()
        if (targets.isEmpty()) parts += Part(i0, i1, emptyList()) else {
            var start = i0; var group = ArrayList<Target>()
            fun index(t: Double) = ((t - time(0)) * Shot.RATE).roundToInt().coerceIn(i0, i1)
            if (targets.first().t - time(i0) > 1.5) { start = index(targets.first().t - 0.25); parts += Part(i0, start, emptyList()) }
            for (t in targets) {
                if (group.isNotEmpty() && t.t - group.last().t > 2.0) {
                    val a = index(group.last().t + 0.35); val b = index(t.t - 0.25)
                    parts += Part(start, a, group); parts += Part(a, b, emptyList()); start = b; group = ArrayList()
                }
                group += t
            }
            val tail = time(i1 - 1) - group.last().t
            if (tail > 1.7) { val a = index(group.last().t + 0.35); parts += Part(start, a, group); parts += Part(a, i1, emptyList()) } else parts += Part(start, i1, group)
        }
        for (p in parts) {
            if (p.b <= p.a) continue
            val m = p.b - p.a; val times = DoubleArray(m) { time(p.a + it) }
            if (p.people.isEmpty()) {
                val view = glances.filter { it.t >= times.first() - 0.05 && it.t <= times.last() + 0.05 }
                val (x, share) = action(view, aspect)
                if (share < ACTION && !mustFollow && (m / Shot.RATE > 1.2 || length < 1.5)) for (i in 0 until m) out[p.a + i] = Frame(true, listOf(wide(x, aspect, zoom[p.a + i])))
                else for (i in 0 until m) out[p.a + i] = Frame(false, listOf(crop(x, 0.5, 1 / zoom[p.a + i], aspect, 0.0, H)))
                continue
            }
            val size = smooth(hold(resample(p.people, times) { (it.size / 0.15).coerceIn(1 - sharp, 1.0) }, 0.09), 0.6)
            val rawX = resample(p.people, times) { it.x }; val rawY = resample(p.people, times) { it.y }; val face = resample(p.people, times) { it.size }
            val x = smooth(hold(rawX, half * 0.22), 0.26); val y = smooth(hold(rawY, 0.05), 0.35)
            for (i in 0 until m) {
                val h = size[i] / zoom[p.a + i]; val reach = max(0.0, half * size[i] - face[i] / aspect * 0.62)
                val cx = x[i].coerceIn(rawX[i] - reach, rawX[i] + reach)                   // never lose the face, however fast it moves
                out[p.a + i] = Frame(false, listOf(crop(cx, y[i] + 0.1 * h, h, aspect, 0.0, H)))
            }
            // The clamp above can add small steps, so take the edge off them.
            val xs = smooth(DoubleArray(m) { out[p.a + it]!!.layers[0].let { l -> l.sx + l.sw / 2 } }, 0.1)
            for (i in 0 until m) { val l = out[p.a + i]!!.layers[0]; out[p.a + i] = Frame(false, listOf(l.copy(sx = (xs[i] - l.sw / 2).coerceIn(0.0, 1 - l.sw)))) }
        }
    }

    /** One person to look at per sample: the biggest face, without hopping between people. */
    private fun targets(samples: List<Sample>, aspect: Double): List<Target> {
        class State(val face: Box, val score: Double, val from: State?, val i: Int)
        val tallest = samples.flatMap { it.faces }.maxOfOrNull { it.h } ?: 0.0
        var alive = emptyList<State>()
        for ((i, s) in samples.withIndex()) {
            val faces = s.faces.filter { it.h > tallest * 0.3 && it.h > 0.035 }
            if (faces.isEmpty()) continue
            alive = faces.map { f ->
                val worth = f.score * (f.h / tallest).pow(0.8)
                val best = alive.maxByOrNull { it.score - if (near(it.face, f, aspect, samples[it.i].t, s.t)) 0.0 else 2.2 }
                State(f, worth + (best?.let { it.score - if (near(it.face, f, aspect, samples[it.i].t, s.t)) 0.0 else 2.2 } ?: 0.0), best, i)
            }
        }
        val path = HashMap<Int, Box>(); var st = alive.maxByOrNull { it.score }
        while (st != null) { path[st.i] = st.face; st = st.from }
        val out = ArrayList<Target>(); var last: Box? = null; var lastT = -9.0
        for ((i, s) in samples.withIndex()) {
            val f = path[i]
            if (f != null) { out += Target(s.t, f.cx, f.cy, f.h); last = f; lastT = s.t; continue }
            // Turned away: look where the head of that person should be.
            val next = (i + 1..samples.lastIndex).firstNotNullOfOrNull { path[it] }; val hint = if (s.t - lastT < 3) last else next
            val p = s.people.filter { it.h > 0.3 }.maxByOrNull { b -> b.score * b.h * (if (hint == null || (hint.cx > b.x - 0.05 && hint.cx < b.x + b.w + 0.05)) 1.0 else 0.35) } ?: continue
            val size = min(0.17 * p.h, 0.5 * p.w * aspect).coerceAtLeast(0.05).let { if (hint != null) (it + hint.h) / 2 else it }
            out += Target(s.t, p.cx, min(p.y + size * 0.75, p.cy), size)
        }
        // One wrong box in between two right ones would make the camera jerk.
        return out.mapIndexed { i, t ->
            val a = out.getOrNull(i - 1); val b = out.getOrNull(i + 1)
            if (a != null && b != null && b.t - a.t < 0.9 && abs(a.x - b.x) < 0.06 && abs(t.x - (a.x + b.x) / 2) > 0.1) Target(t.t, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.size + b.size) / 2) else t
        }
    }

    private fun near(a: Box, b: Box, aspect: Double, ta: Double, tb: Double) =
        hypot((a.cx - b.cx) * aspect, a.cy - b.cy) < max(a.h, b.h) * (1.1 + 1.5 * min(1.5, tb - ta)) && a.h / b.h in 0.45..2.2

    private inline fun resample(p: List<Target>, times: DoubleArray, get: (Target) -> Double): DoubleArray {
        var k = 0
        return DoubleArray(times.size) { i ->
            val t = times[i]; while (k < p.size - 2 && p[k + 1].t < t) k++
            if (p.size == 1 || t <= p[0].t) get(p[0]) else if (t >= p.last().t) get(p.last())
            else { val a = p[k]; val b = p[k + 1]; val f = ((t - a.t) / (b.t - a.t)).coerceIn(0.0, 1.0); get(a) * (1 - f) + get(b) * f }
        }
    }

    /** Stand still while the subject stays within [slack], as a person holding a camera would. */
    private fun hold(v: DoubleArray, slack: Double): DoubleArray {
        val out = DoubleArray(v.size); var a = 0
        while (a < v.size) {
            var lo = v[a]; var hi = v[a]; var b = a
            while (b < v.size && max(hi, v[b]) - min(lo, v[b]) <= 2 * slack) { lo = min(lo, v[b]); hi = max(hi, v[b]); b++ }
            val mid = (lo + hi) / 2; for (i in a until b) out[i] = mid
            a = b
        }
        return out
    }

    private fun smooth(v: DoubleArray, seconds: Double): DoubleArray {
        val r = ceil(seconds * Shot.RATE * 2.5).toInt(); val k = DoubleArray(2 * r + 1) { exp(-0.5 * ((it - r) / (seconds * Shot.RATE)).pow(2)) }; val sum = k.sum()
        return DoubleArray(v.size) { i -> var s = 0.0; for (j in k.indices) s += k[j] * v[(i + j - r).coerceIn(0, v.lastIndex)]; s / sum }
    }

    /** Where most of the colour, detail and movement is, and how much of it fits in an upright crop there. */
    fun action(g: List<Glance>, aspect: Double): Pair<Double, Double> {
        if (g.isEmpty()) return 0.5 to 0.0
        val gw = Glance.GW; val gh = Glance.GH; val col = DoubleArray(gw); val step = max(1, g.size / 24)
        for (n in g.indices step step) { val a = g[n]; val b = g[max(0, n - 2)]
            for (y in 1 until gh - 1) for (x in 1 until gw - 1) { val i = y * gw + x
                val r = a.rgb[i * 3].toInt() and 255; val gr = a.rgb[i * 3 + 1].toInt() and 255; val bl = a.rgb[i * 3 + 2].toInt() and 255
                col[x] += (max(r, max(gr, bl)) - min(r, min(gr, bl))) * 0.5 + abs(a.luma[i + 1] - a.luma[i - 1]) * 0.5 + abs(a.luma[i + gw] - a.luma[i - gw]) * 0.5 + abs(a.luma[i] - b.luma[i]) * 0.7
            } }
        val w = (CROP / aspect * gw).roundToInt().coerceIn(1, gw); val floor = col.sorted()[gw / 5]
        for (i in col.indices) col[i] = max(0.0, col[i] - floor)
        var best = 0; var most = -1.0
        for (a in 0..gw - w) { var s = 0.0; for (i in a until a + w) s += col[i]; s *= 1 - 0.12 * abs((a + w / 2.0) / gw - 0.5); if (s > most) { most = s; best = a } }
        return (best + w / 2.0) / gw to (most / (col.sum() + 1e-6))
    }

    // ------------------------------------------------------------ webcam in a corner of a game

    /**
     * The webcam window, if this is a game with a small camera picture on top of it.
     * @param edges pictures taken through the clip; window borders are the lines that never move
     */
    fun webcam(samples: List<Sample>, edges: List<Picture>, aspect: Double): Box? {
        val all = samples.flatMap { it.faces }.filter { it.h < 0.3 }
        if (samples.size < 4 || all.isEmpty()) return null
        var near = emptyList<Box>(); var hits = 0
        for (a in all) {
            val set = all.filter { hypot((it.cx - a.cx) * aspect, it.cy - a.cy) < a.h * 0.8 }; val h = samples.count { s -> s.faces.any { f -> set.any { it === f } } }
            if (h > hits) { hits = h; near = set }
        }
        if (hits < samples.size * 0.45) return null
        fun mid(get: (Box) -> Double) = near.map(get).sorted()[near.size / 2]
        val f = Box(mid { it.x }, mid { it.y }, mid { it.w }, mid { it.h })
        if (samples.count { s -> s.faces.any { it.h > f.h * 1.5 } } > samples.size * 0.3) return null      // someone bigger is the subject
        val corner = abs(f.cx - 0.5) > 0.2 && (abs(f.cy - 0.5) > 0.12 || abs(f.cx - 0.5) > 0.3)
        val window = border(f, edges, aspect)
        if (window != null && window.w < 0.62 && window.h < 0.8) return window
        if (!corner || f.h > 0.2) return null
        val w = (f.h * 3.1 / aspect).coerceAtMost(0.45); val h = (f.h * 2.3).coerceAtMost(0.6)
        return Box((f.cx - w / 2).coerceIn(0.0, 1 - w), (f.y + f.h * 0.62 - h / 2).coerceIn(0.0, 1 - h), w, h)
    }

    private fun border(f: Box, pictures: List<Picture>, aspect: Double): Box? {
        if (pictures.size < 4) return null
        val w = pictures[0].w; val h = pictures[0].h; val n = pictures.size
        val luma = pictures.map { p -> IntArray(w * h) { i -> ((p.rgba[i * 4].toInt() and 255) * 3 + (p.rgba[i * 4 + 1].toInt() and 255) * 6 + (p.rgba[i * 4 + 2].toInt() and 255)) / 10 } }
        // For each pixel, the edge strength that is there in most of the pictures.
        val keep = n / 4; val v = IntArray(n)
        fun steady(x: Int, y: Int, dx: Int, dy: Int): Int { for (k in 0 until n) v[k] = abs(luma[k][(y + dy) * w + x + dx] - luma[k][(y - dy) * w + x - dx]); v.sort(); return v[keep] }
        val fx = f.x * w; val fy = f.y * h; val fw = f.w * w; val fh = f.h * h
        /** The strongest still line between [a] and [b], looking outward from the face. */
        fun line(upright: Boolean, a: Int, b: Int, c: Int, d: Int): Int? {
            var best = -1; var most = 0.0; val seen = ArrayList<Double>()
            for (p in if (a < b) a..b else a downTo b) {
                if (p < 1 || p > (if (upright) w else h) - 2) continue
                var s = 0.0; var m = 0
                for (q in c.coerceAtLeast(1)..d.coerceAtMost((if (upright) h else w) - 2) step 2) { s += min(60, if (upright) steady(p, q, 1, 0) else steady(q, p, 0, 1)); m++ }
                s /= max(1, m); seen += s
                if (s > most) { most = s; best = p }
            }
            if (seen.isEmpty()) return null
            return if (most > 9 && most > 3 * (seen.sorted()[seen.size / 2] + 0.8)) best else null
        }
        val y0 = (fy - fh * 0.2).toInt(); val y1 = (fy + fh * 1.4).toInt(); val x0 = (fx - fw * 0.5).toInt(); val x1 = (fx + fw * 1.5).toInt()
        val left = line(true, (fx - fw * 0.3).toInt(), (fx - fw * 4.5).toInt(), y0, y1); val right = line(true, (fx + fw * 1.3).toInt(), (fx + fw * 5.5).toInt(), y0, y1)
        val top = line(false, (fy - fh * 0.1).toInt(), (fy - fh * 2.5).toInt(), x0, x1); val bottom = line(false, (fy + fh * 1.25).toInt(), (fy + fh * 4.5).toInt(), x0, x1)
        // A side without a line may be the edge of the whole picture.
        val l = left?.plus(1) ?: if (fx - fw * 4 < 0) 0 else return null; val r = right ?: if (fx + fw * 5 > w) w else return null
        val t = top?.plus(1) ?: if (fy - fh * 2.2 < 0) 0 else return null; val b = bottom ?: if (fy + fh * 4 > h) h else return null
        if (listOfNotNull(left, right, top, bottom).size < 2) return null
        val shape = (r - l).toDouble() / (b - t)
        if (shape !in 0.55..2.6 || b - t < fh * 1.3 || (r - l) < fw * 1.4) return null
        return Box(l.toDouble() / w, t.toDouble() / h, (r - l).toDouble() / w, (b - t).toDouble() / h)
    }

    private fun split(cam: Box, samples: List<Sample>, n: Int, from: Double, aspect: Double, zoom: DoubleArray, cuts: List<Double>): Shot {
        val shape = cam.w * aspect / cam.h; val seam = (W / shape).coerceIn(600.0, 860.0).roundToInt().toDouble()
        val faces = samples.flatMap { it.faces }.filter { it.cx > cam.x && it.cx < cam.x + cam.w && it.cy > cam.y && it.cy < cam.y + cam.h }
        val fx = if (faces.isEmpty()) cam.cx else faces.map { it.cx }.sorted()[faces.size / 2]; val fy = if (faces.isEmpty()) cam.cy else faces.map { it.cy }.sorted()[faces.size / 2]
        // The webcam window, cut to the shape of the top part without showing anything outside it.
        val want = W / seam; val cw = if (shape > want) cam.h * want / aspect else cam.w; val ch = if (shape > want) cam.h else cam.w * aspect / want
        val gh = H - seam; val gw = (W / gh) / aspect
        // Keep the middle of the game, but do not show the webcam twice if a small step aside avoids it.
        var gx = 0.5 - gw / 2
        if (cam.cx < 0.5 && cam.x + cam.w > gx) gx = min(cam.x + cam.w, 0.5 - gw / 2 + 0.12) else if (cam.cx > 0.5 && cam.x < gx + gw) gx = max(cam.x - gw, 0.5 - gw / 2 - 0.12)
        gx = gx.coerceIn(0.0, max(0.0, 1 - gw))
        val game = if (gw <= 1) Layer(gx, 0.0, gw, 1.0, 0.0, seam, W, gh) else Layer(0.0, (1 - 1 / gw) / 2, 1.0, 1 / gw, 0.0, seam, W, gh)
        return Shot(true, from, List(n) { i ->
            val w = cw / zoom[i]; val h = ch / zoom[i]
            Frame(false, listOf(Layer((fx - w / 2).coerceIn(cam.x, cam.x + cam.w - w), (fy + cam.h * 0.04 - h / 2).coerceIn(cam.y, cam.y + cam.h - h), w, h, 0.0, 0.0, W, seam), game))
        }, seam, cuts)
    }

    // ------------------------------------------------------------ shapes

    private const val CROP = 9.0 / 16

    /** A full-height-or-less upright crop around a point. [h] is the share of the source's height. */
    private fun crop(cx: Double, cy: Double, h: Double, aspect: Double, top: Double, height: Double): Layer {
        val shape = W / height
        var sh = min(1.0, h); var sw = sh * shape / aspect
        if (sw > 1) { sh /= sw; sw = 1.0 }
        return Layer((cx - sw / 2).coerceIn(0.0, 1 - sw), (cy - sh / 2).coerceIn(0.0, 1 - sh), sw, sh, 0.0, top, W, height)
    }

    private fun wide(cx: Double, aspect: Double, zoom: Double): Layer {
        val shape = min(aspect, 1.25); val h = W / shape; val sw = shape / aspect / zoom; val sh = 1 / zoom
        return Layer((cx - sw / 2).coerceIn(0.0, 1 - sw), (1 - sh) / 2, sw, sh, 0.0, (H - h) * 0.46, W, h)
    }

    private fun fit(aspect: Double): Layer {
        val h = min(H, W / aspect); val w = h * aspect
        return Layer(0.0, 0.0, 1.0, 1.0, (W - w) / 2, (H - h) * 0.46, w, h)
    }

    /** Quick zooms on loud reactions: in fast, held, then eased out. */
    private fun punch(at: List<Double>, n: Int, from: Double): DoubleArray = DoubleArray(n) { i ->
        val t = from + i / Shot.RATE
        1 + at.maxOfOrNull { p -> val d = t - p
            when { d < 0 || d > 1.75 -> 0.0; d < 0.13 -> ease(d / 0.13) * 0.14; d < 1.25 -> 0.14; else -> (1 - ease((d - 1.25) / 0.5)) * 0.14 } }.let { it ?: 0.0 }
    }
    private fun ease(x: Double) = x * x * (3 - 2 * x)
}
