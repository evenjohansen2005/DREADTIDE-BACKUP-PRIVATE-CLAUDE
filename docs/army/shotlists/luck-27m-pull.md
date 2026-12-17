# SHOT LIST: "THE LUCK x27,000,000 PULL" (editor ED4, 2026-12-16)

**Idea and length:** one KRAKEN'S chest opened live, the LUCK number climbing at every real stage and slamming in at the end with a shake. 17.4 s, vertical 9:16 (1080x1920). Built on the judges' 12/12 winner (reveal4 Fable film), trimmed from 49.6 s to about 14 s plus the 3 s logo.

## The numbers (python, `docs/DECISIONS.md` THE BIG LUCK SCALE)
LUCK = (true 1 in N)^1.5 x stage bonus (1 + endless stage / 100). Hero player: endless STAGE 20, bonus x1.20. Steps and weapon pools are the proposals in `tools/luck-scale.py`.
The number only moves at a resolve and never above what was earned. The Kraken's chest steps COMMON to LEGENDARY have chance 1.0, so the number is honestly flat across them (shown as a fast strobe, 0.4 s each).

| Stage (what resolved) | true 1 in N so far | LUCK shown |
|---|---|---|
| REGULAR chest | 1 in 1.6 | x2 |
| GOLD chest | 1 in 4 | x10 |
| DIAMOND chest | 1 in 11 | x44 |
| RUBY chest | 1 in 33 | x231 |
| DEEP-SEA chest | 1 in 111 | x1,405 |
| KRAKEN'S chest (the one you got) | 1 in 1,000 | x37,947 |
| UNCOMMON, RARE, EPIC, LEGENDARY (chance 1.0) | 1 in 1,000 | x37,947 (flat) |
| MYTHICAL (1 in 2 step) | 1 in 2,000 | x107,331 |
| CALAMITY (1 in 10 step) | 1 in 20,000 | x3,394,113 |
| WORLD ANCHOR (1 of 4 CALAMITY weapons) | 1 in 80,000 | **x27,152,900** |

Python check: 80,000^1.5 = 22,627,417; x1.20 = 27,152,900. Stage 20 is the smallest whole stage that lands at or above 27,000,000 (stage 19 gives 26,926,000, which would be shown ABOVE nothing it earned if rounded up).

**FLAG for the owner/main session (needs a decision before the build):** the brief says x27,000,000 is a true 1 in ~91,000. That is the all-chest MEDIAN CALAMITY (x27,350,427). A Kraken chest with the proposed 4-weapon CALAMITY pool is exactly 1 in 80,000 base. Recommended: title "THE LUCK x27,000,000 PULL" (round name), slam the true number x27,152,900, end line "a 1 in 80,000 roll". Never write "1 in 27,000,000". If the pool or steps change in the economy plan, re-run the python (one line: `N**1.5*1.2`).

