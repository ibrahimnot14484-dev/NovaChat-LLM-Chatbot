// Empty space, with the Earth hanging in it and a very large tank of air.
import * as T from 'three';
import { BALL, BOX, V, add, ball, box, clouds, cv, cyl, group, hash, mix, pixels, reseed, rnd, rr, std, tex } from '../engine/kit.js';
import { define } from '../engine/stage.js';
import { fit } from '../engine/print.js';

define('space', root => {
  reseed(77);
  const deep = cv(2048, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120c2e'); g.addColorStop(.5, '#241748'); g.addColorStop(1, '#0d0a24'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rr(.25, .75) * h, r = rr(80, 260), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, ['rgba(140,70,190,.2)', 'rgba(60,110,210,.18)', 'rgba(220,90,140,.14)'][i % 3]); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 1500; i++) { c.globalAlpha = rr(.3, 1); c.fillStyle = ['#fff', '#ffe9c0', '#cfe0ff'][i % 3]; c.beginPath(); c.arc(rnd() * w, rnd() * h, i % 40 ? rr(.5, 1.5) : rr(2, 3.4), 0, 7); c.fill(); } });
  root.add(new T.Mesh(new T.SphereGeometry(500, 40, 20), new T.MeshBasicMaterial({ map: tex(deep), side: T.BackSide, fog: false })));
  const land = pixels(1024, 512, (u, v) => { const n = clouds(u, v, 5, 6), ice = Math.abs(v - .5) > .42; return ice ? [240, 248, 255] : n > .53 ? mix([98, 172, 84], [196, 180, 104], Math.min(1, (n - .53) * 7)) : mix([42, 104, 190], [84, 168, 226], Math.max(0, (n - .3) * 4)); });
  const earth = group(root), globe = add(earth, new T.SphereGeometry(1, 64, 40), std({ map: tex(land), roughness: .6, emissive: 0x18305a, emissiveIntensity: .5 })); globe.rotation.z = .4;
  const puffs = []; for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, b = Math.asin(rr(-.8, .8)); puffs.push([a, b, rr(.05, .13)]); } for (const [a, b, r] of puffs) { const m = ball(globe, std({ color: 0xffffff, emissive: 0x8899bb, emissiveIntensity: .4 }), Math.cos(a) * Math.cos(b) * 1.02, Math.sin(b) * 1.02, Math.sin(a) * Math.cos(b) * 1.02, r, r * .5, r); m.castShadow = false; }
  const air = new T.Mesh(new T.SphereGeometry(1.07, 48, 32), new T.MeshBasicMaterial({ color: 0x7fc4ff, transparent: true, opacity: .16, side: T.BackSide })); earth.add(air);
  // tank of air with a tap
  const tank = group(root), blue = std({ color: 0x4fa6d8, roughness: .3 }), steel = std({ color: 0xc0c8d4, metalness: .5, roughness: .3 }); { const b = add(tank, new T.CapsuleGeometry(.62, 1.1, 12, 32), blue, 0, 0, 0); b.castShadow = true; const l = add(tank, new T.CylinderGeometry(.635, .635, .72, 40, 1, true, -1.1, 2.2), std({ map: tex(cv(1000, 520, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); fit(c, 'AIR', w / 2, h / 2 + 12, 760, 380, 'Cap', '#2a1526'); })) }), 0, .05, 0); l.castShadow = false; for (const y of [-.5, .58]) { const r = add(tank, new T.TorusGeometry(.625, .035, 8, 40), steel, 0, y, 0); r.rotation.x = Math.PI / 2; } const p = cyl(tank, steel, -.86, -.25, 0, .09, .5); p.rotation.z = Math.PI / 2; const n = cyl(tank, steel, -1.1, -.36, 0, .1, .3, .08); n.rotation.z = 0; }
  const tap = group(tank, -.86, -.08, 0); cyl(tap, steel, 0, 0, 0, .04, .24); for (const r of [0, Math.PI / 2]) { const b = box(tap, std({ color: 0xe0402e, roughness: .4 }), 0, .14, 0, .5, .07, .1); b.rotation.y = r; }
  return { earth, globe, tank, tap };
});
