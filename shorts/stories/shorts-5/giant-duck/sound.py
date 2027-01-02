"""Music and effects for giant-duck."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "duck-universe"))
from chapter import *
f = Chapter(0, 71); C, N, P, m = f.C, f.N, f.P, f.m; B = m('big') - .15; E = m('ele') - .1; K = m('crack') - .12; W = m('water') - .1; F = m('float') - .1; G = m('egg') - .1
f.duck(C['title'], B, .9); f.stab(B + .35, 1.1); f.sec(C['weigh'], C['legs'], 'grand', .9, tuba, .12); f.sec(C['legs'], K, 'tense', .9); f.stab(K + .15, 1.1, False); f.sec(C['fly'], C['water'], 'silly', .8); f.sec(F, C['egg'], 'grand', 1, lead, .14); f.sec(C['egg'], C['duck'], 'jolly', .8, clarinet, .11); f.duck(C['duck'], f.END - .5)
P(slide(160, 620, .45), B, .18); P(thud(38, .8), B + .35, .9); P(boing(110, .5), B + .2, .3); f.label(m('house') - .1, .2); f.label(m('ton') - .1, .2); P(thud(42, .8), E + .1, .9); P(horn(150, .6), E + .35, .16)
[P(creak(.5, 140, 90), t, .35) for t in np.arange(m('weak') - .1, K - .4, .45)]; P(thud(50, .4), K - .05, .6); P(clang(90, .3, 3), K, .2); P(rustle(.5, 30), K, .5); P(thud(32, 1.1), K + .17, 1.); P(crowd(.9, .6), K + .2, .2)
[P(flap(3, 9), t, .4) for t in np.arange(C['fly'] + .1, C['water'] - .3, .36)]; f.label(m('fly') - .1, .2); P(slide(900, 260, .5), C['water'] + .35, .14); P(splosh(1.4, 1.6), W, .8); P(thud(40, .7), W, .7); f.bed.put(waves(C['egg'] - W), W, .25); P(crowd(1.4, 1.), F, .22); P(horn(98, 1.), m('ship') - .1, .25)
P(pop(200, 80, .2), G - .3, .5); [P(thud(60, .35), G + x, g) for x, g in [(0, .9), (.2, .45), (.32, .25)]]; f.label(m('kilo') - .35, .2); f.birds(C['weigh'], C['legs'], .05); f.birds(C['duck'], f.END - .6, .05); f.label(m('no') - .1, .2); f.quack(f.END - .95, .45); P(thud(45, .5), f.END - .95, .3)
f.finish()
