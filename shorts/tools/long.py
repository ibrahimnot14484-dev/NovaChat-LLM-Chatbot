"""Turn a long film's one script (stories/<film>/film.txt) into its narration and a timeline of shots.

    python tools/long.py never-landed           all chapters, four at a time
    python tools/long.py never-landed jump      just one

Writes build/<film>/voice/<chapter>.wav and .json, then build/<film>/voice.wav and timeline.json for the whole film.
The timeline holds every shot (with its words), every word and every mouth movement, in seconds.
"""
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfiltfilt

sys.path.insert(0, str(Path(__file__).parent))
import voice as V  # noqa: E402

SR = V.SR
# who: voice, speed, pitch (1.2 = a fifth of an octave up, so a boy), effect, loudness
CAST = dict(
    you=("bm_george", 1.1, 1, None, 1), officer=("bf_emma", 1.0, 1, "megaphone", 1), potts=("bm_lewis", 1.0, 1, None, 1.05),
    pottstv=("bm_lewis", 1.0, 1, "tv", 1), teacher=("bf_isabella", .95, 1, None, .95), trevor=("bm_fable", .9, 1.3, None, 1),
    nigel=("bm_daniel", .85, 1, None, .9), zara=("bf_lily", .92, 1.2, None, .95), zaraold=("bf_lily", .92, 1, None, .95), ministry=("bf_alice", .95, .96, None, 1), arthur=("bm_fable", .84, .97, "old", .95),
    tannoy=("bf_emma", .98, 1, "tv", .85), news=("bf_alice", 1.0, 1, None, 1), boss=("bm_lewis", .98, 1, None, 1.05), fisher=("bm_fable", .9, .92, "tv", 1),
    desk=("bf_isabella", 1.0, 1, None, .95), mum=("bf_emma", .88, .94, None, 1), prof=("bm_fable", .95, 1, None, 1))
CUT = .07  # a cut lands just before the word


def tokens(raw):
    """One script line -> speaker, words and, after each word, the pauses and cuts that follow it."""
    who, new = "you", True
    if raw.startswith("+"):
        new, raw = False, raw[1:].strip()
    if m := re.match(r"@(\w+)\s+", raw):
        who, raw = m[1], raw[m.end():]
    words, before = [], ["|"] if new else []
    after = [before]
    for t in re.findall(r"\{[^}]*\}\S*|\S+", raw):
        if t == "|" or re.fullmatch(r"~[\d.]+", t):
            after[-1].append(t if t == "|" else float(t[1:]))
        else:
            words.append(t)
            after.append([])
    return who, words, after


