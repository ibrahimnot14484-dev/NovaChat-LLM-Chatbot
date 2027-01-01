package app.streamclipper.core

import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.InterruptedIOException
import java.io.RandomAccessFile
import java.security.DigestInputStream
import java.security.MessageDigest
import java.util.concurrent.atomic.AtomicLong
import kotlin.concurrent.thread
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream

/** Downloads a .tar.bz2 and unpacks it while it is still arriving. */
object Pack {
    /**
     * @param part where the download is kept. If it stops half way, the next call carries on from there
     * @param want picks files by name, without folders, and says what to call them in [dir]. Null leaves one out
     */
    fun get(url: String, bytes: Long, sha: String, part: File, dir: File, want: (String) -> String?, stopped: () -> Boolean, progress: (Double) -> Unit) {
        dir.deleteRecursively(); dir.mkdirs(); part.createNewFile(); if (part.length() > bytes) RandomAccessFile(part, "rw").use { it.setLength(0) }
        val have = AtomicLong(part.length()); var trouble: Throwable? = null; var unpacked = 0.0; val sum = MessageDigest.getInstance("SHA-256")
        val halt = { stopped() || trouble != null }; val say = { progress(have.get().toDouble() / bytes * 0.8 + unpacked * 0.2) }
        val unpack = thread {
            try {
                val raw = DigestInputStream(Growing(part, bytes, have, halt) { unpacked = it }, sum)
                Bunzip(raw, (Runtime.getRuntime().availableProcessors() - 1).coerceIn(2, 6)).use { z -> val t = TarArchiveInputStream(z)
                    while (true) { val e = t.nextEntry ?: break; val name = if (e.isDirectory) null else want(e.name.substringAfterLast('/')); if (name != null) File(dir, name).outputStream().use { t.copyTo(it, 1 shl 16) } }
                    val rest = ByteArray(65536); while (z.read(rest) >= 0) { /* the checksum covers the last bytes too */ }
                }
            } catch (e: Throwable) { if (trouble == null) trouble = e }
        }
        try {
            RandomAccessFile(part, "rw").use { f -> f.seek(have.get()); Fetch(stopped = halt).stream(url, have.get(), bytes) { b -> f.write(b); have.addAndGet(b.size.toLong()); say() } }
        } catch (e: Throwable) { if (trouble == null) trouble = e }
        while (unpack.isAlive) { unpack.join(300); say() }
        if (stopped()) throw InterruptedIOException("Stopped")
        val whole = have.get() >= bytes; val right = whole && trouble == null && sum.digest().joinToString("") { "%02x".format(it) } == sha
        if (whole) part.delete()                       // used up, or no good
        if (!right) { dir.deleteRecursively(); throw trouble?.takeIf { !whole } ?: IOException("The download was damaged. Try again.", trouble) }
    }

    /** Reads a file while it is still being written. */
    private class Growing(file: File, private val total: Long, private val have: AtomicLong, private val halt: () -> Boolean, private val at: (Double) -> Unit) : InputStream() {
        private val f = RandomAccessFile(file, "r"); private var pos = 0L
        override fun read(): Int { val b = ByteArray(1); return if (read(b, 0, 1) < 0) -1 else b[0].toInt() and 255 }
        override fun read(b: ByteArray, off: Int, len: Int): Int {
            if (pos >= total) return -1
            while (have.get() <= pos) { if (halt()) throw InterruptedIOException("Stopped"); Thread.sleep(30) }
            val n = f.read(b, off, minOf(len.toLong(), have.get() - pos).toInt()); if (n > 0) pos += n; at(pos.toDouble() / total); return n
        }
        override fun close() = f.close()
    }
}
