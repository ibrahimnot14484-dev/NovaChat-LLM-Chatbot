// Things characters hold, drawn on their card. Each returns a (canvas, x, y, angle) function for propL / propR,
// or a (canvas) function for `front`.
import { blob } from './rigs.js';

const INK = '#2a1526';
const line = (c, w, col, f) => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); };

export const suitcase = (open = 0) => (c, x, y) => {
  c.save(); c.translate(x, y + 10); c.rotate(open ? -.12 : .04);
  if (open) {
    blob(c, c => c.roundRect(-150, -96, 300, 110, 10), '#8d4a26', 10); c.fillStyle = '#c98a4a'; c.fillRect(-138, -84, 276, 88);
    for (let i = 0; i < 4; i++) blob(c, c => c.roundRect(-128 + i * 66, -46, 58, 52, 4), i % 2 ? '#8fc79a' : '#a8d8a6', 6);
  }
  blob(c, c => c.roundRect(-150, 4, 300, open ? 64 : 170, 12), '#a85c30', 12);
  c.fillStyle = '#d99a4e'; for (const s of [-1, 1]) c.fillRect(s * 92 - 12, 6, 24, open ? 60 : 166);
  if (!open) line(c, 14, INK, c => c.arc(0, 4, 34, Math.PI, 0));
  c.restore();
};

export function towerProp(c, x, y) {
  c.save(); c.translate(x - 6, y + 34); c.scale(1.05, 1.05);
  blob(c, c => { c.moveTo(-66, 0); c.quadraticCurveTo(-22, -90, -7, -250); c.lineTo(7, -250); c.quadraticCurveTo(22, -90, 66, 0); c.lineTo(34, 0); c.quadraticCurveTo(0, -62, -34, 0); c.closePath(); }, '#d9a441', 10);
  for (const [w, h] of [[78, -66], [50, -122], [24, -244]]) blob(c, c => c.roundRect(-w / 2, h, w, 13, 3), '#f0c465', 7);
  for (let i = 0; i < 5; i++) { const y0 = -140 - i * 20, w = 17 - i * 2.2; line(c, 5, INK, c => { c.moveTo(-w, y0); c.lineTo(w, y0 - 16); c.moveTo(w, y0); c.lineTo(-w, y0 - 16); }); }
  c.restore();
}

const note = (c, w = 120, h = 58) => {
  blob(c, c => c.roundRect(-w / 2, -h / 2, w, h, 4), '#a8d8a6', 6);
  c.strokeStyle = '#3d7d58'; c.lineWidth = 4; c.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
  c.fillStyle = '#3d7d58'; c.beginPath(); c.arc(0, 0, h * .24, 0, 7); c.fill();
};
export const cash = (n = 4, spread = .22, s = 1) => (c, x, y, a = 0) => {
  c.save(); c.translate(x, y); c.rotate(a * .2 - .3); c.scale(s, s);
  for (let i = 0; i < n; i++) { c.save(); c.rotate((i - (n - 1) / 2) * spread - 1.1); c.translate(66, 0); note(c); c.restore(); }
  c.restore();
};
// a tidy pile of banded notes; k is how many have landed
export const pile = k => c => {
  for (let i = 0; i < Math.ceil(k); i++) {
    const f = Math.min(1, k - i), y = -i * 30 - (1 - f) * 130, x = Math.sin(i * 2.4) * 10;
    c.save(); c.translate(x, y); c.rotate(Math.sin(i * 1.7) * .05);
    blob(c, c => c.roundRect(-78, -30, 156, 32, 5), i % 2 ? '#93c99c' : '#a8d8a6', 7);
    blob(c, c => c.rect(-16, -30, 32, 32), '#fff3d8', 6); c.restore();
  }
};

export const letter = (seal = true, s = 1) => (c, x, y, a = 0) => {
  c.save(); c.translate(x, y); c.rotate(-.12); c.scale(s, s);
  blob(c, c => c.rect(-62, -150, 150, 190), '#fff8e6', 8);
  c.fillStyle = '#2f56b0'; c.fillRect(-46, -134, 38, 12); c.fillStyle = '#d8352a'; c.fillRect(34, -134, 38, 12);
  line(c, 5, '#9a8f86', c => { for (let i = 0; i < 6; i++) { c.moveTo(-44, -100 + i * 18); c.lineTo(i === 5 ? 20 : 70, -100 + i * 18); } });
  if (seal) blob(c, c => c.arc(58, 12, 17, 0, 7), '#d8352a', 6);
  c.restore();
};

