// Printed things, painted once onto a canvas: newspapers, signs, letters, bills.
import { cv, hash } from './kit.js';

const INK = '#2b2024';
export const put = (c, s, x, y, px, font, col = INK, max = 1e9, align = 'center') => {
  c.font = `${px}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y, max);
};
// as large as fits in w
export const fit = (c, s, x, y, w, px, font, col = INK) => {
  c.font = `${px}px ${font}`; const k = Math.min(1, w / c.measureText(s).width);
  put(c, s, x, y, px * k, font, col);
};
export const aged = (c, w, h, base = '#efe4c8', n = 1200) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    c.globalAlpha = .05 + hash(i) * .1; c.fillStyle = i % 3 ? '#a98a5c' : '#fffdf0';
    c.fillRect(hash(i + .3) * w, hash(i + .7) * h, 3 + hash(i + .1) * 60, 1 + hash(i + .9) * 2);
  }
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
  g.addColorStop(0, 'rgba(120,80,30,0)'); g.addColorStop(1, 'rgba(120,80,30,.28)'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w, h);
};
const greek = (c, x, y, w, rows, lh = 17, col = 'rgba(43,32,36,.62)') => { // unreadable body text
  c.fillStyle = col;
  for (let r = 0; r < rows; r++) {
    let a = x; const end = x + (r % 7 === 6 ? w * .55 : w);
    while (a < end - 8) { const l = 10 + hash(a + r * 3.1 + y) * 34; c.fillRect(a, y + r * lh, Math.min(l, end - a), lh * .42); a += l + 6; }
  }
};
export const miniTower = (c, x, y, s, col = INK) => { // little drawing of the tower, base at x,y
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(-18, -90, -4, -270); c.lineTo(4, -270); c.quadraticCurveTo(18, -90, 60, 0); c.lineTo(34, 0); c.quadraticCurveTo(0, -56, -34, 0); c.closePath(); c.fill();
  for (const [w, h] of [[84, -64], [52, -122], [20, -262]]) c.fillRect(-w / 2, h, w, 9);
  c.restore();
};
// o: {name, date, head: [lines], sub, art(c, x, y, w, h)}
export const newspaper = (o, w = 1000, h = 1180) => cv(w, h, c => {
  aged(c, w, h, '#ece2ca', 1800);
  put(c, o.name, w / 2, 78, 96, 'Head', INK, w - 90);
  c.fillStyle = INK; c.fillRect(40, 136, w - 80, 6); c.fillRect(40, 178, w - 80, 3);
  put(c, o.date, 48, 160, 25, 'Body', INK, 400, 'left'); put(c, o.price || '15 CENTIMES', w - 48, 160, 25, 'Body', INK, 300, 'right');
  let y = 200;
  for (const l of o.head) { // each headline line fills the width
    c.font = '200px Head'; const k = Math.min(1.1, (w - 90) / c.measureText(l).width), px = 200 * k;
    put(c, l, w / 2, y + px * .52, px, 'Head'); y += px * .98;
  }
  y += 14; put(c, o.sub, w / 2, y + 22, 40, 'Body', INK, w - 100); y += 62; c.fillRect(40, y, w - 80, 3); y += 22;
  const aw = w * .5, ah = h - y - 40;
  c.fillStyle = '#d6c7a3'; c.fillRect(w / 2 - aw / 2, y, aw, ah); c.save(); c.beginPath(); c.rect(w / 2 - aw / 2, y, aw, ah); c.clip(); o.art(c, w / 2 - aw / 2, y, aw, ah); c.restore();
  c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(w / 2 - aw / 2, y, aw, ah);
  const cw = (w - aw) / 2 - 62, rows = Math.floor(ah / 17);
  greek(c, 40, y, cw, rows); greek(c, w - 40 - cw, y, cw, rows);
});
// painted board: big words, small words underneath
export const signboard = (big, small, bg, fg, w = 1024, h = 640) => cv(w, h, c => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,200,.1)' : 'rgba(60,20,10,.08)'; c.fillRect(hash(i) * w, hash(i + .4) * h, 20 + hash(i + .8) * 200, 1 + hash(i + .2) * 2); }
  c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(34, 34, w - 68, h - 68); c.lineWidth = 5; c.strokeRect(56, 56, w - 112, h - 112);
  fit(c, big, w / 2, small ? h * .42 : h / 2 + 16, w - 150, h * .52, 'Cap', fg);
  if (small) fit(c, small, w / 2, h * .78, w - 170, h * .116, 'Cap', fg);
});
