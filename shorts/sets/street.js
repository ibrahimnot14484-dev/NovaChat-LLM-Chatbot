// A Paris back street at night, and the front of the police station by day.
import * as T from 'three';
import { ball, box, clouds, cv, cyl, dot, floor, glow, group, hash, inst, lathe, mix, panel, pixels, reseed, rnd, rr, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { aged, fit, put } from '../engine/print.js';
import { NIGHT, eiffel, halo, houses, lampposts, sky } from './parts.js';

export const cobbles = (cols, gap = '#2c2730') => { // colour and bump for a stone-paved street
  const stones = []; for (let y = 0; y < 22; y++) for (let x = -1; x < 15; x++) stones.push([x * 73 + (y % 2) * 36 + rr(-4, 4), y * 46.5 + rr(-3, 3), rr(60, 68), rr(37, 42), rnd()]);
  const paint = (bg, col) => cv(1024, 1024, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); for (const [x, y, a, b, r] of stones) { c.fillStyle = col(r); c.beginPath(); c.roundRect(x, y, a, b, 13); c.fill(); c.globalAlpha = .22; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + a * .42, y + b * .36, a * .3, b * .2, 0, 0, 7); c.fill(); c.globalAlpha = 1; } });
  return [paint(gap, r => cols[Math.floor(r * cols.length)]), paint('#222', r => `rgb(${150 + r * 60},${150 + r * 60},${150 + r * 60})`)];
};

