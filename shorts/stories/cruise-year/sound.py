"""Music and effects, chapter by chapter: python sound.py [chapter …]. Then mix.py joins them under the voice.
c.m(first shot, last shot, mood) is music; c.e(shot, word, sound, loudness) puts a sound on a spoken word."""
import sys
from music import *

CH = {}
def ch(f): CH[f.__name__] = f; return f


@ch
def cold(c):
    c.m(0, 6, 'jolly', 1.1, rest=.15); c.m(7, 9, 'jolly', .9, tune=False, rest=.1); c.m(10, 14, 'march', 1.1, voice=accordion, rest=.3); c.m(16, 18, 'walk', .9)
    c.P(horn(), .05, .16); c.e(0, 'stuck', wood(300), .25); c.e(3, None, pop(400, 900), .2); c.e(4, None, horn(110, 1.2), .12); c.steps(6, .2, .1); c.e(7, 'eleven', clang(900, .4), .12); c.e(8, 'thousand', wood(420), .2); c.e(9, 'toilet', flush(), .22)
    c.over(11, heli, .35); c.e(12, None, whistle(.5), .09); [c.P(step(.9), t, .22) for t in np.arange(c.t(12), c.end(12), .3)]; c.e(13, 'cheese', thud(50, .7), .6); c.e(14, 'rats', crowd(.9, .3), .25); c.e(15, None, pop(300, 200), .2); c.e(17, 'rat', squeak(), .2); c.e(18, 'queue', ding(1046, .8), .15)

@ch
def board(c):
    c.m(0, 9, 'holiday', 1.); c.m(10, 11, 'dark', .9, tune=False, rest=.1); c.m(12, 19, 'jolly', 1.); c.m(20, 22, 'sneak', .9, rest=.2); c.m(23, 26, 'holiday', .8, tune=False, rest=.9); c.m(31, 34, 'jolly', .8, rest=.2); c.m(35, 43, 'warm', .8)
    c.P(crowd(1.1, .9), .1, .16); c.e(1, 'won', ding(1568, .9), .2); c.e(1, 'won', clap(1., 60), .2); c.e(2, 'crisps', rustle(.5, 14), .5); c.e(3, 'ship', horn(), .2); c.e(7, 'slide', slide(900, 300, .7), .09); c.e(8, 'ballroom', celesta(84, .9), .2); c.e(9, 'hear', crowd(.7, .1), .1); c.e(11, 'spoons', ding(2600, .9), .25); c.e(11, 'spoons', ding(3100, .7), .15, .3, .12)
    c.over(12, lambda d: crowd(d, .4), .16); c.over(14, lambda d: crowd(d, .1), .09, 19); [c.e(i, 'queue', pop(420 + 60 * n, 800), .15) for n, i in enumerate((14, 15, 16))]; c.e(15, 'lift', ding(1318, .7), .2); c.e(18, 'pool', splosh(.6, .3), .2); c.e(21, 'potato', thud(120, .2), .3); c.e(22, 'back', thud(95, .25), .4)
    c.say(27); c.e(28, 'recording', wood(330), .2); c.e(31, 'soup', splosh(.5, .2), .35); c.e(33, None, camera(), .4); c.e(33, 'photographs', camera(), .4); c.over(36, lambda d: lp(crowd(d, .8), 500), .4); [c.P(lp(thud(80, .2), 400), t, .6) for t in np.arange(c.t(37), c.end(37), .36)]; c.e(38, 'Trevors', lp(crowd(1.2, .1), 600), .3)
    c.e(41, 'earplugs', pop(500, 200, .1), .25); c.e(41, 'earplugs', pop(500, 200, .1), .25, .3, .25); c.e(42, 'mask', slap(), .2); c.e(43, 'sleep', snore(), .3); c.e(43, 'life', snore(), .25, 0, .5)

@ch
def alone(c):
    c.m(1, 2, 'float', .8); c.m(3, 8, 'walk', .9, rest=.1); c.m(9, 13, 'holiday', .8, voice=lead, rest=.2); c.m(14, 14, 'sneak', .6, tune=False); c.m(15, 15, 'jolly', 1.2); c.m(18, 22, 'jolly', 1.); c.m(24, 27, 'waltz', .9, rest=.2); c.m(28, 34, 'sneak', 1., rest=.2); c.m(36, 40, 'sneak', .7, tune=False, rest=.3); c.m(41, 46, 'dark', .7, tune=False, rest=.8)
    c.e(0, 'eleven', bird(), .1); c.e(6, 'Hello', pop(300, 500), .08); c.e(7, 'falls', thud(150, .15), .4); [c.P(thud(150 - 20 * i, .12), c.t(7, 'falls', .3 + .18 * i), .25) for i in range(3)]; c.e(8, 'six', munch(5), .4); c.e(11, 'towel', brush(.3), .4); c.e(12, None, creak(.3), .1); c.e(13, 'down', creak(.5, 200, 120), .25)
    [(c.P(slide(1100, 320, .55), t, .1), c.P(splosh(.5, .5), t + .5, .3)) for t in (c.t(15) + .1, c.t(15) + 1.2, c.t(15) + 2.2) if t < c.end(15)]; [c.mu.put(piano(m, .5), c.t(16) + .1 + i * .21, .5) for i, m in enumerate((60, 61, 66, 59, 72, 54, 63, 67, 58, 70, 61, 49)) if c.t(16) + i * .21 < c.end(17) - .9]; [c.mu.put(piano(m, 1.4), c.t(17, 'piano'), .4) for m in (48, 49, 54, 60)]
    c.e(18, 'photograph', camera(), .4); c.e(19, 'yourself', camera(), .4); [c.P(pop(400 + 90 * i, 800), c.t(20) + .2 + i * .35, .16) for i in range(4)]; c.over(21, lambda d: ratchet(d, int(d * 14)), .45); c.e(21, 'tray', clang(700, .8), .3); c.e(22, 'twice', ratchet(.9, 14), .4); c.P(clang(640, .8), c.end(22) - .3, .3); c.say(23); c.e(25, 'numbers', ratchet(.6, 9), .3); c.e(26, 'card', stamp(), .4); c.e(27, 'dont', slide(500, 250, .5), .09)
    [c.P(creak(.35, 200, 300), c.t(i) + .1, .2) for i in (29, 30, 31, 32)]; c.e(33, 'mops', clang(300, .5), .25); c.e(33, 'mops', wood(200), .4, 0, .2); c.steps(34, .36, .2); c.e(37, 'coffee', ding(1900, .4), .15); c.e(39, 'milk', rustle(.3), .3); c.e(41, None, thud(55, .8), .35); c.e(43, None, thud(50, .8), .4); c.e(45, 'no', thud(44, 1.), .6)

