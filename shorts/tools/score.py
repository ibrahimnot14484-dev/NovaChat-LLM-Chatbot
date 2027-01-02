"""What every story's sound.py starts and ends with: timings, chords, a rhythm section and the final mix.

    from score import *
    f = Film(sys.argv[1])          f.W(line, word) when a word starts, f.X when it ends, f.C[shot] / f.N[shot] shot start / end
    f.mu, f.fx, f.bed              tracks for music, effects and background
    f.finish()                     writes music.wav, effects.wav and mix.wav
"""
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from synth import *

pan = lambda i, w=.5: (-1) ** i * w
SHAPE = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 10), '6': (0, 4, 9), 'm7': (0, 3, 10), 'o': (0, 3, 6), 'M7': (0, 4, 11)}
NOTE = {n: i for i, n in enumerate(['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'])}


def chord(name, low=55):
    """'Am7' -> notes just above `low`, and its two bass notes."""
    root = name[:2] if name[1:2] == 'b' else name[:1]; r = NOTE[root]
    notes = sorted(low + (r + i - low) % 12 for i in SHAPE[name[len(root):]]); b = 36 + (r - 36) % 12
    return notes, (b + 12 if b < 40 else b, b + 7 if b < 41 else b - 5)


def beats(a, b, n):
    """n even beats between two moments, so the music always lands on the cut."""
    return lambda k: a + (b - a) * k / n


class Film:
    def __init__(self, out):
        self.out = out; self.voice, film = (json.load(open(f'{out}/{n}.json')) for n in ('voice', 'cuts')); self.END = self.voice['duration']; cuts = film['cuts']
        self.C = {c['id']: c['t'] for c in cuts}; self.N = {a['id']: b['t'] for a, b in zip(cuts, cuts[1:] + [{'t': self.END}])}
        self.mu, self.fx, self.bed = (Track(self.END) for _ in range(3))

    def W(self, l, w): return self.voice['lines'][l]['words'][w]['s']
    def X(self, l, w): return self.voice['lines'][l]['words'][w]['e']
    def P(self, sound, t, gain=.3, p=0.): self.fx.put(sound, t, gain, p)

    def nbeats(self, a, b, bpm, mult=2):
        """How many beats fit between two moments at about this tempo."""
        return max(mult, round((b - a) * bpm / 60 / mult) * mult)

    def band(self, at, chords, gain=1., style='oompah'):
        """One chord name per beat (None = silence). Styles: oompah, walk, pulse, pizz."""
        d = at(1) - at(0)
        for k, name in enumerate(chords):
            if not name: continue
            notes, low = chord(name)
            if style == 'oompah':
                if k % 2 == 0: self.mu.put(tuba(low[k // 2 % 2], d * .8), at(k), .3 * gain); self.mu.put(bass(low[k // 2 % 2], d), at(k), .35 * gain)
                else: self.mu.put(chop(notes, .13), at(k), .3 * gain, .35); self.mu.put(brush(), at(k), .1 * gain, .1)
            elif style == 'walk':
                if k % 2 == 0: self.mu.put(bass(low[k // 2 % 2], d * 1.6), at(k), .75 * gain, -.05)
                self.mu.put(chop(notes, .13 if k % 2 else .19), at(k), (.3 if k % 2 else .16) * gain, .38)
                if k % 2: self.mu.put(brush(), at(k), .1 * gain, .15)
                self.mu.put(shaker(), at(k + .66), .05 * gain, -.4)
            elif style == 'pulse':
                self.mu.put(bass(low[0], d * .9), at(k), .5 * gain); self.mu.put(bass(low[0], d * .5), at(k + .5), .3 * gain); self.mu.put(shaker(), at(k + .5), .08 * gain, -.3)
                for i, n in enumerate(notes): self.mu.put(celesta(n + 12, .7), at(k + (i + 1) / 4), .1 * gain, -.4 + i * .3)
            else:
                for i, n in enumerate(notes): self.mu.put(pizz(n + (12 if i == 0 else 0)), at(k + (0 if i < 1 else .5)), .22 * gain, -.3 + .3 * i)
                if k % 2 == 0: self.mu.put(pizz(low[0]), at(k), .5 * gain)

    def tune(self, at, notes, play=lead, gain=.3, p=-.3, stretch=.95):
        """notes: (beat, MIDI note, length in beats)"""
        d = at(1) - at(0)
        for k, m, l in notes: self.mu.put(play(m, max(.09, l * d * stretch)), at(k), gain, p)

    def pad(self, a, b, notes, gain=.08, trem=0., fade=.3):
        for i, m in enumerate(notes): self.mu.put(strings(m, b - a, min(fade, (b - a) / 3), min(fade, (b - a) / 3), trem), a, gain, pan(i, .4))

    def hush(self, a, b):
        """Stop the band between two moments."""
        q = np.ones(self.mu.n); q[int(a * SR):int(b * SR)] = 0; self.mu.x *= np.convolve(q, np.ones(900) / 900, 'same')[:, None]

    def finish(self, **levels):
        mu, fx = self.mu, self.fx; fx.room(.12, .5, 6000); mu.room(.2, 1.1, 4500); fx.x += self.bed.x
        rate, v = wavfile.read(f'{self.out}/voice.wav'); v = resample_poly(v / 32768, SR // 100, rate // 100)
        for name, x in (('music', mu.x), ('effects', fx.x)): wavfile.write(f'{self.out}/{name}.wav', SR, (x / np.abs(x).max() * 30000).astype(np.int16))
        full = mix(v, mu.x, fx.x, **levels); full[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
        wavfile.write(f'{self.out}/mix.wav', SR, (full / max(1, np.abs(full).max()) * 32000).astype(np.int16)); print(f'mix.wav {len(full) / SR:.2f} s')