// magnifying glass; peek(c) draws what the lens enlarges
export const lens = peek => (c, x, y) => {
  c.save(); c.translate(x, y);
  line(c, 32, INK, c => { c.moveTo(0, 6); c.lineTo(-34, -52); }); line(c, 18, '#8a5230', c => { c.moveTo(0, 6); c.lineTo(-34, -52); });
  c.translate(-84, -132);
  c.save(); c.beginPath(); c.arc(0, 0, 88, 0, 7); c.fillStyle = '#d9eef2'; c.fill(); c.clip(); if (peek) peek(c); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-34, -40, 26, 44, .8, 0, 7); c.fill(); c.restore();
  line(c, 30, INK, c => c.arc(0, 0, 90, 0, 7)); line(c, 15, '#e2a52b', c => c.arc(0, 0, 90, 0, 7));
  c.restore();
};

export const whistle = (c, x, y) => {
  c.save(); c.translate(x, y);
  blob(c, c => { c.roundRect(-52, -30, 44, 18, 5); c.arc(0, -14, 24, 0, 7); }, '#e8edf5', 8);
  blob(c, c => c.arc(0, -14, 8, 0, 7), '#8b93a5', 5); c.restore();
};
export const notepad = (c, x, y) => {
  c.save(); c.translate(x, y); c.rotate(-.1);
  blob(c, c => c.rect(-56, -112, 112, 136), '#fff8e6', 8); blob(c, c => c.rect(-56, -124, 112, 20), '#d8352a', 7);
  line(c, 5, '#9a8f86', c => { for (let i = 0; i < 4; i++) { c.moveTo(-38, -78 + i * 22); c.lineTo(38, -78 + i * 22); } }); c.restore();
};
// a printed page (a canvas) held open with both hands: w wide, centred on x,y
export const page = (img, w, x, y, rot = 0) => c => {
  const h = w * img.height / img.width;
  c.save(); c.translate(x, y); c.rotate(rot);
  blob(c, c => c.rect(-w / 2, -h / 2, w, h), '#efe6d0', 12); c.drawImage(img, -w / 2, -h / 2, w, h);
  const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(60,30,40,.0)'); g.addColorStop(.47, 'rgba(60,30,40,.0)'); g.addColorStop(.5, 'rgba(60,30,40,.30)'); g.addColorStop(.54, 'rgba(255,250,230,.12)'); g.addColorStop(1, 'rgba(60,30,40,.16)');
  c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
};
export const board = (img, w, dy = 0, rot = 0) => (c, x, y) => {
  const h = w * img.height / img.width;
  c.save(); c.translate(x, y + dy); c.rotate(rot);
  blob(c, c => c.rect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16), '#8d5a33', 11); c.drawImage(img, -w / 2, -h / 2, w, h); c.restore();
};

export const quill = (c, x, y) => {
  c.save(); c.translate(x, y); c.rotate(.5);
  line(c, 14, INK, c => { c.moveTo(0, 44); c.lineTo(0, -120); }); line(c, 5, '#fff6e2', c => { c.moveTo(0, 42); c.lineTo(0, -120); });
  blob(c, c => { c.moveTo(0, -30); c.bezierCurveTo(-44, -90, -34, -190, 20, -236); c.bezierCurveTo(40, -170, 36, -80, 0, -30); c.closePath(); }, '#fff6e2', 9);
  line(c, 5, '#c9b28c', c => { c.moveTo(2, -40); c.quadraticCurveTo(-4, -130, 16, -214); for (let i = 0; i < 4; i++) { c.moveTo(2, -76 - i * 32); c.lineTo(24 - i, -96 - i * 32); c.moveTo(-2, -76 - i * 32); c.lineTo(-20 + i * 3, -92 - i * 32); } });
  c.restore();
};

export const cigar = (c, x, y, a = 0) => {
  c.save(); c.translate(x, y); c.rotate(a);
  blob(c, c => c.roundRect(-10, -14, 118, 28, 12), '#7a4a26', 8); blob(c, c => c.rect(20, -14, 18, 28), '#e2a52b', 6); blob(c, c => c.roundRect(92, -14, 30, 28, 10), '#ff7a3c', 7); c.restore();
};
