package app.streamclipper

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.PowerManager
import android.util.Log

/** Keeps the app working while the phone is used for something else, and says so in a notification. */
class WorkService : Service() {
    private var awake: PowerManager.WakeLock? = null
    override fun onBind(intent: Intent?) = null

    override fun onStartCommand(intent: Intent?, flags: Int, id: Int): Int {
        val m = getSystemService(NotificationManager::class.java)
        m.createNotificationChannel(NotificationChannel("work", "Making clips", NotificationManager.IMPORTANCE_LOW)); m.createNotificationChannel(NotificationChannel("done", "Clips ready", NotificationManager.IMPORTANCE_DEFAULT))
        startForeground(1, note(this, "work", "Making your clips", "Starting", -1), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        if (awake == null) awake = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "StreamClipper:work").apply { setReferenceCounted(false); acquire(3 * 3600_000L) }
        running = this; if (!Engine.working) finish(); return START_NOT_STICKY
    }
    override fun onTimeout(startId: Int, type: Int) { Engine.cancel(); finish() }
    private fun finish() { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf() }
    override fun onDestroy() { running = null; runCatching { awake?.release() }; super.onDestroy() }

    companion object {
        @Volatile private var running: WorkService? = null
        private var last = 0L

        fun start(c: Context) { try { c.startForegroundService(Intent(c, WorkService::class.java)) } catch (e: Exception) { Log.w(TAG, "service", e) } }

        /** Called whenever the engine has news. */
        fun refresh(visible: Boolean, atOnce: Boolean = false) {
            val s = running ?: return; val now = System.currentTimeMillis(); val m = s.getSystemService(NotificationManager::class.java)
            if (!Engine.working) {
                s.finish(); val n = Engine.state().getJSONArray("clips").let { a -> (0 until a.length()).count { a.getJSONObject(it).let { k -> k.getBoolean("ready") && !k.getBoolean("saved") } } }
                if (!visible && n > 0) runCatching { m.notify(2, note(s, "done", "Your clips are ready", "Tap to watch and save them.", 100)) }
            } else if (atOnce || now - last > 900) { last = now; val (text, part) = Engine.summary(); runCatching { m.notify(1, note(s, "work", "Making your clips", text, part)) } }
        }

        private fun note(c: Context, channel: String, title: String, text: String, part: Int): Notification {
            val open = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)
            return Notification.Builder(c, channel).setSmallIcon(R.drawable.icon_note).setColor(c.getColor(R.color.coral)).setContentTitle(title).setContentText(text).setContentIntent(open).setOnlyAlertOnce(true)
                .apply { if (channel == "work") { setOngoing(true); setProgress(100, maxOf(0, part), part < 0) } else setAutoCancel(true) }.build()
        }
    }
}
