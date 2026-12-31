"""Music and sound effects for The Man Who Sold the Eiffel Tower, scored to the picture like a silent-film band.

    .venv/bin/python stories/eiffel-tower/sound.py build/eiffel-tower

Reads voice.json (when each word is spoken) and cuts.json (when each shot starts), so it follows the narration
if the script changes. Writes mix.wav. All tunes are original and every sound comes from tools/synth.py.
"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from synth import *

out = sys.argv[1]
voice, film = (json.load(open(f'{out}/{f}.json')) for f in ('voice', 'cuts'))
END = voice['duration']
W = lambda line, word: voice['lines'][line]['words'][word]['s']     # a word starts
X = lambda line, word: voice['lines'][line]['words'][word]['e']     # a word ends
C = {c['id']: c['t'] for c in film['cuts']}                         # a shot starts
N = {a['id']: b['t'] for a, b in zip(film['cuts'], film['cuts'][1:] + [{'t': END}])}   # and ends
mu, fx, bed = Track(END), Track(END), Track(END)
pan = lambda i, w=.5: (-1) ** i * w

CH = {'Am': [57, 60, 64, 66], 'E7': [56, 59, 62, 64], 'Dm': [57, 62, 65, 69], 'A7': [55, 57, 61, 64], 'C': [55, 60, 64, 69], 'G7': [55, 59, 62, 65], 'G': [59, 62, 67], 'D7': [60, 62, 66], 'F': [57, 60, 65], 'C7': [58, 60, 64], 'dm': [57, 62, 65], 'a7': [57, 61, 64]}
LOW = {'Am': (45, 40), 'E7': (40, 47), 'Dm': (38, 45), 'A7': (45, 40), 'C': (36, 43), 'G7': (43, 38)}


def beats(a, b, n):
    """n even beats between two moments, so the music always lands on the cut."""
    return lambda k: a + (b - a) * k / n


def swing(at, chords, first=0, gain=1., walk=True):
    """Rhythm section: bass on every other beat, a guitar chop on each, brushes on the off-beats."""
    d = at(1) - at(0)
    for i, c in enumerate(chords):
        k = first + i
        if c is None: continue
        if walk and i % 2 == 0: mu.put(bass(LOW[c][(i // 2) % 2], d * 1.6), at(k), .78 * gain, -.05)
        mu.put(chop(CH[c], .13 if i % 2 else .19), at(k), (.3 if i % 2 else .16) * gain, .38)
        if i % 2: mu.put(brush(), at(k), .1 * gain, .15)
        mu.put(shaker(), at(k + .66), .05 * gain, -.4)


def tune(at, notes, play=lead, gain=.3, p=-.3, stretch=.95):
    """notes: (beat, MIDI note, length in beats)"""
    d = at(1) - at(0)
    for k, m, l in notes: mu.put(play(m, max(.09, l * d * stretch)), at(k), gain, p)


def line(at, pairs, length=.9): return [(k, m, (pairs[i + 1][0] - k if i + 1 < len(pairs) else length)) for i, (k, m) in enumerate(pairs)]


# ==================== MUSIC
# "In 1925, this man sold the Eiffel Tower."  the hook
a = beats(0, C['plaque'], 11)
swing(a, ['Am'] * 8 + ['E7'] * 3)
tune(a, line(a, [(0, 69), (1, 72), (1.5, 71), (2, 69), (3, 76), (5, 75), (5.5, 76), (6, 81), (8, 80), (9, 76), (9.5, 74), (10, 71)]), gain=.34)
# "Tiny problem. It wasn't his."  the band stops to listen
a = beats(C['plaque'], C['bench'], 7)
mu.put(bass(40, .5), a(0), .8); mu.put(chop(CH['E7'], .2), a(0), .3, .38)
tune(a, [(1, 64, .5), (1.5, 65, .5), (2, 64, .5), (3, 63, .5), (3.5, 64, .5)], pizz, .42, -.2)
hit = W(1, 4) - .06
for m in (52, 56, 59, 62, 68): mu.put(pluck(m, .6, .8, .99), hit, .16, .2)
mu.put(celesta(88), hit + .16, .13, -.3); tune(a, [(6, 71, .5), (6.5, 68, .5)], lead, .28)
# "Victor Lustig had read that the tower was rusting, and costing Paris a fortune."
a = beats(C['bench'], C['forge'], 16)
swing(a, ['Am'] * 4, gain=.72); swing(a, ['Dm'] * 4 + ['E7'] * 4 + ['Am'] * 4, first=4, gain=.9)  # softer while we first hear his name
tune(a, [(0, 64, 1), (1, 69, .5), (1.5, 71, .5), (2, 72, 1.6)], clarinet, .11, -.25)
tune(a, [(4, 74, 1), (5, 72, .5), (5.5, 71, .5), (6, 69, 1.8), (8.5, 68, .5), (9, 69, .5), (9.5, 71, .5), (10, 72, .5), (10.5, 74, .5), (11, 76, .5), (11.5, 77, .5), (12, 80, .5), (12.5, 81, 1.4), (14, 80, .5), (14.5, 81, .5), (15, 76, .9)], clarinet, .16, -.25)
# "So, the story goes, he forged some"  tiptoe
a = beats(C['forge'], C['stamps'], 5)
tune(a, [(0, 45, .9), (1, 48, .9), (1.5, 47, .5), (2, 46, .9), (3, 45, .9), (4, 44, .9)], lambda m, d: bass(m, d + .2), .7, 0)
tune(a, [(.5, 69, .4), (1.5, 72, .4), (2.5, 70, .4), (3, 69, .4), (3.5, 68, .4), (4.5, 64, .4)], pizz, .34, -.25)
for k in (1, 3): mu.put(snap(), a(k), .3, .3)
stamps = [W(3, 5) + .1, W(3, 7) + .08, W(3, 8) + .16]
for t, c in zip(stamps, ([45, 57, 60, 64], [44, 56, 59, 64], [45, 57, 64, 69])):  # a stab with every stamp
    for m in c: mu.put(pluck(m, .4, .7, .985), t, .26, .15)
# "and invited 6 scrap dealers to a fancy hotel."  musette waltz
a = beats(C['hotel'], C['speech'], 9)
for bar, (low, c) in enumerate([(48, 'C'), (43, 'G7'), (48, 'C')]):
    mu.put(bass(low, .55), a(bar * 3), .75)
    for k in (1, 2):
        if bar * 3 + k < 8: mu.put(chop(CH[c], .12), a(bar * 3 + k), .26, .38)
tune(a, [(0, 76, 1), (1, 79, .5), (1.5, 78, .5), (2, 79, 1), (3, 77, 1), (4, 74, .5), (4.5, 75, .5), (5, 74, 1), (6, 72, .36), (6.35, 76, .36), (6.7, 79, .36), (7.05, 84, 1.9)], accordion, .17, -.2)
for m in (60, 64, 67): mu.put(accordion(m, a(8.9) - a(7.05)), a(7.05), .09, -.1)
# "Gentlemen, the tower is coming down."  pomp, then a fall
a = beats(C['speech'], W(4, 5), 5)
tune(a, [(0, 48, 1), (1, 43, 1), (2, 48, 1), (3, 43, 1), (4, 47, 1)], tuba, .3, 0)
for m in (60, 64, 67, 72): mu.put(strings(m, a(5) - a(0), .3, .12), a(0), .075, pan(m, .4))
tune(a, [(0, 72, .7), (.75, 72, .25), (1, 76, 1), (2, 79, .7), (2.75, 79, .25), (3, 81, .5), (3.5, 79, .5), (4, 77, .9)], pizz, .26, -.2)
# "7,000 tons of iron, for sale."
sale = W(4, 11) - .06
for m in (52, 56, 62): mu.put(strings(m, sale - C['dealers'], .5, .06, 13), C['dealers'], .11, pan(m, .4))
for i, m in enumerate([64, 65, 67, 68, 71, 74]): mu.put(pizz(m), C['dealers'] + [.12, .32, .52, .72, .98, 1.18][i], .36, pan(i, .4))
a = beats(sale, C['secret'], 2)
swing(a, ['Am', 'Am'], gain=1.15); mu.put(cymbal(.9), sale, .1, .3); tune(a, [(0, 81, .5), (.5, 80, .5), (1, 81, .9)], lead, .34)
# "But keep it secret."
for m in (76, 77): mu.put(strings(m, N['secret'] - C['secret'], .08, .25, 15), C['secret'], .05, pan(m, .5))
for i in range(4): mu.put(shaker(), C['secret'] + i * .29, .08, .3)
mu.put(celesta(88), W(4, 15) + .26, .16, .2)
# "One of them, André Poisson, got suspicious."  his own oom-pah
a = beats(C['poisson'], N['suspicious'], 9)
tune(a, [(k, (45, 40)[k % 2], .7) for k in range(6)], tuba, .32, .1)
for k in range(5): mu.put(chop(CH['Am'][:3], .09), a(k + .5), .2, .38)
tune(a, [(0, 57, .5), (.5, 60, .5), (1, 64, .5), (1.5, 63, .5), (2, 64, 1), (3, 69, .5), (3.5, 68, .5), (4, 69, 1), (5, 64, .7), (5.8, 62, .5), (6.3, 63, .5), (6.8, 64, .5), (7.3, 65, 1.5)], clarinet, .17, -.25)
for m in (59, 62, 65, 68): mu.put(strings(m, a(8.9) - a(5.8), .4, .2, 11), a(5.8), .055, pan(m, .5))
# "So Lustig did something genius. He asked for a bribe."  film noir
idea = W(6, 4) - .03
a = beats(C['genius'], idea, 4)
tune(a, [(0, 45, .95), (1, 43, .95), (2, 41, .95), (3, 40, .95)], bass, .78, 0)
for k in (1, 3): mu.put(snap(), a(k), .3, .3)
tune(a, [(.5, 64, 1), (1.5, 63, .6), (2, 62, .6), (2.5, 60, 1.3)], clarinet, .15, -.25)
for i, m in enumerate([57, 61, 64, 66, 73, 76, 81]): mu.put(celesta(m + 12), idea + i * .035, .12, pan(i, .4)); mu.put(pluck(m, .9, .8, .995), idea + i * .012, .15, .2)
a = beats(idea, C['relaxed'], 6)
tune(a, [(0, 45, .95), (1, 48, .95), (2, 50, .95), (3, 51, .95), (4, 52, .95), (5, 56, .9)], bass, .78, 0)
for k in range(6): mu.put(brush(.14), a(k), .1 + .06 * (k % 2), .15); mu.put(shaker(), a(k + .66), .06, -.3)
for k in (1, 3, 5): mu.put(chop(CH['Am' if k < 4 else 'E7'], .12), a(k), .24, .38)
tune(a, [(.66, 81, .8), (1.66, 79, .34), (2, 76, .66), (2.66, 75, 1), (3.66, 74, .34), (4, 72, .66), (4.66, 69, 1.2)], lead, .28)
# "And Poisson relaxed. Only a real official would be that crooked!"
calm, tip = W(7, 2) + .04, W(7, 10) - .02
for m in (59, 62, 65): mu.put(strings(m, calm - C['relaxed'], .1, .1, 14), C['relaxed'], .08, pan(m, .4))
a = beats(calm, C['cash'], 9)
k = int((tip - calm) / (a(1) - a(0)))
swing(a, (['C'] * 4 + ['A7'] * 2 + ['Dm', 'G7', 'G7'])[:k + 1])
tune(a, [(0, 79, .9), (1, 76, .6), (1.66, 72, .34), (2, 74, .6), (2.66, 75, .34), (3, 76, 1), (4, 73, .6), (4.66, 76, .34), (5, 79, .6)], clarinet, .16, -.25)
lean = np.concatenate([pluck(m, 1.0, .8, .996)[None] for m in (55, 59, 65, 71)]).sum(0)          # the whole band slides off with the lamp post
warp = np.cumsum(2 ** (-np.clip((secs(1.0) - .05) / .5, 0, 1) * 3 / 12)); mu.put(np.interp(warp, np.arange(len(lean)), lean) * .8, tip, .16, .1)
# "Lustig took the cash, and ran."  double time
a = beats(C['cash'], C['vienna'], 8)
swing(a, ['Am'] * 4 + ['E7'] * 4, gain=1.1); swing(lambda k: a(k + .5), ['Am'] * 4 + ['E7'] * 3, gain=.5, walk=False)
tune(a, line(a, [(0, 81), (.5, 80), (1, 81), (1.5, 76), (2, 77), (2.5, 76), (3, 74), (3.5, 72), (4, 71), (4.5, 72), (5, 74), (5.5, 76), (6, 80), (6.5, 83), (7, 88)]), gain=.3)
# "He hid in Vienna, and waited for the headlines."  a waltz that never gets its last bar
a = beats(C['vienna'], C['nothing'], 9)
for bar, (low, c) in enumerate([(43, 'G'), (38, 'D7'), (43, 'G')]):
    mu.put(tuba(low, .24), a(bar * 3), .34)
    for k in (1, 2):
        for m in CH[c]: mu.put(pizz(m, .25), a(bar * 3 + k), .13, pan(m, .4))
V = [(0, 83, 1.5), (1.5, 81, .5), (2, 79, 1), (3, 78, 1.5), (4.5, 76, .5), (5, 74, 1), (6, 76, .5), (6.5, 78, .5), (7, 79, 1), (8, 78, .85)]
tune(a, V, lambda m, d: celesta(m, d + .5), .2, -.2); tune(a, V, lambda m, d: strings(m, d, .05, .06), .085, .25)
# "Nothing."  nothing
# "Poisson was too embarrassed to tell a soul."
a = beats(C['embarrassed'], C['again'], 8)
tune(a, [(0, 45, .8), (1.5, 44, .8), (3, 43, .8), (4.5, 42, .8), (6, 41, 1.4)], tuba, .32, .1)
tune(a, [(.75, 57, .6), (2.25, 56, .6), (3.75, 55, .6), (5.25, 54, .6), (6, 53, 1.5)], clarinet, .17, -.25)
# "So Lustig went back to Paris, and tried to sell it again!"  the hook returns
pop_in, flip = W(11, 3) - .12, W(11, 9) + .02
a = beats(C['again'], pop_in, 3)
tune(a, [(0, 52, .4), (.5, 53, .4), (1, 54, .4), (1.5, 55, .4), (2, 56, .4), (2.5, 56, .4)], pizz, .5, 0)
a = beats(pop_in, C['police'], 9)
swing(a, ['Am'] * 5 + ['E7'] * 2 + ['Am'] * 2, gain=1.05)
tune(a, line(a, [(0, 69), (1, 72), (1.5, 71), (2, 69), (3, 76), (4.5, 75), (5, 76), (5.5, 77), (6, 78), (6.5, 80), (7, 81)], 1.6), gain=.34)
# "This time, someone called the police!"
bust = W(12, 5) - .04
a = beats(C['police'], bust, 5)
tune(a, [(k, (40, 41)[k % 2], .7) for k in range(5)], tuba, .3, 0)
for m in (52, 56, 59, 65): mu.put(strings(m, bust - C['police'], 1.0, .05, 12), C['police'], .1, pan(m, .4))
a = beats(bust, C['america'], 4)
swing(a, ['Am', 'Am', 'E7', 'E7'], gain=1.1); mu.put(cymbal(.8), bust, .1, .3)
tune(a, line(a, [(0, 81), (.5, 77), (1, 76), (1.5, 72), (2, 71), (2.5, 74), (3, 80), (3.5, 83)], .5), gain=.3)
# "He escaped to America, conned Al Capone,"  a bar-room piano
a = beats(C['america'], C['alcatraz'], 8)
for k, (lo, c) in enumerate([(41, 'F'), (36, 'F'), (36, 'C7'), (43, 'C7'), (38, 'dm'), (45, 'a7'), (38, 'dm'), (33, 'a7')]):
    mu.put(piano(lo, .3), a(k), .3, .2); mu.put(piano(lo + 12, .3), a(k), .14, .2)
    for m in CH[c]: mu.put(piano(m, .16), a(k + .5), .12, .2)
R = [(0, 77), (.25, 81), (.75, 84), (1.25, 82), (1.5, 81), (1.75, 79), (2, 76), (2.25, 79), (2.75, 82), (3.25, 81), (3.5, 79), (3.75, 76), (4, 77), (4.25, 76), (4.75, 74), (5.25, 73), (5.5, 76), (5.75, 79), (6, 77), (6.5, 74), (6.75, 76), (7, 73), (7.25, 76), (7.5, 81)]
tune(a, line(a, R, .5), lambda m, d: piano(m, d + .12), .26, -.2)
# "and ended up in Alcatraz."  a door, and a harmonica
slam = W(13, 11) + .02
for m in (33, 40, 45, 52, 58): mu.put(strings(m, slam - C['alcatraz'], .7, .02, 9), C['alcatraz'], .12, pan(m, .4))
for t, m, d, b in [(.30, 76, .26, 1), (.55, 74, .17, 0), (.71, 72, .17, 0), (.88, 69, .62, .6)]: mu.put(harmonica(m, d, b), slam + t, .15, -.2)
# "And when he died,"  the hook as a music box
a = beats(C['hat'], C['certificate'], 4)
tune(a, [(.2, 81, 1), (1.2, 84, .5), (1.7, 83, .5), (2.2, 81, 1), (3.2, 88, 1)], lambda m, d: celesta(m, 1.4), .17, -.1)
for m in (57, 60, 65): mu.put(strings(m, N['hat'] - C['hat'] + .2, .3, .3), C['hat'], .055, pan(m, .5))
# "his death certificate listed his job as: apprentice salesman."
seal = END - .62
a = beats(C['certificate'], seal, 15)
swing(a, ['Am'] * 4 + ['Dm'] * 2 + ['E7'] * 2, gain=.75)
tune(a, [(0, 69, .5), (1, 72, .5), (1.5, 71, .5), (2, 69, .5), (3, 64, .5), (4, 65, .5), (5, 69, .5), (5.5, 68, .5), (6, 64, .5), (7, 63, .4), (7.5, 64, .4)], pizz, .36, -.25)
tune(a, [(9, 45, .9), (10, 44, .9), (11, 43, .9), (12, 40, .9)], bass, .7, 0)
tune(a, [(13, 64, .35), (13.33, 69, .35), (13.66, 72, .35), (14, 76, .5), (14.5, 80, .5)], lead, .32)
for i, m in enumerate([33, 45, 52, 57, 60, 64, 66, 69, 76, 81]): mu.put(guitar_body(pluck(m, .8, .8, .997)), seal + i * .009, .2, pan(i, .3))
mu.put(cymbal(.7), seal, .12, .3); mu.put(bass(33, .7), seal, .8)

# ==================== SOUND EFFECTS
P = lambda s, t, g=.3, p=0: fx.put(s, t, g, p)
# sold: the sign drops out of the sky
S = W(0, 4) + .06; P(whoosh(.55, 300, 2200), 0, .5); P(pop(500, 900), .38, .2, -.3); P(whoosh(.32, 2400, 400), S - .31, .5, .3); P(thud(52), S, .95, .1); P(wood(), S, .4, .2); P(wood(), S + .07, .15, .2)
P(pop(400, 950), W(0, 6) - .04, .22, -.4); P(ding(1760), W(0, 6) + .09, .1, -.3)
# plaque: slapping his own name on it
I, S = W(1, 2), W(1, 4) - .06; P(ding(1319), C['plaque'] + .05, .1, .1); P(whoosh(.35, 500, 2400), I - .16, .4); P(whoosh(.16, 900, 2600), S - .14, .3); P(slap(), S, .8, .1); P(clang(420, .5, 9), S, .12, .1); P(ding(2093), S + .3, .11, -.3)
# bench: newspaper
R = W(2, 3) - .12; P(rustle(.35, 10), C['bench'] + .02, .4, .1); P(rustle(.22, 8), R, .5, .1); P(pop(420, 820), R + .12, .16)
# rust: a rivet gives up
R = W(2, 8) + .04; P(creak(.42, 210, 420), R - .62, .18, .1); [P(clang(1500 + 200 * i, .1, 40), C['rust'] + .15 + i * .11, .05, .1) for i in range(4)]
P(pop(300, 1500, .09), R, .36, .1); P(clang(980, .5, 9), R, .14, .1); P(flap(3), R + .02, .4, -.3); [P(clang(f, .25, 16), R + t, .1, .3) for f, t in ((1400, .42), (1750, .56), (1580, .66))]; P(coo(), R + .5, .3, -.3)
# receipt: the bill unrolls all the way from the tower
T = C['receipt']; P(whoosh(.85, 300, 1700), T, .55); [P(flick(), T + .04 + i * .036, .16 + i * .012, pan(i, .3)) for i in range(20)]; P(thud(70, .3), T + .8, .6); P(register(), T + .82, .24, .2); [P(ding(rng.uniform(2200, 3600), .35), T + .9 + i * .055 + rng.random() * .03, .06, rng.uniform(-.5, .6)) for i in range(10)]
# forge: pen and clock
T = C['forge']; [P(bp(noise(.11), 2500, 7500) * np.sin(np.pi * secs(.11) / .11), T + .08 + i * .17, .13, .15) for i in range(8)]; [P(wood(900), T + .1 + i * .42, .08, -.5) for i in range(4)]
# stamps
for i, t in enumerate(stamps):
    P(whoosh(.13, 700, 2200), t - .13, .22); P(stamp(), t, .95 if i < 2 else 1.15)
    if i < 2: P(whoosh(.18, 1500, 3500), t + .12, .22, .4); P(rustle(.12, 4), t + .2, .3, .2)
# hotel: six pairs of shoes, then up to the sign
T, F = C['hotel'], W(3, 16) - .1; [P(step(.6), T + .1 + i * .118 + rng.uniform(-.02, .02), .28, np.clip(-.7 + i * .09, -.7, .7)) for i in range(16)]; P(whoosh(.6, 400, 2600), F, .42); P(ding(2093), F + .62, .1); P(ding(2637), F + .7, .09, .2)
# speech: the model topples
D = W(4, 5) - .02; P(wood(520), D - .03, .4, .2); P(creak(.36, 300, 160), D + .06, .06, .2); P(whoosh(.4, 1800, 400), D + .04, .16, .2); P(clang(520, .8), D + .42, .3, .25); P(clang(760, .6), D + .56, .14, .3); P(thud(80, .3), D + .42, .5, .2)
# dealers: jaws drop one after another, then everyone bids
T = C['dealers']; [P(pop(520 - i * 30, 260, .12), T + t, .3, pan(i, .4)) for i, t in enumerate([.12, .32, .52, .72, .98, 1.18])]
P(whoosh(.36, 500, 2000), sale - .34, .35); P(crowd(.7), sale - .02, .5); [P(flick(), sale + i * .035, .26, rng.uniform(-.7, .7)) for i in range(14)]
# secret
S = W(4, 15) - .1; P(whoosh(.22, 1500, 500), C['secret'], .22); P(shh(.4), S - .12, .3); P(ding(2637), S + .36, .1, -.2)
# poisson: proud, in front of a mountain of scrap
T = C['poisson']; P(whoosh(.55, 600, 2000), T + .58, .4); P(thud(55, .6), T + .95, .8); [P(clang(rng.choice([240, 330, 520, 290, 410, 610, 360]), .8), T + 1 + i * .055, .085, pan(i, .6)) for i in range(9)]; P(boing(170), T + .8, .2)
# suspicious
S = W(5, 6) - .06; P(whoosh(.2, 700, 1800), S - .1, .3, .2); P(ding(1568), S + .04, .12, .2); [P(creak(.09, 500 + 80 * i, 640 + 80 * i), S + .28 + i * .17, .1, .2) for i in range(3)]
# genius: the lamp comes on by itself
P(wood(240), idea - .03, .45); P(clang(900, .3, 14), idea - .03, .1); [P(bp(noise(.05), 90, 900) * .8, idea + t, .3) for t in (.05, .1)]; P(shimmer(1.1) * np.linspace(.35, 1, int(1.1 * SR)), idea + .1, .2); P(whoosh(.35, 400, 1800), idea - .2, .26)
# bribe: the hand
B = W(6, 9) - .05; P(whoosh(.3, 500, 1900), C['bribe'] + .03, .42, .4); P(flick(), B - .04, .4, .3); P(flick(), B + .32, .3, .3); P(ding(2093), B + .1, .13, -.1)
# relaxed
P(sigh(.55), calm - .02, .34, .3); P(wood(700), calm + .4, .1, .3)
# crooked: money changes hands, and the street leans
T = C['crooked'] + .15; [P(slap(), T + (tip + .1 - T) * (i + .5) / 6, .26, -.1) for i in range(6)]; [P(flick(), T + (tip + .1 - T) * (i + .35) / 6, .2, 0) for i in range(6)]; P(creak(.42, 150, 260), tip, .3); P(wood(180), tip + .2, .35); P(ding(1760), tip + .18, .1, -.3)
# cash, run
G = W(8, 1) - .02; P(whoosh(.25, 600, 2800), G - .14, .4); P(slap(), G, .45); P(wood(), G + .16, .35); P(ding(1568), G + .18, .13, .2); P(ding(2093), G + .27, .13, .2); [P(flick(), G + .16 + i * .035 + rng.random() * .02, .34, rng.uniform(-.6, .6)) for i in range(16)]
T = C['run']; P(whoosh(.35, 400, 3000), T - .1, .5); [P(thud(95, .12), T + .02 + i * .1496, .4, pan(i, .2)) for i in range(5)]; [P(flick(), T + i * .05, .22, rng.uniform(-.7, .7)) for i in range(13)]
# vienna: three days pass on a bench
T, H = C['vienna'], W(9, 5) - .1; P(whoosh(.35, 2200, 350), T - .05, .35); bed.put(wind(N['vienna'] - T, 700), T, .14); [P(wood(1300 + 60 * (i % 2)), H + .25 + i * .055, .06, -.05) for i in range(22)]; [P(whoosh(.4, 500, 1500), H + (N['vienna'] - .12 - H) * k / 3 + .1, .16) for k in range(3)]
P(pop(300, 700, .12), H + (N['vienna'] - .12 - H) * .5, .32, .5); P(lp(thud(110, .2), 700), H + (N['vienna'] - .12 - H) * .82, .4)
# nothing: just the wind, and one pigeon
T = C['nothing']; P(whoosh(.36, 400, 2600), T, .42); P(slap(), T + .32, .6); bed.put(wind(N['nothing'] - T, 480), T, .2); P(coo(), T + .5, .4, .1)
# embarrassed
T, S = C['embarrassed'], W(10, 5) - .1; [P(bp(noise(.07), 2500, 7500) * np.sin(np.pi * secs(.07) / .07), T + .15 + i * .11, .1, .4) for i in range(9)]; [P(pop(900, 1500, .05), T + .6 + i * .31, .1, -.3) for i in range(4)]; P(gulp(), S + .1, .4, -.1); P(creak(.3, 260, 200), T + .75, .07, .4)
# again: tiptoe past, pop in, flip the sign
[P(step(.2), C['again'] + .06 + i * .125, .22, -.6 + i * .24) for i in range(6)]; P(whoosh(.3, 400, 1800), pop_in - .05, .36, -.2); P(pop(220, 760, .2), pop_in + .1, .34, -.3)
P(whoosh(.3, 500, 2600), flip - .14, .45, .3); P(creak(.2, 380, 520), flip - .06, .12, .3); P(wood(), flip + .2, .4, .3); P(wood(), flip + .3, .2, .3); P(ding(2093), flip + .62, .13, -.2); P(ding(2637), flip + .7, .11, -.2)
# police
T = C['police']; [P(rustle(.16, 6), W(12, 2) - .15 + i * .15, .2, .4 * pan(i, 1)) for i in range(4)]; blow = whistle(.95); P(blow * np.interp(secs(.95)[:len(blow)], [0, .06, .1, .42, .56], [.8, .8, .22, .22, 1]), bust - .03, .3, .25); P(rustle(.3, 14), bust - .06, .4, .1); P(boing(190, .32), bust + .1, .24, -.3); [P(thud(95, .12), bust + .44 + i * .115, .36, pan(i, .2)) for i in range(4)]; P(whoosh(.35, 600, 2800), bust + .45, .35)
# america
T, A = C['america'], W(13, 3) - .06; P(horn(98, 1.25) * np.linspace(1, .35, int(1.25 * SR)), T - .06, .42); bed.put(waves(N['america'] - T + .1), T, .3); P(gull(), T + .3, .12, -.5); P(whoosh(.2, 600, 1900), A - .04, .25, -.2); P(wood(420), A + .16, .14, -.2); P(pop(420, 230, .14), A + .3, .3, -.5); P(pop(330, 170, .17), A + .46, .3, -.5)
# capone: halo on, halo off
H, G = W(13, 4) + .02, W(13, 6) - .04; P(shimmer(.75), H, .3, .3); P(rustle(.2, 8), G - .16, .3); [P(flick(), G - .1 + i * .035, .22) for i in range(5)]; P(ding(1245, .7), G + .36, .2, .5); P(ding(1175, .5), G + .5, .1, .5)
# alcatraz
P(whoosh(.7, 200, 900), slam - .72, .3); [P(clang(260 + 14 * i, .16, 26), slam - .5 + .45 * (i / 9) ** .7, .13, -.6 + i * .07) for i in range(9)]; fx.put(door(), slam, .72); [P(wood(230), slam + .2 + t, g, 0) for t, g in ((.12, .4), (.36, .2), (.6, .1))]; bed.put(waves(N['alcatraz'] - slam), slam, .12)
# hat: a pigeon pays its respects
T = C['hat']; P(flap(6, 16), T + .1, .4, .3); P(step(.1), T + .5, .25, .2); P(coo(), T + .56, .26, .2)
# certificate: every letter you see being typed is a key you hear
T, A, B, E = C['certificate'], W(14, 11) - .02, W(14, 12) - .02, X(14, 12)
keys = [T + .05 + k * .034 for k in range(16) if k not in (6, 9)] + [T + .82 + k * .029 for k in range(19) if k not in (5, 12)] + [A + k * (X(14, 11) - A - .04) / 10 for k in range(10)] + [B + .02 + k * (E - B - .12) / 7 for k in range(8)]
for t in keys: P(key(), t, .5 if t > A - .1 else .26, rng.uniform(-.15, .15))
for t in (T + .66, T + 1.42): P(ratchet(.13, 8), t, .3, .2); P(ding(2349, .6), t - .02, .07, -.4)
P(ding(2349, 1.2), E + .03, .26, -.4); P(ding(2637), seal - .5, .12, -.3); P(whoosh(.12, 700, 2400), seal - .12, .4); P(stamp(), seal, 1.3); P(thud(46, .5), seal, .7)

# birds in the park scenes, crickets in the street
for shot in ('sold', 'bench', 'again', 'police', 'hat'): [bed.put(bird(rng.uniform(2900, 4300)), t, .05, rng.uniform(-.8, .8)) for t in np.arange(C[shot] + .2, N[shot] - .5, .8)]
t = secs(N['crooked'] - C['genius']); bed.put(np.sin(2 * np.pi * 4300 * t) * np.clip(np.sin(2 * np.pi * 21 * t), 0, 1) * (np.sin(2 * np.pi * 1.6 * t) > .1) * env(len(t) / SR, .2, .2), C['genius'], .012, .6)

# ==================== MIX
fx.room(.12, .5, 6000); mu.room(.2, 1.1, 4500); fx.x += bed.x
# silence is part of the score
quiet = np.ones(mu.n); i, j = int(C['nothing'] * SR), int(C['embarrassed'] * SR); quiet[i:j] = 0
quiet = np.convolve(quiet, np.ones(600) / 600, 'same'); mu.x *= quiet[:, None]
rate, v = wavfile.read(f'{out}/voice.wav'); v = v / 32768 if v.dtype == np.int16 else v.astype(float)
v = resample_poly(v, SR // 100, rate // 100)
wavfile.write(f'{out}/music.wav', SR, (mu.x / np.abs(mu.x).max() * 30000).astype(np.int16)); wavfile.write(f'{out}/effects.wav', SR, (fx.x / np.abs(fx.x).max() * 30000).astype(np.int16))
full = mix(v, mu.x, fx.x); full[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
wavfile.write(f'{out}/mix.wav', SR, (full / max(1, np.abs(full).max()) * 32000).astype(np.int16))
print(f'mix.wav {len(full) / SR:.2f} s, peak {20 * np.log10(np.abs(full).max()):.1f} dB')
