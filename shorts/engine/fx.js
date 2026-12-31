// Swarms: many small loose things (banknotes, leaves, snow, paper) placed by a function of time.
import * as T from 'three';
import { cam, onReset, scene } from './stage.js';
import { cv, hash, std, tex } from './kit.js';

const O = new T.Object3D();
export class Swarm {
  constructor(geo, mat, n, cols) {
    this.n = n; this.m = new T.InstancedMesh(geo, mat, n);
    this.m.castShadow = true; this.m.frustumCulled = false; this.m.visible = false;
    if (cols) for (let i = 0; i < n; i++) this.m.setColorAt(i, new T.Color(cols[i % cols.length]));
    scene.add(this.m); onReset(() => { this.m.visible = false; });
  }
  // place(i, o): set o.position, o.rotation or o.scale for copy i, or return false to hide it
  show(place) {
    for (let i = 0; i < this.n; i++) {
      O.position.set(0, 0, 0); O.rotation.set(0, 0, 0); O.scale.setScalar(1);
      if (place(i, O) === false) O.scale.setScalar(0);
      O.updateMatrix(); this.m.setMatrixAt(i, O.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true; this.m.visible = true;
  }
}

const lazy = make => { let s; return place => (s ||= make()).show(place); };

const curl = (w, h, amp) => {
  const g = new T.PlaneGeometry(w, h, 6, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * 4.2) * amp);
  g.computeVertexNormals();
  return g;
};
export const bills = lazy(() => {
  const t = tex(cv(512, 240, (c, w, h) => {
    c.fillStyle = '#a9d6a0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f6b4a'; c.lineWidth = 14; c.strokeRect(16, 16, w - 32, h - 32);
    c.fillStyle = '#2f6b4a'; c.beginPath(); c.ellipse(w / 2, h / 2, 76, 76, 0, 0, 7); c.fill();
    c.fillStyle = '#e7f5d8'; c.font = '92px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('F', w / 2, h / 2 + 8);
    c.fillStyle = '#2f6b4a'; c.font = '48px Cap'; c.fillText('100', 86, 64); c.fillText('100', w - 86, h - 54);
  }));
  return new Swarm(curl(.3, .14, .022), std({ map: t, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .18 }), 90);
});
export const sheets = lazy(() => {
  const t = tex(cv(420, 594, (c, w, h) => {
    c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f56b0'; c.fillRect(40, 44, 90, 16); c.fillStyle = '#d8352a'; c.fillRect(w - 130, 44, 90, 16);
    c.fillStyle = '#8c8177'; for (let i = 0; i < 15; i++) c.fillRect(44, 120 + i * 25, i % 5 === 4 ? 190 : 332, 7);
    c.strokeStyle = '#c4372b'; c.lineWidth = 9; c.beginPath(); c.arc(310, 508, 40, 0, 7); c.stroke();
  }));
  return new Swarm(curl(.21, .297, .02), std({ map: t, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .15 }), 40);
});
export const leaves = lazy(() => new Swarm(new T.CircleGeometry(.05, 5), std({ side: T.DoubleSide }), 60, ['#e07a2f', '#efbd45', '#c04f22']));
export const flakes = lazy(() => new Swarm(new T.DodecahedronGeometry(.03, 0), std({ roughness: .8 }), 70, ['#b5602c', '#8f4a28', '#6b3a22', '#d08a48']));
export const snow = lazy(() => new Swarm(new T.IcosahedronGeometry(.02, 0), new T.MeshBasicMaterial({ color: 0xffffff }), 700));
export const coins = lazy(() => new Swarm(new T.CylinderGeometry(.075, .075, .018, 20), std({ color: 0xf2bf4a, metalness: .55, roughness: .3, emissive: 0x6a4205, emissiveIntensity: .5 }), 30));

// leaves drifting down through the park, as in every golden-hour shot
export const drift = (t, x = 0, z = -3.5) => leaves((i, o) => {
  o.position.set(x + (hash(i + 2) - .5) * 9 + Math.sin(t * 1.3 + i) * .4, 5 - ((t * .55 * (1 + hash(i)) + hash(i + 1) * 5) % 5), z - 5.5 + hash(i + 7) * 11);
  o.rotation.set(t * 2 + i, t * 1.4 + i * 2, i);
  return o.position.distanceTo(cam.position) > 1.7; // a leaf right in front of the lens is only a blob
});
export const splash = lazy(() => new Swarm(new T.IcosahedronGeometry(.04, 1), std({ color: 0xa9d8e4, roughness: .15, emissive: 0x4a8a9a, emissiveIntensity: .35 }), 160));
// a burst of drops from x,y,z at time t0: call inside splash((i, o) => ...)
export const spray = (o, i, u, t0, x, y, z, pow = 1, life = 1.1) => {
  const k = u - t0 - hash(i) * .05; if (k < 0 || k > life) return false;
  const a = hash(i + 1) * 6.283, v = (.3 + hash(i + 2) * 1.1) * pow, up = (1.6 + hash(i + 3) * 2.6) * Math.sqrt(pow);
  o.position.set(x + Math.cos(a) * v * k, y + up * k - 4.9 * k * k, z + Math.sin(a) * v * k * .7); o.scale.setScalar((.4 + hash(i + 4)) * (1 - k / life) * Math.min(1.6, .7 + pow * .3));
};
