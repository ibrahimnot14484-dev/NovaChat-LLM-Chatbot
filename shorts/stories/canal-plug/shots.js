// The Day They Pulled the Plug: a canal crew, a mystery chain and a cup of tea. See eiffel-tower/shots.js for how shots work.
import '../../sets/canal.js';
import '../../sets/desk.js';
import * as T from 'three';
import { back, bounce, cl, ei, eo, group, hash, lerp, seg, sm } from '../../engine/kit.js';
import { Actor, CARD, look, mood, onReset, puff, scene, shake, use } from '../../engine/stage.js';
import { drift, flakes, splash, spray } from '../../engine/fx.js';
import { blob, cast, line } from '../../engine/rigs.js';
import { duck, fish } from '../../engine/creatures.js';
import { mug } from '../../engine/props.js';
import { put, signboard, aged } from '../../engine/print.js';
import { sign } from '../../sets/parts.js';

const A = name => new Actor(cast(name));
const gaffer = A('gaffer'), lanky = A('lanky'), lad = A('lad'), captain = A('sailor'), old = ['tall', 'old', 'dandy'].map(A);
const bird = new Actor(duck, 3, { w: 560, h: 420, ox: 270, oy: 380 }), fishes = [0, 1].map(() => new Actor(fish, 2, { w: 320, h: 200, ox: 170, oy: 170 }));
const page = new Actor((c, p) => { // the ledger, eaten from the edges by fire
  const hole = c => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.283, w = 1 + .13 * Math.sin(a * 5 + 1) + .08 * Math.sin(a * 11 + p.t * 5) + .05 * Math.sin(a * 23); c.lineTo(Math.cos(a) * 640 * w * (1 - p.burn), -420 + Math.sin(a) * 640 * w * (1 - p.burn)); } c.closePath(); };
  c.save(); hole(c); c.clip(); c.translate(-300, -820); aged(c, 600, 800, '#efe0bc', 500); put(c, 'CANAL RECORDS', 300, 90, 60, 'Head'); c.fillRect(60, 140, 480, 5);
  put(c, 'Boats: 12', 300, 210, 44, 'Type'); put(c, 'Ducks: many', 300, 275, 44, 'Type'); put(c, 'WHERE THE PLUG IS:', 300, 400, 56, 'Cap', '#c8261f', 500); put(c, 'very important!', 300, 465, 40, 'Type');
  c.strokeStyle = '#2f6f8a'; c.lineWidth = 34; c.beginPath(); c.moveTo(60, 700); c.bezierCurveTo(200, 540, 340, 740, 540, 560); c.stroke(); line(c, 14, '#c8261f', c => { c.moveTo(290, 600); c.lineTo(340, 660); c.moveTo(340, 600); c.lineTo(290, 660); }); c.restore();
  if (p.burn > .02) { c.save(); c.beginPath(); c.rect(-300, -820, 600, 800); c.clip(); hole(c); c.lineWidth = 46; c.strokeStyle = '#2a1410'; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#ff7a2a'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ffe28a'; c.stroke(); c.restore(); }
  for (let i = 0; i < 9; i++) { const x = -270 + i * 68, h = p.burn * (300 + 190 * hash(i + Math.floor(p.t * 11))), f = Math.sin(p.t * 17 + i * 2) * 26; if (h < 14) continue; blob(c, c => { c.moveTo(x - 58, 0); c.bezierCurveTo(x - 70, -h * .5, x - 10 + f, -h * .6, x + f, -h); c.bezierCurveTo(x + 18 + f, -h * .6, x + 70, -h * .5, x + 58, 0); c.closePath(); }, '#ff8a2c', 9); c.fillStyle = '#ffd95a'; c.beginPath(); c.moveTo(x - 28, 0); c.quadraticCurveTo(x - 20, -h * .4, x + f * .5, -h * .62); c.quadraticCurveTo(x + 24, -h * .4, x + 28, 0); c.fill(); }
}, 2, { w: 760, h: 980, ox: 380, oy: 940 });
const warn = (() => { const g = group(scene), s = sign(g, signboard('DO NOT PULL', 'EVER', '#fff3d6', '#c8261f'), null, { w: 1.05, h: .62, post: 1.05 }); g.visible = false; onReset(() => { g.visible = false; }); return g; })();

const blink = t => (t * .55) % 1 > .95 ? .05 : 1, arc = x => Math.sin(cl(x) * Math.PI), FULL = -.3, MUD = '#a98a68';
const DAY = { from: [-9, 14, 11], col: 0xfff0cc, i: 4.2, sky: 0xb8dcff, ground: 0x8a7a4a, amb: 1.6, fog: [0xe3ead8, 40, 170], size: 9 };
const day = o => mood({ ...DAY, ...o });
const quad = (a, b, c) => k => [0, 1, 2].map(i => (1 - k) * (1 - k) * a[i] + 2 * k * (1 - k) * b[i] + k * k * c[i]);
// where a hand at (hx, hy) on a character's card is in the world
const at3 = (x, y, z, s, hx, hy) => [x + hx / 520 * s, y - hy / 520 * s, z + .06];

