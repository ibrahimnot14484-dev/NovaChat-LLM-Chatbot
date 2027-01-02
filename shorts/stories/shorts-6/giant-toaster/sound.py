"""Music and effects for giant-toaster."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "duck-universe"))
from chapter import *
f = Chapter(7, 82); C, N, P, m = f.C, f.N, f.P, f.m
B = m('big') - .15; K = m('kilo') - .3; D = m('dark') - .12; X = m('pop') - .1; R = C['roof'] + .12; H = m('hund') - .1; U = m('butter') - .1; J = m('jam') - .1
f.sec(C['title'], B, 'jolly', .8, clarinet, .1); f.stab(B + .3, 1.1); f.sec(C['slice'], C['power'], 'grand', .9, tuba, .11); f.sec(C['power'], D, 'tense', .95); f.sec(C['thick'], C['hours'], 'walk', .85); f.sec(C['hours'], C['pop'], 'gentle', .8, clarinet, .1); f.sec(C['pop'], X - .35, 'tense', .8); f.stab(X + .05, 1.2); f.sec(R + .1, C['duck'], 'jolly', .9, lead, .1); f.duck(C['duck'], f.END - .5)
P(slide(160, 620, .45), B, .18); P(thud(38, .9), B + .28, .95); P(clang(140, .7, 4), B + .3, .2); f.label(B + .35, .2)
P(creak(.4, 200, 120), K, .3); P(thud(48, .5), K + .1, .6); P(sigh(.4), K + .25, .15); f.label(K, .2)
hum = secs(D - C['power']); f.bed.put(fade((np.sin(2 * np.pi * 50 * hum) + .6 * np.sin(2 * np.pi * 100 * hum) + .3 * np.sin(2 * np.pi * 150 * hum)) * np.linspace(.3, 1, len(hum)), .1, .01), C['power'], .1); f.label(m('power') - .1, .2); P(clang(70, .3, 3), D, .3); P(slide(500, 60, .6), D, .2); P(thud(45, .5), D, .7); f.label(D + .3, .2)
f.label(m('thick') - .1, .2); f.bed.put(filt(rng.normal(size=len(secs(N['thick'] - H))), (300, 1400), 'band') * .2, H, .1); f.label(H, .2)
[P(wood(900 if i % 2 else 700), t, .22) for i, t in enumerate(np.arange(C['hours'] + .05, N['hours'] - .2, .2))]; f.label(m('three') - .1, .2); P(ding(1046, 1.), m('three'), .12)
[P(ratchet(.1), t, .25) for t in np.arange(C['pop'], X - .12, .13)]; P(boing(130, .7), X, .6); P(clang(330, 1., 6), X, .35); P(ding(1760, 1.2), X + .02, .3); P(whoosh(.5, 300, 2600), X, .35)
P(thud(32, 1.1), R, 1.); P(rustle(.7, 40), R, .7); P(clang(95, .4, 3), R, .25); P(whoosh(.9, 400, 2200), R, .3); [P(thud(80 + 20 * i, .25), R + .75 + i * .17, .4, pan(i, .5)) for i in range(4)]
P(thud(44, .7), C['duck'] + .05, .7); f.birds(C['duck'], f.END - .6, .05); P(splosh(.3, .4), U, .2); f.label(U, .2); P(splosh(.5, .6), J, .3); f.label(J, .2); f.quack(f.END - .95, .42)
f.finish()
