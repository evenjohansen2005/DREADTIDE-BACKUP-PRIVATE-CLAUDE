# Brief 123: THE LUCK METER, six far-apart in-world designs with a cinematic climb (experiment E13). Written 2026-12-16 15:47 UTC by Opus 5.5 (owner entry 170).
GOAL (what he will SEE): a luck meter that starts at x1, and when something good happens to the chest it CLIMBS in a way that is addictive to watch: ticks that click faster and faster, then a JUMP that breaks out of its frame; six truly different designs to pick from.
THE FIRST THING HIS EYE SHOULD SEE at a jump: the meter itself, bursting.

## His words (verbatim) and how each must be met (your report traces each line to frames)
- "The luck meter should show like 1X at the start, if you get a good chest, it has to be a cinematic movement on the luck meter thats addicting to look at and cool, it must pass VISUAL tests to look good" (170)
- "if your chest gets an upgrade like said above the luck meter goes up and up" (170)
- "the numbers might go up like 12345, then a jump to like 12, then it goes even higher and higher" (161)
- "Those are IDEAS, not 100% instruction, it might not make sense for your weapon to get higher luck AFTER its drawn from the chest" (170) -> LUCK only climbs BEFORE the roll it affects (docs/atlas/BRAIN-MAP-CHEST.md, the honest model).

## Read first (only these)
1. `docs/atlas/BRAIN-MAP-CHEST.md` (the honest luck model + the rows for the luck meter: binding), `docs/atlas/audits/AUDIT-2026-12-16-reveal-v3.md` (what failed), `docs/REVEAL-BIBLE.md` sections 0, 3 (odds as "1 in N"), 10 (NEVER: no casino styling).
2. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (0-24 + R0-R26).
3. `docs/research_notes/Pixel art and 2D production craft/pixel_animation_and_vfx.md` (frame counts, anticipation, smears, VFX stages).
4. Art to reuse: `docs/redesign/v3/fxkit/pages/fight/lab/chest/chests.js` (the GOLD chest, `CHESTS` API) and the deck backdrop PNGs in chest/ (deck-*.png). Do NOT redesign the chest.

## Files you own (and ONLY these)
NEW folder `docs/redesign/v3/fxkit/pages/fight/lab/luckmeter/`: `luckmeter.html`, `luckmeter.js`, `NOTES-luckmeter.md`, outputs `luckmeter-*`, dumps `luckmeter/dump-d<N>/`.

## The scene and the script (same for all designs)
1280x720, the dusk deck, ONE constant pixel size (4 screen px per art px), the GOLD chest centred (45-55% of frame height), the meter beside or above it as an OBJECT IN THE WORLD (not a UI panel). Script (the same events for every design, so they compare): 0 s the chest lands -> the meter appears at x4 (Gold's start) -> a THUNDERSTRUCK event: three strikes at 1.2 s, 2.0 s, 2.6 s (a simple fat bolt placeholder is fine) -> each strike ticks the meter: x5, x6, x8 (ticks accelerate) -> the fourth strike = the JUMP to x20 -> a held breath 700 ms -> end hold with the honest line "LEGENDARY 1 in N" under the meter (N = 400 / luck, rounded). `?d=1..6`, `?speed=1.5`, `window.LUCK = { ready, d, t(), seek(ms) }`.

## Six designs (far apart; each must state its "addictive" hook in NOTES)
1. THE CAPSTAN: the number painted on a capstan drum; each tick a crew heave turns it one notch (click + rope tension); the jump spins it free and the rope snaps taut.
2. THE COMPASS: a big brass compass; the needle swings to the number on its ring with overshoot and settle; the jump: the needle spins round twice and the glass cracks with light.
3. THE LANTERN: the number inside a lantern flame; each tick the flame grows a size; the jump: the glass bursts and the flame roars up.
4. THE TIDE GLASS: a glass tube of sea water beside the chest, marked x1 ... x100 (log spacing so x12 sits visibly high); each tick the water surges up; the jump: it overflows in a fountain.
5. THE ROPE BELL: a rope with knots hauled up a mast; each knot passing a pulley = a tick; the jump: the rope races, a bell at the top rings (a visual ring burst, no sound).
6. THE CARVED NUMBER: a big number carved into a plank above the chest; each tick a new chisel blow re-carves it (chips fly); the jump: the plank splits and a bigger plank with "x20" slams in.
NOT allowed: slot reels, spinning digit columns, casino lights (REVEAL-BIBLE 10: casino-styled spinners are out even when free).

## Visual tests (must pass; report every number)
- SALIENCE: `python3 tools/salience.py <frame> --regions meter:<its box> chest:<its box>` at the jump frame: the meter holds the most salience per area on screen (density >= 2.0).
- MOTION: `python3 tools/motionlint.py luckmeter/dump-d<N>`: no still run except the planned 700 ms breath; 0 cuts.
- READABILITY: the number >= 64 px tall at its peak; every number held >= 600 ms between ticks and >= 1,200 ms after the jump; the honest "1 in N" >= 28 px.
- MAGNITUDE: the meter's visual size or height grows with log(luck) (state the formula).
- CRAFT: pixlint on the meter art (outline dark >= 95%, orphans <= 3%); one pixel size; flips <= 2/s.
- A MOTION STRIP per design: `luckmeter-strip-d<N>.png` = 36 consecutive frames around the jump, labelled; and `luckmeter-sheet.png` (5 frames per design).

## Do NOT
No sound, no phone, no UI panels, no rarity hue changes, no chest redesign, no publishing, no edits outside your folder.

## Report (under 150 words, weakest first)
Per design: the visual-test numbers and which of his lines it meets; which design you think is most addictive (the lead decides); what you did NOT check.
