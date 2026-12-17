#!/bin/bash
# prints each path's length and check (no frames)
cd "/home/user/Ny mappe"
for p in 1 2 3 4 5 6 7; do node docs/redesign/v3/fxkit/pages/fight/lab/reveal5/d2/dump/shoot.js /tmp/claude-0/s/856526756403/scratchpad/d2/len $p 0 2>&1 | python3 -c "
import sys,json
l=sys.stdin.read().splitlines(); d=json.loads(l[0]); print($p, 'end',d['end'],'check',d['check']['ok'],'tiers',d['info']['tiers'], l[-1][:120])"; done
