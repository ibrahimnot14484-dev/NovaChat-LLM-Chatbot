import { S, Y, you, it, art, start, now, count, think, pic, go, mixN, say, both, INK, blob, Pen, puff, FAR, type List, type X, type Ctx } from "../ship/all";
import { under } from "../ship/big";
start(); now({ day: "DAY 16", off: true });
const num = (a: number, b: number, t: number, o: any = {}) => count((c) => Math.round(mixN(a, b, go(c.t, 0.1, t))).toLocaleString("en-GB"), o);
const arrow = (x: X, px: number, py: number, dir: number, s: number, col = "#FFC93A") => { x.save(); x.translate(px, py); x.rotate(dir); x.scale(s, s); x.beginPath(); x.moveTo(-60, -18); x.lineTo(10, -18); x.lineTo(10, -46); x.lineTo(72, 0); x.lineTo(10, 46); x.lineTo(10, 18); x.lineTo(-60, 18); x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 9; x.lineJoin = "round"; x.strokeStyle = INK; x.stroke(); x.restore(); };
const drops = (P0: Pen, a: number, b: number) => { const q = (x: number, y: number, s: number, col: string) => { const d = blob([[x, y + 0.34 * s], [x + 0.2 * s, y], [x, y - 0.18 * s], [x - 0.2 * s, y]], true, 1); P0.fill(d, col); P0.line(d, INK, 0.025); }; for (let i = 0; i < a; i++) q(-0.42, 0.34 - i * 0.42, 0.9, "#58C4EE"); for (let i = 0; i < b; i++) q(0.3 + (i % 2) * 0.3, 0.4 - Math.floor(i / 2) * 0.42, 0.9, "#F2D24A"); };
const whoosh = (x: X, c: Ctx) => { x.save(); x.lineCap = "round"; for (let i = 0; i < 12; i++) { const u = (c.T * 1.6 + i / 12) % 1, a = (i / 12) * 6.28, r = 520 * (1 - u) + 60, px = 960 + Math.cos(a + u * 3) * r, py = 660 + Math.sin(a + u * 3) * r * 0.5; x.globalAlpha = Math.sin(u * 3.14); x.strokeStyle = "#FFFFFF"; x.lineWidth = 14; x.beginPath(); x.moveTo(px, py); x.lineTo(960 + Math.cos(a + u * 3 + 0.25) * (r - 70), 660 + Math.sin(a + u * 3 + 0.25) * (r - 70) * 0.5); x.stroke(); } x.restore(); };
const sign = (n: number): any => it("page", { x: 0.62, y: 1.25, z: -0.5, s: 0.55, text: String(n) });
const loo = (n: number, act: string, az: number) => S(["Toilet one", "Toilet two", "Toilet three"][n - 1], `loo half ${az}`, [you(act, { x: -0.35, z: 0.2 })], { h: 2, dy: 0, day: `DAY ${15 + n}`, over: (x, c) => say(x, "No. " + n, 1420, 300, 150 * (1 + 0.2 * (1 - go(c.t, 0, 0.15))), {}) });
const bed = (w: string, d: number, o: any = {}) => S(w, `bed ${o.size ?? "half"} ${o.az ?? 0} ${o.el ?? 10}`, [you(o.act ?? "sleep", { z: 0.05, ...(o.w ?? {}) }), ...(o.more ?? [])], { h: o.h ?? 1.7, dy: 0.05, day: `DAY ${d}`, mood: o.mood, over: o.over });
export default [
  S("Second water", "deck half 8", [you("read:page=2. WATER")]),
  S("Youre floating", "far 120 -24 6", [], { h: 130, dy: 10, z: [1, 0.9] }),
  S("And you cant", "rail half 6 4", [you("sad")], { h: 1.7 }),
  S("Sea waters so", "rail half -6 3", [you("tea", { x: -0.45 })], { h: 1.7, over: think(1380, 380, 260, (P0) => drops(P0, 1, 4), { from: 1.2, tail: [1080, 560] }) }),
  S("than it got", "rail half -6 3", [you("sideL", { x: -0.45 })], { h: 1.7, over: think(1380, 380, 260, (P0) => drops(P0, 1, 4), { from: 0, tail: [1080, 560] }) }),
  S("So the more", "rail face 4", [you("tea", { f: { lid: 0.5, mouth: "open" } })], { h: 1.2 }),
  S("But the ships", "gen wide 12 5", [you("point", { x: 1.4, z: 0.3 })], { h: 3.8, dx: 1.6 }),
  S("Theres three", "far 60 0", [], { flat: (x, c) => under(x, c, { hull: true, life: 0.05 }), over: num(0, 300, 2.2, { y: 860, size: 170 }) }),
  S("Thats enough", "hold half 8", [you("happy")], { h: 1.6, over: num(1, 300, 2.6, { x: 1500, y: 280 }) }),
  S("Its at the bottom", "far 50 -6 2", [], { h: 46, dx: 20, dy: -2, over: (x, c) => arrow(x, 960, 900 + 24 * Math.sin(c.T * 6), 1.57, 1.8) }),
  S("Youre at the top", "far 50 -6 2", [], { h: 46, dx: 20, dy: 2, over: (x, c) => arrow(x, 1180, 190 + 24 * Math.sin(c.T * 6), 1.57, 1.8) }),
  S("The lifts", "hall half 8 3", [you("press", { x: -4.3, z: -5.2, yaw: 16 })], { h: 2, dx: -4.2, dz: -5 }),
  S("Twelve floors", "hall wide 4 10", [you("down", { x: 0, z: 0.6, yaw: 176 })], { h: 5.6, dy: 0.5, over: count(() => "12", { x: 1560, y: 260 }) }),
  S("Two buckets", "hall full 6", [you("blank"), it("bucket", { x: -0.72, y: 0.42, z: 0.15, s: 0.8 }), it("bucket", { x: 0.72, y: 0.42, z: 0.15, s: 0.8 })], { h: 2.7, dy: 0.05 }),
  S("By April", "hall full 4 8", [you("walk", { x: -1.4, v: 0.7, z: 0.2 }), it("bucket", { x: -0.72, y: 0.5, z: 0.5, s: 0.7, v: 0.7 })], { h: 2.8, you: Y.b1, day: "DAY 90", shake: (c) => 4 * Math.sin(c.T * 8) }),
  S("Third", "loo half 8", [you("read:page=3.", { x: -0.3, z: 0.2 })], { h: 1.6 }),
  S("We need to talk", "loo full 0 6", [you("sideL", { x: -0.6, z: 0.2, yaw: 20 })], { h: 2.4, z: [1, 1.1] }),
  S("On a ship", "loo 1.3 4 14", [], { h: 1.4, dy: 0, dz: -0.6 }),
  S("They suck", "loo 1 0 20", [], { h: 1.2, dy: 0, dz: -0.6, over: whoosh, shake: (c) => 8 * Math.sin(c.T * 55) }),
  S("Theres a big", "loo half -6", [you("shock", { x: -0.45, z: 0.2 })], { h: 1.9, over: whoosh, shake: (c) => (c.word("whoosh") > 0 ? 10 * Math.sin(c.T * 60) : 0) }),
  S("And the pumps", "gen half 4", [you("down", { x: 1.1 })], { dx: 1.1, h: 1.6 }),
  S("So every toilet", "corr wide 0 4", [you("calm", { z: 0.6, yaw: 172 })], { h: 3.0, over: count((c) => (c.word("once") > 0 ? "x 1" : ""), { y: 260, size: 220 }) }),
  S("You think about", "loo half 6", [you("think", { x: -0.3, z: 0.2 })], { h: 1.5 }),
  S("Youve got a thousand", "corr full 0 3", [], { h: 2.6, z: [1, 1.14], over: num(0, 1000, 1.6, { y: 240 }) }),
  S("Every bedrooms", "loo half 0 8", [], { h: 2.1, dy: -0.05, over: num(0, 1000, 1.6, { y: 210 }) }),
  S("You only need", "corr half 6", [you("read:card=1000|- 350", { z: 0.6 })], { dz: 0.6, h: 1.5 }),
  S("Right", "corr face 4", [you("blank", { z: 0.6, on: { right: "happy" } })], { dz: 0.6, h: 1.1 }),
  S("And you get", "corr half -4", [you("show:pen", { z: 0.6 })], { dz: 0.6, h: 1.5 }),
  loo(1, "up", 6), loo(2, "calm", -6), loo(3, "blank", 10),
  bed("You do the same", 17, { act: "happy", h: 1.8 }),
  bed("You sleep", 18, { mood: "night", h: 2.2, el: 14, size: "full", w: { }, over: undefined }),
  S("You never wash", "cabin half 8", [you("show:sheet")], { h: 1.9, day: "DAY 19" }),
  S("You never make", "cabin full -8", [you("cross", { x: 0.2 })], { h: 2.4, day: "DAY 20" }),
  S("And theres", "bed 0.9 0 20", [it("choc", { x: -0.05, y: 0.8, z: -0.95, s: 0.55 })], { h: 1.0, dy: 0.35, dz: -0.9, day: "DAY 21" }),
  S("One thousand", "table full 6 12", [you("open", { z: -0.35 }), ...Array.from({ length: 21 }, (_, i) => it("choc", { x: -0.6 + (i % 7) * 0.2, y: 0.84, z: 0.18 + Math.floor(i / 7) * 0.2, s: 0.26 }))], { h: 2, dy: 0.05, day: "DAY 22", over: num(0, 1000, 1.4, { y: 170, size: 150 }) }),
  S("You eat every", "table big 4", [you("eat:choc", { z: -0.35 })], { h: 1.15, dy: -0.2, day: "DAY 22" }),
  S("You dont think", "table half -6", [you("calm", { z: -0.35, f: { lid: 0.55, mouth: "smirk" } }), ...[0, 1, 2, 3, 4].map((i) => it("choc", { x: -0.6 + i * 0.3, y: 0.84, z: 0.4, s: 0.3 }))], { h: 1.6, dy: 0.1, day: "DAY 22" }),
  S("Remember the chocolates", "table 0.9 0 8", [it("choc", { y: 0.84, z: 0.3, s: 0.9 })], { h: 0.9, dy: 0.55, day: "DAY 22", z: [1, 1.18] }),
] as List;
void [pic, both, puff, FAR, sign, art];
