// LONG CLOTHES for the same rig: dressing gown, coat and suit, and the lap of somebody who sits facing us.
import { Pen, alpha, blob, circle, clamp, limb, mix, mixN, oval, poly, rad, smooth, tube, paintTube } from "./pen";
import { mixHex } from "./cast";
import type { P2, Spec } from "./types";

export type Geo = { X: (az: number, y: number, k?: number) => number; vis: (az: number) => number; y: (v: number) => number; hw: (y: number) => number; yaw: number; xo: number; hem: number };
export const isLong = (k: string) => k === "gown" || k === "coat";
export const isOpen = (k: string) => isLong(k) || k === "suit";
const tools = (S: Spec, g: Geo) => {
  const cl = (az: number) => { const t = ((g.yaw + az + 540) % 360) - 180; return Math.abs(t) > 90 ? Math.sign(t) * 90 - g.yaw : az; }, pt = (a: number, yy: number, k = 1.02): P2 => [g.X(cl(a), yy, k), g.y(yy)];
  return { cl, pt, strip: (l: P2[], r: P2[]) => poly([...smooth(l.map(([a, q]) => pt(a, q)), false, 6), ...smooth(r.map(([a, q]) => pt(a, q)), false, 6).reverse()]), Y: (t: number) => mixN(S.body.sh, g.hem, t) };
};

