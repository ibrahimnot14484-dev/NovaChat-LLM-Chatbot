import * as MB from './lib/mediabunny.min.mjs';
import { W, H, CAM_H, HOP, PAD, excitement, pickMoments, locate, snap, groups, retime, steadyFace, frame } from './logic.js';

const $ = id => document.getElementById(id);
const say = (step, detail = '', share = null) => {
  $('step').textContent = step; $('step').className = ''; $('detail').textContent = detail;
  $('bar').hidden = share === null; if (share !== null) $('bar').value = share;
};
const fail = e => { console.error(e); say('That did not work', e.message || String(e)); $('step').className = 'bad'; };
const clock = s => [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':').replace(/^00:/, '');
const FRAMING = { auto: 'Automatic', fit: 'Whole picture', crop: 'Middle only', tl: 'Webcam top left', tr: 'Webcam top right', bl: 'Webcam bottom left', br: 'Webcam bottom right' };
let file, busy = false, urls = [];

// The Android app adds window.ClipperApp, which downloads links and saves files.
const phone = (() => {
  if (!self.ClipperApp) return null;
  const waiting = new Map(); let next = 0;
  self.clipperReply = (id, ok, value) => { const w = waiting.get(id); waiting.delete(id); ok ? w?.ok(value) : w?.no(new Error(value)); };
  self.clipperProgress = (id, share, text) => waiting.get(id)?.tell?.(share, text);
  return (method, args = {}, tell) => new Promise((ok, no) => {
    const id = ++next; waiting.set(id, { ok, no, tell }); self.ClipperApp.call(id, method, JSON.stringify(args));
  });
})();

// ------------------------------------------------------------ reading the video

async function open(f, soundOnly = false) {
  if (!window.VideoEncoder || !window.VideoDecoder) throw new Error('This browser cannot edit video. Use an up-to-date Chrome, Edge or Safari.');
  const input = new MB.Input({ source: new MB.BlobSource(f), formats: MB.ALL_FORMATS });
  if (!await input.canRead()) throw new Error('This file is not a video the page can read. Try an MP4 file.');
  const video = await input.getPrimaryVideoTrack(), audio = await input.getPrimaryAudioTrack();
  if (soundOnly && audio) return { audio, duration: await input.computeDuration() };
  if (!video || !audio) throw new Error('The file needs both picture and sound.');
  if (!await video.canDecode() || !await audio.canDecode()) throw new Error('This browser cannot play this type of video. Try Chrome, or an MP4 file.');
  return { video, audio, duration: await input.computeDuration(), vw: await video.getDisplayWidth(), vh: await video.getDisplayHeight() };
}

async function loudness(src, quiet = false) {
  const sum = [], n = []; let shown = 0;
  for await (const { buffer, timestamp } of new MB.AudioBufferSink(src.audio).buffers()) {
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i += 4) {
      const k = Math.max(0, Math.floor((timestamp + i / buffer.sampleRate) / HOP));
      sum[k] = (sum[k] || 0) + d[i] * d[i]; n[k] = (n[k] || 0) + 1;
    }
    if (!quiet && timestamp - shown > 5) { shown = timestamp; say('Listening for the best moments', `${clock(timestamp)} of ${clock(src.duration)}`, timestamp / src.duration); }
  }
  return Array.from(sum, (s, k) => 10 * Math.log10((s || 0) / (n[k] || 1) + 1e-7));
}

const fetchBlob = async path => { const r = await fetch(path); if (!r.ok) throw new Error('The download went missing.'); return r.blob(); };

/** A link, by way of the app: listen to a small audio track, then fetch only the chosen parts. */
async function fromLink(link, count, length) {
  const meter = text => (share, line) => say(text, line || '', share >= 0 ? share : null);
  say('Opening the link'); const info = await phone('info', { link }, meter('Opening the link'));
  say('Downloading the sound'); const path = await phone('audio', {}, meter('Downloading the sound'));
  const src = await open(await fetchBlob(path), true), duration = info.duration || src.duration, levels = await loudness(src);
  return { duration, moments: pickMoments(excitement(levels, info.heatmap), duration, count, length),
    async section(a, b, label) {
      say(`${label}: downloading`); const part = await open(await fetchBlob(await phone('section', { start: a, end: b }, meter(`${label}: downloading`))));
      return { part, from: locate(levels, await loudness(part, true), a) };
    } };
}

async function fromFile(f, count, length) {
  say('Opening the video'); const src = await open(f);
  return { duration: src.duration, moments: pickMoments(excitement(await loudness(src)), src.duration, count, length), section: async () => ({ part: src, from: 0 }) };
}

