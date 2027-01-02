"""The cruise ship film's own music and sounds. Everything is made with numpy (tools/synth.py); nothing is sampled."""
import json, os, sys
from functools import lru_cache
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); sys.path.insert(0, os.path.join(ROOT, 'tools'))
from score import *
import synth

B = os.path.join(ROOT, 'build', 'cruise-year'); NAMES = list(NOTE)
for n in ('bass', 'chop', 'lead', 'clarinet', 'accordion', 'strings', 'pizz', 'tuba', 'celesta', 'piano', 'harmonica'):   # the same note is only worked out once
    def wrap(g):
        h = lru_cache(4000)(g); return lambda *a, **k: h(*[tuple(x) if isinstance(x, list) else (round(float(x), 2) if isinstance(x, float) else x) for x in a], **k)
    globals()[n] = wrap(globals()[n])

# ---- tunes: bars of (beat, note, length); 4 beats a bar unless it is a waltz
DUCHESS = [[(0, 76, 1), (1, 79, 1), (2, 81, .5), (2.5, 79, .5), (3, 76, 1)], [(0, 72, 1.4), (1.5, 74, .5), (2, 76, 1.8)], [(0, 77, 1), (1, 81, 1), (2, 84, .5), (2.5, 81, .5), (3, 77, 1)], [(0, 74, 2.8), (3.5, 76, .5)],
           [(0, 76, 1), (1, 79, 1), (2, 81, .5), (2.5, 79, .5), (3, 76, 1)], [(0, 84, 1.4), (1.5, 83, .5), (2, 81, 1.8)], [(0, 81, 1), (1, 77, 1), (2, 79, 1), (3, 71, 1)], [(0, 72, 2.8)]]
SECOND = [[(0, 81, .9), (1, 77, .9), (2, 72, .5), (2.5, 74, .5), (3, 77, .9)], [(0, 79, 1.4), (1.5, 76, .5), (2, 72, 1.8)], [(0, 74, .9), (1, 77, .9), (2, 81, .9), (3, 79, .9)], [(0, 76, 2.8)],
          [(0, 81, .9), (1, 77, .9), (2, 72, .5), (2.5, 74, .5), (3, 77, .9)], [(0, 79, .9), (1, 84, .9), (2, 83, .9), (3, 81, .9)], [(0, 79, .9), (1, 77, .5), (1.5, 76, .5), (2, 74, .9), (3, 71, .9)], [(0, 72, 2.8)]]
