"""Music and effects for sun-bill. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(7, 93); C, N, P, m = f.C, f.N, f.P, f.m; B = m('bill') - .15; K = m('cost') - .1; Z = m('cut') + .15; E8 = m('eight') + .55; U = m('duck') + .1
f.sec(C['title'], B - .3, 'jolly', .9, lead, .14); f.stab(B + .05, .9, False); f.sec(C['free'], C['meter'], 'float', 1.1); f.sec(C['meter'], C['rate'], 'tense', 1); f.sec(C['rate'], K, 'walk', .8, clarinet, .12); f.stab(K, 1.2, False); f.sec(C['broke'], m('two') - .1, 'tense', 1.1, key=9); f.stab(m('two') - .06, 1, False); f.sec(C['refund'], C['cut'], 'silly', .9, clarinet, .12); f.sec(C['cut'], Z, 'dark', 1); f.sec(C['dark'], E8, 'gentle', .8, clarinet, .11); f.duck(C['duck'], U + .3); f.sec(U + .35, f.END - .4, 'jolly', 1, lead, .16)
for a, b in [('title', 'free'), ('meter', 'rate')]: f.birds(C[a], C[b]); f.air(C[a], C[b], 420, .06)
P(whoosh(.5, 1500, 300), B - .35, .3); P(slap(), B + .1, .4); f.label(C['free'] + .4, .2); P(slap(), m('free') - .05, .4); f.bed.put(ratchet(C['rate'] - C['meter'] - .1, 60), C['meter'], .2); P(whoosh(1.6, 200, 1500), m('power') - 1.4, .25); P(register(), K, .5); P(thud(45, .5), K, .8)
[P(ding(rng.uniform(1700, 2600), .2), t, .07, rng.uniform(-.5, .5)) for t in np.arange(C['broke'] + .3, m('two') + .2, .1)]; P(slide(900, 200, .5), m('two'), .13); [P(pop(500, 1100, .08), t, .2, pan(i, .5)) for i, t in enumerate(np.arange(C['refund'] + .3, m('refund') - .1, .36))]; P(ding(1320, .5), m('refund'), .15)
P(clang(90, 1., 4), Z, .7); P(slide(700, 60, 1.), Z, .2); P(thud(38, 1.), Z, 1.); [P(wood(700 if i % 2 else 560), t, .14) for i, t in enumerate(np.arange(C['dark'], E8, .25))]; P(slide(700, 60, .5), E8, .16); P(thud(40, .7), E8, .9); f.air(E8, U + .3, 260, .12); P(crowd(.6, .4), E8 + .15, .25)
P(ratchet(.4, 14), U - .1, .4); P(clang(150, .7, 4), U + .33, .5); P(shimmer(1.), U + .4, .3); f.birds(U + .4, f.END); f.quack(f.END - .95, .35)
f.finish()
