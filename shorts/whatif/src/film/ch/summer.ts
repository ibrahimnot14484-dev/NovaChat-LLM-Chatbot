import { S, Y, you, who, sus, cap, it, start, now, think, pic, count, go, mixN, TREVOR, FISHER, FAR, type List, type X, type Ctx } from "../ship/all";
import { under, swim } from "../ship/big";
start(); now({ day: "JUNE", you: Y.b2, off: true });
const sea = (w: string, life: number, f?: (x: X, c: Ctx) => void, o: any = {}) => S(w, "far wide", [], { flat: (x, c) => { const a = Array.isArray(o.l) ? mixN(o.l[0], o.l[1], go(c.t, 0.1, 1.2)) : life; under(x, c, { life: a }); f?.(x, c); }, ...o });
const shoal = (x: X, c: Ctx, n: number, y0: number, sp = 130, k = 46) => { for (let i = 0; i < n; i++) { const u = ((c.T * sp + i * 173) % 2400) - 240; swim(x, c, "fish", u, y0 + ((i * 97) % 300) + 14 * Math.sin(c.T * 2 + i), k, { ph: i, col: ["#FFB03A", "#FF7A5A", "#FFD95A"][i % 3] }); } };
const big = (x: X, c: Ctx, n: number, y0 = 700) => { for (let i = 0; i < n; i++) swim(x, c, "big", ((c.T * 190 + i * 620) % 2700) - 340, y0 + (i % 2) * 150, 130, { ph: i * 2 }); };
const gold: any = { h: 3, add: [["garden", {}]] };
export default [
  S("Nobody comes", "aft wide 10 8", [you("calm", { x: -0.6 }), sus({ x: 0.6, z: 0.2 })], { h: 5, add: [["help", { text: "HELF", x: -85.5, z: -4.4, y: 0 }]] }),
  S("June goes", "deck half 8", [you("calm", { f: { lid: 0.5, mouth: "rest" } })], { h: 1.7 }),
  S("July goes", "deck half -8", [you("calm", { f: { lid: 0.6, mouth: "rest" } })], { h: 1.7, day: "JULY", mood: "dusk" }),
  sea("But a funny", 0.05, undefined, { day: "JULY" }),
  S("If you leave", "sea 3 8 22", [it("duckie", { x: 0, y: -15.1, z: 0, s: 1.1, swing: 6 })], { h: 2.6, dy: -15.9, day: "JULY" }),
  sea("things start", 0.08, undefined, { day: "JULY", z: [1.15, 1.25] }),
  sea("First theres", 0, undefined, { l: [0.08, 0.3], day: "JULY", z: [1.2, 1.3] }),
  sea("Then theres", 0, undefined, { l: [0.3, 0.49], day: "JULY", z: [1.2, 1.3] }),
  sea("Then barnacles", 1, undefined, { day: "JULY", z: [1.25, 1.35] }),
  sea("Then little", 1, (x, c) => shoal(x, c, 16, 430), { day: "JULY" }),
  sea("Then big fish", 1, (x, c) => { shoal(x, c, 10, 400, 260); big(x, c, 4); }, { day: "JULY" }),
  sea("Scientists", 1, (x, c) => { shoal(x, c, 26, 380, 90, 52); }, { day: "JULY", z: [1, 1.1] }),
  sea("They just", 1, (x, c) => swim(x, c, "fish", 960, 680, 230, {}), { day: "JULY" }),
  S("Fishermen", "sea full 10 8", [who(FISHER, "calm", { x: 0.3, y: -14.6, z: 0 })], { h: 5, dy: -14.6, day: null, plate: { off: false }, add: [["skiff", { x: 0, y: -14.95, z: 0, ry: 0.15, s: 1.2 }], ["box", { s: [3.2, 0.22, 2], at: [5.4, -15.0, -2], col: "#C98A4E", mat: "planks" }]] }),
  S("And youre", "far 130 -26 9", [], { h: 120, dy: 8, day: "JULY", z: [1, 1.1] }),
  sea("So now youve", 1, (x, c) => { shoal(x, c, 22, 420); big(x, c, 3, 760); }, { day: "JULY" }),
  sea("and dolphins", 1, (x, c) => { shoal(x, c, 8, 430, 300); for (let i = 0; i < 3; i++) swim(x, c, "dolphin", ((c.T * 330 + i * 560) % 2700) - 380, 620 + i * 110 + 40 * Math.sin(c.T * 2.4 + i), 190, { ph: i, rot: 8 * Math.cos(c.T * 2.4 + i) }); }, { day: "JULY" }),
  sea("and one whale", 1, (x, c) => swim(x, c, "whale", 560 + 130 * c.t, 740, 430, {}), { day: "JULY" }),
  sea("who just seems", 1, (x, c) => swim(x, c, "whale", 900 + 30 * c.t, 700, 560, {}), { day: "JULY", z: [1, 1.08] }),
  S("You make a fishing", "rail half 8", [you("show:rod")], { h: 2.2, dy: 0.25, day: "AUGUST" }),
  S("You sit on", "rail full 8", [you("sithold:rod")], { h: 2.9, dy: 0.1, day: "AUGUST", you: Y.cap, add: [["chair", { x: 12, z: 12.04, ry: 180 }]] }),
  S("You catch", "rail half -6", [you("show:fish", { f: { lid: 0.05, mouth: "smile" } })], { h: 1.9, dy: 0.1, day: "AUGUST", you: Y.cap }),
  S("You say sorry", "rail big 4", [you("show:fish", { f: { lid: 0.3, mouth: "sad", gaze: [-0.7, 0], browL: { h: 0.04, r: 14 }, browR: { h: 0.04, r: 14 } } })], { h: 1.45, day: "AUGUST", you: Y.cap, dx: -0.15 }),
  S("You plant", "deck wide 14 9", [you("happy", { x: 1.7, z: 0.4 })], { h: 5.2, dx: 1.8, dz: -3, add: [["garden", {}]], day: "AUGUST" }),
  S("Tomatoes", "deck half 6", [you("show:tomato", { x: 1.8, z: -1.6 })], { h: 1.8, dx: 1.7, dz: -1.6, add: [["garden", {}]], day: "AUGUST" }),
  S("Potatoes", "deck half -8 4", [you("show:potato", { x: 1.8, z: -1.6 })], { h: 1.45, dx: 1.9, dz: -1.6, dy: 0.1, add: [["garden", {}]], day: "AUGUST" }),
  S("You think about", "deck half 8", [you("think")], { h: 1.7, day: "AUGUST", over: think(1480, 330, 210, pic("toast", 1.5, { text: "x" }), { tail: [1190, 440] }) }),
  S("Youve got a washing", "ball full 8", [you("calm", { x: -1.9, z: 0.3 })], { h: 3.4, dy: 0.15, day: "AUGUST", add: [["lineup", { z: -1 }]] }),
  S("Youve got a football", "ball wide 6 6", [you("walk", { x: -1.6, v: 0.5, z: 0.6 }), it("ball", { x: -0.3, y: 0.2, z: 0.8, s: 0.45, v: 0.9, spin: -200 })], { h: 5, day: "AUGUST", add: [["goal", {}]] }),
  S("Susans in goal", "ball full 4 4", [sus({ x: 0, z: -2.2, s: 0.5, arms: "up" })], { h: 2.9, dy: 0, dz: -2.4, day: "AUGUST", add: [["goal", {}]] }),
  S("Shes small", "ball rat 6 4", [sus({ x: 0.16, z: -2.2, s: 0.5, hop: 0.2 }), it("ball", { x: 0.62, y: 0.2, z: -2.1, s: 0.4 })], { h: 1.1, dz: -2.3, dy: 0.1, day: "AUGUST", add: [["goal", {}]] }),
  S("Youve read every", "plain full 8", [you("read:book=THE|SEA", { x: -1.2 })], { h: 2.8, day: "AUGUST", add: [["shelf", { x: 1, z: -0.8, w: 2.6, n: 9 }]] }),
  S("There are nine", "plain 1.6 4 4", [], { h: 1.5, dx: 1, dy: 0.35, dz: -0.8, day: "AUGUST", add: [["shelf", { x: 1, z: -0.8, w: 2.6, n: 9 }]], z: [1, 1.1] }),
  S("One of thems", "plain half 6", [you("read:book=THE SINKING|SHIP")], { h: 1.5, day: "AUGUST" }),
  S("You put it", "plain half -6", [you("press", { x: -0.5, on: { back: "side" } })], { h: 1.9, day: "AUGUST", add: [["shelf", { x: 1.1, z: -0.5, w: 2, n: 9 }]] }),
  S("And its sunny", "pool wide 8 9", [you("calm", { x: -0.3 })], { h: 7, day: "AUGUST" }),
  S("and theres no", "buf wide 10 5", [you("open", { x: 0 })], { h: 4.6, day: "AUGUST" }),
  S("This is the best", "aft full 8 9", [you("lounge", { x: -0.25, z: 0, y: 0.36 }), sus({ x: 1.3, y: 0.34, z: 0, s: 0.42 })], { h: 3.2, dx: 0.4, dy: -0.1, day: "AUGUST", add: [["sunbed", { x: -72, z: 0, ry: 1.5 }], ["sunbed", { x: -70.6, z: 0, ry: 0 }]], z: [1, 1.1] }),
  S("You say that", "hall half 8", [you("calm", { x: -0.6, yaw: 30 }), cap({ x: 0.75, z: -0.1, foot: 1 })], { h: 2, dy: 0.15, day: "AUGUST" }),
  S("Then you say", "hall face 4", [you("calm", { f: { lid: 0.3, mouth: "rest", gaze: [0.6, 0] } })], { h: 1.2, day: "AUGUST", z: [1, 1.12] }),
] as List;
void [TREVOR, FAR, count];
