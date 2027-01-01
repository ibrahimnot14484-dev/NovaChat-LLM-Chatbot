package app.streamclipper.core

import java.io.File
import kotlin.math.abs
import kotlin.test.*
import org.junit.Assume.assumeTrue

/** Draws a real clip with the computer's ffmpeg. The piece of video starts hours into the stream, as they do in the app. */
class SoftTest {
    private val dir = File.createTempFile("soft", "").also { it.delete(); it.mkdirs() }
    @AfterTest fun tidy() { dir.deleteRecursively() }
    private fun sh(vararg c: String): ByteArray { val p = ProcessBuilder(*c).directory(dir).redirectError(ProcessBuilder.Redirect.INHERIT).start(); val b = p.inputStream.readAllBytes(); assertEquals(0, p.waitFor(), c.take(4).joinToString(" ")); return b }

    @Test fun `the plain way draws the right seconds of a long stream`() {
        assumeTrue(runCatching { ProcessBuilder("ffmpeg", "-version").start().waitFor() == 0 }.getOrDefault(false))
        val late = 18400.0          // brightness tells the time: 20 more every second
        sh("ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=black:s=320x180:r=30:d=8,geq=lum='40+20*T':cb=128:cr=128", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "8", "-output_ts_offset", "$late", "in.mkv")
        sh("ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=440:r=48000:d=3.5", "in.wav")
        val edit = Edit(listOf(late + 1 to late + 3, late + 5 to late + 6.5))
        for (framing in listOf(Framing.CENTER, Framing.FULL, Framing.CAM_TL)) {
            val plan = Plan(edit, Camera.plan(emptyList(), emptyList(), edit.start, edit.end, 16 / 9.0, framing = framing), listOf(Burst(listOf(Word("hi", 0.5, 0.9)), 0.5, 0.9)), "", Style.POP)
            File(dir, "t.ass").writeText(Soft.subtitles(plan)); sh("ffmpeg", "-v", "error", *Soft.command("in.mkv", "in.wav", "t.ass", ".", "out.mp4", plan, 320, 180, small = true).toTypedArray())
            // The very middle of the picture, without the captions, which are lower.
            val grey = sh("ffmpeg", "-v", "error", "-i", "out.mp4", "-vf", "crop=200:60:260:${if (framing == Framing.CAM_TL) 800 else 560},scale=1:1:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-").map { it.toInt() and 255 }
            assertTrue(abs(grey.size - 105) <= 1, "$framing: ${grey.size} pictures")
            fun step(a: Int, b: Int) = grey[b] - grey[a]                 // as shares of a second: 20 levels, a little more with the added contrast
            assertTrue(step(2, 57) in 30..55, "$framing: first part ${grey[2]} to ${grey[57]}"); assertTrue(step(58, 62) in 35..65, "$framing: cut ${grey[58]} to ${grey[62]}"); assertTrue(step(63, 102) in 20..42, "$framing: last part ${grey[63]} to ${grey[102]}")
        }
    }
}
