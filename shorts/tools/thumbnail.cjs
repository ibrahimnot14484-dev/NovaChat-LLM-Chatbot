// Makes a story's thumbnail: renders the 3D pictures its thumbnail/shots.js names, then lets its thumbnail/paint.js draw over them.
//   node tools/thumbnail.cjs duck-universe out/duck-universe-thumbnail.jpg ['{"size":176}']
const fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const [, , story, out, opts = '{}'] = process.argv, ROOT = path.resolve(__dirname, '..'), at = `${story}/thumbnail`, TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
  fs.mkdirSync(path.join(ROOT, 'build', at), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'stories', at, 'voice.json'), path.join(ROOT, 'build', at, 'voice.json'));
  const server = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
  await new Promise(r => server.on('listening', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); let bad = false;
  p.on('pageerror', e => { bad = true; console.log('ERROR', e.message); });
  await p.goto(`http://127.0.0.1:${server.address().port}/engine/player.html?story=${at}&w=1080&fps=24&wide=1`); await p.waitForFunction(() => window.film, { timeout: 90000 });
  const jpg = await p.evaluate(async ([at, opts]) => {
    const pics = {}; for (const c of window.film.cuts) { const i = pics[c.id] = new Image(); i.src = 'data:image/jpeg;base64,' + window.frame((c.t + c.end) / 2); await i.decode(); }
    const { paint } = await import(`/stories/${at}/paint.js`), v = document.createElement('canvas'); v.width = 1920; v.height = 1080; const c = v.getContext('2d'); c.scale(1.5, 1.5); c.lineCap = c.lineJoin = 'round'; paint(c, pics, opts); return v.toDataURL('image/jpeg', .92).slice(23);
  }, [at, JSON.parse(opts)]);
  fs.writeFileSync(out, Buffer.from(jpg, 'base64')); console.log(out, Math.round(fs.statSync(out).size / 1024), 'KB'); await b.close(); server.close(); if (bad) process.exit(1);
})().catch(e => { console.log('FAILED', e.message.slice(0, 900)); process.exit(1); });
