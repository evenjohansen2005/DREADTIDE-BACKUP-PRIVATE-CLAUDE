# D3 THE HAND: MIDPOINT (2026-12-16 18:23 UTC, Opus 5.5)

Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html (keys 1-8 = paths, space = tap; `?path=N`, `?trophy=0`, `?clean=1`).
Watch sheets (one frame every 250 ms, auto taps): `reveal5-watch-path1.png` .. `reveal5-watch-path8.png` in this folder.

## What runs
- All 7 paths + path 8 (the first-chest TUTORIAL) end to end, 0 page errors, 0 failed requests, `plan.check()` clean on every path (ratchet, symmetry, false ending, flash guard).
- The whole REVEALKIT shape (kit/*.js, API in kit/README.md); the beat sheets are data (plan.js); seek(ms) is exact.
- The artists' art is IN: busts (all expressions, gold-low / red-high lights, the MYTHICAL wind cycle), seals (chain across the front, crack and snap frames, DOUBLE burst, falling chain pieces), creatures (fish, the red kraken eye in the wall, the framing arms, the shadow), world (golden hour, blood night with its pre-drawn 6-degree tilt, clouds, moons 48/72/104, sea wall, lightning, the maelstrom rings and fall stages).
- Army round 1 lessons applied already: honest counter (reels count up through REAL values only; the strain shudders the real number, no backwards roll; real digits spill), one pixel size per shot (chests, captain and art all 1 art px = 1 world px; shots are whole-step camera scales changed only under a cut or an impact), one weapon = one sprite (the temper fills the SAME m4 raster that rose from the chest), the delivery eye is moon-gold (teal before the climb would promise CALAMITY), and a NEW CALAMITY arrival picture (below).

## Lengths (to the END screen; the card then builds in 3.4 s and holds until a choice)
| path | idle (auto taps) | tapping at 250 ms | blueprint budget |
|---|---|---|---|
| 1 REGULAR -> COMMON | 10.4 s | 8.4 s | ~5.8 s |
| 2 GOLD -> RARE | 14.8 | 12.4 | ~12 |
| 3 DIAMOND -> EPIC (rests, opens) | 18.3 | 15.9 | ~14 |
| 4 GOLD + THUNDERSTRUCK, DOUBLE -> LEGENDARY | 26.7 | 24.3 | ~18-20 |
| 5 KRAKEN'S -> MYTHICAL (false ending) | 40.3 | 37.2 | ~32 |
| 6 KRAKEN'S, first CALAMITY | 52.8 | 49.7 | ~45 |
| 7 REGULAR -> MYTHICAL | 28.6 | 26.6 | ~25 |
| 8 FIRST CHEST (tutorial, waits for the first tap up to 4.2 s) | 17.7 | 12.3 | (new) |
All over budget by 10-45%. The fat: the auto waits (first seal 1.2 s, the brief's rule), the open + temper + name (5-9 s on every path), path 1's temper on a COMMON.

## D3's own choices (THE HAND)
- Seals you FEEL: the chain goes taut, the seal shudders faster and faster, cracks race, flakes chip; every extra tap during a strain KNOCKS it (a jolt and wax flakes: feedback only, never the outcome); a snap EXHALES (a puff, the chest sinks) or SURGES.
- Reaction FIRST at every big step: EPIC starts on the captain's wow; LEGENDARY on his gold-lit face (big panel, then the sunburst); MYTHICAL on a FULL-FRAME terror face lit red from above, and the camera cuts WIDE under it.
- The FALSE ENDING at its best: after a held seal at EPIC+, and only when the next seal really climbs, the chest settles, its light dims in 3 steps, the captain WALKS UP to it, the omen crosses the sea behind him (the sea knows before he does), then the chest JOLTS and he jumps back. The true end always looks different (the lid opens).
- The CALAMITY arrival (new picture, not the chest in a hole): out of the black throat two colossal hands of WATER rise and lift the chest up to us (the kraken gave the chest at the start; now the sea itself does), and CALAMITY is built by two waves over it.
- The tutorial: a GOLD chest, a big TAP! glove on the first seal, the crew lean in, a guaranteed climb to RARE, "NEW!" stickers.
- Afterglow: coin piles, lanterns (LEGENDARY), embers and a rose moon (MYTHICAL), a teal sea and moon ring (CALAMITY) stay on the deck.

## My doubts (honest)
1. LOW QUALITY: the MYTHICAL hit is red-on-red and the chest is ~240 px; the eye sits at the top edge of the shot. It needs ONE dominant picture (the chest, the eye and the moon in one composition, with black and white for contrast).
2. LOW QUALITY: the kraken delivery arm is a smooth pink tube; the chest is small in the wide shot. The artists' framing arm could carry it.
3. The omens on the deck's thin sea strip read as dots (round 1's a12 lesson: they belong in their own cut-away shot, e.g. under our hull). Not done yet.
4. Lengths are over budget; the auto-wait rule (1.2 s) and the open/temper/card carry most of it.
5. The comic panels are single frames (no motion beyond the MYTHICAL wind cycle).
6. The sea hands' fingers are blobby; they read as hands at a glance, not on a close look.
7. Not yet measured: motionlint, salience, flash count, symmetric suspense, gpucost, pixelgrid (next).

## Next (top down)
CALAMITY polish (hands, the counter's return) -> MYTHICAL's one picture -> the omen cut-aways -> LEGENDARY (crew panel motion) -> EPIC/RARE -> the arrivals (the kraken arm) -> open/weapon/temper/end -> all the checks in section 12.
