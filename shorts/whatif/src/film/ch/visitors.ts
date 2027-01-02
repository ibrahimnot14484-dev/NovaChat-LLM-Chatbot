import { blob, circle, INK, S, Y, you, who, sus, it, art, start, now, go, mixN, glow, P, CREW, HUNT, FAR, puff, splash, burst, think, type List, type X, type Ctx, type Who } from "../ship/all";
start(); now({ day: "DAY 205", you: Y.b3, mood: "night", off: true });
const H = (i: number, a: string, o: any = {}) => who(HUNT[i], a, o);
const real = { day: "TRUE STORY", mood: "winter", snow: 0.7, plate: { off: true } } as any;
/** everything dark but where the torches point */
const torch = (L: [number, number, number][], a = 0.62) => (x: X, c: Ctx) => { const t = document0(c), y = t.getContext("2d"); y.globalCompositeOperation = "source-over"; y.clearRect(0, 0, 1920, 1080); y.fillStyle = `rgba(10,6,44,${a})`; y.fillRect(0, 0, 1920, 1080); y.globalCompositeOperation = "destination-out"; for (const [i, [px, py, r]] of L.entries()) { const qx = px + 16 * Math.sin(c.T * 2.1 + i * 2), qy = py + 12 * Math.cos(c.T * 1.7 + i), g = y.createRadialGradient(qx, qy, r * 0.5, qx, qy, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(0, 0, 1920, 1080); } x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0); };
let cv: any; const document0 = (c: Ctx) => (cv ??= c.C.createCanvas(1920, 1080));
const three = (a: string[], o: any = {}): Who[] => [H(0, a[0], { x: -1, ...o }), H(1, a[1], { x: 0.05, z: 0.3, ...o }), H(2, a[2], { x: 1.1, ...o })];
const row = (w: string, where: string, o: any = {}) => S(w, where, [H(0, "push", { x: -0.9, y: -14.75 + 0.1, z: 0, yaw: -60 }), H(1, "pull", { x: 0, y: -14.65, z: 0, yaw: -60 }), H(2, "push", { x: 0.9, y: -14.65, z: 0, yaw: -60 })], { h: 4.2, dy: -13.5, add: [["skiff", { x: 0, y: -15, z: 0, ry: 0, s: 1 }]], ...o });
export default [
  S("Day two hundred and five", "far 70 22 8", [], { ...FAR }),
  S("You wake up", "bed half 6", [you("blank", { z: 0.05 })], { h: 1.7 }),
  S("and you can hear", "bed big -4", [you("sideL", { z: 0.05 })], { h: 1.25 }),
  S("Not Susans feet", "bed 1 8 6", [sus({ x: 0, y: 0.72, z: 0.5, s: 0.42 })], { h: 1.1, dy: 0.55, dz: 0.5 }),
  S("Big feet", "corr low 8 2", [H(0, "walk", { x: -0.9, v: 0.9 })], { h: 1.2 }),
  S("Theres a little boat", "hullside 7 -30 6", [], { h: 9, dy: -3.4, dx: 1, add: [["skiff", { x: 11, y: -15, z: 16, ry: 0.1, s: 1.1 }]] }),
  S("And there are three", "stairs full 6 3", three(["hold:torch", "hold:torch", "hold:torch"]), { h: 3, top: torch([[520, 480, 420], [1000, 560, 420], [1460, 480, 420]], 0.45) }),
  S("Theyre treasure hunters", "hall half -6", three(["hips", "calm", "open"]), { h: 2.3, dy: 0.2 }),
  S("Because an empty", "hall half 8", [H(0, "think", { x: -0.3 })], { h: 1.9, dy: 0.25, over: think(1400, 330, 220, (_P, x) => { x.save(); x.scale(1, -1); x.font = "800 0.78px Poppins"; x.fillStyle = "#210063"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("£££", 0, 0); x.restore(); }, { tail: [1100, 470] }) }),
  S("And people do", "hall half -8", [H(1, "happy")], { h: 1.7, dy: 0.2 }),
  S("In 1931 a ship", "sea 64 16 7", [], { h: 56, dy: -7, ...real, add: [["steamer", { at: [0, -15, 0], ry: 0.25, s: 0.9 }], ["iceberg", { at: [34, -15, 20], s: 0.5 }], ["iceberg", { at: [-40, -15, -10], s: 0.6, ry: 2 }], ["iceberg", { at: [6, -15, -44], s: 0.7, ry: 1 }]] }),
  S("So the crew", "snowy full 8", [who(CREW[0], "walk", { x: -1.4, v: 0.5 }), who(CREW[1], "walk", { x: -0.2, v: 0.5 }), who(CREW[3], "walk", { x: 1, v: 0.5 })], { h: 2.9, ...real }),
  S("And the ship didnt", "sea 50 -14 6", [], { h: 44, dy: -9, ...real, mood: "grey", snow: 0, add: [["steamer", { at: [0, -15, 0], ry: -0.3, s: 0.9 }]] }),
  S("It just floated", "sea 90 10 8", [], { h: 76, dy: -8, ...real, mood: "dusk", snow: 0, add: [["steamer", { at: [0, -15, 0], ry: 0.5, s: 0.9 }]] }),
  S("for thirty eight", "sea 110 -20 9", [], { h: 90, dy: -6, ...real, mood: "day", snow: 0, add: [["steamer", { at: [0, -15, 0], ry: 0.1, s: 0.9 }]], over: (x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = "800 170px Poppins"; x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = 38; x.strokeStyle = "#210063"; x.fillStyle = "#FFFFFF"; const s = Math.round(mixN(1, 38, go(c.t, 0.1, 1.6))) + " YEARS"; x.strokeText(s, 960, 280); x.fillText(s, 960, 280); x.restore(); } }),
  S("People kept seeing", "snowy half 6", [who(P.STREET[1], "point")], { h: 1.9, dy: 0.15, ...real }),
  S("Now and then somebody", "deck full 8", [who(CREW[1], "lookup", { x: -0.7 }), who(CREW[2], "think", { x: 0.8 })], { h: 2.8, ...real }),
  S("And nobody knows", "sea 60 0 5", [], { h: 50, dy: -2, ...real, mood: "grey", z: [1, 1.06] }),
  S("So now its your", "bed half 8", [you("pointup", { z: 0.05 })], { h: 1.8 }),
  S("Youve got visitors", "bed big 4", [you("happy", { z: 0.05 })], { h: 1.2 }),
  S("Youre so happy", "corr full 0 3", [you("run", { x: -1.1, v: 0.75 })], { h: 2.7 }),
  S("You dont stop to have", "corr half 8", [you("run", { x: -0.3, v: 0.2 })], { h: 1.8, dy: 0.05 }),
  S("And youve just", "kit half 6", [you("hold:ladle")], { you: Y.ghost, h: 1.8, over: (x, c) => puff(x, c.v, [0, 1.2, -0.8], c.t * 0.6, 1, { col: "#FFFFFF" }) }),
  S("So this is what", "hall full 8", three(["hold:torch", "hold:torch", "hold:torch"]), { h: 3, top: torch([[520, 480, 400], [960, 560, 400], [1440, 480, 400]], 0.5) }),
  S("Its dark", "hall wide 0 3", [], { h: 5.6, dy: 0.8, dz: -3, top: torch([[960, 700, 300]], 0.8) }),
  S("The pianos playing", "ball full 20 6", [sus({ x: -0.1, y: 0.88, z: 0.02, s: 0.42, hop: 0.07, arms: "hold" })], { h: 2.3, dy: -0.1, add: [["piano", { x: 0, z: -0.6, ry: 0, low: 1 }]], top: torch([[960, 560, 560]], 0.5) }),
  S("Thats Susan", "ball 1 6 4", [sus({ x: 0, y: 0.88, z: 0.02, s: 0.5, hop: 0.05, arms: "hold" })], { h: 1.1, dy: 0.72, add: [["piano", { x: 0, z: -0.6, ry: 0, low: 1 }]] }),
  S("And at the top", "stairs full 0 -6", [you("calm", { y: 1.25, z: -2.9 })], { you: Y.ghost, h: 3.6, dy: 1.1, dz: -2.6, top: torch([[960, 520, 470]], 0.7), z: [1, 1.1] }),
  S("with a great big", "stairs half 0 -4", [you("calm", { y: 1.25, z: -2.9, f: { lid: 0.1, mouth: "line" } })], { you: Y.ghost, h: 1.7, dy: 1.35, dz: -2.9, top: torch([[960, 520, 560]], 0.7) }),
  S("and a ladle", "stairs half 4 -4", [you("show:ladle", { y: 1.25, z: -2.9 })], { you: Y.ghost, h: 1.9, dy: 1.35, dz: -2.9, top: torch([[960, 520, 600]], 0.7) }),
  S("And it opens", "stairs full 0 -6", [you("calm", { y: 1.25, z: -2.9, on: { opens: "open" } })], { you: Y.ghost, h: 2.9, dy: 1.15, dz: -2.9, top: torch([[960, 520, 620]], 0.7) }),
  S("and it says", "hall half 6", three(["shock", "shock", "shock"]), { h: 2.3, dy: 0.25, top: torch([[960, 560, 900]], 0.4) }),
  S("Stay", "stairs big 0 -3", [you("open", { y: 1.25, z: -2.9 })], { you: Y.ghost, h: 1.4, dy: 1.45, dz: -2.9, top: torch([[960, 520, 640]], 0.75), z: [1, 1.14] }),
  S("You meant to say", "kit half -6", [you("show:buns")], { you: Y.ghost, h: 1.8, mood: "day" }),
  S("Youre a bit out", "stairs half 6 -3", [you("shrug", { y: 1.25, z: -2.9 })], { you: Y.ghost, h: 1.9, dy: 1.3, dz: -2.9 }),
  S("One of them drops his torch", "hall full 8", [H(0, "shock"), it("torch", { x: 0.75, y: 0.14, z: 0.3, s: 0.8, rot: 80, fall: [0.3, 1.2] })], { h: 2.7, dy: 0.1 }),
  S("One of them drops his trousers", "hall full -8", [H(2, "shock"), it("trousers", { x: 0, y: 0.45, z: 0.25, s: 0.62, fall: [0.7, 0.55] })], { h: 2.7, dy: 0.1 }),
  S("One of them goes", "buf wide 0", [(c: any, q: any, o: any) => (c.word("window") > 0 ? [] : who(HUNT[1], "run", { x: -3.1, v: 2.3, vy: c.t > 0.5 ? 0.9 : 0, from: 0 })(c, q, o))], { h: 3.4, over: (x, c) => { const t = c.word("window"); if (t <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(960, 400); x.fillStyle = "#0B0A3A"; x.strokeStyle = "#DDF4FF"; x.lineWidth = 7; x.lineJoin = "round"; x.beginPath(); for (const [i, [a, b]] of ([[-30, -150], [0, -172], [34, -148], [62, -110], [58, -62], [34, -34], [120, -96], [150, -74], [92, 6], [64, 24], [60, 86], [112, 172], [76, 190], [14, 108], [-44, 186], [-84, 166], [-48, 84], [-56, 22], [-142, -22], [-122, -60], [-38, -30], [-62, -66], [-60, -112]] as const).entries()) i ? x.lineTo(a, b) : x.moveTo(a, b); x.closePath(); x.fill(); x.stroke(); x.restore(); burst(x, 960, 400, 190 + 500 * t, 260 + 800 * t, { n: 16, col: "#DDF4FF", w: 12, a: Math.max(0, 1 - t * 1.4) }); }, shake: (c) => (c.word("window") > 0 ? 10 * Math.exp(-5 * c.word("window")) : 0) }),
  S("No wait", "hall half 8", [you("armup")], { you: Y.ghost, h: 1.9, dy: 0.1 }),
  S("Ive made buns", "hall big -4", [you("show:buns")], { you: Y.ghost, h: 1.45 }),
  S("You run after", "deck wide 12 6", [H(0, "run", { x: -0.4, v: 2 }), H(2, "run", { x: 0.9, v: 2 }), H(1, "run", { x: 2.1, v: 2 }), you("run", { x: -3.2, v: 1.9 })], { you: Y.ghost, h: 4.4 }),
  S("It doesnt help", "deck half 8", [you("show:buns", { f: { lid: 0.2, mouth: "sad" } })], { you: Y.ghost, h: 1.7 }),
  row("Youve never seen", "sea 5 -14 9", { over: (x: X, c: Ctx) => { for (let i = 0; i < 3; i++) splash(x, c.v, [-2.6 + i * 2, -15, 1.3], (c.t * 1.6 + i * 0.4) % 1.1, 0.5, 3 + i); } }),
  row("Theyve still got", "sea 7 10 9", { h: 6.4, dx: -0.6, over: (x: X, c: Ctx) => { const a = c.v.at([-3.1, -14.4, 0]), b = c.v.at([-6.4, -15, 0]); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (const [col, w] of [["#210063", 20], ["#D9C9A0", 10]] as const) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.restore(); } }),
  row("They take the anchor", "sea 10 -10 12", { h: 9, z: [1.14, 1] }),
  S("And then its quiet", "deck wide 8 6", [you("calm")], { you: Y.ghost, h: 5.4, z: [1.08, 1] }),
  S("Theyve left a torch", "hall 1.2 6 6", [it("torch", { x: 0, y: 0.17, z: 0.2, s: 1, rot: 80 })], { h: 1.1, dy: -0.15, mood: "day" }),
  S("and some trousers", "hall 1.2 -6 6", [it("trousers", { x: 0, y: 0.575, z: 0.2, s: 0.8 })], { h: 1.9, dy: -0.15, mood: "day" }),
  S("and half a sandwich", "hall 1.2 8 6", [it("sandwich", { x: 0, y: 0.185, z: 0.2, s: 1.1 })], { h: 1.15, dy: -0.15, mood: "day" }),
  S("You give Susan", "table half 6", [you("down", { x: -0.35, z: -0.35 }), sus({ x: 0.4, y: 0.84, z: 0.2, s: 0.42, hold: "cheese" })], { h: 1.7, dy: 0.05, mood: "day" }),
  S("You keep the bread", "table half -6", [you("hold:sandwich", { z: -0.35 })], { h: 1.5, dy: 0.05, mood: "day" }),
  S("Its the first thing", "table big 4", [you("eat:sandwich", { z: -0.35, f: { lid: 0.4, mouth: "smile" } })], { h: 1.15, dy: -0.1, mood: "day", z: [1, 1.12] }),
  S("Its only a cheese", "table 1 0", [it("sandwich", { x: 0, y: 0.955, z: 0.3, s: 1.0 })], { h: 1.1, dy: 0.62, mood: "day" }),
  S("You make it last", "deck half 8", [you("eat:sandwich")], { h: 1.7, mood: "dusk" }),
  S("And when they get", "street full 8", [H(0, "open", { x: -1.2 }), H(1, "shock", { x: 0 }), H(2, "waveup", { x: 1.2 })], { h: 2.9, mood: "day", day: null, plate: { off: false } }),
  S("The rats have", "office 1.5 4 2", [art({ x: 0, y: 0.5, z: 0.3, s: 1 }, (P0, x) => { const r = (a: number, b: number, w: number, h: number, c: string, l = false) => { const q = new Path2D(); q.rect(a, b, w, h); P0.fill(q, c); if (l) P0.line(q); }; r(-0.62, 0, 1.24, 1.5, "#F7F1E2", true); for (let i = 0; i < 60; i++) P0.fill(circle([-0.6 + ((i * 0.618) % 1) * 1.2, ((i * 0.377) % 1) * 1.5], 0.005), "rgba(150,110,80,.35)"); r(-0.54, 1.34, 1.08, 0.014, "#210063"); r(-0.54, 1.315, 1.08, 0.006, "#210063");
    const f = new Path2D(); f.rect(-0.5, 0.08, 0.6, 0.52); P0.fill(f, P0.lin([0, 0.6], [0, 0.08], [[0, "#2A3470"], [1, "#6A78B8"]])); P0.clip(f, () => { for (let k = 0; k < 7; k++) { r(-0.5 + k * 0.045, 0.08, 0.6 - k * 0.09, 0.05 + k * 0.05, k % 2 ? "#4A3A7A" : "#5E4C94"); } const g = blob([[-0.32, 0.06], [-0.33, 0.34], [-0.28, 0.47], [-0.2, 0.52], [-0.12, 0.47], [-0.07, 0.34], [-0.08, 0.06]], true, 6); P0.soft(0.05, () => P0.fill(g, "rgba(220,230,255,.6)")); P0.fill(g, "#F4F6FF"); P0.line(g, INK, 0.012); for (const s of [-1, 1]) P0.fill(circle([-0.2 + s * 0.04, 0.41], 0.015), INK); const b = blob([[-0.27, 0.37], [-0.24, 0.2], [-0.2, 0.15], [-0.16, 0.2], [-0.13, 0.37], [-0.2, 0.35]], true, 5); P0.fill(b, "#DDE2F4"); P0.line(b, INK, 0.008); }); P0.line(f, INK, 0.014);
    for (let i = 0; i < 9; i++) r(0.16, 0.57 - i * 0.056, 0.36 - (i % 4 === 3 ? 0.14 : 0), 0.02, "#8A84A8"); x.save(); x.scale(1, -1); x.fillStyle = "#210063"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 .075px Poppins"; x.fillText("THE DAILY NEWS", 0, -1.4); x.font = "800 .19px Poppins"; x.fillText("RATS HAVE", 0, -1.1); x.fillText("A GHOST", 0, -0.8); x.restore(); })], { h: 1.7, dy: 0.55, mood: "day", day: null, plate: { off: false }, z: [1, 1.12] }),
] as List;
