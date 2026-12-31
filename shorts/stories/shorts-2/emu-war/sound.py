"""Music and effects for emu-war. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(5, 41); C, N, P, m = f.C, f.N, f.P, f.m; A = m('emu') - .1
def drum(a, b, gap=.25, g=.2): [P(brush(), t, g * (1.6 if i % 4 == 0 else 1), .1) for i, t in enumerate(np.arange(a, b, gap))]
def boom(t, g=.35): P(thud(rng.uniform(42, 60), .3), t, g)  # an emu's drumming call
f.sec(C['title'], A, 'grand', .9, harmonica, .13); f.stab(A, 1.1, False); f.sec(C['farm'], C['army'], 'walk', .9, harmonica, .13); f.sec(C['army'], C['creep'], 'grand', 1, lead, .16); f.duck(C['creep'], m('ran') - .1); f.sec(m('ran'), C['truck'], 'jolly', 1, lead, .16)
f.sec(C['truck'], C['count'], 'jolly', 1.1, harmonica, .15); f.sec(C['count'], C['home'], 'walk', .7, clarinet, .11, rest=.3); f.sec(C['home'], C['won'], 'gentle', .8, harmonica, .13); f.stab(m('one') - .06); f.stab(m('nil') - .06, 1, False); f.duck(C['duck'], f.END - .5)
f.air(0, f.END, 380, .05); P(whoosh(.3, 300, 1200), A - .1, .25); boom(A + .4); boom(A + .62); f.feet(C['farm'], C['farm'] + 2, .09, .13); [P(rustle(.3, 9), t, .3, pan(i, .5)) for i, t in enumerate(np.arange(m('wheat') - .1, C['army'], .22))]
drum(C['army'], C['creep']); [f.label(m('three') - .1 + i * .09, .25) for i in range(3)]; [P(clang(140 + 30 * i, .5, 4), m('guns') + .15 + i * .14, .5) for i in range(2)]; P(thud(60, .4), m('guns') + .15, .7); f.steps(C['creep'] + .1, m('ran') - .2, .55, .13, .3); boom(C['creep'] + .9, .25)
R = m('ran') - .1; f.feet(R, R + 1, .055, .28); P(whoosh(.6, 400, 1500), R, .35, .4); [P(clang(rng.uniform(90, 200), .15, 3), t, .16, rng.uniform(-.3, .3)) for t in np.arange(C['truck'] + .1, C['count'], .21)]; P(boing(170, .3), C['truck'] + .8, .15); P(boing(210, .3), C['truck'] + 2, .15); P(horn(210, .3), C['truck'] + .3, .15); f.feet(m('fast') - .7, C['count'], .06, .22)
[P(wood(rng.uniform(500, 700)), t, .16, rng.uniform(-.4, .4)) for t in np.arange(C['count'] + .2, C['count'] + 1.6, .07)]; P(slap(), m('few') - .08, .4); P(sigh(.7), m('few') + 1, .2); f.steps(C['home'], C['won'], .6, .22); P(crowd(1.2, 1.), m('one'), .25); P(ding(1320, .8), m('one'), .15); P(horn(130, .5), m('nil'), .15); boom(m('nil') + .45); boom(m('nil') + .65); f.feet(C['duck'], C['duck'] + .7, .11, .15); f.quack(f.END - 1.05, .35)
f.finish()
