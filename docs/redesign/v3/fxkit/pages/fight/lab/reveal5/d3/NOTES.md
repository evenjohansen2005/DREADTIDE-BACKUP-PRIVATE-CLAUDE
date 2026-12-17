# D3 THE HAND: NOTES (Opus 5.5, started 2026-12-16 17:32 UTC)

Brief: docs/briefs/140-reveal-directors.md (variant D3 THE HAND). Blueprint: docs/atlas/brainstorms/BS-182-1..5.md (read in full). Lead's army round 1 lessons: docs/army/LEARNINGS-R1.md (applied, credited below).
Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html (buttons for every path, chest type, forced result, grade, THUNDERSTRUCK, 1 IN N, the first-time rule, auto tap, speed; keys 1-8, space = tap).
Files: reveal.html, reveal.js (the director), plan.js (model + beat sheets), kit/*.js + kit/README.md (REVEALKIT), tools/ (shoot, dump30, sheet, watch, checks, measure, sym, lengths, beats, sheets, compose, probe), MIDPOINT.md, reveal5-*.png.

## Decisions (with reasons)
- **Which chest is which TYPE**: REGULAR = r2c (the arched classic: the plainest iron COMMON rung, humble); GOLD = r2b (the skull hoard: the most "pirate gold" silhouette); RUBY = r2a (the RUBY HEART: its lock is a fist-sized ruby); KRAKEN'S = r2d (its own chest; the arms climb it rung by rung); DIAMOND = r2c re-coloured frost (ice-blue planks: the chest is BORN from crystals); DEEP-SEA = r2b re-coloured kelp (sea-green planks). Every chest starts at its COMMON rung (DECISIONS 16:26).
- **One pixel size per shot** (lead, round 1): chests, the captain and the artists' art are all 1 art px = 1 world px; the camera is the only scale (2 = wide, 3, 4 = close, 6 = EPIC's punch), and it changes only under a cut (2 black frames) or an impact frame. The temper is its own close-up shot of the SAME weapon sprite at a whole-number scale; the end screen shows the deck at 4 px like the hero.
- **The seal maths** (tools/seal-sim.py, fitted 2026-12-16): each seal climbs +1/+2 by the chances of the CURRENT tier only (no position bias). Random chests use exactly these.
- **Honesty**: no odds text in the climb; omens only when the step is certain (plan.check); the strain carries no outcome (plan.check + tools/sym.js); no set piece looks ahead (I removed every "if another climb follows" difference after the symmetry test caught one); the counter shows only REAL numbers (reels count up through real values; the strain shudders the real number; the spilled digits are the real digits); the kraken's delivery eye is moon-gold, not teal (teal before the climb would promise CALAMITY: a14's call).
- **Skip**: lands on the result and HOLDS it. The first LEGENDARY/MYTHICAL/CALAMITY ever seen plays in full: skip then only jumps to that tier's set piece. The button never changes, so it tells nothing.
- **Auto waits**: the first seal waits 1.2 s for the hand (the brief), the next ones 0.65 s (the hand is already there: momentum), sure rungs on KRAKEN'S/DEEP-SEA 0.52 s, the last seal 0.9 s, the tutorial's first seal 4.2 s.
- **1 in N** (his 184): the END screen only, EPIC and above, rolling UP and landing with a bounce: N = 1 / (P(this rarity over all chests, by the drop mix of tools/chain-sim.py) x P(this grade)). E.g. EPIC A = 1 in 154, LEGENDARY A = 1 in 484, MYTHICAL A ~ 1 in 2,229, CALAMITY S = 1 in 311,458. Switch: 1 IN N button / ?trophy=0.
- **Equip/Collect**: EQUIP NOW big and glowing, COLLECT beside it; when the new weapon is WEAKER than yours, EQUIP NOW stops pulsing and COLLECT gets the gold rim (honest).

## Credits (borrowed ideas, army round 1 and others)
a10 (the luck stream as the cause of every step; the honest-counter fault), a12 (omens as their own cut-away shot; under our own hull for MYTHICAL), a07 (MYTHICAL's one picture: the world black, the chest the only colour), a14 (arrival verbs; the moon-gold delivery eye), a13 (one weapon = one sprite; one comparison on the card; do not call M4.warm), a01/a02 (the freeze and the counter's shatter), the lead's rule "one pixel size per shot". Text rasteriser from fight/lab/luck/luck.js; weapon/captain helpers from chest/finale2.js (copied, read-only).

## His asks and the loop-5 tests (MET / PARTLY / NOT, with frame times; path numbers as on the page)

### Measured (2026-12-16 18:55 UTC; tools in tools/, 30 fps dumps via seek)
- Errors: 0 page errors, 0 console errors, 0 failed requests on all 8 paths (dump30 + shoot logs). plan.check(): no problems on any path.
- Lengths (to the END screen): idle / tapping at 250 ms: P1 10.4 / 8.4 s, P2 14.8 / 12.4, P3 18.3 / 15.9, P4 26.8 / 24.4, P5 42.1 / 39.0, P6 56.5 / 53.4, P7 29.7 / 27.7, P8 17.7 / 12.3. All OVER the blueprint budgets (P1 ~5.8, P6 ~45) by 10-45%.
- THE BLACK (P6): 1,233 ms where every pixel is <= 10 (tools/measure.py), then the teal pixel (300 ms), the line (200 ms), the eyelid. Input frozen for 2,150 ms from the black.
- SYMMETRIC SUSPENSE (tools/sym.js): the strain frames of a seal that climbs and of one that holds are pixel-identical (0 px differ in every frame) for GOLD S1, GOLD S2, KRAKEN'S S2, DIAMOND S3, REGULAR S3; they differ only after the resolve. A seal preceded by an OMEN (LEGENDARY+, a certain signal by design) is not comparable: the omen is the promise.
- FLASH GUARD (big brightness flips > 50/255): max 3 in any 1 s on every path (PASS); I removed LEGENDARY's swap frame, the eruption's extra impact and a cut to get there.
- MOTION (tools/motionlint.py, still >= 500 ms): P1 1 run (the end card's hold), P2/P3/P4/P8 one 0.5 s run at the very start (the empty deck before the chest falls in: LOW, should start on motion), P4 also 2.6-3.3 s (the luck pop's settle), P5/P6 0.6-3.0 s = the KRAKEN'S delivery's dead calm (planned: "silence in pictures"), P6 33.4-34.0 s (the empty sea after the fish fled: planned), 37.9-39.4 s (the black: planned), 46.1-47.3 s (the CALAMITY hold: planned, but the focal chest is too still: LOW). Hard cuts: only at planned shot cuts (shot-scale changes under 2 black frames, impact frames, the omen cut-aways, the temper close-up, the end screen); none inside an upgrade's continuous shot.
- SALIENCE (tools/salience.py, density = share / area) at each tier's peak frame: EPIC chest x1.99 (> counter 1.60, word 1.39) PASS; MYTHICAL chest x2.27 PASS; CALAMITY chest x1.76 vs word x1.78 (tie); LEGENDARY chest x1.36 < word 1.47 (PARTLY: the sunburst puts the word first); COMMON/UNCOMMON/RARE: the docked counter won (x1.9-2.0 vs chest 1.1-1.6); after I made the docked counter go calm at rest it is x1.56/1.53/1.45 vs the chest 1.18/1.25/1.49 (RARE now the chest, COMMON/UNCOMMON still NOT), and the hottest point of those frames is the CAPTAIN in the foreground of the close shot (LOW: he should step back or dim in the low tiers).
- GPU COST (tools/wb/gpucost.js, P6, 30 s): PASS (0 read-backs/s, 0 filters, 16 new canvases/s from the text cache). Fixed on the way: the idle tick baked a new sprite every 100 ms; the 36-weapon warm-up of finale2 is no longer loaded.
- PIXEL GRID (tools/pixelgrid.py): the UNCOMMON chest in its close shot 98% on the 4 px grid (PASS, 36 colours); the CALAMITY chest in the sea's hands 100% (PASS); a LEGENDARY crew bust in its panel 92% on 2 px (PASS).

### His asks and the loop-5 tests
| test | verdict | where (path, ms) |
|---|---|---|
| Luck "shaking and popping upwards whenever something happens" (182) | MET | every pop: squash, leap 24-64 px, shake, real-value reels, clover sparks, land (P4 3.0-6.5 s THUNDERSTRUCK x4 -> x12 -> x36 -> x108; P5 6.1-7.0 s the x10,000 mega-pop) |
| No odds / "next" / % during the climb (182) | MET | none anywhere before the end card; "1 in N" only on the card (EPIC+) |
| LEGENDARY and MYTHICAL differ (182) | MET (by my eye; no blind judges run) | reveal5-LvsM.png: gold sunburst, coins, joyful comic page, light from above vs a black world rimmed red, the eye, terror faces lit from above, the ship tilted |
| The black screen with CRAZY cinematic into CALAMITY (182) | MET | P6: the counter strains and shatters, the eyelids slam, 1.23 s black, the lamp, the line, the eye opens on the maelstrom, the fall, the SEA'S HANDS lift the chest (reveal5-black.png, reveal5-ladder.png) |
| Not too fast; every word held (169) | MET | words held >= 900 ms (UNC-EPIC) and >= 1.5 s (LEGENDARY 2.4 s, MYTHICAL 2.7 s, CALAMITY 2.5 s) |
| A cause for every upgrade (169) | MET | the seal's strain + the luck stream from the counter into the lock at every charge; SURGE vs EXHALE at the snap |
| Smooth, planned (169) | PARTLY | motionlint above; the opening 0.5 s and the CALAMITY hold are too still |
| Good looking, a real chest, 2D (171/173/174) | PARTLY | the round-2 flat chests at 4 px in close shots (>= 240 px at EPIC+ climaxes: EPIC 6 px, LEGENDARY/MYTHICAL/CALAMITY ~240-320 px); the wide arrival shots keep them small; the kraken delivery arm is a smooth tube (LOW QUALITY) |
| The grade never rushed (171), the temper (182) | MET | the temper fills the SAME weapon sprite, 2.2-6.4 s by tier/grade, slowing and flickering near A/S; grander after MYTHICAL/CALAMITY with the captain peeking in |
| End: see how strong it is, EQUIP NOW / COLLECT, no timer (156/169) | MET | the hero pose + card: POWER biggest, "+N% vs yours", grade seal, "1 in N" rolling up (EPIC+), EQUIP NOW / COLLECT; it never advances by itself (reveal5-end.png) |
| "1 in N" trophy (184) | MET | rolls up and lands with a bounce; switch ?trophy=0 / the 1 IN N button |
| Bigger chest each tier (156) | MET | the round-2 ladders grow rung by rung; the camera's close shots |
| The kraken only with a job (182) | MET | the delivery (it rises, gives, bows, sinks), the MYTHICAL witness (eye + arms, exit when the storm calms or the black comes), the shadow in the under-hull omen; never otherwise |
| Better chest = see how much better (175) | MET | reveal5-gap.png: KRAKEN'S given by the kraken, x10,000, six beak seals blasting the low rungs at 0.5 s waits vs REGULAR's thud, x1 nod, three iron seals |
| Starr Drops ideas (182) | MET | full-frame flood (LEGENDARY), faces that react (every big step starts on a face), orbs -> seals, tap to open, the camera punch (EPIC), the white-gold burst (LEGENDARY) |
| Thunderstruck chest (157) | MET | P4: three strikes slow -> faster -> fastest, each a pop; the chest keeps crawling arcs |
| Blind-judge tests (loop 5, q33, q35) | NOT RUN | no fresh judges were used |
