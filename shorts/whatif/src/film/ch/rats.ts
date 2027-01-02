import { S, Y, you, who, sus, cat, it, art, mob, start, now, count, think, label, both, go, mixN, INK, LIGHT, P, NIGEL, BOSS, NEWS, PROF, FAR, type List } from "../ship/all";
start(); now({ day: null, you: Y.b2 });
const NG = (a: string, o: any = {}) => who(NIGEL, a, o), BS = (a: string, o: any = {}) => who(BOSS, a, o);
const O = { dy: 0.22 };
// front pages
const page = (rows: [string, number][], pic2: boolean, y = 0) => (P0: any) => { const r = (a: number, b: number, w: number, h: number, c: string, l = false) => { const q = new Path2D(); q.rect(a, b, w, h); P0.fill(q, c); if (l) P0.line(q); }; r(-0.62, 0, 1.24, 1.5, "#F7F1E2", true); r(-0.54, 1.36, 1.08, 0.02, INK); label(P0, "THE DAILY NEWS", [0, 1.42], 0.075, INK, 1); rows.forEach(([t, s], i) => label(P0, t, [0, 1.18 - i * 0.24 + y], s, INK, 1.1)); if (pic2) { r(-0.5, 0.1, 0.56, 0.5, "#9CCBE6"); r(-0.5, 0.1, 0.56, 0.16, "#2A7FAE"); r(-0.42, 0.22, 0.38, 0.1, "#FFFFFF"); r(-0.3, 0.32, 0.18, 0.08, "#FFFFFF"); for (let i = 0; i < 6; i++) r(0.12, 0.54 - i * 0.08, 0.4 - (i % 3) * 0.06, 0.025, "#8A84A8"); } };
const real = { day: "TRUE STORY" };
const family = (n: number, w: number, o: any = {}) => [...Array(n)].map((_, i) => sus({ x: -w / 2 + ((i * 0.618) % 1) * w, z: -2.4 + (i / n) * 3.2, s: 0.34 + 0.1 * ((i * 0.37) % 1), ...o, t: undefined } as any));
export default [
  S("Nigel runs", "street wide 20 4", [NG("run", { x: -4.4, v: 2.9 })], { h: 4.4, dy: 0.3, mood: "dusk", z: [1, 1] }),
  S("Hes still", "street low 12", [NG("run", { x: -1.7, v: 1.5 })], { h: 1.3, mood: "dusk" }),
  S("It didnt sink", "office half 8", [NG("show:satpic=ship", { x: -0.2, f: { lid: 0, mouth: "open", browL: { h: 0.08, r: 0 }, browR: { h: 0.08, r: 0 } } })], { h: 1.9, ...O }),
  S("The boss looks", "office half -6", [BS("read:satpic=ship")], { h: 1.7, ...O }),
  S("It cant be", "office half 6", [BS("point", { x: -0.3 })], { h: 1.8, ...O }),
  S("Nigel goes", "office big 4", [NG("down")], { h: 1.3, dy: 0.1, over: (x, c) => { x.globalCompositeOperation = "multiply"; const k = go(c.t, 0.2, 1.1), g = x.createRadialGradient(960, 560, 60, 960, 560, 420); g.addColorStop(0, `rgba(255,110,100,${0.6 * k})`); g.addColorStop(1, "rgba(255,110,100,0)"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); } }),
  S("So whats alive", "office half -4", [BS("think")], { h: 1.7, ...O, over: think(1480, 320, 190, (P0, x) => { x.fillStyle = INK; x.font = "800 1px Poppins"; x.save(); x.scale(1, -1); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", 0, 0.05); x.restore(); void P0; }, { from: 0.8, tail: [1180, 430] }) }),
  S("And this parts", "deck half 8", [you("finger")], { h: 1.7, day: "DAY 99", plate: { off: true } }),
  S("When that real", "office 1.7 4 2", [art({ x: 0, y: 0.5, z: 0.3, s: 1 }, page([["GHOST SHIP", 0.17], ["FULL OF RATS", 0.16]], true))], { h: 1.9, dy: 0.5, ...real, z: [1, 1.1] }),
  S("Hungry ones", "office rat 6 4", [art({ x: 0, y: 0.1, z: 0.2, s: 0.01 }, () => {}), sus({ x: 0, z: 0.2, s: 0.5 })], { h: 0.9, ...real }),
  S("They said it was", "sea 90 8 5", [], { h: 70, dy: -4, mood: "grey", ...real, add: [["ship", { at: [0, 0, 0], ry: 0.5 }]] }),
  S("It was on the", "street full 10", [who(P.STREET[1], "read:newspaper=RATS|SHIP", { x: -0.9 }), who(P.STREET[4], "read:newspaper=RATS|SHIP", { x: 0.1, z: -0.2 }), who(P.STREET[6], "read:newspaper=RATS|SHIP", { x: 1.1 })], { h: 2.7, ...real }),
  S("There was never", "deck wide 10 5", [], { h: 5, ...real, mood: "grey" }),
  S("But it was a very", "office 1.3 -4 2", [art({ x: 0, y: 0.5, z: 0.3, s: 1 }, page([["GHOST SHIP", 0.17], ["FULL OF RATS", 0.16]], true))], { h: 1.3, dy: 0.95, ...real }),
  S("So by Friday", "street full -8", [mob(7, ["watch", "gasp", "hold", "sad"], { w: 5, d: 1.4, seed: 7 })], { h: 3 }),
  S("The Jolly Duchess", "news half 6", [who(NEWS, "calm", { z: -0.2 })], { h: 1.8, dy: 0.2 }),
  S("A professor", "news half -8", [who(PROF, "calm", { x: 0 })], { h: 1.8, dy: 0.2 }),
  S("One rat can", "news half 6", [who(PROF, "pointup", { x: -0.5 })], { h: 1.9, dy: 0.25, over: count((c) => String(Math.round(mixN(1, 60, go(c.t, 0.5, 2.2)))), { x: 1440, y: 330 }) }),
  S("And those babies", "plain full 6", family(9, 3.6), { h: 2.3, dy: -0.25 }),
  S("So by now", "plain wide 6 9", family(46, 8.6), { h: 4.2, dy: -0.5 }),
  S("And theyve moved", "news half -4", [who(PROF, "open", { x: 0 })], { h: 1.9, dy: 0.2, z: [1, 1.1] }),
  S("People buy traps", "street half 10", [who(P.STREET[3], "show:trap", { x: -0.5 }), who(P.STREET[5], "show:trap", { x: 0.7 })], { h: 2.1, dy: 0.1 }),
  S("People buy cats", "street full 6", [who(P.STREET[0], "happy", { x: -0.9 }), cat({ x: -0.1, z: 0.3 }), cat({ x: 0.8, z: 0.2 }), who(P.STREET[2], "calm", { x: 1.6 })], { h: 2.6 }),
  S("The cats look", "street rat 4 4", [cat({ x: -0.45, z: 0.2, shock: 1 }), cat({ x: 0.5, z: 0.1, shock: 1 })], { h: 1.1, dy: 0.15 }),
  S("Somebody draws", "news 1.4 4 2", [art({ x: 0, y: 0.5, z: 0.4, s: 1 }, (P0, x, c, k) => { page([["ARTIST'S IDEA", 0.13]], false)(P0); void [x, c, k]; }), sus({ x: 0, y: 0.68, z: 0.44, s: 0.52 })], { h: 1.6, dy: 0.55 }),
  S("Theyve got little", "news 1 0 2", [art({ x: 0, y: 0.5, z: 0.4, s: 1 }, page([], false)), sus({ x: -0.3, y: 0.66, z: 0.44, s: 0.36 }), sus({ x: 0.28, y: 0.66, z: 0.44, s: 0.36 }), it("hat", { x: -0.25, y: 1.09, z: 0.46, s: 0.26 }), it("hat", { x: 0.33, y: 1.09, z: 0.46, s: 0.26 })], { h: 1.1, dy: 0.65 }),
  S("Its a person", "street half 8", [NG("shout")], { h: 1.9, dy: 0.25 }),
  S("That was Nigel", "street half -6", [NG("sad", { x: 0 })], { h: 1.7, dy: 0.25 }),
  S("And out on the sea", "aft full 10 8", [you("lounge", { x: -0.25, z: 0, y: 0.36 })], { h: 3, dy: -0.2, day: "DAY 103", plate: { off: true }, add: [["sunbed", { x: -72, z: 0, ry: 1.5 }]] }),
  S("with Susan", "aft half 6 10", [you("lounge", { x: -0.25, z: 0, y: 0.36 }), sus({ x: 0.12, y: 0.86, z: 0.14, s: 0.34 })], { h: 1.9, dy: -0.25, day: "DAY 103", plate: { off: true }, add: [["sunbed", { x: -72, z: 0, ry: 1.5 }]] }),
  S("Any day now", "aft wide 6 14", [you("lounge", { x: -0.25, z: 0, y: 0.36 }), sus({ x: 0.12, y: 0.86, z: 0.14, s: 0.34 })], { h: 5.4, day: "DAY 103", plate: { off: true }, add: [["sunbed", { x: -72, z: 0, ry: 1.5 }]], z: [1.1, 1] }),
] as List;
void [both, LIGHT, FAR];
