import { S, Y, you, who, sus, it, art, start, now, count, go, mixN, INK, TREVOR, CAPT, CREW, KIDS, splash, FAR, type List } from "../ship/all";
import { chart } from "../ship/big";
start(); now({ day: "DAY 130", you: Y.b2, off: true });
const T = (a: string, o: any = {}) => who(TREVOR, a, o);
const bins: any = { add: [["bin", { x: -3.4, z: 5.6, col: "#3FA052" }], ["bin", { x: -0.5, z: 5.6, col: "#2F6FC8" }]] };
const shore = { day: null, mood: "grey", plate: { off: false } } as any;
const old = { day: "1886", mood: "dusk", plate: { off: false } } as any;
const letter = (lines: [string, number][]) => (P0: any, x: any) => { const q = new Path2D(); q.roundRect(-0.62, 0, 1.24, 0.95, 0.03); P0.fill(q, "#FFF7DF"); P0.line(q); x.save(); x.scale(1, -1); x.fillStyle = INK; x.textAlign = "center"; x.textBaseline = "middle"; lines.forEach(([t, s], i) => { x.font = `800 ${s}px Poppins`; x.fillText(t, 0, -0.95 + (0.95 * (i + 0.75)) / (lines.length + 0.5)); }); x.restore(); };
const write = (w: string, n: string, lines: [string, number][], o: any = {}) => S(w, "table 1.15 2 4", [art({ x: 0, y: 0.86, z: 0.35, s: 0.95 }, letter(lines))], { h: 1.25, dy: 0.78, z: [1, 1.1], over: count(() => n, { x: 172, y: 300, size: 74 }), ...o });
const bob = (x: number, z: number, s = 1, i = 0) => (c: any, q: any) => (it("bottle", { x: x + 0.3 * c.t, y: -15.05 + 0.1 * Math.sin(c.T * 2 + i), z, s, rot: 60 + 10 * Math.sin(c.T * 1.6 + i) }) as any)(c, q);
export default [
  S("Day one hundred", "aft wide 8 8", [you("calm", { x: -0.6 }), sus({ x: 0.6, z: 0.2 })], { h: 5 }),
  S("Nobodys come", "aft half 6", [you("blank")], { h: 1.6 }),
  S("So you try", "cabin half 8", [you("pointup")], { h: 1.9, dy: 0.1 }),
  S("You write", "table half 6", [you("siteat:pen", { z: -0.35, p: { armR: { to: [-0.2, 0.98], bend: -1, hand: "grip", front: true, hold: { name: "pen" } } }, f: { lid: 0.5, mouth: "line", gaze: [-0.2, -0.9] } }), it("letter", { x: -0.2, y: 0.84, z: 0.3, s: 0.5 })], { h: 1.5, dy: 0.1 }),
  S("you put it in", "table 1 4 4", [it("bottle", { x: 0, y: 1.14, z: 0.3, s: 1.1 })], { h: 1.3, dy: 0.75 }),
  S("and you throw it", "rail half 6", [you("show:bottle", { on: { far: "throw" } })], { h: 2.2, dy: 0.2 }),
  S("It lands on", "deck 2 10 6", [it("bottle", { x: 0, y: 0.17, z: 0.2, s: 0.8, rot: 78, fall: [0, 3] })], { h: 1.8, dy: -0.1 }),
  S("You go and get", "deck full 8", [you("walk", { x: -1.5, v: 0.9 }), it("bottle", { x: 0.9, y: 0.12, z: 0.2, s: 0.55, rot: 78 })], { h: 2.9 }),
  S("You throw it again", "rail half -6", [you("throw"), it("bottle", { x: 0.9, y: 1.9, z: -0.5, s: 0.4, v: 2.4, vy: 1.2, spin: 400 })], { h: 2.6, dy: 0.35, dx: 0.3 }),
  S("Now this does", "deck half 8", [you("calm")], { h: 1.6 }),
  S("It just isnt", "sea 3 6 22", [bob(0, 0, 1)], { h: 2.4, dy: -15.9, dx: 0.3 }),
  S("In 1886", "deck full 10", [who(CREW[1], "blank", { x: -1.1 }), who(CAPT, "show:bottle", { x: 0.1, on: { threw: "throw" } }), who(CREW[3], "blank", { x: 1.3, yaw: -16 })], { h: 3, dy: 0.1, ...old }),
  S("Somebody found", "beach 1.6 6 8", [it("bottle", { x: 0, y: 0.2, z: 0.4, s: 1, rot: 64 })], { h: 1.6, dy: -0.25, day: "2018", plate: { off: false } }),
  S("Thats a hundred", "beach 1.2 -4 6", [it("bottle", { x: 0, y: 0.2, z: 0.4, s: 1, rot: 64 })], { h: 1.9, dy: 0.05, day: null, plate: { off: false }, over: count((c) => Math.round(mixN(0, 132, go(c.t, 0.1, 1.9))) + " YEARS", { y: 260, size: 150 }) }),
  S("You look at Susan", "deck half 6", [you("sideL", { x: -0.5, f: { lid: 0.3, mouth: "line", gaze: [0.6, -0.7] } }), sus({ x: 0.75, z: 0.2, s: 0.5 })], { h: 2.4, dy: -0.25 }),
  S("Wed better", "deck half -6", [you("calm", { x: -0.3 })], { h: 1.6 }),
  S("So you do three", "table full 8", [you("calm", { z: -0.35 }), ...[...Array(22)].map((_, i) => it("bottle", { x: -0.65 + (i % 11) * 0.13, y: 0.885, z: 0.1 + Math.floor(i / 11) * 0.22, s: 0.3 }))], { h: 2.2, dy: 0.05, over: count((c) => String(Math.round(mixN(1, 300, go(c.t, 0.1, 1.5)))), { y: 210, size: 160 }) }),
  write("The first one", "No. 1", [["HELP.", 0.16], ["I'M STUCK ON A", 0.105], ["CRUISE SHIP.", 0.105], ["PLEASE TELL", 0.105], ["SOMEBODY.", 0.105]]),
  write("The fiftieth", "No. 50", [["HELP.", 0.2], ["SHIP.", 0.2], ["ME.", 0.2]]),
  write("The two hundredth", "No. 200", [["SUSAN IS LOVELY.", 0.1], ["SUSAN HAS A SOCK.", 0.1], ["SUSAN WON BINGO.", 0.1], ["SUSAN. SUSAN.", 0.1], ["P.S. HELP", 0.085]]),
  S("And they bob", "sea wide 8 14", [...Array(14)].map((_, i) => bob(-5 + i * 0.8, -1 + i * 0.25, 0.75, i)), { h: 6, dy: -16.8 }),
  S("And three weeks", "beach full 8 6", [it("bottle", { x: 0.3, y: 0.18, z: 0.4, s: 0.9, rot: 62 })], { h: 2.6, ...shore, dy: -0.2 }),
  S("A real beach", "beach wide 10 5", [T("walk", { x: 2.6, v: -0.8 }), it("bottle", { x: -0.8, y: 0.12, z: 0.4, s: 0.6, rot: 62 })], { h: 4, ...shore }),
  S("He picks it", "beach low 6", [T("walk", { x: 0.25, v: 0 }), it("bottle", { x: -0.3, y: 0.05, z: 0.4, s: 0.7, rot: 62, vy: 0.35 })], { h: 1.3, ...shore }),
  S("He takes out", "beach hand 4", [it("bottle", { x: 0, y: 0.75, z: 0.3, s: 1 })], { h: 1.2, dy: 0.25, ...shore }),
  S("He unrolls", "beach 1.1 -4 3", [art({ x: 0, y: 0.7, z: 0.3, s: 0.9 }, letter([["HELP.", 0.16], ["I'M STUCK ON A", 0.105], ["CRUISE SHIP.", 0.105], ["PLEASE TELL", 0.105], ["SOMEBODY.", 0.105]]))], { h: 1.25, dy: 0.66, ...shore }),
  S("And its Trevor", "beach half 8", [T("read:letter", { on: { trevor: "calm" } })], { h: 1.9, dy: 0.3, ...shore }),
  S("Trevor reads it", "beach half -6", [T("read:letter")], { h: 1.7, dy: 0.3, ...shore }),
  S("Trevor reads it", "beach big 4", [T("read:letter")], { h: 1.35, dy: 0.15, ...shore }),
  S("Trevor looks", "beach wide 12 5", [T("down", { x: -0.6, yaw: 168, f: { lid: 0.3, mouth: "rest" } })], { h: 4.6, ...shore, z: [1.12, 1] }),
  S("Litter", "beach half 6", [T("calm")], { h: 1.6, dy: 0.3, ...shore }),
  S("And he puts it", "beach full 6", [T("press", { x: -0.45, yaw: 50 })], { h: 2.8, dy: 0.05, ...shore, add: [["bin", { x: -1.3, z: 5.9, col: "#3FA052" }]] }),
  S("To be fair", "beach full -6", [T("point", { x: -0.5, yaw: 40 }), it("page", { x: -1.4, y: 1.15, z: -0.1, s: 0.55, text: "GLASS" }), it("page", { x: 1.5, y: 1.15, z: -0.1, s: 0.55, text: "PAPER" }), it("bottle", { x: -1.4, y: 0.9, z: -0.3, s: 0.55 })], { h: 2.9, dy: 0.1, ...shore, ...bins }),
  S("and the paper", "beach 1.7 6 6", [it("page", { x: 1.5, y: 0.35, z: 0.2, s: 0.55, text: "PAPER" }), it("letter", { x: 1.5, y: 0.95, z: -0.3, s: 0.6, fall: [0.3, 0.8] })], { h: 2, dx: 1.5, dy: 0.15, ...shore, ...bins }),
  S("There are still", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.45, line: 0, zoom: 1.1 }); }, over: count(() => "299", { y: 300 }) }),
  S("So if you ever", "beach half 10", [who(KIDS[0], "show:bottle")], { h: 1.6, dy: -0.1, day: null, plate: { off: false } }),
  S("do read", "beach 1.1 4 3", [art({ x: 0, y: 0.7, z: 0.3, s: 0.9 }, letter([["PLEASE", 0.17], ["TURN OVER", 0.17]]))], { h: 1.3, dy: 0.66, day: null, plate: { off: false } }),
] as List;
void [splash, FAR];
