#!/bin/bash
# bash film.sh <framesdir> [boss] [clip] [fmt]  -> films/<boss>-<clip>-<fmt>.mp4 + films/sheet-<boss>-<clip>-<fmt>.png (every 250 ms)
# Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
cd "$(dirname "$0")"; W="$1"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
for b in ${2:-lamp veil}; do for c in ${3:-in atk stg}; do for f in ${4:-9x16 16x9}; do
  d="$W/$b-$c-$f"; node shoot.js "$d" $b $c $f film || exit 1
  ffmpeg -loglevel error -y -framerate 30 -i "$d/f%04d.png" -vf format=yuv420p -c:v libx264 -crf 18 -movflags +faststart "films/$b-$c-$f.mp4"
  python3 sheet.py "$d" "films/sheet-$b-$c-$f.png"
done; done; done