@ch
def happened(c):
    c.m(0, 2, 'sneak', .9); c.m(3, 6, 'tense', 1.1, rest=.1); c.m(10, 18, 'march', .9, voice=accordion); c.m(19, 23, 'jolly', .9); c.m(24, 27, 'sneak', .8, rest=.2); c.m(28, 39, 'waltz', .9, voice=harmonica, bpm=108); c.m(40, 42, 'sneak', .8, rest=.2)
    c.e(1, 'toast', wood(500), .2); c.e(3, 'fire', whoosh(.5, 300, 1500), .4); c.over(3, crackle, .2, 6); c.e(4, 'fire', whoosh(.6, 250, 1800), .5); c.e(5, 'curtain', whoosh(.7, 200, 2000), .6); c.over(7, alarm, .1, 8); c.P(snore(), c.t(9), .35); c.e(10, None, crowd(1.4, .9), .25); c.e(10, 'lifeboats', splosh(.9), .4); c.e(12, 'count', ding(1300, .5), .15)
    c.over(13, lambda d: np.concatenate([np.pad(pop(700, 1100, .06), (0, 5000)) for _ in range(max(1, int(d / .17)))]), .12); c.e(15, 'nine', ding(700, .7), .15); c.steps(16, .2, .25); c.e(17, 'twice', ding(1568, .4), .2); c.e(17, 'twice', ding(1568, .4), .2, 0, .2); c.e(18, 'Lovely', stamp(), .6); c.over(19, pour, .3); c.over(21, lambda d: rustle(d, 18), .3); c.e(23, 'queue', wood(300), .2)
    c.e(26, 'tug', horn(190, .7), .2); c.e(29, 'real', horn(90, 1.5), .1); c.e(31, 'storm', thunder(), .5); c.e(32, 'snapped', slap(), .8); c.e(32, 'snapped', boing(140, .7), .35); c.over(34, lambda d: wind(d, 380), .18, 38); c.e(40, 'storm', thunder(2.4), .5); c.e(41, 'rope', boing(150, .6), .35); c.e(42, 'slept', snore(), .4)

@ch
def plan(c):
    c.m(0, 5, 'plan', 1., rest=.1); c.m(6, 7, 'plan', 1., rest=.1); c.m(8, 11, 'sneak', .8, rest=.3); c.m(12, 17, 'plan', 1., rest=.1); c.m(18, 20, 'dark', .6, tune=False, rest=.5); c.m(21, 29, 'grand', .8, voice=harmonica); c.m(30, 32, 'walk', .9, rest=.2)
    c.e(0, None, wood(400), .3); c.e(2, 'here', pop(500, 1000), .25); c.e(3, 'here', pop(700, 1400), .25); c.e(4, 'three', ratchet(.9, 14), .3); c.e(5, 'no', thud(60, .5), .4); c.e(7, 'right', ding(1318, .7), .2); c.e(10, 'day', slide(600, 200, .6), .1); c.steps(11, .16, .12); c.over(12, lambda d: rustle(d, 8), .3); [c.e(i, None, stamp(), .3) for i in (13, 14)]; c.e(15, 'three', stamp(), .6); c.e(18, 'year', thud(48, .9), .5)
    c.e(23, 'storm', thunder(2.6), .45); c.e(23, 'broke', clang(150, .6), .4); c.over(24, sea, .15, 26); c.over(27, rainfall, .12); c.e(28, 'fish', splosh(.4, .2), .3); c.steps(29, .36, .2, .2); c.e(31, 'ballroom', ding(2093, .9), .2)

@ch
def power(c):
    c.m(0, 2, 'sneak', .9); c.m(3, 9, 'plan', 1., rest=.1); c.m(10, 14, 'tense', 1.); c.m(15, 15, 'dark', .5, tune=False); c.m(16, 20, 'jolly', 1.2); c.m(27, 32, 'float', .7)
    c.over(3, lambda d: hum(d) + lp(noise(d), 200), .07, 15); c.e(2, 'toast', splosh(.5, .2), .3); c.e(6, 'thirty', ding(900, .6), .15); c.e(8, 'dial', ratchet(.3, 6), .2); c.e(9, 'five', clang(500, .6), .25); c.e(10, 'hour', ding(523, 1.2), .3); c.over(11, lambda d: np.concatenate([np.pad(wood(600 if i % 2 else 480), (0, int(.3 * SR))) for i in range(max(1, int(d / .5)))]), .2, 15); [c.e(i, None, pop(500 + 80 * n, 1000), .15) for n, i in enumerate((12, 13, 14))]
    c.over(16, hum, .1, 20); c.e(18, 'eleven', gulp(), .2); c.e(19, 'big', pop(200, 700, .4), .3); c.e(20, 'hats', splosh(.4, .1), .3); c.e(21, None, chime(), .2, 0, -.95); c.P(slide(700, 60, .8), c.end(21) - .1, .22); c.e(22, 'stops', thud(50, 1.2), .8); [c.e(i, None, clang(220 - 40 * n, .8), .25) for n, i in enumerate((23, 24))]; c.over(25, hum, .08); c.e(26, 'stops', wood(200), .15); c.e(31, 'Good', pop(300, 340, .1), .05)

@ch
def food(c):
    c.m(0, 8, 'plan', 1., rest=.1); c.m(10, 16, 'tense', 1., bpm=150); c.m(17, 23, 'waltz', 1., rest=.1); c.m(24, 27, 'dark', .8, tune=False); c.m(28, 32, 'warm', .8, voice=None); c.m(33, 38, 'walk', .9, rest=.1); c.m(39, 42, 'sneak', .8, rest=.1); c.m(43, 44, 'jolly', .8, tune=False)
    c.e(0, 'list', rustle(.3), .3); c.e(2, 'eggs', pop(600, 300), .2); c.over(2, lambda d: np.concatenate([np.pad(pop(rng.uniform(400, 800), 300, .05), (0, 4200)) for _ in range(max(1, int(d / .14)))]), .08); c.e(8, 'years', ding(1568, 1.), .2); c.e(10, 'off', thud(60, .6), .5); c.e(12, 'race', whistle(.4), .1); c.e(13, 'fish', slap(), .6); c.e(14, 'fish', sigh(.6), .3); c.e(15, 'milk', gulp(), .3); c.e(16, 'strawberries', munch(3), .3); c.e(17, 'steak', munch(3), .4); c.e(18, 'steak', munch(3), .4); c.e(19, 'cake', shimmer(1.2), .15); c.e(20, 'lobster', clang(1200, .3), .15); c.e(22, 'hands', munch(5), .45); c.e(23, 'disgusting', bp(noise(.35), 90, 420) * env(.35, .03, .1), .8)
    c.over(24, lambda d: wind(d, 250), .15); c.e(25, 'door', door(), .5); c.e(27, 'door', thud(45, 1.), .5); c.e(30, 'Egypt', harmonica(69, .5), .2); c.e(32, 'honey', shimmer(1.), .12); c.e(33, 'rice', rainfall(.8), .2); c.e(34, 'tins', clang(880, .4), .2); c.over(35, lambda d: np.concatenate([np.pad(ding(rng.uniform(1700, 3000), .12), (0, 2500)) for _ in range(max(1, int(d / .18)))]), .12); c.e(36, 'bar', ding(2400, .8), .2); c.e(38, 'limes', pop(300, 900), .25); c.e(41, 'out', wood(900), .3); c.e(41, 'out', wood(820), .25, 0, .15); c.e(43, 'suck', squeak(900, .3), .2); c.e(44, 'face', squeak(700, .4), .15)

