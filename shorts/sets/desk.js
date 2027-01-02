// Victor Lustig's desk at night: where the fake government papers are made.
import * as T from 'three';
import { BOX, ball, box, cv, cyl, floor, group, inst, lathe, panel, reseed, rnd, rr, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { aged, fit, miniTower, put } from '../engine/print.js';
import { eiffel } from './parts.js';

export const letterhead = (o = {}) => cv(1000, 1340, (c, w, h) => { // the forged ministry letter
  aged(c, w, h, '#fbf1da', 700);
  const ink = '#26304f';
  c.fillStyle = '#2f56b0'; c.fillRect(60, 60, 34, 120); c.fillStyle = '#fffdf6'; c.fillRect(94, 60, 34, 120); c.fillStyle = '#d8352a'; c.fillRect(128, 60, 34, 120);
  put(c, 'RÉPUBLIQUE FRANÇAISE', 200, 84, 42, 'Head', ink, 720, 'left');
  put(c, 'MINISTRY OF', 200, 134, 40, 'Body', ink, 720, 'left'); put(c, 'POSTS & TELEGRAPHS', 200, 176, 40, 'Body', ink, 720, 'left');
  c.fillStyle = ink; c.fillRect(60, 214, w - 120, 5); c.fillRect(60, 225, w - 120, 2);
  put(c, 'PARIS, MAY 1925', w - 64, 268, 34, 'Type', ink, 500, 'right');
  put(c, o.to || 'To: scrap dealers', 64, 336, 44, 'Type', ink, 860, 'left');
  put(c, o.re || 'Re: ONE USED TOWER', 64, 396, 44, 'Type', ink, 860, 'left');
  c.fillStyle = 'rgba(38,48,79,.6)';
  for (let r = 0; r < 14; r++) { let x = 64; const end = r % 5 === 4 ? w * .56 : w - 70; while (x < end) { const l = 24 + rnd() * 80; c.fillRect(x, 460 + r * 42, Math.min(l, end - x), 12); x += l + 16; } }
  put(c, 'V. Lustig', w - 90, 1140, 74, 'Body', ink, 420, 'right');
  c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 1190); c.bezierCurveTo(700, 1160, 820, 1210, 930, 1176); c.stroke();
  put(c, 'Deputy Director General (honest)', w - 64, 1240, 32, 'Type', ink, 700, 'right');
});
export const inkStamp = (word, col = '#c81f1a') => cv(900, 380, (c, w, h) => { // worn rubber-stamp print
  c.strokeStyle = col; c.lineWidth = 26; c.beginPath(); c.roundRect(26, 26, w - 52, h - 52, 34); c.stroke(); c.lineWidth = 8; c.beginPath(); c.roundRect(56, 56, w - 112, h - 112, 20); c.stroke();
  fit(c, word, w / 2, h / 2 + 14, w - 170, 230, 'Cap', col);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 520; i++) { c.globalAlpha = rr(.2, .9); c.beginPath(); c.arc(rnd() * w, rnd() * h, rr(1, 5), 0, 7); c.fill(); }
});

