"""Music and effects for lever two, gravity."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from chapter import *
f = Chapter(-3 % 12, 8); C, N, P, m = f.C, f.N, f.P, f.m
f.duck(C['lever'], C['weigh']); A = m('twice') - .1; f.sec(C['weigh'], A, 'jolly', .8, clarinet, .12); f.stab(A, 1.2, False); f.sec(C['carry'], C['arms'], 'walk', .8); f.sec(C['arms'], C['heart'], 'gentle', .8, clarinet, .12, rest=.3); f.sec(C['heart'], m('faint'), 'tense', .7); f.sec(C['study'], C['you'], 'grand', 1, lead, .16); f.sec(C['you'], C['toast'], 'silly', .8)
f.sec(C['toast'], C['jump'], 'walk', .8, clarinet, .12); f.sec(C['jump'], C['air'], 'silly', .9, clarinet, .12); f.sec(C['air'], m('press'), 'float', 1); f.sec(C['pop'], C['cake'], 'silly', .9, clarinet, .12); f.sec(C['cake'], m('flat') - .05, 'jolly', 1, lead, .18); f.sec(C['back'], f.END - .05, 'gentle', .7, clarinet, .12)
f.lever_shots('lever', 'back'); f.pull(m('double')); P(thud(40, .8), A, 1.); P(slide(500, 120, .5), A, .16); P(creak(.4, 160, 90), A + .2, .15); [P(thud(60, .2), t, .35) for t in np.arange(C['carry'], C['arms'], .7)]; P(sigh(.6), C['arms'] + .4, .2); P(slide(500, 180, .7), m('eyelids'), .07)
[P(thud(62, .14), C['heart'] + i * .9 + j, .5) for i in range(int((m('faint') - C['heart']) / .9)) for j in (0, .17)]; F = m('faint'); P(slide(1200, 200, .4), F - .12, .14); P(thud(60, .4), F + .27, .8); [P(thud(55, .25), t, .4) for t in np.arange(C['study'] + 1.5, C['you'], .63)]; P(crowd(1.2, 1.), N['study'] - 1.3, .15); P(sigh(.7), C['you'] + .3, .2)
B = m('drop'); P(slide(1200, 300, .4), B, .1); P(splosh(.3, .4), B + .42, .4); P(thud(120, .12), B + .42, .4); J = m('jump') - .05; P(boing(200, .3), J, .2); P(thud(60, .35), J + .42, .7); Q = m('press'); P(sigh(.8), C['air'] + 1.7, .15); P(creak(.4, 200, 120), Q, .25); P(thud(48, .5), Q + .05, .6)
K = m('pop') + .55; [P(pop(300, 1300, .1), K + i * .08, .5, pan(i, .5)) for i in range(2)]; K = m('pop2') + .1; [P(pop(300 - 40 * i, 1300 - 200 * i, .12), K + i * .14, .5, -.6 + i * .4) for i in range(4)]; P(horn(150, .5), K + .8, .15, .5); X = m('flat'); P(sigh(1.2), X - .02, .45); P(splosh(.4, .6), X, .4); P(thud(60, .4), X, .5); f.quack(m('next') + .5, .2)
f.finish()
