// A typewriter finishing a form. The paper and roller stay still for the camera; the machine moves along the line.
import * as T from 'three';
import { BOX, V, beam, box, cv, cyl, floor, group, inst, panel, reseed, sm, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { lustig } from '../engine/rigs.js';
import { aged, fit, put } from '../engine/print.js';
import { inkStamp } from './desk.js';

const W = 1400, H = 2000, PX = 1 / W; // the form: 1 wide, 1.43 tall
export const LINES = [{ label: 'NAME', y: 690, say: 'ROBERT V. MILLER' }, { label: 'ALSO KNOWN AS', y: 910, say: 'COUNT VICTOR LUSTIG' }, { label: 'OCCUPATION', y: 1130, say: 'APPRENTICE SALESMAN' }];
const STEP = 62, X0 = 118; // letter width and left margin on the form

define('typewriter', root => {
  reseed(71);
  // the room behind, always out of focus: filing cabinets, a warm window, a lamp
  box(root, std({ color: 0x6f8f86 }), 0, .6, -3.2, 9, 6, .1); floor(root, std({ map: tex(wood('#7a4a2c', '#4c2b18', '#a06a42', 3), 2, 1.4), roughness: .45 }), 8, 5, 0, -.62, -.8);
  const cab = std({ color: 0x4f6b5e, roughness: .5 }), dark = std({ color: 0x35493f }), brass = std({ color: 0xe0a83c, metalness: .55, roughness: .3 });
  for (const x of [-1.55, -.72]) for (let k = 0; k < 5; k++) { box(root, cab, x, -.4 + k * .6, -2.7, .78, .56, .7); box(root, brass, x, -.32 + k * .6, -2.33, .2, .05, .04); box(root, dark, x, -.14 + k * .6, -2.34, .7, .02, .02); }
  const win = group(root, 1.05, 1.5, -3.1); box(win, new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.45, .85) }), 0, 0, 0, 1.5, 2.2, .05); for (const [x, y, w, h] of [[0, 0, .07, 2.2], [0, .3, 1.5, .07], [0, 1.1, 1.7, .12], [0, -1.1, 1.7, .12], [-.77, 0, .1, 2.2], [.77, 0, .1, 2.2]]) box(win, std({ color: 0xf3e6cc }), x, y, .05, w, h, .08);

  // ---------- the form
  const base = cv(W, H, (c, w, h) => {
    aged(c, w, h, '#f3e8cd', 1500); c.strokeStyle = '#5a4a42'; c.lineWidth = 7; c.strokeRect(52, 52, w - 104, h - 104); c.lineWidth = 3; c.strokeRect(68, 68, w - 136, h - 136);
    put(c, 'STATE OF MISSOURI', 930, 150, 50, 'Body', '#4a3a36', 720); fit(c, 'Certificate', 930, 275, 700, 172, 'Head', '#33262a'); fit(c, 'of Death', 930, 430, 560, 172, 'Head', '#33262a');
    c.fillStyle = '#5a4a42'; c.fillRect(600, 520, 660, 5); put(c, 'SPRINGFIELD · 11 MARCH 1947', 930, 556, 40, 'Type', '#4a3a36', 660);
    for (const L of [...LINES, { label: 'LAST PURCHASE', y: 1350 }, { label: 'NEXT OF KIN', y: 1570 }]) { c.fillStyle = 'rgba(120,80,50,.10)'; c.fillRect(84, L.y - 122, w - 168, 188); c.fillStyle = '#5a4a42'; c.fillRect(100, L.y + 44, w - 200, 5); put(c, L.label, 104, L.y - 82, 42, 'Cap', '#8a5a48', 900, 'left'); }
  });
  const live = cv(W, H, () => {}), map = tex(live); let state = '';
  // n[i]: how many letters of line i have been typed
  const type = n => {
    const s = n.join(); if (s === state) return; state = s;
    const c = live.getContext('2d'); c.drawImage(base, 0, 0);
    LINES.forEach((L, i) => [...L.say].slice(0, n[i]).forEach((q, k) => put(c, q, X0 + (k + .5) * STEP, L.y + Math.sin(k * 7 + i) * 3, i === 2 ? 118 : 104, 'Type', '#2a1d2b')));
    map.needsUpdate = true;
  };
  type([0, 0, 0]);
  const tilt = group(root); tilt.rotation.x = -.2; const paper = group(tilt); // paper.position.y feeds it upwards
  const sheet = panel(paper, std({ map, roughness: .9, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .16 }), 0, -H * PX / 2, 0, 1, H * PX); sheet.receiveShadow = true;
  const feed = y => { paper.position.y = y * PX; }; // bring form height y (pixels) to the typing line

  // photograph on a paper clip, one frame of him looking innocent and one winking
  const shot = o => cv(400, 500, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d8c39a'); g.addColorStop(1, '#a88c62'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * 1.78); c.scale(.84, .84); lustig(c, { brow: .6, ...o }); c.restore();
    c.globalCompositeOperation = 'color'; c.globalAlpha = .62; c.fillStyle = '#c69a5a'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#fffaf0'; c.lineWidth = 34; c.strokeRect(0, 0, w, h);
  });
  const pic = group(paper, -.275, -.228, .006); pic.rotation.z = .05; const plain = panel(pic, std({ map: tex(shot({ mouth: 0 })) }), 0, 0, 0, .288, .36), wink = panel(pic, std({ map: tex(shot({ winkL: 1, mouth: .5, tilt: .07 })) }), 0, 0, .001, .288, .36);
  const clip = [[-.03, .215, -.03, .11], [.03, .235, .03, .1], [-.03, .215, .03, .235], [.012, .2, .012, .12]].map(([a, b, x, y]) => beam(V(a, b, .012), V(x, y, .012), .011, '#aeb6c2')); inst(pic, BOX, std({ metalness: .6, roughness: .3 }), clip);
  const sold = panel(paper, std({ map: tex(inkStamp('SOLD')), transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -3 }), .015, -.5, .012, .92, .39); sold.rotation.z = .2; sold.castShadow = false;

  // ---------- roller and carriage
  const rubber = std({ color: 0x2a2730, roughness: .5 }), chrome = std({ color: 0xd5dae2, metalness: .75, roughness: .22 }), black = std({ color: 0x1d1a22, roughness: .22, metalness: .25 }), roll = cyl(root, rubber, 0, -.03, -.115, .1, 1.24); roll.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const k = cyl(root, black, s * .7, -.03, -.115, .075, .12); k.rotation.z = Math.PI / 2; const e = cyl(root, chrome, s * .635, -.03, -.115, .105, .02); e.rotation.z = Math.PI / 2; }
  const lever = cyl(root, chrome, -.78, .07, .02, .013, .3); lever.rotation.set(.5, 0, .5);

  // ---------- the machine: moves right one letter at a time
  const M = group(root), gold = std({ color: 0xe0a83c, metalness: .5, roughness: .35 });
  box(M, black, 0, -.42, .22, 2.8, .5, .34); const hood = cyl(M, black, 0, -.2, .2, .13, 2.8); hood.rotation.z = Math.PI / 2; box(M, black, 0, -.6, .62, 2.8, .1, 1); box(M, gold, 0, -.29, .393, 2.7, .012, .01);
  for (const s of [-1, 1]) { const sp = group(M, s * .56, -.05, .17); cyl(sp, black, 0, 0, 0, .125, .05); cyl(sp, std({ color: 0x5a1c22, roughness: .8 }), 0, .02, 0, .09, .05); cyl(sp, chrome, 0, .05, 0, .03, .03); }
  for (const s of [-1, 1]) inst(M, BOX, std({ color: 0x241c26, roughness: .9 }), [beam(V(s * .47, -.045, .12), V(s * .07, -.052, .035), .035)]); // ribbon
  for (const s of [-1, 1]) box(M, chrome, s * .058, -.055, .045, .02, .12, .012).rotation.z = -s * .22; box(M, chrome, 0, -.115, .05, .15, .02, .02);
  const rest = []; for (let i = 0; i < 31; i++) { const a = lerpA(-1.15, 1.15, i / 30); rest.push(beam(V(Math.sin(a) * .05, -.16, .12), V(Math.sin(a) * .3, -.145, .12 + Math.cos(a) * .2), .008, '#c3cad4')); } inst(M, BOX, chrome, rest);
  const arm = group(M, 0, -.17, .14); inst(arm, BOX, chrome, [beam(V(0, 0, 0), V(0, .19, 0), .012)]); box(arm, std({ color: 0x9aa2ae, metalness: .6, roughness: .3 }), 0, .185, -.01, .03, .042, .02);
  // keys
  const caps = 'QWERTYUIOPASDFGHJKL?ZXCVBNM,.$'.split(''), at = {}, face = cv(1024, 128 * 4, (c, w, h) => { c.fillStyle = '#1f1a22'; c.fillRect(0, 0, w, h); caps.forEach((q, i) => put(c, q, (i % 8 + .5) * 128, (Math.floor(i / 8) + .5) * 128 + 8, 92, 'Cap', '#fff6e2')); }), faceT = tex(face);
  const keys = caps.map((q, i) => { const r = Math.floor(i / 10), k = i % 10, g = group(M, -.54 + k * .115 + r * .035, -.37 + (2 - r) * .055 - .04, .52 + r * .135); cyl(g, chrome, 0, 0, 0, .05, .022); const t = faceT.clone(); t.repeat.set(1 / 8, 1 / 4); t.offset.set((i % 8) / 8, 1 - (Math.floor(i / 8) + 1) / 4); const f = new T.Mesh(new T.CircleGeometry(.042, 24), std({ map: t, roughness: .3 })); f.rotation.x = -Math.PI / 2; f.position.set(0, .0125, 0); g.add(f); g.rotation.x = .75; at[q] = g; g.userData.y = g.position.y; return g; });
  // strike(line, n, k): letter n of a line, k = 0..1 through the stroke
  const strike = (line, n, k) => {
    M.position.x = (X0 + (n + .5) * STEP) * PX - .5; const hit = k < .35 ? k / .35 : 1 - (k - .35) / .65; arm.rotation.x = 1.35 * (1 - sm(Math.max(0, Math.min(1, hit)))) + .13;
    for (const g of keys) g.position.y = g.userData.y; const g = at[LINES[line].say[n]]; if (g) g.position.y -= .03 * Math.max(0, hit);
  };
  return { type, feed, strike, plain, wink, sold, M, lines: LINES };
});
function lerpA(a, b, t) { return a + (b - a) * t; }
