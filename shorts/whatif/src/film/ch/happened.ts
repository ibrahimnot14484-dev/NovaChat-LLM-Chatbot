import { S, who, mob, queue, it, art, start, now, count, think, pic, go, mixN, lin, FAR, P, TREVOR, NIGEL, FOIL, FISHER, you, both, glow, rope, label, Pen, LIGHT, INK, blob, thud, type List } from "../ship/all";
import { chart, mini, planeArt } from "../ship/big"; void [planeArt, mini];
start(); now({ mood: "night" });
const fire = (s = 1, n = 7) => (P0: Pen, _x: any, c: any) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.24 * s, h = s * (0.5 + 0.3 * Math.sin(c.T * 13 + i * 2.1) + 0.3 * (1 - Math.abs(i - (n - 1) / 2) / n)), w = 0.17 * s, sw = 0.07 * Math.sin(c.T * 9 + i); P0.fill(blob([[a - w, 0], [a - w * 0.8, h * 0.45], [a + sw, h], [a + w * 0.8, h * 0.45], [a + w, 0]], true, 6), i % 2 ? "#FF7A2E" : "#FF9A2E"); P0.line(blob([[a - w, 0], [a - w * 0.8, h * 0.45], [a + sw, h], [a + w * 0.8, h * 0.45], [a + w, 0]], true, 6), INK, 0.02); } for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.22 * s, h = s * (0.28 + 0.16 * Math.sin(c.T * 15 + i * 3)); P0.fill(blob([[a - 0.08 * s, 0], [a, h], [a + 0.08 * s, 0]], true, 6), "#FFE27A"); } };
const toaster = (P0: Pen) => { const q = new Path2D(); q.roundRect(-0.42, 0, 0.84, 0.56, 0.16); P0.fill(q, P0.lin([-0.42, 0], [0.42, 0], [[0, "#F4F8FC"], [0.5, "#C9D3DE"], [1, "#8A96B0"]])); P0.line(q); P0.fill(new Path2D("M -0.28 0.5 H 0.28 V 0.56 H -0.28 Z"), INK); const k = new Path2D(); k.roundRect(0.42, 0.28, 0.09, 0.08, 0.02); P0.fill(k, "#D8452F"); P0.line(k); };
const T0 = { x: 0.1, y: 0.94, z: -1.95 };
const SNAP = (c: any) => c.word("snapped") > 0;
const tugset: [string, any][] = [["tug", { at: [150, -15, 26], ry: -2 }]];
const TOW = (broken: boolean) => (x: any, c: any) => { const b = broken && SNAP(c), t = broken ? c.word("snapped") : 0; if (!b) rope(x, c.v, [94, -2, 0], [144, -11.5, 26], { sag: 1.5 + Math.sin(c.T * 2) * 0.6, w: 0.4, wave: 0.4, t: c.T * 0.2 }); else { rope(x, c.v, [94, -2, 0], [mixN(118, 97, go(t, 0, 0.4)), mixN(-7, -14, go(t, 0, 0.5)), 8], { sag: 1, w: 0.4 }); rope(x, c.v, [144, -11.5, 26], [mixN(120, 138, go(t, 0, 0.4)), -14, 20], { sag: 1, w: 0.4 }); } };
const real = { day: "TRUE STORY", plate: { off: true } };
export default [
  S("Heres what", "deck wide 20 6", [], { h: 7 }),
  S("At three", "kit full 8", [it("toast", { ...T0, s: 0.62, t: null }), art({ x: -1, y: 0.94, z: -1.95, s: 0.9 }, toaster)], { h: 2.3 }),
  S("It was Trevor", "kit half 4", [who(TREVOR, "show:toast", { z: 0.2, on: { trevor: "both:toast" } })], { dy: 0.3, h: 1.8 }),
  S("The toast caught", "kit 1.2 6 6", [it("toast", { x: 0, y: 0.94, z: -1.95, s: 0.9 }), art({ x: 0, y: 1.2, z: -1.95, s: 0.9 }, fire(0.55, 4))], { h: 1.4, dy: 0.55, dz: -1.9, over: (x, c) => glow(x, 960, 500, 620, "255,150,60", 0.4 + 0.1 * Math.sin(c.T * 17)) }),
  S("Then the toaster", "kit 1.6 -6 5", [art({ x: 0, y: 0.94, z: -1.95, s: 0.9 }, toaster), art({ x: 0, y: 1.38, z: -1.93, s: 1 }, fire(0.9, 6))], { h: 1.9, dy: 0.65, dz: -1.9, over: (x, c) => glow(x, 960, 450, 850, "255,150,60", 0.45 + 0.1 * Math.sin(c.T * 17)) }),
  S("Then the curtain", "ball 4 12 2", [art({ x: -3, y: 0.6, z: -8.2, s: 1.6 }, fire(1.3, 9)), art({ x: -4.2, y: 1.8, z: -8.2, s: 1.3 }, fire(1, 6)), who(TREVOR, "shock", { x: -0.3, z: -3.5, yaw: -40 })], { h: 5, dx: -2, dz: -6, over: (x, c) => glow(x, 760, 560, 1100, "255,140,50", 0.5 + 0.1 * Math.sin(c.T * 17)) }),
  S("And the curtain", "far 70 -22 9", [art({ x: -28, y: 7, z: 2, s: 7 }, fire(1.5, 9)), art({ x: 20, y: 8.4, z: 6, s: 5 }, fire(1.3, 7))], { h: 64, over: (x, c) => glow(x, 800, 520, 900, "255,140,50", 0.4 + 0.1 * Math.sin(c.T * 17)) }),
  S("So they rang", "corr full 0 3", [it("bell", { x: 0, y: 1.5, z: 0.2, s: 1.6 })], { h: 2.4, add: [["box", { s: [0.07, 2, 0.07], at: [0, 1.75, 0.15], col: "#FFC93A" }]], shake: (c) => 9 * Math.sin(c.T * 60), over: (x, c) => glow(x, 960, 400, 1000, "255,60,60", 0.35 + 0.35 * Math.sin(c.T * 12)) }),
  S("Its the loudest", "corr wide 0 4", [mob(14, "gasp", { w: 2.4, d: 9, z: -3, seed: 4 })], { h: 3, shake: (c) => 6 * Math.sin(c.T * 60), over: (x, c) => glow(x, 960, 400, 1100, "255,60,60", 0.3 + 0.3 * Math.sin(c.T * 12)) }),
  S("You turned over", "bed half 0 10", [you("sleep", { z: 0.05, p: { headTilt: -22, head: [-0.1, -0.06] } })], { h: 1.6, dy: 0.03, you: MASK() }),
  S("Everybody got", "far 14 8 10", [mob(30, ["gasp", "sad", "watch", "cold"], { x: 99, y: -10.2, z: 30, w: 24, d: 0.5, specs: P.STREET, seed: 6, yaw: 8 })], { h: 13, dx: 99, dy: -8.6, dz: 30, add: [["lifeboats", { at: [[97, 31.5, 0.05], [106, 31.5, -0.04], [114, 31.5, 0.03]], s: 1.5 }]] }),
  S("Now theres a rule", "deck half 10", [who(NIGEL, "pointup")], { dy: 0.28, h: 1.8, mood: "dusk" }),
  S("Before you go", "deck half -6", [who(NIGEL, "read:clipboard")], { dy: 0.28, h: 1.7, mood: "dusk" }),
  S("A man called Nigel", "deck full 14", [who(NIGEL, "point", { x: -1.1, on: { counting: "read:clipboard" } }), mob(7, ["wait", "cold"], { x: 1.9, w: 3.4, d: 1.2, yaw: -40, seed: 3 })], { h: 3, mood: "dusk" }),
  S("There should have", "deck wide 20 12", [mob(40, ["wait", "cold", "watch"], { w: 11, d: 6, seed: 12 })], { h: 6, mood: "dusk", over: count(() => "3,000") }),
  S("And without you", "deck big 8", [who(NIGEL, "read:clipboard", { f: { lid: 0.05, mouth: "line", gaze: [0, -0.6], browL: { h: 0.06, r: 14 }, browR: { h: 0.06, r: 14 } } })], { h: 1.3, dy: -0.05, mood: "dusk", over: count((c) => String(Math.round(mixN(2950, 2999, go(c.t, 0.4, 3.9)))).replace("2", "2,"), { x: 1540, y: 330, size: 150 }) }),
  S("But Trevor went", "deck full 10", [who(TREVOR, "run", { x: -2.4, v: 1.7, p: { armL: { to: [0.5, 2.0], bend: 1, hand: "grip", front: true, hold: { name: "sandwich" } } } }), who(NIGEL, "read:clipboard", { x: 1.6, z: -0.8, yaw: -30 })], { h: 3, mood: "dusk" }),
  S("So Nigel counted", "deck half 6", [who(NIGEL, "point", { x: -0.7, on: { twice: "read:clipboard" } }), who(TREVOR, "eat:sandwich", { x: 0.75, yaw: -20 })], { dy: 0.28, h: 2, mood: "dusk", over: both(count(() => "1", { x: 1180, y: 200, size: 130 }), (x, c) => { if (c.word("twice") > 0) count(() => "2", { x: 1420, y: 200, size: 130, col: "#FFC93A" })(x, c); }) }),
  S("Three thousand", "deck big 10", [who(NIGEL, "happy")], { h: 1.3, dy: -0.05, mood: "dusk", over: count(() => "3,000", { x: 1480, y: 260, size: 150 }) }),
  S("They put the fire", "far 70 -22 9", [art({ x: -28, y: 7, z: 2, s: 7 }, (q, x, c) => fire(Math.max(0.1, 1.5 * (1 - c.u)), 9)(q, x, c))], { h: 64, mood: "day", add: [["tug", { at: [-40, -15, 46], ry: 0.3 }], ["tug", { at: [10, -15, 48], ry: 2.8 }]], over: (x, c) => { for (const [a, b] of [[-38, 45], [8, 47]]) rope(x, c.v, [a, -9, b], [a === 8 ? -25 : -31, 9, 3], { sag: -13, w: 0.9, col: "#9AD8FA", wave: 0.7, t: c.T }); } }),
  S("By breakfast", "deck wide -14 8", [mob(22, ["wait", "cold", "watch"], { w: 10, d: 4, specs: FOIL, seed: 2 })], { h: 5, mood: "day" }),
  S("and wrapped", "deck half 8", [who(FOIL[0], "tea", { x: -0.5 }), who(FOIL[6], "cold", { x: 0.55, yaw: -14 })], { dy: 0.24, h: 1.8, mood: "day" }),
  S("on another ship", "sea 60 18 7", [], { h: 62, dy: -4, mood: "day", add: [["cargo", { at: [0, -15, 0], ry: 12 }]] }),
  S("in a queue", "deck full 20 5", [queue(11, { x: -2.6, z: 0.6, dx: 0.62, yaw: 62, specs: FOIL })], { h: 3.1, mood: "day" }),
  S("So now theres", "far 58 -24 11", [], { h: 60, mood: "day", z: [1, 1.08] }),
  S("You cant just", "office half 8", [who(BOSS(), "shrug", { z: 0.3 })], { dy: 0.28, h: 1.8, mood: undefined, day: null }),
  S("So they send", "far 30 14 6", [], { h: 22, dx: 148, dy: -4, dz: 26, mood: "day", add: tugset, z: [1, 1.1] }),
  S("to tow it", "far 74 20 8", [], { h: 70, dx: 74, mood: "day", add: tugset, over: TOW(false) }),
  S("And this next", "deck face 6", [you("calm", { on: { true: "pointup" } })], { h: 1.3, mood: "day" }),
  S("In 2013", "far 74 -18 8", [], { h: 66, dx: 50, mood: "grey", ...real, add: tugset, over: TOW(false) }),
  S("from Canada", "far wide", [], { ...real, flat: (x, c) => chart(x, c, { you: 0.03, line: 0, home: false, zoom: 1.35 }) }),
  S("There was a storm", "farr 70 20 6", [], { h: 66, dx: 70, mood: "storm", ...real, rain: 1.2, add: tugset, over: TOW(false), shake: (c) => 5 * Math.sin(c.T * 3) }),
  S("And the rope", "farr 34 16 5", [], { h: 32, dx: 120, dy: -3, dz: 12, mood: "storm", ...real, rain: 1.2, add: tugset, over: TOW(true), shake: (c) => thud(c.word("snapped"), 24, 0.5) }),
  S("They caught", "farr 60 -14 7", [], { h: 54, dx: 90, mood: "storm", ...real, rain: 0.8, add: tugset, over: TOW(false) }),
  S("But then it drifted", "far wide", [], { ...real, flat: (x, c) => chart(x, c, { you: mixN(0.1, 0.5, go(c.t, 0.2, 4.2)), home: false, zoom: 1.05 }) }),
  S("So it wasnt", "office full 10", [who(P.OFFICER, "shrug", { x: -1.1, z: 0.5 }), who(BOSS(), "shrug", { x: 0.1, z: 0.6 }), who(FISHER, "shrug", { x: 1.3, z: 0.5 })], { h: 2.8, dy: 0.1, mood: undefined, ...real }),
  S("So they let", "far 50 90 5", [], { h: 30, dx: 120, dy: 0, mood: "grey", ...real, z: [1.16, 1] }),
  S("A whole cruise", "far 90 -30 5", [], { h: 96, dy: 10, mood: "grey", ...real, z: [1.1, 1] }),
  S("just wandering", "far 200 -10 4", [], { h: 150, dy: 20, mood: "grey", ...real, z: [1.1, 1] }),
  S("Nobody ever", "sea 20 0 5", [], { h: 24, dy: -9, mood: "grey", ...real }),
  S("Yours had a storm", "farr 64 -20 7", [], { h: 60, dx: 20, mood: "storm", rain: 1.2 }),
  S("Yours had a rope", "farr 36 18 4", [], { h: 34, dx: 120, dy: -3, dz: 12, mood: "storm", rain: 1.1, add: tugset, over: (x, c) => { rope(x, c.v, [94, -2, 0], [mixN(112, 97, go(c.t, 0.9, 1.3)), mixN(-7, -14, go(c.t, 0.9, 1.4)), 8], { sag: 1, w: 0.4 }); rope(x, c.v, [144, -11.5, 26], [mixN(112, 138, go(c.t, 0.9, 1.3)), mixN(-7, -14, go(c.t, 0.9, 1.4)), mixN(8, 20, go(c.t, 0.9, 1.3))], { sag: 1, w: 0.4 }); } }),
  S("You slept", "bed full 0 14", [you("sleep", { z: 0.05 })], { h: 2.4, dy: -0.1, you: MASK(), roll: 9 }),
] as List;
import { Y, BOSS as B0 } from "../ship/all"; function MASK() { return Y.mask; } function BOSS() { return B0; }
void [queue, think, pic, lin, label, LIGHT, FAR];
