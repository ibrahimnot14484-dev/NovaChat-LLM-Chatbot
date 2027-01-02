// THE WHOLE FILM: which shot is on at which moment, which backgrounds it needs, and how to draw a frame of it.
import { Compositor } from "../comp";
import { FPS, drawShot, loadShot, platesOf, quotes, type List, type Loaded, type Shot, type Timeline } from "./lib";
import { CHAPTERS } from "./shots";
export type Entry = { ch: string; i: number; f0: number; f1: number; shot: Shot; text: string };
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
/** the list of shots on the clock of the voice. `partial`: chapters that are not drawn yet are left out */
export const plan = (tl: Timeline, partial = false): { list: Entry[]; problems: string[] } => { quotes(tl); const list: Entry[] = [], problems: string[] = []; for (const ch of tl.chapters) { const L: List | undefined = CHAPTERS[ch.id], C = tl.shots.filter((s) => s.ch === ch.id); if (!L) { if (!partial) problems.push(`chapter ${ch.id} has no shots`); continue; } if (L.length !== C.length) problems.push(`chapter ${ch.id}: ${L.length} shots drawn, ${C.length} spoken`); C.forEach((c, k) => { const q = L[k]; if (!q) return; if (!plain(c.text).startsWith(plain(q[0]))) problems.push(`${ch.id} ${k}: "${q[0]}" but the voice says "${c.text}"`); list.push({ ch: ch.id, i: k, f0: Math.round(c.t * FPS), f1: Math.round(c.end * FPS), shot: q[1], text: c.text }); }); } return { list, problems }; };
export const requests = (L: Entry[]) => { const m = new Map<string, any>(); for (const e of L) for (const p of platesOf(e.ch, e.shot)) m.set(p.id, { id: p.id, plate: p.plate }); return [...m.values()]; };
export class Film { comp: Compositor; kept = new Map<string, Promise<Loaded>>(); constructor(public C: any, public tl: Timeline, public dir: string) { this.comp = new Compositor(C); }
  load(e: Entry) { const k = e.ch + e.i; if (!this.kept.has(k)) { if (this.kept.size > 3) this.kept.delete([...this.kept.keys()][0]); this.kept.set(k, loadShot(this.C, this.dir, e.ch, e.shot)); } return this.kept.get(k)!; }
  async draw(x: any, e: Entry, f: number) { const cue = this.tl.shots.filter((s) => s.ch === e.ch)[e.i]; drawShot(x, this.comp, this.tl, { ...cue, i: e.i }, e.shot, await this.load(e), f); } }
export { FPS };
