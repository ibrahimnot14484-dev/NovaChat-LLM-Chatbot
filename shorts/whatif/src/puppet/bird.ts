// BIRDS, built like the people: a small 3D skeleton projected to the drawing plane and painted in vectors with the same ink and light.
// Unit: 1 = height of the standing bird. x right, y up, origin on the ground between the feet. yaw 0 = looks at us, 90 = profile to the right, 180 = back.
import { INK } from "./cast";
import { Pen, alpha, blob, circle, clamp, limb, mix, mixN, oval, poly, rad, smooth, tube } from "./pen";
import type { P2 } from "./types";

type V = [number, number, number];   // l = towards its own left, u = up, f = forwards
export type BirdSpec = {
  name: string; base: string; hi: string; dark: string; belly?: string; neckA?: string; neckB?: string; wing: string; wingHi: string; bar?: string; tip: string;
  beak: string; cere?: string; leg: string; iris: string; brow?: boolean; lid?: number; halfFoot?: boolean; head?: number; fat?: number; neck?: number; beakK?: number; speckle?: string; mask?: string;
};
const TT = [...Array(15)].map((_, i) => i / 14);
export type WingArm = { to: P2; bend?: 1 | -1; tk?: number; feather?: "open" | "flat" | "point" };
export type BirdPose = {
  yaw?: number; headYaw?: number; head?: P2; tilt?: number; nod?: number; lid?: number; eye?: number; gaze?: P2; open?: number; puff?: number; crouch?: number; lean?: number;
  wingL?: WingArm; wingR?: WingArm; step?: number; feet?: boolean; spread?: number; brow?: number;
};
const A = (v: V, yaw: number): V => { const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)); return [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; };
const EL = 0.2;   // the feet are seen a little from above

export const PIGEON: BirdSpec = { name: "pigeon", base: "#93A1C6", hi: "#C9D5F0", dark: "#5D6899", neckA: "#3FA58B", neckB: "#9A68C2", wing: "#B4C0DD", wingHi: "#E4EBFA", bar: "#454878", tip: "#4C5286", beak: "#4A4668", cere: "#F6F1FF", leg: "#EE6C82", iris: "#FF8A2B" };
export const KEITH: BirdSpec = { ...PIGEON, name: "Keith", brow: true, lid: 0.38, halfFoot: true };
/** the flock: the same bird in the colours that real town pigeons have */
export const FLOCK: BirdSpec[] = [PIGEON,
  { ...PIGEON, name: "chequer", base: "#7C89B3", hi: "#B3C0E2", dark: "#4A5485", wing: "#8E9AC2", wingHi: "#C6D1EE", speckle: "#454878" },
  { ...PIGEON, name: "white", base: "#EEF0FA", hi: "#FFFFFF", dark: "#B4B6DA", neckA: "#CFE6E2", neckB: "#E2D5F2", wing: "#FAFAFF", wingHi: "#FFFFFF", bar: undefined, tip: "#CDD0EA", beak: "#F0A98F" },
  { ...PIGEON, name: "red", base: "#B98A80", hi: "#E3BDB0", dark: "#7F5660", neckA: "#A85C78", neckB: "#8F5A94", wing: "#D5B0A2", wingHi: "#F3DACE", bar: "#8C4B46", tip: "#8F5B58", beak: "#6B4A58" },
  { ...PIGEON, name: "slate", base: "#5E6790", hi: "#95A1C9", dark: "#3A4070", wing: "#6B759F", wingHi: "#A5B0D4", bar: "#33365F", tip: "#33365F" },
  { ...PIGEON, name: "pied", base: "#AEB9D8", hi: "#DEE7FA", dark: "#6F7AA8", wing: "#F2F4FD", wingHi: "#FFFFFF", bar: "#5D6294", tip: "#59608F" }];
export const GULL: BirdSpec = { name: "gull", base: "#FBFBFF", hi: "#FFFFFF", dark: "#BFC3E2", wing: "#A9B4D2", wingHi: "#D7DFF2", tip: "#3B3E68", beak: "#FFB21E", leg: "#FFB45A", iris: "#FFE27A", brow: true, lid: 0.3, head: 1.05, beakK: 1.5, fat: 1.04 };
export const FALCON: BirdSpec = { name: "falcon", base: "#8C6A55", hi: "#C6A182", dark: "#573C39", belly: "#F3E2C4", wing: "#6F5148", wingHi: "#A98470", tip: "#3F2C36", beak: "#FFC21F", cere: "#FFE38A", leg: "#FFC21F", iris: "#FFC21F", brow: true, lid: 0.28, head: 1.0, neck: 0.72, beakK: 0.82, speckle: "#4B3238", mask: "#4B3238" };

