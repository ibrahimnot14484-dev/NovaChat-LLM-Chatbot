package app.streamclipper.core

import java.io.File
import java.io.FilterInputStream
import java.io.IOException
import java.io.InputStream
import java.io.InterruptedIOException
import java.io.RandomAccessFile
import java.nio.file.Files
import java.nio.file.Paths
import java.security.DigestInputStream
import java.security.MessageDigest
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicLong
import java.util.zip.ZipInputStream
import kotlin.concurrent.thread
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream
import org.tukaani.xz.XZInputStream

/** Unpacks what the app brings and what it downloads. */
object Pack {
    /** Unpacks a .tar.xz. */
    fun open(file: File, dir: File) = TarArchiveInputStream(XZInputStream(file.inputStream().buffered(1 shl 16))).use { t ->
        while (true) { val e = t.nextEntry ?: break; val f = place(dir, e.name); if (e.isSymbolicLink) Files.createSymbolicLink(f.toPath(), Paths.get(e.linkName)) else if (!e.isDirectory) f.outputStream().use { t.copyTo(it, 1 shl 16) } }
    }
    /** Unpacks a .zip, also one with a line of text in front, which Android's ZipFile refuses. */
    fun unzip(file: File, dir: File) = file.inputStream().buffered(1 shl 16).use { f ->
        f.mark(4096); val head = ByteArray(1024); f.read(head); val at = String(head, Charsets.ISO_8859_1).indexOf("PK\u0003\u0004"); if (at < 0) throw IOException("${file.name} is not a zip file"); f.reset(); f.skip(at.toLong())
        val z = ZipInputStream(f); while (true) { val e = z.nextEntry ?: break; if (!e.isDirectory) place(dir, e.name).outputStream().use { z.copyTo(it, 1 shl 16) } }
    }
    private fun place(dir: File, name: String): File { if (name.startsWith("/") || ".." in name.split('/')) throw IOException("bad name in a pack: $name"); return File(dir, name).also { it.parentFile!!.mkdirs() } }

    /**
     * Downloads a .tar.bz2 and unpacks it while it is still arriving.
     * @param part where the download is kept until it is unpacked. If it stops half way, the next call carries on from there.
     *   Null saves that space: what arrives is unpacked at once and not kept, so after a stop it starts over
     * @param want picks files by name, without folders, and says what to call them in [dir]. Null leaves one out
     */
    fun get(url: String, bytes: Long, sha: String, part: File?, dir: File, want: (String) -> String?, stopped: () -> Boolean, progress: (Double) -> Unit) {
        dir.deleteRecursively(); dir.mkdirs(); part?.createNewFile(); if (part != null && part.length() > bytes) RandomAccessFile(part, "rw").use { it.setLength(0) }
        val have = AtomicLong(part?.length() ?: 0); var trouble: Throwable? = null; var unpacked = 0.0; val sum = MessageDigest.getInstance("SHA-256")
        val halt = { stopped() || trouble != null }; val say = { progress(have.get().toDouble() / bytes * 0.8 + unpacked * 0.2) }
        val pipe = Pipe(bytes, halt) { unpacked = it }
        val unpack = thread {
            try {
                val raw = DigestInputStream(if (part == null) pipe else Growing(part, bytes, have, halt) { unpacked = it }, sum)
                Bunzip(raw, (Runtime.getRuntime().availableProcessors() - 1).coerceIn(2, 6)).use { z -> val t = TarArchiveInputStream(z)
                    while (true) { val e = t.nextEntry ?: break; val name = if (e.isDirectory) null else want(e.name.substringAfterLast('/')); if (name != null) File(dir, name).outputStream().use { t.copyTo(it, 1 shl 16) } }
                    val rest = ByteArray(65536); while (z.read(rest) >= 0) { /* the checksum covers the last bytes too */ }
                }
            } catch (e: Throwable) { if (trouble == null) trouble = e }
        }
        try {
            part?.let { RandomAccessFile(it, "rw") }.use { f -> f?.seek(have.get()); Fetch(stopped = halt).stream(url, have.get(), bytes) { b -> if (f != null) f.write(b) else pipe.give(b); have.addAndGet(b.size.toLong()); say() } }
        } catch (e: Throwable) { if (trouble == null) trouble = e }
        while (unpack.isAlive) { unpack.join(300); say() }
        if (stopped()) throw InterruptedIOException("Stopped")
        val whole = have.get() >= bytes; val right = whole && trouble == null && sum.digest().joinToString("") { "%02x".format(it) } == sha
        if (whole) part?.delete()                       // used up, or no good
        if (!right) { dir.deleteRecursively(); throw trouble?.takeIf { !whole } ?: IOException("The download was damaged. Try again.", trouble) }
    }

    /** Unpacks a speech reader that came with the app. */
    fun bring(input: InputStream, bytes: Long, dir: File, want: (String) -> String?, stopped: () -> Boolean, progress: (Double) -> Unit) {
        dir.deleteRecursively(); dir.mkdirs(); var pos = 0L
        val told = object : FilterInputStream(input) {
            override fun read(b: ByteArray, off: Int, len: Int): Int { if (stopped()) throw InterruptedIOException("Stopped"); return super.read(b, off, len).also { if (it > 0) { pos += it; progress(pos.toDouble() / bytes) } } }
        }
        try { Shrunk.open(told.buffered(1 shl 18), dir, Runtime.getRuntime().availableProcessors().coerceIn(2, 6), want) } catch (e: Throwable) { dir.deleteRecursively(); throw e }
    }

    /** Hands over what arrives. Whoever is faster waits for the other. */
    private class Pipe(private val total: Long, private val halt: () -> Boolean, private val at: (Double) -> Unit) : InputStream() {
        private val line = ArrayBlockingQueue<ByteArray>(4); private var now = ByteArray(0); private var used = 0; private var pos = 0L
        fun give(b: ByteArray) { while (!line.offer(b, 100, TimeUnit.MILLISECONDS)) if (halt()) throw InterruptedIOException("Stopped") }
        override fun read(): Int { val b = ByteArray(1); return if (read(b, 0, 1) < 0) -1 else b[0].toInt() and 255 }
        override fun read(b: ByteArray, off: Int, len: Int): Int {
            if (pos >= total) return -1
            while (used == now.size) { val next = line.poll(100, TimeUnit.MILLISECONDS); if (next != null) { now = next; used = 0 } else if (halt()) throw InterruptedIOException("Stopped") }
            val n = minOf(len, now.size - used); System.arraycopy(now, used, b, off, n); used += n; pos += n; at(pos.toDouble() / total); return n
        }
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
