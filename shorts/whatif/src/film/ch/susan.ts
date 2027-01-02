import { S, Y, you, who, sus, cap, it, start, now, glow, go, count, type List } from "../ship/all";
start(); now({ day: "DAY 40", you: Y.b1, off: true });
const torch = (x0 = 960, y0 = 600, r = 620) => (x: any) => { const g = x.createRadialGradient(x0, y0, r * 0.35, x0, y0, r); g.addColorStop(0, "rgba(255,236,170,0.12)"); g.addColorStop(1, "rgba(14,10,50,0.72)"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); };
const din = { mood: "night" };
const night = { mood: "night", day: "DAY 41" };
const T = (x: number, s = 0.5, o: any = {}) => sus({ x, y: 0.84, z: 0.35, s, ...o });
export default [
  S("Day forty", "hall half 8", [you("calm", { x: -0.6 }), cap({ x: 0.75, z: -0.1 })], { h: 2.1, dy: 0.1 }),
  S("Youve started", "hall full -6", [you("calm", { x: -0.6, yaw: 40 }), cap({ x: 0.75, z: -0.1 })], { h: 2.9 }),
  S("Hes a good", "hall half 4", [cap({ x: 0, z: 0 })], { h: 1.6, dy: 0.4 }),
  S("He agrees", "hall half -8", [you("point", { x: -0.75, yaw: 30 }), cap({ x: 0.8, z: -0.1 })], { h: 1.9, dy: 0.2 }),
  S("You have dinner", "table full 6", [you("siteat:roll", { x: -0.65, z: -0.35 }), cap({ x: 0.7, z: -0.45 }), it("steak", { x: -0.3, y: 0.84, z: 0.4, s: 0.5 }), it("steak", { x: 0.5, y: 0.84, z: 0.4, s: 0.5 })], { h: 2.3, dy: 0.2, ...din }),
  S("You tell him", "table half -8", [you("calm", { x: -0.6, z: -0.35, yaw: 40 }), cap({ x: 0.55, z: -0.45 })], { h: 1.7, dy: 0.3, ...din }),
  S("Hes seen your", "table half 8", [cap({ x: 0.3, z: -0.45 }), you("sideL", { x: -0.75, z: -0.35 })], { h: 1.7, dy: 0.3, ...din }),
  S("He was there", "table face 2", [cap({ x: 0, z: -0.45 })], { h: 1.3, dy: 0.5, ...din }),
  S("And then one", "table half 8", [you("calm", { x: -0.3, z: -0.35, on: { noise: "huh" } })], { h: 1.5, dy: 0.15, ...night }),
  S("Somethings in", "door wide -10 4", [], { h: 3.6, dx: -1.5, ...night, z: [1, 1.12] }),
  S("Its going", "table face 6", [you("sideL", { z: -0.35, on: { crunch: "shock" } })], { dz: -0.35, h: 1.15, ...night }),
  S("You get a torch", "cabin half 8", [you("show:torch")], { ...night, h: 1.6 }),
  S("You get a ladle", "kit half -6", [you("show:ladle")], { ...night, h: 1.7 }),
  S("You tell the", "hall half 6", [you("finger", { x: -0.6, yaw: 30 }), cap({ x: 0.75, z: -0.1 })], { ...night, h: 2, dy: 0.15 }),
  S("You open the", "kit full 12", [you("pull", { x: -0.6, z: -0.2, yaw: 50 })], { ...night, h: 2.6, top: torch(1150, 560, 760), add: [["cupboard", { x: 0.95, z: -1.3, y: 0 }]] }),
  S("Its a rat", "kit rat 4 4", [sus({ x: 0, z: 0 })], { ...night, h: 0.9, top: torch(960, 560, 680) }),
  S("Its one rat", "kit wide 6 6", [sus({ x: 0, z: 0, s: 0.34 })], { ...night, h: 3, top: torch(960, 780, 560) }),
  S("Its holding", "kit rat -4 3", [sus({ x: 0, z: 0, hold: "cracker" })], { ...night, h: 0.75, top: torch(960, 560, 700) }),
  S("You look at", "kit half 6", [you("blank", { f: { lid: 0.1, mouth: "line", gaze: [0, -0.8] } })], { ...night, h: 1.4, top: torch(960, 480, 720) }),
  S("The rat looks", "kit rat 2 2", [sus({ x: 0, z: 0, hold: "cracker" })], { ...night, h: 0.55, dy: 0.1, top: torch(960, 540, 740) }),
  S("Neither of you", "kit full 10", [you("calm", { x: -0.75, yaw: 30, f: { lid: 0.3, mouth: "rest", gaze: [0.6, -0.7] } }), sus({ x: 0.75, z: 0.2, s: 0.42, hold: "cracker" })], { ...night, h: 2.6, top: torch(960, 620, 860), z: [1, 1.1] }),
  S("You put down", "kit half -4", [you("calm", { x: -0.3, on: { ladle: "happy" } }), it("ladle", { x: 0.7, y: 0.2, z: 0.1, s: 0.7, rot: 100 })], { ...night, h: 1.8, top: torch(900, 520, 820) }),
  S("You call her", "kit rat 6 4", [sus({ x: 0, z: 0, hold: "cracker" })], { h: 0.85, day: "DAY 42", over: (x, c) => { if (c.word("susan") > 0) { x.save(); x.font = "800 130px Poppins"; x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = 34; x.strokeStyle = "#210063"; x.strokeText("SUSAN", 1480, 330); x.fillStyle = "#FFC93A"; x.fillText("SUSAN", 1480, 330); x.restore(); } } }),
  S("Susans very", "beds half 8", [you("calm", { x: -0.55, z: 0.9 }), sus({ x: 0.55, z: 0.9, y: 0.34, s: 0.5 })], { h: 1.8, dz: 0.9, day: "DAY 43" }),
  S("She likes crackers", "table 1 6", [T(0, 0.8, { hold: "cracker" })], { h: 1.1, dy: 0.6, day: "DAY 43" }),
  S("She likes jam", "table 1 -6", [T(-0.25, 0.8), it("jam", { x: 0.45, y: 0.84, z: 0.4, s: 0.8 })], { h: 1.1, dy: 0.6, day: "DAY 44" }),
  S("She doesnt like", "hall half 6", [cap({ x: 0.5, z: -0.1 }), sus({ x: -0.5, z: 0.3, s: 0.45 })], { h: 2.2, dy: 0.1, day: "DAY 45" }),
  S("Shes eaten", "hall 1.3 4", [cap({ x: 0.2, z: -0.1, foot: 1, bend: 3 }), sus({ x: -0.55, z: 0.3, s: 0.45 })], { h: 1.3, dy: 0.05, day: "DAY 45", z: [1, 1.12] }),
  S("You teach", "ball full 8", [you("throw", { x: -1.1, z: 0 }), sus({ x: 0.7, z: 0.2, s: 0.45 }), it("ball", { x: 0.1, y: 1.3, z: 0.1, s: 0.3, v: 0.7, vy: 0.2 })], { h: 2.7, day: "DAY 50" }),
  S("She teaches", "table half -4", [you("down", { x: -0.35, z: -0.35 }), T(0.5, 0.5, { hold: "cracker" })], { h: 1.6, dy: 0.1, day: "DAY 51" }),
  S("And on Sunday", "ball full 6", [you("sithold:card", { x: -0.7, z: 0, y: 0 }), sus({ x: 0.7, z: 0.1, y: 0.5, s: 0.5, hold: "card" })], { h: 2.5, day: "SUNDAY", add: [["chair", { x: -0.7, z: -0.34 }], ["chair", { x: 0.7, z: -0.1 }]] }),
  S("Susan wins", "ball 1.3 6", [sus({ x: 0, z: 0, y: 0.5, s: 0.6, hold: "card", arms: "up" })], { h: 1.3, dy: 0.35, day: "SUNDAY", add: [["chair", { x: 0, z: -0.2 }]] }),
  S("She wins every", "ball half -6", [you("sitsad", { x: -0.6, z: 0 }), sus({ x: 0.6, z: 0.1, y: 0.5, s: 0.5, hold: "card" })], { h: 1.8, day: "SUNDAY", add: [["chair", { x: -0.6, z: -0.34 }], ["chair", { x: 0.6, z: -0.1 }]] }),
  S("Youve checked", "ball half 8", [you("read:card=x", { f: { lid: 0.55, mouth: "line", gaze: [0, -0.5], browL: { h: -0.03, r: -14 }, browR: { h: 0.05, r: 0 } } })], { h: 1.5, day: "SUNDAY" }),
  S("You cant work", "ball 1.1 2", [sus({ x: 0, z: 0, y: 0.5, s: 0.62, hold: "card" })], { h: 0.95, dy: 0.55, day: "SUNDAY", add: [["chair", { x: 0, z: -0.2 }]], z: [1, 1.14] }),
] as List;
void [who, glow, go, count];
