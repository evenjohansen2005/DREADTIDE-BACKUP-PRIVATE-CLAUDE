#!/bin/bash
# d3: film paths (default all) at STEP ms into $OUT/p<N>, and make a sheet per path. Usage: tools/films.sh <outdir> <step> [paths...]
OUT=$1; STEP=$2; shift 2; PATHS=${@:-1 2 3 4 5 6 7 8}
cd "$(dirname "$0")/.."
for p in $PATHS; do rm -rf $OUT/p$p; timeout 900 node tools/shoot.js $p $OUT/p$p $STEP 2>&1 | grep -E "^dur|Error" | head -3 | sed "s/^/p$p /"; python3 tools/sheet.py $OUT/p$p $OUT/p$p.png 8 0.2 "path $p" >/dev/null; done
echo DONE
