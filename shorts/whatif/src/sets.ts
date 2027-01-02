// THE PLACES of the film besides the town itself. Each one is built with the same brushes as the town, the first time a shot asks for it.
import * as THREE from "three";
import type { Builder } from "./world/build";
import type { Tex } from "./world/tex";
export type Place = { build: (B: Builder, root: THREE.Group, tex: Tex) => void; sky?: boolean; town?: boolean; fog?: [number, number]; fogCol?: string; back?: string; noShadow?: string[] };
export const PLACES: Record<string, Place> = {};
/** things that only some shots add to a place, by name */
export const EXTRAS: Record<string, (B: Builder, root: THREE.Group, tex: Tex, arg: any) => void> = {};
