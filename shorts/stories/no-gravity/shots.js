// What if gravity quit for one second? See eiffel-tower/shots.js for how shots work.
import { RIM } from '../../sets/court.js';
import { back, bounce, cl, ei, eo, hash, lerp, seg, sm } from '../../engine/kit.js';
import { Actor, look, mood, puff, shake, use } from '../../engine/stage.js';
import { flakes, snow } from '../../engine/fx.js';
import { blob, cast, line } from '../../engine/rigs.js';
import { dog, duck } from '../../engine/creatures.js';
import { mug } from '../../engine/props.js';
import { put } from '../../engine/print.js';

const A = n => new Actor(cast(n)), mia = A('mia'), joe = A('joe'), gran = A('gran'), chef = A('chef'), INK = '#2a1526';
const bird = new Actor(duck, 3, { w: 560, h: 420, ox: 270, oy: 380 }), rex = new Actor(dog, 2, { w: 700, h: 560, ox: 320, oy: 520 });
const arrow = new Actor((c, p) => { // gravity itself
  c.save(); c.scale(1, p.k ?? 1); blob(c, c => { c.moveTo(-100, -560); c.lineTo(100, -560); c.lineTo(100, -230); c.lineTo(200, -230); c.lineTo(0, 0); c.lineTo(-200, -230); c.lineTo(-100, -230); c.closePath(); }, '#ff5a3c', 16); c.save(); c.translate(0, -330); c.rotate(-Math.PI / 2); put(c, 'GRAVITY', 26, 0, 96, 'Cap', '#fff8e6', 390); c.restore(); c.restore();
}, 2, { w: 460, h: 620, ox: 230, oy: 590 });
const note = new Actor(c => { line(c, 26, INK, c => { c.moveTo(0, 0); c.lineTo(0, -320); }); line(c, 12, '#b98a54', c => { c.moveTo(0, -4); c.lineTo(0, -320); }); c.translate(0, -170); blob(c, c => c.roundRect(-190, -400, 380, 260, 18), '#ffd15a', 14); put(c, 'BACK IN', 0, -325, 74, 'Cap', INK, 330); put(c, '1 SECOND', 0, -228, 84, 'Cap', '#d8352a', 330); }, 2, { w: 440, h: 620, ox: 220, oy: 595 });
const trail = new Actor((c, p) => { for (let i = 0; i < 22; i++) { const q = i / 21; if (q > p.k) break; c.fillStyle = INK; const x = lerp(-300, 300, q), y = -680 * 4 * q * (1 - q); c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.fillStyle = '#ffd15a'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); } }, 1.5, { w: 680, h: 760, ox: 340, oy: 730 });
const ruler = new Actor(c => { blob(c, c => c.roundRect(-75, -860, 150, 860, 8), '#ffd24a', 11); for (let i = 0; i <= 10; i++) { const y = -i * 80; line(c, 8, INK, c => { c.moveTo(-68, y); c.lineTo(i % 2 ? -12 : 14, y); }); if (i % 2 === 0 && i) put(c, String(i / 2), 42, y, 60, 'Cap', INK); } put(c, 'cm', 36, -44, 40, 'Cap', INK); }, 2, { w: 200, h: 900, ox: 100, oy: 880 });

