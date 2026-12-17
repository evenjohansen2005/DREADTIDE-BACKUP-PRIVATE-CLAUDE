# NOTES-luck: brief 127, the LUCK xN counter, five motion variants
Written 2026-12-16 16:35 UTC (date -u) by an Opus 5.5 helper. Page: `luck.html?v=1..5` (append `&t=<ms>` to freeze a frame). Module: `luck.js` exports `window.LUCKC = { ready, create(canvas, {variant, chestX, chestTop, oddsY}) -> { set(value, cause, tMs?), odds(name, oneIn, tMs?), draw(ctx, tMs) } }`. `draw` is a pure function of time and the events given (seekable), so the climb film can drive it.

## What was looked at first
snipe/board1 (Luck x1 between clovers, the number splitting onto its own line and growing to 15-25% of the height, per-die "xN" pops), eggs/board4 (x4.25 Luck lines, Nice!/Insane! tags, "1 in N"), rng/rngheroes (one constant green clover readout, suffixes K/M), rng/other_rng_games (Roll For Units chips x2..x32 stepping colour), rng/sols_3 ("x2 Luck Ready", luck small). All NOTES.md read. CLIMB.md, PACK-CHEST.md, ART-DIRECTION rule 3 + RECONCILIATION read.

## The scene (identical for every variant)
Deck at dusk (`../chest/deck-*.png`, 640x360 at 2x). The placeholder chest is a dark box with a glowing seam (112x82 art px). Timeline: 0 x1. At 1.0 s the chest lands (cause "GOLD CHEST x4", giving x4). At 3.5 s THUNDERSTRUCK starts. Strikes at 4.9 / 5.9 / 6.6 s, which is 1,400 / 1,000 / 700 ms after the storm start and then between strikes. They give x2 -> x8, x3 -> x24, x5 -> x120. Hold. At 10.0 s the cause "KRAKEN'S CHEST x10,000" sets x10,000. Strikes at 11.2 s (x8.64 -> x86,400) and 12.2 s (x3.6 -> x311,040). The loop is 14 s.
Odds from tools/chain-sim.py's `table_for_luck` (P(final >= tier)): EPIC 1 in 50 -> 7 -> 4 -> 2, LEGENDARY 1 in 3 at x120, CALAMITY 1 in 20 / 1 in 2 / 50% at the huge values. The odds line updates 140 ms AFTER the total, so the cause comes first, then the total, then the odds.
Lightning is a filled zig-zag 6/12/22 px wide. The flash is a coloured ramp (alpha 0.07-0.13), never white and never a cut. After the strikes the chest keeps a lightning aura (filled 6-px crackles).

## The five variants
1. **SNIPE**: "LUCK x1" between two pixel clovers, top centre. Each cause is a comet from the chest that pops ABOVE the counter as a big "x5" (92 px font, punch 0.3 -> 1.35 -> 1). It hangs about 170 ms so it can be read, then dives into the number. At x100 and up the number drops onto its own line and grows by size steps (112 / 140 / 176 / 208 / 248 px font). At x311,040 the cap height is about 150 px (21% of the height). From x1,000 a pixel glint sweeps the number every 3.2 s and hard "+" sparkles twinkle.
2. **HIS COUNT**: a soft plate. The cause tag pops beside it, then the number counts +1 at a time with accelerating ticks (24 -> 25, 26 ... 30, then SLAM 120; 120 -> 121 ... 126, then SLAM 10,000). The slam has a 3-frame squash, punch 1.5, a 90 ms hit-stop with a 4-px shake, the plate flashing green, impact streaks and a burst of 30 pixels.
3. **CHIPS** (Roll For Units): each cause flies from the chest into a row as a chip ("x4 GOLD" "x2" "x3" "x5"). The chips light up left to right, then a spark runs to "= x120", which slams. The KRAKEN chest clears the row (the old chips fall away).
4. **ONE GREEN** (RNG Heroes): a fixed green chip at top left (x311K at its largest, always the same size). It dips, punches 1.25 -> 1 and flashes for 2 frames. THE STAR is the odds line under the chest: "NEXT: EPIC" plus a big "1 in N" (96 px font). On a change, N rolls down through rounder numbers (50, 40, 30, 20, 15, 10, 7) with accelerating ticks, then lands with a punch, a green flash and a burst. When the tier name changes, the name flips and the number does NOT roll (it would look like the odds getting worse).
5. **REELS** (mine): every digit is a slot reel in a dark plate. The cause chip flies into the plate's slot, the plate kicks, and the reels spin down and slow into their digits. They lock left to right (80 ms apart), each lock with an overshoot and a few sparks. The last lock is the hit. After the hit a luck tag pops, tilted in whole-pixel steps: NICE LUCK! (x20+), AMAZING LUCK! (x100+), INSANE LUCK! (x10,000+). The tag stays until the next pull.

