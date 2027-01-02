// The Bus That Jumped Tower Bridge, London, 1952. See eiffel-tower/shots.js for how shots work.
import '../../sets/bridge.js';
import { back, bounce, cl, ei, eo, hash, lerp, seg, sm } from '../../engine/kit.js';
import { Actor, look, mood, puff, shake, use } from '../../engine/stage.js';
import { snow, splash, spray } from '../../engine/fx.js';
import { blob, cast, line } from '../../engine/rigs.js';
import { duck } from '../../engine/creatures.js';
import { mug } from '../../engine/props.js';
import { put } from '../../engine/print.js';

const A = n => new Actor(cast(n)), crew = n => new Actor((c, p) => cast(n)(c, { ...p, hatY: (p.hatY || 0) + 26 })), albert = crew('albert'), clippie = crew('clippie'), wife = A('wife'), gran = A('gran'), dandy = A('dandy'), watch = A('copTall'), boss = A('tall'), INK = '#2a1526';
const bird = new Actor(duck, 3, { w: 560, h: 420, ox: 270, oy: 380 });
const cup = new Actor((c, p) => mug(p.t, '#fffaf0', 'TEA')(c, 0, -34), 3, { w: 200, h: 240, ox: 100, oy: 225 });
const boot = new Actor((c, p) => { // a leg and a very serious shoe
  line(c, 200, INK, c => { c.moveTo(-40, -200); c.lineTo(-150, -900); }); line(c, 172, '#2b3048', c => { c.moveTo(-40, -200); c.lineTo(-150, -900); }); blob(c, c => { c.moveTo(-150, -10); c.lineTo(-150, -190); c.quadraticCurveTo(-40, -240, 50, -190); c.bezierCurveTo(110, -130, 250, -140, 260, -40); c.quadraticCurveTo(262, -10, 230, -10); c.closePath(); }, '#3a2a30', 14); line(c, 10, '#7a5a5a', c => { c.moveTo(60, -160); c.quadraticCurveTo(150, -130, 190, -110); }); line(c, 22, INK, c => { c.moveTo(-150, -8); c.lineTo(240, -8); });
}, 2, { w: 800, h: 900, ox: 420, oy: 880 });
const note = (word, s = 1, side = 1) => (c, x, y) => { c.save(); c.translate(x + side * 88 * s, y - 20); c.rotate(-.06 * side); c.scale(s, s); blob(c, c => c.roundRect(-120, -62, 240, 124, 8), '#dff0dc', 10); c.strokeStyle = '#4f8a6a'; c.lineWidth = 5; c.strokeRect(-104, -46, 208, 92); put(c, word, 0, 6, 82, 'Cap', '#2f6a4a', 190); c.restore(); };

const blink = t => (t * .55) % 1 > .95 ? .05 : 1, arc = x => Math.sin(cl(x) * Math.PI);
const dusk = o => mood({ from: [9, 8, 7], col: 0xffc08a, i: 4.0, sky: 0x9a9ae0, ground: 0x8a5a6a, amb: 1.75, fog: [0xd9a0a0, 45, 170], size: 12, fill: .34, ...o });
const set = (...n) => { const s = use('bridge'); s.only(...n); s.open(0, 0, 0); return s; };
// the jump itself: k from 0 (nose at the edge) to 1 (wheels down on the other side); returns [y, z, pitch]
const leap = (k, a) => { const y0 = Math.sin(a) * 7.1, z0 = 9 - Math.cos(a) * 7.1; return [lerp(y0, .02, k * k) + Math.sin(k * 3.14) * .75, lerp(z0, -3.9, k), lerp(a, -.1, sm(k))]; };
const ramp = (r, a) => [Math.sin(a) * r, 9 - Math.cos(a) * r, a];
const wind = (t, x, y, z, w = 5) => snow((i, o) => { if (i > 60) return false; const k = (t * (1.8 + hash(i)) + hash(i + 3)) % 1; o.position.set(x + (hash(i + 1) - .5) * w, y + (hash(i + 2) - .5) * w, z + (k - .5) * 14); o.scale.set(.6, .6, 26 * Math.sin(k * 3.14)); });

