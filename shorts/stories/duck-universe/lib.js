// The cast, their poses, and shortcuts shared by every chapter of What If a Duck Ran the Universe?
import * as T from 'three';
import '../../sets/universe.js';
import '../../sets/meadow.js';
import '../../sets/court.js';
import '../../sets/space.js';
import { LX, moonMap } from '../../sets/universe.js';
import { back, bounce, cl, ei, eo, hash, lerp, rr, reseed, rnd, seg, sm, std, tex, cv, glow } from '../../engine/kit.js';
import { Actor, look, mood, onReset, puff, scene, shake, use } from '../../engine/stage.js';
import { flakes, snow, splash, spray } from '../../engine/fx.js';
import { CAST, blob, cast, eye, line, mouth, person, shade } from '../../engine/rigs.js';
import { cloud, dog, duck, elephant, fish, sun } from '../../engine/creatures.js';
import { mug as mugProp } from '../../engine/props.js';
import { put } from '../../engine/print.js';
export { Actor, CAST, LX, T, back, blob, bounce, cast, cl, ei, eo, eye, flakes, hash, lerp, line, look, mood, mouth, mugProp, person, puff, put, scene, seg, shake, sm, snow, splash, spray, use, std, tex, cv, glow };
export const INK = '#2a1526', arc = x => Math.sin(cl(x) * Math.PI), blink = t => (t * .55) % 1 > .95 ? .05 : 1;

// ---------- timing: chapters name their moments in film.txt; m('off') is when that word starts, on('off', .2) runs 0..1 from there
const story = new URLSearchParams(location.search).get('story'), marks = await (await fetch(`/stories/${story}/marks.json`)).json();
export const film = shots => Object.fromEntries(Object.entries(shots).map(([id, f]) => [id, k => {
  const m = n => { if (!marks[n]) throw new Error(`no mark <${n}> for shot ${id}`); return k.at(...marks[n]); };
  return f({ ...k, m, on: (n, l = .2, off = 0) => sm(seg(k.u, m(n) + off, m(n) + off + l)), pop: (n, off = 0) => k.u < m(n) + off ? 0 : back(seg(k.u, m(n) + off, m(n) + off + .22)), q: k.u / k.d });
}]));

