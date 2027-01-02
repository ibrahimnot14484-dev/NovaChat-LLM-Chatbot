// The golden-hour park in front of the Eiffel Tower.
import * as T from 'three';
import { BALL, BOX, V, add, beam, box, cl, cv, group, inst, leaves, lerp, reseed, rnd, rr, speck, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { aged, fit, put, signboard } from '../engine/print.js';
import { eiffel, houses, lampposts, sign, sky } from './parts.js';

define('park', root => {
  reseed(7); // the same trees, stones and clouds every time
  sky(root);
  const flat = (geo, m, x, y, z) => { add(root, geo, m, x, y, z).rotation.x = -Math.PI / 2; };
  const grass = speck('#6f8f35', ['#87a83f', '#5c7a2b', '#a6b84a', '#4d6a28'], 5000, 3, 16);
  const gravel = speck('#c9ab82', ['#e3caa0', '#a98a66', '#8f7356', '#f0dcb8', '#bfa07a'], 9000, 2, 7);
  for (let i = 0; i < 36000; i++) rnd(); // keeps everything below where it stood in the first sample
  flat(new T.PlaneGeometry(400, 300), std({ map: tex(grass, 60, 45) }), 0, -.02, -90);
  flat(new T.PlaneGeometry(4.5, 140), std({ map: tex(gravel, 2, 44), bumpMap: tex(gravel, 2, 44, false), bumpScale: 3 }), 0, 0, -56);
  flat(new T.CircleGeometry(26, 48), std({ map: tex(gravel, 14, 14) }), 0, 0, -78);

  // loose stones and kerbs
  const stones = [], kerb = [];
  for (let i = 0; i < 230; i++) { const s = rr(.012, .042); stones.push({ p: [rr(-2.1, 2.1), s * .3, rr(-16, 5)], r: [rnd() * 6, rnd() * 6, 0], s: [s, s * .7, s], c: ['#d9bd94', '#a88b6b', '#efe0c4', '#8d7560'][i % 4] }); }
  inst(root, new T.DodecahedronGeometry(1), std({}), stones);
  for (const s of [-1, 1]) for (let z = 5; z > -60; z -= .95) kerb.push({ p: [s * 2.3, .05, z], r: [0, rr(-.03, .03), 0], s: [.24, .2, .9], c: ['#d8cbb4', '#c6b79e', '#e2d7c2'][Math.floor(rnd() * 3)] });
  inst(root, BOX, std({}), kerb);

  // grass blades and flowers
  const N = 46000, P = new Float32Array(N * 9), Q = new Float32Array(N * 9), K = new Float32Array(N * 9), c = new T.Color();
  for (let i = 0; i < N; i++) {
    const s = i % 2 ? 1 : -1, x = s * (2.45 + Math.pow(rnd(), 1.4) * 7), z = rr(-26, 5.5), h = rr(.1, .26), a = rnd() * 6.28, w = .016;
    const dx = Math.cos(a) * w, dz = Math.sin(a) * w, bx = rr(-.09, .09), bz = rr(-.09, .09);
    P.set([x - dx, 0, z - dz, x + dx, 0, z + dz, x + bx, h, z + bz], i * 9); Q.set([0, 1, 0, 0, 1, 0, 0, 1, 0], i * 9);
    const f = rr(0, 1); c.setHSL(lerp(.19, .27, f), .52, lerp(.24, .36, rnd()));
    const t = [c.r, c.g, c.b]; K.set([t[0] * .5, t[1] * .5, t[2] * .5, t[0] * .5, t[1] * .5, t[2] * .5, t[0] * 1.5, t[1] * 1.5, t[2] * 1.1], i * 9);
  }
  const blades = new T.BufferGeometry();
  blades.setAttribute('position', new T.BufferAttribute(P, 3)); blades.setAttribute('normal', new T.BufferAttribute(Q, 3)); blades.setAttribute('color', new T.BufferAttribute(K, 3));
  add(root, blades, std({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0, false);
  const flowers = [];
  for (let i = 0; i < 520; i++) { const s = i % 2 ? 1 : -1; flowers.push({ p: [s * rr(2.6, 4.6), rr(.16, .3), rr(-22, 4)], s: [.045, .035, .045], c: ['#ff6a4d', '#ffd24a', '#fff3dc', '#e0457a'][i % 4] }); }
  inst(root, new T.IcosahedronGeometry(1, 1), std({}), flowers);

  // autumn trees and clipped hedges
  const L = [], trunks = [], pal = [['#c8612c', '#e08a35', '#a94a25'], ['#d9a23a', '#e8bf4e', '#b97f2a'], ['#7f9438', '#9fae48', '#64782d']];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = s * rr(7.6, 8.8), z = -3 - i * 7.2 + rr(-1, 1), h = rr(3.4, 4.3), c = pal[(i + (s > 0 ? 1 : 0)) % 3];
      trunks.push(beam(V(x, 0, z), V(x + rr(-.2, .2), h + .6, z), .34, '#5a4234'));
      for (let k = 0; k < 4; k++) trunks.push(beam(V(x, h - .5, z), V(x + rr(-1.6, 1.6), h + 1.7, z + rr(-1.5, 1.5)), .14, '#5a4234'));
      L.push({ p: [x, h + 2.1, z], r: [2, 1.8, 2], n: i < 4 ? 1500 : 700, s: i < 4 ? .17 : .24, c }, { p: [x + rr(-1.2, 1.2), h + 1.2, z + 1], r: [1.4, 1.1, 1.4], n: i < 4 ? 800 : 350, s: i < 4 ? .17 : .24, c }, { p: [x + rr(-1.4, 1.4), h + 1.5, z - 1], r: [1.4, 1.2, 1.4], n: i < 4 ? 700 : 350, s: i < 4 ? .17 : .24, c });
    }
    for (let z = 1; z > -50; z -= 7) {
      add(root, BOX, std({ color: 0x33481f }), s * 5.6, .48, z).scale.set(.84, .9, 5.9);
      L.push({ p: [s * 5.6, .5, z], r: [.95, 1.02, 6], box: 1, n: z > -20 ? 4200 : 1200, s: z > -20 ? .06 : .11, c: ['#5f8a34', '#4b7230', '#7aa03f'] });
    }
  }
  leaves(root, L); inst(root, new T.CylinderGeometry(.5, .62, 1, 9), std({}), trunks);
  const fallen = [];
  for (let i = 0; i < 340; i++) fallen.push({ p: [rr(-5, 5), .03, rr(-18, 4.5)], r: [-1.57 + rr(-.3, .3), 0, rnd() * 6], s: [rr(.05, .09), rr(.05, .11), .01], c: ['#d9702f', '#e8b040', '#b8481f'][i % 3] });
  inst(root, BOX, std({}), fallen);

  // lamps and benches along the path
  const lamps = [], b = [];
  for (const s of [-1, 1]) for (let z = -4.5; z > -60; z -= 11) {
    lamps.push([s * 3.1, z]);
    for (let k = 0; k < 3; k++) b.push({ p: [s * (3.3 + k * .15), .5, z - 4], s: [.12, .05, 1.7], c: '#8d5a30' }, { p: [s * 3.72, .68 + k * .15, z - 4], s: [.05, .12, 1.7], c: '#8d5a30' });
    for (const k of [-.7, .7]) b.push({ p: [s * 3.48, .25, z - 4 + k], s: [.45, .5, .06], c: '#2c3b38' }, { p: [s * 3.76, .6, z - 4 + k], s: [.05, 1, .06], c: '#2c3b38' });
  }
  lampposts(root, lamps); inst(root, BOX, std({}), b);
  houses(root);
  const tower = eiffel(root); tower.position.z = -80;

  // ---------- things only some shots show: root.children stays put, these are switched by only()
  const extras = {};
  // the SOLD / FOR SALE board
  const board = sign(root, signboard('SOLD', 'ONE TOWER · 1925', '#d93a2b', '#fff3d8'), signboard('FOR SALE', '(AGAIN)', '#ffe9b8', '#b3261c'), { post: 2 });
  extras.sign = board.g;

  // stone block with the brass plaque
  const pl = extras.plaque = group(root, .3, 0, -36);
  const stone = std({ map: tex(speck('#cdbb9a', ['#dccdb0', '#b39f7e', '#a38f70', '#e8dcc2'], 2600, 2, 9)), bumpScale: 2 });
  box(pl, stone, 0, .18, 0, 1.9, .36, 1.1); box(pl, stone, 0, 1.1, 0, 1.62, 1.6, .84); box(pl, stone, 0, 1.94, 0, 1.84, .16, 1.04);
  const brass = cv(1200, 860, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f3cf7c'); g.addColorStop(.35, '#c9923a'); g.addColorStop(.6, '#eec46c'); g.addColorStop(1, '#a87328');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalAlpha = .12; for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? '#fff' : '#5a3208'; c.fillRect(rnd() * w, rnd() * h, rr(40, 400), 1.5); } c.globalAlpha = 1;
    c.strokeStyle = '#4a2a0c'; c.lineWidth = 12; c.strokeRect(34, 34, w - 68, h - 68); c.lineWidth = 4; c.strokeRect(56, 56, w - 112, h - 112);
    const cut = (s, y, px, f) => { fit(c, s, w / 2 + 2, y + 4, w - 170, px, f, 'rgba(255,240,190,.75)'); fit(c, s, w / 2, y, w - 170, px, f, '#4a2a0c'); };
    cut('EIFFEL TOWER', 158, 92, 'Head'); c.fillStyle = '#4a2a0c'; c.fillRect(w / 2 - 150, 232, 300, 7);
    cut('PROPERTY OF', 372, 176, 'Cap'); cut('THE CITY OF PARIS', 610, 200, 'Cap');
  });
  box(pl, std({ color: 0x8a5a1f, metalness: .4, roughness: .4 }), 0, 1.2, .43, 1.36, .99, .05);
  add(pl, new T.PlaneGeometry(1.3, .93), std({ map: tex(brass), metalness: .25, roughness: .38 }), 0, 1.2, .46);
  for (const x of [-1, 1]) for (const y of [-1, 1]) add(pl, new T.SphereGeometry(.03, 10, 8), std({ color: 0xffdf90, metalness: .5, roughness: .3 }), x * .6, 1.2 + y * .415, .465);
  const me = group(pl, 0, .98, .49); // the paper he slaps on top
  add(me, new T.PlaneGeometry(1.2, .345), std({ side: T.DoubleSide, map: tex(cv(1200, 345, (c, w, h) => {
    aged(c, w, h, '#fff6df', 500); c.save(); c.translate(w / 2, h / 2 + 12); c.rotate(-.03); put(c, 'ME', 0, -8, 320, 'Cap', '#d8352a'); c.restore();
    c.strokeStyle = '#d8352a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(380, 302); c.quadraticCurveTo(600, 276, 830, 304); c.stroke();
  })) }));
  for (const s of [-1, 1]) { const t = box(me, std({ color: 0xf2e2a8, transparent: true, opacity: .85 }), s * .57, .145, .006, .22, .075, .003); t.rotation.z = -s * .7; }

  // the repair bill that unrolls down the path, and a piggy bank to run into
  const bill = extras.bill = group(root), W0 = 2.3, far = 40, near = 2.55;
  const items = ['PAINT, 60 TONS', 'NEW RIVETS', 'MORE RIVETS', 'RUST REMOVAL', 'EVEN MORE PAINT', 'SCAFFOLDING', 'DANGER MONEY', 'PIGEON DAMAGE', 'LONG LADDERS', 'LONGER LADDERS'];
  const paper = c => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 4096, 4096); };
  const strip = (len, z1, draw, px, rep = 1) => { // flat paper from z1 - len to z1; show(k) reveals it from the far end
    const g = new T.PlaneGeometry(W0, len, 6, Math.ceil(len * 8)), p = g.attributes.position;
    g.rotateX(-Math.PI / 2);
    for (let i = 0; i < p.count; i++) p.setY(i, .035 + .02 * Math.sin(p.getZ(i) * 3.1 + p.getX(i)) + .05 * Math.pow(Math.abs(p.getX(i)) / W0 * 2, 6));
    g.computeVertexNormals();
    add(bill, g, std({ map: tex(cv(1024, px, draw), 1, rep), side: T.DoubleSide, roughness: .95 }), 0, 0, z1 - len / 2);
    const rows = Math.ceil(len * 8);
    return edge => g.setDrawRange(0, 36 * Math.round(cl((edge - (z1 - len)) / len) * rows));
  };
  const body = strip(far, -.35, (c, w, h) => {
    paper(c); c.strokeStyle = '#e2b9a0'; c.lineWidth = 5; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, h); c.moveTo(w - 330, 0); c.lineTo(w - 330, h); c.stroke();
    items.forEach((s, i) => { const y = (i + .5) * h / 10; fit(c, s, 370, y, 540, 74, 'Cap', '#3a2a35'); put(c, ['9 000 F', '12 000 F', '18 000 F', '25 000 F', '40 000 F'][i * 3 % 5], w - 170, y, 60, 'Cap', '#c8362a'); c.fillStyle = '#e8d6b8'; c.fillRect(40, (i + 1) * h / 10 - 3, w - 80, 5); });
  }, 2048, far / 4.6);
  const last = strip(near, -.35 + near, (c, w, h) => {
    paper(c); c.fillStyle = '#3a2a35'; c.fillRect(50, 50, w - 100, 14); c.fillRect(50, 78, w - 100, 7);
    fit(c, 'TOTAL', w / 2, 290, w - 330, 330, 'Cap', '#3a2a35');
    fit(c, 'TOO MUCH!', w / 2, 610, w - 210, 330, 'Cap', '#d8352a');
    c.strokeStyle = '#d8352a'; c.lineWidth = 16; c.beginPath(); c.moveTo(120, 760); c.quadraticCurveTo(w / 2, 722, w - 120, 766); c.stroke();
  }, 1136);
  const roll = add(bill, new T.CylinderGeometry(1, 1, W0 + .04, 28), std({ color: 0xf6ead0 })); roll.rotation.z = Math.PI / 2;
  const core = add(roll, new T.TorusGeometry(.55, .1, 6, 24), std({ color: 0xc9ab7c }), 0, W0 / 2 + .03, 0); core.rotation.x = Math.PI / 2;
  const unroll = edge => { // edge = where the roll is now
    const r = .1 + .012 * cl((3 - edge), 0, 24); body(edge); last(edge);
    roll.position.set(0, r + .03, edge); roll.scale.set(r, 1, r); roll.rotation.x = 0; roll.rotation.y = 0; roll.rotation.order = 'ZYX'; roll.rotateY(-edge / r);
  };
  const pig = extras.pig = group(root), pink = std({ color: 0xf29aa8, roughness: .35 }), dark = std({ color: 0x5a2434 });
  add(pig, BALL, pink, 0, .27, 0).scale.set(.3, .25, .26); add(pig, BALL, pink, 0, .3, .2).scale.set(.18, .17, .14);
  const snout = add(pig, new T.CylinderGeometry(.075, .085, .08, 16), std({ color: 0xe57f92, roughness: .4 }), 0, .27, .35); snout.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    add(pig, BALL, dark, s * .028, .27, .392).scale.setScalar(.013); add(pig, BALL, std({ color: 0xffffff, roughness: .3 }), s * .075, .36, .3).scale.setScalar(.04); add(pig, BALL, dark, s * .075, .36, .334).scale.setScalar(.018);
    const ear = add(pig, new T.ConeGeometry(.06, .12, 4), pink, s * .12, .46, .16); ear.rotation.z = -s * .5;
    for (const z of [-.13, .13]) add(pig, new T.CylinderGeometry(.055, .05, .16, 10), pink, s * .15, .08, z);
  }
  box(pig, dark, 0, .518, -.02, .14, .012, .022);

  return { tower, board: board.board, post: board.g, me, unroll, pig, only: (...names) => { for (const k in extras) extras[k].visible = names.includes(k); } };
});
