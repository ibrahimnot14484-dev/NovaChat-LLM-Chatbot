// A cell on Alcatraz, with a surprisingly good view.
import * as T from 'three';
import { BOX, beam, box, clouds, cv, cyl, floor, group, hash, inst, lathe, mix, panel, pixels, reseed, rnd, rr, std, tex, V } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { miniTower, put, signboard } from '../engine/print.js';
import { eiffel, halo } from './parts.js';

define('cell', root => {
  reseed(67);
  const stone = pixels(1024, 1024, (u, v) => {
    const y = v * 8, r = Math.floor(y), x = u * 4 + (r % 2) * .5, e = Math.min(y % 1, 1 - y % 1) < .03 || Math.min(x % 1, 1 - x % 1) < .015, n = clouds(u, v, 7, 5), k = hash(r * 7 + Math.floor(x) % 4), drip = Math.max(0, clouds(u, v * .1, 24, 3) - .56) * 2.4;
    return e ? [74, 80, 92] : mix(mix([128, 136, 146], [168, 174, 178], n * .7 + k * .3), [96, 104, 104], drip);
  });
  const wall = std({ map: tex(stone, 1.2, 1.2), roughness: .95 }), iron = std({ color: 0x3b414d, metalness: .5, roughness: .45 });
  const ad = signboard('FOR SALE', 'cosy room, sea view', '#fff3d6', '#c8261f', 760, 460), wx = .62, wy = 2.32, ww = 1.06, wh = .92, z = -1.6; // the wall is built around the window
  for (const [x0, x1, y0, y1] of [[-2, 2, 0, wy - wh / 2], [-2, 2, wy + wh / 2, 3.6], [-2, wx - ww / 2, wy - wh / 2, wy + wh / 2], [wx + ww / 2, 2, wy - wh / 2, wy + wh / 2]]) {
    const w = x1 - x0, h = y1 - y0, b = new T.BoxGeometry(w, h, .4), p = b.attributes.position, uv = b.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + (x0 + x1) / 2) / 4, (p.getY(i) + (y0 + y1) / 2) / 4);
    const m = new T.Mesh(b, wall); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; root.add(m);
  }
  for (const s of [-1, 1]) box(root, wall, s * 1.95, 1.8, .4, .2, 3.6, 5); box(root, std({ map: tex(stone, 1, 1), color: 0xb0b4bc }), 0, 3.6, .4, 4, .1, 5);
  floor(root, std({ map: tex(pixels(512, 512, (u, v) => { const n = clouds(u, v, 6, 6); return mix([84, 88, 98], [126, 130, 138], n); }), 1.5, 2), roughness: .6 }), 4, 6, 0, 0, .6);
  // the view: bay, bridge, gulls, one small sailing boat
  const view = cv(1200, 1050, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h * .62); g.addColorStop(0, '#5fa3dc'); g.addColorStop(1, '#fbe3bd'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,250,240,.9)'; for (const [x, y, r] of [[260, 200, 90], [350, 220, 120], [460, 210, 80], [900, 300, 80], [980, 315, 110]]) { c.beginPath(); c.ellipse(x, y, r, r * .4, 0, 0, 7); c.fill(); }
    c.fillStyle = '#7f98a8'; c.beginPath(); c.moveTo(0, h * .62); c.quadraticCurveTo(180, h * .46, 420, h * .62); c.fill(); c.beginPath(); c.moveTo(780, h * .62); c.quadraticCurveTo(1040, h * .42, w, h * .56); c.lineTo(w, h * .62); c.fill();
    c.fillStyle = '#2f86a6'; c.fillRect(0, h * .62, w, h); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 60; i++) c.fillRect(rnd() * w, h * .64 + rnd() * h * .36, rr(20, 90), 4);
    c.strokeStyle = '#d0482f'; c.lineWidth = 15; for (const x of [360, 800]) { c.beginPath(); c.moveTo(x, h * .64); c.lineTo(x, h * .3); c.stroke(); } c.lineWidth = 11; c.beginPath(); c.moveTo(0, h * .565); c.lineTo(w, h * .565); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(60, h * .56); c.quadraticCurveTo(260, h * .5, 360, h * .305); c.quadraticCurveTo(580, h * .76, 800, h * .305); c.quadraticCurveTo(900, h * .5, 1110, h * .56); c.stroke();
    c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(560, h * .8); c.lineTo(560, h * .66); c.lineTo(640, h * .8); c.fill(); c.fillStyle = '#8f3a2c'; c.beginPath(); c.moveTo(520, h * .81); c.lineTo(660, h * .81); c.lineTo(636, h * .845); c.lineTo(546, h * .845); c.fill();
    c.strokeStyle = '#3a3a48'; c.lineWidth = 7; for (const [x, y] of [[620, 170], [700, 130], [150, 330]]) { c.beginPath(); c.arc(x - 20, y + 10, 22, Math.PI * 1.1, Math.PI * 1.9); c.arc(x + 20, y + 10, 22, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  });
  const v = panel(root, new T.MeshBasicMaterial({ map: tex(view), color: new T.Color(1.35, 1.3, 1.22), fog: false }), wx, wy, z - .3, 1.5, 1.31); v.castShadow = false; halo(root, wx, wy, z + .32, 2.2, 0xffe2b0, .22);
  for (let i = 0; i < 5; i++) cyl(root, iron, wx - ww / 2 + (i + .5) * ww / 5, wy, z + .05, .022, wh); box(root, std({ color: 0x9aa0a6 }), wx, wy - wh / 2 - .03, z + .22, ww + .16, .07, .16);
  // light falling in from the window
  const ray = new T.Mesh(new T.PlaneGeometry(1.2, 3.3), new T.MeshBasicMaterial({ transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, color: 0xffe2b0, fog: false, map: tex(cv(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); })) }));
  ray.position.set(.36, 1.2, -.62); ray.rotation.set(-.62, 0, -.2); root.add(ray);

  // chalk: the days, and his best work
  const chalk = cv(900, 1100, (c, w, h) => {
    c.strokeStyle = 'rgba(250,250,245,.88)'; c.lineWidth = 11; c.lineCap = 'round';
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 60 + k * 208, y = 60 + r * 128; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 32 + hash(i + k) * 8, y); c.lineTo(x + i * 32 - 4, y + 92); c.stroke(); } if (r * 4 + k < 11) { c.beginPath(); c.moveTo(x - 18, y + 74); c.lineTo(x + 118, y + 20); c.stroke(); } }
    miniTower(c, 330, 1040, 2.05, 'rgba(250,250,245,.88)'); put(c, 'SOLD', 660, 690, 150, 'Cap', 'rgba(255,150,120,.95)'); put(c, '× 2', 660, 850, 150, 'Cap', 'rgba(255,150,120,.95)');
  });
  const ck = panel(root, std({ map: tex(chalk), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), -.88, 2.24, z + .206, 1.08, 1.32); ck.castShadow = false;
  // bunk on chains with a striped mattress, tin cup, a tower made of matchsticks
  const B = group(root, -1.35, .62, -.55), tick = cv(256, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#e8dfca' : '#8794ad'; c.fillRect(i * 16, 0, 16, h); } });
  box(B, iron, 0, 0, 0, .92, .06, 1.7); box(B, std({ map: tex(tick) }), 0, .09, 0, .88, .14, 1.64); box(B, std({ color: 0xf0eadc }), 0, .2, -.62, .62, .13, .34); for (const s of [-.8, .8]) { const l = [beam(V(.44, 0, s), V(-.5, 1.1, s), .018, '#8b93a0')]; inst(B, BOX, std({ metalness: .5, roughness: .4 }), l); }
  const sh = group(root, 1.42, 1.36, -1.28); box(sh, std({ color: 0x6d4a34 }), 0, 0, 0, .72, .05, .3); lathe(sh, std({ color: 0xb9c0c8, metalness: .6, roughness: .3 }), [[0, .03], [.055, .03], [.06, .15], [.055, .15], [.05, .05]], .2, 0, 0); const m = eiffel(sh, ['#d9a86a', '#c08f52', '#e6bd84']); m.scale.setScalar(.0082); m.position.set(-.14, .03, 0);

  // the door: bars that slide across the front (slam(0) is shut), with a sign that drops from the crossbar
  const bars = group(root, 0, 0, 1.15), l = []; for (let i = -6; i < 6; i++) l.push({ p: [(i + .5) * .31, 1.8, 0], s: [.029, 3.6, .029] }); inst(bars, new T.CylinderGeometry(1, 1, 1, 12), iron, l);
  for (const y of [.3, 1.115, 2.72]) box(bars, iron, 0, y, 0, 3.8, .07, .05); box(bars, iron, .78, 1.1, .03, .26, .4, .1); cyl(bars, std({ color: 0x15171c }), .78, 1.1, .09, .03, .02).rotation.x = Math.PI / 2;
  const hinge = group(bars, 0, 1.135, .05), h = .34, w = h * ad.width / ad.height; box(hinge, std({ color: 0x8d5a33 }), 0, -h / 2 - .05, 0, w + .03, h + .03, .025); panel(hinge, std({ map: tex(ad) }), 0, -h / 2 - .05, .014, w, h);
  for (const s of [-1, 1]) box(hinge, std({ color: 0xc9b28c }), s * w * .36, -.03, .016, .012, .11, .012);
  return { slam: x => { bars.position.x = x; }, hinge };
});
