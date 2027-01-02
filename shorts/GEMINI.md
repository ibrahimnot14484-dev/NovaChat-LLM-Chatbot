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

## Using it from a phone, in the cloud

The phone is only the remote control. The heavy work needs a computer, and that can be one in the cloud.

| Where | Can it build these videos? |
| --- | --- |
| Gemini mobile app | Not as far as we know. Use it for ideas, scripts and facts. Its scheduled tasks can repeat a prompt, such as "give me 5 video ideas every morning". |
| [Jules](https://jules.google), Google's cloud coding agent | The closest match. Opens in a phone browser and works on a GitHub project. Not tested with this project; its time, disk or daily limits may be too small for a long film. |
| Gemini CLI on a computer or a rented cloud machine | Yes, if the machine meets the needs in Part 1. Not tested with this project either. |

With Jules: connect GitHub, choose this repository and the branch `claude/cool-dirac-s9j0en`, and paste:

> Read shorts/GEMINI.md and follow it. Make a 1-minute test video first.

How the cruise ship film was made: messages typed in a phone app, an AI coding agent on a cloud Linux computer (4 cores, 15 GB of memory, no graphics card), the code saved to GitHub, and the finished video sent back in the chat.

## Part 2: how to work

### If you are running on a cloud computer

- Check first: `nproc`, `free -g`, `df -h`, `node -v`, `python3 --version`, `ffmpeg -version`. Tell the owner if something is missing or too small.
- The setup downloads from npm, PyPI and Playwright. If the network blocks one, say which address is blocked and stop; do not swap in another voice or look without asking.
- The machine is temporary. Commit and push code after each finished step, to your own branch.
- Never commit videos, sound, models or `build/`. `.gitignore` already leaves them out, and this repository is public.
- Start long renders in the background, write to a log, and read the log. If commands have a time limit, render one chapter at a time: finished shots in the `parts` folder are kept and skipped.
- Do not edit the code in `whatif/src` while a render is running.
- Measure before promising a time. The cruise film drew about 26 shots a minute on 4 cores, after its backgrounds were painted.
- Before the machine closes, give the owner the finished video as a download. If you have no way to do that, say so before rendering.
- The owner reads on a phone: short messages, plain words, and a picture or short clip early.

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
