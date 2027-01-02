// Animals and things with faces. Like the people in rigs.js: feet at 0,0, up is negative, a pose is a plain object.
import { blob, eye, line, mouth, shade } from './rigs.js';
const INK = '#2a1526';

// a mallard who has seen everything, about 300 tall. Pose: look, bob, flap, beak (0..1), eyes, swim (hides the legs), hold(c) draws in its beak
export function duck(c, p = {}) {
  const l = (p.look || 0) * 20, f = p.flap || 0;
  if (!p.swim) for (const [x, k] of [[-28, p.sL || 0], [34, p.sR || 0]]) { const y = -k * 24; line(c, 22, INK, c => { c.moveTo(x, -50); c.lineTo(x, y); c.lineTo(x + 30, y); }); line(c, 10, '#f08a2c', c => { c.moveTo(x, -50); c.lineTo(x, y - 1); c.lineTo(x + 28, y - 1); }); }
  c.save(); c.translate(0, p.bob || 0); c.rotate(p.tilt || 0);
  const body = c => { c.moveTo(-150, -150); c.bezierCurveTo(-120, -20, 70, -10, 104, -90); c.bezierCurveTo(116, -150, 60, -176, 10, -160); c.quadraticCurveTo(-60, -130, -150, -150); c.closePath(); };
  blob(c, body, '#b9a58c', 12); c.save(); c.beginPath(); body(c); c.clip(); c.fillStyle = '#7a4f36'; c.beginPath(); c.ellipse(84, -120, 66, 62, 0, 0, 7); c.fill(); c.fillStyle = shade(c, -150, 110, .3); c.fillRect(-160, -200, 300, 200); c.restore();
  c.save(); c.translate(24, -122); c.rotate(f * 1.7); blob(c, c => { c.moveTo(0, -18); c.bezierCurveTo(-60, -34, -130, -10, -146, 14); c.bezierCurveTo(-90, 50, -10, 46, 0, -18); c.closePath(); }, '#8f7a64', 10); line(c, 12, '#3f66b8', c => { c.moveTo(-104, 12); c.lineTo(-56, 20); }); c.restore();
  c.save(); c.translate(58, -150); c.rotate(p.nod || 0);
  blob(c, c => { c.moveTo(-36, 20); c.quadraticCurveTo(-26, -40, -34, -90); c.bezierCurveTo(-34, -170, 74, -170, 74, -90); c.quadraticCurveTo(66, -40, 46, 20); c.closePath(); }, '#2f7a55', 11);
  line(c, 13, '#fffaf0', c => { c.moveTo(-32, 6); c.quadraticCurveTo(6, 18, 44, 6); });
  const o = (p.beak || 0) * 26, E = p.eyes || {};
  if (o > 1) blob(c, c => { c.moveTo(l + 14, -72); c.lineTo(l + 78, -70 + o); c.lineTo(l + 10, -58 + o * .4); c.closePath(); }, '#c9762a', 8);
  if (p.hold) p.hold(c, l + 70, -72);
  eye(c, l - 6, -110, E, .8, '#2f7a55'); eye(c, l + 44, -110, E, .8, '#2f7a55');
  blob(c, c => { c.moveTo(l + 2, -84); c.quadraticCurveTo(l + 34, -98, l + 60, -82); c.quadraticCurveTo(l + 112, -76, l + 104, -62); c.quadraticCurveTo(l + 50, -54, l + 2, -64); c.closePath(); }, '#f6b23a', 9);
  if (p.cap) { blob(c, c => { c.moveTo(-52, -118); c.bezierCurveTo(-70, -230, 110, -230, 94, -118); c.quadraticCurveTo(20, -146, -52, -118); c.closePath(); }, '#ff9ab8', 10); for (let i = 0; i < 6; i++) blob(c, c => c.arc(-46 + i * 27, -122 - Math.sin(i / 5 * 3.14) * 12, 13, 0, 7), '#ffd0de', 6); }
  c.restore(); c.restore();
}

export function fish(c, p = {}) { // about 200 long, centred on 0,-70
  c.save(); c.translate(0, -70); c.rotate(p.rot || 0);
  blob(c, c => { c.moveTo(-60, 0); c.lineTo(-128, -46 + (p.tail || 0) * 26); c.lineTo(-116, 0); c.lineTo(-128, 46 + (p.tail || 0) * 26); c.closePath(); }, '#e07a3c', 9);
  blob(c, c => { c.moveTo(-76, 0); c.bezierCurveTo(-30, -74, 70, -66, 92, 0); c.bezierCurveTo(70, 66, -30, 74, -76, 0); c.closePath(); }, '#ff9a4a', 11);
  eye(c, 38, -14, p.eyes || {}, .8, '#ff9a4a'); mouth(c, 72, 22, { mood: 'o', mouth: .2, ...p }, 24); c.restore();
}

