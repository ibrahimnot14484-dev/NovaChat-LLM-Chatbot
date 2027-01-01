package app.streamclipper.core

import kotlin.test.*

class WordsTest {
    private fun say(s: String, from: Double = 0.0, each: Double = 0.25) = s.split(' ').mapIndexed { i, t -> Word(t, from + i * each, from + i * each + each) }
    private fun List<Word>.text() = joinToString(" ") { it.text }
    private val plain = Names.of(title = "irl new years stream in dubai")

    @Test fun `the name from the first real clip is put right however it was heard`() {
        for (heard in listOf("Baruch Khalifa.", "Barooza Khalifa.", "Bruce Khalifa.", "Baroon's Khalifa.", "Berulus Khalifa?", "barrows Khalifa.", "Baroque Khalifa!", "Baroo, Khalifa.", "Beroz Khalifa.", "Barulah Khalifa.", "burqa Khalifa", "Blues Khalifa"))
            assertEquals("I just hopped on the Burj Khalifa" + heard.takeLastWhile { it in ".!?" }, plain.fix(say("I just hopped on the $heard")).text(), heard)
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
}
