import { S, Y, you, it, start, now, art, count, think, pic, go, mixN, cap, glow, blob, oval, circle, INK, Pen, who, type List } from "../ship/all";
import { ob, rr } from "../things"; import { label } from "../ship/all";
start(); now({ day: "DAY 4" });
const dark = (k: (c: any) => number, px = 960, py = 540, r = 0) => (x: any, c: any) => { const a = k(c); if (a <= 0) return; if (r) { const g = x.createRadialGradient(px, py, r * 0.3, px, py, r); g.addColorStop(0, "rgba(14,10,50,0)"); g.addColorStop(1, `rgba(14,10,50,${a})`); x.fillStyle = g; } else x.fillStyle = `rgba(14,10,50,${a})`; x.fillRect(0, 0, 1920, 1080); };
const flick = dark((c) => (Math.sin(c.T * 31) > 0.5 && Math.sin(c.T * 5) > 0.2 ? 0.45 : 0));
const hour = (P0: Pen, _x: any, c: any) => { P0.fill(circle([0, 0], 0.72), "#FFFFFF"); P0.line(circle([0, 0], 0.72), INK, 0.06); for (let i = 0; i < 12; i++) P0.fill(circle([Math.cos(i * 0.5236) * 0.56, Math.sin(i * 0.5236) * 0.56], 0.035), INK); const a = 1.571 - c.t * 2.2; P0.line(new Path2D(`M 0 0 L ${Math.cos(a) * 0.5} ${Math.sin(a) * 0.5}`), INK, 0.07); P0.line(new Path2D("M 0 0 L 0 0.34"), "#E5402E", 0.08); };
export default [
  S("The lights", "ball wide 10 6", [you("lookup", { z: 0.5 })], { top: flick }),
  S("A ship makes", "gen wide 12 5", [], { h: 3.8, dx: 1 }),
  S("Yours are full", "hold 1.6 6 8", [it("toast", { x: -0.45, y: 0.1, s: 0.9 }), it("toast", { x: 0.5, y: 0.05, z: 0.2, s: 0.9 }), it("toast", { x: 0.1, y: 0.35, z: -0.4, s: 0.9 })], { h: 1.8, dy: -0.2, add: [["box", { s: [3, 0.04, 2], at: [0, 0.01, -2.1], col: "#3FA8C8", r: 0.02 }]] }),
  S("But theres", "gen half -8", [you("point", { x: 1.0, z: 0.1, yaw: -20, p: { armL: { a: 16 }, armR: { to: [-0.9, 1.3], bend: -1, hand: "point", front: true } } })], { h: 1.9 }),
  S("Every passenger", "gen full 12", [], { h: 2.6, dx: -1.4, dy: -0.1, z: [1, 1.12] }),
  S("high up", "far 40 -20 6", [], { h: 30, dx: 40, dy: 8 }),
  S("And the rules", "gen half 6", [you("read:page=RULES|36|HOURS", { x: 1.2 })], { dx: 1.2, h: 1.5 }),
  S("You find it", "gen full 6", [you("walk", { x: 1.9, v: -0.7, yaw: -70 })], { h: 2.8 }),
  S("You look at the dial", "gen half -4", [you("blank", { x: 1.1, yaw: -36, f: { lid: 0.3, gaze: [-0.7, -0.1], mouth: "line" } }), it("dial", { x: -0.1, y: 1.0, z: 0.1, s: 0.9, t: 35 / 36, text: "HOURS" })], { h: 1.7, dx: 0.3 }),
  S("Its been on", "gen 1.1 0", [it("dial", { x: 0, y: 1.0, z: 0.1, s: 1.0, t: 35 / 36, text: "35 / 36" })], { h: 1.2, dy: 0.55, z: [1, 1.14] }),
  S("One hour", "gen face 8", [you("shock", { x: 1.1 })], { dx: 1.1, h: 1.2 }),
  S("What do you need", "gen half 4", [you("think", { x: 1.1 })], { dx: 1.1, h: 1.6, over: think(1480, 300, 190, hour, { from: 0.6, tail: [1180, 420] }) }),
  S("You could send", "gen half 4", [you("think", { x: 1.1 })], { dx: 1.1, h: 1.6, over: think(1480, 300, 190, pic("letter", 1.9), { tail: [1180, 420] }) }),
  S("You could charge", "gen half 4", [you("think", { x: 1.1, f: { lid: 0.3, gaze: [0, 0.8], mouth: "line" } })], { dx: 1.1, h: 1.6, over: think(1480, 300, 190, pic("torch", 1.8, { text: "off" }), { tail: [1180, 420] }) }),
  S("You could fill", "gen half 4", [you("think", { x: 1.1 })], { dx: 1.1, h: 1.6, over: think(1480, 300, 190, (P0, x) => { x.translate(0, 0.35); x.scale(1.4, 1.4); pic("bucket", 1)(P0, x); }, { tail: [1180, 420] }) }),
  S("You think very", "gen face 6", [you("think", { x: 1.1, f: { lid: 0.8, mouth: "line", browL: { h: -0.03, r: -14 }, browR: { h: -0.03, r: -14 } } })], { dx: 1.1, h: 1.1 }),
  S("You go to the ice", "ice full 8", [you("happy", { x: 0.1, yaw: -30 })], { h: 2.9, dx: -0.6, dy: 0.2 }),
  S("To be fair", "ice half 6", [you("shrug", { x: 0.1 })], { h: 1.6 }),
  S("You make eleven", "ice wide 6", [you("up", { x: 0.2 }), ...Array.from({ length: 11 }, (_, i) => it("icecream", { x: 1.3 + (i % 6) * 0.52 + (i > 5 ? 0.26 : 0), y: 1.18 + (i > 5 ? 0 : 0), z: -1.9 + (i > 5 ? 0.3 : 0), s: 0.6 }))], { h: 3, dx: 1.2, dy: 0.1 }),
  S("You make a very", "ice half -6", [you("show:bigice", { x: 0.1, f: { lid: 0.1, mouth: "o", gaze: [-0.6, 0.8] } })], { h: 2.5, dx: -0.1, dy: 0.45 }),
  S("You run out", "ice half 10", [you("both:hatice", { x: 0.1, on: { hats: "show:hatice" } })], { h: 1.7 }),
  S("Its another", "deck full 8 -3", [it("megaphone", { y: 2.05, s: 1.3, swing: 1 }), you("eat:icecream", { x: -0.5, z: 0.6 })], { h: 3.4, dy: 0.35, add: [["box", { s: [0.1, 2.2, 0.1], at: [13.5, 0, 0.45], col: "#FFFFFF" }]] }),
  S("And everything", "ice half 4", [you("blank", { x: 0.1 })], { h: 1.6, top: dark((c) => 0.62 * (c.word("stops") > 0 ? 1 : 0)) }),
  S("The lights stop", "ball wide 6 6", [], { mood: "night", h: 6, top: dark((c) => 0.6 * (c.word("stop") > 0 ? 1 : 0)) }),
  (now({ off: true }), S("The fridges", "door full 6", [], { mood: "night", h: 3.4, dy: 0.2, top: dark(() => 0.35) })),
  S("Theres a hum", "corr wide 0 3", [you("sideL", { z: 0.3 })], { mood: "night", h: 3, top: dark(() => 0.35, 960, 600, 1000) }),
  S("and that stops", "corr face 0 2", [you("sideL", { z: 0.3, on: { stops: "side" } })], { mood: "night", h: 1.3, dz: 0.3, top: dark(() => 0.4, 960, 560, 1000) }),
  S("Youre in the dark", "ice half 0", [you("both:hatice", { x: 0.1 })], { mood: "night", h: 1.9, top: dark(() => 0.5, 960, 560, 900) }),
  S("in the middle", "far 120 -24 7", [], { h: 130, dy: 16, mood: "night", z: [1.14, 1], top: dark(() => 0.25) }),
  S("holding a hat", "ice half 6", [you("eat:hatice", { x: 0.1 })], { mood: "night", h: 1.8, top: dark(() => 0.45, 960, 560, 950) }),
  S("Its the quietest", "pool wide 10 8", [you("calm", { x: 0, yaw: 20 })], { mood: "night", h: 7 }),
  S("Good", "pool face 6", [you("blank")], { mood: "night", h: 1.15 }),
  S("You dont say", "pool face -6", [you("sideL", { on: { loud: "side" } })], { mood: "night", h: 1.25 }),
] as List;
void [Y, art, count, go, mixN, cap, glow, blob, oval, ob, rr, label, who];
