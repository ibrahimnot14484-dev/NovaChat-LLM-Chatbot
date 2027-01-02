# Making these videos with Gemini

Gemini CLI reads this file by itself when it is started inside this folder. Part 1 is for the person setting up. Part 2 is for Gemini.

## Part 1: what to install

On Windows, install WSL with Ubuntu first and do everything inside it. Aim for 4 processor cores, 16 GB of memory and 40 GB of free disk.

| Tool | What it does here | How to get it |
| --- | --- | --- |
| Node.js 22 | Draws the pictures, runs Gemini CLI | nodejs.org |
| Python 3.13 | Makes the voice, music and sound effects | python.org, or Ubuntu's `python3` and `python3-venv` |
| ffmpeg | Joins pictures and sound into a video | `sudo apt install ffmpeg` |
| Git | Downloads this project | `sudo apt install git` |
| Gemini CLI | Gemini working on your computer, able to edit files and run commands | `npm install -g @google/gemini-cli` |

`setup.sh` and `npm ci` download the rest: Three.js (3D), Playwright with Chromium (paints the 3D backgrounds), @napi-rs/canvas (draws the characters), esbuild, NumPy, SciPy, ONNX Runtime, the Kokoro voice, phonemizer and the fonts. No API key is needed for any of these.

```bash
git clone -b claude/cool-dirac-s9j0en https://github.com/ibrahimnot14484-dev/NovaChat-LLM-Chatbot.git
cd NovaChat-LLM-Chatbot/shorts
bash setup.sh
(cd whatif && npm ci)
gemini
```

Then paste this, with your own idea:

> Read GEMINI.md, README.md and stories/cruise-year/film.txt. Make a new film called "What if you got stuck in an airport for a year?". First show me the idea and the first chapter of the script. Then make the voice, draw still pictures of every shot, look at them, fix what is wrong, and only then render.

Optional: the original [what-if style skill](https://github.com/WinkLore/ricksclips-style-shorts) by WinkLore (MIT). Its rules are in `plugins/ricksclips-style-shorts/skills/ricksclips-style-shorts/styles/what-if/STYLE.md`. It is packaged for Claude Code, but the rules are plain text that any assistant can read.

## Part 2: how to work

### Order of work

1. **Topic.** Pick "what if YOU" plus one simple rule. Search YouTube to check that it has not been done. Check every true story against a source, and keep the links.
2. **Script.** Write `stories/<film>/film.txt`; copy the format of `stories/cruise-year/film.txt`. About 25 shots a minute.
3. **Voice.** `.venv/bin/python tools/long.py <film>` writes `build/<film>/voice.wav` and `timeline.json`, which holds the time of every word. Everything else follows that clock.
4. **Shots.** One file per chapter in `whatif/src/film/ch/`, listed in `whatif/src/film/shots.ts`, one shot for each line of the script. `whatif/src/film/ship/kit.ts` holds the poses, places and the `S(...)` shot function. New sets go in `whatif/src/world/`.
5. **Look.** Run `node film.cjs plan`, then `stills`, and look at a picture of every shot. Fix and repeat. The top of `whatif/film.cjs` lists the commands.
6. **Sound.** Copy `music.py`, `sound.py` and `mix.py` from `stories/cruise-year/`. Aim for about -14 LUFS, with the voice always clear.
7. **Render.** `make-cruise.sh` shows every step in order. Finished shots are kept, so a stopped render carries on.
8. **Check the finished video** for black pictures, frozen pictures, loudness and length before handing it over.

### Writing rules

- Open on the strangest moment, then jump back to the start.
- Talk to "you". Short, plain sentences. Dry jokes, told calmly.
- Treat one impossible thing as completely normal.
- Everything that is set up comes back later as a joke. End on one short line.

### Picture rules

- One hero who always looks the same, with a calm face while everybody else panics.
- Cut about every 2 seconds. Never use the same framing twice in a row.
- Nobody in front stays frozen for more than a second.
- Hands really hold things. Nothing floats. Feet and objects have shadows.
- Faces must be readable at half size. No subtitles; one small label, such as DAY 12, at the top left.

### Never

- Copy a character, story, tune or picture from another channel, film, game or person.
- State something as true without a source.
- Publish or schedule anything without the owner's clear yes.
- Remove `whatif/LICENSE-what-if-kit.txt`.
