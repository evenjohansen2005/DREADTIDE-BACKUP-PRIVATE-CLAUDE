#!/bin/bash
# Final renders for the Rolls page: hero stills, the plain fruit's spin, then small turntables. Run from rolls4/.
B="/c/Users/silje/Blender/blender-5.2.2-windows-x64/blender.exe"
O="C:/Users/silje/Ny mappe/docs/redesign/v3/rolls4/out"
KS="bomb flower ice flame darkness lightning sungod"
for k in $KS; do s=$(date +%s); "$B" -b --python fruits7.py -- "$O/hero" $k 1 512 44 > out/log_$k.txt 2>&1; echo "hero $k exit=$? $(( $(date +%s) - s ))s" >> out/queue.log; done
s=$(date +%s); "$B" -b --python ../roll/fruit3d.py -- "$O/blank" blank beauty 24 384 28 > out/log_blank.txt 2>&1; echo "blank exit=$? $(( $(date +%s) - s ))s" >> out/queue.log
for k in $KS; do s=$(date +%s); "$B" -b --python fruits7.py -- "$O/turn" $k 12 256 20 > out/log_turn_$k.txt 2>&1; echo "turn $k exit=$? $(( $(date +%s) - s ))s" >> out/queue.log; done
echo ALLDONE >> out/queue.log
