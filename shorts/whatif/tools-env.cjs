// Canvas globals for drawing in Node with the same code that runs in the browser.
const C = require("@napi-rs/canvas"); const path = require("path");
C.GlobalFonts.registerFromPath(path.join(__dirname, "fonts/Poppins-ExtraBold.ttf"), "Poppins");
globalThis.Path2D = C.Path2D; globalThis.DOMMatrix = C.DOMMatrix; globalThis.document = { createElement: () => C.createCanvas(2, 2) };
module.exports = C;