define('desk', root => {
  reseed(23);
  const oak = wood('#6e4a31', '#422a1c', '#93684a'), oakM = std({ map: tex(oak, 2, 1), roughness: .5 }), brass = std({ color: 0xe0a83c, metalness: .55, roughness: .3 });
  // back wall: damask paper, panelling, bookshelf, window
  const paper = cv(512, 512, (c, w, h) => {
    c.fillStyle = '#2f4f49'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(214,176,96,.42)';
    for (const [x, y] of [[128, 128], [384, 384], [384, -128], [-128, 384], [128, 640], [640, 128]]) { c.save(); c.translate(x, y); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(0, -52, 15, 44, 0, 0, 7); c.fill(); } c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(214,176,96,.3)'; for (const [x, y] of [[384, 128], [128, 384]]) { c.beginPath(); c.moveTo(x, y - 42); c.lineTo(x + 22, y); c.lineTo(x, y + 42); c.lineTo(x - 22, y); c.fill(); }
  });
  panel(root, std({ map: tex(paper, 9, 5) }), 0, 1.9, -2.6, 7.2, 4);
  floor(root, std({ map: tex(wood('#5a3420', '#3a2014', '#7a4a2c', 6), 2, 2) }), 9, 9);
  box(root, oakM, 0, .45, -2.55, 7.2, .9, .1); box(root, oakM, 0, .93, -2.52, 7.2, .07, .16);
  // books
  const shelf = group(root, -1.12, 1.3, -2.42), books = [];
  for (let r = 0; r < 4; r++) { box(shelf, oakM, 0, r * .46, .08, 1.36, .045, .34); let x = -.62; while (x < .58) { const w = rr(.04, .09), h = rr(.27, .39); books.push({ p: [x + w / 2, r * .46 + h / 2 + .02, .08], r: [0, 0, rnd() < .12 ? .12 : 0], s: [w * .94, h, .24], c: ['#8d2f2a', '#c08a34', '#2f5d6a', '#6d2c5e', '#48603a', '#d9c39a', '#a8522c'][Math.floor(rnd() * 7)] }); x += w; } }
  for (const s of [-1, 1]) box(shelf, oakM, s * .68, .8, .08, .05, 1.9, .36);
  inst(shelf, BOX, std({ roughness: .7 }), books);
  // window onto the night
  const night = cv(700, 1100, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1436'); g.addColorStop(.7, '#2b3f7a'); g.addColorStop(1, '#6f6a96'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = rr(.3, 1); c.beginPath(); c.arc(rnd() * w, rnd() * h * .7, rr(1, 3.4), 0, 7); c.fill(); } c.globalAlpha = 1;
    const m = c.createRadialGradient(520, 210, 20, 520, 210, 190); m.addColorStop(0, 'rgba(255,240,200,.75)'); m.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = m; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(520, 210, 62, 0, 7); c.fill();
    miniTower(c, 320, h - 150, 2.7, '#0d1026'); c.fillStyle = '#0d1026';
    for (let x = 0; x < w; x += 70) c.fillRect(x, h - 130 - rnd() * 90, 72, 300); c.fillStyle = '#ffc766'; for (let i = 0; i < 26; i++) c.fillRect(rnd() * w, h - 110 + rnd() * 90, 9, 14);
  });
  const win = group(root, .95, 1.95, -2.52);
  add0(win, new T.MeshBasicMaterial({ map: tex(night) }), 0, 0, .01, 1.2, 1.9);
  for (const [x, y, w, h] of [[0, .98, 1.4, .1], [0, -.98, 1.5, .1], [-.64, 0, .1, 2], [.64, 0, .1, 2], [0, 0, .05, 1.9], [0, .3, 1.2, .045], [0, -.35, 1.2, .045]]) box(win, oakM, x, y, .05, w, h, .1);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const f = cyl(win, std({ color: 0x8d2436, roughness: .95 }), s * (.72 + i * .055), -.02, .14 + (i % 2) * .05, .045, 2.35); f.scale.z = 1.3; }
  cyl(win, brass, 0, 1.17, .16, .022, 2.3).rotation.z = Math.PI / 2;

  // the desk
  const d = group(root, 0, 0, 0);
  box(d, oakM, 0, .73, 0, 2.3, .07, 1.05); box(d, std({ color: 0x23493c, roughness: .8 }), 0, .768, .02, 1.5, .008, .82); box(d, oakM, 0, .4, .1, 2.1, .62, .75);
  for (const x of [-.72, .72]) { box(d, std({ map: tex(oak, 1, 1), color: 0xd9b08a, roughness: .5 }), x, .52, .49, .58, .22, .03); ball(d, brass, x, .52, .52, .025); }
  // green banker's lamp
  const lamp = group(d, .62, .77, -.06);
  lathe(lamp, brass, [[0, 0], [.13, 0], [.13, .02], [.05, .045], [.018, .08], [.016, .4], [.03, .42], [0, .44]]);
  const shade = new T.Mesh(new T.CylinderGeometry(.12, .12, .46, 24, 1, true, -Math.PI / 2, Math.PI), std({ color: 0x1f8a5a, emissive: 0x0f7a48, emissiveIntensity: .75, roughness: .25, side: T.DoubleSide }));
  shade.rotation.set(0, 0, Math.PI / 2); shade.rotation.order = 'YXZ'; shade.rotation.set(0, 0, Math.PI / 2); shade.position.set(-.06, .42, .02); lamp.add(shade);
  const tube = cyl(lamp, new T.MeshBasicMaterial({ color: new T.Color(0xffd48a).multiplyScalar(2.2) }), -.06, .42, .02, .028, .36); tube.rotation.z = Math.PI / 2; tube.castShadow = false;
  // ink, stamps, wax, paper, a tiny tower
  lathe(d, std({ color: 0x1d2548, roughness: .15 }), [[0, 0], [.055, 0], [.06, .05], [.028, .075], [.03, .1], [.022, .1], [.02, .07], [0, .06]], -.46, .77, .06);
  for (let i = 0; i < 14; i++) box(d, std({ color: i % 2 ? 0xf6ead0 : 0xe9dab8 }), -.72 + rr(-.012, .012), .776 + i * .008, -.02 + rr(-.012, .012), .25, .007, .34).rotation.y = rr(-.09, .09);
  const rack = group(d, .3, .77, -.3);
  for (let i = 0; i < 4; i++) stamp(rack, brass, -.1 + i * .1, 0, 0, .28);
  const model = eiffel(d, ['#e8b84a', '#f3cf7c', '#c9923a']); model.scale.setScalar(.0088); model.position.set(-.98, .77, -.2);
  const sheet = panel(d, std({ map: tex(letterhead()), side: T.DoubleSide }), -.02, .779, .19, .44, .59); sheet.rotation.set(-Math.PI / 2, 0, .06);
  return {};
});
const add0 = (parent, mat, x, y, z, w, h) => { const o = panel(parent, mat, x, y, z, w, h); o.castShadow = false; return o; };
export function stamp(parent, brass, x, y, z, s = 1) { // a turned-wood rubber stamp, base at x,y,z
  const g = group(parent, x, y, z), w = std({ color: 0x9a4a24, roughness: .32 });
  g.scale.setScalar(s);
  box(g, std({ color: 0x5a2614, roughness: .5 }), 0, .09, 0, .62, .1, .3); box(g, std({ color: 0xa01c18 }), 0, .02, 0, .6, .04, .28); box(g, brass, 0, .155, 0, .56, .03, .24);
  lathe(g, w, [[0, .16], [.1, .17], [.07, .24], [.055, .36], [.1, .5], [.135, .6], [.12, .7], [.06, .76], [0, .77]]);
  return g;
}

