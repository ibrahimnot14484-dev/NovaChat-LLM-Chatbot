// What If a Duck Ran the Universe?: the thumbnail, drawn on a 1280 x 720 canvas over the two 3D pictures from shots.js.
// The plan: one calm duck, one thing he has clearly broken, two or three dry words.
import { face, mia, pose } from '../lib.js';
import { blob, eye, line, person, shade } from '../../../engine/rigs.js';
const INK = '#2a1526', TAU = Math.PI * 2, rand = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const layer = (w, h, k, f) => { const o = document.createElement('canvas'); o.width = w * k; o.height = h * k; const c = o.getContext('2d'); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; f(c); return o; };

// the 3D planet cut out of its picture, with its land made properly green
const PX = 960, PY = 558, PR = 486;
function globe(img) {
  return layer(PR * 2, PR * 2, 1, c => {
    c.beginPath(); c.arc(PR, PR, PR, 0, TAU); c.clip(); c.drawImage(img, PR - PX, PR - PY);
    const d = c.getImageData(0, 0, PR * 2, PR * 2), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i], g = a[i + 1], b = a[i + 2], y = .3 * r + .59 * g + .11 * b;
      if (b > 190 && r > 140) continue; // cloud
      const land = Math.max(0, Math.min(1, (g * 1.06 + 14 - b) / 26)); if (!land) { a[i + 1] = Math.min(255, g * 1.14); a[i + 2] = Math.min(255, b * 1.1); continue; }
      const q = Math.min(1, y / 150); a[i] += (40 + 105 * q - r) * land; a[i + 1] += (96 + 128 * q - g) * land; a[i + 2] += (52 + 26 * q - b) * land;
    }
    c.putImageData(d, 0, 0);
  });
}
function tongue(c, x, y, a, len, w, curl) {
  const k = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * k - v * s, y + u * s + v * k];
  c.moveTo(...P(-w / 2, 20)); c.bezierCurveTo(...P(-w * .78, -len * .34), ...P(curl - w * .12, -len * .52), ...P(curl * 1.7, -len)); c.bezierCurveTo(...P(curl + w * .34, -len * .6), ...P(w * .82, -len * .36), ...P(w / 2, 20)); c.bezierCurveTo(...P(w * .3, 20 + w * .3), ...P(-w * .3, 20 + w * .3), ...P(-w / 2, 20)); c.closePath();
}
function fire(c, L) { // one outline round the lot, then red, orange and yellow
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 20; for (const f of L) { c.beginPath(); tongue(c, ...f); c.stroke(); }
  for (const [k, col] of [[1, '#ff4a1c'], [.7, '#ff9a1f'], [.42, '#ffe85e']]) { c.fillStyle = col; for (const [x, y, a, l, w, q] of L) { c.beginPath(); tongue(c, x, y, a, l * k, w * (k * .8 + .2), q * k); c.fill(); } }
}
function drop(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); blob(c, c => { c.moveTo(0, -34); c.bezierCurveTo(30, 4, 22, 30, 0, 30); c.bezierCurveTo(-22, 30, -30, 4, 0, -34); c.closePath(); }, '#a8e6ff', 9); c.restore(); }

function earth(c, img, X, Y, R) {
  const H = [.42, .56, .46, .6, .5, .8, .68, 1, .78, 1.06, .7, .9, .6, .72, .46]; // flame heights from left to right, kept low beside the words
  const back = H.map((h, i) => { const a = Math.PI * (1.03 + .94 * i / (H.length - 1)); return [X + Math.cos(a) * R * .9, Y + Math.sin(a) * R * .9, (a - Math.PI * 1.5) * .5, h * R, R * (.44 + .1 * rand(i + 40)), (rand(i + 80) - .5) * R * .26]; });
  const g = c.createRadialGradient(X, Y - R * .2, R * .7, X, Y - R * .2, R * 2.1); g.addColorStop(0, 'rgba(255,150,50,.95)'); g.addColorStop(.45, 'rgba(255,70,90,.5)'); g.addColorStop(1, 'rgba(255,40,160,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, 1280, 720); c.restore();
  fire(c, back);
  c.drawImage(globe(img), X - R, Y - R, R * 2, R * 2);
  const w = c.createLinearGradient(0, Y - R, 0, Y + R * .2); w.addColorStop(0, 'rgba(255,120,30,.62)'); w.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = w; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.stroke();
  // the face: looking straight at the duck, screaming
  c.save(); c.translate(X - R * .05, Y + R * .03); c.scale(R / 240, R / 240); c.lineCap = c.lineJoin = 'round';
  for (const s of [-1, 1]) { blob(c, c => c.ellipse(s * 74, -36, 62, 76, 0, 0, TAU), '#fffdf6', 13); c.fillStyle = INK; c.beginPath(); c.arc(s * 74 - 26, -18, 16, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 74 - 21, -24, 5, 0, TAU); c.fill(); line(c, 19, INK, c => { c.moveTo(s * 136, -112); c.quadraticCurveTo(s * 92, -146, s * 30, -160); }); }
  const m = c => { c.moveTo(-54, 74); c.bezierCurveTo(-38, 40, 38, 40, 54, 74); c.bezierCurveTo(78, 104, 104, 150, 92, 186); c.bezierCurveTo(84, 206, 62, 196, 44, 184); c.bezierCurveTo(18, 170, -18, 170, -44, 184); c.bezierCurveTo(-62, 196, -84, 206, -92, 186); c.bezierCurveTo(-104, 150, -78, 104, -54, 74); c.closePath(); };
  blob(c, m, '#5b1426', 13); c.save(); c.beginPath(); m(c); c.clip(); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-64, 34, 128, 48, 14); c.fill(); c.fillStyle = '#f0686e'; c.beginPath(); c.ellipse(0, 192, 62, 52, 0, 0, TAU); c.fill(); c.restore(); line(c, 13, INK, m);
  for (const [x, y, k, a] of [[-172, 22, 1, -.9], [-196, 84, .7, -1.2], [172, 22, 1, .9], [196, 84, .7, 1.2]]) drop(c, x, y, k, a);
  c.restore();
}

