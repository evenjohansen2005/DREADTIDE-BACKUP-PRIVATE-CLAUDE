#!/bin/bash
# Builds THE GAME BUNDLE (owner entry 63): every page so far inside one host page, same full-window stage, music, balanced sound.
# Run from anywhere: bash build_bundle.sh [outdir]   (fishing must be built first: cd ../../sea && python3 build.py)
# The layout of docs/redesign/v3 is mirrored so no page path is rewritten. Sounds are re-encoded to a loudness target by ROLE (see ROLE below and
# docs/research/2026-12-14-brainstorm-9-volume.md). The source sounds are never changed.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; V3="$(cd "$HERE/../../.." && pwd)"; B="${1:-/tmp/claude-0/s/856526756403/scratchpad/game}"
rm -rf "$B"; mkdir -p "$B/fxkit/pages/shared" "$B/fxkit/sea" "$B/sfx/final" "$B/fxkit/sea/sfx2" "$B/music"
cp "$HERE/host-index.html" "$B/index.html"; cp "$HERE/audiofix.js" "$B/fxkit/audiofix.js"
cp "$V3/fxkit/pages/shared/"{state.js,shell.js,people.js,jersey25.woff2} "$B/fxkit/pages/shared/"
mkdir -p "$B/fxkit/pages/shared/builder"; cp "$V3/fxkit/pages/shared/builder/"*.js "$B/fxkit/pages/shared/builder/" 2>/dev/null || true
for p in upgrades daily fight; do mkdir -p "$B/fxkit/pages/$p"; cat "$V3/fxkit/pages/$p/index.html" | sed '0,/<script/s##<script src="../../audiofix.js"></script>\n<script#' > "$B/fxkit/pages/$p/index.html"; cp "$V3/fxkit/pages/$p/$p.js" "$B/fxkit/pages/$p/"; [ -f "$V3/fxkit/pages/$p/rules.js" ] && cp "$V3/fxkit/pages/$p/rules.js" "$B/fxkit/pages/$p/"; done
# THE LAB (brief 001): pages/lab and every toy named in lab.js (its TOYS lines, at: '...') whose folder has an index.html, at the same paths. Only what
# the toy page loads is copied: its index.html (audiofix.js put first; the ../ count follows the folder depth) and the scripts in its own folder that the
# index.html names (no strips/, notes or proof scripts). Sound files the toy's scripts name ('s_x.wav') that exist in game/assets/ go to game/assets/
# (levelled below like the rest). The DOJO (fight/lab/dojo/, first toy) is copied by this loop: index.html + engine, labclips, clips, clips2, skills,
# dojo .js (its strips/, NOTES.md, strip.js and any backup are not named by its index.html, so they stay out; checked below). window.LAB_HAVE (written into the LAB page) lists the toys copied: a missing toy is skipped here and not shown there.
mkdir -p "$B/fxkit/pages/lab"; cp -r "$V3/fxkit/pages/lab/"{lab.js,pics} "$B/fxkit/pages/lab/"; HAVE=""; TOYSND=""
cptoy() { local t="$1" S="$V3/fxkit/pages/$1" UP f a; mkdir -p "$B/fxkit/pages/$t"; UP=$(echo "pages/$t" | sed 's#[^/]*/#../#g')
  sed "0,/<script/s##<script src=\"${UP}audiofix.js\"></script>\n<script#" "$S/index.html" > "$B/fxkit/pages/$t/index.html"
  for f in $(grep -o 'src="[^"]*"' "$S/index.html" | sed 's/^src="//;s/"$//' | grep -v '/'); do cp "$S/$f" "$B/fxkit/pages/$t/$f"
    for a in $(grep -o "'[A-Za-z0-9_-]*\.\(wav\|mp3\|ogg\|webm\)'" "$S/$f" | tr -d "'" | sort -u); do [ -f "$V3/game/assets/$a" ] && TOYSND="$TOYSND $a"; done; done; return 0; }