@ch
def toilets(c):
    c.m(0, 5, 'plan', .9, rest=.1); c.m(6, 8, 'walk', .9, rest=.1); c.m(9, 14, 'sneak', .9, rest=.1); c.m(16, 20, 'waltz', .8, voice=clarinet, rest=.1); c.m(23, 30, 'march', 1., rest=.1); c.m(31, 37, 'warm', .9, rest=.1); c.m(38, 39, 'dark', .6, tune=False)
    c.e(0, 'water', drip(), .4); c.e(2, 'cant', wood(200), .3); c.e(3, 'salty', gulp(), .3); c.e(5, 'thirstier', sigh(.6), .3); c.over(7, pour, .12); c.e(8, 'three', ding(1568, .9), .2); c.e(9, 'bottom', slide(700, 200, .6), .1); c.e(10, 'top', slide(300, 900, .6), .1); c.e(11, 'off', thud(60, .5), .4); c.steps(12, .3, .3); c.e(13, 'buckets', clang(420, .5), .3); c.steps(14, .26, .3); c.e(16, 'toilets', wood(180), .4); c.e(18, 'suck', bp(noise(.3), 400, 2400) * env(.3, .2, .05), .5); c.e(19, 'whoosh', flush(), .7, 0, -.35)
    c.e(20, 'electric', pop(400, 100, .3), .2); c.e(21, 'once', flush(), .5); c.e(26, None, pop(400, 600), .1); c.e(27, 'pen', wood(700), .2); [c.P(brush(.25), c.t(i, None, .3), .4) for i in (27, 28, 29, 30)]; [c.e(i, None, flush(), .4, 0, .4) for i in (28, 29, 30)]; c.e(32, 'new', creak(.4, 200, 130), .2); c.e(35, 'chocolate', ding(2093, .6), .15); c.over(36, lambda d: np.concatenate([np.pad(pop(rng.uniform(500, 900), 700, .05), (0, 3000)) for _ in range(max(1, int(d / .11)))]), .1); c.e(37, 'one', munch(4), .4); c.e(38, 'paying', register(), .25)

@ch
def jobs(c):
    c.m(0, 7, 'walk', .9, rest=.1); c.m(8, 15, 'jolly', .9, rest=.1); c.m(16, 20, 'waltz', .8, rest=.2); c.m(21, 26, 'sneak', .8, rest=.1); c.m(27, 35, 'tense', .8, rest=.3); c.m(40, 43, 'march', .9, rest=.1); c.m(44, 47, 'warm', .8)
    c.e(1, 'messy', rustle(.5, 14), .4); c.e(3, 'singers', crowd(.8, 1), .15); c.e(4, 'thousand', crowd(1., .9), .2); c.e(5, 'you', pop(500, 300), .15); c.e(7, 'timetable', rustle(.3), .3); c.e(8, 'eight', ding(880, .8), .2); c.e(9, 'toast', wood(500), .3); c.over(10, lambda d: np.concatenate([np.pad(wood(600), (0, int(.35 * SR))) for _ in range(max(1, int(d / .55)))]), .15); c.e(11, 'nine', ding(880, .8), .2); c.e(13, 'corner', brush(.3), .5); c.e(14, 'ten', ding(880, .8), .2); c.e(14, 'lifeguard', whistle(.5), .12); c.e(16, 'twelve', ding(880, .8), .2); c.e(18, 'sit', creak(.3), .2); c.e(19, 'burnt', munch(2), .4); c.e(20, 'heated', crowd(.9, .2), .2); [c.e(i, 'ring', ding(2093, 1.), .35) for i in (23, 25)]
    for i in (26, 28, 30): c.steps(i, .15, .25)
    c.e(32, None, typing(1.2), .2); c.e(33, 'complaint', rustle(.3), .3); c.e(35, 'potato', thud(110, .25), .4); c.e(36, 'eight', ding(880, .8), .2); [c.mu.put(accordion(m, .42), c.t(37) + i * .38, .22) for i, m in enumerate((67, 71, 68, 74, 66)) if c.t(37) + i * .38 < c.end(37)]; c.e(38, 'magic', shimmer(.9), .2); c.P(pop(200, 1200, .2), c.end(38) - .25, .3); c.e(39, 'audience', whoosh(.3, 400, 1500), .2); c.e(40, 'surprised', crowd(.5, .5), .12); c.over(41, lambda d: clap(d, 16), .4, 43); c.e(44, 'form', rustle(.3), .3); [c.P(ding(1046 + 130 * i, .5), c.t(46) + .2 + i * .2, .15) for i in range(4)]; c.e(47, 'off', slide(900, 400, .3), .08)

@ch
def beacon(c):
    c.m(0, 4, 'walk', .9, rest=.1); c.m(5, 8, 'plan', .9, rest=.1); c.m(10, 15, 'jolly', .9, rest=.1); c.m(16, 18, 'plan', .8, tune=False); c.m(19, 24, 'sneak', .8, rest=.4); c.m(26, 29, 'waltz', .8, voice=harmonica, bpm=108); c.m(31, 34, 'tense', 1.2); c.m(38, 39, 'dark', .6, tune=False); c.m(41, 42, 'dark', .8, tune=False, rest=.3)
    c.e(1, 'yellow', shimmer(1.), .15); c.e(3, 'button', pop(500, 800), .2); [c.P(ding(1760, .18), c.t(6) + .2 + i * .45, .14) for i in range(4)]; c.e(9, 'press', wood(350), .4); c.e(9, 'button', ding(1760, .4), .25, 0, .25); [c.P(ding(1760, .2), c.t(10) + i * .6, .12) for i in range(4)]; c.e(14, 'hair', brush(.3), .3); c.e(15, 'sit', creak(.3), .2); c.e(17, 'light', ding(988, .5), .3); c.e(17, 'office', ding(988, .5), .25); c.e(20, 'floats', drip(), .4); c.e(21, 'on', ding(1760, .3), .2); c.e(25, 'sunk', thud(45, 1.2), .7); c.over(28, lambda d: np.concatenate([np.pad(ding(1760, .2), (0, int(.5 * SR))) for _ in range(max(1, int(d / .7)))]), .1)
    c.fx.put(plane(c.end(38) - c.t(30)), c.t(30), .2); c.steps(32, .18, .25); c.steps(33, .34, .3); c.e(36, 'cloud', whoosh(.5, 300, 700), .12); c.e(39, 'news', stamp(), .2); [c.mu.put(strings(m, .5, .02, .2), c.t(40, None, -.7) + i * .16, .12) for i, m in enumerate((67, 67, 72))]; c.e(42, 'there', thud(50, .9), .4)

