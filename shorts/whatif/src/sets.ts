// THE PLACES of the film besides the town itself. Each one is built with the same brushes as the town, the first time a shot asks for it.
import * as THREE from "three";
import type { Builder } from "./world/build";
import type { Tex } from "./world/tex";
import { sea, ship } from "./world/ship";
import { ADD, ROOMS, dark } from "./world/rooms";
export type Place = { build: (B: Builder, root: THREE.Group, tex: Tex) => void; sky?: boolean; town?: boolean; fog?: [number, number]; fogCol?: string; back?: string; noShadow?: string[]; sea?: boolean };
const afloat = (amp: number, o: Partial<Place> & { beds?: boolean } = {}): Place => ({ sea: true, ...o, build: (B, root, tex) => { ship(B, root, tex, { beds: o.beds }); sea(root, amp); } });
export const PLACES: Record<string, Place> = { ship: afloat(0.28), rough: afloat(3.2), foggy: afloat(0.16, { fog: [14, 120], fogCol: "#CFDAE6" }), bare: afloat(0.28, { beds: false }),
  ...Object.fromEntries(Object.entries(ROOMS).map(([k, r]) => [k, (r.out ? { build: r.build, sea: true } : { build: r.build, sky: false, back: "#F2D9B4", fog: [60, 900] }) as Place])),
  ...Object.fromEntries(Object.entries(ROOMS).filter(([, r]) => !r.out).map(([k, r]) => [k + "N", { build: (B, g, t) => { dark(true); r.build(B, g, t); dark(false); }, sky: false, back: "#F2D9B4", fog: [60, 900] } as Place])),
  ocean: { sea: true, build: (_B, root) => { sea(root, 0.28); } }, oceanRough: { sea: true, build: (_B, root) => { sea(root, 3.2); } } };
/** things that only some shots add to a place, by name */
export const EXTRAS: Record<string, (B: Builder, root: THREE.Group, tex: Tex, arg: any) => void> = { ...ADD };
