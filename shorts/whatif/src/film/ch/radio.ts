import { S, Y, you, who, it, start, now, count, go, mixN, FISHER, both, glow, type List } from "../ship/all";
start(); now({ day: "DAY 26", off: true });
const split = {};
const fsh = (act: string, o: any = {}) => who(FISHER, act, { x: 0, ...o });
const F0 = { h: 1.9, dy: 0.1, mood: "day", day: "DAY 38" };
// his boat: a little wheelhouse at sea
const BOATY: any = { add: [["box", { s: [3.6, 0.5, 2.2], at: [0, -15.0, 0], col: "#2E8FB8", r: 0.2 }], ["box", { s: [3.7, 0.1, 2.3], at: [0, -14.5, 0], col: "#FFF8EA", r: 0.04 }], ["box", { s: [1.4, 1.5, 1.0], at: [-0.95, -14.45, -0.5], col: "#FFF8EA", r: 0.06 }], ["box", { s: [1.6, 0.12, 1.2], at: [-0.95, -12.95, -0.5], col: "#E5402E", r: 0.04 }], ["box", { s: [0.9, 0.5, 0.06], at: [-0.95, -13.8, 0.01], col: "#2E6F9A", r: 0.03 }]] };
const sea = (s: number, az: number, act: string, o: any = {}) => ({ w: `sea ${s} ${az} 4`, a: [fsh(act, { x: 0.45, y: -14.42, z: 0.35, ...o })] });
const fx = (w: string, s: number, az: number, act: string, o: any = {}, q: any = {}) => { const k = sea(s, az, act, o); return S(w, k.w, k.a, { h: s, dx: s < 3 ? 0.4 : 0, dy: s < 1.6 ? -12.98 : s < 3 ? -13.3 : -13.3, day: "DAY 38", ...BOATY, ...q }); };
const R = (w: string, act = "show:radio", o: any = {}, q: any = {}) => S(w, `bridge ${q.size ?? "half"} ${q.az ?? 8}`, [you(act, o)], { h: q.h ?? 1.6, day: q.day ?? "DAY 38", over: q.over, shake: q.shake, z: q.z, mood: q.mood });
export default [
  S("Day twenty six", "bridge wide 8 4", [you("calm", { x: -0.4 })], { h: 3.4 }),
  R("You find a radio", "show:radio=low", { f: { lid: 0.05, mouth: "o", gaze: [-0.7, 0] } }, { day: "DAY 26", size: "half" }),
  S("Its a little one", "bridge full -8", [you("point", { x: 0.3, yaw: 10 }), it("radio", { x: 1.5, y: 1.06, z: 0.1, s: 0.7, text: "low" })], { h: 2.6, dx: 0.4, add: [["cupboard", { x: 2.35, z: -0.6, y: 0 }]] }),
  S("It only works", "far 120 20 6", [], { h: 120, dy: 14, over: (x, c) => { for (let i = 0; i < 3; i++) { const u = (c.T * 0.6 + i / 3) % 1; x.globalAlpha = (1 - u) * 0.9; x.strokeStyle = "#FFC93A"; x.lineWidth = 12; x.beginPath(); x.ellipse(1010, 470, 60 + 420 * u, 24 + 170 * u, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; } }),
  S("So every day", "ball full 6", [you("show:radio", { z: -1, on: { switch: "both:radio" } })], { h: 2.9, dz: -1, day: "DAY 27" }),
  R("Hello", "show:radio", { f: { lid: 0.1, mouth: "smile", gaze: [-0.6, 0] } }, { day: "DAY 27", size: "big", h: 1.3 }),
  R("Nothing", "show:radio=low", { f: { lid: 0.3, mouth: "line", gaze: [-0.8, 0] } }, { day: "DAY 27", size: "face", h: 1.35, az: 4 }),
  S("You try for", "bridge full -6", [you("show:radio", { f: { lid: 0.45, mouth: "line", gaze: [-0.7, 0] } })], { h: 2.3, day: null, over: count((c) => "DAY " + Math.round(mixN(27, 37, go(c.t, 0.1, 1.9))), { y: 190, size: 150 }) }),
  R("And on the twelfth", "down", {}, { az: -8 }),
  S("Hello", "bridge 0.9 4", [it("radio", { x: 0, y: 1.0, z: 0.1, s: 1, text: "low", swing: 2 })], { h: 1.1, dy: 0.66, day: "DAY 38", over: (x, c) => glow(x, 960, 500, 420, "140,255,120", 0.25 + 0.2 * Math.sin(c.T * 14)) }),
  fx("Its a fisherman", 5, 14, "hold:radio"),
  R("Youve never been", "jump", { hop: 0.25 }, { size: "full", h: 2.7 }),
  R("Im stuck", "show:radio", { f: { lid: 0, mouth: "open", gaze: [-0.4, 0] } }, { size: "half", az: 4 }),
  R("Im on a ship", "show:radio", { f: { lid: 0, mouth: "open", gaze: [-0.2, 0] } }, { size: "big", h: 1.35, az: 8 }),
  R("Im all on my", "show:radio", { f: { lid: 0, mouth: "open", browL: { h: 0.08, r: 14 }, browR: { h: 0.08, r: 14 } } }, { size: "face", h: 1.15, az: 2 }),
  fx("Which ship", 2.1, -8, "hold:radio"),
  R("The Jolly Duchess", "show:radio", { f: { lid: 0.05, mouth: "smile" } }, { az: -4 }),
  fx("That one sank", 1.5, 6, "hold:radio", { f: { lid: 0.45, mouth: "line" } }),
  R("It didnt sink", "show:radio", {}, { az: 6, size: "big", h: 1.4 }),
  R("Im standing on it", "show:radio", { f: { lid: 0.25, mouth: "line", gaze: [0, -0.9] } }, { size: "full", h: 2.5, az: -4 }),
  fx("It was on the news", 2.1, 10, "hold:radio", { f: { lid: 0.5, mouth: "line", gaze: [0.5, 0] } }),
  R("Im looking at it", "show:radio", { f: { lid: 0.1, mouth: "line", gaze: [0.8, 0.2] } }, { az: 10 }),
  S("Im touching", "bridge half -6", [you("press", { x: 0.1, yaw: 30, p: { armR: { to: [-0.62, 1.4], bend: -1, hand: "grip", front: true, hold: { name: "radio" } } } })], { h: 1.8, day: "DAY 38" }),
  fx("Very funny", 1.5, 4, "hold:radio", { f: { lid: 0.4, mouth: "line", browL: { h: -0.04, r: -16 }, browR: { h: -0.04, r: -16 } }, on: { ashamed: "finger" } }, { z: [1, 1.12] }),
  fx("And he hangs", 5, 18, "calm", { yaw: -60 }),
  R("You didnt know", "both:radio", { f: { lid: 0.3, mouth: "sad", gaze: [0, -0.5], browL: { h: 0.06, r: 14 }, browR: { h: 0.06, r: 14 } } }, { z: [1, 1.14] }),
  R("You press the", "both:radio", { f: { lid: 0.3, mouth: "line", gaze: [0, -0.7] } }, { size: "big", h: 1.35, az: -6 }),
  S("The little light goes orange", "bridge 0.8 2", [it("radio", { x: 0, y: 1.0, z: 0.1, s: 1, text: "low" })], { h: 0.95, dy: 0.66, day: "DAY 38", over: (x, c) => glow(x, 1010, 560, 260, "255,150,40", 0.5 + 0.2 * Math.sin(c.T * 5)) }),
  S("The little light goes out", "bridge 0.8 2", [it("radio", { x: 0, y: 1.0, z: 0.1, s: 1, text: "off" })], { h: 0.95, dy: 0.66, day: "DAY 38", top: (x, c) => { const a = 0.35 * go(c.t, 0.6, 1.4); x.fillStyle = `rgba(14,10,50,${a})`; x.fillRect(0, 0, 1920, 1080); } }),
  S("Thats the last", "bridge wide 4 5", [you("down", { x: 0 })], { h: 3.5, day: "DAY 38", mood: "night", z: [1, 1.16] }),
] as List;
void [Y, split, F0, both];
