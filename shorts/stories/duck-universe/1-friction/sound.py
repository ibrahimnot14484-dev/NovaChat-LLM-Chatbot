"""Music and effects for lever one, friction."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from chapter import *
f = Chapter(0, 5); C, N, P, m = f.C, f.N, f.P, f.m
f.duck(C['lever'], C['what']); f.sec(C['what'], C['off'], 'walk', .9, clarinet, .12); f.pad(C['off'], N['off'], (57, 60, 63), .08, 10); f.sec(C['slip'], m('slip') - .02, 'jolly', .9)
f.sec(C['walk'], C['slide'], 'silly', 1, clarinet, .13); at = f.sec(C['slide'], C['hit'], 'jolly', .8); [f.mu.put(strings(x, 1.0, .1, .3), C['slide'] + i * 1.0, .1) for i, x in enumerate((72, 76, 79, 77, 74, 72)) if C['slide'] + i < C['hit'] - .3]
f.sec(C['laces'], C['jumper'], 'silly', .9, clarinet, .12); f.sec(C['jumper'], C['house'], 'walk', .8, clarinet, .12); f.sec(C['house'], m('polite') - .1, 'tense', .8); f.sec(C['stuck'], C['shoe'], 'silly', .8, clarinet, .12, rest=.4); f.sec(C['shoe'], C['slow'], 'jolly', 1, lead, .18); f.sec(C['slow'], C['back'], 'gentle', .8, clarinet, .12); f.duck(C['back'], f.END - .05)
f.lever_shots('lever', 'off', 'back'); f.pull(m('off')); f.birds(C['slip'], C['back'], .05); P(wood(260), m('mug') + .1, .3); f.steps(C['slip'], m('slip') - .1, .35); S = m('slip'); P(slide(300, 1500, .3), S - .02, .14); P(thud(70, .4), S + .33, .7); P(boing(130, .5), S + .4, .2)
f.steps(C['walk'], m('slides') - .4, .39); f.label(m('back')); f.label(m('fwd')); [P(brush(.07), t, .16, pan(i, .2)) for i, t in enumerate(np.arange(m('slides') - .2, C['slide'], .13))]; f.label(m('nowhere'))
f.bed.put(fade(bp(noise(N['slide'] - C['slide']), 300, 1400), .3, .1), C['slide'], .08); P(slide(400, 900, 1.2), C['slide'] + .2, .05); P(clang(210, 1.4, 6), C['hit'] + .16, .7); P(thud(80, .3), C['hit'] + .16, .6); [P(ding(1500 + 200 * i, .4), C['hit'] + .5 + i * .16, .06, pan(i)) for i in range(5)]
U = m('undone'); P(slide(900, 300, .5), U - .1, .12); P(rustle(.4, 6), U, .3); G = m('gone'); f.bed.put(ratchet(G + .4 - C['jumper'] - 1.4, 40), C['jumper'] + 1.4, .12); f.feet(C['jumper'] + 1.4, G + .4, .14, .16, .4); P(pop(500, 1200, .15), G + .5, .25)
[P(ratchet(.2, 6), m('nails') + i * .3, .2, pan(i)) for i in range(4)]; Q = m('polite'); [P(clang(rng.uniform(180, 420), .25), Q + .1 + i * .09, .16, rng.uniform(-.6, .6)) for i in range(16)]; [P(wood(rng.uniform(140, 300)), Q + .15 + i * .07, .4, rng.uniform(-.6, .6)) for i in range(20)]; P(thud(45, .7), Q + .9, .9); P(sigh(1.0), Q + 1.1, .2)
P(brush(.1), C['stuck'] + 1, .2); P(ding(1760, .6), m('throw') - .4, .2); H = m('shoe') + .15; P(whoosh(.4, 300, 1800), H, .35); P(slide(300, 600, .8), H + .1, .07); f.label(H + .5); f.label(H + .9); [P(step(.25), t, .1) for t in np.arange(m('tort'), C['back'], .28)]; P(ding(1200, .2), m('over') + .2, .12); f.quack(m('next') + .1, .2)
f.finish()
