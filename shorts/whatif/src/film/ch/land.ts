import { S, Y, you, who, sus, cap, it, art, mob, start, now, count, go, mixN, splash, puff, thud, burst, blob, circle, INK, label, P, NIGEL, ARMY, GOVT, NEWS, TREVOR, KIDS, FAR, type List, type X, type Ctx, type Who } from "../ship/all";
start(); now({ day: "DAY 365", you: Y.b4, off: true });
const shore = { plate: { off: false }, day: null } as any;
const SAIL: [string, any] = ["sail", { a: [-45, 17.5, 0], b: [45, 19.5, 0], c: [-43, 8.6, 5], d: [39, 9.6, 5], k: 10 }];
const CH: [string, any] = ["cheese", { at: [12, 0.5, -30], s: 0.9, ry: 1.57 }];
/** the ship as the people on the beach see her: bow first, leaning; d = how far the bow still is from the cheese */
const SHIP = (d: number): [string, any] => ["ship", { at: [12, 13.4, -134 - d], ry: -90, roll: 4, beds: false }];
/** her side with the little door, close to the end of the pier */
const DOOR = (open: boolean): [string, any][] => [["box", { s: [16, 7, 0.5], at: [12, 0.1, -28.2], col: "#FFF8EA", r: 0.05 }], ["box", { s: [16, 0.5, 0.56], at: [12, 5.2, -28.2], col: "#FFC93A" }], ["box", { s: [1.9, 2.75, 0.1], at: [12, 0.5, -27.95], col: "#1F8A8C", r: 0.03 }], ["box", { s: [1.5, 2.5, 0.08], at: [12, 0.5, -27.9], col: open ? "#140C38" : "#3FB8AF", r: 0.02 }], ["box", { s: [1.5, 0.08, 1.4], at: [12, 0.5, -27.2], col: "#C98448", mat: "planks" }]];
/** nets over a crowd */
const nets = (n: number, w: number, y: number, z: number, up = (_c: Ctx) => 1): Who[] => [...Array(n)].map((_, i) => (c: Ctx, q: any) => { const u = up(c); return (art({ x: -w / 2 + ((i + 0.5) / n) * w, y: y - 0.75 * (1 - u) + 0.05 * Math.sin(c.T * 3 + i), z: z + ((i * 0.618) % 1) * 0.8, s: 0.9, rot: -14 + ((i * 37) % 28) }, (Q) => { Q.line(blob([[0, -1.1], [0, 0]], false, 1), INK, 0.1); Q.line(blob([[0, -1.1], [0, 0]], false, 1), "#C98A4E", 0.055); const r = circle([0, 0.3], 0.3), b = blob([[-0.3, 0.3], [-0.16, -0.06], [0.16, -0.06], [0.3, 0.3]], true, 6); Q.fill(b, "rgba(255,255,255,.55)"); for (let k = -2; k <= 2; k++) { Q.line(blob([[k * 0.11, 0.56], [k * 0.07, -0.02]], false, 1), "#FFFFFF", 0.022); Q.line(blob([[-0.27, 0.3 + k * 0.1], [0.27, 0.3 + k * 0.1]], false, 1), "#FFFFFF", 0.022); } Q.line(r, INK, 0.09); Q.line(r, "#FFC93A", 0.045); }) as any)(c, q); });
const HAND: [string, any][] = [["lever", { x: 84, y: 2.1, z: 0, ry: 1.57 }], ["handle", { x: 84, y: 2.1, z: 0, ry: 1.57 }]], DOWN: [string, any][] = [["lever", { x: 84, y: 2.1, z: 0, ry: 1.57 }], ["handle", { x: 84, y: 2.1, z: 0, ry: 1.57, down: 1 }]];
const far = (n: number) => count(() => n + " m", { x: 1560, y: 210, size: 170 });
const shk = (k: number) => (c: Ctx) => k * Math.sin(c.T * 42);
const B = (w: string, size: string, who: Who[], o: any = {}) => S(w, `bow ${size}`, who, { roll: 3, ...o });
export default [
  S("Day three hundred and sixty five", "sea 60 10 5", [], { h: 50, dy: 0, mood: "dusk" }),
  S("Theres a beach", "beach 30 -8 5", [], { h: 18, dy: 0, ...shore }),
  S("There are fifty thousand", "beach huge 2 8", [mob(70, ["watch", "point", "wait"], { w: 30, d: 12, z: 3, yaw: 10, seed: 3 })], { h: 12, dy: -0.4, ...shore, over: count((c) => Math.round(mixN(0, 50000, go(c.t, 0.2, 1.8))).toLocaleString("en-GB"), { y: 200 }) }),
  S("Theyve all got", "beach full 6", [mob(7, "watch", { w: 5, d: 1, seed: 5 }), ...nets(7, 5, 2.1, -0.3)], { h: 3.3, dy: 0.25, ...shore }),
  S("And here she comes", "news half 6", [who(NEWS, "point")], { h: 1.8, dy: 0.2, ...shore }),
  S("The whole country", "street wide 8", [mob(16, "watch", { w: 8, d: 2, seed: 8 })], { h: 4, ...shore }),
  S("Out of the fog", "fog 90 0 4", [], { h: 60, dx: -30, dy: -6, dz: -140, add: [["ship", { at: [-20, 0, -150], ry: -24, roll: 5 }]], set: "foggy", ...shore, z: [1, 1.1] }),
  S("Its leaning", "beach 50 0 4", [], { h: 34, dx: 14, dy: 4, dz: -60, add: [SHIP(60)], ...shore, mood: "grey" }),
  S("Its got weed", "far 30 20 2", [art({ x: 0, y: -8.9, z: 14.2, s: 1, box: [-20, 20, -8, 3], rot: -7 } as any, (Q, _x, c) => { for (let i = 0; i < 44; i++) { const a = -18 + i * 0.84, l = 2.4 + 2.2 * ((i * 0.618) % 1), w = 0.25 * Math.sin(c.T * 1.4 + i), q = blob([[a - 0.42, 0.4], [a - 0.2 + w * 0.5, -l * 0.6], [a + w, -l], [a + 0.25 + w * 0.5, -l * 0.55], [a + 0.42, 0.4]], true, 6); Q.fill(q, ["#3F9A4A", "#2F7E42", "#6BB548"][i % 3]); Q.line(q, INK, 0.09); } })], { h: 14, dy: -6, dz: 10, roll: 4 }),
  S("Its got four", "beds wide 20 24", [], { h: 9, roll: 4 }),
  S("and a sail", "far 50 14 6", [art({ x: -4, y: 17.6, z: 9, s: 1, box: [-34, 34, -8, 3] }, (Q, _x, c) => { for (let i = 0; i < 15; i++) { const a = -29 + i * 4.2, w = 0.3 * Math.sin(c.T * 2 + i), q = blob([[a - 1.5, 0], [a + 1.5, 0], [a + 1.6 + w, -1.5], [a + 0.5 + w, -2.1], [a + w, -1.3], [a - 0.5 + w, -2.1], [a - 1.6 + w, -1.5]], true, 2); Q.fill(q, ["#FF7AA8", "#FFFFFF", "#FFC93A", "#6AA0F0", "#EF5A33"][i % 5]); Q.line(q, INK, 0.16); } })], { h: 32, dy: 9, fov: 40, roll: 4, add: [SAIL] }),
  S("You did run", "deck half 8", [you("shrug")], { h: 1.8, roll: 3 }),
  S("Wait for it", "beach half -6", [who(ARMY[0], "armup")], { h: 1.9, dy: 0.1, ...shore }),
  B("And youre up", "full 8 4", [you("hips")], { h: 2.7 }),
  B("And you can see", "half -8", [you("hold:binoculars")], { h: 1.7 }),
  S("And its getting", "pier wide 180 3", [], { h: 9, dy: 1.5, dz: -26, add: [CH], ...shore, z: [1, 1.3] }),
  B("And you remember", "half 6", [you("think")], { h: 1.7 }),
  S("Youve learned how to keep", "hold full 8", [you("hips")], { h: 2.7, mood: "night", day: "DAY 231", roll: 3, over: (x, c) => { void x; void c; } }),
  S("Youve learned how to turn", "far 84 22 6", [], { ...FAR, h: 80, dy: 4, add: [SAIL], day: "DAY 360" }),
  B("Nobodys ever told", "big 4", [you("calm", { on: { stop: "blank" } })], { h: 1.25, z: [1, 1.14] }),
  B("Susan you say", "full 6", [you("sideL", { x: -0.6 }), sus({ x: 0.6, z: 0.2 })], { h: 2.4 }),
  B("Whats that big", "full -6", [you("point", { x: -1, yaw: 30 })], { h: 2.9, add: HAND }),
  B("Its the anchor", "1.6 6", [], { h: 2.2, dy: 0.2, add: HAND }),
  B("You dont need", "half 8", [you("finger")], { h: 1.7 }),
  S("Its nine tonnes", "hullside 9 -30 2", [art({ x: 0, y: 1, z: -0.2, s: 1.9, box: [-2, 2, -2, 3] }, anchor)], { h: 8, dy: -0.4, roll: 3, over: count(() => "9 TONNES", { y: 190, size: 150 }) }),
  S("It knows where", "sea 10 6 4", [], { flat: sea2, roll: 3 }),
  B("You pull the handle", "full 6", [you("pull", { x: -0.66, z: 0.5, yaw: 60 })], { h: 2.8, add: HAND }),
  B("Its stuck", "half -6", [you("blank", { x: -0.4, z: 0.5 })], { h: 1.8, add: HAND }),
  S("Two hundred metres", "beach 40 4 4", [], { h: 30, dx: 14, dy: 3, dz: -50, add: [SHIP(50), CH], ...shore, over: far(200) }),
  B("You pull", "half 6", [you("pull", { x: -0.62, z: 0.5, yaw: 60 })], { h: 2.2, add: HAND, shake: shk(3) }),
  B("Susan pulls", "1.2 4", [sus({ x: -0.2, z: 0.6, s: 0.5, arms: "hold" })], { h: 1.3, add: HAND, shake: shk(3) }),
  S("One hundred metres", "beach 36 -4 4", [], { h: 26, dx: 14, dy: 3, dz: -44, add: [SHIP(22), CH], ...shore, over: far(100) }),
  B("You jump on it", "full -6", [you("jump", { x: 0.1, z: 0.5, y: 0.7, hop: 0.4 })], { h: 3.2, dy: 0.25, add: HAND, shake: shk(4) }),
  B("You tie the captain", "full 6", [cap({ x: 0.15, z: 0.6, y: 0, foot: 1, bend: 0.12 }), you("pull", { x: -1, z: 0.6, yaw: 60 })], { h: 2.9, dy: 0.1, add: HAND }),
  S("Fifty", "beach 32 2 4", [mob(10, ["gasp", "point"], { w: 14, d: 3, z: 0, yaw: 160, seed: 4, x: 3 })], { h: 20, dx: 12, dy: 2, dz: -36, add: [SHIP(8), CH], ...shore, over: far(50) }),
  B("And you say something", "half 4", [you("sad")], { h: 1.6, z: [1, 1.1] }),
  B("Sorry Captain", "half -6", [you("sad", { x: -0.5, yaw: 24 }), cap({ x: 0.55, foot: 1, bend: 0.12 })], { h: 1.9, dy: 0.3 }),
  S("And you push him", "rail full 8 3", [you("push", { x: -1, yaw: 70 }), (c, q) => { const t = Math.max(0, c.t - 1.1); return (cap({ x: 0.15 + 1.3 * t, y: 0.9 * t - 3.2 * t * t, z: -0.6 - 1.4 * t, foot: 1, rot: -110 * t, bend: 0.12 }) as any)(c, q); }], { h: 3.2, dy: 0.2, roll: 3 }),
  B("Clunk", "1.6 6", [], { h: 2.2, dy: 0.1, add: DOWN, shake: (c: Ctx) => thud(c.t - 0.1, 44, 0.9), over: (x: X, c: Ctx) => { if (c.t > 0.08) burst(x, 960, 560, 200 + 400 * c.t, 330 + 700 * c.t, { n: 14, col: "#FFC93A", w: 14, a: Math.max(0, 1 - c.t * 1.3) }); } }),
  S("And nine tonnes", "hullside 9 -30 2", [art({ x: 0, y: 4, vy: -4.6, z: -0.2, s: 1.9, box: [-2, 2, -2, 8] }, anchor)], { h: 9, dy: -0.6, roll: 3, over: (x, c) => splash(x, c.v, [9.6, -15, 14], c.t - 1.55, 2.4) }),
  S("and the chain", "hullside 5 -30 2", [art({ x: 0, y: 0, z: -0.2, s: 1, box: [-2, 2, -8, 8] }, (Q, _x, c) => links(Q, (c.t * 7) % 0.9, 7))], { h: 5, dy: -0.2, roll: 3, shake: shk(5) }),
  S("and the whole ship", "hall half 6", [you("ears", { x: 0 })], { h: 1.9, shake: shk(9), roll: 5 }),
  S("and slows", "beach 32 -4 4", [], { h: 20, dx: 12, dy: 2, dz: -36, add: [SHIP(4), CH], ...shore }),
  S("and slows", "beach half 6", [mob(5, "gasp", { w: 3, d: 0.8, seed: 7 })], { h: 2.2, ...shore }),
  S("and stops", "beach 32 6 4", [], { h: 19, dx: 12, dy: 2, dz: -36, add: [SHIP(0), CH], ...shore, shake: (c) => thud(c.word("stops"), 22, 0.8) }),
  S("One metre from", "pier 14 60 4", [], { h: 11, dy: 2.4, dz: -12, add: [SHIP(-2), CH], ...shore, z: [1, 1.1] }),
  S("Nobody moves", "beach full 6", [mob(8, "watch", { w: 5, d: 1.4, seed: 12 })], { h: 2.8, ...shore }),
  S("Then a little door", "pier full 6 3", [], { h: 4.4, dy: 0.7, dz: -3.6, add: DOOR(true), ...shore, z: [1, 1.14] }),
  S("Fifty thousand people", "beach wide 4 5", [mob(16, "watch", { w: 9, d: 2, seed: 9 }), ...nets(14, 9, 2.3, -0.4, (c) => go(c.t, 0.8, 2))], { h: 4.8, dy: 0.3, ...shore }),
  S("And out comes", "pier full -4 3", [(c, q) => (sus({ x: 0, z: mixN(-3.9, -2.4, go(c.t, 0.5, 2)), y: 0.08, s: 0.46, sock: true }) as any)(c, q)], { h: 3, dy: 0, dz: -3, add: DOOR(true), ...shore }),
  S("In a sock", "pier rat 6 4", [sus({ x: 0, z: -2, s: 0.5, sock: true })], { h: 0.85, dz: -2, add: DOOR(true), ...shore, z: [1, 1.08] }),
  S("And everybody screams", "beach wide -4 4", [mob(18, "gasp", { w: 8, d: 2.4, seed: 14, hop: 0.2 })], { h: 3.8, ...shore, shake: shk(5) }),
  S("And behind her", "pier full 4 3", [sus({ x: 0.75, z: -2.1, s: 0.44, sock: true })], { h: 3, dy: 0, dz: -3, add: DOOR(true), ...shore }),
  S("in a dressing gown", "pier half 4 2", [you("calm", { x: 0, z: -3, y: 0.08 })], { h: 1.5, dy: -0.1, dz: -3, add: DOOR(true), ...shore }),
  S("and duck slippers", "pier low 8 4", [you("calm", { x: 0, z: -3, y: 0.08 })], { h: 0.9, dy: -0.15, dz: -3, add: DOOR(true), ...shore }),
  S("with a very long", "pier big -4 2", [you("calm", { x: 0, z: -3, y: 0.08 })], { h: 1.25, dy: -0.05, dz: -3, add: DOOR(true), ...shore }),
  S("theres you", "pier full 0 3", [you("calm", { x: 0, z: -2.6 }), sus({ x: 0.85, z: -2.3, s: 0.44, sock: true })], { h: 2.9, dz: -2.8, add: DOOR(true), ...shore, z: [1, 1.08] }),
  S("Hello you say", "pier half 6 2", [you("wave", { x: 0, z: -2.6 })], { h: 1.8, dz: -2.6, add: DOOR(true), ...shore }),
  S("Is this the", "pier big 2 2", [you("calm", { x: 0, z: -2.6, on: { queue: "point" } })], { h: 1.45, dz: -2.6, add: DOOR(true), ...shore, z: [1, 1.1] }),
] as List;
function links(Q: any, o: number, n: number) { for (let i = -n; i < n; i++) { const y = i * 0.9 - o, q = new Path2D(); if (((i % 2) + 2) % 2) q.ellipse(0, y, 0.3, 0.52, 0, 0, 7); else q.ellipse(0, y, 0.1, 0.52, 0, 0, 7); Q.line(q, INK, 0.3); Q.line(q, "#A9B6C8", 0.17); } }
function anchor(Q: any) { for (let i = 1; i < 9; i++) { const q = new Path2D(); q.ellipse(0, 0.95 + i * 0.3, i % 2 ? 0.1 : 0.05, 0.19, 0, 0, 7); Q.line(q, INK, 0.1); Q.line(q, "#A9B6C8", 0.055); } const q = blob([[-0.11, 1], [0.11, 1], [0.12, -0.35], [0.5, -0.22], [0.66, 0.1], [0.86, -0.12], [0.6, -0.62], [0, -0.86], [-0.6, -0.62], [-0.86, -0.12], [-0.66, 0.1], [-0.5, -0.22], [-0.12, -0.35]], true, 3); Q.fill(q, Q.lin([-0.8, 0.4], [0.8, -0.8], [[0, "#8796B0"], [1, "#4D5B7C"]])); Q.line(q, INK, 0.06); const b = blob([[-0.42, 0.72], [0.42, 0.72], [0.42, 0.56], [-0.42, 0.56]], true, 1); Q.fill(b, "#6C7B98"); Q.line(b, INK, 0.05); const r = circle([0, 1.1], 0.13); Q.line(r, INK, 0.14); Q.line(r, "#A9B6C8", 0.07); }
function sea2(x: X, c: Ctx) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#47B9DA"); g.addColorStop(1, "#0F3F7C"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); x.translate(960, 420 + 90 * c.u); x.scale(330, -330); for (const dy of [0]) { x.lineJoin = "round"; x.save(); x.translate(0, dy); const P0 = { line: (p: any, col = INK, w = 0.05) => { x.strokeStyle = col; x.lineWidth = w; x.stroke(p); }, fill: (p: any, col: any) => { x.fillStyle = col; x.fill(p); }, lin: () => "#6A7A9C" }; anchor(P0); x.restore(); } x.restore(); for (let i = 0; i < 16; i++) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.strokeStyle = "rgba(230,250,255,.8)"; x.lineWidth = 5; x.beginPath(); x.arc(300 + ((i * 271) % 1320), 1080 - ((c.T * 210 + i * 173) % 1180), 9 + (i % 4) * 6, 0, 7); x.stroke(); x.restore(); } }
void [it, puff, label, P, NIGEL, GOVT, TREVOR, KIDS];
