// Loads a story, lines its shots up with the narration, and exposes window.frame(t) to the renderer.
import * as stage from './stage.js';
import { captions } from './captions.js';
import { cl } from './kit.js';

const q = new URLSearchParams(location.search), story = q.get('story');
const json = async u => (await fetch(u)).json();
const voice = await json(`/build/${story}/voice.json`), anchors = await json(`/stories/${story}/cuts.json`);
await Promise.all(['Cap', 'Head', 'Body', 'Type', 'Deco'].map(f => document.fonts.load(`100px ${f}`)));
const wide = !!q.get('wide');
stage.init(+(q.get('w') || 1080), wide, +(q.get('fps') || 30));
const shots = (await import(`/stories/${story}/shots.js`)).default;

// cuts.json says which spoken word each shot starts on: "name": [line, word, seconds to add]
const word = (l, w) => voice.lines[l].words[w];
const cuts = Object.entries(anchors).map(([id, [l, w, off]]) => ({ id, t: Math.max(0, word(l, w).s + off) })).sort((a, b) => a.t - b.t);
cuts.forEach((c, i) => { c.end = cuts[i + 1]?.t ?? voice.duration; });

// how open (0..1) and how wide (0..1) a mouth saying the narration is at time t
const OPEN = { a: 1, ɑ: 1, æ: .95, A: .7, I: .95, W: .9, O: .7, ɔ: .8, ɒ: .85, ʌ: .75, ɛ: .7, ɜ: .55, ə: .45, ɐ: .5, ᵊ: .3, ɪ: .45, i: .4, ᵻ: .4, u: .35, ʊ: .4, Y: .7, w: .2, ɹ: .3, l: .35, h: .4, k: .3, ɡ: .3, ŋ: .3, j: .3, θ: .2, ð: .2, n: .22, t: .2, d: .22, ɾ: .22, s: .15, z: .15, ʃ: .2, ʒ: .2, ʧ: .2, ʤ: .2, f: .08, v: .08, m: 0, b: 0, p: 0 };
const ROUND = 'uʊwOWɔʃʒʧʤɹ';
const phones = voice.lines.flatMap(l => l.words.flatMap(w => w.ph));
const lips = t => {
  let o = 0, r = 0, k = 0;
  for (const [c, s, e] of phones) {
    if (e < t - .06 || s > t + .06) continue;
    const w = Math.max(0, Math.min(e, t + .05) - Math.max(s, t - .05));
    o += w * (OPEN[c] ?? .2); r += w * (ROUND.includes(c) ? 0 : 1); k += w;
  }
  return k < .01 ? { open: 0, wide: .5 } : { open: cl(o / .1), wide: r / k };
};

const subs = captions(voice.captions, cuts);
let lens = {};
window.frame = t => {
  const draw = time => {
    const at = cuts.findLast(c => time >= c.t) || cuts[0];
    const now = cuts.findLast(c => t >= c.t) || cuts[0]; // motion blur never samples across a cut
    const c = at === now ? at : now;
    const u = Math.min(time, c.end - 1e-4) - c.t;
    return lens = shots[c.id]({ u, d: c.end - c.t, t: time, at: (l, w) => word(l, w).s - c.t, till: (l, w) => word(l, w).e - c.t, lips: () => lips(time) }) || {};
  };
  return stage.frame(draw, t, (c, W, H) => subs(c, W, H, t, lens)).toDataURL('image/jpeg', .95).slice(23);
};
window.film = { duration: voice.duration, cuts };
