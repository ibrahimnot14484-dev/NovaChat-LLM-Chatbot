import { S, who, it, art, start, now, count, think, pic, go, mixN, you, both, label, INK, KIDS, CASTAWAY, CAPT, drawProp, blob, oval, say, type List, type X, type Ctx } from "../ship/all";
import { chart, boat, swim } from "../ship/big"; import { ob } from "../things"; void CAPT;
start(); now({ day: "DAY 3" });
const tag = (s: string, px: number, py: number, t = 0.1) => (x: X, c: Ctx) => { if (c.t > t) say(x, s, px, py, 78 * (1 + 0.2 * (1 - go(c.t, t, t + 0.2))), {}); };
const real = { day: "TRUE STORY" };
const raft = (act: string, o: any = {}) => [who(CASTAWAY, act, { x: 0.1, y: -14.75, z: 0.1, ...o })];
const SK = { add: [["skiff", { s: 1 }]] as [string, any][] };
const sat = { h: 5, dy: -13.9, ...SK };
export default [
  S("So", "bridge half 8", [you("tea")], { h: 1.5 }),
  S("Lets look", "bridge full -6", [you("read:map")], { h: 2.3 }),
  S("Youre here", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.08, line: 0, home: false, zoom: 1.02 }); tag("YOU", 560, 400)(x, c); } }),
  S("Home is here", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.08, line: 0, zoom: 1.02 }); tag("YOU", 560, 400, -1)(x, c); tag("HOME", 1700, 350)(x, c); } }),
  S("Thats three", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.08, line: go(c.t, 0.1, 1.5), zoom: 1.02 }); tag("3,500 KM", 1060, 420, 0.7)(x, c); } }),
  S("There are no engines", "hold full 10", [you("shrug", { x: -1.1, z: 0.2, yaw: 20 })], { h: 2.9, dx: -1.6 }),
  S("But in this bit", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.08, line: 0, zoom: 1.02 }); const u = (c.T * 0.5) % 1; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = 620 + ((i + u) % 4) * 245, b = 470 + j * 130 - Math.sin(((a - 500) / 1100) * 3.14) * 50; x.save(); x.globalAlpha = Math.min(1, Math.sin((((i + u) % 4) / 4) * Math.PI) * 2); x.translate(a, b); x.beginPath(); x.moveTo(-60, -16); x.lineTo(20, -16); x.lineTo(20, -40); x.lineTo(72, 0); x.lineTo(20, 40); x.lineTo(20, 16); x.lineTo(-60, 16); x.closePath(); x.fillStyle = "#FFC93A"; x.fill(); x.lineWidth = 8; x.lineJoin = "round"; x.strokeStyle = INK; x.stroke(); x.restore(); } } }),
  S("And its the right", "bridge half 10", [you("point", { f: { lid: 0.2, mouth: "smile", gaze: [0.7, 0] } })]),
  S("The bad news", "bridge big 6", [you("sideL", { on: { speed: "side" } })], { h: 1.2, dy: -0.25 }),
  S("Youre doing about", "far 40 0 4", [], { h: 40, dx: 20, pan: [[-16, 0], [16, 0]], over: count(() => "10 KM", { y: 200 }) }),
  S("a day", "far 40 0 4", [], { h: 40, dx: 20, pan: [[16, 0], [34, 0]], over: count(() => "A DAY", { y: 200, col: "#FFC93A" }) }),
  S("A toddler", "street full 0", [who(KIDS[5], "walk", { x: -2, v: 1.3, h: 0.9 }), it("duckie", { x: -2.9, y: 0.02, v: 1.3, s: 0.45 })], { h: 2.5, over: (x, c) => { const q = c.v.at([-3.1 + c.t * 0.25, 0.1, 26.1]); void q; } }),
  S("You work it out", "table half 8", [you("read:card=3500", { z: -0.35 })], { h: 1.5, dy: 0.1 }),
  S("Three thousand", "table 1 0", [it("card", { y: 0.95, z: 0.3, s: 0.95, text: "3500" })], { h: 1.1, dy: 0.72 }),
  S("divided by", "table 1 0", [it("card", { y: 0.95, z: 0.3, s: 0.95, text: "3500|/ 10" })], { h: 1.1, dy: 0.72 }),
  S("is three hundred", "table 1 0", [it("card", { y: 0.95, z: 0.3, s: 0.95, text: "3500|/ 10|= 350" })], { h: 1.1, dy: 0.72, z: [1, 1.12] }),
  S("You check it again", "table big 4", [you("down", { z: -0.35, f: { lid: 0.1, gaze: [0, -0.9], mouth: "line", browL: { h: 0.06, r: 10 }, browR: { h: 0.06, r: 10 } } })], { h: 1.2, dy: -0.25 }),
  S("You check it on", "table half -8", [you("show:card=350", { z: -0.35 }), it("card", { x: 0.45, y: 0.86, z: 0.2, s: 0.55, text: "= 350" })], { h: 1.6, dy: 0.1 }),
  S("Nearly a year", "table face 6", [you("blank", { z: -0.35 })], { dz: -0.35, h: 1.1 }),
  S("Well", "cabin half 8", [you("blank")]),
  S("Ive only packed", "cabin full 10", [you("down", { on: { week: "shrug" } }), it("suitcase", { x: 0.85, y: 0.36, s: 0.62 })], { h: 2.3 }),
  S("But people have", "bridge half -8", [you("think")]),
  S("In 2012", "sea 6 14 6", raft("wave"), { ...sat, ...real }),
  S("A storm broke", "sea 6 -12 5", raft("shock"), { ...sat, ...real, mood: "storm", rain: 1.2, sway: 5, set: "oceanRough" }),
  S("He drifted right", "far wide", [], { ...real, flat: (x, c) => pacific(x, c, go(c.t, 0.1, 2)) }),
  S("for four hundred", "sea 7 8 7", raft("sitsad"), { h: 7, dy: -13.4, ...SK, ...real, mood: "dusk", over: count((c) => String(Math.round(mixN(1, 438, go(c.t, 0, 1.7)))), { y: 240 }) }),
  S("in an open boat", "sea 9 0 10", raft("sitwave"), { h: 8, dy: -13, ...SK, ...real }),
  S("He drank rain", "sea 4 10 4", raft("lookup", { f: { lid: 1, mouth: "open" } }), { h: 3.8, dy: -13.3, ...SK, ...real, mood: "storm", rain: 0.9 }),
  S("He ate fish", "sea 4 -8 4", raft("eat:fish"), { h: 3.6, dy: -13.3, ...SK, ...real, over: (x, c) => swim(x, c, "gull", 1450, 260 + 30 * Math.sin(c.T * 2), 130, { flip: true }) }),
  S("And he walked", "beach full 12", [who(CASTAWAY, "walk", { x: -0.9, z: 1, v: 0.35, yaw: 30 })], { h: 3.2, ...real }),
  S("He had a boat", "sea 7 10 6", raft("sit"), { h: 6, dy: -13.6, ...SK, ...real }),
  S("Youve got a ballroom", "ball wide 0 5", [you("open", { z: 1 })], { h: 5.2 }),
  S("Youll be fine", "ball face 6", [you("happy")], { h: 1.1 }),
  S("As long as", "ball full -8", [you("lookup")], { h: 3.4, dy: 0.5, top: (x, c) => { const k = c.t > 1.2 && Math.sin(c.T * 40) > 0.2 && c.t < 1.9 ? 0.55 : 0; x.fillStyle = `rgba(14,10,50,${k})`; x.fillRect(0, 0, 1920, 1080); } }),
] as List;
function pacific(x: X, c: Ctx, u: number) { x.fillStyle = "#8FD0EE"; x.fillRect(0, 0, 1920, 1080); x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 3; for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(i * 213, 0); x.lineTo(i * 213, 1080); x.stroke(); } for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, i * 180); x.lineTo(1920, i * 180); x.stroke(); } const land = (p: [number, number][]) => { const q = blob(p, true, 1); x.fillStyle = "#8ACB6A"; x.fill(q); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(q); }; land([[1180, -60], [1290, 90], [1400, 230], [1490, 400], [1600, 520], [1730, 590], [1800, 700], [2000, 800], [2000, -60]]); for (const [a, b, r] of [[330, 640, 26], [260, 700, 20], [380, 720, 18], [210, 610, 16], [300, 770, 15]]) { land([[a - r, b], [a, b - r * 0.7], [a + r, b], [a, b + r * 0.7]]); } const p = (q: number): [number, number] => [1560 - 1170 * q, 560 + Math.sin(q * 3.14) * 60 + 70 * q]; x.save(); x.setLineDash([34, 26]); x.lineCap = "round"; for (const [cl, w] of [[INK, 20], ["#FFFFFF", 11]] as const) { x.strokeStyle = cl; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 40; i++) { const q = p((u * i) / 40); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.stroke(); } x.setLineDash([]); x.restore(); const q = p(u); x.save(); x.translate(q[0], q[1]); x.scale(70, -70); boat(new PenC(x, 70, [-0.64, 0.77], INK, 0.05), "#F4F0E4", 1); x.restore(); say(x, "MEXICO", 1660, 330, 74); say(x, "PACIFIC OCEAN", 900, 330, 74); }
import { Pen as PenC } from "../ship/all";
void [think, pic, both, label, drawProp, blob, oval, ob];
