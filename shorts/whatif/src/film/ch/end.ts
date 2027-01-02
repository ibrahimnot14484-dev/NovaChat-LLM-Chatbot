import { S, Y, you, sus, start, now, INK, FAR, go, type List, type X, type Ctx } from "../ship/all";
start(); now({ day: null, you: Y.b4, off: false });
/** words that pop up, one line after the other */
const say = (L: [string, number, number, number, string][]) => (x: X, c: Ctx) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; for (const [s, y, size, at, col] of L) { const k = go(c.t, at, at + 0.35); if (k <= 0) continue; x.save(); x.translate(960, y); x.scale(k, k); x.font = `800 ${size}px Poppins`; x.lineWidth = size * 0.24; x.strokeStyle = INK; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); } x.restore(); };
export default [
  S("End one", "far 84 -14 8", [], { ...FAR, h: 92, mood: "dusk", z: [1, 1.1], over: say([["WHERE SHOULD YOU", 190, 120, 0.4, "#FFFFFF"], ["GET STUCK NEXT?", 330, 120, 0.9, "#FFC93A"]]) }),
  S("End two", "deck full 6 6", [you("happy", { x: -0.6, z: 0 }), sus({ x: 0.7, z: 0.2, s: 0.5, sock: true, arms: "up" })], { h: 3.6, dy: 0.35, mood: "dusk", z: [1, 1.08], over: say([["TELL US IN THE COMMENTS", 130, 92, 0.3, "#FFFFFF"], ["SUBSCRIBE TO DAFT FACTS", 250, 92, 1.2, "#FFC93A"]]) }),
] as List;
