// What if a cloud fell on your head? See eiffel-tower/shots.js for how shots work.
import '../../sets/meadow.js';
import * as T from 'three';
import { back, bounce, cl, cv, ei, eo, hash, lerp, seg, sm, std, tex } from '../../engine/kit.js';
import { Actor, look, mood, onReset, puff, scene, shake, use } from '../../engine/stage.js';
import { splash, spray, snow } from '../../engine/fx.js';
import { blob, cast, line } from '../../engine/rigs.js';
import { cloud, drop, duck, elephant } from '../../engine/creatures.js';
import { umbrella } from '../../engine/props.js';
import { put } from '../../engine/print.js';

const mia = new Actor(cast('mia')), joe = new Actor(cast('joe')), gran = new Actor(cast('gran')), INK = '#2a1526';
class Sky extends Actor { show(p, x, y, z, s, o = {}) { super.show(p, x, y, z, s, { fill: .1, ...o }); } } // white blooms: light it less
const puffy = new Sky(cloud, 2, { w: 1140, h: 900, ox: 570, oy: 790 }), bird = new Actor(duck, 3, { w: 560, h: 420, ox: 270, oy: 380 }), jumbo = new Actor(elephant, 2, { w: 900, h: 860, ox: 410, oy: 830 });
const drops = [...Array(5)].map(() => new Actor(drop, 2, { w: 440, h: 760, ox: 220, oy: 710 }));
const scale = new Actor((c, p) => { // a round dial, 0 to 500 tonnes
  blob(c, c => { c.moveTo(-190, 0); c.lineTo(-110, -330); c.lineTo(110, -330); c.lineTo(190, 0); c.closePath(); }, '#a8241e', 16); c.translate(0, -300);
  blob(c, c => c.arc(0, -330, 300, 0, 7), '#d8352a', 16); blob(c, c => c.arc(0, -330, 250, 0, 7), '#fffaf0', 10);
  for (let i = 0; i <= 20; i++) { const a = 2.36 + i / 20 * 4.71; line(c, i % 4 ? 6 : 13, INK, c => { c.moveTo(Math.cos(a) * 232, -330 + Math.sin(a) * 232); c.lineTo(Math.cos(a) * (i % 4 ? 212 : 196), -330 + Math.sin(a) * (i % 4 ? 212 : 196)); }); }
  put(c, String(p.n), 0, -180, 104, 'Cap', p.n > 400 ? '#d8352a' : INK, 330); put(c, 'TONNES', 0, -108, 42, 'Cap', INK, 300);
  c.save(); c.translate(0, -330); c.rotate(2.36 + p.k * 4.71); line(c, 20, INK, c => { c.moveTo(-40, 0); c.lineTo(190, 0); }); line(c, 9, '#ff5a3c', c => { c.moveTo(-30, 0); c.lineTo(184, 0); }); c.restore(); blob(c, c => c.arc(0, -330, 24, 0, 7), INK, 4);
}, 2, { w: 680, h: 980, ox: 340, oy: 960 });
const ruler = new Actor(c => {
  blob(c, c => c.roundRect(-70, -900, 140, 900, 8), '#ffd24a', 11);
  for (let i = 0; i <= 8; i++) { const y = -i * 104; line(c, 8, INK, c => { c.moveTo(-64, y); c.lineTo(i % 2 ? -16 : 10, y); }); if (i && i < 8) put(c, String(i), 38, y, 60, 'Cap', INK); } put(c, 'mm', 36, -52, 34, 'Cap', INK);
}, 2, { w: 180, h: 940, ox: 90, oy: 920 });
const tape = new Actor((c, p) => { // the balloon's width
  const w = 560 * p.k; line(c, 26, INK, c => { c.moveTo(-w, -60); c.lineTo(w, -60); c.moveTo(-w, -110); c.lineTo(-w, -10); c.moveTo(w, -110); c.lineTo(w, -10); }); line(c, 12, '#ffd24a', c => { c.moveTo(-w, -60); c.lineTo(w, -60); c.moveTo(-w, -106); c.lineTo(-w, -14); c.moveTo(w, -106); c.lineTo(w, -14); });
  if (p.k > .5) { blob(c, c => c.roundRect(-150, -118, 300, 116, 30), '#ffd24a', 12); put(c, '10 metres', 0, -58, 56, 'Cap', INK, 270); }
}, 1.5, { w: 1240, h: 180, ox: 620, oy: 150 });
const zed = new Actor((c, p) => { for (let i = 0; i < 3; i++) { const k = (p.t * .5 + i / 3) % 1; c.globalAlpha = 1; put(c, 'Z', 40 + k * 130 + Math.sin(k * 9) * 16, -k * 300 - 40, 50 + k * 70 * (k < .85 ? 1 : (1 - k) * 6), 'Cap', '#3b5fa8'); } }, 1, { w: 300, h: 460, ox: 60, oy: 430 });
// a crowd of elephants: one drawing, many copies
const herd = (() => {
  const e = cv(900, 860, c => { c.translate(410, 830); elephant(c, { eyes: { gx: .2 }, trunk: .1 }); }), t = tex(e), g = new T.PlaneGeometry(900 / 520, 860 / 520); g.translate(40 / 520, 400 / 520, 0);
  const m = new T.InstancedMesh(g, std({ map: t, alphaTest: .5, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .3 }), 100); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); onReset(() => { m.visible = false; }); return m;
})(), O = new T.Object3D();
// upward wind: thin white streaks
const gusts = (t, x, y, z, w = 2, h = 4) => snow((i, o) => { if (i > 60) return false; const k = (t * (.6 + hash(i) * .6) + hash(i + 3)) % 1; o.position.set(x + (hash(i + 1) - .5) * w, y + (k - .5) * h, z + (hash(i + 2) - .5) * w); o.scale.set(.35, 9 * Math.sin(k * 3.14), .35); });

