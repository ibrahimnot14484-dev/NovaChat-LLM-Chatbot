// A flowery hilltop in spring, with patchwork fields and round hills beyond. High above it (y = 24) there is only sky.
import * as T from 'three';
import { BALL, BOX, TUBE, V, add, beam, box, clouds, cv, group, inst, leaves, lerp, reseed, rnd, rr, speck, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { sky } from './parts.js';

define('meadow', root => {
  reseed(31);
  const dome = sky(root, { top: [58, 138, 222], mid: [142, 206, 244], low: [240, 240, 222], dark: [186, 200, 232], light: [255, 255, 250], cover: .54, turn: .4, size: 1024 });
  const near = speck('#7fb544', ['#98cb52', '#639638', '#b6da66', '#56862f'], 6000, 3, 18);
  const top = new T.CircleGeometry(30, 64); top.rotateX(-Math.PI / 2); add(root, top, std({ map: tex(near, 9, 9) }), 0, 0, 0);
  // the valley: painted fields with hedges
  const fields = cv(2048, 2048, (c, w, h) => {
    c.fillStyle = '#8ab552'; c.fillRect(0, 0, w, h); const cols = ['#9cc659', '#c9c85a', '#7aa845', '#e4cf72', '#6d9c48', '#b3d06a', '#a8894f', '#88b84f'];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = x * 128 + (y % 2) * 50 - 40, Y = y * 128, W = 124, H = 124; c.fillStyle = cols[Math.floor(rnd() * 8)]; c.fillRect(X, Y, W, H); c.strokeStyle = 'rgba(60,90,30,.18)'; c.lineWidth = 3; const d = rnd() > .5; for (let i = 6; i < 124; i += 12) { c.beginPath(); if (d) { c.moveTo(X + i, Y); c.lineTo(X + i, Y + H); } else { c.moveTo(X, Y + i); c.lineTo(X + W, Y + i); } c.stroke(); } c.strokeStyle = '#4f7a34'; c.lineWidth = 6; c.strokeRect(X, Y, 128, 128); }
    c.strokeStyle = '#6fb6dc'; c.lineWidth = 26; c.beginPath(); c.moveTo(0, 700); c.bezierCurveTo(600, 500, 900, 1300, 2048, 1000); c.stroke();
  });
  const val = new T.PlaneGeometry(420, 420, 90, 90); val.rotateX(-Math.PI / 2); const P = val.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); P.setY(i, -4 + Math.max(0, r - 50) * .09 * (clouds(x / 160 + 3, z / 160 + 7, 5, 3)) * 2 - (r < 32 ? .5 : 0)); } val.computeVertexNormals(); add(root, val, std({ map: tex(fields, 1.6, 1.6) }), 0, 0, 0);
  const skirt = new T.CylinderGeometry(30, 40, 4.2, 64, 1, true); add(root, skirt, std({ map: tex(near, 40, 2), side: T.DoubleSide }), 0, -2.1, 0);
  const hills = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = rr(150, 200); hills.push({ p: [Math.cos(a) * r, -8, Math.sin(a) * r], s: [rr(30, 55), rr(16, 30), rr(26, 44)], c: ['#7fae5a', '#6f9f58', '#8dbb66'][i % 3] }); } inst(root, new T.SphereGeometry(1, 32, 16), std({}), hills);
  // grass blades and daisies near the camera
  const N = 42000, Q = new Float32Array(N * 9), U = new Float32Array(N * 9), K = new Float32Array(N * 9), c = new T.Color();
  for (let i = 0; i < N; i++) { const x = rr(-1, 1) * 11, z = rr(-17, 5.5), clear = Math.hypot(x, z + .2) < 1.1 ? .35 : 1, h = rr(.05, .17) * clear, a = rnd() * 6.28, dx = Math.cos(a) * .014, dz = Math.sin(a) * .014; Q.set([x - dx, 0, z - dz, x + dx, 0, z + dz, x + rr(-.05, .05), h, z + rr(-.05, .05)], i * 9); U.set([0, 1, 0, 0, 1, 0, 0, 1, 0], i * 9); c.setHSL(lerp(.21, .28, rnd()), .55, lerp(.26, .4, rnd())); K.set([c.r * .5, c.g * .5, c.b * .5, c.r * .5, c.g * .5, c.b * .5, c.r * 1.4, c.g * 1.4, c.b * 1.1], i * 9); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Q, 3)); g.setAttribute('normal', new T.BufferAttribute(U, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); const blades = add(root, g, std({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0, false);
  const fl = []; for (let i = 0; i < 620; i++) { const x = rr(-9, 9), z = rr(-20, 3.4); if (Math.hypot(x, z + .2) < 1.2) continue; fl.push({ p: [x, rr(.1, .2), z], s: [.045, .03, .045], c: ['#ffffff', '#ffe04a', '#ff8fb0', '#ffffff'][i % 4] }); } const flowers = inst(root, new T.IcosahedronGeometry(1, 1), std({}), fl);
  // fence, trees, a white cottage
  const f = group(root), wm = std({ color: 0xf4ead6 }), posts = []; for (let x = -14; x <= 14; x += 1.1) posts.push({ p: [x, .4, -8], s: [.12, .95, .1] }); for (const y of [.32, .64]) posts.push({ p: [0, y, -7.95], s: [29, .1, .06] }); inst(f, BOX, wm, posts);
  const L = [], tr = [], pal = [['#6fa83c', '#88c04a', '#4f822c'], ['#ff9fc0', '#ffc2d8', '#f07fa8'], ['#8cb848', '#a8d060', '#6a9434']];
  [[-4.6, -10.5, 1], [4.4, -11.5, 0], [-8.5, -13, 2], [8.6, -13.5, 1], [-13, -9, 0], [13, -10, 2]].forEach(([x, z, k], i) => { const h = rr(2, 2.7); tr.push(beam(V(x, 0, z), V(x + .1, h + 1, z), .26, '#6b4c38')); L.push({ p: [x, h + 1.5, z], r: [1.7, 1.5, 1.7], n: 1500, s: .16, c: pal[k] }, { p: [x + .9, h + .8, z + .7], r: [1.1, .9, 1.1], n: 600, s: .16, c: pal[k] }, { p: [x - .9, h + .9, z + .5], r: [1.1, 1, 1.1], n: 600, s: .16, c: pal[k] }); }); leaves(root, L); inst(root, TUBE, std({}), tr);
  const farT = []; for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r = rr(48, 135); farT.push({ p: [Math.cos(a) * r, -2.4 + Math.max(0, r - 60) * .05, Math.sin(a) * r], s: [rr(1, 1.8), rr(1.2, 2.2), rr(1, 1.8)], c: ['#5f9440', '#76aa48', '#4c7c36'][i % 3] }); } inst(root, new T.IcosahedronGeometry(1, 2), std({}), farT);

  // props: the giant water balloon, a puddle, 99 elephants, kitchen scales
  const bg = new T.SphereGeometry(1, 72, 48), B0 = Float32Array.from(bg.attributes.position.array);
  const bt = cv(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#9fe0ff'); q.addColorStop(.5, '#46a8ea'); q.addColorStop(1, '#2272c0'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalAlpha = .16; for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? '#fff' : '#0b4a8c'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, rr(20, 90), rr(5, 18), rr(-.3, .3), 0, 7); c.fill(); } });
  const balloon = add(root, bg, new T.MeshPhysicalMaterial({ map: tex(bt), roughness: .08, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x1b5fa0, emissiveIntensity: .3 })); balloon.visible = false;
  const knot = group(root); add(knot, new T.ConeGeometry(.2, .32, 20), std({ color: 0x2f86cf, roughness: .2 }), 0, .1, 0).rotation.x = Math.PI; add(knot, new T.TorusGeometry(.13, .06, 10, 24), std({ color: 0x2f86cf, roughness: .2 }), 0, .27, 0).rotation.x = Math.PI / 2; knot.visible = false;
  const pt = new T.Shape(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 6.283, r = 1 + .1 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5); pt[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const puddle = add(root, new T.ShapeGeometry(pt, 24), std({ color: 0x9fd6ee, roughness: .04, metalness: .45, emissive: 0x4a90b8, emissiveIntensity: .35 }), 0, .012, 0, false); puddle.rotation.x = -Math.PI / 2; puddle.visible = false;
  const mudpatch = add(root, new T.ShapeGeometry(pt, 24), std({ map: tex(speck('#8a9a48', ['#a4b45a', '#6f7f38', '#9c8a50'], 3000, 3, 14), 1, 1) }), 0, .006, 0, false); mudpatch.rotation.x = -Math.PI / 2; mudpatch.visible = false;
  return {
    dome, blades, flowers, balloon, knot, puddle, mudpatch,
    reset() { for (const o of [balloon, knot, puddle, mudpatch]) o.visible = false; blades.visible = flowers.visible = true; dome.material.color.set(0xf4f4f4); },
    bag(x, y, z, r, t, wob = 1, squash = 0) { // the water balloon: wobbling, hanging a little
      balloon.visible = knot.visible = true; const q = bg.attributes.position;
      for (let i = 0; i < q.count; i++) { const X = B0[i * 3], Y = B0[i * 3 + 1], Z = B0[i * 3 + 2], a = Math.atan2(Z, X), w = 1 + wob * (.028 * Math.sin(a * 3 + t * 7) * (1 - Y * Y) + .03 * Math.sin(Y * 4 - t * 9)), s = 1 + .07 * -Y; q.setXYZ(i, X * w * s * (1 + squash * .5), Y * (1 - squash * .6) * (1 + wob * .02 * Math.sin(t * 8)), Z * w * s * (1 + squash * .5)); }
      q.needsUpdate = true; bg.computeVertexNormals(); balloon.position.set(x, y, z); balloon.scale.setScalar(r); knot.position.set(x, y + r * (1 - squash * .6) * .99, z); knot.scale.setScalar(r * .75);
    },
  };
});