@ch
def radio(c):
    c.m(0, 4, 'plan', .9, rest=.1); c.m(7, 8, 'sneak', .8); c.m(10, 16, 'jolly', 1., rest=.1); c.m(18, 23, 'sneak', .7, tune=False, rest=.2); c.m(24, 29, 'lonely', .9)
    c.e(2, 'cupboard', creak(.35), .25); c.e(4, 'switch', wood(700), .3); c.over(5, static, .035, 8); c.e(8, None, static(.5), .05); c.e(9, None, static(.25), .12, 0, -.28); c.P(static(.2), c.end(9) - .1, .1); c.e(11, 'happy', crowd(.5, 1), .08)
    for i in (15, 17, 20, 23): c.e(i, None, static(.22), .1, 0, -.24); c.P(static(.18), c.end(i) - .12, .08)
    c.e(17, 'sank', thud(55, .6), .35); c.e(22, 'touching', slap(), .3); c.e(24, 'hangs', wood(500), .4); c.e(24, 'up', static(.5), .08, 0, .1); c.e(26, 'press', wood(350), .3); c.e(28, 'out', pop(500, 90, .35), .2)

@ch
def susan(c):
    c.m(0, 5, 'waltz', .8, voice=clarinet, bpm=126, rest=.1); c.m(6, 7, 'sneak', .5, tune=False); c.m(11, 14, 'sneak', 1., rest=.4); c.m(18, 21, 'float', .7); c.m(22, 29, 'rat', 1., rest=.1); c.m(30, 34, 'rat', .9, rest=.1)
    c.e(8, 'noise', knock(1), .5); c.e(9, None, munch(2), .3); c.e(10, 'crunch', munch(4), .6); c.e(11, 'torch', wood(800), .3); c.e(12, 'ladle', ding(700, .7), .25); c.e(14, 'open', creak(.8, 130, 240), .35); c.e(15, 'rat', squeak(), .3); c.stab(c.t(15, 'rat'), (57, 60, 64, 69), 1.); c.e(17, 'crackers', munch(2), .4); c.e(19, 'rat', squeak(2300, .1), .15); c.e(21, 'ladle', ding(600, .6), .25); c.e(22, 'Susan', shimmer(1.), .15); c.e(24, 'crackers', munch(3), .35); c.e(25, 'jam', gulp(), .2); c.e(27, 'foot', munch(4), .4); c.e(28, 'fetch', whoosh(.3, 400, 1400), .2); c.e(30, 'bingo', ratchet(.5, 9), .3); c.e(31, 'wins', squeak(3000, .2), .2); c.e(31, 'wins', ding(1568, .8), .2); c.e(32, 'every', ding(1568, .6), .15); c.e(33, 'card', rustle(.3), .3)

@ch
def iceberg(c):
    c.m(0, 3, 'plan', .8, rest=.1); c.m(5, 7, 'grand', .7, tune=False); c.m(8, 12, 'dark', 1., tune=False, rest=.2); c.m(13, 22, 'tense', 1.1); c.m(23, 24, 'grand', .9); c.m(27, 32, 'warm', .9); c.m(33, 35, 'lonely', .7, voice=celesta)
    c.over(0, lambda d: wind(d, 700), .12, 4); c.e(3, 'sock', squeak(), .15); c.e(5, 'iceberg', thud(42, 1.4), .8); c.e(5, 'iceberg', groan(1.6, 60), .2); c.e(9, 'under', slide(500, 120, .9), .1); c.e(12, 'isnt', thud(45, .9), .6); c.e(13, 'nobody', wood(250), .2); c.e(17, 'foot', slap(), .3); c.e(18, 'push', creak(1., 90, 150), .4); c.e(19, 'tonnes', stamp(), .4); c.e(20, 'million', thud(40, 1.1), .8); c.e(21, 'washing', clang(300, .3), .2); c.e(22, 'push', groan(1.4, 90), .4); c.over(23, lambda d: groan(d, 55), .25); c.e(25, 'lump', clang(1400, .3), .2); c.e(25, 'falls', slide(900, 200, .7), .1); c.e(26, 'pool', splosh(1.4, 1.4), .8); c.e(27, 'ice', ding(2600, .4), .2); c.e(27, 'ice', ding(2900, .3), .15, 0, .12); c.over(29, lambda d: wind(d, 800), .12, 30); c.e(30, 'mammoths', lp(crowd(1., .8), 500), .6); c.e(32, 'umbrella', pop(500, 1100), .2); c.e(33, 'Cheers', ding(2300, .9), .2); c.e(34, None, squeak(2200, .08), .06, 0, 1.)

@ch
def wave(c):
    c.m(1, 7, 'jolly', 1.1, rest=.1); c.m(8, 9, 'float', .8); c.m(11, 15, 'jolly', 1.1, rest=.1); c.m(16, 20, 'sneak', .6, tune=False, rest=.2); c.m(21, 23, 'lonely', .9); c.m(24, 28, 'plan', .9)
    c.e(1, 'ship', horn(104, 1.3), .2); c.e(3, 'engine', lp(noise(1.2), 150) * env(1.2, .2, .3), 1.); c.steps(4, .17, .25); c.steps(6, .34, .3); [c.e(i, None, whoosh(.3, 400, 900), .12) for i in (7, 10, 12, 13)]; c.e(11, 'waves', ding(1046, .7), .15); c.over(15, lambda d: crowd(d, 1), .18); c.e(20, 'lovely', ding(1318, .8), .15); c.e(21, 'off', horn(104, 1.6), .22); c.e(23, 'up', creak(.3), .1); c.e(28, 'sunbeds', ding(1568, 1.), .2)

@ch
def help(c):
    c.m(0, 8, 'march', 1., rest=.1); c.m(9, 12, 'march', .9, tune=False, rest=.2); c.m(16, 16, 'sneak', .6, tune=False); c.m(17, 26, 'sneak', .9, rest=.3); c.m(28, 34, 'lonely', .8); c.m(38, 41, 'grand', .9)
    c.e(1, 'space', whoosh(.9, 300, 1400), .15); c.over(5, lambda d: groan(d, 110), .3); [c.P(wood(280), t, .25) for t in np.arange(c.t(6) + .1, c.end(7), .28)]; [c.e(i, None, stamp(), .5) for i in (9, 10, 11)]; c.e(12, 'P', stamp(), .5); c.e(13, 'out', wood(200), .3); c.e(15, None, slide(600, 250, .6), .1); c.e(18, 'Nigel', pop(400, 800), .15); c.e(21, 'pocket', rustle(.4), .4); c.over(23, lambda d: np.concatenate([np.pad(ding(rng.uniform(2400, 4200), .1), (0, 1500)) for _ in range(max(1, int(d / .13)))]), .1); c.e(25, 'check', thud(50, .8), .4); c.e(27, 'sank', wood(200), .3); c.e(29, 'navy', whistle(.3), .06); c.e(30, 'bus', horn(290, .4), .1); [c.e(i, None, wood(500), .18) for i in (34, 35, 36, 37)]; c.e(39, 'ship', ding(1760, 1.), .25); c.e(41, None, shimmer(1.4), .2)

