import { S, Y, you, who, sus, cap, it, art, mob, start, now, count, go, mixN, think, pic, splash, blob, INK, Pen, label, P, NIGEL, FISHER, LADY, NEWS, BOSS, CAPT, GOVT, type List, type Who } from "../ship/all";
start(); now({ day: null, you: Y.b4, off: false });
const CH: [string, any] = ["cheese", { at: [12, 0.5, -30], s: 0.9, ry: 1.57 }], SIT: [string, any] = ["foldchair", { x: 11.2, y: 0.5, z: -24.2, ry: 0.15 }];
const DOOR: [string, any][] = [["box", { s: [16, 7, 0.5], at: [12, 0.1, -28.2], col: "#FFF8EA", r: 0.05 }], ["box", { s: [16, 0.5, 0.56], at: [12, 5.2, -28.2], col: "#FFC93A" }], ["box", { s: [1.9, 2.75, 0.1], at: [12, 0.5, -27.95], col: "#1F8A8C", r: 0.03 }], ["box", { s: [1.5, 2.5, 0.08], at: [12, 0.5, -27.9], col: "#140C38", r: 0.02 }]];
const nig = (a: string, o: any = {}) => who(NIGEL, a, o);
const nib = (x: number, y: number, z: number, s: number): Who => sus({ x, y, z, s, sock: true, hold: "cheese" });
/** the bill: a strip of paper that gets longer */
const bill = (len: (c: any) => number, x = 0) => art({ x, y: 1.35, z: 0.35, s: 1, box: [-1, 1, -4, 1] }, (Q, _x, c) => { const l = len(c), q = new Path2D(); q.rect(-0.36, -l, 0.72, l + 0.1); Q.fill(q, "#FFFDF4"); Q.line(q); label(Q, "BILL", [0, -0.06], 0.17, INK, 0.8); for (let i = 0; i < l / 0.13 - 2; i++) { Q.line(blob([[-0.28, -0.24 - i * 0.13], [0.06 + 0.06 * (i % 3), -0.24 - i * 0.13]], false, 1), "#9CA3C8", 0.025); Q.line(blob([[0.18, -0.24 - i * 0.13], [0.28, -0.24 - i * 0.13]], false, 1), "#E5402E", 0.025); } });
const court = { h: 1.9, dy: 0.2 };
export default [
  S("Its very quiet", "beach wide 6 5", [mob(18, "watch", { w: 9, d: 2.4, seed: 9 })], { h: 4.6, z: [1, 1.08] }),
  S("And then a man", "pier full 8 4", [nig("calm", { x: -0.4, z: 0.1 })], { h: 2.7, add: [CH, SIT] }),
  S("He walks right", "pier full -8 3", [nig("walk", { x: -1.7, z: -2.4, v: 0.45 }), you("calm", { x: 0.7, z: -2.6 })], { h: 2.8, dz: -2.6, add: DOOR }),
  S("Hes shaking", "pier big 4 2", [nig("calm", { z: -2.4 })], { h: 1.3, dy: 0.15, dz: -2.4, add: DOOR, shake: (c) => 2 * Math.sin(c.T * 38) }),
  S("And he puts out", "pier half 6 2", [nig("finger", { x: -0.55, z: -2.4, yaw: 24 }), you("calm", { x: 0.55, z: -2.6 })], { h: 1.9, dy: 0.1, dz: -2.5, add: DOOR }),
  S("One", "pier big -4 2", [nig("finger", { z: -2.4, f: { lid: 0.2, mouth: "smile" } })], { h: 1.35, dy: 0.15, dz: -2.4, add: DOOR, z: [1, 1.14] }),
  S("And then hes crying", "pier half 4 2", [nig("cry", { z: -2.4 })], { h: 1.7, dy: 0.1, dz: -2.4, add: DOOR }),
  S("and youre crying", "pier half -4 2", [you("cry", { z: -2.6 })], { h: 1.7, dz: -2.6, add: DOOR }),
  S("and Susans in", "pier 1.4 6 4", [nib(0, 0.02, 1.7, 0.55)], { h: 1.3, dz: 1, add: [["cheese", { at: [12.6, 0.5, -25], s: 0.35, ry: 1.57 }]] }),
  S("Its on every", "news half 6", [who(NEWS, "happy")], { h: 1.8, dy: 0.2 }),
  S("There are no rats", "news half -4", [who(NEWS, "calm", { x: -0.3, on: { one: "finger" } })], { h: 1.9, dy: 0.22 }),
  S("And a fisherman", "home half 6", [who(FISHER, "tea", { on: { spits: "shock" } })], { h: 1.8, dy: 0.1, over: (x, c) => { const t = c.word("spits"); if (t > 0) { const v = c.v.at([-0.4, 1.28, -1.3]); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 26; i++) { const a = -0.6 + ((i * 0.618) % 1) * 1.2, q = 420 + ((i * 197) % 500), px = v[0] + Math.sin(a) * q * t * 1.6, py = v[1] - Math.cos(a) * 130 * t + 620 * t * t, r = Math.max(0, 15 * (1 - t * 0.9)); x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = "#B8743A"; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); } x.restore(); } } }),
  S("Oh no", "home big -4", [who(FISHER, "shock")], { h: 1.35, dy: 0.1 }),
  S("And then somebody taps", "pier half 8 3", [you("sideL", { x: -0.35 }), who(LADY, "point", { x: 0.65, z: -0.5, yaw: -40 })], { h: 1.9, dy: 0.1, add: [CH] }),
  S("Its a lady", "pier half -8 3", [who(LADY, "calm")], { h: 1.7, dy: 0.1 }),
  S("Shes got a very", "pier full 6 3", [who(LADY, "calm", { x: 0 }), bill((c) => mixN(0.4, 1.35, go(c.t, 0.5, 2.2)), 0.1)], { h: 2.6 }),
  S("Did you have", "pier big 4 2", [who(LADY, "calm")], { h: 1.4, dy: 0.1 }),
  S("Your holiday", "pier half -6 2", [who(LADY, "read:clipboard")], { h: 1.7, dy: 0.1, over: count(() => "7", { x: 1500, y: 300, size: 260 }) }),
  S("You stayed for", "pier half 6 2", [you("calm")], { h: 1.6, over: count((c) => String(Math.round(mixN(7, 365, go(c.t, 0.3, 2.2)))), { x: 1500, y: 300, size: 260 }) }),
  S("And you had one", "pier big -4 2", [you("calm", { f: { lid: 0.4, mouth: "line", gaze: [0.9, 0.1] } })], { h: 1.3, over: think(1480, 300, 200, pic("choc", 1.5), { tail: [1200, 450] }) }),
  S("The bill goes", "pier wide 30 7", [who(LADY, "calm", { x: 0.9, z: 0.4 }), art({ x: 0, y: 0.02, z: 1, s: 1, box: [-4, 2, -3, 2] }, (Q) => { const q = blob([[0.28, 0.95], [0.66, 0.95], [0.6, 0.1], [0.2, -0.35], [-0.5, -1.9], [-1.5, -1.9], [-0.55, -0.35], [0.1, 0.12]], true, 1); Q.fill(q, "#FFFDF4"); Q.line(q); const n = 11; for (let i = 0; i < n; i++) { const u = (i + 0.6) / n, v = u < 0.35 ? u / 0.35 : 1, w = u < 0.35 ? 0 : (u - 0.35) / 0.65, l = [0.3 - 0.16 * v - 1.5 * w, 0.88 - 0.86 * v - 1.8 * w], r = [0.62 - 0.06 * v - 1.05 * w, 0.88 - 0.86 * v - 1.8 * w]; Q.line(blob([[l[0] + 0.1, l[1]], [l[0] + (r[0] - l[0]) * 0.6, r[1]]], false, 1), "#7C88B8", 0.03 + 0.02 * w); Q.line(blob([[l[0] + (r[0] - l[0]) * 0.74, r[1]], [r[0] - 0.07, r[1]]], false, 1), "#D4382A", 0.03 + 0.02 * w); } })], { h: 4.4 }),
  S("But theres an old", "office half 6", [who(CAPT, "pointup")], { h: 1.8, dy: 0.25 }),
  S("Its hundreds", "office 1.5 4 2", [art({ x: 0, y: 0.55, z: 0.3, s: 1 }, (Q) => { const q = new Path2D(); q.roundRect(-0.6, 0, 1.2, 1.4, 0.04); Q.fill(q, "#8A3B2A"); Q.line(q); const r = new Path2D(); r.roundRect(-0.5, 0.1, 1, 1.2, 0.03); Q.line(r, "#FFC93A", 0.03); label(Q, "THE LAW", [0, 0.98], 0.2, "#FFD65A", 0.8); label(Q, "OF THE SEA", [0, 0.72], 0.16, "#FFD65A", 0.8); })], { h: 1.7, dy: 0.6 }),
  S("If a ships been", "far 90 -18 6", [], { h: 74, fov: 40, mood: "grey", plate: { off: true } }),
  S("and somebody saves", "deck half 6", [you("hips")], { h: 1.7, plate: { off: true } }),
  S("then the owners", "office half -6", [who(BOSS, "blank")], { h: 1.7, dy: 0.25 }),
  S("And it works even", "deck full 8", [who(CAPT, "shout", { x: -0.3 }), who(P.STREET[3], "walk", { x: 1, v: 0.5 })], { h: 2.7, mood: "dusk" }),
  S("The lawyers argue", "office full 6", [who(P.MINISTRY, "point", { x: -1, yaw: 40 }), who(BOSS, "shout", { x: 0.9, yaw: -40 })], { h: 2.5, dy: 0.15 }),
  S("They add up", "office half 8", [who(P.MINISTRY, "read:clipboard")], { ...court, over: count((c) => "+ " + Math.round(mixN(0, 1004, go(c.t, 0, 1))), { x: 1480, y: 280, size: 150 }) }),
  S("They take off", "office half -6", [who(BOSS, "show:choc")], { ...court, over: count((c) => "- " + Math.round(mixN(0, 1000, go(c.t, 0.2, 1.6))), { x: 1480, y: 280, size: 150, col: "#FFB0A0" }) }),
  S("And in the end", "office full -4", [who(P.MINISTRY, "calm", { x: -0.9 }), you("calm", { x: 0.7 })], { h: 2.4, dy: 0.1, z: [1, 1.1] }),
  S("four pounds", "office 1 4 3", [it("medal", { x: 0, y: 0.9, z: 0.2, s: 0.01 }), ...[-0.42, -0.14, 0.14, 0.42].map((x) => art({ x, y: 0.95, z: 0.3, s: 0.14 }, (Q) => { const q = new Path2D(); q.arc(0, 0, 0.9, 0, 7); Q.fill(q, "#FFC93A"); Q.line(q, INK, 0.13); label(Q, "£1", [0, 0], 0.9, "#8A5A10", 0.8); }))], { h: 0.8, dy: 0.6 }),
  S("And the ship", "beach 50 -6 5", [], { h: 32, dx: 10, dy: 2, dz: -60, add: [["ship", { at: [10, 13.4, -110], ry: -12, roll: 4 }]], plate: { off: true }, z: [1, 1.08] }),
  S("They didnt want", "office half 6", [who(BOSS, "cross")], { h: 1.7, dy: 0.25 }),
  S("She smells", "office half -6", [who(LADY, "nose")], { h: 1.7, dy: 0.25 }),
  S("Somebody opened", "door full 6", [who(P.ARTHUR, "nose", { x: -0.9 })], { h: 2.8, over: (x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.lineCap = "round"; for (let i = 0; i < 6; i++) { const u = (c.T * 0.4 + i / 6) % 1; x.globalAlpha = Math.sin(u * Math.PI) * 0.85; for (const [col, w] of [[INK, 26], ["#9BD04A", 15]] as const) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let k = 0; k <= 12; k++) { const px = 1080 + i * 60 + 30 * Math.sin(k * 0.8 + c.T * 3 + i), py = 900 - u * 420 - k * 20; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } } x.restore(); } }),
] as List;
void [cap, splash, GOVT, Pen];
