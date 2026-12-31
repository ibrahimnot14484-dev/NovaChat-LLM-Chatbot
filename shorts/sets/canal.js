// An English canal in summer. The channel runs away from the camera: towpath at x < 0, water from x = 0 to 4.4, meadow beyond.
// water(level, t) fills or empties it: -.3 is full, -2 is a muddy ditch.
import * as T from 'three';
import { BALL, BOX, TUBE, V, add, ball, beam, box, clouds, cv, cyl, floor, group, hash, inst, lathe, leaves, lerp, mix, panel, pixels, reseed, rnd, rr, speck, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { fit, signboard } from '../engine/print.js';
import { sign, sky } from './parts.js';

const RUST = std({ color: 0x9a5530, roughness: .7 }), STEEL = std({ color: 0xaab2bd, metalness: .4, roughness: .35 }), RUBBER = std({ color: 0x2c2830, roughness: .6 });
const wire = (parent, mat, list, w = .022) => inst(parent, TUBE, mat, list.map(([a, b]) => beam(V(...a), V(...b), w)));
export const JUNK = {
  bike(p) {
    const g = group(p), red = std({ color: 0xd8402e, roughness: .4 });
    for (const x of [-.42, .42]) { const w = add(g, new T.TorusGeometry(.27, .026, 8, 30), RUBBER, x, .3, 0); wire(w, STEEL, [0, 1, 2, 3].map(i => { const a = i * Math.PI / 4; return [[Math.cos(a) * .26, Math.sin(a) * .26, 0], [-Math.cos(a) * .26, -Math.sin(a) * .26, 0]]; }), .006); }
    wire(g, red, [[[-.42, .3, 0], [-.12, .68, 0]], [[-.12, .68, 0], [.3, .7, 0]], [[.3, .7, 0], [0, .3, 0]], [[0, .3, 0], [-.42, .3, 0]], [[0, .3, 0], [-.15, .78, 0]], [[.42, .3, 0], [.27, .84, 0]]]);
    box(g, RUBBER, -.16, .8, 0, .24, .06, .13); wire(g, STEEL, [[[.27, .86, -.2], [.27, .86, .2]]], .02); return g;
  },
  trolley(p) {
    const g = group(p), l = [];
    for (let i = 0; i <= 6; i++) { const x = lerp(-.36, .36, i / 6); l.push([[x, .42, .22], [x * 1.1, .84, .26]], [[x, .42, -.22], [x * 1.1, .84, -.26]], [[x, .42, .22], [x, .42, -.22]]); }
    for (const y of [.42, .56, .7, .84]) { const k = lerp(1, 1.1, (y - .42) / .42), z = lerp(.22, .26, (y - .42) / .42); for (const s of [-1, 1]) l.push([[-.36 * k, y, s * z], [.36 * k, y, s * z]], [[s * .36 * k, y, -z], [s * .36 * k, y, z]]); }
    wire(g, STEEL, l, .01); wire(g, STEEL, [[[-.36, .42, .2], [-.34, .12, .2]], [[-.36, .42, -.2], [-.34, .12, -.2]], [[-.36, .12, .2], [.36, .12, .2]], [[-.36, .12, -.2], [.36, .12, -.2]], [[.36, .42, .2], [.3, .12, .2]], [[.36, .42, -.2], [.3, .12, -.2]], [[-.5, .96, -.24], [-.5, .96, .24]], [[-.4, .84, .24], [-.5, .96, .24]], [[-.4, .84, -.24], [-.5, .96, -.24]]], .018);
    for (const x of [-.34, .32]) for (const z of [-.2, .2]) { const w = add(g, TUBE, RUBBER, x, .06, z); w.scale.set(.06, .04, .06); w.rotation.x = Math.PI / 2; } box(g, std({ color: 0xd8402e }), -.5, .96, 0, .05, .05, .4); return g;
  },
  telly(p) {
    const g = group(p); box(g, std({ color: 0x8a5a34, roughness: .5 }), 0, .32, 0, .78, .56, .42); box(g, std({ color: 0x2c2830 }), -.09, .33, .2, .54, .44, .05);
    const s = ball(g, std({ color: 0x9fc3b8, roughness: .15, emissive: 0x335a55, emissiveIntensity: .5 }), -.09, .33, .2, .24, .19, .06); s.receiveShadow = false;
    for (const y of [.44, .32]) { const k = add(g, TUBE, STEEL, .29, y, .225); k.scale.set(.045, .04, .045); k.rotation.x = Math.PI / 2; } wire(g, STEEL, [[[0, .6, 0], [-.22, .98, 0]], [[0, .6, 0], [.2, 1, 0]]], .01); for (const x of [-.28, .28]) box(g, RUBBER, x, .03, 0, .06, .08, .3); return g;
  },
  boot(p) { const g = group(p), m = std({ color: 0x3f6a45, roughness: .35 }); cyl(g, m, 0, .27, 0, .095, .42, .11); const f = ball(g, m, .1, .07, 0, .19, .08, .095); f.castShadow = true; cyl(g, std({ color: 0xe6d9b8 }), 0, .47, 0, .115, .03); return g; },
  cone(p) { const g = group(p), o = std({ color: 0xff6a24, roughness: .5 }); box(g, o, 0, .025, 0, .36, .05, .36); cyl(g, o, 0, .3, 0, .13, .52, .03); cyl(g, std({ color: 0xffffff }), 0, .32, 0, .1, .13, .078); return g; },
};
// the plug: a tapered block of old oak with an iron band and a ring on top
export const makePlug = p => {
  const g = group(p); cyl(g, std({ map: tex(wood('#8a5c38', '#4d301d', '#b98450', 1, 512)) }), 0, 0, 0, .17, .34, .235, 24); cyl(g, RUST, 0, .1, 0, .226, .055, .234, 24);
  const r = add(g, new T.TorusGeometry(.07, .02, 8, 20), RUST, 0, .23, 0); r.rotation.y = .6; const t = panel(g, std({ map: tex(cv(512, 200, (c, w, h) => fit(c, 'PLUG', w / 2, h / 2 + 8, w - 30, 190, 'Cap', '#fff3d6'))), transparent: true }), 0, -.045, .212, .3, .12); t.rotation.x = .19; return g;
};
const O = new T.Object3D(), D = V(0, 0, 0), A = V(0, 0, 0), B = V(0, 0, 0), UPZ = V(1, 0, 0);
// a chain of n links; run(k) gives [x, y, z] along it for k = 0..1. Hidden links: return null
export const makeChain = (p, n = 90) => {
  const m = inst(p, new T.TorusGeometry(.036, .0125, 7, 14).scale(1.55, 1, 1), std({ color: 0xb0714a, roughness: .5, metalness: .25 }), Array.from({ length: n }, () => ({ p: [0, -50, 0] })));
  return run => {
    m.visible = !!run; if (!run) return;
    let L = 0; const pts = []; for (let i = 0; i <= 160; i++) { const q = run(i / 160); pts.push(q); if (i) L += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], q[2] - pts[i - 1][2]); pts[i].l = L; }
    for (let i = 0, j = 0; i < n; i++) {
      const s = (i + .5) * .078; if (s > L) { O.position.set(0, -50, 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); continue; }
      while (j < 159 && pts[j + 1].l < s) j++;
      A.set(...pts[j]); B.set(...pts[j + 1]); D.subVectors(B, A); const f = (s - pts[j].l) / Math.max(1e-6, D.length()); O.position.copy(A).addScaledVector(D, f); O.quaternion.setFromUnitVectors(UPZ, D.normalize()); O.rotateX(i % 2 ? 1.2 : -.37); O.scale.setScalar(1); O.updateMatrix(); m.setMatrixAt(i, O.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
};

define('canal', root => {
  reseed(23);
  sky(root, { top: [52, 122, 204], mid: [140, 200, 236], low: [236, 236, 214], dark: [176, 190, 220], light: [255, 252, 240], cover: .5, turn: 1.2, size: 1024 });
  const grass = speck('#6f9f3d', ['#86b548', '#578430', '#a3c556', '#487527'], 5000, 3, 16), gravel = speck('#cfb48c', ['#e6d0aa', '#b0936c', '#95795a', '#f2e2c0'], 7000, 2, 7);
  const brick = cv(1024, 512, (c, w, h) => { c.fillStyle = '#8f8272'; c.fillRect(0, 0, w, h); for (let y = 0, r = 0; y < h; y += 32, r++) for (let x = -(r % 2) * 40; x < w; x += 80) { c.fillStyle = ['#a8583c', '#b8674a', '#944a34', '#a0604a', '#7f5a3c'][Math.floor(rnd() * 5)]; c.fillRect(x + 2, y + 2, 76, 28); c.fillStyle = 'rgba(255,220,180,.12)'; c.fillRect(x + 2, y + 2, 76, 5); } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(.1, 'rgba(50,80,40,0)'); g.addColorStop(.28, 'rgba(50,80,40,.55)'); g.addColorStop(1, 'rgba(40,50,30,.72)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const G = std({ map: tex(grass, 9, 50) });
  floor(root, std({ map: tex(gravel, 1, 30) }), 2.4, 130, -1.6, 0, -55); floor(root, G, 30, 130, -17.8, -.01, -55); floor(root, G, 34, 130, 21.8, -.01, -55);
  const wallM = std({ map: tex(brick, 26, 1) }); for (const [x, r] of [[0, Math.PI / 2], [4.4, -Math.PI / 2]]) { const w = add(root, new T.PlaneGeometry(130, 2.1), wallM, x, -1.05, -55); w.rotation.y = r; }
  const stone = []; for (let z = 9; z > -60; z -= 1.02) for (const x of [-.2, 4.6]) stone.push({ p: [x + rr(-.015, .015), .03, z], r: [0, rr(-.02, .02), 0], s: [.44, .13, .98], c: ['#d9ccb4', '#c7b89e', '#e4dac6'][Math.floor(rnd() * 3)] }); inst(root, BOX, std({}), stone);

  // the bed: mud, puddles and everything anyone ever threw in
  const mud = speck('#6d5138', ['#7f6144', '#574029', '#8d6f50', '#4a3622'], 5000, 4, 26), bg = new T.PlaneGeometry(4.4, 130, 22, 400); bg.rotateX(-Math.PI / 2); const q = bg.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, (clouds(q.getX(i) / 9 + .5, q.getZ(i) / 9 + 20, 9, 3) - .5) * .5 * Math.min(1, Math.hypot(q.getX(i), q.getZ(i) - 52.8) / 1.4)); bg.computeVertexNormals();
  add(root, bg, std({ map: tex(mud, 1.5, 40), roughness: .5 }), 2.2, -2.02, -55);
  for (let i = 0; i < 26; i++) { const p = add(root, new T.CircleGeometry(1, 24), std({ color: 0x8fa9ae, roughness: .08, metalness: .3 }), rr(.6, 3.8), -1.95, rr(-24, 2)); p.rotation.x = -Math.PI / 2; p.scale.set(rr(.2, .6), rr(.15, .4), 1); if (Math.hypot(p.position.x - 2.2, p.position.z + 2.2) < 1.1) p.visible = false; }
  const bed = [['bike', 1, -5.4, .5, 1.2], ['trolley', 3.4, -4.2, -.7, 1.1], ['telly', 1, -2.8, .5, 1], ['boot', 3.5, -1.3, 2, 1], ['cone', .8, -.9, .3, .9], ['boot', 1.5, -4.2, .5, 1], ['cone', 3.3, -7, 0, 1], ['telly', 2.8, -10, .3, 1]];
  for (const [k, x, z, r, s] of bed) { const g = JUNK[k](root); g.position.set(x, -2, z); g.rotation.set(rr(-.25, .25), r, rr(-.4, .4)); g.scale.setScalar(s); }

  // the plughole
  const hole = group(root, 2.2, -1.93, -2.2); add(hole, new T.CylinderGeometry(.62, .7, .1, 32), std({ color: 0xa9a08c }), 0, 0, 0); const dark = floor(hole, new T.MeshBasicMaterial({ color: 0x120c12 }), .1, .1, 0, .056, 0); dark.geometry = new T.CircleGeometry(.27, 32); add(hole, new T.TorusGeometry(.29, .045, 10, 36), RUST, 0, .06, 0).rotation.x = Math.PI / 2;

  // water, and the whirlpool that replaces it near the plughole
  const ripples = pixels(512, 512, (u, v) => { const n = clouds(u + .08 * Math.sin(v * 6.283), v, 6, 5), k = Math.pow(Math.max(0, 1 - Math.abs(n - .5) * 9), 2); return mix(mix([58, 92, 78], [92, 134, 110], n), [196, 226, 214], k * .55); });
  const wt = tex(ripples, 2, 40), w2 = tex(ripples, 2, 40, false), wg = new T.PlaneGeometry(4.4, 130, 18, 360); wg.rotateX(-Math.PI / 2);
  const water = add(root, wg, std({ map: wt, roughness: .12, metalness: .1, bumpMap: w2, bumpScale: 1.5 }), 2.2, -.3, -55, false), W = wg.attributes.position, WX = Float32Array.from(W.array);
  const spin = cv(1024, 1024, c => { c.fillStyle = '#47705f'; c.fillRect(0, 0, 1024, 1024); c.translate(512, 512); for (let a = 0; a < 7; a++) for (let i = 0; i < 90; i++) { const r = 24 + i * 7.6, th = a * .898 + Math.log(r) * 2.3; c.fillStyle = a % 2 ? 'rgba(214,240,228,.5)' : 'rgba(120,170,146,.7)'; c.beginPath(); c.arc(Math.cos(th) * r, Math.sin(th) * r, 3 + r * .035, 0, 7); c.fill(); } const g = c.createRadialGradient(0, 0, 10, 0, 0, 190); g.addColorStop(0, 'rgba(10,20,22,1)'); g.addColorStop(1, 'rgba(10,20,22,0)'); c.fillStyle = g; c.fillRect(-512, -512, 1024, 1024); });
  const fg = new T.CircleGeometry(4.4, 72); { const pts = []; for (let i = 0; i <= 40; i++) { const r = .1 + Math.pow(i / 40, 1.6) * 4.4; pts.push(new T.Vector2(r, -1.15 * Math.exp(-(r - .1) * 2.6))); } fg.copy(new T.LatheGeometry(pts, 72)); const uv = fg.attributes.uv, P = fg.attributes.position; for (let i = 0; i < P.count; i++) uv.setXY(i, .5 + P.getX(i) / 9, .5 + P.getZ(i) / 9); }
  const funnel = add(root, fg, std({ map: tex(spin), roughness: .14, side: T.DoubleSide }), 2.2, -.5, -2.2, false);

  const rest = floor(root, std({ map: tex(ripples, 2, 20), roughness: .12, metalness: .1 }), 4.4, 60, 2.2, 0, -36.5);

  // narrowboats
  const boats = [['#1f5a45', '#d8352a', 'SOGGY BOTTOM', 3.35, -8.6], ['#2f4f8a', '#f0b43a', 'KNOT TODAY', 3.4, -17.5]].map(([hull, trim, name, x, z]) => {
    const b = group(root, x, 0, z), H = std({ color: hull, roughness: .45 }), R = std({ color: trim, roughness: .45 }), k = std({ color: 0x241f28 });
    box(b, k, 0, .1, 0, 1.5, .62, 7); const bow = add(b, new T.CylinderGeometry(.75, .75, .62, 3), k, 0, .1, 3.7); bow.scale.set(1, 1, 1.5); box(b, R, 0, .44, 0, 1.56, .07, 7.05); box(b, H, 0, .82, -.5, 1.2, .74, 5.4); box(b, std({ color: 0xefe2c4 }), 0, 1.22, -.5, 1.32, .07, 5.5);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const p = add(b, new T.TorusGeometry(.15, .03, 8, 20), std({ color: 0xe9b84a, metalness: .4, roughness: .3 }), s * .61, .86, 1.5 - i * 1.25); p.rotation.y = Math.PI / 2; const gl = add(b, new T.CircleGeometry(.14, 20), std({ color: 0xffe2a0, emissive: 0xffc66a, emissiveIntensity: .35 }), s * .612, .86, 1.5 - i * 1.25); gl.rotation.y = s * Math.PI / 2; } }
    const nm = tex(cv(1024, 300, (c, w, h) => { c.fillStyle = trim; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff3d6'; c.lineWidth = 12; c.strokeRect(18, 18, w - 36, h - 36); fit(c, name, w / 2, h / 2 + 8, w - 100, 180, 'Deco', '#fff3d6'); })); panel(b, std({ map: nm }), 0, .84, 2.215, 1.1, .5);
    for (let i = 0; i < 5; i++) { cyl(b, std({ color: ['#d8352a', '#2f66b0'][i % 2] }), -.4 + i * .2, 1.35, 1.6, .07, .16, .09); ball(b, std({ color: ['#ff8a5c', '#ffd24a', '#e0457a'][i % 3] }), -.4 + i * .2, 1.5, 1.6, .1); } cyl(b, k, .3, 1.5, -1.8, .07, .5); return b;
  });

  // a brick bridge, trees, reeds, a sign and somewhere to sit
  const arch = new T.Shape(); arch.moveTo(-4.4, -2); arch.lineTo(-4.4, 3.5); arch.quadraticCurveTo(0, 4.7, 4.4, 3.5); arch.lineTo(4.4, -2); arch.lineTo(3.1, -2); arch.lineTo(3.1, .5); arch.absarc(0, .5, 3.1, 0, Math.PI, false); arch.lineTo(-3.1, -2); arch.closePath();
  const bt = tex(brick, .25, .5); const br = add(root, new T.ExtrudeGeometry(arch, { depth: 3, bevelEnabled: false, curveSegments: 24 }), std({ map: bt, color: 0xffe9d6 }), 1.6, 0, -31); br.scale.x = 1.05;
  const L = [], trunks = [], green = [['#6f9f3d', '#87b54a', '#4f7a2c'], ['#5a8a3a', '#79a848', '#3f6a2a'], ['#93b04a', '#aac65a', '#74903a']];
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s < 0 ? rr(-6.4, -4.6) : rr(7.4, 9.6), z = -4 - i * 6 + rr(-1, 1), h = rr(2.8, 4), c = green[i % 3], near = i < 4; trunks.push(beam(V(x, 0, z), V(x + rr(-.2, .2), h + 1, z), .3, '#5f4836')); L.push({ p: [x, h + 1.8, z], r: [2, 1.8, 2], n: near ? 1500 : 600, s: near ? .16 : .26, c }, { p: [x + 1, h + .9, z + .8], r: [1.4, 1.1, 1.4], n: near ? 700 : 300, s: near ? .16 : .26, c }, { p: [x - 1, h + 1.1, z - .6], r: [1.4, 1.2, 1.4], n: near ? 700 : 300, s: near ? .16 : .26, c }); }
  for (let z = 3; z > -46; z -= 5) { L.push({ p: [-3.7, .5, z], r: [.7, .9, 4.8], box: 1, n: z > -16 ? 2600 : 900, s: z > -16 ? .07 : .12, c: ['#5f8a34', '#4b7230', '#7aa03f', '#e9dfb8'] }); box(root, std({ color: 0x33481f }), -3.7, .4, z, .5, .7, 4.8); }
  leaves(root, L); inst(root, TUBE, std({}), trunks);
  const reeds = [], tops = []; for (let i = 0; i < 260; i++) { const x = rr(4.85, 5.7), z = rr(-26, 3), h = rr(.4, 1.1), l = rr(-.12, .12); reeds.push(beam(V(x, 0, z), V(x + l, h, z), .014, ['#6f9a3a', '#8fb04a', '#557d2e'][i % 3])); if (i % 5 === 0) tops.push({ p: [x + l, h, z], s: [.035, .11, .035], c: '#7a4a2a' }); } inst(root, TUBE, std({}), reeds); inst(root, BALL, std({}), tops);
  const post = sign(root, signboard('DEEP WATER', 'NO SWIMMING', '#fff3d6', '#c8261f'), null, { w: 1.3, h: .82, post: 1.7 }).g; post.position.set(4.95, 0, -3.4); post.rotation.y = -.25;
  const crates = group(root); const cm = std({ map: tex(wood('#b98a54', '#7c5a34', '#dcb47c', 4, 512)) }); for (const [x, z] of [[-1.55, -.75], [-.95, -.85], [-2.15, -.9]]) box(crates, cm, x, .24, z, .52, .48, .46);

  const extra = Object.fromEntries(Object.keys(JUNK).map(k => { const g = JUNK[k](root); g.visible = false; return [k, g]; })), plug = makePlug(root), chain = makeChain(root);
  return {
    boats, crates, junk: extra, plug, chain, funnel, sign: post, hole,
    water(y, t, whirl) {
      water.visible = y > -1.96 && !whirl; water.position.y = y; funnel.visible = !!whirl && y > -1.96; rest.visible = funnel.visible; rest.position.y = y - .01; funnel.position.y = y; funnel.rotation.y = -t * 5;
      wt.offset.y = w2.offset.y = t * .05; for (let i = 0; i < W.count; i++) { const z = WX[i * 3 + 2]; if (z < 30) continue; W.setY(i, Math.sin(WX[i * 3] * 2.1 + t * 2) * .02 + Math.sin(z * 1.7 + t * 2.6) * .025); } W.needsUpdate = true;
      boats.forEach((b, i) => { const down = Math.max(-1.72, y); b.position.y = down + .02 + (y > -1.7 ? Math.sin(t * 1.3 + i) * .015 : 0); b.rotation.z = y > -1.7 ? Math.sin(t + i) * .012 : 0; });
    },
    only(...names) { for (const k in extra) extra[k].visible = names.includes(k); crates.visible = names.includes('crates'); plug.visible = names.includes('plug'); chain(null); },
  };
});
