# Brief 127: THE LUCK COUNTER (LUCK xN), five MOTION variations from the reference boards. Written 2026-12-16 16:09 UTC by Opus 5.5 (owner entries 170, 171; replaces the withdrawn brief 123).
WHY, his words: "The luck meter should show like 1X at the start, if you get a good chest, it has to be a cinematic movement on the luck meter thats addicting to look at and cool, it must pass VISUAL tests to look good, if your chest gets an upgrade like said above the luck meter goes up and up" (170). "Its a luck meter, have you not seen luck in any roblox game like snipe for animals or all those egg games?" (171). Brief 123 invented in-world objects (capstan, compass, lantern...); he rejected that. This brief builds the GENRE'S counter, as the reference games draw it, made beautiful.
WHERE IT SITS: docs/atlas/CLIMB.md section 6 (read the whole file: the counter feeds THE CLIMB, the headline).

## Read first (only these)
1. docs/atlas/CLIMB.md; docs/briefs/PACK-CHEST.md (binding); docs/briefs/ART-DIRECTION.md rule 3 (rarity colours) + RECONCILIATION (conventions win over the theme).
2. THE REFERENCES (look at every board, read every NOTES.md): docs/research/references/snipe/ (board1_luck_counter_values.png is THE reference: "Luck x1" top-centre with a clover each side, ~7% of the screen height at x1; at x360+ the number splits onto its own line and grows to 15-25% of the height; each die's "xN" pops above it as it lands), eggs/ (board4: "x4.25 Luck" lines, BGSI's luck pills, Nice!/Insane! tags, "1 in N" under the result), rng/ (rngheroes: one constant green; other_rng_games: Roll For Units' chips x2 green, x4 blue, x8 purple, x16 pink, x32 red; Sol's "x2 Luck Ready").
3. The font: 'Jersey 25' (docs/redesign/v3/fxkit/pages/shared/jersey25.woff2), as the game HUD uses it.

## Files you own (and ONLY these)
NEW folder docs/redesign/v3/fxkit/pages/fight/lab/luck/: luck.html, luck.js, NOTES-luck.md, outputs luck-*, dumps in luck/dump-v<N>/. luck.js exports window.LUCKC = { create(ctx-or-canvas, opts) -> counter { set(value, cause), draw(ctx, t), odds(nextName, oneIn) } } so the climb film can plug it in later.

## The scene (identical for every variant, so they can be compared)
1280x720, the deck at dusk (docs/redesign/v3/fxkit/pages/fight/lab/chest/deck-*.png), a placeholder chest drawn simply in the centre (a dark box with a glowing seam; the real chest is being made in brief 131, do not draw a new one). ONE scripted sequence, 14 s, on a loop (?v=1..5):
0.0 s LUCK x1 shown. 1.0 s the chest lands: cause "GOLD CHEST x4" -> LUCK x4. 3.5 s THUNDERSTRUCK starts: strike 1 "x2" -> x8, strike 2 "x3" -> x24, strike 3 "x5" -> x120 (strikes speed up: 1,400 / 1,000 / 700 ms apart). Under the chest the odds line follows: "NEXT: EPIC 1 in 7" -> "1 in 3" -> ... (use tools/climb-sim.py's numbers; any honest-looking sequence is fine for the prototype). Then hold 3 s, then a second loop at huge values (x10,000 -> x86,400 -> x311,040) to test the size growth.

## The five variations (far apart)
1. SNIPE: "LUCK x1" top-centre with a clover mark each side; each cause pops ABOVE the counter as its own "x3" (bigger, punchy), flies into it; the counter swells and ticks; at big values the number drops onto its own line and grows (Snipe board1).
2. HIS COUNT (his 161: "the numbers might go up like 12345, then a jump to like 12"): on each cause the number COUNTS up visibly (x8, 9, 10, 11...) with ticks accelerating, then SLAMS to the final value with a punch, hit-stop and a burst.
3. CHIPS (Roll For Units): each cause stays as a chip in a row ("x4 GOLD" "x2" "x3" "x5"), and the chips multiply into the big total beside them; chip colour by size of the multiplier.
4. ONE GREEN (RNG Heroes): a calm constant green chip with a clover, always the same size; it does NOT grow; it punches (scale 1.25 -> 1) and flashes on each change; the odds line is the star.
5. YOUR OWN: the best idea you have after studying the boards, far from 1-4.
Colour: no rainbow (ART-DIRECTION rule 3, his 097). Green with a clover is the genre's sign for luck and is allowed; if a variant steps colours by size, say in the notes whether it could be confused with the rarity colours.

## Motion and craft (numbers)
Anticipation 2-4 frames before each change (the counter dips/squashes), impact 1-2 frames + hit-stop 60-100 ms, follow-through 6-10 frames (overshoot and settle); numbers drawn with a thick dark outline + a 2-px drop shadow, on no plate or a soft plate (variant's choice); whole pixels for the text position; no blurry scaling of pixel text (scale in whole steps, or use the font at sizes rendered crisp); sparkle particles are small hard pixels, not soft blobs.

## VISUAL TESTS (his 170: "it must pass VISUAL tests"; report every number)
- LEGIBLE: the number's cap height at x1 >= 28 screen px; contrast: text vs the sky behind it, with its outline, readable (report the luminance contrast of fill vs outline, and outline vs the sky).
- EYE: python3 tools/salience.py on a frame mid-change and a frame at rest (with --out): the counter should be a hotspot DURING a change and NOT out-pull the chest at rest (report both shares).
- MOTION: a 30 fps dump per variant, python3 tools/motionlint.py luck/dump-v<N>: no frozen stretch during a change, 0 hard cuts.
- STRIP: luck-strip-v<N>.png = 36 CONSECUTIVE frames around strike 3 (every frame, labelled ms). LOOK at it: is every frame part of a motion? does the cause read before the total changes?
- SIZE: one frame at x311,040 per variant: does it fit, does it still read, does it cover the chest?
- One overview luck-sheet.png (6 frames per variant).

## Do NOT
No sound, no phone, no publishing, no edits outside your folder, no new chest art, no rarity hue changes, nothing that costs money. Never read env files or keys. Times only from date -u.

## Report (under 150 words, weakest first)
Per variant: the visual-test numbers, what reads worst; your pick and why; what you did NOT check.
