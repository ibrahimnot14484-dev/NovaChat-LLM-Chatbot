// THE COMPOSITOR: takes the painted plate of a shot and draws the characters into it, frame by frame, without a 3D engine: real silhouettes as shadows, things of the set in front of people, vehicles that are cut out of a second plate and can move.
import { LAYER, clamp, mixN } from "./puppet/pen";
import { drawPuppet } from "./puppet/draw";
import type { P2, Pose, Spec } from "./puppet/types";
import type { Plate } from "./plates";

export type V3 = [number, number, number];
export type X = CanvasRenderingContext2D;
export type Img = any;
export const W = 1920, H = 1080;
export const LIGHT: P2 = [-0.64, 0.77];
/** an actor stands at `at` (metres, y = height of its feet) on the ground at height `ground`. draw = free vector drawing in units of h metres, y up. key = the drawing may be kept and used again as long as the key stays the same */
export type Actor = { at: V3; h?: number; spec?: Spec; pose?: Pose; draw?: (x: X, K: number, L: P2) => void; box?: [number, number, number, number]; shadow?: boolean; pool?: number; lit?: number; z?: number; rot?: number; flip?: boolean; scale?: P2; front?: boolean; ground?: number; alpha?: number; key?: string; tint?: Tint | null; cut?: Cutout; to?: V3; spin?: number };
export type Tint = { c: string; a: number; rim?: string; rimA?: number };
export type Cam = Plate["cam"];
const rad = (d: number) => (d * Math.PI) / 180;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** the camera of the plate, in pixels of the frame. `zoom` and `pan` are moves of the finished picture (a push-in, a shake) */
export class View {
  f: V3; r: V3; u: V3; k: number; zoom = 1; pan: P2 = [0, 0]; c: P2 = [W / 2, H / 2];
  constructor(public cam: Cam) {
    this.f = norm(sub(cam.look, cam.pos)); this.r = norm(cross(this.f, [0, 1, 0])); this.u = cross(this.r, this.f);
    if (cam.roll) { const a = rad(cam.roll), c = Math.cos(a), s = Math.sin(a), r = this.r, u = this.u; this.r = [0, 1, 2].map((i) => r[i] * c + u[i] * s) as V3; this.u = [0, 1, 2].map((i) => u[i] * c - r[i] * s) as V3; }
    this.k = H / 2 / Math.tan(rad(cam.fov) / 2);
  }
  /** pixel of the plate frame before the 2D move: x, y, distance, pixels per metre */
  raw(p: V3): [number, number, number, number] { const d = sub(p, this.cam.pos), z = Math.max(0.05, dot(d, this.f)), s = this.k / z; return [W / 2 + dot(d, this.r) * s, H / 2 - dot(d, this.u) * s, dot(d, this.f), s]; }
  move(q: P2): P2 { return [this.c[0] + (q[0] - this.c[0]) * this.zoom + this.pan[0], this.c[1] + (q[1] - this.c[1]) * this.zoom + this.pan[1]]; }
  back(q: P2): P2 { return [(q[0] - this.pan[0] - this.c[0]) / this.zoom + this.c[0], (q[1] - this.pan[1] - this.c[1]) / this.zoom + this.c[1]]; }
  at(p: V3): [number, number, number, number] { const a = this.raw(p), m = this.move([a[0], a[1]]); return [m[0], m[1], a[2], a[3] * this.zoom]; }
  /** heading (degrees, for `yaw` of a figure) of the direction from a to b as seen on screen: 0 = towards us, 90 = to the right */
  heading(a: V3, b: V3) { const d = sub(b, a), fw = norm([this.f[0], 0, this.f[2]]); return (Math.atan2(dot(d, this.r), -dot(d, fw)) * 180) / Math.PI; }
}

