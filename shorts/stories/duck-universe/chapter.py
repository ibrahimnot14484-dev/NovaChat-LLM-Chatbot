"""Shared by every chapter's sound.py: the duck's theme, music by mood, and the sounds that keep coming back."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'tools'))
from score import *
import score
NAMES = list(NOTE)
PROG = {'jolly': 'C C F F C C G7 G7 C C F F C G7 C C', 'walk': 'C Am F G7 C Am Dm G7', 'silly': 'C C G7 G7 Dm G7 C C', 'float': 'CM7 FM7 Am7 FM7', 'tense': 'Am Am Dm Dm E7 E7 Am Am', 'dark': 'Am F Dm E7', 'grand': 'C G7 Am F C F G7 C', 'gentle': 'C Am F G7 C F C G7'}
BPM = {'jolly': 126, 'walk': 118, 'silly': 122, 'float': 84, 'tense': 144, 'dark': 72, 'grand': 112, 'gentle': 92}
SHAPES = [[(0, 0, .5), (.5, 1, .5), (1, 2, .9)], [(0, 2, .9), (1, 1, .5), (1.5, 0, .4)], [(0, 1, .4), (.5, 2, .4), (1, 3, .4), (1.5, 2, .4)], [(.5, 2, .4), (1, 1, .4), (1.5, 2, .4)], [(0, 3, 1.4), (1.5, 2, .4)], [(0, 0, .3), (.33, 1, .3), (.66, 2, .3), (1, 3, .8)]]


class Chapter(Film):
    def __init__(self, key=0, seed=1):
        super().__init__(sys.argv[1]); self.key = key; self.r = np.random.default_rng(seed); self.mk = json.load(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'marks.json')))
    def m(self, n): return self.W(*self.mk[n]) - .04
    def tr(self, c, k=None):
        n = 2 if c[1:2] == 'b' else 1; return NAMES[(NOTE[c[:n]] + (self.key if k is None else k)) % 12] + c[n:]
    def sec(self, a, b, mood, gain=1., play=None, sing=.13, key=None, rest=0.):
        """Music in one mood between two moments: accompaniment plus an improvised tune (play=None for no tune)."""
        n = self.nbeats(a, b, BPM[mood]); at = beats(a, b, n); d = at(1) - at(0); prog = [self.tr(c, key) for c in PROG[mood].split()]; ch = [prog[k % len(prog)] if mood in ('jolly', 'silly', 'tense') else prog[(k // 2) % len(prog)] for k in range(n)]
        if mood in ('jolly', 'walk', 'silly', 'gentle', 'grand'): self.band(at, ch, .8 * gain, {'jolly': 'oompah', 'walk': 'walk', 'silly': 'pizz', 'gentle': 'pizz', 'grand': 'walk'}[mood])
        if mood in ('float', 'dark', 'grand', 'gentle'):
            for k in range(0, n, 2): self.pad(at(k), at(min(n, k + 2)) + .1, chord(ch[k], 52 if mood == 'dark' else 60)[0], (.07 if mood != 'gentle' else .04) * gain, 0, .4)
        if mood == 'float':
            for k in range(n):
                for j, x in enumerate(chord(ch[k], 72)[0][:3]): self.mu.put(celesta(x, .9), at(k + j / 3), .07 * gain, pan(j, .5))
        if mood == 'dark':
            for k in range(0, n, 2): self.mu.put(bass(chord(ch[k])[1][0], d * 1.8), at(k), .3 * gain)
        if mood == 'tense':
            self.pad(a, b, chord(self.tr('Am', key), 57)[0], .07 * gain, 9, .2)
            for k in range(n): self.mu.put(pizz(chord(ch[k])[1][0] + (12 if k % 2 else 0)), at(k), .4 * gain); self.mu.put(pizz(chord(ch[k], 60)[0][k % 3]), at(k + .5), .22 * gain, pan(k, .4)); self.mu.put(shaker(), at(k + .5), .06 * gain, .3)
        if play:
            low = 67; last = None
            for k in range(0, n - 1, 2):
                if self.r.random() < rest: continue
                s = SHAPES[self.r.integers(len(SHAPES))]; c = chord(ch[k], low)[0]; c = c + [c[0] + 12]
                if k >= n - 2: s = [(0, 0, 1.6)]
                for q, i, l in s: self.mu.put(play(c[i], max(.09, l * d * .92)), at(k + q), sing * gain, -.25)
        return at
    def duck(self, a, b, gain=1.):
        """The duck's theme: tuba and pizzicato on tiptoe, with a clarinet that is up to something."""
        n = max(4, round((b - a) * 116 / 60 / 4) * 4); at = beats(a, b, n); d = at(1) - at(0); k0 = self.key
        for k in range(n):
            low = 45 + k0 % 12 - (12 if k0 % 12 > 5 else 0); self.mu.put((tuba if k % 2 == 0 else pizz)(*((low + (0 if k % 4 == 0 else -5 if k % 4 == 2 else 12), d * .6) if k % 2 == 0 else (low + 12 + 3 * (k % 4 == 3),))), at(k), (.27 if k % 2 == 0 else .3) * gain)
            if k % 2: self.mu.put(brush(), at(k), .07 * gain, .2)
        T = [(0, 69, .4), (.5, 72, .4), (1, 76, .8), (2, 75, .4), (2.5, 76, .4), (3, 72, .7)], [(0, 71, .4), (.5, 74, .4), (1, 72, .8), (2, 68, .4), (2.5, 71, .4), (3, 69, .8)]
        for p in range(n // 4): self.tune(lambda x, p=p: at(p * 4 + x), [(q, x + k0 - (12 if k0 > 5 else 0), l) for q, x, l in T[p % 2]], clarinet, .15 * gain, .15)
    def stab(self, t, gain=1., up=True):
        for i, x in enumerate(chord(self.tr('C' if up else 'Am'), 60)[0]): self.mu.put(strings(x, .5, .01, .3), t, .12 * gain, pan(i, .3)); self.mu.put(piano(x, .5), t, .16 * gain)
        self.mu.put(tuba(36 + self.key % 12 + (0 if up else 9 - (12 if self.key % 12 + 9 > 14 else 0)), .5), t, .35 * gain)
    # sounds that keep coming back
    def pull(self, t, back=False): P = self.P; [P(ratchet(.13), t - .16 + i * .05, .3) for i in range(3)]; P(clang(150 if back else 110, .7, 4), t + .02, .5); P(thud(60, .35), t + .02, .5); P(ding(1320 if back else 660, .5), t + .1, .12)
    def feet(self, a, b, gap=.2, g=.12, p=0.): [self.P(flick(), t, g, p + pan(i, .1)) for i, t in enumerate(np.arange(a, b, gap))]
    def steps(self, a, b, gap=.33, g=.2, hard=.5): [self.P(step(hard), t, g, pan(i, .1)) for i, t in enumerate(np.arange(a, b, gap))]
    def quack(self, t, g=.24, p=0.): self.P(quack(), t, g, p)
    def label(self, t, g=.16): self.P(pop(420, 900, .1), t, g)
    def birds(self, a, b, g=.07): [self.bed.put(bird(rng.uniform(2900, 4300)), t, g, rng.uniform(-.8, .8)) for t in np.arange(a + .2, b - .2, .8)]
    def air(self, a, b, f=420, g=.08): self.bed.put(wind(b - a, f), a, g)
    def room_hum(self, a, b): t = secs(b - a); self.bed.put(fade((np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 110.4 * t)) * .5, .2, .2), a, .035); [self.P(ding(rng.choice([1760, 1976, 2349]), .15), x, .025, rng.uniform(-.6, .6)) for x in np.arange(a + .3, b - .2, .7)]
    def fall(self, t, d=.5, land=True): self.P(slide(900, 200, d), t, .1); land and self.P(thud(75, .3), t + d, .5)
    def lever_shots(self, *shots, back='back', next=True):
        """Every chapter: the duck arrives (lever), and puts it back (back)."""
        for s in shots: self.room_hum(self.C[s], self.N[s])
        if 'lever' in self.C: self.feet(self.C['lever'], self.C['lever'] + 1.1); self.label(self.m('name'), .12)
        if back in self.C and 'on' in self.mk and next: self.pull(self.m('on'), True)
