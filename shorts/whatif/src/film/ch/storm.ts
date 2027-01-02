import { S, Y, you, who, sus, cap, it, art, start, now, count, go, mixN, rng, thud, glow, blob, oval, INK, Pen, label, NIGEL, P, CREW, FAR, type List, type X, type Ctx, type Who } from "../ship/all";
import { put } from "../ship/big";
import { ob } from "../things";
start(); now({ day: "DECEMBER", you: Y.b4, off: true, roll: 4 });
const ST = { mood: "storm", rain: 1.2, sway: 4 } as any, IN = { mood: "night", sway: 7 } as any, real = { day: "TRUE STORY", roll: 0, plate: { off: false } } as any;
/** a rope round something: two turns and a knot */
const tied = (x: number, y: number, z: number, w: number, s = 1) => art({ x, y, z, s }, (Q) => {
  const rope = (p: [number, number][], r = 0.036) => { const a = blob(p, false, 8); Q.line(a, INK, r * 2 + 0.034); Q.line(a, "#DDB878", r * 2); Q.at([-0.006, 0.01], 0, () => Q.line(a, "#F7E2B4", r * 0.8)); const pts: [number, number][] = []; for (let k = 0; k < p.length - 1; k++) for (let m = 0; m < 7; m++) { const u = m / 7; pts.push([p[k][0] + (p[k + 1][0] - p[k][0]) * u, p[k][1] + (p[k + 1][1] - p[k][1]) * u]); } for (const [a0, b0] of pts) Q.line(blob([[a0 - r * 0.5, b0 - r * 0.8], [a0 + r * 0.5, b0 + r * 0.8]], false, 2), "rgba(122,74,40,.6)", 0.009); };
  for (const q of [0, 0.15]) rope([[-w, q + 0.02], [-w * 0.55, q - 0.045], [0, q - 0.06], [w * 0.55, q - 0.045], [w, q + 0.02]]);
  rope([[0.02, 0.02], [0.1, -0.12], [0.07, -0.24]], 0.024); rope([[-0.02, 0.02], [-0.09, -0.1], [-0.15, -0.2]], 0.024); rope([[0, 0.03], [-0.13, 0.13], [-0.2, 0.06], [-0.12, -0.01], [0, 0.03]], 0.024); rope([[0, 0.03], [0.13, 0.14], [0.21, 0.07], [0.12, 0.0], [0, 0.03]], 0.024); const k = oval([0, 0.025], 0.055, 0.05); Q.fill(k, "#E9CB90"); Q.line(k, INK, 0.018); });
