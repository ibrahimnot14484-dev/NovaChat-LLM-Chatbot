#!/usr/bin/env python3
"""Turn a stream / VOD / video link into vertical, captioned clips.

    python clipper.py "https://www.youtube.com/watch?v=..." --clips 5
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from dataclasses import asdict, dataclass
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
W, H = 1080, 1920
CAM_H = 768            # height of the facecam panel in the split layout
HOP = 0.5              # seconds per loudness sample
PAD = 6.0              # extra footage around a moment, so cuts can snap to speech
WHISPER_MODEL = "small"


@dataclass
class Word:
    start: float
    end: float
    text: str


@dataclass
class Clip:
    file: str
    source_start: float
    duration: float
    score: float
    layout: str
    transcript: str


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(f"{cmd[0]} failed:\n{p.stderr[-1500:]}")
    return p.stdout


def probe(path):
    data = json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams",
                           "-of", "json", path]))
    video = next((s for s in data["streams"] if s["codec_type"] == "video"), None)
    has_audio = any(s["codec_type"] == "audio" for s in data["streams"])
    return float(data["format"]["duration"]), video, has_audio


# ---------------------------------------------------------------- source

class LocalSource:
    def __init__(self, path):
        self.path = Path(path)
        self.title, self.heatmap = self.path.stem, None
        self.duration, video, has_audio = probe(self.path)
        if not video or not has_audio:
            raise RuntimeError("The file needs both a video and an audio track.")

    def audio(self, tmp):
        return self.path

    def section(self, start, end, out):
        run(["ffmpeg", "-y", "-v", "error", "-ss", start, "-i", self.path, "-t", end - start,
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-c:a", "aac", out])
        return out


class LinkSource:
    """Downloads the audio first, then only the chosen moments in HD, so an
    eight-hour VOD does not have to be downloaded in full."""

    def __init__(self, url):
        import yt_dlp
        self.yt_dlp, self.url = yt_dlp, url
        with yt_dlp.YoutubeDL(self._opts()) as y:
            info = y.extract_info(url, download=False)
        if info.get("_type") == "playlist":
            raise RuntimeError("That link is a playlist or channel. Paste a link to one video.")
        if info.get("is_live"):
            raise RuntimeError("That stream is still live. Paste the VOD once it has ended.")
        self.title = info.get("title") or "video"
        self.duration = float(info.get("duration") or 0)
        self.heatmap = info.get("heatmap")

    @staticmethod
    def _opts(**extra):
        browser = os.environ.get("CLIPPER_BROWSER")
        if browser:
            extra["cookiesfrombrowser"] = (browser,)
        return {"quiet": True, "no_warnings": True, "noprogress": True, "noplaylist": True,
                "js_runtimes": {"deno": {}, "node": {}}, **extra}

    def _download(self, **opts):
        with self.yt_dlp.YoutubeDL(self._opts(**opts)) as y:
            y.extract_info(self.url)

    def audio(self, tmp):
        # Only loudness is measured, so a small track will do (12 hours is about 250 MB).
        self._download(format="bestaudio[abr<=70]/bestaudio/worst", outtmpl=str(Path(tmp) / "audio.%(ext)s"))
        path = next(Path(tmp).glob("audio.*"))
        self.duration = self.duration or probe(path)[0]     # some sites do not report it
        return path

    def section(self, start, end, out):
        out = Path(out)
        self._download(
            format="bv*[height<=1080]+ba/b[height<=1080]/b",
            outtmpl=str(out.with_suffix(".%(ext)s")),
            merge_output_format="mkv",
            download_ranges=self.yt_dlp.utils.download_range_func(None, [(start, end)]),
            force_keyframes_at_cuts=True,
        )
        return next(out.parent.glob(out.stem + ".*"))


def open_source(link):
    if re.match(r"https?://", link, re.I):
        return LinkSource(link)
    if Path(link).is_file():
        return LocalSource(link)
    raise RuntimeError(f"Not a web link or an existing file: {link}")


# ---------------------------------------------------------------- finding moments

def loudness(path):
    """dB level for each HOP seconds, streamed so long VODs stay out of memory."""
    rate = 8000
    size = int(rate * HOP) * 2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1",
                          "-ar", str(rate), "-f", "s16le", "-"], stdout=subprocess.PIPE)
    levels = []
    while len(chunk := p.stdout.read(size)) == size:
        x = np.frombuffer(chunk, np.int16).astype(np.float32) / 32768
        levels.append(10 * np.log10(np.mean(x * x) + 1e-7))
    if p.wait():
        raise RuntimeError("Could not read the audio track.")
    return np.array(levels)


def excitement(levels, heatmap=None):
    """0..1 curve: sudden loudness above what is normal for that part of the
    stream, blended with YouTube's 'most replayed' graph when there is one."""
    n = len(levels)
    if not n:
        raise RuntimeError("The audio track is empty.")
    half = int(60 / HOP)
    step = int(5 / HOP)
    centers = np.arange(0, n, step)
    base = np.interp(np.arange(n), centers,
                     [np.median(levels[max(0, c - half):c + half]) for c in centers])
    jump = np.clip(levels - np.maximum(base, -50), 0, 20)
    k = int(3 / HOP)
    curve = np.convolve(jump, np.ones(k) / k, mode="same")
    curve = curve / (np.percentile(curve, 99.5) + 1e-6)
    curve = np.clip(curve, 0, 1)
    if heatmap:
        t = np.arange(n) * HOP
        mid = [(h["start_time"] + h["end_time"]) / 2 for h in heatmap]
        heat = np.interp(t, mid, [h["value"] for h in heatmap])
        # The opening is always "replayed" because everyone starts there.
        heat[t < min(30, n * HOP * 0.05)] = 0
        curve = 0.45 * curve + 0.55 * heat / (heat.max() + 1e-6)
    return curve


