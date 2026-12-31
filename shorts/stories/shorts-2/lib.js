// What the second batch of Shorts adds to the duck film's cast: emus, an army of three, a truck, a hole in the ground and a worried planet.
import '../../sets/farm.js';
import { Actor, CAST, INK, T, arc, bird, blink, blob, cl, eye, hash, lerp, line, mouth, person, put, scene, snow, std } from '../duck-universe/lib.js';
import { onReset } from '../../engine/stage.js';
import { duck } from '../../engine/creatures.js';
export * from '../duck-universe/lib.js';

CAST.major = { ...CAST.albert, skin: '#f0bd97', coat: '#b09050', lapel: '#8f7440', trousers: '#8a7444', hat: 'fedora', hatCol: '#a88a4c', band: '#6b5530', tache: 'thick', tacheCol: '#7a4a2a' };
CAST.gunner = { ...CAST.joe, coat: '#b89a58', trousers: '#8a7444', hat: 'fedora', hatCol: '#a88a4c', band: '#6b5530', shoe: '#4a3428' };
CAST.digger = { ...CAST.mia, coat: '#b89a58', trousers: '#8a7444', hat: 'fedora', hatCol: '#a88a4c', band: '#6b5530', shoe: '#4a3428', skin: '#d8a07a' };
export const soldier = n => { const a = new Actor((c, p) => person(c, CAST[n], p)); a.S = CAST[n]; return a; };
export const major = soldier('major'), gunner = soldier('gunner'), digger = soldier('digger');

