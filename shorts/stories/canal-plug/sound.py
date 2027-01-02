"""Music and effects for The Day They Pulled the Plug: a village brass band that loses its water."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from score import *
f = Film(sys.argv[1]); W, C, N, P, mu, bed = f.W, f.C, f.N, f.P, f.mu, f.bed


def gurgle(d=1.2, f0=120, rate=11):
    """Water leaving a bath."""
    out = np.zeros(int((d + .2) * SR)); t = 0
    while t < d:
        k = t / d; x = pop(f0 * rng.uniform(.8, 1.4) * (1 + k), f0 * rng.uniform(1.8, 3) * (1 + k), rng.uniform(.05, .13)); j = int(t * SR); out[j:j + len(x)] += x * rng.uniform(.4, 1); t += rng.uniform(.5, 1.4) / rate
    return lp(out, 1800)


def splosh(d=.9, big=1.):
    t = secs(d); return fade(lp(noise(d), 1800) * np.exp(-t * 6) * np.minimum(1, t * 90) + bp(noise(d), 1500, 6000) * np.exp(-t * 9) * .5 + thud(70, d)[:len(t)] * big * .7, .002, .1)


def chainy(d=.5, n=10):
    out = np.zeros(int((d + .25) * SR))
    for i in range(n): x = clang(rng.uniform(900, 2100), .14, 24); j = int((i + rng.random() * .6) / n * d * SR); out[j:j + len(x)] += x * rng.uniform(.3, 1)
    return out


def quack():
    t = secs(.2); x = 2 * ((np.cumsum(300 - 420 * t) / SR) % 1) - 1; return bp(x, 700, 2400) * np.sin(np.pi * t / .2) ** .5
def lark(): return bird(rng.uniform(2900, 4300))
kick = lambda at, k, g=.3: mu.put(thud(62, .25), at(k), g)

# ---------- music: a brass band in F
a = beats(0, C['plug'], 8); f.band(a, ['F', 'F', 'C7', 'C7', 'F', 'F', 'Bb', 'C7'])
f.tune(a, [(0, 72, .5), (.5, 72, .5), (1, 77, 1), (2, 76, .5), (2.5, 74, .5), (3, 72, .5), (3.5, 70, .5), (4, 69, 1), (5, 72, .5), (5.5, 77, .4), (6, 82, .9), (7, 79, .45), (7.5, 76, .45)], clarinet, .2)
a = beats(C['plug'], C['junk'], 4); f.tune(a, [(0, 53, .4), (1, 48, .4), (2, 53, .9)], tuba, .32, 0); f.tune(a, [(3, 77, .4), (3.5, 72, .4)], pizz, .4)
a = beats(C['junk'], C['heave'], 10); f.band(a, ['F', 'F', 'F', 'F', 'Gm', 'Gm', 'C7', 'C7', 'C7', 'C7'], .9)
f.tune(a, [(0, 69, .5), (.5, 70, .5), (1, 72, .5), (1.5, 69, .5), (2, 65, 1), (3, 72, .8), (4, 74, .5), (4.5, 70, .5), (5, 67, .9), (6, 70, .5), (6.5, 72, .5), (7, 73, .5), (7.5, 74, .5), (8, 75, .5), (8.5, 76, 1.2)], clarinet, .17)
a = beats(C['heave'], C['tea'], 4); f.band(a, ['F', 'F', 'Bb', 'C7']); f.tune(a, [(0, 77, .5), (.5, 81, .5), (1, 84, 1), (2, 82, .5), (2.5, 79, .5), (3, 76, .8)], clarinet, .19)
a = beats(C['tea'], C['gone'], 6); f.band(a, ['Bb', 'Bb', 'F', 'F', 'C7', 'F'], .7, 'pizz'); f.tune(a, [(0, 74, 1), (1, 77, 1), (2, 76, .5), (2.5, 74, .5), (3, 72, 1), (4, 70, .7), (5, 69, .9)], accordion, .11)
gone = W(4, 7) - .3; a = beats(C['gone'], gone, 4); f.band(a, ['F', 'F', 'Dm', 'Dm'], .8, 'pizz')
f.tune(beats(gone, C['bath'], 4), [(.3, 53, .7), (1, 52, .7), (1.7, 51, .7), (2.4, 50, 1.4)], tuba, .34, 0)
a = beats(C['bath'], C['built'], 6); f.band(a, ['F', 'C7', 'F', 'C7', None, None], .7, 'pizz'); b = W(5, 10) - .06; [mu.put(celesta(m), b + i * .07, .13, -.3 + i * .15) for i, m in enumerate((77, 81, 84, 89))]
a = beats(C['built'], C['burned'], 9)
for k, (lo, hi) in enumerate([(53, (60, 65, 69)), (0, 0), (0, (60, 65, 69))] * 3):  # a stately minuet
    if lo: mu.put(harmonics(hz(lo - 12), .4, [1, .6, .4, .3]) * env(.4, .01, .1, decay=4), a(k), .16)
    if hi: [mu.put(pluck(m + (-1 if k > 5 else 0), .4, .95, .985, .06), a(k), .09, pan(i, .3)) for i, m in enumerate(hi)]
f.tune(a, [(0, 77, 1), (1, 76, .5), (1.5, 74, .5), (2, 72, 1), (3, 74, .5), (3.5, 72, .5), (4, 70, .5), (4.5, 69, .5), (5, 70, 1), (6, 67, 1), (7, 69, .5), (7.5, 70, .5), (8, 72, .9)], lambda m, d: pluck(m, d + .2, .95, .99, .06), .24)
f.pad(C['burned'], C['unknown'] + .1, (41, 53, 56, 62), .16, 9); f.pad(C['unknown'], C['whirl'], (65, 69, 72, 76), .06, 0, .5); a = beats(C['unknown'], C['whirl'], 6); f.tune(a, [(k, m, .9) for k, m in enumerate((89, 84, 81, 88, 84, 77))], celesta, .12)
a = beats(C['whirl'], C['boats'], 8); f.tune(a, [(k, 84 - k * 3, 1) for k in range(8)], clarinet, .2); [mu.put(strings(m, C['boats'] - C['whirl'], .1, .1, 13), C['whirl'], .08) for m in (53, 59, 62)]
a = beats(C['boats'], C['chain'], 4); f.tune(a, [(0, 48, .8), (1, 47, .8), (2, 46, .8)], tuba, .3, 0); mu.put(tuba(41, .7), W(8, 12), .4)
a = beats(C['chain'], C['first'], 8); f.band(a, ['F', 'F', 'Bb', 'Bb', 'C7', 'C7', None, None], .85); f.tune(a, [(0, 72, .5), (.5, 72, .5), (1, 77, 1), (2, 74, .5), (2.5, 77, .5), (3, 82, .8), (4, 79, .5), (4.5, 76, .5), (5, 72, .8)], clarinet, .17)
P0 = C['first'] + 1.62; a = beats(C['first'], P0, 4); f.band(a, ['F', 'F', 'C7', None], .9); f.tune(a, [(0, 77, .5), (.5, 81, .5), (1, 84, 1), (2, 82, .5), (2.5, 79, .4)], clarinet, .17)
[mu.put(tuba(m, .24), P0 + .3 + i * .22, .42) for i, m in enumerate((53, 48))]; mu.put(tuba(41, .5), P0 + .72, .5); [mu.put(clarinet(m, .4), P0 + .72, .09) for m in (69, 72, 77)]

# ---------- effects
PL = W(0, 6) + .02; [P(chainy(.5, 7), t, .16, .3) for t in np.arange(.1, PL - .3, .55)]; P(creak(.8, 120, 260), PL - .85, .28); P(pop(130, 620, .16), PL, .8, .3); P(splosh(1.1, 1.4), PL, .62, .4); P(whoosh(.8, 500, 1600), PL + .15, .2); [P(thud(80, .2), PL + .2 + i * .04, .3, -.3) for i in range(3)]; P(wood(170), PL + 1.03, .6, .1); P(thud(70, .3), PL + 1.03, .5); P(chainy(.4, 9), PL + 1.0, .2, .2)
T = C['plug']; P(wood(150), T + .22, .5, -.3); P(thud(66, .3), T + .22, .5, -.3); P(chainy(.3, 6), T + .22, .18, -.2); P(quack(), T + .26, .3, .4); P(quack(), W(1, 5) + .35, .22, .4)
T = C['junk']; [(P(whoosh(.3, 500, 1800), T + s, .18, pan(i)), P(x, T + s + .34, g, -.4)) for i, (s, x, g) in enumerate([(.02, clang(520, .5, 9), .3), (.36, thud(85, .3), .5), (.72, clang(880, .6, 8), .3), (1.0, pop(260, 170, .1), .4), (1.2, thud(120, .15), .4)])]
H = W(2, 12); P(clang(300, .8, 6), H, .35, .3); P(chainy(.5, 10), H, .26, .2); P(splosh(.4, .3), H, .2, .4); P(creak(.5, 110, 180), W(2, 14), .22)
U, X = W(3, 2) - .05, W(3, 5) + .02; P(splosh(.8), U, .42, .4); P(chainy(.4, 9), U, .22); P(whoosh(.55, 400, 2600), X, .5, -.1); P(thud(60, .5), X + .52, .5); P(clang(240, .6, 9), X + .54, .2)
S = W(3, 14) - .12; [P(bp(noise(.22), 900, 3200) * np.sin(np.pi * secs(.22) / .22), S + .1 * i, .16, pan(i, .4)) for i in range(3)]; bed.put(gurgle(N['tea'] - C['tea'], 90, 7), C['tea'] + .4, .16, .5); P(ding(1900, .3), C['tea'] + .15, .06)
T = C['gone']; [P(step(.4), T + .05 + i * .1, .18, pan(i, .3)) for i in range(6)]; P(whoosh(.4, 1600, 300), gone, .4); bed.put(wind(C['bath'] - gone, 480), gone, .16); [P(slap(), gone + .5 + i * .2, .1, .4) for i in range(4)]; P(quack(), gone + .75, .3)
T = C['bath']; [P(slap(), T + .25 + i * .14, .1, pan(i, .2)) for i in range(7)]; [P(pop(400, 1000 + 80 * i, .07), b + i * .13, .15, rng.uniform(-.5, .5)) for i in range(7)]; P(quack(), b + .1, .2)
Y, D = W(6, 3) + .05, W(6, 12) - .05; P(chainy(.4, 8), Y - .35, .2); P(wood(130), Y, .7); P(thud(58, .4), Y, .55); P(crowd(.9, .6), Y + .06, .3); P(pop(140, 480, .15), D, .55); bed.put(gurgle(1.2, 110, 14), D + .1, .3)
T = C['burned']; bed.put(bp(noise(N['burned'] - T), 300, 1400) * (.5 + .5 * rng.random(int((N['burned'] - T) * SR)) ** 6), T, .2); [P(flick(), W(7, 2) + i * .09 + rng.random() * .05, .3, rng.uniform(-.6, .6)) for i in range(15)]; P(whoosh(.7, 300, 1200), W(7, 3), .34)
T = C['unknown']; bed.put(lp(noise(N['unknown'] - T), 260), T, .4); [P(pop(300, 700 + 60 * i, .09), T + .15 + i * .25, .13, rng.uniform(-.6, .6)) for i in range(8)]
T = C['whirl']; bed.put(lp(noise(N['whirl'] - T), 1100) * np.linspace(.5, 1, int((N['whirl'] - T) * SR)), T, .4); bed.put(gurgle(N['whirl'] - T, 90, 16), T, .5); [P(quack(), T + .15 + i * .3, .3, -.6 + i * .4) for i in range(4)]
M = W(8, 12) - .05; P(creak(.6, 90, 150), M - .5, .3, .3); P(lp(splosh(.7, 2), 700), M + .16, .8); P(thud(46, .6), M + .16, .6); P(sigh(.5), C['boats'] + .2, .2)
T = W(9, 6) - .05; P(chainy(.4, 9), T, .24, .2); P(chainy(.4, 7), T + .5, .14, .2); P(slap(), W(9, 10) + .04, .4, -.3); P(gulp(), W(9, 10) + .3, .3)
P(chainy(.5, 9), P0 - .55, .22, .4); P(creak(.4, 200, 420), P0 - .42, .2, .4); P(pop(130, 640, .16), P0, .85, .4); P(splosh(.8, .8), P0, .4, .4); bed.put(gurgle(.95, 100, 15), P0 + .1, .5, .3); P(quack(), P0 + .34, .4, .4)
for s in ('pull', 'junk', 'hooked', 'heave', 'tea', 'chain', 'first'): [bed.put(lark(), t, .05, rng.uniform(-.8, .8)) for t in np.arange(C[s] + .2, N[s] - .5, .9)]
for s in ('pull', 'junk', 'hooked', 'heave', 'chain'): bed.put(waves(N[s] - C[s]), C[s], .07, .4)
f.finish()
