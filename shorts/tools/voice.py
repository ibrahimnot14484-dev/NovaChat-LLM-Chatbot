"""Turn a story's script.txt into narration plus exact timings.

    python tools/voice.py stories/eiffel-tower build/eiffel-tower

Writes voice.wav and voice.json (words, captions and phonemes with start/end
times). The timings come from the voice model itself, so captions, lip movement
and scene cuts all follow the narration when the script changes.
"""
import json
import re
import subprocess
import sys
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
# Kokoro's phoneme ids (the ones English needs)
VOCAB = {
    ";": 1, ":": 2, ",": 3, ".": 4, "!": 5, "?": 6, "—": 9, "…": 10, '"': 11, " ": 16, "\u0303": 17,
    "A": 24, "I": 25, "O": 31, "W": 39, "Y": 41, "ᵊ": 42, "a": 43, "b": 44, "c": 45, "d": 46, "e": 47,
    "f": 48, "h": 50, "i": 51, "j": 52, "k": 53, "l": 54, "m": 55, "n": 56, "o": 57, "p": 58, "q": 59,
    "r": 60, "s": 61, "t": 62, "u": 63, "v": 64, "w": 65, "x": 66, "y": 67, "z": 68, "ɑ": 69, "ɐ": 70,
    "ɒ": 71, "æ": 72, "ɔ": 76, "ð": 81, "ʤ": 82, "ə": 83, "ɚ": 85, "ɛ": 86, "ɜ": 87, "ɡ": 92, "ɪ": 102,
    "ŋ": 112, "θ": 119, "ɹ": 123, "ɾ": 125, "ʃ": 131, "ʧ": 133, "ʊ": 135, "ʌ": 138, "ʒ": 147, "ʔ": 148,
    "ˈ": 156, "ˌ": 157, "ː": 158, "ᵻ": 177,
}
SWAPS = [("n̩", "ᵊn"), ("l̩", "ᵊl"), ("r", "ɹ"), ("ɚ", "əɹ"), ("dʒ", "ʤ"), ("tʃ", "ʧ"), ("eɪ", "A"),
         ("aɪ", "I"), ("oʊ", "O"), ("aʊ", "W"), ("ɔɪ", "Y"), ("ʲ", "")]
DURATIONS = "/encoder/Clip_output_0"  # the model's own frame count per phoneme
PUNCT = ".,!?:;"
WEAK = {"a": "ɐ", "an": "ən", "and": "ænd", "for": "fəɹ", "of": "ʌv", "the": "ðə", "to": "tə", "was": "wʌz"}


def phonemes(texts):
    raw = subprocess.check_output(["node", str(ROOT / "tools/phonemes.cjs"), json.dumps(texts)], cwd=ROOT)
    out = []
    for p in json.loads(raw):
        for a, b in SWAPS:
            p = p.replace(a, b)
        out.append(p.strip())
    return out


def parse(line):
    """One script line -> tokens: dicts with show/say/ipa/hi/new/pause."""
    toks, new = [], True
    for t in re.findall(r"\{[^}]*\}\S*|\S+", line):
        if t == "/":
            new = True
        elif t.startswith("~"):
            toks[-1]["pause"] = float(t[1:])
        else:
            m = re.match(r"\{([^|]*)\|([^}]*)\}(.*)", t)
            show, say = (m[1] + m[3], m[2] + m[3]) if m else (t, t)
            hi = "*" in show
            show, say = show.replace("*", ""), say.replace("*", "")
            end = "".join(c for c in say if c in PUNCT)
            say = say.strip(PUNCT)
            toks.append(dict(show=show, hi=hi, new=new, end=end, pause=0.0,
                             ipa=say[1:] if say.startswith("=") else None,
                             say=show.strip(PUNCT) if say.startswith("=") else say))
            new = False
    return toks


def unmerge(got, alone):
    """espeak runs small words together ("for a" -> "fəɹə"). Match its output back to the words."""
    def like(a, b):
        a, b = (x.replace("ˈ", "").replace("ɐ", "ə") for x in (a, b))
        return SequenceMatcher(None, a, b).ratio()

    best = {(0, 0): (0.0, [])}  # (outputs used, words used) -> score, phonemes per word
    for i, g in enumerate(got):
        for j in range(len(alone)):
            if (i, j) not in best:
                continue
            score, sofar = best[i, j]
            for n in (1, 2, 3):
                if j + n > len(alone):
                    break
                part = alone[j:j + n]
                sc = score + like(g, "".join(part)) * n
                cut, rest = [], g
                for k in range(n - 1, 0, -1):  # peel the later words off the end
                    m = len(part[k].replace("ˈ", ""))
                    cut.insert(0, rest[-m:])
                    rest = rest[:-m]
                if rest and sc > best.get((i + 1, j + n), (-1,))[0]:
                    best[i + 1, j + n] = (sc, sofar + [rest] + cut)
    return best[len(got), len(alone)][1]


