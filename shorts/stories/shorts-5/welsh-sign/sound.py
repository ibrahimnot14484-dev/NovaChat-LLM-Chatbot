"""Music and effects for welsh-sign."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "duck-universe"))
from chapter import *
f = Chapter(7, 73); C, N, P, m = f.C, f.N, f.P, f.m; W = m('mistake') - .1; T1 = m('trans') - .1; R = m('reply') - .1; J = m('welsh') - .1; L = m('road') - .15; S = m('said') - .1; O = m('office') - .1; K = m('down') - .1
f.sec(C['title'], W, 'walk', .9, clarinet, .11); f.stab(W, .8, False); f.sec(W + .5, C['need'], 'silly', .8); f.sec(C['need'], C['email'], 'gentle', .9, accordion, .1); f.sec(C['email'], R, 'walk', .9, clarinet, .12); f.sec(J, C['print'], 'jolly', .9); f.sec(C['print'], L, 'jolly', 1, clarinet, .12); f.stab(L + .05, 1); f.sec(C['reveal'], S, 'tense', .8); f.stab(S + .4, 1.1, False); f.sec(O, C['down'], 'silly', .9); f.sec(C['down'], K, 'gentle', .7); f.duck(C['duck'], f.END - .5)
f.label(W, .25); P(slide(500, 200, .5), m('read'), .12); f.label(m('two') - .1, .2); f.label(C['email'] + .3, .18); [P(key(), t, .3) for t in np.arange(C['email'] + .1, T1 - .1, .09)]; P(whoosh(.4, 500, 2400), T1, .35); P(ding(1320, .8), R, .35); P(ding(1760, .9), R + .12, .3); P(crowd(.9, 1.), J, .16)
f.bed.put(ratchet(.7, 30), C['print'] + .05, .2); P(thud(50, .6), L, .9); P(clang(300, .5, 5), L, .25); P(crowd(.9, 1.), L + .1, .2); P(shh(.5), S + .35, .3); P(ding(440, .5), S + .7, .12); [P(sigh(.3), O + .2 + i * .2, .14, .4) for i in range(3)]; f.birds(C['title'], C['email'], .05); f.air(C['down'], C['duck'], 500, .1)
P(creak(.5, 240, 120), K - .1, .4); P(thud(45, .7), K + .33, 1.); P(clang(180, .8, 4), K + .33, .35); P(slap(), m('duck') - .1, .2); P(ding(1320, .6), m('duck') - .1, .2); f.quack(f.END - .9, .35)
f.finish()