const GW = 1152, GH = 648;   // size of the depth map that hides people behind things
export class PlateSet {
  m: number; z?: Float32Array; groundMask = new Map<number, Img>(); nearMask = new Map<number, Img>(); lum?: (x: number, y: number) => number;
  constructor(public C: any, public plate: Plate, public lit: Img, public shade: Img, depth?: Img) { this.m = plate.margin ?? 1.12; if (depth) this.z = PlateSet.metres(C, depth, GW, GH); }
  static metres(C: any, depth: Img, w: number, h: number) { const c = C.createCanvas(depth.width, depth.height), x = c.getContext("2d"); x.drawImage(depth, 0, 0); const D = x.getImageData(0, 0, depth.width, depth.height).data, z = new Float32Array(w * h), sx = depth.width / w, sy = depth.height / h; for (let j = 0; j < h; j++) { const row = Math.floor((j + 0.5) * sy) * depth.width; for (let i = 0; i < w; i++) { const q = (row + Math.floor((i + 0.5) * sx)) * 4; z[j * w + i] = Math.pow(2, ((D[q] + D[q + 1] / 255) / 255) * 12) - 1; } } return z; }
  /** where the plate lies in the frame for the current move */
  rect(v: View): [number, number, number, number] { const w = W * this.m, h = H * this.m, a = v.move([W / 2 - w / 2, H / 2 - h / 2]); return [a[0], a[1], w * v.zoom, h * v.zoom]; }
  depthAt(px: number, py: number) { if (!this.z) return 4000; const u = (px - W / 2) / (W * this.m) + 0.5, q = (py - H / 2) / (H * this.m) + 0.5; if (u < 0 || u >= 1 || q < 0 || q >= 1) return 4000; return this.z[Math.floor(q * GH) * GW + Math.floor(u * GW)]; }
  mask(f: (z: number, i: number, j: number) => boolean) { const c = this.C.createCanvas(GW, GH), x = c.getContext("2d"), d = x.createImageData(GW, GH), D = d.data, z = this.z!; let n = 0; for (let j = 0, q = 0; j < GH; j++) for (let i = 0; i < GW; i++, q++) if (f(z[q], i, j)) { D[q * 4 + 3] = 255; n++; } x.putImageData(d, 0, 0); return n ? c : null; }
  /** pixels that show the ground at height y (not walls, trees or furniture) */
  ground(v: View, y: number) { const k = Math.round(y * 20); if (!this.groundMask.has(k)) { const t = H / 2 / v.k; this.groundMask.set(k, this.mask((z, i, j) => { const a = (((i + 0.5) / GW) * 2 - 1) * this.m * t * (W / H), b = (1 - ((j + 0.5) / GH) * 2) * this.m * t, h = v.cam.pos[1] + z * (v.f[1] + v.r[1] * a + v.u[1] * b); return Math.abs(h - y) < 0.07 + z * 0.006; })); } return this.groundMask.get(k); }
  /** pixels of the set that are nearer than z metres */
  near(z: number) { const k = Math.round(z * 12); if (!this.nearMask.has(k)) { if (this.nearMask.size > 60) this.nearMask.clear(); this.nearMask.set(k, this.mask((d) => d < z)); } return this.nearMask.get(k); }
  seaC?: Img | null; glints: V3[] = [];
  /** the water of the picture as a layer of its own, and the places on it that can sparkle */
  sea(v: View, level: number) { if (this.seaC !== undefined) return this.seaC; const t = H / 2 / v.k, hgt = (i: number, j: number, z: number) => v.cam.pos[1] + z * (v.f[1] + v.r[1] * ((((i + 0.5) / GW) * 2 - 1) * this.m * t * (W / H)) + v.u[1] * ((1 - ((j + 0.5) / GH) * 2) * this.m * t)); if (!this.z) return (this.seaC = null); const m = this.mask((z, i, j) => z < 1400 && hgt(i, j, z) < level + 0.9); if (!m) return (this.seaC = null); const w = this.lit.width, h = this.lit.height, c = this.C.createCanvas(w, h), x = c.getContext("2d"); x.drawImage(m, 0, 0, w, h); x.globalCompositeOperation = "source-in"; x.drawImage(this.lit, 0, 0); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 5000 && this.glints.length < 170; k++) { const i = Math.floor(R() * GW), j = Math.floor(R() * GH), z = this.z[j * GW + i]; if (z < 900 && hgt(i, j, z) < level + 0.5) this.glints.push([((i + 0.5) / GW - 0.5) * W * this.m + W / 2, ((j + 0.5) / GH - 0.5) * H * this.m + H / 2, z]); } return (this.seaC = c); }
  /** share of sunlight at a pixel: the plate in the sun compared with the plate in the shade */
  sunAt(px: number, py: number) { if (!this.lum) { const w = 480, h = 270, g = (im: Img) => { const c = this.C.createCanvas(w, h), x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }, a = g(this.lit), b = g(this.shade); this.lum = (X, Y) => { const i = Math.floor(((X - W / 2) / (W * this.m) + 0.5) * w), j = Math.floor(((Y - H / 2) / (H * this.m) + 0.5) * h); if (i < 0 || j < 0 || i >= w || j >= h) return 1; const q = (j * w + i) * 4, l = a[q] + a[q + 1] * 2 + a[q + 2], d = b[q] + b[q + 1] * 2 + b[q + 2]; return clamp((l / Math.max(1, d) - 1.06) / 0.32); }; } return this.lum(px, py); }
}

