// André Poisson's scrapyard.
import * as T from 'three';
import { BOX, V, add, beam, cv, inst, lerp, reseed, rnd, rr, speck, std, tex, box } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { put } from '../engine/print.js';
import { sky } from './parts.js';

define('yard', root => {
  reseed(41);
  sky(root, { turn: 1.3, low: [255, 190, 132], cover: .53, size: 1024 });
  const dirt = speck('#7c6250', ['#93765d', '#5d4a40', '#a98a6c', '#4c4040'], 6000, 3, 14);
  add(root, new T.PlaneGeometry(70, 70), std({ map: tex(dirt, 14, 14), bumpMap: tex(dirt, 14, 14, false), bumpScale: 4 })).rotation.x = -Math.PI / 2;
  // corrugated fence
  const cor = cv(512, 512, (c, w, h) => {
    for (let x = 0; x < w; x++) { const v = .5 + .5 * Math.sin(x / w * Math.PI * 2 * 16); c.fillStyle = `rgb(${90 + 70 * v},${108 + 66 * v},${112 + 58 * v})`; c.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${rr(150, 200)},${rr(70, 100)},40,${rr(.1, .5)})`; c.fillRect(rnd() * w, rnd() * h, rr(3, 14), rr(20, 150)); }
  });
  for (let i = 0; i < 9; i++) box(root, std({ map: tex(cor), metalness: .25, roughness: .55, color: [0xffffff, 0xffd2ae, 0xc9e2dd][i % 3] }), -12 + i * 3, 1.9 + rr(-.2, .3), -9.5 + rr(-.1, .1), 3, 3.9, .08);
  const name = cv(1200, 260, (c, w, h) => { c.fillStyle = '#e8b84a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a2418'; c.lineWidth = 14; c.strokeRect(18, 18, w - 36, h - 36); put(c, 'A. POISSON · SCRAP METAL', w / 2, h / 2 + 8, 108, 'Cap', '#4a2418', w - 110); });
  box(root, std({ color: 0x4a2418 }), .1, 4.55, -9.3, 5.3, 1.2, .08); add(root, new T.PlaneGeometry(5.2, 1.12), std({ map: tex(name) }), .1, 4.55, -9.25);

  // heaps of metal
  const metal = std({ metalness: .45, roughness: .42 }), rust = ['#b5602c', '#8f4a28', '#6f7f8c', '#97a4ab', '#c9822f', '#4f6a70', '#d8a04a', '#3f4a55'], boxes = [], pipes = [], gears = [], rings = [];
  for (const [cx, cz, r, h] of [[-3.6, -5, 2.6, 2.7], [3.9, -5.4, 3, 3.7], [.4, -7.2, 2.6, 2], [-5, -1.5, 1.6, 1.1], [4.8, -1.6, 1.7, 1.3]]) {
    add(root, new T.ConeGeometry(r * .9, h * .9, 12), std({ color: 0x4a3830 }), cx, h * .42, cz).scale.z = .6;
    for (let i = 0; i < 200; i++) {
      const a = rnd() * 6.28, q = Math.sqrt(rnd()), k = i % 5;
      const o = { p: [cx + Math.cos(a) * q * r, (1 - q) * h * rr(.75, 1.05) + .12, cz + Math.sin(a) * q * r * .6], r: [rnd() * 6, rnd() * 6, rnd() * 6], c: rust[Math.floor(rnd() * 8)] };
      if (k < 2) { o.s = [rr(.3, 1.1), rr(.04, .1), rr(.2, .7)]; boxes.push(o); }
      else if (k == 2) { const w = rr(.05, .13); o.s = [w, rr(.9, 2.2), w]; pipes.push(o); }
      else if (k == 3) { const s = rr(.25, .55); o.s = [s, s, s]; gears.push(o); }
      else { const s = rr(.2, .5); o.s = [s, s, s]; rings.push(o); }
    }
  }
  const sh = new T.Shape();
  for (let i = 0; i < 12; i++) for (const [d, rad] of [[0, .78], [.12, 1], [.28, 1], [.4, .78]]) { const b = i / 12 * 6.283 + d; i == 0 && d == 0 ? sh.moveTo(rad, 0) : sh.lineTo(Math.cos(b) * rad, Math.sin(b) * rad); }
  const hole = new T.Path(); hole.absarc(0, 0, .34, 0, 6.29, true); sh.holes.push(hole);
  const gear = new T.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 });
  inst(root, BOX, metal, boxes); inst(root, new T.CylinderGeometry(1, 1, 1, 12), metal, pipes); inst(root, gear, metal, gears); inst(root, new T.TorusGeometry(1, .2, 8, 20), metal, rings);
  // crane
  const y = '#e3a530', crane = [];
  for (let i = 0; i < 9; i++) {
    const P = t => [V(lerp(8.5, 1, t), lerp(1, 9, t), -8.4), V(lerp(8.5, 1, t) - .5, lerp(1, 9, t) - .5, -8.4)], p = P(i / 9), q = P((i + 1) / 9);
    crane.push(beam(p[0], q[0], .14, y), beam(p[1], q[1], .14, y), beam(p[0], q[1], .08, y), beam(p[1], q[0], .08, y));
  }
  crane.push(beam(V(1, 9, -8.4), V(1, 5.4, -8.4), .05, '#222'), { p: [1, 5.2, -8.4], s: [1.3, .4, 1.3], c: '#c8432c' });
  inst(root, BOX, std({}), crane);
  // loose pieces that crash down around Poisson. fall(u): seconds since they started; fall(9) = lying still
  const loose = [];
  for (let i = 0; i < 9; i++) {
    const m = add(root, i % 2 ? gear : BOX, std({ color: rust[(i * 3) % 8], metalness: .45, roughness: .4 })), s = rr(.25, .5);
    m.scale.set(s, s * (i % 2 ? 1 : .2), s); loose.push({ m, x: (i % 2 ? 1 : -1) * rr(1.3, 2.6), z: rr(-2.6, -.8), d: i * .05, v: rr(-4, 4) });
  }
  const fall = u => loose.forEach(s => {
    const f = u - s.d, g = Math.max(0, Math.min(1, f / .38)), b = f > .38 ? Math.abs(Math.sin(Math.min(1, (f - .38) / .3) * Math.PI)) * .22 : 0;
    s.m.position.set(s.x, lerp(5.5, .15, g * g) + b, s.z); s.m.rotation.set(g * s.v + .4, s.v, g * s.v * .7);
  });
  return { fall };
});
