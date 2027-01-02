"""Music and effects for big-jump. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(7, 63); C, N, P, m = f.C, f.N, f.P, f.m; J = m('jump') - .05; L = m('lands') - .02
def hum(a, b, g=.1): f.bed.put(fade(crowd(b - a, .4, .6), .15, .15), a, g)
f.sec(C['title'], J, 'jolly', .9, lead, .14); f.stab(J + .62, 1); f.sec(C['fit'], C['count'], 'walk', .9, clarinet, .13); f.pad(C['up'], C['move'], chord('CM7', 64)[0], .12, 5, .2); f.sec(C['move'], C['land'], 'float', 1.1); f.stab(L, 1.3, False); f.sec(m('back') - .2, C['quake'], 'gentle', .8, clarinet, .12); f.sec(C['quake'], m('no') - .55, 'tense', 1); f.sec(C['loo'], C['duck'], 'silly', 1.1, clarinet, .14); f.duck(C['duck'], f.END - .5)
for a, b in [('title', 'up'), ('land', 'quake'), ('loo', 'duck')]: hum(C[a], C[b])
P(boing(170, .35), J, .3); P(crowd(.7, 1.), J, .3); P(thud(45, .6), J + .62, .8); f.label(C['fit'] + .25, .2); P(slap(), m('fit') - .05, .4); [P(creak(.25, 200 + 40 * i, 260), C['fit'] + 1 + i * .5, .08) for i in range(4)]
for i, n in enumerate(['three', 'two', 'one']): P(ding(660, .5), m(n) - .02, .22); P(tuba(48 - 2 * i, .3), m(n) - .02, .3)
P(crowd(1., 1.), C['up'], .5); P(slide(300, 1200, .5), C['up'], .15); P(shimmer(1.), C['up'] + .3, .15); P(pop(300, 700, .1), C['move'] + 1, .2); P(ding(1760, .6), m('atom') - .1, .14); P(slide(1200, 250, max(.2, L - C['land'])), C['land'], .14); P(thud(36, 1.2), L, 1.2); P(thud(60, .5), L + .02, .8); P(splosh(.6, .5), L, .25); P(pop(700, 300, .1), m('back') - .05, .25)
Q = m('no') - .55; [P(clang(rng.uniform(900, 1700), .12, 6), t, .1, rng.uniform(-.5, .5)) for t in np.arange(C['quake'], Q, .07)]; f.bed.put(filt(rng.standard_normal(int((Q - C['quake']) * SR)), 90, 'low'), C['quake'], .5); P(sigh(.8), Q + .6, .2); f.feet(C['loo'], C['duck'], .09, .14); f.stab(m('loo') - .25, .9, False)
B = m('busy') - .25; [P(thud(70, .2), t, .3) for t in np.arange(C['duck'] + .3, B, .63)]; P(door(), B, .4); P(pop(300, 800, .1), B + .25, .25); f.quack(B + .85, .35); P(splosh(.8, .5), f.END - .9, .25)
f.finish()
