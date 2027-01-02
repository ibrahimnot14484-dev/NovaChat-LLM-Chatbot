import { S, Y, you, who, it, art, start, now, count, go, mixN, both, BOSS, NEWS, LADY, GOVT, P, FAR, INK, glow, say, type List, type X, type Ctx } from "../ship/all";
import { planeArt, chart, under, swim } from "../ship/big";
start(); now({ day: "DAY 19", off: true });
const B = (o: any = {}) => it("beacon", { x: 0, y: 0.3, z: 0, s: 1.1, ...o });
const real = { day: "TRUE STORY", plate: { off: true } };
const mist = (k: number) => (x: X, c: Ctx) => { for (let i = 0; i < 9; i++) { const px = ((i * 331 + c.T * 30 * (1 + (i % 3))) % 2500) - 300, py = 120 + (i * 197) % 900, g = x.createRadialGradient(px, py, 20, px, py, 430); g.addColorStop(0, `rgba(236,240,250,${0.34 * k})`); g.addColorStop(1, "rgba(236,240,250,0)"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); } };
const ping = (x: X, c: Ctx, px: number, py: number, col = "#FF5A3A") => { for (let i = 0; i < 3; i++) { const u = (c.T * 0.7 + i / 3) % 1; x.globalAlpha = 1 - u; x.strokeStyle = col; x.lineWidth = 12; x.beginPath(); x.arc(px, py, 30 + 170 * u, 0, 7); x.stroke(); } x.globalAlpha = 1; x.fillStyle = col; x.beginPath(); x.arc(px, py, 26, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); };
const space = (beam: boolean) => (x: X, c: Ctx) => { const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#120B42"); g.addColorStop(1, "#2A2A86"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 90; i++) { x.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(c.T * 1.2 + i)); x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc((i * 733) % 1920, (i * 397) % 700, 2 + (i % 3), 0, 7); x.fill(); } x.globalAlpha = 1; const e = x.createRadialGradient(960, 2100, 1200, 960, 2100, 1500); e.addColorStop(0, "#1B7CB8"); e.addColorStop(1, "#58C8EC"); x.fillStyle = e; x.beginPath(); x.arc(960, 2200, 1500, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke(); const sx = 1180 + 30 * Math.sin(c.T * 0.6), sy = 260; if (beam) for (let i = 0; i < 5; i++) { const u = (c.T * 0.8 + i / 5) % 1, px = mixN(700, sx, u), py = mixN(790, sy, u); x.globalAlpha = Math.sin(u * 3.14); x.strokeStyle = "#FF7A4A"; x.lineWidth = 12; x.beginPath(); x.arc(px, py, 40, -1.9, 0.5); x.stroke(); } x.globalAlpha = 1; ping(x, c, 700, 800); x.save(); x.translate(sx, sy); x.rotate(0.2 + 0.05 * Math.sin(c.T)); x.lineWidth = 9; x.strokeStyle = INK; for (const s of [-1, 1]) { x.fillStyle = "#3F7FD8"; x.fillRect(s > 0 ? 90 : -330, -55, 240, 110); x.strokeRect(s > 0 ? 90 : -330, -55, 240, 110); for (const q of [80, 160]) { x.beginPath(); x.moveTo((s > 0 ? 90 : -330) + q, -55); x.lineTo((s > 0 ? 90 : -330) + q, 55); x.stroke(); } } x.fillStyle = "#F4E9C8"; x.beginPath(); x.roundRect(-80, -90, 160, 180, 26); x.fill(); x.stroke(); x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(0, 120, 74, 30, 0, 0, 7); x.fill(); x.stroke(); x.restore(); };
const lamp = (x: X, c: Ctx, a = 1) => { const on = Math.sin(c.T * 8) > -0.2 ? a : 0.25; glow(x, 1530, 260, 300, "255,70,50", 0.6 * on); x.fillStyle = on > 0.5 ? "#FF4A32" : "#8A2A2A"; x.beginPath(); x.arc(1530, 260, 62, 0, 7); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); };
const roof = { h: 1.7 };
export default [
  S("Day nineteen", "far 70 -24 10", [], { h: 60, dx: 10 }),
  S("You find a yellow", "top half 10", [you("show:beacon")], roof),
  S("Its about the size", "top 1 4 6", [B({ x: -0.35, y: 0.2 }), it("bun", { x: 0.42, y: 0.1, s: 1.2 })], { h: 1.1, dy: 0.02, over: (x) => say(x, "=", 985, 560, 170) }),
  S("Its got one", "top 0.7 2 6", [B({ y: 0.25 })], { h: 0.8, dy: 0.1, z: [1, 1.15] }),
  S("And its the best", "top half -6", [you("show:beacon", { f: { lid: 0.1, mouth: "smile", gaze: [-0.7, 0] } })], { h: 1.5 }),
  S("Its an emergency", "top 1 -4 4", [B({ y: 0.28, text: "on" })], { h: 1.1, dy: 0.12 }),
  S("It talks to", "far wide", [], { flat: space(true) }),
  S("It tells them", "far wide", [], { flat: space(true), over: (x, c) => { if (c.word("which") > 0) say(x, "JOLLY DUCHESS", 640, 650, 84); if (c.word("trouble") > 0) say(x, "HELP!", 1500, 470, 110); } }),
  S("And it does that", "top half 6", [you("calm"), B({ x: 0.75, y: 0.3, s: 1 })], { h: 1.8, over: count((c) => Math.round(mixN(0, 48, go(c.t, 0.3, 2.3))) + " H", { x: 1500, y: 260 }) }),
  S("You press", "top half 8", [you("press", { x: -0.45 }), B({ x: 0.18, y: 0.55, s: 1 })], { h: 1.6, add: [["box", { s: [0.7, 0.38, 0.5], at: [-45.8, 3, 7.9], col: "#FFF8EA" }]] }),
  S("A little light", "top 0.7 2 6", [B({ y: 0.25, text: "on" })], { h: 0.8, dy: 0.1 }),
  S("Thats that", "top half -8", [you("hips")], roof),
  S("You get dressed", "cabin half 8", [you("calm", { f: { lid: 0.3, mouth: "smirk" } })], { you: Y.hat, h: 1.7 }),
  S("You pack", "cabin full 10", [you("down", { x: -0.3 }), it("suitcase", { x: 0.75, y: 0.36, s: 0.62 })], { h: 2.2 }),
  S("You do your hair", "cabin face 4", [you("show:brush", { f: { lid: 0.5, mouth: "smirk" } })], { h: 1.2 }),
  S("You sit on", "deck full 10", [you("calm", { y: 0.34, p: { seat: true } }), it("suitcase", { x: 0, y: 0.36, z: -0.05, s: 0.8 })], { h: 2.9, z: [1.14, 1] }),
  S("Heres what happens", "office wide 12 5", [who(GOVT, "calm", { x: 0.4, z: -2.1 })], { h: 3.4, day: "ON LAND", dy: 0.1 }),
  S("A light goes", "office half 8", [who(GOVT, "sideL", { z: 0.1, on: { light: "huh" } })], { h: 1.8, dy: 0.25, day: "ON LAND", over: (x, c) => lamp(x, c, c.word("light") > 0 ? 1 : 0.2) }),
  S("It says", "office half 8", [who(GOVT, "blank", { z: 0.1 })], { h: 1.8, dy: 0.25, day: "ON LAND", over: (x, c) => { lamp(x, c); say(x, "JOLLY DUCHESS", 960, 900, 130); } }),
  S("Now this beacons", "top 1 6 5", [B({ y: 0.28, text: "on" })], { h: 1.1, dy: 0.12 }),
  S("If a ship sinks", "far wide", [], { flat: (x, c) => { under(x, c, { life: 1 }); const u = go(c.t, 0.3, 2.9); x.save(); x.translate(960, 860 + 120 * u); x.rotate(-0.25); ship2(x, 1); x.restore(); x.save(); x.translate(1180 + 50 * Math.sin(c.T * 2), mixN(780, 150, u)); x.scale(210, -210); B0(x, false); x.restore(); } }),
  S("and switches", "sea 3 10 5", [it("beacon", { x: 0, y: -14.7, z: 0, s: 2.2, text: "on", swing: 1, t: null })], { h: 3, dy: -14.0 }),
  S("So if a ships", "far 90 -30 5", [], { h: 90, dy: 8 }),
  S("and its beacon", "top 0.7 -4 6", [B({ y: 0.25, text: "on" })], { h: 0.8, dy: 0.1 }),
  S("what does that", "office full 10", [who(GOVT, "shrug", { x: -0.8, z: 0.5 }), who(LADY, "shrug", { x: 0.9, z: 0.5, yaw: -14 })], { h: 2.9, dy: 0.1, day: "ON LAND" }),
  S("Its sunk", "office half 6", [who(BOSS, "shrug", { z: 0.3 })], { h: 1.7, dy: 0.3, day: "ON LAND" }),
  S("And thats true", "deck half 6", [you("pointup")], { day: null }),
  S("The real empty", "far 100 26 6", [], { ...real, h: 100, dy: 10, mood: "grey" }),
  S("Two signals", "far wide", [], { ...real, flat: (x, c) => { chart(x, c, { home: false, ship: false, zoom: 1.02 }); ping(x, c, 860, 520); if (c.t > 0.7) ping(x, c, 1010, 600); } }),
  S("and people thought", "far wide", [], { ...real, flat: (x, c) => { under(x, c, { dark: 0.4, life: 1 }); x.save(); x.translate(960, 850); x.rotate(0.14); ship2(x, 1); x.restore(); swim(x, c, "fish", 400 + c.t * 120, 420, 90, { col: "#FFC93A" }); swim(x, c, "fish", 300 + c.t * 130, 560, 70, { col: "#FF8A5A" }); } }),
  S("They send one", "sea 40 0 2", [], { h: 30, dy: 4, z: [1, 1], over: (x, c) => planeArt(x, c, mixN(300, 1500, c.u), 380, 1.5) }),
  S("You hear it", "cabin half 6", [you("lookup")], { h: 1.6 }),
  S("You run out", "deck full 12", [you("run", { x: -1.8, v: 1.9 })], { h: 3, mood: "grey" }),
  S("You jump up", "deck full 6", [you("waveup", { hop: 0.4 })], { h: 3.3, mood: "grey", over: mist(0.7) }),
  S("You wave both", "deck half -6", [you("waveup")], { h: 2, mood: "grey", over: mist(0.9) }),
  S("Its foggy", "fog wide 10 5", [you("calm")], { h: 5, over: mist(1.6) }),
  S("The plane sees", "far wide", [], { flat: (x, c) => { cloudy(x, c); planeArt(x, c, mixN(700, 1100, c.u), 330, 1.5); } }),
  S("You see a", "fog half 6", [you("lookup")], { h: 1.7, over: mist(1.8) }),
  S("The plane goes", "far wide", [], { flat: (x, c) => { cloudy(x, c); planeArt(x, c, mixN(1200, -200, c.u), 330, 1.3, true); } }),
  S("And that night", "news wide 6 4", [who(NEWS, "calm")], { h: 3.6, dy: 0.3, day: "ON LAND" }),
  S("The empty cruise", "news half 4", [who(NEWS, "calm", { f: { lid: 0.2, mouth: "rest" }, on: { weather: "happy" } })], { h: 1.9, dy: 0.35, day: "ON LAND", z: [1, 1.1] }),
  S("So thats what", "top half 6", [you("show:beacon", { f: { lid: 0.3, mouth: "line", gaze: [-0.7, -0.1] } })], { h: 1.6, mood: "dusk" }),
  S("You told the", "far 200 -18 5", [], { h: 150, dy: 24, mood: "dusk", z: [1.16, 1] }),
] as List;
function ship2(x: X, s: number) { x.save(); x.scale(s, s); x.lineWidth = 11; x.lineJoin = "round"; x.strokeStyle = INK; const f = (c: string, p: [number, number][]) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); }; f("#E5402E", [[-250, -230], [-170, -230], [-160, -110], [-260, -110]]); f("#FFF8EA", [[40, -190], [240, -190], [260, -110], [30, -110]]); f("#FFF8EA", [[-430, -110], [470, -110], [350, 90], [-400, 90]]); f("#1F8A8C", [[-410, 30], [385, 30], [350, 90], [-400, 90]]); x.fillStyle = "#2E6F9A"; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(-350 + i * 62, -45, 15, 0, 7); x.fill(); } x.restore(); }
function B0(x: X, on: boolean) { const q = new PenB(x, 210, [-0.64, 0.77], INK, 0.05); drawB(q, "beacon", on ? { text: "on" } : {}); }
import { Pen as PenB, drawProp as drawB } from "../ship/all";
function cloudy(x: X, c: Ctx) { const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#7FC0F4"); g.addColorStop(1, "#E4F2FC"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); for (const [y, k, s, col] of [[820, 14, 220, "#C9D8F2"], [960, 30, 260, "#E8EEFB"], [1080, 52, 300, "#FFFFFF"]] as [number, number, number, string][]) { x.fillStyle = col; for (let i = -2; i < 12; i++) { x.beginPath(); x.arc(i * 210 - ((c.T * k) % 210), y + 50 * Math.sin(i * 2.3), s * (0.75 + 0.25 * Math.sin(i * 1.7)), 0, 7); x.fill(); } } }
void [art, both, P, FAR];
