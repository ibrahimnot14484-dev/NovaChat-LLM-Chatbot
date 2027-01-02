import { S, Y, you, who, sus, it, start, now, mob, queue, glow, P, CREW, type List } from "../ship/all";
start(); now({ day: "DAY 190", you: Y.b3, off: true });
const mem = { day: null, plate: { off: false } } as any;
const dusk = { mood: "dusk" };
export default [
  S("It sort of creeps", "deck wide 8 6", [you("calm")], { h: 7, z: [1, 1.1] }),
  S("It isnt a big", "deck half 6", [you("calm")], { h: 1.7 }),
  S("Its little things", "table half -6", [you("down", { z: -0.35 })], { h: 1.6, dy: 0.05 }),
  S("You find a good", "table half 8", [you("read:card=WHAT DO YOU|CALL A FISH", { z: -0.35, on: { joke: "laugh" } })], { h: 1.6, dy: 0.05 }),
  S("and you turn round", "buf full 10", [you("happy", { z: 1, yaw: 0, on: { tell: "sideL", somebody: "blank" } })], { h: 3.2 }),
  S("You see the best", "sea 60 4 4", [], { h: 50, dy: 0, ...dusk, z: [1, 1.08] }),
  S("Purple and gold", "rail full 8 3", [you("lookup", { x: -0.5 })], { h: 3, dy: 0.2, ...dusk }),
  S("And you hear", "rail half -6 3", [you("calm")], { h: 1.7, ...dusk }),
  S("Look at that", "rail big 4 2", [you("pointup")], { h: 1.45, dy: 0.05, ...dusk }),
  S("And nobody looks", "rail wide 6 4", [you("calm", { x: -1.3 })], { h: 4.6, ...dusk, z: [1.1, 1] }),
  S("People who live", "deck half 8", [you("finger")], { h: 1.7 }),
  S("Sailors and explorers", "snowy full 6", [who(CREW[1], "calm", { x: -1.4 }), who(P.STREET[1], "cold", { x: 0 }), who(CREW[3], "wave", { x: 1.4 })], { h: 2.9, mood: "winter", snow: 0.5, ...mem }),
  S("You dont miss", "ball wide 8", [mob(14, ["cheer", "watch"], { w: 8, d: 2.2, seed: 5, z: -0.5 })], { h: 4.6, ...mem }),
  S("You miss the bits", "corr full 0 3", [who(P.STREET[2], "walk", { x: -1, v: 0.5 }), you("calm", { x: 0.7 })], { h: 2.7, you: Y.base, ...mem }),
  S("Somebody elses music", "bed half 6", [you("calm", { z: 0.05, f: { lid: 0.35, mouth: "rest", gaze: [0.7, 0.2] } })], { h: 1.7, you: Y.base, mood: "night", ...mem, over: (x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = "800 110px Poppins"; x.textAlign = "center"; x.lineJoin = "round"; for (let i = 0; i < 3; i++) { const u = (c.T * 0.35 + i / 3) % 1; x.globalAlpha = Math.sin(u * Math.PI); const px = 1620 - 190 * u + 30 * Math.sin(u * 9), py = 420 - 170 * u + i * 60; drawNote(x, px, py); } x.restore(); } }),
  S("Somebody asking", "beds half 8", [who(P.STREET[4], "point", { x: -0.6, z: 1.4, yaw: 24 }), you("calm", { x: 0.7, z: 1.4 })], { h: 1.9, dz: 1.4, you: Y.base, ...mem }),
  S("An elbow in your", "table half -4", [you("blank", { x: 0.35, z: -0.35 }), who(P.STREET[6], "laugh", { x: -0.45, z: -0.25, yaw: -24 }), it("mug", { x: 0.1, y: 0.84, z: 0.35, s: 0.7 })], { h: 1.7, dy: 0.1, you: Y.base, ...mem }),
  S("So one night", "buf wide 8 6", [you("walk", { x: -2, z: 1, v: 0.5 })], { h: 4.4, mood: "night" }),
  S("You take a plate", "buf half 6", [you("hold:tray", { z: 0.6 })], { h: 1.8, mood: "night" }),
  S("And you stand", "buf full -6", [you("hold:tray", { z: 0.6 })], { h: 2.7, mood: "night" }),
  S("where the queue", "buf wide 20 8", [you("hold:tray", { x: -1, z: 1, yaw: 40 })], { h: 5.4, mood: "night" }),
  S("You wait for", "buf half 8", [you("hold:tray", { z: 0.6, f: { lid: 0.3, mouth: "line", gaze: [0, 0.4] } })], { h: 1.6, mood: "night" }),
  S("Then you take one", "buf full 8 4", [you("hold:tray", { x: -0.5, z: 0.8, yaw: 60, on: { step: "walk", forward: "hold:tray" }, k: undefined, v: 0.16 })], { h: 2.7, mood: "night" }),
  S("And you wait again", "buf big -4", [you("hold:tray", { z: 0.6, f: { lid: 0.3, mouth: "line", gaze: [0, 0] } })], { h: 1.3, mood: "night" }),
  S("Susan comes and", "buf full 6 4", [you("hold:tray", { x: 0.7, z: 0.8, yaw: 60 }), (c, q) => (sus({ x: -2.2 + Math.min(1.9, c.t * 0.95), z: 0.9, s: 0.45, kind: c.t < 2 ? "run" : "sit" }) as any)(c, q)], { h: 2.5, dy: -0.1, mood: "night", z: [1, 1.08] }),
] as List;
function drawNote(x: any, px: number, py: number) { for (const [col, w] of [["#210063", 26], ["#FFD65A", 12]] as const) { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(px + 24, py); x.lineTo(px + 24, py - 84); x.lineTo(px + 62, py - 62); x.stroke(); x.beginPath(); x.ellipse(px + 4, py, 22 + w * 0.3, 15 + w * 0.3, -0.3, 0, 7); x.fill(); } }
void [queue, glow];
