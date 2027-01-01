# Stream Clipper

Paste a link to a stream, VOD or video and get vertical (1080x1920) clips with
word-by-word captions, ready for Shorts, TikTok or Reels.

There are four versions:

- **Website** (`web/`): nothing to install, runs in the browser, takes a video file.
  `node build-lib.mjs` in that folder fetches its libraries and models into `web/lib/`;
  the folder can then be served by any static host. Tests: `node --test`.
- **Android app** (`android/`): takes a link or a video on the phone, and does everything
  on the phone. Android 10 or newer. See [Android app](#android-app).
- **Link version** (`clipper.ipynb`): nothing to install, runs on Google Colab, takes a link.
  It is pinned to one commit in its `VERSION` line, so update that after changing the code.
- **Local app** (this folder): takes a link. See [Install](#install) and below.

## Android app

To build it, run `gradle assembleRelease` in `android/` with JDK 21 and the Android SDK. It also
needs Python 3, clang, lld, readelf and xz 5.4 or newer. The build downloads the two parts that
are too big for this repository and checks them.
`gradle :core:test` runs the tests. Some need `ffmpeg` on the computer and are skipped without it.

- `core/` decides everything and has no Android in it: which moments to use, where the cuts
  go, how the camera moves, what the captions say and when.
- `app/` does the work on the phone. The phone's video chip decodes, a small OpenGL program
  draws, and the chip encodes. If that fails, it tries a smaller picture, then ffmpeg.

It makes a clip like this:

1. Reads the video's details and its "most replayed" graph. Where the graph is too coarse it
   listens to those parts, and without a graph it listens to the whole video.
2. Downloads only the seconds it needs.
3. Writes the captions with a speech model that runs on the phone, then corrects names with
   the help of the video's title, tags and description. The model skips sentences in long
   sound, so it gets short pieces and a second try where words seem to be missing.
4. Cuts silent gaps, and starts and ends between sentences.
5. Looks for faces and people five times a second and follows them. A webcam in a corner goes
   on top with the game below. The captions go where they do not hide the face.
6. Draws the clip, evens out the volume and keeps what is needed for later changes.

The captions are English only. Nothing is sent anywhere except to the site the video comes
from, GitHub (the speech model and updates of the downloader) and Google, if you sign in.

Parts by others, with their licences:

| Part | Used for | Licence |
|---|---|---|
| [youtubedl-android](https://github.com/JunkFood02/youtubedl-android), with yt-dlp and ffmpeg | downloading and cutting | GPL-3.0 |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | running the speech model | Apache-2.0 |
| [Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v2) by NVIDIA | speech to text | CC-BY-4.0 |
| [ONNX Runtime](https://github.com/microsoft/onnxruntime) | running the two models below | MIT |
| [YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet) | finding faces | MIT |
| [YOLOX](https://github.com/Megvii-BaseDetection/YOLOX) nano | finding people | Apache-2.0 |

Because of the GPL-3.0 part, anyone you give the app to must be able to get its source code
under that licence. The engine of ONNX Runtime is 1.28.2 as sherpa-onnx builds it, and the Java
half is 1.23.2. That is on purpose: 1.32.0 from Microsoft contains a part for Android that
reports usage to Microsoft, and these two do not.

To keep the app small, `tools/slim.py` runs while the app is built. It takes the published
ffmpeg, Python and yt-dlp, replaces the codecs that the app never uses with empty stand-ins, and
packs the rest into two archives that the app unpacks the first time it starts. Everything that
is kept is unchanged. `tools/small_model.py` halved the size of the YOLOX model.

The speech model is NVIDIA's with its numbers rounded. `tools/small_reader.py` does that: it keeps
only the digits that matter for reading speech, which makes it 191 MB to download instead of 482,
and the app turns it back into the form the speech engine knows. Build with
`-Preader=<the file it wrote>` to put the model into the app. Without that, the app downloads the
482 MB one the first time it writes captions.

## Install

This is for the local app. You need Python 3.10+ and [ffmpeg](https://ffmpeg.org/download.html).

```bash
cd clipper
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Use

Web page: `python app.py`, then open http://127.0.0.1:5050

Command line:

```bash
python clipper.py "https://www.youtube.com/watch?v=..." --clips 5 --length 30 --headline "He really said this live"
```

Clips are saved in `output/`. The first run downloads the Whisper speech model (about 500 MB).

## How it works

1. Downloads only the audio, so long VODs stay quick.
2. Looks for sudden loud reactions compared with that part of the stream, plus
   YouTube's "most replayed" graph when the video has one.
3. Downloads just those moments in HD and moves the cuts to sentence boundaries.
4. Finds the streamer's face. Small webcam: webcam on top, gameplay below.
   Large face: crop around it. No face: full frame on a blurred background.
5. Adds captions and the headline, and evens out the volume.

It picks moments by sound and replays, not by understanding the joke, so make more
clips than you need and keep the best. If the framing is wrong, use
`--layout split|face|fit`.

If YouTube stops working, run `pip install -U "yt-dlp[default,curl-cffi]"`.

If YouTube says "confirm you're not a bot", sign in to YouTube in your browser and
set `CLIPPER_BROWSER` to `chrome`, `firefox`, `edge` or `safari` before starting
(`export CLIPPER_BROWSER=chrome`, or `set CLIPPER_BROWSER=chrome` on Windows). The
downloader then uses that login, so leave it unset unless you need it.

Only post clips of streams you own or have permission to use. Many streamers
allow clipping, but rules differ and copyright claims are common.

`fonts/Anton-Regular.ttf` is under the SIL Open Font License (`fonts/OFL.txt`).