/** A THING OF THE WORLD THAT MOVES: cut out of a plate that has it, by comparing it with the plate that does not have it. Its shadow on the ground comes along */
export class Cutout {
  c: Img; x0 = 0; y0 = 0; w = 1; h = 1; m: number; sh: Img;
  constructor(C: any, plate: Plate, bare: { lit: Img; depth: Img }, full: { lit: Img; depth: Img }) {
    this.m = plate.margin ?? 1.12; const w = full.lit.width, h = full.lit.height, px = (im: Img) => { const c = C.createCanvas(w, h), x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h); };
    const A = px(bare.lit).data, B = px(full.lit), a = px(bare.depth).data, b = px(full.depth).data, D = B.data, n = w * h, m = new Uint8Array(n); let x0 = w, x1 = 0, y0 = h, y1 = 0, u0 = w, u1 = 0, v0 = h, v1 = 0;
    for (let i = 0; i < n; i++) { const q = i * 4, d = Math.abs(a[q] * 255 + a[q + 1] - b[q] * 255 - b[q + 1]), X = i % w, Y = (i / w) | 0; if (d > 90) { m[i] = 1; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } else { const la = A[q] + A[q + 1] * 2 + A[q + 2], lb = D[q] + D[q + 1] * 2 + D[q + 2]; if (lb < la * 0.9) { m[i] = 2; if (X < u0) u0 = X; if (X > u1) u1 = X; if (Y < v0) v0 = Y; if (Y > v1) v1 = Y; } } }
    const cut = (kind: 1 | 2, X0: number, Y0: number, X1: number, Y1: number) => { const W2 = Math.max(1, X1 - X0 + 5), H2 = Math.max(1, Y1 - Y0 + 5), c = C.createCanvas(W2, H2), x = c.getContext("2d"), I = x.createImageData(W2, H2), E = I.data; for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const X = X0 - 2 + i, Y = Y0 - 2 + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const s = Y * w + X, q = s * 4, o = (j * W2 + i) * 4; if (m[s] !== kind) continue; if (kind === 1) { E[o] = D[q]; E[o + 1] = D[q + 1]; E[o + 2] = D[q + 2]; let k = 0; for (const t of [s - 1, s + 1, s - w, s + w]) if (m[t] === 1) k++; E[o + 3] = k === 4 ? 255 : k === 3 ? 205 : 120; } else { const la = A[q] + A[q + 1] * 2 + A[q + 2], lb = D[q] + D[q + 1] * 2 + D[q + 2]; E[o] = 30; E[o + 1] = 26; E[o + 2] = 74; E[o + 3] = Math.min(150, 255 * (1 - lb / Math.max(1, la)) * 1.05); } } x.putImageData(I, 0, 0); return c; };
    this.x0 = x0 - 2; this.y0 = y0 - 2; if (x1 < x0) { x0 = x1 = y0 = y1 = 0; this.x0 = this.y0 = 0; } this.c = cut(1, x0, y0, x1, y1); this.w = this.c.width; this.h = this.c.height; this.k = (W * this.m) / w; if (u1 > u0) { this.sh = cut(2, u0, v0, u1, v1); this.sx = u0 - 2; this.sy = v0 - 2; }
  }
  k = 1; sx = 0; sy = 0;
}
export type Frame = { sea?: { level: number; T: number; amp?: number; glint?: string }; view: View; plate: PlateSet; actors: Actor[]; sun?: { az: number; el: number }; under?: (x: X, v: View) => void; over?: (x: X, v: View) => void; vignette?: number; tint?: Tint | null; soft?: number };