@ch
def rats(c):
    c.m(0, 2, 'jolly', 1., bpm=140); c.m(3, 5, 'sneak', .7, rest=.1); c.m(7, 13, 'waltz', .8, voice=harmonica, bpm=108, rest=.1); c.m(16, 20, 'sneak', 1., rest=.1); c.m(21, 25, 'rat', 1., rest=.1); c.m(28, 30, 'warm', .8)
    c.steps(0, .18, .25); c.e(1, 'slippers', slap(), .3); c.e(4, 'counted', stamp(), .2); c.e(6, 'alive', thud(50, .9), .4); c.e(8, 'rats', squeak(), .2); c.e(9, 'Hungry', munch(3), .4); c.e(11, 'front', stamp(), .4); c.over(11, typing, .1); c.e(13, 'headline', ding(1318, .7), .15); [c.mu.put(strings(m, .5, .02, .2), c.t(15, None, -.7) + i * .16, .12) for i, m in enumerate((67, 67, 72))]; c.e(17, 'sixty', squeak(2800), .2); [c.P(squeak(rng.uniform(2200, 3400), .09), t, .1, rng.uniform(-.8, .8)) for t in np.arange(c.t(18), c.end(19), .17)]; c.e(20, 'organised', whistle(.3), .07); c.e(21, 'traps', slap(), .8); c.e(22, 'cats', meow(), .3); c.e(23, 'worried', meow(480, .8), .3); c.e(25, 'hats', pop(400, 900), .2); c.e(26, None, knock(2), .15); c.e(28, 'lying', creak(.5, 200, 130), .15)

@ch
def bottles(c):
    c.m(0, 2, 'sneak', .8, rest=.1); c.m(3, 5, 'plan', 1.); c.m(7, 9, 'plan', .9, rest=.1); c.m(11, 13, 'waltz', .8, voice=harmonica, bpm=108, rest=.1); c.m(15, 20, 'walk', 1., rest=.1); c.m(21, 25, 'grand', .9); c.m(26, 29, 'sneak', .6, tune=False, rest=.2); c.m(32, 33, 'plan', .6, tune=False); c.m(34, 36, 'warm', .8)
    c.over(3, lambda d: brush(.2), .4); c.e(4, 'bottle', pop(300, 700), .3); c.e(5, 'throw', whoosh(.5, 400, 1400), .4); c.e(6, 'deck', clang(1500, .4, 9), .3); c.e(6, 'deck', wood(700), .3, 0, .2); c.e(8, 'throw', whoosh(.5, 400, 1400), .4); c.P(splosh(.6, .3), c.end(8) - .2, .4); c.e(11, 'threw', splosh(.5, .3), .3); c.steps(12, .36, .15, .2); c.over(16, lambda d: np.concatenate([np.pad(pop(rng.uniform(250, 500), 800, .08), (0, 5200)) for _ in range(max(1, int(d / .19)))]), .15); [c.P(splosh(.35, .1), t, .15) for t in np.arange(c.t(20), c.end(20), .4)]; c.e(23, 'picks', wood(700), .2); c.e(24, 'cork', pop(250, 1100, .09), .5); c.e(25, 'letter', rustle(.5), .4); c.e(26, 'Trevor', thud(60, .6), .4); c.e(28, 'again', rustle(.3), .25); c.e(31, 'bin', clang(260, .8), .45); c.e(32, 'glass', smash(.5), .25); c.e(33, 'paper', rustle(.3), .4)

@ch
def summer(c):
    c.m(0, 2, 'lonely', .7, voice=lead); c.m(3, 14, 'float', .9); c.m(15, 18, 'holiday', 1., rest=.1); c.m(19, 26, 'holiday', .9, rest=.1); c.m(27, 34, 'jolly', .9, rest=.1); c.m(35, 37, 'holiday', .9, rest=.2); c.m(38, 39, 'lonely', .8)
    c.e(6, 'slime', splosh(.5, .1), .2); [c.P(pop(500, 900, .06), c.t(8) + .2 * i, .15) for i in range(5)]; c.e(9, 'fish', drip(), .3); c.e(10, 'big', pop(180, 90, .3), .3); c.e(10, 'eat', gulp(), .3); [c.P(squeak(rng.uniform(1800, 3000), .16), c.t(16) + .3 * i, .12, pan(i)) for i in range(4)]; c.e(17, 'whale', whale(), .25); c.e(19, 'rod', whoosh(.35, 500, 1500), .2); c.e(21, 'catch', splosh(.5, .3), .4); c.e(23, 'plant', brush(.3), .3); c.e(24, 'hole', wood(800), .25); c.e(28, 'football', thud(90, .2), .5); c.e(29, 'goal', whistle(.5), .1); c.e(30, 'small', thud(110, .2), .4); c.e(31, 'book', slap(), .3); c.e(33, 'Sinking', thud(50, .8), .4); c.e(34, 'back', slap(), .25)

@ch
def glow(c):
    c.m(0, 5, 'lonely', .5, tune=False); c.m(7, 14, 'float', 1.1); c.m(15, 19, 'plan', .8); c.m(20, 25, 'float', 1.2); c.m(26, 31, 'grand', .8, voice=celesta); c.m(32, 36, 'warm', .8)
    c.e(2, 'Toilet', drip(), .4); c.e(2, 'keeping', drip(), .4); c.steps(3, .4, .12, .2); c.e(7, 'switched', shimmer(2.), .3); c.e(9, None, shimmer(1.4), .12); [c.P(celesta(rng.choice([84, 88, 91, 96]), .6), t, .07, rng.uniform(-.7, .7)) for t in np.arange(c.t(10), c.end(10), .22)]; c.e(13, 'tiny', pop(900, 1500, .07), .2); c.e(15, 'light', shimmer(.9), .2); c.e(17, 'burglar', alarm(.5), .06); c.e(18, 'lights', shimmer(.7), .2); c.e(19, 'eats', gulp(), .4); c.e(20, 'spoon', ding(1900, .6), .25); c.P(drip(), c.end(20) - .1, .4); c.over(21, lambda d: slide(1300, 380, d), .05); [c.P(squeak(rng.uniform(1600, 2800), .2), c.t(22) + .5 * i, .1, pan(i)) for i in range(9)]; c.e(25, 'breathe', sigh(.7), .35); c.e(26, 'stars', shimmer(1.6), .15); c.e(36, 'rude', squeak(2400, .15), .1)

