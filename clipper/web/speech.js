// Web Worker: Whisper tiny.en, running on this device.
importScripts('lib/ort.wasm.min.js');
const at = p => new URL(p, self.location.href).href;
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { mjs: at('lib/ort-wasm-simd-threaded.mjs'), wasm: at('lib/ort-wasm-simd-threaded.wasm') };

const RATE = 16000, SOT = 50257, EOT = 50256, NO_SPEECH = 50361, T0 = 50363, FRAMES = 3000;
let ready, enc, dec, vocab, suppress;

async function read(url, onBytes) {
  const r = await fetch(at(url));
  if (!r.ok) throw new Error(`Could not load ${url}`);
  const parts = [], reader = r.body.getReader();
  for (let x; !(x = await reader.read()).done;) { parts.push(x.value); onBytes(x.value.length); }
  const text = JSON.parse(await new Blob(parts).text()).base64;
  const raw = atob(text), out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function bytes(files, onBytes) {
  const parts = await Promise.all(files.map(f => read(`lib/${f}`, onBytes)));
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

async function load() {
  let got = 0;
  const files = await fetch(at('lib/speech.json')).then(r => r.json());
  const on = n => postMessage({ loaded: got += n, total: files.size });
  const [e, d, v, g] = await Promise.all([bytes(files.encoder, on), bytes(files.decoder, on),
    fetch(at('lib/vocab.json')).then(r => r.json()), fetch(at('lib/generation_config.json')).then(r => r.json())]);
  postMessage({ starting: true });
  enc = await ort.InferenceSession.create(e); postMessage({ starting: true }); dec = await ort.InferenceSession.create(d);
  suppress = g.suppress_tokens || [];
  // GPT-2 stores bytes as printable characters; this is the way back.
  const back = {}; let extra = 256;
  for (let b = 0; b < 256; b++)
    back[String.fromCharCode((b > 32 && b < 127) || (b > 160 && b < 173) || b > 173 ? b : extra++)] = b;
  vocab = [];
  for (const [k, id] of Object.entries(v)) vocab[id] = [...k].map(c => back[c]);
}

const mel = (() => {
  const N = 400, BINS = 201, hz = m => m < 15 ? m * 200 / 3 : 1000 * Math.exp((m - 15) * Math.log(6.4) / 27);
  const top = 15 + Math.log(8) / (Math.log(6.4) / 27), edge = Array.from({ length: 82 }, (_, i) => hz(top * i / 81));
  const filters = Array.from({ length: 80 }, (_, m) => {
    const [a, b, c] = edge.slice(m, m + 3), f = [];
    for (let k = 0; k < BINS; k++) { const w = Math.min((k * 40 - a) / (b - a), (c - k * 40) / (c - b)); if (w > 0) f.push([k, w * 2 / (c - a)]); }
    return f;
  });
  const cos = Float32Array.from({ length: N }, (_, i) => Math.cos(2 * Math.PI * i / N));
  const sin = Float32Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * i / N));
  const win = cos.map(c => 0.5 - 0.5 * c);
  return audio => {
    const out = new Float32Array(80 * FRAMES), x = new Float32Array(N), pow = new Float32Array(BINS);
    const even = new Float32Array(BINS), odd = new Float32Array(BINS);
    let max = -1e9;
    for (let t = 0; t < FRAMES; t++) {
      for (let i = 0; i < N; i++) x[i] = (audio[Math.abs(t * 160 + i - 200)] || 0) * win[i];
      for (let i = 1; i < 200; i++) { even[i] = x[i] + x[N - i]; odd[i] = x[i] - x[N - i]; }
      for (let k = 0; k < BINS; k++) {
        let re = x[0] + (k % 2 ? -x[200] : x[200]), im = 0;
        for (let i = 1, p = k; i < 200; i++) { re += even[i] * cos[p]; im += odd[i] * sin[p]; p += k; if (p >= N) p -= N; }
        pow[k] = re * re + im * im;
      }
      for (let m = 0; m < 80; m++) {
        let s = 0; for (const [k, w] of filters[m]) s += pow[k] * w;
        const v = Math.log10(Math.max(s, 1e-10)); out[m * FRAMES + t] = v; if (v > max) max = v;
      }
    }
    return out.map(v => (Math.max(v, max - 8) + 4) / 4);
  };
})();