SNEAK = [[(0, 69, .3), (.5, 72, .3), (1.5, 76, .3), (2, 74, .3), (2.5, 72, .3), (3, 69, .5)], [(0, 68, .3), (.5, 71, .3), (1.5, 74, .3), (2, 71, .9)], [(0, 69, .3), (.5, 72, .3), (1.5, 77, .3), (2, 76, .3), (2.5, 74, .3), (3, 72, .5)], [(0, 71, .3), (1, 68, .3), (2, 69, .9)]]
RAT = [[(0, 81, .25), (.5, 79, .25), (1, 81, .25), (1.5, 84, .6), (3, 77, .25), (3.5, 79, .25)], [(0, 81, .25), (.5, 79, .25), (1, 77, .25), (1.5, 74, .6)], [(0, 76, .25), (.5, 77, .25), (1, 79, .25), (1.5, 82, .6), (3, 76, .25), (3.5, 77, .25)], [(0, 79, .25), (.5, 76, .25), (1, 74, .25), (1.5, 72, .9)]]
LONELY = [[(0, 76, 1.9), (2, 74, .9)], [(0, 72, 2.8)], [(0, 79, 1.9), (2, 76, .9)], [(0, 74, 2.8)], [(0, 76, .9), (1, 77, .9), (2, 76, .9)], [(0, 72, 1.9), (2, 69, .9)], [(0, 71, 1.9), (2, 68, .9)], [(0, 69, 2.8)]]
WALTZ = [[(0, 79, 1.9), (2, 76, .9)], [(0, 72, 1.9), (2, 76, .9)], [(0, 74, 2.8)], [(0, 71, .9), (1, 74, .9), (2, 77, .9)], [(0, 79, 1.9), (2, 77, .9)], [(0, 74, 1.9), (2, 71, .9)], [(0, 76, 2.8)], [(0, 72, 2.4)]]
# mood: tempo, beats a bar, one chord a bar (A-B = two), tune(s)
MOOD = {'jolly': (122, 4, 'C Am F G7 C Am F-G7 C', [DUCHESS]), 'holiday': (112, 4, 'F C Dm-G7 C F C-Am Dm-G7 C', [SECOND, None]), 'walk': (116, 4, 'C Am F G7 C Am F-G7 C', [None, DUCHESS]), 'plan': (104, 4, 'C Am Dm G7 C Am Dm-G7 C', [None]),
        'sneak': (108, 4, 'Am E7 Dm Am-E7', [SNEAK, None]), 'rat': (120, 4, 'F Dm C7 F', [RAT, None]), 'lonely': (80, 3, 'Am F C G7 Am F E7 Am', [LONELY]), 'waltz': (150, 3, 'C C G7 G7 G7 G7 C C', [WALTZ]),
        'float': (76, 4, 'CM7 Am7 FM7 G7', [None]), 'tense': (138, 4, 'Am Am Dm E7', [None]), 'dark': (66, 4, 'Am F Dm E7', [None]), 'march': (116, 4, 'C F C G7 C F G7 C', [DUCHESS, SECOND]), 'grand': (96, 4, 'C G7 Am F C Am F-G7 C', [DUCHESS]), 'warm': (88, 4, 'C Am F G7 C Am F-G7 C', [DUCHESS, None])}


def quiet(x, s): return x * s


# ---- sounds this film needs that the kit does not have
def env_noise(d, lo, hi, a=.5, r=.5): return bp(noise(d), lo, hi) * env(d, min(a, d / 2), min(r, d / 2))
def sea(d, rough=0.):
    t = secs(d); s = .6 + .4 * np.sin(2 * np.pi * t / 7.3) * np.sin(2 * np.pi * t / 4.1 + 1); return (lp(noise(d), 420 + 500 * rough) * 1.2 + bp(noise(d), 900, 3800) * .16 * s) * s * (1 + rough)
def rainfall(d): return hp(noise(d), 2600) * .5 + bp(noise(d), 500, 1500) * .3
def thunder(d=3.2):
    t = secs(d); return fade(lp(noise(d), 220) * np.exp(-t * 1.1) * (1 + .6 * np.sin(2 * np.pi * 5 * t) * np.exp(-t)) * 5 + lp(noise(d), 1200) * np.exp(-t * 7) * 1.5, .01, .5)
def flush(): t = secs(1.5); return np.concatenate([bp(noise(.5), 300, 1200) * .5 * np.linspace(.2, 1, 24000), (bp(noise(1.5), 400, 5200) * 1.7 + np.sin(2 * np.pi * np.cumsum(240 + 700 * t) / SR) * .25) * np.minimum(1, t * 30) * np.exp(-np.maximum(0, t - .7) * 7)])
def camera(): return np.concatenate([key() * .8, np.zeros(1400), key() * 1.1])
def alarm(d):
    t = secs(d); on = (t * 11 % 1 < .5); return sum(np.sin(2 * np.pi * f * t) for f in (880, 1320, 2217)) * (.35 + .65 * on) * env(d, .01, .05) * .4
def squeak(f=2600, d=.13):
    t = secs(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * t / d))) / SR) * np.sin(np.pi * t / d) ** .7
def heli(d):
    t = secs(d); return lp(noise(d), 380) * (np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 3) * 4 * env(d, .3, .3) + np.sin(2 * np.pi * 92 * t) * .12 * env(d, .3, .3)
def plane(d):
    t = secs(d); u = t / d; f = 118 - 26 * u; return (lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 700) + lp(2 * ((np.cumsum(f * 1.013) / SR) % 1) - 1, 700)) * np.sin(np.pi * u) ** 1.2