/** the front of a gown, a coat or a suit: what is under it, the lapels, the closing edge, belt and pockets */
export function openFront(P: Pen, S: Spec, g: Geo, sway: number) {
  const { top, body: B } = S, { vis } = g, w = P.w, { pt, strip, Y } = tools(S, g), kind = top.kind, gown = kind === "gown", T = top.trim ?? "#FFF3DC", U = top.under ?? "#FFFFFF", v = gown ? 0.42 : kind === "coat" ? 0.3 : 0.5, front = vis(0) > -0.25;
  const stick = (a: P2, b: P2) => P.line(poly([a, b], false), top.light, 0.016);
  if (front) {
    const V = strip([[-46, B.sh + 0.16], [-31, Y(0.1)], [-9, Y(v * 0.8)], [3, Y(v)]], [[46, B.sh + 0.16], [34, Y(0.1)], [14, Y(v * 0.8)], [4, Y(v)]]);
    P.fill(V, P.lin(pt(-30, Y(0.1)), pt(30, Y(0.1)), [[0, mix(U, "#FFFFFF", 0.35)], [0.5, U], [1, mix(U, "#3A1785", 0.24)]]));
    P.clip(V, () => { if (S.wear?.includes("stripes")) for (const a of [-34, -20, -7, 9, 22, 35]) P.line(poly([pt(a, B.sh + 0.16), pt(a * 0.7, Y(v))], false), "#FFFFFF", 0.03 * Math.max(0.3, vis(a)));
      P.line(poly([pt(2, B.sh + 0.1), pt(3, Y(v))], false), alpha(mix(U, P.ink, 0.5), 0.7), 0.008); if (!S.wear?.includes("tie")) for (const t of [0.07, 0.2, 0.33]) if (t < v) P.fill(circle(pt(5, Y(t)), 0.017), mix(U, P.ink, 0.5));
      P.soft(0.03, () => P.line(V, alpha(top.fold, 0.75), 0.07)); });
    if (S.wear?.includes("tie")) tie(P, S, pt, Y, v);
  }
  // pockets
  if (kind !== "suit") for (const sd of [-1, 1]) if (vis(48 * sd) > 0.08) { const t0 = gown ? 0.62 : 0.6, a0 = 30 * sd, a1 = 66 * sd, p = strip([[a0, Y(t0)], [a0 * 1.04, Y(t0 + 0.2)]], [[a1, Y(t0)], [a1 * 0.97, Y(t0 + 0.2)]]), e = strip([[a0 * 0.97, Y(t0 - 0.012)], [a0 * 0.97, Y(t0 + 0.05)]], [[a1 * 1.02, Y(t0 - 0.012)], [a1 * 1.02, Y(t0 + 0.05)]]);
    if (gown) { P.soft(0.01, () => P.at([-P.L[0] * 0.015, -0.025], 0, () => P.fill(p, alpha(top.fold, 0.8)))); P.fill(p, top.base); P.clip(p, () => P.soft(0.02, () => P.line(poly([pt(a1, Y(t0)), pt(a1, Y(t0 + 0.2))], false), top.dark, 0.1))); P.line(p, P.ink, w * 0.7); } P.fill(e, gown ? T : top.dark); P.line(e, P.ink, w * 0.7); }
  // the closing edge, one side over the other, and the lapels
  if (front) { const q = gown ? -13 : kind === "coat" ? 4 : 5, edge: P2[] = [[4, Y(v)], [q * 0.5 + 2, Y(mixN(v, 1, 0.45))], [q, g.hem - 0.02]];
    if (gown) { const b = strip(edge.map(([a, yy]) => [a + 9, yy] as P2), edge); P.fill(b, P.lin([0, g.y(Y(v))], [0, g.y(g.hem)], [[0, T], [1, mix(T, "#C98A6A", 0.25)]])); P.line(poly(smooth(edge.map(([a, yy]) => pt(a + 9, yy)), false, 6), false), P.ink, w * 0.5); }
    P.line(poly(smooth(edge.map(([a, yy]) => pt(a, yy)), false, 6), false), P.ink, w * 0.8);
    for (const sd of [-1, 1] as const) { const out = gown ? 74 : 60, inn: P2[] = [[46 * sd, B.sh + 0.16], [32 * sd, Y(0.1)], [sd > 0 ? 14 : -9, Y(v * 0.8)], [sd > 0 ? 5 : 2, Y(v + 0.01)]], ou: P2[] = [[out * sd, B.sh + 0.16], [(gown ? 60 : 50) * sd, Y(0.08)], [(gown ? 36 : 40) * sd, Y(v * (gown ? 0.72 : 0.5))], ...(gown ? [] : [[(24 * sd), Y(v * 0.62)] as P2]), [sd > 0 ? 9 : 0, Y(v + 0.02)]], lp = strip(inn, ou), c0 = gown ? T : mix(top.base, top.light, 0.25);
      P.soft(0.012, () => P.at([-P.L[0] * 0.02, -0.03], 0, () => P.fill(lp, alpha(top.fold, 0.75)))); P.fill(lp, P.lin(pt(-60, Y(0.1)), pt(60, Y(0.1)), [[0, mix(c0, "#FFFFFF", 0.4)], [0.5, c0], [1, mix(c0, top.fold, gown ? 0.3 : 0.4)]])); P.line(lp, P.ink, w * 0.8); }
    if (!gown) for (const t of kind === "coat" ? [0.38, 0.52, 0.66, 0.8] : [0.58, 0.76]) { const a = kind === "coat" ? 15 : 14; if (vis(a) > 0.1) { const o = oval(pt(a, Y(t)), 0.03 * vis(a), 0.03); P.fill(o, T); P.line(o, P.ink, w * 0.55); } }
    if (S.wear?.includes("medals")) [0, 1, 2].forEach((i) => { const a = 34 + i * 13; if (vis(a) < 0.15) return; const m = pt(a, Y(0.24)), k = vis(a), r = new Path2D(); r.rect(m[0] - 0.03 * k, m[1], 0.06 * k, 0.09); P.fill(r, S.ink === "#210063" ? ["#E5382E", "#2F8FD8", "#43B45B"][i] : top.base); P.line(r, P.ink, w * 0.5); const o = oval([m[0], m[1] - 0.035], 0.042 * k, 0.042); P.fill(o, S.ink === "#210063" ? "#FFC928" : top.base); P.line(o, P.ink, w * 0.6); });
  }
  if (gown || S.wear?.includes("belt")) belt(P, S, g, sway, gown ? mixHex(top.base, "#7A1030", 0.42) : S.ink === "#210063" ? "#8A5A34" : top.base, front); void stick;
}
function tie(P: Pen, S: Spec, pt: (a: number, y: number, k?: number) => P2, Y: (t: number) => number, v: number) {
  const c = S.top.stripe ?? "#D8344A", a = pt(3, S.body.sh + 0.05), b = pt(3, Y(0.1)), e = pt(4, Y(v * 0.95)), k = blob([[b[0] - 0.045, b[1]], [b[0] + 0.045, b[1]], [e[0] + 0.065, mixN(b[1], e[1], 0.72)], [e[0], e[1]], [e[0] - 0.065, mixN(b[1], e[1], 0.72)]], true, 5), n = blob([[a[0] - 0.055, a[1]], [a[0] + 0.055, a[1]], [b[0] + 0.035, b[1] - 0.005], [b[0] - 0.035, b[1] - 0.005]], true, 5);
  for (const q of [k, n]) { P.fill(q, P.lin([b[0] - 0.06, 0], [b[0] + 0.06, 0], [[0, mix(c, "#FFFFFF", 0.25)], [0.5, c], [1, mix(c, P.ink, 0.35)]])); P.line(q, P.ink, P.w * 0.8); }
}
/** cord around the waist with a knot and two ends that swing */
function belt(P: Pen, S: Spec, g: Geo, sway: number, col: string, front: boolean) {
  const { Y, pt } = tools(S, g), c = Math.cos(rad(g.yaw)), y1 = Y(0.445), y0 = Y(0.535), hw = g.hw(Y(0.5)) + 0.004, d = 0.022 * Math.sign(c || 1) * Math.max(0.3, Math.abs(c)), b = poly([...smooth([[g.xo - hw, g.y(y1)], [g.xo, g.y(y1) - d], [g.xo + hw, g.y(y1)]], false, 8), ...smooth([[g.xo + hw, g.y(y0)], [g.xo, g.y(y0) - d], [g.xo - hw, g.y(y0)]], false, 8)]), lt = mix(col, "#FFFFFF", 0.3), dk = mix(col, P.ink, 0.4);
  P.soft(0.012, () => P.at([0, -0.035], 0, () => P.fill(b, alpha(S.top.fold, 0.85)))); P.fill(b, P.lin([g.xo + Math.sign(P.L[0]) * hw, 0], [g.xo - Math.sign(P.L[0]) * hw, 0], [[0, lt], [0.35, col], [1, dk]])); P.line(b, P.ink, P.w * 0.85);
  if (!front || g.vis(9) < 0.05) return; const k = pt(9, Y(0.49), 1.05), s = sway * 0.08;
  for (const [x, l, q] of [[-0.055, 0.34, 0.9], [0.05, 0.4, 1.15]] as const) { const p = smooth([[k[0], k[1] - 0.01], [k[0] + x, k[1] - l * 0.45], [k[0] + x * 1.35 + s * q, k[1] - l]], false, 8); P.soft(0.012, () => P.line(poly(p.map((u) => [u[0] - P.L[0] * 0.02, u[1] - 0.015] as P2), false), alpha(S.top.fold, 0.7), 0.07)); P.line(poly(p, false), P.ink, 0.072 + P.w * 1.4); P.line(poly(p, false), col, 0.072 - P.w * 0.4); P.line(poly(p.map((u) => [u[0] + P.L[0] * 0.016, u[1]] as P2), false), lt, 0.016); }
  for (const q of [-1, 1]) { const e = blob([[k[0], k[1] + 0.005], [k[0] + q * 0.075, k[1] + 0.055], [k[0] + q * 0.125, k[1] + 0.005], [k[0] + q * 0.07, k[1] - 0.04]], true, 6); P.fill(e, col); P.line(e, P.ink, P.w * 0.8); }
  const n = oval(k, 0.045, 0.05); P.fill(n, P.rad([k[0] + P.L[0] * 0.02, k[1] + 0.02], 0.005, 0.07, [[0, lt], [0.5, col], [1, dk]])); P.line(n, P.ink, P.w * 0.85);
}