Shared craft:
- Anticipation is 80-110 ms (3 frames) of squash and dip before each change.
- Impact is punch 1.25-1.5 with a 70-90 ms hit-stop.
- Follow-through is a damped overshoot over 300-330 ms (about 10 frames).
- Text is Jersey 25, rasterised at the target size and alpha-thresholded to hard pixels. Each glyph has a square dark outline (3-4 px), an outer lighter rim (2 px; added because the dark outline vanished into the night sky) and a hard 2-px shadow.
- Text positions are whole pixels. Squash uses nearest-neighbour scaling, with no smoothing anywhere.
- Sparks are hard 2-6 px squares and "+" shapes.
- **Rest dimming**: 1.5 s after a change the counter steps (2 steps) to a calmer, darker green, so the chest can keep the eye. It wakes on the next cause.
Colour: luck green plus clover only. Cause colours are cream (chest) or ice (lightning). Rarity hexes appear only in the odds line's tier word. V3's chip steps DO use the rarity hexes (x2 UNCOMMON green, x3-4 RARE blue, x5-8 EPIC purple, x9-999 MYTHICAL red, x1,000+ CALAMITY teal). **This can be confused with rarity**: a purple "x5" chip reads as "EPIC". If V3 is kept, its chips need a non-rarity ramp.

## VISUAL TESTS (all numbers measured on the final build)
LEGIBLE. Cap height at x1, measured as rasterised rows of "1L":

| variant | cap at x1 |
|---|---|
| V1 | 44 px |
| V2 | 51 px |
| V3 | 54 px |
| V4 | 39 px |
| V5 | 51 px |

All are at or above 28.

