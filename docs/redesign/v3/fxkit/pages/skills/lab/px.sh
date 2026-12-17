#!/bin/bash
# The preview films as ART PIXELS x2, lossless VP9 (films/px-<id>.webm): the page samples them and draws each art pixel as 3 x 3 screen px.
# Run from pages/skills: bash lab/px.sh   (fight clips: lab/rec/record.js writes their px- files itself)
T=../trailer; S2=../fight/lab/skills2/films
px() { # id src divisor [seconds]
  local W H; IFS=, read W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$2")
  local w=$((W/$3)) h=$((H/$3)); local t=(); [ -n "$4" ] && t=(-t "$4")
  ffmpeg -v error -y "${t[@]}" -i "$2" -vf "scale=$w:$h:flags=neighbor,scale=$((w*2)):$((h*2)):flags=neighbor" -an -c:v libvpx-vp9 -lossless 1 -row-mt 1 -pix_fmt yuv420p films/px-$1.webm && echo "$1 $w x $h"
}
for f in $S2/*.mp4; do id=$(basename $f .mp4); d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f); px $id $f 5 $(python3 -c "print(round($d/2,2))"); done
px guillotine $T/skill-a/films/guillotine-16x9.mp4 5; px lightsout $T/skill-a/films/lightsout-16x9.mp4 5
px fleet $T/skill-b/films/ghost-fleet-16x9.mp4 6; px door $T/skill-b/films/seventh-door-16x9.mp4 6
px awake $T/skill-d/films/ghost-fleet-awakened-16x9.mp4 6; px anchor $T/skill-d/films/anchor-rain-16x9.mp4 6
px moonfall $T/skill-e/films/moonfall-16x9.mp4 6; px bottle $T/skill-e/films/storm-bottle-16x9.mp4 6; px mega $T/skill-e/films/megalodon-16x9.mp4 6
px sea $T/skill-c/films/sea-9x16.mp4 6; px echoes $T/skill-c/films/echoes-9x16.mp4 6; px double $T/skill-c/films/double-9x16.mp4 6
