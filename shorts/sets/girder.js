// High up on the tower: rusty plates and rivets in close-up, Paris far below.
import * as T from 'three';
import { clouds, cv, floor, group, inst, lerp, mix, pixels, reseed, rnd, rr, seg, sm, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { sky } from './parts.js';

// brown tower paint, flaking off over rust. Returns the colour and the height (for the bumps)
export const rustyPaint = (size = 1024) => {
  const rust = (u, v) => sm(seg(clouds(u, v, 4, 6) + (clouds(u, v, 17, 4) - .5) * .5, .505, .54));
  return [
    pixels(size, size, (u, v) => {
      const k = rust(u, v), f = clouds(u, v, 48, 3), g = clouds(u, v, 9, 4), run = clouds(u, v * .12, 40, 3);
      const paint = mix([140, 94, 58], [176, 124, 78], g * .7 + f * .5 - .1), old = mix(mix([74, 32, 16], [150, 70, 30], f), [206, 118, 56], sm(seg(g, .5, .75)));
      return mix(mix(paint, [116, 62, 34], sm(seg(run, .56, .72)) * .5), old, k).map(c => c * (1 - .35 * (k > .05 && k < .6)));
    }),
    pixels(size, size, (u, v) => { const k = rust(u, v), f = clouds(u, v, 48, 3), h = lerp(200 + f * 30, 70 + f * 110, k); return [h, h, h]; }),
  ];
};

define('girder', root => {
  reseed(11);
  sky(root, { turn: 2.6, size: 1024 });
  // Paris from above: only seen out of focus
  const city = cv(1024, 1024, (c, w, h) => {
    c.fillStyle = '#6d6a72'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 34) for (let x = 0; x < w; x += 44) {
      if (rnd() < .12) { c.fillStyle = '#5d7a3a'; c.fillRect(x, y, 40, 30); continue; }
      c.fillStyle = ['#d9c39a', '#c9b28c', '#e6d3ae', '#b8a582'][Math.floor(rnd() * 4)]; c.fillRect(x + 3, y + 3, 37, 27);
      c.fillStyle = ['#7f8fa3', '#6f7e92', '#93a2b3'][Math.floor(rnd() * 3)]; c.fillRect(x + 6, y + 5, 31, 12); c.fillStyle = '#c0694a'; c.fillRect(x + rr(8, 28), y + 6, 5, 5);
    }
    c.strokeStyle = '#4f86a8'; c.lineWidth = 86; c.beginPath(); c.moveTo(-40, 640); c.bezierCurveTo(300, 420, 560, 820, 1100, 520); c.stroke();
    c.strokeStyle = '#d9c39a'; c.lineWidth = 12; for (const x of [180, 420, 640, 860]) { c.beginPath(); c.moveTo(x, 470); c.lineTo(x + 40, 760); c.stroke(); }
  });
  floor(root, std({ map: tex(city, 3, 3) }), 420, 420, 0, -56, -120);

  const [skin, height] = rustyPaint(), iron = std({ map: tex(skin), bumpMap: tex(height, 1, 1, false), bumpScale: 3, roughness: .7 });
  const plate = (parent, w, h, d, x, y, z, turn = 0) => { // texture keeps its real size on every plate
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, u = rnd(), v = rnd();
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * .9 + u, uv.getY(i) * h * .9 + v);
    const m = new T.Mesh(g, iron); m.position.set(x, y, z); m.rotation.z = turn; m.castShadow = m.receiveShadow = true; parent.add(m);
    return m;
  };
  const rivets = [], sagging = [];
  const row = (list, x0, y0, x1, y1, z, gap = .15) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / gap); for (let i = 0; i <= n; i++) { const r = .034 * rr(.93, 1.07); list.push({ p: [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z], s: [r, r, r * .55], c: ['#a87a50', '#8a5732', '#b58a5e', '#7a4326'][Math.floor(rnd() * 4)] }); } };
  // upright, two braces, and the lattice behind
  plate(root, .62, 6, .07, -.62, 0, -.02); row(rivets, -.85, -2, -.85, 2, .02); row(rivets, -.39, -2, -.39, 2, .02);
  for (const s of [-1, 1]) {
    const L = 3.2, a = s * .74, x = .62, y = s * 1.02, m = plate(root, .34, L, .05, x, y, -.09, -a), dx = Math.sin(a), dy = Math.cos(a);
    for (const e of [-.12, .12]) row(rivets, m.position.x - dx * L / 2 + dy * e, y - dy * L / 2 - dx * e, x + dx * L / 2 + dy * e, y + dy * L / 2 - dx * e, -.06);
  }
  for (let i = 0; i < 7; i++) { plate(root, .4, 14, .3, -3 + i * 1.7, 0, -5 - i % 2, .7); plate(root, .4, 14, .3, -3 + i * 1.7, 0, -5.4 - i % 2, -.7); }
  // the crossbeam the pigeon sits on; it hangs from the upright and drops a little when the rivet goes
  const beam = group(root, -.62, 0, 0);
  plate(beam, 3.4, .36, .07, 1.42, 0, .055); plate(beam, 3.4, .05, .24, 1.42, .19, .07);
  row(sagging, -.2, .11, 3, .11, .095, .16); row(sagging, -.2, -.11, .5, -.11, .095, .16); row(sagging, .98, -.11, 3, -.11, .095, .16);
  const dome = new T.SphereGeometry(1, 18, 12);
  inst(root, dome, std({ roughness: .75 }), rivets); inst(beam, dome, std({ roughness: .75 }), sagging);
  // the loose one
  const hole = new T.Mesh(new T.CircleGeometry(.05, 24), std({ color: 0x1c0b06 })); hole.position.set(.72, -.06, .0915); beam.add(hole);
  const loose = group(beam, .72, -.06, .095), head = std({ color: 0xb98050, roughness: .55 });
  const cap = new T.Mesh(dome, head); cap.scale.set(.08, .08, .046); cap.castShadow = true; loose.add(cap);
  const shaft = new T.Mesh(new T.CylinderGeometry(.036, .034, .26, 18), std({ color: 0x7b3a18, roughness: .7 })); shaft.rotation.x = Math.PI / 2; shaft.position.z = -.13; shaft.castShadow = true; loose.add(shaft);
  return { beam, loose };
});
