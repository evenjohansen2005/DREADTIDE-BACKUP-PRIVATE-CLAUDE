#!/bin/bash
# d3: 30 fps dumps of every path + the black/flash measurement + motionlint. Usage: tools/checks.sh [paths]
cd "$(dirname "$0")/.."
for p in ${@:-1 2 3 4 5 6 7 8}; do rm -rf dump/m$p; timeout 900 node tools/dump30.js $p dump/m$p | tail -1 | sed "s/^/p$p /"; python3 tools/measure.py dump/m$p; python3 "/home/user/Ny mappe/tools/motionlint.py" dump/m$p --still 500 2>&1 | tail -12 | sed "s/^/   /"; done
echo DONE
