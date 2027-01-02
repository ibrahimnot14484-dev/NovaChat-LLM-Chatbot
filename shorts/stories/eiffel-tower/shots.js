// The Man Who Sold the Eiffel Tower: every shot, in order.
// A shot is a function of u (seconds since it started) that poses the set, the cast and the camera.
// at(line, word) and till(line, word) give the moment a word starts and ends, so moves land on the voice.
import '../../sets/park.js';
import '../../sets/yard.js';
import '../../sets/girder.js';
import '../../sets/desk.js';
import '../../sets/hotel.js';
import '../../sets/street.js';
import '../../sets/vienna.js';
import '../../sets/sea.js';
import '../../sets/office.js';
import '../../sets/cell.js';
import '../../sets/typewriter.js';
import * as T from 'three';
import { back, bounce, cl, ei, eo, hash, lerp, seg, sm, std, tex } from '../../engine/kit.js';
import { Actor, CARD, HEAD, look, mood, onReset, puff, scene, shake, use } from '../../engine/stage.js';
import { bills, coins, drift, flakes, snow } from '../../engine/fx.js';
import { cast, cat, eye, fedora, liberty, lustig, palm, pigeon, poisson } from '../../engine/rigs.js';
import { board, cash, cigar, lens, notepad, page, pile, quill, suitcase, towerProp, whistle } from '../../engine/props.js';
import { miniTower, newspaper, signboard } from '../../engine/print.js';

const count = new Actor(lustig, undefined, { ...CARD, h: CARD.h + 160, oy: CARD.oy + 160 }), dealer = new Actor(poisson), dealerFace = new Actor(poisson, 4, HEAD);
const bird = new Actor(pigeon, 3, { w: 500, h: 460, ox: 250, oy: 430 });
const face = new Actor(lustig, 4, HEAD);
const puss = new Actor(cat, 2, { w: 460, h: 400, ox: 200, oy: 360 }), glove = new Actor(palm, 2.4, { w: 1300, h: 560, ox: 430, oy: 280 });
const lady = new Actor(liberty, 1.6, { w: 900, h: 1320, ox: 420, oy: 1300 }), boss = new Actor(cast('capone')), hatAlone = new Actor(c => { c.translate(0, 214); fedora(c); }, 3, { w: 460, h: 260, ox: 230, oy: 230 });
const crowd = ['tall', 'specs', 'dandy', 'old', 'sailor'].map(n => new Actor(cast(n)));
const cops = ['copTall', 'cop', 'copShort'].map(n => new Actor(cast(n)));
const blink = t => (t * .55) % 1 > .95 ? .05 : 1;
const arc = x => Math.sin(cl(x) * Math.PI); // up and back down
const SAND = '#ecd0a2';

const news = newspaper({
  name: 'The Paris Gazette', date: 'MAY 1925', head: ['EIFFEL TOWER', 'RUSTING!'], sub: 'Repairs cost a fortune, says city',
  art(c, x, y, w, h) { c.fillStyle = '#b9a982'; c.fillRect(x, y + h * .84, w, h * .16); miniTower(c, x + w / 2, y + h * .9, h / 330); },
});

const vienna = newspaper({
  name: 'Vienna Morning', date: 'JUNE 1925', price: '20 GROSCHEN', head: ['SNOW', 'AGAIN!'], sub: 'Nobody knows why. It is June.',
  art(c, x, y, w, h) { c.fillStyle = '#a9b4bd'; c.fillRect(x, y, w, h); c.fillStyle = '#efe6d0'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(x + hash(i) * w, y + hash(i + .5) * h, 7, 0, 7); c.fill(); } },
});
const quiet = newspaper({
  name: 'The Paris Gazette', date: 'STILL 1925', head: ['NOTHING', 'HAPPENED'], sub: 'Eiffel Tower still there, say locals',
  art(c, x, y, w, h) { c.fillStyle = '#b9a982'; c.fillRect(x, y, w, h); c.save(); c.translate(x + w / 2, y + h * .94); c.scale(h / 330, h / 330); pigeon(c, { look: 0, eyes: { lid: .45 } }); c.restore(); c.globalCompositeOperation = 'color'; c.fillStyle = '#b9a982'; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'source-over'; },
});

const quietPage = new T.Mesh(new T.PlaneGeometry(1.18, 1.18 * quiet.height / quiet.width), std({ map: tex(quiet), side: T.DoubleSide })); quietPage.castShadow = true; quietPage.visible = false; scene.add(quietPage); onReset(() => { quietPage.visible = false; });

const forSale = signboard('FOR SALE', '', '#fff3d6', '#c8261f', 640, 330);

const NOIR = { from: [-6, 9, 7], col: 0x8fa6ff, i: 1.15, sky: 0x4a5a9a, ground: 0x2a2440, amb: .95, fog: [0x1a2144, 8, 95], bg: 0x0a0e22, size: 7 };
const noir = k => mood({ ...NOIR, at: [0, 0, 0], fill: lerp(.1, .3, k), spot: k > 0 && { from: [0, 3.6, .5], at: [0, 0, .35], col: 0xffc47a, i: 26 * k, angle: .66, soft: .7 }, bulbs: k > 0 ? [[.5, 2.7, 2.3, 0xffc98a, 5 * k, 7]] : [] });

