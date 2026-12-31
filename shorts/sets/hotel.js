// The Hôtel de Crillon: the front with its columns and red carpet, and a gilded salon inside.
import * as T from 'three';
import { BOX, V, ball, beam, box, clouds, cv, cyl, floor, glow, group, inst, lathe, leaves, mix, panel, pixels, reseed, rnd, rr, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { fit, put } from '../engine/print.js';
import { eiffel, halo, lampposts, sky } from './parts.js';

const stoneT = (base = [226, 204, 166]) => pixels(512, 512, (u, v) => mix(base.map(c => c * .84), base.map(c => c * 1.06), clouds(u, v, 6, 6)));
// cloth that hangs in folds: w wide, h tall, its top edge at the group's origin
export function drape(parent, col, x, y, z, w, h, folds = 7, depth = .07, turn = 0) {
  const g = new T.PlaneGeometry(w, h, folds * 10, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = (p.getX(i) / w + .5) * folds * 6.283, d = .55 + .45 * (.5 - p.getY(i) / h); p.setZ(i, Math.sin(a) * depth * d + Math.sin(a * .37 + 1) * depth * .4); }
  g.translate(0, -h / 2, 0); g.computeVertexNormals();
  const m = new T.Mesh(g, std({ color: col, roughness: .8, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = turn; m.castShadow = m.receiveShadow = true; parent.add(m);
  return m;
}

define('hotel', root => {
  reseed(31);
  sky(root, { top: [62, 92, 170], mid: [196, 160, 176], low: [255, 190, 128], dark: [176, 122, 150], light: [255, 214, 170], turn: .7, size: 1024 });
  const stone = std({ map: tex(stoneT(), 2, 2) }), pale = std({ color: 0xf2e2c2 }), shadow = std({ color: 0x4a4358 }), gold = std({ color: 0xf0b848, metalness: .55, roughness: .3, emissive: 0x7a4a08, emissiveIntensity: .5 });
  const warm = new T.MeshBasicMaterial({ map: tex(cv(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#f0983c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(180,70,40,.55)'; c.fillRect(0, 0, w * .2, h); c.fillRect(w * .8, 0, w * .2, h); c.fillStyle = '#fff6dc'; c.fillRect(w / 2 - 7, 0, 14, h); for (const y of [.3, .62]) c.fillRect(0, h * y, w, 11); })) });
  // paving
  const pave = cv(1024, 1024, (c, w, h) => { c.fillStyle = '#8d7f76'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 12; x++) { c.fillStyle = ['#b3a291', '#a59483', '#c0af9b', '#9b8b7d'][Math.floor(rnd() * 4)]; c.fillRect(x * 92 + (y % 2) * 46 + 3, y * 64 + 3, 87, 59); } });
  floor(root, std({ map: tex(pave, 7, 7), bumpMap: tex(pave, 7, 7, false), bumpScale: 1.5, roughness: .7 }), 60, 40, 0, 0, 0);

  const wallZ = -7, bays = 7, bw = 2.7, X = i => (i - (bays - 1) / 2) * bw;
  box(root, stone, 0, 9, wallZ - 2.2, bays * bw + 7, 18, 1); // main wall
  box(root, stone, 0, .35, wallZ + .3, bays * bw + 7.4, .7, .5);
  const joints = [], cols = [], capitals = [], rails = [];
  for (let i = 0; i <= bays; i++) { // ground floor piers with cut-stone bands
    const x = X(i) - bw / 2;
    box(root, stone, x, 2.3, wallZ, .95, 4.6, 1.3);
    for (let k = 0; k < 8; k++) joints.push({ p: [x, .5 + k * .56, wallZ + .02], s: [.99, .035, 1.34], c: '#a48a68' });
  }
  for (let i = 0; i < bays; i++) {
    const x = X(i), sh = new T.Shape(); // the arch over each bay
    sh.moveTo(-bw / 2, 0); sh.lineTo(-bw / 2, 1.75); sh.lineTo(bw / 2, 1.75); sh.lineTo(bw / 2, 0); sh.lineTo(bw / 2 - .47, 0); sh.absarc(0, 0, bw / 2 - .47, 0, Math.PI, false); sh.closePath();
    const a = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 1.25, bevelEnabled: false }), stone); a.position.set(x, 3.05, wallZ - .62); a.castShadow = a.receiveShadow = true; root.add(a);
    box(root, pale, x, 4.2, wallZ + .66, .3, .62, .12); // keystone
    box(root, shadow, x, 2.2, wallZ - 1.65, bw, 4.6, .1); panel(root, warm, x, i === 3 ? 1.75 : 2.05, wallZ - 1.58, i === 3 ? 1.65 : 1.25, i === 3 ? 3.5 : 2.7);
    panel(root, warm, x, 7.75, wallZ - 1.66, 1.25, 3); panel(root, warm, x, 11, wallZ - 1.66, 1.15, 1.5); // rooms behind the columns
    for (const [y, h] of [[7.75, 3.3], [11, 1.8]]) box(root, pale, x, y, wallZ - 1.69, 1.55, h, .06);
  }
  box(root, pale, 0, 4.95, wallZ + .1, bays * bw + 1.6, .42, 1.7); box(root, stone, 0, 5.3, wallZ, bays * bw + 1.3, .35, 1.4);
  for (let i = 0; i <= bays; i++) { // the famous colonnade
    const x = X(i) - bw / 2;
    cols.push({ p: [x, 9.2, wallZ + .1], s: [.36, 6.4, .36] }); for (const [y, s, h] of [[5.75, .52, .5], [6.05, .44, .16]]) capitals.push({ p: [x, y, wallZ + .1], s: [s, h, s] });
    for (const [y, s, h] of [[12.35, .42, .3], [12.6, .5, .26], [12.85, .58, .2]]) capitals.push({ p: [x, y, wallZ + .1], s: [s, h, s] });
  }
  inst(root, new T.CylinderGeometry(.86, 1, 1, 20), stone, cols); inst(root, new T.CylinderGeometry(1, 1, 1, 8), pale, capitals);
  box(root, pale, 0, 13.35, wallZ + .1, bays * bw + 1.8, .8, 1.9); box(root, stone, 0, 14, wallZ + .1, bays * bw + 2.6, .4, 2.4);
  for (let x = -10; x <= 10; x += .3) { rails.push({ p: [x, 5.85, wallZ + .72], s: [.1, .72, .1], c: '#e6d2ac' }, { p: [x, 14.6, wallZ + .8], s: [.1, .8, .1], c: '#e6d2ac' }); }
  for (const y of [6.24, 15.05]) box(root, pale, 0, y, wallZ + .74, bays * bw + 1.6, .12, .26);
  inst(root, BOX, std({}), rails); inst(root, BOX, std({}), joints);

  // glass canopy, name, flags
  const can = group(root, 0, 3.62, wallZ + 1.6);
  box(can, gold, 0, 0, 0, 3.4, .1, 2.3); box(can, std({ color: 0x8f2433, roughness: .7 }), 0, .27, 1.16, 3.5, .5, .06);
  for (let i = 0; i < 24; i++) ball(can, gold, -1.7 + i * .148, -.03, 1.16, .045);
  const crest = cv(1600, 230, (c, w, h) => { c.strokeStyle = '#ffd98a'; c.lineWidth = 9; c.strokeRect(24, 22, w - 48, h - 44); for (let i = 0; i < 13; i++) put(c, i === 6 ? 'C' : '❦', 100 + i * 116.6, h / 2 + 8, i === 6 ? 170 : 86, 'Head', '#ffd98a'); });
  panel(can, new T.MeshBasicMaterial({ map: tex(crest), transparent: true }), 0, .28, 1.2, 3.3, .46);
  const big = cv(2400, 330, (c, w, h) => { fit(c, 'HÔTEL DE CRILLON', w / 2 + 5, h / 2 + 26, w - 40, 300, 'Head', 'rgba(70,30,20,.75)'); fit(c, 'HÔTEL DE CRILLON', w / 2, h / 2 + 18, w - 40, 300, 'Head', '#ffcf6e'); });
  box(root, std({ color: 0x3a2738 }), 0, 6.95, wallZ + 1.02, 5.3, 1.05, .1); box(root, gold, 0, 6.95, wallZ + 1, 5.46, 1.2, .08);
  panel(root, new T.MeshBasicMaterial({ map: tex(big), transparent: true, color: new T.Color(1.25, 1.2, 1.1) }), 0, 6.95, wallZ + 1.08, 5, .69);
  const flags = [-2.1, 2.1].map(x => {
    const g = group(root, x * 1.55, 8.3, wallZ + .9), pole = cyl(g, gold, 0, 0, .5, .03, 1.9); pole.rotation.x = 1;
    const cloth = cv(300, 200, c => ['#2f56b0', '#fffdf6', '#d8352a'].forEach((q, i) => { c.fillStyle = q; c.fillRect(i * 100, 0, 100, 200); }));
    const f = panel(g, std({ map: tex(cloth), side: T.DoubleSide }), 0, -.2, 1.1, 1.3, .86); f.geometry = new T.PlaneGeometry(1.3, .86, 14, 4); return f;
  });
  const wave = t => flags.forEach((f, k) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5 - t * 7 + k) * .07 * (p.getX(i) + .75)); p.needsUpdate = true; f.geometry.computeVertexNormals(); });

  // red carpet along the front, brass posts with ropes, orange trees in tubs, lamps
  const carpet = cv(512, 512, (c, w, h) => { c.fillStyle = '#b3202b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.globalAlpha = .12; c.fillStyle = i % 2 ? '#7d0f1c' : '#e04a4f'; c.fillRect(rnd() * w, rnd() * h, 5, 2); } c.globalAlpha = 1; c.fillStyle = '#e8b84a'; c.fillRect(0, 26, w, 16); c.fillRect(0, h - 42, w, 16); });
  box(root, std({ map: tex(carpet, 9, 1), roughness: .95 }), 0, .015, 0, 26, .03, 2.3); box(root, std({ map: tex(carpet, 1, 1), roughness: .95 }), 0, .012, -3.6, 2.4, .024, 5.4);
  const rope = [], posts = [];
  for (let i = 0; i < 9; i++) {
    const x = -8.8 + i * 2.2; if (Math.abs(x) < .4) continue;
    lathe(root, gold, [[0, 0], [.17, 0], [.16, .04], [.03, .08], [.028, .92], [.05, .94], [.055, 1], [0, 1.05]], x, 0, -1.5);
    if (i < 8 && Math.abs(x + 1.1) > 1.3) for (let k = 0; k < 10; k++) { const P = q => V(x + 2.2 * q, .93 - Math.sin(q * Math.PI) * .26, -1.5); rope.push(beam(P(k / 10), P((k + 1) / 10), .055, '#8f2433')); }
  }
  inst(root, new T.CylinderGeometry(.5, .5, 1, 8), std({ roughness: .9 }), rope);
  const L = [];
  for (const x of [-7.4, -4.6, 4.6, 7.4, -1.75, 1.75]) { box(root, std({ color: 0xf3ead6 }), x, .38, -4.3, .72, .76, .72); cyl(root, std({ color: 0x6b4a34 }), x, 1.1, -4.3, .06, .9); L.push({ p: [x, 1.95, -4.3], r: [.62, .62, .62], n: 900, s: .09, c: ['#4d7a35', '#6b9a43', '#3b6230'] }); for (let k = 0; k < 11; k++) { const a = rnd() * 6.28, b = rr(-.6, 1); ball(root, std({ color: 0xf08a2c, roughness: .5 }), x + Math.cos(a) * .6 * Math.cos(b), 1.95 + Math.sin(b) * .6, -4.3 + Math.sin(a) * .6 * Math.cos(b), .06); } }
  leaves(root, L);
  lampposts(root, [[-3.2, -2.6], [3.2, -2.6], [-9.2, -2.6], [9.2, -2.6]], 2.2); for (const x of [-3.2, 3.2]) halo(root, x, 3.75, -2.5, 1.7, 0xffb85a, .4);
  return { wave };
});

define('salon', root => {
  reseed(37);
  const cream = std({ map: tex(stoneT([240, 226, 200]), 2, 2), roughness: .75 }), gold = std({ color: 0xe9b54a, metalness: .5, roughness: .34, emissive: 0x5a3806, emissiveIntensity: .45 }), marble = std({ map: tex(stoneT([236, 214, 196]), 1, 1), roughness: .35 });
  // parquet and a rug
  const parquet = cv(1024, 1024, (c, w, h) => {
    c.fillStyle = '#5c3a22'; c.fillRect(0, 0, w, h);
    for (let y = -1; y < 17; y++) for (let x = -1; x < 9; x++) for (const s of [0, 1]) { c.save(); c.translate(x * 128 + s * 64, y * 64 + 32); c.rotate(s ? Math.PI / 4 : -Math.PI / 4); c.fillStyle = ['#a8703e', '#94602f', '#b98249', '#8a5629'][Math.floor(rnd() * 4)]; c.fillRect(-46, -11, 92, 22); c.restore(); }
  });
  floor(root, std({ map: tex(parquet, 5, 6), roughness: .38 }), 12, 14);
  const rug = cv(1024, 1024, (c, w, h) => {
    c.fillStyle = '#8f2433'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b84a'; for (const [o, q] of [[36, 14], [70, 5], [150, 8]]) { c.lineWidth = q; c.strokeRect(o, o, w - 2 * o, h - 2 * o); }
    c.fillStyle = '#27406b'; c.fillRect(82, 82, w - 164, 60); c.fillRect(82, h - 142, w - 164, 60); c.fillRect(82, 82, 60, h - 164); c.fillRect(w - 142, 82, 60, h - 164);
    c.fillStyle = '#e8b84a'; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * 250, h / 2 + Math.sin(a) * 250, 16, 34, a, 0, 7); c.fill(); }
    c.fillStyle = '#d98a5a'; c.beginPath(); c.arc(w / 2, h / 2, 170, 0, 7); c.fill(); c.fillStyle = '#8f2433'; for (let i = 0; i < 8; i++) { c.save(); c.translate(w / 2, h / 2); c.rotate(i * Math.PI / 4); c.beginPath(); c.ellipse(0, -90, 26, 66, 0, 0, 7); c.fill(); c.restore(); }
  });
  floor(root, std({ map: tex(rug), roughness: .95 }), 5, 5, 0, .012, -.2);

  // a wall of framed panels, facing +z before it is turned
  const wall = (x, z, w, turn, gaps = []) => {
    const g = group(root, x, 0, z), l = [], n = Math.round(w / 1.55); g.rotation.y = turn;
    box(g, cream, 0, 2.7, -.06, w, 5.4, .12);
    const frame = (x, y, a, b, t = .05) => l.push({ p: [x, y + b / 2, .02], s: [a, t, .05] }, { p: [x, y - b / 2, .02], s: [a, t, .05] }, { p: [x - a / 2, y, .02], s: [t, b, .05] }, { p: [x + a / 2, y, .02], s: [t, b, .05] });
    for (let i = 0; i < n; i++) { const X = (i + .5) / n * w - w / 2; if (gaps.some(q => Math.abs(q[0] - X) < q[1])) continue; frame(X, 2.75, w / n * .74, 3); frame(X, 2.75, w / n * .74 - .16, 2.84, .018); frame(X, .58, w / n * .74, .62); }
    l.push({ p: [0, .11, .03], s: [w, .22, .08] }, { p: [0, 1.04, .03], s: [w, .07, .1] }, { p: [0, 4.75, .06], s: [w, .1, .16] }, { p: [0, 5.05, .14], s: [w, .2, .34] }); for (let i = 0; i < w * 4; i++) l.push({ p: [-w / 2 + (i + .5) / 4, 4.89, .12], s: [.11, .13, .16] });
    inst(g, BOX, gold, l);
    return g;
  };
  const back = wall(0, -5, 10, 0, [[0, 1.2], [-3, .9], [3, .9]]), front = wall(0, 5.6, 10, Math.PI, [[0, 1.1]]);
  wall(-5, 0, 11, Math.PI / 2); wall(5, 0, 11, -Math.PI / 2);
  box(root, cream, 0, 5.45, 0, 10.2, .1, 11.4);

  // tall windows; the real tower stands outside the middle one
  const view = cv(900, 1500, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5f9bd6'); g.addColorStop(.6, '#bcd9ee'); g.addColorStop(.86, '#ffe2b4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,248,236,.85)'; for (const [x, y, r] of [[180, 330, 90], [270, 350, 120], [380, 345, 80], [690, 560, 90], [780, 575, 110], [600, 585, 60]]) { c.beginPath(); c.ellipse(x, y, r, r * .42, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 18; i++) { c.fillStyle = ['#d9c4a0', '#c9b28c', '#e6d3ae'][i % 3]; const H = rr(90, 190); c.fillRect(i * 52, h - 150 - H, 54, H + 200); c.fillStyle = '#7f8fa3'; c.fillRect(i * 52, h - 150 - H - 24, 54, 26); }
    c.fillStyle = '#6f8f35'; c.fillRect(0, h - 170, w, 200); c.fillStyle = '#87a83f'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(rnd() * w, h - 160 + rnd() * 30, rr(18, 44), 0, 7); c.fill(); }
  });
  const viewM = new T.MeshBasicMaterial({ map: tex(view), color: new T.Color(1.15, 1.12, 1.05) });
  for (const [x, w] of [[0, 2.1], [-3, 1.35], [3, 1.35]]) {
    const g = group(back, x, 0, 0), v = panel(g, viewM, 0, 2.5, .01, w, 4.3); v.castShadow = false;
    const l = []; for (const [a, y, b, h] of [[0, 4.66, w + .3, .14], [-w / 2 - .05, 2.5, .12, 4.4], [w / 2 + .05, 2.5, .12, 4.4], [0, 2.5, .07, 4.3], [0, 3.6, w, .07], [0, 1.7, w, .05], [-w / 4, 2.5, .035, 4.3], [w / 4, 2.5, .035, 4.3], [0, .3, w + .2, .12]]) l.push({ p: [a, y, .05], s: [b, h, .1] });
    inst(g, BOX, std({ color: 0xfff8e8 }), l);
    for (const s of [-1, 1]) { drape(g, 0xa3202f, s * (w / 2 + .12), 4.85, .24, .62, 4.8, 5); box(g, gold, s * (w / 2 + .12), 1.75, .26, .5, .09, .24); }
    drape(g, 0xa3202f, 0, 4.95, .3, w + 1, .62, 9, .06); box(g, gold, 0, 4.97, .32, w + 1.15, .1, .16);
  }
  const real = eiffel(back, ['#a9713f', '#b87f48', '#9a6538']); real.scale.set(.052, .052, .0006); real.position.set(0, .72, .025);

  // door, paintings and sconces on the wall behind the audience
  box(front, std({ color: 0xf6ead0 }), 0, 1.75, .02, 2, 3.5, .1); inst(front, BOX, gold, [[-1.05, 1.75, .12, 3.6], [1.05, 1.75, .12, 3.6], [0, 3.56, 2.3, .16], [0, 1.75, .04, 3.4], ...[-.5, .5].flatMap(x => [[x, 2.6, .74, .05], [x, 1.35, .74, .05], [x, .3, .74, .05], [x - .37, 1.45, .05, 2.3], [x + .37, 1.45, .05, 2.3]])].map(([x, y, w, h]) => ({ p: [x, y, .09], s: [w, h, .05] })));
  const canvas = i => cv(500, 640, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#3f5a4a', '#6b3a2c'][i]); g.addColorStop(1, ['#1f2f2a', '#2f1a18'][i]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = ['#2b2333', '#7a2430'][i]; c.beginPath(); c.ellipse(w / 2, h + 40, 210, 260, 0, 0, 7); c.fill(); c.fillStyle = '#eebf98'; c.beginPath(); c.ellipse(w / 2, 270, 92, 118, 0, 0, 7); c.fill();
    c.fillStyle = '#efe6d8'; for (const [x, y, r] of [[-86, 230, 48], [86, 230, 48], [-60, 160, 52], [60, 160, 52], [0, 140, 58], [-98, 310, 40], [98, 310, 40]]) { c.beginPath(); c.arc(w / 2 + x, y, r, 0, 7); c.fill(); }
    c.fillStyle = '#2a1526'; for (const x of [-34, 34]) { c.beginPath(); c.arc(w / 2 + x, 262, 9, 0, 7); c.fill(); } c.strokeStyle = '#2a1526'; c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2 - 28, 330); c.quadraticCurveTo(w / 2, 318, w / 2 + 28, 330); c.stroke();
  });
  [-1, 1].forEach((s, i) => { const g = group(front, s * 2.45, 2.75, .06); box(g, gold, 0, 0, 0, 1.3, 1.62, .1); panel(g, std({ map: tex(canvas(i)) }), 0, 0, .06, 1.08, 1.4); });
  const sconce = (p, x, y, z) => { const g = group(p, x, y, z); lathe(g, gold, [[0, -.24], [.05, -.2], [.02, -.06], [.1, 0], [.1, .02], [0, .02]]); for (const s of [-1, 0, 1]) { cyl(g, std({ color: 0xfff8e8 }), s * .13, .12, .06, .02, .2); ball(g, glow(0xffd890, 2), s * .13, .27, .06, .024, .05); } halo(g, 0, .28, .14, .95, 0xffb85a, .5); };
  for (const x of [-1.55, 1.55, -3.5, 3.5]) sconce(front, x, 2.7, .1); for (const x of [-1.75, 1.75]) sconce(back, x, 2.6, .1);

  // chandelier
  const ch = group(root, 0, 3.72, .3), arms = [], drops = [], flames = glow(0xffe0a0, 2.4), wax = std({ color: 0xfff8e8 });
  cyl(ch, gold, 0, 1, 0, .025, 1.5); lathe(ch, gold, [[0, -.3], [.06, -.26], [.12, -.1], [.05, .1], [.09, .3], [.03, .5], [0, .52]]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = i % 2 ? .82 : .55, y = i % 2 ? 0 : .28, P = V(Math.cos(a) * r, y, Math.sin(a) * r); arms.push(beam(V(0, y - .12, 0), P, .035)); cyl(ch, wax, P.x, y + .1, P.z, .024, .2); const f = ball(ch, flames, P.x, y + .25, P.z, .026, .055); f.castShadow = false; for (let k = 0; k < 5; k++) drops.push({ p: [P.x * (.5 + k * .13), y - .1 - k * .045, P.z * (.5 + k * .13)], s: [.02, .042, .02] }); drops.push({ p: [P.x, y - .14, P.z], s: [.03, .07, .03] }); }
  inst(ch, BOX, gold, arms); inst(ch, new T.OctahedronGeometry(1), std({ color: 0xffffff, roughness: .08, metalness: .1, emissive: 0xffd9a0, emissiveIntensity: .35 }), drops); halo(ch, 0, .2, .2, 3.2, 0xffb85a, .32);

  // round table with the model tower on its stand; topple(k) knocks it over (0 standing, 1 flat)
  const tb = group(root, 0, 0, -1.6);
  lathe(tb, gold, [[0, 0], [.36, 0], [.34, .06], [.1, .14], [.07, .4], [.12, .58], [.2, .7], [0, .72]]); cyl(tb, marble, 0, .745, 0, .78, .05); cyl(tb, gold, 0, .72, 0, .79, .03);
  const model = group(tb, 0, .77, 0), pivot = group(model, .24, 0, 0), m = eiffel(pivot, ['#e8b84a', '#f3cf7c', '#c9923a']); m.scale.setScalar(.0165); m.position.set(-.24, .04, 0);
  box(pivot, std({ color: 0x4a2616, roughness: .4 }), -.24, .02, 0, .48, .04, .48);
  return { table: tb, tilt: a => { pivot.rotation.z = -a; } };
});
