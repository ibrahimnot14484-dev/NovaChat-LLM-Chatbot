// SOLID THINGS with the ink of the characters: rounded boxes, discs and tubes placed in 3D, turned by yaw and seen a little from above. For furniture, signs, counters and boxes that stand next to people.
import { Pen, alpha, mix, oval, poly, rad, smooth } from "./pen";
import type { P2 } from "./types";
export type V3 = [number, number, number];
export type View = { yaw: number; el: number; at?: V3 };
/** x right, y up, z towards us -> the plane of the drawing. The third number is the depth (larger = nearer) */
export const proj = (v: V3, w: View): V3 => { const o = w.at ?? [0, 0, 0], c = Math.cos(rad(w.yaw)), s = Math.sin(rad(w.yaw)), e = rad(w.el), x = v[0] + o[0], y = v[1] + o[1], z = v[2] + o[2], X = x * c + z * s, Z = z * c - x * s; return [X, y * Math.cos(e) - Z * Math.sin(e), Z * Math.cos(e) + y * Math.sin(e)]; };
export const hull = (p: P2[]): P2[] => { const q = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (l: P2[]) => { const r: P2[] = []; for (const u of l) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], u) <= 0) r.pop(); r.push(u); } r.pop(); return r; }; return [...h(q), ...h(q.slice().reverse())]; };
const LIGHT: V3 = [-0.56, 0.66, 0.5];
/** a colour in the shade keeps its strength: yellow turns orange, red turns crimson, never grey */
export const shadeOf = (col: string, t: number) => { const c = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16)), hi = Math.max(...c), k = c.map((v) => 1 - t * (v === hi ? 0.34 : 0.62)); return "#" + c.map((v, i) => Math.round(Math.max(0, Math.min(255, v * k[i] + (i === 2 ? 14 * t : 0)))).toString(16).padStart(2, "0")).join(""); };
const lit = (col: string, n: V3, ink: string) => { const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]; void ink; return d > 0.35 ? mix(col, "#FFF6DC", Math.min(0.36, (d - 0.35) * 0.8)) : shadeOf(col, Math.min(0.72, (0.35 - d) * 0.62)); };
export type Box = { c: V3; s: V3; r?: number; col: string; deco?: (P: Pen, face: "front" | "side" | "top" | "back", at: (u: number, v: number) => P2) => void; noInk?: boolean };
/** one rounded box: ink around its silhouette, three painted faces, soft inner edges */
export function box(P: Pen, b: Box, w: View) {
  const r = Math.min(b.r ?? 0.03, b.s[0] / 2.05, b.s[1] / 2.05, b.s[2] / 2.05), h: V3 = [b.s[0] / 2 - r, b.s[1] / 2 - r, b.s[2] / 2 - r], C = (i: number, j: number, k: number) => proj([b.c[0] + i * h[0], b.c[1] + j * h[1], b.c[2] + k * h[2]], w), all: P2[] = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const q = C(i, j, k); all.push([q[0], q[1]]); }
  const H = poly(hull(all)); if (!b.noInk) { P.fill(H, P.ink); P.line(H, P.ink, 2 * r + P.w * 1.1); }
  const n = (v: V3) => { const o = proj([0, 0, 0], { yaw: w.yaw, el: w.el }), q = proj(v, { yaw: w.yaw, el: w.el }); return [q[0] - o[0], q[1] - o[1], q[2] - o[2]] as V3; }, wn = (v: V3): V3 => { const c = Math.cos(rad(w.yaw)), s = Math.sin(rad(w.yaw)); return [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; };
  const F: [V3, [number, number, number][], "front" | "side" | "top" | "back"][] = [[[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], "front"], [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], "back"], [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], "side"], [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], "side"], [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], "top"]];
  const vis = F.map((f) => ({ f, k: n(f[0])[2] })).filter((q) => q.k > 0.02).sort((a, b2) => a.k - b2.k), g = Math.max(0.002, 2 * r - P.w * 0.9);
  for (const { f } of vis) { const q = f[1].map((c) => { const u = C(...c); return [u[0], u[1]] as P2; }), p = poly(q), col = lit(b.col, wn(f[0]), P.ink), top = f[2] === "top"; const paint = top ? col : P.lin(q[3], q[0], [[0, mix(col, "#FFFFFF", 0.1)], [1, shadeOf(col, 0.26)]]); P.fill(p, paint); P.x.lineWidth = g; P.x.strokeStyle = paint; P.x.stroke(p); }
  for (const { f } of vis) if (b.deco) { const q = f[1].map((c) => { const u = C(...c); return [u[0], u[1]] as P2; }); b.deco(P, f[2], (u, v) => [q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v, q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v]); }
}
/** a round plate lying flat: cups, tables, coins. y = its top */
export const disc = (P: Pen, c: V3, rx: number, hgt: number, col: string, w: View, side = mix(col, P.ink, 0.22)) => { const t = proj(c, w), k = Math.max(0.05, Math.sin(rad(w.el))), b: P2 = [t[0], t[1] - hgt * Math.cos(rad(w.el))], body = new Path2D(); body.ellipse(t[0], t[1], rx, rx * k, 0, 0, Math.PI); body.lineTo(t[0] - rx, b[1]); body.ellipse(b[0], b[1], rx, rx * k, 0, Math.PI, 2 * Math.PI); body.closePath(); P.line(body, P.ink, P.w * 2); P.fill(body, P.lin([t[0] - rx, 0], [t[0] + rx, 0], [[0, mix(side, "#FFFFFF", 0.3)], [0.4, side], [1, mix(side, P.ink, 0.3)]])); const e = oval([t[0], t[1]], rx, rx * k); P.fill(e, col); P.line(e, P.ink, P.w * 0.7); };
/** everything sorted from far to near */
export const scene = (P: Pen, w: View, list: { z: V3; f: () => void }[]) => { for (const q of list.slice().sort((a, b) => proj(a.z, w)[2] - proj(b.z, w)[2])) q.f(); };