const shots = {
  // "In 1952, a London bus jumped over Tower Bridge."
  title({ u, t, d, at }) {
    const s = set('bus'), J = at(0, 5) - .12, a = .26, k = seg(u, J, d + 1.1) * .72; s.open(a, .03, 1.6); s.flow(t); dusk({ at: [0, 2, 0], from: [9, 9, -4] });
    const p = u < J ? ramp(lerp(3.0, 7.1, ei(seg(u, -.6, J))), a) : leap(k, a), sk = u < J ? Math.sin(u * 40) * .012 : 0; s.drive(-.3, p[0], p[1], p[2], { spin: u * 14, scared: u > J - .5, bob: Math.abs(Math.sin(u * 17)) * .04 * (u < J ? 1 : 0), roll: u > J ? Math.sin(u * 2) * .04 : 0 });
    const m = sm(seg(u, .3, J)); look(lerp(5.6, 4.4, m), lerp(1.5, -.35, m) + sk, lerp(-1.4, -6.3, m) - .1 * u, -.3, lerp(2.3, 3.0, m), lerp(5.0, 1.0, m) - .8 * seg(u, J, d), 54, lerp(-.05, .06, u / d)); if (u > J) wind(t, 1, 3, 0); return { fo: 7, ap: .004, n: u > J - .1 && u < J + .4 ? 3 : 1 };
  },
  // "Really. With about twenty people on board."
  really({ u, t, d, at }) {
    const s = set('bus'), N = at(1, 3) - .05; s.flow(t); dusk({ at: [0, 1, 17] }); s.drive(-.4, 0, 18.5 - u * 1.0, 0, { spin: u * 5, bob: Math.abs(Math.sin(u * 9)) * .03, sway: Math.sin(u * 4.5) * .012 }); const z = 18.5 - u; look(lerp(5.0, 4.4, u / d), 2.0, z - 1.2 + u * .4, -.2, 1.95, z - .1, 56, .02);
    clippie.show({ look: .3, hR: [160, -690 + Math.sin(u * 12) * 40], gR: 'open', hL: [-130, -330], mood: 'smile', mouth: .5, eyes: { open: blink(u) }, brow: .5 }, .82, .32, z + 2.05, .82); return { fo: 4.4, ap: .005 };
  },
  // "Tower Bridge opens in the middle, to let ships through."
  opens({ u, t, d, at }) {
    const s = set('ship'), O1 = at(2, 2) - .1, k = sm(seg(u, O1, O1 + 1.2)); s.flow(t); s.open(k * 1.15, k * 1.15, 0); dusk({ at: [0, 4, 0], from: [18, 14, 8], size: 24 }); s.ship.visible = true; s.ship.position.set(lerp(-26, 7, sm(seg(u, .5, d + .4))), -3.7 + Math.sin(t * 2) * .08, 0); s.ship.scale.setScalar(1.6); s.ship.rotation.z = Math.sin(t * 1.7) * .02; look(lerp(47, 43, u / d), 1.5, 11, 0, 2.6, .3, 48, 0); return { fo: 44, ap: .002 };
  },
  // "So before it moves, somebody stops the traffic."
  stops({ u, t, d, at }) {
    const s = set('bus', 'post'), H = at(3, 5) - .12, h = back(seg(u, H, H + .18)), stop = eo(seg(u, 0, H + .25)); s.flow(t); dusk({ at: [0, 0, 6], from: [6, 9, -9] }); s.drive(-.75, 0, lerp(14, 9.4, stop), 0, { spin: stop * 9, dip: -arc(seg(u, H, H + .35)) * .035 }); s.post.position.set(1.25, 0, 3.2); s.bell.rotation.z = Math.sin(u * 22) * .55; look(.35, 1.25, -.5 + .2 * u / d, .2, 1.32, 5, 50, -.02);
    watch.show({ look: 0, hR: [lerp(170, 215, h), lerp(-330, -780, h)], gR: 'open', hL: [-210, -640 + Math.sin(u * 22) * 20], mood: 'o', mouth: h * .8, brow: -.6, eyes: { open: 1.05 } }, .42, 0, 3.3, 1.02); return { fo: 3.9, ap: .006 };
  },
  // "But that day? Nobody did."
  nobody({ u, t, d, at }) {
    const s = set('bus', 'post', 'stool'), N = at(4, 3) - .08, zoom = ei(seg(u, N - .35, N + .55)); s.flow(t); dusk({ at: [0, 0, 5], from: [6, 9, -9] }); s.post.position.set(1.0, 0, 3.2); s.stool.position.set(.28, 0, 3.3); cup.show({ t }, .28, .485, 3.32, .8); look(.45, .95, .6 + .1 * u, .32, .92, 3.4, 50, 0);
    s.drive(-1.25, 0, lerp(17, -4, zoom), 0, { spin: u * 20, bob: Math.abs(Math.sin(u * 20)) * .03 }); const turn = sm(seg(u, N, N + .15)); bird.show({ look: lerp(.5, 0, turn), eyes: { gx: lerp(.6, 0, turn), lid: .4, open: blink(u) }, flap: arc(seg(u, N, N + .4)) * .5, bob: -arc(seg(u, N, N + .3)) * 20 }, .82, 0, 2.9, .85); if (zoom > .1) wind(t, -1, 1.2, 2, 2.2); return { fo: 2.9, ap: .008, n: zoom > 0 && zoom < 1 ? 4 : 1 };
  },
  // "Albert Gunter was driving the number 78,"
  albert({ u, t, d, at }) {
    const s = set('cab'), N = at(5, 4); s.flow(t); s.cab.position.set(0, 0, 4.4); dusk({ at: [0, 1, 4], from: [5, 7, -10] }); const j = Math.abs(Math.sin(u * 9)) * .014; look(.1, 1.5 + j, 1.15 + .2 * u / d, 0, 1.45, 4.4, 47, .012 * Math.sin(u * 4)); s.wheel.rotation.z = Math.sin(u * 2.4) * .25;
    const w = Math.sin(u * 2.4) * 40; albert.show({ look: Math.sin(u * 1.6) * .3, bob: j * 300 + 0, hL: [-150, -505 - w], hR: [150, -505 + w], mood: 'smile', mouth: Math.max(0, Math.sin(u * 11)) * .5, brow: .5 + .3 * Math.sin(u * 5), eyes: { open: blink(u), gx: Math.sin(u * 1.6) * .5 }, tilt: Math.sin(u * 5.5) * .04 }, 0, -.12, 4.52, 1.25, { yaw: Math.PI }); return { fo: 3.3, ap: .008 };
  },
  // "when the road started to rise."
  rise({ u, t, d, at }) {
    const s = set('bus'), R = at(5, 10) - .15, a = .22 * sm(seg(u, R, d + .1)); s.flow(t); s.open(a, 0, 1.6 * seg(u, R, R + .5)); dusk({ at: [0, 1, 3], from: [10, 9, -2] }); const p = ramp(lerp(3.6, 5.0, u / d), a); s.drive(-.3, p[0], p[1], p[2], { spin: u * 5, scared: u > R + .35 }); look(7.2, .6, -4.2 + u * .3, -.2, 1.5, 2.6, 52, -.03); puff(0, 12, u, R, 1.5, -.1, .4, 1, .4, '#e8c0b0', { life: 1 }); return { fo: 9.5, ap: .004 };
  },
  // "Brake, and the bus might end up in the river."   (only in Albert's head)
  river({ u, t, d, at }) {
    const s = set('bus'), H = at(6, 9) - .12, k = seg(u, .3, H), hit = u > H, a = .24, sk = shake(u, H, .12, .6); s.flow(t); s.open(a, 0, 5); dusk({ at: [0, -1, 0], from: [9, 10, 4], col: 0xc8d8ff }); const f = k * k, y = lerp(1.5, -4.2, f), sink = hit ? -(u - H) * 1.6 : 0; s.drive(-.2, y + sink, lerp(3.2, .1, Math.sqrt(k)), lerp(a, -1.25, sm(k)), { scared: true, spin: u * 9 });
    look(8.4 + sk[0], -1.1 + sk[1], -2.6, 0, -1.7, .6, 56, .04); splash((i, o) => spray(o, i, u, H - .03, -.1, -3.9, .3, 2.6, 1.3) !== false ? (o.scale.multiplyScalar(3), undefined) : false); puff(0, 40, u, H, 0, -3.8, .3, 2.4, 1.1, '#e4eeff', { life: 1, alpha: .8, rise: 1.6 });
    bird.show({ swim: 1, look: -.5, bob: Math.sin(t * 3) * 8 - (hit ? arc(seg(u, H + .1, H + .6)) * 160 : 0), eyes: { gy: hit ? 0 : -1, gx: -.6, open: 1.2, lid: hit ? .4 : 0 }, flap: hit ? arc(seg(u, H + .1, H + .6)) : 0 }, 2.6, -3.95, -1.2, 1.5); return { fo: 9, ap: .004, sat: .35, tint: [.82, .95, 1.25], vig: 1.5, n: (k > .3 && !hit) || (hit && u < H + .15) ? 3 : 1 };
  },
  // "So Albert did the opposite."
  foot({ u, t, d, at }) {
    const s = set('cab'), O1 = at(7, 4) - .05, g = back(seg(u, O1, O1 + .2)), z = sm(seg(u, 0, d)); s.flow(t); s.cab.position.set(0, 0, 4.4); dusk({ at: [0, 1, 4], from: [5, 7, -10] }); look(.05 + Math.sin(u * 37) * .008, 1.55 + Math.sin(u * 43) * .008, lerp(1.4, 2.1, z), 0, 1.58, 4.4, 47, lerp(.05, .14, z)); s.wheel.rotation.z = Math.sin(u * 30) * .03;
    albert.show({ look: 0, hL: [-140, -520], hR: [140, -520], mood: g > .5 ? 'teeth' : 'wavy', mouth: .5, brow: lerp(1, -1, g), worry: 1 - g, eyes: { open: lerp(1.35, .8, g), pupil: lerp(.5, 1, g) }, sweat: 1 - cl(g), time: u, hatY: arc(seg(u, O1, O1 + .25)) * 20 }, 0, -.12, 4.52, 1.25, { yaw: Math.PI }); return { fo: 2.9, ap: .009 };
  },
  // "He put his foot down."
  stomp({ u, t, d, at }) {
    const s = set('pedal'), D = at(7, 9) - .06, k = ei(seg(u, D - .2, D)), hit = u > D, sk = shake(u, D, .06, .5); s.pedal.position.set(0, 0, 50); dusk({ at: [0, 0, 50], from: [3, 6, 9], size: 5, amb: 2.6, i: 5 }); s.pad.rotation.x = hit ? .14 : -.05; look(.9 + sk[0], 1.15 + sk[1], 52.7, .08, .52, 49.9, 48, lerp(-.06, .06, u / d));
    boot.show({}, .02, hit ? .16 : lerp(1.0 + Math.sin(u * 5) * .04, .2, k), 50.12, .92); puff(0, 14, u, D, .1, .1, 50, .9, .35, '#f0d8c0', { life: .6 }); return { fo: 2.9, ap: .012, n: k > 0 && !hit ? 4 : 1 };
  },
  // "The bus flew off the edge, and dropped onto the other side."
  flew({ u, t, d, at }) {
    const s = set('bus'), F = at(8, 2) - .1, L = at(8, 7) + .08, k = seg(u, F, L), a = .26, hit = u >= L, r = eo(seg(u, L, d)), sk = shake(u, L, .16, .7); s.flow(t); s.open(a, 0, 1.6); dusk({ at: [0, 1, -1], from: [10, 10, 2] });
    const p = u < F ? ramp(lerp(3.4, 7.1, seg(u, -.1, F)), a) : hit ? [0, lerp(-3.9, -6.6, r), 0] : leap(k, a), q = u - L; s.drive(-.2, p[0], p[1], p[2], { spin: u * 20, scared: true, bob: hit ? Math.abs(Math.sin(q * 9)) * .3 * Math.exp(-q * 3.5) : 0, dip: hit ? Math.sin(q * 11) * .07 * Math.exp(-q * 3) : 0, sway: hit ? Math.sin(q * 13) * .06 * Math.exp(-q * 2.5) : 0 });
    look(lerp(10.6, 9.4, u / d) + sk[0], 1.2 + sk[1], lerp(-.6, -5.4, sm(seg(u, F, d))), 0, lerp(1.7, 1.2, k), lerp(1.4, -6.1, sm(seg(u, F - .2, L + .7))), 50, .02); puff(0, 40, u, L, .4, 0, -4, 1.8, .8, '#f0d0c0', { life: 1 }); if (!hit && k > 0) wind(t, 1, 2.4, 0, 4);
    bird.show({ swim: 1, look: -.5, flap: Math.abs(Math.sin(t * 12)), eyes: { gx: -.8, lid: .35 } }, 1.8, 4.3 + Math.sin(t * 3) * .1, lerp(1.6, -5.2, sm(seg(u, F, d))), 1.1); return { fo: 9.6, ap: .003, n: (k > 0 && k < .3) || (hit && q < .2) ? 3 : 1 };
  },
  // "Some people were hurt. But everyone survived."
  alive({ u, t, d, at }) {
    const s = set('bus'), S = at(9, 5) - .05, c = back(seg(u, S, S + .2)); s.flow(t); dusk({ at: [0, 0, -15], from: [6, 9, 9] }); s.drive(-.95, 0, -19.4, 0, { roll: .035, yaw: Math.PI - .28 }); look(.1, 1.25, -11.2 - .25 * u / d, 0, 1.2, -16, 51, .01); const P = [[clippie, -.78, -15.8, 1], [gran, -.18, -15.3, 0], [dandy, .8, -16, 2], [albert, .42, -15.5, 3]];
    P.forEach(([a, x, z, i]) => { const w = Math.sin(u * 5 + i * 2) * (1 - cl(c)); a.show({ look: w * .4, lean: w * 16, mood: c > .5 ? 'smile' : 'wavy', mouth: c > .5 ? .8 : .3, brow: c > .5 ? .8 : .2, worry: 1 - cl(c), eyes: c > .5 ? { open: i % 2 ? .06 : 1.1 } : { gx: Math.sin(u * 7 + i), gy: Math.cos(u * 7 + i), open: 1.15 }, hL: c > .3 ? [-190, lerp(-300, -800, cl(c)) + Math.sin(u * 14 + i) * 24] : i === 1 ? [-110, -600] : [-150, -280], hR: c > .3 ? [190, lerp(-300, -800, cl(c)) - Math.sin(u * 14 + i) * 24] : i === 0 ? [90, -500] : [150, -280], gL: c > .3 && 'open', gR: c > .3 && 'open', hatA: (i - 1) * .1, hatY: c > .5 ? 24 + Math.abs(Math.sin(u * 9 + i)) * 18 : 0, bob: -Math.abs(Math.sin(u * 10 + i)) * 22 * cl(c) }, x, 0, z, .98, { tilt: w * .05 }); }); for (let i = 0; i < 4; i++) puff(i * 10, 10, u, i * .5 - .4, -.9, 1.4, -17, .5, .5, '#b8a8b0', { life: 1.5, rise: 1.6 }); return { fo: 4.4, ap: .005 };
  },
  // "And Albert's reward? Ten pounds."
  reward({ u, t, d, at }) {
    const s = set('bus'), T1 = at(10, 3) - .05, g = back(seg(u, T1, T1 + .2)), meh = sm(seg(u, T1 + .35, T1 + .5)); s.flow(t); dusk({ at: [0, 0, -15], from: [6, 9, 9] }); s.drive(-1.0, 0, -20.5, 0, { yaw: Math.PI }); look(0, 1.35, -11.9 - .25 * u / d, 0, 1.24, -16, 49, -.01);
    boss.show({ look: .5, hR: [lerp(120, 250, g), lerp(-430, -560, g)], propR: g > .1 && note('£10', .9), hL: [-160, -300], mood: 'smile', mouth: .5, brow: .6, eyes: { gx: .6, open: blink(u) }, lean: 14 * g }, -.6, 0, -15.6, .98); albert.show({ look: -.5, eyes: { gx: -.6, gy: g > .5 ? .2 : 0, open: lerp(1.25, .9, meh), lid: meh * .35 }, mood: meh > .5 ? 'flat' : 'smile', mouth: .8, brow: lerp(.9, -.1, meh), hL: [-130, lerp(-560, -400, g)], hR: [130, lerp(-560, -300, g)], gL: 'open', gR: 'open', bob: g < .5 ? -Math.abs(Math.sin(u * 9)) * 16 : 0 }, .5, 0, -15.5, 1.02); return { fo: 3.7, ap: .007 };
  },
  // "And a day off."
  dayoff({ u, t, d, at }) {
    const s = set('chair', 'bus'); s.flow(t); dusk({ at: [0, 0, -15], from: [6, 9, 9] }); s.chair.position.set(0, 0, -15.6); s.chair.scale.setScalar(1.15); s.drive(-.2, 0, -21 + .0, 0, { yaw: Math.PI, sway: Math.sin(u * 30) * .01 }); look(.15, 1.15, -12 - .1 * u, 0, 1.0, -16, 49, .02); const D = at(10, 8);
    albert.show({ bob: 90, fL: [-90, -20, -.5], fR: [100, -20, .5], hR: [170, -470], propR: mug(t, '#ffd24a', 'BOSS'), hL: [-200, -330], mood: 'smile', mouth: .4, eyes: { open: .06 }, brow: .6, tilt: Math.sin(u * 4) * .04 }, 0, .16, -15.35, 1.0); bird.show({ look: -.4, eyes: { lid: .5 } }, .78, 0, -15.2, .8, { flip: true }); return { fo: 3.5, ap: .008 };
  },
  // "He said he'd keep five for himself, and give five to his wife."   ...and then the road starts to rise again
  wife({ u, t, d, at }) {
    const s = set('bus'), M = at(11, 4) - .05, G = at(11, 9) - .05, W = at(11, 12) + .42, R = W + .62, m = back(seg(u, M, M + .2)), g = sm(seg(u, G, G + .3)), snatch = back(seg(u, W, W + .14)), k = sm(seg(u, R, d + .2)), sk = shake(u, R, .035, .9), a = k * .2, H = z => Math.sin(a) * (9 - z); s.flow(t); s.open(a, 0, k); dusk({ at: [0, 0, 5], from: [6, 9, 9] }); s.drive(-1.0, 0, 3, 0, {}); s.bus.visible = false;
    look(.05 + sk[0], 1.4 + sk[1], 9.3 - .3 * seg(u, 0, R), 0, 1.28, 5, 49, lerp(0, .17, k)); const al = u > R + .12, gl = Math.sin(u * 30) * 3 * (u > R ? 1 : 0);
    albert.show({ look: al ? 0 : g > .3 ? .6 : .1, lean: al ? -k * 60 : 0, hL: al ? [-230, -560] : [lerp(-140, -170, m), lerp(-330, -640, m)], propL: snatch < .5 && m > .1 && note('£5', .72, .2), hR: al ? [230, -560] : [lerp(150, 235, g), lerp(-300, -430, g)], propR: g > .05 && u < G + .55 && note('£5', .72), gL: snatch > .5 && 'open', gR: g > .9 && 'open', mood: al ? 'teeth' : snatch > .5 ? 'o' : 'smile', mouth: snatch > .5 ? .5 : .4, brow: al ? 1 : snatch > .5 ? .9 : .5, worry: al ? 1 : 0, eyes: al ? { gy: .9, open: 1.35, pupil: .5 } : snatch > .5 ? { gx: .7, open: 1.2 } : { gx: g * .7, open: blink(u) }, bob: gl }, -.5, H(5.2), 5.2, 1.02);
    wife.show({ look: al ? 0 : -.5, lean: al ? -k * 60 : 0, hL: al ? [-210, -560] : snatch > .1 ? [lerp(-420, -110, seg(u, W + .1, W + .3)), lerp(-640, -520, seg(u, W + .1, W + .3))] : [-130, -300], hR: al ? [210, -640] : u > G + .5 ? [120, -470] : [150, -300], propR: u > G + .5 && note('£5', .72), propL: snatch > .1 && note('£5', .72, -1), mood: al ? 'o' : 'smile', mouth: al ? .8 : .5, brow: al ? 1 : .6, eyes: al ? { gy: .9, open: 1.35, pupil: .5 } : { gx: -.6, open: snatch > .5 ? .06 : blink(u + .5) }, bob: gl }, .52, H(5.1), 5.1, 1.02);
    bird.show({ look: al ? .1 : -.3, eyes: { gx: al ? 0 : -.6, lid: .42, open: blink(u + .3) }, bob: gl }, .02, H(5.75), 5.75, .62); puff(0, 14, u, R, 0, 0, 4, 1.4, .4, '#f0d0c0', { life: .9 }); return { fo: 4, ap: .006 };
  },
};
export default shots;