// a cloud with a face, about 900 wide and 560 tall, floating with its bottom at 0,0
export function cloud(c, p = {}) {
  const l = (p.look || 0) * 40, w = p.puff || 0, col = p.col || '#eef4fd';
  c.save(); c.translate(0, p.bob || 0); c.rotate(p.tilt || 0); const q = 1 + (p.sq || 0); c.scale(1 / q, q);
  const bumps = [[-300, -120, 130], [-190, -260, 150], [0, -340, 190], [190, -270, 150], [310, -130, 126], [0, -160, 230], [-150, -130, 150], [150, -130, 150]];
  const all = c => bumps.forEach(([x, y, r], i) => { const k = r + Math.sin(w + i * 1.7) * 6; c.moveTo(x + k, y); c.arc(x, y, k, 0, 7); });
  c.beginPath(); all(c); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill('nonzero');
  c.save(); c.beginPath(); all(c); c.clip(); const g = c.createLinearGradient(0, -420, 0, 40); g.addColorStop(0, 'rgba(255,240,205,.5)'); g.addColorStop(.5, 'rgba(180,205,240,0)'); g.addColorStop(1, `rgba(90,110,170,${.5 + (p.dark || 0) * .4})`); c.fillStyle = g; c.fillRect(-500, -600, 1000, 700); c.restore();
  c.fillStyle = 'rgba(255,120,120,.35)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(l + s * 150, -150, 42, 26, 0, 0, 7); c.fill(); }
  const E = p.eyes || {}; for (const s of [-1, 1]) eye(c, l + s * 74, -222, { ...E, wink: s > 0 && p.winkR }, 1.7, col);
  const b = p.brow || 0, wo = p.worry || 0; for (const s of [-1, 1]) line(c, 18, INK, c => { c.moveTo(l + s * 44, -300 - wo * 22 - b * 16); c.lineTo(l + s * 112, -304 + wo * 10 - Math.abs(b) * 12); });
  mouth(c, l, -116, p, 60);
  c.restore();
}

export function drop(c, p = {}) { // one small worried raindrop, about 300 tall, hanging from a tiny parachute if chute is 1
  if (p.chute) { c.save(); c.globalAlpha = p.chute; for (const x of [-150, -50, 50, 150]) line(c, 6, INK, c => { c.moveTo(x * .16, -270); c.lineTo(x, -470); });
    blob(c, c => { c.moveTo(-170, -460); c.bezierCurveTo(-160, -650, 160, -650, 170, -460); for (const x of [57, -57, -170]) c.quadraticCurveTo(x + 56, -500, x, -460); c.closePath(); }, '#ff8a5c', 11); line(c, 8, INK, c => { c.moveTo(-57, -462); c.quadraticCurveTo(-60, -580, 0, -602); c.quadraticCurveTo(60, -580, 57, -462); }); c.restore(); }
  c.save(); c.translate(0, p.bob || 0); c.rotate(p.tilt || 0);
  const f = c => { c.moveTo(0, -300); c.bezierCurveTo(20, -220, 112, -170, 112, -100); c.bezierCurveTo(112, 34, -112, 34, -112, -100); c.bezierCurveTo(-112, -170, -20, -220, 0, -300); c.closePath(); };
  blob(c, f, '#7cc4f0', 12); c.save(); c.beginPath(); f(c); c.clip(); c.fillStyle = shade(c, -110, 110, .3); c.fillRect(-120, -310, 240, 320); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-66, -130, 14, 34, .3, 0, 7); c.fill(); c.restore();
  const l = (p.look || 0) * 18; for (const s of [-1, 1]) eye(c, l + s * 36, -108, p.eyes || {}, .95, '#7cc4f0'); mouth(c, l, -46, p, 30); c.restore();
}

