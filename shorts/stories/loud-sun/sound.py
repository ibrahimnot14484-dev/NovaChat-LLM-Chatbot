"""Music and effects for What If You Could Hear the Sun?: polite ukulele against a very large electric guitar."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from score import *
f = Film(sys.argv[1]); W, C, N, P, mu, bed = f.W, f.C, f.N, f.P, f.mu, f.bed


def power(m, d, mute=False):  # a distorted fifth
    t = secs(d); x = sum(g * (2 * ((hz(n) * t * (1 + q)) % 1) - 1) for n, g in ((m, 1), (m + 7, .8), (m + 12, .6)) for q in (0, .003)); return fade(bp(np.tanh(x * 1.6 * (np.exp(-t * 14) if mute else np.exp(-t * .8))), 90, 3400), .003, .05)
def solo(m, d):  # a singing lead guitar
    t = secs(d); q = np.cumsum(hz(m) * (1 + .012 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t * 5))) / SR; return fade(lp(np.tanh(3 * (2 * (q % 1) - 1)), 2600) * .6, .008, .06)
def kick(): return thud(52, .28)
def snare(): return bp(noise(.17), 700, 7000) * np.exp(-secs(.17) * 22) + thud(180, .17) * .4
def roar(d, k=1.):  # the Sun, singing
    t = secs(d); q = np.cumsum(150 * k * (1 + .05 * np.sin(2 * np.pi * 7 * t)) + 0 * t) / SR; return fade(bp(np.tanh(2 * (2 * (q % 1) - 1)) * (.6 + .4 * rng.random(len(t))), 250, 2600), .03, .1)
def rock(a, b, roots, g=1., lead=()):  # eighth-note riff; one root per beat
    at = beats(a, b, len(roots)); d = at(1) - at(0)
    for k, m in enumerate(roots):
        mu.put(power(m, d * .9), at(k), .17 * g, -.25); mu.put(power(m, d * .45, True), at(k + .5), .15 * g, .25); mu.put(kick(), at(k), .6 * g); mu.put(bass(m, d), at(k), .4 * g)
        if k % 2: mu.put(snare(), at(k), .3 * g, .1)
        mu.put(brush(.06), at(k + .5), .12 * g, -.2)
    f.tune(at, lead, solo, .1 * g, .2)
uke = lambda at, chords, g=.12: [mu.put(pluck(n + 12, .5, .7, .985, .2), at(k) + i * .018, g, .2) for k, c in enumerate(chords) if c for i, n in enumerate(chord(c)[0])]
far = lambda x: lp(x, 700)

# ---------- music
Z = W(0, 6) - .04; uke(beats(0, Z, 3), ['C', 'F', None]); f.tune(beats(0, Z, 3), [(0, 79, .5), (.5, 76, .5), (1, 81, .9)], clarinet, .13)
rock(Z, C['loud'], [40, 40], 1.1); rock(C['loud'], C['empty'], [40, 40, 43, 45], 1.1, [(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2, 83, .5), (2.5, 81, .5), (3, 79, .9)])
f.pad(C['empty'], C['air'], (52, 59, 64, 71), .1, 0, .3); [mu.put(far(power(40, .4)) * (.7 ** k), C['empty'] + .05 + k * .42, .16) for k in range(4)]; f.tune(beats(C['empty'], C['air'], 5), [(3, 83, 1), (4, 88, .8)], celesta, .13)
a = beats(C['air'], C['meter'], 4); f.band(a, ['Em', 'Em', 'Am', 'B7'], .8, 'pizz')
Y, H = W(3, 5) - .1, W(3, 8); a = beats(C['meter'], Y, 4); f.band(a, ['C', 'C', 'G7', 'G7'], .8, 'pizz'); f.tune(a, [(0, 72, .5), (.5, 74, .5), (1, 76, .9), (2, 74, .5), (2.5, 71, .5), (3, 67, .8)], clarinet, .15); rock(Y, C['concert'], [40, 40, 43, 45], .55)
rock(C['concert'], C['allday'], [40, 43, 45, 47], 1.1, [(0, 88, .5), (.5, 86, .5), (1, 83, 1), (2, 86, .5), (2.5, 83, .5), (3, 81, .9)]); rock(C['allday'], C['hello'], [40, 43, 45], .7, [(0, 76, .9), (1, 75, .9), (2, 74, .9)])
rock(C['hello'], C['out'], [45, 45, 48, 48, 43], .6); O = W(6, 5) - .02; rock(C['out'], O, [40, 40], .9); mu.put(slide(330, 40, .6), O, .2)
rock(C['dark'], W(7, 6) - .05, [40, 40], .7); M = W(7, 6) - .05
for a0, b0 in ((M + .5, C['years']), (C['years'], C['quiet'])): at = beats(a0, b0, max(2, round((b0 - a0) / .45))); [mu.put(far(power(40 + (3 if k % 4 == 2 else 0), .4)), at(k), .24) for k in range(max(2, round((b0 - a0) / .45)))]
E1 = W(7, 13); [mu.put(celesta(60 + i), C['years'] + .25 + i / 13 * (E1 - C['years'] - .25), .12, pan(i, .4)) for i in range(14)]
J = W(8, 12) + .62; B = J + .55; a = beats(C['quiet'], J, 7); uke(a, ['C', 'C', 'F', 'F', 'G7', 'C', None], .13); f.tune(a, [(0, 79, .5), (.5, 76, .5), (1, 72, .9), (2, 77, .5), (2.5, 81, .5), (3, 84, .9), (4, 83, .5), (4.5, 79, .5), (5, 84, 1.2)], clarinet, .13)

# ---------- effects
P(bp(noise(.5), 500, 2200) * np.linspace(0, 1, int(.5 * SR)) ** 2, Z - .54, .22); P(roar(C['loud'] - Z, 1.2), Z, .3); P(thud(45, .5), Z, .7); P(quack(), Z + .22, .14, .4)
P(roar(.7), C['loud'] + .1, .12); P(roar(.5, 1.25), C['loud'] + 1.1, .12); P(quack(), W(1, 10) + .1, .2, -.3)
K = W(2, 5) - .1; [P(creak(.12, 700 + 100 * i, 900 + 100 * i), K - .28 + i * .1, .2) for i in range(3)]; bed.put(fade(bp(noise(C['meter'] - K + .1), 700, 5000), .1, .2), K, .4); P(whoosh(.7, 300, 1800), K, .4)
P(flick(), C['meter'] + .2, .2, .3); [P(flick(), Y + i * .07, .16, .3) for i in range(int((H - Y) / .07))]; P(slide(200, 1500, H - Y), Y, .1, .3); P(ding(1500, .5), H, .22, .3); P(roar(.9), H, .15)
P(crowd(1.6, 1.), C['concert'] + .05, .5); P(crowd(.9, 1.), C['concert'] + 1., .3); P(sigh(.8), W(4, 7) - .05, .35)
S1, S2 = W(5, 3) - .1, W(5, 7) + .28; P(roar(.35, 1.5), S1 + .05, .25, -.3); P(pop(250, 600, .12), S1, .3, -.3); P(pop(300, 700, .12), S2, .35, .3); P(roar(.2, 2.1), S2 + .04, .22, .3)
P(clang(90, .5, 4), O, .5); P(pop(700, 90, .22), O, .7); [P(flick(), O + i * .045, .3) for i in range(5)]; P(sigh(.7), O + .4, .25)
P(pop(700, 90, .22), M, .7); P(thud(48, .5), M, .4); bed.put(shimmer(1.), M + .1, .08); [P(rustle(.08, 3), C['years'] + .25 + i / 13 * (E1 - C['years'] - .25), .2) for i in range(14)]; P(ding(1760, .5), E1, .14)
[bed.put(bird(rng.uniform(2900, 4300)), t, .08, rng.uniform(-.8, .8)) for t in np.arange(C['quiet'] + .15, B - .2, .55)]; bed.put(wind(B - C['quiet'], 380), C['quiet'], .07); [P(step(.4), J + i * .12, .2, .5 - i * .05) for i in range(4)]
def blare(m, d): return harmonics(hz(m), d, [.7, 1, .9, .8, .6, .5, .35, .25], vib=.012) * env(d, .02, .06)
[P(blare(m, d), B + s, .34, .2) for m, s, d in ((67, 0, .13), (67, .16, .13), (72, .32, .7))]; P(blare(66, .22), B + .98, .24, .2); P(quack(), B + .55, .2, 0)
f.finish()
