import { S, Y, you, who, sus, cap, it, mob, queue, start, now, count, go, mixN, glow, INK, P, NIGEL, TREVOR, KIDS, NEWS, art, blob, label, type List } from "../ship/all";
start(); now({ day: null, you: Y.b4, off: false });
const BK: [string, any] = ["bakery", 1], HOTEL: [string, any][] = [["ship", { at: [44, 13.4, -96], ry: -18, roll: 4 }], ["cheese", { at: [12, 0.5, -30], s: 0.9, ry: 1.57 }]];
const q1 = (x: number, n: number, o: any = {}) => queue(n, { x, z: 0, dx: -0.95, dz: 0.03, yaw: 62, seed: 5, kind: "wait", ...o });
const bake = (w: string, size: string, who: any[], o: any = {}) => S(w, `bake ${size}`, who, { add: [BK], ...o });
const aboard = { roll: 4 } as any;
export default [
  S("So thats how", "far 90 20 7", [], { h: 78, fov: 40, roll: 4, plate: { off: true }, z: [1.1, 1] }),
  S("People ask what", "street half 6", [you("calm")], { h: 1.7 }),
  S("Was it your bed", "home half -6", [you("huh")], { h: 1.7 }),
  S("Was it television", "home half 6", [you("think")], { h: 1.6 }),
  S("Was it a toilet", "loo full 8 4", [you("point", { x: -0.6, yaw: 30 })], { h: 2.3 }),
  S("And it was that", "loo half -4", [you("happy", { x: -0.3 })], { h: 1.6 }),
  S("But the first", "street full 10", [you("walk", { x: -1.1, v: 0.7 })], { h: 2.9 }),
  S("and you walk down", "street wide 20 5", [you("walk", { x: -1.6, v: 0.8 })], { h: 4.6 }),
  bake("and theres a bakery", "wide 8 2", [], { h: 5, dy: 0.5, z: [1, 1.08] }),
  bake("And there are forty", "wide -6 5", [q1(2.6, 20), queue(20, { x: 3, z: 1, dx: -0.95, dz: 0.03, yaw: 62, seed: 9, kind: "wait" })], { h: 5, z: [1, 1.08] }),
  bake("Somebodys got an elbow", "half 6", [who(P.STREET[6], "hips", { x: -0.45, yaw: 30 }), who(P.STREET[2], "blank", { x: 0.45, z: -0.2 })], { h: 1.9, dy: 0.1 }),
  bake("Somebodys singing", "half -6", [who(P.STREET[5], "sing"), who(P.STREET[1], "calm", { x: 1.1, z: -0.3, yaw: 50 })], { h: 1.9, dy: 0.1 }),
  bake("And right at", "full 6", [who(TREVOR, "think", { x: 0.9, yaw: 30 }), q1(-0.1, 4)], { h: 2.8 }),
  bake("a man called Trevor", "half 4", [who(TREVOR, "show:bun", { on: { bun: "think" } })], { h: 1.7, dy: 0.1 }),
  bake("He puts the bun", "big -4", [who(TREVOR, "down")], { h: 1.4, dy: 0.05 }),
  bake("And you get on", "full 8", [q1(2.2, 3), you("walk", { x: -1.5, v: 0.35, yaw: 62 })], { h: 2.7 }),
  bake("And somebody comes", "full -6", [who(P.STREET[3], "wait" as any, { x: 1.2, yaw: 62 }), you("calm", { x: 0, yaw: 30, on: { stands: "happy" } }), (c: any, q: any) => (who(P.STREET[1], c.t < 1.9 ? "walk" : "calm", { x: Math.min(-1.05, -2.9 + c.t * 0.97), yaw: 62 }) as any)(c, q)], { h: 2.6, z: [1, 1.1] }),
  bake("And it takes", "wide 8 4", [q1(2.6, 7), you("calm", { x: -1.1, z: 0.6, yaw: 40 })], { h: 4, over: count((c) => Math.round(mixN(1, 60, go(c.t, 0.3, 2.2))) + " MIN", { x: 1500, y: 230, size: 150 }) }),
  bake("And its the best", "half 4", [you("happy")], { h: 1.6, z: [1, 1.14] }),
  S("So", "beach half 6", [you("calm")], { h: 1.6 }),
  S("If you had a whole", "far 90 -20 8", [], { h: 78, fov: 40, z: [1, 1.08] }),
  S("whats the first", "beach half -6", [you("finger")], { h: 1.7 }),
  S("And whod you save", "beds half 8", [sus({ x: 0, z: 1, y: 0.34, s: 0.5 })], { h: 1.6, dz: 1, add: [["sunbed", { x: 0, z: -6.1, ry: 0.5 }]] }),
  S("Oh and the Jolly", "beach 50 6 5", [], { h: 30, dx: 22, dy: 2, dz: -50, add: HOTEL }),
  S("Shes a hotel", "beach full -6", [art({ x: 0.9, y: 0, z: 0, s: 1 }, (Q) => { const r = (a: number, b: number, w: number, h: number, c: string) => { const q = new Path2D(); q.roundRect(a, b, w, h, 0.03); Q.fill(q, c); Q.line(q); }; r(-0.06, 0, 0.12, 1, "#B9855A"); r(-0.95, 0.95, 1.9, 0.95, "#1F8A8C"); label(Q, "HOTEL", [0, 1.6], 0.34, "#FFF6E6", 0.74); label(Q, "JOLLY DUCHESS", [0, 1.22], 0.2, "#FFD65A", 0.74); }), you("open", { x: -0.9 })], { h: 2.8 }),
  S("Shes parked", "beach 40 -8 6", [], { h: 22, dx: 16, dy: 1, dz: -32, add: HOTEL }),
  S("Theres a life size", "cap full 8", [cap({ x: 0.3, foot: 1, bend: 0.14 }), who(P.STREET[3], "salute", { x: -1 })], { h: 2.6, dy: 0.1, ...aboard }),
  S("Hes a bit wet", "cap half -6", [cap({ foot: 1, bend: 0.14 })], { h: 1.9, dy: 0.35, ...aboard, over: (x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 7; i++) { const u = (c.T * 0.8 + i * 0.29) % 1, px = 760 + ((i * 131) % 400), py = 520 + u * 460; x.beginPath(); x.moveTo(px, py - 24); x.quadraticCurveTo(px + 17, py + 4, px, py + 12); x.quadraticCurveTo(px - 17, py + 4, px, py - 24); x.globalAlpha = Math.sin(u * Math.PI); x.fillStyle = "#6FD0F0"; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); } x.restore(); } }),
  S("And theres bingo", "ball wide 6 4", [mob(10, "watch", { w: 8, d: 1.6, z: 0.6, seed: 8, yaw: 20 }), you("show:megaphone", { x: 0, y: 0.6, z: -5.9 })], { h: 5.2, dy: 0.3, dz: -1, ...aboard }),
  S("Susan always wins", "ball 1.3 6", [sus({ x: 0, z: 0, y: 0.5, s: 0.6, hold: "card", arms: "up", sock: true })], { h: 1.3, dy: 0.35, ...aboard, add: [["chair", { x: 0, z: -0.2 }]], z: [1, 1.1] }),
  S("Its another beautiful", "deck wide 8 6", [you("lounge", { x: -1.05, z: 0, y: 0.36 }), sus({ x: 0.7, y: 0.34, z: 0, s: 0.42, sock: true })], { h: 3.8, dy: 0.1, mood: "dusk", ...aboard, set: "ship", add: [["sunbed", { x: 12.7, z: 0.5, ry: 1.5 }], ["sunbed", { x: 14.2, z: 0.5, ry: 0 }]], z: [1, 1.1] }),
] as List;
void [it, glow, NIGEL, KIDS, NEWS, blob];
