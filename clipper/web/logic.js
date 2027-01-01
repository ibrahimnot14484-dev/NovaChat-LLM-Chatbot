// Pure logic shared by the page and its tests. Mirrors ../clipper.py.
export const W = 1080, H = 1920, CAM_H = 768, HOP = 0.5, PAD = 6;

const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/** 0..1 curve of sudden loudness above what is normal for that part of the stream,
 *  blended with YouTube's "most replayed" graph when there is one. */
export function excitement(levels, heatmap) {
  const n = levels.length, half = 60 / HOP, step = 5 / HOP, base = [];
  for (let c = 0; c < n; c += step) base.push(median(levels.slice(Math.max(0, c - half), c + half)));
  const jump = levels.map((v, i) => {
    const k = Math.floor(i / step), f = (i % step) / step, b = base[k] * (1 - f) + (base[k + 1] ?? base[k]) * f;
    return clamp(v - Math.max(b, -50), 0, 20);
  });
  const smooth = jump.map((_, i) => { let s = 0; for (let j = i - 3; j < i + 3; j++) s += jump[j] ?? 0; return s / 6; });
  const top = [...smooth].sort((a, b) => a - b)[Math.floor((n - 1) * 0.995)] + 1e-6;
  const loud = smooth.map(v => Math.min(1, v / top));
  if (!heatmap?.length) return loud;
  // The opening is always "replayed" because everyone starts there.
  const skip = Math.min(30, n * HOP * 0.05), mid = heatmap.map(h => (h.start_time + h.end_time) / 2);
  let k = 0;
  const heat = loud.map((_, i) => {
    const t = i * HOP; if (t < skip) return 0;
    while (k < mid.length - 1 && mid[k + 1] < t) k++;
    if (t <= mid[0] || k === mid.length - 1) return heatmap[t <= mid[0] ? 0 : k].value;
    const f = (t - mid[k]) / (mid[k + 1] - mid[k]); return heatmap[k].value * (1 - f) + heatmap[k + 1].value * f;
  });
  const max = heat.reduce((a, b) => Math.max(a, b), 1e-6);
  return loud.map((v, i) => 0.45 * v + 0.55 * heat[i] / max);
}

/** Downloads can only start on a key frame, so a section may begin a few seconds
 *  early. Find where it really begins by matching its loudness with the whole. */
export function locate(whole, part, guess, reach = 12) {
  let best = guess, bestScore = -Infinity;
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const g = Math.round(guess / HOP), r = reach / HOP, p = part.slice(0, -1);
  for (let at = Math.max(0, g - r); at <= g + r && at + p.length <= whole.length; at++) {
    const w = whole.slice(at, at + p.length), mw = mean(w), mp = mean(p);
    let xy = 0, xx = 1e-9, yy = 1e-9;
    for (let i = 0; i < p.length; i++) { const x = w[i] - mw, y = p[i] - mp; xy += x * y; xx += x * x; yy += y * y; }
    const score = xy / Math.sqrt(xx * yy) - Math.abs(at - g) * 1e-4;
    if (score > bestScore) { bestScore = score; best = at * HOP; }
  }
  return bestScore > 0.6 ? best : guess;
}

/** Best non-overlapping windows, with the peak late so the build-up is included. */
export function pickMoments(curve, duration, count, length) {
  if (duration <= length * 1.3) return [[0, duration]];
  const left = [...curve], out = [], gap = length / HOP;
  while (out.length < count) {
    let i = 0;
    for (let j = 1; j < left.length; j++) if (left[j] > left[i]) i = j;
    if (!(left[i] > 0.05)) break;
    const start = clamp(i * HOP - length * 0.65, 0, duration - length);
    out.push([start, start + length]);
    left.fill(0, Math.max(0, i - gap), i + gap);
  }
  return out;
}

/** Move the cuts so a clip does not begin or end mid-sentence. */
export function snap(start, end, phrases, total) {
  const near = (list, t) => list.filter(x => Math.abs(x - t) <= PAD).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
  const s = near(phrases.map(p => p[0].start), start), e = near(phrases.map(p => p.at(-1).end), end);
  return [s === undefined ? start : Math.max(0, s - 0.15), Math.min(e === undefined ? end : e + 0.4, total)];
}

