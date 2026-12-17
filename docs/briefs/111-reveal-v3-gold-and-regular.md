# Brief 111: REVEAL v3, the Gold LEGENDARY A film and the Regular COMMON D film, ANIMATED. Written 2026-12-16 14:56 UTC by Opus 5.5 (owner entries 162, 165, 166, 167; experiment E2 in docs/atlas/EXPERIMENTS.md).
GOAL (what he will SEE differently): a Gold chest reveal that plays like a short silent film (~8 s): he KNOWS early that Gold is good (the ladder), feels a held breath, sees LEGENDARY confirmed in slow motion, sees the grade A as an event in its own close-up, and ends on a big, held image of the weapon; next to it a Regular COMMON that is over in ~1.5 s, so the contrast teaches value.
THE FIRST THING HIS EYE SHOULD SEE: the gold light rising under the water and the second slot of the chest ladder lighting up.

## His words (verbatim, OWNER-LOG)
- "Its so INSANELY too fast, you cant even process whats happening" (162)
- "The F-S animation or look is HORRENDOUS, looks like its just a bunch of words slapped on the page made in a few seconds." (162)
- "It needs to be WAY more cinematic" (165)
- "the F-S is way too quick and way too boring, then the result just happens immediately." (165)
- "how will I know if a golden chest is good, compared to like KRAKEN chest or something?" (165)
- "Chest is still small on that page." (165)

## Read first (only these, in this order)
1. `docs/briefs/HIS-TASTE.md` and `docs/briefs/ART-DIRECTION.md` (both in full: binding), `docs/REVEAL-BIBLE.md` (v2, 2026-12-16: binding; sections 2, 4, 5, 9, 10 are the spec), `docs/briefs/COMMON.md` rules 0-11.
2. `docs/atlas/EXPERIMENTS.md` E1 (my verdict on the animatic: what to keep, what failed).
3. `docs/redesign/v3/fxkit/pages/fight/lab/chest/animatic.js` + `animatic-gold.png` + `animatic-regular.png`: the shots you animate. REUSE its painters (copy functions into your file; do not edit animatic.js).
4. Skim only: `chest/evo/chestbig.js` (CHESTBIG.bake: the big generator chests the animatic uses), `chest/boards2.js` (B2.dressed: the tier dress on weapons), `shared/people.js` (PEOPLE.draw: captain and crew).
Do not explore the repo beyond these.

