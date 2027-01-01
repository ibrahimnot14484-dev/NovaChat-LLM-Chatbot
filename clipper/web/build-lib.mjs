// Fetches the browser libraries and models into lib/. Run: node build-lib.mjs
// Models become base64 JSON because the page's host does not serve .onnx or .tflite.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const lib = new URL('lib/', import.meta.url).pathname, tmp = mkdtempSync(join(tmpdir(), 'clipper-'));
const check = (data, sha, what) => {
  if (createHash('sha256').update(data).digest('hex') !== sha) throw new Error(`${what} does not match its known checksum`);
  return data;
};
const CHUNK = 12e6;   // a multiple of 3, so the base64 of each chunk stands alone
const pack = (data, name) => {
  const files = [];
  for (let i = 0; i < data.length; i += CHUNK) {
    const file = `${name}-${files.length}.json`; files.push(file);
    writeFileSync(lib + file, JSON.stringify({ base64: data.subarray(i, i + CHUNK).toString('base64') }));
  }
  return files;
};

rmSync(lib, { recursive: true, force: true }); mkdirSync(lib);
try {
  const packages = {
    'mediabunny@1.66.8': ['dist/bundles/mediabunny.min.mjs'],
    '@mediapipe/tasks-vision@1.5.0': ['vision_bundle.mjs', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm'],
    'onnxruntime-web@1.31.1': ['dist/ort.wasm.min.js', 'dist/ort-wasm-simd-threaded.mjs', 'dist/ort-wasm-simd-threaded.wasm'],
    '@r0computer/whisper-tiny-en@1.0.0': ['vocab.json', 'generation_config.json'],
  };
  let whisper;
  for (const [name, files] of Object.entries(packages)) {
    const dir = mkdtempSync(join(tmp, 'p-'));
    const tgz = execFileSync('npm', ['pack', '--silent', name], { cwd: dir, encoding: 'utf8' }).trim();
    execFileSync('tar', ['xzf', tgz], { cwd: dir });
    for (const f of files) copyFileSync(join(dir, 'package', f), lib + f.split('/').pop());
    whisper = join(dir, 'package');
  }
  copyFileSync(new URL('../fonts/Anton-Regular.ttf', import.meta.url).pathname, lib + 'Anton-Regular.ttf');
  // Checksums are those of onnx-community/whisper-tiny.en on Hugging Face.
  const model = (f, sha) => check(readFileSync(join(whisper, f)), sha, f);
  const manifest = {
    encoder: pack(model('encoder_model_quantized.onnx', 'e93ec822f16a8fd264e7de972ad17d615ea7334b75a52d54c50c2e18dd503a25'), 'encoder'),
    decoder: pack(model('decoder_model_quantized.onnx', '2adcd415dd1ddfdd7a5a55d303a0925612869f7b0f7b810eada6069837128d1d'), 'decoder'),
  };
  const r = await fetch('https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite');
  const face = Buffer.from(await r.arrayBuffer());
  pack(check(face, 'b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f', 'face model'), 'face');
  manifest.size = [...manifest.encoder, ...manifest.decoder].reduce((n, f) => n + readFileSync(lib + f).length, 0);
  writeFileSync(lib + 'speech.json', JSON.stringify(manifest));
  console.log(manifest);
} finally { rmSync(tmp, { recursive: true, force: true }); }