for t in $(grep "^ *{ name:" "$V3/fxkit/pages/lab/lab.js" | grep -o "at: '[^']*'" | sed "s/^at: '//;s/'\$//"); do
  S="$V3/fxkit/pages/$t"; if [ ! -f "$S/index.html" ]; then echo "lab: no toy at pages/$t yet (skipped, not shown)"; continue; fi
  IN=$(grep "at: '$t'" "$V3/fxkit/pages/lab/lab.js" | grep -o "inner: '[^']*'" | sed "s/^inner: '//;s/'\$//")
  if [ -n "$IN" ] && [ ! -f "$V3/fxkit/pages/$IN/index.html" ]; then echo "lab: $t shows pages/$IN, which is not there (skipped, not shown)"; continue; fi
  cptoy "$t"; [ -n "$IN" ] && cptoy "$IN"; HAVE="$HAVE'$t',"; done
# THE FIGHT STAGING (brief 034, first toy; SAIL was rejected by the owner and is not a tile): lab/stagings/deck/ (index.html only) shows fight/lab/cast/deck/
# (the toy's inner: line) unchanged in a frame, with lab/stagings/wrap.js (named as ../wrap.js, so copied here). The staging gets index.html + toy.js,
# audiofix.js put first; its strips/, NOTES.md, check.js, strip.js, shot*.js stay out (checked). Its sounds are sea/out/sfx (copied below). cast/sail and cast/crew are not copied.
# FIGHT v4 (brief 051, first toy): lab/stagings/v4/ (index.html only) shows fight/lab/v4/ the same way; v4 gets index.html + icons.js, frames.js, toy.js (checked); sounds sea/out/sfx.
W="$B/fxkit/pages/lab/stagings"; if [ -d "$W" ]; then cp "$V3/fxkit/pages/lab/stagings/wrap.js" "$W/wrap.js"
  [ "$(ls "$W" | tr '\n' ' ')" = "deck v4 wrap.js " ] && [ "$(ls "$W/deck" | tr '\n' ' ')" = "index.html " ] && [ "$(ls "$W/v4" | tr '\n' ' ')" = "index.html " ] || { echo "lab: stagings copied wrong files: $(ls -R "$W")"; exit 1; }
  C="$B/fxkit/pages/fight/lab/cast"; [ "$(ls "$C" | tr '\n' ' ')" = "deck " ] && [ "$(ls "$C/deck" | tr '\n' ' ')" = "index.html toy.js " ] || { echo "lab: cast copied wrong files: $(ls -R "$C")"; exit 1; }
  V="$B/fxkit/pages/fight/lab/v4"; [ "$(ls "$V" | tr '\n' ' ')" = "frames.js icons.js index.html toy.js " ] || { echo "lab: FIGHT v4 copied wrong files: $(ls "$V")"; exit 1; }
  fi
D="$B/fxkit/pages/fight/lab/dojo"; if [ -d "$D" ]; then for f in engine.js labclips.js clips.js clips2.js skills.js dojo.js; do [ -f "$D/$f" ] || { echo "lab: dojo is missing $f"; exit 1; }; done
  [ -z "$(ls "$D" | grep -v '\.js$\|^index\.html$')" ] && [ ! -f "$D/strip.js" ] || { echo "lab: dojo copied extra files: $(ls "$D")"; exit 1; }; fi
# BUY AUTO? (brief 028, second toy: pages/lab/buttons3/final/, the five AUTO FISH finalists) is copied by the same loop: index.html + final.js only
# (it also loads shared/state.js, shell.js, people.js and the font, copied above). Its strips/, NOTES.md, check.js, strip.js and phone.js stay out; checked here.
F="$B/fxkit/pages/lab/buttons3/final"; if [ -f "$V3/fxkit/pages/lab/buttons3/final/index.html" ]; then [ -f "$F/index.html" ] && [ -f "$F/final.js" ] || { echo "lab: BUY AUTO? was not copied"; exit 1; }
  [ "$(ls "$F" | tr '\n' ' ')" = "final.js index.html " ] || { echo "lab: BUY AUTO? copied extra files: $(ls "$F")"; exit 1; }; fi
