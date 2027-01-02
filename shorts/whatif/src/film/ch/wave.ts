import { S, Y, you, who, mob, cap, it, start, now, think, pic, P, CREW, FAR, type List } from "../ship/all";
start(); now({ day: "DAY 94", you: Y.b2, off: true });
// the other ship: a real one, with somebody on it
const cargo: [string, any][] = [["cargo", { at: [40, -15, 120], ry: 0.12, s: 1.1 }]];
const X0 = CREW[1], THEY = [CREW[0], CREW[2], CREW[3]];
const off = { plate: { off: false }, day: null } as any;
const mate = (a: string, o: any = {}) => who(X0, a, o);
export default [
  S("Day ninety four", "deck half 8", [you("calm")], { h: 1.7 }),
  S("You see a ship", "rail half 6 3", [you("calm", { on: { ship: "shock" } })], { h: 1.6 }),
  S("A real one", "rail 60 0 2", [], { h: 60, dx: -24, dy: -12, dz: -108, add: cargo, z: [1, 1.08] }),
  S("With lights", "rail 34 -8 3", [], { h: 34, dx: 16, dy: -8, dz: -108, add: cargo, z: [1, 1.1] }),
  S("You run to the top", "aft wide 10 6", [you("run", { x: -2.6, v: 3.2 })], { h: 5 }),
  S("You shout", "aft half 8", [you("shout")], { h: 1.6 }),
  S("You jump", "aft full -6", [you("jump", { hop: 0.55 })], { h: 3.6, dy: 0.35 }),
  S("You wave both", "aft full 10", [you("waveup", { hop: 0.12 })], { h: 3, dy: 0.25 }),
  S("And up on the other", "other full 10", [mate("calm", { x: 0, on: { sees: "huh" } })], { h: 2.7, ...off }),
  S("You can see him", "aft face 4", [you("happy")], { h: 1.2 }),
  S("He puts up", "other half -6", [mate("calm", { on: { arm: "armup" } })], { h: 2.0, dy: 0.25, ...off }),
  S("And he waves", "other half 6", [mate("wave")], { h: 1.8, dy: 0.1, ...off }),
  S("You wave harder", "aft half 8", [you("waveup")], { h: 2.3, dy: 0.3, shake: (c) => 3 * Math.sin(c.T * 40) }),
  S("He waves harder", "other half -8", [mate("waveup")], { h: 2.3, dy: 0.3, shake: (c) => 3 * Math.sin(c.T * 40), ...off }),
  S("He gets his", "other full 10", [mate("point", { x: -0.9 }), who(THEY[0], "walk", { x: 2.6, v: -0.8 }), who(THEY[1], "walk", { x: 3.5, v: -0.8 }), who(THEY[2], "walk", { x: 4.4, v: -0.8 })], { h: 3.2, dx: 0.5, ...off }),
  S("They all wave", "other full 4", [mate("wave", { x: -1.5 }), who(THEY[0], "waveup", { x: -0.5, z: -0.2 }), who(THEY[1], "wave", { x: 0.5 }), who(THEY[2], "waveup", { x: 1.5, z: -0.2 })], { h: 2.9, dy: 0.25, ...off }),
  S("Because what would", "other half 8", [mate("think")], { h: 1.8, ...off, over: think(1470, 330, 200, pic("cocktail", 1.5), { from: 1.4, tail: [1180, 430] }) }),
  S("in a dressing", "aft full 8", [you("waveup")], { h: 2.8, dy: 0.2 }),
  S("waving", "aft big 4", [you("waveup")], { h: 1.3 }),
  S("Youd think", "other half -4", [mate("calm")], { h: 1.6, ...off }),
  S("that persons", "other full 6", [mate("happy", { x: -1 }), who(THEY[1], "happy", { x: 0 }), who(THEY[2], "laugh", { x: 1 })], { h: 2.5, ...off }),
  S("And off they go", "rail 90 6 3", [], { h: 90, dx: -20, dy: -6, dz: -240, add: [["cargo", { at: [70, -15, 300], ry: 0.12, s: 1.1 }]], z: [1.1, 1] }),
  S("You stand there", "aft wide 14 6", [you("armup")], { h: 6 }),
  S("Youve still got", "aft half 6", [you("armup")], { h: 2.1, dy: 0.25 }),
  S("So thats two", "deck half 8", [you("think")], { h: 1.7 }),
  S("You cant just", "deck face -4", [you("blank")], { h: 1.15 }),
  S("You have to ask", "deck half 6", [you("pointup")], { h: 1.9, dy: 0.1 }),
  S("You turn round", "pool full 8", [you("calm", { x: -0.4, yaw: 16, on: { round: "sideL" } })], { h: 3 }),
  S("And you look", "beds wide 6 10", [you("think", { x: -3.6, z: 2.6, yaw: 150 })], { h: 5.4, z: [1, 1.14] }),
] as List;
void [cap, it, mob, P, FAR];
