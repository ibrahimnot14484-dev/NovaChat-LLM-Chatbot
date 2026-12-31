#!/usr/bin/env bash
# Build a long widescreen film made of chapters (1920x1080, 24 frames a second), then join them.
#   bash make-film.sh duck-universe          everything; takes several hours
#   bash make-film.sh duck-universe 360      quick draft
# If it is stopped, run it again: finished frames are kept unless something has changed.
set -euo pipefail
cd "$(dirname "$0")"
film=${1:-} height=${2:-1080} jobs=${JOBS:-$(getconf _NPROCESSORS_ONLN)}
export WIDE=1 FPS=24
if [ ! -f "stories/$film/film.txt" ]; then echo "Which film? bash make-film.sh <name>, where <name> is one of:"; ls stories/*/film.txt | cut -d/ -f2; exit 1; fi
if [ ! -d .venv ] || [ ! -d node_modules ] || [ ! -f models/kokoro.onnx ]; then echo "First run: bash setup.sh"; exit 1; fi
.venv/bin/python tools/chapters.py "$film"
chapters=$(grep '^== ' "stories/$film/film.txt" | cut -c4-)
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT
mkdir -p out; : > "build/$film/video.txt"; : > "build/$film/audio.txt"
for c in $chapters; do
  s=$film/$c b=build/$film/$c f=build/$film/$c/frames-$height; mkdir -p "$f"
  echo "$c: voice, music and effects"
  .venv/bin/python tools/voice.py "stories/$s" "$b"
  node tools/render.cjs "$s" "$f" "$height" cuts
  .venv/bin/python "stories/$s/sound.py" "$b"
  src=$(cat engine/* sets/* "stories/$film/lib.js" "stories/$s"/*.js* "$b/voice.json" | openssl dgst -sha256)
  if [ "$src" != "$(cat "$f/source" 2>/dev/null)" ]; then rm -f "$f"/*.jpg; echo "$src" > "$f/source"; fi
  echo "$c: frames, $jobs at a time (the slow part)"
  workers=(); for ((k = 0; k < jobs; k++)); do node tools/render.cjs "$s" "$f" "$height" all "$k" "$jobs" & workers+=($!); done
  for w in "${workers[@]}"; do wait "$w"; done
  bash tools/chapter-video.sh "$f" "$b"
  echo "file '$c/video.mp4'" >> "build/$film/video.txt"; echo "file '$c/sound.wav'" >> "build/$film/audio.txt"
done
bash tools/join.sh "build/$film" "out/$film$([ "$height" = 1080 ] || echo "-$height").mp4"
