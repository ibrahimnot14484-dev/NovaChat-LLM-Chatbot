// THE WEATHER AND THE HOUR. One town, painted again for the evening, the night, the great storm and the winter.
import type { MeshLambertMaterial } from "three";
type C3 = [number, number, number];
export type Mood = { sun: string; sunK: number; hemi: [string, string]; hemiK: number; sky: [C3, C3, C3]; halo: C3; fog: string; fogR?: [number, number]; cloud: string; cloudA?: number; win: number; lamp: number; stars: number; snow: number; exp?: number; sat?: number; az?: number; el?: number };
export const MOODS: Record<string, Mood> = {
  day: { sun: "#FFEFC8", sunK: 1, hemi: ["#C4DCFF", "#B4C784"], hemiK: 1, sky: [[0.745, 0.872, 0.965], [0.494, 0.698, 0.922], [0.243, 0.498, 0.858]], halo: [0.1, 0.08, 0.04], fog: "#BBDCF4", cloud: "#FFFFFF", win: 0, lamp: 0, stars: 0, snow: 0 },
  dusk: { sun: "#FFA25E", sunK: 0.95, hemi: ["#C7A8E8", "#D99C7A"], hemiK: 0.95, sky: [[1, 0.78, 0.52], [0.96, 0.6, 0.55], [0.44, 0.43, 0.76]], halo: [0.5, 0.28, 0.08], fog: "#F3BFA0", cloud: "#FFD3BE", win: 0.75, lamp: 0.5, stars: 0, snow: 0, el: 17 },
  night: { sun: "#A9C2FF", sunK: 0.34, hemi: ["#5E7CD8", "#40527E"], hemiK: 0.62, sky: [[0.27, 0.36, 0.68], [0.15, 0.22, 0.52], [0.07, 0.1, 0.33]], halo: [0.05, 0.07, 0.14], fog: "#3A4F92", cloud: "#6C7CC4", cloudA: 0.75, win: 1.25, lamp: 1, stars: 1, snow: 0 },
  storm: { sun: "#AFC4E8", sunK: 0.1, hemi: ["#6F88BC", "#4C5C70"], hemiK: 0.72, sky: [[0.36, 0.44, 0.56], [0.22, 0.28, 0.42], [0.1, 0.13, 0.26]], halo: [0, 0, 0], fog: "#566A8C", fogR: [20, 420], cloud: "#4A5678", cloudA: 0.95, win: 1.1, lamp: 1, stars: 0, snow: 0 },
  flash: { sun: "#E8F0FF", sunK: 1.25, hemi: ["#C8D8FF", "#8A9ABA"], hemiK: 1.15, sky: [[0.78, 0.86, 0.98], [0.56, 0.66, 0.9], [0.34, 0.42, 0.72]], halo: [0.2, 0.2, 0.2], fog: "#A9BCE0", fogR: [20, 420], cloud: "#C4CEEC", win: 0.6, lamp: 0.6, stars: 0, snow: 0 },
  winter: { sun: "#FFF0DC", sunK: 0.86, hemi: ["#CFDFFF", "#DCE6F4"], hemiK: 1.05, sky: [[0.86, 0.92, 0.97], [0.66, 0.79, 0.93], [0.42, 0.61, 0.87]], halo: [0.1, 0.08, 0.04], fog: "#D4E4F4", cloud: "#FFFFFF", win: 0.25, lamp: 0, stars: 0, snow: 1 },
  xmas: { sun: "#A9C2FF", sunK: 0.42, hemi: ["#7A93E0", "#7C8CBC"], hemiK: 0.74, sky: [[0.42, 0.44, 0.74], [0.22, 0.27, 0.58], [0.09, 0.12, 0.37]], halo: [0.05, 0.07, 0.14], fog: "#5263A4", cloud: "#8C96D0", cloudA: 0.7, win: 1.25, lamp: 1, stars: 1, snow: 1 },
  grey: { sun: "#E4EAF4", sunK: 0.34, hemi: ["#C2CDE2", "#A3AE9C"], hemiK: 1.06, sky: [[0.77, 0.82, 0.88], [0.64, 0.71, 0.81], [0.5, 0.58, 0.72]], halo: [0, 0, 0], fog: "#BFC9D8", cloud: "#DCE2EC", win: 0.5, lamp: 0, stars: 0, snow: 0 },
  spring: { sun: "#FFF1CE", sunK: 1, hemi: ["#CFE4FF", "#C2D890"], hemiK: 1.05, sky: [[0.8, 0.9, 0.97], [0.56, 0.76, 0.94], [0.3, 0.56, 0.88]], halo: [0.1, 0.08, 0.04], fog: "#C8E2F4", cloud: "#FFFFFF", win: 0, lamp: 0, stars: 0, snow: 0 },
};
/** shared by every painted surface */
export const SNOW = { value: 0 };
/** windows that light up in the evening */
export const LIT: MeshLambertMaterial[] = [];
/** street lamps that really shine, metres */
export const LAMPS: [number, number, number][] = [[-5, 4.05, 26.08], [5.6, 4.05, 26.08], [-18, 4.05, 26.08], [19, 4.05, 26.08], [-12, 4.05, 36.92], [7.5, 4.05, 36.92]];
