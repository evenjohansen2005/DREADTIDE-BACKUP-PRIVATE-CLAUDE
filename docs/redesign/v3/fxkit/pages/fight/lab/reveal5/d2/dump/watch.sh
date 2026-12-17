#!/bin/bash
# watch sheets: one frame every 250 ms per path -> reveal5-watch-path<N>.png in the d2 folder. Usage: dump/watch.sh [paths...]
D="/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/reveal5/d2"; T=/tmp/claude-0/s/856526756403/scratchpad/d2
cd "/home/user/Ny mappe"
for p in ${@:-1 2 3 4 5 6 7}; do rm -rf $T/watch$p; node "$D/dump/shoot.js" $T/watch$p $p every:250 > $T/watch$p.log 2>&1; python3 "$D/dump/sheet.py" $T/watch$p "$D/reveal5-watch-path$p.png" 10 0.16 "D2 THE BOLD path $p: one frame every 250 ms"; echo "path $p done: $(tail -1 $T/watch$p.log | cut -c1-100)"; done