## Files you own (and ONLY these)
- NEW `chest/reveal3.html`, NEW `chest/reveal3.js`, NEW `chest/NOTES-reveal3.md`, and PNG/JSON outputs named `reveal3-*` in `chest/`.
- Do NOT edit: animatic.*, chests.js, kraken.js, thunder.js, calamity.js, finale*.js, chain*.js, hero.*, evo/*, boards*, anything in slice2/ or shared/.
- PRE-MORTEM (mine): nothing else in chest/ is touched; reveal3.* is new, so a publish crawl cannot pick up half-edited shared files.

## What to build (numbers are the spec)
A page `reveal3.html` (1280x720 canvas, the game's 640x360 art grid shown at 2x; close-ups by whole steps only: 2x, 4x, 6x art; light and glow may be smooth, objects may not) with:
- `?film=gold` (default) and `?film=regular`; `?speed=1.5` multiplies every hold and gap (the young-player multiplier); `?t=<ms>` freezes at a time (for checks); a tap anywhere SKIPS to the result card after the first 1,000 ms; a small REPLAY button after the end.
- `window.R3 = { ready, film, t(), seek(ms), beats() }` where beats() returns the beat list with start/end ms and name (for the hold table).

### Film GOLD -> LEGENDARY -> A (target 8.0 s to the end of the result hold; +/- 0.8 s)
| ms | shot | what happens | rule |
|---|---|---|---|
| 0-600 | WIDE deck at dusk (as animatic gold 1) | gold light swells under the water by the rail, pulses at 600 ms; the 6-chest LADDER slides down top-centre (150 ms) and slot 2/6 (GOLD) lights and HOLDS | the first honest cue = the tier; ladder taught on screen |
| 600-1,100 | WIDE, one whole-step tilt up | a gold spout throws the chest up, it spins once (in-betweens 60-100 ms, felt), coins spray | move fast |
| 1,100-1,900 | CLOSE-UP, the chest fills 45-55% of frame height | lands: 1-frame squash, hit-stop 120 ms, deck jumps 1 art px; "GOLD CHEST" (2 words, 64-80 px) + "2 / 6" appear WITH the landing (within 100 ms = one beat), held 800 ms | merge within 100 ms; land slow |
| 1,900-3,300 | EXTREME CLOSE-UP of the lock (whole-step push) | THE SILENT SCORE: the keyhole pulses (whole-object pulse + one ring) at 600, 500, 400, 300 ms intervals; light leaks from the seam a little more each pulse; everything else darkens; a TAP during this strikes the lock (a pulse arrives early; outcome is pre-rolled and unchanged) | filled delay; something to do |
| 3,300-3,900 | the same, FROZEN | the withheld beat: nothing moves for 600 ms | one still beat before the peak |
| 3,900-4,500 | MEDIUM (chest + light column) | the lid cracks; the rarity climbs COMMON -> UNCOMMON -> RARE as in-betweens (120 ms each, felt, colour only); EPIC LANDS with a whole-step push-in and holds 600 ms | each step adds one layer |
| 4,500-5,500 | MEDIUM, SLOW MOTION 25% + letterbox slides in (200 ms) | LEGENDARY CONFIRMED: the gold beam punches through the frame top; coins hang in the air; the word LEGENDARY (72-90 px, gold #FFD23C, 4 px outline) lands AFTER the light and holds 900 ms with "1 in 400" (28-36 px) under it | slow motion only at the confirm |
| 5,500-6,100 | CLOSE-UP inside the light | CLUE: the weapon's CLASS as a black silhouette (a long polearm) rises; no word | clues before the item |
| 6,100-7,000 | CLOSE-UP on the GRADE (its own shot; the seal fills 30-40% of frame height) | the grade seal spins through F E D C B as in-betweens (90 ms each, felt), STOPS on A with a hit-stop 150 ms and a stamp (seal drops 1 whole step, deck dust); the A seal per DECISIONS 2026-12-16 (silver, double ring, cream letter #F4ECD8 with 4 px outline; NOT a rarity colour); held 700 ms | the grade is an event, not a word |
| 7,000-8,000+ | THE RESULT CARD (as animatic gold 11) | 0 ms the weapon as a silhouette, 250 ms it fills with its LEGENDARY dress, 500 ms the NAME (64-80 px), 750 ms "ATK 1,240", 1,000 ms "+38% vs yours" in green; the A seal beside it; held >= 1,500 ms after the last element, then the VICTORY HOLD (captain raises the lance, crew cheer, coins settle) until a tap | the end is remembered: clean, centred, held |
Reaction rule (REVEAL-BIBLE v2 §4): at most ONE manga reaction panel, as a full CUT of 500 ms between LEGENDARY and the clue (the captain's face, eyes wide), never laid over the chest.
Flash rule (§10): at most 1-2 large luminance flips in any rolling second; no white full-screen flash; impact frames coloured.

### Film REGULAR -> COMMON -> D (target 1.5 s to the result, +/- 0.3 s)
One WIDE shot, no camera move: the plain chest by the captain; the padlock rattles twice (300 ms apart), the lid pops (120 ms), a grey puff, COMMON (48 px, #C8D0DC) holds 400 ms together with the ladder at slot 1/6; the RUSTED CUTLASS pops up and turns once (200 ms); the D seal (driftwood) stamps quickly (no close-up); "-8% vs yours" in grey. Total ~1.5 s, then a tap clears it.

## PIXEL SCALE RULE (added 14:57 UTC, before launch, from the 2026-12-16 pixel-craft report: mixed pixel sizes in one frame are the clearest sign of amateur pixel art)
- A CAMERA PUSH scales the WHOLE scene (background, deck, chest, captain) by the same whole factor (2x -> 4x -> 6x screen px per art px). Never draw one object at 4x over a background still at 2x.
- When the chest must look BIGGER without a camera push, RE-BAKE it at a larger art size with CHESTBIG.bake (the generator bakes 56-104 art px chests) and draw it at the scene's scale. Never scale a sprite by a non-whole factor.
- The result card may show the weapon at 4x or 6x only on its own plain dark field (no 2x art touching it).

## Do NOT
No sound. No phone sizes. No new systems or buttons beyond SKIP-tap and REPLAY. No rarity colours on the grade. No white full-screen flashes; no dithering on moving shapes; no thin lines (<6 px) for rays or cracks; nothing off the 2-px grid (check with `python3 tools/pixelgrid.py`). No publishing. Do not edit any file you do not own.

## COST RULES
Read only the files listed. Judge your own output from ONE contact sheet per film plus the hold table; do not iterate more than two rounds.

## Check (desk 1280x720; from /home/user/Ny mappe; server 8765 serves docs/redesign/v3)
- Page errors, console errors, failed requests: all 0 (Playwright, `require('playwright')`).
- A 30 fps frame dump of each film (`chest/reveal3-dump-gold/`, `reveal3-dump-regular/`) and a HOLD TABLE (JSON + printed): every beat's start, end and hold vs this spec; flag any must-read beat closer than 500 ms to the previous one.
- Contact sheets: `chest/reveal3-gold-sheet.png` (one frame per beat at its most readable moment, labelled with ms) and `reveal3-regular-sheet.png`. LOOK at them enlarged before reporting.
- pixelgrid on the chest close-up and the weapon on the result card (>= 80% each).
- Measure: the chest's share of frame height in the close-up; the grade seal's share in its close-up; luminance flips per rolling second (max).

## Report (under 150 words, weakest first)
The measured numbers (total length per film, the shortest must-read gap, chest and seal share of frame, max flips per second, grid scores), files made, what still looks wrong, what you did NOT check. No praise.
