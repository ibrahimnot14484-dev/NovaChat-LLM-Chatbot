import { S, Y, you, sus, cap, it, art, start, now, count, go, mixN, INK, blob, say, P, puff, splash, FAR, type List, type X, type Ctx } from "../ship/all";
import { chart, under } from "../ship/big";
start(); now({ day: "DAY 61", you: Y.cold, off: true });
const berg = (x: number, z: number, s = 1, o: any = {}): [string, any] => ["iceberg", { at: [x, -15, z], s, ...o }];
const near: any = { add: [berg(20, 40, 1.1)] };
const tag = (w: string, label: string, x0: number, y0: number, sz = 130) => (x: X, c: Ctx) => { if (c.word(w) > 0) say(x, label, x0, y0, sz); };
const half = (lo: boolean) => (x: X, c: Ctx) => { under(x, c, { life: 1 }); const k = lo ? go(c.t, 0, 0.9) : 0; x.save(); x.translate(0, -140 * k); const g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, "#8CCBF6"); g.addColorStop(1, "#DDF2FF"); x.fillStyle = g; x.fillRect(0, -200, 1920, 460); x.beginPath(); x.moveTo(0, 262); for (let i = 0; i <= 48; i++) x.lineTo(i * 40, 262 + 9 * Math.sin(i * 0.9 + c.T * 2)); x.strokeStyle = "#FFFFFF"; x.lineWidth = 12; x.stroke(); const pt = (p: [number, number][], a: string, b: string) => { const q = blob(p, true, 1), l = x.createLinearGradient(520, 0, 1400, 0); l.addColorStop(0, a); l.addColorStop(1, b); x.fillStyle = l; x.fill(q); x.lineWidth = 11; x.strokeStyle = INK; x.lineJoin = "round"; x.stroke(q); }; pt([[700, 262], [770, 130], [880, 60], [980, 110], [1080, 90], [1200, 262]], "#FFFFFF", "#BFDDF6"); x.globalAlpha = 0.95; pt([[640, 262], [1260, 262], [1400, 480], [1330, 760], [1090, 1010], [900, 1060], [700, 900], [540, 640], [530, 430]], "#A9E2F4", "#5AA6DA"); x.globalAlpha = 1; x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 8; for (const [a, b, d, e] of [[760, 330, 680, 620], [960, 330, 1000, 820], [1180, 380, 1180, 640]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); } x.restore(); };
const V = S;
// down at the side of the ship, on a little door with a step
const SIDE: any = { add: [["box", { s: [3, 0.14, 2], at: [10, -12.2, 13.6], col: "#C98A4E", mat: "planks", r: 0.03 }], berg(14, 19.6, 0.75)] };
const side = (w: string, size: number, az: number, act: string, o: any = {}, q: any = {}) => S(w, `rail ${size} ${az} ${q.el ?? 4}`, [you(act, { x: 1.9, y: -12.05, z: -1.8, ...o })], { h: size, dx: q.dx ?? 1.2, dy: q.dy ?? -12.5 + size * 0.05 + 0.25, dz: -1.8, ...SIDE, ...q });
export default [
  V("Day sixty one", "far 90 -24 7", [], { h: 80, mood: "winter" }),
  V("Its got cold", "deck half 8", [you("cold")], { h: 1.8, mood: "winter" }),
  V("Youre wearing", "deck full -4", [you("open")], { h: 2.8, mood: "winter" }),
  V("Susans got", "deck rat 4 4", [sus({ x: 0, z: 0, sock: true })], { h: 0.85, mood: "winter" }),
  V("And this morning", "deck half -8", [you("tea", { on: { somebody: "sideL", parking: "side" } })], { h: 1.7, mood: "winter" }),
  V("Its an iceberg", "far 100 -40 6", [], { h: 80, dx: 20, dz: 30, mood: "winter", add: [berg(34, 62, 1.5)], z: [1, 1.12] }),
  V("Off this part", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.14, line: 0, home: false, zoom: 1.5 }); if (c.word("iceberg") > 0) say(x, "ICEBERG ALLEY", 1000, 300, 110); } }),
  V("Every spring", "sea 90 10 8", [], { h: 70, dy: -6, mood: "winter", add: [berg(-30, -20, 1.1), berg(24, -50, 1.5, { ry: 1 }), berg(40, 8, 0.7, { ry: 2 }), berg(-60, -80, 1.4, { ry: 3 })], pan: [[90, 0], [-90, 0]], z: [1.06, 1.06] }),
  V("And theres a thing", "deck half 8", [you("pointup")], { h: 1.8, mood: "winter" }),
  V("Most of its", "far wide", [], { flat: half(false) }),
  V("About nine", "far wide", [], { flat: half(true), over: tag("nine", "9 / 10", 1620, 600, 150) }),
  V("So this is the bit thats", "sea 44 10 6", [], { h: 34, dy: -8, mood: "winter", add: [berg(0, 0, 1.5)] }),
  V("And this is the bit that", "far wide", [], { flat: half(true), z: [1, 1.1] }),
  V("Theres nobody", "bridge wide 4 4", [], { h: 3.4 }),
  V("Theres nothing", "bridge half -6", [you("shrug", { x: -0.2 })], { h: 1.8 }),
  V("You do the only", "deck half 6", [you("think")], { h: 1.7, mood: "winter" }),
  side("You go down", 5, 12, "walk", { x: 0.6, v: 0.5 }, { mood: "winter" }),
  side("you put your foot", 2.4, 8, "footout", {}, { mood: "winter", dx: 2.2 }),
  side("and you push", 2.6, -4, "footout", { f: { lid: 0.9, mouth: "teeth", browL: { h: -0.02, r: -16 }, browR: { h: -0.02, r: -16 } } }, { mood: "winter", dx: 2.3, shake: (c: Ctx) => 5 * Math.sin(c.T * 46) }),
  V("The ship weighs", "far 110 -20 6", [], { h: 100, dy: 12, mood: "winter", add: near.add, over: count(() => "40,000 T", { y: 190, size: 150 }) }),
  V("The iceberg weighs", "sea 44 -8 5", [], { h: 36, dy: -7, mood: "winter", add: [berg(0, 0, 1.5)], over: count(() => "1,000,000 T", { y: 190, size: 150 }) }),
  V("You weigh", "deck full 6", [you("huh", { x: -0.7 }), art({ x: 0.95, y: 0, z: 0, s: 0.95, shadow: true }, (P0) => { const q = new Path2D(); q.roundRect(-0.5, 0, 1, 1.15, 0.07); P0.fill(q, P0.lin([-0.5, 0], [0.5, 0], [[0, "#FFFFFF"], [1, "#C9D0EA"]])); P0.line(q, INK, 0.03); const r = new Path2D(); r.arc(0, 0.5, 0.33, 0, 7); P0.fill(r, "#8A96B8"); P0.line(r, INK, 0.03); const r2 = new Path2D(); r2.arc(0, 0.5, 0.23, 0, 7); P0.fill(r2, "#5FB4DC"); P0.line(r2, INK, 0.025); const b = new Path2D(); b.roundRect(-0.42, 0.95, 0.4, 0.1, 0.02); P0.fill(b, "#3FB8AF"); P0.line(b, INK, 0.02); })], { h: 2.5, mood: "winter" }),
  side("You push anyway", 5.5, 6, "footout", { f: { lid: 0.9, mouth: "teeth" } }, { mood: "winter", dx: 2.4, shake: (c: Ctx) => 3 * Math.sin(c.T * 46) }),
  V("It goes past", "far 90 -16 24", [], { h: 74, dx: 14, dz: 10, mood: "winter", add: [berg(26, 30, 1.3)], pan: [[-70, 0], [70, 0]], z: [1.05, 1.05], over: tag("metre", "1 M", 1500, 280, 170) }),
  V("Youre welcome", "hall half 8", [you("hips", { x: -0.6, yaw: 24 }), cap({ x: 0.8, z: -0.1, foot: 1 })], { h: 2, dy: 0.15 }),
  V("And as it goes", "pool wide -8 9", [you("lookup", { x: -2.2 }), lumpA(0, 6.5, -2.4)], { h: 8, dy: 1, mood: "winter" }),
  V("and lands", "pool wide 4 9", [], { h: 6, mood: "winter", add: [["iceberg", { at: [0, -0.4, 0.5], s: 0.11 }]], shake: (c) => 16 * Math.exp(-5 * c.t) * Math.sin(c.T * 60), over: (x, c) => splash(x, c.v, [0, 0, 1.2], c.t, 2.6) }),
  V("Now youve got", "pool half 6", [you("happy")], { h: 1.8, mood: "winter", add: [["iceberg", { at: [1, -0.4, 0.5], s: 0.11 }]] }),
  V("And this isnt", "table 1.1 6 6", [cube(0, 0.86, 0.35, 0.9)], { h: 1.1, dy: 0.62 }),
  V("It fell as snow", "far wide", [], { flat: (x, c) => past(x, c, false), day: "10,000 YEARS AGO" }),
  V("There were still", "far wide", [], { flat: (x, c) => past(x, c, true), day: "10,000 YEARS AGO" }),
  V("Its the cleanest", "table 1 -4 6", [cube(0, 0.86, 0.35, 0.95)], { h: 1, dy: 0.62, z: [1, 1.12] }),
  V("You have it in", "table half 6", [you("show:cocktail", { z: -0.35 })], { h: 1.6, dy: 0.1 }),
  V("Cheers", "deck full 8", [you("sithold:cocktail", { x: -0.75 }), sus({ x: 0.75, y: 0.5, z: 0.05, s: 0.5, hold: "cocktail", sock: true })], { h: 2.5, mood: "dusk", add: [["chair", { x: 12.75, z: 0.16 }], ["chair", { x: 14.25, z: 0.36 }]] }),
  V("Susan doesnt", "deck rat 6 4", [sus({ x: 0.75, y: 0.5, z: 0.05, s: 0.55, hold: "cocktail", sock: true })], { h: 0.9, dx: 0.75, dy: 0.5, mood: "dusk", add: [["chair", { x: 14.25, z: 0.36 }]] }),
  V("But shes in", "deck wide 4 6", [you("sithold:cocktail", { x: -0.75 }), sus({ x: 0.75, y: 0.5, z: 0.05, s: 0.5, hold: "cocktail", sock: true })], { h: 4.6, mood: "dusk", add: [["chair", { x: 12.75, z: 0.16 }], ["chair", { x: 14.25, z: 0.36 }]], z: [1.12, 1] }),
] as List;
function lumpA(x: number, y: number, z: number) { return art({ x, y, z, s: 1.4, vy: -2.2, rot: 30 }, (P0) => cubeDraw(P0, 1)); }
function cube(x: number, y: number, z: number, s: number) { return art({ x, y, z, s }, (P0) => cubeDraw(P0, 0.36)); }
function cubeDraw(P0: any, r: number) { const q = blob([[-r, 0.05 * r], [-r * 0.9, r * 1.4], [-r * 0.1, r * 1.8], [r * 0.9, r * 1.35], [r, 0.1 * r], [0.1 * r, -0.15 * r]], true, 1); P0.fill(q, P0.lin([-r, 0], [r, 0], [[0, "#FFFFFF"], [0.6, "#BFE8FA"], [1, "#7FBCE4"]])); P0.line(q, INK, 0.03); P0.line(new Path2D(`M ${-r * 0.9} ${r * 1.4} L ${r * 0.05} ${r * 1.05} L ${r * 0.9} ${r * 1.35} M ${r * 0.05} ${r * 1.05} L ${r * 0.1} ${-r * 0.1}`), "#FFFFFF", 0.04); }
function past(x: X, c: Ctx, m: boolean) { const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#8FB6E8"); g.addColorStop(1, "#E6F0FC"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); const hill = (p: [number, number][], col: string) => { const q = blob(p, true, 1); x.fillStyle = col; x.fill(q); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(q); }; hill([[-100, 1200], [-60, 700], [260, 520], [620, 640], [980, 480], [1400, 630], [1760, 500], [2040, 680], [2040, 1200]], "#C4D8F4"); hill([[-100, 1200], [-100, 860], [420, 780], [1000, 850], [1500, 770], [2040, 860], [2040, 1200]], "#FFFFFF"); if (m) for (const [a, b, s] of [[560, 880, 1], [1240, 930, 1.45]] as [number, number, number][]) { const u = c.t * 24, st = Math.sin(c.T * 4) * 10; x.save(); x.translate(a + u, b); x.scale(s, s); x.lineWidth = 9; x.lineJoin = "round"; x.strokeStyle = INK; x.fillStyle = "#6A3E22"; for (const [l, d] of [[-95, st], [-45, -st], [55, st], [100, -st]]) { x.beginPath(); x.roundRect(l + d - 22, -110, 44, 112, 14); x.fill(); x.stroke(); } const q = blob([[-150, -100], [-160, -210], [-60, -290], [60, -280], [130, -330], [215, -300], [235, -210], [190, -130], [60, -80], [-60, -76]], true, 1); x.fillStyle = "#8A5430"; x.fill(q); x.stroke(q); x.lineWidth = 6; x.strokeStyle = "#5A3218"; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-130 + i * 32, -130); x.lineTo(-136 + i * 32, -84 - (i % 2) * 12); x.stroke(); } x.lineWidth = 32; x.lineCap = "round"; x.strokeStyle = INK; const tr = () => { x.beginPath(); x.moveTo(214, -220); x.quadraticCurveTo(290, -150, 250, -60 + st); x.stroke(); }; tr(); x.lineWidth = 20; x.strokeStyle = "#8A5430"; tr(); x.lineWidth = 24; x.strokeStyle = INK; const tk = () => { x.beginPath(); x.moveTo(200, -180); x.quadraticCurveTo(270, -90, 330, -170); x.stroke(); }; tk(); x.lineWidth = 12; x.strokeStyle = "#FFF3D8"; tk(); x.fillStyle = INK; x.beginPath(); x.arc(178, -250, 11, 0, 7); x.fill(); x.restore(); } x.fillStyle = "#FFFFFF"; for (let i = 0; i < 90; i++) { const px = (i * 617 + 40 * Math.sin(c.T + i) + 1920) % 1920, py = ((i * 283 + c.T * (90 + (i % 5) * 30)) % 1140) - 30; x.beginPath(); x.arc(px, py, 5 + (i % 4) * 2.4, 0, 7); x.fill(); } }
void [mixN, P, puff, FAR, it];