const blink = t => (t * .55) % 1 > .95 ? .05 : 1, arc = x => Math.sin(cl(x) * Math.PI);
const DAY = { from: [-8, 15, 11], col: 0xfff3d2, i: 4.1, sky: 0xbfe0ff, ground: 0x8fae5a, amb: 1.6, fog: [0xdfeee6, 60, 260], size: 9 };
const day = o => mood({ ...DAY, ...o }), set = () => { const s = use('meadow'); s.reset(); return s; }, HIGH = 24;
const fall = (n, u, t0, x, y, z, w, h, o0 = 0) => (i, o) => { if (i >= n || u < t0) return false; const k = ((u - t0) * 2.1 + hash(i)) % 1; if ((u - t0) * 2.1 + hash(i) < hash(i) + .02) return false; o.position.set(x + (hash(i + 1) - .5) * w, y + h * (1 - k), z + (hash(i + 2) - .5) * w * .6); o.scale.set(.5, 1.5, .5); };

const shots = {
  // "What if a cloud fell on your head?"
  title({ u, t, d, at }) {
    set(); const F = at(0, 4) - .1, H = at(0, 7) - .02, k = ei(seg(u, F, H)), sq = u > H ? Math.exp(-(u - H) * 5) * Math.cos((u - H) * 17) * .34 : 0, hit = u >= H, sk = shake(u, H, .09, .6), up = 1 - sm(seg(u, .1, .5)) * .0;
    day(); look(.2 + sk[0], .72 + sk[1], 4.5 - .3 * u / d, 0, 1.18, 0, 50, .02);
    mia.show({ look: hit ? 0 : .1, eyes: { gy: hit ? 0 : -1, open: k > 0 ? 1.3 : 1, pupil: k > 0 ? .6 : 1 }, mood: k > 0 ? 'o' : 'smile', mouth: k > 0 ? .8 : .4, brow: .7, hR: k > 0 ? [150, -780] : [170, -230], hL: k > 0 ? [-150, -780] : [-170, -230], gL: 'open', gR: 'open', bob: hit ? 60 : 0, fL: hit ? [-120, 0, 0] : undefined, fR: hit ? [120, 0, 0] : undefined }, 0, 0, 0, 1);
    puffy.show({ look: 0, puff: t * 2, sq: -sq + .1 * (k > 0 && !hit ? 1 : 0), eyes: hit ? { gy: .9, open: 1.15 } : { gy: lerp(1, 1, k), open: blink(u) }, mood: hit ? 'wavy' : k > 0 ? 'o' : 'smile', mouth: k > 0 ? .5 : .4, worry: hit ? 1 : 0, brow: .4, bob: Math.sin(t * 2) * 8 * (1 - k) }, 0, lerp(1.72, .36, k), .25, .98);
    puff(0, 26, u, H, 0, .1, .4, 1.5, .55, '#ffffff', { life: 1, alpha: .8 }); return { fo: 4.4, ap: .005, n: k > 0 && !hit ? 4 : 1 };
  },
  // "It looks like a pillow."
  pillow({ u, t, d }) {
    set(); day({ at: [0, HIGH, 0] }); look(.1, HIGH + .75, 3.6 - .2 * u / d, 0, HIGH + .45, 0, 50, .02 * Math.sin(t));
    puffy.show({ puff: t * 2, look: 0, eyes: { open: .06 }, mood: 'smile', mouth: .15, bob: Math.sin(t * 2.5) * 10, sq: Math.sin(t * 2.5) * .02 }, 0, HIGH - .1, 0, .98);
    mia.show({ eyes: { open: .05 }, mood: 'smile', mouth: .2, hL: [-150, -260], hR: [160, -250], bob: Math.sin(t * 2.5) * 6 }, .72, HIGH + .86 - Math.sin(t * 2.5) * .02, .5, .86, { tilt: 1.5 }); zed.show({ t }, -.62, HIGH + 1.35, .2, .8); return { fo: 3.5, ap: .008 };
  },
  // "But a small one weighs about 500 tonnes."
  tonnes({ u, t, d, at }) {
    set(); day(); const L = .3, N0 = at(1, 11), H = at(1, 12), k = eo(seg(u, L, H)), land = seg(u, 0, L), wob = u > L ? Math.exp(-(u - L) * 4) * Math.sin(u * 28) * .1 : 0, crush = back(seg(u, H, H + .18)), sk = shake(u, H, .06, .5);
    look(.1 + sk[0], 1.25 + sk[1], 5.0 - .3 * u / d, 0, 1.28, 0, 50, -.015); const top = 1.36 - crush * .2;
    scale.show({ k: k + (k < 1 ? Math.sin(u * 40) * .02 : 0), n: Math.round(k * 500) }, 0, 0 - crush * .16, .28, .8); puffy.show({ puff: t * 2, sq: wob - crush * .04, look: 0, eyes: { gy: crush > .5 ? .2 : 1, gx: crush > .5 ? -.9 : 0, open: 1.1 }, mood: crush > .5 ? 'wavy' : 'o', mouth: .3, worry: crush, brow: .5 }, 0, lerp(2.8, top, ei(land)), 0, .84);
    joe.show({ look: .4, hR: [170, -250], hL: [-160, -240], mood: 'o', mouth: crush, brow: crush, eyes: { gx: .5, gy: .1, open: 1 + crush * .25 } }, -.85, 0, -.9, .95); puff(0, 14, u, H, 0, 0, .5, 1.2, .35, '#f4efdc', { life: .8 }); return { fo: 4.4, ap: .006, n: land < 1 ? 3 : 1 };
  },
  // "That's roughly a hundred elephants."
  elephants({ u, t, d, at }) {
    const s = set(), H = at(2, 3) - .05, k = eo(seg(u, .55, 1.45)), sk = shake(u, H, .04, .8); day({ at: [0, 0, -5], size: 14 }); look(.2 + sk[0], lerp(1.0, 5.6, k) + sk[1], lerp(3.4, 8.6, k), 0, lerp(.75, 1.7, k), lerp(0, -4.5, k), 50, 0);
    jumbo.show({ trunk: back(seg(u, .1, .4)) * (.6 + .4 * Math.sin(u * 6)), tail: Math.sin(u * 9), look: 0, mouth: .7, eyes: { open: blink(u) }, tilt: Math.sin(u * 7) * .015 }, -.05, 0, .3, .98);
    herd.visible = true; for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, z = -1.0 - r * 1.35, y0 = u - H + .1 - hash(i) * .5, p = seg(y0, 0, .22); O.position.set((c - 4.5) * 1.35 + (r % 2 ? .4 : 0), p <= 0 ? -60 : lerp(5, 0, ei(p)) + (p >= 1 ? arc(seg(y0, .22, .4)) * .18 : 0), z); O.rotation.set(0, 0, p >= 1 ? Math.sin(u * 8 + i) * .03 : .2); O.scale.set((i % 3 ? 1 : -1) * .95, .95, .95); O.updateMatrix(); herd.setMatrixAt(i, O.matrix); } herd.instanceMatrix.needsUpdate = true;
    puff(0, 40, u, H + .15, 0, 0, -4, 5, .7, '#e8efc8', { life: 1 }); puffy.show({ puff: t * 2, look: 0, worry: 1, mood: 'wavy', eyes: { gy: 1 }, bob: Math.sin(t * 2) * 14 }, 0, 4.4, -7, 2.1, { fill: .4 }); return { fo: lerp(3.3, 9, k), ap: .004, n: k > 0 && k < 1 ? 3 : 1 };
  },
  // "So why doesn't it fall?"
  why({ u, t, d, at }) {
    set(); day(); const Q = at(3, 4) - .1, s = back(seg(u, Q, Q + .22)); look(.4, .7, 4.4 - .3 * u / d, 0, 1.3, 0, 50, .04);
    joe.show({ look: .1, lean: -14, eyes: { gy: -1, open: 1.05 }, mood: 'flat', brow: .5, hR: [lerp(120, 250, s), lerp(-600, -560, s)], hL: [lerp(-170, -250, s), lerp(-240, -560, s)], gL: 'open', gR: 'open', tilt: Math.sin(u * 4) * .03 }, -.42, 0, 0, 1); mia.show({ look: -.1, eyes: { gy: -1, open: blink(u + 1) }, mood: 'flat', brow: -.3, hL: [lerp(-150, -80, seg(u, .1, .3)), -520], hR: [150, -300] }, .5, 0, -.15, .98);
    puffy.show({ puff: t * 2, look: 0, eyes: { gy: .9, gx: s > .4 ? .4 : 0 }, brow: s, mood: s > .4 ? 'wavy' : 'smile', tilt: s * .09, bob: Math.sin(t * 2) * 10 }, .05, 1.72, -.3, .86); return { fo: 4.2, ap: .005 };
  },
  // "It does. Very, very slowly."   the cloud is terrified, the duck is not
  slowly({ u, t, d, at }) {
    set(); day({ at: [0, HIGH, 0] }); const D = at(3, 6), V = at(3, 9) - .1, turn = sm(seg(u, V, V + .2)), sc = back(seg(u, D, D + .2)); look(.1, HIGH + .5, 4.0, 0, HIGH + .5 - u * .012, 0, 50, 0);
    puffy.show({ puff: t * 4, look: Math.sin(u * 14) * .12 * sc, eyes: { gy: .9, open: 1 + sc * .35, pupil: lerp(1, .45, sc) }, mood: 'o', mouth: sc, brow: sc, worry: sc, tilt: Math.sin(u * 38) * .012 * sc }, -.06, HIGH + .35 - u * .02, 0, 1);
    bird.show({ look: lerp(-.7, .15, turn), eyes: { gx: lerp(-.9, 0, turn), gy: lerp(-.4, 0, turn), lid: .3 + turn * .25, open: blink(u) }, flap: .25 + Math.sin(t * 24) * .55, swim: 1, bob: Math.sin(t * 5) * 10 }, .42, HIGH - .22, .55, .8); return { fo: 3.8, ap: .01 };
  },
  // "A cloud is just tiny drops of water,"
  drops({ u, t, d, at }) {
    set(); const z = eo(seg(u, 0, .55)), T1 = at(4, 4); day({ at: [0, HIGH, 0], fog: [0xe4effa, 2.5, 14] }); look(.05, HIGH + .55, lerp(4.4, 2.5, z), 0, HIGH + .5, 0, 48, 0);
    if (u < .34) puffy.show({ puff: t * 2, eyes: { gy: .3, open: 1.2 }, mood: 'o', mouth: .4, brow: .8 }, 0, HIGH + .1, .6 + z * .4, 1 + z * .7); puff(0, 40, u, .3, 0, HIGH + .4, 1, 1.6, .9, '#ffffff', { life: .7, alpha: .9 });
    if (u > .3) drops.forEach((a, i) => { const w = i === 0 ? sm(seg(u, T1, T1 + .15)) * (1 - sm(seg(u, d - .3, d))) : 0; a.show({ look: [0, .7, -.7, .8, -.8][i], eyes: { gx: [0, .6, -.6, .5, -.5][i], open: blink(u + i * .37) }, mood: 'smile', mouth: .3 + w * .5, brow: .5, bob: Math.sin(t * 3 + i * 2) * 26, tilt: Math.sin(t * 2.2 + i) * .1 }, [0, -.44, .46, -.34, .36][i], HIGH + [.12, .5, .56, -.14, -.16][i], [.2, -.3, -.4, .1, 0][i], [.92, .66, .6, .55, .58][i]); });
    splash((i, o) => { if (u < .3) return false; o.position.set((hash(i) - .5) * 7, HIGH + (hash(i + 1) - .5) * 7 + Math.sin(t * 2 + i) * .08, -1 - hash(i + 2) * 6); o.scale.setScalar(1 + hash(i + 3) * 1.4); }); return { fo: 2.4, ap: .012 };
  },
  // "so small that rising air holds them up."
  rising({ u, t, d, at }) {
    set(); const R = at(4, 11) - .05, lift = back(seg(u, R, R + .35)); day({ at: [0, HIGH, 0], fog: [0xe4effa, 3, 18] }); look(.05, HIGH + .4, 3.6, 0, HIGH + .8, 0, 50, 0);
    drops.forEach((a, i) => { const s = [.8, .62, .6, .5, .5][i]; a.show({ chute: 1, look: Math.sin(t * 1.5 + i) * .4, eyes: { gy: lift > .3 ? .2 : .9, open: 1.1 }, mood: lift > .3 ? 'smile' : 'o', mouth: .3 + lift * .5, brow: .6, worry: 1 - cl(lift) }, [0, -.5, .5, -.36, .4][i] + Math.sin(t * 1.4 + i) * .03, HIGH + [.42, 1.1, 1.25, .0, .1][i] - .22 * (1 - lift) + Math.sin(t * 2.6 + i * 1.9) * .05, [.3, -.4, -.5, .1, 0][i], s, { tilt: Math.sin(t * 2 + i * 2) * .12 }); });
    gusts(t, 0, HIGH + .5, -.4, 3, 5); return { fo: 3.4, ap: .008 };
  },
  // "Now drop them all, in one go."
  go({ u, t, d, at }) {
    set(); const G = at(5, 6) - .06, k = u - G, gulp = arc(seg(u, .35, .65)); day(); look(.15, .75, 4.6 - .2 * u / d, 0, 1.24, 0, 50, 0); const s = cl(1 - k / .16);
    if (k < .16) puffy.show({ puff: t * 3, dark: .4, sq: k < 0 ? -gulp * .1 - .12 * seg(u, G - .35, G) : .3, look: 0, eyes: { gy: .6, open: 1.2, pupil: .7 }, mood: k < -.1 ? 'wavy' : 'o', mouth: .7, worry: 1, tilt: Math.sin(u * 50) * .015 * seg(u, .5, G) }, 0, 1.68, 0, .94 * (k < 0 ? 1 : .3 + s * .7)); puff(0, 44, u, G, 0, 2.2, .2, 1.3, .8, '#ffffff', { life: .6, alpha: .9 });
    [[mia, -.38, 0], [joe, .42, -.2]].forEach(([a, x, z], i) => a.show({ look: 0, eyes: k > 0 ? { open: .05 } : { gy: -1, open: 1.15 }, mood: k > 0 ? 'teeth' : 'o', mouth: .4, brow: .8, worry: 1, hL: k > .05 ? [-90, -760] : [-160, -240], hR: k > .05 ? [90, -760] : [160, -240], gL: 'open', gR: 'open', bob: k > 0 ? 34 : 0 }, x, 0, z, .97));
    splash((i, o) => { const q = k - hash(i) * .12; if (q < 0) return false; const y = 2.2 + (hash(i + 5) - .3) * .8 - 6 * q * q * .9 - q * 1.5; if (y < 0) return false; o.position.set((hash(i + 1) - .5) * 2.4, y, (hash(i + 2) - .5) * 1.4 + .3); o.scale.set(.7, 2.4, .7); }); return { fo: 4.4, ap: .005, n: k > -.02 ? 4 : 1 };
  },
  // "Spread out under the cloud, it's a puddle half a millimetre deep."
  puddle({ u, t, d, at }) {
    const s = set(), P = at(6, 7) - .1, M = at(6, 8) - .1, z = sm(seg(u, P, P + .6)), turn = sm(seg(u, at(6, 11), at(6, 11) + .2)); day(); s.puddle.visible = true; s.puddle.scale.set(...(q => [q, q * .62, 1])(.3 + eo(seg(u, 0, 1)) * 1.5)); s.flowers.visible = false; s.blades.visible = true;
    look(lerp(1.0, .28, z), lerp(1.5, .3, z), lerp(2.6, 1.9, z), 0, lerp(.1, .16, z), 0, 46, 0); ruler.show({}, .24, -.028 + (1 - back(seg(u, M, M + .25))) * 1.4, .12, .4);
    bird.show({ look: lerp(.7, .1, turn), nod: lerp(.28, 0, turn), eyes: { gx: lerp(.8, 0, turn), gy: lerp(.8, 0, turn), lid: turn * .5 }, sL: arc(seg(u, .3, .5)), sR: arc(seg(u, .6, .8)) }, -.24, .012, .1, .8); splash((i, o) => i < 40 && spray(o, i, u, i % 2 ? .4 : .7, -.2, .03, .2, .35, .5)); return { fo: lerp(2.9, 1.75, z), ap: .012 };
  },
  // "You'd barely get wet."
  wet({ u, t, d, at }) {
    const s = set(), W = at(7, 3) - .02, plip = seg(u, W - .28, W), hit = u > W; day(); s.puddle.visible = true; s.puddle.scale.set(1.7, 1.1, 1); look(.05, 1.32, 2.7 - .1 * u, -.02, 1.18, 0, 48, .02);
    mia.show({ look: 0, eyes: hit ? { gx: -.35, gy: .45, open: 1.1 } : { gy: -.6, open: blink(u) }, mood: hit ? 'flat' : 'smile', brow: hit ? -.2 : .5, tilt: hit ? .05 : 0, hR: [back(seg(u, .05, .3)) * 60 + 90, -420], propR: umbrella('#d8352a', back(seg(u, .05, .3)) * (1 - .6 * sm(seg(u, W + .1, W + .35)))), hL: [-190, hit ? -470 : -260], gL: 'open' }, -.06, 0, 0, 1);
    splash((i, o) => { if (i === 0 && !hit) { o.position.set(-.05, lerp(2.4, 1.32, ei(plip)), .5); o.scale.set(.9, 1.7, .9); return; } return i < 14 && spray(o, i, u, W, -.05, 1.32, .5, .3, .35); }); return { fo: 2.6, ap: .012 };
  },
  // "But squeeze it into one big water balloon, and it's ten metres wide."
  squeeze({ u, t, d, at }) {
    const s = set(), B = at(8, 6) - .15, M = at(8, 10) - .1, k = seg(u, .1, B), g = back(seg(u, B, B + .45)), pull = sm(seg(u, B - .1, B + .5)); day({ at: [0, 1, 0], size: 13 }); look(.3, lerp(1, 1.1, pull), lerp(4.6, 12.6, pull) - .3 * u / d, 0, lerp(1.55, 3.7, pull), 0, lerp(50, 52, pull), 0);
    if (u < B) { puffy.show({ puff: t * 5, dark: k * .8, sq: Math.sin(u * 24) * .08 * k, look: 0, eyes: { open: lerp(1, .05, seg(u, .2, .4)) }, mood: 'teeth', mouth: .5, brow: -1, tilt: Math.sin(u * 40) * .03 * k }, 0, 1.5 + k * .2, 0, .95 * (1 - k * .35)); splash((i, o) => { if (i > 90) return false; const q = (u * 2.2 + hash(i)) % 1, a = hash(i + 1) * 6.28, r = (1 - q) * 1.6 + .2; o.position.set(Math.cos(a) * r, 2.0 + Math.sin(a) * r * .8, .3); o.scale.setScalar(.8); }); }
    else s.bag(0, 5.1 + Math.sin(t * 2) * .06, 0, 3.2 * g, t, 1 + 2 * Math.exp(-(u - B) * 3)); if (u > M) tape.show({ k: back(seg(u, M, M + .3)) }, 0, 5.0, 3.6, 2.02, { noShadow: true });
    mia.show({ look: .1, eyes: { gy: -1, open: 1.2 }, mood: 'o', mouth: .6 * pull, brow: .8 }, -.5, 0, .2, 1); joe.show({ look: -.1, eyes: { gy: -1, open: 1.2 }, mood: 'o', mouth: .8 * pull, brow: 1, hR: [150, -240], hL: [-150, lerp(-240, -640, pull)] }, .5, 0, 0, 1); return { fo: lerp(4.5, 11, pull), ap: .004, n: u > B && u < B + .3 ? 3 : 1 };
  },
  // "And it's above you."  ...splat
  above({ u, t, d, at }) {
    const s = set(), Y = at(8, 16) - .05, F = Y + .42, H = F + .32, k = ei(seg(u, F, H)), hit = u - H, sk = shake(u, H, .2, .7); day({ at: [0, 0, 0], size: 8, i: lerp(2.6, 1.6, seg(u, 0, F)), amb: 1.25 }); if (hit > 0) day();
    look(.2 + sk[0], .5 + sk[1], 4.7, 0, 1.45, 0, 54, .02); const um = back(seg(u, Y + .02, Y + .2)), low = hit > 0;
    if (!low) { s.bag(0, lerp(5.0, 2.7, k), -.2, 2.35, t, 1.4); mia.show({ look: 0, eyes: { gy: -1, open: 1.3, pupil: .5 }, mood: 'teeth', mouth: .5, brow: 1, worry: 1, hL: [-140, -240], hR: [150, -300] }, -.4, 0, 0, .97); joe.show({ look: 0, eyes: um > .5 ? { gx: -.1, gy: 0, open: 1.2, pupil: .6 } : { gy: -1, open: 1.3, pupil: .5 }, mood: um > .5 ? 'wavy' : 'o', mouth: .6, brow: 1, worry: 1, hR: [70, -470], propR: um > .05 && umbrella('#ff8fb0', um * .5), hL: [-160, -250] }, .42, 0, -.1, .97); }
    else { s.mudpatch.visible = s.puddle.visible = true; s.puddle.scale.set(...(q => [q, q, 1])(1 + eo(seg(hit, 0, .4)) * 4)); s.flowers.visible = false; puff(0, 90, u, H, 0, .3, .6, 2.4, 1.5, '#dff4ff', { life: .85, alpha: .95, rise: 1.4 }); }
    splash((i, o) => spray(o, i, u, H - .02, 0, .3, .5, 2.6, 1.2) !== false ? (o.scale.multiplyScalar(2.1), undefined) : false); return { fo: 4.4, ap: .004, n: (k > 0 && !low) || (low && hit < .2) ? 4 : 1 };
  },
  // "So next time someone says you're light as a cloud,"
  light({ u, t, d, at }) {
    const s = set(), J = at(9, 6), L = at(9, 9), h = back(seg(u, .3, .6)); day(); s.puddle.visible = true; s.puddle.scale.set(2.4, 1.6, 1); s.flowers.visible = false; look(.15, 1.05, 4.2 - .3 * u / d, 0, 1.06, 0, 50, -.01); const flap = Math.abs(Math.sin(u * 9));
    joe.show({ look: .7, eyes: { gx: .8, open: blink(u) }, winkL: u > L, mood: 'smile', mouth: .25 + flap * .55, brow: .7, lean: 18, hR: [lerp(170, 235, h), lerp(-250, -520 - Math.sin(u * 5) * 40, h)], gR: 'open', hL: [-150, -300] }, -.52, .01, 0, 1); mia.show({ look: -.6, eyes: { gx: -.8, lid: seg(u, J, L) * .45, open: 1 }, mood: 'flat', brow: -sm(seg(u, J, L)) * .8, hL: [-100, -330], hR: [150, -300] }, .52, .01, -.1, 1);
    splash((i, o) => { if (i > 24) return false; const k = (u * 1.3 + hash(i)) % 1; o.position.set((i % 2 ? .52 : -.52) + (hash(i + 1) - .5) * .55, .95 - k * k * .95 + (hash(i + 2) - .5) * .3, .3); o.scale.set(.5, 1, .5); if (o.position.y < 0) return false; });
    puffy.show({ puff: t * 2, look: -.2, eyes: { gy: .7, gx: -.3, lid: seg(u, J, L) * .5 }, mood: 'flat', brow: -sm(seg(u, J, L)), bob: Math.sin(t * 2) * 10 }, .1, 2.0, -1.6, .85); return { fo: 4, ap: .006 };
  },
  // "be offended."  and the cloud drops in
  offended({ u, t, d, at }) {
    const s = set(), O1 = at(9, 11) - .05, F = 1.02, H = F + .26, k = ei(seg(u, F, H)), hit = u >= H, sk = shake(u, H, .1, .6), sq = hit ? Math.exp(-(u - H) * 5) * Math.cos((u - H) * 17) * .34 : 0, g = back(seg(u, O1, O1 + .18)); day(); s.puddle.visible = true; s.puddle.scale.set(2.4, 1.6, 1); s.flowers.visible = false;
    look(.1 + sk[0], .95 + sk[1], 4.5 - .12 * u, 0, 1.18, 0, 50, 0); const nod = arc(seg(u, H + .45, H + .75));
    joe.show({ look: hit ? 0 : lerp(.7, .1, sm(seg(u, F - .25, F))), eyes: u > F - .2 ? { gy: -1, open: 1.3, pupil: .5 } : { gx: .8, open: 1.1 }, mood: u > .5 ? 'teeth' : 'smile', mouth: .5, brow: .8, worry: 1, hL: [-190, -430], hR: [190, -430], gL: 'open', gR: 'open', bob: hit ? 70 : 0, fL: hit ? [-120, 0, 0] : undefined, fR: hit ? [120, 0, 0] : undefined }, -.42, .01, 0, 1);
    mia.show({ look: hit ? -.3 : -.6, eyes: { gx: hit ? 0 : -.8, lid: hit ? .3 : .4, open: blink(u) }, mood: hit ? 'smile' : 'flat', mouth: hit ? .3 : 0, brow: lerp(-.3, -1, g) + (hit ? 1.2 : 0), hL: [70, -300], hR: [-70, -330] }, .62, .01, -.1, 1);
    puffy.show({ puff: t * 2, dark: .3 * g, look: -.2 * (1 - k), sq: -sq + (k > 0 && !hit ? .1 : 0), eyes: { gy: hit ? 0 : .8, gx: hit ? .5 : -.3, lid: hit ? .25 : .3 }, mood: hit ? 'smile' : 'flat', mouth: .3, brow: hit ? .4 : -1, tilt: -nod * .05 }, lerp(-.2, -.36, k), lerp(1.84, .38, k), .3, .8); puff(0, 26, u, H, -.4, .1, .4, 1.3, .5, '#ffffff', { life: 1, alpha: .8 }); splash((i, o) => i < 60 && spray(o, i, u, H, -.4, .05, .4, 1.2, .8)); return { fo: 4.3, ap: .005, n: k > 0 && !hit ? 4 : 1 };
  },
};
export default shots;
