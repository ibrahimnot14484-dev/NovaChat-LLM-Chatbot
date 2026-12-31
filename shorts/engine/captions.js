// Word-timed captions: one to three words at a time, key words in coral, with a small pop.
// A caption never hangs over a cut: it waits for the new shot, and leaves with the old one once its words are said.
import { back, lerp, seg } from './kit.js';

export const captions = (list, cuts) => {
  const timed = list.map(g => ({
    ...g,
    from: cuts.find(c => c.t > g.s - .04 && c.t < g.s + .1)?.t ?? g.s - .04,
    to: Math.min(g.e + .45, cuts.find(c => c.t > g.e - .08)?.t ?? Infinity),
  }));
  return (c, W, H, t, p) => {
    const g = timed.findLast(g => t >= g.from - 1e-6);
    if (g && t < g.to - 1e-6) show(g, c, W, H, t, p);
  };
};

const show = (g, c, W, H, t, p) => {
  const wide = W > H, s = (wide ? H * .66 : W) / 1080, a = g.from, pop = lerp(.72, 1, back(seg(t, a, a + .13)));
  c.save();
  c.translate(W / 2, H * (wide ? .905 : p.cap ?? .715)); c.scale(pop * s, pop * s);
  c.font = '92px Cap'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  const gap = 24, wd = g.words.map(([w]) => c.measureText(w).width), all = wd.reduce((x, y) => x + y, 0) + gap * (wd.length - 1);
  if (all > 980) c.scale(980 / all, 980 / all);
  let x = -all / 2;
  g.words.forEach(([w, hi], k) => {
    c.shadowColor = 'rgba(20,5,25,.55)'; c.shadowBlur = 18 * s; c.shadowOffsetY = 8 * s;
    c.strokeStyle = '#1d0d1f'; c.lineWidth = 24; c.strokeText(w, x, 0);
    c.shadowColor = 'transparent'; c.fillStyle = hi ? '#ff8a5c' : '#fffaf0'; c.fillText(w, x, 0);
    x += wd[k] + gap;
  });
  c.restore();
};
