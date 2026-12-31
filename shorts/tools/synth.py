"""Instruments and sound effects made from scratch with numpy: no samples, nothing to license.

Every instrument returns a mono array at 48 kHz. A Track places them in time and across the stereo field.
"""
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
rng = np.random.default_rng(3)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)          # MIDI note number to frequency
secs = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: rng.standard_normal(int(d * SR))


def filt(x, f, kind, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)


bp = lambda x, a, b: filt(x, [a, b], 'band')
lp = lambda x, f: filt(x, f, 'low')
hp = lambda x, f: filt(x, f, 'high')


def fade(x, a=.003, r=.01):
    """Click-free start and end."""
    x = x.copy(); i, j = min(len(x), max(1, int(a * SR))), min(len(x), max(1, int(r * SR)))
    x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j)
    return x


class Track:
    def __init__(self, seconds):
        self.n = int(seconds * SR); self.x = np.zeros((self.n, 2))

    def put(self, sound, t, gain=1., pan=0.):
        """pan runs from -1 (left) to 1 (right)."""
        i = int(round(t * SR))
        if i < 0: sound, i = sound[-i:], 0
        s = sound[:max(0, self.n - i)]
        if s.ndim == 1: s = s[:, None] * np.sqrt([(1 - pan) / 2, (1 + pan) / 2]) * 1.414
        self.x[i:i + len(s)] += s * gain

    def room(self, wet, size=.9, bright=5000, cut=200):
        """Add a soft room around everything on the track."""
        t = secs(size); out = self.x.copy()
        for ch in (0, 1):
            ir = lp(np.random.default_rng(11 + ch).standard_normal(len(t)), bright) * np.exp(-t * 6.9 / size); ir[:int(.012 * SR)] = 0
            ir = hp(ir, cut); ir /= np.sqrt((ir ** 2).sum())
            out[:, ch] += wet * fftconvolve(self.x[:, ch], ir)[:self.n]
        self.x = out
        return self


def reverb(x, size=2.2, wet=.5, bright=3500):
    """One sound in a big space; returns stereo, longer than the input."""
    t = secs(size); out = np.zeros((len(x) + len(t) - 1, 2)); out[:len(x)] += x[:, None]
    for ch in (0, 1):
        ir = lp(np.random.default_rng(21 + ch).standard_normal(len(t)), bright) * np.exp(-t * 6.9 / size); ir /= np.sqrt((ir ** 2).sum())
        out[:, ch] += wet * fftconvolve(x, ir)
    return out


# ---------- instruments
def pluck(m, d, bright=.6, damp=.996, pick=.13):
    """Plucked string (Karplus-Strong), then resampled so that it is exactly in tune."""
    f = hz(m); P = max(8, int(SR / f)); have = SR / (P + .5); n = int(d * SR * f / have) + P * 2
    b = lp(rng.uniform(-1, 1, P * 3), min(20000, 900 + 9000 * bright))[P:2 * P]; b -= b.mean()
    k = max(1, int(P * pick)); b = b - np.roll(b, k)                  # where along the string it is plucked
    out = np.empty(n); i = 0
    while i < n:
        m_ = min(P, n - i); out[i:i + m_] = b[:m_]; b = damp * .5 * (b + np.roll(b, 1)); i += P
    x = np.interp(np.arange(int(d * SR)) * f / have, np.arange(n), out)
    return fade(x / (np.abs(x).max() + 1e-9), .0008, min(.05, d * .3))


def guitar_body(x):
    """Wooden box: a few resonances added to the string sound."""
    return x * .7 + bp(x, 95, 130) * .9 + bp(x, 190, 250) * .8 + bp(x, 380, 520) * .35


def bass(m, d):
    t = secs(d); x = pluck(m, d, .22, .9965, .22)
    return fade(lp(x, 1400) * .8 + np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 5) * .55 + bp(noise(d), 700, 2200) * np.exp(-t * 140) * .25, .002, .03)


def chop(notes, d=.11, up=False):
    """One muted 'la pompe' guitar chord."""
    out = np.zeros(int((d + .06) * SR))
    for i, m in enumerate(reversed(notes) if up else notes):
        s = pluck(m, d + .02, .75, .965); j = int(i * .0065 * SR); out[j:j + len(s)] += s[:len(out) - j] * (1 - .06 * i)
    return guitar_body(out)


