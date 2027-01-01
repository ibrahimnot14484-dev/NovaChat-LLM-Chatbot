package app.streamclipper

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import app.streamclipper.core.Burst
import app.streamclipper.core.Plan
import app.streamclipper.core.Soft
import app.streamclipper.core.Style
import app.streamclipper.core.Words
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min

/** Captions and headline, drawn by Android (so every script and emoji works) and moved by the graphics chip. */
class Type(c: Context, private val stage: Stage, private val plan: Plan) {
    private val anton = Typeface.createFromAsset(c.assets, "fonts/Anton-Regular.ttf"); private val heavy = Typeface.create("sans-serif-black", Typeface.NORMAL)
    private class Look(val t: Texture, val w: Int, val h: Int)
    /** One word and its middle on the 1080 by 1920 picture. */
    private class Spot(val calm: Look, val hot: Look, val x: Float, val y: Float, val start: Double)
    /** Space between words, in letter heights. A box needs room, or it covers its neighbours. */
    private val gap = if (plan.style == Style.BOX) 0.44f else 0.24f
    private var shown: Burst? = null; private var spots = emptyList<Spot>(); private var size = 0f
    private val headline: Look? = if (plan.headline.isBlank()) null else box(plan.headline)

    private fun look(w: Float, h: Float, paint: (Canvas) -> Unit): Look {
        val b = Bitmap.createBitmap(max(1, ceil(w).toInt()), max(1, ceil(h).toInt()), Bitmap.Config.ARGB_8888); paint(Canvas(b)); val l = Look(stage.texture(b.width, b.height, b), b.width, b.height); b.recycle(); return l
    }

    private fun word(text: String, size: Float, color: Int, behind: Int? = null): Look {
        val clean = plan.style == Style.CLEAN
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { typeface = if (plan.style == Style.POP) anton else heavy; textSize = size; textAlign = Paint.Align.CENTER }
        val pad = size * 0.32f; val w = p.measureText(text) + pad * 2; val m = p.fontMetrics; val h = m.descent - m.ascent + pad * 0.6f; val base = pad * 0.3f - m.ascent
        return look(w, h) { c ->
            if (behind != null) { p.color = behind; val b = android.graphics.Rect(); p.getTextBounds("H", 0, 1, b); val e = size * 0.16f; c.drawRoundRect(pad - e, base - b.height() - e, w - pad + e, base + e, size * 0.16f, size * 0.16f, p) }
            p.style = Paint.Style.STROKE; p.strokeJoin = Paint.Join.ROUND; p.strokeWidth = if (clean) size * 0.05f else size * 0.17f; p.color = if (clean) 0x99000000.toInt() else Color.BLACK
            if (behind == null) { p.setShadowLayer(size * 0.07f, 0f, size * 0.05f, 0xB0000000.toInt()); c.drawText(text, w / 2, base, p); p.clearShadowLayer() }
            p.style = Paint.Style.FILL; p.color = color; c.drawText(text, w / 2, base, p)
        }
    }

    /** Black on white, one rounded box per line, as on most big clip channels. */
    private fun box(text: String): Look {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { typeface = heavy; textAlign = Paint.Align.CENTER; textSize = 62f }
        var room = 24; var lines = Soft.wrap(text, room); while (lines.size > 3) lines = Soft.wrap(text, ++room)
        val widest = lines.maxOf { p.measureText(it) }; if (widest > 880) p.textSize *= 880 / widest
        val m = p.fontMetrics; val line = (m.descent - m.ascent) * 1.12f; val w = lines.maxOf { p.measureText(it) } + 60
        return look(w, line * lines.size + 8) { c -> for (pass in 0..1) lines.forEachIndexed { i, s ->
            val half = p.measureText(s) / 2 + 28; val top = 4 + i * line
            if (pass == 0) { p.color = Color.WHITE; c.drawRoundRect(w / 2 - half, top - 3, w / 2 + half, top + line + 3, 20f, 20f, p) } else { p.color = 0xFF111111.toInt(); c.drawText(s, w / 2, top + line / 2 - (m.ascent + m.descent) / 2, p) }
        } }
    }