const shots = {
  // "In 1925, this man sold the Eiffel Tower."
  sold({ u, t, at }) {
    const p = use('park'), S = at(0, 4) + .06, M = at(0, 3) - .5, E = at(0, 6) - .04;
    p.only('sign'); mood({ at: [0, 0, -2] }); drift(t);
    const f = eo(seg(u, 0, .55)), up = sm(seg(u, 2.3, 3.45)), sk = shake(u, S, .1);
    look(lerp(-.75, .12, f) + sk[0] * .6, lerp(1.35, .62, f) + sk[1], lerp(2.2, 4.25, f) - .25 * seg(u, .55, 2.2) + up * .75,
      lerp(-.4, .1, f), lerp(1.45, 1.46, f) + up * .42 + sk[1] * .4, 0, lerp(38, 50, f) + up * 3, lerp(-.07, 0, f));
    const hop = u > S ? Math.abs(Math.sin(seg(u, S, S + .3) * Math.PI)) * 46 : 0, a = back(seg(u, M, M + .4)), pt = back(seg(u, E, E + .28)), tip = arc(seg(u, .35, 1.25));
    count.show({
      bob: Math.sin(u * 5) * 5 - hop, lean: lerp(0, -20, pt), look: lerp(-.2, .75, sm(seg(u, 2.1, 2.3))) - pt * .5, tilt: -.05 + .05 * Math.sin(u * 3) + tip * .07,
      hatY: tip * 70, hatR: -tip * .25, fL: [-72, -hop, 0], fR: [60, -hop, 0],
      hL: [lerp(lerp(-165, -120, sm(tip)), -205, pt), lerp(lerp(-360, -850, sm(tip)), -890, pt)], gL: pt > .5 && 'point', hR: [lerp(178, 140, a), lerp(-350, -400, a) - hop],
      mouth: u < S ? 0 : lerp(0, .75, back(seg(u, S, S + .18))), brow: .7, winkL: u > M + .2 && u < M + .6,
      eyes: { open: u > S && u < S + .35 ? 1.15 : blink(u + .3), gx: lerp(.1, .9, seg(u, 2.1, 2.25)) * (1 - pt) - pt * .3, gy: -pt * .8 },
    }, -.5, 0, 0, .97);
    const d = seg(u, S - .2, S);
    p.post.visible = u > S - .21; p.post.scale.setScalar(.76); p.post.position.set(.57, lerp(4.2, 0, d * d), -.25); p.board.rotation.y = 0;
    p.post.rotation.set(0, -.12, .05 + (u > S ? Math.sin((u - S) * 26) * .09 * Math.exp(-(u - S) * 6) : -.12 * (1 - d)));
    puff(0, 24, u, S, .57, 0, -.15, 1.1, .75, SAND);
    return { fo: lerp(3.3, 4.3, f), ap: .006, n: u > S - .2 && u < S + .07 ? 7 : 1 };
  },

  // "Tiny problem. It wasn't his."
  plaque({ u, t, at }) {
    const p = use('park'), I = at(1, 2), S = at(1, 4) - .06, inn = eo(seg(u, I - .15, I + .2)), hit = ei(seg(u, S - .13, S)), wide = sm(seg(u, I - .3, I + .2)), sk = shake(u, S, .05, .4);
    p.only('plaque'); mood({ at: [0, 0, -35], from: [-12, 15, 15] }); drift(t, 0, -33);
    look(lerp(.34, -.12, wide) + sk[0], lerp(1.16, 1.02, wide) + sk[1], lerp(-32.75 - u * .12, -31.25, wide), lerp(.3, -.12, wide), lerp(1.06, 1.12, wide), -35.5, 50, lerp(.02, -.02, wide));
    const grin = back(seg(u, S + .04, S + .24));
    count.show({
      lean: lerp(46, 14, inn) - grin * 10, bob: Math.sin(u * 16) * 5 * (1 - grin), look: lerp(.8, .1, grin), tilt: lerp(.16, -.05, grin), hR: [lerp(150, 262, hit), lerp(-900, -522, hit)], gR: 'open',
      hL: [-150, lerp(-420, -350, inn)], mouth: grin * .85, brow: .9, winkL: u > S + .3, eyes: { open: 1.08, gx: lerp(.9, .1, grin), gy: lerp(.3, 0, grin) }, fL: [-90, 0, 0], fR: [70, 0, 0],
    }, lerp(-2.7, -.87, inn), 0, -35.1, .97);
    p.me.visible = u > I - .15; p.me.position.set(lerp(-2.6, -.02, inn), lerp(1.72, .98, hit), lerp(.75, .49, hit)); p.me.rotation.set(0, 0, lerp(-.5, .03, hit));
    puff(0, 10, u, S, .3, .95, -35.4, .5, .22, '#fff0cc', { life: .6 });
    return { fo: lerp(2.7, 4.2, wide), ap: .012, n: u > I - .16 && u < S + .03 ? 3 : 1 };
  },

  // "Victor Lustig had read that"
  bench({ u, t, d, at }) {
    const p = use('park'), R = at(2, 3) - .12, low = sm(seg(u, R, R + .22)), y = lerp(-556, -372, low), sx = 0, w = 452;
    p.only(); mood({ at: [-3, 0, -8.5], from: [12, 13, 9] }); drift(t, -2, -8);
    look(lerp(.42, .05, seg(u, 0, d)), 1.02, -8.42, -3.3, lerp(1.0, 1.1, seg(u, 0, d)), -8.5, 46, .015);
    const j = Math.sin(u * 7) * 3;
    count.show({
      sit: 1, fL: [-96, 0, 0], fR: [92, 0, 0], kL: -1, kR: 1, hL: [sx - w / 2 + 8, y + 40 + j], hR: [sx + w / 2 - 8, y + 40 - j], bL: 1, bR: -1, front: page(news, w, sx, y + j * .4, Math.sin(u * 5) * .008),
      brow: lerp(0, .9, low), eyes: { open: lerp(1, 1.12, low), gx: u > R + .42 ? 0 : .25, gy: u > R + .42 ? 0 : .9, lid: u > R + .42 ? .22 : 0 }, hatY: arc(seg(u, R, R + .3)) * 22, tilt: Math.sin(u * 4) * .015, mood: 'smile',
    }, -3.18, 0, -8.5, .97);
    return { fo: 3.4, ap: .02 };
  },

  // "the tower was rusting,"
  rust({ u, d, at }) {
    const p = use('girder'), P = at(2, 8) + .04, k = u - P, shiver = k < 0 ? seg(u, .1, P) : 0, sag = k > 0 ? 1 - Math.exp(-k * 9) * Math.cos(k * 26) : 0, sk = shake(u, P, .02, .5);
    mood({ at: [0, 0, 0], from: [-6, 7, 10], fog: [0xf1c9a4, 20, 190], size: 4 });
    look(.36 + .04 * seg(u, 0, d) + sk[0], .14 + sk[1], 1.5 - .1 * seg(u, 0, P), .1, .055, 0, 42, lerp(.05, .02, seg(u, 0, d)));
    p.beam.rotation.z = -.035 * sag;
    const j = shiver * .006;
    p.loose.visible = k < .5; p.loose.position.set(.72 + Math.sin(u * 90) * j + Math.max(0, k) * .12, -.06 + Math.cos(u * 77) * j + (k > 0 ? k * .8 - k * k * 5.2 : 0), .095 + shiver * .05 + (k > 0 ? k * 3.4 : 0));
    p.loose.rotation.set(k > 0 ? k * 9 : 0, k > 0 ? k * 5 : 0, shiver * 5);
    flakes((i, o) => {
      const s = k - (i < 26 ? -P + .15 + hash(i) * P : hash(i) * .06); if (s < 0) return false;
      const a = hash(i + 2) * 6.28, v = i < 26 ? .06 : .35 + hash(i + 4) * .5;
      o.position.set(.1 + Math.cos(a) * v * s, -.06 + Math.sin(a) * v * s * .8 - s * s * 1.6, .14 + (i < 26 ? 0 : s * 1.1)); o.rotation.set(i + s * 9, i * 2 + s * 7, 0); o.scale.setScalar(.12 + hash(i + 6) * .42);
    });
    puff(0, 12, u, P, .1, -.1, .16, .22, .16, '#c9793c', { life: .8, alpha: .5 });
    const down = seg(u, P + .02, P + .12), cam = seg(u, P + .42, P + .52), hop = arc(seg(u, P, P + .24));
    bird.show({ bob: Math.sin(u * 8) * 2, look: lerp(lerp(.9 * Math.sin(u * 2.4), .7, down), 0, cam), flap: hop * .8 + arc(seg(u, P + .3, P + .5)) * .3, beak: cam * .7, eyes: { gx: lerp(lerp(.3, .5, down), 0, cam), gy: lerp(lerp(-.1, 1, down), 0, cam), open: lerp(1, 1.18, down), pupil: lerp(1, .6, cam) } }, -.03, .205 + hop * .09 - .012 * sag, .09, .5);
    return { fo: 1.36, ap: .03, mx: .015, n: k > -.03 && k < .16 ? 4 : 1 };
  },

  // "and costing Paris a fortune."
  receipt({ u, t, d, at }) {
    const p = use('park'), F = at(2, 13) - .08, run = seg(u, -.12, .8), stop = 1.95, tip = sm(seg(u, .5, .95)), sk = shake(u, .8, .06, .4);
    p.only('bill', 'pig'); mood({ at: [0, 0, -1] }); drift(t);
    p.unroll(lerp(-34, stop, 1 - Math.pow(1 - run, 1.7)));
    look(lerp(.12, 0, tip) + sk[0], lerp(.62, 2.3, tip) + sk[1], lerp(4.3, 4.25, tip) - .18 * seg(u, .95, d), 0, lerp(2.5, .05, tip), lerp(-6, 1.28, tip), 50, lerp(.05, 0, tip));
    const b = u > .8 ? arc(seg(u, .8, 1.08)) * .3 + arc(seg(u, 1.08, 1.24)) * .08 : 0;
    p.pig.position.set(.52, b, 2.3 + .1 * seg(u, .8, 1)); p.pig.rotation.set(-b * .9, -.25 + Math.sin(u * 30) * .06 * (u < .8 ? 1 : 0), b * .7);
    coins((i, o) => {
      const k = u - .8 - i * .012; if (k < 0 || i > 15) return false;
      const a = hash(i) * 6.28, v = .5 + hash(i + 3) * .9;
      o.position.set(.52 + Math.cos(a) * v * k * .9, Math.max(.05, .5 + k * (2.6 + hash(i + 7)) - k * k * 6), 2.35 + Math.sin(a) * v * k * .55);
      o.rotation.set(k * 11 + i, i, k * 7);
    });
    puff(0, 14, u, .8, 0, 0, stop + .1, 1, .5, SAND);
    return { fo: lerp(5, 3.9, tip), ap: .009, n: u < .82 ? 3 : 1, F };
  },

  // "So, the story goes, he"
  forge({ u, d, at }) {
    use('desk'); const N = at(3, 3) + .12, look1 = sm(seg(u, N, N + .16)), back1 = sm(seg(u, N + .5, N + .62));
    mood({ at: [0, 1, -1], from: [6, 5, -1], col: 0x8fa2e8, i: .6, sky: 0x5a68a8, ground: 0x5a3620, amb: .95, fog: [0x141a38, 30, 90], size: 4, fill: .17, bg: 0x0c1230,
      spot: { from: [.7, 2.3, 1.6], at: [-.05, .9, -.3], col: 0xffcf94, i: 6.2, angle: .62, soft: .9 }, bulbs: [[.6, 1.02, .2, 0xffb765, .55, 3], [-1.2, 2.2, -1.5, 0xffb765, 1.6, 5]] });
    look(lerp(-.36, -.04, seg(u, 0, d)), 1.42, lerp(2.4, 2.12, seg(u, 0, d)), .04, 1.16, -.5, 47, lerp(-.03, .02, seg(u, 0, d)));
    const w = 1 - look1 + back1;
    count.show({
      bob: Math.sin(u * 6) * 3, lean: 6, tilt: lerp(.13, -.05, look1) + .06 * back1, look: lerp(.15, 0, look1), hR: [86 + Math.sin(u * 23) * 24 * w + 26 * seg(u, 0, N), -372 + Math.cos(u * 31) * 7 * w], propR: quill, hL: [-128, -366], bL: 1, bR: -1,
      tongue: look1 < .5, mouth: 0, brow: lerp(-.3, .9, look1), eyes: { gx: lerp(.4, 0, look1), gy: lerp(1, 0, look1) + back1 * .8, open: 1, lid: lerp(.18, .3, look1) }, winkL: u > N + .26 && u < N + .5,
    }, -.02, .13, -.16, .97);
    return { fo: 2.4, ap: .012, vig: .8, ex: 1.05 };
  },

  // "forged some government papers,"
  stamps({ u, d, at }) {
    const p = use('stamping'), hits = [at(3, 5) + .1, at(3, 7) + .08, at(3, 8) + .16], n = hits.filter(h => u >= h).length, last = hits[Math.max(0, n - 1)], next = hits[n];
    mood({ at: [0, 0, 0], from: [3, 6, -2.4], col: 0xffd9a6, i: 3.8, sky: 0x9aa6d8, ground: 0x5a3620, amb: 1, size: 4, fog: [0x141a38, 30, 90], bg: 0x0c1230, bulbs: [[1.7, 1.5, -1.2, 0xffb765, 3.2, 6]] });
    const sk = n ? shake(u, last, n === 3 ? .07 : .045, .35) : [0, 0], end = eo(seg(u, hits[2] + .1, hits[2] + .5));
    look(lerp(.25, .04, seg(u, 0, d)) + sk[0], lerp(2.35, 1.95, end) + sk[1], lerp(1.75, 1.35, end), .02, 0, lerp(.02, .06, end), 47, lerp(-.06, -.12, seg(u, 0, d)));
    p.sheets.forEach((s, i) => { // each new letter slides over the last one
      const a = i ? hits[i - 1] + .12 : -1, k = eo(seg(u, a, a + .2)); s.g.visible = u >= a; s.g.position.x = lerp(2.6, [0, .05, -.03][i], k); s.g.position.z = lerp(-.5, [0, -.03, .02][i], k); s.ink.visible = u >= hits[i];
    });
    // the stamp comes down hard, sticks for a moment, and lifts away
    const up = next === undefined ? eo(seg(u, last + .08, last + .36)) * 2.6 : n ? Math.min(eo(seg(u, last + .06, last + .2)), 1 - ei(seg(u, next - .13, next))) : 1 - ei(seg(u, next - .13, next));
    p.tool.visible = up < 2; p.tool.position.set(.02 + up * .34, .06 + n * .012 + up * 1.05, .1 - up * .5); p.tool.rotation.set(-up * .35, -.16, -up * .4);
    p.tool.traverse(o => { if (o.isMesh) o.castShadow = up < .3; }); // no shadow over the letter while it is raised
    puff(0, 12, u, last, .02, .05, .1, .75, .28, '#fff0d0', { life: .5, alpha: n ? .4 : 0 });
    return { fo: lerp(2.95, 2.4, end), ap: .02, vig: .75, n: next !== undefined && next - u < .14 || (n && u - last < .22) ? 5 : 1 };
  },

  // "and invited 6 scrap dealers to a fancy hotel."
  hotel({ u, t, d, at }) {
    const p = use('hotel'), F = at(3, 16) - .1, up = sm(seg(u, F, F + .62)), v = 2.75;
    mood({ at: [0, 0, -2], from: [9, 10, 13], col: 0xffc58c, i: 3.7, sky: 0xb9b2f0, ground: 0x9a6a52, amb: 1.35, fog: [0xf0b48c, 40, 190] }); p.wave(t);
    look(lerp(-.25, 0, sm(seg(u, 0, F))), lerp(.95, 1.25, up), lerp(4.15, 7.6, up), 0, lerp(1.3, 2.95, up), lerp(0, -5.9, up), lerp(48, 60, up), lerp(.03, 0, up));
    count.show({ look: 0, mouth: .6, brow: .8, sash: 1, hL: [-200, -640 + Math.sin(u * 9) * 24], hR: [200, -640 - Math.sin(u * 9) * 24], gL: 'open', gR: 'open', bob: -Math.abs(Math.sin(u * 7)) * 10 }, 0, 0, -4.9, .97);
    [...crowd, dealer].forEach((a, i) => { // each has a walk of his own
      const x = .75 + v * (u - .12) - i * .93, f = [11, 19, 14, 9.5, 12, 21][i], ph = u * f + i, st = [84, 46, 70, 50, 80, 42][i], lift = [60, 40, 90, 24, 40, 50][i];
      if (Math.abs(x) > 3.2) return;
      const step = o => [(i === 5 ? (o ? 84 : -84) : (o ? 1 : -1) * [46, 60, 42, 52, 56][i]) + Math.sin(ph + o) * st, -Math.max(0, Math.cos(ph + o)) * lift, Math.cos(ph + o) * .35];
      const swing = Math.sin(ph) * 60, hip = [-350, -220, -330, -280, -270, -300][i], w = [170, 205, 172, 190, 205, 232][i];
      a.show({
        look: i === 5 ? .7 : .8, bob: -Math.abs(Math.sin(ph)) * [16, 14, 26, 8, 12, 24][i], tilt: Math.sin(ph) * [.03, .05, .07, .03, .08, .05][i], fL: step(0), fR: step(Math.PI), lean: 12, mood: 'smile', mouth: [0, .3, .5, 0, .4, .7][i], brow: [.6, .3, .8, 0, .5, .4][i],
        eyes: { gx: [.6, .9, .4, .7, .8, .9][i], lid: i === 0 ? .3 : 0, open: i === 5 ? 1.1 : 1 }, hatY: Math.abs(Math.sin(ph)) * [14, 6, 20, 0, 4, 26][i],
        hL: [-w + swing * .6, hip], hR: i === 5 ? [168, -550] : i === 2 ? [150, -590 + swing * .4] : [w + swing * .6, hip], ...(i === 5 ? { propR: towerProp } : {}), ...(i === 2 ? { gR: 'open' } : {}),
      }, x, 0, (i % 2) * -.32, .97);
    });
    return { fo: lerp(4.2, 12.4, up), ap: lerp(.008, .003, up), blm: .5 };
  },

  // "Gentlemen, the tower is coming down."
  speech({ u, t, d, at, lips }) {
    const p = use('salon'), D = at(4, 5) - .02, push = back(seg(u, D - .16, D + .04)), k = seg(u, D, D + .42), fall = k < 1 ? k * k * 1.52 : 1.52 - arc(seg(u, D + .42, D + .6)) * .14, sk = shake(u, D + .42, .06, .4), m = lips();
    mood({ at: [0, 0, -1.6], from: [2.4, 4.6, 4.2], col: 0xffe3bd, i: 3.5, sky: 0xd6dcff, ground: 0xb98a5a, amb: 1.25, fog: [0xf1d9b4, 60, 300], size: 5, bulbs: [[0, 3.7, .4, 0xffc070, 5, 9]] });
    p.tilt(u < D ? 0 : fall);
    p.table.visible = true;
    look(lerp(.1, -.08, seg(u, 0, d)) + sk[0], 1.5 + sk[1], lerp(1.75, 1.3, sm(seg(u, 0, D))), -.03, 1.36, -2, 48, lerp(-.02, .015, seg(u, 0, d)));
    const wide = arc(seg(u, .04, .62)), point = sm(seg(u, .58, .8));
    count.show({
      sash: 1, mood: 'talk', mouth: m.open, wide: m.wide, brow: .5 + m.open * .4, bob: Math.sin(u * 9) * 5, lean: lerp(-6, 26, push), look: lerp(0, .7, point) - .4 * seg(u, D + .5, D + .65), tilt: Math.sin(u * 7) * .035 + push * .06,
      hL: [lerp(-190, -225, wide), lerp(-380, -640, wide)], gL: 'open', hR: [lerp(lerp(190, 225, wide), 262, point) + push * 78, lerp(lerp(-400, -640, wide), -690, point) + push * 10], gR: point > .5 ? 'point' : 'open', eyes: { gx: point * .7 * (1 - seg(u, D + .5, D + .65)), open: blink(u + 1.1) },
    }, -.5, 0, -2.45, .97);
    crowd[0].show({ back: 1, bob: Math.sin(u * 3) * 4, tilt: .03 - .1 * arc(seg(u, D + .4, D + .8)), hatY: arc(seg(u, D + .42, D + .7)) * 40 }, -.8, -.16, -.62, 1);
    crowd[2].show({ back: 1, bob: Math.sin(u * 3 + 2) * 4, tilt: -.04, hatY: arc(seg(u, D + .44, D + .74)) * 50 }, .8, -.2, -.6, 1);
    puff(0, 16, u, D + .42, .55, .78, -1.5, .7, .34, '#fff0d0', { life: .9 });
    return { fo: 3.7, ap: .013, blm: .5, n: u > D && u < D + .46 ? 4 : 1 };
  },

  // "7,000 tons of iron, for sale."
  dealers({ u, t, d, at }) {
    use('salon').table.visible = false; const S = at(4, 11) - .06, out = eo(seg(u, S - .34, S + .02)), go = sm(seg(u, 0, S - .3));
    mood({ at: [0, 0, 2], from: [-2.2, 3.9, -4], col: 0xffe3bd, i: 3.4, sky: 0xd6dcff, ground: 0xb98a5a, amb: 1.3, fog: [0xf1d9b4, 60, 300], size: 5, bulbs: [[0, 3.7, .4, 0xffc070, 5, 9]] });
    look(lerp(lerp(-1.02, 1.02, go) * -1, 0, out), lerp(1.42, 1.5, out), lerp(-.35, -2.25, out), lerp(lerp(-1.02, 1.02, go) * -1, 0, out), lerp(1.36, 1.42, out), 2, 48, lerp(.03, 0, out));
    // seen from the stage, left on screen is +x
    const at0 = [[1.0, 0, 2.55], [.72, 0, 1.75], [.12, .1, 2.6], [-.82, .22, 2.6], [-.14, .06, 1.8], [-.98, 0, 1.7]], when = [.12, .32, .52, .98, .72, 1.18];
    [...crowd, dealer].forEach((a, i) => {
      const k = back(seg(u, when[i], when[i] + .16)), bid = back(seg(u, S + i * .025, S + .16 + i * .025)), hop = u > S ? Math.abs(Math.sin((u - S) * 13 + i)) * 26 : 0, w = [150, 190, 160, 175, 195, 232][i], hi = [-880, -640, -830, -740, -730, -800][i], lo = [-350, -200, -330, -270, -250, -300][i];
      a.show({
        look: lerp(0, 0, k), bob: -arc(seg(u, when[i], when[i] + .2)) * 22 - hop, mood: bid > .4 ? 'smile' : k > .4 ? 'o' : 'flat', mouth: bid > .4 ? 1 : k, brow: k, eyes: { open: 1 + .2 * k, pupil: lerp(1, .62, k) + bid * .4, gy: -.1 }, hatY: arc(seg(u, when[i], when[i] + .26)) * 60 + hop,
        hR: [w + bid * 10, lerp(lo, hi, bid) + (bid > .9 ? Math.sin(u * 26 + i) * 16 : 0)], propR: bid > .1 && cash(3 + i % 2, .24, .95), hL: [-w, lerp(lo, i % 2 ? lo - 60 : hi + 40, bid)], gL: 'open', tilt: Math.sin(u * 5 + i) * .03,
      }, ...at0[i], .97);
    });
    return { fo: lerp(2.35, 4.4, out), ap: .009, blm: .5, n: out > 0 && out < .8 ? 7 : 1 };
  },

  // "But keep it secret."
  secret({ u, d, at }) {
    use('salon').table.visible = false; const S = at(4, 15) - .1, lean = back(seg(u, 0, .26)), sh = back(seg(u, S - .12, S + .1)), dart = u < S ? lerp(-.9, .9, sm(seg(u, .14, .34))) : lerp(.9, 0, seg(u, S, S + .08));
    mood({ at: [0, 1, 0], from: [1.6, 2.2, 2.4], col: 0xffcf98, i: 2.9, sky: 0x8f86c8, ground: 0x7a4a3a, amb: .75, fog: [0xf1d9b4, 60, 300], size: 4 });
    look(0, 1.43, lerp(1.5, 1.32, seg(u, 0, d)), 0, 1.36, 0, 44, lerp(-.05, .05, seg(u, 0, d)));
    face.show({
      sash: 1, look: dart * .55, tilt: lerp(.12, -.05, lean), brow: .7, mood: 'o', mouth: lerp(.05, .22, sh), eyes: { gx: dart, lid: .12 }, winkL: u > S + .36, hL: [-160, -330], hR: [lerp(300, 6, sh), lerp(-300, -608, sh)], gR: 'point', bR: -1,
    }, lerp(.5, 0, lean), lerp(-.35, 0, lean), 0, .97);
    return { fo: 1.36, ap: .02, vig: 1.15 };
  },

  // "One of them, André Poisson,"
  poisson({ u, t }) {
    const p = use('yard'), d = eo(seg(u, .62, 1.2)), sk = shake(u, .95, .07);
    mood({ at: [0, 0, -2], from: [-10, 13, 12], col: 0xffd29a, i: 4.6 });
    look(lerp(-.35, .05, d) + sk[0] + u * .05, 1.25 + sk[1], lerp(1.75, 4.7, d) - .12 * u, .02, lerp(1.08, 1.5, d), 0, lerp(40, 50, d), lerp(.06, 0, d));
    const j = Math.abs(Math.sin(u * 9)) * 22 * d, hug = back(seg(u, .75, 1.05));
    dealer.show({
      bob: -j, look: lerp(-.5, .5, sm(seg(u, .12, .35))) - hug * .3, tilt: Math.sin(u * 9) * .04, sq: -.08 * (1 - eo(seg(u, 0, .2))), hatY: Math.sin(seg(u, .9, 1.2) * Math.PI) * 36,
      hL: [-lerp(230, 120, hug), lerp(-300, -330, hug) - j], hR: [lerp(150, 168, hug), lerp(-330, -560, hug) - j], propR: hug > .05 && towerProp,
      mouth: u < .65 ? .25 : .85, brow: u < .65 ? -.2 : .8, eyes: { open: u < .65 ? .95 : 1.12, gx: lerp(lerp(-.8, .8, sm(seg(u, .12, .35))), .7, hug), gy: -hug * .4 },
    }, 0, 0, 0);
    p.fall(u - .62);
    puff(0, 22, u, 1, -1.9, 0, -1.6, 1.3, .8, '#d9b48c'); puff(22, 22, u, 1.05, 1.9, 0, -1.6, 1.3, .8, '#d9b48c');
    return { fo: lerp(1.75, 4.7, d), ap: .012, n: u > .6 && u < 1.05 ? 3 : 1 };
  },

  // "got suspicious."
  suspicious({ u, t, d, at }) {
    const p = use('yard'), S = at(5, 6) - .06, up = back(seg(u, S - .1, S + .14)), gx = Math.sin((u - S) * 9) * .75 * seg(u, S + .15, S + .25);
    mood({ at: [0, 0, -2], from: [-10, 13, 12], col: 0xffd29a, i: 4.6 }); p.fall(9);
    look(.05, 1.3, lerp(1.62, 1.36, seg(u, 0, d)), .02, 1.22, 0, 44, lerp(-.03, .035, seg(u, 0, d)));
    const big = c => { c.scale(2.35, 2.35); eye(c, 0, 4, { gx, gy: .1, lid: .2, low: .14, slant: -1, pupil: 1.05 }, 1.05, '#f0ab8c'); };
    dealerFace.show({
      look: lerp(-.25, .12, up), tilt: lerp(-.06, .05, up), mood: 'flat', brow: -.9, eyes: { gx: lerp(-.6, gx, up), lid: lerp(.2, .42, up), low: .24, slant: -1 },
      hR: [lerp(330, 142, up), lerp(-250, -508, up)], propR: lens(big), bR: -1, hL: [-230, -300], hatY: up * 6,
    }, 0, 0, 0);
    return { fo: 1.38, ap: .02 };
  },

  // "So Lustig did something genius."
  genius({ u, t, d, at }) {
    const p = use('street'), G = at(6, 4) - .03, k = u < G ? 0 : u < G + .05 ? 1 : u < G + .1 ? .25 : 1, idea = back(seg(u, G, G + .22)), out = eo(seg(u, G - .06, G + .3)), sk = shake(u, G, .03, .35);
    noir(k); p.light(k); p.drift(t);
    look(lerp(.12, -.12, seg(u, 0, d)) + sk[0], lerp(1.38, .82, out) + sk[1], lerp(2.35 - .22 * seg(u, 0, G), 4.55, out), 0, lerp(1.42, 1.86, out), 0, lerp(46, 52, out), lerp(-.05, 0, out));
    const think = sm(seg(u, .1, .3)) * (1 - idea), pace = Math.sin(u * 5);
    count.show({
      bob: pace * 3 - idea * 0 - arc(seg(u, G, G + .3)) * 70, tilt: lerp(.07 + pace * .03, -.03, idea), look: lerp(-.35 + .5 * sm(seg(u, .6, .85)), 0, idea), hL: [lerp(-140, -205, idea), lerp(-390, -420, idea)], hR: [lerp(44, 176, idea), lerp(-560, -900, idea)], gR: idea > .4 ? 'point' : 'fist',
      mood: idea > .4 ? 'smile' : 'flat', mouth: idea * .8, brow: lerp(-.6, 1, idea), eyes: { gx: lerp(lerp(-.6, .6, sm(seg(u, .6, .85))), 0, idea), gy: lerp(-.75, 0, idea), open: lerp(blink(u + 1.2), 1.15, idea) }, hatY: arc(seg(u, G, G + .34)) * 70,
      fL: [-72, -arc(seg(u, G, G + .3)) * 70, 0], fR: [60, -arc(seg(u, G, G + .3)) * 70, 0],
    }, 0, 0, 0, .97, k ? {} : { fill: .1 });
    puss.show({ look: Math.sin(u * 2) * .8, tail: Math.sin(u * 4), shut: u > .5 && u < .62 }, 1.62, 1.0, -2.5, .72, { fill: .5 });
    return { fo: lerp(2.3, 4.6, out), ap: .011, blm: .62, vig: .8, n: out > 0 && out < .85 ? 4 : 1 };
  },

  // "He asked for a bribe."
  bribe({ u, t, d, at }) {
    const p = use('street'), B = at(6, 9) - .05, reach = back(seg(u, .05, .32)), wink = seg(u, B, B + .1), beck = u > B - .1 ? Math.max(0, Math.sin((u - B + .1) * 17)) : 0;
    noir(1); p.light(1); p.drift(t);
    look(-.02, 1.42, 2.05 - .1 * seg(u, 0, d), .02, 1.38, 0, 46, lerp(.05, .02, seg(u, 0, d)));
    count.show({ sash: 1, look: lerp(-.95, .1, wink), tilt: lerp(-.08, .07, wink), brow: 1, mood: wink > .5 ? 'smile' : 'o', mouth: wink > .5 ? .35 : .12, eyes: { gx: lerp(-.9, .1, wink), gy: lerp(-.6, 0, wink), lid: lerp(.2, 0, wink) }, winkL: u > B + .12, hL: [-168, -360], hR: [210, -470], bob: Math.sin(u * 7) * 3 }, 0, 0, -.1, .97);
    glove.show({ curl: beck * .55, rot: lerp(.4, .05, reach), y: Math.sin(u * 8) * 5 }, lerp(1.2, .05, reach), lerp(.8, 1.075, reach) + beck * .012, .82, .42);
    return { fo: lerp(1.2, 2.05, sm(seg(u, B - .1, B + .08))), ap: .011, blm: .6, vig: .8 };
  },

  // "And Poisson relaxed."
  relaxed({ u, t, d, at }) {
    const p = use('street'), R = at(7, 2) + .04, calm = sm(seg(u, R, R + .3)), puffed = arc(seg(u, R - .3, R + .1)), wipe = arc(seg(u, R + .22, R + .75));
    noir(1); p.light(1); p.drift(t);
    look(lerp(.1, .02, seg(u, 0, d)), 1.08, lerp(3.75, 3.45, sm(seg(u, 0, R))), .04, 1.2, 0, 50, .02);
    count.show({ sash: 1, look: .8, lean: 6, tilt: .03, hL: [-165, -350], hR: [225, -455], gR: 'open', aR: .1, brow: lerp(.3, .9, calm), mouth: calm * .3, eyes: { gx: .8, open: blink(u + .2) }, bob: Math.sin(u * 5) * 3 }, -.47, 0, 0, .95);
    const j = Math.sin(u * 60) * 5 * (1 - calm);
    dealer.show({
      look: lerp(-.7, -.35, calm), bob: -puffed * 14 + calm * 6, sq: puffed * .07 - calm * .02 + wipe * .02, tilt: j * .004 - calm * .05, mood: calm > .5 ? 'smile' : 'wavy', mouth: calm * .75, brow: lerp(-.2, .7, calm), worry: 1 - calm, sweat: 1 - calm, time: u, blush: (1 - calm) * .35,
      eyes: { gx: lerp(-.9, -.5, calm), pupil: lerp(.6, 1, calm), open: calm > .5 && u < R + .62 ? .1 : 1.05 }, hL: [lerp(-120, -235, calm) + j, lerp(-430, -310, calm)], hR: [lerp(lerp(120, 200, calm), 118, wipe) - j, lerp(lerp(-430, -320, calm), -700, wipe)], hatY: wipe * 34 + puffed * 10,
    }, .5, 0, -.12, .95);
    puff(0, 9, u, R + .05, .3, 1.12, .2, .55, .2, '#fff6e6', { life: .8, rise: .1, alpha: .6 });
    puss.show({ look: -.6, tail: Math.sin(u * 4) }, 1.62, 1.0, -2.5, .72, { fill: .3 });
    return { fo: 3.55, ap: .009, blm: .6, vig: .75 };
  },

  // "Only a real official would be that crooked!"
  crooked({ u, t, d, at }) {
    const p = use('street'), O = at(7, 6), C = at(7, 10) - .02, roll = back(seg(u, C, C + .2)) * .2, proud = back(seg(u, O, O + .25)), n = 6 * seg(u, .15, C + .1), laugh = Math.abs(Math.sin(u * 15));
    noir(1); p.light(1); p.drift(t);
    look(0, 1.12, lerp(3.4, 3.2, seg(u, 0, d)), .03, 1.24, 0, 49, -.02 + roll);
    const give = Math.abs(Math.sin(n * Math.PI));
    count.show({
      sash: 1, look: lerp(.7, .05, proud), lean: -6 - proud * 8 + roll * 120, tilt: lerp(.03, -.07, proud) + roll * .55, brow: .9, mouth: .35 + proud * .4, eyes: { gx: lerp(.8, 0, proud), lid: proud * .25 }, winkL: u > C + .16, hatR: roll * .8, hatY: arc(seg(u, C, C + .3)) * 26,
      hL: [lerp(-165, -58, proud), lerp(-350, -470, proud)], hR: [222, -452 + give * 6], gR: 'open', propR: (c, x, y) => { c.save(); c.translate(x + 30, y - 18); pile(n)(c); c.restore(); },
    }, -.46, 0, 0, .95);
    dealer.show({ look: -.6, bob: -laugh * 18, tilt: .05 * Math.sin(u * 15) - roll * .5, lean: 0, mood: 'smile', mouth: .7 + .3 * laugh, brow: .8, eyes: { gx: -.8, open: laugh > .6 ? .1 : 1 }, blush: .25, hL: [lerp(-200, -262, give), lerp(-420, -520, give)], propL: n < 5.8 && cash(3, .16, .7), hR: [170, -300 - laugh * 20], hatY: laugh * 12 + arc(seg(u, C, C + .3)) * 40, hatR: -roll * .6 }, .52, 0, -.12, .95);
    puff(0, 8, u, O + .05, -.62, 1.02, .2, .3, .09, '#fff0b0', { life: .5, alpha: 1 });
    return { fo: 3.3, ap: .009, blm: .6, vig: .75, n: u > C && u < C + .14 ? 4 : 1 };
  },

  // "Lustig took the cash,"
  cash({ u, d, at }) {
    const p = use('yard'), C = at(8, 1) - .02, g = sm(seg(u, C - .28, C - .02)), y = back(seg(u, C + .04, C + .24)), open = u > C + .16;
    mood({ at: [0, 0, -2], from: [-10, 13, 12], col: 0xffd29a, i: 4.6 }); p.fall(9);
    look(-.05 + .1 * u, 1.15, 4.75 - .6 * u, 0, 1.3, 0, 50, .03);
    count.show({
      look: .8, lean: lerp(36, -26, y), tilt: lerp(.08, -.07, y), bob: Math.sin(u * 14) * 6, hR: [lerp(lerp(190, 330, g), 215, y), lerp(-430, -400, y)], hL: [lerp(-150, -190, y), lerp(-360, -820, back(seg(u, C + .22, C + .47)))],
      mouth: y * .8, brow: .9, eyes: { gx: open ? -.2 : .9, open: 1.05 }, winkL: u > C + .42, propR: u > C && suitcase(1),
    }, -.56, 0, .12, .9);
    dealer.show({ look: -.8, bob: -Math.abs(Math.sin(u * 8)) * 14, hL: [lerp(-265, -275, g), lerp(-440, -470, y)], hR: [180, -520], propR: towerProp, propL: u < C && suitcase(0), mouth: .6, brow: .7, eyes: { gx: -.9 } }, .56, 0, -.22, .95);
    bills((i, o) => {
      const k = u - C - .1 - hash(i) * .06; if (i > 34 || k < 0) return false;
      const a = hash(i + 4) * 6.28, v = .8 + hash(i + 2) * 1.4;
      o.position.set(.02 + Math.cos(a) * v * k * .75, .98 + k * (2.2 + hash(i + 8) * 1.6) - k * k * 3, .45 + Math.sin(a) * v * k * .7); o.rotation.set(k * 9 + i, k * 7 + i * 2, i);
    });
    return { fo: 4.5, ap: .013 };
  },

  // "and ran."
  run({ u, t }) {
    const p = use('park'), z = -5.2 + u * 6.6, ph = u * 21;
    p.only('sign'); p.post.visible = true; mood({ at: [0, 0, z] }); drift(t);
    look(.35 + Math.sin(t * 47) * .02, .42 + Math.sin(t * 39) * .025, z + 3.3 - u * .5, -.05, 1.12, z, 56, -.06 + u * .07);
    const st = o => [Math.sin(ph + o) * 165, -Math.max(0, Math.cos(ph + o)) * 150, Math.cos(ph + o) * .5 - .1];
    count.show({
      lean: 30, bob: -Math.abs(Math.sin(ph)) * 48, tilt: .06 + Math.sin(ph) * .05, look: .25, flap: 70 + Math.sin(ph * 1.5) * 24, fL: st(0), fR: st(Math.PI), hR: [230, -400 + Math.sin(ph) * 50], hL: [-120 + Math.sin(ph) * 20, -860],
      propR: suitcase(1), mouth: 1, brow: .6, eyes: { open: 1.15, gx: .1 }, hatY: 16 + Math.abs(Math.sin(ph)) * 20, hatR: -.14, kL: -1, kR: -1,
    }, 0, 0, z);
    p.post.scale.setScalar(.76); p.post.position.set(2.1, 0, -6); p.post.rotation.set(0, -.3, 0); p.board.rotation.y = 0;
    dealer.show({ bob: -Math.abs(Math.sin(u * 16)) * 30, hL: [-220, -820 + Math.sin(u * 30) * 50], hR: [220, -800 - Math.sin(u * 30) * 50], mouth: 1, brow: .8, eyes: { open: 1.1 }, propL: towerProp }, -1.35, 0, -6.2);
    bills((i, o) => {
      const k = u - hash(i) * .95 + .35; if (k < 0) return false;
      o.position.set(.5 + (hash(i + 2) - .5) * 2.6 * Math.min(1, k * 2.4), Math.max(.05, 1.05 + k * (2.4 + hash(i + 3) * 2) - k * k * 3.4), -5.2 + (u - k) * 6.6 + .1 + hash(i + 5) * 1.6 * k); o.rotation.set(k * 8 + i, k * 6 + i * 2, i + k * 3);
    });
    for (let k = 0; k < 4; k++) puff(k * 8, 8, u, k * .15, k % 2 ? .12 : -.12, 0, -5.2 + k * .15 * 6.6, .45, .4, SAND);
    return { fo: 3, ap: .013, n: 6 };
  },

  // "He hid in Vienna, and waited for the headlines."
  vienna({ u, t, d, at }) {
    const p = use('vienna'), H = at(9, 5) - .1, wait = seg(u, H, d - .12), fast = u < H ? u * .12 : H * .12 + (u - H) * 1.5, days = wait * 3, sunny = .5 + .5 * Math.cos(days * 6.283), y = -540;
    const k = wait > 0 && wait < 1 ? sunny : 1; // three days and nights go by while he sits there
    mood({ at: [0, 0, -1], from: [lerp(-9, 9, (days + .5) % 1), 12, 11], col: [0x7f9cff, 0xffe6c8][k > .5 ? 1 : 0], i: lerp(.5, 3.1, k), sky: 0xc4d8ff, ground: 0xb8c4e0, amb: lerp(.55, 1.5, k), fog: [k > .5 ? 0xdfe6f0 : 0x5a6a94, 22, 120], fill: lerp(.12, .26, k) });
    p.dome.material.color.setScalar(lerp(.2, 1, k)); p.turn(fast);
    look(lerp(-.32, .06, sm(seg(u, 0, d))), 1.12, lerp(3.75, 3.3, sm(seg(u, 0, d))), .04, 1.22, -.3, 48, lerp(-.02, .01, seg(u, 0, d)));
    p.man.visible = days > 1.4; p.man.scale.setScalar(Math.max(.01, back(seg(days, 1.42, 1.75))));
    const peek = Math.sin(u * 2.6) * .9, sh = u < H ? Math.sin(u * 40) * 1.5 : Math.sin(u * 55) * 4 * wait, sx = sh;
    count.show({
      sit: 1, scarf: 1, cold: 1, snow: .02 + .98 * sm(wait), fL: [-96, 0, 0], fR: [92, 0, 0], kR: 1, hL: [sx - 212, y + 36], hR: [sx + 212, y + 36], tilt: sh * .002,
      front: c => {
        page(vienna, 440, sx, y)(c); c.fillStyle = '#2a1526';
        for (const s of [-1, 1]) { c.beginPath(); c.ellipse(sx + s * 44, -681, 39, 41, 0, 0, 7); c.fill(); eye(c, sx + s * 44, -681, { gx: peek, open: blink(u * 1.4 + .3), pupil: 1.05 }, 1.02); }
        const q = sm(wait) * 34; if (q > 2) { c.fillStyle = '#f7fbff'; c.strokeStyle = '#2a1526'; c.lineWidth = 8; c.beginPath(); c.moveTo(sx - 222, -796); for (let i = 0; i <= 8; i++) c.quadraticCurveTo(sx - 222 + (i - .5) * 55.5, -800 - q * (i % 2 ? 1.3 : .9), sx - 222 + i * 55.5, -800 - q * .55); c.lineTo(sx + 222, -790); c.closePath(); c.fill(); c.stroke(); }
      },
    }, -.06, 0, -.12, .97);
    snow((i, o) => { const s = u < H ? 1 : 3.4, y = 6 - ((t * s * (.7 + hash(i) * .6) + hash(i + 1) * 6) % 6); o.position.set((hash(i + 2) - .5) * 9 + Math.sin(t * 1.1 + i) * .35, y, 2.6 - hash(i + 4) * 11); o.scale.setScalar(.45 + hash(i + 6) * .8); });
    return { fo: 3.6, ap: .008, sat: 1.05, tint: [.97, 1, 1.05], vig: .5 };
  },

  // "Nothing."
  nothing({ u, d }) {
    const p = use('vienna'), k = seg(u, 0, .34), e = eo(k);
    mood({ at: [0, 1.3, 0], from: [-3, 4, 7], col: 0xffecd2, i: 2.9, sky: 0xc4d8ff, ground: 0xb8c4e0, amb: 1.25, fog: [0xdfe6f0, 22, 120], size: 4 }); p.dome.material.color.setScalar(1); p.man.visible = true; p.man.scale.setScalar(1); p.turn(3.2);
    look(0, 1.4, 3 - .14 * seg(u, .34, d), 0, 1.25, 0, 46, 0);
    quietPage.visible = true; quietPage.position.set(0, 1.47, lerp(-3, .55, e)); quietPage.rotation.set(0, 0, (1 - e) * 11 - .045); quietPage.scale.setScalar(lerp(.05, 1, e));
    return { fo: 2.4, ap: .02, n: k < .9 ? 6 : 1, sat: 1.05 };
  },

  // "Poisson was too embarrassed to tell a soul."
  embarrassed({ u, t, d, at }) {
    use('station'); const E = at(10, 3), S = at(10, 5) - .1, red = sm(seg(u, .2, E + .3)), shut = sm(seg(u, S, S + .16)), no = Math.sin(u * 17) * seg(u, .35, .5), push = sm(seg(u, S - .3, S + .3));
    mood({ at: [0, 0, -1], from: [-7, 11, 12], col: 0xffe2be, i: 3.5, sky: 0xbcd2ff, ground: 0xa88a6a, amb: 1.35, size: 6 });
    look(lerp(.12, -.3, push), lerp(1.12, 1.2, push), lerp(3.75, 2.75, push), lerp(.02, -.38, push), lerp(1.36, 1.3, push), 0, 48, lerp(0, -.035, push));
    dealer.show({
      look: no * .5 + .1, tilt: no * .05, blush: red, sweat: seg(u, .3, .6), time: u, worry: 1, mood: shut > .5 ? 'flat' : 'wavy', brow: .2, eyes: { gx: lerp(.8, -.9, sm(seg(u, .9, 1.1))) * (1 - shut), pupil: .62, open: shut > .5 ? 1.12 : blink(u + .6) }, bob: Math.sin(u * 50) * 2,
      backR: 1, hR: [104, -560 + Math.sin(u * 9) * 8], propR: towerProp, hL: [lerp(-215, -74, shut), lerp(-330, -470, shut)], gL: shut < .5 && 'open',
    }, -.52, 0, 0, .97);
    cops[1].show({ look: -.85, lean: -46 * sm(seg(u, .1, .5)), tilt: -.06 - .04 * Math.sin(u * 3), brow: lerp(-.2, .9, seg(u, .7, .9)), mood: 'flat', eyes: { gx: -.9, gy: .15, lid: .14 }, hL: [-150, -330], propL: notepad, hR: [74, -372 + Math.sin(u * 30) * 5], hatY: 0 }, .66, 0, -.18, 1);
    return { fo: lerp(3.7, 2.85, push), ap: .009 };
  },

  // "So Lustig went back to Paris, and tried to sell it again!"
  again({ u, t, at }) {
    const p = use('park'), P = at(11, 3) - .12, F = at(11, 9) + .02, pop = back(seg(u, P, P + .3)), fp = seg(u, F - .12, F + .22), push = sm(seg(u, P + .7, P + 1.4)), en = eo(seg(u, F + .2, F + 1)), sk = shake(u, F + .2, .05);
    p.only('sign'); p.post.visible = true; mood({ at: [0, 0, -2], from: [15, 15, 12], col: 0xffc792, i: 4.5 }); drift(t);
    look(lerp(-.25, .1, push) + sk[0], lerp(.95, .72, push) + sk[1], lerp(5.2, 4.1, push) - en * .35, lerp(0, .1, push), lerp(1.75, 1.46, push) - en * .06, 0, 50, lerp(.02, -.015, push));
    const flick = back(seg(u, F - .2, F - .02)), wave = arc(seg(u, F + .35, F + .9));
    p.post.scale.setScalar(.76); p.post.position.set(.56, 0, -.3); p.post.rotation.set(0, 0, 0);
    p.board.rotation.y = Math.PI * (1 - Math.pow(1 - fp, 3)) + (fp >= 1 ? Math.sin((u - F - .22) * 24) * .16 * Math.exp(-(u - F - .22) * 5) : 0) - .12;
    // first only a hat sneaks past behind the sign
    const sneak = seg(u, 0, P - .05), out = u < P;
    const peek = seg(u, P + .38, P + .68), gx = lerp(lerp(-1, 1, sm(peek)), lerp(.9, 0, seg(u, F + .2, F + .4)), seg(u, P + .8, P + 1));
    if (out) count.show({ bob: Math.sin(u * 18) * 10, lean: 60, tilt: .12, look: .9, hL: [-60, -560], hR: [120, -560], eyes: { open: 1.1, gx: sneak < .55 ? .8 : -.8 }, fL: [-70 + Math.sin(u * 18) * 60, 0, 0], fR: [60 - Math.sin(u * 18) * 60, 0, 0] }, lerp(-3.6, 3.4, sneak), 0, -6.5, .97);
    else count.show({
      bob: Math.sin(u * 10) * 3 - (fp > 0 ? arc(fp) * 40 : 0), lean: lerp(-14, 18, flick), look: lerp(lerp(-.9, .9, sm(peek)), lerp(.7, 0, seg(u, F + .2, F + .4)), seg(u, P + .8, P + 1)), tilt: lerp(.1, -.05, push),
      hR: [lerp(lerp(180, 150, push), 225, flick) - wave * 30, lerp(-380, -700, flick)], gR: flick > .4 && 'point', hL: [lerp(-160, -190, seg(u, F + .25, F + .45)), lerp(-370, -800, back(seg(u, F + .25, F + .5)))],
      mouth: u > F + .15 ? .95 : 0, brow: .9, sq: .16 * arc(seg(u, P, P + .35)), eyes: { open: u < P + .7 ? 1.12 : blink(u + .2), gx }, winkL: u > F + .62 && u < F + .95,
    }, lerp(-3.2, -.47, pop), 0, 0, .97);
    puff(0, 16, u, P + .2, -.4, 0, .1, .7, .5, SAND);
    return { fo: out ? 5.4 : lerp(5.2, 4.1, push) - en * .35, ap: .006, n: (u > P - .02 && u < P + .16) || (fp > 0 && fp < 1) ? 4 : 1 };
  },

  // "This time, someone called the police!"
  police({ u, t, d, at }) {
    const p = use('park'), S = at(12, 2) - .15, P = at(12, 5) - .04, up = sm(seg(u, S, S + .45)), pop = back(seg(u, P, P + .22)), see = seg(u, P + .08, P + .18), go = ei(seg(u, P + .42, P + .82)), chase = ei(seg(u, P + .6, d + .1)), sk = shake(u, P, .06, .5);
    p.only('sign'); p.post.visible = true; mood({ at: [4, 0, -12] }); drift(t, 3, -12);
    const wide = sm(seg(u, P - .1, P + .15));
    look(lerp(.1 + .25 * seg(u, 0, P), -.55, wide) + sk[1], 1.0 + sk[1], -11.9 + sk[0], 4, lerp(1.36, 1.52, wide), -11.95, 47, lerp(0, -.03, see));
    p.post.scale.setScalar(.76); p.post.position.set(4.3, 0, -11.36); p.post.rotation.set(0, -Math.PI / 2 + .1, 0); p.board.rotation.y = Math.PI;
    const jump = arc(seg(u, P + .1, P + .4)) * 130, ph = u * 26, run = u > P + .42;
    const st = o => run ? [Math.sin(ph + o) * 160, -Math.max(0, Math.cos(ph + o)) * 130, Math.cos(ph + o) * .5] : [o ? 64 : -72, -jump, 0];
    count.show({
      bob: Math.sin(u * 5) * 4 - jump - (run ? Math.abs(Math.sin(ph)) * 34 : 0), lean: run ? 60 : 0, tilt: run ? .1 : Math.sin(u * 4) * .04, look: lerp(lerp(.5, .1, sm(seg(u, .2, .5))), -.9, see) + (run ? 1.6 : 0),
      hL: see > .5 ? [-190, -820 + Math.sin(u * 40) * 30] : [-168, -360], hR: see > .5 ? [200, -800 - Math.sin(u * 40) * 30] : [205, -600 + Math.sin(u * 6) * 14], gR: see < .5 && 'point', gL: see > .5 && 'open',
      mood: see > .5 ? 'teeth' : 'smile', mouth: see > .5 ? 1 : .55, brow: see > .5 ? -.7 : .8, eyes: { open: see > .5 ? 1.2 : blink(u + .8), gx: see > .5 ? -.7 : .1, pupil: see > .5 ? .55 : 1 }, hatY: jump * .9 + (run ? 40 : 0), hatR: -jump * .003,
      fL: st(0), fR: st(Math.PI), flap: run ? 80 : 0, sweat: see > .5 ? 1 : 0, time: u,
    }, 3.75, 0, lerp(-12.42, -8.6, go), .97);
    cops.forEach((c, i) => { // left, middle, right: hats creep over the hedge, then they burst up
      const run = chase > 0, w = u * 24 + i * 2;
      c.show({
        look: lerp([.5, 0, -.5][i], [.3, .1, -.2][i], pop) + chase, brow: -.9, mood: i === 1 ? 'o' : 'teeth', mouth: .3, eyes: { gx: [.6, 0, -.6][i], open: lerp(.8, 1.1, pop) }, tilt: Math.sin(u * 30 + i) * .03 * pop, lean: chase * 40,
        ...(i === 1 ? { propR: whistle, hR: [58, -556], hL: [lerp(-180, -240, pop), lerp(-300, -640, pop)], gL: 'point' } : i ? { hR: [lerp(180, 230, pop), lerp(-240, -560, pop)], gR: 'open' } : { hL: [lerp(-160, -220, pop), lerp(-300, -760, pop)], gL: 'open' }),
      }, 6.45 - (i === 1 ? .15 : 0) - chase * 1.2, lerp(lerp(-1.75, [-1.14, -.98, -.8][i], up), [.42, .95, .98][i], pop) + (run ? Math.abs(Math.sin(w)) * .1 : pop >= 1 ? Math.abs(Math.sin(u * 14 + i)) * .03 : 0), [-13.42, -11.95, -10.72][i] + chase * 3.2, [.95, 1, 1.02][i]);
    });
    puff(0, 16, u, P + .42, 3.8, 0, -12.2, .7, .5, SAND); puff(16, 12, u, P, 5.9, 1.1, -12, 1.5, .34, '#8fae4e', { life: .7 });
    return { fo: 4.4, ap: .005, n: (u > P && u < P + .12) || run ? 4 : 1 };
  },

  // "He escaped to America,"
  america({ u, t, d, at }) {
    const p = use('sea'), A = at(13, 3) - .06, up = back(seg(u, A, A + .24)), see = sm(seg(u, .12, .36)), wink = u > A + .42, sway = Math.sin(t * 1.5) * .02; p.wave(t);
    mood({ at: [0, 0, -2], from: [9, 9, 10], col: 0xffcf9a, i: 3.9, sky: 0xc9c4ff, ground: 0xb07a5a, amb: 1.35, fog: [0xf6cfae, 40, 330] });
    look(lerp(.34, .1, seg(u, 0, d)), 1.12, lerp(3.45, 3.15, seg(u, 0, d)), lerp(.12, -.02, seg(u, 0, d)), 1.7, -1, 53, sway + .02);
    const glance = u < A + .2 ? 0 : 1;
    lady.show({ time: t, look: lerp(.1, .75, glance), eyes: { gx: lerp(-.2, 1, glance), lid: lerp(.12, .36, glance) }, brow: glance, mood: glance ? 'wavy' : 'flat', say: glance && ['NO.'], tilt: glance * -.05 }, p.top[0] + 1, p.top[1], p.top[2] + .4, 8.7, { fill: .36, noShadow: true });
    count.show({ scarf: 1, look: lerp(-.8, .1, seg(u, A + .28, A + .42)), lean: -8, tilt: lerp(-.05, .05, wink ? 1 : 0), bob: Math.sin(u * 6) * 4, brow: .9, mouth: lerp(.25, .85, up), eyes: { gx: lerp(-.9, .1, seg(u, A + .28, A + .42)) }, winkL: wink,
      hL: [lerp(-150, -228, up), lerp(-380, -770, up)], propL: up > .2 && board(forSale, 250, -84, -.06 + Math.sin(u * 9) * .03), hR: [198, -330], propR: suitcase(0), hatY: 6 + Math.sin(u * 11) * 5 }, .5, 0, 0, .97);
    bird.show({ look: lerp(-.8, .9, seg(u, A + .15, A + .3)), bob: Math.sin(u * 12) * 3, flap: arc(seg(u, A, A + .3)) * .7, eyes: { open: 1.1 } }, -.64, 1.06, -.82, .62);
    return { fo: 3.35, ap: .005, blm: .55 };
  },

  // "conned Al Capone,"
  capone({ u, t, d, at }) {
    use('office'); const H = at(13, 4) + .02, C = at(13, 6) - .04, ring = back(seg(u, H, H + .24)), give = back(seg(u, C - .2, C + .02)), drop = seg(u, C + .3, C + .5), wink = u > C + .28;
    mood({ at: [0, .6, -.6], from: [-6.4, 5.2, 7], col: 0xffc98a, i: 4.7, sky: 0xc4b4e0, ground: 0x9a5a36, amb: 1.35, fog: [0x3a2030, 20, 90], size: 5, fill: .3, bg: 0x1a0f16, bulbs: [[.1, 2.5, 1.6, 0xffc27a, 3.2, 6]] });
    look(lerp(-.1, .06, seg(u, 0, d)), 1.28, lerp(3.35, 3.05, seg(u, 0, d)), .02, 1.24, 0, 49, lerp(.025, -.01, seg(u, 0, d)));
    boss.show({
      look: .7, lean: 10, brow: lerp(-.8, .9, ring), mood: ring > .4 ? 'smile' : 'flat', mouth: lerp(0, .75, ring), eyes: { gx: .8, pupil: lerp(.8, 1.35, ring), lid: lerp(.34, 0, ring) }, tilt: lerp(0, .07, ring), bob: -arc(seg(u, H, H + .3)) * 14, hatY: arc(seg(u, H, H + .3)) * 16,
      hL: [lerp(-250, -40, ring), lerp(-420, -400, ring)], propL: ring < .5 && cigar, gL: 'open', hR: [lerp(230, 296, give), lerp(-300, -470, give)], propR: give > .1 && cash(6, .26, 1.15),
    }, -.5, 0, -.12, .98, { shade: true });
    count.show({
      halo: ring, haloY: Math.sin(u * 6) * 5 - drop * 30, haloR: Math.sin(u * 5) * .04 + bounce(drop) * .62, haloX: drop * 18, look: lerp(-.6, .15, wink ? 1 : 0), tilt: lerp(-.1, .06, wink ? 1 : 0), brow: lerp(.3, .9, wink ? 1 : 0), mouth: wink ? .6 : 0, winkL: wink, eyes: { gx: wink ? .1 : -.7, gy: wink ? 0 : -.35, pupil: 1.2 }, bob: Math.sin(u * 6) * 3,
      hR: [lerp(150, 40, ring), lerp(-360, -446, ring)], hL: [lerp(-150, -196, give), lerp(-372, -440, give)], gL: 'open', aL: .1,
    }, .45, 0, 0, .95, { shade: true });
    puff(0, 7, u, 0, -.98, .92, .2, .16, .3, '#e8dccb', { life: 1.4, rise: .8, alpha: .3 });
    return { fo: 3.3, ap: .01, vig: .7, blm: .5 };
  },

  // "and ended up in Alcatraz."
alcatraz({ u, t, d, at }) {
    const p = use('cell'), S = at(13, 11) + .02, k = seg(u, S - .15, S), out = eo(k), sk = shake(u, S, .11, .5), D = S + .2, drop = u - D, rattle = arc(seg(u, S, S + .12)) * .02;
    mood({ at: [0, .8, -.6], from: [2.4, 6.4, 5], col: 0xffe6c4, i: 2.3, sky: 0xaebcdc, ground: 0x7a726e, amb: 1.3, fog: [0x8f9db4, 30, 120], size: 5, fill: .26, spot: { from: [1.2, 3.4, 2.9], at: [-.05, 1, .4], col: 0xffdca8, i: 11, angle: .5, soft: .8 } });
    p.slam(lerp(-4.4, 0, ei(k)) + rattle);
    p.hinge.rotation.x = drop < 0 ? -2.7 : -Math.abs(Math.cos(drop * 13)) * 2.7 * Math.exp(-drop * 8.5); p.hinge.visible = u > S;
    look(lerp(0, .05, out) + sk[0], lerp(1.385, 1.27, out) + sk[1], lerp(.5 - .1 * seg(u, 0, S - .15), 3.3 - .15 * seg(u, S, d), out), 0, lerp(1.375, 1.02, out), -.2, 48, lerp(.05 * seg(u, 0, S), -.015, out));
    const pose = { outfit: 'jail', brow: .8, look: .12 * Math.sin(u * 4), tilt: Math.sin(u * 3) * .025 }, grab = back(seg(u, S + .1, S + .28));
    if (k < .5) face.show({ ...pose, mouth: .3 * sm(seg(u, .1, .4)), eyes: { open: blink(u + .25), gx: lerp(.9, 0, sm(seg(u, .3, .48))) }, winkL: u > S - .32 && u < S - .1, hL: [-168, -350], hR: [168, -350] }, 0, 0, -.2, .97, { fill: .3 });
    else count.show({ ...pose, mood: 'smile', mouth: lerp(.1, .85, seg(u, D, D + .2)), winkL: u > D + .34 && u < D + .66, bob: -arc(seg(u, S, S + .2)) * 26, hatY: arc(seg(u, S, S + .26)) * 40, eyes: { open: u < S + .2 ? 1.2 : 1 }, hL: [lerp(-168, -236, grab), lerp(-340, -560, grab)], hR: [lerp(168, 236, grab), lerp(-340, -560, grab)] }, 0, 0, -.2, .97);
    puff(0, 14, u, S, 0, .02, 1.1, 1.2, .4, '#b8c0cc', { life: .7, alpha: .4 });
    return { fo: lerp(.66, 3.1, out), ap: .006, vig: .7, sat: 1.04, tint: [.99, 1, 1.03], n: (k > 0 && u < S + .05) || (drop > 0 && drop < .14) ? 7 : 1 };
  },

  // "And when he died,"
  hat({ u, t, d }) {
    const p = use('park'), land = eo(seg(u, .12, .5)), tilt = sm(seg(u, .62, .78));
    p.only(); mood({ at: [-3, 0, -8.5], from: [13, 6.5, 10], col: 0xffb574, i: 4.6, sky: 0xb0b4ff, amb: 1.25 }); drift(t, -2, -8);
    look(lerp(-.02, -.22, seg(u, 0, d)), .98, -8.47, -3.3, .78, -8.53, 42, 0);
    hatAlone.show({}, -3.12, .47, -8.27, .98, { tilt: Math.sin(t * 2) * .008 });
    bird.show({ flap: 1 - land + (land < 1 ? Math.abs(Math.sin(u * 34)) * .6 : 0), look: lerp(-.2, .9, tilt), bob: -arc(seg(u, .5, .64)) * 12, eyes: { gx: lerp(0, .9, tilt), gy: tilt * .3, lid: .1 } }, -3.12, lerp(1.62, .47, land), lerp(-9.45, -8.86, land), .86, { tilt: lerp(-.25, -.09 * tilt, land) });
    return { fo: 3, ap: .022, vig: .8 };
  },

  // "his death certificate listed his job as: apprentice salesman."
  certificate({ u, t, d, at, till }) {
    const p = use('typewriter'), L = p.lines, J = at(14, 9), A = at(14, 11) - .02, B = at(14, 12) - .02, E = till(14, 12), slam = d - .62, winks = slam - .5;
    mood({ at: [0, 0, -.2], from: [-3.4, 4.6, 5], col: 0xffdcae, i: 2.7, sky: 0xc4c8ff, ground: 0x7a5238, amb: 1, size: 3, fog: [0x3a2c28, 12, 60], bulbs: [[.9, 1.6, -2, 0xffb765, 3, 6], [-.9, .7, 1.2, 0xffd9a0, .5, 4]] });
    // when each letter lands: two warm-up lines, then the punchline in time with the voice
    const times = [L[0].say, L[1].say].map((s, i) => [...s].map((_, k) => [.05, .82][i] + k * [.034, .029][i]));
    times.push([...L[2].say].map((_, k) => k < 11 ? A + k * (till(14, 11) - A - .04) / 10 : B + .02 + (k - 11) * (E - B - .12) / 7));
    const n = times.map(a => a.filter(x => u >= x).length), row = u < .7 ? 0 : u < 1.46 ? 1 : 2;
    p.type(n);
    const feed = lerp(lerp(L[0].y, L[1].y, eo(seg(u, .66, .76))), L[2].y, eo(seg(u, 1.42, 1.54))); p.feed(feed);
    const m = n[row], a = times[row], last = m ? a[m - 1] : -9, gap = row === 2 ? .05 : .03, idle = u > E + .1 || m === 0;
    p.strike(row, Math.min(L[row].say.length - 1, m), idle ? 0 : seg(u, last - .02, last + gap));
    if (m < L[row].say.length && a[m] - u < .02) p.strike(row, m, .3 * (1 - (a[m] - u) / .02));
    if (row > 0 && m === 0) p.M.position.x = lerp(row === 1 ? .36 : .4, p.M.position.x, eo(seg(u, row === 1 ? .66 : 1.42, row === 1 ? .8 : 1.62)));
    const back2 = sm(seg(u, E + .12, winks)), push = sm(seg(u, 1.5, A)), tap = !idle && u - last < .045 ? .0035 : 0, sk = shake(u, slam, .035, .4);
    p.wink.visible = u > winks && u < d - .06; p.plain.visible = !p.wink.visible;
    const s = seg(u, slam - .09, slam); p.sold.visible = s > 0; p.sold.scale.setScalar(lerp(2.4, 1, s * s)); p.sold.position.z = lerp(.7, .012, s * s); p.sold.material.opacity = lerp(.3, 1, s);
    look(lerp(.1, 0, seg(u, 0, 1.5)) + sk[0], lerp(lerp(.22, .1, push), .42, back2) + sk[1] - tap, lerp(lerp(2.16, 1.98, push), 2.3, back2), 0, lerp(lerp(.09, .06, push), .24, back2) - tap, 0, 45, lerp(lerp(-.05, 0, push), .025, back2));
    return { fo: lerp(lerp(2.16, 2, push), 2.32, back2), ap: .014, vig: .7, n: (s > 0 && u < slam + .02) ? 6 : 1 };
  },
};
export default shots;