// the same desk top from above, for the stamping close-up (bigger than life: a letter is 1 wide)
define('stamping', root => {
  reseed(29);
  floor(root, std({ map: tex(wood('#6e4a31', '#422a1c', '#93684a', 3), 1.6, 1.6), roughness: .5 }), 9, 9);
  box(root, std({ color: 0x23493c, roughness: .85 }), 0, .01, .1, 3.1, .02, 2.7); const gold = std({ color: 0xd9a441, metalness: .4, roughness: .4 });
  for (const [x, z, w, d] of [[0, -1.18, 2.9, .03], [0, 1.38, 2.9, .03], [-1.44, .1, .03, 2.56], [1.44, .1, .03, 2.56]]) box(root, gold, x, .021, z, w, .006, d);
  const inks = tex(inkStamp('OFFICIAL')), brass = std({ color: 0xe0a83c, metalness: .55, roughness: .3 });
  const sheets = [['Re: ONE USED TOWER', .02], ['Re: TOWER, SLIGHTLY RUSTY', -.05], ['Re: TOWER. CASH ONLY', .03]].map(([re, turn], i) => {
    const g = group(root, 0, .03 + i * .012, 0); g.rotation.y = turn;
    floor(g, std({ map: tex(letterhead({ re, to: ['To: Monsieur Poisson', 'To: Monsieur Dupont', 'To: all scrap dealers'][i] })), side: T.DoubleSide }), 1.3, 1.742);
    const ink = floor(g, std({ map: inks, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }), .98, .414, .02, .004, .1); ink.rotation.z = .16; ink.castShadow = false;
    return { g, ink };
  });
  const tool = stamp(root, brass, 0, 0, 0, 1.55);
  // things around the edges
  const pad = group(root, 1.02, .02, -.72); box(pad, std({ color: 0x2b2024, roughness: .4 }), 0, .05, 0, .72, .1, .5); box(pad, std({ color: 0x9c1512, roughness: .9 }), 0, .1, 0, .6, .02, .38); pad.rotation.y = -.3;
  lathe(root, std({ color: 0x1d2548, roughness: .12 }), [[0, 0], [.2, 0], [.22, .2], [.11, .3], [.12, .4], [.09, .4], [.08, .28], [0, .24]], -1.12, .02, -.82);
  for (let i = 0; i < 9; i++) { const e = floor(root, std({ color: i % 2 ? 0xf3e6c8 : 0xe8d6b0 }), .62, .4, -1.22 + rr(-.03, .03), .03 + i * .014, .92 + rr(-.03, .03)); e.rotation.z = .25 + rr(-.08, .08); }
  return { sheets, tool };
});
