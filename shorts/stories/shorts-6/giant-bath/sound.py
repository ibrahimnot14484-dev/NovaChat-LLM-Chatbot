"""Music and effects for giant-bath."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "duck-universe"))
from chapter import *
f = Chapter(2, 81); C, N, P, m = f.C, f.N, f.P, f.m
B = m('big') - .15; U = m('bus') - .2; T = m('ton') - .1; K = m('crash') - .1; O = m('cold') - .1; F = m('five') - .1; D = m('duck') - .35
f.sec(C['title'], B, 'gentle', .8, clarinet, .1); f.stab(B + .35, 1.1); f.sec(C['bus'], C['tap'], 'jolly', .95, tuba, .1); f.sec(C['tap'], F, 'silly', .85); f.stab(F, .8, False); f.sec(C['cold'], C['heavy'], 'float', .9); f.sec(C['heavy'], K, 'tense', 1); f.stab(K + .33, 1.1, False); f.sec(C['gran'], C['duck'], 'silly', .8); f.duck(C['duck'], f.END - .5)
f.bed.put(waves(.9), .05, .12); P(slide(160, 620, .45), B, .18); P(thud(36, 1.), B + .32, 1.); P(splosh(1., .8), B + .4, .3)
P(slide(1100, 300, .5), U - .2, .12); P(splosh(1.5, 1.6), U + .2, .8); P(thud(40, .7), U + .2, .8); P(horn(147, .5), U + .5, .18); f.label(U + .4, .2)
[P(pop(300 + i * 28, 500 + i * 40, .06), t, .1, pan(i, .5)) for i, t in enumerate(np.linspace(C['fill'] + .2, m('thou'), 22))]; P(ding(1320, .8), m('thou'), .2)
f.bed.put(filt(rng.normal(size=len(secs(N['tap'] - C['tap']))), (900, 4200), 'band') * .3, C['tap'], .16); [P(ding(880 if i < 4 else 587, .3), C['tap'] + (F - C['tap']) * i / 5 + .05, .12) for i in range(1, 6)]
P(shimmer(1.), O, .2); f.air(O, C['heavy'], 900, .12); [P(flick(), O + .15 + i * .07, .2, pan(i, .2)) for i in range(11)]; f.label(O, .2)
[P(creak(.45, 150, 80), t, .4) for t in np.arange(T + .2, K - .35, .42)]; f.label(T, .2); P(clang(85, .4, 3), K, .25); P(rustle(.5, 30), K, .6); P(thud(30, 1.3), K + .34, 1.1); P(splosh(1.4, 1.5), K + .4, .6); P(sigh(.5), C['gran'] + .1, .15); f.label(m('hello') - .05, .2); P(ding(1568, .4), m('hello') + .2, .1)
P(slide(200, 700, .35), D, .15); P(splosh(1., .9), D + .15, .4); P(filt(quack(), 1500, 'high'), D + .4, .5); f.birds(C['duck'], f.END - .6, .05); f.label(m('in') - .1, .2); f.quack(f.END - .9, .4)
f.finish()