/** THE ARMCHAIR. Unit = the head of the hero. Origin: on the ground under the middle. `who` is drawn between the back and the front of the arms */
export const CHAIR = { seat: 0.66, col: "#FFBE2E" };
export function armchair(P: Pen, yaw: number, el: number, who?: () => void, col = CHAIR.col) {
  const w: View = { yaw, el }, cu = mix(col, "#FFF2B0", 0.28), pipe = "#FFF3D6", T = (v: V3): P2 => { const q = proj(v, w); return [q[0], q[1]]; }, back = Math.cos(rad(yaw)) < 0, leg = (x: number, z: number) => box(P, { c: [x, 0.07, z], s: [0.1, 0.16, 0.1], r: 0.02, col: "#8A4B2A" }, w);
  const piping = (a: V3[], k = 0.02) => { const q = poly(smooth(a.map(T), false, 6), false); P.line(q, P.ink, k + P.w * 0.9); P.line(q, pipe, k); };
  const rest = () => { box(P, { c: [0, 1.06, -0.4], s: [1.36, 1.34, 0.3], r: 0.14, col, deco: (p, f, at) => { if (f === "front") for (const [u, v] of [[0.28, 0.78], [0.72, 0.78], [0.5, 0.6], [0.28, 0.42], [0.72, 0.42]]) { const q = at(u, v), m = mix(col, P.ink, 0.38); for (const d of [[-0.1, 0.05], [0.1, 0.05], [-0.1, -0.06], [0.1, -0.06]]) p.brush([[q[0], q[1]], [q[0] + d[0], q[1] + d[1]]], 0.012, alpha(m, 0.7), 0, 0.9); const o = oval(q, 0.03, 0.03); p.fill(o, pipe); p.line(o, p.ink, p.w * 0.6); } } }, w); for (const s of [-1, 1]) box(P, { c: [s * 0.66, 1.28, -0.22], s: [0.2, 0.84, 0.42], r: 0.1, col }, w); };
  const arm = (s: number) => { box(P, { c: [s * 0.7, 0.44, 0.06], s: [0.26, 0.66, 0.98], r: 0.1, col }, w); box(P, { c: [s * 0.7, 0.86, 0.08], s: [0.34, 0.22, 1.04], r: 0.11, col: mix(col, "#FFF2B0", 0.1) }, w); const f: V3 = [s * 0.7, 0.86, 0.6]; if (!back) { const q = T(f), o = oval(q, 0.1 * Math.cos(rad(yaw)), 0.1); P.line(o, alpha(mix(col, P.ink, 0.5), 0.8), 0.012); const b = oval(q, 0.03 * Math.cos(rad(yaw)), 0.03); P.fill(b, pipe); P.line(b, P.ink, P.w * 0.6); } };
  const seat = () => { box(P, { c: [0, 0.3, 0.06], s: [1.2, 0.34, 0.98], r: 0.06, col }, w); box(P, { c: [0, 0.56, 0.1], s: [1.14, 0.24, 0.98], r: 0.1, col: cu }, w); piping([[-0.5, 0.56, 0.6], [0, 0.56, 0.605], [0.5, 0.56, 0.6]], 0.014); };
  for (const [x, z] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.44], [0.6, 0.44]] as const) leg(x, z);
  const far = Math.sin(rad(yaw)) > 0 ? 1 : -1; if (!back) { rest(); arm(-far * -1 * (far > 0 ? 1 : 1)); seat(); who?.(); arm(far * -1); } else { arm(far); seat(); who?.(); arm(-far); rest(); }
}
