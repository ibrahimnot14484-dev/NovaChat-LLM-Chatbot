"""Music and effects for the opening."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from chapter import *
f = Chapter(0, 3); C, N, P, m = f.C, f.N, f.P, f.m
f.sec(C['control'], C['names'], 'float', 1); f.sec(C['names'], C['gran'], 'grand', .9, celesta, .1, rest=.3); f.sec(C['gran'], C['job'], 'jolly', .9, clarinet, .13); f.sec(C['job'], C['tea'], 'silly', 1, clarinet, .13); f.sec(C['tea'], C['door'], 'jolly', .8, clarinet, .12)
f.pad(C['door'], C['duck'] - .02, (57, 60, 63), .07, 9); f.duck(C['duck'], C['title']); T = m('title'); f.pad(C['title'], T + .3, (55, 59, 62, 65), .09, 12); f.stab(T + .35, 1.4); f.sec(T + .75, f.END - .05, 'jolly', 1.1, lead, .2)
f.room_hum(0, f.END); P(shimmer(1.2), .1, .1); [P(ding(880 * 2 ** (i / 6), .4), m(f'n{i + 1}'), .13) for i in range(4)]; P(whoosh(.35, 300, 1500), m('n1') - .2, .12)
P(pop(300, 700, .15), m('gran'), .2); f.steps(m('check'), m('never') - .2, .3, .16); [P(brush(.12), m('dust') + i * .12, .25) for i in range(6)]; P(sigh(.4), m('dust') + .7, .12); P(clang(420, .3), m('never') + .1, .12)
f.steps(C['tea'] + .1, N['tea'] - .1, .32, .18); P(door(), m('tea') - .4, .4); P(creak(.8, 200, 340), C['door'] + .1, .22); f.quack(m('duck') + .1, .32); P(boing(150, .4), m('duck') + .45, .14)
f.feet(C['plan'], m('found') - .35, .22, .15); P(flap(6, 18), m('found') - .35, .3); P(thud(110, .2), m('found') + .02, .3); P(whoosh(.4, 200, 1600), T - .75, .3); P(thud(50, .6), T + .37, .8); P(cymbal(1.4), T + .37, .25); f.quack(T + 1.15, .28)
f.finish()