/** Greedy decoding of one 30 s window with Whisper's timestamp rules. */
async function decode(audio, tick) {
  const { last_hidden_state: hidden } = await enc.run({ input_features: new ort.Tensor('float32', mel(audio), [1, 80, FRAMES]) });
  const ids = [SOT]; let sumLog = 0, silent = 0;
  while (ids.length < 200) {
    tick(Math.min(0.95, 0.1 + ids.length / 130));      // about 120 steps for 30 s of fast talking
    const out = await dec.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), encoder_hidden_states: hidden });
    const V = out.logits.dims[2], l = out.logits.data.slice(-V);
    for (const t of Object.values(out)) t.dispose();
    const first = ids.length === 1, last = ids.at(-1), prev = ids.at(-2);
    if (first) { let m = -1e9; for (const v of l) m = Math.max(m, v); let z = 0; for (const v of l) z += Math.exp(v - m); silent = Math.exp(l[NO_SPEECH] - m) / z; }
    for (const s of suppress) l[s] = -Infinity;
    l.fill(-Infinity, SOT, T0);
    if (first) { l.fill(-Infinity, 0, T0); l.fill(-Infinity, T0 + 51); }
    else if (last >= T0) { if (prev >= T0 || ids.length === 2) l.fill(-Infinity, T0); else l.fill(-Infinity, 0, EOT); }
    const lastT = Math.max(...ids.filter(i => i >= T0), T0);
    if (!first) l.fill(-Infinity, T0, last >= T0 ? lastT : lastT + 1);
    let max = -Infinity; for (const v of l) if (v > max) max = v;
    let all = 0, times = 0, text = 0, bestText = 0, bestTime = T0;
    for (let i = 0; i < V; i++) {
      const p = Math.exp(l[i] - max); all += p;
      if (i >= T0) { times += p; if (l[i] > l[bestTime]) bestTime = i; } else if (p > text) { text = p; bestText = i; }
    }
    const id = times > text ? bestTime : bestText;
    if (id === EOT) break;
    sumLog += Math.log(Math.exp(l[id] - max) / all); ids.push(id);
    const tail = ids.slice(-24).filter(i => i < T0).join();       // stop runaway repeats
    if (ids.length > 60 && ids.slice(1, -24).filter(i => i < T0).join().includes(tail)) break;
  }
  hidden.dispose();
  if (silent > 0.6 && sumLog / ids.length < -1) return [];
  const segs = []; let start = null, toks = [];
  for (const id of ids.slice(1)) {
    if (id < T0) toks.push(id);
    else if (toks.length) { segs.push({ start, end: (id - T0) * 0.02, toks }); start = (id - T0) * 0.02; toks = []; }
    else start = (id - T0) * 0.02;
  }
  if (toks.length) segs.push({ start, end: null, toks });
  return segs;
}

/** Whisper times phrases, not words: place each word along the part of the phrase that has sound. */
function place(audio, start, end, text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length || end - start < 0.05) return [];
  const hop = 160, a = Math.floor(start * 100), n = Math.max(1, Math.floor(end * 100) - a), e = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) { const v = audio[(a + i) * hop + j] || 0; s += v * v; } e.push(s); }
  const sorted = [...e].sort((x, y) => x - y), floor = sorted[Math.floor(n * 0.1)], loud = sorted[Math.floor(n * 0.9)];
  const voiced = e.map(v => v > floor + (loud - floor) * 0.04 ? 1 : 0.03), cum = [0];
  for (const v of voiced) cum.push(cum.at(-1) + v);
  const time = share => { const want = share * cum[n]; let i = 0; while (i < n && cum[i + 1] < want) i++; return start + i / 100; };
  const size = words.reduce((s, w) => s + w.length + 1, 0); let done = 0;
  return words.map(w => { const s = time(done / size); done += w.length + 1; return { start: s, end: Math.max(s + 0.08, time(done / size)), text: w }; });
}

async function transcribe(audio) {
  const phrases = [], total = audio.length / RATE; let seek = 0;
  while (seek < total - 0.5) {
    const part = audio.subarray(Math.floor(seek * RATE), Math.floor((seek + 30) * RATE)), span = part.length / RATE;
    const segs = await decode(part, share => postMessage({ progress: Math.min(1, (seek + span * share) / total) }));
    const whole = span >= 29.9 && segs.length > 1 && segs.at(-1).end === null;   // last one was cut off: redo it
    if (whole) segs.pop();
    for (const s of segs) {
      const raw = new Uint8Array(s.toks.flatMap(t => vocab[t] || []));
      const text = new TextDecoder().decode(raw).replace(/\[[^\]]*\]|\([^)]*\)|[♪�]/g, '');
      const words = place(part, s.start ?? 0, Math.min(s.end ?? span, span), text);
      if (words.length) phrases.push(words.map(w => ({ ...w, start: w.start + seek, end: w.end + seek })));
    }
    seek += whole ? Math.max(1, segs.at(-1).end) : 30;
    postMessage({ progress: Math.min(1, seek / total) });
  }
  return phrases;
}

onmessage = async ({ data }) => {
  try { await (ready ??= load()); postMessage({ progress: 0 }); postMessage({ phrases: await transcribe(data) }); }
  catch (e) { ready = null; postMessage({ error: String(e.message || e) }); }
};
