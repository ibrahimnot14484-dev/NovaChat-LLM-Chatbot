// Pieces several sets share: skies, the Eiffel Tower, Paris buildings, lamp posts, trees, signs.
import * as T from 'three';
import { BOX, V, add, beam, box, cl, cv, dot, group, inst, lerp, rnd, rr, sm, speck, std, tex } from '../engine/kit.js';

// Painted sky dome with clouds. Colours are [r, g, b]: top of the sky, middle, horizon, cloud shadow, cloud light.
export function sky(root, o = {}) {
  const { top = [44, 104, 190], mid = [132, 184, 226], low = [255, 206, 150], dark = [196, 160, 190], light = [255, 243, 222], cover = .5, turn = 2.1, size = 2048, stars = 0, tint = 0xf4f4f4 } = o;
  const vals = new Float32Array(256 * 256).map(() => rnd());
  const n2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), f = sm(x - xi), g = sm(y - yi), v = (a, b) => vals[((b & 255) << 8) | (a & 255)];
    return lerp(lerp(v(xi, yi), v(xi + 1, yi), f), lerp(v(xi, yi + 1), v(xi + 1, yi + 1), f), g);
  };
  const fbm = (x, y) => { let s = 0, a = .5; for (let i = 0; i < 6; i++) { s += a * n2(x, y); x = x * 2.03 + 9; y = y * 2.03 + 4; a *= .5; } return s; };
  const e = cv(size, size / 2, (c, w, h) => {
    const im = c.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) {
      const k = cl(1 - y / (h * .5)), s = k < .28 ? sm(k / .28) : 1, s2 = sm(cl((k - .2) / .7));
      for (let x = 0; x < w; x++) {
        const X = x / w * 26, Y = y / h * 30, i = (y * w + x) * 4;
        let dn = 0, li = 0;
        if (k > 0 && cover < .9) {
          const q = fbm(X, Y);
          dn = cl((q - cover + .05 * Math.sin(X * .7)) * 7) * cl(k * 9) * cl(1.7 - k * 1.6);
          if (dn > 0) li = cl((fbm(X + .35, Y + .55) - q) * -3.2 + .62);
        }
        for (let j = 0; j < 3; j++) d[i + j] = lerp(lerp(lerp(low[j], mid[j], s), top[j], s2), lerp(dark[j], light[j], li), dn);
        d[i + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
    for (let i = 0; i < stars; i++) { c.globalAlpha = rr(.3, 1); c.fillStyle = '#fff'; const r = rr(.5, 1.6); c.beginPath(); c.arc(rnd() * w, rnd() * h * .47, r, 0, 7); c.fill(); }
  });
  const m = new T.Mesh(new T.SphereGeometry(600, 48, 24), new T.MeshBasicMaterial({ map: tex(e), side: T.BackSide, fog: false, color: tint }));
  m.rotation.y = turn; root.add(m);
  return m;
}
export const NIGHT = { top: [8, 12, 34], mid: [20, 30, 66], low: [58, 66, 104], dark: [16, 22, 48], light: [58, 72, 112], cover: .52, stars: 700, size: 1024 };

// The Eiffel Tower as real lattice: 54 units tall, standing on the origin
export function eiffel(root, col = ['#a9713f', '#b87f48', '#9a6538']) {
  const l = [], H0 = 54, cc = () => col[Math.floor(rnd() * 3)];
  const bw = h => { const u = h / H0; return u < .2 ? lerp(11.5, 7.1, Math.pow(u / .2, .8)) : u < .4 ? lerp(7.1, 3.5, Math.pow((u - .2) / .2, .85)) : lerp(3.5, .55, Math.pow((u - .4) / .6, .62)); };
  const lw = h => { const u = h / H0; return u < .2 ? lerp(4.6, 3, u / .2) : u < .4 ? lerp(3, 2.3, (u - .2) / .2) : 0; };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { // four legs
    const P = h => { const o = bw(h), i = o - lw(h); return [V(sx * o, h, sz * o), V(sx * i, h, sz * o), V(sx * i, h, sz * i), V(sx * o, h, sz * i)]; };
    let p = P(0);
    for (let i = 1; i <= 17; i++) {
      const q = P(i / 17 * .4 * H0);
      for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; l.push(beam(p[k], q[k], .42, cc()), beam(p[k], q[j], .17, cc()), beam(p[j], q[k], .17, cc()), beam(q[k], q[j], .2, cc())); }
      p = q;
    }
    l.push({ p: [sx * 9.2, .6, sz * 9.2], s: [6, 1.4, 6], c: '#cdbb9a' });
  }
  { // spire
    const P = h => { const o = bw(h); return [V(o, h, o), V(-o, h, o), V(-o, h, -o), V(o, h, -o)]; };
    let p = P(.4 * H0);
    for (let i = 1; i <= 22; i++) {
      const q = P(H0 * (.4 + .6 * (1 - Math.pow(1 - i / 22, 1.25)) * .93));
      for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; l.push(beam(p[k], q[k], lerp(.42, .2, i / 22), cc()), beam(p[k], q[j], .15, cc()), beam(p[j], q[k], .15, cc()), beam(q[k], q[j], .17, cc())); }
      p = q;
    }
  }
  for (const [u, ex, t] of [[.2, .7, 1.4], [.4, .6, 1.1], [.93, .75, .8]]) { // platforms
    const h = u * H0, o = bw(h) + ex;
    l.push({ p: [0, h, 0], s: [o * 2, t, o * 2], c: '#b07742' }, { p: [0, h + t * .8, 0], s: [o * 2 + .4, .22, o * 2 + .4], c: '#d39a5a' }, { p: [0, h - t * .6, 0], s: [o * 2 - .5, .3, o * 2 - .5], c: '#7f5230' });
    for (let i = 0; i <= 20; i++) for (const s of [-1, 1]) { const a = lerp(-o, o, i / 20); l.push({ p: [a, h + t, s * o], s: [.09, .8, .09], c: '#8d5c35' }, { p: [s * o, h + t, a], s: [.09, .8, .09], c: '#8d5c35' }); }
  }
  l.push({ p: [0, H0 * .965, 0], s: [1.3, 2, 1.3], c: '#b07742' }, { p: [0, H0 * 1.03, 0], s: [.22, 5, .22], c: '#8d5c35' });
  for (const f of [0, 1, 2, 3]) { // arches between the legs
    let p = null, q = null;
    const at = (a, r) => { const x = Math.cos(a) * r, y = 2.1 + Math.sin(a) * r, z = bw(y) - .3; return f % 2 ? V(f == 1 ? z : -z, y, x) : V(x, y, f ? -z : z); };
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * i / 26, u = at(a, 7.2), w = at(a, 6.35);
      if (p) l.push(beam(p, u, .34, cc()), beam(q, w, .26, cc()), beam(p, w, .12, cc()), beam(q, u, .12, cc()));
      p = u; q = w;
    }
  }
  const g = group(root); inst(g, BOX, std({ roughness: .6 }), l).castShadow = false;
  return g;
}