def lead(m, d, vib=1.):
    """Solo jazz guitar: bright, with a little vibrato on long notes."""
    x = pluck(m, d + .1, .95, .9982, .09); t = secs(d + .1)[:len(x)]
    wob = np.cumsum(1 + .0045 * vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .12) * 6, 0, 1))
    return guitar_body(np.interp(wob, np.arange(len(x)), x)) * np.exp(-t * 1.1)


def harmonics(f, d, amps, vib=0., rate=5.5, delay=.15, drift=0.):
    """Additive tone; amps[k] is the level of harmonic k+1."""
    t = secs(d); dev = 1 + vib * np.sin(2 * np.pi * rate * t) * np.clip((t - delay) * 5, 0, 1) + drift
    ph = 2 * np.pi * np.cumsum(f * dev) / SR; x = np.zeros_like(t)
    for k, a in enumerate(amps, 1):
        if a and f * k < 16000: x += a * np.sin(k * ph + k * k * .7)
    return x


def env(d, a=.02, r=.08, hold=1., decay=0.):
    t = secs(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r) * hold * np.exp(-t * decay)


def clarinet(m, d, soft=.5):
    f = hz(m); low = np.clip((74 - m) / 24, 0, 1)
    x = harmonics(f, d, [1, .02, .55 * soft + .2 * low, .03, .28 * soft + .1 * low, .03, .12, .02, .06], .004) * env(d, .025, .05)
    return x + bp(noise(d), 1500, 5000) * env(d, .01, .05) * .012


def accordion(m, d):
    """Musette: three reeds per note, slightly out of tune with each other."""
    x = sum(harmonics(hz(m + c / 100), d, [1, .62, .5, .34, .3, .2, .16, .12, .1, .07]) * g for c, g in [(0, 1), (13, .7), (-13, .7)])
    t = secs(d); return lp(x, 5200) * env(d, .03, .06) * (1 + .07 * np.sin(2 * np.pi * 6 * t)) * .4


def strings(m, d, a=.12, r=.2, trem=0.):
    x = sum(harmonics(hz(m + c / 100), d, 1 / np.arange(1, 13) ** 1.15, .005, 5.2 + i * .4, .1) for i, c in enumerate([-7, 0, 6]))
    if trem: x = x * (.55 + .45 * np.sin(2 * np.pi * trem * secs(d)))
    return lp(x, 3600) * env(d, a, r) * .4


def pizz(m, d=.35):
    t = secs(d); return fade(sum(harmonics(hz(m), d, [1, .5, .3, .16, .08]) * np.exp(-t * q) * g for q, g in [(13, 1), (30, .5)]) + bp(noise(d), 500, 2500) * np.exp(-t * 160) * .4, .001, .03)


def tuba(m, d):
    t = secs(d); wah = np.clip(t / .05, 0, 1)
    return lp(harmonics(hz(m), d, [1, .75, .5, .3, .16, .08], .003) * env(d, .025, .07), 900) * (.6 + .4 * wah)


def celesta(m, d=1.1):
    t = secs(d); f = hz(m)
    return fade(sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * q) * a for r, q, a in [(1, 3.2, 1), (2.0, 5, .25), (4.02, 9, .3), (6.9, 20, .12)]), .001, .05)


def piano(m, d=.5):
    """A slightly worn bar-room upright: two strings a few cents apart."""
    t = secs(d); f = hz(m); out = np.zeros_like(t)
    for cents, g in [(0, 1), (9, .7)]:
        ff = f * 2 ** (cents / 1200)
        for k in range(1, 11):
            fk = ff * k * np.sqrt(1 + .0004 * k * k)
            if fk < 14000: out += g * np.sin(2 * np.pi * fk * t + k) * np.exp(-t * (2.2 + k * 1.3 + f / 400)) / k ** 1.05
    return fade(out + bp(noise(d), 900, 4500) * np.exp(-t * 130) * .35, .001, min(.06, d / 3)) * .5


def harmonica(m, d, bend=0.):
    t = secs(d); drift = (2 ** (-bend * np.exp(-t * 7) / 12) - 1)
    x = harmonics(hz(m), d, [1, .8, .75, .5, .45, .3, .25, .16, .12, .08], .007, 5, .2, drift)
    return (lp(x, 4200) + bp(noise(d), 2000, 6000) * .05) * env(d, .05, .14) * (1 + .18 * np.sin(2 * np.pi * 5 * t)) * .4


def brush(d=.16):
    t = secs(d); return bp(noise(d), 2500, 9500) * np.minimum(1, t / .02) * np.exp(-t * 22)