## SHOT TABLE
Film = `docs/videos/reveal4-fable-kraken-calamity.mp4` (1280x720, 30 fps; seen as frames). All CROPs are a 405x720 window centred at x=640 (the chest sits at about x=640), scaled 2.67x nearest-neighbour. The big LUCK number is an OVERLAY (the film's own HUD text is too small), top band, y 120-420 of the 1920 frame, gold-green pixel type with a tier-colour outline. "In development" tag bottom-left on every gameplay shot, small.

| # | time | source | framing | on-screen text | voice | sound | why |
|---|---|---|---|---|---|---|---|
| 1 | 0.0-0.5 | film 30.0 s (teal spoke burst) + 33.3 s CALAMITY frame, 2 hard-cut frames, glitch/chromatic offset | ZOOM full 720 tall, CROP x=640 | "LUCK x27,152,900" stamped, shake | none | hit, then 0.1 s cut to silence | the most extreme frame first (the end, spoiled on purpose; the film's black-gap is the best "alive" frame) |
| 2 | 0.5-1.6 | film 3.0-4.5 s (moon, cyan eye opens, tentacles rise) | CROP x=640, eye at x~530 so shift window to x=560 | "ONE CHEST." + small "LUCK x1" | "One chest." | deep low drone, heartbeat | the dread, trimmed from the judged 9 s to 1 s |
| 3 | 1.6-2.9 | film 5.5-7.0 s, the chest-type strip (six chests) | FULL+BANDS: strip (x 100-1180) scaled to width 1080 in the middle, number band above | the number ticks x2, x10, x44, x231, x1,405 at 0.26 s each (chest lights up) | none | five rising tick notes, riser starts | the strip was the "best UI in all five" (Chris, Hana); the number climbs live |
| 4 | 2.9-4.1 | film 7.0-8.3 s, tentacle grabs the Kraken chest | CROP x=700 | **x37,947** slams in, shake. Label "KRAKEN'S CHEST: NEVER BELOW LEGENDARY" | "The Kraken's." | impact, riser out | the tentacle grab popped for the kids (judges); first 1-in-1,000 slam |
| 5 | 4.1-5.7 | film 13.7 s (UNC), 15.1 s (RARE), 16.5 s (EPIC), 18.0 s (LEG), 0.4 s each, hard cuts | CROP x=640 | tier word huge (UNCOMMON green, RARE blue, EPIC purple, LEGENDARY gold); number stays x37,947 and pulses | none | four fast hits, pitch up each | judges: fast colour step per tier works (E). Honest flat number. |
| 6 | 5.7-7.5 | film 23.0-25.0 s (MYTHICAL red, eclipse) | CROP x=640 | "MYTHICAL" + **x107,331** slam | none | riser, hit | number jumps x2.8 on a true 1 in 2 step |
| 7 | 7.5-8.0 | film 29.5-30.0 s (teal spokes), cut at 0.5 s | ZOOM centre | number frozen, ring of cyan lines; no text | none | SILENCE | silence before the peak; alive, never a crashed frame |
| 8 | 8.0-10.2 | film 31.5-34.0 s (CALAMITY title, vortex) | CROP x=640 | "CALAMITY" + "BEYOND MYTHICAL" small + **x3,394,113** slam, big shake | "Beyond mythical." | huge hit, sub-drop | the panel's peak (vortex to CALAMITY) |
| 9 | 10.2-12.2 | film 36.0-38.0 s (anchor rises, chest sparkles) | CROP x=640 | number rolls from x3,394,113 up (digits blur) | none | rising riser, no hit | weapon tail kept to 2 s (judges: power count <= 3 s) |
| 10 | 12.2-14.4 | film 44-47 s (anchor + card, F to A grade) | FULL+BANDS: card at middle, number huge above | **x27,152,900** slams, full-screen shake, "THE WORLD ANCHOR" below, "a true 1 in 80,000 roll" | "Luck. Twenty-seven million." (hold, calm) | biggest hit, 0.2 s silence then low boom | the climax: LUCK and 1-in-N land together (Marco) |
| 11 | 14.4-17.4 | LOGO REVEAL 3 s | full frame | DREADTIDE; the end frame is the cyan spoke burst so it loops into shot 1 | none | logo hit, tide wash | loop |

Voice total: "One chest." "The Kraken's." "Beyond mythical." "Luck. Twenty-seven million." = 8 words. Old sea captain, calm. Alt: drop shot 4's line if it crowds.

## First 2 s, frame by frame (30 fps)
- f0-f5 (0.0-0.17 s): black cut to the teal CALAMITY frame with "x27,152,900" already huge, 6 px shake. Impact.
- f6-f14 (0.2-0.5 s): glitch, number scrambles, cut.
- f15-f48 (0.5-1.6 s): night sea, moon, cyan eye opens; "ONE CHEST." drops; LUCK x1 small.
- f49-f60 (1.6-2.0 s): strip appears, number starts ticking x2, x10 (a counter at 0.26 s a step is legible at phone size).

## Where viewers swipe, and the fix
- 4.1-5.7 (the tier strobe): number flat, the most likely drop. Fix: 0.4 s cuts, a pitch-up hit each, the screen colour changes every cut, "never below LEGENDARY" line.
- 7.5-8.0 black-ish gap: Karen "thought it crashed". Fix: 0.5 s only, cyan lines moving, the number still on screen.
- 9-10 weapon tail: the slow part of every judged clip. Fix: 2 s, number rolling, no power count.
- Logo 3 s: fixed by the brief.

## Weakest second
About 5.0 s (the UNCOMMON to RARE strobe): the only stretch where the number cannot honestly move. Not fixable without lying, so it is kept at 1.6 s total.

## Runner-up shots
1. `army/a10/watch.png` 22.0-22.5 s slot digits rolling x026422 to x311,040 (old scale; used the new numbers instead).
2. `army/b07/watch.png` 11.5 s black ring-void into the chest (would replace shot 7 but 5.8-7.3 s of b07 is dead air).
3. `army/b15/watch.png` 27.0 s purple tentacle under the full moon (a stronger shot 2, but a different chest style from the film).

## NEW shots
None. Only the overlay numbers, the rolling digits and the title cards are built new; the footage is the judged film. Honesty: gameplay shots carry "in development"; no player names, chat or viewer counts.
