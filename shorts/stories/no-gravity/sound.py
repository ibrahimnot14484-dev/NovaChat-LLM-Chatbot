"""Music and effects for What If Gravity Quit for One Second?: a bouncy groove in G that floats off whenever gravity does."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from score import *
f = Film(sys.argv[1]); W, C, N, P, mu, bed = f.W, f.C, f.N, f.P, f.mu, f.bed


def quack():
    t = secs(.2); x = 2 * ((np.cumsum(300 - 420 * t) / SR) % 1) - 1; return bp(x, 700, 2400) * np.sin(np.pi * t / .2) ** .5
def slide(a, b, d): t = secs(d); return fade(np.sin(2 * np.pi * np.cumsum(a * (b / a) ** (t / d) * (1 + .012 * np.sin(2 * np.pi * 7 * t))) / SR) + .25 * np.sin(4 * np.pi * np.cumsum(a * (b / a) ** (t / d)) / SR), .02, .06)  # slide whistle
def bark(): t = secs(.13); x = 2 * ((np.cumsum(520 - 2300 * t * .6) / SR) % 1) - 1; return bp(x, 350, 1900) * np.sin(np.pi * t / .13) ** .6
def lever(at, p=0.): P(ratchet(.14, 6), at - .1, .35, p); P(clang(260, .4, 9), at, .4, p); P(thud(75, .3), at, .6, p)
def powerdown(d=.9): t = secs(d); return fade(np.sin(2 * np.pi * np.cumsum(320 * np.exp(-t * 2.6) + 30) / SR) * np.exp(-t * 1.5), .005, .2)
def floaty(a, b, notes, g=.075): f.pad(a, b, notes, g, 0, .35); n = f.nbeats(a, b, 260); at = beats(a, b, n); [mu.put(celesta(notes[(k * 2) % len(notes)] + 12 + 12 * (k % 3 == 2)), at(k), .085, pan(k)) for k in range(n)]
kick = lambda at, g=.4: mu.put(thud(58, .22), at, g)
def groove(a, b, chords, g=1.):
    n = len(chords); at = beats(a, b, n); f.band(at, chords, g, 'walk'); [kick(at(k), .3 * g) for k in range(0, n, 2)]; [mu.put(snap(), at(k), .16 * g, .2) for k in range(1, n, 2)]; return at

# ---------- music
Q = W(0, 3) + .02; a = groove(0, Q, ['G', 'G']); f.tune(a, [(0, 74, .45), (.5, 79, .45), (1, 78, .3), (1.33, 76, .3), (1.66, 74, .3)], clarinet, .2)
floaty(Q + .1, C['still'], (67, 71, 74, 78))
a = groove(C['still'], C['two'], ['G', 'G', 'C7', 'C7', 'G', 'D7'], .7); f.tune(a, [(0, 55, .4), (1, 59, .4), (2, 60, .4), (2.5, 61, .4), (3, 62, .9), (4, 55, .5)], pizz, .5)
a = groove(C['two'], C['jumped'], ['Em', 'Em', 'A7', 'A7', 'D7', 'D7'], .7); f.tune(a, [(1, 76, .4), (1.5, 78, .4), (2, 79, .8), (4, 74, .4), (4.5, 72, .4), (5, 71, .4)], clarinet, .16)
J = W(3, 4) - .22; a = groove(C['jumped'], J, ['G', 'D7'], .9); floaty(J + .1, C['slows'], (63, 67, 70, 74), .09)
a = groove(C['slows'], C['nothing'], ['G', 'G', 'C7', 'C7', 'G', 'D7'], .8); f.tune(beats(C['slows'] + .25, W(4, 4) - .02, 8), [(k, m, .9) for k, m in enumerate((67, 71, 74, 79, 79, 74, 71, 67))], clarinet, .2)
floaty(C['nothing'], C['sail'], (66, 70, 73, 78), .09); a = beats(C['sail'], C['hoop'], 6); f.pad(a(0), a(6), (60, 64, 67, 71), .09, 0, .3); f.tune(a, [(k, 67 + m, .95) for k, m in enumerate((0, 2, 4, 5, 7, 9))], strings, .18); f.tune(a, [(k + .5, 79 + m, .4) for k, m in enumerate((0, 2, 4, 5, 7, 9))], celesta, .1)
a = groove(C['hoop'], C['ends'], ['G', 'G', 'Em', 'D7'], .75); f.tune(a, [(0, 79, .5), (.5, 83, .5), (1, 86, .9), (2, 84, .5), (2.5, 81, .5), (3, 78, .8)], clarinet, .17)
E = W(6, 3) - .05; F = E + .42; f.tune(beats(C['ends'], E, 3), [(0, 74, .8), (1, 74, .8), (2, 74, .8)], pizz, .4)
a = groove(C['running'], W(7, 6) - .15, ['G', 'G', 'C7', 'C7'], 1.); f.tune(a, [(k / 2, m, .45) for k, m in enumerate((67, 71, 74, 71, 72, 76, 79, 76))], clarinet, .18); floaty(W(7, 6) - .1, C['dog'], (67, 71, 74, 79))
for s, ch, n in (('dog', ['C7', 'C7'], (72, 76, 79, 84)), ('football', ['A7', 'A7'], (73, 76, 81, 85)), ('pancake', ['D7', 'D7', 'D7'], (74, 78, 81, 86, 90, 86))): a = groove(C[s], N[s], ch, .85); f.tune(a, [(k / 2, m, .45) for k, m in enumerate(n)], clarinet, .17)
D = W(9, 6) - .04; f.pad(C['down'], D - .3, (62, 65, 68, 71), .11, 11); f.tune(beats(D - .3, D, 6), [(k, 86 - 4 * k, 1) for k in range(6)], clarinet, .2); [mu.put(tuba(m, d), D + t, .5) for m, t, d in ((43, 0, .3), (38, .4, .2), (31 + 12, .75, .3))]
L = W(10, 8) + .62; a = groove(C['joy'], W(10, 8), ['G', 'G', 'C7', 'C7', 'G', 'D7'], .8); f.tune(a, [(0, 74, .45), (.5, 79, .45), (1, 78, .45), (1.5, 76, .45), (2, 76, .5), (2.5, 72, .5), (4, 71, .5), (4.5, 74, .5), (5, 78, .5)], clarinet, .16); mu.put(clarinet(79, .4), W(10, 8), .18); mu.put(tuba(43, .3), W(10, 8), .45)
floaty(L + .1, f.END - .1, (67, 71, 74, 78), .1)

# ---------- effects
lever(Q, -.3); P(powerdown(), Q + .05, .5); P(slide(300, 1100, .8), Q + .2, .11, .2); P(whoosh(.8, 300, 1500), Q + .05, .3); [P(pop(300 + 90 * i, 700 + 160 * i, .09), Q + .12 + i * .13, .2, pan(i)) for i in range(5)]
P(quack(), Q + .45, .28, .3); P(slurp := bp(noise(.3), 900, 3000) * np.sin(np.pi * secs(.3) / .3), W(1, 5) + .15, .2); P(bark(), C['still'] + .9, .22, -.4); P(bark(), C['still'] + 1.12, .2, .1)
P(wood(520), W(2, 3) + .08, .4, .3); P(slide(420, 540, .7), C['two'] + .15, .1)
P(boing(190, .4), J, .4); P(slide(280, 1250, C['slows'] - J - .1), J + .02, .15); P(whoosh(.5, 400, 1600), J, .3)
T = C['slows']; X = W(4, 4) - .02; P(boing(180, .35), T + .25, .3); P(slide(400, 900, .5), T + .28, .08); P(slide(900, 350, X - T - .8), T + .8, .09); P(thud(70, .3), X, .7); P(slap(), X, .3); P(pop(200, 420, .12), W(4, 1), .35, -.3)
T = C['nothing']; P(whoosh(.22, 1800, 500), T, .3); P(pop(500, 220, .12), T + .12, .35, -.4); P(slide(350, 1300, N['nothing'] - T - .15), T + .12, .13); [P(step(.3), T + .1 + i * .11, .14, .2) for i in range(9)]
T = C['sail']; bed.put(wind(N['hoop'] - T, 700), T, .22); [P(flap(3, 14), T + .2 + i * .45, .14, .4) for i in range(3)]; [P(ding(900 + 300 * i, .5), T + .28 + i * .52, .1, -.3) for i in range(3)]
P(quack(), W(5, 9) + .16, .3, .4)
P(ding(1760, .9), E, .3); P(gulp(), E + .2, .45); P(slide(1400, 220, .6), F, .24); P(whoosh(.5, 2200, 300), F, .35); P(thud(60, .5), F + .62, .7, -.2)
T = C['running']; A0 = W(7, 6) - .15; [P(step(.5), T + .04 + i * .105 + rng.random() * .03, .2, pan(i, .5)) for i in range(int((A0 - T) / .105))]; P(whoosh(.7, 300, 1500), A0, .35); [P(slide(300 + 90 * i, 900 + 200 * i, .6), A0 + i * .08, .06, pan(i)) for i in range(3)]
T = C['dog']; [P(bark(), T + s, .34, .1) for s in (.25, .45, .95)]; P(whoosh(.4, 400, 1200), T, .2)
T = C['football']; P(thud(110, .15), T + .22, .8, .1); P(pop(300, 180, .08), T + .22, .5); P(slide(500, 1700, .55), T + .26, .13, .3)
T = C['pancake']; P(bp(noise(N['pancake'] - T), 2500, 7000) * .7, T, .06); [P(pop(320 + 80 * i, 800 + 150 * i, .1), T + .32 + i * .12, .35, .3) for i in range(4)]; P(slide(400, 1500, .7), T + .4, .1, .3)
bed.put(wind(D - .3 - C['down'], 500), C['down'], .18); P(whoosh(.32, 2600, 200), D - .3, .6); P(thud(44, .9), D, 1.); P(clang(130, .8, 4), D, .3); P(lp(noise(.6), 1500) * np.exp(-secs(.6) * 6), D, .7); [P(slap(), D + s, .5, p) for s, p in ((.1, .4), (.22, .1), (.3, .5), (.4, -.5))]; [P(thud(120, .12), D + s, .3 * .7 ** i, .5) for i, s in enumerate((.45, .9))]; P(bark(), D + .55, .2, -.2)
P(ratchet(.2, 6), L - .45, .16, .3); P(gulp(), L - .3, .35, -.3); lever(L, .3); P(powerdown(), L + .05, .5); P(slide(300, 1300, .75), L + .12, .16, -.2); P(whoosh(.7, 300, 1600), L + .05, .35); P(quack(), L + .38, .34, .4)
for s in ('still', 'two', 'jumped', 'slows', 'running', 'joy'): [bed.put(bird(rng.uniform(2900, 4300)), t, .04, rng.uniform(-.8, .8)) for t in np.arange(C[s] + .2, N[s] - .4, .8)]
f.finish()
