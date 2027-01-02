import { S, you, who, sus, cat, it, art, mob, start, now, go, mixN, rng, think, INK, Pen, blob, circle, oval, P, NIGEL, ARMY, CREW, GOVT, KIDS, label, type List } from "../ship/all";
import { put } from "../ship/big";
start(); now({ day: null, off: false });
const WALL: [string, any] = ["wall", { x: -4, z: 0 }], CH: [string, any] = ["cheese", { at: [12, 0.5, -30], s: 0.9, ry: 90 * 0.01745 }];
const boats: [string, any][] = [["tug", { at: [-22, -1.6, -50], ry: 0.3, s: 1.2 }], ["tug", { at: [2, -1.6, -62], ry: -0.2, s: 1.3 }], ["tug", { at: [-46, -1.6, -72], ry: 0.1, s: 1.4 }]];
const closed = (x: number) => art({ x, y: 0, z: 0.4, s: 1 }, (Q) => { const r = (a: number, b: number, w: number, h: number, c: string) => { const q = new Path2D(); q.roundRect(a, b, w, h, 0.03); Q.fill(q, c); Q.line(q); }; r(-0.06, 0, 0.12, 1, "#B9855A"); r(-0.9, 0.9, 1.8, 0.95, "#E5402E"); label(Q, "BEACH", [0, 1.56], 0.34, "#FFF6E6", 0.74); label(Q, "CLOSED", [0, 1.18], 0.34, "#FFF6E6", 0.74); });
/** a cinema poster */
const poster = (Q: Pen, x: any) => { const q = new Path2D(); q.rect(-0.75, 0, 1.5, 2.05); Q.fill(q, "#B5241E"); Q.line(q); label(Q, "THE RATS", [0, 1.78], 0.27, "#FFF6E6", 0.74); label(Q, "THEY'RE HUNGRY", [0, 1.56], 0.12, "#FFD65A", 0.74); label(Q, "THEY'RE SAILING", [0, 0.1], 0.12, "#FFD65A", 0.74); void x; };
const ears = (x: number, y: number, s = 1) => art({ x, y, z: -0.03, s }, (Q) => { for (const a of [-1, 1]) { const q = circle([a * 0.24, 0], 0.17); Q.fill(q, "#9A90B8"); Q.line(q); Q.fill(circle([a * 0.24, 0], 0.1), "#F7A8C4"); } });
const nig = (a: string, o: any = {}) => who(NIGEL, a, o);
const SIT: [string, any] = ["foldchair", { x: 11.2, y: 0.5, z: -24.2, ry: 0.15 }];
export default [
  S("So Britain gets", "beach wide 8 6", [mob(12, ["point", "watch", "hold"], { w: 8, d: 2.4, seed: 4 })], { h: 5 }),
  S("They close", "beach full -6", [closed(0.5), who(ARMY[0], "calm", { x: -1 })], { h: 2.9, dy: 0.05 }),
  S("They build", "beach wide 10 5", [-3.2, -1.1, 1, 3].map((x, i) => who(ARMY[i % 3], "push", { x, z: -4.6, yaw: 150 })), { h: 5.6, dy: 0.1, dz: -2, add: [WALL] }),
  S("The walls got", "beach full 0 3", [who(ARMY[1], "hips", { x: 1.7, z: -3.4 })], { h: 3.6, dx: 0, dz: -5, dy: 0.2, add: [["wall", { x: -4, z: 0 }]], z: [1, 1.1] }),
  S("The army comes", "beach wide -10 4", [mob(11, "hold", { w: 9, d: 3, specs: ARMY, yaw: 30, seed: 6 })], { h: 4.6 }),
  S("The navy comes", "beach 24 0 5", [], { h: 24, dy: -4, dz: -40, add: boats }),
  S("Eleven hundred cats", "beach wide 6 9", [...Array(26)].map((_, i) => cat({ x: -4.4 + ((i * 0.618) % 1) * 9, z: -2.5 + (i / 26) * 4.6, s: 0.55 })).concat([who(CREW[1], "blank", { x: 0.2, z: -0.4 })]), { h: 4.4, dy: -0.2 }),
  S("And a man from", "street half 6", [who(GOVT, "think", { on: { idea: "finger" } })], { h: 1.8, dy: 0.2 }),
  S("Cheese", "street big -4", [who(GOVT, "happy")], { h: 1.4, dy: 0.15, over: think(1470, 300, 220, (Q, x) => { void x; put2(Q); }, { tail: [1180, 440] }) }),
  S("They make the largest", "pier wide 26 5", [], { h: 12, dy: 1.6, dz: -6, add: [CH], z: [1, 1.1] }),
  S("Its the size", "beach 30 20 6", [mob(14, ["watch", "point"], { w: 16, d: 3, z: 2, yaw: 160, seed: 9 })], { h: 16, dx: 9, dy: -3, dz: -8, add: [CH] }),
  S("They put it on", "pier huge -24 8", [who(P.STREET[2], "lookup", { x: -1, z: 6, yaw: 150 })], { h: 13, dy: 1, add: [CH] }),
  S("The plan is", "office full 8", [who(GOVT, "point", { x: -0.9 }), who(ARMY[0], "calm", { x: 0.8 })], { h: 2.4, dy: 0.2 }),
  S("And then", "office half 6", [who(GOVT, "pointup")], { h: 1.7, dy: 0.25 }),
  S("We havent done", "office half 6", [who(GOVT, "calm", { f: { lid: 0.2, mouth: "line", gaze: [0.8, 0.1] } })], { h: 1.55, dy: 0.25 }),
  S("Theres a song", "news full 8", [who(P.STREET[2], "sing", { x: -0.8, z: 0, y: 0.3 }), who(P.STREET[5], "sing", { x: 0.7, z: 0, y: 0.3 })], { h: 2.4, dy: 0.15 }),
  S("Theres a film", "street full 6", [art({ x: 0, y: 0.25, z: 0.3, s: 1.05 }, poster), sus({ x: 0, y: 0.5, z: 0.36, s: 0.78, mouth: true, arms: "up" }), who(P.STREET[4], "gasp", { x: -1.5, yaw: 40 })], { h: 2.9 }),
  S("There are children", "street full -6", [0, 1, 2].flatMap((i) => [ears(-1 + i, 0.02 + KIDS[i].heightM, 1), who(KIDS[i], ["cheer", "happy", "armup"][i], { x: -1 + i })]), { h: 2.2, dy: -0.1 }),
  S("And on the end", "pier wide 20 5", [nig("sit", { x: -0.8, z: 0 })], { h: 6, dy: 0.6, dz: -2, add: [CH, SIT] }),
  S("with a folding chair", "pier half 8", [nig("sit", { x: -0.8, z: 0 })], { h: 2, dy: -0.1, dx: -0.6, add: [CH, SIT] }),
  S("and a sign", "pier full -6", [nig("calm", { x: -0.5 }), art({ x: 0.62, y: 0, z: 0.1, s: 1, shadow: true } as any, (Q) => { const r = (a: number, b: number, w: number, h: number, c: string) => { const q = new Path2D(); q.roundRect(a, b, w, h, 0.03); Q.fill(q, c); Q.line(q); }; r(-0.05, 0, 0.1, 0.9, "#B9855A"); r(-0.55, 0.85, 1.1, 0.62, "#E5B97C"); label(Q, "WELCOME", [0, 1.28], 0.17, INK, 0.74); label(Q, "HOME", [0, 1.02], 0.17, INK, 0.74); })], { h: 2.5, dy: 0.1, add: [CH] }),
  S("The sign says", "pier big 4", [nig("calm")], { h: 1.4, dy: 0.1, add: [CH] }),
  S("Welcome home", "pier 1.3 4 3", [art({ x: 0, y: 0.5, z: 0.4, s: 1 }, (Q) => { const q = new Path2D(); q.roundRect(-1.1, 0, 2.2, 1.05, 0.04); Q.fill(q, "#E5B97C"); Q.line(q); label(Q, "WELCOME HOME,", [0, 0.72], 0.23, INK, 0.74); label(Q, "WHOEVER YOU ARE.", [0, 0.34], 0.2, INK, 0.74); })], { h: 1.6, dy: 0.35, add: [CH], z: [1, 1.1] }),
] as List;
function put2(Q: Pen) { const q = blob([[-0.8, -0.4], [-0.8, 0.1], [0.5, 0.55], [0.85, -0.02], [0.85, -0.4]], true, 1); Q.fill(q, "#FFCB3D"); Q.line(q, INK, 0.05); for (const [a, b, r] of [[-0.4, -0.15, 0.13], [0.15, 0.02, 0.1], [0.5, -0.22, 0.12]]) { Q.fill(oval([a, b], r, r), "#E09A20"); } }
void [you, it, go, mixN, rng, put];
