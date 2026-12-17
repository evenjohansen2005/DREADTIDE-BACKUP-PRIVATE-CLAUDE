# Lane E (brief 080): three new enemy types from parts. 2026-12-15, round 1. Desk 1280x720 only.

Repeat: from `/home/user/Ny mappe`, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-cast2.js` (about 10 s). Numbers print to the console.
Demo: `cast2-demo.html` (engine lines 11-17 of index.html, then `cast2.js`). `?still=1` freezes it.

## Files
New: `cast2.js`, `cast2-demo.html`, `run-cast2.js`, this file. Pictures: `c-lineup.png`, `c-strip-shield.png`, `c-strip-runner.png`, `c-strip-bomber.png`.
Nothing else touched (not slice.js, not m1_cast.js, not the builder).

## What exists
`window.EXT.cast2 = [{key, name, h, build(), behave}]`, plus `.install()`, `.recipes`, `.fx.block / .fx.slide / .fx.SHIELD_AT`.
- `install()` registers two stamps (`c2_shield`, `c2_bomb`) in MAKER and pushes the three recipes into `RIG.FOES` / `RIG.FOE`, the same way `M1CAST.install()` does. After that `E.foeH(key)` and `drawFoe` work unchanged. It also runs by itself on `PEOPLE.ready`.
- The recipes are m1_cast-style lines (Tarback palette). Animations are the rig's own (idle 8 frames, walkin 4, windup = tell, attack, hit, stagger).

| key | name | parts | h (px, idle) | behave |
|---|---|---|---|---|
| c2_shield | Tarback Shieldman | chunkB, kepi, chops beard, rust jacket; NEW round wooden shield 22x22 art px (44 px) with iron rim, boss, rivets, held in the front hand (`cls:'fist'`: the attack is a shield bash); cutlass in the back hand | 126 | blockFirst, blockSlide 10, blockMs 200, MELEE |
| c2_runner | Deck Rat | chunkK x1.24, rust bandana, navy shirt, bare feet, twin 10 px knives, lean 18 | 92 | speed 1.6, hp 0.6, hits 2, MELEE |
| c2_bomber | Fuse Bosun | chunk, red mop + stache, leather strap (the bandolier), sash; NEW lit bomb 12x15 art px held up on the palm (longArm 2.2); fuse spark = the rig's ember effect | 140 (with the bomb) | LOB, fuseMs 900 |

Lane A, to wire: block = `fx.block(ctx, x, feetY, t01, facing)` over 200 ms + `fx.slide(t01)` px away from the hitter; the bomber's sprite should be drawn with `nw` (weapon put away) from the moment the bomb leaves his hand.

## Numbers (last run)
Page errors 0, console errors 0, failed requests 0, demo errors 0, PEOPLE errors 0. All three in RIG.FOE. Heights: swinger 122, gunner 114, hatch 120, shield 126, runner 92, bomber 140 (116 without the bomb arm).

## Pictures
`c-lineup.png`: the six in idle at game size. Strips: 16 frames, 50 ms apart, 640x360 crops tiled 4x4. Frames 0-4 idle (+1000..1200 ms), 5-10 the last 300 ms of a 600 ms tell, 11-15 attack +25..+225 ms. The strip is NOT one continuous 800 ms: 300 ms of tell are skipped.

## What reads worse or is unfinished
- The fuse spark (embers) is 1 px and hard to see at game size; the bomb itself is small (24 px) next to the head.
- The bomber's raised arm covers part of his face; his idle pose is stiff (arm locked up).
- The bomber's throw uses the rig's swing attack, so a bright slash arc shows at attack +75 ms (same as every swing enemy).
- The shield tell pulls the shield back behind his hip; the shield then reads less.
- The Shieldman's idea overlaps the existing Hatch Bearer ("the first blow only splinters it").
- The demo's thrown bomb is a plain drawn circle, not the stamp. The runner reads young (chunkK is the kid body).
- Behaviours (block, speed, hp, fuse) are data only here; slice.js does not run them yet.