/** Sound of one section, resampled. */
async function sound(src, a, b, rate, channels) {
  const ctx = new OfflineAudioContext(channels, Math.ceil((b - a) * rate), rate);
  for await (const { buffer, timestamp } of new MB.AudioBufferSink(src.audio).buffers(a, b)) {
    const node = ctx.createBufferSource(); node.buffer = buffer; node.connect(ctx.destination);
    node.start(Math.max(0, timestamp - a), Math.max(0, a - timestamp));
  }
  return ctx.startRendering();
}

/** Bring speech to a normal social-media level without clipping. */
async function even(buf) {
  const d = buf.getChannelData(0), blocks = [];
  for (let i = 0; i + 4800 <= d.length; i += 4800) { let s = 0; for (let j = 0; j < 4800; j++) s += d[i + j] ** 2; blocks.push(s / 4800); }
  const top = Math.max(...blocks, 1e-9), loud = blocks.filter(v => v > top / 100);
  const rms = Math.sqrt(loud.reduce((x, y) => x + y, 0) / (loud.length || 1)) || 1;
  const ctx = new OfflineAudioContext(2, buf.length, buf.sampleRate), src = ctx.createBufferSource(), gain = ctx.createGain(), comp = ctx.createDynamicsCompressor();
  src.buffer = buf; gain.gain.value = Math.min(8, 0.16 / rms);
  comp.threshold.value = -8; comp.ratio.value = 20; comp.knee.value = 4; comp.attack.value = 0.002; comp.release.value = 0.15;
  src.connect(gain).connect(comp).connect(ctx.destination); src.start();
  const out = await ctx.startRendering();
  for (let c = 0; c < 2; c++) { const x = out.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = Math.max(-0.97, Math.min(0.97, x[i])); }
  return out;
}

// ------------------------------------------------------------ speech and faces

let worker, stuck = false;
function transcribe(samples, label) {
  if (stuck) return Promise.reject(new Error('The speech reader stopped.'));
  worker ??= new Worker(new URL('speech.js', import.meta.url));
  let timer;
  return new Promise((ok, no) => {
    // It reports after every word, so a long silence means it will never finish.
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => { worker.terminate(); worker = null; stuck = true; no(new Error('The speech reader stopped.')); }, 120000); };
    alive();
    worker.onmessage = ({ data: m }) => {
      alive();
      if (m.phrases) ok(m.phrases);
      else if (m.error) no(new Error(m.error));
      else if (m.total) say('Loading the speech reader', `${(m.loaded / 1e6).toFixed(0)} of ${(m.total / 1e6).toFixed(0)} MB${phone ? '' : ', first time only'}`, Math.min(1, m.loaded / m.total));
      else if (m.starting) say('Starting the speech reader', 'This can take a minute on a phone.');
      else say(`${label}: writing captions`, `${Math.round(m.progress * 100)}% done. Untick captions next time to skip this.`, m.progress);
    };
    worker.onerror = e => no(new Error(e.message || 'The speech reader stopped.'));
    worker.postMessage(samples, [samples.buffer]);
  }).finally(() => clearTimeout(timer));
}

let detector;
async function findFace(src, a, b) {
  detector ??= (async () => {
    const { FaceDetector } = await import('./lib/vision_bundle.mjs');
    const at = p => new URL(p, import.meta.url).href;
    const { base64 } = await (await fetch(at('lib/face-0.json'))).json();
    const model = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return FaceDetector.createFromOptions({ wasmLoaderPath: at('lib/vision_wasm_internal.js'), wasmBinaryPath: at('lib/vision_wasm_internal.wasm') },
      { baseOptions: { modelAssetBuffer: model, delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: 0.55 });
  })();
  const det = await detector, { vw, vh } = src, N = 12, boxes = [];
  // The detector expects a face that fills much of the picture, so look at
  // overlapping tiles as well as the whole frame to catch a small webcam.
  const side = Math.min(vw, vh) * 0.56, tiles = [[(vw - Math.min(vw, vh)) / 2, (vh - Math.min(vw, vh)) / 2, Math.min(vw, vh)]];
  const nx = Math.ceil(vw / side * 1.3), ny = Math.ceil(vh / side * 1.3);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) tiles.push([(vw - side) * i / (nx - 1), (vh - side) * j / (ny - 1), side]);
  const c = Object.assign(document.createElement('canvas'), { width: 320, height: 320 }), g = c.getContext('2d', { willReadFrequently: true });
  const sink = new MB.CanvasSink(src.video, { poolSize: 1 }), times = Array.from({ length: N }, (_, i) => a + (b - a) * (i + 0.5) / N);
  let f = 0;
  for await (const wrapped of sink.canvasesAtTimestamps(times)) {
    f++; if (!wrapped) continue;
    for (const [x, y, s] of tiles) {
      g.drawImage(wrapped.canvas, x, y, s, s, 0, 0, 320, 320);
      for (const { boundingBox: o } of det.detect(c).detections) {
        const k = s / 320; boxes.push({ frame: f, x: x + o.originX * k, y: y + o.originY * k, w: o.width * k, h: o.height * k });
      }
    }
  }
  return steadyFace(boxes, N);
}