@ch
def ducks(c):
    c.m(0, 3, 'sneak', .8, rest=.1); c.m(5, 7, 'waltz', .9, voice=harmonica, bpm=120, rest=.1); c.m(8, 18, 'jolly', .9, rest=.1); c.m(19, 21, 'float', .8); c.m(22, 26, 'waltz', .7, voice=clarinet, rest=.1); c.m(28, 29, 'lonely', .9)
    c.e(1, 'bumps', thud(100, .2), .5); c.e(4, 'duck', quack(), .35); c.e(6, 'storm', thunder(2.6), .5); c.e(6, 'box', splosh(1., 1.2), .5); c.e(7, 'eight', splosh(.9, .5), .3); c.e(8, None, quack(), .25); c.e(9, None, wood(300), .3); c.e(10, None, pop(200, 400), .25); c.e(11, None, bp(noise(.2), 200, 600) * env(.2, .02, .05), .7); [c.P(quack(), t, .1, rng.uniform(-.8, .8)) for t in np.arange(c.t(12), c.end(12), .35)]; c.e(13, 'Alaska', wind(1.2, 800), .2); c.e(15, 'writing', typing(.9), .15); c.e(17, 'drop', splosh(.5, .2), .4); c.e(18, 'ducks', quack(), .2); c.e(21, None, squeak(900, .25), .1, 0, .9); c.e(22, 'table', wood(300), .3); c.e(26, 'duck', quack(), .12); c.e(29, 'Trevor', piano(57, 2.), .2)

@ch
def lonely(c):
    c.m(0, 9, 'lonely', 1.1); c.m(10, 13, 'float', .6); c.m(17, 24, 'lonely', .9, voice=celesta, bpm=70)
    c.e(3, 'cracker', slap(), .4); c.e(3, 'cracker', rustle(.2), .3, 0, .12); c.over(12, lambda d: crowd(d, .9), .12); c.over(14, lambda d: lp(crowd(d, .7), 420), .35); [c.mu.put(lp(piano(m, .5), 500), c.t(14) + i * .3, .5) for i, m in enumerate((60, 64, 67, 72, 67, 64, 60)) if c.t(14) + i * .3 < c.end(14)]; c.over(15, lambda d: crowd(d, .1), .08); c.e(16, 'soup', splosh(.5, .2), .3); c.e(18, 'plate', ding(1500, .6), .15); c.e(22, 'step', step(.3), .35); c.e(24, 'stands', squeak(2200, .09), .1)

@ch
def visitors(c):
    c.m(2, 6, 'sneak', .9, rest=.1); c.m(7, 9, 'sneak', .9, rest=.1); c.m(10, 17, 'waltz', .8, voice=harmonica, bpm=108, rest=.1); c.m(18, 23, 'jolly', 1., rest=.2); c.m(24, 25, 'dark', .8, tune=False); c.m(27, 31, 'dark', 1.3, tune=False, rest=.4); c.m(33, 34, 'plan', .6, tune=False, rest=.3); c.m(35, 41, 'tense', 1.2, bpm=168, rest=.1); c.m(42, 44, 'jolly', .9, rest=.1); c.m(45, 53, 'lonely', .9); c.m(54, 55, 'rat', .8)
    [c.P(step(.9), t, .4) for t in np.arange(c.t(2), c.end(4), .5)]; c.e(5, 'boat', wood(200), .3); c.e(8, 'money', register(), .25); c.over(10, lambda d: wind(d, 700), .15, 12); c.e(10, 'stuck', groan(1., 90), .3); c.e(18, None, pop(400, 900), .15); c.steps(20, .18, .25); c.e(22, 'baking', bp(noise(.4), 400, 1500) * env(.4, .02, .3), .5)
    [c.mu.put(piano(m, 1.1), c.t(25) + .1 + i * .42, .35) for i, m in enumerate((57, 60, 63, 62, 56, 69)) if c.t(25) + i * .42 < c.end(26)]; c.over(27, lambda d: wind(d, 320), .25, 31); c.e(27, 'white', thunder(2.5), .25); c.e(30, 'arms', creak(1., 100, 160), .3); c.e(32, 'Stay', thud(40, 1.4), .8); c.stab(c.t(32, 'Stay'), (45, 51, 57, 60, 63), 1.6); c.e(35, 'torch', clang(600, .5), .4); c.e(36, 'trousers', slide(800, 250, .4), .12); c.e(36, 'trousers', slap(), .3, 0, .4); c.steps(37, .13, .25); c.e(37, 'window', smash(1.1), .7); c.steps(40, .16, .25); c.over(42, lambda d: np.concatenate([np.pad(splosh(.28, .2), (0, 1500)) for _ in range(max(1, int(d / .3)))]), .3); c.e(44, 'anchor', chain(.9), .25); c.e(46, 'torch', wood(600), .2); c.e(49, 'cheese', squeak(2700), .2); c.e(51, 'eaten', munch(2), .35); c.e(55, 'ghost', stamp(), .4)

@ch
def leak(c):
    c.m(1, 7, 'sneak', .9, rest=.1); c.m(9, 15, 'sneak', .8, tune=False, bpm=92, rest=.1); c.m(17, 21, 'dark', 1., tune=False, rest=.1); c.m(22, 24, 'plan', .8, rest=.1); c.m(25, 35, 'tense', 1.25, bpm=146); c.m(38, 42, 'warm', .8); c.m(43, 44, 'jolly', .9)
    c.e(1, 'pea', wood(1100), .3); c.over(2, lambda d: ratchet(d, int(d * 9)), .15); c.over(3, lambda d: ratchet(d, int(d * 11)), .15); c.over(4, lambda d: ratchet(d, int(d * 12)), .12); c.e(6, 'tomato', thud(130, .15), .3); c.over(7, lambda d: ratchet(d, int(d * 7)), .2); c.e(8, 'leaning', groan(2., 70), .5); [c.steps(i, .34, .25) for i in (9, 10, 11, 12, 13)]; c.e(15, 'nose', squeak(800, .2), .15); c.e(16, 'splash', splosh(.8, .5), .7); c.over(17, pour, .22, 35); c.e(21, 'second', splosh(.9, .8), .5); c.e(22, 'egg', wood(800), .2); c.e(24, 'shut', clang(140, .9, 4), .4); c.e(26, 'steel', clang(180, 1.1, 4), .5); c.e(27, 'cow', lp(harmonics(140, .8, [1, .8, .6, .4]) * env(.8, .1, .3), 700), .2); [c.e(i, 'pull', groan(1.2, 80), .6) for i in (29, 31)]; [c.e(i, None, splosh(.7, .4), .35) for i in (30, 32)]; [c.P(flick(), t, .25) for t in np.arange(c.t(33), c.end(33), .09)]; c.e(34, 'bites', munch(2), .6); c.e(35, 'handle', groan(.9, 120), .5); c.P(door(), c.t(36) + .02, 1.1); [c.P(drip(), c.t(37) + .5 + i * .9, .3) for i in range(6)]; c.e(40, 'feet', rustle(.3), .2); c.e(44, 'left', groan(.8, 120), .3); c.e(44, 'left', clang(500, .4), .25, -.6, .3)