const blink = t => (t * .55) % 1 > .95 ? .05 : 1, arc = x => Math.sin(cl(x) * Math.PI);
const day = o => mood({ from: [-8, 14, 11], col: 0xffeccc, i: 4.2, sky: 0xbcd8ff, ground: 0xc08a6a, amb: 1.6, fog: [0xf4e2d0, 40, 160], size: 9, ...o }), set = () => { const s = use('court'); s.reset(); return s; };
const UPS = (t, x, y, z, w = 2, h = 5, dir = 1) => snow((i, o) => { if (i > 50) return false; const k = (t * (1.4 + hash(i)) * dir + hash(i + 3) + 9) % 1; o.position.set(x + (hash(i + 1) - .5) * w, y + (k - .5) * h, z - hash(i + 2) * 1.5); o.scale.set(.35, 12 * Math.sin(k * 3.14), .35); });
const run = (p, amp = 1) => ({ fL: [Math.sin(p) * 130 * amp - 20, -40 - Math.max(0, Math.cos(p)) * 90 * amp, 0], fR: [-Math.sin(p) * 130 * amp + 20, -40 - Math.max(0, -Math.cos(p)) * 90 * amp, 0], hL: [-150 - Math.sin(p) * 60, -430 + Math.sin(p) * 60], hR: [150 - Math.sin(p) * 60, -430 - Math.sin(p) * 60] });
const FLY = { hL: [-250, -640], hR: [250, -640], gL: 'open', gR: 'open', fL: [-130, -50, -.4], fR: [130, -70, .4] };

