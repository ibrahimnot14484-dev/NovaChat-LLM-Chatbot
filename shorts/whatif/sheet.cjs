const C = require("./tools-env.cjs"), fs = require("fs"); const [, , bundle, name, out, w = 1920, h = 1080] = process.argv;
const M = require(bundle), c = C.createCanvas(+w, +h), x = c.getContext("2d"), t = performance.now(); M[name](x, +w, +h); console.log(name, (performance.now() - t).toFixed(0) + " ms"); fs.writeFileSync(out, c.toBuffer("image/jpeg", 92));
