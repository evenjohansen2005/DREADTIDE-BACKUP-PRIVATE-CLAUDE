#!/usr/bin/env bash
# tools/selftest.sh: run every WORKS tool on a tiny sample and print OK / FAIL per tool (brief 314-T, 2026-12-17). Under 3 minutes.
# A new session runs it FIRST:   bash tools/selftest.sh            (all)      bash tools/selftest.sh --quick   (no browser, no video render)
# Nothing is posted, published or sent; nothing in docs/ is written. Outputs go to $SCRATCH/selftest ($DREADTIDE_SCRATCH, default <tmp>/dreadtide).
# Browser tests need the page server: python3 -m http.server 8765 --bind 127.0.0.1 (from docs/redesign/v3); without it they print SKIP.
# The last line is the count. Exit code = the number of FAILs.
cd "$(dirname "$0")/.." || exit 99
ROOT=$(pwd); SCR="${DREADTIDE_SCRATCH:-${TMPDIR:-/tmp}/dreadtide}"; T="$SCR/selftest"; rm -rf "$T"; mkdir -p "$T"
QUICK=0; [ "$1" = "--quick" ] && QUICK=1
OK=0; FAIL=0; SKIP=0; FAILED=""; T0=$(date +%s)
V=docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/reel.mp4
FIGHT=docs/redesign/v3/fxkit/game/p3/1-fresh-fight.png
G=docs/redesign/v3/fxkit/game

# t <name> <command...>: OK when the command exits 0 (unless EXPECT=<code> is set before the call); the last line of output is shown
t() { local name=$1; shift; local s=$(date +%s.%N); local out; out=$( (timeout 120 "$@") 2>&1 ); local rc=$?
  local want=${EXPECT:-0}; local dt=$(python3 -c "print('%.1f' % ($(date +%s.%N)-$s))")
  local last=$(printf '%s\n' "$out" | grep -v -e DeprecationWarning -e '^  ' | tail -1 | cut -c1-150)
  if [ "$rc" = "$want" ]; then OK=$((OK+1)); printf 'OK    %-26s %5ss  %s\n' "$name" "$dt" "$last"
  else FAIL=$((FAIL+1)); FAILED="$FAILED $name"; printf 'FAIL  %-26s %5ss  rc=%s (want %s)  %s\n' "$name" "$dt" "$rc" "$want" "$last"; fi
  EXPECT=; }
skip() { SKIP=$((SKIP+1)); printf 'SKIP  %-26s        %s\n' "$1" "$2"; }

echo "selftest $(date -u +%FT%TZ)  ROOT=$ROOT  out=$T"
# --- paths, sample material
t root.py                python3 tools/root.py
t root.js                node tools/root.js
t no-old-paths           bash -c "! grep -rlE 'Ny mappe|856526756403' tools --include=*.py --include=*.js --include=*.mjs --include=*.sh --exclude-dir=node_modules --exclude-dir=research --exclude-dir=pagegate --exclude-dir=playtest | xargs -r grep -LE 'PORTABLE|brief 314-T' | grep ."
python3 -c "
from PIL import Image; im=Image.open('$FIGHT').convert('RGB'); c=im.crop((494,354,614,514)); c.save('$T/captain.png')
c.resize((164,219),Image.BILINEAR).save('$T/captain-blur.png')" 2>/dev/null
mkdir -p "$T/frames"; ffmpeg -v error -ss 4.6 -i "$V" -frames:v 12 -vf scale=640:-2 "$T/frames/f%04d.png" 2>/dev/null
( cd "$T/frames" && i=0; for f in f*.png; do mv "$f" "$(printf 'g%04d-%dms.png' $i $((i*33)))"; i=$((i+1)); done )

# --- pictures
t pixelgrid.py           python3 tools/pixelgrid.py $FIGHT 345 392 440 505
t pixlint.py             python3 tools/pixlint.py "$T/captain.png"
t pixelsnap.py           python3 tools/pixelsnap.py "$T/captain-blur.png" --pixel-size 2.74 --palette "$T/captain.png" --out "$T/snap.png"
t salience.py            python3 tools/salience.py $FIGHT --out "$T/heat.png"
t motionlint.py          python3 tools/motionlint.py "$T/frames"
t vdiff                  node tools/vdiff/vdiff.mjs $G/310c-before.png $G/310c-after.png "$T/vdiff.png"
t vdiff-identical        bash -c "node tools/vdiff/vdiff.mjs $G/310c-before.png $G/310c-before.png '$T/vdiff0.png' | grep -q '^0% changed'"
t md2html.py             python3 tools/md2html.py "$T/x.html" "Selftest" docs/NOW.md