// ---------- Paris buildings: five floors of tall windows. lit: how many windows glow (0 to 1)
let faceT, glowT;
export const facade = () => faceT ||= tex(cv(1024, 1024, (c, w, h) => {
  c.fillStyle = '#ead6b2'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(120,85,60,.13)'; c.fillRect(0, y, w, 3); }
  for (let f = 0; f < 5; f++) {
    const y = f * 205;
    c.fillStyle = '#d4bb92'; c.fillRect(0, y + 190, w, 15); c.fillStyle = 'rgba(80,50,50,.35)'; c.fillRect(0, y + 204, w, 5);
    for (let i = 0; i < 6; i++) {
      const x = i * 171 + 48;
      c.fillStyle = '#f7ead0'; c.fillRect(x - 14, y + 22, 103, 164); c.fillStyle = '#4a5a78'; c.fillRect(x, y + 36, 75, 150);
      const g = c.createLinearGradient(x, y + 36, x + 75, y + 186); g.addColorStop(0, '#ffdf9e'); g.addColorStop(.5, '#7d92b5'); g.addColorStop(1, '#39435f');
      c.fillStyle = g; c.fillRect(x + 4, y + 40, 67, 142);
      c.fillStyle = '#fff8e8'; c.fillRect(x + 34, y + 36, 7, 150); c.fillRect(x, y + 84, 75, 6); c.fillRect(x, y + 132, 75, 5);
      if ((i + f) % 2) {
        c.fillStyle = '#7b93a6'; c.fillRect(x - 24, y + 36, 24, 150); c.fillRect(x + 75, y + 36, 24, 150);
        c.fillStyle = 'rgba(30,40,60,.3)'; for (let k = 0; k < 14; k++) { c.fillRect(x - 22, y + 42 + k * 10, 20, 3); c.fillRect(x + 77, y + 42 + k * 10, 20, 3); }
      }
      c.strokeStyle = '#2b2a35'; c.lineWidth = 3; c.strokeRect(x - 16, y + 146, 107, 40);
      for (let k = 0; k < 11; k++) { c.beginPath(); c.moveTo(x - 16 + k * 10, y + 146); c.lineTo(x - 16 + k * 10, y + 186); c.stroke(); }
    }
  }
}));
export const windowGlow = () => glowT ||= tex(cv(1024, 1024, (c, w, h) => { // which windows are lit at night
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  for (let f = 0; f < 5; f++) for (let i = 0; i < 6; i++) {
    if ((f * 5 + i * 3 + (f * i) % 4) % 7 > 1) continue;
    const x = i * 171 + 48, y = f * 205, g = c.createLinearGradient(0, y + 40, 0, y + 182); g.addColorStop(0, '#ffcf7a'); g.addColorStop(1, '#d9822e');
    c.fillStyle = g; c.fillRect(x + 4, y + 40, 67, 142); c.fillStyle = '#000'; c.fillRect(x + 34, y + 36, 7, 150); c.fillRect(x, y + 84, 75, 6);
  }
}));
// one row of houses along z on both sides of a street: x = distance from the middle
export function houses(root, { x = 21, z0 = -8, n = 7, night = 0 } = {}) {
  const roof = std({ color: 0x5d7089, roughness: .5 }), chimneys = [], dormers = [];
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const z = z0 - i * 11.5, h = rr(11, 14), X = x * s;
    box(root, std({ map: facade(), color: [0xffffff, 0xfff0dc, 0xf7e2cc][i % 3], ...(night ? { emissive: 0xffffff, emissiveMap: windowGlow(), emissiveIntensity: night } : {}) }), X, h / 2, z, 11, h, 11.3);
    const g = new T.CylinderGeometry(6.2, 8, 3.2, 4, 1); g.rotateY(Math.PI / 4); add(root, g, roof, X, h + 1.6, z);
    for (let k = 0; k < 3; k++) dormers.push({ p: [X - s * 5, h + 1.2, z - 3.6 + k * 3.6], s: [1.6, 1.8, 1.3], c: '#efe0c0' }, { p: [X - s * 5.82, h + 1.2, z - 3.6 + k * 3.6], s: [.06, 1.2, .8], c: '#3a4560' });
    for (let k = 0; k < 3; k++) chimneys.push({ p: [X + rr(-3, 3), h + 3.7, z + rr(-4, 4)], s: [.8, 1.9, 1.6], c: '#b9674a' });
  }
  inst(root, BOX, std({}), dormers); inst(root, BOX, std({}), chimneys);
}

