// Vienna in the snow, with the giant wheel turning behind a park bench.
import * as T from 'three';
import { BOX, V, ball, beam, box, clouds, cyl, floor, group, inst, pixels, reseed, rr, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { facade, lampposts, sky } from './parts.js';

define('vienna', root => {
  reseed(53);
  const dome = sky(root, { top: [104, 134, 178], mid: [178, 196, 218], low: [240, 230, 226], dark: [160, 170, 196], light: [246, 246, 250], cover: .45, turn: .3, size: 1024 });
  const snowT = pixels(512, 512, (u, v) => { const n = clouds(u, v, 6, 6); return [222 + n * 33, 230 + n * 25, 246 + n * 9]; }), bump = pixels(512, 512, (u, v) => { const n = clouds(u, v, 9, 6) * 255; return [n, n, n]; });
  const snow = std({ map: tex(snowT, 10, 10), bumpMap: tex(bump, 10, 10, false), bumpScale: 5, roughness: .9 }), white = std({ color: 0xf6f9ff, roughness: .9 });
  floor(root, snow, 120, 90, 0, 0, -36);
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; ball(root, white, s * rr(1.7, 7), -.08, rr(-14, 1.5), rr(.5, 1.5), rr(.18, .5), rr(.4, 1.1)); }

  // the giant wheel
  const W = group(root, 1.5, 0, -40), hub = group(W, 0, 15.2, 0), iron = [], N = 30, R = 13, red = std({ color: 0xc23a2c, roughness: .55 });
  for (let i = 0; i < N; i++) {
    const a = i / N * 6.283, b = (i + 1) / N * 6.283;
    for (const z of [-.95, .95]) {
      for (const r of [R, R - 1.3]) iron.push(beam(V(Math.cos(a) * r, Math.sin(a) * r, z), V(Math.cos(b) * r, Math.sin(b) * r, z), .2, '#8f97a8'));
      iron.push(beam(V(Math.cos(a) * R, Math.sin(a) * R, z), V(Math.cos(b) * (R - 1.3), Math.sin(b) * (R - 1.3), z), .1, '#a4acbc'), beam(V(0, 0, z * .5), V(Math.cos(a) * R, Math.sin(a) * R, z), .07, '#b4bccb'));
    }
    iron.push(beam(V(Math.cos(a) * R, Math.sin(a) * R, -.95), V(Math.cos(a) * R, Math.sin(a) * R, .95), .13, '#8f97a8'));
  }
  inst(hub, BOX, std({ roughness: .6 }), iron); cyl(hub, std({ color: 0x6b7284 }), 0, 0, 0, .8, 3).rotation.x = Math.PI / 2;
  const cabins = [];
  for (let i = 0; i < 15; i++) {
    const c = group(W); cabins.push(c);
    box(c, red, 0, 0, 0, 2.3, 1.5, 1.8); box(c, std({ color: 0xffe2a8, emissive: 0xffc060, emissiveIntensity: .55 }), 0, .18, .92, 1.9, .6, .04); for (const x of [-.63, 0, .63]) box(c, red, x, .18, .95, .1, .62, .04);
    box(c, std({ color: 0xf3e6c8 }), 0, -.38, .93, 2.32, .14, .04); box(c, white, 0, .86, 0, 2.5, .26, 2);
  }
  const legs = []; for (const x of [-6.4, 6.4]) for (const z of [-2.4, 2.4]) legs.push(beam(V(x, 0, z), V(0, 15.2, z * .55), .5, '#7b8396')); inst(W, BOX, std({}), legs); box(W, white, 0, .3, 0, 15, .8, 6);
  const turn = a => { hub.rotation.z = a; cabins.forEach((c, i) => { const q = a + (i + .5) / 15 * 6.283; c.position.set(Math.cos(q) * (R - .2), 15.2 + Math.sin(q) * (R - .2) - .9, 0); }); };

  // pastel houses with snowy roofs, and St Stephen's spire
  for (const [x, z, w, h, col] of [[-13, -30, 9, 11, 0xffe08a], [-22, -27, 9, 13, 0xf7b8a0], [14.5, -29, 9, 12, 0xbfe0cc], [23.5, -26, 9, 10, 0xffe6b0], [-7, -62, 11, 9, 0xf3cf9a], [9, -64, 12, 10, 0xe9c4b4]]) { box(root, std({ map: facade(), color: col }), x, h / 2, z, w, h, 7); const g = new T.CylinderGeometry(4, 6.8, 2.8, 4); g.rotateY(Math.PI / 4); const r = new T.Mesh(g, white); r.scale.set(w / 9.4, 1, .78); r.position.set(x, h + 1.3, z); root.add(r); }
  const spire = std({ color: 0x8f93a6 }); box(root, spire, -8.5, 7, -78, 6, 14, 6); cyl(root, spire, -8.5, 25, -78, 2.9, 24, .05, 8); for (const s of [-1, 1]) for (const z of [-1, 1]) cyl(root, spire, -8.5 + s * 2.6, 17, -78 + z * 2.6, .7, 7, .02, 6);

  // fir trees carrying snow
  const green = [], cap = [], cone = new T.ConeGeometry(1, 1, 12);
  for (const [x, z, s] of [[-3.1, -5.5, 1], [-4.6, -8, 1.3], [3.6, -6, 1.15], [5.2, -9.5, 1.45], [-6.5, -13, 1.5], [7.6, -14, 1.6], [-2.6, -15, 1.1], [3, -17, 1.2]]) {
    cyl(root, std({ color: 0x5a4234 }), x, .3 * s, z, .13 * s, .7 * s);
    for (let k = 0; k < 4; k++) { const r = (1.15 - k * .25) * s, y = (.95 + k * .68) * s; green.push({ p: [x, y, z], s: [r, 1.15 * s, r], c: k % 2 ? '#2f5a48' : '#28503f' }); cap.push({ p: [x + .03, y + .17 * s, z + .04], r: [.05, k, 0], s: [r * .8, .98 * s, r * .8], c: '#f6f9ff' }); }
  }
  inst(root, cone, std({}), green); inst(root, cone, std({}), cap);

  // bench, lamp, and the snowman that appears while he waits
  const wd = std({ map: tex(wood('#6e4a31', '#422a1c', '#93684a', 1, 512)) }), iron2 = std({ color: 0x2c3340, roughness: .5 }), B = group(root, 0, 0, -.35);
  for (let k = 0; k < 4; k++) box(B, wd, 0, .5, -.16 + k * .14, 2.1, .05, .11); for (let k = 0; k < 3; k++) box(B, wd, 0, .72 + k * .15, -.3, 2.1, .12, .045);
  for (const x of [-.85, .85]) { box(B, iron2, x, .25, .05, .06, .5, .48); box(B, iron2, x, .75, -.33, .06, .75, .05); }
  box(B, white, 0, 1.1, -.3, 2.08, .06, .1); for (const s of [-1, 1]) box(B, white, s * .78, .55, .04, .54, .06, .5);
  lampposts(root, [[-1.42, -1.1]], 1.8); ball(root, white, -1.42, 4.16, -1.1, .22, .12);
  const man = group(root, .93, 0, .12), coal = std({ color: 0x241a2c });
  ball(man, white, 0, .3, 0, .36, .33); ball(man, white, 0, .74, 0, .26, .25); ball(man, white, 0, 1.1, 0, .19); for (const x of [-.065, .065]) ball(man, coal, x, 1.15, .17, .024); for (const y of [.66, .8]) ball(man, coal, 0, y, .25, .022);
  const nose = cyl(man, std({ color: 0xf08a2c }), 0, 1.09, .27, .032, .22, .002, 10); nose.rotation.x = Math.PI / 2; cyl(man, std({ color: 0xc23a2c }), 0, .94, 0, .185, .075); box(man, std({ color: 0xc23a2c }), .1, .8, .21, .08, .26, .03).rotation.z = .15;
  cyl(man, coal, 0, 1.26, 0, .24, .025); cyl(man, coal, 0, 1.36, 0, .15, .2); for (const s of [-1, 1]) { const arm = cyl(man, std({ color: 0x5a4234 }), s * .38, .82, 0, .014, .42); arm.rotation.z = -s * 1.05; }
  return { turn, man, dome };
});
