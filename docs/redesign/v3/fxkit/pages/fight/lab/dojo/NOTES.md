# ANIMATION DOJO: notes (brief 007, 2026-12-14)

Open live: http://127.0.0.1:8765/fxkit/pages/fight/lab/dojo/index.html (server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`).
Same frame and controls as animlab: a 256 x 144 world at 5x, the speed slider (0.25x to 1x), one replay button per clip, **skills** (loops the skill library), **first lab** (loops the first lab's clips, copied unchanged into `labclips.js`), **old way** (the page's plain attack).
`window.DOJO = { play(name | 'clip/variant'), speed(x), clips, mode('dojo'|'lab'|'old'|'lib'), seek(clip, variant, ms), keys(clip, variant), info(clip, variant), variants(clip), winners(), stats(), errors(), shake(0..1) }`.

## Files
- `engine.js`: the renderer (copied from animlab/lab.js and extended): time segments (hit-stop AND slow motion), camera zoom by whole numbers, pre-made scene palettes (deck, night, ember, tide, void, gold, bloom, storm, ink), death kinds (star, split, shatter, pop, bounce, sink, lab), cut-in styles (band, eyes, split, full, custom draw), name shout band, big words, count-up numbers, crit plate, paint hooks per clip (bg, back, front, top, hud).
- `labclips.js`: the first lab's clips (the baseline every variant had to beat).
- `clips.js`, `clips2.js`: the tournament winners (losers' code deleted, strips kept) + the farm clip built from the winners.
- `skills.js`: the skill library: a composer and its parts.
- `dojo.js`: the page (the winners table `DOJO_WIN`).
- `strip.js`: film strips and comparison sheets. `strips/`: every variant's strip (losers too), `<clip>_all.png` (rows lettered in a fixed shuffle, key in `key_<clip>.json`), `final_all.png`, `library_all.png`, `skill_<id>.png`.

## Winners, weakest first (scores: player + animator + designer, each 6 x 1-5, max 90)
| # | clip | winner | score | real ms | still wrong |
|---|---|---|---|---|---|
| 1 | boss break | GLASS GUARD (+ slow shards) | 72 | 2415 | too long; the halved Brasswick's stagger barely differs from idle; the 900 sits on the BREAK! word |
| 2 | enemy death x3 | split / shatter / star (+ coins) | 80 / 74 / 74 | 1750 for all three | at farm speed split halves crowd the next foe (shortened to 380 ms there); shatter on a dark foe is confetti |
| 3 | crew assist | FROM ABOVE (+ same-frame thrust) | 76 | 1045 | Brakka's hammer is hardly visible at stage size; one mate tested |
| 4 | crit | RED BURST | 80 | 1080 | no sound yet; the plate is drawn per pixel (needs a pre-made image to port) |
| 5 | light string | THREE SILHOUETTES (+ cross-cut) | 71 | 1075 | won on speed, a tie with the dash-through |
| 6 | sword skill | THOUSAND CUTS (+ faster cadence) | 73 | 1072 | small cut lines at 0.25 size; foe hidden by the X for a frame |
| 7 | fruit skill | ERUPTION LINE (+ scorch) | 77 | 1070 | the open palm reads only because nothing is in the hand |
| 8 | ultimate / short | THE SEA RISES (+ count-up) / its short form | 76 / 72 | 2240 / 978 | the five flurry hits still show a white foe on contact frames (17 ms, but visible in strips) |
| 9 | overkill | INK FREEZE (+ OVERKILL word) | 82 | 1877 | the best clip; 867 ms of paper is long but it is 1 kill in ~40 |
Farm (all winners together, `FARM` knobs in clips2.js): 36 kills in 16.3 s = **2.21 kills/s** (live count 36 at 1x), crit every 6th, one ink-freeze overkill, 62 fps, page errors none, engine errors none (2026-12-14).

## The skill library (skills.js; strips/library_all.png, rows 1-15 in this order)
| row | skill | slot | rarity | real ms | its one thing |
|---|---|---|---|---|---|
| 1 | GALE STEP | style | common | 800 | dash through, the cut lands late |
| 2 | ANCHOR SMASH | weapon (pipe) | common | 890 | overhead leap smash, cracks |
| 3 | EMBER SHOT | fruit (ember) | common | 720 | palm fireball, scorch mark |
| 4 | RISING DRAGON | style | rare | 1160 | uppercut, jump, spike into the deck |
| 5 | HARPOON PIERCE | weapon (trident) | rare | 940 | a chain hooks him and pulls him onto the thrust; he splits |
| 6 | FROST BLOOM | fruit (frost) | rare | 930 | three ice pillars on a frozen floor, shatter |
| 7 | MIRAGE RUSH | style | epic | 860 | three outline clones strike from three sides; camera 2x |
| 8 | TWIN CYCLONE | weapon (twin) | epic | 1277 | six spinning cuts (tumble) then a rising cut; camera 2x |
| 9 | SHADOW MAW | fruit (shadow) | epic | 1070 | a shadow pool swallows him (sinks through the deck) |
| 10 | THOUSAND PETALS | style | legendary | 1310 | the scene turns to bloom, eight cuts, petals |
| 11 | SUNFANG CLEAVE | weapon (sunfang) | legendary | 1210 | a giant blade drops from the sky, the scene turns gold |
| 12 | STORM CALL | fruit (storm) | legendary | 1200 | four bolts walking toward him, one inverted frame |
| 13 | ABYSS LEVIATHAN | fruit (tide) | MYTHICAL | 2260 | own cut-in (the screen floods, a gold eye opens); the sky becomes the deep, a leviathan rises, a wall of water takes him |
| 14 | ECLIPSE | fruit (moon) | MYTHICAL | 2382 | own cut-in (a red crescent opens in black); night falls, a moon covers the sun, twelve moonlight cuts, he breaks into stars |
| 15 | MAELSTROM BREAKER | MASTER (tide fruit + twin blades) | master | 2832 | Tide Breaker evolved: gold-over-sea cut-in with MASTER SKILL, whirlpool lifts him, wave ride, six spinning cuts, the world freezes to paper with ONE coloured thing in it (a giant blade of water), pillar, 99999 count-up, MASTER |
Every skill shouts its name (a band at the top left, coloured by rarity) or, for signatures, in its cut-in. Judged against the dojo (one pass, three personas, master vs the ultimate winner): MAELSTROM BREAKER 78 (27+26+25) vs THE SEA RISES 76; it lost points on speed (2.8 s) and the white foe in the spin frames.

## PARTS (for the composer; `window.SKILL_PARTS`, each `(S, options)` moves the time cursor S.t)
- **Wind-ups**: `crouchGlint {ms}` (crouch + a glint on the blade), `chargePalm {ms, r, n}` (open palm, sparks pulled in, outline flicker; no weapon), `raiseHigh {ms}` (blade overhead, gather at the tip), `stillness {ms}` (the scene dims, nothing moves).
- **Paths**: `dashThrough {ms, to}` (dash past him, speed lines, dust; contact comes later), `dashIn {ms, gap}`, `leap {ms, up, x}` (jump/fall poses to above him), `blink {ms, to}` (puff out, puff in behind), `projectile {ms, kind: ball|crescent, palm, arc, r}`, `chainHook {ms, pull}` (a chain hooks him and drags him in), `waveRide {ms, h}` (a wave carries the hero).
- **Impacts**: `single {kind a|b|c, wind, lunge, death}`, `hitHere {}` (a hit where the projectile arrives), `delayedCut {n, gap, wait}` (cuts appear on a still foe; ONE total number), `multi {n, gap, spin, small, side, oneSide}` (flurry from alternating sides, three different poses or tumble spins), `uppercut {up}` (launches; sets his lift), `spike {death}` (downslash from the air into the deck, cracks, ring), `pillars {n, gap}` (eruptions walking toward him, small to big), `bolts {n, gap}` (lightning walking toward him, the last one inverts the frame), `maw {ms}` (a pool swallows him), `bladeDrop {L, wd}` (a giant blade falls), `clones {n}` (outline clones from three sides).
- **Aftermaths**: `deathFx` (the death kind's pieces: star twinkle, split halves, shatter blocks; + coins), `scorch`, `frost`, `petals {at, n, life}`, `boom {r, n}` (ring, ground ring, debris).
- **Scene by rarity**: `camera {ms}` (epic: 2x for ~110 ms framed on both figures; the number waits until the camera is back), `recolour {pal, from, before, ms}` (legendary: a pre-made palette), mythical: a `flourish` that paints the sky (`c.paint`) and owns the cut-in.
- **Cut-ins**: `cutin {ms, style: band|eyes|split|full, sub, draw}` (a world stop; `draw(L, age, dur, ix)` for a unique one).
- **Final frames**: `hopHome`, `hold {anim, tick, nw}` (the follow-through held, e.g. the open palm), `victory`.
- **Death kinds** (in any impact's `death`): `star` (common kills; clears the lane), `split` (sword kills), `shatter` (heavy, crit, rare), `sink` (shadow), `bounce`/`pop` (lost the tournament).
- **Palettes**: steel, gale, ember, frost, shadow, storm, bloom, sun, iron, tide (trail, main, light, deep, and fire ramps for pillars and balls).
A recipe: `{ name, slot, rarity, weapon, pal, dmg, parts: [[part, opts], ...], flourish(c, S) }`. Twenty-odd parts already give hundreds of honest combinations; signatures add a flourish.

## How to repeat
```
cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/dojo/strip.js light sword    # every variant of a clip + <clip>_all.png
node docs/redesign/v3/fxkit/pages/fight/lab/dojo/strip.js ult/e           # one variant only
node docs/redesign/v3/fxkit/pages/fight/lab/dojo/strip.js --final         # final_all.png (the winners)
node docs/redesign/v3/fxkit/pages/fight/lab/dojo/strip.js --lib           # library_all.png + skill_<id>.png
node docs/redesign/v3/fxkit/pages/fight/lab/dojo/strip.js --farm          # farm kills per second (data and live at 1x), fps, errors
```
The tournament loop: add `E.def('<clip>', '<letter>', builder)` variants, strip the clip, judge the sheet three times (re-read it each time, one persona each), keep the winner in `DOJO_WIN` (dojo.js), graft one beat from the runner-up, delete the losers' code, write the row in docs/ANIMATION-BIBLE.md.
Not checked: sound (none in the dojo), the shell's dock overlap at other window sizes, a real second judge (no sub-agent tool in this seat: one judge, three passes, who wrote the variants).

## Hard to port to Roblox (COMMON rule 12)
- Shatter blocks are cut from the sprite per pixel at run time: needs a pre-made shatter sheet per enemy (or a generic block burst tinted by enemy colour).
- Split halves: two image labels with a rect offset each: portable. Ink freeze, black crit frame and white outline flashes need pre-made silhouette / outline copies of every frame used (few, planned frames).
- Scene palettes are pre-made backgrounds: portable. Camera 2x: one whole-number scale of the stage frame: portable.
- Big words and the name shout use a canvas font: use pre-rendered images. The crit plate, rings, vortex, waves, pillars and lightning are drawn per pixel: make them sprite sheets.
- The mythicals draw a full-screen custom cut-in each: fine as sprite sheets, but count the labels (more than about 10 animated things at once on the leviathan frame).

## In the LAB (2026-12-14 19:10 UTC, page-builder)
First toy on the LAB shelf. Layout only (no animation touched): canvas at stage 8,8 (4x), a right column of 15 skill buttons (rarity stripe; the 2 mythicals and MASTER SKILL taller), 9 clip-winner buttons under the stage (LIGHT .. BOSS), SPEED / ALL / FIRST LAB / OLD WAY top right. A press plays that one alone on repeat and lights it; `DOJO.playing()` says what. Text 26 stage px (32.5 px at 1600x900). Proof: pages/lab/check.js.