// ---------- people. show(joe, x, y, z, {...pose, ...face}, size, options)
const P = n => { const a = new Actor(cast(n)); a.S = CAST[n]; return a; };
export const mia = P('mia'), joe = P('joe'), joe2 = P('joe'), vest = P('vest'), gran = P('gran'), chef = P('chef'), strong = P('strong'), prof = P('specs'), dandy = P('dandy');
export const show = (a, x, y, z, p, s = 1, o) => a.show(p, x, y, z, s, o);
export const pose = (a, n, q = 0, k = 1) => {
  const S = a.S, L = S.leg, sh = -(L + S.bh), w = S.bw, r = L / 290;
  switch (n) {
    case 'walk': return { fL: [Math.sin(q) * 95 * k * r - 14, -Math.max(0, Math.cos(q)) * 50 * k, 0], fR: [-Math.sin(q) * 95 * k * r + 14, -Math.max(0, -Math.cos(q)) * 50 * k, 0], hL: [-w - 40 - Math.sin(q) * 50, -L + Math.sin(q) * 20], hR: [w + 40 - Math.sin(q) * 50, -L - Math.sin(q) * 20], bob: Math.abs(Math.sin(q)) * 14 };
    case 'run': return { fL: [Math.sin(q) * 130 * r - 20, -30 - Math.max(0, Math.cos(q)) * 100, 0], fR: [-Math.sin(q) * 130 * r + 20, -30 - Math.max(0, -Math.cos(q)) * 100, 0], hL: [-w - 50 - Math.sin(q) * 60, sh + 110 + Math.sin(q) * 60], hR: [w + 50 - Math.sin(q) * 60, sh + 110 - Math.sin(q) * 60], lean: 30 };
    case 'up': return { hL: [-w - 80, sh - 190 + Math.sin(q) * 25], hR: [w + 80, sh - 190 - Math.sin(q) * 25], gL: 'open', gR: 'open' };
    case 'fly': return { hL: [-w - 130, sh - 60 + Math.sin(q) * 60], hR: [w + 130, sh - 60 - Math.sin(q) * 60], gL: 'open', gR: 'open', fL: [-130, -50 + Math.sin(q) * 30, -.4], fR: [130, -70 - Math.sin(q) * 30, .4] };
    case 'shrug': return { hL: [-w - 110, sh + 90], hR: [w + 110, sh + 90], gL: 'open', gR: 'open' };
    case 'ears': return { hL: [-S.hw - 34, sh - 90], hR: [S.hw + 34, sh - 90], bL: -1, bR: 1 };
    case 'head': return { hL: [-S.hw * .9, sh - S.hh * .75], hR: [S.hw * .9, sh - S.hh * .75], bL: -1, bR: 1 };
    case 'point': return { hR: [w + 150, sh + 30 + q], gR: 'point' };
    case 'pointL': return { hL: [-w - 150, sh + 30 + q], gL: 'point' };
    case 'hug': return { hL: [w * .5, sh + 130], hR: [-w * .5, sh + 150] };
    case 'heavy': return { hL: [-w - 26, -L * .42], hR: [w + 26, -L * .42], bob: L * .16 * k, fL: [-S.bb, 0, 0], fR: [S.bb, 0, 0] };
    case 'sit': return { bob: L * .72, fL: [-90, 0, -.3], fR: [100, 0, .2], hL: [-w - 60, -40], hR: [w + 60, -40] };
    case 'wave': return { hR: [w + 110, sh - 150 + Math.sin(q) * 40], gR: 'open' };
  }
  return {};
};
const E = (x, o = {}) => ({ eyes: { gx: x.gx || 0, gy: x.gy || 0, open: x.t !== undefined ? blink(x.t) : 1, ...o } });
export const face = (n, x = {}) => ({
  ok: { mood: 'smile', mouth: .1, brow: .3, ...E(x) }, happy: { mood: 'smile', mouth: .8, brow: .6, ...E(x) }, joy: { mood: 'smile', mouth: 1, brow: .8, eyes: { open: .05 } },
  shock: { mood: 'o', mouth: .8, brow: 1, ...E(x, { open: 1.3, pupil: .6 }) }, scared: { mood: 'teeth', brow: 1, worry: 1, ...E(x, { open: 1.3, pupil: .5 }) }, flat: { mood: 'flat', brow: .1, ...E(x, { lid: .3 }) },
  tired: { mood: 'wavy', brow: .2, worry: 1, ...E(x, { lid: .52 }) }, worry: { mood: 'wavy', brow: .7, worry: 1, ...E(x) }, sleep: { mood: 'smile', mouth: 0, eyes: { open: .05 } }, dizzy: { mood: 'wavy', brow: .5, worry: .5, ...E(x, { pupil: .45, open: 1.2 }) },
}[n]);

