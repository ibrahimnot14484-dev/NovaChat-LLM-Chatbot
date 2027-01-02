import { S, Y, you, who, sus, cap, it, art, start, now, count, go, mixN, thud, splash, rng, blob, circle, oval, INK, Pen, LIGHT, P, FAR, type List, type X, type Ctx, type Who } from "../ship/all";
import { put, mini, creep } from "../ship/big";
start(); now({ day: "DAY 230", you: Y.b3, off: true });
const R4 = { roll: 4 };
/** the top of the water catches the light */
const rings = (h: number): Who => art({ x: 0, y: h, z: 0, s: 1, box: [-5, 5, -2, 1] }, (Q, _x, c) => { for (let i = 0; i < 16; i++) { const a = -4.4 + ((i * 2.77) % 8.8) + 0.1 * Math.sin(c.T * 1.6 + i), b = 0.02 - ((i * 0.618) % 1) * 0.75, l = 0.18 + ((i * 0.37) % 0.3); Q.line(blob([[a - l, b], [a, b + 0.02 * Math.sin(c.T * 3 + i)], [a + l, b]], false, 4), "#6FB4E8", 0.022); } });
const H = (w: string, size: string, h: number, who: Who[], o: any = {}) => S(w, `hold ${size}`, [...who.map((f): Who => (c, q) => { const r: any = (f as any)(c, q); for (const a of Array.isArray(r) ? r : [r]) if (a) a.shadow = false; return r; }), rings(h)], { mood: "night", add: [["water", h]], ...o });
/** the hole: a torn round hole in the wall with the sea coming in */
const hole = (x: number, y: number, z: number, s = 1) => art({ x, y, z, s, box: [-2, 2.6, -3, 2] }, (Q, _x, c) => { const q = blob([[-0.34, 0.02], [-0.22, 0.27], [0.05, 0.33], [0.3, 0.2], [0.35, -0.08], [0.16, -0.31], [-0.12, -0.3], [-0.3, -0.16]], true, 5); Q.fill(q, "#12265E"); Q.line(q, INK, 0.05); const t = c.T * 9, w = (k: number) => 0.03 * Math.sin(t + k); const j = blob([[-0.2, 0.16], [0.16, 0.18], [0.4, -0.2 + w(1)], [0.56, -0.9 + w(2)], [0.66, -2.2], [-0.5, -2.2], [-0.36, -0.9 + w(3)], [-0.3, -0.2]], true, 8); Q.fill(j, Q.lin([0, 0.2], [0, -2], [[0, "#E8FBFF"], [0.3, "#7FDCEE"], [1, "#3FA8C8"]])); Q.line(j, INK, 0.045); for (let i = 0; i < 5; i++) { const u = (c.T * 1.5 + i * 0.2) % 1; Q.line(blob([[-0.22 + i * 0.12, 0.05 - u * 1.7], [-0.26 + i * 0.14, -0.3 - u * 1.7]], false, 3), "#FFFFFF", 0.04); } });
const flat = (w: string, f: (x: X, c: Ctx) => void, o: any = {}) => S(w, "far wide", [], { flat: creep((x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#BFEAF6"); g.addColorStop(0.42, "#DDF5FA"); g.addColorStop(0.42, "#2F9CC4"); g.addColorStop(1, "#145A92"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); f(x, c); x.restore(); }), ...o });
/** the ship cut open: nine rooms with thick walls; fill = how full each one is */
const cut = (x: X, c: Ctx, fill: (i: number) => number, door = 0) => { x.save(); x.translate(960, 560); x.rotate(0.045 * (1 - door * 0.3)); x.lineJoin = "round"; const hull = new Path2D("M -760 -130 L -700 190 Q -690 230 -640 230 L 600 230 Q 700 200 810 -150 Z"); x.fillStyle = "#FFF8EA"; x.fill(hull); x.save(); x.clip(hull); for (let i = 0; i < 9; i++) { const a = -700 + i * 160, f = fill(i); x.fillStyle = i % 2 ? "#FFE3B0" : "#FFD48C"; x.fillRect(a, -90, 142, 300); if (f > 0) { x.fillStyle = "#37A6D2"; x.beginPath(); x.moveTo(a, 210); const y = 210 - 300 * f; for (let k = 0; k <= 8; k++) x.lineTo(a + (142 * k) / 8, y + 7 * Math.sin(c.T * 5 + k)); x.lineTo(a + 142, 210); x.fill(); } } x.restore(); x.strokeStyle = INK; x.lineWidth = 13; for (let i = 0; i < 9; i++) x.strokeRect(-700 + i * 160, -90, 142, 300); x.lineWidth = 17; x.stroke(hull); x.fillStyle = "#FFFFFF"; for (const [a, b, w, h] of [[-420, -240, 760, 110], [-260, -330, 480, 92]]) { x.fillRect(a, b, w, h); x.strokeRect(a, b, w, h); for (let k = 0; k < w / 90 - 1; k++) { x.fillStyle = "#3FB8AF"; x.fillRect(a + 40 + k * 90, b + 34, 44, 40); x.fillStyle = "#FFFFFF"; } } x.fillStyle = "#E5402E"; x.fillRect(-90, -470, 110, 140); x.strokeRect(-90, -470, 110, 140); x.restore(); };
const bathArt = (Q: Pen) => { const q = blob([[-1, 0.5], [-0.86, -0.3], [-0.6, -0.5], [0.6, -0.5], [0.86, -0.3], [1, 0.5]], true, 3); Q.fill(q, "#FFFFFF"); Q.line(q, INK, 0.06); const w = new Path2D(); w.ellipse(0, 0.47, 0.96, 0.13, 0, 0, 7); Q.fill(w, "#37B7E0"); Q.line(w, INK, 0.05); for (const s of [-0.6, 0.6]) { Q.fill(circle([s, -0.56], 0.12), "#FFC93A"); Q.line(circle([s, -0.56], 0.12), INK, 0.045); } };
/** the red handle of the big door */
const bar = art({ x: 1.56, y: 0, z: -2, s: 1, box: [-0.5, 0.5, -0.1, 1.9] }, (Q, _x, c) => { const a = 0.02 * Math.sin(c.T * 40), q = blob([[0, 0], [0.04 + a, 1.38]], false, 1); Q.line(q, INK, 0.17); Q.line(q, "#E5402E", 0.1); Q.fill(circle([0.04 + a, 1.45], 0.12), "#E5402E"); Q.line(circle([0.04 + a, 1.45], 0.12), INK, 0.035); });
const pull = (o: any = {}) => you("pull", { x: 1.1, z: -1.9, ...o });
const SAD = { f: { lid: 0.35, mouth: "sad" as const } };
export default [
  S("Day two hundred and thirty", "table full 8", [you("siteat:spoon", { z: -0.35 })], { h: 2.3, dy: 0.05 }),
  S("You drop a pea", "table 1 4 4", [it("pea", { x: 0, y: 0.86, z: 0.35, s: 0.7, fall: [0.2, 0.6] })], { h: 1, dy: 0.65 }),
  S("The pea rolls off", "table 1 -4 4", [it("pea", { x: 0.3, y: 0.86, z: 0.4, s: 0.7, v: -0.62, spin: 300 })], { h: 1.6, dy: 0.4, ...R4 }),
  S("It rolls across", "buf 1 8 4", [it("pea", { x: 1.2, y: 0.06, z: 1, s: 0.8, v: -1, spin: 400 })], { h: 1.3, dy: -0.15, dz: 1, ...R4 }),
  S("It rolls out", "corr 1 6 4", [it("pea", { x: 0.9, y: 0.06, z: 0.6, s: 0.8, v: -0.8, spin: 400 })], { h: 1.3, dy: -0.1, ...R4 }),
  S("Thats odd", "table half 6", [you("huh", { z: -0.35 })], { h: 1.5, dy: 0.05 }),
  S("You put down", "table half -6", [you("down", { x: -0.2, z: -0.35 }), it("tomato", { x: 0.35, y: 0.86, z: 0.3, s: 0.9 })], { h: 1.6, dy: 0.05 }),
  S("Off it goes", "table 1 4 4", [it("tomato", { x: 0.5, y: 0.86, z: 0.35, s: 0.9, v: -0.85, spin: 260 })], { h: 1.2, dy: 0.6, ...R4 }),
  S("The ships leaning", "far 84 20 6", [], { ...FAR, roll: 5, h: 74, z: [1, 1.06] }),
  S("You go down", "stairs full 8", [you("walk", { x: -0.3, y: 0.7, z: 1.2, yaw: 8 })], { h: 3.2, ...R4 }),
  S("And down", "corr full 4", [you("walk", { x: -1, v: 0.9 })], { h: 2.7, ...R4 }),
  S("And down", "hold full -8", [you("walk", { x: 1, v: -0.8, yaw: -70 })], { h: 3, mood: "night", ...R4 }),
  S("Past the cabins", "corr half -6", [you("walk", { x: -0.6, v: 0.9 })], { h: 1.8, ...R4 }),
  S("past the kitchens", "kit full 8", [you("walk", { x: -0.8, v: 0.9 })], { h: 2.8, ...R4 }),
  S("past the door", "door full 6", [you("walk", { x: -0.9, v: 0.7 })], { h: 2.9, ...R4 }),
  S("You hold your nose", "door half -6", [you("nose", { x: -0.3 })], { h: 1.9, dy: 0.05, ...R4 }),
  H("And at the very", "low 6 6", 0.16, [you("walk", { x: -0.5, v: 0.14 })], { h: 1.4, dy: -0.05, ...R4, over: (x: X, c: Ctx) => splash(x, c.v, [-0.3, 0.16, -2.2], c.word("splash"), 0.35) }),
  H("Its a hole", "1.2 4 3", 0.16, [hole(0, 0.95, -2.3, 0.9)], { h: 1.7, dy: 0.15, ...R4 }),
  H("Its only the size", "1.2 -4 3", 0.18, [hole(-0.45, 0.95, -2.3, 0.8), it("tray", { x: 0.6, y: 0.95, z: -2.2, s: 1 })], { h: 1.7, dy: 0.15, ...R4 }),
  flat("But a hole that", (x, c) => { cut(x, c, (i) => (i === 2 ? 0.12 : 0)); put(x, mixN(300, 420, go(c.t, 0.3, 1.5)), 690, 60, (Q) => { const q = blob([[-1.6, 0.35], [0.1, 0.35], [0.1, 0.8], [1, 0], [0.1, -0.8], [0.1, -0.35], [-1.6, -0.35]], true, 1); Q.fill(q, "#E5402E"); Q.line(q, INK, 0.16); }); }),
  flat("lets in about two", (x, c) => { for (const [i, px] of [600, 1320].entries()) { const k = go(c.t, 0.15 + i * 0.45, 0.45 + i * 0.45); if (k > 0) put(x, px, 600 - 30 * Math.sin(k * Math.PI), 290 * k, bathArt); } }),
  flat("every single second", (x, c) => { for (let i = 0; i < 26; i++) { const t = c.t - i * 0.09; if (t > 0) put(x, 130 + ((i * 617) % 1700), Math.min(980 - ((i * 211) % 420), -100 + 1500 * t * t + 300 * t), 105, bathArt, { rot: 24 * Math.sin(i * 3) }); } }),
  flat("Now a ships a bit", (x, c) => { const k = go(c.word("egg"), 0, 0.4); cut(x, c, () => 0); if (k > 0) for (let i = 0; i < 9; i++) put(x, 332 + i * 160, 610 + i * 7, 250 * k, "egg"); }),
  flat("Its split into", (x, c) => cut(x, c, () => 0), { z: [1, 1.05] }),
  flat("So if one room", (x, c) => { cut(x, c, (i) => (i === 2 ? go(c.t, 0.1, 1.9) * 0.96 : 0)); }),
  H("You find the door", "full 8", 0.3, [you("point", { x: -1.5, z: -0.2, yaw: 24 })], { h: 3.1, dy: 0.1, ...R4 }),
  H("Its made of steel", "1.6 4", 0.3, [], { h: 2.9, dy: 0.3, dz: -2.4, ...R4, shake: (c: Ctx) => 0 * c.t }),
  H("It weighs more", "half -6", 0.3, [you("blank", { x: -0.3, z: -0.4 })], { h: 1.8, dy: 0.05, ...R4 }),
  H("And it hasnt been", "full -4", 0.32, [you("push", { x: -1.5, z: -1.9, yaw: 80 })], { h: 3, dy: 0.1, dz: -1, ...R4 }),
  H("You pull", "half 6", 0.38, [bar, pull()], { h: 2, dy: 0.1, dx: 0.9, dz: -1.9, ...R4, shake: (c: Ctx) => 3 * Math.sin(c.T * 40) }),
  H("The waters at your knees", "full 8", 0.45, [you("down", { x: 0 })], { h: 2.5, ...R4 }),
  H("You pull", "half -8", 0.55, [bar, pull()], { h: 2, dy: 0.1, dx: 0.9, dz: -1.9, ...R4, shake: (c: Ctx) => 4 * Math.sin(c.T * 40) }),
  H("The waters at your tummy", "half 6", 0.72, [you("cold", { x: 0 })], { h: 1.9, ...R4 }),
  H("And Susan runs", "1.3 4 2", 0.72, [(c, q) => (sus({ x: -1.5 + c.t * 1.15, y: 1.72, z: -2.0, s: 0.46, kind: "run" }) as any)(c, q)], { h: 1.7, dy: 1.1, dz: -2, ...R4, add: [["water", 0.72], ["box", { s: [6, 0.12, 0.12], at: [0, 1.6, -4.2], col: "#E5402E" }]] }),
  H("and bites through", "1 4 2", 0.72, [sus({ x: -0.25, y: 1.72, z: -2.0, s: 0.52, look: undefined } as any), art({ x: 0.1, y: 1.9, z: -1.95, s: 1 }, (Q, _x, c) => { const g = go(c.t, 1.1, 1.3), a = blob([[-0.1, 0.06], [0.2, 0.02], [0.45, 0.16 - g * 0.3]], false, 6), b = blob([[0.47 + g * 0.1, 0.17 + g * 0.1], [0.8, 0.3], [1.1, 0.5]], false, 6); for (const q of [a, b]) { Q.line(q, INK, 0.085); Q.line(q, "#F0D9A0", 0.045); } })], { h: 1.15, dy: 1.45, dz: -2, ...R4, add: [["water", 0.72], ["box", { s: [6, 0.12, 0.12], at: [0, 1.6, -4.2], col: "#E5402E" }]] }),
  H("that was holding", "half 6", 0.78, [bar, pull()], { h: 2, dy: 0.1, dx: 0.9, dz: -1.9, ...R4, shake: (c: Ctx) => 5 * Math.sin(c.T * 40) }),
  H("Clang", "1.6 0", 0.78, [], { h: 2.9, dy: 0.3, dz: -2.4, ...R4, add: [["water", 0.78], ["box", { s: [1.9, 2.55, 0.12], at: [0, 0.1, -4.66], col: "#93A6BE" }], ["box", { s: [1.2, 0.12, 0.1], at: [0, 1.3, -4.56], col: "#E5402E" }]], shake: (c: Ctx) => thud(c.t - 0.1, 40, 0.8), over: (x: X, c: Ctx) => { const k = go(c.t, 0.05, 0.2); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(960, 330); x.rotate(-0.07); x.scale(k, k); x.font = "800 230px Poppins"; x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = 48; x.strokeStyle = INK; x.strokeText("CLANG", 0, 0); x.fillStyle = "#FFC93A"; x.fillText("CLANG", 0, 0); x.restore(); } }),
  H("It holds", "half -6", 0.78, [you("calm", { x: 0 })], { h: 1.7, ...R4, add: [["water", 0.78], ["box", { s: [1.9, 2.55, 0.12], at: [0, 0.1, -4.66], col: "#93A6BE" }], ["box", { s: [1.2, 0.12, 0.1], at: [0, 1.3, -4.56], col: "#E5402E" }]] }),
  S("You sit on the stairs", "hall full 6", [you("sit", { x: -0.2, z: -2.9, y: 0.1, ...SAD })], { h: 2.3, dz: -2.7, dy: 0.1, ...R4, z: [1, 1.12] }),
  S("People always say", "hall half 8", [you("sit", { x: -0.1, z: -2.9, y: 0.1, ...SAD })], { h: 1.6, dz: -2.7, dy: 0.1, ...R4 }),
  S("Susan shakes", "hall 1 4 4", [sus({ x: 0, z: 0, s: 0.5, wet: true, hop: 0.05 })], { h: 1, ...R4 }),
  S("She sits down", "hall full -6", [you("sit", { x: -0.5, z: -2.9, y: 0.1, ...SAD }), sus({ x: 0.55, y: 0.2, z: -3.2, s: 0.5, wet: true })], { h: 2.1, dz: -2.7, dy: 0, ...R4 }),
  S("She didnt though", "hall half 4", [you("sit", { x: -0.4, z: -2.9, y: 0.1, f: { lid: 0.35, mouth: "rest", gaze: [0.6, -0.5] } }), sus({ x: 0.4, y: 0.2, z: -3.2, s: 0.5, wet: true })], { h: 1.6, dz: -2.7, dy: -0.02, ...R4, z: [1, 1.12] }),
  S("The ship stays wonky", "far 90 -18 7", [], { ...FAR, roll: 5, h: 80 }),
  S("From now on", "cabin wide 8 6", [you("hips", { x: 0.9 }), cap({ x: -1.5, z: -0.4 }), sus({ x: -0.5, z: 0.4 }), it("duckie", { x: -0.95, y: 0.02, z: 0.7, s: 0.5, text: "faded" })], { h: 3.3, dy: 0.1, ...R4, add: [["chair", { x: -2, z: 1.3, ry: 0.5 }], ["box", { s: [0.7, 0.55, 0.5], at: [-2.7, 0, 0.9], col: "#C98448", mat: "planks" }], ["box", { s: [0.5, 0.4, 0.4], at: [-2.7, 0.55, 0.9], col: "#E5402E" }], ["bath", { x: -2.5, z: 0.1, ry: 0.5 }]], z: [1.1, 1] }),
] as List;
void [who, count, rng, oval, LIGHT, mini, P];