def shaker():
    t = secs(.05); return hp(noise(.05), 6000) * np.exp(-t * 70)


def snap():
    t = secs(.09); return bp(noise(.09), 1400, 3600) * np.exp(-t * 75) + np.sin(2 * np.pi * 1750 * t) * np.exp(-t * 95) * .5


def cymbal(d=1.2, dark=0):
    t = secs(d); return fade(bp(noise(d), 3500 - dark * 1500, 14000 - dark * 6000) * np.exp(-t * 4.2) + sum(np.sin(2 * np.pi * f * t) for f in (3120, 4333, 5470, 6810, 8120)) * np.exp(-t * 6) * .06, .001, .1)


# ---------- effects
def whoosh(d, f0, f1):
    t = secs(d); n = noise(d); o = np.zeros_like(t); K = 8
    for k in range(K):
        c = f0 * (f1 / f0) ** (k / (K - 1)); o += bp(n, c * .75, c * 1.3) * np.exp(-((t / d - (k + .5) / K) * K / 1.3) ** 2)
    return o * np.sin(np.pi * t / d) * 1.2


def thud(f=60, d=.45):
    t = secs(d); return fade(np.sin(2 * np.pi * (f * t + f * 1.6 * (1 - np.exp(-t * 28)) / 28)) * np.exp(-t * 9) + lp(noise(d), 900) * np.exp(-t * 38) * 1.3, .001, .05)


def wood(f=310):
    t = secs(.2); return fade((np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 1.68 * t)) * np.exp(-t * 35), .0008)


def clang(f, d=.9, q=5):
    t = secs(d); return fade(sum(np.sin(2 * np.pi * f * r * t + i) * np.exp(-t * (q + 3 * i)) / (1 + i * .4) for i, r in enumerate([1, 1.52, 2.31, 2.94, 4.17, 5.43])) + bp(noise(d), 2000, 8000) * np.exp(-t * 60), .0008, .05)


def flick():
    t = secs(.06); return bp(noise(.06), 2500, 9000) * np.exp(-t * 70) * np.minimum(1, t * 600)


def pop(f0, f1, d=.13):
    t = secs(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR) * np.sin(np.pi * t / d) ** .6


def ding(f, d=1.):
    t = secs(d); return fade(sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * q) * a for r, q, a in [(1, 5, 1), (2.76, 9, .4), (5.4, 16, .2)]), .0008, .05)


def slap():
    """Paper hitting something flat."""
    t = secs(.14); return fade(bp(noise(.14), 500, 6500) * np.exp(-t * 48) + np.sin(2 * np.pi * 170 * t) * np.exp(-t * 40) * .7, .0008)


def rustle(d=.3, n=9):
    out = np.zeros(int(d * SR))
    for _ in range(n):
        s = bp(noise(.05), 1800, 9000) * np.exp(-secs(.05) * rng.uniform(50, 110)); i = int(rng.uniform(0, max(.001, d - .06)) * SR); out[i:i + len(s)] += s * rng.uniform(.3, 1)
    return out


def stamp():
    return np.pad(thud(74, .3), (0, 2000))[:int(.3 * SR)] * .9 + np.pad(wood(190), (0, SR))[:int(.3 * SR)] * .5 + np.pad(slap(), (0, SR))[:int(.3 * SR)] * .6


def creak(d=.4, f0=180, f1=320):
    """Wood or metal complaining: a sticky, rising ratchet."""
    t = secs(d); f = f0 * (f1 / f0) ** (t / d); ph = np.cumsum(f * (1 + .15 * np.sin(2 * np.pi * 9 * t))) / SR
    return fade(bp(np.sign(np.sin(2 * np.pi * ph)) * (rng.random(len(t)) * .4 + .6), 500, 3200) * np.sin(np.pi * t / d) ** .7, .01, .03) * .5


def whistle(d=.6):
    """Police whistle: a pea rattling around inside."""
    t = secs(d); trill = .5 + .5 * np.sign(np.sin(2 * np.pi * 34 * t)); trill = lp(trill, 160)
    x = (np.sin(2 * np.pi * np.cumsum(2550 + 90 * trill) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(2890 + 60 * trill) / SR)) * (.45 + .55 * trill)
    return (x + bp(noise(d), 2200, 6000) * .25) * env(d, .012, .05)


