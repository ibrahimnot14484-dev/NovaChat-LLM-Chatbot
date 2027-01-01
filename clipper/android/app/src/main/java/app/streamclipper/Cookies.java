package app.streamclipper;

import java.net.URI;
import java.util.Locale;

/** Hands the YouTube sign-in made in this app to the downloader, as a Netscape cookie file. */
final class Cookies {
    private Cookies() { }

    static boolean isYouTube(String link) {
        try {
            String host = URI.create(link.trim()).getHost().toLowerCase(Locale.ROOT);
            return host.equals("youtu.be") || host.equals("youtube.com") || host.endsWith(".youtube.com");
        } catch (RuntimeException e) {
            return false;
        }
    }

    static boolean signedIn(String header) {
        return header != null && header.contains("LOGIN_INFO=") && header.contains("SAPISID=");
    }

    /** @param header what the browser would send to youtube.com: "a=1; b=2" */
    static String file(String header, long expires) {
        StringBuilder out = new StringBuilder("# Netscape HTTP Cookie File\n");
        for (String pair : header.split(";")) {
            String p = pair.trim();
            int eq = p.indexOf('=');
            if (eq < 1 || p.matches("(?s).*[\\t\\r\\n].*")) continue;
            out.append(".youtube.com\tTRUE\t/\tTRUE\t").append(expires).append('\t')
                    .append(p, 0, eq).append('\t').append(p.substring(eq + 1)).append('\n');
        }
        return out.toString();
    }
}