/** trim at the hem and at the cuffs instead of the ribbed band */
export const trimOf = (S: Spec) => (S.top.kind === "gown" ? S.top.trim ?? "#FFF3DC" : mixHex(S.top.base, S.top.dark, 0.35));

/** collar at the back of a gown or coat, and the roll around the neck */
export function openCollar(P: Pen, S: Spec, g: { X: Geo["X"]; vis: Geo["vis"]; y: Geo["y"]; wid: (f: number) => number; xo: number; nk: number; c: number; s: number; sunX: number }) {
  const { top } = S, { y, wid, xo, nk, c, s } = g, T = top.kind === "gown" ? top.trim ?? "#FFF3DC" : mix(top.base, top.light, 0.25), w = P.w;
  if (c > -0.1) { for (const sd of [-1, 1]) { if (sd * s > 0.72) continue; const o = xo - s * 0.06 + sd * wid(0.37), i = xo + s * 0.1 + sd * wid(0.2), q = blob([[o, y(nk + 0.07)], [o + sd * 0.012, y(nk - 0.03)], [mixN(o, i, 0.35), y(nk - 0.13)], [i, y(nk - 0.12)], [mixN(o, i, 0.9), y(nk - 0.0)], [mixN(o, i, 0.5), y(nk + 0.06)]], true, 7); P.fill(q, P.lin([o, 0], [i, 0], sd === g.sunX ? [[0, mix(T, "#FFFFFF", 0.4)], [1, T]] : [[0, mix(T, top.fold, 0.4)], [1, T]])); P.line(q, P.ink, w * 0.85); } return; }
  const h = blob([[xo - wid(0.37), y(nk + 0.06)], [xo - wid(0.4), y(nk - 0.05)], [xo - wid(0.2), y(nk - 0.17)], [xo, y(nk - 0.19)], [xo + wid(0.2), y(nk - 0.17)], [xo + wid(0.4), y(nk - 0.05)], [xo + wid(0.37), y(nk + 0.06)], [xo, y(nk + 0.03)]]); P.soft(0.02, () => P.clip(P.body!, () => P.at([0, -0.04], 0, () => P.fill(h, alpha(top.fold, 0.7))))); P.fill(h, P.lin([xo - 0.35, 0], [xo + 0.35, 0], P.L[0] < 0 ? [[0, mix(T, "#FFFFFF", 0.4)], [0.5, T], [1, mix(T, top.fold, 0.35)]] : [[0, mix(T, top.fold, 0.35)], [0.5, T], [1, mix(T, "#FFFFFF", 0.4)]])); P.line(h);
}

