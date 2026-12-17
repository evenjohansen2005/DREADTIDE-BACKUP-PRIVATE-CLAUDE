# D2 THE BOLD: the chest reveal (brief 140). Opus 5.5, started 2026-12-16 17:34 UTC
Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d2/reveal.html. Toolkit: kit/ (README.md there).

## My variant (brief 140 section 5, D2)
The SHATTER black screen (the frame freezes, goes grey, cracks, falls away in shards; and on the way back the BLACK itself shatters open onto the maelstrom),
the WOODBLOCK MYTHICAL (after the 6-frame black flash the picture becomes a 3-colour print: black, blood red, bone, with claw waves),
FRAME-RATE ESCALATION (sprites and particles animate on 3s at COMMON/UNCOMMON, on 2s at RARE/EPIC, on 1s from LEGENDARY; the CALAMITY reveal is a held painting with only its rings turning),
the 6-frame BLACK FLASH at MYTHICAL (kept dark so it does not break the flash guard),
PREMIUMS (whales instead of fish, the kraken's wink, LEGENDARY at dawn, the skull maelstrom).
The eyelid exists too (switch), so the lead can compare with D1.

## Decisions (with reasons)
- Chest TYPE -> round 2 family: REGULAR = r2c (the arched classic; its iron COMMON rung is the humblest), GOLD = r2b (the pirate hoard with the skull lock: pirate gold), DIAMOND = r2c + baked frost crystals and ice mist (the born-from-ice arrival carries the type), RUBY = r2a (it IS "the ruby heart"), DEEP-SEA = r2c + baked barnacles and weed, dripping, KRAKEN'S = r2d (the kraken's own chest, arms on it). Every type starts at its COMMON rung (DECISIONS: every chest starts at COMMON) and wears the same ladder dress per tier, so the climb is always seen on the chest itself. Fable's reveal4 family is six good TYPES but has no per-tier dress (only the heart gem), so the ladders win for this film.
- Symmetric suspense: the strain before a seal snaps depends only on the CURRENT tier and on whether it is the last seal, never on the outcome. Every tier's build (LEGENDARY's golden cracks, MYTHICAL's storm) plays AFTER the snap has surged, so it is a promise already kept.
- Omens (gold shoal, red shoal + shadow, fleeing fish) appear only before a seal that WILL climb to that tier, and not always (a rolled chest shows each about 3 in 5 times; the seven presets always show theirs), so their absence never means "no".
- MYTHICAL's storm never calms before the next seal resolves: the calm happens only at the OPEN. (Caught by the symmetry test: an earlier version calmed the storm when no CALAMITY was coming, which was a tell.)
- The counter only ever shows REAL numbers (army a10 fault): a pop COUNTS UP from the old luck to the new; no random reels, no backwards roll; the pre-black strain is shake + cracks on the real number.
- ONE PIXEL SIZE PER SHOT (lead fault 5): the scene is built at 2 px per art px and the camera's base shot is z = 2, so chest, captain, seals, world and effects all show at 4 px; the EPIC punch-in is 6 px; the wide shots (the KRAKEN'S delivery, the golden-hour hold after the sunburst) are 3 px. The cut-in panels and the words are a screen overlay at 2 px (the artists drew the panels for 2x).
- CALAMITY gets its OWN arrival picture (lead fault 2: every army break ended on the chest-in-a-hole): after the fall into the eye we come up onto the deck and THE SEA HAS STOOD UP: the maelstrom is a turning wall of water filling the sky behind the ship, the deck navy with teal rims, the chest hanging huge in teal light, CALAMITY built from waves. Then the sea lies back down (vsink) and the chest crashes onto the deck in a teal, ringed-moon world (the afterglow).
- The MYTHICAL print keeps the CHEST IN FULL COLOUR (army a07: the only coloured thing on screen), raised into the print against the kraken's posterized eye, framed by the posterized arms; the print ends with an ACTION, the TEAR (army a06): a jagged rip sweeps across and the blood night bursts through.
- LEGENDARY's match-cut (army a08): the gold speed lines behind the captain's lit face stretch across the screen and become the sunburst's rays.
- The shatter's cracks start at the COUNTER (it caused the black: it froze mid-crack inside the frozen frame and falls with the shards); the first teal pixel lights where the chest was (continuity).
- The KRAKEN'S delivery eye is pale moon-gold, not teal (army a14: teal before the climb would hint at CALAMITY).
- Credits: army round 1 ideas used: a01 (freeze + counter in the break), a02 (glass shatter, the black cracked teal), a06 (print ends in an action), a07 (chest the only colour), a08 (speed lines become the sunburst), a10 (honest counter, the luck stream as the cause), a14 (moon-gold delivery eye).

