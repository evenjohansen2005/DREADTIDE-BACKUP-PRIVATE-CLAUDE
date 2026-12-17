# b10 EPIC: GRAVITY (army round 2): notes
Opus 5.5, soldier b10, 2026-12-16 18:15-18:28 UTC. Page: `http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b10/index.html` (loops, 5.0 s). Query: `?v=1|2|3` (versions; 2 is the final and the default), `?out=exhale` (the honest other outcome).

## What it is
The RARE -> EPIC step on the r2a chest (rung 3 RARE silver/blue -> rung 4 EPIC gold with a purple rim), starting from the RARE chest with its last seal on the lock (a11's seed). My reading of "gravity": **EPIC owns DOWN.** Gravity first LETS GO (everything on the deck lifts and hangs), then comes back HEAVY: the chest slams into the deck, the planks crack, the floor ripples, the debris jumps, and the camera punches in for the first time. LEGENDARY owns UP (the sky); EPIC is weight. So the two tiers are opposites and EPIC steals nothing from LEGENDARY (no sky, no gold light, no rays, no crew faces, no sunburst).

## Timeline (ms in film.mp4)
| ms | beat |
|---|---|
| 0-260 | in from black (4 steps) |
| 260-1000 | RARE hold at k=4 (4 screen px per art px; chest 224 px tall). Old wax and chain debris and 5 cannonballs + a loose plank on the deck. The last seal (blue wax: RARE reached) on the lock blinks a cream "next" ring. LUCK x48 docked top-left. |
| 550-1260 | a pixel hand comes in and taps the seal (dip 2 px at 1000) |
| 1000-1650 | the STRAIN (650 ms, the last seal's length): jolt, cracks in 3 stages, motes sucked into the seal, chest tremble, the luck stream (clover sparks on one curve) flows from the counter into the seal, the counter pumps, the letterbox creeps to 10%. Identical for every outcome. |
| 1650-1767 | SNAP + hit-stop: the seal held split in two with a cream line in the crack (identical for both outcomes too) |
| 1767-2350 | GRAVITY LETS GO: the seal halves, chips and chain links fly up and slow to a HANG instead of falling; the chest rises 22 art px (88 screen px); every bit of old debris, the cannonballs and the plank lift off the deck (nearest first); purple dust rises everywhere in thin columns; arcs crackle; the deck hums (1 px); the chest's SHADOW GROWS and darkens purple under it (the promise of the drop) |
| 2350-2450 | the hang: everything trembles at the top |
| 2450-2516 | TWO DARK IMPACT FRAMES (#12061f, chest silhouette #ecc8ff): the rising dust columns turn into FALLING streaks in the same x columns (a match-cut), frame 1 at k=4 lifted, frame 2 at k=6 already down; the rung swap and the camera punch k=4 -> k=6 hide under them |
| 2516 | THE SLAM: the EPIC chest (348 px tall, 48% of the screen) sits 2 px into a dented, cracked deck; shake 3,-2,2,-2,1... art px; a flat purple shock ring rolls out along the floor; plank cells hop as the ring passes (the floor shakes); dust rolls out both sides; 10 splinters and two lifted planks; every hanging thing drops in a frame and is thrown outward when the ring reaches it (cannonballs roll) |
| 2640-2790 | EPIC falls from above (accelerating, eIn) and LANDS with a 2-frame squash, a puff, and a 1 px camera thud (the word weighs something) |
| 2616-2916 | the counter cheer-hops |
| 2816-3216 | the letterbox recedes |
| 3420 | an aftershock (1 px) |
| 2900-4500 | hold: the chest heavy on the deck, purple rim pulsing every 400 ms, a purple glow on the floor, small arcs on its edge |
| 4500-4800 | out to black (stepped) |

The EPIC step itself (snap to word landed) is 1.15 s; with the hold it is 2.85 s: inside the 2-4 s the brief asks for at ~3 an hour.

## Exhale (`?out=exhale`)
Same until 1767 ms. Then the halves and chips fall with plain gravity, a grey puff rises from the lock, the chest settles 1 px (the sigh), the letterbox recedes. It stays RARE at k=4. No punch, no growth, no word.

## His words it serves
- "it felt nothing like upgrading" / "why did it upgrade" (169): the upgrade has a CAUSE (the luck stream into the seal, a10) and a physical consequence (the deck is broken after it).
- "perhaps the chest goes bigger and bigger by each like common-calamity" (156) and "does it get bigger by stuff that happens" (170): EPIC is the first growth, 224 -> 348 px, in one whole-number step under the impact frame.
- "INSANELY fast I cant even process" (169), "you cannot rush" (171): the hang (100 ms frozen at the top) and the falling word give the eye three readable beats: lift, slam, word.
- "Every higher tier is a NEW KIND of event" (182): UNCOMMON colour, RARE light, EPIC weight and the camera.
- "I want like the luck shaking and popping upwards whenever something happens" (182): the counter pumps with the stream and cheer-hops at the slam.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171): one pixel size per frame (STAGE.shot(4) then STAGE.shot(6)), dark impact frames (no white), hard-pixel rings and lines.

## Blueprint ideas used, changed, dropped
- USED (BS-182-2 q12, BS-182-3 q25): arcs, the first camera punch (1x -> 1.5x, here k4 -> k6) under a purple/black impact frame, hit-stop, purple word.
- CHANGED: the blueprint's chest LIFTS and STAYS floating. Filmed as v1: it reads as a smaller LEGENDARY (going up) and the punch has no physical cause. Final: it lifts, then SLAMS DOWN; EPIC ends grounded and heavy.
- CHANGED: speed lines point DOWN (falling streaks), never radial, so nothing looks like LEGENDARY's sunburst.
- DROPPED: runes (one more thing on screen), the captain's face cut-in (the people belong to LEGENDARY; a11's eyes cut-in moved there), the "camera eases back out" (the k=6 shot holds to the end; a second scale change needs a second flash).
- STOLEN WITH CREDIT: a11 (the last seal on the lock, the 650 ms strain + creeping letterbox, the split seal in the hit-stop, dark two-tone impact frames, wax re-coloured to the reached tier, debris that stays), a10 (the luck stream as the cause; whole-glyph thresholded text at art resolution).

## Files
`index.html`, `piece.js` (all of it, code-drawn; uses the stage's deck layers and r2a rungs 3/4), `film-b10.js` (the lead's film.js with a query string and an output sub-folder, so versions film side by side), `film.mp4` + `watch.png` + `strip.png` (final, strip from 2,050 ms: the hang, the impact frames, the slam, the word), `v1/` `v2/` `v3/` `exhale/` (the versions and the other outcome: film.mp4, watch.png, strip.png each), `LEARNINGS.md`.
