package app.streamclipper.core

import kotlin.math.*
import kotlin.random.Random
import kotlin.test.*

class PlanTest {
    private fun glance(t: Double, shade: (Int, Int) -> Int) = Glance(t, ByteArray(Glance.GW * Glance.GH * 3) { i -> shade(i / 3 % Glance.GW, i / 3 / Glance.GW).coerceIn(0, 255).toByte() })
    private val r = Random(1)
    private fun scene(kind: Int, x: Int, y: Int) = when (kind) { 0 -> if (x < 20) 220 else 40; 1 -> if (y < 12) 30 else 190; else -> (x * 7 + y * 13) % 200 } + r.nextInt(5)

    @Test fun `a cut is found, a flash and a camera swing are not`() {
        val cut = (0 until 90).map { i -> glance(i / 30.0) { x, y -> scene(if (i < 40) 0 else 1, x, y) } }
        assertEquals(listOf(40 / 30.0), Camera.cuts(cut))
        val flash = (0 until 90).map { i -> glance(i / 30.0) { x, y -> if (i in 40..41) 250 else scene(0, x, y) } }
        assertEquals(emptyList(), Camera.cuts(flash))
        val swing = (0 until 90).map { i -> val off = if (i < 30) 0 else min(60, (i - 30) * 6); glance(i / 30.0) { x, y -> ((x + off) * 37 % 64 * 4 + y * 3) % 256 } }
        assertEquals(emptyList(), Camera.cuts(swing))
    }

    private fun follow(path: (Double) -> Double, size: Double = 0.2, seconds: Double = 12.0, cutAt: Double = -1.0): Shot {
        val s = (0..(seconds * 5).toInt()).map { i -> val t = i / 5.0; Sample(t, listOf(Box(path(t) - size * 9 / 32, 0.3 - size / 2, size * 9 / 16, size, 0.9)), emptyList()) }
        val g = (0..(seconds * 30).toInt()).map { i -> glance(i / 30.0) { x, y -> scene(if (i / 30.0 < cutAt) 0 else 1, x, y) } }
        return Camera.plan(s, g, 0.0, seconds, 16 / 9.0)
    }
    @Test fun `a video that could not be watched still gets a picture in every framing`() {
        for (f in Framing.entries) for (aspect in listOf(16 / 9.0, 9 / 16.0, 1.0, 2.4)) {
            val shot = Camera.plan(emptyList(), emptyList(), 100.0, 120.0, aspect, framing = f, punches = listOf(4.0))
            for (i in 0..200) shot.at(100 + i / 10.0).let { frame -> assertTrue(frame.layers.isNotEmpty(), "$f $aspect"); for (l in frame.layers) assertTrue(l.sx >= -1e-6 && l.sy >= -1e-6 && l.sx + l.sw <= 1.0001 && l.sy + l.sh <= 1.0001 && l.sw > 0.02 && l.dw > 0, "$f $aspect $l") }
        }
    }

    @Test fun `the cover shows the clearest face that is in the picture`() {
        // Small at first, big and clear at 6 s, bigger still at 9 s but that part is cut out.
        val s = (0..60).map { i -> val t = i / 5.0; val h = if (i == 30) 0.4 else if (i == 45) 0.6 else 0.15; Sample(t, listOf(Box(0.4, 0.3, h * 9 / 16, h, if (i == 30) 0.95 else 0.8)), emptyList()) }
        val shot = Camera.plan(s, emptyList(), 0.0, 12.0, 16 / 9.0); val edit = Edit(listOf(0.0 to 2.0, 4.0 to 8.0, 10.0 to 12.0))
        assertEquals(4.0, Camera.cover(s, shot, edit, 1.0)!!, 0.01); assertNull(Camera.cover(emptyList(), shot, edit, 1.0))
        // A face that the camera does not show does not count.
        val side = Camera.plan(s, emptyList(), 0.0, 12.0, 16 / 9.0, framing = Framing.CENTER); val off = s.map { Sample(it.t, listOf(Box(0.0, 0.3, 0.1, 0.2, 0.9)), emptyList()) }
        assertNull(Camera.cover(off, side, edit, 1.0))
    }

