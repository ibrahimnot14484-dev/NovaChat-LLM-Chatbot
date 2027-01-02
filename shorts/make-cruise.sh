#!/usr/bin/env bash
# Builds the 45-minute cruise ship film: voice, sound, pictures, then out/cruise-year.mp4. If it is stopped, run it again and it carries on.
set -euo pipefail; cd "$(dirname "$0")"; F=cruise-year; B=build/$F; PY=.venv/bin/python; mkdir -p out
[ -d whatif/node_modules ] || (cd whatif && npm ci)
[ -f $B/timeline.json ] || $PY tools/long.py $F
[ -f $B/scenes.json ] || (cd whatif && node scenes.cjs ../$B/timeline.json ../$B/scenes.json)
[ -f $B/mix.wav ] || { grep -oP '^== \K[a-z]+' stories/$F/film.txt | xargs -P 3 -n 1 $PY stories/$F/sound.py; $PY stories/$F/mix.py; }
# the end card is two more shots after the last word
$PY - <<'P'
import json
B='build/cruise-year/';t=json.load(open(B+'timeline.json'));d=t['duration'];e=d+18.04;m=d+9
t['chapters'].append(dict(id='end',t=d,end=e));t['shots']+=[dict(ch='end',i=0,t=d,end=m,text='End one'),dict(ch='end',i=1,t=m,end=e,text='End two')];t['duration']=e
json.dump(t,open(B+'timeline-end.json','w'))
P
(cd whatif && node film.cjs render ../$B/timeline-end.json ../$B/film ../$B/silent.mp4 "${1:-4}")
ffmpeg -nostdin -v error -y -i $B/silent.mp4 -i $B/mix.wav -map 0:v -map 1:a -c:v copy -af "volume=1.1dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart out/$F.mp4
