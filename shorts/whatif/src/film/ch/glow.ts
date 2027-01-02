import { S, Y, you, who, sus, it, start, now, glow, go, mixN, rng, think, INK, blob, circle, oval, FISHER, FAR, type List, type X, type Ctx } from "../ship/all";
import { put, swim } from "../ship/big";
start(); now({ day: "AUGUST", mood: "night", you: Y.b3, off: true });
/** the sea lights up where it moves: streaks of blue from y0 to y1 of the picture */
const lit = (y0: number, y1: number, k = 1, n = 46, line?: [number, number]) => (x: X, c: Ctx) => { const R = rng(17); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); if (line) { x.beginPath(); x.moveTo(0, line[0]); x.lineTo(1920, line[1]); x.lineTo(1920, 1080); x.lineTo(0, 1080); x.clip(); } x.globalCompositeOperation = "screen"; x.lineCap = "round"; for (let i = 0; i < n; i++) { const u = R(), px = R() * 2100 - 90 + 26 * Math.sin(c.T * 0.7 + i), py = mixN(y0, y1, u), w = mixN(24, 190, u) * (0.6 + R()), a = k * (0.35 + 0.65 * Math.max(0, Math.sin(c.T * (0.8 + R()) + i * 2.1))); x.globalAlpha = a; for (const [col, l] of [["rgba(20,110,255,.5)", 30], ["rgba(60,220,255,.75)", 12], ["#DFFFFF", 4]] as const) { x.strokeStyle = col; x.lineWidth = l * mixN(0.3, 1.1, u); x.beginPath(); x.moveTo(px - w, py); x.quadraticCurveTo(px, py - mixN(4, 26, u) * Math.sin(c.T + i), px + w, py); x.stroke(); } } x.restore(); };
/** under the water at night */
const deep = (x: X) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#1C4A9A"); g.addColorStop(0.5, "#102A6C"); g.addColorStop(1, "#0A1440"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); x.restore(); };
const specks = (x: X, c: Ctx, n: number, on: number, seed = 3) => { const R = rng(seed); for (let i = 0; i < n; i++) { const px = R() * 1920 + 14 * Math.sin(c.T * 0.6 + i), py = R() * 1080 + 12 * Math.cos(c.T * 0.5 + i * 2), a = on * (0.3 + 0.7 * Math.max(0, Math.sin(c.T * 2 + i * 1.7))); glow(x, px, py, 26 + R() * 40, "70,215,255", a); } };
/** one of the tiny living things, as big as a football: round, a belt, a tail, a calm face */
const bug = (x: X, c: Ctx, px: number, py: number, k: number, on: number, o: { ph?: number; lid?: number } = {}) => { if (on > 0) glow(x, px, py, k * 3.1, "70,215,255", 0.9 * on); put(x, px, py + 7 * Math.sin(c.T * 1.9 + (o.ph ?? 0)), k, (P) => { const t = blob([[0.1, -0.9], [0.34, -1.3], [0.16, -1.7 + 0.1 * Math.sin(c.T * 7)], [0.42, -2.05]], false, 8); P.line(t, INK, 0.13); P.line(t, on > 0.5 ? "#BFFBFF" : "#5A8ACA", 0.06); const q = blob([[-0.95, 0.06], [-0.7, 0.8], [0, 1.08], [0.7, 0.8], [0.95, 0.06], [0.66, -0.74], [0, -1], [-0.66, -0.74]], true, 8); P.fill(q, P.rad([-0.3, 0.4], 0.1, 1.6, on > 0.5 ? [[0, "#F2FFFF"], [0.6, "#7FF0FF"], [1, "#2FA8F0"]] : [[0, "#9CC0F0"], [1, "#3F68B8"]])); P.line(q, INK, 0.07); P.line(blob([[-0.95, 0], [-0.3, -0.16], [0.4, -0.14], [0.95, 0.04]], false, 8), INK, 0.055); for (const s of [-1, 1]) { P.fill(oval([s * 0.34, 0.36], 0.17, 0.25), INK); P.fill(circle([s * 0.34 - 0.05, 0.46], 0.06), "#FFFFFF"); } P.line(blob([[-0.1, 0.06], [0, 0.03], [0.1, 0.06]], false, 4), INK, 0.05); }); };
const F = (w: string, f: (x: X, c: Ctx) => void, o: any = {}) => S(w, "far wide", [], { flat: (x, c) => { deep(x); f(x, c); }, ...o });
const stars = (n: number, y1 = 1080) => (x: X, c: Ctx) => { const R = rng(41); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const a = R() * 1920, b = R() ** 1.25 * y1, r = 1 + R() ** 4 * 5, tw = 0.55 + 0.45 * Math.sin(c.T * (1 + R() * 2) + i); x.globalAlpha = tw * (1 - (b / y1) ** 4); x.fillStyle = ["#FFFFFF", "#CFE4FF", "#FFEFC4"][i % 3]; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.restore(); };
const sea = lit(600, 850);
export default [
  S("One night in August", "bed half 8", [you("blank", { z: 0.05 })], { h: 1.7 }),
  S("Its hot", "bed big -6", [you("calm", { z: 0.05, f: { lid: 0.5, mouth: "line" } })], { h: 1.2 }),
  S("Its Toilet One", "corr full 0 3", [you("blank", { x: -0.5, z: 0.4, yaw: 40 })], { h: 2.6, z: [1, 1.1] }),
  S("So you go out", "deck full 14 5", [you("walk", { x: -1.1, v: 0.55 })], { h: 3.1 }),
  S("Theres no moon", "deck half -8", [you("lookup")], { h: 1.9, dy: 0.2 }),
  S("Theres no light", "deck wide 10 8", [you("calm")], { h: 6.4, z: [1.1, 1] }),
  S("And you look down", "rail half 8 4", [you("down", { yaw: 20 })], { h: 1.8 }),
  S("and the seas", "sea 20 10 20", [], { h: 20, dy: -18, over: (x, c) => lit(120, 1080, go(c.t, 0.5, 1.5), 90)(x, c), z: [1, 1.1] }),
  S("Its blue", "rail big -4 2", [you("shock")], { h: 1.3, under: sea }),
  S("Its glowing", "rail half 10 3", [you("sideL")], { h: 1.9, under: sea }),
  S("All the way along", "far 74 24 12", [], { ...FAR, h: 70, dy: -2, over: lit(640, 1060, 0.9, 90, [650, 890]), z: [1, 1.1] }),
  S("It isnt magic", "rail half -8 3", [you("calm")], { h: 1.7, under: sea }),
  S("Its better", "rail face 4 2", [you("happy")], { h: 1.2, under: sea }),
  F("Its tiny living", (x, c) => { specks(x, c, 26, 0.4); const k = mixN(18, 210, go(c.t, 0.5, 2)); bug(x, c, 960, 500, k, 0); }),
  F("There are millions", (x, c) => { const R = rng(5), n = Math.round(mixN(6, 70, go(c.t, 0, 2))); for (let i = 0; i < n; i++) bug(x, c, 80 + R() * 1760, 80 + R() * 900, 26 + R() * 42, 0, { ph: i }); }),
  F("And when something", (x, c) => { const t = c.word("bumps"), on = go(t, 0, 0.12); specks(x, c, 20, 0.3); swim(x, c, "fish", mixN(-200, 660, go(c.t, 0, 1.1)) - 130 * go(t, 0.3, 1.4), 520, 190); bug(x, c, 1130 + 50 * go(t, 0, 0.2), 500, 190, on); }, { shake: (c: Ctx) => 0 * c.t }),
  S("Nobodys completely", "rail half 6 3", [you("shrug")], { h: 2, under: sea }),
  F("The best guess", (x, c) => { const on = Math.sin(c.T * 13) > 0 ? 1 : 0.15; bug(x, c, 960, 500, 240, c.word("burglar") > 0 ? on : 0); }),
  F("Something tries", (x, c) => { const on = go(c.word("switch"), 0, 0.15); swim(x, c, "fish", mixN(300, 720, go(c.t, 0, 2)), 540, 210); for (let i = 0; i < 5; i++) bug(x, c, 1180 + (i % 3) * 230, 330 + ((i * 271) % 480), 90, on, { ph: i }); }),
  F("and something bigger", (x, c) => { const a = go(c.word("comes"), 0, 1.5), g = c.word("eats"); for (let i = 0; i < 5; i++) bug(x, c, 1180 + (i % 3) * 230, 330 + ((i * 271) % 480), 90, 1, { ph: i }); if (g < 0.15) swim(x, c, "fish", 760 + 50 * a, 540, 190); swim(x, c, "big", mixN(-700, 480, a) + 170 * go(g, 0, 0.3), 540, 520); }),
  S("You drop in a spoon", "rail half -6 3", [you("show:spoon", { on: { spoon: "throw" } })], { h: 1.9, under: sea }),
  F("It falls and falls", (x, c) => { const u = c.u, py = mixN(-60, 900, u), px = 960 + 70 * Math.sin(c.T * 2.2); for (let i = 26; i >= 0; i--) { const v = i / 26; glow(x, 960 + 70 * Math.sin((c.T - v * 0.9) * 2.2), py - v * 560, 130 * (1 - v) + 22, "70,215,255", 0.75 * (1 - v)); } put(x, px, py, 260, "spoon", { rot: 30 * Math.sin(c.T * 3) } as any); specks(x, c, 22, 0.25, 8); }),
  S("Then the dolphins", "rail full 6 3", [you("huh", { x: -0.7, yaw: 30 })], { h: 2.7, under: sea }),
  F("And every dolphins", (x, c) => { specks(x, c, 30, 0.4); swim(x, c, "dolphin", mixN(-100, 1250, c.u), 420, 230, { glow: true }); swim(x, c, "dolphin", mixN(-500, 800, c.u), 740, 190, { glow: true, ph: 2 }); }),
  F("You can see them turn", (x, c) => { specks(x, c, 30, 0.4, 9); const a = c.t * 1.5; swim(x, c, "dolphin", 960 + 420 * Math.cos(a), 540 - 250 * Math.sin(a), 220, { glow: true, rot: -((a * 180) / Math.PI) - 90 }); }),
  F("You can see them breathe", (x, c) => { specks(x, c, 26, 0.35, 12); swim(x, c, "dolphin", mixN(700, 1100, c.u), 640, 320, { glow: true, rot: -14 }); for (let i = 0; i < 12; i++) { const u = (c.T * 0.5 + i / 12) % 1; glow(x, 1180 + 90 * Math.sin(i * 3 + u * 4), 480 - u * 460, 40 + u * 50, "190,250,255", 0.8 * (1 - u)); } }),
  S("And above you", "deck wide 8 -16", [you("lookup", { x: 0 })], { h: 7, dy: 2.1, under: stars(520, 820), z: [1, 1.1] }),
  S("At home you can", "street wide 16 -4", [you("lookup", { x: -0.6 })], { h: 5, dy: 0.9, day: "HOME", plate: { off: false } }),
  S("Out here there", "deck full -8 -14", [you("lookup")], { h: 4.2, dy: 1.1, under: stars(700, 820) }),
  S("So there are lights above", "far 90 20 5", [], { h: 90, dy: 4, fov: 40, over: (x, c) => { stars(420, 480)(x, c); lit(660, 1060, go(c.word("below"), 0, 0.8), 90, [690, 870])(x, c); } }),
  S("and one big dark", "far 60 -24 6", [], { h: 58, dy: 2, fov: 40, over: lit(700, 1070, 0.9, 90, [980, 790]), z: [1, 1.08] }),
  S("with one little person", "aft wide 8 16", [you("calm")], { h: 7.5, z: [1.14, 1] }),
  S("Well you say", "rail half 8 3", [you("calm")], { h: 1.6, under: sea }),
  S("You cant think", "rail big 4 2", [you("calm", { f: { lid: 0.3, mouth: "rest", gaze: [0.3, -0.4] } }), sus({ x: 0.62, y: 0.55, z: -0.2, s: 0.34, look: undefined } as any)], { h: 1.4, under: sea, add: [["box", { s: [0.5, 0.55, 0.45], at: [11.38, 0, 11.9], col: "#3FA7C4" }]], z: [1, 1.08] }),
  S("You stay up", "rail full 8 3", [you("calm", { x: -0.4 }), sus({ x: 0.5, z: 0.1 })], { h: 2.8, mood: "dusk" }),
  S("You dont want", "rail half -6 3", [you("wave")], { h: 1.8, mood: "dusk" }),
  S("Itd be rude", "sea 30 6 10", [], { h: 24, dy: -15, mood: "dusk", over: (x, c) => { for (const [i, px] of [620, 1240].entries()) { const u = (c.t * 0.75 + i * 0.35) % 1.3; if (u < 1) swim(x, c, "dolphin", px + 380 * (u - 0.5), 760 - 300 * Math.sin(u * Math.PI), 105, { rot: 46 - 92 * u } as any); } } }),
] as List;
void [who, it, think, FISHER];