const shots = {
  // "What if gravity quit for one second?"   the duck pulls the lever
  title({ u, t, d, at }) {
    const s = set(), Q = at(0, 3) + .02, k = u - Q, off = back(seg(u, Q - .1, Q + .1)), f = k > 0 ? 1 - Math.exp(-k * 1.6) : 0, sk = shake(u, Q, .06, .5); day(); look(.15 + sk[0], .95 + sk[1], 4.7 - .25 * u / d, 0, .8, 0, 52, lerp(0, .06, f));
    s.set(s.lever, -.42, 0, .55); s.lever.scale.setScalar(.8); s.pull(off); const h = seg(u, .55, Q - .1);
    bird.show({ look: k > 0 ? .1 : -.7, eyes: k > 0 ? { gx: 0, lid: .42 } : { gx: -.8, open: 1.05 }, flap: arc(seg(u, Q - .25, Q + .1)) * .9 + (k > .2 ? .15 + .1 * Math.sin(u * 20) : 0), bob: -arc(seg(u, Q - .2, Q + .1)) * 60, sL: k > 0 ? .5 : 0, sR: k > 0 ? .8 : 0 }, .3, f * .12, .7, .82);
    gran.show({ look: 0, ...(k > 0 ? FLY : {}), eyes: k > 0 ? { open: 1.3, pupil: .6 } : { open: blink(u) }, mood: k > 0 ? 'o' : 'smile', mouth: .7, brow: k > 0 ? 1 : .3, tilt: Math.sin(u * 3) * .06 * f }, -.82, f * .9, -1.6, 1); joe.show({ look: 0, ...(k > 0 ? { ...FLY } : { hR: [170, -240], hL: [-160, -240] }), eyes: k > 0 ? { open: 1.3, pupil: .6 } : { open: blink(u + 1) }, mood: k > 0 ? 'o' : 'smile', mouth: .8, brow: k > 0 ? 1 : .3 }, .78, f * 1.15, -1.5, 1, { tilt: -f * .22 });
    rex.show({ legs: k > 0 ? u * 18 : null, look: .3, ears: f, wag: Math.sin(u * 16), tongue: 1, eyes: { open: k > 0 ? 1.3 : 1 } }, -.05, f * 1.75, -2.3, .95, { tilt: f * .3 }); s.set(s.foot, .1, .17 + f * 1.1, -.7, f * 3, 0, f * 2); s.cakes.slice(0, 2).forEach((c, i) => k > 0 && s.set(c, [-.62, .55][i], .3 + f * [2.0, 1.75][i], -.5, f * 3 + i, 0, f * 2));
    puff(0, 14, u, Q, -.4, .7, .7, .7, .3, '#fff0c8', { life: .6 }); if (k > 0) UPS(t, 0, 1.2, -1, 3); return { fo: 4.2, ap: .004, n: k > -.08 && k < .25 ? 4 : 1 };
  },
  // "If you're standing still, almost nothing happens."
  still({ u, t, d, at }) {
    const s = set(), N0 = at(1, 5); day(); look(.1, 1.1, 3.8 - .4 * u / d, 0, 1.02, 0, 48, .01); const lift = seg(u, .1, d) * .018;
    gran.show({ look: lerp(-.3, .1, sm(seg(u, N0, N0 + .2))), eyes: { gx: lerp(-.7, 0, sm(seg(u, N0, N0 + .2))), lid: .2, open: blink(u + .4) }, mood: 'flat', brow: seg(u, N0 + .2, N0 + .4) * .5, hR: [110, -350], propR: mug(t, '#8f5ab0', 'GRAN'), hL: [-160, -230] }, -.05, lift, 0, 1.12);
    const p = seg(u, 0, d) * 2.4 - .6; rex.show({ legs: u * 14, ears: .8, tongue: 1, wag: Math.sin(u * 15), eyes: { open: 1.3 } }, lerp(-1.6, 1.6, seg(u, .1, d)), 1.35 + Math.sin(u * 2) * .1, -2, .9, { tilt: u * .7 }); s.set(s.foot, .7, .7 + u * .5, -1.3, u, u, 0); s.set(s.cakes[0], -.72, 1.5 + u * .2, -.7, u * 2, 0, .4); return { fo: 3.6, ap: .008 };
  },
  // "You'd float up less than two centimetres."
  two({ u, t, d, at }) {
    set(); const R = at(2, 3) - .05, k = sm(seg(u, .1, 1.3)); day({ at: [0, 0, 0], size: 4 }); look(.05, .24, 1.85 - .12 * u / d, .03, .15, 0, 46, .01); gran.show({ look: 0, fL: [-70, 0, k * -.06], fR: [70, 0, k * .06], hL: [-160, -230] }, -.14, k * .125, 0, 1.0); ruler.show({}, .3, (1 - back(seg(u, R, R + .22))) * 1, .15, .23);
    bird.show({ look: -.3, nod: .35, eyes: { gx: -.8, gy: .9, lid: .2 } }, .56, .0, -.75, .75, { flip: true }); return { fo: 1.75, ap: .014 };
  },
  // "But if you just jumped, you're in trouble."
  jumped({ u, t, d, at }) {
    set(); const J = at(3, 4) - .22, T1 = at(3, 7) - .05, k = u - J, y = k > 0 ? Math.min(k * 1.15, .55 + k * .32) : 0, real = sm(seg(u, T1, T1 + .15)); day(); look(-.1, .85 + y * .3, 4.1 - .3 * u / d, 0, .95 + y * .5, 0, 50, .03);
    const crouch = arc(seg(u, J - .35, J + .05)) * 80; joe.show({ look: real * .1, bob: crouch, ...(k > 0 ? { hL: [-210, -780], hR: [210, -780], gL: real > .5 && 'open', gR: real > .5 && 'open', fL: [-150, -120, -.6], fR: [140, -60, .5] } : { hL: [-190, -240 + crouch], hR: [190, -240 + crouch] }), mood: real > .5 ? 'o' : 'smile', mouth: real > .5 ? .7 : .9, brow: .8 + real * .2, worry: real, eyes: real > .5 ? { gy: .8, open: 1.35, pupil: .5 } : { open: k > 0 ? .06 : 1 } }, 0, y, 0, 1, { tilt: Math.sin(u * 3) * .04 }); puff(0, 12, u, J, 0, 0, .1, .7, .3, '#ffe9c8', { life: .6 }); if (k > 0) UPS(t, 0, 1.2, -.8, 2.4); return { fo: 4, ap: .006 };
  },
  // "Normally, gravity slows you down."
  slows({ u, t, d, at }) {
    set(); const J = .25, D = at(4, 4) - .02, q = u < D - .75 ? 0 : 0, p = cl((u - J) / (D - J)), x = lerp(-.62, .62, p), y = 1.31 * 4 * p * (1 - p) * .98, land = u - D, sk = shake(u, D, .03, .35); day(); look(.1 + sk[0], 1.1 + sk[1], 4.7 - .2 * u / d, 0, 1.18, 0, 50, 0); trail.show({ k: p }, 0, .55, -.3, 1.05, { noShadow: true });
    joe.show({ look: .4, bob: land > 0 ? arc(seg(land, 0, .3)) * 90 : 0, ...(p > 0 && p < 1 ? { hL: [-190, -700], hR: [190, -700], fL: [-90, -60, -.4], fR: [90, -40, .4] } : { hL: [-190, -300], hR: [190, -300] }), mood: 'smile', mouth: .5, brow: .5, eyes: { gy: p < .5 ? -.5 : .5 } }, x, y, 0, .86); const g = back(seg(u, at(4, 1) - .05, at(4, 1) + .18)); if (g > .02) arrow.show({ k: 1 + Math.sin(u * 14) * .03 }, x + (x > 0 ? -.52 : .52), Math.max(.35, y + .1), .25, .72 * g); puff(0, 10, u, D, .62, 0, .1, .6, .25, '#ffe9c8', { life: .6 }); return { fo: 4.6, ap: .004 };
  },
  // "Now, nothing does."
  nothing({ u, t, d, at }) {
    set(); const y = .15 + u * 1.15, B = at(4, 6) - .05; day(); look(-.25, .55, 4.2, 0, 1.15 + u * .25, 0, 52, -.05); note.show({}, -.42, 0, .5, .85 * back(seg(u, 0, .2)));
    joe.show({ look: -.2, ...run(u * 20, .7), eyes: { gy: .9, gx: -.5, open: 1.35, pupil: .5 }, mood: 'o', mouth: .6 + seg(u, B, B + .2) * .4, brow: 1, worry: 1 }, .3, y, -.2, 1, { tilt: Math.sin(u * 5) * .08 }); UPS(t, 0, 1.2, -.8, 2.6, 5, -1); return { fo: 4.1, ap: .006, n: 2 };
  },
  // "You sail up three metres,"
  sail({ u, t, d, at }) {
    const s = set(), y = .25 + 1.95 * (u / d); s.hoop.visible = false; day(); look(.1, y + .75, 3.9, .02, y + .75, 0, 50, .03 * Math.sin(u * 3)); s.set(s.mark, -.58, 0, .1); s.mark.scale.setScalar(1);
    joe.show({ look: -.1, ...FLY, hL: [-240, -560 + Math.sin(u * 14) * 80], hR: [240, -560 - Math.sin(u * 14) * 80], eyes: { gx: -.5, gy: .3, open: 1.25 }, mood: 'wavy', brow: .8, worry: 1 }, .28, y, 0, 1, { tilt: .06 + Math.sin(u * 4) * .05 }); bird.show({ look: -.4, flap: .3 + Math.abs(Math.sin(t * 11)) * .7, swim: 1, eyes: { gx: -.8, lid: .3 } }, .62, y + 1.35, -.5, .62); UPS(t, 0, y + .8, -.8, 2.6, 5, -1); return { fo: 3.9, ap: .006, n: 2 };
  },
  // "as high as a basketball hoop."
  hoop({ u, t, d, at }) {
    set(); const B = at(5, 9), y = 2.18 + u * .04, wave = sm(seg(u, B, B + .2)); day({ at: [0, 2, -1], size: 7 }); look(.2, 2.35, 3.9 - .25 * u / d, .12, 2.72, -.5, 50, -.02);
    joe.show({ look: .5, eyes: { gx: .9, gy: .1, open: 1.15 }, mood: wave > .5 ? 'smile' : 'o', mouth: .5, brow: .8, hL: [-230, -430 + Math.sin(u * 9) * 40], hR: [lerp(200, 230, wave), lerp(-420, -640 + Math.sin(u * 16) * 40, wave)], gR: 'open', fL: [-80, -50 + Math.sin(u * 8) * 30, 0], fR: [80, -50 - Math.sin(u * 8) * 30, 0] }, -.42, y, -.3, .95, { tilt: .06 }); bird.show({ look: -.6, eyes: { gx: -.8, lid: .4, open: blink(u) }, swim: 1, beak: arc(seg(u, B + .1, B + .3)) }, RIM[0], RIM[1] - .08, RIM[2], .72, { flip: true }); return { fo: 4, ap: .006 };
  },
  // "Then the second ends."  ...
  ends({ u, t, d, at }) {
    const s = set(), E = at(6, 3) - .05, F = E + .42, k = Math.max(0, u - F), see = sm(seg(u, E, E + .1)); day({ at: [0, 2, -1], size: 7 }); look(.05, 2.5, 3.8 - .2 * u / d, .05, 2.78, -.3, 50, 0); const y = 2.32 - k * k * 14;
    joe.show({ look: see < .5 ? -.4 : 0, hL: see > .5 ? [-230, k > 0 ? -900 : -430] : [-70, -430], hR: see > .5 ? [230, k > 0 ? -900 : -430] : [160, -360], gL: 'open', gR: 'open', eyes: see > .5 ? { gy: k > 0 ? 0 : lerp(0, .9, seg(u, E + .15, E + .25)), open: 1.35, pupil: .45 } : { gx: -.5, gy: .7 }, mood: see > .5 ? 'teeth' : 'smile', mouth: .5, brow: see > .5 ? 1 : .4, worry: see, hatY: k * 260 }, -.3, y, 0, 1); bird.show({ look: -.6, nod: k > 0 ? .3 : 0, eyes: { gx: -.8, gy: k > 0 ? .9 : 0, lid: .4 }, swim: 1 }, RIM[0], RIM[1] - .08, RIM[2], .72, { flip: true }); if (k > .1) UPS(t, -.3, 2.6, 0, .9, 3); return { fo: 3.8, ap: .008, n: k > 0 ? 4 : 1 };
  },
  // "Everyone who was running is in the air too."
  running({ u, t, d, at }) {
    set(); const A0 = at(7, 6) - .15, f = eo(seg(u, A0, d + .3)), g = seg(u, 0, A0); day(); look(-.1, .75, 4.7, 0, lerp(.95, 1.5, f), 0, 52, .03);
    [[mia, -.45, .1, 0, 1], [chef, .52, -.5, 2, .95], [gran, -.75, -1.6, 4, .95]].forEach(([a, x, z, ph, s], i) => { const p = u * 15 + ph, r = run(p, 1); a.show({ ...r, bob: f > 0 ? 0 : -Math.abs(Math.sin(p)) * 30, look: .4, lean: 20 * (1 - f), eyes: f > .1 ? { gy: .9, open: 1.3, pupil: .55 } : { gx: .6 }, mood: f > .1 ? 'o' : 'smile', mouth: .7, brow: .6 + f * .4, worry: f }, x + lerp(-.5, .1, g), .06 + f * [1.15, .75, 1.5][i], z, s, { tilt: f * [-.35, .3, -.2][i] }); }); if (f > 0) UPS(t, 0, 1.4, -.8, 3, 5); return { fo: 4.6, ap: .005, n: 2 };
  },
  // "So is every dog,"
  dog({ u, t, d }) { set(); day(); look(.1, .9, 3.0 - .2 * u, 0, 1.2, 0, 50, -.04); rex.show({ legs: u * 26, ears: .7 + .2 * Math.sin(u * 12), wag: Math.sin(u * 22), tongue: 1, look: .2, mouth: .8, eyes: { gy: u > .7 ? .8 : 0, open: 1.3, pupil: u > .7 ? .6 : 1 }, tilt: Math.sin(u * 4) * .12 }, -.1 + u * .1, .85 + u * .2, 0, 1.25); UPS(t, 0, 1.2, -.8, 2.4); return { fo: 3, ap: .01, n: 2 }; },
  // "every football,"
  football({ u, t, d }) { const s = set(), K = .22, k = Math.max(0, u - K); day(); look(-.1, .7, 4.2, .05, 1.1 + k * .3, 0, 50, .04); const w = seg(u, .05, K); mia.show({ look: .4, fR: u < K ? [lerp(-60, 190, w), lerp(0, -110, w), 0] : [200, -150, -.5], hL: [-210, -480], hR: [180, -300], eyes: { gy: -cl(k * 4), gx: .5, open: 1.15 }, mood: k > .15 ? 'o' : 'smile', mouth: .6, brow: .6, lean: -20 }, -.42, .02 + k * .1, 0, 1); s.set(s.foot, .1 + k * .55, .25 + k * 2.2, .1, k * 9, 0, -k * 5); s.foot.scale.setScalar(1.25); if (u > K) UPS(t, .3, 1.4, -.8, 1.4); return { fo: 4.1, ap: .006, n: 3 }; },
  // "and every pancake."
  pancake({ u, t, d }) {
    const s = set(), K = .3, k = Math.max(0, u - K); day(); look(.05, .85, 3.9, 0, 1.3, 0, 50, -.02); const f = arc(seg(u, .1, .5)); chef.show({ look: .1, hR: [230, -330 - f * 90], propR: (c, x, y) => { line(c, 30, INK, c => { c.moveTo(x, y); c.lineTo(x + 90, y - 10); }); blob(c, c => c.ellipse(x + 160, y - 14, 92, 24, 0, 0, 7), '#3a3444', 12); }, hL: [-190, k > .3 ? -520 : -280], gL: 'open', eyes: { gy: -cl(k * 5), open: 1.2 }, mood: k > .3 ? 'o' : 'smile', mouth: .5, brow: .8 }, -.32, 0, 0, 1);
    s.cakes.forEach((c, i) => { const q = Math.max(0, k - i * .12); if (q > 0 || i === 0) s.set(c, .44 + (hash(i) - .5) * .3 * q, .8 + f * .15 + q * 1.35, .15, q * 6, i, q * 3); }); return { fo: 3.8, ap: .008, n: 3 };
  },
  // "One second. Then it all comes down."
  down({ u, t, d, at }) {
    const s = set(), D = at(9, 6) - .04, F = D - .3, k = ei(seg(u, F, D)), hit = u >= D, h = u - D, sk = shake(u, D, .14, .7), bob = i => Math.sin(u * 2.5 + i) * .04; day({ size: 11 }); look(.1 + sk[0], .95 + sk[1], 5.4 - .25 * u / d, 0, 1.38, 0, 52, .02);
    [[mia, -.72, -.5, 1.15, .5], [joe, .15, 0, 1.5, -.35], [chef, .85, -.7, 1.0, .3]].forEach(([a, x, z, y, r], i) => a.show({ ...(hit ? { hL: [-250, -180], hR: [250, -180], fL: [-190, 0, -.3], fR: [190, 0, .3], bob: a === joe ? 170 : 130 } : u > F ? { hL: [-180, -820], hR: [180, -820], fL: [-60, -40, 0], fR: [60, -30, 0] } : FLY), gL: 'open', gR: 'open', look: 0, mood: hit ? 'wavy' : u > F - .35 ? 'teeth' : 'o', mouth: .5, brow: 1, worry: 1, eyes: hit ? { open: .06 } : { gy: u > F - .4 ? .9 : 0, open: 1.3, pupil: .5 } }, x, hit ? 0 : (y + bob(i)) * (1 - k), z, .95, { tilt: hit ? 0 : r * (1 - k) }));
    gran.show({ look: .2, hR: [110, -350], propR: mug(t, '#8f5ab0', 'GRAN'), eyes: { gx: hit ? .5 : 0, lid: .3, open: blink(u) }, mood: 'flat' }, -1.0, 0, -2.1, 1); rex.show({ legs: hit ? null : u * 18, ears: hit ? 0 : .9, tongue: 1, eyes: { open: hit ? 1 : 1.3 }, bob: hit ? arc(seg(h, 0, .25)) * 30 : 0 }, -.32, hit ? 0 : (2.25 + bob(4)) * (1 - k), .5, .8, { tilt: hit ? 0 : .3 * (1 - k) });
    s.set(s.foot, .8, hit ? .17 + Math.abs(Math.sin(h * 7)) * .8 * Math.exp(-h * 2) : lerp(2.5, .17, k), .5, u * 2, 0, u); s.cakes.forEach((c, i) => { const P = D + [.22, .4, .1, .3][i], y0 = [3.0, 2.85, 2.3, 3.0][i], y1 = [1.14, .03, .03, .03][i], q = ei(seg(u, P - .4, P)), y = u >= P ? y1 : lerp(y0 + bob(i), y1, q); s.set(c, [.15, -.85, .72, .6][i], y, [.05, .75, .85, .3][i], (1 - q) * (u * 2 + i), 0, u >= P ? 0 : (1 - q) * .5); });
    puff(0, 60, u, D, 0, 0, 0, 2.4, .6, '#ffe9c8', { life: .9 }); return { fo: 5.2, ap: .004, n: k > 0 && h < .1 ? 4 : 1 };
  },
  // "So if gravity ever quits, don't jump for joy."  and the duck reaches for the lever again
  joy({ u, t, d, at }) {
    const s = set(), J = at(10, 6), L = at(10, 8) + .62, k = u - L, f = k > 0 ? k * k * .9 + k * .55 : 0, off = back(seg(u, L - .1, L + .08)), eye = sm(seg(u, L - .5, L - .35)), sk = shake(u, L, .04, .4); day(); look(.1 + sk[0], .95 + sk[1], 4.7 - .25 * u / d, 0, .74, 0, 51, .01);
    s.set(s.lever, .5, 0, .6); s.lever.scale.setScalar(.74); s.pull(off); const no = Math.sin(u * 14) * arc(seg(u, J - .25, J + .45));
    joe.show({ look: k > 0 ? 0 : no * .8 + eye * .5, bob: k > 0 ? 0 : 120, fL: k > 0 ? [-120, -60, 0] : [-150, 0, -.2], fR: k > 0 ? [120, -40, 0] : [150, 0, .2], hL: k > 0 ? [-250, -700] : [-210, -200], hR: k > 0 ? [250, -700] : [lerp(210, 190, 1), lerp(-200, -420, arc(seg(u, J - .3, J + .5)))], gR: 'open', gL: 'open', mood: k > 0 || eye > .5 ? 'teeth' : 'flat', mouth: .5, brow: k > 0 || eye > .5 ? 1 : -.3, worry: eye, eyes: { gx: eye * .9 * (k > 0 ? 0 : 1), open: eye > .5 ? 1.35 : blink(u), pupil: eye > .5 ? .5 : 1, lid: eye > .5 ? 0 : .3 } }, -.42, f, 0, 1, { tilt: f * .15 });
    s.set(s.cakes[0], -.42 + f * .1, 1.3 + f * 1.5 + (k > 0 ? .22 : 0), .06, f * 2, 0, .1 + no * .1 + f); gran.show({ look: .3, hR: [110, -350], propR: mug(t, '#8f5ab0', 'GRAN'), eyes: { gx: .4, lid: .35, open: blink(u + .7) }, mood: 'flat' }, .98, Math.min(.02, f), -1.9, 1); rex.show({ legs: k > 0 ? u * 20 : null, wag: Math.sin(u * 16), tongue: 1, ears: k > 0 ? .8 : 0, look: .3, eyes: { open: k > 0 ? 1.3 : 1 } }, -.95, f * 1.2, -1.2, .8); s.set(s.foot, -.05, .17 + f * 1.3, .5, f * 3);
    bird.show({ look: eye > .5 && k < 0 ? .2 : .1, eyes: { gx: eye > .5 && k < 0 ? .5 : -.1, lid: .42, open: blink(u + 1.2) }, beak: 0, flap: arc(seg(u, L - .22, L + .1)) }, .5, .59 + f * .2, .5, .7, { flip: true }); puff(0, 10, u, L, .5, .6, .7, .6, .3, '#fff0c8', { life: .6 }); if (k > 0) UPS(t, 0, 1.2, -1, 3); return { fo: 4.3, ap: .005, n: k > -.08 ? 3 : 1 };
  },
};
export default shots;