// Paris lamp posts at [x, z]; returns the shared lantern material so a shot can switch them on or off
export function lampposts(root, list, on = 1.6) {
  const l = [], glass = std({ color: 0xfff0c0, emissive: 0xffc66a, emissiveIntensity: on });
  for (const [x, z] of list) {
    l.push({ p: [x, .25, z], s: [.17, .5, .17] }, { p: [x, 1.9, z], s: [.055, 3.2, .055] }, { p: [x, 1.1, z], s: [.09, .1, .09] }, { p: [x, 3.4, z], s: [.15, .07, .15] }, { p: [x, 4.08, z], s: [.2, .06, .2] }, { p: [x, 4.2, z], s: [.07, .2, .07] });
    add(root, new T.CylinderGeometry(.2, .12, .6, 6), glass, x, 3.74, z);
  }
  inst(root, new T.CylinderGeometry(1, 1.15, 1, 10), std({ color: 0x24423e, roughness: .4, metalness: .3 }), l);
  return glass;
}
export const halo = (root, x, y, z, size, col, alpha = .5) => { // soft glow around a lamp
  const s = new T.Sprite(new T.SpriteMaterial({ map: dot(), color: col, transparent: true, opacity: alpha, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  s.position.set(x, y, z); s.scale.setScalar(size); root.add(s);
  return s;
};

// Wooden sign on a post. front and back are canvases; turn board.rotation.y to flip it
export function sign(root, front, back, { w = 1.5, h = .98, post = 1.9 } = {}) {
  const g = group(root), wood = std({ map: tex(speck('#8d5a33', ['#a56d40', '#6d4224'], 900, 4, 30, 512)) });
  add(g, new T.CylinderGeometry(.055, .065, post, 10), wood, 0, post / 2 - .2, -.07);
  const board = group(g, 0, post - .28, 0);
  box(board, wood, 0, 0, 0, w, h, .07);
  add(board, new T.PlaneGeometry(w - .1, h - .1), std({ map: tex(front) }), 0, 0, .04);
  if (back) add(board, new T.PlaneGeometry(w - .1, h - .1), std({ map: tex(back) }), 0, 0, -.04).rotation.y = Math.PI;
  for (const x of [-1, 1]) for (const y of [-1, 1]) add(board, new T.SphereGeometry(.028, 8, 6), std({ color: 0xf0c060, metalness: .6, roughness: .3 }), x * (w / 2 - .09), y * (h / 2 - .09), .05);
  return { g, board };
}