// an emu, about 760 tall, facing right. run: leg phase; peck 0..1 puts its beak on the ground; medal, eyes, mood
export const emu = (c, p = {}) => {
  const r = p.run, k = p.peck || 0;
  for (const s of [0, 1]) { const x = -20 + s * 60, a = r === undefined ? 0 : Math.sin(r + s * Math.PI), up = r === undefined ? 0 : Math.max(0, Math.cos(r + s * Math.PI)) * 70, fx = x + a * 120, kx = (x + fx) / 2 - 26, ky = -150 - up * .5; for (const [w, q] of [[32, INK], [17, '#8a7a72']]) line(c, w, q, c => { c.moveTo(x, -270); c.lineTo(kx, ky); c.lineTo(fx, -8 - up); c.lineTo(fx + 48, -8 - up); }); }
  c.save(); c.translate(0, p.bob || 0);
  const col = p.col || '#7a5a48', shag = c => { c.moveTo(-230, -270); for (let i = 0; i <= 9; i++) { const x = -230 + i * 40; c.lineTo(x + 8, -232 - Math.sin(i / 9 * 3.14) * -22 + (i % 2) * 26); } c.bezierCurveTo(210, -300, 190, -400, 90, -430); c.bezierCurveTo(-20, -480, -190, -440, -230, -270); c.closePath(); };
  // neck: from the front of the body to the head
  const nx = lerp(150, 270, k), ny = lerp(-690, -60, k), mx = lerp(150, 290, k), my = lerp(-520, -330, k);
  for (const [w, q] of [[74, INK], [48, '#4f6f8a']]) line(c, w, q, c => { c.moveTo(90, -370); c.quadraticCurveTo(mx, my, nx, ny); });
  blob(c, shag, col, 14); c.strokeStyle = 'rgba(42,21,38,.45)'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const x = -170 + (i % 6) * 48, y = -390 + Math.floor(i / 6) * 62 + Math.abs(i % 6 - 2.5) * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 20, y + 40); c.stroke(); }
  if (p.medal) { line(c, 20, '#d8352a', c => { c.moveTo(108, -470); c.lineTo(140, -360); c.lineTo(178, -470); }); blob(c, c => c.arc(140, -334, 40, 0, 7), '#ffd24a', 11); put(c, '1', 140, -330, 48, 'Cap', INK); }
  c.save(); c.translate(nx, ny); c.rotate(k * .9 + (p.nod || 0));
  for (let i = 0; i < 6; i++) line(c, 11, INK, c => { c.moveTo(-26 + i * 11, -48); c.lineTo(-48 + i * 18, -96 - (i % 2) * 18); });
  blob(c, c => { c.moveTo(52, -26); c.quadraticCurveTo(150, -22, 168, 14); c.quadraticCurveTo(110, 34 + (p.beak || 0) * 34, 40, 30); c.closePath(); }, '#4a4048', 11);
  blob(c, c => c.ellipse(4, 0, 70, 60, 0, 0, 7), '#5a4a50', 12); eye(c, -16, -14, p.eyes || {}, 1, '#5a4a50'); eye(c, 40, -14, p.eyes || {}, 1, '#5a4a50'); c.restore(); c.restore();
};
export const emus = Array.from({ length: 11 }, () => new Actor(emu, 1.6, { w: 900, h: 900, ox: 400, oy: 870 }));
export const EM = { cool: t => ({ eyes: { lid: .35, open: blink(t) } }), wow: () => ({ eyes: { open: 1.25, pupil: .7 }, beak: .7 }) };
const card = (f, w, h, ox = w / 2, oy = h - 30, r = 2) => new Actor(f, r, { w, h, ox, oy });
const gunDraw = (c, x = 0, y = -230) => { c.save(); c.translate(x, y); blob(c, c => c.roundRect(-60, -34, 330, 62, 28), '#5a6474', 13); blob(c, c => c.roundRect(268, -15, 74, 26, 8), '#3e4654', 10); blob(c, c => c.ellipse(20, -50, 104, 24, 0, 0, 7), '#48505e', 12); blob(c, c => { c.moveTo(-60, -28); c.lineTo(-210, 6); c.lineTo(-200, 70); c.lineTo(-60, 26); c.closePath(); }, '#a8703f', 13); c.restore(); };
export const [gunCard, gun2] = [0, 1].map(() => card(c => { for (const x of [-90, 0, 100]) line(c, 24, INK, c => { c.moveTo(20, -210); c.lineTo(20 + x, -6); }); for (const x of [-90, 0, 100]) line(c, 10, '#8a94a4', c => { c.moveTo(20, -210); c.lineTo(20 + x, -8); }); gunDraw(c); }, 700, 420, 300, 390));
export const truck = card((c, p) => { // an open army truck, 1000 long, with the gun and its gunner bouncing about on the back
  const b = p.b || 0; c.save(); c.translate(-230, -250 + b * 1.6); c.scale(.8, .8); person(c, CAST.gunner, { hL: [-60, -430], hR: [150, -440], brow: .9, worry: 1, mood: 'teeth', eyes: { open: 1.3, pupil: .5 }, tilt: b * .006, ...p.man }); c.restore(); c.save(); c.translate(-110, -470 + b * 2.2); c.rotate(b * .012 - .1); gunDraw(c, 0, 0); c.restore();
  c.save(); c.translate(0, b); c.rotate(b * .0016); blob(c, c => c.roundRect(-480, -300, 560, 190, 14), '#7f8a4a', 15); for (let i = 1; i < 5; i++) line(c, 8, 'rgba(42,21,38,.5)', c => { c.moveTo(-480 + i * 112, -290); c.lineTo(-480 + i * 112, -120); });
  blob(c, c => { c.moveTo(80, -110); c.lineTo(80, -520); c.lineTo(290, -520); c.lineTo(320, -320); c.lineTo(470, -300); c.quadraticCurveTo(505, -290, 500, -110); c.closePath(); }, '#8f9a54', 15); blob(c, c => c.roundRect(120, -480, 150, 140, 10), '#a8dcf0', 11); c.save(); c.translate(196, -330); c.scale(.62, .62); c.beginPath(); c.rect(-110, -240, 220, 230); c.clip(); c.translate(0, 480); person(c, CAST.major, { brow: 1, mood: 'teeth', eyes: { gx: .8, open: 1.2 } }); c.restore(); blob(c, c => c.arc(478, -230, 28, 0, 7), '#ffe9a0', 10); c.restore();
  for (const x of [-320, 330]) { c.save(); c.translate(x, -84 - Math.abs(b) * .3); blob(c, c => c.arc(0, 0, 84, 0, 7), '#33283a', 14); c.rotate(p.w || 0); blob(c, c => c.arc(0, 0, 42, 0, 7), '#e8d8a0', 10); line(c, 9, INK, c => { c.moveTo(-40, 0); c.lineTo(40, 0); c.moveTo(0, -40); c.lineTo(0, 40); }); c.restore(); }
}, 1200, 1240, 590, 1190, 1.5);
export const duckHat = new Actor((c, p) => { duck(c, p); c.save(); c.translate(78, -282 + (p.bob || 0)); c.rotate(-.06); blob(c, c => c.ellipse(0, 0, 112, 20, 0, 0, 7), '#a88a4c', 11); blob(c, c => { c.moveTo(-62, -4); c.quadraticCurveTo(-62, -84, -8, -72); c.quadraticCurveTo(62, -88, 62, -4); c.closePath(); }, '#b89a58', 11); c.restore(); }, 3, { w: 560, h: 460, ox: 270, oy: 420 });

