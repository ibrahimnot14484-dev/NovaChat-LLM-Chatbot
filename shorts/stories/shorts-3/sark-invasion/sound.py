"""Music and effects for sark-invasion. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(0, 71); C, N, P, m = f.C, f.N, f.P, f.m; I = m('inv') - .1; B = m('punch') - .05
f.sec(C['title'], I, 'walk', .8, accordion, .1); f.stab(I, 1, False); f.sec(C['isle'], C['posters'], 'gentle', 1, accordion, .1); f.duck(C['posters'], C['read']); f.sec(C['read'], m('noon') - .1, 'tense', .8); f.stab(m('noon') - .06, .9, False); f.sec(C['bench'], C['nice'], 'walk', .7, clarinet, .11, rest=.3); f.sec(C['mag'], B - .5, 'tense', .7)
f.sec(C['jail'], C['again'], 'dark', .9); f.sec(C['again'], C['duck'], 'silly', .9, accordion, .1); f.duck(C['duck'], f.END - .5); f.birds(0, f.END, .05); f.bed.put(waves(f.END), 0, .09); f.air(0, f.END, 420, .04)
P(clang(900, .15, 5), I + .05, .25); P(gull(), .4, .14, .5); P(gull(), C['isle'] + 1, .12, -.5); P(slap(), m('cars') - .05, .4); f.steps(C['posters'], C['posters'] + 1, .33, .2); P(clang(700, .15, 5), m('gun'), .2); P(slap(), m('post'), .4); P(rustle(.3, 8), m('post') - .2, .25)
f.steps(C['bench'] + .5, m('bench') - .5, .5, .18); [P(wood(700 if i % 2 else 560), t, .14) for i, t in enumerate(np.arange(m('bench') + .4, C['nice'], .5))]; P(ding(1568, .6), m('nice') + .3, .1); P(clang(1100, .12, 6), m('mag'), .3); P(clang(800, .15, 5), m('mag') + .3, .25)
P(whoosh(.2, 300, 1500), B - .18, .4); P(slap(), B, .9); P(thud(70, .3), B, 1.); P(slide(900, 250, .5), B + .05, .13); P(sigh(.6), B + .6, .2); P(clang(110, 1.1, 4), C['jail'] + .05, .6); P(harmonica(69, 1.), C['jail'] + .9, .14); f.steps(m('again') - .85, m('again') + .05, .17, .2); P(slap(), m('duck') - .05, .4); f.quack(f.END - .95, .35)
f.finish()