# SWARM: BEST OF (brief 055, second toy): lab/swarmbest/ (index.html + data.js + swarmbest.js, by the loop above) also needs its stills.png and the
# swarm lane pages it plays in its own frame: every "dir" named in its data.js, as fight/lab/swarm/<lane>/ (index.html, audiofix.js put first, + the
# scripts in the lane's own folder that its index.html names, by cptoy; their strips/, sheets, NOTES.md, shoot/strip/shot scripts stay out: checked).
# The lanes also load ../../dojo/*.js (copied with the DOJO toy; copied here if the DOJO is not) and shared/state.js + people.js (copied above).
SBS="$V3/fxkit/pages/lab/swarmbest"; SBB="$B/fxkit/pages/lab/swarmbest"; if [ -f "$SBB/index.html" ]; then cp "$SBS/stills.png" "$SBB/"
  [ "$(ls "$SBB" | tr '\n' ' ')" = "data.js index.html stills.png swarmbest.js " ] || { echo "lab: SWARM: BEST OF copied wrong files: $(ls "$SBB")"; exit 1; }
  SBL=$(grep -o '"dir":"[^"]*"' "$SBS/data.js" | sed 's/^"dir":"//;s/"$//'); for l in $SBL; do [ -f "$V3/fxkit/pages/fight/lab/swarm/$l/index.html" ] || { echo "lab: SWARM: BEST OF lane $l is missing"; exit 1; }; cptoy "fight/lab/swarm/$l/"; done
  for f in engine.js labclips.js clips.js clips2.js skills.js; do [ -f "$B/fxkit/pages/fight/lab/dojo/$f" ] || { mkdir -p "$B/fxkit/pages/fight/lab/dojo"; cp "$V3/fxkit/pages/fight/lab/dojo/$f" "$B/fxkit/pages/fight/lab/dojo/"; }; done
  [ "$(ls "$B/fxkit/pages/fight/lab/swarm" | tr '\n' ' ')" = "$(echo $SBL | tr ' ' '\n' | sort | tr '\n' ' ')" ] || { echo "lab: swarm lanes copied wrong: $(ls "$B/fxkit/pages/fight/lab/swarm")"; exit 1; }
  [ -z "$(find "$B/fxkit/pages/fight/lab/swarm" -type f | grep -v '/index\.html$\|\.js$')" ] && [ -z "$(find "$B/fxkit/pages/fight/lab/swarm" -type f -name 'shoot*' -o -type f -name 'strip*' -o -type f -name 'shot*' -o -type f -name 'peek*')" ] || { echo "lab: swarm lanes copied extra files: $(ls -R "$B/fxkit/pages/fight/lab/swarm")"; exit 1; }; fi