def smash(d=.9):
    t = secs(d); x = hp(noise(d), 2500) * np.exp(-t * 14)
    for i in range(22): s = ding(rng.uniform(2200, 7000), .3) * rng.uniform(.1, .4); j = int(rng.uniform(0, .5) * SR); x[j:j + len(s)] += s[:len(x) - j]
    return x
def crackle(d):
    x = lp(noise(d), 500) * .5
    for _ in range(int(d * 26)): s = bp(noise(.02), 1500, 7000) * np.exp(-secs(.02) * 260) * rng.uniform(.5, 2.4); j = int(rng.uniform(0, d - .03) * SR); x[j:j + len(s)] += s
    return x * env(d, .1, .2)
def static(d): return bp(noise(d), 900, 4200) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 7.3 * secs(d)))) * env(d, .01, .05)
def meow(f=620, d=.55):
    t = secs(d); u = t / d; ph = np.cumsum(f * (1 + .35 * np.sin(np.pi * u ** .7))) / SR; x = 2 * (ph % 1) - 1; return (bp(x, 700, 1500) + bp(x, 1800, 3000) * .5 * np.sin(np.pi * u)) * np.sin(np.pi * u) ** .6
def whale(d=2.6):
    t = secs(d); return np.sin(2 * np.pi * np.cumsum(170 + 90 * np.sin(2 * np.pi * t / d * .8 + .5) + 4 * np.sin(2 * np.pi * 6 * t)) / SR) * np.sin(np.pi * t / d) ** 1.2
def snore(): return np.concatenate([bp(noise(.7), 180, 900) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 32 * secs(.7)))) * env(.7, .3, .1), np.zeros(9000), sigh(.7) * .5])
def chain(d):
    x = np.zeros(int((d + .3) * SR))
    for a in np.arange(0, d, .055): s = clang(rng.uniform(260, 480), .22, 14); j = int(a * SR); x[j:j + len(s)] += s[:len(x) - j] * .6
    return x + np.pad(lp(noise(d), 260) * 2, (0, len(x) - int(d * SR)))
def groan(d=2., f=70): return creak(d, f, f * .72) + bp(creak(d, f * 2.1, f * 1.5), 200, 900) * .6
def chime():
    out = np.zeros(int(1.0 * SR))
    for m, s in [(79, 0), (76, .17), (72, .34)]: x = celesta(m, .65); j = int(s * SR); out[j:j + len(x)] += x[:len(out) - j]
    return out
def drip(): return pop(700, 1500, .07)
def knock(n=3): return np.concatenate([np.concatenate([wood(170), np.zeros(int(.06 * SR))]) for _ in range(n)])
def clap(d, n=40):
    x = np.zeros(int(d * SR))
    for _ in range(int(n * d)): s = bp(noise(.03), 900, 4200) * np.exp(-secs(.03) * 150); j = int(rng.uniform(0, d - .04) * SR); x[j:j + len(s)] += s * rng.uniform(.4, 1)
    return x * env(d, .1, .4)
def typing(d): return np.concatenate([np.pad(key(), (0, int(rng.uniform(.05, .11) * SR))) for _ in range(max(1, int(d / .155)))])
def munch(n=3): return np.concatenate([np.pad(bp(noise(.07), 900, 5200) * np.exp(-secs(.07) * 45), (0, int(.09 * SR))) for _ in range(n)])
def pour(d): return bp(noise(d), 500, 2600) * (.7 + .3 * np.sin(2 * np.pi * 13 * secs(d))) * env(d, .05, .1)
def hum(d): t = secs(d); return np.sin(2 * np.pi * 50 * t) + .5 * np.sin(2 * np.pi * 100.3 * t) + .2 * np.sin(2 * np.pi * 150 * t)