## Variants on the page (buttons, no URL typing)
BLACK: SHATTER (default) / EYELID. MYTHICAL: WOODBLOCK (default) / BLOOD NIGHT. FRAMES: ESCALATE (default) / FLAT. PREMIUM: OFF / RARE (seeded, about 1 in 5-7 per eligible moment) / ALL (gold WHALES at the LEGENDARY omen, the kraken's WINK, LEGENDARY at DAWN (placeholder band sky), the SKULL maelstrom (placeholder foam skull)). 1 IN N: ON (default, owner 184) / OFF. SEALS: AUTO / TAP (each seal waits up to 1.2 s; a click breaks it; input is ignored inside the black). SKIP lands on the end card and holds (disabled on path 6, the first CALAMITY). ROLL A CHEST: an honest roll with the fitted seal chances.

## Numbers (2026-12-16 ~19:00 UTC; films: 30 fps via seek, dump/film.js; checks: dump/analyze.py, dump/symmetry.js, tools/wb/gpucost.js, tools/pixelgrid.py)
| path | end card at | stills >= 400 ms | cuts (planned / unplanned) | big flips max per s | black | word holds (ms) | salience at each tier hit |
|---|---|---|---|---|---|---|---|
| 1 REGULAR COMMON | 8.5 s | 3 (seal waits, the counter nod) | 6 / 0 | 0 | - | - | - |
| 2 GOLD RARE | 13.1 s | 3 | 8 / 0 (the RARE light's 3 steps counted as planned) | 0 | - | UNC 3140, RARE 1280 | chest hottest x2 |
| 3 DIAMOND EPIC | 16.3 s | 5 | 11 / 0 | 0 | - | UNC 1900, RARE 2710, EPIC 2930 | chest hottest x3 |
| 4 THUNDER LEGENDARY | 23.0 s | 2 | 22 / 0 | 2 | - | UNC 5060, LEG 3900 | chest hottest x2 |
| 5 KRAKEN MYTHICAL | 34.4 s | 4 (the delivery's opening stillness, 0.86 s) | 27 / 0 | 2 | - | RARE 2332, EPIC 3918, LEG 7760, MYTH 4170 | chest hottest x4 |
| 6 FIRST CALAMITY | 48.4 s | 6 (incl. THE BLACK, a named hold) | 58 / 10, all 10 inside the maelstrom fall (the turning rings change > 55% of pixels per frame; the 3 stage cuts are under foam wipes) | 2 | 1,250 ms pure black inside 1,815 ms near-black (the shard tail) | ... MYTH 4660, CAL 5600 | chest hottest x5 (CALAMITY: 43% of salience in 10% of the frame) |
| 7 REGULAR to MYTHICAL | 21.3 s | 5 | 19 / 0 | 2 | - | UNC 2620, EPIC 5880, MYTH 2600 | chest hottest at EPIC and MYTH; at UNCOMMON the captain is hotter (PARTLY) |
- SYMMETRIC SUSPENSE (dump/symmetry.js): GOLD S2 climbs vs holds: 20 frames, 0 pixels differ before the resolve, 15,584 differ at it. KRAKEN'S S5 (MYTHICAL try): 28 frames, 0 before, 397,562 at. KRAKEN'S S6 (CALAMITY try, last seal): 37 frames, 0 before, 428,329 at. PASS (with the omens switched off: an omen appears only before a certain step, the ratchet).
- FLASH GUARD: every path <= 2 big brightness flips in any second (the sheet guard also demotes extras to outline flashes). PASS. The BLACK FLASH stays dark on average (one flip in, one out). No full-screen white anywhere.
- GPU cost (tools/wb/gpucost.js, 30 s): PASS, reads 0.2/s, filters 0, new canvases 56.7/s, but that window includes the page's boot and its warm-up pass; measured after ready, the film creates about 2.4 canvases/s (glyphs and weapon angles seen for the first time). 0 errors.
- Pixel grid (tools/pixelgrid.py): the KRAKEN'S chest in the LEGENDARY sunburst, grid 4: 98% PASS; the chest at EPIC, grid 4: 96% PASS; a crew bust in its panel, grid 2: 100% PASS.
- Lengths vs the loop-5 budgets: 1: 8.5 s vs ~6; 2: 13.1 vs ~12; 3: 16.3 vs ~13.5; 4: 23.0 vs ~19; 5: 34.4 vs ~32; 6: 48.4 vs ~45; 7: 21.3 vs ~25. Paths 1, 3, 4 are still 15-40% over (the temper is inside these numbers).
- 0 page errors, 0 console errors, 0 failed requests on all seven films and in live play (tap mode, EQUIP, SKIP, ROLL tested).

## His asks and the loop-5 tests
1. Luck pops on every change: MET. Squash, leap 24-64 px, shake, honest count-up, sparks, land, on the type pop and every THUNDERSTRUCK strike (path 4 at ~2.5-4.5 s); levels by magnitude; the stream into the chest at every strain; fire at MYTHICAL; shatters into the black; returns teal.
2. No odds during the climb: MET (no NEXT, no %, no 1 in N until the end card). 1 in N on the END card for EPIC+, rolling up and landing with a bounce: MET (path 6: "1 in 311,040" = his loved number, by chance of the maths: CALAMITY per chest 1 in 7,776 x the S grade 2.5%).
3. LEGENDARY vs MYTHICAL differ: MET in stills (reveal5-LvsM.png: gold flood + sunburst + joy panels + coins vs a 3-colour print with the full-colour chest, the eye, terror panels, the arms). Not tested with blind judges.
4. The black screen: MET by measure (1.25 s pure black, input frozen, pixel, line, the black cracks open). Whether it is "the most spectacular moment" is for him.
5. Not too fast, a cause for every upgrade: MET by measure (every word >= 1,280 ms; >= 3,900 from LEGENDARY; every step after a seal strain with the luck stream).
6. Smooth and planned: PARTLY. No unplanned cuts outside the maelstrom fall; stills only at named holds and short seal waits; but path 6 has 10 flagged frames in the fall (rings), and the low paths have 0.4-0.7 s waits.
7. Good looking, real chest, flat 2D, one pixel size: PARTLY. The chests, busts, seals, creatures and world are the artists' and round 2's (good); one pixel size per shot except the overlay panels/words; LOW QUALITY still: the DIAMOND/RUBY/DEEP-SEA arrival effects (code shapes), the dawn and skull premiums (placeholders), the CALAMITY open's teal water-shape (a flat silhouette), and the open chest at CALAMITY (ladder-open-7) is small next to the beam.
8. The grade: MET. The temper 2.5-4.7 s by grade and tier (slower after LEGENDARY+), POWER the biggest number, EQUIP NOW / COLLECT (COLLECT becomes the big one when the weapon is weaker), nothing on a timer.
9. The kraken only with a job: MET (delivery 1.5-4.7 s of path 5/6; MYTHICAL witness (eye + arms) for 3.5 s; gone at CALAMITY).
10. Every hint a real promise; symmetric suspense: MET (measured above).
11. Flash guard: MET.
12. The chest changes on every step: MET (the round 2 ladder dress swaps under each hit; reveal5-ladder.png).
13. Arrivals differ per type: MET (dropped, comet streak, born from ice, descends through a crown, a waterspout, the kraken's arm); the middle three are LOW QUALITY art.
14. A new dimension per tier: MET (object, colour veins, light ring + tint, float + the first camera punch, the whole frame + the people, nature turned into a print, the screen itself breaks).
15. Seven paths with budgets: PARTLY (all seven run; four are over budget).
16. Equip now with Collect to the side, no timer: MET.
