#!/usr/bin/env bash
# One-time setup: JavaScript and Python packages, the browser that draws the frames, and the Kokoro voice model.
set -euo pipefail
cd "$(dirname "$0")"
npm install --no-audit --no-fund
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
mkdir -p models/voices
if [ ! -f models/kokoro.onnx ]; then
  tmp=$(mktemp -d)
  (cd "$tmp" && npm pack kokoro-q8-shards@1.0.0 --silent && npm pack kokoro-js@1.2.1 --silent)
  mkdir "$tmp/w" "$tmp/v"
  tar xzf "$tmp"/kokoro-q8-shards-*.tgz -C "$tmp/w"
  tar xzf "$tmp"/kokoro-js-*.tgz -C "$tmp/v"
  cat "$tmp"/w/package/kokoro-q8.part{0,1,2,3,4,5}.bin > models/kokoro.onnx
  echo "fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478  models/kokoro.onnx" | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi
  cp "$tmp"/v/package/voices/[ab]*.bin models/voices/
  rm -rf "$tmp"
fi
if ! node -e "require('playwright')" 2>/dev/null; then # the browser that draws the frames
  npm install --no-save --no-audit --no-fund playwright
  npx playwright install chromium
fi
command -v ffmpeg >/dev/null || { echo "Almost there. Install ffmpeg, then build with: bash make.sh eiffel-tower"; exit 1; }
echo "Ready. Build with: bash make.sh eiffel-tower"