def pick_moments(curve, duration, count, length):
    """Best non-overlapping windows. The peak sits late in the clip, so the
    viewer gets the build-up before the reaction."""
    if duration <= length * 1.3:
        return [(0.0, duration, float(curve.max()))]
    left, moments = curve.copy(), []
    while len(moments) < count:
        i = int(left.argmax())
        if left[i] <= 0.05:
            break
        start = min(max(0.0, i * HOP - length * 0.65), duration - length)
        moments.append((start, start + length, float(left[i])))
        gap = int(length / HOP)
        left[max(0, i - gap):i + gap] = 0
    return moments


# ---------------------------------------------------------------- captions

_models = {}


def transcribe(path, model_name):
    """Returns a list of phrases, each a list of Word."""
    from faster_whisper import WhisperModel
    if model_name not in _models:
        _models[model_name] = WhisperModel(model_name, device="auto", compute_type="int8")
    # Decode with ffmpeg: faster-whisper's own decoder breaks with newer PyAV releases.
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", "16000",
                        "-f", "s16le", "-"], capture_output=True)
    if p.returncode:
        raise RuntimeError("Could not read the audio for captions.")
    audio = np.frombuffer(p.stdout, np.int16).astype(np.float32) / 32768
    segments, _ = _models[model_name].transcribe(audio, word_timestamps=True, vad_filter=True)
    phrases = []
    for s in segments:
        words = [Word(w.start, w.end, w.word.strip()) for w in s.words or [] if w.word.strip()]
        if words:
            phrases.append(words)
    return phrases


def snap(start, end, phrases, total):
    """Move the cut points so the clip does not begin or end mid-sentence."""
    starts = [p[0].start for p in phrases if abs(p[0].start - start) <= PAD]
    if starts:
        start = max(0.0, min(starts, key=lambda s: abs(s - start)) - 0.15)
    ends = [p[-1].end for p in phrases if abs(p[-1].end - end) <= PAD]
    if ends:
        end = min(ends, key=lambda e: abs(e - end)) + 0.4
    return start, min(end, total)


def ass_time(t):
    cs = max(0, round(t * 100))
    return f"{cs // 360000}:{cs // 6000 % 60:02}:{cs // 100 % 60:02}.{cs % 100:02}"


def ass_escape(text):
    return re.sub(r"\s+", " ", text.replace("\\", "/").replace("{", "(").replace("}", ")")).strip()


def groups(words, max_words=3, max_chars=16):
    """Split into the 1-3 word bursts used by short-form captions."""
    out = []
    for w in words:
        cur = out[-1] if out else None
        if (cur and len(cur) < max_words and w.start - cur[-1].end < 0.6
                and not re.search(r"[.!?]$", cur[-1].text)
                and sum(len(x.text) + 1 for x in cur) + len(w.text) <= max_chars):
            cur.append(w)
        else:
            out.append([w])
    return out


