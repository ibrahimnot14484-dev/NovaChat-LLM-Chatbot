"""Music and effects for What If a Cloud Fell on Your Head?: a light pizzicato waltz-about in C with some very heavy landings."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from score import *
f = Film(sys.argv[1]); W, C, N, P, mu, bed = f.W, f.C, f.N, f.P, f.mu, f.bed


def drip(k=1.): return pop(520 * k, 1500 * k, .07)
def quack():
    t = secs(.2); x = 2 * ((np.cumsum(300 - 420 * t) / SR) % 1) - 1; return bp(x, 700, 2400) * np.sin(np.pi * t / .2) ** .5
def flump(d=.7):  # something soft and enormous
    t = secs(d); return fade(lp(noise(d), 900) * np.exp(-t * 7) * np.minimum(1, t * 60) + thud(48, d)[:len(t)] * .9, .002, .1)
def rain(d, f0=2500): return bp(noise(d), f0 * .5, f0 * 2.4) * (.6 + .4 * lp(noise(d), 9) / .2).clip(.2, 1.4)
def wobble(d, f0=90):
    t = secs(d); return fade(np.sin(np.cumsum(f0 * (1 + .5 * np.sin(2 * np.pi * 5 * t))) / SR * 2 * np.pi) * (.6 + .4 * np.sin(2 * np.pi * 5 * t)) + lp(noise(d), 300) * .3, .05, .15)
def scream(d=.5, a=700, b=900):
    t = secs(d); return fade(np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, len(t)) * (1 + .03 * np.sin(2 * np.pi * 9 * t))) / SR), .02, .1)
bells = lambda at, notes, g=.13: [mu.put(celesta(m), at + i * .07, g, -.4 + i * .8 / max(1, len(notes) - 1)) for i, m in enumerate(notes)]

# ---------- music
H0 = W(0, 7) - .02; a = beats(0, H0, 4); f.band(a, ['C', 'C', 'G7', None], 1, 'pizz'); f.tune(a, [(0, 79, .5), (.5, 76, .5), (1, 72, .5), (1.5, 76, .5)], clarinet, .2); f.tune(beats(W(0, 4) - .1, H0, 6), [(k, 84 - 2 * k, 1) for k in range(6)], clarinet, .2)
mu.put(tuba(36, .5), H0, .5)
a = beats(C['pillow'], C['tonnes'], 4); f.pad(a(0), a(4), (60, 64, 67, 71), .07, 0, .3); f.tune(a, [(0, 84, 1), (1, 88, 1), (2, 91, 1), (3, 95, 1)], celesta, .16)
a = beats(C['tonnes'], C['elephants'], 6); f.tune(a, [(k, 43 + k, .8) for k in range(5)], tuba, .3, 0); f.tune(a, [(k + .5, 67 + k, .4) for k in range(5)], pizz, .35); mu.put(tuba(36, .7), W(1, 12), .5)
a = beats(C['elephants'], C['why'], 6); f.band(a, ['C', 'C', 'F', 'F', 'G7', 'C'], 1.1); f.tune(a, [(0, 48, .5), (.5, 52, .5), (1, 55, 1), (2, 53, .5), (2.5, 57, .5), (3, 60, 1), (4, 59, .5), (4.5, 55, .5), (5, 48, .8)], tuba, .34, .1)
a = beats(C['why'], C['slowly'], 4); f.band(a, ['Am', 'Am', 'D7', 'D7'], .8, 'pizz'); f.tune(a, [(2, 69, .5), (2.5, 72, .5), (3, 74, .9)], clarinet, .17)
a = beats(C['slowly'], C['drops'], 6); [mu.put(strings(m, C['drops'] - C['slowly'], .1, .3, 14), a(0), .08) for m in (56, 62, 68, 74)]; f.tune(a, [(2, 67, .6), (3, 66, .6), (4, 65, .6), (5, 64, .8)], pizz, .5)
a = beats(C['drops'], C['rising'], 6); f.pad(a(0), a(6), (60, 64, 67, 74), .06, 0, .3); f.tune(a, [(k / 2 + 1, m, .5) for k, m in enumerate((88, 84, 91, 86, 95, 88, 91, 84, 96, 91))], celesta, .11)
a = beats(C['rising'], C['go'], 6); f.pad(a(0), a(6), (53, 60, 65, 69), .09, 0, .4); f.tune(a, [(0, 72, 1), (1, 76, 1), (2, 77, 1), (3, 81, 1.4), (4.5, 79, 1.2)], strings, .16)
G = W(5, 6) - .06; f.tune(beats(C['go'], G, 5), [(k, 60 + k, .7) for k in range(5)], pizz, .5); mu.put(cymbal(.9), G, .1)
a = beats(C['puddle'], C['wet'], 9); f.band(a, ['C', 'C', 'G7', 'G7', 'C', 'C', None, None, None], .8, 'pizz'); f.tune(a, [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2, 74, .5), (2.5, 71, .5), (3, 67, 1), (4, 64, 1), (6, 60, .5), (7, 59, .5), (8, 55, .8)], clarinet, .17)
a = beats(C['wet'], C['squeeze'], 4); f.tune(a, [(0, 72, .4), (1, 76, .4)], pizz, .45)
B = W(8, 6) - .15; [mu.put(strings(m, B - C['squeeze'], .3, .05, 12), C['squeeze'], .1) for m in (55, 61, 64)]; f.tune(beats(C['squeeze'], B, 8), [(k, 60 + k, .9) for k in range(8)], clarinet, .13); a = beats(B, C['above'], 6); f.band(a, ['F', 'F', 'Dm', 'Dm', 'G7', 'G7'], .9); f.tune(a, [(0, 53, .9), (1, 57, .9), (2, 50, .9), (3, 57, .9), (4, 43, 1.5)], tuba, .3, 0)
Y = W(8, 16) - .05; f.pad(C['above'], Y + .42, (41, 53, 56, 62), .2, 8)
a = beats(C['light'], C['offended'], 6); f.band(a, ['C', 'C', 'Am', 'Am', 'F', 'G7'], .85, 'pizz'); f.tune(a, [(0, 76, 1), (1, 79, 1), (2, 81, .5), (2.5, 79, .5), (3, 76, 1), (4, 77, 1), (5, 74, .9)], accordion, .1)
T = C['offended']; mu.put(tuba(43, .3), W(9, 11) - .05, .45); H1 = T + 1.28; f.tune(beats(T + 1.02, H1, 5), [(k, 84 - 3 * k, 1) for k in range(5)], clarinet, .18); [mu.put(tuba(m, d), H1 + s, .45) for m, s, d in ((36, 0, .3), (43, .5, .2), (48, .72, .4))]; bells(H1 + .72, (72, 76, 79, 84), .1)

# ---------- effects
P(whoosh(.6, 1800, 250), W(0, 4) - .1, .3); P(flump(), H0, .9); P(boing(150, .4), H0 + .04, .2)
T = C['pillow']; bed.put(wind(N['pillow'] - T, 420), T, .13); P(sigh(.7), T + .3, .3, -.2)
T = C['tonnes']; P(flump(.4), T + .3, .5); [P(flick(), T + .35 + i * .05, .16, .2) for i in range(int((W(1, 12) - T - .35) / .05))]; P(clang(210, .7, 6), W(1, 12), .5); P(boing(120, .5), W(1, 12) + .06, .35); P(creak(.4, 90, 60), W(1, 12) + .1, .3)
T = C['elephants']; HE = W(2, 3) - .05
def trumpet(d=.55):
    t = secs(d); fr = 300 + 330 * np.sin(np.pi * np.minimum(1, t / d * 1.2)) + 14 * np.sin(2 * np.pi * 27 * t); return fade(bp(2 * ((np.cumsum(fr) / SR) % 1) - 1, 400, 3000), .02, .1)
P(trumpet(), T + .12, .3, .3); [P(thud(rng.uniform(55, 90), .25), HE - .1 + q * .5 + .22, .22, rng.uniform(-.7, .7)) for q in rng.random(26)]; P(trumpet(.4), HE + .55, .16, -.5); P(whoosh(.7, 300, 900), T + .5, .2)
T = C['why']; P(slap(), W(3, 4) - .05, .15, -.2); P(pop(300, 560, .1), W(3, 4), .3)
T = C['slowly']; P(scream(.55, 620, 980), W(3, 6), .13, -.1); P(scream(.7, 980, 840), W(3, 6) + .6, .08, -.1); [P(flap(4, 13), T + .1 + i * .4, .14, .4) for i in range(4)]; P(quack(), W(3, 9) + .15, .28, .4); bed.put(wind(N['slowly'] - T, 500), T, .12)
T = C['drops']; P(whoosh(.45, 400, 2400), T, .35); P(pop(200, 700, .18), T + .3, .4); [P(drip(rng.uniform(.8, 1.5)), T + .4 + i * .19, .16, rng.uniform(-.7, .7)) for i in range(9)]
T = C['rising']; bed.put(wind(N['rising'] - T, 900), T, .24); P(whoosh(.6, 300, 1300), W(4, 11) - .05, .3); [P(pop(500 + 90 * i, 900 + 120 * i, .08), W(4, 11) + i * .09, .16, pan(i)) for i in range(4)]
P(gulp(), C['go'] + .4, .4); P(pop(120, 500, .2), G, .7); bed.put(fade(rain(N['go'] - G + .35), .02, .3), G, .4); P(whoosh(.5, 1500, 400), G, .35)
T = C['puddle']; P(slap(), T + .32, .3); P(slap(), T + .72, .3); [P(drip(rng.uniform(.6, 1)), T + .2 + i * .22, .12, pan(i)) for i in range(4)]; P(wood(420), W(6, 8) + .1, .45, .3); P(quack(), W(6, 11) + .15, .28, -.2)
T = C['wet']; P(whoosh(.25, 700, 2200), T + .05, .25); P(drip(1.3), W(7, 3) - .02, .6); P(slap(), W(7, 3) + .14, .14)
T = C['squeeze']; P(creak(B - T, 200, 640), T, .22); bed.put(wobble(C['above'] - B, 70), B, .22); P(pop(90, 420, .3), B, .8); P(boing(80, .7), B + .05, .5); P(ratchet(.3, 12), W(8, 10) - .1, .25); P(ding(1500, .4), W(8, 10) + .2, .1)
T = C['above']; F = Y + .42; HB = F + .32; bed.put(wobble(F - T, 55), T, .34); P(whoosh(.2, 600, 1800), Y + .02, .22, .4); P(whoosh(.36, 1500, 180), F, .6); P(thud(40, .9), HB, 1.); P(lp(noise(.9), 2600) * np.exp(-secs(.9) * 4), HB, .95); bed.put(fade(rain(1.2, 1800) * np.exp(-secs(1.2) * 2.4), .02, .3), HB + .1, .5)
T = C['light']; [P(drip(rng.uniform(.7, 1.4)), T + i * .17 + rng.random() * .1, .13, pan(i)) for i in range(17)]; P(ding(2300, .4), W(9, 9), .08, -.3)
T = C['offended']; P(whoosh(.28, 1600, 250), T + 1.02, .35); P(flump(), H1, .95, -.2); P(boing(150, .4), H1 + .04, .2, -.2); [P(drip(rng.uniform(.7, 1.3)), H1 + .2 + i * .2, .1, pan(i)) for i in range(5)]
for s in ('title', 'why', 'go', 'wet', 'light', 'offended'): [bed.put(bird(rng.uniform(2900, 4300)), t, .05, rng.uniform(-.8, .8)) for t in np.arange(C[s] + .2, N[s] - .4, .8)]
f.finish()