# --- numbers, briefs, quotes
t beatcheck.py           python3 tools/beatcheck.py docs/redesign/v3/fxkit/pages/fight/lab/chest/reveal3-holds-gold.json
t chain-sim.py           python3 tools/chain-sim.py 36
t climb-sim.py           python3 tools/climb-sim.py
t seal-sim.py            python3 tools/seal-sim.py
t luck-scale.py          python3 tools/luck-scale.py
t loot-sim.js            node tools/loot-sim.js 1 50
t briefs/banned.py       python3 tools/briefs/banned.py docs/briefs/314-T-TOOLS-UPGRADE.md
t quotes/check.py        python3 -I tools/quotes/check.py HANDOFF-2026-12-17.md
t quotes/anyq.py         python3 -I tools/quotes/anyq.py docs/briefs/314-T-TOOLS-UPGRADE.md 6 9
t quotes/selfquiz-check  python3 -I tools/quotes/selfquiz-check.py docs/OWNER-LOG.md

# --- video (shot list, qc, factory, trailer scripts in their safe modes)
EXPECT=1 t trailer/shots.py   python3 tools/trailer/shots.py $V --json "$T/shots.json"     # the reel's first shot is 4.97 s: HOOK SLOW = exit 1 is the right answer
t trailer/shots-pass     bash -c "python3 -c \"import json;d=json.load(open('$T/shots.json'));assert len(d['shots'])==11,d['shots']\""
t factory/add_folder     python3 tools/trailer/factory/add_folder.py docs/redesign/v3/fxkit/pages/fight/lab/crewfruit --dry
t trailer/video1-check   python3 tools/trailer/video1.py --check
t squad/ed3-check        python3 tools/trailer/squad/ed3_skills.py --check
t discord/feed-dry       python3 tools/discord/feed.py --dry
if [ $QUICK = 0 ]; then
  echo '{"id":"selftest","allow_no_real":true,"outro":false,"shots":[{"src":"'$V'","t0":0,"dur":1.0}],"lines":[]}' > "$T/recipe.json"
  t factory/render.py    python3 tools/trailer/factory/render.py "$T/recipe.json" --out "$T" --no-qc
  t judge/qc.py          python3 tools/judge/qc.py "$T/selftest.mp4" --outro 0
  t outro/add_outro.py   python3 tools/trailer/outro/add_outro.py "$T/selftest.mp4" "$T/outro.mp4" --logo L2 --vo none
  t judge/make_sheets.py python3 tools/judge/make_sheets.py "$T/sheets" REEL=$V --fps 1 --per 40
else skip factory/render.py "--quick"; skip judge/qc.py "--quick"; skip outro+sheets "--quick"; fi

# --- browser tools (need 8765)
if [ $QUICK = 1 ]; then skip browser "--quick"
elif curl -s -o /dev/null --max-time 3 http://127.0.0.1:8765/fxkit/pages/shared/shell.js; then
  t wb/gpucost.js        bash -c "node tools/wb/gpucost.js http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html 4 | grep -E 'GPUCOST (PASS|WARN)'"   # 4 s is mostly warm-up: WARN is normal here, the tool is what is tested
  t wb/crawl3.js-syntax  node --check tools/wb/crawl3.js   # a real crawl waits 55 s per page: run by wb/ship.py prepare, not here
  t game/crawl.js        node tools/game/crawl.js http://127.0.0.1:8765/ "$T/crawl.json" ranks
  t trailer/film.js      node tools/trailer/film.js http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html 2000 300 "$T/film"
else skip browser "page server 8765 is not running"; fi

echo "selftest: $OK OK, $FAIL FAIL, $SKIP SKIP in $(( $(date +%s) - T0 )) s${FAILED:+  FAILED:$FAILED}"
exit $FAIL
