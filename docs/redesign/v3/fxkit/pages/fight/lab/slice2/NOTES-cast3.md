# Lane F (brief 080): three sea-2 enemy types from parts. 2026-12-15, round 1. Desk 1280x720 only.

Repeat: from `/home/user/Ny mappe`, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-cast3.js` (about 15 s). Numbers print to the console (no file is written besides the pictures).
Demo: `cast3-demo.html` (engine lines 11-17 of index.html, then `cast2.js`, `cast3.js`). `?still=1` freezes it. Keys 4/5/6 restart the harpooner / netcaster / drummer at their tell.

## Files
New: `cast3.js`, `cast3-demo.html`, `run-cast3.js`, this file. Pictures: `c3-lineup.png`, `c3-strip-harpoon.png`, `c3-strip-net.png`, `c3-strip-drum.png`.
Nothing else touched (not slice.js, not m1_cast.js, not cast2.js, not the builder).

## What exists
`window.EXT.cast3 = [{key, name, h, build(), behave}]` (same format as `EXT.cast2`), plus `.install()`, `.recipes`, `.mark`, `.fx`.
`install()` registers four stamps (`c3_harpoon`, `c3_net`, `c3_drum`, `c3_knob`) in MAKER and pushes six recipes into `RIG.FOES` / `RIG.FOE` (the three types + three hidden drummer variants). It also runs on `PEOPLE.ready`.
THE SEA-2 MARK (all three): a dark green ('forest') coat or vest and a sea-green sash (#4F7F6A); headgear green or oilskin yellow. Family `gale` (Gale Reavers). The rig's attack streak is tinted muted green (`trailM '#7A9A8A'`) on the harpooner and netcaster.

| key | name | parts | h px (idle) | behave |
|---|---|---|---|---|
| c3_harpoon | Gale Harpooner | chunkS with long legs/torso (the eel's proportions), souwester (yellow), long green coat, grey goatee; NEW barbed harpoon head on a rig pole: 36 art px = 72 px, upright at idle, levelled for the tell (the rig's thrust windup) | 138 | REACH, tellMs 600 |
| c3_net | Gale Netcaster | chunk, sea-green bandana, green vest, bare feet; NEW net bundle 20x16 art px (rope mesh, 4 lead weights) on the shoulder | 112 | LOB, tellMs 400, slow {k 0.6, ms 1500} |
| c3_drum | Gale Drummer | chunkF, green beret, full beard, green vest; NEW war drum 20x16 art px (40 px) on a strap, worn on the belly; two light sticks | 110 | aura {dmg 1.25}, hp 0.8, noAttack, beatMs 600, tellMs 400 |

Helpers for lane A (`EXT.cast3.fx`, all drawn on the full canvas, fractional, eased):
- `drumPose(tMs)` -> `{id, sy, beat}`: which hidden variant to draw (`c3_drum_hit` 0-110 ms, `_mid`, `_up` 220-470, `_mid`), and a 3% squash on the strike.
- `drumRing(ctx, x, feetY, tMs, facing, big)`: the beat ring, 20 -> 64 px over 420 ms, sea-green, measured max alpha 0.38 (cap 0.4). `big` 0..1 = one wide ring (110 px) for the rally.
- `harpoon(ctx, x0,y0, x1,y1, t01)`: the REACH: out in 35% (ease-out), holds 10%, hauled back on a sagging rope. Draw the sprite with `noWeapon` while it is out.
- `net(ctx, x0,y0, x1,y1, t01)`: the LOB arc (apex 110 px), the bundle opens into a net with weights from 30% to 75%. `slowMark(ctx, x, feetY, t01)`: cords on the slowed target.

## Numbers (last run)
Page 0, console 0, failed requests 0, demo errors 0, PEOPLE errors 0. All six recipes in RIG.FOE. Heights: shield 126, runner 92, bomber 140 (lane E), harpooner 138, netcaster 112, drummer 110. Drum ring max alpha 0.38.

## Pictures
`c3-lineup.png`: lane E's three (left) and the three sea-2 types (right) in idle, game size, demo sky = storm green-grey. Strips: 16 CONTINUOUS frames 50 ms apart, 640x360 crops tiled 4x4: harpooner idle 1 + the whole 600 ms tell (12) + attack +0..+100 (3); netcaster and drummer idle 3 + the whole 400 ms tell (8) + attack +0..+200 (5). Nothing skipped. Each frame is labelled with its phase and ms.

## What reads worse or is unfinished
- Drummer: in the strike pose the sticks hide behind the drum (the trinket draws over the weapon), so the beat reads from the arms, the squash and the ring, not the sticks. His tell (sticks high) looks close to his idle "up" beat.
- The net bundle at the shoulder reads like a round basket; the flying net is drawn lines, not a stamp. Attack +0 has the rig's white weapon flash (all rig attackers have it).
- The harpoon at idle stands in front of his face; in the tell the hand is pulled back so the harpoon looks short.
- The harpooner and the existing Gill Raider are both long-pole enemies.
- Behaviours (reach, slow, aura, no attack) are data only; slice.js does not run them yet.