/** where things are, in units of the bird: for hats, strings, clipboards, medals */
export const birdJoints = (S: BirdSpec, p: BirdPose) => {
  const yaw = p.yaw ?? 0, c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)), hd = p.head ?? [0, 0], cr = p.crouch ?? 0, nk = S.neck ?? 1, lean = p.lean ?? 0, fat = (S.fat ?? 1) * (1 + 0.1 * (p.puff ?? 0)), R = 0.185 * (S.head ?? 1);
  const lift = (1 - cr) * 0.0 - cr * 0.11, tl = Math.tan(rad(lean));
  const pts: [V, number][] = [[[0, 0.33, -0.40], 0.05], [[0, 0.375, -0.29], 0.125], [[0, 0.405, -0.11], 0.2 * fat], [[0, 0.435, 0.05], 0.222 * fat], [[0, 0.435 + 0.125 * nk, 0.13], 0.172 * mixN(1, fat, 0.5)], [[0, 0.435 + 0.25 * nk, 0.155], 0.132], [[0, 0.435 + 0.38 * nk, 0.175], R]];
  const q = pts.map(([v, r], i) => { const k = [0, 0, 0, 0.04, 0.3, 0.68, 1][i], w = A([v[0], v[1] + lift, v[2] + (v[1] - 0.2) * tl], yaw); return [[w[0] + hd[0] * k, w[1] + hd[1] * k, w[2]] as V, r] as [V, number]; });
  const h = q[6][0]; return { yaw, c, s, spine: q, head: [h[0], h[1]] as P2, R, lift, chest: [q[3][0][0], q[3][0][1]] as P2, top: [h[0], h[1] + R] as P2, tl, beak: [h[0] + Math.sin(rad(yaw + (p.headYaw ?? 0))) * (R + 0.13), h[1] - 0.055] as P2 };
};