def build_ass(words, duration, layout, headline):
    y = CAM_H if layout == "split" else 1330
    head_y = CAM_H + 130 if layout == "split" else 170     # never on top of the webcam
    lines = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}",
        "WrapStyle: 0", "ScaledBorderAndShadow: yes", "", "[V4+ Styles]",
        "Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,"
        "Outline,Shadow,Alignment,MarginL,MarginR,MarginV",
        "Style: Cap,Anton,112,&H00FFFFFF,&H00000000,&H80000000,0,1,9,3,5,70,70,0",
        "Style: Head,Anton,68,&H00000000,&H00FFFFFF,&H00FFFFFF,0,3,16,0,8,90,90,"
        + str(head_y),
        "", "[Events]", "Format: Layer,Start,End,Style,Text",
    ]
    if headline:
        lines.append(f"Dialogue: 1,{ass_time(0)},{ass_time(min(4, duration))},Head,"
                     f"{ass_escape(headline)}")
    bursts = groups(words)
    for gi, g in enumerate(bursts):
        until = bursts[gi + 1][0].start if gi + 1 < len(bursts) else duration
        for i, w in enumerate(g):
            end = g[i + 1].start if i + 1 < len(g) else min(w.end + 0.5, until)
            if end <= w.start:
                continue
            text = " ".join(
                (r"{\c&H00F0FF&\fscx108\fscy108}" + ass_escape(x.text).upper() + r"{\r}")
                if x is w else ass_escape(x.text).upper() for x in g)
            lines.append(f"Dialogue: 0,{ass_time(w.start)},{ass_time(end)},Cap,"
                         rf"{{\pos({W // 2},{y})}}{text}")
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------- framing

