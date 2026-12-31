# Shorts

Makes vertical 3D cartoon Shorts from code. A script goes in; a finished 1080×1920 video comes out, with voice, captions, music and sound effects. Every set, character, tune and sound here is original and written in code, so there is no footage, stock music or generated imagery to license.

This folder stands on its own and does not touch the chatbot.

## Build the Eiffel Tower Short

```bash
cd shorts
bash setup.sh               # once: packages, browser and voice model
bash make.sh eiffel-tower   # writes out/eiffel-tower.mp4
```

You need Node, Python 3 and ffmpeg (on Windows, run it inside WSL). `setup.sh` fetches everything else, including Chromium, which draws the frames.

A full build takes about 40 minutes on a 4-core machine without a graphics card. For a quick look, `bash make.sh eiffel-tower 540` makes a smaller draft. If a build is stopped, run it again and it carries on where it left off.

## Make a new Short

1. Copy `stories/eiffel-tower` to `stories/your-story`.
2. **`script.txt`**: write the narration. The top of the file explains how to mark captions, key words, pauses and tricky names.
3. **`cuts.json`**: say which spoken word each shot starts on, as `"shot name": [line, word, seconds to add]`. Lines and words count from 0.
4. **`shots.js`**: write one function per shot. It picks a set, places the characters and moves the camera.
5. **`sound.py`**: write the music and effects, timed to the words and cuts.
6. Run `bash make.sh your-story`.

Captions, lip movement and cuts all follow the voice, so changing a line of the script moves everything else with it.

To check single moments without a full build, name a shot and how far through it to look, from 0 to 1:

```bash
node tools/render.cjs eiffel-tower build/stills 540 "sold:.1,.9 run:.5"
```

## What is here

| Folder | What it holds |
| --- | --- |
| `stories/` | One folder per Short: script, cuts, shots and sound |
| `sets/` | Places to film in: park with the tower, scrapyard, girders, forger's desk, hotel and salon, night street, police station, Vienna, harbour, office, prison cell, typewriter |
| `engine/rigs.js` | The cast: Lustig, Poisson, five dealers, police, Capone, the Statue of Liberty, a pigeon and a cat |
| `engine/props.js` | Things to hold: suitcase, cash, letters, magnifying glass, whistle and more |
| `engine/` (the rest) | Camera, lighting, film look, captions, flying paper, coins and snow |
| `tools/` | Voice, instruments and sound effects, and the frame renderer |

## Made with

[Three.js](https://threejs.org) (MIT), the [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) voice model (Apache 2.0), [phonemizer](https://www.npmjs.com/package/phonemizer) for pronunciation (Apache 2.0), and the fonts Poppins, Playfair Display and Limelight (OFL) and Special Elite (Apache 2.0). These are downloaded by `setup.sh` and are not stored in this repository.
