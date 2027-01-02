import { S, Y, you, who, sus, cap, it, start, now, think, pic, count, go, mixN, rng, PROF, P, FAR, type List, type X, type Ctx } from "../ship/all";
import { chart, put } from "../ship/big";
start(); now({ day: "DAY 170", you: Y.b3, off: true });
const TOY = ["duckie", "beaver", "turtle", "frog"];
const real = { day: "TRUE STORY", plate: { off: false } } as any;
/** a flat sea full of bath toys */
const toys = (kinds: string[], n: number, k: number, o: { out?: boolean } = {}) => (x: X, c: Ctx) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#37B7CF"); g.addColorStop(1, "#1C7FB0"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); x.lineCap = "round"; x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 8; const R = rng(6); for (let i = 0; i < 46; i++) { const a = R() * 1920 + 14 * Math.sin(c.T + i), b = R() * 1080; x.beginPath(); x.moveTo(a - 34, b); x.quadraticCurveTo(a, b - 16, a + 34, b); x.stroke(); } x.restore(); const cols = Math.ceil(Math.sqrt(n * 1.8)), rows = Math.ceil(n / cols); for (let i = 0; i < n; i++) { let px = ((i % cols) + 0.5) * (1920 / cols) + (R() - 0.5) * 90, py = (Math.floor(i / cols) + 0.62) * (1080 / rows) + (R() - 0.5) * 60; if (o.out) { const e = go(c.t, 0.1, c.d + 0.4); px = 960 + (px - 960) * (0.35 + e * 1.5); py = 560 + (py - 560) * (0.35 + e * 1.5); } put(x, px, py + 9 * Math.sin(c.T * 2.4 + i * 1.3), k, kinds[i % kinds.length], { rot: 7 * Math.sin(c.T * 1.9 + i) } as any); } };
const T = (w: string, kinds: string[], n: number, k: number, o: any = {}) => S(w, "far wide", [], { flat: toys(kinds, n, k, o), day: "TRUE STORY" });
const dinner = [["chair", { x: 7.5, z: 1.1 }], ["chair", { x: 5.9, z: 1.6, ry: 1.2 }], ["chair", { x: 9.1, z: 1.6, ry: -1.2 }]] as [string, any][];
const D0 = [it("duckie", { x: 0.42, y: 0.84, z: 0.35, s: 0.62, text: "faded" })];
export default [
  S("Day one hundred and seventy", "deck full 8", [you("calm", { x: -0.3 })], { h: 3 }),
  S("Something bumps", "far 46 -16 6", [], { h: 44, dy: -4, fov: 40, shake: (c) => 4 * Math.sin(c.T * 30) * Math.max(0, 1 - Math.abs(c.t - 1) * 4) }),
  S("Something small", "deck half -6", [you("huh")], { h: 1.7 }),
  S("You look over", "rail half 8 4", [you("down", { yaw: 24 })], { h: 1.9 }),
  S("Its a rubber duck", "sea 3 8 22", [it("duckie", { x: 0, y: -15.08, z: 0, s: 1.1, swing: 7, text: "faded" })], { h: 2, dy: -14.95, z: [1, 1.12] }),
  S("And this ones true", "rail half -6 3", [you("show:duckie=faded")], { h: 1.7 }),
  S("In 1992 a ship", "sea 60 14 7", [], { h: 54, dy: -8, mood: "storm", rain: 1.1, ...real, set: "oceanRough", add: [["cargo", { at: [0, -15, 0], ry: 0.3, s: 1 }]], over: (x, c) => { const t = c.word("box"); if (t > 0) put(x, 1180 + 160 * t, 470 + 330 * t * t, 90, (Q) => { const q = new Path2D(); q.rect(-0.5, -0.3, 1, 0.6); Q.fill(q, "#E5402E"); Q.line(q); }, { rot: 60 * t } as any); } }),
  S("And inside the box", "far wide", [], { flat: (x, c) => { toys(TOY, 84, 150)(x, c); count((k) => Math.round(mixN(0, 28800, go(k.t, 1, 3.6))).toLocaleString("en-GB"), { y: 540, size: 260 })(x, c); }, day: "TRUE STORY" }),
  T("Yellow ducks", ["duckie"], 6, 520), T("Red beavers", ["beaver"], 6, 520), T("Blue turtles", ["turtle"], 6, 520), T("Green frogs", ["frog"], 6, 520),
  T("They floated off", TOY, 60, 190, { out: true }),
  S("They turned up in", "snowy full 8 6", [who(P.STREET[3], "down", { x: -0.9, yaw: 30 }), it("duckie", { x: 0.2, y: 0.02, z: 0.5, s: 0.7 }), it("beaver", { x: 1.1, y: 0.02, z: 0.2, s: 0.7 })], { h: 2.9, mood: "winter", snow: 0.7, ...real }),
  S("They turned up for", "beach full -8 6", [it("turtle", { x: -0.9, y: 0.02, z: 0.5, s: 0.8 }), it("frog", { x: 0, y: 0.02, z: 0.9, s: 0.8 }), it("duckie", { x: 0.9, y: 0.02, z: 0.4, s: 0.8 })], { h: 2.2, dy: -0.35, ...real, over: count((c) => "YEAR " + (1 + Math.floor(go(c.t, 0, 1.6) * 14)), { y: 240, size: 150 }) }),
  S("And a scientist", "office half 6", [who(PROF, "read:clipboard")], { h: 1.8, dy: 0.2, ...real }),
  S("Because it turns out", "far wide", [], { flat: (x, c) => chart(x, c, { you: c.u, line: 1 }), day: "TRUE STORY" }),
  S("you need to drop", "pier half 8", [who(PROF, "show:duckie", { on: { something: "throw" } })], { h: 2, dy: 0.15, ...real }),
  S("And nobody would", "office half -6", [who(PROF, "blank", { x: -0.4 })], { h: 1.9, dy: 0.25, ...real, over: think(1420, 330, 230, (Q, x, c) => { for (const [a, b, s] of [[-0.5, -0.45, 0.8], [0.3, -0.5, 0.8], [-0.1, -0.1, 0.8], [0.45, 0.1, 0.7], [-0.45, 0.25, 0.7]]) { x.save(); x.translate(a, b); pic("duckie", s)(Q, x); x.restore(); } void c; }, { tail: [1120, 470] }) }),
  S("Your ducks all", "rail big 6 2", [you("show:duckie=faded")], { h: 1.25 }),
  S("Its been out", "rail 1 -4 3", [it("duckie", { x: 0, y: 1.1, z: 0.1, s: 1, text: "faded" })], { h: 1, dy: 0.8, add: [["box", { s: [0.9, 1.08, 0.5], at: [12, 0, 11.6], col: "#C98448", mat: "planks" }]] }),
  S("Whereve you been", "rail half 8 3", [you("show:duckie=faded", { f: { lid: 0.3, mouth: "rest", gaze: [-0.5, 0.2] } })], { h: 1.6 }),
  S("You put it on", "table full 8", [you("down", { z: -0.35 }), ...D0], { h: 2.3, dy: 0.05 }),
  S("So now theres you", "table big 6", [you("calm", { z: -0.35 })], { h: 1.3, dy: -0.15 }),
  S("and Susan", "table 1 4", [sus({ x: 0, y: 0.84, z: 0.3, s: 0.44 })], { h: 0.9, dy: 0.78 }),
  S("and the captain", "buf half -6", [cap({ x: 0, z: 1.6 })], { h: 2, dy: 0.35 }),
  S("and the duck", "table 1 -4", [it("duckie", { x: 0, y: 0.84, z: 0.35, s: 0.8, text: "faded" })], { h: 0.85, dy: 0.72 }),
  S("Nobody says anything", "table wide 6 6", [you("calm", { z: -0.35 }), cap({ x: -1.5, z: -0.1 }), sus({ x: -0.45, y: 0.84, z: 0.2, s: 0.36 }), ...D0], { h: 3, add: dinner }),
  S("And you notice", "table half -8", [you("huh", { z: -0.35 })], { h: 1.6, dy: 0.05 }),
  S("Youve laid a place", "table wide -8 7", [you("sideL", { x: -0.3, z: -0.35 }), cap({ x: -1.6, z: -0.1 }), sus({ x: -0.5, y: 0.84, z: 0.3, s: 0.36 }), it("steak", { x: 0.55, y: 0.86, z: 0.35, s: 0.5 }), it("card", { x: 0.9, y: 0.84, z: 0.15, s: 0.4, text: "TREVOR" })], { h: 2.7, add: dinner, z: [1, 1.18] }),
] as List;
void [FAR, pic];
