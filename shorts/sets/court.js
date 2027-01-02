// A painted basketball court between colourful flats. The hoop's rim is at true height next to people (people are about 1.35 tall, the rim is at 2.42).
import * as T from 'three';
import { BALL, BOX, TUBE, V, add, ball, beam, box, cv, cyl, floor, group, inst, leaves, reseed, rnd, rr, speck, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { fit, signboard } from '../engine/print.js';
import { sky } from './parts.js';

const RED = std({ color: 0xe0402e, roughness: .4 }), STEEL = std({ color: 0x5b6478, metalness: .3, roughness: .4 }), CREAM = std({ color: 0xfff3dc });
export const RIM = [.62, 2.42, -.95];

define('court', root => {
  reseed(44);
  sky(root, { top: [48, 120, 214], mid: [132, 196, 240], low: [255, 226, 186], dark: [214, 186, 206], light: [255, 250, 236], cover: .53, turn: 2.9, size: 1024 });
  const paint = cv(2048, 2048, (c, w, h) => {
    c.fillStyle = '#2f9c98'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff8a4c'; c.beginPath(); c.arc(1024, 900, 560, 0, 7); c.fill(); c.fillStyle = '#ffd15a'; c.beginPath(); c.arc(1024, 900, 230, 0, 7); c.fill();
    c.strokeStyle = '#fff8e6'; c.lineWidth = 16; c.beginPath(); c.arc(1024, 900, 560, 0, 7); c.stroke(); c.beginPath(); c.arc(1024, 900, 230, 0, 7); c.stroke(); c.strokeRect(120, 90, 1808, 1868); c.beginPath(); c.moveTo(120, 900); c.lineTo(1928, 900); c.stroke();
    for (let i = 0; i < 16000; i++) { c.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(30,20,50,.08)'; const r = rr(2, 7); c.fillRect(rnd() * w, rnd() * h, r, r); }
  });
  floor(root, std({ map: tex(paint), roughness: .7 }), 13, 13, 0, 0, -1.6); floor(root, std({ map: tex(speck('#b9b2ac', ['#cfc8c0', '#a09890', '#8d857e'], 6000, 2, 8), 20, 20) }), 120, 120, 0, -.02, -40);
  // flats
  const win = cols => cv(512, 768, (c, w, h) => { c.fillStyle = cols[0]; c.fillRect(0, 0, w, h); for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { const X = 24 + x * 122, Y = 22 + y * 124; c.fillStyle = cols[1]; c.fillRect(X - 8, Y - 8, 92, 96); c.fillStyle = rnd() > .75 ? '#ffe2a0' : '#7fb4d4'; c.fillRect(X, Y, 76, 80); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(X, Y + 50); c.lineTo(X + 50, Y); c.lineTo(X + 76, Y); c.lineTo(X, Y + 76); c.fill(); if (rnd() > .5) { c.fillStyle = cols[2]; c.fillRect(X - 10, Y + 84, 96, 16); for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff6a4d', '#ffd24a', '#5f9a3a'][i % 3]; c.beginPath(); c.arc(X + i * 15, Y + 82, 9, 0, 7); c.fill(); } } } });
  [['#ff9d7a', '#fff3dc', '#d8654a'], ['#ffd27a', '#fff3dc', '#c98a34'], ['#8fd0c0', '#fff8ec', '#4f9a8c'], ['#c9a4e0', '#fff3ff', '#8a64a8'], ['#ff9d7a', '#fff3dc', '#d8654a'], ['#9fc4f0', '#ffffff', '#5a86c0'], ['#ffd27a', '#fff3dc', '#c98a34']].forEach((k, i) => { const w = 5, h = [8.4, 6.6, 9.6, 7.2, 8.8, 6.9, 9][i], m = std({ map: tex(win(k)) }), s = std({ color: k[0] }), x = -15 + i * 5.05; const b = add(root, BOX, [s, s, s, s, m, s], x, h / 2, -17); b.scale.set(w, h, 5); box(root, std({ color: k[1] }), x, h + .1, -17, w + .2, .3, 5.3); box(root, std({ color: k[2] }), x + 1, h + .8, -17, .9, 1.4, .9); });
  for (const s of [-1, 1]) [0, 1, 2].forEach(i => { const k = [['#8fd0c0', '#fff8ec', '#4f9a8c'], ['#ff9d7a', '#fff3dc', '#d8654a'], ['#9fc4f0', '#ffffff', '#5a86c0']][(i + (s > 0 ? 1 : 0)) % 3], m = std({ map: tex(win(k)) }), o = std({ color: k[0] }), h = 7 + i; const b = add(root, BOX, [m, m, o, o, o, o], s * 13, h / 2, -13 + i * 5.5); b.scale.set(5, h, 5.2); });
  // chain-link fence, trees, benches
  const net = tex(cv(256, 256, (c, w) => { c.strokeStyle = '#7e8798'; c.lineWidth = 5; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.moveTo(i * 32 + 256, 0); c.lineTo(i * 32, 256); c.stroke(); } }), 12, 2); const f = add(root, new T.PlaneGeometry(26, 2.6), std({ map: net, alphaTest: .4, side: T.DoubleSide }), 0, 1.3, -8.4, false); f.castShadow = false;
  const post = []; for (let x = -13; x <= 13; x += 2.6) post.push(beam(V(x, 0, -8.4), V(x, 2.7, -8.4), .07)); post.push(beam(V(-13, 2.65, -8.4), V(13, 2.65, -8.4), .06)); inst(root, TUBE, STEEL, post);
  const L = [], tr = []; for (const [x, z, h] of [[-5, -10.4, 2.8], [4.8, -10.6, 3.2], [-9.5, -9.8, 3], [9.4, -10, 2.7], [-6.8, -4, 2.6], [6.9, -4.6, 2.9]]) { tr.push(beam(V(x, 0, z), V(x, h + .8, z), .24, '#6b4c38')); const c = ['#6fa83c', '#8fc24c', '#4f822c']; L.push({ p: [x, h + 1.3, z], r: [1.5, 1.4, 1.5], n: 1300, s: .16, c }, { p: [x + .8, h + .7, z + .5], r: [1, .9, 1], n: 500, s: .16, c }, { p: [x - .8, h + .7, z + .5], r: [1, .9, 1], n: 500, s: .16, c }); } leaves(root, L); inst(root, TUBE, std({}), tr);
  // the hoop
  const hoop = group(root); beamOn(hoop, V(RIM[0] + .1, 0, -2.7), V(RIM[0] + .1, 2.6, -2.5), .16, STEEL); beamOn(hoop, V(RIM[0] + .1, 2.55, -2.5), V(RIM[0], 2.75, -1.36), .11, STEEL);
  box(hoop, CREAM, RIM[0], 2.86, -1.32, 1.3, .92, .06); const bt = cv(650, 460, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e0402e'; c.lineWidth = 26; c.strokeRect(13, 13, w - 26, h - 26); c.lineWidth = 18; c.strokeRect(215, 190, 220, 180); }); const bp = add(hoop, new T.PlaneGeometry(1.3, .92), std({ map: tex(bt) }), RIM[0], 2.86, -1.288); bp.castShadow = false;
  add(hoop, new T.TorusGeometry(.3, .025, 10, 36), std({ color: 0xff6a24, roughness: .35 }), ...RIM).rotation.x = Math.PI / 2; box(hoop, RED, RIM[0], RIM[1], -1.27, .2, .08, .1);
  const strands = []; for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { let p; for (let k = 0; k <= 4; k++) { const a = i / 14 * 6.283 + s * k * .22, r = .29 - k * .032, q = V(RIM[0] + Math.cos(a) * r, RIM[1] - k * .1, RIM[2] + Math.sin(a) * r); if (p) strands.push(beam(p, q, .009, '#fffaf0')); p = q; } } inst(hoop, TUBE, std({}), strands);
  // height marks on a post
  const mark = group(root); cyl(mark, CREAM, 0, 1.45, 0, .05, 2.9); for (let i = 1; i <= 3; i++) { const p = add(mark, new T.PlaneGeometry(.46, .24), std({ map: tex(cv(460, 240, (c, w, h) => { c.fillStyle = ['#2f9c98', '#ff8a4c', '#e0402e'][i - 1]; c.fillRect(0, 0, w, h); fit(c, `${i} m`, w / 2, h / 2 + 8, 380, 200, 'Cap', '#fff8e6'); })) }), .29, i * .795, .07); p.castShadow = true; box(mark, RED, 0, i * .795, .02, .2, .04, .12); }
  // the gravity switch: a box with a big lever
  const lever = group(root), body = std({ color: 0x3b4a78, roughness: .45 }); box(lever, body, 0, .36, 0, .92, .72, .5); box(lever, CREAM, 0, .75, 0, 1, .07, .58); const face = add(lever, new T.PlaneGeometry(.84, .5), std({ map: tex(cv(840, 500, (c, w, h) => { c.fillStyle = '#ffd15a'; c.fillRect(0, 0, w, h); fit(c, 'GRAVITY', w / 2, 180, 760, 230, 'Cap', '#2a1526'); fit(c, 'OFF', 170, 390, 240, 130, 'Cap', '#e0402e'); fit(c, 'ON', w - 170, 390, 200, 130, 'Cap', '#2f8a4a'); c.fillStyle = '#2a1526'; c.fillRect(330, 384, 180, 12); })) }), 0, .4, .256); face.castShadow = false;
  const arm = group(lever, 0, .76, 0); cyl(arm, STEEL, 0, .34, 0, .045, .68); ball(arm, RED, 0, .72, 0, .125); cyl(lever, STEEL, 0, .78, 0, .16, .1);
  const lamp = ball(lever, std({ color: 0xffffff, emissive: 0xff3020, emissiveIntensity: 1 }), -.38, .84, .1, .075);
  // pancakes and a football
  const cake = () => { const g = group(root); cyl(g, std({ color: 0xe0a24a, roughness: .6 }), 0, 0, 0, .23, .055, .24, 30); cyl(g, std({ color: 0xb8722c, roughness: .6 }), 0, .025, 0, .2, .02, .21, 30); box(g, std({ color: 0xffec9a, roughness: .3 }), .02, .055, 0, .09, .04, .09); return g; }, cakes = [cake(), cake(), cake(), cake()];
  const foot = group(root); ball(foot, std({ color: 0xffffff, roughness: .35 }), 0, 0, 0, .17); { const ico = new T.IcosahedronGeometry(1, 0).attributes.position, seen = []; for (let i = 0; i < ico.count; i++) { const v = V(ico.getX(i), ico.getY(i), ico.getZ(i)); if (seen.some(s => s.distanceTo(v) < .1)) continue; seen.push(v); const d = add(foot, new T.CircleGeometry(.062, 5), std({ color: 0x241a2c, side: T.DoubleSide }), v.x * .1715, v.y * .1715, v.z * .1715); d.lookAt(v.clone().multiplyScalar(9)); d.castShadow = false; } }
  return {
    hoop, mark, lever, cakes, foot,
    reset() { for (const o of [mark, lever, foot, ...cakes]) { o.visible = false; o.scale.setScalar(1); o.rotation.set(0, 0, 0); } hoop.visible = true; },
    set(o, x, y, z, rx = 0, ry = 0, rz = 0) { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); },
    pull(k) { arm.rotation.z = (.5 - k) * -1.5; lamp.material.emissive.set(k < .5 ? 0x30ff60 : 0xff3020); }, // 0 on (right), 1 off (left)
  };
});
function beamOn(g, a, b, w, m) { const o = add(g, TUBE, m); const d = V(0, 0, 0).subVectors(b, a); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); o.scale.set(w / 2, d.length(), w / 2); }
