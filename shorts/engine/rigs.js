// The cast. Every character is a 2D puppet drawn with canvas paths: feet at 0,0 and up is negative.
// A pose is a plain object, so shots animate a character by changing numbers over time:
//   lean, bob, look (-1..1), tilt, sq (squash), hL/hR [x,y] hand targets, fL/fR [x,y,rotation] feet,
//   gL/gR hand shape ('open','point','fist'), propL/propR/front (draw something held),
//   mood ('smile','talk','sad','flat','wavy','o','teeth'), mouth (0..1 open), brow (-1..1),
//   eyes {open, gx, gy, lid, low}, winkL/winkR, blush, sweat
const INK = '#2a1526';
const lerp = (a, b, t) => a + (b - a) * t;

// two-bone limb: where does the elbow or knee go?
function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
  const m = (l1 + l2) * .995;
  if (d > m) { bx = ax + dx * m / d; by = ay + dy * m / d; dx = bx - ax; dy = by - ay; d = m; }
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx) + a * bend;
  return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1, bx, by];
}
function limb(c, ax, ay, k, w, col, stripes) {
  const path = () => { c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(k[0], k[1], (k[0] + k[2]) / 2 * .35 + k[2] * .65, (k[1] + k[3]) / 2 * .35 + k[3] * .65); c.lineTo(k[2], k[3]); c.stroke(); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = w + 18; path();
  c.strokeStyle = col; c.lineWidth = w; path();
  if (stripes) { c.save(); c.lineCap = 'butt'; c.setLineDash([17, 17]); c.strokeStyle = stripes; path(); c.restore(); }
}
export function blob(c, f, fill, lw = 11, ink = INK) {
  c.beginPath(); f(c); c.fillStyle = fill; c.fill();
  if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke(); }
}
export function line(c, w, col, f) { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); }

function hand(c, x, y, col, a = 0, shape) {
  c.save(); c.translate(x, y); c.rotate(a);
  if (shape === 'point') for (const [w, q] of [[30, INK], [15, col]]) line(c, w, q, c => { c.moveTo(10, 0); c.lineTo(58, 0); });
  if (shape === 'open') {
    const f = [[-.62, 44], [-.2, 54], [.2, 54], [.6, 46], [-1.45, 40]];
    for (const [w, q] of [[27, INK], [14, col]]) for (const [r, l] of f) line(c, w, q, c => { c.moveTo(Math.cos(r) * 14, Math.sin(r) * 16); c.lineTo(Math.cos(r) * l, Math.sin(r) * l); });
  }
  blob(c, c => c.ellipse(0, 0, 29, 26, 0, 0, 7), col, 9);
  if (shape === 'open') { c.fillStyle = col; c.beginPath(); c.ellipse(7, 0, 21, 19, 0, 0, 7); c.fill(); line(c, 5, 'rgba(42,21,38,.45)', c => { c.moveTo(-8, 8); c.quadraticCurveTo(4, 14, 14, 4); }); }
  else line(c, 6, INK, c => { c.moveTo(4, -8); c.lineTo(18, -9); c.moveTo(4, 4); c.lineTo(18, 4); });
  c.restore();
}
function shoe(c, x, y, rot, col, spat) {
  c.save(); c.translate(x, y); c.rotate(rot);
  blob(c, c => { c.moveTo(-22, -30); c.lineTo(20, -30); c.quadraticCurveTo(26, -18, 60, -14); c.quadraticCurveTo(72, 0, 56, 2); c.lineTo(-22, 2); c.closePath(); }, col, 9);
  if (spat) blob(c, c => { c.moveTo(-20, -34); c.lineTo(18, -34); c.lineTo(28, -14); c.lineTo(-20, -12); c.closePath(); }, spat, 7);
  c.restore();
}
export function eye(c, x, y, e = {}, s = 1, skin = '#f6c9a0') {
  const o = e.open ?? 1;
  c.save(); c.translate(x, y);
  if (e.wink || o < .15) line(c, 11, INK, c => c.arc(0, 10, 22 * s, Math.PI * 1.15, Math.PI * 1.85));
  else {
    const ball = c => c.ellipse(0, 0, 25 * s, 31 * s * o, 0, 0, 7), px = (e.gx || 0) * 11 * s, py = (e.gy || 0) * 12 * s, k = e.pupil || 1;
    blob(c, ball, '#fffdf6', 7);
    c.save(); c.beginPath(); ball(c); c.clip();
    c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, 12 * s * k, 15 * s * k * Math.min(1, o), 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 4, py - 6, 4.5 * k, 0, 7); c.fill();
    for (const [v, up] of [[e.lid, 1], [e.low, -1]]) if (v) { // heavy lids: suspicious, tired, smug
      const ly = up * (-33 * s + 66 * s * v), t = (e.slant || 0) * 10 * up * Math.sign(x || 1);
      c.fillStyle = skin; c.beginPath(); c.moveTo(-40 * s, ly - t); c.lineTo(40 * s, ly + t); c.lineTo(40 * s, -50 * s * up); c.lineTo(-40 * s, -50 * s * up); c.fill();
      line(c, 7, INK, c => { c.moveTo(-40 * s, ly - t); c.lineTo(40 * s, ly + t); });
    }
    c.restore();
    line(c, 7, INK, ball);
  }
  c.restore();
}
export function mouth(c, x, y, p, w) {
  const o = p.mouth || 0, m = p.mood || 'smile';
  const inside = (f, teeth, tongueY) => {
    c.save(); blob(c, f, '#5b1426', 9); c.clip();
    c.fillStyle = '#fffaf0'; c.fillRect(x - w * 1.2, y - 24, 2.4 * w, teeth);
    c.fillStyle = '#e8646a'; c.beginPath(); c.ellipse(x, tongueY, w * .6, 26, 0, 0, 7); c.fill(); c.restore();
    line(c, 9, INK, f);
  };
  if (m === 'talk') { // lip-sync: o is how open, p.wide is how wide
    const ww = w * (.42 + .5 * (p.wide ?? .5)), hh = 62 * o;
    if (o < .08) return line(c, 10, INK, c => { c.moveTo(x - ww, y - 4); c.quadraticCurveTo(x, y + 8, x + ww, y - 6); });
    return inside(c => c.roundRect(x - ww, y - 14, ww * 2, 18 + hh, [16, 16, Math.min(ww, 12 + hh * .7), Math.min(ww, 12 + hh * .7)]), 17, y + 14 + hh);
  }
  if (m === 'o') return blob(c, c => c.ellipse(x, y + 12, w * (.3 + .16 * o), 12 + 34 * o, 0, 0, 7), '#5b1426', 9);
  if (m === 'sad') return line(c, 11, INK, c => { c.moveTo(x - w * .7, y + 20); c.quadraticCurveTo(x, y - 18 - o * 8, x + w * .7, y + 20); });
  if (m === 'flat') return line(c, 10, INK, c => { c.moveTo(x - w * .55, y + 6); c.lineTo(x + w * .6, y); });
  if (m === 'wavy') return line(c, 10, INK, c => { c.moveTo(x - w * .85, y + 6); for (let i = 0; i < 4; i++) c.quadraticCurveTo(x - w * .85 + w * .425 * (i + .5), y + (i % 2 ? 22 : -12), x - w * .85 + w * .425 * (i + 1), y + 6); });
  if (m === 'teeth') {
    blob(c, c => c.roundRect(x - w, y - 16, 2 * w, 44, 18), '#fffaf0', 9);
    return line(c, 5, INK, c => { c.moveTo(x - w + 4, y + 6); c.lineTo(x + w - 4, y + 6); for (let i = 1; i < 5; i++) { c.moveTo(x - w + i * w * .4, y - 13); c.lineTo(x - w + i * w * .4, y + 25); } });
  }
  if (o < .08) return line(c, 10, INK, c => { c.moveTo(x - w, y - 6); c.quadraticCurveTo(x, y + 26, x + w, y - 12); });
  inside(c => { c.moveTo(x - w, y - 8); c.quadraticCurveTo(x, y + 4, x + w, y - 12); c.quadraticCurveTo(x + w * .8, y + 30 + 60 * o, x, y + 26 + 58 * o); c.quadraticCurveTo(x - w * .8, y + 26 + 50 * o, x - w, y - 8); c.closePath(); }, 28 + 10 * o, y + 36 + 62 * o);
}
export function shade(c, x0, x1, dark) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(255,225,170,.28)'); g.addColorStop(.35, 'rgba(255,225,170,0)');
  g.addColorStop(.6, 'rgba(50,15,70,0)'); g.addColorStop(1, `rgba(50,15,70,${dark})`);
  return g;
}
function sweat(c, x, y, k, t = 0) {
  for (const [dx, dy, s] of [[0, 0, 1], [-26, 44, .7], [8, 82, .8]]) {
    const f = (t * .9 + dx * .013 + 1) % 1;
    c.save(); c.translate(x + dx, y + dy + f * 26); c.scale(s * k, s * k);
    blob(c, c => { c.moveTo(0, -24); c.bezierCurveTo(16, 0, 15, 20, 0, 20); c.bezierCurveTo(-15, 20, -16, 0, 0, -24); }, '#a9def2', 6); c.restore();
  }
}

