"""Music and effects for The Bus That Jumped Tower Bridge: a cheeky London walk in Bb, one drum roll and a very big landing."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from score import *
f = Film(sys.argv[1]); W, C, N, P, mu, bed = f.W, f.C, f.N, f.P, f.mu, f.bed


def engine(d, f0=46, f1=None, rough=.5):  # an old diesel, revving from f0 to f1
    t = secs(d); q = np.cumsum(np.linspace(f0, f1 or f0, len(t)) * (1 + .02 * np.sin(2 * np.pi * 6 * t))) / SR; x = 2 * (q % 1) - 1 + .6 * np.sign(np.sin(2 * np.pi * q * 2)); return fade(lp(x, 420) * (.8 + .2 * np.sin(2 * np.pi * q / 2)) + lp(noise(d), 700) * rough * .3, .06, .12)
def parp(): return fade(sum(harmonics(hz(m), .3, [1, .8, .6, .5, .3]) for m in (57, 61)), .01, .05)  # the horn
def handbell(n=5, gap=.14): out = np.zeros(int((n * gap + .5) * SR)); [out.__setitem__(slice(j := int(i * gap * SR), j + len(x := ding(1240 if i % 2 else 1310, .45))), out[j:j + len(x)] + x) for i in range(n)]; return out
def conductor(): return np.concatenate([ding(2050, .16), ding(2050, .5)])  # ting-ting
def roll(a, b, g=.12): [mu.put(brush(.07), t, g * (.4 + .6 * (t - a) / (b - a)), .1) for t in np.arange(a, b, .055)]
def swing(a, b, chords, g=1.): at = beats(a, b, len(chords)); f.band(at, chords, g, 'walk'); return at
def scream(d=.6): return sum(fade(harmonics(rng.uniform(420, 760), d, [1, .5, .3], vib=.03) * env(d, .03, .15), .01, .1) for _ in range(5)) * .4

# ---------- music
J = W(0, 5) - .12; a = swing(0, J - .5, ['Bb', 'Bb', 'Eb7', 'F7']); f.tune(a, [(0, 74, .6), (.66, 72, .3), (1, 70, .6), (1.66, 74, .3), (2, 79, .6), (2.66, 77, .3), (3, 75, .9)], clarinet, .19); roll(J - .5, J)
f.pad(J, C['really'], (58, 62, 65, 70), .11, 9); f.tune(beats(J, C['really'], 6), [(k, 70 + 3 * k, .9) for k in range(6)], clarinet, .16)
a = swing(C['really'], C['opens'], ['Bb', 'G7', 'Cm', 'F7'], .8); f.tune(a, [(0, 58, .4), (1, 74, .6), (1.66, 71, .3), (2, 72, .6), (2.66, 75, .3), (3, 77, .8)], clarinet, .17)
a = beats(C['opens'], C['stops'], 6); f.pad(a(0), a(6), (58, 62, 65, 69), .1, 0, .5); f.tune(a, [(0, 70, 1), (1, 77, 1), (2, 74, 1), (3, 79, 2), (5, 77, .9)], strings, .2); [mu.put(celesta(m), a(k * .5 + 1), .08, pan(k)) for k, m in enumerate((82, 86, 89, 93, 89, 86))]
a = swing(C['stops'], C['nobody'], ['Eb', 'Eb', 'Bb', 'F7'], .8); f.tune(a, [(0, 75, .6), (.66, 74, .3), (1, 72, .6), (1.66, 70, .3), (2, 74, .9)], clarinet, .16)
nob = W(4, 3) - .08; f.tune(beats(C['nobody'], nob, 3), [(0, 65, .6), (1, 65, .6), (2, 64, .6)], pizz, .45); mu.put(tuba(46, .3), nob + .55, .35); mu.put(tuba(41, .5), nob + .85, .35)
a = swing(C['albert'], C['rise'], ['Bb', 'Bb', 'Gm', 'Gm', 'Cm', 'F7']); f.tune(a, [(0, 82, .4), (.66, 82, .3), (1, 81, .6), (1.66, 79, .3), (2, 77, .6), (2.66, 74, .3), (3, 70, .9), (4, 75, .6), (4.66, 77, .3), (5, 79, .8)], lambda m, d: fade(np.sin(2 * np.pi * hz(m) * secs(d) + .3 * np.sin(2 * np.pi * 6 * secs(d))), .02, .05), .1)
f.pad(C['rise'], C['river'], (46, 58, 61, 64), .14, 10); f.tune(beats(C['rise'], C['river'], 5), [(k, 46 + k, .9) for k in range(5)], tuba, .3, 0)
f.pad(C['river'], W(6, 9) - .12, (49, 55, 58, 64), .15, 12); f.tune(beats(C['river'] + .3, W(6, 9) - .12, 8), [(k, 84 - 3 * k, 1) for k in range(8)], clarinet, .17)
O = W(7, 4) - .05; f.pad(C['foot'], O, (53, 56, 59), .1, 13); [mu.put(tuba(m, .16), O + i * .16, .42) for i, m in enumerate((41, 41, 46))]; f.pad(O + .5, C['stomp'], (53, 58, 62), .12, 13); roll(C['stomp'], W(7, 9) - .06, .16); [mu.put(thud(58, .25), C['stomp'] + i * .22, .5) for i in range(4)]
F, L = W(8, 2) - .1, W(8, 7) + .08; roll(C['flew'], F, .16); f.pad(F, L, (58, 65, 70, 74), .12, 8); f.tune(beats(F, L, 8), [(0, 70, 1), (1, 74, 1), (2, 77, 1), (3, 82, 2), (5, 81, 1), (6, 77, 1), (7, 72, 1)], strings, .22); a = beats(L + .55, C['alive'], 3); f.band(a, ['Bb', 'F7', 'Bb'], 1.1); f.tune(a, [(0, 74, .5), (.5, 77, .5), (1, 81, .5), (1.5, 79, .5), (2, 82, .9)], clarinet, .2)
a = beats(C['alive'], W(9, 5) - .05, 3); f.tune(a, [(0, 53, .7), (1, 52, .7), (2, 51, .7)], tuba, .3, 0); a = swing(W(9, 5) - .05, C['reward'], ['Bb', 'F7', 'Bb'], 1.1); f.tune(a, [(0, 74, .5), (.5, 77, .5), (1, 81, .5), (1.5, 84, .5), (2, 82, .9)], clarinet, .2)
T1 = W(10, 3) - .05; roll(C['reward'], T1, .13); [mu.put(celesta(m), T1 + i * .06, .12, 0) for i, m in enumerate((74, 77, 82))]; mu.put(tuba(46, .25), T1 + .4, .4); mu.put(tuba(45, .5), T1 + .66, .4)
a = beats(C['dayoff'], C['wife'], 2); [mu.put(pluck(m, 1., .7, .996), a(0) + i * .05, .12, pan(i, .3)) for i, m in enumerate((58, 62, 65, 69, 74))]
G = W(11, 12) + .42; R = G + .62; a = swing(C['wife'], G, ['Bb', 'Bb', 'Gm', 'Gm', 'Cm', 'Cm', 'F7', 'F7'], .75); f.tune(a, [(0, 74, .6), (.66, 72, .3), (1, 70, .9), (2, 74, .6), (2.66, 77, .3), (3, 79, .9), (4, 75, .6), (4.66, 74, .3), (5, 72, .9), (6, 77, .9)], clarinet, .15); mu.put(tuba(46, .3), G, .4)
f.tune(beats(R, f.END - .15, 6), [(k, 46 + k, .9) for k in range(6)], tuba, .34, 0); f.pad(R, f.END - .1, (58, 61, 64), .12, 12)

# ---------- effects
bed.put(engine(J, 42, 78), 0, .3); P(engine(.5, 90, 110), J, .3); P(whoosh(1.0, 300, 1500), J, .4); P(scream(.9), J + .1, .12); P(clang(180, .5, 6), J, .3)
T = C['really']; bed.put(engine(N['really'] - T, 48), T, .22); P(conductor(), T + .2, .16, .4); P(parp(), W(1, 6) + .1, .1, .3)
T = C['opens']; O1 = W(2, 2) - .1; bed.put(waves(N['opens'] - T), T, .25); P(horn(88, 1.5), T + .9, .35, -.3); P(creak(1.2, 60, 95), O1, .4); [P(ratchet(.13, 5), O1 + i * .17, .12, pan(i, .3)) for i in range(7)]
T = C['stops']; P(handbell(9), T + .1, .13, -.3); bed.put(engine(1.6, 60, 38), T, .25); P(creak(.4, 900, 620), W(3, 5) - .3, .14, .2); P(thud(70, .3), W(3, 5) + .1, .4)
T = C['nobody']; P(bird(3200), T + .2, .08); bed.put(wind(N['nobody'] - T, 420), T, .1); bed.put(engine(nob + .7 - T, 40, 72) * np.linspace(.15, 1, int((nob + .7 - T) * SR)), T, .32); P(whoosh(.7, 400, 1800), nob - .1, .5, -.4); P(parp(), nob + .1, .14, -.5); P(quack(), nob + .5, .32, .4); P(ding(1240, .9), nob + .28, .1, .3)
T = C['albert']; bed.put(engine(N['rise'] - T, 46), T, .22); P(conductor(), W(5, 6) + .05, .14, .4); P(parp(), W(5, 4) - .1, .1)
R1 = W(5, 10) - .15; P(creak(.9, 55, 90), R1, .5); P(thud(48, .7), R1, .6); P(clang(140, .7, 5), R1, .25)
T = C['river']; H = W(6, 9) - .12; P(creak(.5, 700, 500), T, .2); P(whoosh(H - T - .3, 1500, 250), T + .3, .4); P(splosh(1.2, 1.8), H, .95); P(scream(.7), T + .4, .1); P(quack(), H + .22, .35, .4); [P(pop(150 + 40 * i, 420 + 60 * i, .12), H + .45 + i * .13, .25, pan(i)) for i in range(4)]
T = C['foot']; bed.put(engine(N['stomp'] - T, 50, 64), T, .26); P(gulp(), T + .25, .4); P(stamp(), O, .3); D = W(7, 9) - .06; P(whoosh(.2, 400, 1600), D - .2, .4); P(thud(52, .5), D, .95); P(clang(230, .4, 8), D, .4); P(engine(N['stomp'] - D + .3, 60, 120), D, .5)
P(engine(F - C['flew'] + .2, 90, 125), C['flew'], .45); P(clang(170, .5, 6), F, .4); bed.put(wind(L - F, 900), F, .35); P(scream(L - F - .2), F + .1, .12); P(slide(500, 1100, .7), F + .1, .07); P(slide(1100, 260, .6), L - .62, .09)
P(thud(40, .9), L, 1.); P(clang(120, .9, 4), L, .5); P(lp(noise(.5), 1600) * np.exp(-secs(.5) * 7), L, .7); [P(thud(62, .25), L + s, .5 * .6 ** i) for i, s in enumerate((.35, .7))]; [P(clang(rng.uniform(500, 1500), .2, 14), L + .05 + i * .07, .1, pan(i)) for i in range(7)]; P(creak(.8, 780, 480), L + .3, .2); P(quack(), L + .75, .2, .3)
T = C['alive']; P(sigh(.8), T, .2, -.3); [P(ding(1800 + 200 * i, .3), T + .1 + i * .3, .05, pan(i)) for i in range(4)]; P(crowd(1.3), W(9, 5), .4)
P(rustle(.25), T1, .4, -.1); P(sigh(.5), T1 + .5, .3, .3); T = C['dayoff']; P(gulls := gull(), T + .1, .12, -.4); P(parp(), T + .65, .12, -.3)
T = C['wife']; P(rustle(.2), W(11, 4), .3, -.3); P(rustle(.25), W(11, 9), .3); P(whoosh(.2, 900, 2600), G - .05, .35, .2); P(rustle(.2), G + .05, .45, .3); P(thud(48, .8), R, .7); P(creak(1.1, 55, 95), R, .6); P(clang(140, .7, 5), R, .25); P(handbell(5), R + .25, .1, .4); P(quack(), R + .5, .35)
f.finish()