Contrast (WCAG luminance ratio; the sky behind the counter is the mean of the deck's top band, (46,32,70)):
- Luck fill vs dark line: 9.8:1 for the mid band #72E05E, 12.8:1 for the top band, 5.8:1 at rest.
- Dark line vs sky: **1.10:1**. The outline alone is invisible on the dusk sky, which is why the outer rim was added. The rim (#2E8C46) vs sky is 3.5:1 awake and 2.8:1 at rest.
- V2 cream vs line: 16.0:1, 10.3:1 at rest. Cream rim vs sky: 3.2:1.
- V4 white vs line: 18.6:1. White vs plate: 4.25:1. Plate rim vs sky: 4.7:1.
- V5 fill vs its plate: 11.3:1. Plate rim vs sky: 3.5:1.

EYE: tools/salience.py with the regions counter (measured bbox), chest (500,400,780,600) and odds (measured). Heatmaps are in `luck-eye-v<N>-mid.png` / `-rest.png`.

| variant | mid-change counter / chest | rest (9.3 s, x120) counter / chest | at x311,040 counter / chest |
|---|---|---|---|
| V1 | 19% / 8% | 15% / 8% | 56% / 5% |
| V2 | 28% / 7% | 12% / 8% | 22% / 7% |
| V3 | 34% / 6% | 24% / 7% | 36% / 6% |
| V4 | 16% / 7% (odds 9%) | 12% / 8% (odds 13%) | 12% / 9% (odds 15%) |
| V5 | 20% / 7% | 24% / 7% | 32% / 6% |

The counter is a hotspot during every change: PASS. **At rest every variant still out-pulls the placeholder chest: FAIL.**
- Even with no counter at all, the placeholder dark box gets only 9% and the sails out-pull it (measured). The placeholder cannot win this test. It has to be re-run with brief 131's real chest.
- Rest dimming lowered V2's rest share from 15% to 12% and V1's from 19% to 15%. A much darker palette only reaches 12% for V1, so dimming is not the lever.
- V2 and V4 are the calmest at rest.

MOTION: tools/motionlint.py on `dump-v<N>` (420 frames, 30 fps, 0-13,967 ms):
- Hard cuts: 0 in all five. Before the lightning flash became a ramp there were 6 per variant.
- Focal motion inside the counter region during the three change windows (950-1800 / 4850-7500 / 9950-13200 ms), with no still run of 400 ms or more in any window:

| variant | 950-1800 | 4850-7500 | 9950-13200 |
|---|---|---|---|
| V1 | 2.5% | 5.2% | 8.0% |
| V2 | 9.5% | 13.8% | 20.3% |
| V3 | 4.1% | 7.3% | 9.4% |
| V4 | 1.6% | 2.1% | 1.8% |
| V5 | 5.3% | 9.5% | 13.2% |

- The whole-frame lint (centre focal = the chest) finds still runs of 58-76% of the time. These are the holds: the placeholder chest only breathes 8%.

STRIP: `luck-strip-v<N>.png` holds 36 consecutive frames from 6,467 ms, with the strike-3 frame and the total-change frame labelled.
- Looked at for every variant. In all five the cause is on screen 300-600 ms before the total changes:

| variant | cause shows at | total changes at |
|---|---|---|
| V1 | 6,780 | 7,160 |
| V2 | 6,600 | 7,160 |
| V3 | 6,600 | 7,260 |
| V4 | 6,600 | 6,900 |
| V5 | 6,600 | 7,240 |

- Weak frames:
  - V1: one frame (about 7,367) where "LUCK" and the growing number overlap while the number drops to its own line.
  - V1: about 200 ms where only the hanging "x5" wobbles (2 px).
  - V5: the spin frames are busy (3 digits partly visible per reel).
  - The odds line squashes to a dashed sliver for 1 frame.

SIZE (`luck-size-v<N>.png`, 13,900 ms, x311,040). Counter bboxes:

| variant | bbox | notes |
|---|---|---|
| V1 | 247-1034 x 38-275 | 21% of the height; fits, reads, ends 145 px above the chest top (420) |
| V2 | 393-887 x 22-125 | |
| V3 | 206-1064 x 17-119 | |
| V4 | 31-277 x 29-111 | |
| V5 | 413-951 x 17-187 | |

None covers the chest, and all fit on screen.

## Pick
**V1 SNIPE**, with V5's luck tags added.
- It is the genre's own counter, the one the owner named.
- The cause reads as its own number before the total moves.
- At big values it grows into a headline (the "up and up" he asked for).
- Its weakness: at x311,040 it takes 56% of the salience. Cap the growth at 176-208 px when the real chest is in, or let it shrink back after the hold.

Runner-up: V2. His own count idea, and the strongest motion (20% of pixels per frame).

## Not checked
- The real chest (brief 131) and salience against it.
- The captain and HUD (stage.html).
- The loop seam at 14 s, which jumps back to x1.
- Phone (not allowed).
- Sound (not allowed).
- The interactive page beyond the dumps. The rAF loop was not profiled; text rasters are cached and the cache is capped at 4,000 entries.

## How to repeat
`node <scratch>/shot.js <v> <dir> 0 13990 33.3333` (Playwright; it calls `renderAt(t)` and `canvas.toDataURL`). Then run `python3 tools/motionlint.py <dir>`. For salience, render the frame with `HIDE_COUNTER` true and false to get the counter's bbox from the difference, then pass that bbox to `tools/salience.py --regions`. The scripts are in /tmp/claude-0/s/856526756403/scratchpad/l127/ (shot.js, measure.js, sheet.py).
