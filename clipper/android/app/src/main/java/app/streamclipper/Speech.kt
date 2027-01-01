package app.streamclipper

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build
import app.streamclipper.core.Pack
import app.streamclipper.core.Pieces
import app.streamclipper.core.Word
import app.streamclipper.core.Words
import com.k2fsa.sherpa.onnx.OfflineModelConfig
import com.k2fsa.sherpa.onnx.OfflineRecognizer
import com.k2fsa.sherpa.onnx.OfflineRecognizerConfig
import com.k2fsa.sherpa.onnx.OfflineTransducerModelConfig
import java.io.File
import java.io.IOException

/** Turns speech into words with exact times, on the phone. The reader is downloaded once. */
class Speech(private val c: Context) {
    enum class Reader(val file: String, val bytes: Long, val sha: String) {
        BEST("sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8", 482_423_982, "32138e576b4f074155bb3c51f3a7c242c741948b5fce2c6e670cfbf43ccd4775"),
        SMALL("sherpa-onnx-nemo-parakeet_tdt_transducer_110m-en-36000-int8", 108_035_095, "f628312e9fdf8686374cb01a69425c41732529d540860311f16f37cbc32cfe9b")
    }
    private val root = File(c.filesDir, "speech")
    private val prefs = c.getSharedPreferences("app", 0)
    private var open: Pair<Reader, OfflineRecognizer>? = null

    val tooBig get() = prefs.getBoolean("tooBig", false)
    fun has(r: Reader) = File(root, "${r.file}/tokens.txt").exists()

    /** The better reader needs about 750 MB of memory. One that made the app crash is not tried again. */
    fun suggested(): Reader {
        val m = ActivityManager.MemoryInfo().also { c.getSystemService(ActivityManager::class.java).getMemoryInfo(it) }
        return if (m.totalMem > 3_400_000_000 && !tooBig) Reader.BEST else Reader.SMALL
    }

    /** The better reader comes with the app if it was built with one: tools/small_reader.py makes it 2.5 times smaller than the published one. */
    private fun carried(r: Reader) = if (r != Reader.BEST) null else try { c.assets.openFd("reader.scr") } catch (e: IOException) { null }
    val inside by lazy { carried(Reader.BEST)?.use { true } ?: false }

    /** Unpacks or fetches a reader if it is not ready yet. A download carries on where it stopped last time. */
    @Synchronized fun install(r: Reader, stopped: () -> Boolean, progress: (Double) -> Unit) {
        if (has(r)) return
        root.mkdirs(); val part = File(root, "${r.file}.part"); val dir = File(root, "${r.file}.new"); dir.deleteRecursively()
        val want = { n: String -> if (n == "tokens.txt") "tokens.part" else n.takeIf { Regex("(encoder|decoder|joiner).*").matches(it) } }; val own = carried(r)
        // With plenty of room the download is kept until it is unpacked, so that it can carry on after a stop. Otherwise it is unpacked as it arrives.
        // Making the clips takes up to 250 MB more.
        val free = c.filesDir.usableSpace + part.length(); val need = r.bytes * 1.4 + 250e6; val roomy = free > need + r.bytes; if (!roomy) part.delete()
        if (free < need) throw IOException("The speech reader needs ${"%.1f".format(need / 1e9)} GB of free storage. Free some space${if (r == Reader.BEST && own == null) ", or pick Quick captions" else ""}.")
        // tokens.txt gets its name last, because it is what tells a finished reader.
        if (own != null) { part.delete(); own.use { Pack.bring(it.createInputStream(), it.length, dir, want, stopped, progress) } }
        else Pack.get("$shelf/${r.file}.tar.bz2", r.bytes, r.sha, part.takeIf { roomy }, dir, want, stopped, progress)
        val done = File(root, r.file); done.deleteRecursively(); if (!dir.renameTo(done) || !File(done, "tokens.part").renameTo(File(done, "tokens.txt"))) throw IOException("The speech reader could not be saved.")
        Reader.entries.filter { it != r }.forEach { File(root, "${it.file}.part").delete() }
    }

    /** @param sound 16 kHz, one channel, -1 to 1. Word times count from its start. */
    @Synchronized fun listen(r: Reader, sound: FloatArray, stopped: () -> Boolean, tick: (Double) -> Unit): List<Word> {
        // If the phone kills the app in here, the next start knows why.
        prefs.edit().putString("risky", r.name).commit()
        try {
            val ear = open?.takeIf { it.first == r }?.second ?: run {
                close(); val d = File(root, r.file).path
                // Without these the big reader keeps a second copy of itself in memory: 1000 MB instead of 100, for a little more speed.
                val settings = File(root, "reader.config").apply { writeText("SessionConfig.session.disable_prepacking=1\nEnableCpuMemArena=0\n") }
                OfflineRecognizer(null, OfflineRecognizerConfig(modelConfig = OfflineModelConfig(
                    transducer = OfflineTransducerModelConfig("$d/encoder.int8.onnx", "$d/decoder.int8.onnx", "$d/joiner.int8.onnx"),
                    tokens = "$d/tokens.txt", numThreads = Runtime.getRuntime().availableProcessors().coerceIn(2, 4), modelType = "nemo_transducer", provider = "cpu:${settings.path}"))).also { open = r to it }
            }
            return Pieces.read(sound, 16000, tick) { part ->
                if (stopped()) throw IOException("stopped"); val s = ear.createStream(); try { s.acceptWaveform(part, 16000); ear.decode(s); val x = ear.getResult(s); Words.fromTokens(x.tokens, x.timestamps, part.size / 16000.0) } finally { s.release() }
            }
        } finally { prefs.edit().remove("risky").commit() }
    }
    @Synchronized fun close() { open?.second?.release(); open = null }

    companion object {
        /** Where the readers are published. Tests use another place. */
        internal var shelf = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models"

        /** Call once when the app starts: true if the last run died while reading speech with the big reader. */
        fun crashedLastTime(c: Context): Boolean {
            val p = c.getSharedPreferences("app", 0); val what = p.getString("risky", null) ?: return false
            p.edit().remove("risky").commit(); if (closedByPerson(c)) return false
            p.edit().putBoolean("tooBig", p.getBoolean("tooBig", false) || what == Reader.BEST.name).commit(); return true
        }
        private fun closedByPerson(c: Context) = Build.VERSION.SDK_INT >= 30 && try {
            c.getSystemService(ActivityManager::class.java).getHistoricalProcessExitReasons(null, 0, 1).firstOrNull()?.reason in listOf(ApplicationExitInfo.REASON_USER_REQUESTED, ApplicationExitInfo.REASON_USER_STOPPED, ApplicationExitInfo.REASON_EXIT_SELF)
        } catch (e: RuntimeException) { false }
    }
}
