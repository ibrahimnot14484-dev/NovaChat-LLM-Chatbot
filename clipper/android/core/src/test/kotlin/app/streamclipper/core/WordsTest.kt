package app.streamclipper.core

import kotlin.math.abs
import kotlin.test.*

class WordsTest {
    private fun say(s: String, from: Double = 0.0, each: Double = 0.25) = s.split(' ').mapIndexed { i, t -> Word(t, from + i * each, from + i * each + each) }
    private fun List<Word>.text() = joinToString(" ") { it.text }
    private val plain = Names.of(title = "irl new years stream in dubai")
    private val spoken = listOf("Baruch Khalifa.", "Barooza Khalifa.", "Bruce Khalifa.", "Baroon's Khalifa.", "Berulus Khalifa?", "barrows Khalifa.", "Baroque Khalifa!", "Baroo, Khalifa.", "Beroz Khalifa.", "Barulah Khalifa.", "burqa Khalifa", "Blues Khalifa", "Barooz Khalifa", "Baroz Khalifa.")

    @Test fun `the name from the first real clip is put right however it was heard`() {
        for (heard in spoken)
            assertEquals("I just hopped on the Burj Khalifa" + heard.takeLastWhile { it in ".!?" }, plain.fix(say("I just hopped on the $heard")).text(), heard)
    }
    @Test fun `it is put right when the title has the name too`() {
        // The title teaches "Khalifa" by itself as well. That must not pass for the whole name.
        for (n in listOf(Names.of(title = "IShowSpeed New Year's at the Burj Khalifa"), Names.of(title = "I CLIMBED THE BURJ KHALIFA!!"), Names.of(title = "burj khalifa vlog"), Names.of(title = "Khalifa tower at night"), Names.of(title = "dubai", tags = listOf("khalifa", "burj khalifa")), Names.of(title = "Speed", description = "We went to the Burj Khalifa.")))
            for (heard in spoken) assertEquals("i just hopped on the burj khalifa", n.fix(say("I just hopped on the $heard")).text().trimEnd('.', '!', '?').lowercase(), heard)
        val wiz = Names.of(title = "Wiz Khalifa live in Dubai"); for (s in listOf("Wiz Khalifa is here", "Khalifa is here", "I was on the Burj Khalifa", "Mia Khalifa is here")) assertEquals(s, wiz.fix(say(s)).text())
        val messi = Names.of(title = "Lionel Messi meets Speed"); for (s in listOf("Messi is here", "Lionel Messi is here", "the speed of it")) assertEquals(s, messi.fix(say(s)).text(), s)
    }
    @Test fun `a little word that slipped in does not hide it`() {
        for (s in listOf("the Baroole of Khalifa", "the Brool of Khalifa", "the ball with Khalifa", "the Bar rules Khalifa")) assertEquals("I hopped on the Burj Khalifa!", plain.fix(say("I hopped on $s!")).text(), s)
        for (s in listOf("Buddha Baruch Khalifa", "border Barooz Khalifa", "board the Baruch Khalifa")) assertEquals("I just hopped on board the Burj Khalifa", plain.fix(say("I just hopped on $s")).text(), s)
    }
    @Test fun `once it was said, worse versions of it are put right too`() {
        for (s in listOf("the Bruce College", "the Roose Khalifa", "the road with Khalifa", "the Verolus Caliph", "the Baroque Kalipo")) {
            assertEquals("We're at the Burj Khalifa. Who's on the Burj Khalifa.", plain.fix(say("We're at the Baruch Khalifa. Who's on $s.")).text(), s)
            assertEquals("Who's on the Burj Khalifa.", Names.of(title = "New Year's at the Burj Khalifa").fix(say("Who's on $s.")).text(), s)
        }
        assertEquals("Who's on the Bruce College", plain.fix(say("Who's on the Bruce College")).text())
        for (s in listOf("Wiz Khalifa", "Sheikh Khalifa", "Hassan Khalifa", "the boys called me", "the bus company", "the best college", "DJ Khaled")) assertEquals("the Burj Khalifa. And $s", plain.fix(say("the Baruch Khalifa. And $s")).text())
    }
    @Test fun `words in front of a name that is also said alone are left alone`() {
        for (n in listOf(plain, Names.of(title = "Lionel Messi meets Speed"), Names.of(title = "Cristiano Ronaldo vs Speed at Burj Khalifa"), Names.of(title = "Harry Kane and Kai Cenat")))
            for (s in listOf("I love Messi", "Love Messi man", "that's crazy Ronaldo", "little Messi is here", "let Messi cook", "look Messi is right there", "legendary Messi", "classic Ronaldo", "can Ronaldo do this", "come on Ronaldo", "Harry can do it", "Tyson four times",
                "Imran can play", "Dubai men love it", "the town square is full", "the Atlantic hurricane season", "I need some curry", "take the Lamar jersey", "they know Drake", "good cent", "I got 50 Cent", "my guy Jordan", "call Jenner", "see Paul run", "Steph Curry from three"))
                assertEquals(s, n.fix(say(s)).text(), s)
        assertEquals("that is Cristiano Ronaldo", plain.fix(say("that is Christian Ronaldo")).text()); assertEquals("yo Kai Cenat is here", plain.fix(say("yo Kyle Cenat is here")).text())
    }
    @Test fun `correct names and everyday words are left alone`() {
        for (s in listOf("Wiz Khalifa is here", "Mia Khalifa is here", "I was on the Burj Khalifa", "Kai sent it to me", "he said no way bro", "what is that sound", "this is my brand new car", "Happy New Year's guys", "that's my balloon",
            "I am so rich right now", "look at the time", "we are in Dubai right now", "he was driving fast", "the king was here", "my dream is to win", "Jordan is my friend", "he's the best in the world", "give me a minute", "I want a burger", "let me cook bro",
            "are you ready for this", "she ran away from me", "that was a close call", "they are going to the mall", "what the hell is going on", "I can't believe it", "where are you from", "you're a legend", "don't do that again", "I need some water"))
            assertEquals(s, plain.fix(say(s)).text())
    }
    @Test fun `names from the title beat ordinary spelling`() {
        val n = Names.of(title = "IShowSpeed x KaiCenat Minecraft Hardcore!", tags = listOf("ishowspeed", "kai cenat", "bessie the cow"))
        assertEquals("yo Kai Cenat come here", n.fix(say("yo Kai Sanat come here")).text())
        assertTrue(n.fix(say("I show speed is live")).text().equals("IShowSpeed is live", true), n.fix(say("I show speed is live")).text())
        assertEquals("that is Cristiano Ronaldo!", n.fix(say("that is Christiano Ronaldo!")).text())
        assertEquals("bro Messi is Lionel Messi", n.fix(say("bro Messi is Leonel Messi")).text())
    }
    @Test fun `timing survives a name that changes length`() {
        val w = plain.fix(say("on the Bar rules Khalifa now"))
        assertEquals("on the Burj Khalifa now", w.text())
        assertEquals(0.5, w[2].start, 1e-6); assertEquals(1.25, w[3].end, 1e-6)
    }
    @Test fun `pieces become words`() {
        val w = Words.fromTokens(arrayOf(" That", "'", "s", " me", ".", " K", "h", "al", "if", "a", "!"), floatArrayOf(.24f, .4f, .48f, .72f, 1.6f, 1.8f, 1.9f, 2f, 2.1f, 2.2f, 2.9f), 5.0)
        assertEquals(listOf("That's", "me.", "Khalifa!"), w.map { it.text })
        assertEquals(1.04, w[1].end, 0.01); assertEquals(2.52, w[2].end, 0.01)
    }
    @Test fun `bursts keep short sentences whole and drop full stops`() {
        val b = Words.bursts(say("That's me.") + say("That's my brand.", 1.5) + say("I just hopped on the Burj Khalifa", 3.0))
        assertEquals("That's me.|That's my brand.", b.take(2).joinToString("|") { it.words.text() })
        assertEquals("me", Words.shown("me.")); assertEquals("WHAT?", Words.shown("WHAT?"))
        assertTrue(b.drop(2).none { it.words.size == 1 && it.words[0].text.length < 5 }, b.joinToString("|") { it.words.text() })
        assertTrue(b.none { it.words.last().text == "the" }, b.joinToString("|") { it.words.text() })
    }
    @Test fun `fixing one word moves nothing else`() {
        val w = say("one two three four five")
        val r = Words.retime(w, "one two and three FOUR five", 2.0)
        assertEquals("one two and three FOUR five", r.text())
        assertEquals(w[2].start, r[3].start); assertEquals(w[4], r[5]); assertTrue(r[2].start <= r[3].start)
        assertEquals(listOf("only"), Words.retime(w, "only", 2.0).map { it.text }); assertEquals(0, Words.retime(w, " ", 2.0).size)
        assertEquals("hi there", Words.retime(emptyList(), "hi there", 3.0).text())
    }
    @Test fun `youtube captions are read with word times`() {
        val j = """{"events":[{"tStartMs":0,"dDurationMs":900,"id":1},{"tStartMs":1000,"dDurationMs":2000,"segs":[{"utf8":"happy"},{"utf8":" new","tOffsetMs":300},{"utf8":" year\u0027s","tOffsetMs":520}]},{"tStartMs":2500,"aAppend":1,"segs":[{"utf8":"\n"}]},{"tStartMs":2600,"segs":[{"utf8":"[Music]"},{"utf8":" yo","tOffsetMs":80}]}]}"""
        val w = YouTubeCaptions.parse(j)
        assertEquals("happy new year's yo", w.text()); assertEquals(1.3, w[1].start, 1e-6); assertEquals(1.3, w[0].end, 1e-6)
    }