# FIGHT: 12 WAYS (brief 065, FIRST toy): lab/fight12/ (index.html + fight12.js, by the loop above) + its stills.png; it plays the twelve generation-1
# fight pages fight/lab/core2/a..l/ (briefs 061 + 062) in its own frame. Each page gets index.html (audiofix.js put first) + the scripts in its own folder
# that its index.html names (cptoy; its NOTES.md, pictures, run/shoot/shot/pics scripts and json logs stay out: checked), and every script it names by a
# ../ path (dojo engine + clips, swarm lane files such as m6_haul.js or bosses_b.js that no lane page names, v4/icons.js, lab/icons/final/icons.js, shared/)
# is copied to the same path. Run-time files besides scripts: lab/swarmbest/stills.png (a, b and j draw from it) and shared/jersey25.woff2 (above).
# No sound file: the pages play none. At the end every src of every core2 page must exist in the bundle.
F12S="$V3/fxkit/pages/lab/fight12"; F12B="$B/fxkit/pages/lab/fight12"; if [ -f "$F12B/index.html" ]; then cp "$F12S/stills.png" "$F12B/"
  [ "$(ls "$F12B" | tr '\n' ' ')" = "fight12.js index.html stills.png " ] || { echo "lab: FIGHT: 12 WAYS copied wrong files: $(ls "$F12B")"; exit 1; }
  for x in a b c d e f g h i j k l; do S="$V3/fxkit/pages/fight/lab/core2/$x"; [ -f "$S/index.html" ] || { echo "lab: FIGHT: 12 WAYS page $x is missing"; exit 1; }; cptoy "fight/lab/core2/$x/"
    for f in $(grep -o 'src="[^"]*"' "$S/index.html" | sed 's/^src="//;s/"$//' | grep '/'); do R=$(realpath -m "$S/$f"); case "$R" in "$V3"/*) ;; *) echo "lab: core2/$x names $f outside v3"; exit 1;; esac
      [ -f "$R" ] || { echo "lab: core2/$x names $f, which is not there"; exit 1; }; T="$B/${R#$V3/}"; [ -f "$T" ] || { mkdir -p "$(dirname "$T")"; cp "$R" "$T"; }; done
    for f in $(grep -o 'src="[^"]*"' "$S/index.html" | sed 's/^src="//;s/"$//'); do [ -f "$(realpath -m "$B/fxkit/pages/fight/lab/core2/$x/$f")" ] || { echo "lab: core2/$x: $f does not resolve in the bundle"; exit 1; }; done
    [ -z "$(ls "$B/fxkit/pages/fight/lab/core2/$x" | grep -v '\.js$\|^index\.html$')" ] && [ -z "$(ls "$B/fxkit/pages/fight/lab/core2/$x" | grep '^\(run\|shoot\|shot\|shots\|pics\|sheet\|an\|dev\|early\)\.js$')" ] || { echo "lab: core2/$x copied extra files: $(ls "$B/fxkit/pages/fight/lab/core2/$x")"; exit 1; }; done
  [ "$(ls "$B/fxkit/pages/fight/lab/core2" | tr '\n' ' ')" = "a b c d e f g h i j k l " ] || { echo "lab: core2 copied wrong: $(ls "$B/fxkit/pages/fight/lab/core2")"; exit 1; }
  mkdir -p "$B/fxkit/pages/lab/swarmbest"; [ -f "$B/fxkit/pages/lab/swarmbest/stills.png" ] || cp "$V3/fxkit/pages/lab/swarmbest/stills.png" "$B/fxkit/pages/lab/swarmbest/"; fi
# FIGHT: THE SLICE (FIRST toy, 2026-12-15): lab/slice/ (index.html + slicetile.js, by the loop above) shows fight/lab/slice/ (its inner: line; cptoy gave it
# index.html with audiofix.js first + slice.js, hud-icons.js, hud.js). Added here: hud.css and the ten hud-card-*.png (the page links and draws them), and
# every script it names by a ../ path (dojo engine + clips, swarm lane kits and items, m1 cast, parts/p6-splitter/kit.js, shared/), to the same paths.
# No sound file. Its notes, pictures (r*.png), run scripts, mock and dev page stay out: checked.
SLS="$V3/fxkit/pages/fight/lab/slice"; SLB="$B/fxkit/pages/fight/lab/slice"; if [ -f "$SLB/index.html" ]; then cp "$SLS/hud.css" "$SLS"/hud-card-*.png "$SLB/"
  for f in $(grep -o 'src="[^"]*"' "$SLS/index.html" | sed 's/^src="//;s/"$//' | grep '/'); do R=$(realpath -m "$SLS/$f"); case "$R" in "$V3"/*) ;; *) echo "lab: slice names $f outside v3"; exit 1;; esac
    [ -f "$R" ] || { echo "lab: slice names $f, which is not there"; exit 1; }; T="$B/${R#$V3/}"; [ -f "$T" ] || { mkdir -p "$(dirname "$T")"; cp "$R" "$T"; }; done
  for f in $(grep -o 'src="[^"]*"' "$SLS/index.html" | sed 's/^src="//;s/"$//'); do [ -f "$(realpath -m "$SLB/$f")" ] || { echo "lab: slice: $f does not resolve in the bundle"; exit 1; }; done
  [ "$(ls "$SLB" | tr '\n' ' ')" = "hud-card-beacon.png hud-card-forge.png hud-card-keel.png hud-card-moon.png hud-card-sky.png hud-card-smoke.png hud-card-snuff.png hud-card-whale.png hud-card-wire.png hud-card-wolves.png hud-icons.js hud.css hud.js index.html slice.js " ] || { echo "lab: FIGHT: THE SLICE copied wrong files: $(ls "$SLB")"; exit 1; }
  [ "$(ls "$B/fxkit/pages/lab/slice" | tr '\n' ' ')" = "index.html slicetile.js " ] || { echo "lab: lab/slice copied wrong files: $(ls "$B/fxkit/pages/lab/slice")"; exit 1; }; fi
sed "0,/<script/s##<script src=\"../../audiofix.js\"></script>\n<script>window.LAB_HAVE=[${HAVE%,}];</script>\n<script#" "$V3/fxkit/pages/lab/index.html" > "$B/fxkit/pages/lab/index.html"
cp -r "$V3/fxkit/sea/out" "$B/fxkit/sea/out"; rm -rf "$B/fxkit/sea/out/sfx"; mkdir "$B/fxkit/sea/out/sfx"
cat "$V3/fxkit/sea/out/index.html" | sed '0,/<script/s##<script src="../../audiofix.js"></script>\n<script#' > "$B/fxkit/sea/out/index.html"
# SOUND (owner entry 66, research/2026-12-14-brainstorm-10): the sounds are copied AS THEY ARE. The fishing page was approved by the owner's ear with these
# files and its own gains; re-levelling them by a table made some of them far too loud for him. Only two things are done: a file that clips (peak above
# -1 dB) is turned DOWN to -1 dB, and the new music is brought to -20 LUFS. Then every output file is measured and written to loudness-last-build.txt.
meas() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | tail -12 | tr '\n' ' '; }
pk() { meas "$1" | grep -o "Peak: *[-0-9.]* dBFS" | grep -o "[-0-9.]*" | head -1; }
lu() { meas "$1" | grep -o "I: *[-0-9.]* LUFS" | head -1 | grep -o "[-0-9.]*" | head -1; }
put() { local P; P=$(pk "$1"); if [ "$(echo "$P > -1" | bc)" = 1 ]; then ffmpeg -hide_banner -loglevel error -y -i "$1" -af "volume=$(echo "-1 - ($P)" | bc)dB" -c:a libopus -b:a 96k "$2"; else cp "$1" "$2"; fi; echo "$(basename "$2") before: peak $P  after: I $(lu "$2") peak $(pk "$2")"; }
: > "$B/loudness.txt"
for f in "$V3/fxkit/sea/out/sfx/"*.webm; do put "$f" "$B/fxkit/sea/out/sfx/$(basename "$f")" >> "$B/loudness.txt"; done
for f in "$V3/sfx/final/"*.webm; do [ "$(basename "$f")" = music.webm ] && continue; put "$f" "$B/sfx/final/$(basename "$f")" >> "$B/loudness.txt"; done
for f in "$V3/fxkit/sea/sfx2/"*.webm; do put "$f" "$B/fxkit/sea/sfx2/$(basename "$f")" >> "$B/loudness.txt"; done
M="$V3/sfx/music/trance1.mp3"; ffmpeg -hide_banner -loglevel error -y -i "$M" -af "volume=$(echo "-20 - ($(lu "$M"))" | bc)dB" -c:a libopus -b:a 112k "$B/music/trance1.webm"; echo "trance1.webm after: I $(lu "$B/music/trance1.webm") peak $(pk "$B/music/trance1.webm")" >> "$B/loudness.txt"
# LAB toy sounds (game/assets/): same rule, but a clipping file keeps its own format (the toy asks for it by name and extension)
put2() { local P; P=$(pk "$1"); if [ "$(echo "$P > -1" | bc)" = 1 ]; then ffmpeg -hide_banner -loglevel error -y -i "$1" -af "volume=$(echo "-1 - ($P)" | bc)dB" "$2"; else cp "$1" "$2"; fi; echo "$(basename "$2") before: peak $P  after: I $(lu "$2") peak $(pk "$2")"; }
if [ -n "$TOYSND" ]; then mkdir -p "$B/game/assets"; for a in $(echo $TOYSND | tr ' ' '\n' | sort -u); do put2 "$V3/game/assets/$a" "$B/game/assets/$a" >> "$B/loudness.txt"; done; fi
mv "$B/loudness.txt" "$HERE/loudness-last-build.txt"
find "$B" -type f | wc -l; du -sh "$B"
