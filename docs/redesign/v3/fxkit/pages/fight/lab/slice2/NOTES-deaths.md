# Rare deaths (brief 080, lane B), 2026-12-15. Desk 1280x720 only.

Files: `deaths.js` (EXT.death), `deaths-demo.html` (keys 1-8, L = loop), `run-deaths.js`, pictures `d-strip-1..8.png` (16 frames, 50 ms apart, 720x440 crops x 560-1280, y 88-528), `d-sheet.png` (t = 400 ms of all 8), numbers `run-deaths.json`.
Repeat: from `/home/user/Ny mappe`, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-deaths.js` (about 40 s).
Demo: `http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/deaths-demo.html`.

## How it works
- On its first frame a death takes snapshots of the enemy through `info.body` (pose idle, pose hurt) and makes a white copy itself (it does not rely on `tint`). It does not use `clip` or `rot`. All cuts, pieces and the hat are polygon clips of those snapshots, moved with canvas transforms at fractional positions with easing. Gravity is analytic (no stepping).
- pick: crit 50 %, overkill 70 %, last 100 %, plain 3 %. Never `tier === 'boss'`. Never two starts within 2500 ms. Never the same key twice in a row when the cause has two or more.
- FOR LANE A: pass `info.now` (world ms) so the 2500 ms gap follows pause and 2x. Without it, performance.now() is used. 'last' returns `slow:{k:0.3,ms:350}`. The demo's `body` (in deaths-demo.html) is the reference: E.spr frame, x2, feet at 100,130, flip = looks left, 'hurt' = anim 'hit' tick 1.

## The eight
| # | key | cause | ms | particles | painted y (run) |
|---|---|---|---|---|---|
| 1 | cut: 110 ms blade line, upper half slides along the cut (300 ms), drops and turns over, lower half buckles | crit | 800 | 7 sparks | 382-513 |
| 2 | shatter: white-blue 120 ms, cracks, 16 jittered-grid pieces with gravity and one bounce | crit | 820 | 16 pieces | 375-514 |
| 3 | pin: a blade sliver stabs in, he is held 6 px up on his toes trembling, then folds | crit | 760 | 6 sparks | 371-508 |
| 4 | launch: spinning arc over the rail (1120, 330), hidden behind it, a splash | overkill | 900 | 9 drops | 201-505 |
| 5 | punt: straight up through the band top (clipped at y 92), ping star, his hat floats down 600 ms | overkill | 900 | 5 dust | 92-506 |
| 6 | last: soft ring, spin, drop to knees, fall back, dust ring | last | 900 | 12 dust | 364-514 |
| 7 | bones: puffs up, POP ring + puffs, bone pile, skull bounces, his hat lands on it, jaw clacks | plain | 850 | 8 puffs | 378-508 |
| 8 | balloon: inflates, zips away in loops shrinking, puffs of air | plain | 880 | 10 puffs | 122-516 |

## Numbers (last run)
0 page errors, 0 console errors, 0 failed requests, 0 loop errors (12 s of the live loop). Pick over 4000 tries: crit 0.51, overkill 0.71, last 1, plain 0.027. Gap: start at 0 yes, at 2400 no, at 2600 yes. Boss: null.

## Weak / unfinished
- The "hat" is the top 20 % of the body box: for bald or capped enemies it is a slice of head/hair.
- Balloon: the inflate is small; it reads more "shrinks and flies off" than balloon.
- "Off screen" for punt is the band top y 92 (brief limit), not the canvas top.
- Pieces and the pinning blade draw over neighbouring enemies (the demo slots overlap like the game's do).
- Not tried inside slice.js (lane A's side). Strips stop at 750 ms (16 x 50 ms); the last 50-150 ms of each death is the fade.
