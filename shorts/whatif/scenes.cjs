// What the sound needs to know about each shot: node scenes.cjs <timeline.json> <out.json>
const fs = require("fs"), path = require("path"), cp = require("child_process"), [, , tlf, out] = process.argv, js = out + ".film.js";
cp.execFileSync(path.join(__dirname, "node_modules/.bin/esbuild"), [path.join(__dirname, "src/film/index.ts"), "--bundle", "--platform=node", "--format=cjs", "--outfile=" + js, "--log-level=error"]);
const M = require(path.resolve(js)), { list } = M.plan(JSON.parse(fs.readFileSync(tlf)), false);
fs.writeFileSync(out, JSON.stringify(list.map((e) => { const s = e.shot ?? e.s ?? e; return { ch: e.ch, i: e.i, set: s.set ?? "town", mood: s.mood ?? "", flat: !!s.flat, rain: s.rain ?? 0, off: !!(s.plate && s.plate.off), y: s.cam ? s.cam.look[1] : 0 }; }))); fs.rmSync(js); console.log(list.length + " shots");
