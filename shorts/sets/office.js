// Al Capone's office in Chicago: dark wood, and late sun through the blinds.
import * as T from 'three';
import { BOX, box, clouds, cv, cyl, floor, group, inst, mix, panel, pixels, reseed, rr, std, tex, wood } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { CAST, person } from '../engine/rigs.js';
import { fit } from '../engine/print.js';

define('office', root => {
  reseed(61);
  const oak = tex(wood('#6b3f26', '#3d2115', '#94603a', 1), 1, 1), woodM = std({ map: oak, roughness: .45 }), brass = std({ color: 0xe0a83c, metalness: .55, roughness: .3 });
  const paper = pixels(512, 512, (u, v) => { const s = Math.abs((u * 8) % 1 - .5), n = clouds(u, v, 7, 4); return mix(s < .18 ? [112, 48, 44] : [132, 58, 50], [92, 38, 40], n * .6); });
  box(root, std({ map: tex(paper, 2, 1.4) }), 0, 2.7, -1.9, 8, 5.4, .1); floor(root, std({ map: tex(wood('#7a4a2c', '#4c2b18', '#a06a42', 6), 2, 2), roughness: .4 }), 8, 8);
  const trim = [[0, .55, 8, 1.1, .08], [0, 1.14, 8, .09, .14], [0, .09, 8, .18, .14]]; for (const [x, y, w, h, d] of trim) box(root, woodM, x, y, -1.82, w, h, d);
  for (let i = -4; i <= 4; i++) box(root, std({ map: oak, color: 0xc99a78, roughness: .4 }), i * .8, .6, -1.76, .58, .74, .05);
  // the boss, in oils
  const S = CAST.capone, art = cv(620, 760, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * .4, 40, w / 2, h * .4, h * .8); g.addColorStop(0, '#a8824a'); g.addColorStop(1, '#2e2018'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 1.52); c.scale(1.12, 1.12); person(c, S, { look: .2, mood: 'smile', brow: .6, eyes: { lid: .2 }, hR: [40, -360], hL: [-190, -300] }); c.restore();
    c.fillStyle = 'rgba(200,140,50,.16)'; c.fillRect(0, 0, w, h);
  });
  const pic = group(root, -.72, 2.72, -1.8); box(pic, brass, 0, 0, 0, 1.36, 1.64, .1); box(pic, std({ color: 0x8a5a1e, metalness: .4, roughness: .4 }), 0, 0, .03, 1.24, 1.52, .08); panel(pic, std({ map: tex(art), roughness: .5 }), 0, 0, .08, 1.12, 1.4);
  const tag = cv(620, 110, (c, w, h) => { c.fillStyle = '#e0a83c'; c.fillRect(0, 0, w, h); fit(c, 'SELF-MADE MAN', w / 2, h / 2 + 6, w - 60, 74, 'Cap', '#3a1f12'); });
  panel(root, std({ map: tex(tag), metalness: .3, roughness: .4 }), -.72, 1.76, -1.8, .62, .11);
  // violin case that nobody asks about, coat stand, safe full of money
  const vc = group(root, 1.62, 0, -1.4), blk = std({ color: 0x1e1a22, roughness: .4 }); for (const [y, r] of [[.24, .24], [.62, .17], [.86, .19]]) cyl(vc, blk, 0, y, 0, r, .16).rotation.x = Math.PI / 2; box(vc, blk, 0, .5, 0, .3, .5, .16); box(vc, blk, 0, 1.1, 0, .13, .4, .13); vc.rotation.z = -.12;
  const safe = group(root, .95, 0, -1.4), steel = std({ color: 0x4b5a58, metalness: .5, roughness: .4 }), loot = [];
  box(safe, steel, 0, .62, 0, .95, 1.2, .5); box(safe, std({ color: 0x181419 }), 0, .62, .23, .78, 1.02, .06); for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) loot.push({ p: [-.28 + x * .19, .2 + y * .19 + rr(-.01, .01), .27], s: [.17, .13, .06], c: ['#8fc79a', '#a8d8a6'][(x + y) % 2] }); inst(safe, BOX, std({}), loot);
  const door = group(safe, .47, .62, .26); box(door, steel, .3, 0, .22, .08, 1.12, .84).rotation.y = -.9; const wheel = new T.Mesh(new T.TorusGeometry(.11, .02, 10, 24), brass); wheel.position.set(.42, 0, .3); wheel.rotation.y = .7; door.add(wheel);

  // desk across the front, with cash, a candlestick phone and an ashtray
  const D = group(root, 0, 0, .78); box(D, woodM, 0, .66, 0, 3.4, .08, .74); box(D, std({ map: oak, color: 0xd9b08a, roughness: .45 }), 0, .32, -.06, 3.2, .62, .56); box(D, brass, 0, .62, .3, 3.3, .015, .02);
  const notes = []; for (const [x, z, n] of [[-.62, .1, 4], [-.42, .02, 2], [-.8, -.06, 5], [.3, .12, 2], [.5, .02, 4]]) for (let k = 0; k < n; k++) { notes.push({ p: [x + rr(-.008, .008), .72 + k * .042, z], r: [0, rr(-.1, .1), 0], s: [.17, .038, .085], c: k % 2 ? '#93c99c' : '#a8d8a6' }, { p: [x, .72 + k * .042, z], r: [0, 0, 0], s: [.035, .04, .09], c: '#fff3d8' }); } inst(D, BOX, std({}), notes);
  const plate = cv(1100, 200, (c, w, h) => { c.fillStyle = '#2b1a14'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e0a83c'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); fit(c, 'A. CAPONE · USED FURNITURE', w / 2, h / 2 + 8, w - 90, 110, 'Cap', '#ffd98a'); });
  box(D, brass, 0, .44, .235, 1.2, .25, .02); panel(D, std({ map: tex(plate), roughness: .5 }), 0, .44, .25, 1.16, .211); // his real business card said much the same

  // blinds just outside the picture: the sun throws their stripes over everything
  const slats = []; for (let i = 0; i < 34; i++) slats.push({ p: [0, .2 + i * .2, 0], r: [.5, 0, 0], s: [4.6, .012, .078] }); for (const x of [-1.4, 0, 1.4]) slats.push({ p: [x, 3, 0], s: [.03, 6, .03] });
  const bl = group(root, -2.3, .6, 2.9); bl.rotation.y = -.72; inst(bl, BOX, std({}), slats);
  return {};
});