    private fun lay(b: Burst) {
        drop(); shown = b; val upper = plan.style != Style.CLEAN; val texts = b.words.map { Words.shown(it.text).let { t -> if (upper) t.uppercase() else t } }
        size = when (plan.style) { Style.POP -> 142f; Style.BOX -> 104f; Style.CLEAN -> 88f }
        val p = Paint().apply { typeface = if (plan.style == Style.POP) anton else heavy; textSize = size }
        fun width(l: List<Int>) = l.sumOf { p.measureText(texts[it]).toDouble() }.toFloat() + (l.size - 1) * p.textSize * gap
        // One line if it fits, otherwise two that are as even as possible.
        val all = texts.indices.toList(); var lines = listOf(all)
        if (width(all) > ROOM) lines = (1 until texts.size).map { listOf(all.take(it), all.drop(it)) }.minByOrNull { l -> l.maxOf { width(it) } } ?: lines
        val widest = lines.maxOf { width(it) }; if (widest > ROOM) { size *= ROOM / widest; p.textSize = size }
        val high = size * (if (plan.style == Style.POP) 1.22f else 1.3f); val made = ArrayList<Spot>()
        lines.forEachIndexed { r, l ->
            var x = 540 - width(l) / 2; val y = plan.captionY.toFloat() + (r - (lines.size - 1) / 2f) * high
            for (i in l) { val own = p.measureText(texts[i]); val loud = b.words[i].loud
                val calm = word(texts[i], size, Color.WHITE)
                val hot = when (plan.style) { Style.CLEAN -> calm; Style.BOX -> word(texts[i], size, Color.WHITE, if (loud) 0xFFE5243B.toInt() else 0xFF7A3CFF.toInt()); Style.POP -> word(texts[i], size, if (loud) 0xFFFF4B33.toInt() else 0xFFFFE600.toInt()) }
                made += Spot(calm, hot, x + own / 2, y, b.words[i].start); x += own + size * gap }
        }
        spots = made
    }

    private fun put(l: Look, x: Float, y: Float, scale: Float, alpha: Float = 1f) {
        val w = l.w * scale; val h = l.h * scale
        stage.draw("plain", l.t, Stage.ALL, doubleArrayOf((x - w / 2) / 1080.0, (y - h / 2) / 1920.0, w / 1080.0, h / 1920.0), 1080.0, 1920.0, up = true, alpha = alpha)
    }

    /** Draws what belongs on screen [t] seconds into the clip. Blending must be on. */
    fun draw(t: Double) {
        headline?.let { put(it, 540f, plan.headlineY.toFloat(), 1f) }
        val b = plan.bursts.firstOrNull { t >= it.start && t < it.end } ?: return
        if (b !== shown) lay(b)
        val age = (t - b.start).toFloat(); val whole = if (plan.style == Style.CLEAN) 1f else when { age < 0.08f -> 0.84f + age / 0.08f * 0.21f; age < 0.15f -> 1.05f - (age - 0.08f) / 0.07f * 0.05f; else -> 1f }
        val now = spots.indexOfLast { t >= it.start - 0.01 }.coerceAtLeast(0)
        // The spoken word goes last, so it lies on top of its neighbours.
        for (i in spots.indices.sortedBy { if (it == now) 1 else 0 }) { val s = spots[i]; val on = i == now
            val since = (t - s.start).toFloat().coerceAtLeast(0f); val boxed = plan.style == Style.BOX; val top = if (b.words[i].loud && !boxed) 1.22f else 1.1f; val rest = if (boxed) 0f else 0.5f
            val pop = if (!on || plan.style == Style.CLEAN) 1f else when { since < 0.07f -> 1f + since / 0.07f * (top - 1); since < 0.16f -> top - (since - 0.07f) / 0.09f * (top - 1) * (1 - rest); else -> 1f + (top - 1) * rest }
            put(if (on) s.hot else s.calm, 540 + (s.x - 540) * whole, plan.captionY.toFloat() + (s.y - plan.captionY.toFloat()) * whole, whole * pop, if (plan.style == Style.CLEAN && !on) 0.72f else 1f) }
    }
    private fun drop() { spots.forEach { stage.drop(it.calm.t); if (it.hot !== it.calm) stage.drop(it.hot.t) }; spots = emptyList() }
    private companion object { const val ROOM = 900f }
}
