// Sets for the second batch of Shorts: an Australian wheat farm, a shaft through the Earth, and London with everybody in it.
import * as T from 'three';
import { BALL, BOX, TUBE, V, add, ball, box, cv, cyl, floor, group, hash, inst, leaves, lerp, reseed, rnd, rr, speck, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { fit } from '../engine/print.js';
import { CAST, person } from '../engine/rigs.js';
import { sky } from './parts.js';
const INK = '#2a1526', CREAM = std({ color: 0xfff3dc }), RED = std({ color: 0xe0402e, roughness: .4 }), WOOD = std({ color: 0xa8703f }), STEEL = std({ color: 0xb4bccb, metalness: .3, roughness: .4 });

define('farm', root => {
  reseed(132);
  const dome = sky(root, { top: [36, 120, 214], mid: [128, 198, 238], low: [255, 226, 180], dark: [220, 200, 214], light: [255, 252, 240], cover: .6, turn: 2.2, size: 1024 });
  floor(root, std({ map: tex(speck('#d0784a', ['#dc8a58', '#b8623a', '#e6a070', '#c26c42'], 6000, 3, 16), 22, 16) }), 200, 130, 0, 0, -45);
  const hills = []; for (let i = 0; i < 9; i++) hills.push({ p: [lerp(-90, 90, i / 8), -3, -95 - rr(0, 14)], s: [rr(18, 30), rr(6, 11), 14], c: ['#c08a78', '#b07a78', '#cc9a84'][i % 3] }); inst(root, new T.SphereGeometry(1, 28, 14), std({}), hills);
  // wheat: thousands of stalks with a gap down the middle
  const st = [], ear = []; for (let i = 0; i < 5200; i++) { const z = -2.6 - rnd() * 17, x = rr(-13, 13), h = rr(.55, .85); st.push({ p: [x, h / 2, z], r: [rr(-.12, .12), 0, rr(-.12, .12)], s: [.022, h, .022], c: '#e0b040' }); ear.push({ p: [x, h, z], s: [.05, .15, .05], c: ['#f6cf5a', '#eebc44', '#ffdc78'][i % 3] }); } const wheat = group(root); inst(wheat, BOX, std({}), st); inst(wheat, BALL, std({}), ear);
  const L = [], tr = []; for (const [x, z, h] of [[-5.6, -12, 3.6], [5.2, -14, 4.2], [-12, -16, 4], [11, -11, 3.4]]) { tr.push({ p: [x, h / 2, z], s: [.28, h, .28], c: '#e8d8c4' }); for (const [a, b, r] of [[0, .4, 1.3], [-1, -.1, .9], [1.1, .1, 1]]) L.push({ p: [x + a, h + b, z], r: [r, r * .55, r], n: 700, s: .15, c: ['#7d9a5a', '#94ae68', '#647e48'] }); } leaves(root, L); inst(root, TUBE, std({}), tr);
  // shed, water tank, wind pump
  const shed = group(root, 3.6, 0, -8.6); box(shed, std({ map: tex(cv(256, 64, (c, w, h) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#c8ced8' : '#a4adbc'; c.fillRect(i * 8, 0, 8, h); } }), 2, 1) }), 0, 1.1, 0, 3.4, 2.2, 2.6); for (const s of [-1, 1]) { const r = box(shed, std({ color: 0xc9533c }), 0, 2.55, s * .75, 3.8, .08, 1.7); r.rotation.x = s * .5; } box(shed, WOOD, 0, .85, 1.32, 1.1, 1.7, .06);
  const pump = group(root, -3.3, 0, -9); for (const s of [-1, 1]) { const b = box(pump, STEEL, s * .36, 2.2, 0, .08, 4.5, .08); b.rotation.z = s * .1; } for (const y of [1, 2, 3]) box(pump, STEEL, 0, y, 0, .8 - y * .12, .06, .06); const fan = group(pump, 0, 4.5, .2); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = box(fan, i % 2 ? CREAM : RED, Math.cos(a) * .55, Math.sin(a) * .55, 0, .74, .16, .02); b.rotation.set(.4, 0, a); } ball(fan, STEEL, 0, 0, 0, .12);
  const fence = []; for (let x = -14; x <= 14; x += 1.4) fence.push({ p: [x, .4, -2.1], s: [.1, .8, .1], c: '#a87c58' }); for (const y of [.32, .62]) fence.push({ p: [0, y, -2.1], s: [28, .025, .025], c: '#d8d8e0' }); const posts = group(root); inst(posts, BOX, std({}), fence);
  // dry grass and stones in the foreground
  const tuft = [], rocks = []; for (let i = 0; i < 90; i++) { const x = rr(-6, 6), z = rr(-1.7, 3.6); if (Math.abs(x) < 1.15 && z < 1) continue; if (i % 3) for (let k = 0; k < 9; k++) tuft.push({ p: [x + rr(-.07, .07), .07, z + rr(-.05, .05)], r: [rr(-.5, .5), 0, rr(-.6, .6)], s: [.012, rr(.14, .3), .012], c: ['#e8c860', '#c8a848', '#a8a050'][k % 3] }); else rocks.push({ p: [x, .03, z], s: [rr(.05, .13), rr(.04, .08), rr(.05, .11)], c: ['#a85a3c', '#8f4a34', '#c47a54'][i % 9 / 3 | 0] }); } inst(root, BOX, std({}), tuft); inst(root, new T.IcosahedronGeometry(1, 1), std({}), rocks);
  return { dome, fan, wheat, posts, reset(t) { fan.rotation.z = t * 1.6; wheat.visible = posts.visible = true; dome.material.color.set(0xf4f4f4); }, eaten(k) { wheat.scale.y = Math.max(.02, 1 - k); } };
});

define('shaft', root => { // a very long hole seen from inside; depth scrolls the rock past
  reseed(6371);
  const rock = tex(cv(1024, 1024, (c, w, h) => { c.fillStyle = '#e8e0e0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 120 + rnd() * 135; c.fillStyle = `rgba(${v},${v},${v},.6)`; c.beginPath(); const x = rnd() * w, y = rnd() * h, r = rr(8, 40); for (let k = 0; k < 7; k++) c.lineTo(x + Math.cos(k * .9) * r * rr(.7, 1.2), y + Math.sin(k * .9) * r * rr(.5, 1)); c.fill(); } for (let y = 0; y < 8; y++) { c.fillStyle = 'rgba(60,30,40,.35)'; c.fillRect(0, y * 128, w, 9); } }), 3, 5);
  const m = new T.MeshStandardMaterial({ map: rock, side: T.BackSide, roughness: .8, emissive: 0xffffff, emissiveMap: rock, emissiveIntensity: .25 }), wall = add(root, new T.CylinderGeometry(3.4, 3.4, 60, 48, 1, true), m, 0, 0, -1, false); wall.receiveShadow = true;
  const LAYER = [[0, 0x9a6a44], [.12, 0xb8663a], [.4, 0xe0542a], [.7, 0xee6034], [1, 0xff7446]].map(([k, c]) => [k, new T.Color(c)]);
  return { wall, reset() { }, depth(y, k) { rock.offset.y = y; let i = 0; while (i < LAYER.length - 2 && k > LAYER[i + 1][0]) i++; const [a, A] = LAYER[i], [b, B] = LAYER[i + 1], c = A.clone().lerp(B, Math.min(1, (k - a) / (b - a))); m.color.copy(c); m.emissive.copy(c); m.emissiveIntensity = .2 + k * .35; } }; // k: 0 at the surface, 1 at the centre
});

define('everyone', root => { // central London, with all eight billion of us
  reseed(82);
  const dome = sky(root, { top: [58, 132, 220], mid: [150, 204, 240], low: [255, 238, 214], dark: [198, 200, 222], light: [255, 253, 246], cover: .5, turn: .9, size: 1024 });
  floor(root, std({ map: tex(speck('#b8b0ac', ['#c8c0ba', '#a49c9a', '#d2cac2'], 5000, 3, 14), 22, 16) }), 200, 130, 0, 0, -45);
  const city = tex(cv(4096, 1024, (c, w, h) => { const B = (x, y, a, b, q) => { c.fillStyle = q; c.fillRect(x, h - y - b, a, b); }, win = (x, y, a, b, q) => { c.fillStyle = q; for (let i = x + 14; i < x + a - 18; i += 34) for (let j = y + 18; j < y + b - 24; j += 44) c.fillRect(i, h - j - 24, 16, 24); };
    for (let i = 0; i < 46; i++) { const x = i * 92 - 20, b = rr(150, 420), a = rr(80, 130); B(x, 0, a, b, ['#d8a890', '#c8b0b8', '#b8bccc', '#e0c4a0'][i % 4]); win(x, 0, a, b, 'rgba(255,250,230,.6)'); }
    B(1180, 0, 90, 640, '#d8b070'); c.fillStyle = '#4f7a6a'; c.beginPath(); c.moveTo(1165, h - 700); c.lineTo(1225, h - 900); c.lineTo(1285, h - 700); c.fill(); B(1168, 600, 114, 110, '#e8c888'); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(1225, h - 655, 44, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(1225, h - 655); c.lineTo(1225, h - 688); c.moveTo(1225, h - 655); c.lineTo(1247, h - 645); c.stroke();
    c.strokeStyle = '#f4f4fa'; c.lineWidth = 16; c.beginPath(); c.arc(2560, h - 400, 330, 0, 7); c.stroke(); c.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; c.beginPath(); c.moveTo(2560, h - 400); c.lineTo(2560 + Math.cos(a) * 326, h - 400 + Math.sin(a) * 326); c.stroke(); c.fillStyle = '#7ab0d8'; c.beginPath(); c.arc(2560 + Math.cos(a) * 350, h - 400 + Math.sin(a) * 350, 17, 0, 7); c.fill(); } c.lineWidth = 20; c.beginPath(); c.moveTo(2400, h); c.lineTo(2560, h - 400); c.lineTo(2720, h); c.stroke();
    c.fillStyle = '#a8c8dc'; c.beginPath(); c.moveTo(1900, h); c.lineTo(1985, h - 920); c.lineTo(2070, h); c.fill(); for (const x of [450, 760]) { B(x, 0, 110, 520, '#d8c4a4'); c.fillStyle = '#5a7a94'; c.beginPath(); c.moveTo(x - 6, h - 520); c.lineTo(x + 55, h - 660); c.lineTo(x + 116, h - 520); c.fill(); } B(560, 380, 200, 34, '#5a94bc'); B(300, 150, 720, 40, '#5a94bc'); }), 1, 1); city.anisotropy = 8;
  const sk = add(root, new T.PlaneGeometry(76, 19), new T.MeshBasicMaterial({ map: city, transparent: true, fog: true }), 9, 9.2, -44, false);
  // rows of painted people; each row is one card, so a crowd costs almost nothing
  const names = ['mia', 'joe', 'gran', 'chef', 'specs', 'dandy', 'strong'], face = [{ mood: 'smile', mouth: .4 }, { mood: 'smile', mouth: .9 }, { mood: 'o', mouth: .4 }, { mood: 'flat' }], coats = ['#e0402e', '#2f9c98', '#ffb03c', '#8f5ab0', '#4f8fd0', '#6fa83c', '#ff8fb0', '#fff3dc'];
  const sheet = up => [0, 1, 2].map(r => { reseed(40 + r); return tex(cv(3072, 700, (c, w, h) => { c.translate(0, h - 14); c.scale(.62, .62); for (let i = 0; i < 27; i++) { const n = names[(i * 3 + r * 2) % 7], S = { ...CAST[n], coat: coats[(i * 5 + r) % 8] }, L = S.leg, sh = -(L + S.bh); c.save(); c.translate(90 + i * 184, rr(-8, 8)); person(c, S, { ...face[(i + r) % 4], eyes: { gx: rr(-.6, .6) }, brow: .4, ...(up ? { hL: [-S.bw - 60, sh - 170], hR: [S.bw + 60, sh - 170], gL: 'open', gR: 'open', fL: [-70, -50, -.4], fR: [70, -50, .4] } : {}) }); c.restore(); } })); }), S0 = sheet(false), S1 = sheet(true);
  const rows = Array.from({ length: 22 }, (_, i) => { const o = add(root, new T.PlaneGeometry(9.6 * 2, 2.19), new T.MeshStandardMaterial({ map: S0[i % 3], alphaTest: .5, side: T.DoubleSide, roughness: 1, emissive: 0xffffff, emissiveMap: S0[i % 3], emissiveIntensity: .42 }), 0, 1.09, 0); S0[i % 3].wrapS = T.RepeatWrapping; o.castShadow = true; return o; });
  S0.concat(S1).forEach(x => { x.wrapS = T.RepeatWrapping; x.repeat.set(2, 1); });
  const loo = group(root); box(loo, std({ color: 0x3f8fd0 }), 0, 1.05, 0, 1.15, 2.1, 1.1); box(loo, CREAM, 0, 2.16, 0, 1.3, .14, 1.24); box(loo, std({ color: 0x5aa8e4 }), 0, .98, .56, .82, 1.8, .05); box(loo, STEEL, .28, .95, .61, .06, .18, .05); const sg = add(loo, new T.PlaneGeometry(.66, .28), std({ map: tex(cv(512, 220, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); fit(c, 'TOILET', w / 2, h / 2 + 6, 440, 150, 'Cap', INK); })) }), 0, 1.6, .595); sg.castShadow = false;
  return { dome, rows, loo, city: sk, reset() { rows.forEach((o, i) => { o.visible = true; o.position.set((i % 2) * .33 - i * .17, 1.09, -1.5 - i * .85); this.up(i, false); }); loo.visible = false; dome.material.color.set(0xf4f4f4); }, up(i, k) { const m = (k ? S1 : S0)[i % 3]; rows[i].material.map = m; rows[i].material.emissiveMap = m; }, hop(f) { rows.forEach((o, i) => { const y = f(i); o.position.y = 1.09 + y; this.up(i, y > .04); }); } };
});