const shots = {
  // "In 1978, these workmen pulled the plug out of a canal."
  pull({ u, t, at }) {
    const s = use('canal'), P = at(0, 6) + .02, k = u - P, tug = u < P ? Math.sin(u * 9) * 18 + seg(u, 0, P) * -40 : 0, fall = eo(seg(u, P, P + .22)), sk = shake(u, P, .07, .5), out = eo(seg(u, 0, .7)), see = sm(seg(u, P + .7, P + .9));
    s.only('plug'); s.water(FULL, t); day(); drift(t, -1, -4);
    look(lerp(1.5, .15, out) + sk[0], lerp(.35, 1.3, out) + sk[1], lerp(2.3, 5.3, out) - .25 * seg(u, .7, 3.8), lerp(.7, -.42, out), lerp(.3, .8, out), -.3, 50, lerp(.12, 0, out));
    const crew = [[lad, -.18, .1, 1], [gaffer, -.84, -.12, 1], [lanky, -1.42, -.38, .98]], hands = [];
    crew.forEach(([c, x, z, sc], i) => {
      const j = Math.sin(u * 9 + i * .7) * 7 * (k < 0 ? 1 : 0), hy = -340 - i * 8, y = -fall * .06;
      c.show({ lean: k < 0 ? -52 + tug * .5 : lerp(-90, -20, see), bob: k < 0 ? 18 + j : lerp(0, 120, fall) * (1 - see * .0), hR: k < 0 ? [96 + tug * .4, hy] : [lerp(200, 150, fall), lerp(-560, -170, fall)], hL: k < 0 ? [26 + tug * .4, hy + 14] : [lerp(-200, -190, fall), lerp(-560, -120, fall)], bL: -1, bR: -1,
        fL: k < 0 ? [-20, 0, 0] : [lerp(-20, 60, fall), 0, -.4 * fall], fR: k < 0 ? [92, 0, -.12] : [lerp(92, 190, fall), 0, -.5 * fall], mood: k < 0 ? 'teeth' : 'o', mouth: k < 0 ? .4 : .7, brow: k < 0 ? -.8 : .8, eyes: { open: k < 0 ? .7 : 1.15, gx: .7, gy: k > 0 && !see ? -.7 : .3 }, look: .5, sweat: k < 0 ? .8 : 0, time: u, hatY: arc(seg(k, 0, .5)) * 60, gL: k > 0 && 'open', gR: k > 0 && 'open' }, x, y, z, sc, { tilt: lerp(0, .16, fall) * (i === 1 ? 1.2 : 1) });
      hands.push(at3(x, y, z, sc, 96 + tug * .4, hy));
    });
    if (k < 0) { s.plug.visible = false; s.chain(q => q < .5 ? quad([-1.5, .5, -.2], [-.8, .62, .02], hands[0])(q * 2) : quad(hands[0], [.5, .56, 0], [1.2, FULL - .3, -.2])((q - .5) * 2)); }
    else { // the plug sails over their heads
      const f = Math.min(k, 1.15), x = 1.15 - f * 1.05, y = Math.max(.17, -.3 + f * 5.2 - f * f * 5), z = -.2 + f * .75, land = k > 1.02; s.plug.visible = true; s.plug.position.set(land ? .1 : x, land ? .17 + arc(seg(k, 1.02, 1.25)) * .12 : y, land ? .55 : z); s.plug.rotation.set(land ? 0 : f * 4, 0, land ? Math.PI * 2 + .05 : f * 6.1);
      const p = s.plug.position; s.chain(land ? q => [.1 + Math.cos(q * 12) * (.32 + q * .1), .04 + .02 * Math.sin(q * 40), .55 + Math.sin(q * 12) * .3] : quad([p.x, p.y + .2, p.z], [p.x + .5, p.y - .5, p.z], [p.x + .9, Math.max(-.3, p.y - 1.3), p.z - .3]));
    }
    splash((i, o) => spray(o, i, u, P - .03, 1.15, FULL, -.2, i < 100 ? 1.5 : 2.3, 1.2)); puff(0, 14, u, P + 1.02, .1, 0, .55, .7, .4, '#e8d5b0', { life: .7 });
    return { fo: lerp(2.6, 5.3, out), ap: .007, n: k > -.04 && k < .5 ? 4 : 1 };
  },

  // "And I mean an actual plug."
  plug({ u, t, at }) {
    const s = use('canal'), P = at(1, 4) - .02, turn = sm(seg(u, P + .3, P + .5)), drop = seg(u, 0, .22), sk = shake(u, .22, .03, .3);
    s.only('plug'); s.water(FULL, t); day({ at: [-.8, 0, .4], size: 4 }); look(-.66 + sk[0], .62 + sk[1], 2.75 - .3 * seg(u, 0, 1.8), -.72, .3, 0, 48, .03);
    s.plug.position.set(-.95, lerp(1.5, .22, drop * drop), .32); s.plug.rotation.set(0, .1 + .16 * Math.sin(u * 20) * Math.exp(-u * 5), 0); s.plug.scale.setScalar(1.25); onceScale(s.plug);
    s.chain(q => [-.95 + q * .08 + Math.sin(q * 6) * .1, .22 + .33 + (lerp(1.5, .22, drop * drop) - .22) + q * 1.6, .3 - q * .2]);
    bird.show({ look: lerp(-1, .3, turn), nod: lerp(.16, 0, turn), eyes: { gx: lerp(-1, 0, turn), gy: lerp(.5, 0, turn), lid: lerp(0, .42, turn), open: 1.05 }, bob: -arc(seg(u, .2, .4)) * 34, flap: arc(seg(u, .2, .5)) * .6, beak: arc(seg(u, .22, .5)) }, -.38, 0, .3, .95);
    puff(0, 12, u, .22, -.95, 0, .3, .6, .3, '#e8d5b0', { life: .6 }); return { fo: 2.4, ap: .016 };
  },

  // "They were clearing junk from a canal in Retford, England,"
  junk({ u, t, d, at }) {
    const s = use('canal'), J = [['trolley', .02, -1.5, .3, .5, 0], ['telly', .36, -1.2, .72, 1.05, -.1], ['bike', .72, -1.28, .95, .3, -.15], ['cone', 1.0, -1.45, 1.42, .1, .15], ['boot', 1.2, -.82, 0, 1.1, .2]];
    s.only(...J.map(j => j[0])); s.water(FULL, t); day(); look(lerp(.1, -.1, u / d), 1.15, 4.3, -.78, .92, -.3, 50, -.02);
    J.forEach(([k, a, x, y, z, r], i) => { const g = s.junk[k], f = seg(u, a, a + .34); g.visible = f > 0; g.position.set(lerp(1.6, x, f), lerp(-.4, [0, .0, .84, 1.34, 0][i], f) + Math.sin(f * Math.PI) * 1.3 + (f >= 1 ? arc(seg(u, a + .34, a + .5)) * .07 : 0), lerp(.1, [-.1, .42, -.12, -.1, .5][i], f)); g.rotation.set(0, [.25, .4, -.1, .3, .5][i], (1 - f) * 5 + r); });
    const w = u * 11; gaffer.show({ look: -.5 + Math.sin(u * 8) * .5, hR: [150, -560 + Math.sin(w) * 60], hL: [-150, -470 - Math.sin(w) * 60], gL: 'open', gR: 'open', mood: 'o', mouth: .4, brow: .4, eyes: { gx: Math.sin(u * 8), gy: -.4 }, tilt: Math.sin(w) * .05, hatR: Math.sin(w) * .04 }, -.28, 0, -.55, 1);
    bird.show({ swim: 1, bob: Math.sin(t * 3) * 6, look: -.6, eyes: { gx: -.8, gy: -.7, open: 1.1 } }, .62, FULL + .03, .4, .9);
    splash((i, o) => i < 60 && spray(o, i, u, .1 + (i % 4) * .32, 1.2, FULL, 0, .9, .8)); return { fo: 4.3, ap: .006, n: 3 };
  },

  // "when they hooked a heavy chain."
  hooked({ u, t, d, at }) {
    const s = use('canal'), H = at(2, 12), C = at(2, 15) - .04, hit = back(seg(u, H, H + .16)), see = sm(seg(u, C, C + .16)); s.only(); s.water(FULL, t); day();
    look(lerp(1.5, 1.2, u / d), lerp(1.35, 1.2, u / d), lerp(3.4, 3.1, u / d), -.3, .74, -.2, 48, .03);
    const j = u > H ? Math.sin(u * 34) * 5 * (1 - see) : 0;
    lad.show({ lean: lerp(40, -40, hit) + j, look: lerp(.8, .5, see), hR: [lerp(230, 150, hit) + j, lerp(-250, -360, hit)], hL: [lerp(180, 76, hit) + j, lerp(-250, -340, hit)], bL: -1, mood: see > .5 ? 'o' : 'teeth', mouth: .5, brow: lerp(-.8, .9, see), eyes: { gx: .8, gy: lerp(.8, .6, see), open: lerp(.85, 1.2, see) }, fR: [100, 0, 0], fL: [-60, 0, 0], sweat: u > H ? 1 : 0, time: u, hatY: arc(seg(u, H, H + .25)) * 34 }, -.32, 0, 0, 1);
    gaffer.show({ look: .5, lean: see * 26, hL: [-190, -260], hR: [lerp(200, 90, see), lerp(-260, -560, see)], mood: 'flat', brow: lerp(0, .9, see), eyes: { gx: .8, gy: .6, lid: .15 } }, -1.02, 0, -.75, 1);
    const h = at3(-.32, 0, 0, 1, lerp(230, 150, hit) + j, lerp(-250, -360, hit)); if (u > H - .3) s.chain(quad([h[0] - .3, h[1] - .5, h[2]], [h[0] - .05, h[1] + .15, h[2]], h)); s.chain(q => q < .22 ? quad([h[0] - .22, h[1] - .42, h[2] + .02], [h[0] - .1, h[1] - .02, h[2]], h)(q / .22) : quad(h, [h[0] + .35, h[1] - .15 - .3 * (1 - hit), .1], [1.15, FULL - .4, .0])((q - .22) / .78));
    splash((i, o) => i < 60 && spray(o, i, u, H, 1.05, FULL, 0, .7, .8)); return { fo: 3.5, ap: .012 };
  },

  // "So they heaved it up, threw it aside,"
  heave({ u, t, d, at }) {
    const s = use('canal'), U = at(3, 2) - .05, X = at(3, 5) + .02, w = seg(u, U, U + .3), k = cl((u - X) / .5), wave = sm(seg(u, X + .1, X + .3)); s.only('plug'); s.water(FULL, t); day();
    look(-.2, .98, 4.5, -.3, 1.0, 0, 50, lerp(-.02, .03, u / d)); s.plug.scale.setScalar(1.3); onceScale(s.plug);
    const p = u < X ? [lerp(.95, .28, eo(w)), lerp(-.6, 1.75, back(w)), .25] : [lerp(.28, -1.0, k), 1.75 + Math.sin(k * 3.14) * .7 - k * 1.1, lerp(.25, 3.3, k)]; s.plug.position.set(...p); s.plug.rotation.set(k * 3, 0, lerp(.5, 0, w) + k * 4);
    s.chain(quad([p[0], p[1] + .28, p[2]], [p[0] + (k ? .5 : -.25), p[1] - .1, p[2] - .2], [k ? p[0] + .8 : -.2, k ? p[1] - .5 : .05, p[2] - .5]));
    [[lad, -.02, 0], [gaffer, -.72, -.2]].forEach(([c, x, z], i) => c.show({ look: k ? -.4 : .2, lean: k ? -30 : 10, hR: k ? [-60 + wave * 210, -640 + wave * 330] : [i ? 230 : 190, lerp(-300, -780, eo(w))], hL: k ? [-220, -600 + wave * 300] : [i ? -200 : -150, lerp(-300, -740, eo(w))], gL: k && 'open', gR: k && 'open', mood: k ? 'smile' : 'teeth', mouth: k ? .7 : .4, brow: k ? .6 : -.8, winkL: wave > .6 && i === 1, eyes: { gy: k ? 0 : -.8, open: 1 }, sweat: k ? 0 : .8, time: u }, x, 0, z, 1));
    bird.show({ look: -1, eyes: { gy: -.8, open: 1.2 }, swim: 1, bob: Math.sin(t * 3) * 6, beak: .5 }, .55, FULL + .03, .6, .85); splash((i, o) => i < 70 && spray(o, i, u, U + .05, .9, FULL, .2, 1, .9)); return { fo: 4.4, ap: .006, n: 4 };
  },

  // "and went for a cup of tea."
  tea({ u, t, d, at }) {
    const s = use('canal'), S = at(3, 14) - .12, sip = sm(seg(u, S, S + .2)), low = lerp(FULL, -1.5, sm(seg(u, .3, d))); s.only('crates'); s.water(low, t); day({ at: [-1, 0, -2] });
    s.boats[0].position.x = 1.35; s.boats[0].position.z = -6.4; back0(s.boats[0]); look(-1.75 + .06 * u, 1.25, 4.4, -.55, .92, -3, 53, 0);
    [[lanky, -2.1, 78, 'BOSS'], [gaffer, -1.52, 0, ''], [lad, -.94, 12, 'No.1']].forEach(([c, x, b, word], i) => { const q = Math.sin(u * 5 + i * 2) * 5, up = i === 1 ? sip : sm(seg(u, S + .15 * (i ? 1 : -1), S + .2 + .15 * i)); c.show({ bob: b + q * .4, look: (1 - i) * .4 - (i === 0 ? .1 : 0), fL: [-78, 0, 0], fR: [88, 0, 0], hR: [lerp(120, 74, up), lerp(-330 + b * .2, i ? -470 : -560, up)], propR: mug(t + i, ['#d8352a', '#fffaf0', '#4f8ad0'][i], word), hL: [-104, -260], mood: 'smile', mouth: up > .3 ? 0 : .35, eyes: up > .4 ? { open: .05 } : { open: blink(u + i * .4) }, brow: .5 }, x, 0, -.32 - (i === 1 ? .06 : 0), .97); });
    bird.show({ swim: 1, look: .3, bob: Math.sin(t * 3) * 5, eyes: { open: 1.25, gx: 0 }, brow: 1 }, .3, low + .03, -1.2, 1); return { fo: 4.8, ap: .004 };
  },

  // "When they came back, the water was gone."
  gone({ u, t, d, at }) {
    const s = use('canal'), G = at(4, 7) - .3, w = eo(seg(u, G, G + .5)), walk = seg(u, 0, .62), see = sm(seg(u, .66, .84)), sk = shake(u, G + .3, .02, .4); s.only(); s.water(-2.1, t); day({ at: [1, -1, -2], size: 10 });
    look(lerp(2.5, 2.6, w), lerp(.3, 2.35, w) + sk[1], lerp(1.9, 4.9, w), lerp(-.35, 1.75, w), lerp(.92, -1.0, w), lerp(-.6, -3.5, w), 50, lerp(-.05, .02, w));
    [[lad, -.3, -.2], [gaffer, -.92, -.55], [lanky, -.45, -1.15]].forEach(([c, x, z], i) => { const st = Math.sin(u * 15 + i * 2) * (1 - walk ** 6), f = q => [q * st * 46 + q * 46, Math.min(0, -Math.cos(u * 15 + i * 2 + q) * 22 * (1 - walk)), 0]; c.show({ bob: st * 6, fL: f(-1), fR: f(1), look: lerp(-.4, .7, see), lean: see * 34, hR: [see > .5 ? 170 : 130, lerp(-380, -300, see)], aR: see * .7, propR: mug(t + i, ['#4f8ad0', '#fffaf0', '#d8352a'][i]), hL: see > .5 ? [-70, i === 2 ? -760 : -520] : [-130, -260], gL: see > .5 && 'open', mood: see > .5 ? 'o' : 'smile', mouth: see > .5 ? .8 : .4, brow: see, eyes: { open: 1 + see * .2, gx: see * .8, gy: see * .9, pupil: lerp(1, .55, see) } }, x - (1 - eo(walk)) * 1.5, 0, z, 1); });
    bird.show({ look: -.8, eyes: { gx: -.6, gy: -.8, lid: .35 }, nod: -.15 }, 1.95, -1.98, .35, 1); fishes[0].show({ rot: Math.sin(u * 20) * .3, tail: Math.sin(u * 30), eyes: { open: 1.2 } }, 3.0, -1.86 + Math.abs(Math.sin(u * 8)) * .2, -.6, 1);
    return { fo: lerp(3.3, 5, w), ap: .005, n: u > G && u < G + .25 ? 4 : 1 };
  },

  // "It turns out the canal had a plughole. Like a bath."
  bath({ u, t, d, at }) {
    const s = use('canal'), H = at(5, 6), B = at(5, 10) - .06, inn = sm(seg(u, 0, H)), cap = back(seg(u, B, B + .2)), walk = 1 - seg(u, .2, H - .2); s.only(); s.water(-2.1, t); day({ at: [2.2, -1.9, -2], size: 5, from: [-5, 12, 9] });
    look(lerp(2.4, 1.85, inn), lerp(.55, -.5, inn), lerp(2.8, .75, inn), 1.85, lerp(-1.5, -1.52, inn), -2.3, 46, .02);
    const st = walk > 0 && walk < 1 ? Math.sin(u * 22) : 0; bird.show({ sL: Math.max(0, st), sR: Math.max(0, -st), tilt: st * .06, cap: cap > .4, look: cap > .3 ? .1 : .7, nod: cap > .3 ? 0 : .3 * seg(u, H - .1, H + .1), eyes: { gx: cap > .3 ? 0 : .8, gy: cap > .3 ? 0 : .8, lid: cap > .3 ? .35 : 0 }, bob: -arc(seg(u, B, B + .25)) * 40, flap: arc(seg(u, B, B + .3)) * .5 }, lerp(1.42, .5, walk), -1.93, -2.12, .92);
    flakes((i, o) => false); splash((i, o) => { if (i > 26 || u < B) return false; const k = (u - B) * .8 + hash(i) * .8, y = k % 1; o.position.set(1.9 + (hash(i + 2) - .5) * 1.1 + Math.sin(k * 5 + i) * .06, -1.7 + y * 1.5, -2.1 + (hash(i + 3) - .5) * .5); o.scale.setScalar((.5 + hash(i + 5)) * Math.sin(y * 3.14) * cap); });
    return { fo: lerp(5, 3.1, inn), ap: .012 };
  },

  // "It was built in 200 years before, so the canal could be drained for repairs."
  built({ u, t, d, at }) {
    const s = use('canal'), Y = at(6, 3) + .05, D = at(6, 12) - .05, f = seg(u, Y - .2, Y), sk = shake(u, Y, .05, .4), up = back(seg(u, D, D + .25)), cheer = sm(seg(u, Y, Y + .2)) * (1 - sm(seg(u, 1.6, 1.9))); s.only('plug'); s.water(-2.1, t);
    day({ at: [2.2, -1.5, -2.4], size: 5, col: 0xffdf9e, i: 4.4 }); look(2.2 + sk[0], -1.0 + sk[1], 1.65 - .25 * u / d, 2.2, -1.28, -2.6, 48, .015);
    s.plug.position.set(2.2, lerp(.4, -1.8, f * f) + up * .52 + (up ? Math.sin(u * 9) * .02 : 0), -2.2); s.plug.rotation.set(0, 0, up * .08); s.plug.scale.setScalar(1.15); onceScale(s.plug); s.chain(q => [2.2, s.plug.position.y + .3 + q * 2.4, -2.2]);
    old.forEach((c, i) => c.show({ hL: [lerp(-150, -190, cheer), lerp(-280, -640, cheer)], hR: i === 0 && up > .3 ? [240, -330] : [lerp(150, 190, cheer), lerp(-280, -640, cheer)], gL: cheer > .5 && 'open', gR: (cheer > .5 || up > .3) && 'open', look: [.7, 0, -.7][i], eyes: { gx: [.6, 0, -.6][i], gy: .5, open: blink(u + i * .3) }, brow: .5, mouth: .3 + cheer * .6, bob: -Math.abs(Math.sin(u * 11 + i)) * 26 * cheer, hatY: arc(seg(u, Y, Y + .3)) * 50 }, [1.3, 1.95, 3.02][i], -1.97, [-2.95, -3.35, -2.95][i], .78));
    puff(0, 16, u, Y, 2.2, -1.9, -2, .9, .4, MUD, { life: .8 }); splash((i, o) => { if (u < D || i > 60) return false; const k = ((u - D) * 1.6 + hash(i)) % 1, a = hash(i + 1) * 6.28; o.position.set(2.2 + Math.cos(a) * lerp(.9, .1, k), -1.86, -2.2 + Math.sin(a) * lerp(.9, .1, k)); o.scale.setScalar(.7); });
    return { fo: 4.2, ap: .006, sat: .4, tint: [1.3, 1.0, .62], vig: 1.1, n: f > 0 && f < 1 ? 4 : 1 };
  },

  // "But the records had burned in the war,"
  burned({ u, t, d, at }) {
    use('desk'); const B = at(7, 2), k = seg(u, B, d + .1), fl = .8 + .2 * Math.sin(t * 31) * Math.sin(t * 17);
    mood({ at: [0, 1, -1], from: [6, 5, -1], col: 0x8fa2e8, i: .5, sky: 0x5a68a8, ground: 0x5a3620, amb: .8, fog: [0x141a38, 30, 90], size: 4, fill: lerp(.5, .95, k), bg: 0x0c1230, bulbs: [[.1, .9, .7, 0xff8a3a, 3 * k * fl + .4, 5], [-1.2, 2.2, -1.5, 0xffb765, 1.4, 5]] });
    look(.05, 1.35, lerp(2.5, 2.2, u / d), 0, 1.24, -.2, 47, lerp(-.03, .03, u / d)); page.show({ burn: Math.pow(k, 1.2) * .8, t }, .02, .62, .1, .82, { tilt: -.03 + Math.sin(u * 3) * .01 });
    flakes((i, o) => { const q = u - B - hash(i) * 1.2; if (q < 0) return false; o.position.set((hash(i + 1) - .5) * 1.2 + Math.sin(q * 4 + i) * .1, .9 + q * (.7 + hash(i + 2)), .3); o.scale.setScalar(.25 * (1 - q / 2)); o.rotation.set(q * 5, i, 0); }); return { fo: 2.2, ap: .015, blm: .6, vig: .8 };
  },

  // "so nobody knew it was there."
  unknown({ u, t, d, at }) {
    const s = use('canal'), K = at(7, 10); s.only('plug'); s.water(-3, t); day({ at: [2.2, -1.9, -2], size: 5, from: [-3, 14, 5], col: 0xbff0d0, i: 2.6, sky: 0x8fd6c0, ground: 0x4a6a4a, amb: 1.4, fog: [0x2f6f62, 1.5, 10], bg: 0x2f6f62 });
    look(2.4 + .1 * Math.sin(t), -1.05, 1.0 - .3 * u / d, 2.52, -1.36, -2.3, 46, .03 * Math.sin(t * .9)); s.plug.position.set(2.2, -1.8, -2.2); s.plug.rotation.set(0, 0, .04); s.plug.scale.setScalar(1.15); onceScale(s.plug); s.chain(q => [2.2 + Math.sin(q * 3 + t) * .12 * q, -1.5 + q * 1.8, -2.2 + q * .1]);
    warn.visible = true; warn.position.set(2.86, -1.95, -2.85); warn.rotation.set(0, -.25, -.1); warn.scale.setScalar(.82);
    const x = lerp(-1.5, 1.5, seg(u, -.1, d + .1)), stop = sm(seg(u, K, K + .2)); fishes[0].show({ tail: Math.sin(t * 14), rot: Math.sin(t * 3) * .1, mouth: Math.abs(Math.sin(t * 4)), eyes: { gx: lerp(.6, .2, stop), gy: lerp(0, 1, stop) } }, 1.95 + x * .15, -.95 + Math.sin(t * 2) * .05, -1.75, 1); fishes[1].show({ tail: Math.sin(t * 12), eyes: { gx: -.4, gy: .6, lid: .3 } }, 2.8 - x * .12, -.62 + Math.sin(t * 2 + 2) * .05, -2.1, .75);
    splash((i, o) => { if (i > 40) return false; const y = (t * .4 + hash(i)) % 1; o.position.set(1.2 + hash(i + 1) * 2 + Math.sin(t * 3 + i) * .04, -1.95 + y * 2, -2.6 + hash(i + 2) * 1.6); o.scale.setScalar(.2 + hash(i + 4) * .4); }); return { fo: 3.1, ap: .01, tint: [.8, 1.05, .98], vig: .9 };
  },

  // "Down it all went."
  whirl({ u, t, d }) {
    const s = use('canal'), a = -u * 5.5 + 2.4, r = lerp(1.45, .62, sm(u / d)); s.only('boot', 'cone'); s.water(lerp(-.42, -.8, u / d), t, 1); day({ at: [2.2, -.5, -2], size: 6 }); look(2.2, 1.0 - .3 * u / d, 1.7, 2.2, -.75, -2.2, 50, u * .1);
    const y = R => lerp(-.42, -.8, u / d) - 1.15 * Math.exp(-(R - .1) * 2.6); bird.show({ swim: 1, tilt: -.25 + Math.sin(u * 9) * .1, flap: .3 + Math.abs(Math.sin(u * 22)) * .9, beak: .9, eyes: { open: 1.3, pupil: .5 } }, 2.2 + Math.cos(a) * r, y(r) + .02, -2.2 + Math.sin(a) * r, 1);
    ['boot', 'cone'].forEach((k, i) => { const b = a + 2 + i * 2, R = r + .25, g = s.junk[k]; g.position.set(2.2 + Math.cos(b) * R, y(R), -2.2 + Math.sin(b) * R); g.rotation.set(.8, b * 2, .6 + i); }); splash((i, o) => { const b = a * .8 + i, R = .4 + hash(i) * 1.6, h = (u * 2 + hash(i + 1)) % 1; if (i > 90) return false; o.position.set(2.2 + Math.cos(b) * R, y(R) + Math.sin(h * 3.14) * .2, -2.2 + Math.sin(b) * R); o.scale.setScalar(.3 + hash(i + 2) * .6); }); return { fo: 4.2, ap: .006, n: 4 };
  },

  // "And the boats just sat there, in the mud."
  boats({ u, t, d, at }) {
    const s = use('canal'), M = at(8, 12) - .05, S = at(8, 8), clunk = bounce(seg(u, M, M + .45)), sk = shake(u, M + .16, .05, .5); s.only(); s.water(-2.1, t); day({ at: [2.4, -1.5, -3], size: 9 }); const b = s.boats[0]; b.position.set(2.75, -1.75 + .1 * (1 - clunk), -6.6); b.rotation.z = -.05 - .14 * clunk; back0(b);
    look(1.8 + sk[0], -.35 + sk[1], 2.0 - .3 * u / d, 2.35, -.72, -4, 50, .02); const o = b.position; captain.show({ look: -.3, tilt: -.1 * clunk, mood: u > M ? 'wavy' : 'flat', brow: -.3, worry: 1, eyes: { gx: -.2, gy: u > M ? .7 : 0, lid: .25, open: blink(u) }, hL: [-190, -250], hR: [140, lerp(-280, -600, sm(seg(u, S, S + .2)))], gR: 'open', hatY: arc(seg(u, M + .1, M + .4)) * 40 }, o.x - .12 + .16 * clunk, o.y + 1.24, o.z + 1.75, .8, { tilt: -.1 * clunk });
    bird.show({ look: .8, eyes: { gx: .5, lid: .45 }, tilt: -.03 }, 1.6, -1.98, -1.35, .95); puff(0, 20, u, M + .15, 2.6, -1.95, -3, 1.6, .5, MUD, { life: .9 }); return { fo: 4.4, ap: .005 };
  },

  // "So if you ever find a mystery chain in the water,"
  chain({ u, t, d, at }) {
    const s = use('canal'), C = at(9, 6) - .05, W = at(9, 10), g = back(seg(u, C, C + .22)), stop = back(seg(u, W, W + .2)); s.only(); s.water(FULL, t); day(); drift(t, -1, -4); look(1.35, 1.12, lerp(3.1, 2.8, u / d), -.28, .84, -.2, 48, -.02);
    const hx = lerp(150, 176, g) + (g > .5 && stop < .3 ? Math.sin(u * 22) * 9 : 0), hy = lerp(-240, -440, g); lad.show({ look: lerp(.7, stop > .3 ? -.7 : .1, g), lean: lerp(30, 0, g), hR: [hx, hy], hL: [-150, -300], mood: stop > .3 ? 'teeth' : 'smile', mouth: g * .8, brow: stop > .3 ? .9 : .5, worry: stop, eyes: { gx: stop > .3 ? -.8 : lerp(.9, 0, g), gy: lerp(.7, 0, g), open: 1 + .1 * stop } }, -.22, 0, 0, 1);
    gaffer.show({ look: .7, lean: 20 * stop, hR: [lerp(100, 226, stop), lerp(-280, -600, stop)], gR: 'open', hL: [-170, -400], propL: mug(t, '#fffaf0'), mood: 'flat', brow: -stop, eyes: { gx: .8, lid: .4 } }, lerp(-1.5, -.88, stop), 0, .18, 1);
    const h = at3(-.22, 0, 0, 1, hx, hy); s.chain(q => q < .2 ? quad([h[0] - .1, h[1] - .4, h[2] + .02], [h[0] - .08, h[1], h[2]], h)(q / .2) : quad(h, [h[0] + .3, h[1] - .45, .1], [1.1, FULL - .3, 0])((q - .2) / .8)); return { fo: 3.2, ap: .01 };
  },

  // "have your tea first."  and then the duck finds a chain
  first({ u, t, d, at }) {
    const s = use('canal'), T1 = at(9, 13) - .05, sip = sm(seg(u, T1, T1 + .2)) * (1 - sm(seg(u, 1.5, 1.62))), P = 1.62, k = u - P, low = lerp(FULL, -.95, ei(seg(u, P + .1, d + .3))), sk = shake(u, P, .04, .5), see = sm(seg(u, P + .06, P + .2)); s.only('crates', k > 0 && 'plug'); s.water(low, t); day({ at: [-.3, 0, 0] });
    look(1.3 + sk[0], .85 + sk[1], 4.15 - .15 * u / d, .1, .52, 0, 50, .01);
    [[lanky, -2.0, 78], [gaffer, -1.42, 0], [lad, -.84, 12]].forEach(([c, x, b], i) => c.show({ bob: b - arc(seg(k, .05, .3)) * 40, look: see * .8 + (1 - see) * (1 - i) * .3, fL: [-78, 0, 0], fR: [88, 0, 0], hR: [lerp(120, 74, sip), lerp(-330, i ? -470 : -560, sip)], propR: mug(t + i, ['#d8352a', '#fffaf0', '#4f8ad0'][i]), hL: [-104, -260], mood: see > .4 ? 'o' : 'smile', mouth: see > .4 ? .8 : sip > .3 ? 0 : .4, brow: .5 + see * .4, hatY: arc(seg(k, .05, .35)) * 50, eyes: sip > .4 ? { open: .05 } : { gx: see * .8, gy: see * .4, open: 1 + see * .2, pupil: lerp(1, .6, see) } }, x + .25, 0, -.42, .97));
    const pull = seg(u, 1.05, P), bx = .72 + arc(pull) * .06 - (k > 0 ? eo(seg(k, 0, .3)) * .12 : 0); let beak;
    bird.show({ swim: 1, bob: Math.sin(t * 3) * 5, look: k > .25 ? -.2 : .5, nod: -pull * .25 * (k > 0 ? 0 : 1) + Math.sin(u * 40) * .04 * (pull > 0 && k < 0), eyes: { lid: k > .25 ? .4 : 0, gx: k > .25 ? -.2 : .6, open: 1.1 }, flap: k < 0 ? pull * Math.abs(Math.sin(u * 25)) * .7 : 0, beak: .15 }, bx, low + .03, 1.25, 1);
    beak = [bx + .3, low + .5, 1.3]; if (u > .85) s.chain(k < 0 ? quad(beak, [beak[0] + .15, beak[1] - .2, 1.3], [beak[0] + .16, low - .4, 1.2]) : q => [beak[0] + Math.sin(q * 5) * .06, beak[1] - q * .5, 1.32]); if (k > 0) s.plug.position.set(beak[0], beak[1] - .72 + arc(seg(k, 0, .3)) * .5, 1.32); s.plug.scale.setScalar(.62); onceScale(s.plug);
    splash((i, o) => i < 110 && spray(o, i, u, P, beak[0], low, 1.2, 1.1, 1)); return { fo: 3.6, ap: .004, n: k > -.02 && k < .2 ? 4 : 1 };
  },
};
// anything a shot moves or resizes on the shared set goes back afterwards
const undo = []; onReset(() => { while (undo.length) undo.pop()(); });
function onceScale(o) { undo.push(() => { o.scale.setScalar(1); o.rotation.set(0, 0, 0); }); }
function back0(b) { undo.push(() => { b.position.x = 3.35; b.position.z = -8.6; }); }
export default shots;
