import { S, Y, you, who, sus, cap, it, art, start, now, count, go, mixN, think, INK, NIGEL, BOSS, MUM, P, type List } from "../ship/all";
import { chart } from "../ship/big";
start(); now({ day: "CHRISTMAS DAY", you: Y.b4, off: true, roll: 4, mood: "xmas" });
const TREE: [string, any][] = [["brollyTree", {}]], GIFT: [string, any][] = [[-1.9, "#E5402E", 0.6], [-1.2, "#3FB8AF", 0.45], [1.5, "#FFC93A", 0.55], [2.1, "#6AA0F0", 0.42]].map(([x, c, s]) => ["box", { s: [s, (s as number) * 0.8, s], at: [x, 0, -1.3], col: c, ry: 0.3 }] as [string, any]), ALL = [...TREE, ...GIFT];
const ng = { day: null, roll: 0, mood: "day", plate: { off: false } } as any, xh = { ...ng, mood: "xmas", add: [["table", { x: -0.4, z: -1.35 }]] } as any;
const N = (a: string, o: any = {}) => who(NIGEL, a, o);
export default [
  S("Its Christmas", "ball half 8", [you("hips")], { h: 1.7, you: Y.hat0, add: ALL }),
  S("Youve got a tree", "ball wide 6 2", [you("open", { x: -2.6, z: 0 })], { h: 6, dy: 0.5, dz: -1, add: ALL }),
  S("Its forty", "ball wide -8 4", [], { h: 4, dy: 1.1, dz: -2.6, add: TREE, over: count((c) => String(Math.round(mixN(1, 40, go(c.t, 0.1, 1.2)))), { x: 1500, y: 260 }) }),
  S("Youve got presents", "ball full 6 5", [you("down", { x: -0.2 })], { h: 2.9, add: ALL }),
  S("You wrapped them", "ball half -6", [you("show:parcel", { on: { surprise: "blank" } })], { h: 1.7, add: ALL }),
  S("The captain gets", "ball full 8", [cap({ x: 0.5 }), you("show:foot", { x: -0.9 })], { h: 2.6, add: ALL }),
  S("Susan gets a whole", "ball 1.3 4", [sus({ x: -0.5, z: 0.2, s: 0.5 }), it("cheese", { x: 0.4, y: 0.02, z: 0.1, s: 1.5 })], { h: 1.3, dy: -0.2, add: ALL }),
  S("She cries", "ball rat 4 3", [sus({ x: 0, z: 0, s: 0.5, wet: true, mouth: true })], { h: 0.75, add: ALL }),
  S("Or its the cheese", "ball 1 -4", [it("cheese", { x: 0, y: 0.02, z: 0.1, s: 1.7 })], { h: 1.1, dy: -0.22, add: ALL, over: (x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.lineCap = "round"; for (let i = 0; i < 4; i++) { const a = 0.5 + 0.5 * Math.sin(c.T * 2 + i); x.globalAlpha = 0.4 + 0.5 * a; for (const [col, w] of [[INK, 22], ["#9BD04A", 12]] as const) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let k = 0; k <= 12; k++) { const y = 380 - k * 20 - a * 16, px = 740 + i * 140 + 22 * Math.sin(k * 0.8 + c.T * 3); k ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke(); } } x.restore(); } }),
  S("And Susans got", "ball full -6", [you("down", { x: -0.6, yaw: 26 }), sus({ x: 0.6, z: 0.2, s: 0.46, hold: "cracker" })], { h: 2.3, dy: -0.05, add: ALL }),
  S("Its a cracker", "ball 1 4", [sus({ x: 0, z: 0, s: 0.55, hold: "cracker" })], { h: 0.85, add: ALL }),
  S("Its only been", "ball half 6", [you("show:cracker", { f: { lid: 0.35, mouth: "smile" } })], { h: 1.6, add: ALL, z: [1, 1.1] }),
  S("And at home Nigels", "home full 6", [N("calm", { x: -0.95, z: -0.35 }), who(MUM, "happy", { x: 0.25, z: -0.35 }), it("steak", { x: -0.9, y: 0.86, z: 0.35, s: 0.55 }), it("steak", { x: 0.05, y: 0.86, z: 0.35, s: 0.55 })], { h: 2.6, dy: 0.1, ...xh }),
  S("And hes laid", "home half -6", [N("sideL", { x: -0.9, z: -0.35 }), it("steak", { x: 0.1, y: 0.86, z: 0.35, s: 0.6 })], { h: 1.9, dy: 0.1, dx: -0.3, ...xh }),
  S("Whos that for", "home half 6", [who(MUM, "huh", { x: 0, z: -0.35 })], { h: 1.6, dy: 0.1, ...xh }),
  S("I dont know", "home big 4", [N("calm", { x: -0.3, z: -0.35 })], { h: 1.3, dy: 0.15, dx: -0.3, ...xh, z: [1, 1.1] }),
  S("Because Nigels been", "office half 6", [N("read:clipboard")], { h: 1.8, dy: 0.22, ...ng }),
  S("But this time", "office big -4", [N("finger")], { h: 1.3, dy: 0.1, ...ng }),
  S("Hes counted ten", "far wide", [], { flat: (x, c) => { chart(x, c, { you: 0.25 + 0.3 * c.u, line: 1, ship: true }); count(() => "10 KM A DAY", { y: 900, size: 130 })(x, c); }, ...ng }),
  S("Hes counted the wind", "pier half 6", [N("lookup", { on: { wind: "finger" } })], { h: 1.9, dy: 0.15, ...ng, mood: "grey" }),
  S("Hes drawn a line", "far wide", [], { flat: (x, c) => chart(x, c, { you: 0.55 + 0.35 * c.u, line: 1, ship: true }), ...ng, z: [1, 1.1] }),
  S("and the line stops", "omap half 4", [N("point", { x: -0.6, yaw: 30 })], { h: 1.8, dy: 0.25, ...ng }),
  S("at the end of his", "far wide", [], { flat: (x, c) => chart(x, c, { you: 1, line: 1, zoom: mixN(1, 1.9, go(c.t, 0, 2.2)), home: true }), ...ng }),
  S("Its coming here", "office big 4", [N("blank")], { h: 1.3, dy: 0.1, ...ng, z: [1, 1.14] }),
  S("He tells his", "office full 8", [N("open", { x: -0.8 }), who(BOSS, "calm", { x: 0.8 })], { h: 2.5, dy: 0.15, ...ng }),
  S("The rats are", "office big -4", [who(BOSS, "shock")], { h: 1.45, dy: 0.15, ...ng }),
  S("He really shouldve", "office half 6", [N("down", { f: { lid: 0.45, mouth: "sad" } })], { h: 1.7, dy: 0.22, ...ng, z: [1, 1.1] }),
] as List;
void [art, think, P];