// Lustig's hat. Drawn where his head wears it: the brim is at about y = -240
export function fedora(c) {
  blob(c, c => { c.moveTo(-100, -262); c.quadraticCurveTo(-104, -392, -54, -396); c.quadraticCurveTo(0, -366, 48, -398); c.quadraticCurveTo(104, -388, 102, -262); c.closePath(); }, '#8d97a8', 12);
  blob(c, c => { c.moveTo(-102, -300); c.quadraticCurveTo(0, -272, 103, -300); c.lineTo(102, -256); c.quadraticCurveTo(0, -236, -101, -256); c.closePath(); }, '#e0503a', 8);
  blob(c, c => { c.moveTo(-178, -262); c.quadraticCurveTo(0, -280, 178, -268); c.quadraticCurveTo(196, -240, 150, -236); c.quadraticCurveTo(0, -206, -150, -232); c.quadraticCurveTo(-196, -238, -178, -262); c.closePath(); }, '#a3adbd', 12);
}
// ---------- Victor Lustig. Extras: halo (0..1), haloR, haloY, outfit 'jail', sash, scarf, snow (0..1), sit, cold, noHat, hatX/hatY/hatR
export function lustig(c, p = {}) {
  const b = p.bob || 0, look = p.look || 0, jail = p.outfit === 'jail', hip = -330 + b + (p.sit || 0) * 90, sh = hip - 270, lx = p.lean || 0, sx = lx * .9;
  c.save();
  const fL = p.fL || [-62, 0, 0], fR = p.fR || [52, 0, 0], ll = p.sit ? 128 : 165;
  for (const [f, hx, bd] of [[fL, -38, p.kL ?? -1], [fR, 38, p.kR ?? -1]]) {
    const k = ik(hx, hip, f[0], f[1] - 26, ll, ll, bd);
    limb(c, hx, hip, k, jail ? 48 : 40, jail ? '#f1e8d6' : '#3a3350', jail && '#3b3450');
    shoe(c, f[0], f[1], f[2] || 0, '#241a2c', jail ? null : '#efe6d3');
  }
  const reach = s => {
    const L = s === 'L', h = L ? p.hL || [-170, -350 + b] : p.hR || [170, -350 + b], ax = sx + (L ? -92 : 92);
    const k = ik(ax, sh + 30, h[0], h[1], 165, 165, L ? (p.bL ?? 1) : (p.bR ?? -1));
    return { L, ax, k, a: Math.atan2(k[3] - k[1], k[2] - k[0]) + ((L ? p.aL : p.aR) || 0) };
  };
  const sleeve = r => limb(c, r.ax, sh + 30, r.k, 50, jail ? '#f1e8d6' : '#6d2c5e', jail && '#3b3450');
  const prop = r => { const f = r.L ? p.propL : p.propR; if (f) f(c, r.k[2], r.k[3], r.a); };
  const fist = r => {
    const { k, a } = r;
    if (!jail) { c.save(); c.translate(k[2] - Math.cos(a) * 30, k[3] - Math.sin(a) * 30); c.rotate(a); blob(c, c => c.roundRect(-12, -30, 22, 60, 6), '#fff6e2', 7); c.restore(); }
    hand(c, k[2], k[3], jail ? '#f6c9a0' : '#f0e7d6', a, r.L ? p.gL : p.gR);
  };
  const L = reach('L'), Rr = reach('R');
  if (p.backL) { sleeve(L); prop(L); fist(L); }
  if (p.backR) { sleeve(Rr); prop(Rr); fist(Rr); }
  // body
  const fl = p.flap || 0;
  const coat = jail
    ? c => { c.moveTo(sx - 88, sh); c.quadraticCurveTo(sx, sh - 46, sx + 88, sh); c.quadraticCurveTo(sx + 118, sh + 100, 100, hip + 26); c.quadraticCurveTo(0, hip + 46, -100, hip + 26); c.quadraticCurveTo(sx - 118, sh + 100, sx - 88, sh); c.closePath(); }
    : c => { c.moveTo(sx - 88, sh); c.quadraticCurveTo(sx, sh - 46, sx + 88, sh); c.quadraticCurveTo(sx + 122, sh + 90, 96 + lx * .3, hip - 60); c.quadraticCurveTo(120, hip + 40, 150 - fl * .3, hip + 118); c.quadraticCurveTo(70, hip + 140, 14, hip + 104); c.lineTo(0, hip + 40); c.lineTo(-14, hip + 104); c.quadraticCurveTo(-70, hip + 140, -150 - fl, hip + 118 - fl * .6); c.quadraticCurveTo(-120, hip + 40, -96 + lx * .3, hip - 60); c.quadraticCurveTo(sx - 122, sh + 90, sx - 88, sh); c.closePath(); };
  blob(c, coat, jail ? '#f1e8d6' : '#7d336b', 13);
  c.save(); c.beginPath(); coat(c); c.clip();
  if (jail) { c.fillStyle = '#3b3450'; for (let y = sh - 40; y < hip + 60; y += 44) c.fillRect(-260 + sx, y, 520, 22); }
  c.fillStyle = shade(c, -150, 150, .42); c.fillRect(-300, sh - 200, 600, 800);
  if (!jail) { c.strokeStyle = 'rgba(255,190,220,.16)'; c.lineWidth = 3; for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(sx + i * 19, sh - 50); c.lineTo(i * 26, hip + 150); c.stroke(); } }
  c.restore();
  if (jail) for (const y of [70, 130, 190]) blob(c, c => c.arc(sx * .6, sh + y, 8, 0, 7), '#8d8696', 5);
  else {
    blob(c, c => { c.moveTo(sx - 34, sh - 20); c.lineTo(sx + 34, sh - 20); c.lineTo(sx * .5 + 4, sh + 170); c.closePath(); }, '#fff6e2', 7);
    blob(c, c => { c.moveTo(sx - 10, sh + 6); c.lineTo(sx + 12, sh + 6); c.lineTo(sx + 17, sh + 100); c.lineTo(sx * .7 + 3, sh + 132); c.lineTo(sx - 13, sh + 100); c.closePath(); }, '#e2a52b', 6);
    for (const s of [-1, 1]) blob(c, c => { c.moveTo(sx + s * 38, sh - 24); c.lineTo(sx + s * 80, sh + 34); c.lineTo(sx + s * 52, sh + 56); c.lineTo(sx * .5 + (s > 0 ? 4 : 0), sh + 186); c.closePath(); }, '#5f2551', 8);
    for (const y of [205, 250]) blob(c, c => c.arc(sx * .3 + 24, sh + y - 14, 9, 0, 7), '#e2a52b', 5);
    blob(c, c => { c.moveTo(sx + 44, sh + 74); c.lineTo(sx + 84, sh + 64); c.lineTo(sx + 80, sh + 90); c.closePath(); }, '#ff6a4d', 5);
  }
  if (p.sash) { // the fake official's tricolour
    c.save(); c.beginPath(); coat(c); c.clip();
    for (const [o, w, q] of [[0, 92, INK], [-26, 27, '#2f56b0'], [0, 27, '#fffaf0'], [26, 27, '#d8352a']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(sx - 120 + o * .75, sh - 40 - o * .6); c.lineTo(120 + o * .75, hip - 6 - o * .6); c.stroke(); }
    c.restore();
    blob(c, c => c.arc(76, hip - 44, 20, 0, 7), '#e2a52b', 7);
  }
  // head: a tall rounded thumb
  c.save(); c.translate(sx + lx * .12, sh - 6); c.rotate(p.tilt || 0);
  const sq = 1 + (p.sq || 0); c.scale(1 / sq, sq);
  const l = look * 26, skin = '#f6c9a0', hair = '#33202f';
  blob(c, c => c.roundRect(-34, -40, 68, 50, 14), '#e3ab80', 9);
  if (p.scarf) {
    blob(c, c => { c.moveTo(34, 6); c.lineTo(92, 0); c.lineTo(104, 176); c.lineTo(48, 182); c.closePath(); }, '#e2a52b', 9);
    for (const y of [44, 90, 136]) line(c, 9, '#b9761c', c => { c.moveTo(46 + y * .06, y); c.lineTo(92 + y * .06, y - 4); });
  }
  for (const s of [-1, 1]) blob(c, c => c.ellipse(s * 112 + l * .3, -150, 22, 32, 0, 0, 7), p.cold ? '#f0a184' : skin, 10);
  const hd = c => { c.moveTo(-108, -270); c.lineTo(108, -270); c.lineTo(110, -140); c.quadraticCurveTo(106, -14, 12 + l * .5, -8); c.quadraticCurveTo(-104, -14, -110, -140); c.closePath(); };
  blob(c, hd, skin, 13);
  c.save(); c.beginPath(); hd(c); c.clip(); c.fillStyle = shade(c, -110, 120, .3); c.fillRect(-150, -300, 300, 300);
  c.fillStyle = `rgba(240,100,80,${p.cold ? .5 : .28})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(l + s * 70, -108, 26, 18, 0, 0, 7); c.fill(); }
  if (jail) { c.fillStyle = 'rgba(60,40,70,.20)'; c.beginPath(); c.ellipse(l, -36, 92, 46, 0, 0, 7); c.fill(); }
  c.fillStyle = hair; c.beginPath(); c.moveTo(-120, -300); c.lineTo(-120, -170); c.quadraticCurveTo(-88, -190, -84, -240); c.lineTo(84, -240); c.quadraticCurveTo(88, -190, 120, -170); c.lineTo(120, -300); c.fill(); c.restore();
  if (p.noHat || p.hatY > 14) blob(c, c => { c.moveTo(-112, -236); c.bezierCurveTo(-124, -330, -40, -330, -6, -300); c.bezierCurveTo(40, -334, 124, -322, 112, -236); c.quadraticCurveTo(60, -258, -20, -262); c.quadraticCurveTo(-70, -262, -112, -236); c.closePath(); }, hair, 11);
  const E = p.eyes || {};
  eye(c, l - 42, -168, { ...E, wink: p.winkL }, 1, skin); eye(c, l + 42, -168, { ...E, wink: p.winkR }, 1, skin);
  if (!jail) { line(c, 8, '#e2a52b', c => c.arc(l + 42, -166, 40, 0, 7)); line(c, 4, '#e2a52b', c => { c.moveTo(l + 80, -152); c.quadraticCurveTo(l + 112, -70, 70, 10); }); }
  const br = p.brow || 0;
  line(c, 15, hair, c => { c.moveTo(l - 72, -212 - br * 10); c.lineTo(l - 20, -212 + br * 12); });
  line(c, 15, hair, c => { c.moveTo(l + 18, -216 - Math.abs(br) * 14); c.lineTo(l + 72, -226 - Math.abs(br) * 16); });
  mouth(c, l * 1.1 + 4, -66, p, 44);
  if (p.tongue) blob(c, c => c.ellipse(l * 1.1 + 34, -52, 11, 15, .5, 0, 7), '#e8646a', 7);
  blob(c, c => { c.moveTo(l * 1.3 - 8, -150); c.quadraticCurveTo(l * 1.5 + 38 + look * 14, -112, l * 1.4 + 20, -104); c.quadraticCurveTo(l * 1.4 - 10, -98, l * 1.3 - 18, -112); }, p.cold ? '#e8795f' : '#eeb48a', 8);
  c.fillStyle = hair; c.beginPath(); c.moveTo(l * 1.2 + 3, -92); c.quadraticCurveTo(l - 40, -96, l - 74, -66 - (p.mouth || 0) * 6); c.quadraticCurveTo(l - 30, -74, l * 1.2 + 3, -78); c.quadraticCurveTo(l + 38, -74, l + 82, -68); c.quadraticCurveTo(l + 46, -96, l * 1.2 + 3, -92); c.fill();
  if (p.scarf) { blob(c, c => c.roundRect(-104, -20, 208, 54, 26), '#e2a52b', 10); for (const x of [-60, -20, 20, 60]) line(c, 8, '#b9761c', c => { c.moveTo(x, -10); c.lineTo(x + 8, 24); }); }
  if (!p.noHat) {
    c.save(); c.translate(p.hatX || 0, -(p.hatY || 0) - 16); c.rotate(-.05 + (p.hatR || 0));
    if (jail) {
      const cap = c => { c.moveTo(-112, -250); c.lineTo(-104, -344); c.quadraticCurveTo(0, -368, 104, -344); c.lineTo(112, -250); c.quadraticCurveTo(0, -226, -112, -250); c.closePath(); };
      blob(c, cap, '#f1e8d6', 12); c.save(); c.beginPath(); cap(c); c.clip(); c.fillStyle = '#3b3450'; for (const y of [-352, -306, -260]) c.fillRect(-130, y, 260, 22); c.restore(); line(c, 12, INK, cap);
    } else {
      fedora(c);
      if (p.snow) {
        const s = p.snow;
        blob(c, c => { c.moveTo(-88, -372); c.bezierCurveTo(-92, -396 - 70 * s, -34, -402 - 92 * s, 0, -388 - 78 * s); c.bezierCurveTo(40, -410 - 90 * s, 96, -392 - 62 * s, 90, -366); c.quadraticCurveTo(50, -382, 0, -356); c.quadraticCurveTo(-52, -386, -88, -372); c.closePath(); }, '#f7fbff', 9);
        for (const x of [-1, 1]) blob(c, c => { c.moveTo(x * 180, -262); c.bezierCurveTo(x * 176, -282 - 34 * s, x * 120, -284 - 40 * s, x * 106, -268); c.closePath(); }, '#f7fbff', 8);
      }
    }
    c.restore();
  }
  if (p.halo) { // the honest man
    c.save(); c.translate(p.haloX || 0, -474 - (p.hatY || 0) - (p.haloY || 0)); c.rotate(p.haloR || 0); c.scale(p.halo, p.halo);
    for (const [w, q] of [[50, INK], [30, '#ffce3a'], [9, '#fff6c4']]) line(c, w, q, c => c.ellipse(0, 0, 122, 32, 0, 0, 7));
    c.restore();
  }
  if (p.sweat) sweat(c, l - 96, -230, p.sweat, p.time);
  c.restore();
  if (p.snow) for (const s of [-1, 1]) blob(c, c => { c.moveTo(sx + s * 48, sh - 16); c.bezierCurveTo(sx + s * 60, sh - 30 - 30 * p.snow, sx + s * 104, sh - 14 - 26 * p.snow, sx + s * 116, sh + 34); c.quadraticCurveTo(sx + s * 84, sh + 8, sx + s * 48, sh - 16); }, '#f7fbff', 8);
  const arms = [p.backL ? null : L, p.backR ? null : Rr].filter(Boolean);
  if (p.front) { arms.forEach(sleeve); p.front(c, { L: L.k, R: Rr.k, sx, sh, hip }); arms.forEach(r => { prop(r); fist(r); }); }
  else arms.forEach(r => { sleeve(r); prop(r); fist(r); });
  c.restore();
}

// ---------- André Poisson, scrap metal dealer
export function poisson(c, p = {}) {
  const b = p.bob || 0, l = (p.look || 0) * 28, hip = -230 + b, sh = -520 + b;
  for (const [x, s] of [[-70, -1], [70, 1]]) {
    const f = (s < 0 ? p.fL : p.fR) || [x + s * 14, 0, 0], k = ik(x, hip, f[0], f[1] - 26, 105, 110, -s);
    limb(c, x, hip, k, 56, '#4b4a57'); shoe(c, f[0] - (s < 0 ? 10 : 0), f[1], f[2] || 0, '#50301f');
  }
  const arm = s => {
    const L = s === 'L', h = L ? p.hL || [-230, -300 + b] : p.hR || [230, -300 + b], ax = L ? -150 : 150;
    const k = ik(ax, sh + 50, h[0], h[1], 150, 150, L ? (p.bL ?? 1) : (p.bR ?? -1)), a = Math.atan2(k[3] - k[1], k[2] - k[0]) + ((L ? p.aL : p.aR) || 0);
    limb(c, ax, sh + 50, k, 64, '#4f7a78');
    const f = L ? p.propL : p.propR; if (f) f(c, k[2], k[3], a);
    hand(c, k[2], k[3], '#eda98a', a, L ? p.gL : p.gR);
  };
  if (p.backL) arm('L');
  if (p.backR) arm('R');
  const body = c => { c.moveTo(-110, sh); c.quadraticCurveTo(0, sh - 40, 110, sh); c.bezierCurveTo(240, sh + 110, 220, hip + 40, 120, hip + 50); c.quadraticCurveTo(0, hip + 70, -120, hip + 50); c.bezierCurveTo(-220, hip + 40, -240, sh + 110, -110, sh); c.closePath(); };
  blob(c, body, '#5b8a86', 13);
  c.save(); c.beginPath(); body(c); c.clip();
  const vest = c => { c.moveTo(-70, sh - 40); c.quadraticCurveTo(-130, hip - 60, -90, hip + 80); c.lineTo(90, hip + 80); c.quadraticCurveTo(130, hip - 60, 70, sh - 40); };
  blob(c, vest, '#e0a63a', 9);
  c.save(); c.beginPath(); vest(c); c.clip(); // checks stay on the waistcoat
  c.strokeStyle = 'rgba(120,60,20,.35)'; c.lineWidth = 5;
  for (let y = sh; y < hip + 60; y += 34) { c.beginPath(); c.moveTo(-130, y); c.lineTo(130, y); c.stroke(); }
  for (let x = -120; x < 130; x += 34) { c.beginPath(); c.moveTo(x, sh - 20); c.lineTo(x, hip + 70); c.stroke(); }
  c.restore();
  for (let i = 0; i < 4; i++) blob(c, c => c.arc(0, sh + 70 + i * 58, 10, 0, 7), '#5b3420', 5);
  c.fillStyle = shade(c, -220, 220, .42); c.fillRect(-300, -700, 600, 700); c.restore();
  line(c, 7, '#ffe08a', c => { c.moveTo(4, sh + 130); c.quadraticCurveTo(60, sh + 200, 112, sh + 140); });
  c.save(); c.translate(0, sh + 20); c.rotate(p.tilt || 0);
  const q = 1 + (p.sq || 0), skin = '#f0ab8c'; c.scale(1 / q, q);
  const red = p.blush || 0, face = red ? `rgb(${lerp(240, 232, red)},${lerp(171, 98, red)},${lerp(140, 84, red)})` : skin;
  for (const s of [-1, 1]) blob(c, c => c.ellipse(s * 150 + l * .3, -120, 24, 32, 0, 0, 7), face, 10);
  const hd = c => { c.moveTo(-124, -242); c.lineTo(124, -242); c.bezierCurveTo(168, -120, 176, 10, 60, 18); c.lineTo(-60, 18); c.bezierCurveTo(-176, 10, -168, -120, -124, -242); c.closePath(); };
  blob(c, hd, face, 13);
  c.save(); c.beginPath(); hd(c); c.clip(); c.fillStyle = shade(c, -150, 160, .3); c.fillRect(-200, -300, 400, 400);
  c.fillStyle = 'rgba(235,70,60,.32)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(l + s * 98, -72, 34, 24, 0, 0, 7); c.fill(); } c.restore();
  const E = p.eyes || {}; eye(c, l - 48, -142, { ...E, wink: p.winkL }, 1.12, face); eye(c, l + 48, -142, { ...E, wink: p.winkR }, 1.12, face);
  const br = p.brow || 0, wor = p.worry || 0;
  for (const s of [-1, 1]) line(c, 22, '#8a4a22', c => { c.moveTo(l + s * 22, -194 - br * 18 - wor * 20); c.quadraticCurveTo(l + s * 50, -212 - br * 22 + wor * 6, l + s * 84, -190 - br * 10 + wor * 14); });
  mouth(c, l, -22, p, 52);
  const mo = (p.mouth || 0) * 8;
  blob(c, c => { c.moveTo(l, -82); c.bezierCurveTo(l - 50, -100, l - 130, -60, l - 134, -12 - mo); c.bezierCurveTo(l - 100, -26, l - 60, -14, l, -38); c.bezierCurveTo(l + 60, -14, l + 100, -26, l + 134, -12 - mo); c.bezierCurveTo(l + 130, -60, l + 50, -100, l, -82); c.closePath(); }, '#a55a28', 10);
  blob(c, c => c.ellipse(l * 1.3, -96, 34, 27, 0, 0, 7), red ? '#d8543f' : '#e88872', 9);
  if (p.hatY > 8) { // the hat is off his head: a bald dome with one proud curl
    const dome = c => { c.moveTo(-128, -231); c.bezierCurveTo(-127, -328, 127, -328, 128, -231); };
    c.beginPath(); dome(c); c.fillStyle = face; c.fill(); c.fillStyle = shade(c, -150, 160, .3); c.fill();
    line(c, 13, INK, dome); line(c, 8, '#8a4a22', c => { c.moveTo(4, -304); c.bezierCurveTo(-10, -340, 34, -348, 26, -324); });
  }
  bowler(c, 0, -(p.hatY || 0) - 24, p.hatR || 0, 1);
  if (p.sweat) { sweat(c, l - 118, -196, p.sweat, p.time); sweat(c, l + 128, -170, p.sweat * .9, (p.time || 0) + .5); }
  c.restore();
  if (p.front) p.front(c, { sh, hip });
  if (!p.backL) arm('L');
  if (!p.backR) arm('R');
}
function bowler(c, x, y, r, k, col = '#3b3140', brim = '#4a3f52', band = '#6b5a4a') {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k);
  blob(c, c => { c.moveTo(-114, -222); c.bezierCurveTo(-120, -370, 120, -370, 114, -222); c.closePath(); }, col, 12);
  blob(c, c => c.roundRect(-116, -246, 232, 30, 6), band, 7);
  blob(c, c => { c.moveTo(-170, -232); c.quadraticCurveTo(0, -196, 170, -232); c.quadraticCurveTo(178, -200, 130, -200); c.quadraticCurveTo(0, -174, -130, -200); c.quadraticCurveTo(-178, -200, -170, -232); c.closePath(); }, brim, 11);
  c.restore();
}

// ---------- everybody else: one adjustable puppet, dressed by the CAST list below. p.back draws them from behind.
export function person(c, S, p = {}) {
  const b = p.bob || 0, l = (p.look || 0) * S.hw * .22, hip = -S.leg + b, sh = hip - S.bh, lx = p.lean || 0, sx = lx * S.bh / 300, lw = S.limb || 46, hw = S.hw, hh = S.hh, bw = S.bw, bb = S.bb;
  const fL = p.fL || [-bb * .5, 0, 0], fR = p.fR || [bb * .5, 0, 0];
  for (const [f, hx, bd] of [[fL, -bb * .42, p.kL ?? 1], [fR, bb * .42, p.kR ?? -1]]) {
    const k = ik(hx, hip, f[0], f[1] - 26, S.leg * .52, S.leg * .52, bd);
    limb(c, hx, hip, k, lw + 4, S.trousers); shoe(c, f[0], f[1], f[2] || 0, S.shoe || '#2b1c22');
  }
  const al = S.arm || S.bh * .58, striped = S.coat === 'sailor';
  const arm = s => {
    const L = s === 'L', h = L ? p.hL || [-bw - 62, hip - 20] : p.hR || [bw + 62, hip - 20], ax = sx + (L ? -bw * .92 : bw * .92);
    const k = ik(ax, sh + 36, h[0], h[1], al, al, L ? (p.bL ?? 1) : (p.bR ?? -1)), a = Math.atan2(k[3] - k[1], k[2] - k[0]) + ((L ? p.aL : p.aR) || 0);
    limb(c, ax, sh + 36, k, lw + 4, striped ? '#f3ead8' : S.sleeve || S.coat, striped && '#2f3f6b');
    const f = L ? p.propL : p.propR; if (f) f(c, k[2], k[3], a);
    hand(c, k[2], k[3], S.hand || S.skin, a, L ? p.gL : p.gR);
  };
  if (p.backL) arm('L');
  if (p.backR) arm('R');
  const body = c => { c.moveTo(sx - bw * .8, sh); c.quadraticCurveTo(sx, sh - 38, sx + bw * .8, sh); c.bezierCurveTo(sx + bw * 1.28, sh + S.bh * .3, bb * 1.12, hip - S.bh * .2, bb, hip + 32); c.quadraticCurveTo(0, hip + 54, -bb, hip + 32); c.bezierCurveTo(-bb * 1.12, hip - S.bh * .2, sx - bw * 1.28, sh + S.bh * .3, sx - bw * .8, sh); c.closePath(); };
  blob(c, body, striped ? '#f3ead8' : S.coat, 13);
  c.save(); c.beginPath(); body(c); c.clip();
  if (striped) { c.fillStyle = '#2f3f6b'; for (let y = sh - 30; y < hip + 60; y += 42) c.fillRect(-300, y, 600, 19); }
  if (S.pin) { c.strokeStyle = 'rgba(235,235,255,.28)'; c.lineWidth = 4; for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(sx + i * 27, sh - 50); c.lineTo(i * 27, hip + 80); c.stroke(); } }
  if (S.vest && !p.back) blob(c, c => { c.moveTo(sx - bw * .42, sh - 40); c.lineTo(-bb * .4, hip + 70); c.lineTo(bb * .4, hip + 70); c.lineTo(sx + bw * .42, sh - 40); c.closePath(); }, S.vest, 8);
  c.fillStyle = shade(c, -bw * 1.3, bw * 1.3, .42); c.fillRect(-400, sh - 100, 800, S.bh + 300);
  if (p.back) line(c, 6, 'rgba(42,21,38,.5)', c => { c.moveTo(sx, sh); c.lineTo(0, hip + 60); });
  c.restore();
  if (!p.back) {
    if (S.lapel) {
      blob(c, c => { c.moveTo(sx - bw * .32, sh - 20); c.lineTo(sx + bw * .32, sh - 20); c.lineTo(sx * .5, sh + S.bh * .5); c.closePath(); }, S.shirt || '#fff6e2', 7);
      if (S.tie === 'tie') blob(c, c => { c.moveTo(sx - 11, sh + 4); c.lineTo(sx + 11, sh + 4); c.lineTo(sx + 16, sh + S.bh * .32); c.lineTo(sx, sh + S.bh * .43); c.lineTo(sx - 16, sh + S.bh * .32); c.closePath(); }, S.tieCol, 6);
      for (const s of [-1, 1]) blob(c, c => { c.moveTo(sx + s * bw * .36, sh - 24); c.lineTo(sx + s * bw * .78, sh + 34); c.lineTo(sx + s * bw * .5, sh + 58); c.lineTo(sx * .5, sh + S.bh * .58); c.closePath(); }, S.lapel, 8);
      for (const y of [.7, .86]) blob(c, c => c.arc(sx * .3, sh + S.bh * y, 9, 0, 7), S.button || '#e2c08a', 5);
    }
    if (S.uniform) {
      line(c, 7, INK, c => { c.moveTo(sx, sh); c.lineTo(0, hip + 48); });
      for (let i = 0; i < 5; i++) blob(c, c => c.arc(sx * (1 - i * .2) + 20, sh + 34 + i * S.bh * .2, 9, 0, 7), '#e8edf5', 5);
      blob(c, c => c.rect(-bb * 1.02, hip - 34, bb * 2.04, 32), '#241c26', 8); blob(c, c => c.roundRect(-22, hip - 40, 44, 44, 6), '#dfe5ee', 7);
    }
    if (S.flower) { for (const [x, y] of [[-9, 0], [9, 0], [0, -10], [0, 9]]) blob(c, c => c.arc(sx + bw * .56 + x, sh + 70 + y, 11, 0, 7), S.flower, 5); }
  }
  if (S.cape) { const f = p.flap || 0; blob(c, c => { c.moveTo(sx - 58, sh - 16); c.quadraticCurveTo(sx - bw * 1.6, sh + 20, -bw * 1.62 - f, hip - 70 - f * .4); c.quadraticCurveTo(-bw * .9, hip - 34, sx - 26, sh + 74); c.lineTo(sx + 26, sh + 74); c.quadraticCurveTo(bw * .9, hip - 34, bw * 1.62 + f * .4, hip - 70); c.quadraticCurveTo(sx + bw * 1.6, sh + 20, sx + 58, sh - 16); c.closePath(); }, S.cape, 12); blob(c, c => c.arc(sx, sh + 26, 11, 0, 7), '#e8edf5', 5); }
  // head
  c.save(); c.translate(sx + lx * .1, sh - 2); c.rotate(p.tilt || 0); const sq = 1 + (p.sq || 0); c.scale(1 / sq, sq);
  blob(c, c => c.roundRect(-hw * .36, -36, hw * .72, 48, 12), S.skin, 9);
  const top = -hh, SH = {
    round: c => { c.moveTo(-hw, -hh * .5); c.bezierCurveTo(-hw, -hh * 1.08, hw, -hh * 1.08, hw, -hh * .5); c.bezierCurveTo(hw * 1.02, hh * .1, -hw * 1.02, hh * .1, -hw, -hh * .5); c.closePath(); },
    square: c => { c.moveTo(-hw * .9, top + 10); c.quadraticCurveTo(0, top - 16, hw * .9, top + 10); c.lineTo(hw * 1.02, -hh * .32); c.quadraticCurveTo(hw * .98, 6, hw * .5, 10); c.lineTo(-hw * .5, 10); c.quadraticCurveTo(-hw * .98, 6, -hw * 1.02, -hh * .32); c.closePath(); },
    long: c => { c.moveTo(-hw * .94, top + 10); c.quadraticCurveTo(0, top - 20, hw * .94, top + 10); c.lineTo(hw, -hh * .42); c.quadraticCurveTo(hw * .8, 12, 0, 14); c.quadraticCurveTo(-hw * .8, 12, -hw, -hh * .42); c.closePath(); },
    egg: c => { c.moveTo(0, top - 6); c.bezierCurveTo(hw * 1.2, top, hw * 1.12, -hh * .12, 0, 12); c.bezierCurveTo(-hw * 1.12, -hh * .12, -hw * 1.2, top, 0, top - 6); c.closePath(); },
  }[S.shape];
  if (S.locks) blob(c, c => { c.moveTo(-hw * 1.04, -hh * .9); c.bezierCurveTo(-hw * 1.6, -hh * .3, -hw * 1.3, 40, -hw * .8, 34); c.lineTo(hw * .8, 34); c.bezierCurveTo(hw * 1.3, 40, hw * 1.6, -hh * .3, hw * 1.04, -hh * .9); c.closePath(); }, S.hair, 11);
  for (const s of [-1, 1]) blob(c, c => c.ellipse(s * hw * 1.02 + l * .3, -hh * .5, 22, 30, 0, 0, 7), S.skin, 10);
  if (p.hatY > 8 && 'square long'.includes(S.shape)) blob(c, c => { c.moveTo(-hw * .92, top + 24); c.bezierCurveTo(-hw * .9, top - hw * .62, hw * .9, top - hw * .62, hw * .92, top + 24); }, S.hair, 12); // hair under the hat
  blob(c, SH, S.skin, 13);
  c.save(); c.beginPath(); SH(c); c.clip();
  if (p.back) { c.fillStyle = S.hair; c.fillRect(-hw * 1.2, top - 40, hw * 2.4, hh * (S.hat === 'bald' ? .0 : .82)); if (S.hat === 'bald') c.fillRect(-hw * 1.2, -hh * .62, hw * 2.4, hh * .4); }
  else {
    c.fillStyle = 'rgba(235,80,70,.26)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(l + s * hw * .64, -hh * .36, hw * .22, hw * .16, 0, 0, 7); c.fill(); }
    if (S.beard === 'stubble') { c.fillStyle = 'rgba(70,45,50,.30)'; c.beginPath(); c.ellipse(l * .6, -4, hw * .86, hh * .30, 0, 0, 7); c.fill(); }
    if (S.hat !== 'bald') { c.fillStyle = S.hair; c.fillRect(-hw * 1.2, top - 30, hw * .32, hh * .58); c.fillRect(hw * .88, top - 30, hw * .32, hh * .58); }
  }
  c.fillStyle = shade(c, -hw, hw * 1.1, .3); c.fillRect(-hw * 1.3, top - 40, hw * 2.6, hh + 80); c.restore();
  if (!p.back) {
    if (S.beard === 'chops') for (const s of [-1, 1]) blob(c, c => { c.moveTo(s * hw * 1.04, -hh * .66); c.quadraticCurveTo(s * hw * 1.4, -hh * .3, s * hw * 1.12, 6); c.quadraticCurveTo(s * hw * .74, 12, s * hw * .62, -hh * .16); c.quadraticCurveTo(s * hw * .84, -hh * .34, s * hw * .86, -hh * .66); c.closePath(); }, S.hair, 9);
    const ey = -hh * .6, ex = hw * .4, es = S.eye || 1, E = p.eyes || {};
    eye(c, l - ex, ey, { ...E, wink: p.winkL }, es, S.skin); eye(c, l + ex, ey, { ...E, wink: p.winkR }, es, S.skin);
    if (S.glasses) { for (const s of [-1, 1]) line(c, 8, '#3a2f3a', c => c.arc(l + s * ex, ey, 38 * es, 0, 7)); line(c, 8, '#3a2f3a', c => { c.moveTo(l - ex + 38 * es, ey - 4); c.lineTo(l + ex - 38 * es, ey - 4); }); }
    if (S.monocle) { line(c, 8, '#e2a52b', c => c.arc(l + ex, ey, 38 * es, 0, 7)); line(c, 4, '#e2a52b', c => { c.moveTo(l + ex + 34, ey + 18); c.quadraticCurveTo(l + ex + 60, ey + 100, hw * .7, 20); }); }
    const br = p.brow || 0, wor = p.worry || 0, bt = S.browW || 15;
    for (const s of [-1, 1]) line(c, bt, S.browCol || S.hair, c => { c.moveTo(l + s * (ex - 24), ey - 44 * es - br * 14 - wor * 14); c.lineTo(l + s * (ex + 30), ey - 44 * es - br * 14 + wor * 10 + (S.cross ? -14 : 0)); });
    const my = -hh * .19;
    if (S.beard === 'full') blob(c, c => { c.moveTo(-hw * 1.0, -hh * .5); c.quadraticCurveTo(-hw * 1.05, 40, 0, 66); c.quadraticCurveTo(hw * 1.05, 40, hw * 1.0, -hh * .5); c.quadraticCurveTo(hw * .6, -hh * .3, 0, -hh * .32); c.quadraticCurveTo(-hw * .6, -hh * .3, -hw * 1.0, -hh * .5); c.closePath(); }, S.hair, 10);
    mouth(c, l, my, p, hw * .42);
    if (S.beard === 'goatee') blob(c, c => { c.moveTo(l - 24, my + 34 + (p.mouth || 0) * 40); c.quadraticCurveTo(l, my + 28 + (p.mouth || 0) * 40, l + 24, my + 34 + (p.mouth || 0) * 40); c.lineTo(l * .6, 70); c.closePath(); }, S.hair, 8);
    const tc = S.tacheCol || S.hair, ty = my - 24;
    if (S.tache === 'thin') { c.fillStyle = tc; c.beginPath(); c.moveTo(l, ty); c.quadraticCurveTo(l - 40, ty - 4, l - 66, ty + 24); c.quadraticCurveTo(l - 30, ty + 14, l, ty + 14); c.quadraticCurveTo(l + 30, ty + 14, l + 66, ty + 24); c.quadraticCurveTo(l + 40, ty - 4, l, ty); c.fill(); }
    if (S.tache === 'handlebar') for (const s of [-1, 1]) line(c, 15, tc, c => { c.moveTo(l + s * 4, ty + 6); c.bezierCurveTo(l + s * 40, ty + 26, l + s * 74, ty + 18, l + s * 82, ty - 10); c.bezierCurveTo(l + s * 84, ty - 28, l + s * 62, ty - 30, l + s * 62, ty - 14); });
    if (S.tache === 'thick') blob(c, c => { c.moveTo(l, ty - 10); c.bezierCurveTo(l - 40, ty - 22, l - 80, ty, l - 82, ty + 30); c.bezierCurveTo(l - 50, ty + 22, l - 30, ty + 26, l, ty + 14); c.bezierCurveTo(l + 30, ty + 26, l + 50, ty + 22, l + 82, ty + 30); c.bezierCurveTo(l + 80, ty, l + 40, ty - 22, l, ty - 10); c.closePath(); }, tc, 8);
    const ny = -hh * .4, nc = S.noseCol || '#e49a7c';
    if (S.nose === 'long') blob(c, c => { c.moveTo(l * 1.3 - 10, ny - 34); c.quadraticCurveTo(l * 1.6 + 44, ny + 22, l * 1.4 + 26, ny + 34); c.quadraticCurveTo(l * 1.3 - 6, ny + 40, l * 1.3 - 18, ny + 18); }, nc, 8);
    else { const k = S.nose === 'big' ? 1.35 : 1; blob(c, c => c.ellipse(l * 1.35, ny, 27 * k, 21 * k, 0, 0, 7), nc, 8); }
    if (S.scar) { line(c, 6, '#a5443f', c => { c.moveTo(l - hw * .82, -hh * .42); c.lineTo(l - hw * .5, -hh * .2); }); for (const t of [.2, .5, .8]) line(c, 5, '#a5443f', c => { const x = l - hw * (.82 - .32 * t), y = -hh * (.42 - .22 * t); c.moveTo(x - 7, y + 9); c.lineTo(x + 8, y - 9); }); }
  }
  hat(c, S, p, hw, hh);
  if (p.sweat) sweat(c, l - hw * .8, -hh * .86, p.sweat, p.time);
  c.restore();
  if (S.tie === 'bow' && !p.back) for (const s of [-1, 1]) blob(c, c => { c.moveTo(sx, sh + 10); c.lineTo(sx + s * 46, sh - 14); c.lineTo(sx + s * 46, sh + 36); c.closePath(); }, S.tieCol, 7);
  if (S.tie === 'scarf') { blob(c, c => c.roundRect(sx - hw * .74, sh - 26, hw * 1.48, 48, 24), S.tieCol, 9); if (!p.back) blob(c, c => { c.moveTo(sx - 14, sh + 14); c.lineTo(sx + 34, sh + 12); c.lineTo(sx + 26, sh + 86); c.closePath(); }, S.tieCol, 8); }
  if (p.front) p.front(c, { sh, hip });
  if (!p.backL) arm('L');
  if (!p.backR) arm('R');
}
function hat(c, S, p, hw, hh) {
  const col = S.hatCol, k = hw / 110;
  c.save(); c.translate(p.hatX || 0, -hh + 34 - (p.hatY || 0)); c.rotate((p.hatR || 0) - .02);
  if (S.hat === 'top') {
    blob(c, c => { c.moveTo(-hw * .86, 0); c.lineTo(-hw * .92, -176); c.quadraticCurveTo(0, -200, hw * .92, -176); c.lineTo(hw * .86, 0); c.closePath(); }, col, 12);
    blob(c, c => { c.moveTo(-hw * .87, -38); c.quadraticCurveTo(0, -20, hw * .87, -38); c.lineTo(hw * .86, 0); c.lineTo(-hw * .86, 0); c.closePath(); }, S.band, 8);
    blob(c, c => c.ellipse(0, 2, hw * 1.42, 22, 0, 0, 7), col, 11);
  } else if (S.hat === 'boater') {
    blob(c, c => { c.moveTo(-hw * .84, 0); c.lineTo(-hw * .84, -80); c.quadraticCurveTo(0, -96, hw * .84, -80); c.lineTo(hw * .84, 0); c.closePath(); }, col, 11);
    blob(c, c => { c.moveTo(-hw * .84, -40); c.quadraticCurveTo(0, -26, hw * .84, -40); c.lineTo(hw * .84, 0); c.lineTo(-hw * .84, 0); c.closePath(); }, S.band, 7);
    blob(c, c => c.ellipse(0, 2, hw * 1.5, 20, 0, 0, 7), col, 11);
    line(c, 3, 'rgba(120,80,20,.4)', c => { for (let i = -3; i < 4; i++) { c.moveTo(i * hw * .22, -84); c.lineTo(i * hw * .22, -46); } });
  } else if (S.hat === 'cap') {
    blob(c, c => { c.moveTo(-hw * 1.1, 6); c.bezierCurveTo(-hw * 1.3, -90, -hw * .3, -120, hw * .4, -96); c.bezierCurveTo(hw * 1.2, -80, hw * 1.3, -20, hw * 1.06, 8); c.quadraticCurveTo(0, -16, -hw * 1.1, 6); c.closePath(); }, col, 12);
    if (!p.back) blob(c, c => { c.moveTo(-hw * .96, 0); c.quadraticCurveTo(0, -30, hw * .98, 2); c.quadraticCurveTo(0, 40, -hw * .96, 0); c.closePath(); }, S.band || col, 10);
  } else if (S.hat === 'beret') {
    blob(c, c => { c.moveTo(-hw * .98, 4); c.bezierCurveTo(-hw * 1.5, -40, -hw * .9, -112, 0, -96); c.bezierCurveTo(hw * 1.1, -100, hw * 1.7, -30, hw * .98, 8); c.quadraticCurveTo(0, -14, -hw * .98, 4); c.closePath(); }, col, 12);
    line(c, 13, INK, c => { c.moveTo(6, -98); c.lineTo(14, -122); });
  } else if (S.hat === 'kepi') {
    blob(c, c => { c.moveTo(-hw * .98, 0); c.lineTo(-hw * .86, -112); c.quadraticCurveTo(0, -140, hw * .86, -112); c.lineTo(hw * .98, 0); c.closePath(); }, col, 12);
    line(c, 13, S.trim || '#d8352a', c => { c.moveTo(-hw * .84, -104); c.quadraticCurveTo(0, -130, hw * .84, -104); });
    line(c, 11, '#e8edf5', c => { c.moveTo(-hw * .92, -28); c.quadraticCurveTo(0, -12, hw * .92, -28); });
    if (!p.back) {
      blob(c, c => c.arc(0, -68, 19, 0, 7), '#e8edf5', 7);
      blob(c, c => { c.moveTo(-hw * .98, -6); c.quadraticCurveTo(0, 16, hw * .98, -6); c.quadraticCurveTo(hw * .8, 40, 0, 44); c.quadraticCurveTo(-hw * .8, 40, -hw * .98, -6); c.closePath(); }, '#1d1720', 9);
    }
  } else if (S.hat === 'fedora') {
    c.translate(0, 246); c.scale(k, 1);
    blob(c, c => { c.moveTo(-100, -262); c.quadraticCurveTo(-104, -392, -54, -396); c.quadraticCurveTo(0, -366, 48, -398); c.quadraticCurveTo(104, -388, 102, -262); c.closePath(); }, col, 12);
    blob(c, c => { c.moveTo(-102, -304); c.quadraticCurveTo(0, -276, 103, -304); c.lineTo(102, -256); c.quadraticCurveTo(0, -236, -101, -256); c.closePath(); }, S.band, 8);
    blob(c, c => { c.moveTo(-168, -262); c.quadraticCurveTo(0, -280, 168, -268); c.quadraticCurveTo(186, -240, 142, -236); c.quadraticCurveTo(0, -206, -142, -232); c.quadraticCurveTo(-186, -238, -168, -262); c.closePath(); }, col, 12);
  } else if (S.hat === 'hard') {
    blob(c, c => { c.moveTo(-hw * 1.02, 0); c.bezierCurveTo(-hw * 1.12, -150, hw * 1.12, -150, hw * 1.02, 0); c.closePath(); }, col, 12);
    line(c, 16, S.band, c => { c.moveTo(-hw * .34, -96); c.quadraticCurveTo(-hw * .42, -50, -hw * .4, -12); c.moveTo(hw * .34, -96); c.quadraticCurveTo(hw * .42, -50, hw * .4, -12); });
    blob(c, c => { c.moveTo(-hw * 1.24, -4); c.quadraticCurveTo(0, -34, hw * 1.24, -4); c.quadraticCurveTo(hw * 1.2, 24, hw * .9, 18); c.quadraticCurveTo(0, 0, -hw * .9, 18); c.quadraticCurveTo(-hw * 1.2, 24, -hw * 1.24, -4); c.closePath(); }, col, 11);
  } else if (S.hat === 'mop' || S.hat === 'bun') {
    if (S.hat === 'bun') blob(c, c => c.ellipse(0, -84, hw * .4, hw * .34, 0, 0, 7), S.hair, 11);
    blob(c, c => { c.moveTo(-hw * 1.06, 62); c.bezierCurveTo(-hw * 1.25, -84, hw * 1.25, -84, hw * 1.06, 62); c.quadraticCurveTo(hw * .84, 40, hw * .7, 12); c.quadraticCurveTo(hw * .2, 34, -hw * .3, 4); c.quadraticCurveTo(-hw * .8, 14, -hw * 1.06, 62); c.closePath(); }, S.hair, 11);
  } else if (S.hat === 'bald') {
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-hw * .4, 6, hw * .2, 12, -.4, 0, 7); c.fill();
  }
  c.restore();
}

// a Paris pigeon, about 300 tall. Pose: bob, look (-1..1), flap (0..1 wings out), eyes, beak (0..1 open)
export function pigeon(c, p = {}) {
  const b = p.bob || 0, l = (p.look || 0) * 22, f = p.flap || 0;
  for (const x of [-26, 26]) { line(c, 13, INK, c => { c.moveTo(x, -50); c.lineTo(x, 0); }); line(c, 13, INK, c => { c.moveTo(x - 18, 0); c.lineTo(x + 20, 0); }); line(c, 5, '#f08a5c', c => { c.moveTo(x, -50); c.lineTo(x, -1); c.moveTo(x - 16, 0); c.lineTo(x + 18, 0); }); }
  c.save(); c.translate(0, b);
  blob(c, c => { c.moveTo(-70, -80); c.lineTo(-150, -50 - f * 30); c.lineTo(-142, -84 - f * 30); c.lineTo(-80, -130); c.closePath(); }, '#5d6b86', 9);
  blob(c, c => { c.moveTo(-88, -110); c.bezierCurveTo(-96, -30, 84, -20, 88, -120); c.bezierCurveTo(90, -190, 50, -220, 0, -220); c.bezierCurveTo(-60, -220, -86, -180, -88, -110); c.closePath(); }, '#8f9db6', 11);
  for (const s of [-1, 1]) { c.save(); c.translate(s * 74, -160); c.rotate(-s * f * 1.9); blob(c, c => { c.moveTo(0, -16); c.bezierCurveTo(s * 34, 10, s * 26, 80, -s * 8, 100); c.bezierCurveTo(-s * 34, 70, -s * 30, 10, 0, -16); c.closePath(); }, '#72819d', 9); line(c, 8, '#3f4a63', c => { c.moveTo(-s * 14, 58); c.lineTo(s * 20, 48); }); c.restore(); }
  c.translate(l * .4, 0);
  blob(c, c => { c.moveTo(-52, -196); c.bezierCurveTo(-58, -160, 58, -160, 52, -196); c.bezierCurveTo(50, -226, -50, -226, -52, -196); c.closePath(); }, '#5f9a86', 9);
  blob(c, c => c.ellipse(0, -254, 62, 58, 0, 0, 7), '#7f8dab', 11);
  const E = p.eyes || {}; eye(c, l - 26, -266, E, .82, '#7f8dab'); eye(c, l + 26, -266, E, .82, '#7f8dab');
  const o = (p.beak || 0) * 16;
  if (o > 1) blob(c, c => { c.moveTo(l * 1.4 - 13, -238); c.lineTo(l * 1.4 + 13, -238); c.lineTo(l * 1.5, -216 + o); c.closePath(); }, '#c9622f', 7);
  blob(c, c => { c.moveTo(l * 1.4 - 17, -242); c.quadraticCurveTo(l * 1.4, -256, l * 1.4 + 17, -242); c.lineTo(l * 1.5, -214); c.closePath(); }, '#f0a04a', 8);
  c.restore();
}

// a black cat that watches: only its eyes show in the dark
export function cat(c, p = {}) {
  const l = (p.look || 0) * 10, B = '#1d1626';
  line(c, 26, INK, c => { c.moveTo(60, -20); c.bezierCurveTo(170, -10, 150, -120 + (p.tail || 0) * 30, 190, -130 + (p.tail || 0) * 50); });
  blob(c, c => { c.moveTo(-80, 0); c.bezierCurveTo(-100, -120, -50, -190, 0, -190); c.bezierCurveTo(50, -190, 100, -120, 80, 0); c.closePath(); }, B, 9);
  blob(c, c => { c.moveTo(-78, -210); c.lineTo(-76, -318); c.lineTo(-30, -276); c.lineTo(30, -276); c.lineTo(76, -318); c.lineTo(78, -210); c.bezierCurveTo(76, -140, -76, -140, -78, -210); c.closePath(); }, B, 9);
  for (const s of [-1, 1]) {
    if (p.shut) { line(c, 8, '#ffd24a', c => { c.moveTo(s * 34 - 18, -222); c.lineTo(s * 34 + 18, -222); }); continue; }
    c.fillStyle = '#ffd24a'; c.beginPath(); c.ellipse(s * 34, -224, 23, 26, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(s * 34 + l, -224, 7, 21, 0, 0, 7); c.fill();
  }
  c.fillStyle = '#e88aa0'; c.beginPath(); c.arc(l * .6, -190, 7, 0, 7); c.fill();
}
// the Statue of Liberty, about 1270 tall. Pose: look, tilt, brow, eyes, mood, say (words on her tablet), time
export function liberty(c, p = {}) {
  const l = (p.look || 0) * 24, G = '#8ccdb0', D = '#5ea78c', H = '#bfe8d5', f = Math.sin((p.time || 0) * 9) * 9;
  // raised arm and torch
  for (const [w, q] of [[118, INK], [92, G]]) line(c, w, q, c => { c.moveTo(-92, -590); c.quadraticCurveTo(-232, -740, -186, -950); });
  line(c, 9, D, c => { c.moveTo(-150, -690); c.quadraticCurveTo(-196, -760, -192, -850); });
  blob(c, c => { c.moveTo(-206, -930); c.lineTo(-166, -930); c.lineTo(-172, -1084); c.lineTo(-200, -1084); c.closePath(); }, D, 10);
  blob(c, c => { c.moveTo(-228, -1112); c.bezierCurveTo(-268, -1190, -204 + f, -1200, -186 + f, -1268); c.bezierCurveTo(-154 + f, -1200, -104, -1184, -144, -1112); c.closePath(); }, '#ffb02e', 11);
  c.fillStyle = '#ffe684'; c.beginPath(); c.moveTo(-210, -1114); c.quadraticCurveTo(-218, -1164, -186 + f * .5, -1210); c.quadraticCurveTo(-148, -1160, -162, -1114); c.fill();
  blob(c, c => c.roundRect(-246, -1120, 120, 34, 12), H, 11); blob(c, c => c.ellipse(-186, -972, 44, 38, 0, 0, 7), G, 11); line(c, 7, INK, c => { for (const y of [-986, -970, -954]) { c.moveTo(-172, y); c.lineTo(-146, y); } });
  // robe
  const robe = c => { c.moveTo(-112, -640); c.quadraticCurveTo(0, -694, 112, -640); c.bezierCurveTo(196, -470, 184, -210, 236, 0); c.lineTo(-216, 0); c.bezierCurveTo(-176, -220, -196, -460, -112, -640); c.closePath(); };
  blob(c, robe, G, 14); c.save(); c.beginPath(); robe(c); c.clip(); c.fillStyle = shade(c, -210, 230, .34); c.fillRect(-300, -720, 640, 730);
  for (const [a, b, m] of [[-150, -170, -20], [-96, -92, 14], [-30, -14, -10], [40, 66, 18], [110, 150, -8]]) line(c, 11, D, c => { c.moveTo(a * .6, -400); c.quadraticCurveTo((a + b) / 2 + m, -200, b, 20); });
  for (const [w, q] of [[104, INK], [80, H]]) line(c, w, q, c => { c.moveTo(-150, -640); c.quadraticCurveTo(0, -470, 210, -330); }); line(c, 8, D, c => { c.moveTo(-122, -640); c.quadraticCurveTo(10, -480, 200, -354); c.moveTo(-150, -606); c.quadraticCurveTo(-10, -448, 190, -314); }); c.restore();
  // tablet in the other arm
  for (const [w, q] of [[92, INK], [66, G]]) line(c, w, q, c => { c.moveTo(104, -596); c.quadraticCurveTo(200, -520, 236, -380); });
  c.save(); c.translate(236, -486); c.rotate(.09); blob(c, c => c.roundRect(-122, -170, 248, 310, 10), H, 13); c.strokeStyle = D; c.lineWidth = 7; c.strokeRect(-102, -150, 208, 270);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; const T = p.say || ['JULY', 'IV']; T.forEach((s, i) => { c.font = `${p.say ? 124 : 80}px Cap`; c.fillText(s, 2, -14 + (i - (T.length - 1) / 2) * 96 + 6, 190); }); c.restore();
  blob(c, c => c.ellipse(196, -334, 46, 30, -.2, 0, 7), G, 10); line(c, 7, INK, c => { for (const x of [178, 196, 214]) { c.moveTo(x, -350); c.lineTo(x + 3, -328); } });
  // head
  c.save(); c.translate(0, -646); c.rotate(p.tilt || 0);
  blob(c, c => c.roundRect(-38, -44, 76, 58, 12), D, 10); blob(c, c => { c.moveTo(-124, -60); c.bezierCurveTo(-170, -250, -80, -300, 0, -300); c.bezierCurveTo(80, -300, 170, -250, 124, -60); c.closePath(); }, D, 12);
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (.1 + .8 * i / 6), x = Math.cos(a), y = Math.sin(a); blob(c, c => { c.moveTo(x * 116 - y * 19, -206 + y * 84 + x * 19); c.lineTo(x * 262, -206 + y * 236); c.lineTo(x * 116 + y * 19, -206 + y * 84 - x * 19); c.closePath(); }, H, 10); }
  const hd = c => { c.moveTo(-104, -236); c.lineTo(104, -236); c.quadraticCurveTo(122, -20, 0, -4); c.quadraticCurveTo(-122, -20, -104, -236); c.closePath(); };
  blob(c, hd, G, 13); c.save(); c.beginPath(); hd(c); c.clip(); c.fillStyle = shade(c, -110, 120, .26); c.fillRect(-150, -300, 300, 320); c.restore();
  blob(c, c => { c.moveTo(-134, -246); c.quadraticCurveTo(0, -292, 134, -246); c.lineTo(128, -196); c.quadraticCurveTo(0, -238, -128, -196); c.closePath(); }, H, 11); for (let i = -3; i < 4; i++) { c.fillStyle = INK; c.fillRect(i * 32 - 7, -244 - (9 - i * i) * 1.6, 14, 20); }
  const E = p.eyes || {}, br = p.brow || 0; eye(c, l - 42, -138, E, 1, G); eye(c, l + 42, -138, E, 1, G);
  line(c, 14, '#3f7f68', c => { c.moveTo(l - 72, -182 + br * 6); c.lineTo(l - 20, -178 + br * 10); c.moveTo(l + 18, -184 - br * 16); c.lineTo(l + 72, -190 - br * 20); });
  blob(c, c => { c.moveTo(l * 1.3 - 8, -118); c.quadraticCurveTo(l * 1.5 + 26, -86, l * 1.4 + 14, -78); c.quadraticCurveTo(l * 1.4 - 6, -74, l * 1.3 - 14, -86); }, H, 8);
  mouth(c, l * 1.1, -46, { mood: 'flat', ...p }, 34); c.restore();
}
// a big gloved palm asking for money; it enters from the right. curl 0..1 beckons with the fingers
export function palm(c, p = {}) {
  const k = p.curl || 0, G = '#f7f0e0';
  c.save(); c.translate(p.x || 0, p.y || 0); c.rotate(p.rot || 0);
  blob(c, c => { c.moveTo(250, -96); c.lineTo(760, -150); c.lineTo(760, 150); c.lineTo(250, 92); c.closePath(); }, '#6d2c5e', 15);
  blob(c, c => c.roundRect(196, -112, 78, 216, 18), '#fff6e2', 14); blob(c, c => c.arc(236, 62, 13, 0, 7), '#e2a52b', 8);
  const finger = (x, y, len, a, w) => { // two bones, bending up as the hand beckons
    const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len, b = a + k * 1.5, x2 = x1 + Math.cos(b) * len * .85, y2 = y1 + Math.sin(b) * len * .85;
    for (const [W, q] of [[w + 28, INK], [w, G]]) line(c, W, q, c => { c.moveTo(x, y); c.lineTo(x1, y1); c.lineTo(x2, y2); });
  };
  finger(-96, -44, 92, Math.PI + .16 + k * .5, 54); finger(-112, -8, 104, Math.PI + .04 + k * .5, 56);
  blob(c, c => { c.moveTo(210, -84); c.bezierCurveTo(80, -100, -60, -96, -118, -58); c.bezierCurveTo(-168, -20, -160, 62, -100, 84); c.bezierCurveTo(-10, 112, 120, 98, 210, 84); c.closePath(); }, G, 15);
  finger(-108, 30, 108, Math.PI - .06 + k * .5, 58); finger(-84, 60, 92, Math.PI - .18 + k * .5, 54);
  c.fillStyle = G; c.beginPath(); c.ellipse(-62, 34, 62, 40, .1, 0, 7); c.fill();
  for (const [W, q] of [[84, INK], [56, G]]) line(c, W, q, c => { c.moveTo(96, -58); c.quadraticCurveTo(38, -132 - k * 16, -34 + k * 20, -146 + k * 12); });
  c.fillStyle = G; c.beginPath(); c.ellipse(96, -42, 46, 40, 0, 0, 7); c.fill();
  line(c, 9, 'rgba(42,21,38,.5)', c => { c.moveTo(150, -30); c.quadraticCurveTo(70, 26, -30, 12); c.moveTo(140, 34); c.quadraticCurveTo(70, 58, -10, 50); });
  c.restore();
}

const cop = { skin: '#efc09a', hw: 104, hh: 206, shape: 'square', bw: 110, bb: 112, bh: 260, leg: 290, coat: '#2b3a6b', uniform: true, cape: '#212c54', trousers: '#2b3a6b', hat: 'kepi', hatCol: '#2b3a6b', hair: '#2c2230', tache: 'thick', nose: 'button', hand: '#f7f2e6' };
export const CAST = {
  tall: { skin: '#f3cba6', hw: 84, hh: 250, shape: 'long', bw: 92, bb: 98, bh: 300, leg: 330, limb: 40, coat: '#2f4a75', lapel: '#22365a', tie: 'tie', tieCol: '#c9483a', trousers: '#28324a', hat: 'top', hatCol: '#322c38', band: '#a83b33', hair: '#4a3a35', tache: 'thin', beard: 'goatee', nose: 'long' },
  specs: { skin: '#e9b48e', hw: 120, hh: 200, shape: 'round', bw: 128, bb: 142, bh: 230, leg: 200, coat: '#96613a', lapel: '#744827', shirt: '#f3e3c3', tie: 'scarf', tieCol: '#e08a35', trousers: '#4a4038', hat: 'cap', hatCol: '#6d7a52', band: '#566240', hair: '#6a4a30', glasses: true, nose: 'button', eye: .95 },
  dandy: { skin: '#f7d2b2', hw: 98, hh: 220, shape: 'egg', bw: 98, bb: 96, bh: 270, leg: 310, coat: '#eadfc6', lapel: '#d0bf9a', shirt: '#ffffff', tie: 'bow', tieCol: '#d8352a', trousers: '#d9c9a6', hat: 'boater', hatCol: '#ebd28c', band: '#2f5f8a', hair: '#b97b26', tache: 'handlebar', tacheCol: '#b97b26', nose: 'button' },
  old: { skin: '#f1c3a5', hw: 108, hh: 214, shape: 'square', bw: 112, bb: 124, bh: 250, leg: 260, coat: '#737888', lapel: '#585d6c', shirt: '#f4ead8', tie: 'tie', tieCol: '#3f7a6a', vest: '#8d3b46', trousers: '#4b4e5a', hat: 'bald', hair: '#ece7df', beard: 'chops', monocle: true, nose: 'big' },
  sailor: { skin: '#dfa47c', hw: 116, hh: 196, shape: 'square', bw: 134, bb: 126, bh: 260, leg: 250, limb: 52, coat: 'sailor', trousers: '#2b3550', hat: 'beret', hatCol: '#33406b', tie: 'scarf', tieCol: '#d8352a', hair: '#3a2a28', beard: 'stubble', nose: 'button' },
  cop, copTall: { ...cop, hw: 92, hh: 236, shape: 'long', bw: 98, bb: 98, bh: 290, leg: 330, tache: 'handlebar', tacheCol: '#8a4a22', hair: '#8a4a22', nose: 'long' },
  copShort: { ...cop, hw: 122, hh: 190, shape: 'round', bw: 132, bb: 146, bh: 220, leg: 200, hair: '#d9a441', tache: 'thick' },
  capone: { skin: '#e8b38d', hw: 138, hh: 214, shape: 'round', bw: 166, bb: 158, bh: 290, leg: 250, limb: 58, coat: '#55617a', pin: true, lapel: '#3d475c', shirt: '#f7f2e6', tie: 'tie', tieCol: '#c22f2f', flower: '#ff6a4d', trousers: '#3d475c', hat: 'fedora', hatCol: '#f1e8d6', band: '#2b2730', hair: '#2a1c1c', browW: 22, cross: true, scar: true, nose: 'big', eye: .95 },
  // 1978: a canal crew
  gaffer: { skin: '#efae8a', hw: 122, hh: 200, shape: 'round', bw: 140, bb: 156, bh: 240, leg: 200, limb: 54, coat: '#2f3b57', vest: '#ff7a2e', trousers: '#4b4438', shoe: '#3d5a3a', hat: 'hard', hatCol: '#ffd23e', band: '#e0a51c', hair: '#a5501f', tache: 'thick', nose: 'big' },
  lanky: { skin: '#f4cda8', hw: 84, hh: 236, shape: 'long', bw: 88, bb: 90, bh: 290, leg: 330, limb: 38, coat: '#4f7a5a', lapel: '#3c6046', shirt: '#f3e3c3', tie: 'scarf', tieCol: '#d8352a', trousers: '#3c4258', shoe: '#3d5a3a', hat: 'cap', hatCol: '#8a6a4a', band: '#6d5238', hair: '#3a2a28', beard: 'stubble', nose: 'long' },
  lad: { skin: '#c98d62', hw: 104, hh: 196, shape: 'egg', bw: 100, bb: 98, bh: 230, leg: 260, limb: 44, coat: '#c8433a', vest: '#ff9a3c', trousers: '#46587a', shoe: '#3d5a3a', hat: 'hard', hatCol: '#f4f0e4', band: '#c9c2b0', hair: '#2a1c1c', nose: 'button', noseCol: '#b0714a' },
  // London, 1952
  albert: { skin: '#f0bd97', hw: 116, hh: 204, shape: 'square', bw: 122, bb: 128, bh: 250, leg: 230, limb: 50, coat: '#34406b', lapel: '#273156', shirt: '#f4ead8', tie: 'tie', tieCol: '#1f2742', trousers: '#2b3048', hat: 'kepi', trim: '#1f2742', hatCol: '#2c365c', band: '#e2a52b', hair: '#7a4a2a', tache: 'thin', tacheCol: '#7a4a2a', nose: 'big' },
  clippie: { skin: '#f3c9a6', hw: 86, hh: 230, shape: 'long', bw: 88, bb: 90, bh: 280, leg: 320, limb: 38, coat: '#34406b', lapel: '#273156', shirt: '#f4ead8', tie: 'tie', tieCol: '#1f2742', trousers: '#2b3048', hat: 'kepi', trim: '#1f2742', hatCol: '#2c365c', band: '#e2a52b', hair: '#2a1c1c', nose: 'long' },
  wife: { skin: '#f3c6a4', hw: 106, hh: 200, shape: 'round', bw: 92, bb: 128, bh: 240, leg: 220, limb: 42, coat: '#d84a6a', lapel: '#b03350', tie: 'scarf', tieCol: '#ffd24a', trousers: '#5a3a5a', shoe: '#7a1f33', hat: 'bun', hair: '#b5602c', nose: 'button' },
  // today: people with ordinary problems
  mia: { skin: '#b97a50', hw: 108, hh: 204, shape: 'round', bw: 92, bb: 118, bh: 240, leg: 240, limb: 42, coat: '#ffc83a', trousers: '#35507a', shoe: '#d8352a', hat: 'bun', hair: '#2c1a24', nose: 'button', noseCol: '#a0623c' },
  joe: { skin: '#f3c6a0', hw: 100, hh: 214, shape: 'square', bw: 104, bb: 98, bh: 260, leg: 290, limb: 44, coat: '#3f8f8a', trousers: '#3a3350', shoe: '#f1e8d6', hat: 'mop', hair: '#c96a2a', nose: 'long', tacheCol: '#c96a2a' },
  vest: { skin: '#f3c6a0', hw: 100, hh: 214, shape: 'square', bw: 104, bb: 98, bh: 260, leg: 290, limb: 44, coat: '#fbf6ea', sleeve: '#f3c6a0', trousers: '#8fc0e0', shoe: '#f1e8d6', hat: 'mop', hair: '#c96a2a', nose: 'long' },
  strong: { skin: '#d99a70', hw: 92, hh: 190, shape: 'square', bw: 190, bb: 104, bh: 300, leg: 250, limb: 74, coat: '#e0402e', sleeve: '#d99a70', trousers: '#35507a', shoe: '#2b1c22', hat: 'bald', hair: '#33202f', tache: 'handlebar', nose: 'big' },
  gran: { skin: '#f3cdb0', hw: 112, hh: 190, shape: 'round', bw: 108, bb: 142, bh: 220, leg: 170, coat: '#a85c9a', trousers: '#6b5a7a', hat: 'bun', hair: '#efe9e2', glasses: true, nose: 'button', eye: .92 },
  chef: { skin: '#eeb08c', hw: 112, hh: 206, shape: 'egg', bw: 122, bb: 136, bh: 250, leg: 220, coat: '#fbf5e8', trousers: '#4a4a5a', hat: 'mop', hair: '#33202f', tache: 'handlebar', tacheCol: '#33202f', tie: 'scarf', tieCol: '#d8352a', nose: 'big' },
};
export const cast = name => (c, p) => person(c, CAST[name], p);