class Chap:
    """One chapter's sound, in its own time (0 = the chapter starts)."""
    def __init__(self, name):
        tl = json.load(open(f'{B}/timeline.json')); ids = [c['id'] for c in tl['chapters']]; k = ids.index(name); self.name = name; self.t0 = tl['chapters'][k]['t']; self.t1 = tl['chapters'][k + 1]['t'] if k + 1 < len(ids) else tl['duration']
        self.D = self.t1 - self.t0; self.sh = [s for s in tl['shots'] if s['ch'] == name]; self.words = [w for w in tl['words'] if self.t0 - .01 <= w['s'] < self.t1]; self.sc = [e for e in json.load(open(f'{B}/scenes.json')) if e['ch'] == name]
        self.mu, self.fx, self.bed = (Track(self.D + 3) for _ in range(3)); self.solo = []; global rng; synth.rng = rng = np.random.default_rng(100 + k); self.k = k; self.key = [0, 5, 2, 7, 3, 10][k % 6]

    def t(self, i, word=None, plus=0.):
        """When shot i starts, or a word in it."""
        s = self.sh[i]
        if word is None: return s['t'] - self.t0 + plus
        end = self.sh[i + 1]['t'] if i + 1 < len(self.sh) else self.t1; norm = lambda x: ''.join(c for c in x.lower() if c.isalnum())
        for w in self.words:
            if s['t'] - .05 <= w['s'] < end and norm(w['w']) == norm(word): return w['s'] - self.t0 + plus
        raise SystemExit(f'{self.name} {i}: no word "{word}" in: {s["text"]}')

    def end(self, i): return (self.sh[i + 1]['t'] if i + 1 < len(self.sh) else self.t1) - self.t0
    def P(self, x, t, g=.3, p=0.): self.fx.put(x, t, g, p)
    def e(self, i, word, x, g=.3, p=0., plus=0.): self.P(x, self.t(i, word, plus), g, p)
    def over(self, i, fn, g=.2, j=None): a, b = self.t(i), self.end(j if j is not None else i); self.fx.put(fade(fn(b - a), .05, .08), a, g)
    def steps(self, i, gap=.33, g=.2, hard=.5, j=None, a=0.): [self.P(step(hard), t, g, pan(n, .1)) for n, t in enumerate(np.arange(self.t(i) + .1 + a, self.end(j if j is not None else i) - .1, gap))]
    def say(self, i, plus=-.95): self.P(chime(), max(0, self.t(i) + plus), .2); self.solo.append((self.t(i) - 1., self.end(i)))

    def beds(self):
        """What the place sounds like, shot by shot, in runs."""
        kind = []
        for e in self.sc:
            s = e['set'].rstrip('N'); k = 'under' if e['flat'] else 'storm' if s in ('rough', 'oceanRough') or e['mood'] == 'storm' else 'sea' if s in ('ship', 'bare', 'ocean', 'foggy') else 'beach' if s == 'harbour' else 'town' if s == 'town' else 'land' if s in ('office', 'studio', 'home', 'plain') else 'dead' if e['off'] else 'live'; kind.append((k, e['mood']))
        a = 0
        while a < len(kind):
            b = a
            while b + 1 < len(kind) and kind[b + 1][0] == kind[a][0]: b += 1
            k, t0, t1 = kind[a][0], self.t(a), self.end(b); d = t1 - t0 + .25; t = max(0, t0 - .12); put = lambda x, g, p=0.: self.bed.put(fade(x, .12, .12), t, g, p)
            if k in ('sea', 'beach'):
                put(sea(d), .13); [self.bed.put(gull(), x, .05, rng.uniform(-.8, .8)) for x in np.arange(t0 + 1, t1 - 1, 5.3) if k == 'beach' or (self.k in (0, 1, 2, 26, 27) and rng.random() < .5)]
            elif k == 'storm': put(sea(d, 1.), .2); put(wind(d, 420), .2); put(rainfall(d), .06)
            elif k == 'under': put(lp(noise(d), 260), .22); [self.bed.put(drip(), x, .03, rng.uniform(-.7, .7)) for x in np.arange(t0 + .4, t1 - .2, .9)]
            elif k == 'town': put(lp(noise(d), 300), .05); [self.bed.put(bird(rng.uniform(2900, 4300)), x, .035, rng.uniform(-.8, .8)) for x in np.arange(t0 + .3, t1 - .4, 1.3)]
            elif k == 'land': put(lp(noise(d), 240), .05)
            elif k == 'live': put(hum(d), .014); put(sea(d), .025)
            elif k == 'dead': put(sea(d), .045); [self.bed.put(creak(rng.uniform(.5, .9), rng.uniform(70, 120), rng.uniform(80, 130)), x, .035, rng.uniform(-.7, .7)) for x in np.arange(t0 + 1.5, t1 - 1, 6.1)]
            a = b + 1

    def tr(self, c, key): n = 2 if c[1:2] == 'b' else 1; return NAMES[(NOTE[c[:n]] + key) % 12] + c[n:]

    def music(self, a, b, mood, g=1., voice=None, key=None, tune=True, bpm=None):
        """Music from a to b (seconds): starts on its tune, ends on a chord that closes."""
        key = self.key if key is None else key; up = key - 12 if key > 5 else key; tempo, per, prog, tunes = MOOD[mood]; tempo = bpm or tempo; bars = max(1, round((b - a) * tempo / 60 / per)); n = bars * per; d = (b - a) / n; at = lambda k: a + k * d; prog = prog.split()
        voice = voice or {'jolly': clarinet, 'holiday': lead, 'walk': lead, 'sneak': clarinet, 'rat': pizz, 'lonely': piano, 'waltz': accordion, 'march': clarinet, 'grand': strings, 'warm': celesta}.get(mood); mu = self.mu
        for bar in range(bars):
            names = prog[bar % len(prog)].split('-'); last = bar == bars - 1
            if last: names = [prog[0] if mood in ('jolly', 'holiday', 'walk', 'waltz', 'march', 'grand', 'warm') else prog[-1].split('-')[0]] if bars > 1 else names
            for k in range(per):
                c = self.tr(names[min(len(names) - 1, k * len(names) // per)], key); notes, low = chord(c); q = bar * per + k; t = at(q); hit = not last or k == 0
                if mood in ('jolly', 'march'):
                    if not hit: continue
                    if k % 2 == 0: mu.put(tuba(low[k // 2], d * .8), t, .26 * g); mu.put(bass(low[k // 2], d), t, .3 * g)
                    else: mu.put(chop(tuple(notes), .13), t, .24 * g, .35); mu.put(brush(), t, .08 * g, .1)
                    if mood == 'march': mu.put(brush(.08), t, .1 * g, -.2); k % 2 and [mu.put(brush(.05), t + d * x, .05 * g, -.2) for x in (.5, .75)]
                elif mood in ('holiday', 'walk'):
                    if not hit: continue
                    if k % 2 == 0: mu.put(bass(low[k // 2], d * 1.6), t, .55 * g, -.05)
                    mu.put(chop(tuple(notes), .13 if k % 2 else .2), t, (.24 if k % 2 else .13) * g, .38); mu.put(shaker(), t + d * .62, .05 * g, -.4)
                    if k % 2: mu.put(brush(), t, .08 * g, .15)
                elif mood in ('plan', 'sneak', 'rat'):
                    if not hit: continue
                    if k % 2 == 0: mu.put(pizz(low[k // 2]), t, .4 * g)
                    else: [mu.put(pizz(x + (12 if mood == 'plan' else 0)), t + (i * d / 3 if mood == 'plan' else 0), .15 * g, pan(i, .4)) for i, x in enumerate(notes)]
                    if mood == 'rat': mu.put(shaker(), t + d / 2, .05 * g, .3)
                    if mood == 'sneak' and k == 0: mu.put(tuba(low[0], d * .5), t, .2 * g)
                elif mood == 'waltz':
                    if not hit: continue
                    if k == 0: mu.put(bass(low[bar % 2], d * 1.4), t, .5 * g); mu.put(tuba(low[bar % 2], d * .7), t, .14 * g)
                    else: mu.put(chop(tuple(notes), .12), t, .17 * g, .35)
                elif mood in ('lonely',):
                    if k == 0: mu.put(piano(low[0], 2.4), t, .22 * g); [mu.put(strings(x, d * 3 + .3, .7, .7), t, .03 * g, pan(i, .5)) for i, x in enumerate(chord(c, 57)[0])]
                    elif not last: mu.put(piano(notes[k - 1] , 1.4), t, .1 * g, .2)
                elif mood in ('float', 'warm', 'grand', 'dark'):
                    if k == 0: [mu.put(strings(x, d * per + .5, .8, .8), t, (.055 if mood != 'grand' else .085) * g, pan(i, .5)) for i, x in enumerate(chord(c, 50 if mood == 'dark' else 57)[0])]; mu.put(bass(low[0], d * 3), t, .3 * g)
                    if mood == 'float' and not last: [mu.put(celesta(chord(c, 72)[0][(k + j) % 3], 1.2), t + j * d / 2, .055 * g, pan(j, .5)) for j in (0, 1)]
                    if mood == 'warm' and not last: mu.put(pizz(notes[k % 3] + 12), t, .1 * g, .3)
                    if mood == 'grand': k % 2 == 0 and mu.put(thud(58, .6), t, .14 * g); mu.put(pizz(notes[k % 3]), t + d / 2, .1 * g, pan(k, .4))
                    if mood == 'dark' and k == 0: mu.put(thud(44, .9), t, .2 * g)
                elif mood == 'tense':
                    if not hit: mu.put(strings(notes[0], d, .05, .1, 9), t, .05 * g); continue
                    mu.put(pizz(low[0] + (12 if k % 2 else 0)), t, .34 * g); mu.put(pizz(notes[k % 3]), t + d / 2, .18 * g, pan(k, .4)); mu.put(shaker(), t + d / 2, .05 * g, .3)
                    if k == 0: [mu.put(strings(x, d * 4, .1, .2, 9), t, .05 * g, pan(i, .4)) for i, x in enumerate(chord(c, 57)[0])]
            T = tunes[(bar // (len(prog) if mood != 'rat' else 4)) % len(tunes)] if tune else None
            if T and voice:
                notes = T[bar % len(T)] if not last or bars == 1 or bar % len(T) == len(T) - 1 else [(0, (72 if mood not in ('lonely', 'sneak') else 69) + (5 if mood == 'rat' else 0), 1.5)]
                for q, m, l in notes: mu.put(voice(m + up, max(.09, l * d * (1 if voice is not piano else 2.2))), at(bar * per + q), {clarinet: .13, lead: .3, accordion: .16, strings: .13, celesta: .2, piano: .26, pizz: .36, harmonica: .16}.get(voice, .2) * g, -.25)

    def m(self, i, j, mood, g=1., **k):
        """Music under shots i to j."""
        self.music(self.t(i) + k.pop('lead_in', 0), (self.end(j) if j < len(self.sh) - 1 else self.D) - k.pop('rest', 0), mood, g, **k)

    def stab(self, t, notes=(60, 64, 67, 72), g=1.): [(self.mu.put(strings(m + self.key % 7, .5, .01, .3), t, .1 * g, pan(i, .3)), self.mu.put(piano(m + self.key % 7, .7), t, .14 * g)) for i, m in enumerate(notes)]

    def finish(self):
        self.beds(); mu, fx, bed = self.mu, self.fx, self.bed
        for a, b in self.solo: q = np.ones(mu.n); q[max(0, int(a * SR)):int(b * SR)] = .25; mu.x *= np.convolve(q, np.ones(4800) / 4800, 'same')[:, None]
        mu.room(.2, 1.1, 4500); fx.room(.12, .5, 6000); out = f'{B}/sound'; os.makedirs(out, exist_ok=True)
        for n, x in (('music', mu.x), ('effects', fx.x), ('bed', bed.x)): np.save(f'{out}/{self.name}-{n}.npy', x.astype(np.float32))
        print(self.name, f'{self.D:.1f}s', *[f'{n} {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):.0f}' for n, x in (('music', mu.x), ('fx', fx.x), ('bed', bed.x))], f'peak {np.abs(fx.x).max():.2f}', flush=True)