@ch
def storm(c):
    c.m(0, 6, 'dark', 1., tune=False, rest=.1); c.m(7, 9, 'plan', .7, rest=.2); c.m(10, 14, 'tense', .9, rest=.2); c.m(15, 23, 'tense', 1.4, bpm=150); c.m(24, 28, 'dark', 1.3, tune=False); c.m(32, 34, 'lonely', .8, tune=False); c.m(35, 45, 'warm', .9)
    c.e(0, 'winter', wind(1.8, 600), .4); c.e(3, 'high', whoosh(1.2, 120, 900), .6); c.e(6, 'average', thud(42, 1.1), .6); c.over(8, lambda d: sea(d, .8), .25); [c.e(i, 'tie', creak(.5, 200, 330), .3) for i in (10, 11, 12, 13)]; c.e(14, 'piano', piano(33, 2.5), .5); c.e(15, 'wave', whoosh(1.6, 90, 700), 1.); c.e(15, 'picks', groan(1.8, 60), .6); c.e(17, 'go', thud(36, 1.6), 1.3); c.e(17, 'go', splosh(1.6, 1.5), 1.); c.e(18, 'leaves', splosh(1.5, 1.2), 1.); c.over(19, lambda d: np.concatenate([np.pad(clang(rng.uniform(900, 2600), .1, 16), (0, 1200)) for _ in range(max(1, int(d / .125)))]), .3); c.P(smash(1.), c.end(19) - .5, .4)
    for i in (20, 21): [c.mu.put(piano(rng.integers(40, 90), .6), t, .4, (-1) ** i * (.7 - 1.4 * k / 12)) for k, t in enumerate(np.linspace(c.t(i), c.end(i) - .1, 12))]; c.over(i, lambda d: lp(noise(d), 200), .8)
    [c.mu.put(piano(m, .5), c.t(22) + .15 + k * .2, .4) for k, m in enumerate((72, 76, 79, 81, 79, 76, 72, 74, 76))]; c.e(24, 'bath', clang(180, .9), .4); [c.P(thunder(), c.t(i), .6) for i in (16, 20, 24, 28)]; c.over(24, lambda d: groan(d, 70), .2, 28); c.e(29, 'knock', knock(3), .8); c.e(30, 'battery', pop(80, 600, .4), .3); c.P(chime(), c.t(31) - .95, .18); c.e(39, None, ding(784, .6), .2); c.e(40, None, ding(880, .6), .2); c.e(41, None, quack(), .2); c.e(42, None, squeak(), .2); c.e(43, None, ding(1046, .7), .2); c.e(45, 'Nigel', pop(500, 300), .1)

@ch
def christmas(c):
    c.m(0, 8, 'warm', 1.1, rest=.1); c.m(9, 11, 'warm', .9, rest=.1); c.m(12, 15, 'lonely', .8, voice=celesta); c.m(16, 22, 'plan', 1.); c.m(23, 24, 'grand', .9); c.m(26, 26, 'sneak', .6, tune=False)
    [c.P(shaker() * 2, c.t(0) + .25 * i, .16) for i in range(24)]; c.e(1, 'tree', shimmer(1.3), .2); c.e(2, 'umbrellas', pop(400, 900), .2); c.e(4, 'wrapped', rustle(.5, 14), .4); c.e(5, 'foot', wood(300), .3); c.e(6, 'cheese', shimmer(1.), .15); c.e(7, 'cries', squeak(1500, .5), .15); c.e(10, 'cracker', slap(), .35); c.e(11, 'chewed', munch(2), .3); c.e(13, 'place', ding(1500, .5), .12); c.e(17, 'slowly', ding(1046, .6), .12); c.over(18, lambda d: np.concatenate([np.pad(pop(600, 900, .06), (0, int(.3 * SR))) for _ in range(max(1, int(d / .36)))]), .15); c.e(19, 'wind', wind(1., 600), .2); c.over(20, lambda d: brush(d), .6); c.e(22, 'road', ding(1568, 1.), .25); c.e(25, 'rats', thud(50, .8), .4)

@ch
def cheese(c):
    c.m(0, 6, 'march', 1.2, rest=.15); c.m(7, 7, 'sneak', .8, tune=False); c.m(9, 13, 'grand', 1.1, rest=.2); c.m(15, 17, 'rat', 1.1, rest=.1); c.m(18, 22, 'lonely', .9, voice=celesta)
    c.e(1, 'close', whistle(.5), .12); c.over(2, lambda d: np.concatenate([np.pad(wood(220), (0, 7000)) for _ in range(max(1, int(d / .34)))]), .4); c.e(3, 'mousehole', pop(400, 700), .2); [c.P(step(1), t, .4) for t in np.arange(c.t(4), c.end(4), .27)]; c.over(4, heli, .3); c.e(5, 'navy', horn(85, 1.6), .3); c.e(6, 'cats', meow(), .3); c.e(6, 'sleep', meow(430, .8), .2); c.e(8, None, ding(1318, 1.), .3); c.e(9, 'cheese', groan(1.2, 70), .3); c.e(10, 'church', clang(150, 2.4, 1.6), .5); c.e(11, 'pier', thud(40, 1.3), .9); [c.P(squeak(rng.uniform(2200, 3300), .08), t, .08) for t in np.arange(c.t(12), c.end(12), .2)]; c.e(15, 'song', crowd(.9, 1), .2); c.over(16, lambda d: ratchet(d, int(d * 20)), .15); c.e(17, 'rat', squeak(3000), .2); c.e(19, 'chair', creak(.4), .25); c.e(20, 'sign', wood(300), .3)

@ch
def sail(c):
    c.m(1, 4, 'float', .9); c.m(5, 8, 'grand', .9); c.m(9, 14, 'sneak', .8, rest=.1); c.m(15, 19, 'dark', 1., tune=False, rest=.1); c.m(20, 25, 'plan', 1., rest=.1); c.m(27, 34, 'march', 1.1, rest=.1); c.m(35, 39, 'march', .9, rest=.1); c.m(41, 42, 'dark', .5, tune=False, rest=.1); c.m(45, 49, 'grand', 1.5)
    c.e(1, 'smell', sigh(.5), .35); c.e(5, 'seagull', gull(), .35); c.e(6, 'packet', rustle(.4), .4); c.e(8, None, shimmer(1.4), .2); c.e(13, 'sums', brush(.3), .3); c.e(15, 'rocks', thud(42, 1.1), .7); c.over(16, lambda d: wind(d, 500), .25); c.e(24, None, ratchet(.3, 5), .4); c.e(28, 'thousand', ding(1046, .5), .2); c.e(29, 'sheets', whoosh(.4, 300, 900), .3); c.over(30, lambda d: np.concatenate([np.pad(flick(), (0, 5200)) for _ in range(max(1, int(d / .17)))]), .3, 32); [c.P(flick(), t, .25) for t in np.arange(c.t(33), c.end(34), .09)]; [c.e(i, None, creak(.6, 200, 320), .3) for i in (35, 36, 37)]; c.e(38, 'worst', groan(.8, 120), .2); c.over(42, lambda d: flap(5, 9), .3); c.e(43, None, wind(1.2, 500), .4); c.e(44, None, whoosh(.9, 90, 900), 1.); c.e(44, None, thud(45, 1.2), 1.); c.over(45, lambda d: groan(d, 50), .35, 49); c.over(45, lambda d: wind(d, 450), .25, 49); c.e(49, 'turns', horn(82, 2.2), .25)

