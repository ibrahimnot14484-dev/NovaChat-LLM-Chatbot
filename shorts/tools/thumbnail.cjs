// Adds the words and the Earth's worried face to the duck film's thumbnail picture.
//   mkdir -p build/duck-universe/thumbnail; cp stories/duck-universe/thumbnail/voice.json build/duck-universe/thumbnail/
//   WIDE=1 FPS=24 node tools/render.cjs duck-universe/thumbnail build/duck-universe/thumbnail 1080 "a:.5"
//   node tools/thumbnail.cjs build/duck-universe/thumbnail/002000_a.jpg out/duck-universe-thumbnail.jpg
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const [, , pic, out] = process.argv, css = fs.readFileSync(path.join(__dirname, '../engine/player.html'), 'utf8').match(/@font-face\s*{[^}]*Cap[^}]*}/)[0];
  const font = fs.readFileSync(path.join(__dirname, '..', css.match(/url\(['"]?\/?([^'")]+)/)[1].replace(/^(\.\.\/)+/, ''))).toString('base64');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.setContent(`<style>@font-face{font-family:Cap;src:url(data:font/woff2;base64,${font})}body{margin:0}</style><canvas width=1280 height=720></canvas>`);
  await p.evaluate(async src => {
    await document.fonts.load('100px Cap');
    const c = document.querySelector('canvas').getContext('2d'), im = new Image(); im.src = src; await im.decode(); c.filter = 'saturate(1.12) brightness(1.1)'; c.drawImage(im, 0, 0, 1280, 720); c.filter = 'none';
    const INK = '#2a1526', shape = (f, col, w) => { c.beginPath(); f(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
    c.lineJoin = c.lineCap = 'round';
    const X = 812, Y = 352; for (const s of [-1, 1]) { shape(() => c.ellipse(X + s * 52, Y, 42, 50, 0, 0, 7), '#fff', 9); c.fillStyle = INK; c.beginPath(); c.arc(X + s * 52 - 14, Y + 12, 15, 0, 7); c.fill(); c.lineWidth = 13; c.beginPath(); c.moveTo(X + s * 92, Y - 66); c.lineTo(X + s * 32, Y - 92); c.stroke(); }
    shape(() => c.ellipse(X, Y + 104, 34, 40, 0, 0, 7), '#7a1f2e', 9);
    shape(() => { c.moveTo(X + 128, Y - 62); c.quadraticCurveTo(X + 160, Y - 8, X + 128, Y); c.quadraticCurveTo(X + 96, Y - 8, X + 128, Y - 62); }, '#9be0ff', 7);
    c.translate(640, 108); c.rotate(-.025); c.font = '150px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText("DON'T TOUCH IT!").width, k = Math.min(1, 1170 / w); c.scale(k, k);
    c.shadowColor = 'rgba(20,5,40,.6)'; c.shadowOffsetY = 12; c.shadowBlur = 10; c.strokeStyle = INK; c.lineWidth = 44; c.strokeText("DON'T TOUCH IT!", 0, 0); c.shadowColor = 'transparent'; c.fillStyle = '#ffe11a'; c.fillText("DON'T TOUCH IT!", 0, 0);
  }, 'data:image/jpeg;base64,' + fs.readFileSync(pic).toString('base64'));
  await p.screenshot({ path: out, type: 'jpeg', quality: 93 }); await b.close();
})();
