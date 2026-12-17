#!/bin/bash
# Re-film the three JOB B clips (needs the server on 8765: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1)
# usage: bash film-all.sh [fight|card|ult ...]   frames go to $TMPDIR-ish scratch, mp4 + watch sheets into films/
set -e; HERE="$(cd "$(dirname "$0")" && pwd)"; TOOLS="$HERE/../../../../../../../tools/trailer"; OUT="$HERE/films"; FR="${FRAMES:-/tmp/gp-frames}"; mkdir -p "$OUT"
U="http://127.0.0.1:8765/fxkit/pages/trailer/gameplay/index.html?ult=tide"
declare -A S=( [fight]=150 [card]=6250 [ult]=6250 ); declare -A D=( [fight]=5500 [card]=3200 [ult]=4000 )
declare -A N=( [fight]=gp1-normal-fight [card]=gp2-keel-breaker-card [ult]=gp3-tide-breaker-ultimate )
for c in "${@:-fight card ult}"; do for c2 in $c; do
  NODE_PATH=$(npm root -g) node "$TOOLS/film.js" "$U&clip=$c2" ${S[$c2]} ${D[$c2]} "$FR/$c2" --ready "window.GP&&GP.ready()" --setup "GP.seek(${S[$c2]})" --seek "GP.seek(T)" --canvas '#cam'
  ffmpeg -y -loglevel error -framerate 30 -pattern_type glob -i "$FR/$c2/f*.png" -vf format=yuv420p -c:v libx264 -crf 18 "$OUT/${N[$c2]}.mp4"
  python3 "$HERE/watchsheet.py" "$FR/$c2" "$OUT/${N[$c2]}-watch.png" ${S[$c2]} 250
done; done
