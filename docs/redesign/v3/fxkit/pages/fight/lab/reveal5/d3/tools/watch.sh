#!/bin/bash
# d3: the watch sheets (one frame every 250 ms, labelled) for paths 1-8 -> reveal5-watch-path<N>.png. Frames go to dump/w<N>/ (deleted after).
cd "$(dirname "$0")/.."
for p in ${@:-1 2 3 4 5 6 7 8}; do rm -rf dump/w$p; timeout 600 node tools/dump30.js $p dump/w$p 0 '' 0.5 250 2>&1 | tail -1 | sed "s/^/p$p /"; python3 tools/sheet.py dump/w$p reveal5-watch-path$p.png 10 0.15 "D3 THE HAND, path $p (one frame every 250 ms, auto taps)" >/dev/null; done
echo DONE