def find_face(path, samples=24):
    """Median box (x, y, w, h) of a face that stays in one place, else None."""
    import cv2
    detector = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    cap = cv2.VideoCapture(str(path))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    every = max(1, total // samples)
    boxes, seen, i = [], 0, 0
    while cap.grab():
        if i % every == 0:
            ok, frame = cap.retrieve()
            if ok:
                seen += 1
                scale = min(1.0, 720 / min(frame.shape[:2]))   # plenty for a webcam, far faster
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                gray = cv2.equalizeHist(cv2.resize(gray, None, fx=scale, fy=scale,
                                                   interpolation=cv2.INTER_AREA))
                smallest = max(30, gray.shape[0] // 18)
                for b in detector.detectMultiScale(gray, 1.1, 7, minSize=(smallest, smallest)):
                    boxes.append((seen, *(v / scale for v in b)))
        i += 1
    cap.release()
    if not boxes:
        return None
    b = np.array(boxes, float)
    center = b[:, 1:3] + b[:, 3:5] / 2
    best = None
    for j in range(len(b)):
        near = np.linalg.norm(center - center[j], axis=1) < b[j, 3] * 0.9
        hits = len(set(b[near, 0]))
        if best is None or hits > best[0]:
            best = (hits, near)
    # Random false hits do not repeat in the same spot; a webcam does.
    if best[0] < max(2, seen * 0.35):
        return None
    return tuple(np.median(b[best[1], 1:], axis=0))


def choose_layout(face, vw, vh):
    if vw / vh <= 0.7:
        return "vertical"
    if face is None:
        return "fit"
    x, y, w, h = face
    cx, cy = (x + w / 2) / vw, (y + h / 2) / vh
    off_center = abs(cx - 0.5) > 0.18 or abs(cy - 0.5) > 0.25
    return "split" if h / vh < 0.25 and off_center else "face"


def video_filter(layout, face, vw, vh):
    even = lambda v: int(v) // 2 * 2
    if layout == "split":
        x, y, w, h = face
        cw = min(w * 2.9, vw)
        ch = cw * CAM_H / W
        cx = min(max(0, x + w / 2 - cw / 2), vw - cw)
        cy = min(max(0, y + h * 0.55 - ch / 2), vh - ch)
        return (f"[0:v]split[a][b];"
                f"[a]crop={even(cw)}:{even(ch)}:{even(cx)}:{even(cy)},"
                f"scale={W}:{CAM_H}:flags=lanczos,setsar=1[cam];"
                f"[b]scale={W}:{H - CAM_H}:force_original_aspect_ratio=increase:flags=lanczos,"
                f"crop={W}:{H - CAM_H},setsar=1[game];[cam][game]vstack")
    if layout == "face":
        cw = min(vh * W / H, vw)
        cx = min(max(0, face[0] + face[2] / 2 - cw / 2), vw - cw)
        return f"[0:v]crop={even(cw)}:{even(vh)}:{even(cx)}:0,scale={W}:{H}:flags=lanczos,setsar=1"
    if layout == "vertical":
        return (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,"
                f"crop={W}:{H},setsar=1")
    return (f"[0:v]split[a][b];[a]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,"
            f"crop={W // 4}:{H // 4},boxblur=12:2,eq=brightness=-0.12,scale={W}:{H},setsar=1[bg];"
            f"[b]scale={W}:-2:flags=lanczos,setsar=1[fg];[bg][fg]overlay=0:(H-h)/2")


def render(src, start, end, layout, face, size, ass_text, out, tmp):
    (Path(tmp) / "captions.ass").write_text(ass_text, encoding="utf-8")
    shutil.copy(HERE / "fonts" / "Anton-Regular.ttf", tmp)
    graph = video_filter(layout, face, *size) + ",ass=captions.ass:fontsdir=.[v]"
    # Run inside tmp: filter paths then need no escaping (Windows drive letters).
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", f"{start:.3f}", "-i", str(Path(src).resolve()),
           "-t", f"{end - start:.3f}", "-filter_complex", graph, "-map", "[v]", "-map", "0:a:0",
           "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
           "-c:v", "libx264", "-preset", "fast", "-crf", "20",
           "-maxrate", "14M", "-bufsize", "28M", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(Path(out).resolve())]
    p = subprocess.run(cmd, cwd=tmp, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(f"Rendering failed:\n{p.stderr[-1500:]}")


# ---------------------------------------------------------------- pipeline

def make_clips(link, out_dir, count=3, length=30, headline="", captions=True,
               model=WHISPER_MODEL, layout="auto", progress=print):
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            raise RuntimeError(f"{tool} is not installed. See README.md.")
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    clips = []
    with tempfile.TemporaryDirectory() as tmp:
        progress("Opening the video")
        source = open_source(link)
        progress("Listening for the best moments")
        curve = excitement(loudness(source.audio(tmp)), source.heatmap)
        moments = pick_moments(curve, source.duration, count, length)
        if not moments:
            raise RuntimeError("No stand-out moments found in this video.")
        for n, (start, end, score) in enumerate(moments, 1):
            label = f"Clip {n} of {len(moments)}"
            progress(f"{label}: getting the footage")
            s0, s1 = max(0, start - PAD), min(source.duration, end + PAD)
            part = source.section(s0, s1, Path(tmp) / f"part{n}.mkv")
            total, video, _ = probe(part)
            a, b = start - s0, min(end - s0, total)
            phrases = []
            if captions:
                progress(f"{label}: writing captions")
                phrases = transcribe(part, model)
                a, b = snap(a, b, phrases, total)
            words = [Word(max(0, w.start - a), min(b, w.end) - a, w.text)
                     for p in phrases for w in p if w.end > a and w.start < b]
            progress(f"{label}: framing and rendering")
            size = int(video["width"]), int(video["height"])
            face = find_face(part)
            use = choose_layout(face, *size) if layout == "auto" else layout
            if use in ("split", "face") and face is None:
                use = "fit"
            out = out_dir / f"clip_{n:02}.mp4"
            render(part, a, b, use, face, size, build_ass(words, b - a, use, headline), out, tmp)
            clips.append(Clip(out.name, round(s0 + a, 1), round(b - a, 1), round(score, 2), use,
                              " ".join(w.text for w in words)))
            Path(part).unlink()
    (out_dir / "clips.json").write_text(
        json.dumps({"title": source.title, "link": link, "clips": [asdict(c) for c in clips]},
                   indent=2, ensure_ascii=False), encoding="utf-8")
    return clips


def main():
    ap = argparse.ArgumentParser(description="Make vertical captioned clips from a video link.")
    ap.add_argument("link", help="YouTube, Twitch or Kick link, or a video file")
    ap.add_argument("-n", "--clips", type=int, default=3)
    ap.add_argument("-l", "--length", type=int, default=30, help="target seconds per clip")
    ap.add_argument("-t", "--headline", default="", help="text shown at the top for 4 seconds")
    ap.add_argument("-o", "--out", default=str(HERE / "output" / "cli"))
    ap.add_argument("--layout", default="auto", choices=["auto", "split", "face", "fit"])
    ap.add_argument("--model", default=WHISPER_MODEL, help="Whisper size: tiny, base, small, medium")
    ap.add_argument("--no-captions", action="store_true")
    a = ap.parse_args()
    if a.clips < 1 or not 10 <= a.length <= 90:
        ap.error("--clips must be at least 1 and --length between 10 and 90")
    try:
        clips = make_clips(a.link, a.out, a.clips, a.length, a.headline, not a.no_captions,
                           a.model, a.layout)
    except Exception as e:
        sys.exit(f"Error: {e}")
    for c in clips:
        print(f"{Path(a.out) / c.file}  {c.duration}s from {c.source_start}s  [{c.layout}]")


if __name__ == "__main__":
    main()