// a small elephant, about 760 wide and 620 tall, facing right
export function elephant(c, p = {}) {
  const G = p.col || '#9aa5c0', D = '#7c88a6', l = (p.look || 0) * 12, t = p.trunk || 0;
  c.save(); c.translate(0, p.bob || 0); c.rotate(p.tilt || 0);
  line(c, 26, INK, c => { c.moveTo(-250, -330); c.quadraticCurveTo(-330, -260 + (p.tail || 0) * 30, -316, -190); }); line(c, 11, D, c => { c.moveTo(-250, -330); c.quadraticCurveTo(-330, -260 + (p.tail || 0) * 30, -316, -196); });
  for (const [x, q] of [[-120, D], [60, D], [-190, G], [120, G]]) { blob(c, c => c.roundRect(x - 52, -210, 104, 210, 22), q, 12); for (const k of [-26, 0, 26]) blob(c, c => c.arc(x + k, -10, 12, Math.PI, 0), '#f3e6cf', 5); }
  const body = c => { c.moveTo(-260, -260); c.bezierCurveTo(-270, -480, 130, -500, 190, -330); c.bezierCurveTo(220, -160, 140, -130, -60, -130); c.bezierCurveTo(-200, -130, -256, -170, -260, -260); c.closePath(); };
  blob(c, body, G, 13); c.save(); c.beginPath(); body(c); c.clip(); c.fillStyle = shade(c, -260, 200, .35); c.fillRect(-300, -520, 600, 420); c.restore();
  c.save(); c.translate(200, -410); c.rotate(p.nod || 0);
  for (const [w, q] of [[92, INK], [66, G]]) line(c, w, q, c => { c.moveTo(70, 30); c.bezierCurveTo(170, 60, 150, 180 - t * 130, 170 + t * 40, 210 - t * 300); });
  blob(c, c => c.ellipse(20, 0, 138, 132, 0, 0, 7), G, 13);
  blob(c, c => { c.moveTo(-20, -90); c.bezierCurveTo(-190, -170, -230, 60, -110, 100); c.bezierCurveTo(-50, 110, -10, 30, -20, -90); c.closePath(); }, D, 12);
  eye(c, 48 + l, -24, p.eyes || {}, 1, G); eye(c, 104 + l, -24, p.eyes || {}, .92, G);
  mouth(c, 58, 70, { mouth: .3, ...p }, 34); c.restore(); c.restore();
}

// a scruffy dog, about 420 wide and 380 tall, facing right. legs: gallop phase, or null to stand
export function dog(c, p = {}) {
  const C = '#d99a5a', D = '#8a5230', l = (p.look || 0) * 10, g = p.legs;
  c.save(); c.translate(0, p.bob || 0); c.rotate(p.tilt || 0);
  line(c, 36, INK, c => { c.moveTo(-130, -190); c.quadraticCurveTo(-200, -230, -196 + (p.wag || 0) * 26, -300); }); line(c, 18, C, c => { c.moveTo(-130, -190); c.quadraticCurveTo(-200, -230, -196 + (p.wag || 0) * 26, -298); });
  [-100, 70, -70, 100].forEach((x, i) => { const a = g == null ? 0 : Math.sin(g + (i % 2 ? 2.4 : 0) + (i > 1 ? .5 : 0)) * 62; for (const [w, q] of [[52, INK], [32, i > 1 ? C : D]]) line(c, w, q, c => { c.moveTo(x, -110); c.quadraticCurveTo(x + a * .3, -60, x + a, -16 + Math.abs(a) * -.3); }); });
  const body = c => { c.moveTo(-150, -170); c.bezierCurveTo(-140, -260, 90, -250, 130, -210); c.bezierCurveTo(150, -110, 90, -84, -60, -90); c.bezierCurveTo(-130, -90, -156, -120, -150, -170); c.closePath(); };
  blob(c, body, C, 12); c.save(); c.beginPath(); body(c); c.clip(); c.fillStyle = D; c.beginPath(); c.ellipse(-40, -220, 66, 44, 0, 0, 7); c.fill(); c.fillStyle = shade(c, -150, 140, .3); c.fillRect(-200, -280, 400, 220); c.restore();
  blob(c, c => c.roundRect(76, -236, 60, 26, 10), '#d8352a', 8);
  c.save(); c.translate(130, -270); c.rotate(p.nod || 0);
  blob(c, c => c.ellipse(0, 0, 84, 78, 0, 0, 7), C, 12); blob(c, c => c.ellipse(62, 24, 52, 40, 0, 0, 7), '#f3e0c0', 10); blob(c, c => c.ellipse(100, 6, 20, 16, 0, 0, 7), INK, 4);
  mouth(c, 62, 34, { mouth: .4, ...p }, 26); if (p.tongue) blob(c, c => c.ellipse(52, 78, 15, 30, .2, 0, 7), '#e8646a', 7);
  eye(c, 6 + l, -24, p.eyes || {}, .8, C); eye(c, 50 + l, -26, p.eyes || {}, .8, C);
  const e = p.ears || 0; blob(c, c => { c.moveTo(-20, -66); c.bezierCurveTo(-90, -80 - e * 90, -116, -10 - e * 130, -86, 40 - e * 150); c.bezierCurveTo(-50, 30 - e * 90, -30, -10, -20, -66); c.closePath(); }, D, 11);
  c.restore(); c.restore();
}

