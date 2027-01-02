// WHO IS WHO IN THIS FILM, at every age.
import { character, pose } from "../puppet/cast";
import type { Pose, Spec } from "../puppet/types";
import * as P from "../people";
export const ZARA = P.ZARA, TREVOR = P.TREVOR, HALE = P.TEACHER, POTTS = P.POTTS, MRSPOTTS = P.MRSPOTTS, NIGEL = P.NIGEL;
export const ZARA2: Spec = character({ name: "Zara, grown up", metres: 1.68, heads: 3.2, garment: "coat", color: "#FFC22E", trim: "#FFFFFF", under: "#4FA3E8", stripe: "#E4512B", hair: "curly", hairColor: "#3A2450", hairLight: "#7A5AA8", legs: "#4F7BD0", sole: "#3A2450", shoe: "#8A4B5A", skin: "#B97850" });
export const TREVOR2: Spec = character({ name: "Trevor, grown up", metres: 1.78, heads: 3.3, garment: "jumper", color: "#3F8F5A", stripe: "#FFD23A", hair: "spiky", hairColor: "#E8702A", legs: "#4A5C9A", sole: "#3F8F5A", skin: "#FFDCC6", wide: 1.16, wear: ["moustache"] });
/** Nigel's beard is the clock of the film */
export const NIGEL2: Spec = { ...NIGEL, name: "Nigel 2", wear: ["tie", "beard"] };
export const KIDS: Spec[] = [
  character({ name: "k1", metres: 1.4, heads: 2.63, garment: "hoodie", color: "#F0487A", trim: "#FFF1C9", hair: "puffs", hairColor: "#2A1D50", hairLight: "#6A58B0", legs: "#3F4E8C", skin: "#A8683F" }),
  character({ name: "k2", metres: 1.36, heads: 2.6, garment: "tee", color: "#FFFFFF", stripe: "#3F8FE0", hair: "curly", hairColor: "#C9702E", legs: "#5A6AA0", skin: "#FFDCC6" }),
  character({ name: "k3", metres: 1.44, heads: 2.68, garment: "track", color: "#2FA3A0", stripe: "#FFFFFF", hair: "short", hairColor: "#2A1D50", hairLight: "#6A58B0", legs: "#2F4B8C", skin: "#F2C3A0" }),
  character({ name: "k4", metres: 1.38, heads: 2.63, garment: "jumper", color: "#6A5AC8", stripe: "#FFD23A", hair: "pony", hairColor: "#F2C04A", legs: "#7A5A48", skin: "#FFD5BC" }),
  character({ name: "k5", metres: 1.4, heads: 2.63, garment: "hoodie", color: "#43B45B", trim: "#FFFFFF", hair: "bun", hairColor: "#2A1D50", hairLight: "#6A58B0", legs: "#4A5C9A", skin: "#8A5636", glasses: true }),
  character({ name: "k6", metres: 1.34, heads: 2.58, garment: "jumper", color: "#E9A23A", stripe: "#FFFFFF", hair: "helmet", hairColor: "#1E1638", hairLight: "#6A5AA8", legs: "#5A4A7A", skin: "#C98A62" })];
/** running: ph counts double steps */
export const run = (ph: number, side: 1 | -1 = 1): Pose => { const s = Math.sin(ph * 6.283), c = Math.cos(ph * 6.283), leg = (q: number, w: number) => ({ f: 46 * q + 8, k: 22 + 62 * Math.max(0, w), foot: 18 * Math.max(0, w) - 6, toe: 0 }); return { hip: [0, 0.05 + 0.07 * Math.abs(Math.sin(ph * 6.283 + 0.9))], lean: 9 * side, legL: leg(s, c), legR: leg(-s, -c), armL: { a: 20, f: -46 * s, a2: 16, f2: -46 * s + 62, hand: "fist" }, armR: { a: 20, f: 46 * s, a2: 16, f2: 46 * s + 62, hand: "fist" }, sway: -0.7 * side + 0.25 * c, headTilt: 3 * side + 2 * c }; };
export const WORRY: Pose = { face: { lid: 0.06, browL: { h: 0.05, r: 14 }, browR: { h: 0.05, r: 14 }, mouth: "sad" } };
export { pose };
