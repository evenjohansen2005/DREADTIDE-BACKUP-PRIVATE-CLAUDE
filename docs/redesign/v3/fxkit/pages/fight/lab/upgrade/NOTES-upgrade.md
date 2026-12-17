# THE UPGRADE WITH A CAUSE (brief 121, experiment E11). Opus 5.5 helper, 2026-12-16 16:14 UTC. Dev files; nothing published.
Open: `http://127.0.0.1:8765/fxkit/pages/fight/lab/upgrade/upgrade.html?v=1..5` (`&speed=1.5` slower, `&clean=1` hides the bar, `&t=<ms>` freezes a frame; click = replay).
API: `window.UPG = { ready, v, len, t(), seek(ms), render(ms), play(), beats(), freezes(), wordPx, errors }` (ms = real ms = film ms x speed). Every frame is a pure function of the time.

## Files (mine only)
`upgrade.html`, `upgrade.js` (everything), `upgrade-dump.js` (30 fps dump), `upgrade-strips.py` (strips + sheet), `upgrade-flips.py` (luminance flips),
`upgrade-strip-v1..5.png` (two 36-frame consecutive strips each: the EPIC impact and the LEGENDARY impact), `upgrade-sheet.png` (6 frames per variant), `dump-v1..5/` (every frame at 30 fps + `meta.json`: beats, freezes, errors).
Reused READ ONLY: `../chest/deck-*.png` (the fight page's deck at dusk), `../chest/evo/{genome,chestgen,chestbig}.js` (CHESTBIG.bake), `../../../shared/people.js` (crew, captain), the Jersey 25 font.

## The scene (same for all five)
1280 x 720 = a 320 x 180 art canvas at 4x: ONE pixel size for everything (deck, chest, crew, foam, bolts, words; `tools/pixelgrid.py <frame> 0 0 1280 720 4` = 100% on the 4 px grid, checked on v1, v4, v5 frames). The deck is a 1:1 window (x 40, y 100) of the 640 x 360 deck layers, so no resampling.
The chest stands centred, feet at y 126 (70% down), 48% (RARE) -> 52% (EPIC) -> 55% (LEGENDARY) of the frame height: it GROWS each tier (his 156) by a re-bake, never a scale; the growth lands as a squash -> stretch -> overshoot -> settle "pop" (5 frames) on the impact.
No zoom, no cuts. The camera only shakes (whole art px, decaying, mostly horizontal) and in v4 drifts 1-2 art px with the swell. Words are pixel letters on the art grid (Jersey 25 thresholded, 1 art px ink + shadow), 19 art px = 76 screen px tall, below the chest on the deck; RARE at the start, EPIC / LEGENDARY only after the flood, popped in (50%, 125%, 110%, 100%).
Every upgrade: the CAUSE (anticipation -> impact frame -> hit-stop 60-120 ms -> follow-through) -> the chest swaps to the next tier under the impact -> the colour FLOOD (450-560 ms: the new light spreads from the cause, the old gives way, continuous at both ends) -> the word, held. Motes, a breathing glow and the cause's after-effects keep every hold moving.

## DEVIATION from the brief (read this)
The brief says "reuse chests.js". Its pixel chests are ~30 art px tall: at the brief's fixed 4 screen px per art px that is 17% of the frame, not 45-55%, and drawing them bigger would mix pixel sizes (R0). I used `CHESTBIG.bake` instead: the same genome as chests.js's tier picks (its seed 0 = chests.js "regular A") re-baked big, the generator reveal v3 used for its 46% close-up. Genes used: w 20/24/28, h 15/17/19 (h above 12 is outside the generator's normal range; it bakes fine), gem-eye lock (the eye carries the rarity colour), EPIC adds corner caps, LEGENDARY adds gold trim; v1's LEGENDARY = iron + gold trim (the lightning chest); v4 adds barnacles -> coral crown -> pearls. Nothing was redrawn by hand; the lid/body are split from the bake so the lid can lift, slam and open. If the parallel chest redraw lands, swap `bakeStage()`.

## The five (wall ms at speed 1; per upgrade = cause start -> flood end)
| v | cause | upgrade 1 | upgrade 2 | two upgrades | film | words held (full size) |
|---|---|---|---|---|---|---|
| 1 THUNDERSTRUCK | storm gathers 150-750; strikes at 1100 / 2080 / 2860 (gaps 900, 700), then 5040 / 5630 / 6070 / 6460 (500, 350, 300); wind-up 6460-7050 (it levitates, trembles, sparks rise); MEGA bolt 7050; planks burst -> the lightning chest | 3.34 s | 3.29 s | 7.7 s | 10.0 s | EPIC 1,350, LEGENDARY 2,050 |
| 2 BANDS BURST | bulging from 400; 3 rivets pop; lid lifts + slams twice (a PURPLE glimpse in the gap); the middle band SNAPS 3030 (smear, halves spin away); then 5 rivets, 2 slams, a 400 ms swell, TWO bands + the lid blows open 7430 | 3.20 s | 3.38 s | 7.7 s | 10.25 s | 1,350 / 2,000 |
| 3 LOCK TUMBLERS | a brass dial ON the chest (34 art px), number 18 px font: clicks 1-5 (280 ms, wind-back, overshoot, 1 px jolt), wind-up, spin, rolls to 12 = EPIC (2550); clicks 13-20 accelerating (230 -> 120 ms), half-turn wind-up, 8-turn spin, 30 = LEGENDARY (6900) | 2.73 s | 3.26 s | 7.2 s | 9.7 s | 1,350 / 2,000 |
| 4 THE SEA GIVES | the sea swells (the chest rocks), a wave laps the rail, the sea inhales, a wave curls and pours down over the chest like a curtain (hidden 3 frames), surge drains: CORAL + purple; the sea pulls back, a GIANT wave fills the sky (shadow, the crest hangs), curtain crash: PEARLS + gold | 2.85 s | 2.80 s | 6.9 s | 9.4 s | 1,350 / 2,000 |
| 5 CREW PRIES IT | Brakka and Wren jam crowbars (400-900), heave twice (hands up = anticipation, down = lever, strain jitter, the lid creaks 1-3 px), the lid CRACKS a finger-width at 2600 (purple blasts out, crew knocked back); the captain runs in 4280, crouches 450 ms, leaps, KICKS 5830 (smear), the lid flies open | 2.79 s | 2.28 s | 6.2 s | 8.8 s | 1,350 / 2,000 |
Escalation (his 153 "up and up"): every second upgrade has more hits, a faster build, a longer hit-stop (110-120 vs 70-100 ms), a bigger shake (4-6 vs 2-3 art px), a bigger impact frame and a bigger flood.

## Checks (2026-12-16, headless Chromium, server 8765; repeat: `node upgrade-dump.js N dump-vN`, `python3 tools/motionlint.py .../dump-vN`, `python3 upgrade-flips.py dump-vN`, `python3 upgrade-strips.py`)
- Page errors / console errors / failed requests: 0 / 0 / 0 for v1..v5 (1.5 s of live play + every seek), and v3 at speed 1.5 (14.6 s film, beats scaled).
- motionlint, all five: still runs >= 400 ms: 0 (0% still); hard cuts: 0; focal motion mean 9-18% px/frame.
- Luminance flips (mean luma change >= 0.10 between frames): v1 4 in the film (max 2 in a rolling second), v2 2 (1), v3 2 (1), v4 0, v5 1 (1). Nothing white full-screen (the only white is the chest's 1-frame impact silhouette).
- Hit-stops (from `UPG.freezes()`): v1 80 x3, 90 x4, 120; v2 60, 70, 90, 80, 80, 120; v3 100, 120; v4 70, 110; v5 80, 120.

## His lines -> where they are met (frame times in the strips)
- "why did it upgrade": the cause is on screen before every new colour: v1 bolt 2867 -> purple flood from 2933; v2 band snap 3033 -> 3067; v3 the dial lands 12 at 2567 -> 2600; v4 curtain 2400-2567 -> coral + purple from 2633; v5 crack 2600 -> 2633. Glimpses BEFORE the flood are causes too (v1 purple crack light after strikes 1-2; v2 the gap during the lid lifts).
- "choppy, not planned": every strip is 36 consecutive frames with anticipation (v1 leaders 2733-2867, v2 bowing band 2867-3000, v3 wind-back before every click, v4 the curl 2267-2367, v5 hands up 1850-2050), impact + hit-stop, follow-through (sparks, halves, foam, planks 7167-7500). The chest never jumps by a cut; motionlint 0 cuts.
- "INSANELY fast": each upgrade 2.3-3.4 s; each word held >= 1,350 ms; two upgrades 6.2-7.7 s.
- THUNDERSTRUCK (157): v1, strip 2 (7050 MEGA bolt, 7133-7500 planks burst off, the iron-and-gold lightning chest with crawling gold arcs).
- "12345 then a jump to 12" (161): v3, strip 1 (2133-2533 the roll 5 -> 12, landing 2567), sheet frames 1933 ("5") and 2667 ("12").
- "goes up and up": see Escalation above; compare the two strips of each variant.

## Weak (my eye; not judged by fresh eyes)
- v5 is the weakest: the crew are 58 px next to a 90+ px chest (they look small); the captain's "kick" is the people.js attack pose (reads as a punch); the opened lid is a flat lit block (v2 too).
- v4: foam clumps read a little like cotton/cloud puffs; the giant wave's face is a flat dark band until it falls.
- v1: the U2 cracks blow out to a big gold glow (the chest reads as burning); the planks fly as many small chips.
- The flood is light laid on the chest + pools; it reads as "lit", not as the material changing (only v1/v4 change the material).
- Words sit on the busy deck planks (readable thanks to the ink outline, not tested on him).
## Not checked
His eyes; real-time frame rate on a slow PC (draw is per-pixel fills: fine headless, unmeasured); fresh/blind judges; the final EQUIP / COLLECT screen (out of scope); phone (banned); sound (banned).
