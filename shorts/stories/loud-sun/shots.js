// What if you could hear the Sun? See eiffel-tower/shots.js for how shots work.
import '../../sets/meadow.js';
import '../../sets/space.js';
import * as T from 'three';
import { back, bounce, cl, ei, eo, hash, lerp, seg, sm } from '../../engine/kit.js';
import { Actor, look, mood, onReset, puff, scene, shake, use } from '../../engine/stage.js';
import { snow } from '../../engine/fx.js';
import { blob, cast, line } from '../../engine/rigs.js';
import { duck, sun } from '../../engine/creatures.js';
import { put } from '../../engine/print.js';

const A = n => new Actor(cast(n)), mia = A('mia'), joe = A('joe'), gran = A('gran'), prof = A('specs'), INK = '#2a1526';
const star = new Actor(sun, 2, { w: 1160, h: 1160, ox: 580, oy: 580 }), bird = new Actor(duck, 3, { w: 640, h: 520, ox: 300, oy: 460 });
const say = new Actor((c, p) => { const w = p.w || 300; c.save(); c.scale(p.k, p.k); blob(c, c => { c.moveTo(p.side * 60, -110); c.lineTo(p.side * 130, 0); c.lineTo(p.side * -10, -110); c.closePath(); }, '#fff8e6', 14); blob(c, c => c.roundRect(-w, -330, w * 2, 230, 60), '#fff8e6', 14); c.fillStyle = '#fff8e6'; c.beginPath(); c.moveTo(p.side * 52, -122); c.lineTo(p.side * 112, -36); c.lineTo(p.side * 2, -122); c.fill(); put(c, p.text, 0, -208, p.px || 150, 'Cap', p.col || INK, w * 1.8); c.restore(); }, 2, { w: 760, h: 380, ox: 380, oy: 360 }), say2 = new Actor(say.draw, 2, { w: 760, h: 380, ox: 380, oy: 360 });
const dial = new Actor((c, p) => { // a sound meter
  blob(c, c => c.roundRect(-330, -560, 660, 560, 60), '#35507a', 18); blob(c, c => c.roundRect(-280, -510, 560, 330, 30), '#fffaf0', 12);
  for (let i = 0; i <= 12; i++) { const a = 3.55 + i / 12 * 2.33, r = 260; line(c, i % 2 ? 7 : 13, i > 8 ? '#e0402e' : INK, c => { c.moveTo(Math.cos(a) * r, -200 + Math.sin(a) * r); c.lineTo(Math.cos(a) * (r - (i % 2 ? 24 : 40)), -200 + Math.sin(a) * (r - (i % 2 ? 24 : 40))); }); }
  const a = 3.55 + p.v / 120 * 2.33; line(c, 18, '#e0402e', c => { c.moveTo(0, -200); c.lineTo(Math.cos(a) * 225, -200 + Math.sin(a) * 225); }); blob(c, c => c.arc(0, -200, 26, 0, 7), INK, 4); put(c, `${Math.round(p.v)} dB`, 0, -88, 130, 'Cap', p.v > 80 ? '#ffd24a' : '#fff8e6', 560);
}, 2, { w: 720, h: 620, ox: 360, oy: 590 });
const cal = new Actor((c, p) => { blob(c, c => c.roundRect(-190, -420, 380, 420, 20), '#fff8e6', 14); blob(c, c => { c.roundRect(-190, -420, 380, 110, 20); }, '#e0402e', 14); put(c, 'YEAR', 0, -360, 84, 'Cap', '#fff8e6', 320); put(c, String(p.n), 0, -150, 250, 'Cap', INK, 330); }, 2, { w: 440, h: 470, ox: 220, oy: 445 });
const muffs = col => (c, x, y) => { /* drawn at the hand: a cupped ear */ };
// sound: rings that spread from a point
const rings = [...Array(14)].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .035, 8, 72), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, fog: false, depthWrite: false })); m.visible = false; scene.add(m); return m; }); onReset(() => { for (const r of rings) r.visible = false; });
const ring = (i, x, y, z, r, a, col = 0xffe08a, w = 1, h = 1) => { const m = rings[i]; if (r <= 0 || a <= .01) return; m.visible = true; m.position.set(x, y, z); m.scale.set(r * w, r * h, 1); m.material.opacity = a; m.material.color.set(col); m.rotation.set(0, 0, 0); };

