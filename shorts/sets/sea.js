// The deck of an ocean liner at sunrise, with New York and its most famous resident ahead.
import * as T from 'three';
import { BOX, ball, box, cv, cyl, dot, floor, glow, group, hash, inst, panel, reseed, rnd, rr, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { fit } from '../engine/print.js';
import { halo, sky } from './parts.js';

define('sea', root => {
  reseed(59);
  sky(root, { top: [92, 128, 196], mid: [240, 176, 160], low: [255, 220, 156], dark: [214, 134, 150], light: [255, 232, 200], cover: .47, turn: 1.4, size: 1024 });
  const sun = new T.Mesh(new T.SphereGeometry(11, 32, 20), glow(0xfff0b8, 2)); sun.position.set(44, 30, -330); root.add(sun); halo(root, 44, 30, -326, 120, 0xffc070, .6);

  // water: faceted waves that roll with time
  const g = new T.PlaneGeometry(420, 330, 150, 120); g.rotateX(-Math.PI / 2);
  const sea = new T.Mesh(g, std({ color: 0x2f7f92, roughness: .28, metalness: .15, flatShading: true })); sea.position.set(0, -5, -168); sea.receiveShadow = true; root.add(sea);
  const P = g.attributes.position, X = Float32Array.from(P.array);
  const wave = t => { for (let i = 0; i < P.count; i++) { const x = X[i * 3], z = X[i * 3 + 2]; P.setY(i, Math.sin(x * .19 + t * 1.6) * .42 + Math.sin(z * .27 + t * 2.1 + x * .06) * .5 + Math.sin((x + z) * .71 + t * 3) * .2 + hash(i) * .24); } P.needsUpdate = true; };
  const path = floor(root, new T.MeshBasicMaterial({ map: dot(), color: 0xffd28a, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 46, 420, 26, -4.1, -190); path.castShadow = path.receiveShadow = false;

  // the skyline, hazy with distance
  const town = [];
  for (let i = 0; i < 74; i++) { const x = -104 + i * 2.9 + rr(-1, 1), h = 7 + Math.pow(hash(i * 3.7), 2.4) * 27 + 9 * Math.exp(-Math.pow((x - 30) / 34, 2)); town.push({ p: [x, h / 2 - 4, -196 - rnd() * 26], s: [rr(3, 5.6), h, 6], c: ['#8f86a8', '#a394ae', '#7c7a9e', '#b39cab'][i % 4] }); if (i % 3 === 0) town.push({ p: [x, h - 3, -200], s: [1.6, 5, 2], c: '#8f86a8' }); }
  for (const [x, h] of [[22, 40], [-22, 30], [54, 34]]) for (const [k, w] of [[.55, 8], [.78, 5.6], [.93, 3.4]]) town.push({ p: [x, h * k / 2 - 4, -190], s: [w, h * k, w], c: '#9a8db0' }); // stepped towers
  inst(root, BOX, std({}), town);
  for (const [x, h] of [[22, 40], [-22, 30], [54, 34]]) cyl(root, std({ color: 0x86b3a0 }), x, h * .93 - 1.4, -190, 2.4, 6, .05, 4);

  // her island, star-shaped fort and pedestal: the statue stands on top at height `top`
  const isle = group(root, -8.6, -5, -40), stone = std({ color: 0xd9c4a4 }), pale = std({ color: 0xecdcbf }), top = 7.4;
  cyl(isle, std({ color: 0x7fa05a }), 0, .3, 0, 15, 1.6, 14, 40); cyl(isle, std({ color: 0xb9a88c }), 0, -.2, 0, 15.8, 1.2, 15.4, 40);
  for (const r of [0, Math.PI / 4]) { const b = box(isle, stone, 0, 1.9, 0, 12, 2.4, 12); b.rotation.y = r; }
  box(isle, pale, 0, 3.4, 0, 7.4, 1, 7.4); const shaft = new T.Mesh(new T.CylinderGeometry(2.5, 3.6, 6.6, 4), stone); shaft.geometry.rotateY(Math.PI / 4); shaft.position.y = 7; shaft.castShadow = true; isle.add(shaft);
  for (const y of [5.2, 10.2]) box(isle, pale, 0, y, 0, 5.6 - (y > 9 ? .6 : -.6), .5, 5.6 - (y > 9 ? .6 : -.6)); box(isle, pale, 0, 11.2, 0, 4.4, 1.9, 4.4); box(isle, pale, 0, 12.25, 0, 5, .3, 5);
  for (const x of [-1.2, 0, 1.2]) box(isle, std({ color: 0x6d5a5a }), x, 8.8, 1.85, .55, 1.7, .4);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = rr(8.5, 13); ball(isle, std({ color: [0x5f8a45, 0x739c4e][i % 2] }), Math.cos(a) * r, 1.6, Math.sin(a) * r, rr(.7, 1.3)); }

  // the deck: planks, white rail, lifebelt
  const white = std({ color: 0xfff6e6, roughness: .5 }), rail = [], D = group(root);
  floor(D, std({ map: tex(wood('#b98450', '#7c5230', '#dcae78', 6), 2, 2), roughness: .6 }), 9, 7, 0, 0, 2.6);
  box(D, white, 0, -.28, -.95, 9, .6, .14); box(D, std({ color: 0xb3202b }), 0, -.62, -.94, 9, .2, .14);
  for (let i = 0; i < 13; i++) rail.push({ p: [-3.9 + i * .65, .5, -.85], s: [.028, 1, .028] });
  inst(D, new T.CylinderGeometry(1, 1, 1, 10), white, rail);
  for (const y of [.3, .62]) { const r = cyl(D, white, 0, y, -.85, .016, 9); r.rotation.z = Math.PI / 2; } const top2 = cyl(D, std({ color: 0x9a5a30, roughness: .35 }), 0, 1.02, -.85, .045, 9); top2.rotation.z = Math.PI / 2;
  const ring = group(D, -.52, .56, -.76), torus = new T.Mesh(new T.TorusGeometry(.27, .075, 14, 40), white); torus.castShadow = true; ring.add(torus);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, b = new T.Mesh(new T.TorusGeometry(.27, .079, 14, 10, .42), std({ color: 0xd8352a })); b.rotation.z = a - .21; ring.add(b); }
  const name = cv(700, 150, (c, w, h) => { fit(c, 'S.S. GETAWAY', w / 2, h / 2 + 8, w - 30, 120, 'Cap', '#1f3a5f'); });
  panel(D, std({ map: tex(name), transparent: true }), -.52, .1, -.78, .84, .18);
  return { wave, top: [-8.6, top, -40] };
});
