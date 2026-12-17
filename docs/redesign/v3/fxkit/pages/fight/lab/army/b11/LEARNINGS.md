# b11 LEARNINGS: the seals v2 (for army round 3)
Opus 5.5, 2026-12-16 18:45 UTC. Judged on consecutive full-size frames (30 and 60 fps crops), not only on the sheets.

## What I tried (including what I threw away)
1. **Three snap versions on the same seal** (`?snap=1|2|3`, sheet: `versions-snap.png`, the UNCOMMON surge at 3.86-4.22 s):
   - v1 SPLIT (a11's snap at 6x): hit-stop on the split seal, halves fly, one cream ring. Clean, but a little polite.
   - v2 CRUNCH (KEPT): the seal throbs 1 px in the last 40% of the strain (identical for every outcome), the snap adds a second, faster ring in the wax's highlight colour and a 1-frame, 1 px camera kick. In consecutive frames the snap now has a "thump": the eye sees the kick even when it misses the rings.
   - v3 CORK: the seal pops off WHOLE, spinning up 22 art px, and cracks at the top of its flight (200 ms later). Fun and readable, but it pulls the eye UP and away while the chest changes colour below: the break and the reward stop being one event. Thrown away for the climbs; could be the exhale's gesture (a cork that pops and falls back).
2. **The DOUBLE glow v1** was two thin green rings on a grey world: in 30 fps frames it read as "nothing is happening" for 400 ms. v2 turns the two seals themselves green-lit (the green rung's wax on the crack frame), rings growing 1 px every 40 ms, 4 orbiting sparks, a luck arc between them. That is the minimum for a freeze to read as "something is charging".
3. **The DOUBLE! stamp v1 slammed at 2x** for 2 frames: that is a second pixel size in the shot. Replaced by a 1x drop of 16 art px in 66 ms. It reads the same.
4. **The RARE light v1** (a lit trapezoid widening row by row) read as a blue tent. v2 gives each 3-px plank row its own speed (x0.78-1.08): now it reads as light RUNNING along boards. Still the weakest picture (see below).

## What WORKED and why
- **6 px per art px from COMMON is the fix.** The chest is 318 px tall before anything happens; the seal is 78 px; a split seal and its line of light read in a single frame. Nothing else changed as much.
- **The sigh = the luck coming back out grey.** The stream flows into every seal the same way; on an exhale it leaves as 9 grey smoke puffs and grey motes, and the chest sinks 1 px for 700 ms. It is visible at a glance in `strip-sigh.png` and it is honest: the cause (luck in) and the non-result (luck out, grey) are the same material.
- **The surge grows out of the seal that broke** (the new rung revealed outward from that seal's x in 200 ms with a 1 px highlight edge). Cause and change share one point; the eye never searches.
- **The freeze beats a flash for the DOUBLE.** A hard cut to a pre-baked grey deck (no filter per frame) with everything hanging is louder than any brightness change, and costs no flips. 520 ms is the right length with the glow; without the glow it is too long.
- **The skipped tier as a streaking word + 180 ms of the UNCOMMON rung** reads as "it went THROUGH uncommon". The colour returning to the world at the first snap (not at the second) is the trick: the world restarts mid-double.
- **Pixel-hash honesty check at 60 fps over the whole canvas** (honesty.js): 11 variant pairs, 113-492 frames each, identical to the snap. The rule that made it easy: every pre-snap draw reads only the schedule and PAST outcomes; `e.out` is only read inside `t >= e.snap` guards.
- **The kit's seal sheet, palette-mapped once at init** (getImageData only at init): bone/green/blue/violet wax from one drawn seal. Better than a11's code seal.

## What FAILED or is still weak (honest)
- **The RARE light** is still a blue shape laid on the deck, not light touching objects. It needs the light to catch THINGS (rail posts, crates, the mast foot) with highlight pixels, not a tinted area.
- **The spotlight's stepped bands** read as concentric rings in some stills (a target). Two levels would be enough; or a soft cone from above.
- **Four 13-px seals on a 63-px chest touch each other** (path B). It reads as a row, but the glow rings overlap in the DOUBLE. Use 3 seals max on r2a, or the kit's small seals for 4+.
- **The 1 px sink of the sigh** is invisible in single stills; it only reads in motion. Fine for the game, but it cannot carry the beat alone (the grey smoke does).
- **motionlint: 13% still** (five 500-630 ms holds while a word stands). The shine sweep every 0.9 s is not enough to register.
- **The DOUBLE spends the neighbour seal.** Visually right (two seals, two tiers), but it changes the meaning of "seals = chances". Needs a design decision.
- **The chest at COMMON (grey iron, wood) with bone seals and grey chains** is still low in colour; the spotlight helps more than anything else did.

## What surprised me
- A 1-frame, 1 px camera kick on the snap did more for "satisfying" than the extra particles.
- Grey is a colour of its own when everything else is warm: the grey smoke and the grey freeze both read instantly on the orange deck.
- The honesty check found a TEST bug, not a tell: always vary outcomes with full-length strings.

## The 3 things the next army should try
1. **Make light touch objects for RARE**: a pre-drawn "lit" layer of the deck where only edges facing the chest get blue highlight pixels, revealed by the same per-row sweep.
2. **The cork as the EXHALE gesture**: the seal pops off whole, hangs, and drops back limp with the grey puff (a shrug), so exhale and surge differ in motion, not only in colour.
3. **A DOUBLE on ONE seal**: seals that can carry two rims (a double-stacked seal that only shows its second rim when the freeze hits), so a double never spends another chance. Test it against the two-seal version on a sheet.

## The 3 things the next army should never do
1. Never read the outcome in any draw before the snap (guard every `e.out` with `t >= e.snap`), and never film an honesty check with an outcome string shorter than the seal count.
2. Never scale a stamp or word 2x "for the slam": drop it or squash it at 1x (one pixel size per shot).
3. Never give a freeze less than a moving centre: a still world needs ONE thing growing (rings, sparks, a link) or it reads as a stall.

## Numbers to copy
- Shot k=6: camera puts the chest's bottom (deck y 290) at shot y 108; k=8 at shot y 84. Seals at 42% of the COMMON chest's height from its bottom; path A offsets -18/0/+18, path B -23/-8/+8/+23 deck px.
- Strain 420 ms (last 760). Hit-stop: X 60, U 70, R 85, E 120 ms. DOUBLE: freeze 0, glow A 80, glow B 260, snap A 520, snap B 700 ms, hold 3.1 s.
- Holds after the snap: exhale 1,150 ms, UNCOMMON 1,750, RARE 2,000, EPIC 2,900 (+500 for the last seal).
- Sigh: 9 puffs, r 1-4 art px, distance 14-30 px with exp(-4t) ease, 25 ms stagger, life 0.75-1.1 s, dither-out from 60% of life; chest sink 1 art px at 60-760 ms.
- Luck stream: 22 motes, period 330 ms, cubic from the clover (shot 9,8) to the seal, control points (+40,-10) and (-10,-50).
