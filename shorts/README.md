# Shorts

Makes vertical 3D cartoon Shorts from code. A script goes in; a finished 1080×1920 video comes out, with voice, captions, music and sound effects. Every set, character, tune and sound here is original and written in code, so there is no footage, stock music or generated imagery to license.

This folder stands on its own and does not touch the chatbot.

## The Shorts so far

| Story | What it is about |
| --- | --- |
| `eiffel-tower` | True: the man who sold the Eiffel Tower |
| `canal-plug` | True: the workmen who pulled the plug out of a canal |
| `bus-jump` | True: the London bus that jumped Tower Bridge |
| `falling-cloud` | What if a cloud fell on your head? |
| `no-gravity` | What if gravity quit for one second? |
| `loud-sun` | What if you could hear the Sun? |

## Build one

```bash
cd shorts
bash setup.sh               # once: packages, browser and voice model
bash make.sh eiffel-tower   # writes out/eiffel-tower.mp4
```

You need Node, Python 3 and ffmpeg (on Windows, run it inside WSL). `setup.sh` fetches everything else, including Chromium, which draws the frames.

A full build takes 30 to 60 minutes on a 4-core machine without a graphics card. For a quick look, `bash make.sh eiffel-tower 540` makes a smaller draft. If a build is stopped, run it again and it carries on where it left off.

## Make a new Short

1. Copy a story folder, such as `stories/no-gravity`, to `stories/your-story`.
2. **`script.txt`**: write the narration. The top of the file explains how to mark captions, key words, pauses and tricky names.
3. **`cuts.json`**: say which spoken word each shot starts on, as `"shot name": [line, word, seconds to add]`. Lines and words count from 0.
4. **`shots.js`**: write one function per shot. It picks a set, places the characters and moves the camera.
5. **`sound.py`**: write the music and effects, timed to the words and cuts. `tools/score.py` has a ready-made band, chords and final mix.
6. Run `bash make.sh your-story`.

Captions, lip movement and cuts all follow the voice, so changing a line of the script moves everything else with it.

To check single moments without a full build, name a shot and how far through it to look, from 0 to 1:

```bash
node tools/render.cjs eiffel-tower build/stills 540 "sold:.1,.9 run:.5"
```

## Make a long film

`bash make-film.sh duck-universe` builds *What If a Duck Ran the Universe?*, a widescreen film of about 11 minutes. It takes several hours. Add `360` for a quick draft.

- `stories/<film>/film.txt` holds the whole script. `== name` starts a chapter, `[shot]` starts a shot, and `<mark>` names the moment a word is said.
- `tools/chapters.py` splits it, so each chapter is built like a Short (`shots.js` and `sound.py`). Edit `film.txt`, not the files it writes.
- `stories/<film>/lib.js` and `chapter.py` hold the cast, the poses and the music that all chapters share.

## The 45-minute film

`bash make-cruise.sh` builds *What If You Got STUCK on a Cruise Ship for a YEAR?*: 30 chapters and more than 1,100 shots, in widescreen. It takes a few hours on a 4-core machine.

- `stories/cruise-year/film.txt` is the script. `music.py`, `sound.py` and `mix.py` next to it make the music, effects and final sound.
- `whatif/` draws the pictures. `src/world/` is the painted 3D ship and town, `src/film/ship/` the cast, poses and shot language, and `src/film/ch/` the shots, one file per chapter.
- To look at single shots: `cd whatif && node film.cjs stills ../build/cruise-year/timeline.json ../build/cruise-year/film ../build/stills cold:3-9`

The drawing kit in `whatif/` is built on [ricksclips-style-shorts](https://github.com/WinkLore/ricksclips-style-shorts) by WinkLore (MIT). Its licence is in `whatif/LICENSE-what-if-kit.txt`. The ship, story, music and characters made for this film are our own.

### True stories in the film

| In the film | Source |
| --- | --- |
| The empty cruise ship that drifted away in 2013 (*Lyubov Orlova*) | [Wikipedia](https://en.wikipedia.org/wiki/MV_Lyubov_Orlova), [National Geographic](https://www.nationalgeographic.com/science/article/140319-ghost-ship-malaysia-airliner-atlantic-ocean) |
| The fisherman who drifted for 438 days (José Salvador Alvarenga) | [Wikipedia](https://en.wikipedia.org/wiki/Jos%C3%A9_Salvador_Alvarenga) |
| The ghost ship of the Arctic (*Baychimo*) | [Wikipedia](https://en.wikipedia.org/wiki/SS_Baychimo) |
| Emergency power for 36 hours | [US rules for ships](https://www.ecfr.gov/current/title-46/chapter-I/subchapter-J/part-112) |
| Emergency beacons | [AMSA](https://beacons.amsa.gov.au/about/float-free-epirbs.asp) |
| 46,800 eggs in a week | [Fox News / AP](https://www.foxnews.com/travel/cruise-ship-food-10680-hot-dogs-just-tip-of-the-iceberg) |
| Who gets paid for saving a ship | [Cornell Law School](https://www.law.cornell.edu/background/amistad/salvage.html) |

## What is here

| Folder | What it holds |
| --- | --- |
| `stories/` | One folder per Short: script, cuts, shots and sound |
| `sets/` | Places to film in: park with the tower, scrapyard, girders, forger's desk, hotel and salon, night street, police station, Vienna, harbour, office, prison cell, typewriter, canal, meadow, basketball court, Tower Bridge, space |
| `engine/rigs.js` | The cast: Lustig, Poisson, five dealers, police, Capone, canal and bus crews, people of today, the Statue of Liberty, a pigeon and a cat |
| `engine/creatures.js` | A duck who is in most of the films, a dog, a fish, an elephant, a cloud, a raindrop and the Sun |
| `engine/props.js` | Things to hold: suitcase, cash, letters, magnifying glass, whistle and more |
| `engine/` (the rest) | Camera, lighting, film look, captions, flying paper, coins and snow |
| `tools/` | Voice, instruments and sound effects, and the frame renderer |

## Made with

[Three.js](https://threejs.org) (MIT), the [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) voice model (Apache 2.0), [phonemizer](https://www.npmjs.com/package/phonemizer) for pronunciation (Apache 2.0), and the fonts Poppins, Playfair Display and Limelight (OFL) and Special Elite (Apache 2.0). These are downloaded by `setup.sh` and are not stored in this repository.
