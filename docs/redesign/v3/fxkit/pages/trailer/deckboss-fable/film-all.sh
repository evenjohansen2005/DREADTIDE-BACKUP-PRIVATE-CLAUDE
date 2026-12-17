#!/bin/bash
# bash film-all.sh <scratchdir> : films every clip (2 bosses x 3 clips x 2 formats) -> films/<boss>-<clip>-<9x16|16x9>.mp4 + sheet-*.png (a tile every 250 ms)
SP=${1:-/tmp/deckboss}; cd "$(dirname "$0")"; mkdir -p films "$SP"
for tag in 9x16 16x9; do for b in toll lantern; do
  for c in enter attack stage; do node shoot.js "$SP" film $b $c $tag & done; wait
  for c in enter attack stage; do ffmpeg -loglevel error -y -framerate 30 -i "$SP/f-$b-$c-$tag/f%04d.png" -vf format=yuv420p -c:v libx264 -crf 18 films/$b-$c-$tag.mp4; python3 sheet.py "$SP/f-$b-$c-$tag" films/sheet-$b-$c-$tag.png 250 >/dev/null; done
done; done; ls -la films
