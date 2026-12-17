# NOTES: REVEAL v3 (brief 111, experiment E2). Opus 5.5 helper, 2026-12-16
Page: `chest/reveal3.html` (`?film=gold|regular`, `?speed=1.5`, `?t=<ms>` freeze). Code: `reveal3.js` (painters copied from animatic.js; animatic.* untouched).
API: `window.R3 = { ready, film, t(), seek(ms), beats(), lum(), render(ms), tap(), errors() }` (ms = real ms, i.e. already multiplied by speed).

## What was built
- GOLD -> LEGENDARY -> A: WIDE tell + ladder (2x) -> spout throw with a one-turn spin (2x, scene tilts 24 art px) -> CLOSE-UP 4x landing (squash, hit-stop 120, 1 art px jolt, GOLD CHEST 2 / 6) -> ECU 6x lock, pulses at 1900 / 2500 / 3000 / 3400 (taps add pulses), freeze 600 -> MEDIUM 4x climb (COMMON, UNCOMMON, RARE 120 ms each; each adds a layer: seam light, pillar, motes) -> EPIC with a push to 6x, 600 -> LEGENDARY 4x, slow motion 25%, letterbox, beam, then the word 100 ms later, 900 -> clue card 6x (polearm silhouette) -> grade close-up 6x (F E D C B, 90 ms each, stops on A, hit-stop 150, 6 art px stamp, dust), 700 -> result card 4x (0 / 250 / 500 / 750 / 1000 ms) held 1,500 -> victory hold (wide) until a tap.
- REGULAR -> COMMON -> D: one wide shot; rattles at 100 / 400, lid pops 600, COMMON + ladder 1 / 6 at 720 (400), cutlass pops and turns 1120-1320, name + D seal + -8% at 1320, held 1,500.
- Gold chest RE-BAKED with CHESTBIG.bake (genome h 4 -> 12): 108 x 83 art px, so the 4x close-up is 46% of the frame without scaling a sprite.
- Grade seals use MATERIALS, not rarity colours: F rope, E oak, D driftwood, C iron, B bronze, A silver with a double ring; letters cream #F4ECD8 with a 4 px outline.

## Deviations from the brief's table (the table's windows do not add up; I kept every hold and moved the windows)
- The climb needs 3 x 120 + 600 = 960 ms (table window 600); the grade needs 450 + 700 = 1,150 (window 900); the ECU's 600/500/400 intervals need 1,500 (window 1,400, the 300 interval is not used: the 4th pulse is frozen instead). Result: full result at 8.71 s (target 8.0 +/- 0.8), end of result hold 10.21 s.
- The reaction face cut (optional, "at most one") is NOT in: it would add 500 ms.
- The result card's five elements 250 ms apart are as specified; the hold table FLAGS them (attentional blink rule, 500 ms).
- `?speed` scales the whole timeline (in-betweens too), not only holds and gaps.
- Ladder and words are screen-res UI over the 4x/6x scenes; the ladder is shown only in 2x wide shots.

## Measured (2026-12-16, Playwright, files `reveal3-holds-*.json`, dumps `reveal3-dump-*/`, sheets `reveal3-*-sheet.png`)
- Errors / console errors / failed requests: 0 / 0 / 0 (both films, live play + seek).
- Gold: result complete 8.71 s, hold end 10.21 s; Regular: result 1.32 s, hold end 2.82 s.
- Shortest must-read gap: 250 ms (result card, as specified; 4 flags). Elsewhere >= 600 ms (gold), 600 ms (regular).
- Chest share in close-up: 83 x 4 / 720 = 46%. Grade seal share: 44 x 6 / 720 = 37%.
- Luminance flips (frame-to-frame mean change >= 0.10): max 2 in a rolling second (gold, at the climb cut 4000 and the beam 4967); regular 0.
- pixelgrid: chest close-up 100% (30 colours), result weapon 100% (36), ECU frame 100%.
- Tap tests: a tap in the lock shot adds a pulse and does not move time; a tap at 1.5 s jumps to the result; `?speed=1.5` scales the beats (result at 11,565 ms).

