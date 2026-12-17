# a11 LEARNINGS: the seals and the low ladder (for army round 2)
Opus 5.5, 2026-12-16 18:05 UTC. Judged on full-resolution consecutive frames (crops of dump/), not only on the downscaled strip.

## What I tried, in order (including what I threw away)
1. **v1, camera at 4 px per art px (zoom 2), 9x9 seals, chains falling as thin 1 px lines.** The chest was 252 px wide; the seals were 36 px. The snap was close to invisible: a small cream "+" and some grey dashes. The fallen chains looked like dotted noise drawn across the deck. The words (40 / 54 / 80 px) were too small. Thrown away.
2. **v2, 5 px per art px, bigger words, thicker loose chain.** Better, but the COMMON seals were grey wax on a grey iron chest under grey chains: one grey soup. Fixed by making COMMON wax BONE (#b8a58a mid, #fff4d6 highlight): pale but not white, and it separates from steel at once.
3. **v3 (kept), 6 px per art px, 11x13 seals with a stamped rim and a skull, the seal split in two during the hit-stop, the two HALVES flying apart and tumbling in 90-degree steps, chips, chain halves that whip.** This is the first version where the snap felt like something broke.
4. A bug worth knowing: the RARE word's ring echo set `globalAlpha` and a scale inside the same `save()` as the DOUBLE! stamp, so "DOUBLE!" showed up 500 ms late and nearly invisible. Wrap EVERY echo or ghost in its own save/restore.
5. The RARE "blue wash" first used a navy fill at 30% alpha: everything went GREY, the opposite of light. A `screen` blend of #1f4a9a at 50% washed the deck lavender. Kept: `screen` at 32% for 80 ms, then 4 stepped levels down over 320 ms. The lit BAND that sweeps across the world does the real work; the wash is just seasoning.

## What WORKED and why
- **The seal halves.** Two pieces of the actual seal (left 5 px, right 6 px wide) flying apart with vx about +/-60 art px/s, vy about -170, gravity 520, tumbling a quarter-turn every 75 ms and landing on the deck. The eye reads "MY seal broke in two" instantly. Small chips alone never read as breaking.
- **The debris stays.** Chips, halves and chain lie on the deck until the chest is done (y 281-290, bounce x0.32). By the last seal the chest stands in a pile of grey, green and blue wax: a visible record of the climb, and pure satisfaction. Cheap: about 20 particles per seal, simulated at 60 Hz and cached, so seeking forward costs nothing.
- **The hit-stop holds the SPLIT pose,** not the intact seal: the two halves 2 px apart, with a cream line in the crack, for 50-117 ms. Hit-stop lengths that read right: exhale 50, UNCOMMON 67, RARE 83, DOUBLE 100, EPIC 117 ms.
- **Dark impact frames,** never light: RARE navy #0a1640 with the chest silhouette in #bfe6ff (2 frames); EPIC #12061f + #ecc8ff + 34 speed lines (3 frames); DOUBLE #071a10 + #c8ffb0 (2 frames). They hit as hard as a flash, without breaking the no-white rule, and the camera punch hides inside them (motionlint flags those cuts as intended).
- **The camera punch at EPIC (6 to 8 px per art px, under the impact frame)** is the first time the camera moves in the piece, and it reads as "this is special now". Keep the low tiers' camera still so this is spent once.
- **The last seal on the lock.** The 5 seals read as a countdown to the lock. The 650 ms strain and the letterbox creeping to 10% are position-based (honest: they show for every last seal, climb or not).
- **The identical strain.** Same tremble, cracks, gathering motes and rattle for an exhale, a surge or a double; the result shows only from the snap frame. Watching the film, I could not tell from the strain what was coming, which is the point.
- **The wax re-colours to the reached tier,** seal by seal, 70 ms apart, with a 2-frame cream ring each. After a DOUBLE they go green and THEN blue: the seals visibly count up through the tier that was skipped. Honest and readable.
- **The UNCOMMON vein wipe** (230 ms, the new rung revealed left to right with a 2 px light-green leading edge) is the right size for the smallest climb: the object changes and nothing else does.

## What FAILED or is still weak (honest)
- **The COMMON chest is grey iron with grey chains:** low contrast at COMMON. The bone wax helps; the strap could be darker iron, or the COMMON chest could be wood.
- **The exhale is barely visible** at film speed (16 cream motes rising from the seam, a 1 px settle, 2 dust puffs). It reads as "calm", but it is close to "nothing". It needs one more readable beat: a puff of seam light, or the lid lifting 1 px and dropping.
- **The RARE light band is a thick blue DONUT** in still frames (it reads well in motion). It is a circle in the screen plane; a plank-by-plank light sweep (light running along the deck lines and up the masts) would feel more like light touching a world.
- **The DOUBLE! stamp** is font text, rotated by -0.16 rad, so its pixels do not match the scene. It is readable and punchy, but not pixel-pure. A hand-drawn pixel stamp would match.
- **The EPIC cut-in** (the captain's eyes, 42x18 art px at 8x) is good, but it covers part of the deck debris. 1 s is the right length.
- **Holds still read as STILL to motionlint** (500 ms at the RARE holds), even with a chest shine every 0.8 s. A tiny idle loop on the seals (a 1 px highlight blink) would close that gap.
- **The chain look is approximate.** The taut strap is alternating ring and side links, but the loose chain is a rope of 3 px nodes: in motion it reads as chain, but not in a still.

## What surprised me
- Size was everything. Going from 4 to 6 px per art px changed the snap from "a dot" to "a break", with the same code.
- **The hand cursor matters more than expected:** without it the seal breaking feels automatic; with a 2 px dip on the tap it feels caused.
- Debris accumulation gave more satisfaction than any flash did.

## The 3 things the next army should try for this piece
1. **A drawn seal sheet:** 4 wax qualities (bone, gold, gem, kraken-beak), 3 crack frames and a 4-frame break (bulge, split, halves, chips), plus a pixel DOUBLE! stamp. Code-drawn seals hit their ceiling here.
2. **A real exhale beat:** the lid lifts 1-2 px and drops with a puff of seam light (the chest "breathes out"), 400 ms. And the RARE light as a sweep along the planks and up the masts, not a circle.
3. **A seal counter that IS the luck:** the luck stream from a10 threads into each straining seal (the same thickness whether or not it climbs), so the cause is visible. Test it with a10's counter in the same frame.

## The 3 things the next army should never do
1. **Never let the strain differ by outcome** (no extra glow, colour or length before a climb). Only the position (the last seal) may change the presentation.
2. **Never make an impact frame light or white:** dark two-tone with a pale silhouette is stronger, and it is legal.
3. **Never draw seals and chains under about 5 px per art px,** and never with anti-aliased canvas arcs or paths. Use pixel rings (fillRect per angle step), Bresenham lines and source-rect slices of silhouettes.

## Numbers to copy
- Scale: 6 screen px per art px (chest r2a 378x318 px), EPIC 8. The camera at art (320, 240), then (320, 242) at EPIC; the chest's bottom at art y 280.
- Seal 11x13, spacing 0.19 x the chest's width, at 45% of the chest's height from its bottom.
- Strain 300 ms (last seal 650). Words: UNCOMMON 62 px at y 206, RARE 80 px, EPIC 100 px at y 62. Word hold until 250 ms before the next tap (at least 1.4 s).
- Chain verlet: 3 px links, 4 constraint passes, gravity 560, ground at y 283-285, bounce 0.3, friction 0.55. Top half vy = -2.4 x power at the seal end (power 70; last seal 85; double 110).
