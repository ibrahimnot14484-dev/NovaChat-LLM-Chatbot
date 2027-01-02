#!/usr/bin/env bash
# chapter-video.sh <frames folder> <chapter folder>: one silent video, and sound trimmed or padded to exactly the same length
set -euo pipefail
ffmpeg -v error -y -framerate 24 -i "$1/%05d.jpg" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -preset medium -crf "${CRF:-19}" "$2/video.mp4"
n=$(find "$1" -name '*.jpg' | wc -l)
ffmpeg -v error -y -i "$2/mix.wav" -af "aresample=48000,apad,atrim=end_sample=$((n * 2000))" -c:a pcm_s16le "$2/sound.wav"