## Weak / not checked
- The clue silhouette (lighthouse lance at 0 deg) reads as a short club/bottle, not "a long polearm".
- LEGENDARY at 4x shows the chest smaller than EPIC at 6x: the peak shot is less of a close-up than the rung before it.
- The spin in the throw is a width flip (front, narrow, edge, back) and looks thin mid-flip.
- Not checked: real-time frame rate on a slow PC, HIS look, the kraken film (out of scope), variety between runs (one version of each beat).
- Hard to port: smooth light pillars/glows (gradients), canvas text scaled horizontally for the spinning letter.

## FIX ROUND (lead's verdict KEEP, 2026-12-16; supersedes the timings above)
- Gold: pulses 500/400/300/250 (1700, 2200, 2600, 2900, 3150), freeze 500, climb in-betweens 100, throw 400 ms, grade spin 50 ms per letter. Landing holds unchanged. Full result 8.28 s, card hold ends at 9.78 s, then the reaction cut and the victory hold at 10.28 s.
- Result card: the weapon (2 silhouette frames, then filled) and the NAME together at 0 ms, ATK at +600, +38% at +1,200; the A seal on from 0. A beat that stays on screen ends at the card hold's end.
- Clue: a drawn polearm (shaft 3 art px, lamp head, spike, butt cap), 75% of the frame height, inside the letterbox.
- Throw spin: widths 1 / 0.8 / 0.6 / 0.8 / 1 (never under 60%).
- Reaction: one 500 ms full cut to the captain's face (eyes wide, grin; the skill-card portrait from slice2/hud-card-tide.png, read only) after the card hold.
- Regular: COMMON + ladder held 500 ms; the cutlass is re-rasterised at art scale (k 2, a copy of the m4 def; drawn 1:1 on the 2x scene); result at 1.42 s, its name held 1,500 ms.
- Checks: tools/beatcheck.py OK on both (gold --tier top, regular --tier common; regular's result is tagged "landing" (ladder total 1,920 ms), because "final" (+1,500) cannot fit a 2.0 s common); errors 0; max flips 2/s; pixelgrid 100% (chest close-up, result weapon, clue, regular cutlass).

## B17: THE KRAKEN FILM (2026-12-16) ?film=kraken and ?film=kraken&seen=1. Gold and regular unchanged (same frames).
- First time: eye 1200, ladder ignites 6/6 at 2300, the arm offers the chest 2200-3000, close-up 4x lands 3000 (chest 94 art px = 52%), Brakka turns to the chest 3600, beak lock 6x pulses 500/400/300/220 (a tap brings the next pulse early; everything after shifts earlier, outcome fixed), still beat 500 (a drop hangs), climb 100 ms in-betweens, MYTHICAL 6220 (crimson moon, 700), falter 400, CALAMITY: maelstrom moves first 7320, two-tone impact frame 66 ms, word + 1 in 80,000 7420 (1,200), anchor clue 8700 (77% of frame), S at 9440 (900), result 10340 / +600 / +1,200 = 11.54 s, reaction 500, victory.
- Repeat: no offering, no falter, pulses 400/300/220; full result 8.49 s.
- beatcheck: repeat --tier top OK; first --tier first FAILS LENGTH (13,040 > 12,000): the checker adds the 1,500 final hold, so a result finishing at <= 12.0 s (the spec) can only pass if it finishes at <= 10.5 s; the spec's own holds put it at >= 10.9 s.
- Errors 0; max flips 1/s; pixelgrid 99-100% (chest close-up, anchor clue, result weapon, S seal rim; the S letter is font text).
- Weak: the arm is drawn from straight segments; the two crew busts in the reaction do not show wide eyes; the impact frame reads as a negative image.