// ------------------------------------------------------------ drawing a clip

function caption(g, burst, t, y) {
  const words = burst.map(w => w.text.toUpperCase());
  let size = 112; g.font = `${size}px Anton, Impact, sans-serif`;
  const gap = 26, width = () => words.reduce((s, w) => s + g.measureText(w).width, 0) + gap * (words.length - 1);
  if (width() > 940) { size *= 940 / width(); g.font = `${size}px Anton, Impact, sans-serif`; }
  let x = (W - width()) / 2; const now = burst.findLastIndex(w => w.start <= t);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#000';
  for (const w of words) { g.strokeText(w, x, y); x += g.measureText(w).width + gap; }
  x = (W - width()) / 2;
  words.forEach((w, i) => { g.fillStyle = i === now ? '#ffe600' : '#fff'; g.fillText(w, x, y); x += g.measureText(w).width + gap; });
}

function banner(g, text, top) {
  g.font = '68px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = [];
  for (const w of text.split(/\s+/)) { const l = lines.at(-1); if (l && g.measureText(`${l} ${w}`).width < 840) lines[lines.length - 1] += ` ${w}`; else lines.push(w); }
  lines.forEach((l, i) => {
    const w = Math.min(W - 40, g.measureText(l).width + 56), y = top + i * 98;
    g.fillStyle = '#fff'; g.fillRect((W - w) / 2, y, w, 100); g.fillStyle = '#000'; g.fillText(l, W / 2, y + 52, w - 20);
  });
}

async function render(src, clip, label) {
  const { start, end, words, headline, mode, face } = clip, len = end - start;
  const { layout, parts } = frame(mode, face, src.vw, src.vh), bursts = groups(words);
  await Promise.all(['112px Anton', '68px Anton'].map(f => document.fonts.load(f).catch(() => {})));
  const canvas = new OffscreenCanvas(W, H), g = canvas.getContext('2d', { alpha: false });
  const tiny = new OffscreenCanvas(54, 96), tg = tiny.getContext('2d', { alpha: false });
  const video = await MB.getFirstEncodableVideoCodec(['avc', 'vp9', 'vp8'], { width: W, height: H, bitrate: 10e6 });
  const audio = await MB.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000, bitrate: 192000 });
  if (!video || !audio) throw new Error('This browser cannot save video. Use an up-to-date Chrome, Edge or Safari.');
  const out = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.BufferTarget() });
  const pics = new MB.CanvasSource(canvas, { codec: video, bitrate: 10e6, keyFrameInterval: 2 });
  const snd = new MB.AudioBufferSource({ codec: audio, bitrate: 192000 });
  out.addVideoTrack(pics); out.addAudioTrack(snd); await out.start();
  await snd.add(await even(await sound(src, start, end, 48000, 2))); snd.close();
  let last = -1, held = null;
  const put = async until => { if (held !== null) await pics.add(held, until - held); };
  for await (const s of new MB.VideoSampleSink(src.video).samples(start, end)) {
    const t = Math.max(0, s.timestamp - start);
    if ((held !== null && t - last < 1 / 62) || t >= len) { s.close(); continue; }   // 60 fps is plenty
    await put(t);                    // the canvas still holds the previous picture
    if (layout === 'fit') {          // blurred copy behind: draw tiny, then enlarge
      const k = Math.min(src.vw / 9, src.vh / 16); s.draw(tg, (src.vw - 9 * k) / 2, (src.vh - 16 * k) / 2, 9 * k, 16 * k, 0, 0, 54, 96);
      g.filter = 'blur(24px) brightness(.7)'; g.drawImage(tiny, -60, -60, W + 120, H + 120); g.filter = 'none';
    }
    for (const p of parts) s.draw(g, ...p);
    s.close();
    const i = bursts.findLastIndex(b => b[0].start <= t);
    if (i >= 0 && t < Math.min(bursts[i].at(-1).end + 0.5, bursts[i + 1]?.[0].start ?? len)) caption(g, bursts[i], t, layout === 'split' ? CAM_H : 1330);
    if (headline && t < 4) banner(g, headline, layout === 'split' ? CAM_H + 130 : 170);
    last = held = t;
    say(`${label}: making the video`, '', t / len);
  }
  if (held === null) throw new Error('No picture was found in that part of the video.');
  await put(Math.max(len, held + 0.01)); pics.close(); await out.finalize();
  return new Blob([out.target.buffer], { type: 'video/mp4' });
}

