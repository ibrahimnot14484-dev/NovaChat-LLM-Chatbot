// Renders frames of a story in headless Chromium.
//   node tools/render.cjs <story> <outdir> <width> all <k> <n>     every n-th frame, starting at k (run n copies in parallel)
//   node tools/render.cjs <story> <outdir> <width> "sold:.1,.9 run:.5"   stills: shot name and how far through it (0 to 1)
// WIDE=1 makes landscape 16:9 (width is then the short side) and FPS=24 changes the frame rate.
//   node tools/render.cjs <story> <outdir> <width> cuts            just write cuts.json (shot start and end times)
const http = require('http'), fs = require('fs'), path = require('path');
const FPS = +(process.env.FPS || 30), WIDE = process.env.WIDE ? '&wide=1' : '', ROOT = path.resolve(__dirname, '..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };

(async () => {
  const { chromium } = require('playwright');
  const [, , story, out, width, what, k, n] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.on('listening', r));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let failed = false;
  const page = await browser.newPage();
  page.on('console', m => /error|warn/i.test(m.type()) && !/ReadPixels/.test(m.text()) && console.log(m.text().slice(0, 900)));
  page.on('pageerror', e => { failed = true; console.log('ERROR', e.message, (e.stack || '').slice(0, 400)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/engine/player.html?story=${story}&w=${width}&fps=${FPS}${WIDE}`);
  await page.waitForFunction(() => window.film, { timeout: 90000 }).catch(e => { console.log('The story did not load.'); process.exit(1); });
  const film = await page.evaluate(() => window.film);
  fs.writeFileSync(path.join(ROOT, 'build', story, 'cuts.json'), JSON.stringify(film, null, 1));
  const jobs = [];
  if (what === 'all') for (let i = +k; i < Math.floor(film.duration * FPS); i += +n) jobs.push([String(i).padStart(5, '0'), i / FPS]);
  else if (what !== 'cuts') for (const s of what.split(/\s+/)) {
    const [id, at] = s.split(':'), c = film.cuts.find(c => c.id === id);
    if (!c) { console.log('No shot called', id); continue; }
    for (const f of at.split(',')) jobs.push([`${String(Math.round((c.t + (c.end - c.t) * f) * 1000)).padStart(6, '0')}_${id}`, c.t + (c.end - c.t) * f]);
  }
  for (const [name, t] of jobs) {
    const f = path.join(out, name + '.jpg');
    if (what === 'all' && fs.existsSync(f)) continue;
    const t0 = Date.now(), d = await page.evaluate(t => window.frame(t), t);
    fs.writeFileSync(f + '.tmp', Buffer.from(d, 'base64')); fs.renameSync(f + '.tmp', f);
    if (what !== 'all') console.log(name, Date.now() - t0, 'ms');
  }
  await browser.close(); server.close();
  if (failed) process.exit(1);
})();
