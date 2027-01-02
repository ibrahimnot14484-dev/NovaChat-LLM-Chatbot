#!/usr/bin/env bash
# Build a Short from start to finish: voice, sound, frames, video.
#   bash make.sh eiffel-tower          full size, 1080x1920
#   bash make.sh eiffel-tower 540      quick draft to check timing and motion
# If it is stopped, run it again: finished frames are kept unless something has changed.
set -euo pipefail
cd "$(dirname "$0")"
story=${1:-} width=${2:-1080}
if [ ! -f "stories/$story/script.txt" ]; then echo "Which story? bash make.sh <name>, where <name> is one of:"; ls stories; exit 1; fi
if [ ! -d .venv ] || [ ! -d node_modules ] || [ ! -f models/kokoro.onnx ]; then echo "First run: bash setup.sh"; exit 1; fi
b=build/$story f=build/$story/frames-$width jobs=${JOBS:-$(getconf _NPROCESSORS_ONLN)}
[ "$width" = 1080 ] && video=out/$story.mp4 || video=out/$story-$width.mp4
mkdir -p "$f" out

echo "1/4 Voice"
.venv/bin/python tools/voice.py "stories/$story" "$b"

echo "2/4 Music and effects"
node tools/render.cjs "$story" "$f" "$width" cuts
.venv/bin/python "stories/$story/sound.py" "$b"

echo "3/4 Frames, $jobs at a time (the slow part)"
src=$(cat engine/* sets/* "stories/$story"/*.js* "$b/voice.json" | openssl dgst -sha256)
if [ "$src" != "$(cat "$f/source" 2>/dev/null)" ]; then rm -f "$f"/*.jpg; echo "$src" > "$f/source"; fi
total=$(node -p "Math.floor(require('./$b/cuts.json').duration * 30)")
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT
while sleep 30; do echo "    $(find "$f" -name '*.jpg' | wc -l) of $total"; done & progress=$!
workers=()
for ((k = 0; k < jobs; k++)); do node tools/render.cjs "$story" "$f" "$width" all "$k" "$jobs" & workers+=($!); done
for w in "${workers[@]}"; do wait "$w"; done
kill "$progress" 2>/dev/null || true; wait "$progress" 2>/dev/null || true

echo "4/4 Video"
ffmpeg -v error -y -framerate 30 -i "$f/%05d.jpg" -i "$b/mix.wav" -af loudnorm=I=-14:TP=-1.5 -ar 48000 \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:v libx264 -preset slow -crf 19 -c:a aac -b:a 192k -shortest -movflags +faststart "$video"
echo "Done: shorts/$video"