// ------------------------------------------------------------ page

const save = self.claude?.use ? claude.use('downloads') : Promise.resolve(null);
async function toPhone(blob, filename, note) {
  const step = 1.5e6;            // divisible by 3, so the base64 pieces join cleanly
  note.textContent = 'Saving'; await phone('saveStart', { filename });
  for (let i = 0; i < blob.size; i += step) {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(blob.slice(i, i + step)); });
    await phone('saveChunk', { data });
  }
  return phone('saveEnd');
}
async function download(blob, filename, note) {
  try {
    if (phone) { await toPhone(blob, filename, note); note.textContent = 'Saved to your gallery, in Movies / Stream Clipper.'; return; }
    const d = await save;
    if (d) await d.save({ filename, data: blob });
    else if (!self.claude?.use) Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename }).click();
    else note.textContent = 'Saving is not available here. Right-click the video and choose Save video.';
  } catch (e) { note.textContent = e?.code === 'declined' ? 'Not saved.' : `Could not save: ${e.message || e}`; }
}

function field(label, el) { const l = document.createElement('label'); l.append(label, el); return l; }
function card(src, clip, n) {
  const box = document.createElement('article'), v = document.createElement('video'), edit = document.createElement('div');
  const h = document.createElement('h2'), info = document.createElement('p'), note = document.createElement('p'), row = document.createElement('div');
  const text = document.createElement('textarea'), head = document.createElement('input'), mode = document.createElement('select');
  const again = document.createElement('button'), get = document.createElement('button');
  let blob = clip.blob;
  box.className = 'clip'; edit.className = 'edit'; row.className = 'row'; get.className = 'go'; note.setAttribute('role', 'status');
  const show = b => { blob = b; const u = URL.createObjectURL(b); urls.push(u); v.src = u; };
  v.controls = true; v.playsInline = true; show(blob);
  h.textContent = `Clip ${n}`; info.textContent = `${Math.round(clip.end - clip.start)} seconds, from ${clock(clip.from + clip.start)} in the video`;
  text.value = clip.words.map(w => w.text).join(' '); text.id = `text${n}`; head.value = clip.headline; head.maxLength = 80; head.id = `head${n}`; mode.id = `mode${n}`;
  for (const [k, t] of Object.entries(FRAMING)) mode.add(new Option(t, k));
  get.textContent = 'Download'; again.textContent = 'Apply changes';
  const stamp = new Date().toTimeString().slice(0, 8).replaceAll(':', ''), name = () => `clip-${n}-${stamp}.mp4`;
  get.onclick = () => download(blob, name(), note);
  again.onclick = async () => {
    if (busy) { note.textContent = 'Wait for the current clip to finish.'; return; }
    lock(true); note.textContent = 'Updating, see progress above.';
    try {
      Object.assign(clip, { words: retime(clip.words, text.value, clip.end - clip.start), headline: head.value.trim(), mode: mode.value });
      show(await render(src, clip, `Clip ${n}`)); note.textContent = 'Updated.'; say('Clip updated');
    } catch (e) { fail(e); note.textContent = 'The change did not work.'; }
    lock(false);
  };
  row.append(get, again);
  if (phone) {
    const share = document.createElement('button'); share.textContent = 'Share'; row.append(share);
    share.onclick = async () => { try { const uri = await toPhone(blob, name(), note); note.textContent = ''; await phone('share', { uri }); } catch (e) { note.textContent = `Could not share: ${e.message}`; } };
  }
  edit.append(h, info, field('Captions', text), field('Headline', head), field('Framing', mode), row, note);
  box.append(v, edit); $('clips').append(box);
}