def add_phonemes(toks):
    """Phonemise clause by clause (so "the Eiffel" is said right), then split back into words."""
    runs, run = [], []
    for t in toks:
        run.append(t)
        if t["end"]:
            runs.append(run)
            run = []
    if run:
        runs.append(run)
    for r in runs:
        words = [(t, w) for t in r for w in t["say"].split()]
        got = phonemes([" ".join(w for _, w in words)])[0].split()
        if len(got) != len(words):
            alone = phonemes([w for _, w in words])
            got = unmerge(got, [WEAK.get(w.lower(), p) for (_, w), p in zip(words, alone)])
        for t in r:
            t["ph"] = []
        for (t, _), g in zip(words, got):
            t["ph"].append(g)
        for t in r:
            t["ph"] = t["ipa"] if t["ipa"] else " ".join(t["ph"])


def main(story, out):
    story, out = Path(story), Path(out)
    out.mkdir(parents=True, exist_ok=True)
    text = (story / "script.txt").read_text()
    opt = dict(re.findall(r"^#\s*(voice|speed):\s*(\S+)", text, re.M))
    voice, speed = opt.get("voice", "bm_george"), float(opt.get("speed", 1.18))

    model = onnx.load(ROOT / "models/kokoro.onnx")
    model.graph.output.append(onnx.helper.make_tensor_value_info(DURATIONS, 1, None))
    kokoro = ort.InferenceSession(model.SerializeToString())
    style = np.fromfile(ROOT / f"models/voices/{voice}.bin", np.float32).reshape(-1, 1, 256)

    lead = 0.12
    audio, t0 = [np.zeros(int(lead * SR), np.float32)], int(lead * SR)
    lines, caps = [], []
    for raw in text.splitlines():
        if not raw.strip() or raw.startswith("#"):
            continue
        toks = parse(raw)
        add_phonemes(toks)
        ps = ""
        for t in toks:
            ps += " " if ps else ""
            t["span"] = (len(ps), len(ps) + len(t["ph"]))
            ps += t["ph"] + t["end"]
        bad = {c for c in ps if c not in VOCAB}
        if bad:
            raise SystemExit(f"No voice symbol for {bad} in: {ps}")
        ids = [0] + [VOCAB[c] for c in ps] + [0]
        wav, dur = kokoro.run(["waveform", DURATIONS], {
            "input_ids": np.array([ids], np.int64), "style": style[len(ids) - 2],
            "speed": np.array([speed], np.float32)})
        wav, dur = wav.flatten(), dur.flatten()
        edge = np.concatenate([[0], np.cumsum(dur)]) * len(wav) / dur.sum()  # sample index per phoneme
        loud = np.where(np.abs(wav) > 0.012)[0]
        lo, hi = max(0, loud[0] - 480), min(len(wav), loud[-1] + 1200)
        seg = wav[lo:hi].copy()
        seg[:120] *= np.linspace(0, 1, 120)
        seg[-600:] *= np.linspace(1, 0, 600)
        edge = np.clip(edge - lo, 0, len(seg))

        # pauses inside a line go in at the quietest spot between the two words
        cuts = []
        for a, b in zip(toks, toks[1:]):
            if a["pause"]:
                x, y = int(edge[a["span"][1]]), int(edge[b["span"][0] + 1])
                x, y = max(0, x - 600), max(y + 240, x + 480)
                env = np.convolve(np.abs(seg[x:y]), np.ones(240) / 240, "same")
                cuts.append((x + int(env.argmin()), int(a["pause"] * SR)))
        pieces, last = [], 0
        for c, n in cuts:
            pieces += [seg[last:c], np.zeros(n, np.float32)]
            last = c
        seg = np.concatenate(pieces + [seg[last:]])

        def at(i):
            e = edge[i]
            return round((t0 + e + sum(n for c, n in cuts if e > c)) / SR, 3)

        words = []
        for t in toks:
            a, b = t["span"]
            w = dict(show=t["show"], hi=t["hi"], s=at(a + 1), e=at(b + 1),
                     ph=[[ps[i], at(i + 1), at(i + 2)] for i in range(a, b) if ps[i] not in "ˈˌː "])
            words.append(w)
            if t["new"]:
                caps.append(dict(s=w["s"], e=w["e"], words=[]))
            caps[-1]["words"].append([t["show"], t["hi"]])
            caps[-1]["e"] = w["e"]
        lines.append(dict(s=words[0]["s"], e=words[-1]["e"], words=words))
        gap = int(toks[-1]["pause"] * SR)
        audio += [seg, np.zeros(gap, np.float32)]
        t0 += len(seg) + gap
        print(f"{words[0]['s']:6.2f}-{words[-1]['e']:6.2f}  {ps}")

    wav = np.concatenate(audio)
    wavfile.write(out / "voice.wav", SR, (wav / np.abs(wav).max() * 0.9 * 32767).astype(np.int16))
    data = dict(duration=round(len(wav) / SR, 3), lines=lines, captions=caps)
    (out / "voice.json").write_text(json.dumps(data, ensure_ascii=False))
    print(f"{data['duration']:.2f} seconds, {sum(len(l['words']) for l in lines)} words")


if __name__ == "__main__":
    main(*sys.argv[1:3])
