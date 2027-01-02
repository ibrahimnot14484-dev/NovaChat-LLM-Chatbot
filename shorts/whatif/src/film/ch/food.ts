import { S, Y, you, who, it, art, start, now, count, think, pic, go, mixN, both, glow, drawProp, INK, blob, oval, circle, Pen, CAPT, CREW, P, CASTAWAY, type List, type X, type Ctx } from "../ship/all";
start(); now({ day: "DAY 5", off: true });
const num = (a: number, b: number, t: number, o: any = {}) => count((c) => Math.round(mixN(a, b, go(c.t, 0.1, t))).toLocaleString("en-GB"), o);
const EGGS: [string, any][] = [-2.2, -1.3, -0.4, 0.5, 1.4].map((x, i) => ["pile", { at: [x, 0.94, -2.95], l: 5, r: 0.085, seed: i, cols: ["#FBE9D6", "#F3D3B4", "#FFF6EA"] }]);
/** soft green smell that curls up and fades, thin at both ends */
const fumes = (x: X, c: Ctx) => { x.save(); x.lineCap = "round"; for (let i = 0; i < 7; i++) { const u = (c.T * 0.3 + i / 7) % 1, a = Math.sin(u * Math.PI), at = (k: number): [number, number] => [420 + i * 180 + (20 + k * 1.1) * Math.sin(k * 0.26 + c.T * 2.2 + i * 1.7), 850 - u * 400 - k * 9]; for (const [col, w, al] of [["#7FB83A", 34, 0.16], ["#A6DB52", 19, 0.5], ["#E4FBA6", 6, 0.6]] as const) { x.strokeStyle = col; x.globalAlpha = a * al; for (let q = 0; q < 1; q++) { x.beginPath(); for (let k = 0; k <= 26; k++) { const [px, py] = at(k); k ? x.lineTo(px, py) : x.moveTo(px, py); } x.lineWidth = w; x.stroke(); } } } x.restore(); };
const mummy = (P0: Pen) => {
  const body = blob([[-0.44, 0], [-0.5, 0.35], [-0.64, 1.05], [-0.52, 1.42], [-0.44, 1.75], [-0.3, 2.12], [0, 2.26], [0.3, 2.12], [0.44, 1.75], [0.52, 1.42], [0.64, 1.05], [0.5, 0.35], [0.44, 0]], true, 6);
  P0.fill(body, P0.lin([-0.6, 0], [0.6, 0], [[0, "#FFE48A"], [0.45, "#F4B83C"], [1, "#A8622A"]]));
  P0.clip(body, () => {
    for (let k = 0; k < 7; k++) { const y = 0.12 + k * 0.13; P0.line(new Path2D(`M -0.7 ${y} Q 0 ${y - 0.1} 0.7 ${y}`), k % 2 ? "#D8452F" : "#2E6FC0", 0.05); P0.line(new Path2D(`M -0.7 ${y + 0.035} Q 0 ${y - 0.065} 0.7 ${y + 0.035}`), "rgba(255,244,190,.75)", 0.012); }
    P0.fill(new Path2D("M -0.085 -0.1 L 0.085 -0.1 L 0.085 1 L -0.085 1 Z"), "#FFD95E"); for (const s of [-1, 1]) P0.line(new Path2D(`M ${s * 0.085} 0 L ${s * 0.085} 1`), INK, 0.014);
    for (let k = 0; k < 4; k++) { const y = 0.16 + k * 0.2; if (k % 2) { P0.fill(oval([0, y], 0.045, 0.022), "#FFFFFF"); P0.fill(circle([0, y], 0.018), INK); } else { P0.line(circle([0, y + 0.035], 0.026), "#2E6FC0", 0.014); P0.line(new Path2D(`M 0 ${y + 0.008} L 0 ${y - 0.055} M -0.035 ${y - 0.01} L 0.035 ${y - 0.01}`), "#2E6FC0", 0.014); } }
    for (let k = 0; k < 4; k++) P0.line(oval([0, 1.44], 0.3 + k * 0.075, 0.22 + k * 0.065), ["#2E6FC0", "#FFE9A8", "#D8452F", "#2FA89A"][k], 0.06);
    P0.soft(0.06, () => P0.line(new Path2D("M -0.42 0.2 L -0.52 1.05"), "rgba(255,255,255,.6)", 0.07));
  });
  const cloth = blob([[-0.44, 1.32], [-0.43, 1.75], [-0.29, 2.11], [0, 2.245], [0.29, 2.11], [0.43, 1.75], [0.44, 1.32], [0.24, 1.3], [0.27, 1.62], [0, 1.99], [-0.27, 1.62], [-0.24, 1.3]], true, 5);
  P0.fill(cloth, "#F7BE3E"); P0.clip(cloth, () => { for (let k = 0; k < 11; k++) P0.line(new Path2D(`M -0.5 ${1.27 + k * 0.095} Q 0 ${1.4 + k * 0.095} 0.5 ${1.27 + k * 0.095}`), "#2E6FC0", 0.04); }); P0.line(cloth, INK, 0.022);
  const face = oval([0, 1.7], 0.235, 0.29); P0.fill(face, P0.lin([-0.24, 1.9], [0.24, 1.5], [[0, "#FFF0C2"], [0.6, "#F6CE84"], [1, "#CF9148"]])); P0.line(face, INK, 0.022);
  for (const s of [-1, 1]) { P0.fill(oval([s * 0.095, 1.74], 0.052, 0.036), "#FFFFFF"); P0.fill(circle([s * 0.095, 1.738], 0.027), INK); P0.line(new Path2D(`M ${s * 0.035} 1.755 Q ${s * 0.1} 1.805 ${s * 0.185} 1.735`), INK, 0.018); P0.line(new Path2D(`M ${s * 0.04} 1.825 Q ${s * 0.1} 1.86 ${s * 0.175} 1.82`), INK, 0.018); }
  P0.line(new Path2D("M -0.012 1.69 L -0.025 1.64 L 0.015 1.635"), "#A8622A", 0.013); P0.line(new Path2D("M -0.06 1.55 Q 0 1.535 0.06 1.55"), INK, 0.018);
  const beard = blob([[-0.035, 1.43], [-0.05, 1.19], [0, 1.15], [0.05, 1.19], [0.035, 1.43]], true, 4); P0.fill(beard, "#2E6FC0"); for (let k = 0; k < 4; k++) P0.line(new Path2D(`M -0.05 ${1.22 + k * 0.05} L 0.05 ${1.235 + k * 0.05}`), "#FFD95E", 0.012); P0.line(beard, INK, 0.016);
  P0.fill(oval([0, 2.16], 0.05, 0.04), "#D8452F"); P0.line(oval([0, 2.16], 0.05, 0.04), INK, 0.014);
  P0.line(new Path2D("M -0.46 1.02 L 0.1 1.26 M 0.46 1.02 L -0.1 1.26"), INK, 0.13); P0.line(new Path2D("M -0.46 1.02 L 0.1 1.26 M 0.46 1.02 L -0.1 1.26"), "#FFD46A", 0.095);
  P0.line(body, INK, 0.034);
};
const egypt = { mood: "dusk", day: null };
let ns = 1; const sailor = (act: string, o: any = {}) => who(CREW[ns++], act, o);
export default [
  S("In the morning", "table half 8", [you("read:page=LIST|1.|2.|3.", { z: -0.35 })], { h: 1.5, dy: 0.1 }),
  S("First food", "table big 4", [you("read:page=1. FOOD", { z: -0.35, f: { lid: 0.15, mouth: "smile", gaze: [0, 0.2] } })], { h: 1.1, dy: -0.25 }),
  S("The biggest cruise", "kit full 8", [], { h: 2.9, dy: 0.3, add: EGGS, over: num(0, 47000, 3.4, { y: 190 }) }),
  S("Thats for one", "kit 1.2 6 4", [], { h: 1.5, dy: 0.5, dz: -1.4, add: EGGS, over: count(() => "1 WEEK", { y: 230 }) }),
  S("Yours is smaller", "far 90 -20 7", [], { h: 90, z: [1, 0.9] }),
  S("Youve only got", "kit full -8", [you("open", { x: -0.9, z: -0.2 })], { h: 2.8, dy: 0.15, add: EGGS, over: num(0, 15000, 1.6, { x: 1300, y: 210 }) }),
  S("In fact youve", "buf wide 12 7", [you("calm", { z: 0.4 })], { h: 4.6, over: count(() => "1 WEEK x 3,000", { y: 170, size: 130 }) }),
  S("So for one person", "buf half 6", [you("pointup", { z: 0.3, f: { lid: 0.3, mouth: "line", gaze: [0.4, 0.8] } })]),
  S("thats enough", "buf face -6", [you("happy", { z: 0.3 })], { h: 1.2, over: num(1, 57, 1.8, { x: 1530, y: 300 }) }),
  S("Theres just one", "buf half 8", [you("sideL", { z: 0.3 })]),
  S("The fridges", "door full 8", [you("down", { x: -1.3, yaw: 30 })], { h: 3, dy: 0.05 }),
  S("So its not", "table half -8", [you("read:page=LIST|1.|2.|3.", { z: -0.35 })], { h: 1.5, dy: 0.1 }),
  S("Its a race", "table big 4", [you("blank", { z: -0.35, f: { lid: 0, mouth: "line", browL: { h: 0.02, r: -16 }, browR: { h: 0.02, r: -16 } } })], { h: 1, dy: -0.25, z: [1, 1.15] }),
  S("First goes", "kit 1.1 6 5", [it("fish", { x: -0.45, y: 1.02, z: -1.9, s: 0.8 }), it("fish", { x: 0.45, y: 1.05, z: -2.0, s: 0.8, rot: 6 })], { h: 1.3, dy: 0.55, dz: -1.9, over: fumes }),
  S("You dont want", "kit half 8", [you("nose", { z: 0.1 })]),
  S("Then the milk", "kit 1 -4 5", [it("milk", { x: 0, y: 0.94, z: -1.95, s: 1 })], { h: 1.3, dy: 0.6, dz: -1.9 }),
  S("Then the strawberries", "kit 1 4 5", [it("strawberry", { x: -0.42, y: 1.02, z: -1.95, s: 0.7 }), it("strawberry", { x: 0, y: 1.02, z: -1.85, s: 0.8 }), it("strawberry", { x: 0.42, y: 1.02, z: -1.95, s: 0.7 })], { h: 1.2, dy: 0.55, dz: -1.9 }),
  S("You have steak for breakfast", "table half 8", [you("eat:steak", { z: -0.35 }), it("mug", { x: 0.55, y: 0.84, z: 0.4, s: 0.6 })], { h: 1.6, dy: 0.1, day: "DAY 7" }),
  S("You have steak for lunch", "table half 8", [you("eat:steak", { z: -0.35, f: { lid: 0.55, mouth: "line" } }), it("steak", { x: 0.55, y: 0.84, z: 0.4, s: 0.6 })], { h: 1.6, dy: 0.1, day: "DAY 7" }),
  S("You have a nine", "table 2 -6", [you("hold:spoon", { x: -0.55, z: -0.35 }), it("cake", { x: 0.45, y: 0.84, z: 0.1, s: 0.95 })], { h: 2.2, dy: 0.35, day: "DAY 8", z: [1, 1.1] }),
  S("You have lobster", "table 1 4", [it("lobster", { y: 0.9, z: 0.3, s: 1 })], { h: 1.1, dy: 0.65, day: "DAY 9" }),
  S("in your dressing", "table half 6", [you("both:lobster", { z: -0.35 })], { h: 1.5, dy: 0.15, day: "DAY 9" }),
  S("with your hands", "table big 2", [you("eat:lobster", { z: -0.35 })], { h: 1.15, dy: -0.2, day: "DAY 9" }),
  S("Youve never", "table full 10", [you("calm", { z: -0.35, f: { lid: 0.5, mouth: "smirk" } }), it("lobster", { x: -0.42, y: 0.86, z: 0.35, s: 0.5 }), it("steak", { x: 0.45, y: 0.84, z: 0.4, s: 0.55 }), it("cake", { x: 0.9, y: 0.84, z: 0.05, s: 0.4 })], { h: 2, dy: 0.05, day: "DAY 9" }),
  S("By day twelve", "door full 6", [you("nose", { x: -1.4, yaw: 20 })], { h: 3, dy: 0.05, day: "DAY 12", over: fumes }),
  S("By day fourteen", "door half 8", [you("push", { x: -0.5, z: -0.4, yaw: 26 })], { h: 2.3, dy: 0.15, day: "DAY 14", shake: (c) => 6 * Math.exp(-5 * c.t) * Math.sin(c.T * 50) }),
  S("Youre never", "door full -6", [you("calm", { x: -1.5, yaw: 0, on: { never: "cross" } })], { h: 2.8, day: "DAY 14" }),
  S("Remember the door", "door 1.8 0", [], { h: 2.2, dy: 0.3, day: "DAY 14", z: [1, 1.18] }),
  S("But some things", "kit half 6", [you("pointup")], { day: "DAY 15" }),
  S("People have eaten", "kit 1.2 4 5", [it("rice", { y: 0.94, z: -1.95, s: 1.1 })], { h: 1.3, dy: 0.6, dz: -1.9, day: "DAY 15", over: num(1, 30, 2.4, { x: 1500, y: 300, size: 190 }) }),
  S("And in Egypt", "beach full 8", [art({ x: -0.9, y: 0, z: 0.4, s: 1.05, shadow: true }, mummy), it("honey", { x: 0.9, y: 0.13, z: 0.7, s: 1.1 })], { ...egypt, h: 3.4, dy: 0.1 }),
  S("It was three", "beach 1.2 4", [it("honey", { y: 0.15, z: 0.7, s: 1.3 })], { ...egypt, h: 1.9, dy: -0.35, over: num(0, 3000, 1.6, { y: 210 }) }),
  S("It was still honey", "beach 0.9 -4", [it("honey", { y: 0.15, z: 0.7, s: 1.3 })], { ...egypt, h: 1.35, dy: -0.25 }),
  S("Youve got four", "kit full 8", [you("open", { x: -1.1 }), ...[0, 1, 2, 3, 4, 5].map((i) => it("rice", { x: 0.5 + (i % 3) * 0.62 + (i > 2 ? 0.31 : 0), y: i > 2 ? 0.8 : 0.16, z: -0.6, s: 0.85 }))], { h: 2.9, dx: 0.3, day: "DAY 15" }),
  S("Youve got tins", "plain full 6", [you("calm", { x: -1.6, z: 0.3, yaw: 30 })], { h: 3, day: "DAY 15", add: [["shelf", { x: 0.6, z: -1.6, w: 4, n: 40, pack: "tin" }]] }),
  S("Youve got nine", "kit full 8", [you("show:jam", { x: -1.5 })], { h: 2.8, day: "DAY 15", add: [["jars", { at: [-0.4, 0.95, -3.2], nx: 14, ny: 6, nz: 3 }]], over: num(0, 9000, 2, { x: 1180, y: 190 }) }),
  S("And youve got the bar", "deck wide 20 5", [you("point", { x: 2.3, z: -2.6 })], { h: 4.4, dx: 3.4, dz: -3, day: "DAY 16" }),
  S("You dont want it", "deck half 8", [you("blank", { x: 4, z: -3.4, on: { that: "huh" } })], { h: 1.6, dx: 4, dz: -3.4, day: "DAY 16" }),
  S("You want it for", "deck half -6", [you("show:lime", { x: 4, z: -3.4 })], { h: 1.5, dx: 3.9, dz: -3.4, day: "DAY 16" }),
  S("Because on a long", "deck full 10", [sailor("sad", { x: -1.2 }), who(CAPT, "sad", { x: 0 }), sailor("sad", { x: 1.2, yaw: -15 })], { h: 3, mood: "grey", day: "LONG AGO" }),
  S("Their gums", "deck big 6", [who(CAPT, "sour")], { h: 1.3, dy: -0.05, mood: "grey", day: "LONG AGO" }),
  S("Their teeth", "deck big -6", [who(CAPT, "huh"), ...[0, 1, 2].map((i) => art({ x: -0.06 + i * 0.07, y: 0.55 - i * 0.02, z: 0.9, s: 0.5, vy: -0.25 - i * 0.05 }, (P0) => { const q = blob([[-0.06, 0], [-0.07, 0.11], [0, 0.13], [0.07, 0.11], [0.06, 0], [0.02, 0.05], [-0.02, 0.05]], true, 1); P0.fill(q, "#FFFFFF"); P0.line(q, INK, 0.02); }))], { h: 1.5, dy: -0.1, mood: "grey", day: "LONG AGO" }),
  S("And it was because", "deck half 8", [who(CAPT, "shrug")], { h: 2, mood: "grey", day: "LONG AGO", over: think(1480, 320, 180, pic("lime", 1.6), { tail: [1190, 480] }) }),
  S("So every morning", "deck half 8", [you("eat:lime", { on: { lime: "sour" } })], { day: "DAY 17" }),
  S("Your face never", "deck face 4", [you("sour", { p: { headTilt: 5 } })], { h: 1.05, day: "DAY 18", z: [1, 1.14] }),
] as List;
void [Y, CASTAWAY, both, glow, drawProp, INK];
