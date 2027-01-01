package app.streamclipper

import android.app.Activity
import android.os.Bundle
import android.util.Log
import app.streamclipper.core.Style
import java.io.File
import kotlin.concurrent.thread
import org.json.JSONObject

/** For trying the engine from a computer, without the page. Not part of the released app. */
class TryActivity : Activity() {
    override fun onCreate(state: Bundle?) {
        super.onCreate(state); Engine.open(this); val x = intent; fun s(k: String, d: String) = x.getStringExtra(k) ?: d
        var last = ""; Engine.changed = { WorkService.refresh(true); val t = Engine.summary().let { "${it.first} ${it.second / 10}" }; if (t != last) { last = t; Log.i("TRY", t) } }
        // A computer that only pretends to be a phone is very slow, so tests there draw small and look for faces less often.
        x.getStringExtra("width")?.let { Engine.widths = it.split(',').map(String::toInt) }; x.getStringExtra("every")?.let { Scan.every = it.toDouble() }; x.getStringExtra("shelf")?.let { Speech.shelf = it }
        thread {
            x.getStringExtra("channel")?.let { Tools.channel = com.yausername.youtubedl_android.YoutubeDL.UpdateChannel(it); Log.i("TRY", "update ${Tools.update(this, now = true)}"); Log.i("TRY", "version ${runCatching { Tools.ytdlp(this, "x", { addOption("--version") }) }}"); return@thread }
            if (x.hasExtra("edit")) Log.i("TRY", "edit ${Engine.edit(s("edit", ""), JSONObject(s("json", "{}")))}")
            else Engine.start(Request(x.getStringExtra("link"), x.getStringExtra("file")?.let { android.net.Uri.fromFile(File(it)) }, s("count", "1").toInt(), s("length", "20").toDouble(), s("headline", ""), s("captions", "1") == "1", Style.valueOf(s("style", "POP")), true, Speech.Reader.valueOf(s("reader", "SMALL"))))
            WorkService.start(this); while (Engine.working) Thread.sleep(300)
            val j = Engine.state(); Log.i("TRY", "FINISHED error=${j.getString("error")} signIn=${j.getBoolean("signIn")}"); j.getString("details").lines().forEach { Log.i("TRY", it) }
            j.getJSONArray("clips").let { a -> for (i in 0 until a.length()) a.getJSONObject(i).let { Log.i("TRY", "CLIP ${it.getString("id")} ${it.getDouble("seconds")}s ${it.getString("note")} ${it.getString("failed")} | ${it.getString("text").replace('\n', '/')} | ${it.getJSONArray("quotes")}") } }
        }
    }
}
