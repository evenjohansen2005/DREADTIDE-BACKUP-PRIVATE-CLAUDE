#!/bin/bash
# bash film.sh <scratch dir> [boss] [clip] [tag]: films the clips (30 fps frames -> H.264 crf 18) and makes the sheets into films/
# needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
D="$(cd "$(dirname "$0")" && pwd)"; S="$1"; cd "$D"
for boss in ${2:-king duchess}; do for clip in ${3:-enter attack stage}; do for tag in ${4:-9x16 16x9}; do
  NODE_PATH=$(npm root -g) node shoot.js "$S" $boss $clip $tag film || exit 1
  ffmpeg -loglevel error -y -framerate 30 -pattern_type glob -i "$S/f-$boss-$clip-$tag/f*.png" -vf format=yuv420p -c:v libx264 -crf 18 -preset slow "films/$boss-$clip-$tag.mp4"
  python3 sheet.py "$S/f-$boss-$clip-$tag" "films/sheet-$boss-$clip-$tag.png" >/dev/null
  echo "films/$boss-$clip-$tag.mp4 done"
done; done; done
