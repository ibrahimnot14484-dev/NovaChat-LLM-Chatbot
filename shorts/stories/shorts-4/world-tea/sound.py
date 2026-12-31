"""Music and effects for world-tea. The instruments and recurring sounds come from the duck film's chapter.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'duck-universe'))
from chapter import *
f = Chapter(0, 57); C, N, P, m = f.C, f.N, f.P, f.m; E = m('earth') - .1; O = m('pool') - .1; Y = m('years') - .7; B = m('britain') - .1; Z = m('dark') - .15
f.sec(C['title'], E, 'jolly', .9, clarinet, .12); f.stab(E, 1, False); f.sec(C['pools'], C['kettle'], 'silly', .9, accordion, .1); f.sec(C['kettle'], C['stone'], 'tense', .8); f.sec(C['stone'], C['power'], 'walk', .8, clarinet, .12); f.sec(C['power'], B, 'silly', .8); f.sec(B, C['dark'], 'tense', 1.1, key=3); f.sec(C['dark'], Z, 'gentle', .9, accordion, .1); f.sec(C['done'], C['coffee'], 'grand', .8, lead, .13); f.stab(C['coffee'] + .05, 1.1, False); f.duck(C['duck'], f.END - .5)
P(pop(400, 900, .1), m('tea') - .1, .35); [P(ding(1200 + 150 * i, .25), E + .1 + i * .06, .12, pan(i, .5)) for i in range(5)]; f.bed.put(waves(C['kettle'] - C['pools']), C['pools'], .16); P(splosh(.7, .6), O, .35); f.bed.put(wind(C['stone'] - C['kettle'], 1500), C['kettle'], .16); P(whistle(1.4), C['kettle'] + 1.1, .12)
[P(wood(760 if i % 2 else 600), t, .16) for i, t in enumerate(np.arange(C['kettle'], C['stone'], .22))]; f.label(Y, .25); f.birds(C['stone'], C['dark'], .06); [P(flick(), t, .16) for t in np.arange(C['stone'], C['power'], .13)]; f.label(m('stone') - .1, .2); f.bed.put(wind(C['dark'] - B, 1700), B, .3); P(clang(110, .6, 4), B, .5); P(whistle(1.6), B + .5, .16); f.label(m('six') - .5, .2)
P(slide(700, 60, .6), Z, .18); P(thud(40, .7), Z, .9); P(gulp(), Z + .7, .3); P(shimmer(.9), C['done'] + .4, .25); P(slide(800, 300, .5), C['coffee'] + .7, .12); P(sigh(.7), C['coffee'] + 1.2, .22); P(clang(1300, .3, 6), m('duck') - .1, .3); P(splosh(.5, .4), m('duck') - .05, .35); f.quack(f.END - .95, .35)
f.finish()
