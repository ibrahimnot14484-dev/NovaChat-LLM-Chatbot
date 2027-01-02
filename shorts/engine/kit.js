// Small tools every set and shot uses: easing, repeatable randomness, textures, geometry.
import * as T from 'three';

// ---------- numbers and easing
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => cl((t - a) / (b - a)); // 0..1 while t runs from a to b
export const sm = x => x * x * (3 - 2 * x);
export const eo = x => 1 - Math.pow(1 - x, 3);
export const ei = x => x * x * x;
export const back = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const bounce = x => x < 1 / 2.75 ? 7.5625 * x * x : x < 2 / 2.75 ? 7.5625 * (x -= 1.5 / 2.75) * x + .75
  : x < 2.5 / 2.75 ? 7.5625 * (x -= 2.25 / 2.75) * x + .9375 : 7.5625 * (x -= 2.625 / 2.75) * x + .984375;

// Repeatable random numbers: every render worker must build exactly the same world.
let seed = 7;
export const reseed = s => { seed = s; };
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const rr = (a, b) => a + (b - a) * rnd();

// ---------- textures
export const cv = (w, h, f) => { const e = document.createElement('canvas'); e.width = w; e.height = h; f(e.getContext('2d'), w, h); return e; };
export const tex = (e, rx = 1, ry = 1, srgb = true) => {
  const t = new T.CanvasTexture(e);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  return t;
};
export const speck = (base, cols, n, s0, s1, size = 1024) => cv(size, size, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    c.fillStyle = cols[i % cols.length]; c.globalAlpha = rr(.15, .7);
    const r = rr(s0, s1);
    c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r, r * rr(.5, 1), rnd() * 6, 0, 7); c.fill();
  }
});
export const wood = (base, dark, light, planks = 1, size = 1024) => cv(size, size, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = i % 2 ? dark : light; c.globalAlpha = rr(.04, .2);
    c.fillRect(rnd() * w, rnd() * h, rr(60, 520), rr(1, 4));
  }
  for (let i = 0; i < 7; i++) {
    const x = rnd() * w, y = rnd() * h, r = rr(8, 20);
    for (let k = 0; k < 6; k++) { c.globalAlpha = .16; c.strokeStyle = dark; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r + k * 9, (r + k * 9) * .32, 0, 0, 7); c.stroke(); }
  }
  c.globalAlpha = .75; c.fillStyle = dark;
  if (planks > 1) for (let i = 0; i < planks; i++) c.fillRect(0, i * h / planks, w, 5);
  c.globalAlpha = 1;
});
// text helper for signs: fits the line to a width
export const text = (c, s, x, y, px, font, col, max = 1e9, align = 'center') => {
  c.font = `${px}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y, max);
};

// per-pixel painting: f(u, v) returns [r, g, b]
export const pixels = (w, h, f) => cv(w, h, c => {
  const im = c.createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = f(x / w, y / h); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; }
  c.putImageData(im, 0, 0);
});
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// fractal noise (0..1) that tiles over u, v = 0..1; f = blobs across
let lattice;
export function clouds(u, v, f, octaves = 5) {
  lattice ||= new Float32Array(65536).map((_, i) => hash(i * .731 + 3.1));
  let s = 0, a = .5, all = 0;
  for (let k = 0; k < octaves; k++) {
    const x = u * f, y = v * f, xi = Math.floor(x), yi = Math.floor(y), p = sm(x - xi), q = sm(y - yi);
    const g = (i, j) => lattice[((((j % f) + f) % f * 37 + k * 71) & 255) << 8 | ((((i % f) + f) % f * 17 + k * 29) & 255)];
    s += a * lerp(lerp(g(xi, yi), g(xi + 1, yi), p), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), p), q); all += a; a *= .5; f *= 2;
  }
  return s / all;
}

// ---------- materials and geometry
export const std = o => new T.MeshStandardMaterial({ roughness: .85, ...o });
export const glow = (col, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), fog: false });
export const BOX = new T.BoxGeometry(1, 1, 1);
export const BALL = new T.SphereGeometry(1, 16, 12);
export const TUBE = new T.CylinderGeometry(1, 1, 1, 14);
export const UP = new T.Vector3(0, 1, 0);
export const V = (x, y, z) => new T.Vector3(x, y, z);

export const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
  const o = new T.Mesh(geo, mat);
  o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true;
  parent.add(o);
  return o;
};
export const box = (parent, mat, x, y, z, w, h, d, cast = true) => { const o = add(parent, BOX, mat, x, y, z, cast); o.scale.set(w, h, d); return o; };
export const cyl = (parent, mat, x, y, z, r, h, top = r, n = 20) => add(parent, new T.CylinderGeometry(top, r, h, n), mat, x, y, z);
export const ball = (parent, mat, x, y, z, r, sy = r, sz = r) => { const o = add(parent, BALL, mat, x, y, z); o.scale.set(r, sy, sz); return o; };
export const panel = (parent, mat, x, y, z, w, h, turn = 0) => { const o = add(parent, new T.PlaneGeometry(w, h), mat, x, y, z); o.rotation.y = turn; return o; };
export const floor = (parent, mat, w, d, x = 0, y = 0, z = 0) => { const o = add(parent, new T.PlaneGeometry(w, d), mat, x, y, z); o.rotation.x = -Math.PI / 2; return o; };
export const lathe = (parent, mat, pts, x = 0, y = 0, z = 0, n = 32) => add(parent, new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), n), mat, x, y, z);
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// many copies of one shape: list of {p: position, r|q: rotation, s: scale, c: colour}
export function inst(parent, geo, mat, list) {
  const I = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
  list.forEach((l, i) => {
    o.position.set(...l.p);
    if (l.q) o.quaternion.copy(l.q); else o.rotation.set(...(l.r || [0, 0, 0]));
    o.scale.set(...(l.s || [1, 1, 1])); o.updateMatrix(); I.setMatrixAt(i, o.matrix);
    if (l.c) I.setColorAt(i, c.set(l.c));
  });
  I.castShadow = I.receiveShadow = true; I.frustumCulled = false;
  parent.add(I);
  return I;
}
// a straight bar from a to b, for inst(BOX or TUBE)
export const beam = (a, b, w, c) => {
  const d = new T.Vector3().subVectors(b, a), l = d.length();
  return { p: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], q: new T.Quaternion().setFromUnitVectors(UP, d.normalize()), s: [w, l, w], c };
};
// clumps of leaves whose normals point outwards, so a crown shades like one soft shape
export function leaves(parent, list) {
  let n = 0; for (const b of list) n += b.n;
  const P = new Float32Array(n * 18), N = new Float32Array(n * 18), K = new Float32Array(n * 18);
  const u = V(0, 0, 0), v = V(0, 0, 0), d = V(0, 0, 0), p = V(0, 0, 0), c = new T.Color();
  let k = 0;
  for (const b of list) for (let i = 0; i < b.n; i++) {
    if (b.box) {
      const f = Math.floor(rnd() * 4);
      p.set(rr(-.5, .5), rr(-.5, .5), rr(-.5, .5));
      if (f < 2) p.x = f ? .5 : -.5; else if (f == 2) p.y = .5; else p.z = .5;
      d.set(f < 2 ? p.x * 2 : 0, f == 2 ? 1 : .25, f == 3 ? 1 : 0).normalize();
      p.set(p.x * b.r[0], p.y * b.r[1], p.z * b.r[2]);
    } else {
      d.set(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize();
      p.copy(d).multiplyScalar(rr(.72, 1.06));
      p.set(p.x * b.r[0], p.y * b.r[1], p.z * b.r[2]);
    }
    const hgt = b.box ? .8 : cl(.55 + d.y * .45);
    u.set(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(); v.crossVectors(u, d).normalize();
    const s = b.s * rr(.6, 1.3);
    const q = [p.clone().addScaledVector(u, -s), p.clone().addScaledVector(v, -s * .6), p.clone().addScaledVector(u, s), p.clone().addScaledVector(v, s * .6)];
    c.set(b.c[Math.floor(rnd() * b.c.length)]).multiplyScalar(lerp(.45, 1.15, hgt) * rr(.8, 1.15));
    for (const j of [0, 1, 2, 0, 2, 3]) {
      P.set([q[j].x + b.p[0], q[j].y + b.p[1], q[j].z + b.p[2]], k); N.set([d.x, d.y, d.z], k); K.set([c.r, c.g, c.b], k);
      k += 3;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('normal', new T.BufferAttribute(N, 3));
  g.setAttribute('color', new T.BufferAttribute(K, 3));
  return add(parent, g, std({ vertexColors: true, side: T.DoubleSide }));
}

// ---------- shared soft dot, for dust, smoke, light pools
let dotT;
export const dot = () => dotT || (dotT = tex(cv(128, 128, c => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
})));
