"""Music and effects for earth-hole. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(2, 52); C, N, P, m = f.C, f.N, f.P, f.m; J = m('jump') - .1
f.sec(C['title'], C['rules'], 'silly', .9, clarinet, .12); f.sec(C['rules'], C['jump'], 'jolly', .8, lead, .13); f.sec(C['fast'], C['middle'], 'tense', 1.1); f.sec(C['middle'], C['slow'], 'float', 1.1); f.sec(C['slow'], C['side'], 'float', 1, key=5); f.sec(C['side'], C['stop'], 'grand', 1, harmonica, .14); f.sec(m('grab') - .1, C['miss'], 'tense', 1); f.sec(C['ever'], C['duck'], 'silly', .9, clarinet, .12); f.duck(C['duck'], f.END - .5)
for a, b in [('title', 'fast'), ('ever', None)]: f.birds(C[a], C[b] if b else f.END); f.air(C[a], C[b] if b else f.END, 420, .06)
A = m('all') - .15; f.label(A, .3); P(slide(1300, 250, 1.1), A + .15, .13); f.label(C['rules'] + .1, .2); P(slap(), m('air') - .08, .35); P(gulp(), m('air') + .4, .25); P(slap(), m('heat') - .08, .35); P(boing(200, .35), J, .3); P(slide(1400, 200, .7), J + .3, .16); P(splosh(.3, .3), J + .6, .2)
f.bed.put(wind(C['side'] - C['fast'], 700), C['fast'], .12); P(whoosh(m('speed') - C['fast'] + .5, 200, 1800), C['fast'], .3); f.stab(m('speed'), 1); [P(ding(x, .5), m('every') - .15 + i * .07, .12, pan(i, .5)) for i, x in enumerate([660, 830, 990, 1320])]; P(shimmer(1.2), m('every') + 1.35, .25); P(whoosh(1.4, 1600, 250), C['slow'], .3)
[P(wood(700 if i % 2 else 560), t, .12) for i, t in enumerate(np.arange(m('forty') - .1, C['side'], .25))]; P(ding(1568, .8), m('forty'), .12); P(slide(250, 1300, .5), m('side') - .1, .16); P(pop(250, 900, .15), m('side'), .4); f.air(C['side'], C['ever'], 380, .06); P(thud(50, .3), m('side') + .7, .3); P(thud(46, .3), m('side') + .9, .3); P(creak(.35, 200, 340), m('grab') + .1, .15)
F = m('fall') - .4; P(slide(1300, 150, 1.1), F, .2); P(whoosh(.6, 1200, 300), F, .25)
for k in (0, 1.25): P(slide(300, 1100, .45), C['ever'] + k, .14); P(slide(1100, 250, .5), C['ever'] + k + .5, .14)
P(slide(300, 700, .5), max(0, m('duck') - .3), .08); f.quack(m('duck') + .7, .35); P(slide(700, 200, .6), m('duck') + 1.05, .12)
f.finish()