function lever(c, kx, ky, r, bx, by) {
  for (const [w, q] of [[52, INK], [30, '#9aa4b8']]) line(c, w, q, c => { c.moveTo(bx, by); c.lineTo(kx, ky); }); line(c, 8, '#d9deea', c => { c.moveTo(bx - 9, by); c.lineTo(kx - 9, ky); });
  blob(c, c => c.arc(kx, ky, r, 0, TAU), '#ff2a1a', 14); c.save(); c.beginPath(); c.arc(kx, ky, r - 6, 0, TAU); c.clip(); c.fillStyle = 'rgba(120,0,40,.42)'; c.beginPath(); c.arc(kx - 14, ky - 16, r * 1.12, 0, TAU); c.rect(kx + 200, ky - 200, -400, 400); c.fill('evenodd'); c.restore();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(kx + r * .36, ky - r * .44, r * .2, r * .13, .7, 0, TAU); c.fill();
}

function sign(c, x, y) { // Gran's warning, hanging off the lever
  c.save(); c.translate(x, y); c.rotate(.1); blob(c, c => c.roundRect(-98, -52, 196, 106, 12), '#ffd84a', 11); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#d8231a'; c.font = '43px Cap'; c.fillText('DO NOT', 0, -19); c.fillText('TOUCH', 0, 26); c.restore();
}

