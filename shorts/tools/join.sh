#!/usr/bin/env bash
# join.sh <film folder> <output.mp4>: join the chapters listed in video.txt and audio.txt, at one even loudness
set -euo pipefail
m=$(ffmpeg -hide_banner -f concat -safe 0 -i "$1/audio.txt" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$m" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -v error -y -f concat -safe 0 -i "$1/video.txt" -f concat -safe 0 -i "$1/audio.txt" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset)" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$2"
echo "Done: $2"
