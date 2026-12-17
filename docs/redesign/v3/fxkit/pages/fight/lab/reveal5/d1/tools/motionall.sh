#!/bin/bash
# 30 fps dumps of all seven paths (via seek), motion lint on each, then the dumps are deleted (the summary stays in dump/motion-summary.txt)
export NODE_PATH=$(npm root -g); D=dump; mkdir -p $D; : > $D/motion-summary.txt
for pair in "1 2" "3 4" "5 6" "7"; do
  for p in $pair; do (node tools/shoot.js dump $p $D/p$p 30 > $D/dumplog-$p.txt 2>&1) & done; wait
done
for p in 1 2 3 4 5 6 7; do echo "== path $p" >> $D/motion-summary.txt; python3 "/home/user/Ny mappe/tools/motionlint.py" $D/p$p --focal 320,120,960,700 --still 500 >> $D/motion-summary.txt 2>&1; done
rm -rf $D/p1 $D/p2 $D/p3 $D/p4 $D/p5 $D/p6 $D/p7
NODE_PATH=$(npm root -g) node tools/checks.js flash > $D/flash-summary.txt 2>&1