/** the same tube, moved and grown */
const shift = (c: P2[], rr: number[], dx: number, dy: number, g: number) => tube(c.map((q) => [q[0] + dx, q[1] + dy] as P2), (t) => 2 * rr[Math.round(t * (rr.length - 1))], g);
/** a band across a tube, between two places of its centre line */
const across2 = (c: P2[], rr: number[], a: number, b: number) => { const n = c.length, l: P2[] = [], r: P2[] = []; for (let i = Math.floor(n * a); i <= Math.min(n - 1, Math.ceil(n * b)); i++) { const p = c[Math.max(0, i - 2)], q = c[Math.min(n - 1, i + 2)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, k = rr[i] * 1.25; l.push([c[i][0] + nx * k, c[i][1] + ny * k]); r.push([c[i][0] - nx * k, c[i][1] - ny * k]); } return poly([...l, ...r.reverse()]); };
const sm3 = (P: V[], n: number): V[] => { const a = smooth(P.map((v) => [v[0], v[1]] as P2), false, n), b = smooth(P.map((v) => [v[2], 0] as P2), false, n); return a.map((q, i) => [q[0], q[1], b[i][0]] as V); };

export function drawBird(x: CanvasRenderingContext2D, S: BirdSpec, p: BirdPose, o: { K: number; L: P2 }) {
  const P = new Pen(x, o.K, o.L, INK, 0.021), J = birdJoints(S, p), { yaw, c, s, lift } = J, w = P.w, L = o.L, back = c < -0.1;
  const T = (v: V): P2 => { const q = A([v[0], v[1] + lift, v[2] + (v[1] - 0.2) * J.tl], yaw); return [q[0], q[1]]; }, zOf = (v: V) => A(v, yaw)[2];
  // ---- tail: a folded fan
  const tail = () => { const sp = 1 + (p.spread ?? 0) * 2.2, q = Math.abs(s) * 0.035, b = blob([T([-0.055, 0.37 + q, -0.3]), T([-0.1 * sp, 0.3 + q, -0.56]), T([-0.1 * sp, 0.255 + q, -0.72]), T([0, 0.25, -0.77]), T([0.1 * sp, 0.255 - q, -0.73]), T([0.1 * sp, 0.3 - q, -0.56]), T([0.055, 0.37 - q * 2, -0.3]), T([0, 0.39, -0.28])]);
    P.fill(b, P.lin(T([0, 0.38, -0.3]), T([0, 0.25, -0.76]), [[0, S.base], [0.5, mix(S.base, S.tip, 0.25)], [0.66, S.tip], [1, mix(S.tip, INK, 0.3)]])); P.clip(b, () => { for (const d of [-0.04, 0.035]) P.brush([T([d, 0.35, -0.38]), T([d * 1.7 * sp, 0.255, -0.74])], 0.012, mix(S.tip, INK, 0.5), 0.3, 0.2); }); P.line(b); };
  // ---- legs: two thin tubes and the toes on the ground
  const legs = () => { if (p.feet === false) return; for (const sd of [1, -1].sort((a, b) => zOf([a * 0.08, 0, 0]) - zOf([b * 0.08, 0, 0]))) { const ph = (p.step ?? 0) * 6.283 + (sd > 0 ? 0 : Math.PI), mv = p.step === undefined ? 0 : 1, df = Math.sin(ph) * 0.11 * mv, up = Math.max(0, Math.cos(ph)) * 0.07 * mv, half = !!S.halfFoot && sd < 0;
      const G = (l: number, u: number, f: number): P2 => { const q = A([sd * 0.085 + l, u + up, 0.02 + f + df], yaw); return [q[0], q[1] - q[2] * EL * 0.6]; }, hp = T([sd * 0.075, 0.27, 0.0]), ak = G(0, 0.035, 0);
      const toes: P2[][] = half ? [[ak, G(-sd * 0.012, 0.018, 0.05)]] : [[ak, G(-0.055, 0.008, 0.115)], [ak, G(0.0, 0.008, 0.135)], [ak, G(0.055, 0.008, 0.115)], [ak, G(0, 0.008, -0.075)]];
      for (const [col, k] of [[INK, 0.052], [S.leg, 0.026]] as const) { P.line(poly([hp, ak], false), col, k); for (const t of toes) P.line(poly(t, false), col, k * (half ? 1.15 : 0.92)); }
      P.line(poly([[hp[0] + L[0] * 0.007, hp[1]], [ak[0] + L[0] * 0.007, ak[1]]], false), mix(S.leg, "#FFFFFF", 0.55), 0.007); } };
  // ---- folded wing
  const folded = (sd: 1 | -1) => { const W = (l: number, u: number, f: number) => T([sd * l, u, f]), e = W(0.245, 0.42, 0.14), pts: P2[] = [W(0.2, 0.545, 0.17), W(0.15, 0.575, 0.02), W(0.1, 0.5, -0.24), W(0.05, 0.345, -0.63), W(0.13, 0.315, -0.38), W(0.235, 0.3, -0.1), W(0.25, 0.33, 0.06), e], b = blob(pts);
    P.clip(body(), () => P.soft(0.012, () => P.at([-L[0] * 0.02, -0.03], 0, () => P.fill(b, alpha(mix(S.dark, INK, 0.35), 0.55)))));
    P.fill(b, P.lin([e[0] + L[0] * 0.12, 0.6], [e[0] - L[0] * 0.1, 0.27], [[0, S.wingHi], [0.35, S.wing], [1, mix(S.wing, S.dark, 0.55)]]));
    P.clip(b, () => { if (S.speckle) for (let i = 0; i < 15; i++) { const f = 0.1 - (i % 5) * 0.1 - Math.floor(i / 5) * 0.03, u = 0.52 - Math.floor(i / 5) * 0.075 + f * 0.16; P.fill(oval(W(0.22, u, f), 0.022, 0.016, rad(-20)), alpha(S.speckle, 0.85)); }
      if (S.bar) for (const [f0, k] of [[-0.14, 1], [-0.28, 0.85]]) P.line(poly(smooth([W(0.12, 0.56, f0 + 0.02), W(0.2, 0.42, f0 - 0.035), W(0.22, 0.27, f0 - 0.02)]), false), S.bar, 0.05 * k);
      P.fill(blob([W(0.1, 0.44, -0.4), W(0.03, 0.33, -0.7), W(0.14, 0.27, -0.4)]), S.tip); for (const u of [0.0, 0.05, 0.1]) P.brush([W(0.23, 0.335 + u * 0.9, -0.02 - u), W(0.16, 0.325 + u * 0.8, -0.24 - u * 0.5), W(0.07, 0.335 + u * 0.3, -0.5)], 0.011, alpha(mix(S.dark, INK, 0.4), 0.75), 0.3, 0.5);
      P.line(poly(smooth([W(0.2, 0.505, 0.14), W(0.17, 0.545, 0.03), W(0.12, 0.5, -0.14)]), false), "#FFFFFF", 0.012); });
    P.line(b); };
  // ---- a wing used as an arm: it points, salutes and holds
  const arm = (sd: 1 | -1, a: WingArm) => { const S0 = T([sd * 0.2, 0.53, 0.1]), dx = a.to[0] - S0[0], dy = a.to[1] - S0[1], l1 = 0.2, l2 = 0.22, d = clamp(Math.hypot(dx, dy), 0.08, l1 + l2 - 0.004), th = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * (a.bend ?? sd), E: P2 = [S0[0] + l1 * Math.cos(th + k), S0[1] + l1 * Math.sin(th + k)], W: P2 = [S0[0] + d * Math.cos(th), S0[1] + d * Math.sin(th)], ln = limb(S0, E, W, 0.13, 36), ww = (t: number) => 0.2 * (1 - 0.36 * t), an = Math.atan2(W[1] - E[1], W[0] - E[0]);
    const fe = a.feather === "point" ? [[0.5, 0.08, 0.045], [-0.5, 0.08, 0.045], [0, 0.2, 0.047]] : a.feather === "flat" ? [[-0.24, 0.13, 0.05], [0.24, 0.13, 0.05], [0, 0.165, 0.052]] : [[-0.62, 0.13, 0.048], [0.62, 0.13, 0.048], [0, 0.165, 0.052]];
    const F = fe.map(([q, l, r]) => { const f: P2 = [Math.cos(an + q), Math.sin(an + q)]; return [[W[0] - f[0] * 0.02, W[1] - f[1] * 0.02], [W[0] + f[0] * l, W[1] + f[1] * l], r] as [P2, P2, number]; });
    const ft = (g: number) => { const q = new Path2D(); for (const [u, v, r] of F) q.addPath(tube(TT.map((t) => [mixN(u[0], v[0], t), mixN(u[1], v[1], t)] as P2), (t) => 2 * r * (1 - 0.35 * t * t), g)); return q; };
    P.clip(body(), () => P.soft(0.012, () => P.at([-L[0] * 0.02, -0.03], 0, () => P.fill(tube(ln, ww, 0.01), alpha(mix(S.dark, INK, 0.35), 0.5)))));
    P.fill(ft(0), INK); P.fill(tube(ln, ww, 0), INK); for (const [u, v, r] of F) { const t = tube(TT.map((q) => [mixN(u[0], v[0], q), mixN(u[1], v[1], q)] as P2), (q) => 2 * r * (1 - 0.35 * q * q), -w); P.fill(t, P.lin(u, v, [[0, S.wing], [0.55, S.wing], [1, mix(S.wing, S.tip, 0.75)]])); }
    const i = tube(ln, ww, -w); P.fill(i, S.wing); P.clip(i, () => { P.soft(0.02, () => P.line(poly(ln.map((q) => [q[0] - L[0] * 0.045, q[1] - 0.04] as P2), false), alpha(S.dark, 0.7), 0.06)); if (S.bar) { const e = ln[26], g = ln[27], n = Math.hypot(g[0] - e[0], g[1] - e[1]) || 1, nx = -(g[1] - e[1]) / n, ny = (g[0] - e[0]) / n; P.line(poly([[e[0] - nx * 0.1, e[1] - ny * 0.1], [e[0] + nx * 0.1, e[1] + ny * 0.1]], false), S.bar, 0.034); } P.line(poly(ln.slice(5, 16).map((q) => [q[0] + L[0] * 0.04, q[1] + L[1] * 0.04] as P2), false), "#FFFFFF", 0.011); }); };
  const sp = sm3(J.spine.map((q) => q[0]), 10), rr = smooth(J.spine.map((q, i) => [i, q[1]] as P2), false, 10).map((q) => q[1]), flat = sp.map((v) => [v[0], v[1]] as P2), body = () => tube(flat, (t) => 2 * rr[Math.round(t * (rr.length - 1))], -w);
  const wz = (sd: number) => -0.1 * c - 0.17 * sd * s, WA = { 1: p.wingL, "-1": p.wingR } as Record<number, WingArm | undefined>, order = ([1, -1] as const).slice().sort((a, b) => wz(a) - wz(b)) as (1 | -1)[];
  const wingOf = (sd: 1 | -1) => (WA[sd] ? arm(sd, WA[sd]!) : folded(sd));
  if (!back) tail(); legs(); for (const sd of order) if (!WA[sd] && wz(sd) <= 0) folded(sd); if (!back) for (const sd of order) if (WA[sd] && wz(sd) < -0.12) arm(sd, WA[sd]!);
  // ---- body: one tube from the rump to the head
  P.fill(tube(flat, (t) => 2 * rr[Math.round(t * (rr.length - 1))], 0), INK); const B = body(), ch = J.chest, paintB = P.rad([ch[0] + L[0] * 0.12, ch[1] + 0.2], 0.03, 0.62, [[0, S.hi], [0.3, S.base], [0.62, S.base], [1, S.dark]]); P.fill(B, paintB);
  // the hard crescent of light and its thin white stroke, as on the heads of the people: the lit edge first, then the body a little lower over it
  P.clip(poly([[J.head[0] - 1.6, 1.4], [J.head[0] + 0.05, 1.4], [J.head[0] + 0.02, 0.72], [ch[0] - 0.02, 0.5], [ch[0] - 1.6, 0.2]]), () => { P.fill(B, mix(S.hi, "#FFFFFF", 0.45)); P.clip(B, () => P.fill(shift(flat, rr, -L[0] * 0.012, -0.011, -w), "#FFFFFF")); });
  P.clip(B, () => P.clip(shift(flat, rr, -L[0] * 0.027, -0.025, -w), () => { P.fill(B, paintB);
    if (S.belly) P.soft(0.02, () => P.fill(blob([T([-0.14, 0.62, 0.3]), T([-0.2, 0.42, 0.26]), T([-0.13, 0.22, 0.1]), T([0.13, 0.22, 0.1]), T([0.2, 0.42, 0.26]), T([0.14, 0.62, 0.3])]), c > -0.2 ? S.belly! : S.base));
    P.soft(0.035, () => P.fill(oval([ch[0] - L[0] * 0.1, ch[1] - 0.2], 0.34, 0.1), alpha(mix(S.dark, INK, 0.25), 0.75)));
    if (S.neckA) { P.soft(0.014, () => { P.fill(across2(flat, rr, 0.585, 0.7), S.neckB!); P.fill(across2(flat, rr, 0.69, 0.84), S.neckA!); });   // the shiny collar
      const n = flat.length; for (let i = 0; i < 3; i++) { const k = Math.floor(n * (0.64 + i * 0.07)), q = flat[k], r0 = rr[k]; for (let j = -3; j <= 3; j++) { const a: P2 = [q[0] + (j + (i % 2) * 0.5) * 0.055, q[1] - Math.abs(j) * 0.005]; if (Math.abs(a[0] - q[0]) < r0) P.brush([[a[0] - 0.024, a[1] + 0.008], [a[0], a[1] - 0.012], [a[0] + 0.024, a[1] + 0.008]], 0.0085, alpha(mix(i < 1 ? S.neckB! : S.neckA!, INK, 0.45), 0.75), 0.3, 0.3); } }
      P.soft(0.01, () => P.line(poly(flat.slice(Math.floor(n * 0.62), Math.floor(n * 0.82)).map((q) => [q[0] + L[0] * 0.065, q[1] + 0.01] as P2), false), alpha("#FFFFFF", 0.6), 0.026)); }
    if (S.speckle && S.belly && c > -0.2) for (let i = 0; i < 11; i++) { const a = T([((i % 4) - 1.5) * 0.08, 0.53 - Math.floor(i / 4) * 0.085, 0.3]); P.brush([[a[0], a[1] + 0.02], [a[0], a[1] - 0.02]], 0.018, S.speckle, 0.1, 0.6); }
  }));
  // ---- head
  const face = () => head(P, S, p, J);
  for (const sd of order) if (!WA[sd] && wz(sd) > 0) folded(sd); if (back) { for (const sd of order) if (WA[sd]) arm(sd, WA[sd]!); tail(); face(); } else { face(); for (const sd of order) if (WA[sd] && wz(sd) >= -0.12) arm(sd, WA[sd]!); }
}

function head(P: Pen, S: BirdSpec, p: BirdPose, J: ReturnType<typeof birdJoints>) {
  const R = J.R, hy = J.yaw + (p.headYaw ?? 0), sy = Math.sin(rad(hy)), cy = Math.cos(rad(hy)), nod = p.nod ?? 0, w = P.w, a = Math.abs(sy), m = Math.sign(sy || 1), bk = S.beakK ?? 1;
  P.at(J.head, rad(-(p.tilt ?? 0)), () => {
    const c0 = circle([0, 0], R - w * 0.6), ny = -nod * 0.045;
    if (S.mask && cy > -0.3) P.clip(c0, () => { P.soft(0.01, () => P.fill(blob([[-R, 0.03], [-R * 0.5, R * 0.9], [R * 0.5, R * 0.9], [R, 0.03], [R * 0.6, 0.02], [0, 0.07], [-R * 0.6, 0.02]]), alpha(S.mask!, 0.9))); for (const sd of [-1, 1]) { const t = hy + sd * 55; if (Math.cos(rad(t)) > 0) P.brush([[R * 0.95 * Math.sin(rad(t)), 0.0], [R * 0.95 * Math.sin(rad(t)) + 0.005, -0.11]], 0.045, S.mask!, 0.1, 0.7); } });
    const beak = () => { if (cy < -0.35) return; const k = bk, op = (p.open ?? 0) * 0.1, pr: P2[] = [[0.15, 0.022], [0.155 + 0.09 * k, 0.012], [0.155 + 0.18 * k, -0.062], [0.155 + 0.09 * k, -0.05], [0.15, -0.055]], fr: P2[] = [[-0.04, 0.0], [0, 0.018], [0.04, 0.0], [0, -0.075 - 0.045 * k], [-0.024, -0.06]], t = Math.pow(a, 0.75), Q = pr.map((q, i) => [m * mixN(fr[i][0], q[0], t), mixN(fr[i][1], q[1], t) + ny * 1.5] as P2);
      if (op > 0.002) { const lo = Q.map((q, i) => [q[0] * (i === 2 ? 0.93 : 1), q[1] - (i === 2 ? op * 1.1 : i === 3 ? op * 0.9 : i === 1 ? op * 0.5 : 0) - 0.008] as P2), b = blob(lo, true, 6); P.fill(b, mix(S.beak, INK, 0.35)); P.line(b); const g = blob([Q[0], Q[1], lo[2], lo[3], lo[4]], true, 6); P.clip(g, () => P.fill(oval([Q[3][0], Q[3][1] - op * 0.3], 0.05, op * 0.45), "#F2718A")); }
      const b = blob(Q, true, 7); P.fill(b, P.lin([0, 0.03 + ny], [0, -0.1 + ny], [[0, mix(S.beak, "#FFFFFF", 0.35)], [0.45, S.beak], [1, mix(S.beak, INK, 0.4)]])); P.line(b, INK, w * 0.85); if (op <= 0.002 && a > 0.35) P.brush([[Q[4][0], Q[4][1] + 0.022], [Q[3][0], Q[3][1] + 0.018], [mixN(Q[3][0], Q[2][0], 0.75), mixN(Q[3][1], Q[2][1], 0.75) + 0.01]], 0.011, INK, 0.1, 0.5);
      if (S.cere) for (const sd of [-1, 1]) { const e = oval([m * mixN(sd * 0.024, 0.168 + sd * 0.012, t), mixN(0.008, 0.02, t) + ny * 1.5], 0.026, 0.02); P.fill(e, S.cere); P.line(e, INK, w * 0.5); } };
    const beakBack = a > 0.9 ? false : cy < 0.1; if (beakBack) beak();
    const E = 38 + 26 * a ** 3; P.clip(circle([0, 0], R + 0.02), () => { for (const sd of [1, -1] as const) { const t = hy + sd * E, k = Math.cos(rad(t)); if (k < 0.12) continue; const sz = 0.078 * (p.eye ?? 1), rx = sz * clamp(k * 1.12, 0.25, 1), ry = sz * 1.06, ex = R * 0.93 * Math.sin(rad(t)), ey = 0.034 + ny, lid = clamp(p.lid ?? S.lid ?? 0.16), g = p.gaze ?? [0, 0];
        P.at([ex, ey], 0, () => { const e = oval([0, 0], rx, ry), yl = ry - lid * ry * 2;
          if (lid > 0.93) { P.fill(e, mix(S.base, S.dark, 0.25)); P.brush([[-rx * 1.05, 0.0], [0, -0.028], [rx * 1.05, 0.0]], 0.026, INK, 0.2, 0.2); return; }
          P.fill(e, mix(S.base, S.dark, 0.3)); P.x.save(); const cut = new Path2D(); cut.rect(-0.3, -0.3, 0.6, 0.3 + yl); P.x.clip(cut); P.fill(e, P.rad([-rx * 0.2, ry * 0.2], 0.01, sz * 1.25, [[0, mix(S.iris, "#FFFFFF", 0.45)], [0.55, S.iris], [1, mix(S.iris, "#B23A1A", 0.5)]])); const pu = oval([g[0] * rx * 0.42, g[1] * ry * 0.4 - 0.004], rx * 0.58, ry * 0.58); P.fill(pu, INK); P.fill(circle([g[0] * rx * 0.42 - rx * 0.2, Math.min(yl - 0.02, g[1] * ry * 0.4 + ry * 0.24)], 0.0165 * (p.eye ?? 1)), "#FFFFFF"); P.fill(circle([g[0] * rx * 0.42 + rx * 0.2, g[1] * ry * 0.4 - ry * 0.28], 0.008), "#FFFFFF"); P.x.restore(); P.line(e, INK, w * 0.85);
          if (lid > 0.03) { const hw = rx * Math.sqrt(Math.max(0.04, 1 - (yl / ry) ** 2)); P.line(poly([[-hw - 0.004, yl], [hw + 0.004, yl]], false), INK, w * 1.15); } });
        if (S.brow) { const b = p.brow ?? 0; P.at([ex + sd * 0.004, ey + ry + 0.02 + b * 0.02], rad((S.name === "Keith" ? 6 : -14) * sd - b * 10 * sd), () => P.line(poly([[-rx * 1.1, 0], [rx * 1.1, 0]], false), INK, 0.034)); } } });
    if (!beakBack) beak();
  });
}

// ------------------------------------------------------------------ flying
export type FlyPose = { yaw?: number; el?: number; bank?: number; pitch?: number; flap?: number; glide?: number; lid?: number; carry?: boolean; headYaw?: number; amp?: number; tail?: number };
/** origin = middle of the body, unit 1 = the same bird (about 1.7 from wing tip to wing tip). flap 0..1 = one wing beat. el > 0 = seen from above, in degrees */
export function drawFlyer(x: CanvasRenderingContext2D, S: BirdSpec, p: FlyPose, o: { K: number; L: P2 }) {
  const P = new Pen(x, o.K, o.L, INK, 0.021), L = o.L, w = P.w, yaw = p.yaw ?? 90, el = rad(p.el ?? 14), bk = rad(p.bank ?? 0), pt = rad(p.pitch ?? 0), cb = Math.cos(bk), sb = Math.sin(bk), cp = Math.cos(pt), sp = Math.sin(pt), ce = Math.cos(el), se = Math.sin(el);
  const T3 = (v: V): V => { const l = v[0] * cb - v[1] * sb, u0 = v[0] * sb + v[1] * cb, u = u0 * cp + v[2] * sp, f = v[2] * cp - u0 * sp, q = A([l, u, f], yaw); return [q[0], q[1] * ce - q[2] * se, q[2] * ce + q[1] * se]; }, T = (v: V): P2 => { const q = T3(v); return [q[0], q[1]]; };
  const am = p.amp ?? 1, ph = (p.flap ?? 0) * 6.283, gl = p.glide ?? 0, a1 = mixN(Math.sin(ph) * 0.95 + 0.12, 0.16, gl) * am, a2 = mixN(Math.sin(ph - 0.9) * 1.15 + 0.1, 0.05, gl) * am;
  const wing = (sd: 1 | -1) => { const at = (l: number, f: number): V => { const d = Math.min(l, 0.44) - 0.1, e = Math.max(0, l - 0.44); return [sd * (0.1 + d * Math.cos(a1) + e * Math.cos(a2)), 0.1 + d * Math.sin(a1) + e * Math.sin(a2), f]; };
    const lead: V[] = [at(0.08, 0.2), at(0.26, 0.28), at(0.46, 0.29), at(0.68, 0.17), at(0.94, -0.1)], trail: V[] = [at(0.86, -0.17), at(0.72, -0.14), at(0.58, -0.17), at(0.42, -0.13), at(0.27, -0.18), at(0.08, -0.16)], q3 = [...lead, ...trail].map((v) => T3(v)), q = q3.map((v) => [v[0], v[1]] as P2); let ar = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; ar += a[0] * b[1] - b[0] * a[1]; }
    const top = ar * sd < 0, b = blob(q, true, 6), m = (k: number): P2 => { const u = T(at(mixN(0.12, 0.9, k), 0.2 - k * 0.22)); return u; }, cA = top ? S.wing : mix(S.wingHi, "#FFFFFF", 0.35), cB = top ? mix(S.wing, S.dark, 0.35) : S.wingHi; const r = q[0], e = q[4];
    P.fill(b, P.lin(r, e, [[0, top ? S.wingHi : "#FFFFFF"], [0.25, cA], [0.7, cB], [0.86, S.tip], [1, mix(S.tip, INK, 0.2)]]));
    P.clip(b, () => { P.soft(0.02, () => P.line(poly(smooth([T(at(0.08, -0.2)), T(at(0.4, -0.2)), T(at(0.8, -0.24))]), false), alpha(top ? S.dark : mix(S.wing, S.dark, 0.3), 0.8), 0.12)); if (S.bar && top) for (const [f0, k] of [[-0.02, 0.04], [0.07, 0.034]]) P.line(poly(smooth([T(at(0.1, f0 - 0.03)), T(at(0.3, f0)), T(at(0.5, f0 - 0.02))]), false), S.bar, k);
      for (const k of [0.3, 0.46, 0.6, 0.74]) P.brush([T(at(k, 0.06 - k * 0.06)), T(at(k * 1.06, -0.2))], 0.011, alpha(mix(S.dark, INK, 0.45), 0.75), 0.4, 0.1); P.line(poly(smooth([T(at(0.14, 0.2)), T(at(0.28, 0.25)), T(at(0.45, 0.25))]), false), "#FFFFFF", 0.014); void m; });
    P.line(b); };
  const tk = 1 + (p.tail ?? 0.5) * 0.9, tail = () => { const b = blob([T([-0.05, 0, -0.24]), T([-0.12 * tk, -0.01, -0.5]), T([-0.15 * tk, -0.02, -0.6]), T([-0.05 * tk, -0.02, -0.65]), T([0.05 * tk, -0.02, -0.65]), T([0.15 * tk, -0.02, -0.6]), T([0.12 * tk, -0.01, -0.5]), T([0.05, 0, -0.24])], true, 6); P.fill(b, P.lin(T([0, 0, -0.25]), T([0, 0, -0.65]), [[0, S.base], [0.55, mix(S.base, S.tip, 0.3)], [0.7, S.tip], [1, mix(S.tip, INK, 0.25)]])); P.line(b); };
  const SP: [V, number][] = [[[0, 0, -0.34], 0.05], [[0, 0, -0.2], 0.115], [[0, -0.01, -0.02], 0.172], [[0, 0.0, 0.15], 0.168], [[0, 0.05, 0.28], 0.115], [[0, 0.1, 0.38], 0.137 * (S.head ?? 1)]], P3 = sm3(SP.map((q) => T3(q[0])), 9), rr = smooth(SP.map((q, i) => [i, q[1]] as P2), false, 9).map((q) => q[1]), fl = P3.map((v) => [v[0], v[1]] as P2), W = (t: number) => 2 * rr[Math.round(t * (rr.length - 1))];
  const near = ([1, -1] as const).slice().sort((a, b) => T3([a * 0.5, 0.1, 0.05])[2] - T3([b * 0.5, 0.1, 0.05])[2]) as (1 | -1)[], hv = T3([0, 0.1, 0.38]), fwd = T3([0, 0, 1])[2], tailFront = fwd < -0.35, topView = se > 0.3, sideOn = Math.abs(Math.sin(rad(yaw)));
  if (!tailFront) tail(); wing(near[0]); if (!topView && sideOn < 0.5) wing(near[1]);
  if (p.carry !== false) for (const sd of near) { const a = T([sd * 0.06, -0.12, -0.02]), b = T([sd * 0.055, -0.25, -0.04]); P.line(poly([a, b], false), INK, 0.048); P.line(poly([a, b], false), S.leg, 0.024); for (const d of [-0.03, 0, 0.03]) { const t = T([sd * 0.055 + d, -0.285, -0.02]); P.line(poly([b, t], false), INK, 0.04); P.line(poly([b, t], false), S.leg, 0.02); } }
  P.fill(tube(fl, W, 0), INK); const B = tube(fl, W, -w), ch = T([0, 0, 0.05]); P.fill(B, mix(S.hi, "#FFFFFF", 0.45)); P.clip(B, () => P.clip(shift(fl, rr, -L[0] * 0.02, -0.022, -w), () => { P.fill(B, P.rad([ch[0] + L[0] * 0.1, ch[1] + 0.12], 0.02, 0.46, [[0, S.hi], [0.35, S.base], [0.65, S.base], [1, S.dark]]));
  if (S.neckA) P.soft(0.012, () => { P.fill(across2(fl, rr, 0.64, 0.75), S.neckB!); P.fill(across2(fl, rr, 0.74, 0.86), S.neckA!); }); P.soft(0.03, () => P.fill(oval([ch[0] - L[0] * 0.05, ch[1] - 0.16], 0.3, 0.07), alpha(mix(S.dark, INK, 0.25), 0.7))); }));
  // head of the flyer: the same face, smaller
  const J = { yaw: yaw, c: 1, s: 0, spine: [] as [V, number][], head: [hv[0], hv[1]] as P2, R: 0.137 * (S.head ?? 1), lift: 0, chest: ch, top: [hv[0], hv[1] + 0.14] as P2, tl: 0, beak: [0, 0] as P2 }; if (fwd > -0.6) P.at(J.head, 0, () => head(P, S, { lid: p.lid, headYaw: p.headYaw }, { ...J, head: [0, 0], R: 0.185 * (S.head ?? 1) }), 0.74, 0.74);
  if (topView || sideOn >= 0.5) wing(near[1]); if (tailFront) tail();
}
