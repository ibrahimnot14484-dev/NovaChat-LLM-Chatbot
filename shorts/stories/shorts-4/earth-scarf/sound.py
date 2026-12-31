"""Music and effects for earth-scarf. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(7, 64); C, N, P, m = f.C, f.N, f.P, f.m; K = m('scarf') - .35; W = m('wales') - .1; Q = m('wet') - .1; U = m('duck') - .05; M = m('moon') - .1
f.sec(C['title'], K, 'float', 1); f.sec(K + .3, C['long'], 'jolly', .9, clarinet, .12); f.sec(C['long'], C['norm'], 'float', 1.1); f.sec(C['norm'], C['knit'], 'silly', .9, accordion, .1); f.sec(C['knit'], C['sheep'], 'walk', .9, clarinet, .11); f.sec(C['sheep'], C['wales'], 'gentle', .9, accordion, .1); f.sec(W, C['wet'], 'grand', 1, lead, .15); f.sec(C['wet'], Q, 'gentle', .8); f.stab(Q, .8, False); f.sec(C['moon'], C['duck'], 'float', 1, clarinet, .1); f.duck(C['duck'], U)
P(shh(.6), C['title'] + .2, .2); P(rustle(.5, 14), K, .35); P(whoosh(.4, 300, 1200), K, .3); f.bed.put(ratchet(1.2, 34), C['long'] + .4, .14); P(ding(1320, .4), m('km') - .3, .14); [P(slap(), C['norm'] + .3 + i * .16, .3) for i in range(6)]; [P(flick(), t, .2, pan(i, .3)) for i, t in enumerate(np.arange(C['knit'], C['sheep'] - .2, .14))]; f.label(C['knit'] + 1.1, .2)
f.birds(C['sheep'], C['wet'], .06); f.feet(C['sheep'], C['sheep'] + 1.7, .05, .16); [P(accordion(x, .5), t, .16, p) for x, t, p in [(58, C['sheep'] + 1.2, -.4), (55, C['sheep'] + 1.7, .4), (60, W + 1.3, .3), (56, W + 1.8, -.3)]]; P(crowd(1.2, .8), W, .22); P(whoosh(.4, 400, 2200), W + .95, .4); P(pop(300, 900, .1), W + 1., .4)
f.bed.put(waves(C['moon'] - C['wet']), C['wet'], .2); P(splosh(.6, .5), Q, .45); P(gull(), C['wet'] + .6, .12, .5); P(boing(240, .4), M, .25); P(slide(300, 600, .4), m('one') - .1, .1); f.bed.put(ratchet(.8, 40), U, .3); P(slide(1100, 180, .8), U, .16); P(pop(300, 120, .15), U + .8, .5); f.quack(f.END - .95, .35)
f.finish()