def horn(f=98, d=1.6):
    """Ship's horn."""
    t = secs(d); x = sum(harmonics(f * r, d, [1, .8, .9, .6, .5, .35, .25, .15]) for r in (1, 1.004, 1.498))
    return lp(x, 900) * env(d, .09, .35) * .3 + lp(noise(d), 400) * env(d, .1, .3) * .1


def gull():
    t = secs(.42); out = np.zeros(int(1.1 * SR))
    for i, (g, s) in enumerate([(1, 0), (.8, .3), (.6, .56)]):
        f = 1500 + 900 * np.sin(np.pi * np.clip(t / .3, 0, 1)) ** .6 - 500 * t / .42; x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
        x = x * np.sin(np.pi * t / .42) ** .8 * g; j = int(s * SR); out[j:j + len(x)] += x[:len(out) - j]
    return out * .5


def coo():
    """Pigeon."""
    out = np.zeros(int(.95 * SR))
    for s, d, f in [(0, .16, 390), (.2, .42, 440), (.7, .2, 370)]:
        t = secs(d); x = np.sin(2 * np.pi * np.cumsum(f * (1 + .08 * np.sin(np.pi * t / d)) + 14 * np.sin(2 * np.pi * 24 * t)) / SR) * np.sin(np.pi * t / d) ** .7 * (.75 + .25 * np.sin(2 * np.pi * 24 * t))
        j = int(s * SR); out[j:j + len(x)] += x[:len(out) - j]
    return lp(out, 1200)


def flap(n=6, rate=17):
    out = np.zeros(int((n / rate + .1) * SR))
    for i in range(n):
        s = lp(noise(.05), 1500) * np.sin(np.pi * secs(.05) / .05) ** 2; j = int(i / rate * SR); out[j:j + len(s)] += s
    return out * 1.6


def bird(f=3300):
    out = np.zeros(int(.5 * SR))
    for i, (s, d) in enumerate([(0, .07), (.1, .06), (.19, .11)]):
        t = secs(d); x = np.sin(2 * np.pi * np.cumsum(f * (1 + .18 * np.sin(np.pi * t / d + i))) / SR) * np.sin(np.pi * t / d); j = int(s * SR); out[j:j + len(x)] += x
    return out


def step(hard=.5):
    t = secs(.09); return fade(lp(noise(.09), 500 + 1500 * hard) * np.exp(-t * 60) + np.sin(2 * np.pi * 105 * t) * np.exp(-t * 55) * .8, .001)


def key():
    """One typewriter letter: linkage, type bar, paper."""
    d = .075; t = secs(d); f = rng.uniform(.92, 1.08)
    return fade(bp(noise(d), 1700, 6500) * np.exp(-t * 120) + np.sin(2 * np.pi * 2350 * f * t) * np.exp(-t * 90) * .35 + np.sin(2 * np.pi * 240 * f * t) * np.exp(-t * 60) * .8, .0005)


def ratchet(d=.13, n=9):
    out = np.zeros(int((d + .03) * SR))
    for i in range(n):
        s = bp(noise(.02), 1500, 7000) * np.exp(-secs(.02) * 260); j = int(i / n * d * SR); out[j:j + len(s)] += s
    return out


def crowd(d, up=1., bright=1.):
    """Many voices at once: 'ooh' (up small) to a cheer (up 1)."""
    t = secs(d); out = np.zeros_like(t)
    for i in range(16):
        f0 = rng.uniform(95, 210) * (1 + .22 * up * np.sin(np.pi * np.clip(t / d * 1.1, 0, 1))) * (1 + .012 * np.sin(2 * np.pi * rng.uniform(4, 7) * t + i))
        ph = np.cumsum(f0) / SR + rng.random(); x = 2 * (ph % 1) - 1
        out += (bp(x, 420 + 200 * bright, 760 + 420 * bright) + bp(x, 1000, 1500) * .45 * bright) * np.interp(t, [0, rng.uniform(.03, .16), d * .6, d], [0, 1, .8, 0])
    return out / 6


def shh(d=.45):
    t = secs(d); return (bp(noise(d), 2400, 7500) + bp(noise(d), 1700, 2600) * .5) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .6


def sigh(d=.5):
    t = secs(d); return (bp(noise(d), 500, 1400) + bp(noise(d), 1600, 3000) * .4) * np.sin(np.pi * (t / d) ** .6) ** 1.3


def gulp():
    a, b = pop(260, 130, .09), pop(170, 330, .1); return np.concatenate([a, np.zeros(int(.03 * SR)), b])


