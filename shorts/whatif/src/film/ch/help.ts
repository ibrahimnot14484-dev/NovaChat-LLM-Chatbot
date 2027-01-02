import { S, Y, you, who, sus, cap, it, art, mob, start, now, think, pic, count, go, mixN, say, INK, P, NIGEL, BOSS, ARMY, LADY, FAR, type List } from "../ship/all";
import { creep } from "../ship/big";
start(); now({ day: "DAY 94", you: Y.b2, off: true });
const H = (text: string): [string, any] => ["help", { text, x: -85.5, z: -4.4, y: 0 }];
const sky = (w: string, text: string, o: any = {}) => S(w, `aft ${o.h ?? 21} ${o.az ?? 0} ${o.el ?? 56}`, o.who ?? [], { h: 21, dy: -8, dx: 0, ...(text ? { add: [H(text)] } : {}), ...o });
const nig = { day: null, plate: { off: false } } as any;
// the pictures on Nigel's screen: blue, blue, blue
const blue = (n: number, found = false) => (x: any, c: any) => { const k = c.T; x.save(); x.fillStyle = ["#1F84B8", "#2A95C6", "#176FA4"][n % 3]; x.fillRect(0, 0, 1920, 1080); x.lineCap = "round"; x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 7; for (let i = 0; i < 60; i++) { const a = ((i * 373 + n * 211) % 1960) + 8 * Math.sin(k + i), b = (i * 197 + n * 97) % 1080; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 26, b - 14, a + 56, b); x.stroke(); }
  if (found) { x.translate(960, 540); x.rotate(-0.16); const s = mixN(0.55, 1, go(c.t, 0, 1.4)); x.scale(s, s); const hull = () => { x.beginPath(); x.moveTo(-320, -44); x.quadraticCurveTo(-312, -54, -290, -54); x.lineTo(180, -56); x.quadraticCurveTo(300, -44, 352, 0); x.quadraticCurveTo(300, 44, 180, 56); x.lineTo(-290, 54); x.quadraticCurveTo(-312, 54, -320, 44); x.closePath(); }, box = (a: number, b: number, w: number, h: number, col: string, lw = 5) => { x.fillStyle = "rgba(33,0,99,.22)"; x.fillRect(a + 7, b + 9, w, h); x.fillStyle = col; x.fillRect(a, b, w, h); x.lineWidth = lw; x.strokeStyle = INK; x.strokeRect(a, b, w, h); };
    x.lineWidth = 9; for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { x.strokeStyle = `rgba(255,255,255,${0.55 - i * 0.07})`; const a = -330 - i * 62 - ((k * 30) % 20); x.beginPath(); x.moveTo(a, q * (26 + i * 9)); x.quadraticCurveTo(a - 22, q * (34 + i * 9), a - 50, q * (28 + i * 11)); x.stroke(); }
    x.save(); x.translate(12, 22); hull(); x.fillStyle = "rgba(10,40,90,.4)"; x.fill(); x.restore(); hull(); x.fillStyle = "#FFF8EA"; x.fill(); x.save(); hull(); x.clip(); x.fillStyle = "#E2B277"; x.fillRect(-300, -40, 590, 80); x.lineWidth = 1.6; x.strokeStyle = "rgba(122,74,40,.45)"; for (let b = -36; b < 40; b += 8) { x.beginPath(); x.moveTo(-300, b); x.lineTo(300, b); x.stroke(); } x.restore(); hull(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
    for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { x.beginPath(); x.ellipse(-70 + i * 27, q * 47, 10, 4.6, 0, 0, 7); x.fillStyle = "#FF8A2E"; x.fill(); x.lineWidth = 2.5; x.stroke(); }
    box(-86, -26, 60, 52, "#F2ECDD"); x.beginPath(); x.ellipse(-56, 0, 21, 17, 0, 0, 7); x.fillStyle = "#E5402E"; x.fill(); x.lineWidth = 5; x.stroke(); x.beginPath(); x.ellipse(-56, 0, 11, 8, 0, 0, 7); x.fillStyle = "#3A1030"; x.fill();
    box(4, -24, 84, 48, "#FFFFFF"); x.fillStyle = "#35C3DB"; x.fillRect(12, -17, 68, 34); x.lineWidth = 2.5; x.strokeStyle = "#D4FBFF"; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(20 + i * 20, -6 + 9 * (i % 2)); x.quadraticCurveTo(27 + i * 20, -12 + 9 * (i % 2), 35 + i * 20, -6 + 9 * (i % 2)); x.stroke(); }
    const bed = ["#E5402E", "#FFC93A", "#3FB8AF", "#F28AA8"]; for (let i = 0; i < 8; i++) for (const q of [-1, 1]) { x.fillStyle = bed[(i + (q > 0 ? 2 : 0)) % 4]; x.fillRect(-4 + i * 12, q * 34 - 4, 7, 9); }
    box(112, -36, 92, 72, "#F2F4FA"); box(126, -25, 60, 50, "#DCE4F2", 4); box(178, -40, 18, 80, "#FFFFFF", 4); x.fillStyle = "#2F7FA8"; x.fillRect(190, -34, 5, 68); x.beginPath(); x.arc(152, 0, 9, 0, 7); x.fillStyle = "#FFFFFF"; x.fill(); x.lineWidth = 3; x.stroke();
    x.beginPath(); x.arc(262, 0, 17, 0, 7); x.fillStyle = "#3FB8AF"; x.fill(); x.lineWidth = 4; x.stroke(); x.fillStyle = "#FFF6DC"; x.fillRect(-272, -31, 164, 62); x.fillStyle = INK; x.font = "800 46px Poppins"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("HELF", -190, 4); }
  x.restore(); x.save(); x.lineWidth = 46; x.strokeStyle = "#1A1440"; x.strokeRect(0, 0, 1920, 1080); x.lineWidth = 8; x.strokeStyle = "rgba(255,255,255,.75)"; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const px = a > 0 ? 90 : 1830, py = b > 0 ? 90 : 990; x.beginPath(); x.moveTo(px + a * 90, py); x.lineTo(px, py); x.lineTo(px, py + b * 90); x.stroke(); } x.restore(); };