// the Sun, a rock star about 900 across, centred on 0,0. Pose: spin (rays), loud (0..1, rays stretch), shades, guitar, strum, off (0..1, gone grey)
export function sun(c, p = {}) {
  const n = 14, L = p.loud || 0, l = (p.look || 0) * 40, col = p.off ? '#8a86a0' : '#ffc42e', ray = p.off ? '#6d6985' : '#ff8f2a';
  c.save(); c.translate(0, p.bob || 0); c.rotate(p.tilt || 0);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (p.spin || 0), r = 395 + L * (30 + 45 * Math.sin((p.t || 0) * 40 + i * 2.1)), w = .15; if (p.off && i % 3) continue; blob(c, c => { c.moveTo(Math.cos(a - w) * 285, Math.sin(a - w) * 285); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + w) * 285, Math.sin(a + w) * 285); c.closePath(); }, ray, 14); }
  blob(c, c => c.arc(0, 0, 278, 0, 7), col, 16); c.save(); c.beginPath(); c.arc(0, 0, 270, 0, 7); c.clip(); const g = c.createRadialGradient(-80, -110, 40, 0, 0, 290); g.addColorStop(0, 'rgba(255,250,200,.75)'); g.addColorStop(.6, 'rgba(255,220,90,0)'); g.addColorStop(1, 'rgba(230,80,20,.5)'); if (!p.off) { c.fillStyle = g; c.fillRect(-300, -300, 600, 600); } c.restore();
  if (!p.off) { c.fillStyle = 'rgba(255,90,50,.4)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(l + s * 175, 30, 44, 30, 0, 0, 7); c.fill(); } }
  const o = p.mouth || 0; if (p.scream) { const h = 40 + 120 * p.scream, w = 80 + 40 * p.scream; blob(c, c => c.ellipse(l, 40 + h * .75, w, h, 0, 0, 7), '#7a1a2c', 14); c.save(); c.beginPath(); c.ellipse(l, 40 + h * .75, w - 7, h - 7, 0, 0, 7); c.clip(); c.fillStyle = '#ff6a6a'; c.beginPath(); c.ellipse(l, 40 + h * 1.6, w * .8, h * .6 + Math.sin((p.t || 0) * 60) * 7, 0, 0, 7); c.fill(); c.fillStyle = '#fff8e6'; c.fillRect(l - w, 40 - h * .4, w * 2, h * .38); c.restore(); } else mouth(c, l, 95, { ...p, mouth: o }, 80);
  if (p.shades) { blob(c, c => { c.moveTo(l - 200, -100); c.lineTo(l + 200, -100); c.lineTo(l + 185, -30); c.quadraticCurveTo(l + 110, 50, l + 28, -40); c.quadraticCurveTo(l, -66, l - 28, -40); c.quadraticCurveTo(l - 110, 50, l - 185, -30); c.closePath(); }, '#2a1b33', 12); line(c, 13, '#fff', c => { c.moveTo(l - 150, -76); c.lineTo(l - 110, -34); c.moveTo(l + 70, -76); c.lineTo(l + 110, -34); }); }
  else for (const s of [-1, 1]) { eye(c, l + s * 84, -58, p.eyes || {}, 2, col); const b = p.brow || 0; line(c, 20, INK, c => { c.moveTo(l + s * 46, -148 - b * 18); c.lineTo(l + s * 126, -150 - Math.abs(b) * 14); }); }
  if (p.guitar) { const st = p.strum || 0; c.save(); c.translate(0, 215); c.rotate(-.35);
    blob(c, c => c.roundRect(60, -26, 380, 46, 8), '#5a3324', 12); blob(c, c => { c.moveTo(430, -44); c.lineTo(520, -56); c.lineTo(530, 34); c.lineTo(430, 36); c.closePath(); }, '#2a1b33', 12);
    blob(c, c => { c.moveTo(90, -40); c.lineTo(170, -170); c.lineTo(20, -110); c.lineTo(-250, -170); c.lineTo(-170, 0); c.lineTo(-260, 160); c.lineTo(20, 100); c.lineTo(150, 150); c.closePath(); }, '#e0302e', 14); blob(c, c => c.roundRect(-70, -40, 60, 74, 8), '#f4ead0', 9); for (const k of [-12, -3, 6]) line(c, 4, '#fff8e6', c => { c.moveTo(-130, k); c.lineTo(500, k - 6); });
    c.restore(); for (const [hx, hy, s] of [[-80, 250 + st * 50, -1], [330, 95 + st * 8, 1]]) { for (const [w, q] of [[64, INK], [40, col]]) line(c, w, q, c => { c.moveTo(s * 262, 60); c.quadraticCurveTo(s * 400, 190, hx, hy); }); blob(c, c => c.arc(hx, hy, 40, 0, 7), '#fff3dc', 11); } }
  c.restore();
}