// ---------- the duck, the other animals, and things drawn on cards
export const bird = new Actor(duck, 3, { w: 560, h: 420, ox: 270, oy: 380 }), birds = [1, 2, 3].map(() => new Actor(duck, 1.5, { w: 560, h: 420, ox: 270, oy: 380 })), rex = new Actor(dog, 2, { w: 700, h: 560, ox: 320, oy: 520 }), ele = new Actor(elephant, 1.5, { w: 1000, h: 760, ox: 460, oy: 720 }), ele2 = new Actor(elephant, 1.5, { w: 1000, h: 760, ox: 460, oy: 720 });
export const D = (n, t = 0) => ({ flat: { eyes: { lid: .42, open: blink(t) } }, smug: { eyes: { lid: .5, low: .2, open: blink(t) } }, wow: { eyes: { open: 1.3, pupil: .7 } }, scared: { eyes: { open: 1.35, pupil: .4 }, beak: .8 }, asleep: { eyes: { open: .05 } } })[n];
export const star = new Actor(sun, 2, { w: 1160, h: 1160, ox: 580, oy: 580 }), fishy = new Actor(fish, 2, { w: 320, h: 260, ox: 160, oy: 200 });
const card = (f, w, h, ox = w / 2, oy = h - 30, r = 2) => new Actor(f, r, { w, h, ox, oy });
// a label: {text, bg, col, k}
const tagDraw = (c, p) => { const n = [].concat(p.text), px = p.px || 130; c.save(); c.scale(p.k ?? 1, p.k ?? 1); c.rotate(p.rot || 0); c.font = `${px}px Cap`; const W = Math.max(...n.map(s => c.measureText(s).width)), w = W + 90, f = Math.min(1, 1180 / w), h = n.length * px * 1.08 + 50; c.scale(f, f); blob(c, c => c.roundRect(-w / 2, -h, w, h, 34), p.bg || '#fff8e6', 14); n.forEach((s, i) => put(c, s, 0, -h + 25 + px * (.6 + i * 1.08), px, 'Cap', p.col || INK)); c.restore(); };
export const tags = [0, 1, 2, 3, 4].map(() => card(tagDraw, 1300, 560, 650, 530, 1.5)), tag = (i, k, x, y, z, text, o = {}) => k > .02 && tags[i].show({ k, text, ...o }, x, y, z, (o.s || .5) * 2.1, { fill: .55, noShadow: true });
const arrowDraw = (c, p) => { c.save(); c.scale(p.dir || 1, 1); blob(c, c => { c.moveTo(-420, -190); c.lineTo(160, -190); c.lineTo(160, -290); c.lineTo(420, -120); c.lineTo(160, 50); c.lineTo(160, -50); c.lineTo(-420, -50); c.closePath(); }, p.bg || '#ff8a4c', 15); c.scale(p.dir || 1, 1); put(c, p.text, (p.dir || 1) * -60, -116, 92, 'Cap', '#fff8e6', 640); c.restore(); };
export const arrows = [0, 1].map(() => card(arrowDraw, 900, 400, 450, 320, 1.5));
export const shoeCard = card((c, p) => { // one big trainer with a bow that comes undone (p.undo)
  const k = p.undo || 0; blob(c, c => { c.moveTo(-210, -330); c.bezierCurveTo(-150, -350, -90, -345, -50, -330); c.bezierCurveTo(0, -210, 110, -190, 250, -150); c.quadraticCurveTo(330, -110, 310, -30); c.lineTo(-220, -30); c.quadraticCurveTo(-250, -190, -210, -330); c.closePath(); }, '#e0402e', 18); blob(c, c => c.roundRect(-245, -62, 580, 60, 26), '#fff8e6', 16); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(-170, -80); c.lineTo(-70, -80); c.lineTo(20, -170); c.lineTo(-30, -190); c.fill();
  for (let i = 0; i < 4; i++) { const x = -40 + i * 46, y = -290 + i * 34; for (const [w, q] of [[30, INK], [16, '#fffdf4']]) line(c, w, q, c => { c.moveTo(x - 30, y + 26); c.lineTo(x + 34 + k * 20, y - 12 + k * 26); }); }
  const s = (1 - k); for (const [w, q] of [[34, INK], [18, '#fffdf4']]) line(c, w, q, c => { for (const d of [-1, 1]) { c.moveTo(-40, -315); if (s > .02) c.bezierCurveTo(-40 + d * 190 * s, -470 * s - 315 * k, -40 + d * 230 * s, -300, -40, -315); c.moveTo(-40, -315); c.quadraticCurveTo(-40 + d * (70 + k * 60), -290, -40 + d * (90 + k * 100), -215 + k * 170); } }); blob(c, c => c.ellipse(-40, -315, 24 * s + .1, 20 * s + .1, 0, 0, 7), '#fffdf4', s > .1 ? 9 : 0);
}, 800, 560, 360, 530);
export const tortoise = card((c, p) => { const w = p.walk || 0; for (const [x, k] of [[-90, 0], [70, 2], [-40, 3], [110, 5]]) { const a = Math.sin(w + k) * 18; blob(c, c => c.roundRect(x + a - 24, -62, 48, 62, 18), '#9ab85a', 10); } blob(c, c => { c.moveTo(120, -90); c.quadraticCurveTo(170, -190, 240, -170); c.quadraticCurveTo(290, -140, 250, -100); c.quadraticCurveTo(190, -70, 130, -50); c.closePath(); }, '#9ab85a', 11); blob(c, c => { c.moveTo(-170, -56); c.bezierCurveTo(-170, -270, 150, -270, 160, -56); c.closePath(); }, '#8a6a3a', 13); for (const [x, y, r] of [[-70, -120, 34], [10, -160, 38], [84, -110, 32]]) blob(c, c => { for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r * .8); c.closePath(); }, '#c99a4c', 8); eye(c, 228, -146, p.eyes || {}, .6, '#9ab85a'); mouth(c, 254, -112, { mood: 'smile', mouth: 0 }, 16); }, 560, 340, 220, 310);
export const setP = (o, x, y, z, s = 1) => { o.visible = true; o.position.set(x, y, z); o.scale.setScalar(s); };