def effect(w, name):
    if name in ("megaphone", "tv"):
        lo, hi = (550, 3600) if name == "megaphone" else (320, 5200)
        w = sosfiltfilt(butter(3, [lo, hi], "band", fs=SR, output="sos"), w)
        w = np.tanh(w * (7 if name == "megaphone" else 3.5))
        if name == "megaphone":  # one short slap off the houses below
            w = np.concatenate([w, np.zeros(SR // 3)])
            w[SR // 9:] += .22 * w[:-(SR // 9)]
    if name == "old":  # a little warmth and a small room
        w = sosfiltfilt(butter(2, 5200, fs=SR, output="sos"), w)
        w = np.concatenate([w, np.zeros(SR // 3)])
        for d, a in ((.031, .2), (.047, .16), (.083, .1)):
            k = int(d * SR)
            w[k:] += a * w[:-k]
    return w


def chapter(film, name, lines):
    import onnx
    import onnxruntime as ort
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 1
    model = onnx.load(V.ROOT / "models/kokoro.onnx")
    model.graph.output.append(onnx.helper.make_tensor_value_info(V.DURATIONS, 1, None))
    kokoro = ort.InferenceSession(model.SerializeToString(), opt)
    audio, t0, shots, words = [], 0, [], []

    def rest(seconds):
        nonlocal t0
        audio.append(np.zeros(int(seconds * SR)))
        t0 += int(seconds * SR)

    rest(.25)
    for raw in lines:
        who, said, after = tokens(raw)
        voice, speed, pitch, fx, gain = CAST[who]
        toks = V.parse(" ".join(said))
        assert len(toks) == len(said), raw
        V.add_phonemes(toks)
        ps = ""
        for t in toks:
            ps += " " if ps else ""
            t["span"] = (len(ps), len(ps) + len(t["ph"]))
            ps += t["ph"] + t["end"]
        bad = {c for c in ps if c not in V.VOCAB}
        assert not bad, f"No voice symbol for {bad} in: {ps}"
        ids = [0] + [V.VOCAB[c] for c in ps] + [0]
        style = np.fromfile(V.ROOT / f"models/voices/{voice}.bin", np.float32).reshape(-1, 1, 256)
        wav, dur = kokoro.run(["waveform", V.DURATIONS], dict(
            input_ids=np.array([ids], np.int64), style=style[len(ids) - 2], speed=np.array([speed / pitch], np.float32)))
        wav, dur = wav.flatten().astype(float), dur.flatten()
        if pitch != 1:
            wav = resample_poly(wav, 100, int(round(pitch * 100)))
        edge = np.concatenate([[0], np.cumsum(dur)]) * len(wav) / dur.sum()
        loud = np.where(np.abs(wav) > .012)[0]
        lo, hi = max(0, loud[0] - 480), min(len(wav), loud[-1] + 1200)
        w = wav[lo:hi].copy()
        w[:120] *= np.linspace(0, 1, 120)
        w[-600:] *= np.linspace(1, 0, 600)
        edge = np.clip(edge - lo, 0, len(w))
        level = np.sqrt((w[np.abs(w) > .02] ** 2).mean())
        w *= .13 * gain / level
        # where to open the line for a pause: the quietest spot between the two words
        gaps = []
        for i, (a, b) in enumerate(zip(toks, toks[1:])):
            s = sum(x for x in after[i + 1] if x != "|")
            if s:
                x, y = int(edge[a["span"][1]]), int(edge[b["span"][0] + 1])
                x, y = max(0, x - 600), max(y + 240, x + 480)
                env = np.convolve(np.abs(w[x:y]), np.ones(240) / 240, "same")
                gaps.append((x + int(env.argmin()), int(s * SR)))

        def at(i):
            e = edge[i]
            return (t0 + e + sum(n for c, n in gaps if e > c)) / SR

        line = []
        for t in toks:
            a, b = t["span"]
            line.append(dict(w=t["show"], s=round(at(a + 1), 3), e=round(at(b + 1), 3), who=who,
                             ph=[[ps[i], round(at(i + 1), 3), round(at(i + 2), 3)] for i in range(a, b) if ps[i] not in "ˈˌː "]))
        for i, marks in enumerate(after):  # cuts
            t = line[i - 1]["e"] if i else None
            for k, m in enumerate(marks):
                if m != "|":
                    t = (t or 0) + m
                    continue
                last = all(x == "|" for x in marks[k:])
                at_word = line[i]["s"] - CUT if i < len(line) and last else None
                shots.append(dict(t=at_word if at_word is not None else t))
        words += line
        pieces, prev = [], 0
        for c, n in gaps:
            pieces += [w[prev:c], np.zeros(n)]
            prev = c
        w = np.concatenate(pieces + [w[prev:]])
        size = len(w)
        w = effect(w, fx)
        if fx:
            w *= .13 * gain / np.sqrt((w[np.abs(w) > .02] ** 2).mean())
        audio.append((t0, w))
        t0 += size
        tail = sum(x for x in after[-1] if x != "|")
        audio.append(np.zeros(int(tail * SR)))
        t0 += int(tail * SR)
    out = np.zeros(t0 + SR)
    for a in audio:
        if isinstance(a, tuple):
            out[a[0]:a[0] + len(a[1])] += a[1][:len(out) - a[0]]
    out = out[:t0]
    shots[0]["t"] = 0
    for s, n in zip(shots, shots[1:] + [dict(t=t0 / SR)]):
        s["t"], s["end"] = round(s["t"], 3), round(n["t"], 3)
        s["text"] = " ".join(w["w"] for w in words if s["t"] - .001 <= w["s"] < n["t"] - .001)
    d = V.ROOT / "build" / film / "voice"
    d.mkdir(parents=True, exist_ok=True)
    wavfile.write(d / f"{name}.wav", SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
    (d / f"{name}.json").write_text(json.dumps(dict(duration=t0 / SR, shots=shots, words=words), ensure_ascii=False))
    return f"{name:10s} {t0 / SR:6.1f}s  {len(shots):3d} shots  {len(words):4d} words"


def main(film, only=None):
    chapters, name = {}, None
    for raw in (V.ROOT / "stories" / film / "film.txt").read_text().splitlines():
        if raw.startswith("== "):
            chapters[name := raw[3:].strip()] = []
        elif raw.strip() and not raw.startswith("#"):
            chapters[name].append(raw)
    todo = {n: l for n, l in chapters.items() if not only or n == only}
    with ProcessPoolExecutor(4) as pool:
        for r in pool.map(chapter, [film] * len(todo), todo, todo.values()):
            print(r, flush=True)
    d = V.ROOT / "build" / film
    t, whole, audio = 0, dict(chapters=[], shots=[], words=[]), []
    for n in chapters:
        c = json.loads((d / f"voice/{n}.json").read_text())
        audio.append(wavfile.read(d / f"voice/{n}.wav")[1])
        whole["chapters"].append(dict(id=n, t=round(t, 3), end=round(t + c["duration"], 3)))
        for i, s in enumerate(c["shots"]):
            whole["shots"].append(dict(ch=n, i=i, t=round(s["t"] + t, 3), end=round(s["end"] + t, 3), text=s["text"]))
        for w in c["words"]:
            whole["words"].append(dict(w, s=round(w["s"] + t, 3), e=round(w["e"] + t, 3), ph=[[p, round(a + t, 3), round(b + t, 3)] for p, a, b in w["ph"]]))
        t += len(audio[-1]) / SR
    whole["duration"] = round(t, 3)
    wavfile.write(d / "voice.wav", SR, np.concatenate(audio))
    (d / "timeline.json").write_text(json.dumps(whole, ensure_ascii=False))
    lens = np.array([s["end"] - s["t"] for s in whole["shots"]])
    print(f"Film {int(t // 60)}:{t % 60:04.1f}, {len(lens)} shots, middle length {np.median(lens):.2f}s, longest {lens.max():.1f}s, shortest {lens.min():.2f}s")


if __name__ == "__main__":
    main(*sys.argv[1:])