// the planet as a person: 700 across. dy shifts it off the dotted line that marks where it was
export const planet = card((c, p) => {
  c.save(); if (p.ghost) { c.setLineDash([26, 24]); c.lineWidth = 10; c.strokeStyle = '#fff8e6'; c.beginPath(); c.arc(0, -370, 340, 0, 7); c.stroke(); c.setLineDash([]); } c.translate(0, (p.dy || 0) - 370); c.rotate(p.rot || 0);
  blob(c, c => c.arc(0, 0, 330, 0, 7), '#3f9ade', 18); c.save(); c.beginPath(); c.arc(0, 0, 320, 0, 7); c.clip(); for (const L of [[[-300, -210], [-120, -290], [-40, -200], [-130, -110], [-190, 10], [-310, -40]], [[110, -300], [320, -180], [300, 20], [180, -70], [90, -170]], [[-140, 170], [30, 140], [70, 250], [-40, 330], [-150, 290]], [[210, 110], [330, 90], [290, 230], [200, 200]]]) blob(c, c => { L.forEach(([x, y], i) => { const [X, Y] = L[(i + 1) % L.length]; if (!i) c.moveTo((x + X) / 2, (y + Y) / 2); const [A, B] = L[(i + 2) % L.length]; c.quadraticCurveTo(X, Y, (X + A) / 2, (Y + B) / 2); }); }, '#7fc04a', 11); const g = c.createRadialGradient(-110, -130, 80, 0, 0, 350); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(20,20,90,.35)'); c.fillStyle = g; c.fillRect(-330, -330, 660, 660); c.restore();
  eye(c, -90, -30, p.eyes || {}, 2.1, '#3f9ade'); eye(c, 90, -30, p.eyes || {}, 2.1, '#3f9ade'); mouth(c, 0, 110, { mood: 'flat', ...p }, 70); for (const s of [-1, 1]) line(c, 20, INK, c => { c.moveTo(s * 40 + s * 10, -122 - (p.brow || 0) * 26); c.lineTo(s * 142, -122 - (p.brow || 0) * 26 + (p.worry || 0) * 22); }); c.restore();
}, 800, 800, 400, 770, 2);
// the Earth cut in half, with a hole through it. f: -1 (top) .. 1 (bottom) is where our falling friend is
export const sliced = card((c, p) => { c.save(); c.translate(0, -400); for (const [r, q] of [[340, '#4f9ede'], [318, '#a8683c'], [292, '#d8553a'], [190, '#ff9a3a'], [96, '#ffe37a']]) blob(c, c => c.arc(0, 0, r, 0, 7), q, r === 340 ? 18 : 8); blob(c, c => c.roundRect(-34, -352, 68, 704, 6), '#2a1b33', 12); const y = (p.f ?? -1.12) * 350; if (p.trail) line(c, 14, 'rgba(255,255,255,.7)', c => { c.moveTo(0, y - p.trail); c.lineTo(0, y); }); c.translate(0, y + 40); c.scale(.2, .2); person(c, CAST.mia, { hL: [-220, -560], hR: [220, -560], gL: 'open', gR: 'open', mood: 'o', mouth: .9, eyes: { open: 1.3 } }); c.restore(); }, 820, 1080, 410, 900, 2);
// gravity from every direction at once
export const pulls = card((c, p) => { for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -500); c.rotate(i * Math.PI / 2 + Math.PI / 4); const s = 1 + .08 * Math.sin((p.t || 0) * 9 + i * 2); c.translate(0, -300 * s); c.scale(p.k ?? 1, p.k ?? 1); blob(c, c => { c.moveTo(-46, 90); c.lineTo(-46, -50); c.lineTo(-100, -50); c.lineTo(0, -160); c.lineTo(100, -50); c.lineTo(46, -50); c.lineTo(46, 90); c.closePath(); }, ['#ff5a3c', '#ffd24a', '#58c4b0', '#c98aff'][i], 15); c.restore(); } }, 1100, 1060, 550, 1030, 1.5);

// a hole in the ground: a dark disc with a rim of earth. Anyone standing "in" it is hidden below y = 0 by the ground
const hole = new T.Group(); { const m = new T.Mesh(new T.CircleGeometry(.62, 48), new T.MeshBasicMaterial({ color: 0x1a1020 })); m.rotation.x = -Math.PI / 2; m.position.y = .03; hole.add(m); const g = new T.IcosahedronGeometry(1, 1), q = std({ color: 0x9a6840 }); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, s = .07 + hash(i) * .06, o = new T.Mesh(g, q); o.position.set(Math.cos(a) * .68, .02, Math.sin(a) * .68); o.scale.set(s * 1.3, s, s * 1.3); o.castShadow = o.receiveShadow = true; hole.add(o); } } hole.visible = false; scene.add(hole); onReset(() => { hole.visible = false; });
export const dig = (x = 0, z = 0) => { hole.visible = true; hole.position.set(x, 0, z); };
// streaks rushing up (v > 0) or down past somebody falling
export const streaks = (t, v = 10, n = 46) => snow((i, o) => { if (i >= n) return false; const a = hash(i) * 6.283, y = (((hash(i + 1) * 12 + t * v * (.7 + hash(i + 2) * .6)) % 12) + 12) % 12; o.position.set(Math.cos(a) * (1 + hash(i + 4) * 1.6), y - 5, -.6 + Math.sin(a) * 1.8); o.rotation.set(0, 0, 0); o.scale.set(.5, 14 + hash(i + 5) * 26, .5); });
export const num = x => Math.round(x).toLocaleString('en-GB');