/** the piano, from the front, sliding */
const piano = (x0: number, v: number, o: any = {}) => art({ x: x0, v, z: 0, y: 0, s: 1, shadow: true, ...o }, (Q, _x, c) => { const r = (a: number, b: number, w: number, h: number, col: string, e = 0.02) => { const q = new Path2D(); q.roundRect(a, b, w, h, e); Q.fill(q, Q.lin([a, b + h], [a + w * 0.3, b], [[0, "#FFFFFF"], [0.02, col], [1, col]])); Q.fill(q, Q.lin([0, b + h], [0, b], [[0, "rgba(255,255,255,.28)"], [0.3, "rgba(255,255,255,0)"], [1, "rgba(16,6,50,.4)"]])); if (h > 0.3 && col !== "#F7F1E2") { const g = new Path2D(); g.roundRect(a + 0.06, b + 0.05, w - 0.12, h - 0.1, 0.03); Q.line(g, "rgba(255,214,140,.55)", 0.012); } if (col === "#F7F1E2") for (let k = 0; k < 5; k++) { const g = new Path2D(); g.moveTo(a + 0.06, b + 0.07 + k * 0.06); g.lineTo(a + w - 0.06, b + 0.07 + k * 0.06); Q.line(g, "rgba(50,30,90,.55)", 0.007); for (let m = 0; m < 4; m++) Q.fill(oval([a + 0.13 + m * 0.24 + k * 0.03, b + 0.085 + ((m * 7 + k * 3) % 5) * 0.05], 0.018, 0.013), INK); } Q.line(q); }; for (const a of [-0.95, 0.77]) r(a, 0, 0.18, 0.75, "#2A1D40"); r(-1.05, 0.62, 2.1, 0.24, "#4A3672", 0.05); r(-0.95, 0.86, 1.9, 0.72, "#3A2A5C", 0.05); r(-1.0, 1.54, 2.0, 0.12, "#57407F", 0.05); r(-0.55, 1.02, 1.1, 0.4, "#F7F1E2"); r(-0.92, 0.8, 1.84, 0.1, "#FFFFFF"); for (let i = 0; i < 20; i++) { const d = Math.sin(c.T * 13 + i * 2.4) > 0.75 ? 0.02 : 0, q = new Path2D(); q.rect(-0.88 + i * 0.09, 0.84 - d, 0.045, 0.06); if (i % 7 !== 2 && i % 7 !== 6) Q.fill(q, INK); } });
const notes = (x: X, c: Ctx) => { for (let i = 0; i < 6; i++) { const u = (c.T * 0.5 + i / 6) % 1; put(x, 560 + i * 170 + 40 * Math.sin(u * 8), 480 - u * 300, 90, (Q) => { const q = blob([[-0.3, 0], [-0.1, 0.16], [0.14, 0.06], [-0.04, -0.14]], true, 6); Q.x.globalAlpha = Math.sin(u * Math.PI); for (const [col, w] of [[INK, 0.16], ["#FFD65A", 0.07]] as const) { Q.line(blob([[0.1, 0.06], [0.1, 0.8], [0.42, 0.56]], false, 2), col, w); } Q.fill(q, "#FFD65A"); Q.line(q, INK, 0.05); }); } };
/** a wave of jam jars down the stairs of the hall */
const jam: Who = (c, q) => { const R = rng(9); return [...Array(64)].flatMap((_, i) => { const t = c.t * 1.05 - (i % 32) * 0.085 + 0.5, u = t / 1.7; if (u < 0) return []; const z = Math.min(1.4, mixN(-8.4, -1.2, u)), st = Math.max(0, (-(z + 3.5)) / 0.4) * 0.2, x = (R() - 0.5) * 2.5 * (1 + Math.max(0, u - 1) * 2); return [(it("jam", { x, y: Math.min(2.8, st) + 0.22 * Math.abs(Math.sin(t * 9 + i)) + 0.08, z, s: 0.5 + R() * 0.25, rot: t * 400 + i * 50 }) as any)(c, q)]; }).flat(); };
const wave = (k: number) => (x: X, c: Ctx) => { const g = go(c.t, 0, 1.4); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); void g; void k; x.restore(); };
const inBath = (a: string, o: any = {}) => you(a, { x: 0, z: 0, y: -0.14, ...o }), BATH: [string, any][] = [["bath", { x: 0, z: 0 }]];
const dark = (a: number) => (x: X) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(8,5,38,${a})`; x.fillRect(0, 0, 1920, 1080); x.restore(); };
const calm = { mood: "grey" } as any;
export default [
  S("And then its winter", "deck half 8", [you("cold")], { h: 1.8, mood: "winter", snow: 0.8 }),
  S("The winter storms", "farr 90 20 7", [], { h: 84, ...ST, sway: 2 }),
  S("Between Iceland", "sea 6 8 6", [art({ x: 0, y: -14.2, z: 0, s: 1 }, (Q, _x, c) => { Q.x.rotate(0.22 * Math.sin(c.T * 1.7)); const ln = (p: [number, number][], w: number, col: string) => { const q = blob(p, false, 1); Q.line(q, INK, w + 0.07); Q.line(q, col, w); }, on = Math.sin(c.T * 6) > 0;
    for (const s of [-1, 1]) { ln([[s * 0.58, 0.5], [s * 0.2, 1.9]], 0.07, "#E5402E"); ln([[s * 0.2, 0.5], [s * 0.1, 1.9]], 0.045, "#B82C24"); } ln([[-0.5, 0.78], [0.5, 0.78]], 0.05, "#FFF1DC"); ln([[-0.38, 1.2], [0.38, 1.2]], 0.05, "#FFF1DC"); ln([[-0.5, 0.78], [0.38, 1.2]], 0.04, "#E5402E"); ln([[-0.36, 1.2], [0.24, 1.66]], 0.04, "#E5402E");
    const pn = blob([[-0.3, 0.86], [-0.24, 1.14], [0.26, 1.14], [0.32, 0.86]], true, 1); ob(Q, pn, "#2F6FB0", -0.3, 0.32, () => { for (const a of [-0.13, 0.02, 0.17]) Q.line(blob([[a - 0.02, 0.84], [a, 1.16]], false, 1), "#9CCBF0", 0.014); Q.line(blob([[-0.3, 1], [0.3, 1]], false, 1), "#9CCBF0", 0.014); }); Q.line(pn, INK, 0.035);
    const hull = blob([[-1.0, 0.44], [-0.92, 0.54], [0.92, 0.54], [1.0, 0.44], [0.84, -0.12], [0.5, -0.3], [-0.5, -0.3], [-0.84, -0.12]], true, 4); ob(Q, hull, "#FFC22E", -1, 1, () => { Q.fill(blob([[-1.1, 0.1], [1.1, 0.1], [1.1, -0.06], [-1.1, -0.06]], true, 1), "#E5402E"); label(Q, "K5", [0, 0.3], 0.26, INK, 0.5); for (const [a, b] of [[-0.66, 0.5], [0.58, 0.5], [0.3, 0.06]]) Q.fill(blob([[a, b], [a + 0.05, b - 0.34], [a + 0.1, b]], true, 4), "rgba(150,72,20,.45)"); for (let k = 0; k < 12; k++) { const a = -0.9 + k * 0.165; Q.fill(blob([[a, -0.12], [a + 0.05, -0.02 + 0.05 * (k % 3)], [a + 0.11, -0.12], [a + 0.05, -0.3]], true, 6), "#4E8A54"); } }); Q.line(hull, INK, 0.05);
    for (const s of [-1, 1]) { const g = new Path2D(); g.arc(s * 0.72, 0.6, 0.09, 0, 7); Q.line(g, INK, 0.1); Q.line(g, "#C9D2E6", 0.045); }
    ln([[-0.26, 1.9], [0.26, 1.9]], 0.09, "#FFF1DC"); ln([[0.2, 1.94], [0.2, 2.5]], 0.03, "#C9D2E6"); ln([[0.06, 2.5], [0.34, 2.5]], 0.03, "#C9D2E6"); for (const a of [0.06, 0.34]) { const g = new Path2D(); g.arc(a, 2.5, 0.06, 0, 7); Q.fill(g, "#E5402E"); Q.line(g, INK, 0.03); }
    if (on) { const g = new Path2D(); g.arc(-0.05, 2.1, 0.95, 0, 7); Q.fill(g, Q.rad([-0.05, 2.1], 0.05, 0.95, [[0, "rgba(255,240,150,.75)"], [1, "rgba(255,240,150,0)"]])); } const l = blob([[-0.2, 1.95], [-0.19, 2.2], [-0.05, 2.33], [0.09, 2.2], [0.1, 1.95]], true, 6); Q.fill(l, on ? "#FFF3A8" : "#FFB03A"); Q.line(l, INK, 0.045); Q.line(blob([[-0.12, 2.02], [-0.11, 2.17]], false, 2), "#FFFFFF", 0.035);
    for (let k = 0; k < 9; k++) { const a = -1.15 + k * 0.28, b = -0.22 + 0.07 * Math.sin(c.T * 5 + k * 1.7), g = blob([[a, b - 0.16], [a + 0.06, b + 0.06], [a + 0.18, b + 0.1], [a + 0.32, b + 0.02], [a + 0.34, b - 0.16]], true, 6); Q.fill(g, "rgba(226,244,252,.92)"); } })], { h: 5.4, dy: -13.6, ...ST, sway: 5, ...real, set: "oceanRough" }),
  S("One day in 2013", "sea 60 10 5", [], { h: 50, dy: -6, ...ST, sway: 3, ...real, set: "oceanRough", over: count((c) => Math.round(mixN(0, 19, go(c.t, 1.4, 2.8))) + " METRES", { y: 300, size: 190 }) }),
  S("Thats a six", "street wide 14 -2", [who(P.STREET[3], "lookup", { x: -1.4 })], { h: 7, dy: 1.7, ...real }),
  S("And that wasnt", "sea 60 -16 5", [], { h: 42, dy: -6, ...ST, ...real, set: "oceanRough" }),
  S("That was the average", "rough half 6", [you("blank")], { h: 1.6, ...ST }),
  S("Ships have a trick", "bridge full 8", [who(CREW[1], "calm", { x: -0.9 }), who(CREW[3], "point", { x: 0.9 })], { h: 2.7, day: null, roll: 0, plate: { off: false } }),
  S("You point the front", "farr 74 50 6", [], { h: 70, ...ST, sway: 2 }),
  S("You havent got", "bridge half -6", [you("shrug")], { h: 1.9, ...IN }),
  S("So on day two", "ball full 8", [you("show:ball=rope", { x: 0 })], { h: 2.7, day: "DAY 288", sway: 2 }),
  S("You tie down the chairs", "ball 1.6 6 5", [tied(-0.55, 0.45, 0.3, 0.42), tied(0.65, 0.45, 0.3, 0.42)], { h: 1.7, dy: -0.1, day: "DAY 288", sway: 2, add: [["chair", { x: -0.55, z: 0 }], ["chair", { x: 0.65, z: 0 }]] }),
  S("You tie down the captain", "cap half -6", [cap({ foot: 1 }), tied(0, 0.95, 0.15, 0.48)], { h: 2.1, dy: 0.25, day: "DAY 288", sway: 2 }),
  S("You tie down the duck", "table 1 4", [it("duckie", { x: 0, y: 0.84, z: 0.35, s: 0.9, text: "faded" }), tied(-0.02, 0.9, 0.4, 0.3, 0.8)], { h: 0.95, dy: 0.72, day: "DAY 288", sway: 2 }),
  S("You forget about", "ball full -14 6", [piano(0, 0)], { h: 3, dy: 0.05, day: "DAY 288", sway: 2, z: [1, 1.12] }),
  S("The first wave", "farr 66 -18 5", [], { h: 60, ...ST, sway: 9 }),
  S("and holds it", "rough half 8", [you("lookup")], { h: 1.9, ...ST, sway: 2, z: [1, 1.1] }),
  S("and lets go", "rough full 6", [you("armup", { y: 0.3, hop: 0.5 })], { h: 3.2, dy: 0.3, ...ST, sway: 12, shake: (c) => thud(c.t - 0.9, 46, 0.9) }),
  S("The pool leaves", "pool wide 6 9", [art({ x: 0, y: 0, z: -4.6, s: 1, box: [-11, 11, -2, 9] }, (Q, _x, c) => { const h = 3.4 * Math.sin(Math.min(1, c.t / 2.2) * Math.PI), d = (i: number) => 0.28 * Math.sin(c.T * 6 + i * 1.9), q = blob([[-7, 0.2 + h * 0.6], [-5.6, 1.4 + h + d(1)], [-2.6, 1.9 + h + d(2)], [0.4, 1.5 + h + d(3)], [3.4, 2.1 + h + d(4)], [6.2, 1.3 + h + d(5)], [7.4, 0.3 + h * 0.6], [4, -0.1 + h * 0.5 + d(6)], [0, -0.3 + h * 0.5], [-4, -0.1 + h * 0.5 + d(7)]], true, 8); Q.fill(q, Q.lin([0, 2 + h], [0, h * 0.4], [[0, "#9FF0F4"], [0.5, "#35C6D6"], [1, "#1B93B8"]])); Q.line(q, INK, 0.11); for (let i = 0; i < 5; i++) Q.line(blob([[-5 + i * 2.3, 1 + h + d(i)], [-4.3 + i * 2.3, 1.2 + h + d(i)], [-3.6 + i * 2.3, 1 + h + d(i)]], false, 5), "#E4FFFF", 0.13); }), you("gasp" as any, { x: 0.2, z: 0 })], { h: 8.5, dy: 1.4, set: "rough", ...ST, rain: 0.8 }),
  S("Nine thousand tiny", "hall full 0 6", [jam], { h: 4.6, dy: 0.9, dz: -2, ...IN, sway: 4 }),
  S("The piano goes", "ball wide 4", [piano(-3.4, 2.7)], { h: 4.4, ...IN }),
  S("It comes back", "ball wide -4", [piano(2.6, -3.4)], { h: 4.2, ...IN }),
  S("Its playing something", "ball full 6", [piano(-0.7, 0.8)], { h: 2.8, ...IN, over: notes }),
  S("Its better than", "ball half -6", [you("cross", { f: { lid: 0.4, mouth: "sad" } })], { h: 1.8, ...IN }),
  S("You get into", "plain full 8", [inBath("up")], { h: 2.4, dy: 0.05, ...IN, add: BATH }),
  S("Its the only thing", "plain 1.3 20 8", [], { h: 1.4, dy: -0.1, ...IN, sway: 3, add: BATH }),
  S("You hold on", "plain half 6", [inBath("push", { yaw: 60 })], { h: 1.5, dy: 0.1, ...IN, add: BATH }),
  S("Susan holds on", "plain half -6", [inBath("shock"), sus({ x: 0.02, y: 1.62, z: 0.1, s: 0.36, arms: "hold" })], { h: 1.6, dy: 0.25, ...IN, add: BATH }),
  S("And it goes on", "farr 80 14 6", [], { h: 74, ...ST, sway: 8, over: (x, c) => { const k = Math.sin(c.T * 9) > 0.93 || (c.t > 1.1 && c.t < 1.2) ? 0.55 : 0; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(230,240,255,${k})`; x.fillRect(0, 0, 1920, 1080); x.restore(); } }),
  S("And about four", "plain half 8", [inBath("blank"), sus({ x: 0.55, y: 0.76, z: 0.2, s: 0.32 })], { h: 1.7, dy: 0.1, ...IN, sway: 3, add: BATH, top: dark(0.3) }),
  S("And the emergency", "corr wide 0 3", [], { h: 3, ...IN, sway: 2, top: (x, c) => { const k = c.word("wakes") > 0 ? (Math.sin(c.T * 31) > -0.2 ? 0.1 : 0.55) : 0.62; dark(k)(x); } }),
  S("Its another beautiful", "plain big 6", [inBath("blank")], { h: 1.3, dy: 0, ...IN, sway: 2, add: BATH, over: (x) => glow(x, 1500, 160, 620, "255,214,130", 0.55) }),
  S("And you start to laugh", "plain big -4", [inBath("laugh")], { h: 1.3, dy: 0, ...IN, sway: 2, add: BATH }),
  S("And you cant", "plain half 6", [inBath("laugh"), sus({ x: 0.55, y: 0.76, z: 0.2, s: 0.32 })], { h: 1.6, dy: 0.1, ...IN, sway: 2, add: BATH }),
  S("And then it isnt", "plain full 4", [inBath("cry"), sus({ x: 0.62, y: 0.76, z: 0.2, s: 0.34 })], { h: 2.3, dy: 0, ...IN, sway: 1, add: BATH, z: [1.12, 1] }),
  S("In the morning", "sea 70 8 5", [], { h: 54, dy: -2, mood: "dusk" }),
  S("Its as flat", "far 80 -16 6", [], { ...FAR, mood: "dusk" }),
  S("The sun comes", "rail full 8 3", [you("calm", { x: -0.5 }), sus({ x: 0.5 })], { h: 2.8 }),
  S("You count whats", "deck half 8", [you("finger")], { h: 1.7 }),
  S("One ship", "far 90 24 8", [], { ...FAR }),
  S("One captain a bit", "cap half 6", [cap({ foot: 1, bend: 0.22 })], { h: 2.1, dy: 0.25 }),
  S("One duck", "table 1 4", [it("duckie", { x: 0, y: 0.84, z: 0.35, s: 0.9, text: "faded" })], { h: 0.95, dy: 0.72 }),
  S("One rat", "deck rat 6 4", [sus({ x: 0, z: 0 })], { h: 0.8 }),
  S("One you", "deck big -4", [you("calm")], { h: 1.25, dy: -0.15, z: [1, 1.1] }),
  S("Three thousand", "office half 6", [who(NIGEL, "read:clipboard")], { h: 1.7, dy: 0.25, day: null, roll: 0, plate: { off: false } }),
  S("No Nigel", "home half -6", [who(P.MRSPOTTS, "cross")], { h: 1.8, dy: 0.15, day: null, roll: 0, plate: { off: false } }),
] as List;
void [wave, calm, Pen];
