# Stream Clipper

Paste a link to a stream, VOD or video and get vertical (1080x1920) clips with
word-by-word captions, ready for Shorts, TikTok or Reels.

There are four versions:

- **Website** (`web/`): nothing to install, runs in the browser, takes a video file.
  `node build-lib.mjs` in that folder fetches its libraries and models into `web/lib/`;
  the folder can then be served by any static host. Tests: `node --test`.
- **Android app** (`android/`): takes a link or a video on the phone, and does everything
  on the phone. Android 10 or newer. To build: `node build-lib.mjs` in `web/`, put the
  [yt-dlp](https://github.com/yt-dlp/yt-dlp/releases) file at
  `android/app/src/main/res/raw/ytdlp`, then `gradle assembleRelease` in `android/`.
  It includes [youtubedl-android](https://github.com/JunkFood02/youtubedl-android) (GPL-3.0),
  so anyone you give the app to must be able to get its source code under that licence.
- **Link version** (`clipper.ipynb`): nothing to install, runs on Google Colab, takes a link.
  It is pinned to one commit in its `VERSION` line, so update that after changing the code.
- **Local app** (this folder): takes a link. The rest of this page is about it.

## Install

You need Python 3.10+ and [ffmpeg](https://ffmpeg.org/download.html).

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