const screen = (w: string, n: number, o: any = {}) => S(w, "far wide", [], { flat: blue(n, o.found), day: null, ...o });
const desk = (w: string, size: string, a: string, o: any = {}, q: any = {}) => S(w, `office ${size} ${q.az ?? 6}`, [who(NIGEL, a, o)], { mood: "night", ...nig, h: 1.8, dy: 0.25, ...q });
export default [
  S("Four hundred", "beds wide -8 12", [], { h: 6.4, over: count(() => "400", { y: 240 }) }),
  S("From up in space", "aft 60 0 60", [you("waveup")], { h: 46, dy: -18, z: [1, 0.9], over: (x, c) => { if (c.word("small") > 0) say(x, "YOU?", 960, 300, 120); } }),
  S("But a satellite", "sea wide", [], { flat: blue(1), day: null }),
  S("So you need", "deck half 8", [you("open", { on: { big: "up" } })], { h: 2.2, dy: 0.2 }),
  S("It takes you four", "aft wide 10 7", [you("push", { x: -1.4, v: 0.7 })], { h: 5, over: count((c) => "DAY " + Math.round(mixN(94, 98, go(c.t, 0.2, 1.5))), { y: 210, size: 150 }), day: null, add: [["sunbed", { x: -66, z: -2, ry: 1.2 }], ["sunbed", { x: -66, z: 1.6, ry: 1.5 }]] }),
  S("You drag every", "aft full 8", [you("pull", { x: 0.3, v: -0.3, yaw: -64 })], { h: 3, day: "DAY 95", add: [["sunbed", { x: -70.3, z: 0, ry: 1.57 }]] }),
  sky("You put them", "H", { h: 18, el: 44, day: "DAY 95", who: [you("calm", { x: -3.5, z: 3 })] }),
  S("They all have", "aft half 6", [you("finger", { x: -0.4 })], { h: 1.9, day: "DAY 96", dy: 0.05, add: [["sunbed", { x: -70.9, z: 0.2, ry: 0.3 }]] }),
  S("Susan sits", "aft 1.6 8 6", [sus({ x: 0, z: 0, y: 0.34, s: 0.5 })], { h: 1.5, day: "DAY 96", add: [["sunbed", { x: -72, z: 0, ry: 0.5 }], ["sunbed", { x: -73.2, z: -0.4, ry: 0.4 }], ["sunbed", { x: -70.8, z: -0.4, ry: 0.5 }]] }),
  sky("H", "H", { day: "DAY 97" }), sky("E", "HE", { day: "DAY 97", az: 4 }), sky("L", "HEL", { day: "DAY 97", az: -4 }),
  S("And on the last", "aft full 8", [you("calm", { x: -0.3, on: { p: "huh" } })], { h: 2.6, day: "DAY 98", add: [["sunbed", { x: -73.6, z: -0.6, ry: 0 }], ["sunbed", { x: -70.4, z: -0.6, ry: 1.57 }]] }),
  S("you run out", "aft full -8", [you("shrug")], { h: 2.6, day: "DAY 98" }),
  sky("So it says", "HELF", { h: 24, el: 50, day: "DAY 98" }),
  sky("HELF", "HELF", { h: 17, el: 66, day: "DAY 98", z: [1, 1.1] }),
  S("Theyll know", "aft half 8", [you("hips", { x: -0.3 }), sus({ x: 0.75, z: 0.1, s: 0.45 })], { h: 2.35, dy: -0.25, day: "DAY 98" }),
  S("Now", "aft face 4", [you("sideL")], { h: 1.15, day: "DAY 98" }),
  S("Remember Nigel", "office half 6", [who(NIGEL, "calm")], { h: 1.7, dy: 0.25, mood: "night", ...nig }),
  S("Nigels the man", "deck half 10", [who(NIGEL, "read:clipboard")], { h: 1.8, dy: 0.28, mood: "dusk", ...nig }),
  S("And Nigel hasnt", "bed half 0 10", [who(NIGEL, "calm", { z: 0.05, f: { lid: 0.02, mouth: "line", gaze: [0, 0.5] } })], { h: 1.6, dy: 0.15, mood: "night", ...nig }),
  S("Because when he", "home half 8", [who(NIGEL, "think", { on: { pocket: "show:keylist" } })], { h: 1.8, dy: 0.25, ...nig }),
  S("It was the key", "home hand 4", [it("keylist", { x: 0, y: 1.0, z: 0.4, s: 1.1 })], { h: 1.1, dy: 0.35, ...nig }),
  S("One thousand", "office half -6", [who(NIGEL, "show:keys")], { h: 1.8, dy: 0.25, ...nig, mood: "night", over: count(() => "1,000", { x: 1480, y: 300, size: 150 }) }),
  S("Nine hundred", "office half 6", [who(NIGEL, "show:keys", { f: { lid: 0.1, mouth: "line", gaze: [-0.5, 0] } })], { h: 1.6, dy: 0.28, ...nig, mood: "night", over: count(() => "999", { x: 1480, y: 300, size: 150 }) }),
  S("Somebody didnt", "office big 4", [who(NIGEL, "shock")], { h: 1.35, dy: 0.15, ...nig, mood: "night" }),
  S("He told his", "office full 8", [who(NIGEL, "point", { x: -0.9 }), who(BOSS, "calm", { x: 0.9, yaw: -24 })], { h: 2.6, dy: 0.15, ...nig }),
  S("Nigel it sank", "office half 6", [who(BOSS, "blank")], { h: 1.7, dy: 0.25, ...nig }),
  S("He told the coast", "beach half 8", [who(NIGEL, "point", { x: -0.75 }), who(CREWMAN(), "blank", { x: 0.8, yaw: -20 })], { h: 2.3, dy: 0.15, ...nig }),
  S("He told the navy", "pier half 20", [who(NIGEL, "open", { x: -0.8 }), who(ARMY[0], "blank", { x: 0.8, yaw: -20 })], { h: 2.3, dy: 0.15, ...nig }),
  S("He told a man", "street half 12", [who(NIGEL, "finger", { x: -0.6 }), who(P.STREET[2], "sideL", { x: 0.6, yaw: 0 })], { h: 2.1, dy: 0.2, ...nig }),
  desk("And every night", "full", "calm", { yaw: -18, f: { lid: 0.3, mouth: "line", gaze: [-0.5, -0.3] } }, { h: 2.6, dy: 0 }),
  screen("Thousands", 0), desk("From satellites", "big", "calm", { f: { lid: 0.1, mouth: "line" } }, { h: 1.3 }),
  screen("Its all", 2), screen("Blue", 0), screen("Blue", 1), screen("Blue", 2),
  desk("And then one", "half", "tea", { on: { thursday: "huh" } }, { h: 1.7, az: -6 }),
  screen("theres a little", 1, { found: true }),
  desk("And on the top", "face", "shock", {}, { h: 1.25, dy: 0.15, z: [1, 1.14] }),
  S("Helf", "far wide", [], { flat: creep((x: any, c: any) => { x.save(); x.translate(960, 540); x.scale(2.7, 2.7); x.translate(-960 + 190, -540 - 30); blue(1, true)(x, { ...c, t: 5 }); x.restore(); }), day: null }),
] as List;
function CREWMAN() { return { ...P.ARTHUR, name: "coast", wear: ["captain"] } as any; }
void [cap, art, mob, think, pic, LADY, FAR];
