"""Music and effects for big-ben-birds. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(5, 49); C, N, P, m = f.C, f.N, f.P, f.m; H = m('heavy') - .1; B = m('bongs') - .1; G = m('right') - .15; K = m('slow') - .1
f.sec(C['title'], C['land'], 'jolly', .9, clarinet, .12); f.sec(C['land'], C['climb'], 'gentle', 1, accordion, .1); f.sec(C['climb'], H, 'walk', .9, clarinet, .12); f.stab(H, 1.1, False); f.sec(C['slow'], K, 'grand', .7); f.sec(C['late'], C['fix'], 'gentle', .8, clarinet, .11, rest=.3); f.sec(C['fix'], G, 'float', 1); f.duck(C['duck'], f.END - .5)
f.air(0, f.END, 480, .05); [P(wood(760 if i % 2 else 600), t, .1) for i, t in enumerate(np.arange(0, B - 1.6, .5)) if not C['news'] <= t]
for a, b in [(m('birds') - .7, C['sit']), (C['fix'], C['fix'] + 1.2)]: f.birds(a, b, .16); [P(flap(4, 17), t, .16, rng.uniform(-.6, .6)) for t in np.arange(a, b - .2, .4)]
f.label(.1, .2); f.label(m('late') - .1, .2); [P(pop(500 + 60 * i, 1000 + 60 * i, .07), m('hand') - .7 + i * .13, .25, -.3) for i in range(7)]; P(sigh(.8), m('sit'), .22); f.bed.put(ratchet(1.3, 26), m('climb') - .1, .25); P(creak(.7, 260, 120), H - .05, .5); P(thud(55, .4), H, .7); P(slide(500, 180, .9), K, .13)
P(ding(880, .3), C['news'] + .1, .1); P(pop(500, 200, .1), B, .4); f.label(C['late'] + .7, .2); [P(sigh(.9), t, .16) for t in np.arange(C['late'] + .3, C['fix'] - .6, 1.2)]; P(clang(196, 2.2, 7), G, .8); P(ding(392, 1.8), G, .25); P(coo(), C['duck'] + .5, .2, -.4); f.quack(f.END - .95, .35)
f.finish()
