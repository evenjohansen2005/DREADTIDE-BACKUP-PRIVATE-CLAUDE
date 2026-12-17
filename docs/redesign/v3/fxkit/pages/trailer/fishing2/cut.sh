#!/bin/bash
# bash cut.sh <framedir> <film.log> <out.mp4> [scale WxH]: the edit. A 0.5 s COLD OPEN (15 frames from the MYTHICAL hit, the strongest picture) cuts hard
# to the take from frame 0. Then H.264 yuv420p crf 18, 30 fps, and a watch sheet (a frame every 250 ms) beside the mp4.
set -e
D="$1"; LOG="$2"; OUT="$3"; SC="$4"; HERE="$(cd "$(dirname "$0")" && pwd)"
HIT=$(grep "MYTHICAL HIT" "$LOG" | awk '{print $1}'); I0=$(python3 -c "print(round($HIT/(1000/30)))")
T=$(mktemp -d); n=0
for i in $(seq $I0 $((I0+14))); do ln -s "$(realpath "$D")/f$(printf %04d $i).png" "$T/f$(printf %04d $n).png"; n=$((n+1)); done
for f in $(ls "$D" | grep -E '^f[0-9]+\.png$' | sort); do ln -s "$(realpath "$D")/$f" "$T/f$(printf %04d $n).png"; n=$((n+1)); done
VF="format=yuv420p"; [ -n "$SC" ] && VF="scale=${SC}:flags=area,format=yuv420p"
ffmpeg -loglevel error -y -framerate 30 -pattern_type glob -i "$T/f*.png" -vf "$VF" -c:v libx264 -crf 18 -movflags +faststart "$OUT"
python3 "$HERE/sheet.py" "$T" "${OUT%.mp4}_sheet.png" 250 8 $( [[ "$SC" == 1280* ]] && echo 240 || echo 160 ) > /dev/null
rm -rf "$T"; echo "$OUT $n frames $(python3 -c "print(round($n/30,2))") s"