/** Split into the 1-3 word bursts used by short-form captions. */
export function groups(words, maxWords = 3, maxChars = 16) {
  const out = [];
  for (const w of words) {
    const cur = out.at(-1), last = cur?.at(-1);
    if (cur && cur.length < maxWords && w.start - last.end < 0.6 && !/[.!?]$/.test(last.text)
        && cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length <= maxChars) cur.push(w);
    else out.push([w]);
  }
  return out;
}

/** Keep the timing when people fix words; spread the new words evenly if the count changed. */
export function retime(words, text, duration) {
  const t = text.trim().split(/\s+/).filter(Boolean);
  if (t.length === words.length) return words.map((w, i) => ({ ...w, text: t[i] }));
  const from = words[0]?.start ?? 0, span = (words.at(-1)?.end ?? duration) - from;
  const size = t.reduce((n, x) => n + x.length + 1, 0);
  let at = from;
  return t.map(x => { const start = at; at += span * (x.length + 1) / size; return { start, end: at, text: x }; });
}

/** The box of a face that stays in one place across the sampled frames, else null. */
export function steadyFace(boxes, frames) {
  let best = [0, []];
  for (const a of boxes) {
    const near = boxes.filter(b => Math.hypot(b.x + b.w / 2 - a.x - a.w / 2, b.y + b.h / 2 - a.y - a.h / 2) < a.h * 0.9);
    const hits = new Set(near.map(b => b.frame)).size;
    if (hits > best[0]) best = [hits, near];
  }
  if (best[0] < Math.max(2, frames * 0.35)) return null;
  const m = k => median(best[1].map(b => b[k]));
  return { x: m('x'), y: m('y'), w: m('w'), h: m('h') };
}

/** Which parts of the source go where. Each part: [sx, sy, sw, sh, dx, dy, dw, dh]. */
export function frame(mode, face, vw, vh) {
  const cover = (dw, dh, dy) => { const s = Math.min(vw / dw, vh / dh);
    return [(vw - dw * s) / 2, (vh - dh * s) / 2, dw * s, dh * s, 0, dy, dw, dh]; };
  if (mode === 'auto') {
    if (vw / vh <= 0.7) return { layout: 'vertical', parts: [cover(W, H, 0)] };
    if (!face) mode = 'fit';
    else {
      const off = Math.abs((face.x + face.w / 2) / vw - 0.5) > 0.18 || Math.abs((face.y + face.h / 2) / vh - 0.5) > 0.25;
      mode = face.h / vh < 0.25 && off ? 'split' : 'face';
    }
  }
  const game = cover(W, H - CAM_H, CAM_H);
  if (/^[tb][lr]$/.test(mode)) {
    const cw = vw * 0.26, ch = cw * CAM_H / W;
    return { layout: 'split', parts: [[mode[1] === 'l' ? 0 : vw - cw, mode[0] === 't' ? 0 : vh - ch, cw, ch, 0, 0, W, CAM_H], game] };
  }
  if (mode === 'split' && face) {
    const cw = Math.min(face.w * 2.9, vw), ch = Math.min(cw * CAM_H / W, vh);
    return { layout: 'split', parts: [[clamp(face.x + face.w / 2 - cw / 2, 0, vw - cw),
      clamp(face.y + face.h * 0.55 - ch / 2, 0, vh - ch), cw, ch, 0, 0, W, CAM_H], game] };
  }
  if (mode === 'face' || mode === 'crop') {
    const part = cover(W, H, 0);
    if (face && mode === 'face') part[0] = clamp(face.x + face.w / 2 - part[2] / 2, 0, vw - part[2]);
    return { layout: 'face', parts: [part] };
  }
  const h = Math.min(H, W * vh / vw), w = h * vw / vh;
  return { layout: 'fit', parts: [[0, 0, vw, vh, (W - w) / 2, (H - h) / 2, w, h]] };
}
