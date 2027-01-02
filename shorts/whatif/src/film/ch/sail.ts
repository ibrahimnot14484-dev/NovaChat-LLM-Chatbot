import { S, Y, you, who, sus, cap, it, art, start, now, count, go, mixN, think, pic, blob, INK, Pen, label, P, FAR, type List, type X, type Ctx, type Who } from "../ship/all";
import { chart, put, swim, creep } from "../ship/big";
start(); now({ day: "DAY 357", you: Y.b4, off: true, roll: 3 });
/** the sail of two thousand sheets, hung along the whole ship; k = how much wind is in it */
const SAIL = (k: number): [string, any] => ["sail", { a: [-45, 17.5, 0], b: [45, 19.5, 0], c: [-43, 8.6, k * 0.5], d: [39, 9.6, k * 0.5], k }];
const LAND: [string, any][] = [[-60, 30, 9], [0, 46, 14], [70, 34, 11], [130, 50, 16], [-130, 40, 10]].map(([x, w, h], i) => ["box", { s: [w * 2.2, h, 30], at: [x, -16, -420 - i * 6], col: ["#8FA6C0", "#9DB3CA", "#869DB8"][i % 3], r: 5, mat: "plaster" }] as [string, any]);
const sheet = (x: number, y: number, z: number, s = 1, seams = true) => art({ x, y, z, s, box: [-3, 3, -2, 2] }, (Q) => { const q = blob([[-1.9, 0], [-1, 0.34], [0, 0.4], [1, 0.34], [1.9, 0], [1.6, -0.7], [0, -0.8], [-1.6, -0.7]], true, 7); Q.fill(q, Q.lin([0, 0.4], [0, -0.8], [[0, "#FFFFFF"], [1, "#D5E0F2"]])); Q.line(q); if (seams) for (const a of [-1, 0, 1]) { const l = blob([[a * 0.9, 0.36], [a * 1.0, -0.2], [a * 0.95, -0.76]], false, 6); Q.line(l, "#8EA2C6", 0.03); } });
const P2 = (w: string, where: string, who: Who[], o: any = {}) => S(w, where, who, o);
const line = (o: any) => (x: X, c: Ctx) => chart(x, c, { you: 0.9, line: 1, ship: true, zoom: 1.7, home: true, ...o });
const sums = (Q: Pen) => { const q = new Path2D(); q.roundRect(-0.6, 0, 1.2, 1, 0.03); Q.fill(q, "#FFF6E2"); Q.line(q); for (let i = 1; i < 5; i++) { Q.line(blob([[-0.6 + i * 0.24, 0.02], [-0.6 + i * 0.24, 0.98]], false, 1), "#F2B8A8", 0.014); Q.line(blob([[-0.58, i * 0.2], [0.58, i * 0.2]], false, 1), "#F2B8A8", 0.014); } label(Q, "WIND x TIDE", [0, 0.8], 0.13, INK, 0.8); label(Q, "- HARBOUR", [0, 0.58], 0.13, INK, 0.8); label(Q, "= ROCKS", [0, 0.26], 0.22, "#D8382A", 0.8); };
/** a diagram from above: two degrees make two kilometres */
const turn = (k: (c: Ctx) => number, text = true) => (x: X, c: Ctx) => { const a = k(c); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createLinearGradient(0, 0, 1920, 0); g.addColorStop(0, "#2AA0C8"); g.addColorStop(1, "#56C0DA"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); x.lineCap = "round"; x.strokeStyle = "rgba(255,255,255,.3)"; x.lineWidth = 7; for (let i = 0; i < 40; i++) { const px = ((i * 379) % 1900) + 8 * Math.sin(c.T + i), py = (i * 223) % 1080; x.beginPath(); x.moveTo(px - 26, py); x.quadraticCurveTo(px, py - 12, px + 26, py); x.stroke(); } for (const [y, al] of [[660, 1], [mixN(660, 330, a), a]] as const) { if (al <= 0) continue; x.globalAlpha = al; x.setLineDash([38, 30]); for (const [col, w] of [[INK, 24], [y === 660 ? "#FFFFFF" : "#FFC93A", 13]] as const) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(330, 660); x.lineTo(1560, y); x.stroke(); } x.setLineDash([]); } x.globalAlpha = 1; x.restore(); for (let i = 0; i < 5; i++) put(x, 1640 + (i % 2) * 110, 560 + i * 62, 95, (Q) => { const q = blob([[-0.6, -0.3], [-0.4, 0.4], [0.1, 0.62], [0.5, 0.2], [0.66, -0.3]], true, 2); Q.fill(q, "#7C7896"); Q.line(q, INK, 0.07); }); put(x, 1690, 290, 130, (Q) => { const q = blob([[-0.7, -0.3], [-0.5, 0.3], [0.9, 0.3], [0.9, -0.3]], true, 2); Q.fill(q, "#FFE2A0"); Q.line(q, INK, 0.06); }); put(x, 300, 650, 190, (Q) => { const q = blob([[-0.9, -0.22], [-0.9, 0.22], [0.5, 0.22], [0.95, 0], [0.5, -0.22]], true, 4); Q.fill(q, "#FFF8EA"); Q.line(q, INK, 0.05); const f = new Path2D(); f.arc(-0.4, 0, 0.12, 0, 7); Q.fill(f, "#E5402E"); Q.line(f, INK, 0.04); }, { rot: -14 * a }); if (text && a > 0.05) count(() => "2°", { x: 800, y: 420, size: 170 })(x, c); };
const flat = (w: string, f: (x: X, c: Ctx) => void, o: any = {}) => S(w, "far wide", [], { flat: creep(f), ...o });
const SEW = { h: 1.8, dy: 0.05 };
export default [
  S("Day three hundred and fifty seven", "deck half 8", [you("calm")], { h: 1.7 }),
  S("You smell", "deck big -6", [you("sideL")], { h: 1.3 }),
  S("Its not the door", "deck half 6", [you("huh")], { h: 1.6 }),
  S("Its nice", "deck big 4", [you("happy")], { h: 1.25 }),
  S("Its grass", "deck half -8", [you("happy")], { h: 1.8, over: think(1450, 300, 200, (Q) => { for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15, h = 0.5 + 0.3 * ((i * 0.618) % 1), q = blob([[x - 0.07, -0.45], [x + 0.06 * (i % 3 - 1), h - 0.3], [x + 0.07, -0.45]], true, 4); Q.fill(q, i % 2 ? "#4FAE3E" : "#74C94E"); Q.line(q, INK, 0.03); } }, { tail: [1170, 430] }) }),
  S("Then theres a seagull", "rail full 8 3", [you("lookup", { x: -0.6 })], { h: 3, dy: 0.3, over: (x, c) => swim(x, c, "gull", 1250 + 120 * Math.sin(c.T * 0.8), 330 + 20 * Math.sin(c.T * 2), 150) }),
  S("Then theres a crisp", "deck 1.2 6 6", [it("crisps", { x: 0, y: 0.18, z: 0.2, s: 1 })], { h: 1.3, dy: -0.25 }),
  S("And then theres a thin", "rail 40 0 2", [], { h: 30, dy: -6, dz: -60, add: LAND, mood: "grey", z: [1, 1.15] }),
  S("Land", "rail half 6", [you("shock")], { h: 1.6 }),
  S("You look at the captain", "rail full 8 3", [you("sideL", { x: -0.8 }), cap({ x: 0.8, foot: 1, bend: 0.12 })], { h: 2.5, dy: 0.05 }),
  S("The captain looks", "rail half -6 3", [cap({ x: 0, foot: 1, bend: 0.12 })], { h: 1.9, dy: 0.35 }),
  S("Hes facing", "rail half 6 3", [you("blank")], { h: 1.6 }),
  S("Then you look at the map", "bridge half 8", [you("read:map")], { h: 1.8 }),
  S("And you do some", "table half -6", [you("down", { x: -0.3, z: -0.35 }), art({ x: 0.35, y: 0.86, z: 0.35, s: 0.55 }, sums)], { h: 1.7, dy: 0.1 }),
  S("You dont like them", "table 1 2 4", [art({ x: 0, y: 0.86, z: 0.35, s: 0.95 }, sums)], { h: 1.2, dy: 0.8, z: [1, 1.12] }),
  flat("Because in front", (x, c) => turn(() => 0)(x, c)),
  S("And the wind", "rail half -8 3", [you("finger")], { h: 1.8 }),
  flat("Youre going to miss", (x, c) => turn(() => 0)(x, c), { z: [1, 1.1] }),
  S("You need to turn", "bridge half 6", [you("pointup")], { h: 1.8 }),
  S("Only a little", "bridge big -4", [you("calm")], { h: 1.3 }),
  S("But a little", "bridge half -8", [you("finger")], { h: 1.7 }),
  flat("If you turn a ship", turn((c) => 0.14 * go(c.t, 0.6, 1.6))),
  flat("then sixty", turn((c) => mixN(0.14, 0.7, c.u))),
  flat("youre two kilometres", turn((c) => mixN(0.7, 1, go(c.t, 0, 1)))),
  S("Two degrees", "bridge big 6", [you("show:clipboard")], { h: 1.4 }),
  S("Thats all you", "bridge half 4", [you("hips")], { h: 1.8 }),
  S("You havent got an", "hold full 8", [you("shrug")], { h: 2.8, mood: "night" }),
  S("Whatve you got", "corr half 4", [you("think")], { h: 1.7 }),
  S("Youve got a thousand", "corr wide 0 3", [you("open", { z: -1 })], { h: 3, over: count((c) => Math.round(mixN(1, 1000, go(c.t, 0.5, 1.8))).toLocaleString("en-GB"), { y: 210 }) }),
  S("Youve got two thousand", "cabin full 8", [you("show:sheet", { x: 0 })], { h: 2.5, over: count((c) => Math.round(mixN(1, 2000, go(c.t, 0.5, 2))).toLocaleString("en-GB"), { x: 1450, y: 250 }) }),
  S("You sew for two", "ball full 8", [you("sit", { x: 0, z: -0.3, p: { armR: { to: [-0.34, 1.2], bend: -1, hand: "grip", front: true, hold: { name: "needle" } } } }), sheet(0, 0.62, 0.35, 0.9)], { ...SEW, h: 2.5, add: [["chair", { x: 0, z: -0.64 }]] }),
  S("You sew with curtain", "ball half -6", [you("show:needle", { x: 0 }), sheet(0, 0.72, 0.35, 0.8)], SEW),
  S("You sew with fishing", "ball half 6", [you("show:needle", { x: 0, f: { lid: 0.5, mouth: "line" } }), sheet(0, 0.72, 0.35, 0.8)], { ...SEW, h: 1.6, mood: "night" }),
  S("Susan runs through", "ball 1.3 4 4", [sheet(0, 0.62, 0, 1), (c, q) => { const u = (c.t * 0.55) % 2, r = u < 1; return (sus({ x: r ? -1.5 + u * 3 : 1.5 - (u - 1) * 3, y: 0.78 + 0.28 * Math.abs(Math.sin(c.t * 7)), z: Math.sin(c.t * 7) > -0.3 ? 0.1 : -0.1, s: 0.42, kind: "run", flip: !r }) as any)(c, q); }], { h: 1.8, dy: 0.1 }),
  S("Shes the fastest", "ball rat 6", [sheet(0, 0.1, 0.1, 0.5), sus({ x: 0, y: 0.1, z: 0, s: 0.52, hold: "needle" })], { h: 0.95, dy: 0.06 }),
  S("You hang it from", "far 46 14 6", [], { h: 30, dx: -46, dy: 11, fov: 40, add: [SAIL(0)] }),
  S("to the water", "far 46 -10 6", [], { h: 30, dx: -24, dy: 9, fov: 40, add: [SAIL(0)] }),
  S("to the mast", "far 46 -18 6", [], { h: 30, dx: 34, dy: 12, fov: 40, add: [SAIL(0)] }),
  S("Its the worst", "far 84 18 6", [], { ...FAR, h: 80, dy: 4, add: [SAIL(0)], z: [1, 1.08] }),
  S("Its got a monogram", "ball 1 4 4", [sheet(0, 0.9, 0, 0.8, false), art({ x: 0, y: 0.72, z: 0.05, s: 1 }, (Q) => label(Q, "J D", [0, 0], 0.42, "#B5241E", 0.9))], { h: 1.3, dy: 0.25 }),
  S("And theres no wind", "deck full 8 -4", [you("lookup")], { h: 3.2, dy: 0.5, add: [SAIL(0)] }),
  S("And you wait", "deck half -6", [you("calm"), sus({ x: 0.7, z: 0.1, s: 0.42 })], { h: 2.2, dy: -0.15 }),
  S("And a corner", "far 40 10 5", [], { h: 24, dx: 30, dy: 11, fov: 40, add: [SAIL(4)], sway: 0.6 }),
  S("And the whole thing goes", "deck half 6", [you("huh")], { h: 1.6 }),
  S("whoomph", "far 84 22 6", [], { ...FAR, h: 80, dy: 4, add: [SAIL(16)], z: [1.12, 1], shake: (c) => 14 * Math.exp(-4 * c.t) * Math.sin(c.T * 50) }),
  S("And forty thousand", "far 90 -24 9", [], { ...FAR, h: 84, dy: 3, add: [SAIL(16)] }),
  S("very", "deck half 8 -3", [you("calm")], { h: 1.7 }),
  S("very", "deck rat 6", [sus({ x: 0, z: 0 })], { h: 0.8 }),
  S("slowly", "rail half -6 3", [cap({ x: 0, foot: 1, bend: 0.12 })], { h: 1.9, dy: 0.35 }),
  S("turns", "far 96 34 12", [], { ...FAR, h: 92, dy: 2, add: [SAIL(16)], pan: [[-70, 0], [70, 0]] as any, z: [1.08, 1.1] }),
] as List;
void [who, pic, P, line, P2];