function lock(on) { busy = on; $('make').disabled = on || !(file || (phone && $('link').value.trim())); }
function choose(f) { if (!f || busy) return; file = f; $('name').textContent = f.name; $('link').value = ''; lock(false); }
if (phone) {
  $('linkbox').hidden = $('or').hidden = false; $('colab').hidden = true;
  $('link').oninput = () => { if (!busy) { file = null; $('file').value = ''; $('name').textContent = 'Choose a video'; lock(false); } };
  self.clipperLink = link => { if (!busy) { $('link').value = link; $('link').oninput(); } };   // shared from another app
  phone('ready').then(link => link && self.clipperLink(link));
  phone('signedIn').then(signState);
}
/** YouTube sometimes only answers people who are signed in. The sign-in page is Google's own. */
function signState(on, asked) {
  $('sign').hidden = !on && !asked;
  $('signtext').textContent = on ? 'You are signed in to YouTube in this app.'
    : 'You type your password on Google\'s own page, and the sign-in stays on this phone. YouTube can limit accounts that download a lot, so a spare account is safer than your main one.';
  $('signbtn').textContent = on ? 'Sign out of YouTube' : 'Sign in to YouTube'; $('signbtn').className = on ? '' : 'go';
  $('signbtn').onclick = async () => {
    if (busy) return;
    if (on) { await phone('signOut'); signState(false); return; }
    const done = await phone('signIn'); signState(done, true);
    if (done) $('form').requestSubmit(); else say('Not signed in yet', 'YouTube needs you to sign in before it will send this video.');
  };
}
$('file').onchange = e => choose(e.target.files[0]);
for (const ev of ['dragenter', 'dragover', 'dragleave', 'drop']) $('drop').addEventListener(ev, e => {
  e.preventDefault(); $('drop').classList.toggle('over', ev === 'dragenter' || ev === 'dragover');
  if (ev === 'drop') choose(e.dataTransfer.files[0]);
});
addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });

$('form').onsubmit = async e => {
  e.preventDefault(); if (busy) return;
  const link = phone ? $('link').value.trim() : ''; if (!file && !link) return;
  if (link && !/^https?:\/\/\S+$/i.test(link)) { fail(new Error('Paste a full link starting with https://')); return; }
  lock(true); $('clips').replaceChildren(); urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  const count = Number($('count').value), length = Number($('length').value), headline = $('headline').value.trim(), captions = $('captions').checked;
  const warn = new Set();
  try {
    $('state').scrollIntoView({ block: 'center' });
    const source = await (link ? fromLink(link, count, length) : fromFile(file, count, length)), { moments } = source;
    if (!moments.length) throw new Error('No stand-out moments were found. The sound may be very even or silent.');
    for (const [i, moment] of moments.entries()) {
      const label = `Clip ${i + 1} of ${moments.length}`;
      const { part: src, from } = await source.section(Math.max(0, moment[0] - PAD), Math.min(source.duration, moment[1] + PAD), label);
      // From here on, times are within this part, which for a file is the whole video.
      const b = Math.min(src.duration, moment[1] - from), a = Math.max(0, Math.min(moment[0] - from, b - 5));
      const s0 = Math.max(0, a - PAD), s1 = Math.min(src.duration, b + PAD);
      let phrases = [], face = null, start = a, end = b;
      if (captions) {
        say(`${label}: writing captions`);
        try { phrases = await transcribe((await sound(src, s0, s1, 16000, 1)).getChannelData(0).slice(), label); }
        catch (err) { console.error(err); warn.add('Captions could not be made.'); }
        const [x, y] = snap(a - s0, b - s0, phrases, s1 - s0); start = s0 + x; end = s0 + y;
      }
      say(`${label}: looking for the webcam`);
      try { face = await findFace(src, start, end); } catch (err) { console.error(err); detector = null; warn.add('The webcam could not be located, so pick the framing yourself.'); }
      const words = phrases.flat().map(w => ({ text: w.text, start: Math.max(0, w.start + s0 - start), end: Math.min(end, w.end + s0) - start })).filter(w => w.end > 0.05 && w.start < end - start);
      const clip = { from, start, end, words, headline, face, mode: 'auto' };
      clip.blob = await render(src, clip, label); card(src, clip, i + 1);
    }
    say(moments.length === 1 ? 'Your clip is ready' : `Your ${moments.length} clips are ready`, [moments.length < count ? 'No other moments stood out.' : '', ...warn].join(' ').trim());
  } catch (err) {
    if (err.message === 'SIGN_IN') { say('YouTube wants you to sign in', 'It does this to check that you are a real person. Sign in once and the clips will start by themselves.'); signState(false, true); $('sign').scrollIntoView({ block: 'center' }); }
    else fail(err);
  }
  lock(false);
};
