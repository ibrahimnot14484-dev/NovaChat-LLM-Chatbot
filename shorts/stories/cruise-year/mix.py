"""Puts voice, music, effects and background together, chapter by chapter, and writes build/cruise-year/mix.wav (48 kHz stereo)."""
import json, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from music import *

TAIL = 18.0                                                     # the end card after the last word


def loud(x, db):
    x = x.copy(); p = (x ** 2).sum(1); w = SR // 20; q = p[:len(p) // w * w].reshape(-1, w).mean(1); on = q[q > q.max() * 1e-4]; return x * 10 ** (db / 20) / np.sqrt(on.mean()) if len(on) else x


def one(a):
    name, t0, t1 = a; r, v = wavfile.read(f'{B}/voice.wav', mmap=True); pad = .5; i0 = max(0, int((t0 - pad) * r)); v = np.asarray(v[i0:int((t1 + pad) * r)], float); v = (v if v.ndim == 1 else v.mean(1)) / 32768; v = resample_poly(v, SR, r); v = v[int((t0 - i0 / r) * SR):]; n = int((t1 - t0 + 3) * SR); own = np.zeros(n); k = min(n, int((t1 - t0) * SR), len(v)); own[:k] = v[:k]
    mu, fx, bed = (np.load(f'{B}/sound/{name}-{x}.npy').astype(float)[:n] for x in ('music', 'effects', 'bed')); own = hp(own, 75)
    e = lp(np.abs(own), 7); e = np.clip(e / (np.percentile(e, 88) + 1e-9) * 1.7 - .15, 0, 1); e = np.maximum(e, np.roll(e, -int(.05 * SR)))[:, None]
    carve = lambda x: x - np.stack([bp(x[:, c], 1100, 3600) for c in (0, 1)], 1) * .45 * e; lim = lambda x, k: np.where(np.abs(x) > k, np.sign(x) * (k + (1 - k) * np.tanh((np.abs(x) - k) / (1 - k))), x)
    fx = lim(fx * .62, .35); quiet = {'lonely': -3, 'glow': -1, 'storm': 2, 'cold': 1}.get(name, 0)
    return carve(loud(mu, -27 + quiet)) * (1 - .6 * e) + carve(fx) * (1 - .42 * e) + carve(bed * .8) * (1 - .35 * e), own


if __name__ == '__main__':
    tl = json.load(open(f'{B}/timeline.json')); C = tl['chapters']; T = [c['t'] for c in C] + [tl['duration']]; total = int((tl['duration'] + TAIL) * SR); out = np.zeros((total, 2), np.float32); vo = np.zeros(total, np.float32)
    with ProcessPoolExecutor(3) as ex:
        for (c, a), (x, v) in zip(zip(C, T), ex.map(one, [(c['id'], T[i], T[i + 1]) for i, c in enumerate(C)])):
            i = int(round(a * SR)); k = min(len(x), total - i); out[i:i + k] += x[:k]; vo[i:i + k] += v[:k]
    w = SR // 20; p = (vo[:total // w * w].reshape(-1, w) ** 2).mean(1); on = p[p > p.max() * 1e-3]; vo *= 10 ** (-16.5 / 20) / np.sqrt(on.mean()); print('end', T[-1])
    end = Track(TAIL + 1); ec = Chap('queue'); ec.key = 0; ec.mu = end; ec.music(1.0, TAIL - 2.5, 'jolly', 1.); end.room(.2, 1.1, 4500); i = int(tl['duration'] * SR); x = loud(end.x, -19)[:total - i].astype(np.float32); out[i:i + len(x)] += x
    out += vo[:, None]; a = np.abs(out); k = .8; out = np.where(a > k, np.sign(out) * (k + (1 - k) * np.tanh((a - k) / (1 - k))), out); f = int(1.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
    wavfile.write(f'{B}/mix.wav', SR, (out * 32000).astype(np.int16)); print(f'mix.wav {total / SR:.1f} s')