    @Test fun `the captions stay off the face`() {
        val edit = Edit(listOf(0.0 to 12.0)); fun high(y: Double, h: Double, every: Int = 1) = (0..60).map { Sample(it / 5.0, if (it % every == 0) listOf(Box(0.42, y, h * 9 / 16, h, 0.9)) else emptyList(), emptyList()) }.let { Camera.captions(it, Camera.plan(it, emptyList(), 0.0, 12.0, 16 / 9.0), edit) }
        assertEquals(1320.0, high(0.15, 0.3)); assertEquals(600.0, high(0.48, 0.5)); assertEquals(1320.0, high(0.48, 0.5, every = 12))       // rarely in view: not worth moving for
        assertEquals(1320.0, Camera.captions(emptyList(), Camera.plan(emptyList(), emptyList(), 0.0, 12.0, 16 / 9.0), edit))
    }

    private fun Shot.middle(t: Double) = at(t).layers[0].let { it.sx + it.sw / 2 }

    @Test fun `the face stays in the picture and the camera does not jitter`() {
        val walk = { t: Double -> 0.3 + 0.35 * (1 - cos(t * 0.7)) / 2 + 0.012 * sin(t * 23) }
        val shot = follow(walk); var fastest = 0.0; var turns = 0; var before = 0.0
        for (i in 0..359) { val t = i / 30.0; val l = shot.at(t).layers[0]
            assertTrue(walk(t) > l.sx + 0.03 && walk(t) < l.sx + l.sw - 0.03, "lost the face at $t"); assertTrue(l.sx >= 0 && l.sy >= 0 && l.sx + l.sw <= 1.0001 && l.sy + l.sh <= 1.0001)
            assertEquals(9 / 16.0, l.sw * 16 / 9 / l.sh, 0.001) }
        for (i in 1..359) { val v = shot.middle(i / 30.0) - shot.middle((i - 1) / 30.0); fastest = max(fastest, abs(v)); if (v * before < 0 && abs(v) > 0.0004) turns++; if (abs(v) > 0.0004) before = v }
        assertTrue(fastest < 0.02, "moved $fastest in one frame"); assertTrue(turns <= 4, "changed direction $turns times")
    }
    @Test fun `a small nod does not move the camera`() {
        val shot = follow({ 0.5 + 0.015 * sin(it * 5) }); val m = (0..350).map { shot.middle(it / 30.0) }
        assertTrue(m.max() - m.min() < 0.004)
    }
    @Test fun `the camera jumps with a cut instead of sliding`() {
        val shot = follow({ if (it < 5.99) 0.25 else 0.75 }, cutAt = 6.0)
        assertEquals(listOf(6.0), shot.cuts.map { (it * 1000).roundToInt() / 1000.0 })
        assertEquals(0.25, shot.middle(5.9), 0.03); assertEquals(0.75, shot.middle(6.05), 0.03)
    }
    @Test fun `someone far away is brought closer and nobody gives a wide picture`() {
        assertTrue(follow({ 0.5 }, size = 0.07).at(5.0).layers[0].sh < 0.75); assertTrue(follow({ 0.5 }, size = 0.25).at(5.0).layers[0].sh > 0.99)
        val g = (0..150).map { i -> glance(i / 30.0) { x, y -> (x * 31 + y * 17 + i * 3) % 220 } }
        assertTrue(Camera.plan((0..25).map { Sample(it / 5.0, emptyList(), emptyList()) }, g, 0.0, 5.0, 16 / 9.0).at(2.0).blurred)
    }
    @Test fun `a webcam in the corner is cut out along its border`() {
        fun shot(k: Int) = Picture(640, 360, ByteArray(640 * 360 * 4).also { b -> val q = Random(k)
            for (y in 0 until 360) for (x in 0 until 640) { val inCam = x in 20 until 180 && y in 230 until 340
                val v = if (inCam) 180 - (if (hypot(x - 100.0, y - 280.0) < 22) 60 else 0) + q.nextInt(4) else ((x + k * 37) / 23 * 53 + (y + k * 11) / 19 * 31) % 170 + 20
                val i = (y * 640 + x) * 4; b[i] = v.toByte(); b[i + 1] = v.toByte(); b[i + 2] = v.toByte() } })
        val s = (0 until 20).map { Sample(it / 2.0, listOf(Box(80 / 640.0, 256 / 360.0, 40 / 640.0, 48 / 360.0, 0.9)), emptyList()) }
        val cam = assertNotNull(Camera.webcam(s, (0 until 16).map(::shot), 16 / 9.0))
        assertEquals(20 / 640.0, cam.x, 0.006); assertEquals(230 / 360.0, cam.y, 0.01); assertEquals(160 / 640.0, cam.w, 0.01); assertEquals(110 / 360.0, cam.h, 0.015)
        val p = Camera.plan(s, emptyList(), 0.0, 9.0, 16 / 9.0, webcam = cam); assertTrue(p.split); val (top, game) = p.at(3.0).layers
        assertTrue(top.sx >= cam.x - 1e-6 && top.sx + top.sw <= cam.x + cam.w + 1e-6); assertEquals(1920.0, top.dh + game.dh, 1e-6)
        val big = (0 until 20).map { Sample(it / 2.0, listOf(Box(0.4, 0.1, 0.2, 0.5, 0.9)), emptyList()) }
        assertNull(Camera.webcam(big, (0 until 16).map(::shot), 16 / 9.0))
    }
    @Test fun `loud reactions are found over steady noise`() {
        val lv = FloatArray(1200) { -30f + r.nextFloat() * 2 }; for (i in 700..712) lv[i] = -12f
        val m = Moments.pick(Moments.excitement(lv), 600.0, 3, 30.0)[0]
        assertTrue(m.peak in 349.0..358.0 && m.start < 350 && m.end > 356, "$m")
    }
    @Test fun `the replay graph ignores the opening and keeps clips apart`() {
        val map = (0 until 100).map { Heat(it * 10.0, it * 10 + 10.0, when (it) { 0 -> 1.0; 40 -> 0.9; 41 -> 0.85; 70 -> 0.8; else -> 0.1 }) }
        val m = Moments.pick(Moments.heat(map, 1000.0), 1000.0, 2, 30.0)
        assertTrue(abs(m[0].peak - 405) < 12 && abs(m[1].peak - 705) < 12, "$m")
    }
    @Test fun `clips start and end between sentences`() {
        fun phrase(a: Double, n: Int) = List(n) { Word(if (it == n - 1) "end." else "w", a + it * 0.3, a + it * 0.3 + 0.28) }
        val (s, e) = Moments.snap(Moment(100.0, 130.0, 118.0, 1.0), listOf(phrase(97.0, 5), phrase(101.5, 30), phrase(112.0, 40), phrase(125.5, 20), phrase(133.0, 9)), 90.0, 145.0)
        assertEquals(101.38, s, 0.02); assertTrue(e in 131.5..132.2, "$e")
    }
    @Test fun `dead air goes, and every time still lines up`() {
        val w = (0 until 10).map { Word("a", it * 0.4, it * 0.4 + 0.35) } + (0 until 10).map { Word("b", 8 + it * 0.4, 8.35 + it * 0.4) }
        val lv = FloatArray(130) { if (it < 40 || it >= 80) -20f else -50f }; val e = Edit.tighten(0.0, 12.0, w, lv, 0.0, 1.0)
        assertEquals(2, e.keep.size); assertTrue(e.length in 8.0..8.6); assertNull(e.out(6.0)); val said = e.words(w); assertEquals(20, said.size)
        assertTrue(said.zipWithNext().all { (a, b) -> a.start <= b.start }); assertEquals(8.0, e.source(said[10].start), 1e-6)
        assertEquals(1, Edit.tighten(0.0, 12.0, w, FloatArray(130) { -20f }, 0.0, 1.0).keep.size)     // music or a crowd in the gap: leave it
    }
    @Test fun `sound comes out at the right level without clipping`() {
        for (v in listOf(0.06, 0.9)) {
            val pcm = ShortArray(48000 * 2 * 6) { (sin(it / 2 * 440 * 2 * PI / 48000) * v * 32767 * (if (it / 96000 == 3) 1.0 else 0.35)).toInt().toShort() }
            val out = Sound.build(pcm, 10.0, Edit(listOf(10.0 to 12.0, 13.0 to 16.0))); assertEquals(48000 * 2 * 5, out.size)
            assertTrue(out.maxOf { abs(it.toInt()) } <= 0.9 * 32768); val l = Sound.loudness(FloatArray(out.size) { out[it] / 32768f }); assertTrue(l in -21.0..-12.5, "$v gave $l")
        }
    }
}
