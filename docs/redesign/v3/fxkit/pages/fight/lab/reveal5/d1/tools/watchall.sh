#!/bin/bash
# film every path's watch sheet, two at a time (run from the d1 folder)
export NODE_PATH=$(npm root -g)
for pair in "1 2" "3 4" "5 6" "7"; do
  for p in $pair; do node tools/shoot.js watch $p x 250 > /tmp/claude-0/s/856526756403/scratchpad/d1/watchlog-$p.txt 2>&1 & done; wait
done
for p in 1 2 3 4 5 6 7; do python3 tools/watchsheet.py /tmp/claude-0/s/856526756403/scratchpad/d1/watch-$p reveal5-watch-path$p.png 12 160; done