// the film's mallard from the chest up, in the engine's own shapes, with one eyelid up and a smirk
function duck(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.05);
  const body = c => { c.moveTo(-150, -150); c.bezierCurveTo(-120, -20, 70, -10, 104, -90); c.bezierCurveTo(116, -150, 60, -176, 10, -160); c.quadraticCurveTo(-60, -130, -150, -150); c.closePath(); };
  blob(c, body, '#d6c3a4', 9); c.save(); c.beginPath(); body(c); c.clip(); c.fillStyle = '#8a5236'; c.beginPath(); c.ellipse(84, -120, 66, 62, 0, 0, 7); c.fill(); c.fillStyle = shade(c, -150, 110, .3); c.fillRect(-160, -200, 300, 200); c.restore(); line(c, 9, INK, body);
  c.translate(58, -150); c.rotate(-.04);
  const head = c => { c.moveTo(-36, 20); c.quadraticCurveTo(-26, -40, -34, -90); c.bezierCurveTo(-34, -170, 74, -170, 74, -90); c.quadraticCurveTo(66, -40, 46, 20); c.closePath(); };
  blob(c, head, '#1f9a5c', 8.5); c.save(); c.beginPath(); head(c); c.clip(); const g = c.createLinearGradient(-36, 0, 74, 0); g.addColorStop(0, 'rgba(10,40,60,.45)'); g.addColorStop(.45, 'rgba(10,40,60,0)'); g.addColorStop(1, 'rgba(255,150,60,.45)'); c.fillStyle = g; c.fillRect(-60, -190, 160, 230); c.fillStyle = 'rgba(190,255,190,.28)'; c.beginPath(); c.ellipse(-2, -134, 26, 11, -.5, 0, 7); c.fill(); c.restore(); line(c, 8.5, INK, head);
  line(c, 13, '#fffaf0', c => { c.moveTo(-31, 4); c.quadraticCurveTo(6, 17, 43, 4); });
  const E = { gx: .5, gy: .1, pupil: 1.12 }; eye(c, -6, -107, { ...E, lid: .53 }, .97, '#1f9a5c'); eye(c, 49, -109, { ...E, lid: .4, slant: .55 }, 1, '#1f9a5c');
  const bill = c => { c.moveTo(4, -80); c.quadraticCurveTo(34, -96, 62, -80); c.quadraticCurveTo(100, -76, 122, -84); c.quadraticCurveTo(130, -62, 102, -54); c.quadraticCurveTo(52, -42, 10, -54); c.quadraticCurveTo(-4, -66, 4, -80); c.closePath(); };
  blob(c, bill, '#ffb52e', 8); line(c, 5.5, INK, c => { c.moveTo(-2, -74); c.quadraticCurveTo(40, -58, 84, -64); c.quadraticCurveTo(106, -67, 121, -80); }); c.fillStyle = INK; c.beginPath(); c.ellipse(46, -81, 3.6, 2.4, .2, 0, 7); c.fill();
  c.restore();
}
function wing(c, kx, ky) { // his near wing, lying on the knob as if it were an armrest
  const f = c => { c.moveTo(146, 650); c.bezierCurveTo(186, 556, 330, 570, 420, 512); c.bezierCurveTo(484, 470, 520, 436, kx - 44, ky - 92); c.bezierCurveTo(kx, ky - 120, kx + 62, ky - 102, kx + 54, ky - 74); c.bezierCurveTo(kx + 86, ky - 66, kx + 80, ky - 36, kx + 44, ky - 36); c.bezierCurveTo(kx + 46, ky - 8, kx + 6, ky - 6, kx - 14, ky - 26); c.bezierCurveTo(kx - 56, ky - 4, kx - 80, ky + 30, kx - 112, ky + 76); c.bezierCurveTo(470, 664, 440, 696, 400, 716); c.bezierCurveTo(330, 770, 186, 770, 146, 650); c.closePath(); };
  blob(c, f, '#a98f72', 19); c.save(); c.beginPath(); f(c); c.clip(); const g = c.createLinearGradient(150, 0, kx + 80, 0); g.addColorStop(0, 'rgba(50,15,70,.35)'); g.addColorStop(.5, 'rgba(50,15,70,0)'); g.addColorStop(1, 'rgba(255,140,50,.42)'); c.fillStyle = g; c.fillRect(0, 300, 900, 500);
  c.fillStyle = '#3f74e0'; c.strokeStyle = '#fffaf0'; c.lineWidth = 9; c.beginPath(); c.moveTo(330, 590); c.quadraticCurveTo(420, 580, 480, 536); c.lineTo(506, 568); c.quadraticCurveTo(440, 622, 350, 632); c.closePath(); c.fill(); c.stroke(); c.restore();
  line(c, 9, INK, c => { c.moveTo(kx + 50, ky - 74); c.quadraticCurveTo(kx + 18, ky - 80, kx - 10, ky - 68); c.moveTo(kx + 42, ky - 37); c.quadraticCurveTo(kx + 14, ky - 42, kx - 12, ky - 38); });
}
const flung = (c, a, x, y, s, r, p) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.translate(0, 330); person(c, a.S, { ...face('shock'), ...pose(a, 'fly', 1), ...p }); c.restore(); };
function words(c, L, x, y, size, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px Cap`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let w = 0; const at = L.map(([t]) => { const a = w; w += c.measureText(t + ' ').width; return a; });
  c.shadowColor = 'rgba(10,0,30,.55)'; c.shadowOffsetY = 18; c.shadowBlur = 16; c.strokeStyle = '#1a0b1c'; c.lineWidth = size * .27; L.forEach(([t], i) => c.strokeText(t, at[i], 0)); c.shadowColor = 'transparent'; L.forEach(([t], i) => c.strokeText(t, at[i], 0)); L.forEach(([t, col], i) => { c.fillStyle = col; c.fillText(t, at[i], 0); }); c.restore();
}

export function paint(c, pics, o = {}) {
  const KX = 602, KY = 506;
  c.filter = 'brightness(1.22) saturate(1.12)'; c.drawImage(pics.room, 0, 0, 1280, 720); c.filter = 'none';
  earth(c, pics.planet, 915, 462, 226);
  flung(c, mia, 1146, 152, .32, .55);
  lever(c, KX, KY, 70, 648, 770); sign(c, 690, 662);
  const k = 1.5, d = layer(1280, 720, k, c => { duck(c, 120, 886, 2.14); }), sil = layer(1280, 720, k, c => { c.drawImage(d, 0, 0, 1280, 720); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffe9b0'; c.fillRect(0, 0, 1280, 720); });
  c.save(); c.shadowColor = 'rgba(255,200,110,.55)'; c.shadowBlur = 26; for (let i = 0; i < 20; i++) c.drawImage(sil, Math.cos(i / 20 * TAU) * 5, Math.sin(i / 20 * TAU) * 5, 1280, 720); c.restore();
  c.drawImage(d, 0, 0, 1280, 720); wing(c, KX, KY);
  words(c, o.words || [['FIXED', '#ffffff'], ['IT.', '#ffe11a']], 38, 158, o.size || 168, -.03);
}
