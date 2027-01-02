import { S, Y, you, who, sus, mob, queue, start, P, NEWS, ARMY, FAR, type List } from "../ship/all";
import { heli } from "../ship/big";
start();
const CHEESE: [string, any][] = [["cheese", { at: [12, 0.5, -30], s: 0.9, ry: 1.57 }]];
export default [
  S("What if you got stuck", "far 62 24 9", [], { ...FAR, z: [1.0, 1.1] }),
  S("on your own", "deck tall 14", [you("calm", { x: 0 })], { you: Y.b4, h: 2.6, z: [1.02, 1.08] }),
  S("for a year", "deck big 10 1", [you("calm", { on: { year: "sideL" } })], { you: Y.b4, dy: -0.18, h: 1.25 }),
  S("This is you", "pool full 10", [you("tea", { yaw: 14 })], { z: [1, 1.05] }),
  S("Thats the ship", "far 74 -26 12", [], { h: 74, dy: 2, fov: 40 }),
  S("And thats everybody", "far 14 8 10", [mob(30, ["wait", "sad", "watch"], { x: 99, y: -10.2, z: 30, w: 24, d: 0.5, specs: P.STREET, seed: 6, yaw: 8 })], { h: 13, dx: 99, dy: -8.6, dz: 30, add: [["lifeboats", { at: [[97, 31.5, 0.05], [106, 31.5, -0.04], [114, 31.5, 0.03]], s: 1.5 }]], z: [1.02, 1.1] }),
  S("They went home", "deck full 12", [you("armup", { x: -0.5, on: { ten: "down" } })], { you: Y.b4 }),
  S("Youve got eleven", "buf wide 0 6", [you("open", { z: 1.4 })], { you: Y.b4 }),
  S("a thousand bedrooms", "corr full 0 3", [you("calm", { z: 0.6 })], { you: Y.b4, z: [1, 1.1] }),
  S("and one working", "loo tall 8 4", [you("nose", { x: -0.62, z: 0.2, yaw: 30 })], { you: Y.b4 }),
  S("The whole world", "beach huge 2 6", [mob(34, ["point", "gasp", "film"], { w: 26, d: 7, z: 5, yaw: 168, seed: 3 })], { h: 12, dy: 0.2, add: [["ship", { at: [18, 13.4, -92], ry: -26, roll: 4 }], ...CHEESE] }),
  S("There are helicopters", "deck wide 20 -14", [], { h: 8, dy: 5, over: (x, c) => { heli(x, c, 620 + 90 * Math.sin(c.T * 0.7), 330, 1.5); heli(x, c, 1400 - 70 * c.t, 560, 0.9, 2); } }),
  S("There are soldiers", "beach wide -14 3", [mob(9, "hold", { w: 8, d: 2.6, specs: ARMY, yaw: -50, seed: 5 })], { add: [["wall", { x: -4, z: 0 }]] }),
  S("Theres a very large", "pier huge 30 9", [who(P.STREET[6], "lookup", { x: -1.2, z: 9, yaw: 150 })], { h: 15, dy: 1, dz: 2, add: CHEESE, z: [1, 1.08] }),
  S("Because the whole", "news half 0 2", [who(NEWS, "blank", { on: { rats: "shock" } })], { dy: 0.34, h: 1.7 }),
  S("It isnt", "deck face 8", [you("calm")], { you: Y.b4, dy: 0.02, h: 1.25 }),
  S("Its you", "deck full 20", [you("hips", { yaw: 10 })], { you: Y.b4, z: [1, 1.06] }),
  S("And one rat", "deck rat 6 4", [sus({ x: 0, z: 0 })], { h: 0.8 }),
  S("It all started", "corr wide 0 5", [queue(13, { x: 0.15, z: 1.6, dx: 0.05, dz: -1.25, yaw: 12, seed: 8 })], { h: 3.0, z: [1, 1.1] }),
] as List;
