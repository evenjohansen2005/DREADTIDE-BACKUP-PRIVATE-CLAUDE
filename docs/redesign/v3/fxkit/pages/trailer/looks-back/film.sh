#!/bin/bash
# bash film.sh <scene> [workdir]: films one clip (30 fps frames -> films/<scene>-9x16.mp4) and its sheet (films/sheet-<scene>.png)
set -e; cd "$(dirname "$0")"; S=$1; D=${2:-/tmp/lb-film}
NODE_PATH=${NODE_PATH:-$(npm root -g)} node shoot.js "$D" "$S" film
ffmpeg -loglevel error -y -framerate 30 -i "$D/f-$S/f%04d.png" -vf format=yuv420p -c:v libx264 -crf 18 -movflags +faststart "films/$S-9x16.mp4"
python3 sheet.py "$D/f-$S" "films/sheet-$S.png"