const blink = t => (t * .55) % 1 > .95 ? .05 : 1, arc = x => Math.sin(cl(x) * Math.PI), HEAD = (t, k = 1) => Math.abs(Math.sin(t * 9.4)) * k;
const day = o => mood({ from: [-8, 15, 11], col: 0xfff0c8, i: 4.1, sky: 0xbfe0ff, ground: 0x8fae5a, amb: 1.6, fog: [0xdfeee6, 60, 260], size: 9, ...o }), field = () => { const s = use('meadow'); s.reset(); return s; };
const dark = o => mood({ from: [8, 6, 9], col: 0xffe2a8, i: 3.6, sky: 0x8a8ae0, ground: 0x3a2a6a, amb: 1.3, fog: [0x1a1238, 60, 300], size: 7, fill: .4, ...o }), void_ = () => { const s = use('space'); s.tank.visible = false; s.earth.visible = true; return s; };
const EARS = (leg, bh, hw) => ({ hL: [-hw - 34, -leg - bh - 90], hR: [hw + 34, -leg - bh - 90], bL: -1, bR: 1 }); // hands clapped over the ears
const COVER = { mia: EARS(240, 240, 108), joe: EARS(290, 260, 100), gran: EARS(170, 220, 112), prof: EARS(200, 230, 120) };
const blast = (t, x, y, z, n = 6, col, far = 5, speed = 1.1) => { for (let i = 0; i < n; i++) { const k = (t * speed + i / n) % 1; ring(i, x, y, z, .6 + k * far, (1 - k) * .7, col); } };