// ---------- stars for night scenes, and the Moon
const stars = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: 0xffffff, fog: false }), 420); { reseed(19); const o = new T.Object3D(); for (let i = 0; i < 420; i++) { const a = -rnd() * Math.PI, b = rr(.02, 1.35); o.position.set(Math.cos(a) * Math.cos(b) * 180, Math.sin(b) * 180, Math.sin(a) * Math.cos(b) * 180); o.scale.setScalar(i % 12 ? rr(.12, .3) : rr(.4, .62)); o.updateMatrix(); stars.setMatrixAt(i, o.matrix); } } stars.frustumCulled = false; scene.add(stars);
export const moon = new T.Mesh(new T.SphereGeometry(1, 64, 40), new T.MeshBasicMaterial({ map: moonMap(), fog: false })); scene.add(moon); onReset(() => { stars.visible = moon.visible = false; moon.rotation.set(0, 0, 0); moon.material.color.set(0xffffff); });
export const night = () => { stars.visible = true; };

// ---------- light
export const day = o => mood({ from: [-8, 14, 11], col: 0xfff0cc, i: 4.1, sky: 0xbfdcff, ground: 0x9a9a6a, amb: 1.6, fog: [0xe6eee4, 50, 230], size: 13, ...o });
export const dark = o => mood({ from: [-6, 13, 9], col: 0x9fb4ff, i: 1.35, sky: 0x7a8ae0, ground: 0x2a3a5a, amb: .95, fog: [0x141438, 30, 160], size: 13, fill: .36, ...o });
export const indoors = o => mood({ from: [5, 9, 9], col: 0xffe6bc, i: 3.1, sky: 0xffe8d0, ground: 0xb07a4a, amb: 1.5, fog: [0xffe0b0, 40, 200], size: 8, fill: .32, ...o });
const room = o => mood({ from: [4, 9, 9], col: 0xffdcb0, i: 2.5, sky: 0xc0a8ff, ground: 0x5a4070, amb: 1.7, fog: [0x1a1238, 60, 300], size: 10, fill: .34, bulbs: [[0, 3.1, -3.4, 0x7fb4ff, 9, 9]], ...o });
export const cam = (q, a, b = a) => { const k = sm(cl(q)), v = a.map((x, i) => lerp(x, b[i] ?? x, k)); look(v[0], v[1], v[2], v[3], v[4], v[5], (v[6] || 44) * .9, v[7] || 0); }; // [x, y, z, target x, y, z, lens, roll], drifting from a to b
export const place = n => { const s = use(n); s.reset && s.reset(0); return s; };
export const control = (t, o) => { const s = use('control'); s.reset(t); room(o); return s; };
export const DECK = .91;
// The duck and one lever: he arrives, considers it, and pushes at the mark. v0 and v1 are where the lever starts and ends (0 normal, 1 changed)
export const leverShot = (k, { v0 = 0, v1 = 1, at = null, arrive = 1.1, wide = 0, after } = {}) => ({ u, d, t, m, q }) => {
  const s = control(t), x = LX(k), M = at ? m(at) : 1e9, w = seg(u, 0, arrive), go = back(seg(u, M - .08, M + .14)), sk = shake(u, M + .05, .03, .4), push = arc(seg(u, M - .3, M + .2)); if (k !== 8) s.sign.visible = true;
  cam(q, [x + .5 + sk[0], 1.5 + sk[1], 2.8 + wide, x - .05, .86, -1.1, 44], [x + .25 + sk[0], 1.4 + sk[1], 2.3 + wide, x - .05, .88, -1.1, 44]); s.set(k, lerp(v0, v1, go));
  const g = u > M + .25; bird.show({ look: g ? .1 : .4, ...(w < 1 ? { sL: Math.max(0, Math.sin(u * 16)), sR: Math.max(0, -Math.sin(u * 16)) } : {}), bob: -Math.abs(Math.sin(u * 16)) * 8 * (w < 1) - push * 40, eyes: g ? { lid: .45, gx: 0, open: blink(u) } : { gx: .8, gy: -.5 + .3 * Math.sin(u * 2), lid: .15, open: blink(u + .7) }, flap: push * .9, tilt: push * .12, nod: g ? 0 : .06 * Math.sin(u * 3) }, lerp(x - 1.5, x - .5, eo(w)) + push * .12, DECK, -.86, .92); puff(0, 8, u, M + .02, x, 1.4, -1, .35, .2, '#fff0c8', { life: .6 }); if (after) after({ u, d, t, m, s, x }); return { fo: 3.4, ap: .006 };
};
export const duckLook = (k, f) => c => { const s = control(c.t), x = LX(k); return f({ ...c, s, x }); };

