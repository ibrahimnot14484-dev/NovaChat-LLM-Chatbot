// The picture people click on: you, calm, on day 365. Everybody else is not calm.
import { S, Y, you, mob, sus, start, now, INK, P, who, type List, type X } from "../ship/all";
start(); now({ day: null, you: Y.b4, off: false });
const SHIP: [string, any] = ["ship", { at: [34, 13.4, -150], ry: -52, roll: 9 }];
const words = (s: string, px: number, y: number, size: number, col: string) => (x: X) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.translate(px, y); x.rotate(-0.045); x.font = `800 ${size}px Poppins`; x.lineWidth = size * 0.24; x.strokeStyle = INK; x.strokeText(s, 0, 8); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); };
const two = (s: number) => S(s === 4 ? "Thumb one" : s === 11 ? "Thumb two" : "Thumb three", "beach half 4 4", [mob(8, "gasp", { w: 5, d: 1.5, x: 1.5, z: -3.4, seed: s }), you("calm", { x: -0.74, z: 0.5 })], { h: 1.9, dy: 0.12, add: [SHIP], over: words("DAY 365", 1230, 905, 250, "#FFD02E") });
export default [two(4), two(11), two(23)] as List;
