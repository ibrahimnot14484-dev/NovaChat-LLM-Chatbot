"""Music and effects for knee-ears."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "duck-universe"))
from chapter import *
f = Chapter(5, 83); C, N, P, m = f.C, f.N, f.P, f.m
K = m('knee') - .15; M = m('muf') - .1; X = m('cross') - .12; A = m('phones') - .05; O = m('one') - .2; Y = C['yes'] + .22; B = m('below') - .25; S = m('shorts') - .1
def blah(d, f0, low=4000):
    """Someone going on and on, in no particular language."""
    t = secs(d); q = f0 * (1 + .12 * np.sin(2 * np.pi * 1.7 * t) + .06 * np.sin(2 * np.pi * 4.3 * t)); ph = 2 * np.pi * np.cumsum(q) / SR; return fade(filt(sum(np.sin(ph * k) / k for k in range(1, 12)) * np.abs(np.sin(2 * np.pi * 2.9 * t)) ** .6, low, 'low') * .5, .03, .08)
f.sec(C['title'], K, 'silly', .85, clarinet, .1); f.stab(K + .1, 1.1); f.sec(C['long'], M, 'walk', .8); f.sec(C['cross'], X, 'walk', .7); f.sec(X + .15, C['phones'], 'float', .9); f.sec(C['phones'], C['secret'], 'jolly', 1.15, accordion, .14); f.sec(C['secret'], C['yes'], 'gentle', .85, clarinet, .1); f.stab(Y, 1.1); f.sec(Y + .4, C['cricket'], 'grand', .8); f.sec(C['cricket'], C['duck'], 'gentle', .85, celesta, .1); f.duck(C['duck'], f.END - .5)
P(boing(190, .5), K, .4); P(pop(300, 900, .12), K + .05, .3, -.4); P(pop(340, 980, .12), K + .15, .3, .4)
P(blah(M - C['long'] - .1, 260), C['long'] + .05, .13, .3); P(blah(N['long'] - M - .1, 260, 350), M, .2, .3); P(rustle(.3, 14), C['long'] + .35, .4); f.label(C['long'] + .1, .15); f.label(M, .2)
P(blah(X - C['cross'], 135), C['cross'] + .02, .16, -.3); P(slap(), X + .1, .5); P(pop(700, 200, .15), X + .12, .3); f.label(X + .2, .2)
[P(step(.6), t, .2, pan(i, .3)) for i, t in enumerate(np.arange(A, C['secret'] - .1, .35))]; f.label(A, .2); P(shh(.5), O + .1, .25); P(thud(70, .3), O + .15, .5); f.label(O + .1, .18)
[P(ding(g, 1.), Y + i * .1, .2) for i, g in enumerate((1047, 1319, 1568, 2093))]; P(crowd(.9, 1.3), Y, .2); P(gulp(), m('wrong') - .15, .5)
chirp = lambda: np.concatenate([fade(np.sin(2 * np.pi * 4300 * secs(.035)) * .6, .008, .012) if i % 2 == 0 else np.zeros(len(secs(.02))) for i in range(7)]); [P(chirp(), t, .12, .3) for t in np.arange(C['cricket'] + .1, C['duck'] - .2, .55)]; f.label(m('norm') - .1, .2); P(ding(1320, .8), B, .2); f.label(B, .2)
P(pop(300, 700, .12), S, .3); P(whistle(.5), S + .2, .08); f.quack(f.END - .95, .42)
f.finish()