// ---------- more cards: a flame with opinions, a giant dragonfly, an airliner, a cloud, and things to hold
export const flame = card((c, p) => { const t = p.t || 0, w = (i, a) => Math.sin(t * 13 + i * 2) * a; for (const [s, col] of [[1, '#ff6a2a'], [.72, '#ffb52e'], [.44, '#fff0a0']]) { const f = c => { c.moveTo(-190 * s, -90 * s); c.bezierCurveTo(-240 * s, -300 * s, (-90 + w(1, 20)) * s, -330 * s, (-110 + w(2, 26)) * s, -520 * s); c.bezierCurveTo(-20 * s, -450 * s, (10 + w(3, 20)) * s, -500 * s, (20 + w(4, 34)) * s, -690 * s); c.bezierCurveTo(130 * s, -520 * s, (110 + w(5, 20)) * s, -420 * s, (150 + w(6, 24)) * s, -470 * s); c.bezierCurveTo(230 * s, -300 * s, 230 * s, -140 * s, 180 * s, -80 * s); c.bezierCurveTo(110 * s, 10, -110 * s, 10, -190 * s, -90 * s); c.closePath(); }; blob(c, f, col, s === 1 ? 16 : 0); } if (p.face !== false) { eye(c, -52, -190, p.eyes || {}, 1.1, '#ffb52e'); eye(c, 52, -190, p.eyes || {}, 1.1, '#ffb52e'); mouth(c, 0, -110, { mood: 'smile', mouth: .8, ...p }, 40); } }, 560, 780, 280, 750);
export const logs = card(c => { for (const [r, x] of [[.16, -20], [-.16, 20]]) { c.save(); c.translate(x, -40); c.rotate(r); blob(c, c => c.roundRect(-190, -32, 380, 64, 28), '#8a5230', 13); blob(c, c => c.ellipse(172, 0, 18, 30, 0, 0, 7), '#e0b070', 8); c.restore(); } }, 520, 200, 260, 170);
export const fly = card((c, p) => { // a dragonfly, 1100 across, facing us at a slant. holes: 0..1 shows its breathing holes
  const a = Math.sin((p.t || 0) * 70) * .12 * (p.still ? 0 : 1); c.save(); c.translate(0, -300 + (p.bob || 0));
  for (const s of [-1, 1]) for (const [y, r] of [[-40, -.2], [20, .16]]) { c.save(); c.translate(s * 30, y); c.rotate(s * (r + a)); c.globalAlpha = .86; blob(c, c => c.ellipse(s * 265, 0, 262, 52, 0, 0, 7), '#c4ecf4', 11); c.globalAlpha = 1; line(c, 5, '#5a9aaa', c => { c.moveTo(0, 0); c.lineTo(s * 500, 0); for (let i = 1; i < 7; i++) { c.moveTo(s * i * 70, -34); c.lineTo(s * (i * 70 + 24), 34); } }); c.restore(); }
  for (let i = 5; i >= 0; i--) { blob(c, c => c.ellipse(0, 90 + i * 44, 40 - i * 3, 32, 0, 0, 7), i % 2 ? '#2f9c98' : '#3fb8a8', 10); if (p.holes) blob(c, c => c.arc(22 - i * 2, 92 + i * 44, 11 * p.holes, 0, 7), '#16222e', 0); } blob(c, c => c.ellipse(0, 10, 66, 74, 0, 0, 7), '#3fb8a8', 12); if (p.holes) for (const y of [-10, 34]) blob(c, c => c.arc(36, y, 14 * p.holes, 0, 7), '#16222e', 0);
  for (const s of [-1, 1]) blob(c, c => c.arc(s * 52, -84, 58, 0, 7), '#e0603a', 12); eye(c, -50, -88, p.eyes || {}, 1.05, '#e0603a'); eye(c, 50, -88, p.eyes || {}, 1.05, '#e0603a'); mouth(c, 0, -26, { mood: 'smile', mouth: .2, ...p }, 24); c.restore();
}, 1200, 760, 600, 640);
export const jet = card(c => { blob(c, c => { c.moveTo(-330, -170); c.lineTo(-420, -330); c.lineTo(-340, -330); c.lineTo(-210, -190); c.closePath(); }, '#e0402e', 14); blob(c, c => { c.moveTo(-370, -140); c.quadraticCurveTo(-330, -210, -200, -210); c.lineTo(260, -210); c.quadraticCurveTo(400, -200, 420, -140); c.quadraticCurveTo(380, -90, 260, -90); c.lineTo(-200, -90); c.closePath(); }, '#fff8e6', 15); for (let i = 0; i < 9; i++) blob(c, c => c.roundRect(-190 + i * 48, -180, 26, 30, 8), '#6fb4d8', 6); blob(c, c => { c.moveTo(40, -120); c.lineTo(-140, 20); c.lineTo(-60, 20); c.lineTo(150, -120); c.closePath(); }, '#c8d2e0', 14); }, 960, 420, 480, 380);
export const puffy = card((c, p) => cloud(c, p), 900, 640, 450, 520, 1);
export const book = (c, S) => { const y = S.sh + 190; c.save(); c.translate(0, y); for (const s of [-1, 1]) blob(c, c => { c.moveTo(0, -60); c.quadraticCurveTo(s * 90, -100, s * 180, -76); c.lineTo(s * 180, 66); c.quadraticCurveTo(s * 90, 40, 0, 80); c.closePath(); }, s < 0 ? '#c9402e' : '#d8503c', 12); put(c, 'DUCKS', -90, -10, 44, 'Cap', '#fff0c8'); put(c, 'AND YOU', 92, -10, 34, 'Cap', '#fff0c8'); c.restore(); };
export const torchProp = on => (c, x, y) => { c.save(); c.translate(x, y); if (on) { const g = c.createLinearGradient(0, -40, 0, -500); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-30, -70); c.lineTo(-170, -500); c.lineTo(170, -500); c.lineTo(30, -70); c.fill(); } blob(c, c => c.roundRect(-20, -50, 40, 110, 10), '#e0402e', 10); blob(c, c => { c.moveTo(-22, -48); c.lineTo(-36, -86); c.lineTo(36, -86); c.lineTo(22, -48); c.closePath(); }, '#ffd24a', 10); c.restore(); };
// streaks of dust rushing past to the right at speed v
export const rush = (t, v = 26, n = 60, y0 = .1, h = 4) => snow((i, o) => { if (i >= n) return false; o.position.set(((hash(i) * 24 + t * v * (.7 + hash(i + 3) * .6)) % 24) - 12, y0 + hash(i + 1) * h, -3 + hash(i + 2) * 5); o.rotation.set(0, 0, 0); o.scale.set(22 + hash(i + 5) * 20, .7, .7); });
// the duck puts a lever back at <on>, then turns to the next at <next>
export const backShot = (k, { v0 = 1, idle = 'flat', end = {} } = {}) => ({ u, d, t, m }) => { const s = control(t), O = m('on'), N = m('next'), g = back(seg(u, O - .05, O + .15)), w = sm(seg(u, N - .1, N + .3)), x = LX(k); s.set(k, lerp(v0, 0, g)); cam(sm(seg(u, N - .3, N + .4)), [x + .2, 1.45, 2.5, x + .1, .88, -1.1, 44], [x + .8, 1.45, 2.7, x + .8, .88, -1.1, 44]); bird.show({ look: lerp(0, .7, w), eyes: w > .5 ? { gx: .9, open: 1.2 } : { ...D(idle, u).eyes }, flap: arc(seg(u, O - .2, O + .2)), ...(w > .5 ? end : {}) }, x + .55 + w * .1, DECK, -.84, .92); return { fo: 3.4, ap: .006 }; };