const shots = {
  // "What if you could hear the Sun?"
  title({ u, t, d, at }) {
    field(); const Z = at(0, 6) - .04, k = back(seg(u, Z, Z + .12)), on = u > Z, sk = on ? Math.sin(u * 70) * .035 : 0, inh = seg(u, Z - .55, Z); day(); look(.1 + sk, .85 + Math.cos(u * 61) * sk * .7, 4.6, 0, 1.55, 0, 54, sk * .5);
    star.show({ spin: t * .5, t, loud: on ? 1 : 0, scream: on ? 1 : 0, mood: 'o', mouth: inh * .7, eyes: on ? { open: .05 } : { gy: .6, open: blink(u) }, brow: on ? -1 : .6, bob: -inh * 40 }, 0, 2.75, -2.4, 1.25 * (1 + .12 * inh * (on ? 0 : 1) + .22 * cl(k)), { fill: .6, noShadow: true }); if (on) blast(t, 0, 2.6, -2.2, 6, 0xffb84a, 5, 1.8);
    mia.show({ ...(on ? COVER.mia : { hL: [-150, -430], hR: [150, -260] }), look: 0, lean: on ? -30 : 0, eyes: on ? { open: .05 } : { gy: -.8, open: 1.1 }, mood: on ? 'teeth' : 'smile', mouth: .5, brow: on ? 1 : .6, worry: on ? 1 : 0, bob: on ? 40 : 0 }, -.42, 0, 0, .96); bird.show({ look: .2, eyes: { gy: on ? 0 : -.7, lid: on ? .4 : 0, open: 1.1 }, flap: on ? .7 + .2 * Math.sin(u * 50) : 0, tilt: on ? -.12 : 0 }, .5, 0, .2, .95); return { fo: 4.5, ap: .004 };
  },
  // "The Sun is incredibly loud."
  loud({ u, t, d }) {
    const s = void_(); dark(); s.earth.visible = false; look(Math.sin(u * 60) * .012, .1, 4.5 - .3 * u / d, 0, -.15, 0, 50, Math.sin(t * 4.7) * .05); const h = Math.sin(t * 18.8);
    star.show({ spin: t * .8, t, loud: 1, shades: true, scream: .55 + .4 * HEAD(t), guitar: true, strum: h, bob: HEAD(t) * -40, tilt: Math.sin(t * 9.4) * .09 }, 0, .1, 0, .98, { fill: .7 }); blast(t, 0, .1, -.6, 7, 0xff7ab0, 4, 1.6); return { fo: 4.3, ap: .003, blm: .5 };
  },
  // "But sound can't cross empty space."
  empty({ u, t, d, at }) {
    const s = void_(), E = at(1, 9) - .1; dark(); look(.1, .1, 5.4 - .2 * u / d, 0, .1, 0, 50, .02); star.show({ spin: t * .8, t, loud: .7, shades: true, scream: .5 + .4 * HEAD(t), guitar: true, strum: Math.sin(t * 18.8), tilt: Math.sin(t * 9.4) * .08 }, -.42, 1.35, -.6, .72, { fill: .7 });
    s.earth.position.set(.45, -.85, 0); s.earth.scale.setScalar(.42); s.globe.rotation.y = t * .3; for (let i = 0; i < 6; i++) { const k = (t * .7 + i / 6) % 1; ring(i, -.42 + k * .36, 1.3 - k * .95, -.2, .3 + k * .75, Math.pow(1 - k, 1.6) * .9, 0xff7ab0, 1, .55); }
    const turn = sm(seg(u, E, E + .2)); bird.show({ swim: 1, look: lerp(-.8, .1, turn), eyes: { gx: lerp(-.8, 0, turn), gy: lerp(-.7, 0, turn), lid: .3 + turn * .15, open: blink(u) }, tilt: Math.sin(t * 1.3) * .2, hat: 1 }, -.5, -.72 + Math.sin(t * 1.5) * .05, .5, .78); return { fo: 5.2, ap: .003, blm: .5 };
  },
  // "So let's fill it with air."
  air({ u, t, d, at }) {
    const s = void_(), K = at(2, 5) - .1, on = sm(seg(u, K - .25, K)), f = Math.max(0, u - K + .1); dark(); look(.05, .05, 4.7 - .25 * u / d, 0, 0, 0, 50, -.02); s.earth.visible = false; s.tank.visible = true; s.tank.position.set(.36, .1 + Math.sin(t * 2) * .03, 0); s.tank.rotation.set(0, -.25, .06); s.tap.rotation.y = on * 5; bird.show({ look: .4, swim: 1, eyes: { gx: .7, lid: .3 }, flap: arc(seg(u, K - .35, K + .1)) * .9, tilt: Math.sin(t * 1.5) * .08 }, -.62, .5, .35, .8);
    if (f > 0) { snow((i, o) => { const q = f * (1 + hash(i)) - hash(i + 1) * .6; if (i > 110 || q < 0) return false; o.position.set(-.74 - q * .4 + (hash(i + 2) - .5) * q * 3.4, -.55 - q * 1.6 + (hash(i + 3) - .5) * q * 3, .1 + (hash(i + 4) - .3) * q * 1.6); o.scale.setScalar((.5 + hash(i + 5) * .8)); }); for (let i = 0; i < 9; i++) puff(i * 10, 10, u, K - .05 + i * .09, -.74, -.5 - i * .05, .2, 1.2 + i * .3, .7, '#dff0ff', { life: 1.1, alpha: .8, rise: -.9 }); } return { fo: 4.5, ap: .004, fl: ei(seg(u, d - .22, d)) * .75, tint: [1, 1, 1.05] };
  },
  // "One scientist worked it out. You'd hear about one hundred decibels."
  meter({ u, t, d, at }) {
    field(); const Y = at(3, 5) - .1, H = at(3, 8), v = lerp(4, 100, sm(seg(u, Y, H))) + (u > Y ? Math.sin(u * 47) * 2.2 * (1 - seg(u, H + .2, H + .5)) : Math.sin(u * 9) * 2), L = seg(u, Y, H), sk = L * .012; day(); look(.05 + Math.sin(u * 60) * sk, 1.1 + Math.cos(u * 53) * sk, 4.4 - .3 * u / d, 0, 1.22, 0, 50, .01);
    star.show({ spin: t * .6, t, loud: L, shades: true, scream: L > 0 && .4 + L * .5, mood: 'smile', mouth: .3, tilt: Math.sin(t * 9.4) * .08 * L }, .45, 3.0, -4, 1.35, { fill: .6, noShadow: true }); if (L > 0) blast(t, .45, 3.0, -3.9, 6, 0xffb84a, 6, 1.4);
    prof.show({ look: .4, hR: [220, -470], hL: L > .6 ? [-140, -500] : [-150, -430 - Math.max(0, Math.sin(u * 3)) * 60], gL: 'open', eyes: { gx: .7, gy: .1, open: 1 + L * .3, pupil: 1 - L * .4 }, mood: L > .5 ? 'o' : 'smile', mouth: L > .5 ? .7 : Math.max(0, Math.sin(u * 12)) * .4, brow: .4 + L * .6, hatY: L * (18 + Math.sin(u * 50) * 8), lean: -L * 24 }, -.5, 0, 0, 1.02); dial.show({ v }, .42, .56 + Math.sin(u * 60) * L * .008, .2, .74, { tilt: Math.sin(u * 55) * L * .02 }); return { fo: 4.2, ap: .005 };
  },
  // "That's nearly a rock concert."
  concert({ u, t, d }) {
    field(); day(); const b = HEAD(t), h = Math.sin(t * 9.4); look(Math.sin(u * 2) * .2, .75, 4.6 - .3 * u / d, 0, 1.55, 0, 54, h * .02); star.show({ spin: t * .8, t, loud: 1, shades: true, scream: .5 + .4 * b, guitar: true, strum: Math.sin(t * 18.8), bob: -b * 40, tilt: h * .1 }, 0, 2.7, -2.4, 1.2, { fill: .6, noShadow: true }); blast(t, 0, 2.7, -2.8, 6, 0xff7ab0, 5, 1.6);
    [[mia, -.62, 0, 0], [gran, .02, .25, 1], [joe, .66, 0, 2]].forEach(([a, x, z, i]) => a.show({ look: h * .3, tilt: h * .16, bob: -b * 50, hR: [170, [-780, -640, -840][i] - b * 50], hL: i === 1 ? [-170, -640 - b * 50] : [-150, -300], gR: i === 1 ? undefined : 'open', eyes: { open: i === 1 ? .05 : 1.1, gy: -.5 }, mood: i === 1 ? 'smile' : 'o', mouth: .9, brow: .8 }, x, 0, z, .93)); return { fo: 4.4, ap: .004 };
  },
  // "All day. Every day."   the fun wears off
  allday({ u, t, d, at }) {
    field(); const E = at(4, 7) - .05, n = sm(seg(u, E, E + .2)); day({ col: 0xffc890, i: 3.4 }); look(0, 1.0, 4.3, 0, 1.4, 0, 52, 0); star.show({ spin: t * .8, t, loud: 1, shades: true, scream: .5 + .4 * HEAD(t), guitar: true, strum: Math.sin(t * 18.8), tilt: Math.sin(t * 9.4) * .1 }, 0, 2.75, -2.4, 1.1, { fill: .6, noShadow: true }); blast(t, 0, 2.7, -2.8, 6, 0xff7ab0, 5, 1.6);
    [[mia, -.62, 0, 'mia'], [gran, .02, .25, 'gran'], [joe, .66, 0, 'joe']].forEach(([a, x, z, k], i) => a.show({ ...COVER[k], look: 0, bob: 26 + Math.sin(u * 40 + i) * 3, eyes: { lid: .5, open: .95, gy: .2 }, mood: n > .5 ? 'wavy' : 'flat', brow: .2, worry: 1, tilt: [.06, 0, -.06][i] }, x, 0, z, .93)); return { fo: 4.2, ap: .005 };
  },
  // "You'd have to shout just to say hello."
  hello({ u, t, d, at }) {
    field(); const S1 = at(5, 3) - .1, S2 = at(5, 7) + .28, a = back(seg(u, S1, S1 + .16)), b = back(seg(u, S2, S2 + .16)); day(); const j = Math.sin(u * 60) * .008; look(j, 1.2, 3.9 - .2 * u / d, 0, 1.32, 0, 50, 0); star.show({ spin: t * .8, t, loud: 1, shades: true, scream: .5 + .4 * HEAD(t) }, .1, 3.6, -6, 1.5, { fill: .6, noShadow: true }); blast(t, .1, 3.6, -5.9, 5, 0xffb84a, 6, 1.4);
    const on = u > S1 && u < S2; joe.show({ look: .8, lean: 30 * cl(a), hR: [205, -560], bR: 1, hL: [-150, -300], gR: 'open', mood: on ? 'o' : 'flat', mouth: on ? .9 + .1 * Math.sin(u * 40) : 0, eyes: on ? { open: .05 } : { gx: .8 }, brow: on ? -.6 : .3, bob: -HEAD(u * 1.4, on ? 14 : 0) }, -.52, 0, 0, .98); mia.show({ look: -.6, lean: -20 * cl(b), hL: [-200, -520], bL: -1, hR: [150, -280], gL: 'open', mood: b > .3 ? 'o' : 'flat', mouth: .8, eyes: { gx: -.8, open: b > .3 ? .9 : 1.1 }, brow: b > .3 ? -.7 : .6 }, .52, 0, 0, 1);
    if (a > .02) say.show({ k: a * (1 + (on ? Math.sin(u * 50) * .02 : 0)), side: -1, text: 'HELLO!', col: '#e0402e', w: 300 }, -.3, 1.92, .2, .7); if (b > .02) say2.show({ k: b, side: 1, text: 'WHAT?', w: 280 }, .34, 1.5, .3, .64); return { fo: 3.8, ap: .006 };
  },
  // "And if the Sun went out?"
  out({ u, t, d, at }) {
    const s = void_(), O = at(6, 5) - .02, off = u > O, sk = shake(u, O, .03, .4), fl = off && u < O + .22 && Math.sin(u * 90) > 0; dark(off && !fl ? { i: .9, amb: .7, fill: .22, col: 0x9fb0ff } : {}); look(sk[0], .1, 4.2 - .2 * u / d, 0, .05, 0, 50, 0); s.earth.visible = false;
    star.show({ spin: t * (off ? 0 : .8), t, loud: off ? 0 : 1, shades: !off, scream: off ? 0 : .5 + .4 * HEAD(t), guitar: true, strum: off ? 0 : Math.sin(t * 18.8), off: off && !fl ? 1 : 0, eyes: { gx: 0, gy: .2, open: 1.2, pupil: .6 }, mood: 'wavy', brow: 1, tilt: off ? 0 : Math.sin(t * 9.4) * .08 }, 0, .1, 0, .98); if (!off) blast(t, 0, .1, -.6, 7, 0xff7ab0, 4, 1.6); else puff(0, 24, u, O, 0, .1, .4, 1.5, .5, '#8a86a0', { life: .9, rise: 1 }); return { fo: 4.1, ap: .004, blm: off ? .2 : .5 };
  },
  // "The light would stop in eight minutes."
  dark({ u, t, d, at }) {
    const s = field(), M = at(7, 6) - .05, n = u > M, r = sm(seg(u, M + .1, M + .35)); if (n) { s.dome.material.color.set(0x1a1a3a); dark({ from: [-6, 12, 8], col: 0x8fa8ff, i: 1.1, amb: .75, ground: 0x2a3a5a, fog: [0x0f1230, 14, 90], fill: .32 }); } else day(); look(.05, 1.1, 4.4 - .2 * u / d, 0, 1.35, 0, 51, 0); if (!n) star.show({ spin: t * .5, shades: true, mood: 'smile', mouth: .4, scream: .6, t, loud: 1 }, 0, 2.95, -4, 1.3, { fill: .6, noShadow: true }); blast(t, 0, 2.95, -4, 6, n ? 0x9f8aff : 0xffb84a, 6, 1.4);
    [[mia, -.5, 0, 'mia'], [joe, .5, 0, 'joe']].forEach(([a, x, z, k], i) => a.show({ ...(r > .4 && r < 1.1 && u < M + .95 ? { hL: [-190, -330], hR: [190, -330], gL: 'open', gR: 'open' } : COVER[k]), look: (i ? -1 : 1) * .3 * r, eyes: n ? { gy: -.5, open: 1.3, pupil: 1.25 } : { open: .9, lid: .4 }, mood: n ? 'o' : 'wavy', mouth: .3, brow: n ? .8 : 0, worry: 1 }, x, 0, z, .98)); return { fo: 4.2, ap: .005 };
  },
  // "The noise would go on for fourteen years."
  years({ u, t, d, at }) {
    const s = field(), F = at(7, 11), E = at(7, 13), n = Math.max(1, Math.min(14, Math.floor(1 + 13 * seg(u, .25, E)))), q = n / 14; s.dome.material.color.set(0x1a1a3a); dark({ from: [-6, 12, 8], col: 0x9fb4ff, i: 1.3, amb: .85, ground: 0x2a3a5a, fog: [0x0f1230, 14, 90], fill: .36, bulbs: [[0, 2.4, 1.6, 0xffc070, 3, 7]] }); look(Math.sin(u * 60) * .006, 1.12, 4.2 - .2 * u / d, 0, 1.3, 0, 50, 0); blast(t, 0, 2.95, -4, 6, 0x9f8aff, 6, 1.4);
    const flip = (13 * seg(u, .25, E)) % 1; cal.show({ n }, .02, 1.42, -.3, .98, { tilt: Math.sin(flip * 6.28) * .03 }); joe.show({ ...COVER.joe, eyes: { lid: .5, open: .95 }, mood: 'flat', worry: 1, bob: 30 }, .66, 0, .3, .92); mia.show({ ...COVER.mia, eyes: { lid: .5, open: .95, gx: .4 }, mood: 'wavy', worry: 1, bob: 30 }, -.64, 0, .3, .94);
    beard.show({ k: q }, .66, 1.02, .42, .92); return { fo: 4, ap: .005 };
  },
  // "So next time it's nice and quiet, say thank you to empty space."   ...bliss, until Joe arrives
  quiet({ u, t, d, at }) {
    field(); const T1 = at(8, 7) - .1, J = at(8, 12) + .62, B = J + .55, on = u > B, w = seg(u, J, J + .45), sk = on ? Math.sin(u * 70) * .02 : 0; day(); look(.05 + sk, 1.05 + sk * .7, 4.5 - .25 * seg(u, 0, J), 0, 1.36, 0, 51, 0); star.show({ spin: t * .15, mood: 'smile', mouth: .15, eyes: on ? { gx: .3, gy: .7, open: 1.3 } : { open: blink(t), gy: .4 }, brow: on ? 1 : .5, look: 0 }, -.1, 2.95, -4, 1.25, { fill: .6, noShadow: true });
    const th = sm(seg(u, T1, T1 + .25)) * (1 - sm(seg(u, J - .1, J + .2))); mia.show({ ...(on ? COVER.mia : { hL: [-150, -260], hR: [lerp(150, 205, th), lerp(-260, -760 + Math.sin(u * 12) * 20, th)], gR: 'open' }), look: on ? .5 : 0, eyes: on ? { gx: .8, open: 1.3, pupil: .5 } : { open: u < T1 ? .06 : 1, gy: -.8 * th }, mood: on ? 'teeth' : 'smile', mouth: .35, brow: on ? 1 : .5, bob: Math.sin(t * 1.8) * 5 }, -.45, 0, 0, 1);
    joe.show({ look: -.5, eyes: { open: on ? .05 : 1, gx: -.6 }, mood: 'smile', mouth: 0, brow: .7, hR: [90, -470], hL: [-130, -500], propL: horn(on ? 1 + Math.sin(u * 50) * .05 : 1), puff: on, bob: -Math.abs(Math.sin(u * 16)) * 20 * (1 - w) }, lerp(2.3, .6, eo(w)), 0, .1, 1); if (on) for (let i = 0; i < 4; i++) { const k = ((u - B) * 1.6 + i / 4) % 1; ring(i, .1 - k * .9, 1.05, .35, .15 + k * .5, 1 - k, 0xffe08a, .5, 1); }
    bird.show({ look: on ? -.1 : -.4, eyes: { lid: on ? .45 : .2, open: blink(u + .5), gx: on ? 0 : -.4 }, beak: 0 }, .05, 0, .55, .7); return { fo: 4.3, ap: .005 };
  },
};
const beard = new Actor((c, p) => { const h = 60 + 330 * p.k; blob(c, c => { c.moveTo(-78, -40); c.quadraticCurveTo(-90, h * .5, -20, h); c.quadraticCurveTo(10, h + 20, 24, h * .9); c.quadraticCurveTo(92, h * .5, 78, -40); c.quadraticCurveTo(0, 26, -78, -40); c.closePath(); }, '#c96a2a', 11); }, 2, { w: 260, h: 540, ox: 130, oy: 90 });
const horn = k => (c, x, y) => { c.save(); c.translate(x, y - 24); c.rotate(.12); c.scale(k, k); line(c, 34, INK, c => { c.moveTo(90, 0); c.lineTo(-150, 0); }); line(c, 17, '#ffc83a', c => { c.moveTo(90, 0); c.lineTo(-150, 0); }); blob(c, c => { c.moveTo(-140, -14); c.quadraticCurveTo(-200, -20, -250, -92); c.lineTo(-250, 92); c.quadraticCurveTo(-200, 20, -140, 14); c.closePath(); }, '#ffc83a', 12); blob(c, c => c.roundRect(-70, 4, 120, 46, 22), '#ffc83a', 10); for (const i of [0, 1, 2]) blob(c, c => c.roundRect(-52 + i * 34, -36, 18, 36, 5), '#fff3dc', 7); c.restore(); };
export default shots;