const unitOf = (a: Actor) => (a.spec ? (a.h ?? a.spec.heightM) / a.spec.H : a.h ?? 1);
const boxOf = (a: Actor): [number, number, number, number] => a.box ?? (a.spec ? [-1.7, 1.7, -0.14, a.spec.H + 0.75] : [-1, 1, -0.2, 1.3]);
const paint = (x: X, a: Actor, K: number) => { if (a.draw) a.draw(x, K, LIGHT); else if (a.spec) drawPuppet(x, a.spec, a.pose ?? {}, { K, L: LIGHT }); };

export class Compositor {
  tmp: Img; tx: X; msk: Img; mx: X; sil: Img; sx: X; kept = new Map<string, Img>(); area = 0;
  constructor(public C: any) { this.tmp = C.createCanvas(W, H); this.tx = this.tmp.getContext("2d"); this.msk = C.createCanvas(W / 2, H / 2); this.mx = this.msk.getContext("2d"); this.sil = C.createCanvas(420, 420); this.sx = this.sil.getContext("2d"); }
  private clear(x: X, c: Img) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); }
  /** a drawing that is used again and again (people of a crowd): painted once per size */
  private stored(a: Actor, K: number, ink = false): { c: Img; k: number } { const b = boxOf(a), step = ink ? 1 : Math.ceil(Math.log(Math.max(4, K)) / Math.log(1.18)), k = ink ? K : Math.pow(1.18, step), id = a.key + "|" + (ink ? "s" : step); let c = this.kept.get(id); if (!c) { c = this.C.createCanvas(Math.max(2, Math.ceil((b[1] - b[0]) * k)), Math.max(2, Math.ceil((b[3] - b[2]) * k))); const x = c.getContext("2d"); x.setTransform(k, 0, 0, -k, -b[0] * k, b[3] * k); paint(x, a, k); this.area += c.width * c.height; if (this.area > 9e7) { this.kept.clear(); this.area = 0; } this.kept.set(id, c); } return { c, k }; }
  /** shadows: the silhouette of each actor, held up to the sun and laid on the ground in strips */
  private shadows(F: Frame): boolean {
    const { view: v } = F, s = F.sun ?? { az: -62, el: 40 }, a = rad(s.az), e = rad(s.el), R: V3 = [Math.cos(a), 0, -Math.sin(a)], A: V3 = [-Math.sin(a), 0, -Math.cos(a)], t = 1 / Math.tan(e); let any = false; this.clear(this.mx, this.msk);
    for (const q of F.actors) { if (q.shadow === false || q.cut || (q.alpha ?? 1) < 0.5) continue; const u = unitOf(q), b = boxOf(q), g = q.ground ?? 0, lift = q.at[1] - g, base: V3 = [q.at[0], g, q.at[2]], K = Math.min(400 / (b[1] - b[0]), 400 / (b[3] - b[2])), top = v.at([base[0], base[1], base[2]]); if (top[2] < 0.3) continue;
      const P = (x: number, y: number) => { const d = (y * u + lift) * t; return v.at([base[0] + R[0] * x * u + A[0] * d, g, base[2] + R[2] * x * u + A[2] * d]); }, n = 10, c0 = P((b[0] + b[1]) / 2, b[2]), c1 = P((b[0] + b[1]) / 2, b[3]); if (c0[2] < 0.3 || c1[2] < 0.3) continue; if (Math.max(Math.abs(c0[0] - W / 2), Math.abs(c1[0] - W / 2)) > W * 1.3) continue;
      let sil = this.sil; const ln = LAYER.n; LAYER.n = 2; try { if (q.key) sil = this.stored(q, K, true).c; else { this.clear(this.sx, this.sil); this.sx.setTransform(K, 0, 0, -K, -b[0] * K, b[3] * K); paint(this.sx, q, K); } } finally { LAYER.n = ln; } any = true; const w0 = (b[1] - b[0]) * K, h0 = (b[3] - b[2]) * K, mx = this.mx;
      for (let i = 0; i < n; i++) { const y0 = mixN(b[2], b[3], i / n), y1 = mixN(b[2], b[3], (i + 1) / n), A0 = P(b[0], y1), B0 = P(b[1], y1), C0 = P(b[0], y0), sh = h0 / n, sy = (1 - (i + 1) / n) * h0; mx.setTransform((B0[0] - A0[0]) / w0 / 2, (B0[1] - A0[1]) / w0 / 2, (C0[0] - A0[0]) / sh / 2, (C0[1] - A0[1]) / sh / 2, A0[0] / 2, A0[1] / 2); mx.drawImage(sil, 0, sy, w0, sh + 0.6, 0, 0, w0, sh + 0.6); } }
    return any; }
  /** the soft dark spot under somebody. It gets wider and paler when he floats: that is how one sees the gap */
  private pool(x: X, v: View, q: Actor, pl: PlateSet) { const u = unitOf(q), k = q.pool ?? 1, g = q.ground ?? 0, lift = Math.max(0, q.at[1] - g); if (k <= 0 || lift > 3 || q.cut) return; if (!q.front && pl.z) { const s0 = v.at([q.at[0], g, q.at[2]]), b0 = v.back([s0[0], s0[1]]); if (pl.depthAt(b0[0], b0[1]) < s0[2] - 0.45) return; } const wide = 1 + Math.min(1, lift) * 0.5, dark = 1 / (1 + lift * 1.15), a = v.at([q.at[0], g, q.at[2]]), b = v.at([q.at[0] + v.r[0], g, q.at[2] + v.r[2]]), fw = norm([v.f[0], 0, v.f[2]]), c = v.at([q.at[0] + fw[0] * 0.2, g, q.at[2] + fw[2] * 0.2]); if (a[2] < 0.3) return; const rx = Math.abs(b[0] - a[0]) * u * 0.88 * k * wide, ry = Math.max(rx * 0.12, Math.abs(c[1] - a[1]) * 5 * u * 0.45 * k * wide); x.save(); x.setTransform(rx, 0, 0, ry, a[0], a[1]); const G = x.createRadialGradient(0, 0, 0.05, 0, 0, 1); G.addColorStop(0, `rgba(16,20,48,${(0.62 * dark).toFixed(3)})`); G.addColorStop(0.5, `rgba(16,20,48,${(0.42 * dark).toFixed(3)})`); G.addColorStop(1, "rgba(16,20,48,0)"); x.fillStyle = G; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
  frame(x: X, F: Frame) {
    const { view: v, plate: P } = F, [rx, ry, rw, rh] = P.rect(v); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.imageSmoothingEnabled = true; (x as any).imageSmoothingQuality = "high"; x.drawImage(P.lit, rx, ry, rw, rh);
    if (F.sea) { const L = P.sea(v, F.sea.level), T = F.sea.T, A = F.sea.amp ?? 1; if (L) { const n = 120, sh = L.height / n, dh = rh / n; for (let i = 0; i < n; i++) { const y = ry + i * dh; if (y > H || y + dh < 0) continue; const k = (i / n) * A * v.zoom, dx = Math.sin(T * 1.5 + i * 0.55) * (1 + 4 * k) + Math.sin(T * 0.9 - i * 0.23) * 3 * k; x.drawImage(L, 0, i * sh, L.width, sh, rx + dx, y, rw, dh + 0.6); } x.fillStyle = F.sea.glint ?? "#FFFFFF"; P.glints.forEach((g, i) => { const b = Math.sin(T * (1.3 + (i % 7) * 0.16) + i * 2.4); if (b < 0.35) return; const q = v.move([g[0] + 9 * Math.sin(T * 0.5 + i), g[1]]), w = Math.min(46, Math.max(2.5, 900 / g[2])) * b * v.zoom; x.globalAlpha = 0.75 * b; x.beginPath(); x.ellipse(q[0], q[1], w, Math.max(1.1, w * 0.13), 0, 0, 7); x.fill(); }); x.globalAlpha = 1; } }
    for (const a of F.actors) if (a.cut?.sh && a.shadow !== false) this.cutShadow(x, v, a);
    if (this.shadows(F)) { const t = this.tx; this.clear(t, this.tmp); t.drawImage(this.msk, 0, 0, W, H); const gs = new Set(F.actors.filter((a) => a.shadow !== false && !a.cut).map((a) => a.ground ?? 0)); if (gs.size === 1 && P.z) { const g = P.ground(v, [...gs][0]); if (g) { t.globalCompositeOperation = "destination-in"; t.drawImage(g, rx, ry, rw, rh); } } t.globalCompositeOperation = "source-in"; t.drawImage(P.shade, rx, ry, rw, rh); x.drawImage(this.tmp, 0, 0); }
    F.under?.(x, v); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; for (const a of F.actors) if (a.shadow !== false) this.pool(x, v, a, P);
    const list: { z: number; f: () => void }[] = []; for (const a of F.actors) { const q = v.at(a.at), z = a.z ?? q[2]; if (q[2] < 0.15 && !a.cut) continue; list.push({ z, f: () => (a.cut ? this.cutout(x, F, a) : this.actor(x, F, a, q)) }); }
    list.sort((a, b) => b.z - a.z); for (const l of list) l.f(); x.setTransform(1, 0, 0, 1, 0, 0); F.over?.(x, v); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    const vg = F.vignette ?? 0.2; if (vg > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, W * 0.62); g.addColorStop(0, "rgba(30,10,60,0)"); g.addColorStop(1, `rgba(30,10,60,${vg})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  }
  /** how a cut-out lies in the frame: it was painted standing at `at` and now stands at `to` */
  private cutPose(v: View, a: Actor) { const A = v.at(a.at), B = a.to ? v.at(a.to) : A, s = (B[3] / A[3]) * 1; return { A, B, s }; }
  private cutShadow(x: X, v: View, a: Actor) { const c = a.cut!, { A, B, s } = this.cutPose(v, a), k = c.k * v.zoom; const o = v.move([W / 2 - (W * c.m) / 2 + c.sx * c.k, H / 2 - (H * c.m) / 2 + c.sy * c.k]); const lift = Math.max(0, (a.to?.[1] ?? a.at[1]) - a.at[1]); if (lift > 2.5 || a.spin) return; x.save(); x.globalAlpha = (a.alpha ?? 1) * (1 - lift / 2.5); x.translate(B[0], a.to ? v.at([a.to[0], a.at[1], a.to[2]])[1] : B[1]); x.scale(s, s); x.drawImage(c.sh, o[0] - A[0], o[1] - A[1], c.sh.width * k, c.sh.height * k); x.restore(); }
  private cutout(x: X, F: Frame, a: Actor) { const v = F.view, c = a.cut!, { A, B, s } = this.cutPose(v, a), k = c.k * v.zoom, o = v.move([W / 2 - (W * c.m) / 2 + c.x0 * c.k, H / 2 - (H * c.m) / 2 + c.y0 * c.k]); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a.alpha ?? 1; x.translate(B[0], B[1]); x.scale(s * (a.scale?.[0] ?? 1), s * (a.scale?.[1] ?? 1)); if (a.rot || a.spin) { const mx = o[0] - A[0] + (c.w * k) / 2, my = o[1] - A[1] + (c.h * k) / 2, piv = a.spin ? [mx, my] : [0, 0]; x.translate(piv[0], piv[1]); x.rotate(rad(a.spin ?? a.rot!)); x.translate(-piv[0], -piv[1]); } x.drawImage(c.c, o[0] - A[0], o[1] - A[1], c.w * k, c.h * k); x.restore(); }
  private actor(x: X, F: Frame, a: Actor, q: [number, number, number, number]) {
    const u = unitOf(a), K = q[3] * u, b = boxOf(a), P = F.plate, v = F.view, sx = (a.scale?.[0] ?? 1) * (a.flip ? -1 : 1), sy = a.scale?.[1] ?? 1; if (K < 0.5) return;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const cr = Math.cos(rad(a.rot ?? 0)), sr = Math.sin(rad(a.rot ?? 0)); for (const bx of [b[0], b[1]]) for (const by of [b[2], b[3]]) { const X = bx * K * sx, Y = by * K * sy, px = q[0] + X * cr + Y * sr, py = q[1] - Y * cr + X * sr; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(W, Math.ceil(x1) + 2); y1 = Math.min(H, Math.ceil(y1) + 2); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    const g = a.ground ?? 0, tint = a.tint === undefined ? F.tint : a.tint, onGround = a.at[1] - g < 0.6, lit = F.tint ? 1 : a.lit ?? (onGround ? [[0, 0], [0.25, 0.1], [-0.25, 0.1], [0.1, -0.25]].reduce((s, d) => { const p = v.raw([a.at[0] + d[0] * u * 1.5, g, a.at[2] + d[1] * u * 1.5]); return s + P.sunAt(p[0], p[1]); }, 0) / 4 : 1);
    let near: Img = null; if (!a.front && P.z) { const z = q[2] - Math.max(0.12, u * 0.25); let hit = false; for (let i = 0; i <= 14 && !hit; i++) for (let j = 0; j <= 14; j++) { const p = v.back([x0 + (w * i) / 14, y0 + (h * j) / 14]); if (P.depthAt(p[0], p[1]) < z) { hit = true; break; } } if (hit) near = P.near(z); }
    const direct = !near && !tint && lit > 0.92 && (a.alpha ?? 1) >= 1, c = direct ? x : this.tx; if (!direct) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(x0, y0, w, h); }
    c.save(); if (!direct) { c.beginPath(); c.rect(x0, y0, w, h); c.clip(); } c.translate(q[0], q[1]); if (a.rot) c.rotate(rad(a.rot)); if (a.key) { const s = this.stored(a, K), r = K / s.k; c.scale(r * sx, r * sy); c.drawImage(s.c, b[0] * s.k, -b[3] * s.k); } else { c.scale(K * sx, -K * sy); paint(c, a, K); } c.restore(); if (direct) return;
    const t = this.tx; t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.globalCompositeOperation = "source-atop"; if (lit < 0.92) { t.fillStyle = `rgba(52,40,120,${(0.36 * (1 - lit)).toFixed(3)})`; t.fillRect(x0, y0, w, h); } if (tint) { t.fillStyle = `rgba(${tint.c},${tint.a})`; t.fillRect(x0, y0, w, h); if (tint.rim) { const G = t.createLinearGradient(q[0] - K * 0.9, 0, q[0] + K * 0.5, 0); G.addColorStop(0, `rgba(${tint.rim},${tint.rimA ?? 0.3})`); G.addColorStop(1, `rgba(${tint.rim},0)`); t.fillStyle = G; t.fillRect(x0, y0, w, h); } }
    if (near) { const [rx, ry, rw, rh] = P.rect(v); t.save(); t.beginPath(); t.rect(x0, y0, w, h); t.clip(); t.globalCompositeOperation = "destination-out"; t.drawImage(near, rx, ry, rw, rh); t.restore(); } t.globalCompositeOperation = "source-over"; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a.alpha ?? 1; x.drawImage(this.tmp, x0, y0, w, h, x0, y0, w, h); x.restore();
  }
}
/** the one piece of writing on the picture: a white pill at the top left with the number that changes */
export function pill(x: X, text: string, o: { at?: P2; col?: string; ink?: string; pop?: number; size?: number; icon?: (x: X, h: number) => void } = {}) { const s = (o.size ?? 52) * (1 + 0.16 * (o.pop ?? 0)), h = s * 1.62, [px, py] = o.at ?? [64, 58]; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = `800 ${s}px Poppins, sans-serif`; const ic = o.icon ? h * 0.95 : 0, w = x.measureText(text).width + s * 1.15 + ic; const r = new Path2D(); r.roundRect(px, py, w, h, h / 2); x.save(); x.translate(0, 7); x.fillStyle = "rgba(33,0,99,.28)"; x.fill(r); x.restore(); x.fillStyle = o.col ?? "#FFFFFF"; x.fill(r); x.strokeStyle = "#210063"; x.lineWidth = s * 0.085; x.stroke(r); if (o.icon) { x.save(); x.translate(px + s * 0.42 + h * 0.36, py + h * 0.88); x.scale(h * 0.78, -h * 0.78); o.icon(x, h * 0.78); x.restore(); } x.fillStyle = o.ink ?? "#210063"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(text, px + s * 0.56 + ic, py + h * 0.53); x.restore(); }
