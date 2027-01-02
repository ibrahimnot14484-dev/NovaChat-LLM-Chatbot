"""Music and effects for ant-wages. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(2, 82); C, N, P, m = f.C, f.N, f.P, f.m; W = m('wage') - .1; K = m('cost') - .1; Q = m('sec') - .55; B = m('boss') - .1
f.sec(C['title'], C['many'], 'jolly', .9, clarinet, .12); f.sec(C['many'], C['rate'], 'silly', .9); f.sec(C['rate'], m('rate') - .1, 'walk', .8, lead, .12); f.stab(m('rate') - .06, .9); f.sec(C['bill'], K, 'tense', .9); f.stab(K, 1.1, False); f.sec(C['world'], C['gone'], 'float', 1.1); f.sec(C['gone'], Q, 'grand', .9, lead, .14); f.sec(C['lazy'], C['boss'], 'gentle', .8, clarinet, .11, rest=.3); f.stab(B, 1.3, False); f.duck(C['duck'], f.END - .5)
f.birds(0, f.END, .05); f.air(0, f.END, 420, .05); f.feet(C['title'], C['title'] + .8, .06, .14); P(register(), W, .4)
[P(flick(), t, .11, rng.uniform(-.8, .8)) for t in np.arange(C['many'], C['rate'], .035)]; f.label(C['many'] + .5, .2); f.label(m('you') - .4, .2); P(register(), m('rate') - .05, .4); f.bed.put(ratchet(max(.5, K - C['bill'] - .4), 40), C['bill'] + .3, .15); P(rustle(.6, 14), C['bill'] + .1, .25); P(thud(45, .6), K, .9); P(register(), K + .3, .35)
P(boing(200, .3), m('years') - .1, .2); [P(ding(rng.uniform(1800, 2700), .2), t, .06, rng.uniform(-.5, .5)) for t in np.arange(C['gone'], Q, .09)]; P(whoosh(.6, 300, 1700), Q, .4); f.feet(Q, Q + .8, .035, .25); P(pop(300, 900, .1), Q + .5, .4); [P(sigh(.9), t, .22, .1) for t in np.arange(C['lazy'] + .4, C['boss'] - .6, 1.2)]; f.feet(C['lazy'], C['boss'], .11, .08)
P(thud(40, .7), B, 1.); P(slide(300, 900, .3), B + .45, .12); f.feet(C['duck'], C['duck'] + .6, .11, .15); f.label(m('duck') - .1, .25); f.quack(f.END - 1.05, .35)
f.finish()