define('street', root => {
  reseed(43);
  sky(root, { ...NIGHT, turn: 4.4 });
  const moon = new T.Mesh(new T.SphereGeometry(9, 24, 16), glow(0xfff2cc, 1.25)); moon.position.set(-34, 118, -260); root.add(moon); halo(root, -34, 118, -258, 74, 0xbfcbff, .35);
  const [stone, bump] = cobbles(['#6b6472', '#5c5665', '#7a7280', '#54505f', '#83798a']);
  floor(root, std({ map: tex(stone, 14, 20), bumpMap: tex(bump, 14, 20, false), bumpScale: 4, roughness: .34 }), 40, 60, 0, 0, -22);
  for (const s of [-1, 1]) { box(root, std({ color: 0x8d8590, roughness: .6 }), s * 3, .08, -22, 1.3, .16, 60); box(root, std({ color: 0xa79fa8, roughness: .6 }), s * 2.37, .085, -22, .14, .17, 60); }
  houses(root, { x: 8.9, z0: -3, n: 7, night: 1.5 });
  const tower = eiffel(root, ['#3b3f63', '#4a4e76', '#32355a']); tower.position.set(6, 0, -150); tower.scale.setScalar(1.45);
  lampposts(root, [[-2.35, -9], [2.35, -13], [-2.35, -18], [2.35, -24], [-2.35, -31]], 2.4);
  for (const [x, z] of [[-2.35, -9], [2.35, -13], [-2.35, -18], [2.35, -24]]) { halo(root, x, 3.75, z + .1, 2.6, 0xffb050, .5); const p = floor(root, new T.MeshBasicMaterial({ map: dot(), color: 0xffa040, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false }), 5, 5, x * .7, .03, z); p.castShadow = false; }

  // the lamp the scene is about: light(k) goes from dark (0) to full (1)
  const glass = lampposts(root, [[0, -.42]], 0), lit = [halo(root, 0, 3.75, -.3, 2.9, 0xffb85a, .75)];
  const shaft = new T.Mesh(new T.CylinderGeometry(.16, 2, 3.65, 48, 1, true), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false, fog: false, color: 0xffc070, map: tex(cv(8, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#666'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); })) }));
  shaft.position.set(0, 1.83, -.42); root.add(shaft);
  const pool = floor(root, new T.MeshBasicMaterial({ map: dot(), color: 0xffa94d, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 5.6, 4.6, 0, .04, -.2);
  const light = k => { glass.emissiveIntensity = .03 + 3 * k; lit[0].material.opacity = .75 * k; shaft.material.opacity = .15 * k; pool.material.opacity = .3 * k; };

  // advertising column
  const col = group(root, -1.75, 0, -3.3), green = std({ color: 0x24503f, roughness: .45 });
  const bills = cv(2048, 1024, (c, w, h) => {
    aged(c, w, h, '#d9c9a2', 900);
    const P = [['BAL', 'DE PARIS', '#8f2433', '#ffe9b8'], ['JAZZ!', 'TOUS LES SOIRS', '#20406b', '#ffd24a'], ['1925', 'EXPOSITION', '#e8b84a', '#3a1a28'], ['CIRQUE', 'MEDRANO', '#3a7a5a', '#fff3d8'], ['TANGO', 'MINUIT', '#c8432c', '#ffe9b8']];
    P.forEach(([a, b, bg, fg], i) => { const x = i * w / 5 + 14, W = w / 5 - 28; c.fillStyle = bg; c.fillRect(x, 60, W, h - 120); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(x + 18, 78, W - 36, h - 156); fit(c, a, x + W / 2, 250, W - 70, 190, 'Deco', fg); fit(c, b, x + W / 2, 420, W - 80, 80, 'Deco', fg); c.fillStyle = fg; c.beginPath(); if (i % 2) for (let k = 0; k < 10; k++) { const t = k / 10 * 6.283 - 1.57, r = k % 2 ? 60 : 140; c.lineTo(x + W / 2 + Math.cos(t) * r, 680 + Math.sin(t) * r); } else c.arc(x + W / 2, 680, 120, 0, 7); c.fill(); });
  });
  cyl(col, green, 0, .2, 0, .72, .4); const drum = cyl(col, std({ map: tex(bills), roughness: .8 }), 0, 1.55, 0, .62, 2.3, .62, 40); drum.rotation.y = 1.3; cyl(col, green, 0, 2.76, 0, .78, .16);
  lathe(col, green, [[.72, 2.84], [.66, 3.05], [.4, 3.3], [.16, 3.44], [.1, 3.6], [.05, 3.66], [.04, 3.95], [0, 4.0]]);
  // café on the right: awning, glowing window, a table outside
  const caf = group(root, 3.2, 0, -7.4), awn = cv(512, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f3e6c8' : '#a3202f'; c.fillRect(i * 64, 0, 64, h); } });
  box(caf, glow(0xffb14a, 1.5), .06, 1.55, 0, .1, 2.1, 3); for (const z of [-1.5, -.5, .5, 1.5]) box(caf, std({ color: 0x3a1f1a }), -.02, 1.55, z, .12, 2.2, .1);
  const a = box(caf, std({ map: tex(awn), side: T.DoubleSide }), -.66, 2.85, 0, 1.45, .05, 3.5); a.rotation.z = .42; halo(caf, -.5, 1.6, 0, 4.2, 0xff9a3a, .34);
  const cafe = cv(700, 260, (c, w, h) => { c.fillStyle = '#2a1526'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffb04a'; c.lineWidth = 10; c.strokeRect(20, 20, w - 40, h - 40); put(c, 'CAFÉ', w / 2, h / 2 + 10, 190, 'Deco', '#ffd890'); });
  panel(caf, new T.MeshBasicMaterial({ map: tex(cafe), color: new T.Color(1.6, 1.5, 1.4) }), -.95, 3.72, .8, 1.5, .56);
  // bins and boxes for the cat
  const bin = group(root, 1.62, 0, -2.5), tin = std({ color: 0x7f8794, metalness: .5, roughness: .4 });
  lathe(bin, tin, [[0, 0], [.27, 0], [.31, .75], [.34, .78], [.34, .84]]); for (const y of [.25, .5]) cyl(bin, tin, 0, y, 0, .305, .03); lathe(bin, tin, [[.36, .84], [.34, .9], [.1, .96], [.05, 1.0], [0, 1.0]]);
  box(root, std({ map: tex(wood('#8d5f3a', '#5a3820', '#b0804f', 4, 512)) }), 2.2, .32, -2.7, .62, .64, .6).rotation.y = .2;
  // mist along the ground
  const mist = [...Array(12)].map((_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dot(), color: 0x8fa0e0, transparent: true, opacity: .1, depthWrite: false })); root.add(s); s.scale.set(5.5, 1.5, 1); return s; });
  const drift = t => mist.forEach((s, i) => s.position.set((hash(i) - .5) * 8 + Math.sin(t * .3 + i) * 1.2, .35 + hash(i + 3) * .5, -1.8 - i * 1.3));
  return { light, drift };
});

define('station', root => {
  reseed(47);
  sky(root, { top: [96, 140, 196], mid: [176, 204, 222], low: [255, 226, 190], cover: .46, turn: 3.4, size: 1024 });
  const stoneT = pixels(1024, 1024, (u, v) => { const y = v * 8, r = Math.floor(y), x = u * 4 + (r % 2) * .5, e = Math.min(y % 1, 1 - y % 1) < .025 || Math.min(x % 1, 1 - x % 1) < .013; const n = clouds(u, v, 8, 5), k = hash(r * 7 + Math.floor(x) % 4); return e ? [142, 118, 96] : mix([206, 184, 150], [238, 220, 188], n * .7 + k * .3); });
  const stone = std({ map: tex(stoneT, 3, 1.5) }), blue = std({ color: 0x24457a, roughness: .5 }), pale = std({ color: 0xefe0c2 });
  const [paveT, bump] = cobbles(['#a89a8c', '#9a8c80', '#b5a797', '#8f8278'], '#6f645c');
  floor(root, std({ map: tex(paveT, 8, 8), bumpMap: tex(bump, 8, 8, false), bumpScale: 3, roughness: .75 }), 40, 24, 0, 0, 4);
  box(root, stone, 0, 3.2, -2.4, 16, 6.4, .5); box(root, std({ map: tex(stoneT, 3, .25), color: 0xd9c9b0 }), 0, .3, -2.12, 16, .6, .12); box(root, pale, 0, 6.2, -2, 16, .4, 1); box(root, std({ color: 0xb5a898 }), 0, .07, -1.1, 16, .14, 2.1);
  // door, steps and the blue lantern
  const D = group(root, .52, 0, -2.12);
  box(D, pale, 0, 1.75, 0, 1.75, 3.2, .14); box(D, blue, 0, 1.6, .06, 1.36, 2.72, .1); for (const x of [-.33, .33]) for (const [y, h] of [[2.3, .9], [1.05, 1.15]]) { box(D, std({ color: 0x1b3663 }), x, y, .115, .5, h, .02); box(D, std({ color: 0x3a62a0 }), x, y, .125, .42, h - .08, .015); }
  box(D, std({ color: 0x0f2242 }), 0, 1.6, .115, .03, 2.7, .02); for (const x of [-.09, .09]) ball(D, std({ color: 0xe9b54a, metalness: .5, roughness: .3 }), x, 1.5, .16, .045);
  box(D, pale, 0, .15, .45, 2, .18, .9);
  const plate = cv(900, 260, (c, w, h) => { c.fillStyle = '#1b3f86'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(20, 20, w - 40, h - 40); put(c, 'POLICE', w / 2, h / 2 + 12, 196, 'Cap', '#fff'); });
  box(D, std({ color: 0x12305f }), 0, 3.62, .1, 1.76, .56, .1); panel(D, std({ map: tex(plate), emissive: 0xffffff, emissiveMap: tex(plate), emissiveIntensity: .25 }), 0, 3.62, .16, 1.7, .5);
  const lan = group(root, -.6, 2.98, -1.75); box(lan, std({ color: 0x222633 }), 0, .42, -.15, .05, .05, .5); cyl(lan, new T.MeshBasicMaterial({ color: new T.Color(.35, .75, 1.7) }), 0, 0, 0, .13, .5, .2, 6); cyl(lan, std({ color: 0x222633 }), 0, .32, 0, .24, .1, .06, 6); halo(lan, 0, 0, .2, 1.3, 0x4f9aff, .45);
  // notice board
  const ask = cv(760, 1000, (c, w, h) => { aged(c, w, h, '#fff3d6', 600); c.fillStyle = '#c8261f'; c.fillRect(0, 0, w, 150); fit(c, 'CITIZENS!', w / 2, 84, w - 90, 130, 'Cap', '#fff3d6'); fit(c, 'BEEN', w / 2, 270, w - 260, 200, 'Cap', '#2b2024'); fit(c, 'CONNED?', w / 2, 440, w - 90, 220, 'Cap', '#c8261f'); fit(c, 'TELL US!', w / 2, 620, w - 110, 200, 'Cap', '#2b2024'); c.fillStyle = '#2b2024'; c.fillRect(90, 735, w - 180, 9); fit(c, '(we promise not to laugh)', w / 2, 810, w - 100, 60, 'Type', '#2b2024'); });
  const nb = group(root, -1.02, 1.72, -2.1); box(nb, std({ color: 0x5a3820 }), 0, 0, 0, 1.12, 1.44, .08); panel(nb, std({ map: tex(ask) }), 0, 0, .05, 1.0, 1.316); for (const x of [-1, 1]) for (const y of [-1, 1]) ball(nb, std({ color: 0xe9b54a, metalness: .5, roughness: .3 }), x * .46, y * .62, .06, .022);
  // geraniums, a second window
  for (const x of [-.3, 1.62]) { const z = -1.55; cyl(root, std({ color: 0xb5603a }), x, .3, z, .15, .32, .21); const l = []; for (let i = 0; i < 60; i++) { const q = rnd() * 6.28, r = rr(0, .26); l.push({ p: [x + Math.cos(q) * r, .5 + rr(0, .28), z + Math.sin(q) * r], s: [.05, .05, .05], c: i % 3 ? '#4d7a35' : '#d8352a' }); } inst(root, new T.IcosahedronGeometry(1, 0), std({}), l); }
  return {};
});
