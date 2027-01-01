package app.streamclipper

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build
import app.streamclipper.core.Fetch
import app.streamclipper.core.Word
import app.streamclipper.core.Words
import com.k2fsa.sherpa.onnx.OfflineModelConfig
import com.k2fsa.sherpa.onnx.OfflineRecognizer
import com.k2fsa.sherpa.onnx.OfflineRecognizerConfig
import com.k2fsa.sherpa.onnx.OfflineTransducerModelConfig
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.RandomAccessFile
import java.security.DigestInputStream
import java.security.MessageDigest
import java.util.concurrent.atomic.AtomicLong
import kotlin.concurrent.thread
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream
import org.apache.commons.compress.compressors.bzip2.BZip2CompressorInputStream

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

    /** The better reader needs a lot of memory. One that made the app crash is not tried again. */
    fun suggested(): Reader {
        val m = ActivityManager.MemoryInfo().also { c.getSystemService(ActivityManager::class.java).getMemoryInfo(it) }
        return if (m.totalMem > 5_200_000_000 && !tooBig) Reader.BEST else Reader.SMALL
    }

    /** Downloads over several connections and unpacks at the same time. Carries on where it stopped last time. */
    @Synchronized fun install(r: Reader, stopped: () -> Boolean, progress: (Double) -> Unit) {
        if (has(r)) return
        root.mkdirs(); val part = File(root, "${r.file}.part"); val dir = File(root, "${r.file}.new"); dir.deleteRecursively(); dir.mkdirs()
        if (part.length() > r.bytes) part.delete()
        if (c.filesDir.usableSpace < r.bytes * 2.6 - part.length()) throw IOException("The speech reader needs ${(r.bytes * 2.6 / 1e9).let { "%.1f".format(it) }} GB of free storage for a moment. Free some space, or pick Quick captions.")
        val have = AtomicLong(part.length()); var trouble: Throwable? = null; var unpacked = 0.0; val halt = { stopped() || trouble != null }
        part.createNewFile()
        val sum = MessageDigest.getInstance("SHA-256")
        val unpack = thread {
            try {
                val raw = DigestInputStream(Growing(part, r.bytes, have, halt) { unpacked = it }, sum)
                TarArchiveInputStream(BZip2CompressorInputStream(raw.buffered(1 shl 16))).use { t ->
                    while (true) {
                        val e = t.nextEntry ?: break; val name = e.name.substringAfterLast('/')
                        if (!e.isDirectory && (name.startsWith("encoder") || name.startsWith("decoder") || name.startsWith("joiner") || name == "tokens.txt"))
                            File(dir, if (name == "tokens.txt") "tokens.part" else name).outputStream().use { o -> t.copyTo(o, 1 shl 16) }
                    }
                    val rest = ByteArray(65536); while (raw.read(rest) >= 0) { /* the checksum covers the last bytes too */ }
                }
            } catch (e: Throwable) { if (trouble == null) trouble = e }
        }
        val say = { progress(have.get().toDouble() / r.bytes * 0.8 + unpacked * 0.2) }
        try {
            val get = Fetch(stopped = halt); val url = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/${r.file}.tar.bz2"
            RandomAccessFile(part, "rw").use { f ->
                f.seek(have.get())
                get.stream(url, have.get(), r.bytes) { b -> f.write(b); have.addAndGet(b.size.toLong()); say() }
            }
        } catch (e: Throwable) { if (trouble == null || trouble is Stopped) trouble = e }
        while (unpack.isAlive) { unpack.join(300); say() }
        trouble?.let { if (stopped()) throw Stopped(); if (have.get() >= r.bytes) part.delete(); throw it }
        part.delete()
        if (sum.digest().joinToString("") { "%02x".format(it) } != r.sha) { dir.deleteRecursively(); throw IOException("The speech reader did not download correctly. Try again.") }
        val done = File(root, r.file); done.deleteRecursively(); if (!dir.renameTo(done) || !File(done, "tokens.part").renameTo(File(done, "tokens.txt"))) throw IOException("The speech reader could not be saved.")
        Reader.entries.filter { it != r }.forEach { File(root, "${it.file}.part").delete() }
    }

    /** Reads a file while it is still being written. */
    private class Growing(file: File, private val total: Long, private val have: AtomicLong, private val halt: () -> Boolean, private val at: (Double) -> Unit) : InputStream() {
        private val f = RandomAccessFile(file, "r"); private var pos = 0L
        override fun read(): Int { val b = ByteArray(1); return if (read(b, 0, 1) < 0) -1 else b[0].toInt() and 255 }
        override fun read(b: ByteArray, off: Int, len: Int): Int {
            if (pos >= total) return -1
            while (have.get() <= pos) { if (halt()) throw Stopped(); Thread.sleep(30) }
            val n = f.read(b, off, minOf(len.toLong(), have.get() - pos).toInt()); if (n > 0) pos += n; at(pos.toDouble() / total); return n
        }
        override fun close() = f.close()
    }

    /** @param sound 16 kHz, one channel, -1 to 1. Word times count from its start. */
    @Synchronized fun listen(r: Reader, sound: FloatArray): List<Word> {
        // If the phone kills the app in here, the next start knows why.
        prefs.edit().putString("risky", r.name).commit()
        try {
            val ear = open?.takeIf { it.first == r }?.second ?: run {
                close(); val d = File(root, r.file).path
                OfflineRecognizer(null, OfflineRecognizerConfig(modelConfig = OfflineModelConfig(
                    transducer = OfflineTransducerModelConfig("$d/encoder.int8.onnx", "$d/decoder.int8.onnx", "$d/joiner.int8.onnx"),
                    tokens = "$d/tokens.txt", numThreads = Runtime.getRuntime().availableProcessors().coerceIn(2, 4), modelType = "nemo_transducer"))).also { open = r to it }
            }
            val s = ear.createStream()
            try { s.acceptWaveform(sound, 16000); ear.decode(s); val x = ear.getResult(s); return Words.fromTokens(x.tokens, x.timestamps, sound.size / 16000.0) } finally { s.release() }
        } finally { prefs.edit().remove("risky").commit() }
    }
    @Synchronized fun close() { open?.second?.release(); open = null }

    companion object {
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