// ---------- still more cards: a horse, a mouse, an ant with a crumb, a deep sea shrimp, a clock and a bus
const leg = (c, x, y, h, w, col) => blob(c, c => c.roundRect(x - w / 2, y - h, w, h, w * .4), col, 11);
export const horse = card((c, p) => { const C = '#b8733c'; line(c, 40, INK, c => { c.moveTo(-230, -360); c.quadraticCurveTo(-330, -300, -300, -160); }); line(c, 24, '#4a2a24', c => { c.moveTo(-230, -360); c.quadraticCurveTo(-330, -300, -300, -160); }); for (const x of [-170, -80, 90, 170]) leg(c, x, 0, 260, 54, x === -80 || x === 90 ? '#8f5528' : C); blob(c, c => { c.moveTo(-240, -330); c.bezierCurveTo(-220, -440, 80, -400, 150, -430); c.lineTo(230, -600); c.lineTo(330, -560); c.bezierCurveTo(300, -420, 260, -220, 170, -210); c.lineTo(-180, -210); c.quadraticCurveTo(-250, -240, -240, -330); c.closePath(); }, C, 14); c.save(); c.translate(280, -610); c.rotate(p.nod || 0); blob(c, c => { c.moveTo(-60, -60); c.lineTo(-40, -120); c.lineTo(0, -70); c.quadraticCurveTo(70, -60, 150, 20); c.quadraticCurveTo(180, 70, 130, 90); c.quadraticCurveTo(40, 90, -40, 50); c.closePath(); }, C, 13); blob(c, c => { c.moveTo(-40, -90); c.quadraticCurveTo(-140, -20, -150, 130); c.quadraticCurveTo(-80, 90, -50, 10); c.closePath(); }, '#4a2a24', 11); eye(c, 10, -20, p.eyes || {}, 1, C); eye(c, 66, -8, p.eyes || {}, .9, C); mouth(c, 112, 60, { mood: 'flat', ...p }, 22); c.restore(); }, 960, 860, 420, 830);
export const mouse = card((c, p) => { const w = p.walk || 0; line(c, 20, INK, c => { c.moveTo(-90, -40); c.bezierCurveTo(-170, -20, -170, -110, -230, -80); }); line(c, 9, '#ff9fb0', c => { c.moveTo(-90, -40); c.bezierCurveTo(-170, -20, -170, -110, -230, -80); }); for (const [x, k] of [[-50, 0], [50, 2.5]]) blob(c, c => c.ellipse(x + Math.sin(w + k) * 22, -10, 26, 13, 0, 0, 7), '#ff9fb0', 8); blob(c, c => { c.moveTo(-110, -20); c.bezierCurveTo(-130, -170, 60, -170, 140, -40); c.quadraticCurveTo(130, -14, 90, -14); c.closePath(); }, '#a8a4b8', 11); for (const x of [10, 60]) blob(c, c => c.arc(x, -136, 36, 0, 7), '#c8c4d8', 10); eye(c, 50, -82, p.eyes || {}, .6, '#a8a4b8'); eye(c, 88, -72, p.eyes || {}, .55, '#a8a4b8'); blob(c, c => c.arc(142, -42, 11, 0, 7), '#ff6a80', 6); }, 480, 260, 260, 235);
export const ant = card((c, p) => { const y = -90; for (const x of [-60, 0, 60]) line(c, 12, INK, c => { c.moveTo(x, y); c.lineTo(x - 26 + Math.sin((p.t || 0) * 12 + x) * 10, 0); c.moveTo(x, y); c.lineTo(x + 30, 0); }); blob(c, c => c.ellipse(-110, y - 10, 74, 52, 0, 0, 7), '#7a2a24', 10); blob(c, c => c.ellipse(0, y, 46, 36, 0, 0, 7), '#8f342c', 10); blob(c, c => c.ellipse(90, y - 20, 58, 52, 0, 0, 7), '#7a2a24', 10); eye(c, 78, y - 30, p.eyes || {}, .7, '#7a2a24'); eye(c, 116, y - 26, p.eyes || {}, .65, '#7a2a24'); if (p.load) crumbDraw(c, -10, y - 60, .8); }, 560, 480, 280, 450);
export const crumbDraw = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); blob(c, c => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = 118 + (i % 3) * 22; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.15, -120 + Math.sin(a) * r * .85); } c.closePath(); }, '#eeb868', 13); c.fillStyle = '#c98a3c'; for (const [a, b, r] of [[-60, -150, 15], [30, -100, 20], [70, -170, 11], [-30, -70, 12]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.restore(); };
export const crumb = card(c => crumbDraw(c, 0, 0), 420, 300, 210, 270);
export const shrimp = card((c, p) => { const t = p.t || 0; for (let i = 0; i < 5; i++) line(c, 9, INK, c => { c.moveTo(-60 + i * 30, -70); c.lineTo(-70 + i * 30 + Math.sin(t * 9 + i) * 14, -16); }); for (const s of [0, 14]) line(c, 6, INK, c => { c.moveTo(110, -130); c.quadraticCurveTo(200, -190 - s * 3, 250, -120 - s * 4 + Math.sin(t * 3) * 14); }); for (let i = 5; i >= 0; i--) blob(c, c => c.ellipse(-130 + i * 44, -92 - Math.sin(i / 5 * 3) * 42 + (i ? 0 : 30), 50, 44 + i * 2, 0, 0, 7), i % 2 ? '#ffb8a0' : '#ffd0bc', 10); eye(c, 92, -126, p.eyes || {}, .7, '#ffd0bc'); eye(c, 130, -118, p.eyes || {}, .62, '#ffd0bc'); mouth(c, 116, -78, { mood: 'smile', mouth: .3, ...p }, 18); if (p.tea) mugProp(t, '#ff8a4c')(c, 190, -50); }, 640, 340, 300, 310);
export const clock = card((c, p) => { blob(c, c => c.arc(0, -210, 190, 0, 7), '#fff8e6', 20); for (let i = 0; i < 12; i++) { const a = i * .5236; line(c, 10, INK, c => { c.moveTo(Math.cos(a) * 150, -210 + Math.sin(a) * 150); c.lineTo(Math.cos(a) * 168, -210 + Math.sin(a) * 168); }); } const a = p.a || 0; line(c, 18, INK, c => { c.moveTo(0, -210); c.lineTo(Math.sin(a / 12) * 88, -210 - Math.cos(a / 12) * 88); }); line(c, 12, '#e0402e', c => { c.moveTo(0, -210); c.lineTo(Math.sin(a) * 138, -210 - Math.cos(a) * 138); }); blob(c, c => c.arc(0, -210, 14, 0, 7), INK, 0); }, 440, 440, 220, 425);
export const bus = card((c, p) => { blob(c, c => c.roundRect(-400, -470, 800, 420, 44), '#e0402e', 16); blob(c, c => c.roundRect(-402, -280, 804, 34, 4), '#fff3dc', 8); for (let i = 0; i < 5; i++) { blob(c, c => c.roundRect(-360 + i * 148, -430, 122, 110, 14), '#a8dcf0', 10); if (i < 4) blob(c, c => c.roundRect(-360 + i * 148, -226, 122, 90, 14), '#a8dcf0', 10); } blob(c, c => c.roundRect(236, -232, 120, 180, 12), '#a8dcf0', 10); for (const x of [-240, 180]) { blob(c, c => c.arc(x, -58, 62, 0, 7), '#2a1b33', 12); c.save(); c.translate(x, -58); c.rotate(p.w || 0); blob(c, c => c.arc(0, 0, 26, 0, 7), '#fff3dc', 8); line(c, 8, INK, c => { c.moveTo(-26, 0); c.lineTo(26, 0); }); c.restore(); } }, 900, 540, 450, 515);
export const sandwich = (c, x, y) => { c.save(); c.translate(x, y); for (const [dy, col, h] of [[-20, '#f0c888', 34], [10, '#7fc04a', 14], [20, '#ff8a80', 14], [34, '#f0c888', 34]]) blob(c, c => c.roundRect(-74, dy - h / 2, 148, h, 12), col, 9); c.restore(); };
export const beard = k => (c, S) => { const y = S.sh - 70; blob(c, c => { c.moveTo(-92, y - 40); c.quadraticCurveTo(-110, y + 120 * k, -40, y + 230 * k); c.quadraticCurveTo(0, y + 330 * k, 44, y + 230 * k); c.quadraticCurveTo(110, y + 120 * k, 92, y - 40); c.quadraticCurveTo(0, y + 26, -92, y - 40); c.closePath(); }, '#c96a2a', 11); };
export const flock = Array.from({ length: 13 }, () => new Actor(duck, .9, { w: 560, h: 420, ox: 270, oy: 380 }));
// pitch dark, except for what a torch or candle at bulbs lights up
export const pitch = (bulbs = [], o = {}) => mood({ from: [-4, 10, 8], col: 0x7a8ae0, i: .42, sky: 0x4a50a0, ground: 0x1a1a38, amb: .62, fog: [0x0c0c26, 20, 90], size: 10, fill: .2, bulbs, ...o });