@ch
def land(c):
    c.m(0, 3, 'march', 1., tune=False, rest=.2); c.m(5, 10, 'grand', 1.2, rest=.2); c.m(13, 15, 'tense', .9); c.m(16, 19, 'sneak', .7, tune=False, rest=.3); c.m(22, 25, 'plan', .8, rest=.1); c.m(26, 34, 'tense', 1.4, bpm=156); c.m(39, 44, 'dark', 1.3, tune=False); c.m(47, 50, 'sneak', .6, tune=False, rest=.1); c.m(52, 56, 'lonely', 1., voice=celesta)
    c.over(2, lambda d: crowd(d, .3), .2); c.e(3, 'net', whoosh(.4, 400, 1000), .25); [c.mu.put(strings(m, .5, .02, .2), c.t(4, None, -.7) + i * .16, .12) for i, m in enumerate((67, 67, 72))]; c.e(5, 'quiet', shh(.9), .2); c.e(6, 'fog', horn(72, 2.4), .45); c.e(7, 'leaning', groan(1.8, 60), .4); c.e(8, 'weed', splosh(.6, .2), .25); c.e(10, 'pants', pop(300, 160, .2), .25); c.e(19, 'stop', thud(50, .9), .5); c.e(22, 'anchor', clang(160, 1.2, 4), .5); c.e(24, 'nine', stamp(), .5); [c.e(i, 'pull', groan(.9, 100), .5) for i in (26, 29)]; c.e(27, 'stuck', clang(240, .5), .4); [c.e(i, None, ding(1046, .5), .25) for i in (28, 31, 34)]; c.e(30, 'pulls', squeak(1900, .3), .2); c.e(32, 'jump', boing(150, .6), .3); c.e(33, 'tie', creak(.4, 200, 320), .3); c.over(26, lambda d: sea(d, .5), .25, 37); c.e(37, 'push', whoosh(.7, 900, 200), .3); c.P(clang(120, 1.6, 2.6), c.t(38), 1.); c.P(thud(45, 1.), c.t(38), 1.); c.over(39, chain, .5, 40); c.e(39, 'down', splosh(1.6, 1.5), .9); c.over(41, lambda d: groan(d, 55), .7, 44); c.e(44, 'stops', thud(38, 1.5), 1.); c.e(45, None, drip(), .4, 0, .8); c.e(47, 'door', creak(1., 130, 260), .45); c.e(48, 'nets', whoosh(.6, 300, 1200), .4); c.e(49, 'rat', squeak(), .25); c.P(crowd(1.8, 1.), c.t(51, 'screams', -.1), .7); c.e(51, 'screams', meow(700, .6), .2); c.steps(52, .42, .2, .3, 54); c.e(57, 'Hello', drip(), .1)

@ch
def count(c):
    c.m(1, 4, 'lonely', .8, voice=None, rest=.4); c.m(6, 8, 'grand', 1.2); c.m(11, 12, 'jolly', .7, tune=False, rest=.2); c.m(13, 15, 'sneak', .8, rest=.1); c.m(17, 20, 'sneak', .9, rest=.1); c.m(21, 26, 'grand', .9, rest=.1); c.m(27, 30, 'march', .9, rest=.2); c.m(32, 35, 'walk', .9)
    c.e(1, 'chair', creak(.5), .3); c.steps(2, .5, .2, .3); c.e(5, None, celesta(84, 1.8), .3); c.e(8, 'cheese', munch(5), .45); c.over(9, lambda d: crowd(d, 1), .3); [c.mu.put(strings(m, .5, .02, .2), c.t(10, None, -.7) + i * .16, .12) for i, m in enumerate((67, 67, 72))]; c.e(11, 'spits', splosh(.5, .2), .5); c.e(13, 'taps', wood(300), .3); c.e(13, 'taps', wood(300), .3, 0, .16); c.over(15, lambda d: rustle(d, 20), .35); c.e(17, 'seven', stamp(), .3); c.e(18, 'sixty', stamp(), .4); c.e(19, 'chocolates', register(), .35); c.over(20, lambda d: rustle(d, 24), .3); c.e(21, 'law', wood(160), .6); c.e(25, 'reward', ding(1568, 1.1), .25); c.over(27, lambda d: crowd(d, .1), .2); c.e(28, 'add', register(), .25); c.e(29, 'off', slide(900, 300, .5), .1); c.e(31, 'pounds', ding(2093, .8), .25); [c.P(ding(2300 + 90 * i, .3), c.t(31, 'pounds', .15 + .12 * i), .15) for i in range(3)]; c.e(32, 'ship', horn(98, 1.8), .25); c.e(34, 'smells', sigh(.5), .25); c.e(35, 'door', creak(1., 120, 200), .35)

@ch
def queue(c):
    c.m(0, 5, 'plan', .8, rest=.1); c.m(6, 14, 'warm', .9, rest=.1); c.m(15, 18, 'grand', 1.1); c.m(19, 22, 'plan', .7, rest=.1); c.m(23, 29, 'holiday', 1., voice=clarinet, rest=.1)
    c.e(2, 'bed', creak(.4), .15); c.e(3, 'television', wood(500), .2); c.e(4, 'once', flush(), .35); c.steps(7, .38, .2); c.e(8, 'bakery', ding(2093, .9), .25); c.over(9, lambda d: crowd(d, .1), .1, 18); c.e(10, 'elbow', thud(120, .2), .25); c.e(11, 'singing', crowd(.8, 1), .15); c.e(13, 'Trevor', thud(60, .5), .3); c.e(14, 'back', thud(100, .2), .35); c.e(16, 'stands', step(.3), .3); c.e(23, 'spoons', ding(2600, .9), .2); c.e(25, 'parked', horn(98, 1.5), .2); c.e(27, 'wet', drip(), .4); c.e(28, 'bingo', ratchet(.5, 9), .25); c.e(29, 'Susan', squeak(), .2); c.P(chime(), c.t(30) - .95, .22)
    c.P(horn(98, 2.), c.end(30) + .2, .12)


if __name__ == '__main__':
    for n in sys.argv[1:] or CH: c = Chap(n); CH[n](c); c.finish()