// ------------------------------------------------------------ sitting, seen from the front or three-quarter
export const SEAT = { thigh: 0.36, drop: 0.13, shin: 0.38 };
/** the same person with the gown ending at the hips: the lap is a piece of its own */
export const seated = (S: Spec): Spec => ({ ...S, body: { ...S.body, hem: S.body.hip - 0.06, wHem: isLong(S.top.kind) ? 0.46 : S.body.wHem } });
export const knees = (S: Spec, hip: P2, yaw: number, spread = 1) => { const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)); return ([1, -1] as const).map((sd) => ({ sd, K: [hip[0] + sd * 0.21 * spread * c + SEAT.thigh * s, S.body.hip + hip[1] - 0.02 - SEAT.drop * Math.max(0, c)] as P2, z: -sd * s })); };
export function lap(P: Pen, S: Spec, hip: P2, yaw: number, kick: number, shoe: (A: P2, sd: 1 | -1) => void) {
  const long = isLong(S.top.kind), c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)), ks = knees(S, hip, yaw).sort((a, b) => a.z - b.z), t = long ? S.top : { ...S.legs, fold: mix(S.legs.dark, P.ink, 0.4) }, hy = S.body.hip + hip[1], w = P.w;
  for (const { sd, K } of ks) { const A: P2 = [K[0] + 0.05 * s + Math.sin(kick * 6.283 + sd) * 0.03, K[1] - SEAT.shin], cc = limb(K, [K[0] + 0.01, K[1] - 0.16], A, 0.1, 30), W = () => S.body.legW * 0.98;
    P.fill(tube(cc, W, 0), P.ink); const i = tube(cc, W, -w); P.fill(i, S.legs.base); P.clip(i, () => { paintTube(P, cc, S.body.legW, S.legs, "trouser"); if (S.legs.pj) pyjama(P, cc, S.body.legW, S.legs.pj); }); shoe([A[0], A[1] + 0.02], sd); }
  if (long) { // the skirt of the gown over both knees, hanging in front of them
    const [a, b] = ks.slice().sort((u, v) => u.K[0] - v.K[0]).map((q) => q.K), hang = 0.2, l = Math.min(hip[0] - 0.45 * Math.abs(c) - 0.1, a[0] - 0.23), r = Math.max(hip[0] + 0.45 * Math.abs(c) + 0.1, b[0] + 0.23), yb = Math.min(a[1], b[1]) - hang;
    const sk = blob([[l, hy + 0.06], [a[0] - 0.235, a[1] + 0.02], [a[0] - 0.235, yb + 0.05], [a[0] - 0.2, yb], [(a[0] + b[0]) / 2 - 0.02, yb - 0.015], [b[0] + 0.2, yb], [b[0] + 0.235, yb + 0.05], [b[0] + 0.235, b[1] + 0.02], [r, hy + 0.06], [b[0] + 0.05, hy + 0.15], [a[0] - 0.05, hy + 0.15]], true, 9);
    P.fill(sk, t.base); P.clip(sk, () => { P.soft(0.03, () => { P.fill(blob([[a[0] + 0.16, a[1] + 0.12], [(a[0] + b[0]) / 2, a[1] + 0.05], [b[0] - 0.16, b[1] + 0.12], [b[0] - 0.13, yb], [a[0] + 0.13, yb]]), t.dark); P.fill(oval([b[0] + 0.2, b[1] - 0.1], 0.08, 0.2), t.dark); P.fill(oval([hip[0], hy + 0.15], 0.5, 0.07), alpha(t.fold!, 0.8)); });
      const T = trimOf(S), q = smooth([[a[0] - 0.26, yb + 0.03], [(a[0] + b[0]) / 2, yb + 0.018], [b[0] + 0.26, yb + 0.03]], false, 8); P.line(poly(q, false), P.ink, 0.085 + w); P.line(poly(q, false), T, 0.085 - w * 0.6);
      for (const k of [a, b]) { P.line(poly(smooth([[k[0] - 0.15, k[1] - 0.03], [k[0] - 0.12, k[1] + 0.065], [k[0] - 0.02, k[1] + 0.1]], false, 6), false), t.light, 0.018); P.brush([[k[0] + 0.02, k[1] - 0.1], [k[0] + 0.05, k[1] - 0.02], [k[0] + 0.13, k[1] + 0.05]], 0.014, t.fold!, 0.5, 0.2); }
      const m: P2 = [(a[0] + b[0]) / 2 + 0.02, hy + 0.1]; if (S.top.kind === "gown") { P.line(poly(smooth([m, [m[0] + 0.02, a[1]], [m[0] - 0.03, yb]], false, 6), false), P.ink, 0.07 + w); P.line(poly(smooth([m, [m[0] + 0.02, a[1]], [m[0] - 0.03, yb]], false, 6), false), T, 0.07 - w * 0.6); } else P.line(poly([m, [m[0] - 0.02, yb]], false), P.ink, w * 0.8); });
    P.line(sk);
  } else for (const { K } of ks) { const H: P2 = [mixN(hip[0], K[0], 0.35), hy - 0.02], cc = limb(H, [mixN(H[0], K[0], 0.5), mixN(H[1], K[1], 0.5)], K, 0.1, 30), W = () => S.body.legW * 1.12; P.fill(tube(cc, W, 0), P.ink); const i = tube(cc, W, -w); P.fill(i, S.legs.base); P.clip(i, () => { P.soft(0.02, () => P.fill(oval([K[0] - P.L[0] * 0.08, K[1] - 0.05], 0.1, 0.12), S.legs.dark)); P.line(poly(smooth([[K[0] - 0.09, K[1] + 0.02], [K[0] - 0.04, K[1] + 0.085], [K[0] + 0.05, K[1] + 0.095]], false, 6), false), S.legs.light, 0.016); }); }
}
/** stripes along a trouser leg */
export const pyjama = (P: Pen, c: P2[], w: number, col: string) => { for (const k of [-0.26, 0.02, 0.3]) P.line(poly(c.map((q) => [q[0] + k * w, q[1]] as P2), false), col, w * 0.11); };
/** a yellow duck for a slipper: bill forwards, two small eyes, a fluffy rim. Local space of the shoe: ground at 0, m = direction of the toe */
export function duckSlipper(P: Pen, dx: number, cz: number) {
  const m = Math.sign(dx || 1), a = Math.abs(dx), w = P.w, Y = "#FFD23A", D = "#E89A1E", hx = -0.05 * dx, tx = 0.13 * dx, L = P.L; // heel, toe
  const b = a < 0.35 ? blob([[hx - 0.15, 0.03], [hx - 0.155, 0.13], [hx - 0.1, 0.215], [hx + 0.1, 0.215], [hx + 0.155, 0.13], [hx + 0.15, 0.03], [hx, 0.005]]) : blob([[hx - 0.14 * m, 0.03], [hx - 0.145 * m, 0.13], [hx - 0.1 * m, 0.2], [hx + 0.05 * m, 0.19], [tx + 0.07 * m, 0.225], [tx + 0.165 * m, 0.15], [tx + 0.15 * m, 0.04], [tx, 0.005], [hx, 0.005]]);
  P.fill(b, P.rad([tx + L[0] * 0.06, 0.18], 0.02, 0.3, [[0, "#FFF0A0"], [0.4, Y], [1, D]])); P.line(b);
  const r = blob([[hx - 0.13, 0.2], [hx - 0.06, 0.245], [hx + 0.06, 0.245], [hx + 0.13, 0.2], [hx, 0.17]], true, 6); P.fill(r, "#FFF3C4"); P.line(r, P.ink, w * 0.8);
  const fx = a < 0.35 ? tx : tx + 0.12 * m, bill = a < 0.35 ? blob([[fx - 0.085, 0.085], [fx, 0.11], [fx + 0.085, 0.085], [fx + 0.06, 0.04], [fx, 0.03], [fx - 0.06, 0.04]]) : blob([[fx, 0.12], [fx + 0.1 * m, 0.1], [fx + 0.135 * m, 0.07], [fx + 0.09 * m, 0.045], [fx - 0.01 * m, 0.05]]);
  if (cz > -0.5) { P.fill(bill, P.lin([0, 0.12], [0, 0.03], [[0, "#FFA24A"], [1, "#F0692A"]])); P.line(bill, P.ink, w * 0.9); for (const e of a < 0.35 ? [-0.055, 0.055] : [-0.045 * m, 0.03 * m]) { P.fill(oval([tx + (a < 0.35 ? e : 0.07 * m + e), 0.152], 0.016, 0.022), P.ink); P.fill(circle([tx + (a < 0.35 ? e : 0.07 * m + e) - 0.005, 0.16], 0.006), "#FFFFFF"); } }
  void clamp;
}