    @Test fun `long speech is read in pieces that are cut where it is quiet`() {
        // A "word" is a beep whose pitch is its number. One starts every 0.4 s, with a pause of 0.3 s after every ninth.
        val rate = 1000; val starts = ArrayList<Double>(); var t = 0.3; while (t < 69.5) { starts += t; t += if (starts.size % 9 == 0) 0.7 else 0.4 }
        val x = FloatArray(70 * rate) { 0.001f }; starts.forEachIndexed { n, s -> for (i in 0 until 300) x[(s * rate).toInt() + i] = 0.2f + n * 0.0001f }
        val cuts = Pieces.cuts(x, rate); assertEquals(3, cuts.size); for (c in cuts) assertTrue(starts.none { c > it && c < it + 0.3 }, "cut at $c")
        var longest = 0.0; var loudest = 0f
        val got = Pieces.read(x, rate) { p -> longest = maxOf(longest, p.size / 1000.0); loudest = maxOf(loudest, p.max())
            val out = ArrayList<Word>(); var i = 0; while (i < p.size) { if (p[i] > 0.1f) { val a = i; while (i < p.size && p[i] > 0.1f) i++; if (i - a > 250) out += Word("w", a / 1000.0, i / 1000.0) } else i++ }; out }
        assertEquals(starts.size, got.size); got.zip(starts).forEach { (w, s) -> assertEquals(s, w.start, 0.02) }; assertTrue(longest < 25, "$longest"); assertEquals(0.9f, loudest, 0.001f)
        // The same word heard on both sides of a cut counts once, even if the times differ a little.
        var call = 0; val cut = cuts[0]; val twice = Pieces.read(x, rate) { call++; when (call) { 1 -> listOf(Word("Yo!", cut - 0.02, cut + 0.2)); 2 -> listOf(Word("yo", 1.2 + 0.05, 1.5)); else -> emptyList() } }
        assertEquals(1, twice.size); assertTrue(Pieces.cuts(FloatArray(20 * rate), rate).isEmpty())
    }
    @Test fun `a skipped sentence is heard at the second try, and made up words are not added`() {
        // Ten words from 2 s on, ten from 10 s on that are skipped the first time, and a buzz from 17 to 21 s.
        val rate = 1000; val x = FloatArray(24 * rate) { i -> when (i / 1000) { in 2..5 -> 0.3f; in 10..13 -> -0.3f; in 17..20 -> if (i % 2 == 0) 0.3f else -0.3f; else -> 0.001f } }; var asked = 0
        val got = Pieces.read(x, rate) { p ->
            // Says one word for every 0.4 s of a kind of sound: both parts above zero, both below, or jumping between them.
            asked++; fun say(name: String, kind: (Float, Float) -> Boolean): List<Word> { val at = (0 until p.size - 1).filter { abs(p[it]) > 0.1 && abs(p[it + 1]) > 0.1 && kind(p[it], p[it + 1]) }; return List(at.size / 390) { Word("$name$it", at[it * 390] / 1000.0, at[it * 390] / 1000.0 + 0.3) } }
            say("a") { a, b -> a > 0 && b > 0 } + (if (p.size > 20 * rate) emptyList() else say("b") { a, b -> a < 0 && b < 0 } + say("have") { a, b -> a * b < 0 }.take(1))
        }
        assertEquals((0..9).map { "a$it" } + (0..9).map { "b$it" }, got.map { it.text }); assertEquals(10.0, got[10].start, 0.01); assertTrue(asked <= 4, "$asked")
    }
}
