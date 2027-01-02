import { S, you, who, sus, cap, it, TREVOR, BOSS, ACT, type List } from "../ship/kit";
import { drawProp } from "../ship/props"; void drawProp;
import { ITEMS } from "../../puppet/items";
const n = Object.keys(ACT), L: List = [];
for (let i = 0; i < n.length; i += 7) L.push(S("x", "ball 4.4 0 3", n.slice(i, i + 7).map((a, k) => you(a + (["hold", "show", "both", "read", "eat", "sithold", "sitread", "siteat"].includes(a) ? ":icecream" : ""), { x: -3.1 + k * 1.03 })), { sharp: true }));
const m = Object.keys(ITEMS); for (let i = 0; i < m.length; i += 24) L.push(S("x", "ball 4.4 0 3", m.slice(i, i + 24).map((a, k) => it(a, { x: -3.3 + (k % 8) * 0.94, y: 2.9 - Math.floor(k / 8) * 1.15, s: 0.62 })), { sharp: true }));
L.push(S("x", "ball 2.6 0 3", [cap({ x: -1.4 }), cap({ x: -0.3, foot: 1 }), sus({ x: 0.7 }), sus({ x: 1.4, hold: "cracker" }), sus({ x: 0.8, y: 0.8, v: 0.01 }), sus({ x: 1.6, y: 0.8, sock: true })], { sharp: true }));
L.push(S("x", "ball 2.9 0 3", ["base", "b1", "b2", "b3", "b4", "mask", "cold", "ghost"].map((_, k) => you("calm", { x: -2.2 + k * 0.62, S: undefined })), { sharp: true }));
void [who, TREVOR, BOSS]; export default L;