def boing(f=170, d=.4):
    t = secs(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * t / d) * (1 + .25 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 4))) / SR) * np.exp(-t * 5) * np.minimum(1, t / .005)


def wind(d, f=600):
    t = secs(d); a = .6 + .4 * np.sin(2 * np.pi * .7 * t + 1); return bp(noise(d), f * .5, f * 1.6) * a * env(d, .15, .2)


def waves(d):
    t = secs(d); return (lp(noise(d), 900) * .7 + bp(noise(d), 1500, 5000) * .25 * (.5 + .5 * np.sin(2 * np.pi * .8 * t))) * env(d, .1, .15)


def register():
    """Cash register: lever, drawer and bell."""
    out = np.zeros(int(1.1 * SR))
    for s, x, g in [(0, wood(420), .5), (.03, ratchet(.09, 6), .8), (.13, ding(2093, .9), .8), (.16, ding(2637, .9), .6), (.15, clang(610, .4, 12), .25)]:
        j = int(s * SR); out[j:j + len(x)] += x[:len(out) - j] * g
    return out


def door():
    """A steel cell door slamming, with its room."""
    x = np.zeros(int(1.5 * SR))
    for s, y, g in [(0, thud(48, .7), 1.2), (0, clang(118, 1.4, 3.2), .55), (.004, clang(207, 1.2, 4), .4), (.012, clang(341, .9, 6), .3), (.05, clang(530, .5, 11), .16), (.13, wood(260), .3)]:
        j = int(s * SR); x[j:j + len(y)] += y[:len(x) - j] * g
    return reverb(x, 2.4, .42, 2600)


def quack():
    t = secs(.2); x = 2 * ((np.cumsum(300 - 420 * t) / SR) % 1) - 1; return bp(x, 700, 2400) * np.sin(np.pi * t / .2) ** .5


def slide(a, b, d):
    """A slide whistle from pitch a to pitch b."""
    t = secs(d); q = np.cumsum(a * (b / a) ** (t / d) * (1 + .012 * np.sin(2 * np.pi * 7 * t))) / SR; return fade(np.sin(2 * np.pi * q) + .25 * np.sin(4 * np.pi * q), .02, .06)


def splosh(d=.9, big=1.):
    t = secs(d); return fade(lp(noise(d), 1800) * np.exp(-t * 6) * np.minimum(1, t * 90) + bp(noise(d), 1500, 6000) * np.exp(-t * 9) * .5 + thud(70, d)[:len(t)] * big * .7, .002, .1)


def shimmer(d=1.):
    """Angelic: a halo appearing."""
    out = np.zeros(int(d * SR))
    for i, m in enumerate([84, 88, 91, 96, 100]):
        s = celesta(m, d - i * .05); j = int(i * .045 * SR); out[j:j + len(s)] += s[:len(out) - j] * .5
    t = secs(d); return out + sum(np.sin(2 * np.pi * hz(m) * t + m) for m in (72, 76, 79, 84)) * env(d, .1, .45) * .16


# ---------- the final mix
def level(x, target_db):
    """Scale to a target loudness, measured only where there is sound."""
    if not np.abs(x).max(): return x
    p = (x ** 2).sum(1) if x.ndim > 1 else x ** 2; w = int(.05 * SR); p = p[:len(p) // w * w].reshape(-1, w).mean(1); on = p[p > p.max() * 1e-4]
    return x * 10 ** (target_db / 20) / np.sqrt(on.mean())


def mix(voice, music, effects, voice_db=-17., music_db=-26., effects_db=-28., duck_music=.66, duck_effects=.55):
    """Voice on top; music and effects make room for it, in level and in the band where words live."""
    n = max(len(music), len(effects)); vo = np.zeros(n); vo[:len(voice)] = voice[:n]
    vo = hp(vo, 75); e = lp(np.abs(vo), 7); e = np.clip(e / np.percentile(e, 88) * 1.7 - .15, 0, 1); e = np.maximum(e, np.roll(e, -int(.05 * SR)))[:, None]  # 1 while someone speaks, 0 in the gaps
    carve = lambda x: x - np.stack([bp(x[:, c], 1100, 3600) for c in (0, 1)], 1) * .5 * e
    out = level(vo, voice_db)[:, None] + carve(level(music, music_db)) * (1 - duck_music * e) + carve(level(effects, effects_db)) * (1 - duck_effects * e)
    k = .82; a = np.abs(out); return np.where(a > k, np.sign(out) * (k + (1 - k) * np.tanh((a - k) / (1 - k))), out)
