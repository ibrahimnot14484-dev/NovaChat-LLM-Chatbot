"""Music and effects for world-yawn."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "duck-universe"))
from chapter import *
def oooh(d, hi=330, lo=150):
    """A yawn: a breathy note that climbs, then sinks."""
    t = secs(d); f0 = np.interp(t, [0, d * .3, d], [hi * .7, hi, lo]); ph = 2 * np.pi * np.cumsum(f0) / SR; x = sum(np.sin(ph * k) / k ** 1.4 for k in range(1, 9))
    return fade(filt(x, 900, "low") * .5 + filt(rng.normal(size=len(t)), (500, 1600), "band") * .18, d * .25, d * .4)
f = Chapter(5, 72); C, N, P, m = f.C, f.N, f.P, f.m; A = m('yawn') - .5; M = m('min') - .25; G = m('goal') + .35; Y = m('you') - .1; D = m('did') + .35
f.sec(C['title'], C['catch'], 'gentle', .9, clarinet, .1); f.sec(C['catch'], C['double'], 'silly', .9); f.sec(C['double'], C['world'], 'jolly', .95, accordion, .11); f.sec(C['world'], M, 'float', 1); f.stab(M, 1); f.sec(C['pilot'], G, 'tense', .9); f.stab(G, .9); f.sec(C['dog'], C['you'], 'gentle', .9, clarinet, .11); f.sec(C['you'], Y, 'walk', .8); f.stab(Y, .9); f.duck(C['duck'], f.END - .5)
P(oooh(1.9), max(.05, A), .3); P(oooh(1.3, 440, 220), m('catch') - .15, .26, .3); [P(oooh(.9, h, h * .5), t, .17, p) for h, t, p in [(330, C['double'] + .1, 0), (440, m('more'), .3), (300, m('two'), -.4), (260, m('four'), .5), (380, m('four') + .1, -.5), (290, m('eight'), .7), (420, m('eight') + .08, -.7), (230, m('eight') + .15, 0)]]
f.label(m('every') - .1, .2); f.label(m('catch'), .2); [f.label(m(n) - .1, .2) for n in ('two', 'four', 'eight')]; P(oooh(2.4, 140, 60), C['world'] + .4, .35); [P(ding(600 * 2 ** (i / 12), .12), C['world'] + .1 + (M - C['world'] - .1) * i / 24, .06) for i in range(24)]
f.bed.put(wind(C['goal'] - C['pilot'], 700), C['pilot'], .25); P(oooh(.9, 260, 130), C['pilot'] + .05, .3); P(oooh(1.1, 220, 110), C['goal'], .26); P(thud(90, .2), G - .45, .6); P(shh(.3), G, .35); P(crowd(1., 1.2), G, .3); P(whistle(.5), G + .15, .1)
P(oooh(1.1, 620, 300), m('dog') - .05, .28); f.label(Y, .25); f.label(D - .35, .2); P(oooh(1.5, 250, 110), D + .05, .22); f.quack(D + 1.45 if D + 1.9 < f.END else f.END - .5, .3)
f.finish()
