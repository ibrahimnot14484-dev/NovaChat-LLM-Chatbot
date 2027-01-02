"""Borrows a clearly spoken "What if" from one Short's voice for another whose first word came out as "But".
Run it after voice.py and before sound.py. Timings do not change.

    python tools/opening.py build/shorts-6/giant-bath build/shorts-6/knee-ears      (target, donor)
"""
import json
import sys
import wave

import numpy as np


def load(d):
    w = wave.open(f"{d}/voice.wav")
    f = json.load(open(f"{d}/voice.json"))["lines"][0]["words"][1]["ph"][-1]  # the f of "if"
    return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float), w.getparams(), int((f[1] + f[2]) / 2 * w.getframerate())


(x, p, a), (y, _, b) = load(sys.argv[1]), load(sys.argv[2])
n = int(.012 * p.framerate)  # half the crossfade
new = np.zeros(a + n)
k = min(a + n, b + n)
new[-k:] = y[b + n - k:b + n]
fade = np.linspace(0, 1, 2 * n)
x[a - n:a + n] = new[a - n:] * (1 - fade) + x[a - n:a + n] * fade
x[:a - n] = new[:a - n]
with wave.open(f"{sys.argv[1]}/voice.wav", "wb") as o:
    o.setparams(p)
    o.writeframes(x.clip(-32768, 32767).astype("<i2").tobytes())
