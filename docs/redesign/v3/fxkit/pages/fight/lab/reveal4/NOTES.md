# reveal4: THE CHEST REVEAL (brief 135), work log

Director / animator / pixel artist: Fable 5.2 (helper of the lead). Written 2026-12-16 17:58 UTC, last updated 18:21 UTC (all times from `date -u`).
Everything in this folder was made here. Nothing outside it was changed (read-only use of shared scripts is listed in section 8).

## 1. What this is and how to open it
- **The page**: `reveal.html` (served as `http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4/reveal.html`). 1280x720 picture + a two-row control bar. Desk only, no sound.
- On load it plays the showcase: **KRAKEN'S CHEST -> CALAMITY, grade A** (49.5 s to the end screen with its buttons). Reason: it is the one path that shows every set piece the page has.
- Controls (no URL typing): CHEST x6, EVENT (NONE / THUNDERSTRUCK), CLIMB (AUTO / TAP), SKY (FLOOD / IN-WORLD), RARITY (ROLL + 7), GRADE (ROLL + 7), HONEST ROLL (the real odds, chest type included), REPLAY.
  Click the picture = skip to the end screen; on the end screen click EQUIP NOW or COLLECT. Space = tap, R = replay. `?noauto` stops the autoplay (for filming).
- Filming API: `window.REVEAL = { ready, play(opts), seek(ms), t(), dur(), marks(), holds(), plan(), state(), skip(), tap(x,y), hover(x,y), onChoice }` (+ `_S()` and `bench(n)`, debug hooks used by the tools).
  `play` opts: `{ type 0-5, rarity 0-6 | null, grade 0-6 | null, event 'none'|'thunder', strikes, variant 'auto'|'tap', flood true|false, weapon id, seed }`.
- Files: `chest.js` (the chest family + rarity ornaments), `fx.js` (text bakes, bolts, helpers), `model.js` (the honest roll), `stage.js` (the world: deck, sea, sky, kraken, maelstrom, weapon, temper), `ui.js` (screen-space words, LUCK counter, ladder, temper plate, end card), `reveal.js` (sequencer + the script), `chestlab.html` (the chest sheet), `tools/` (film.js, outputs.js, compose.py, sheet.py, paths.js, last-report.json).

## 2. The plan (one paragraph)
One fixed stage (the deck at dusk), one chest that never swaps, one camera that only cuts on landings. The film is five acts:
**ARRIVAL** (BOSS DEFEATED, the chest lands, its TYPE climbs a six-chest ladder while LUCK counts up) -> **THE CLIMB** (the headline: each rung is charged by a visible stream of luck, then lands with a hit-stop; every tier opens a NEW KIND of effect and keeps the ones below) -> **THE WEAPON** (lid, coins, beam, the weapon rises with its name) -> **THE TEMPER** (the grade: heat runs along the real weapon from F toward S; POWER grows with it) -> **THE END** (the captain holds the weapon, POWER is the biggest number, EQUIP NOW / COLLECT, waits).
The rule behind the pacing: *a number or word is never replaced before it has been read, and nothing upgrades without a wind-up you can see*.

## 3. Beat sheets (seconds from the start; marks from `tools/last-report.json`)
Shared timing rules: a step whose chance is 100 % (luck made it certain) charges 0.24-0.38 s and its word holds 0.9 s; an uncertain step charges 1.05 s + 0.19 s per tier (2.5 s before CALAMITY) and its word holds 1.0-1.9 s (>= 1.5 s from LEGENDARY). A failed charge (the climb ends) is played in full, then the lid opens.

**REGULAR -> COMMON, grade D: 12.9 s** (the every-few-minutes path; a click skips it at any time)
| s | what | WHY |
|---|---|---|
| 0.0-0.9 | BOSS DEFEATED / REWARD: A CHEST; the chest arcs out of the boss's smoke and slams down | the reward comes from the kill, not from a menu |
| 0.9-2.0 | ladder of six chests lights REGULAR, LUCK x1, plate REGULAR CHEST; three twinkles | he must know which chest and what it is worth (165) |
| 2.1-2.9 | camera pushes in (zoom 4), word COMMON | the starting rung is named, not assumed |
| 3.0-4.2 | luck charges the lock for UNCOMMON and FAILS: steam, the chest settles | even a common shows the try (the climb is never skipped) |
| 4.3 | lid opens, coins, beam | |
| 5.6 | DECK MOP rises with its name | |
| 6.2-9.2 | THE TEMPER: F -> E (7.2) -> D (7.7), the push for C fails, seal D at 9.2 | grade is a second, smaller gamble; commons run it 22 % faster |
| 9.5 | end: captain takes the weapon, card, POWER 60 counts up | |
| 12.7 | buttons; waits | |

**GOLD -> RARE, grade C: 22.9 s**: type REGULAR 1.5 -> GOLD 3.2 (plating wipe, chip x4 flies to the counter, x1..x4) | COMMON 4.5 | UNCOMMON 6.6 (first colour flood) | RARE 9.7 (thin rays + a ring across the deck) | failed charge for EPIC 10.9-12.3 | open 12.4 | weapon 13.6 | temper 14.4-19.1 (E 15.9, D 16.6, C 17.4, seal 19.1) | end 19.5 | buttons 22.8.

**DIAMOND -> EPIC, grade B: 28.7 s**: types 1.5 / 2.95 / 4.4 (x20, NICE LUCK!) | COMMON 6.3 | UNCOMMON 7.5 | RARE 10.4 | EPIC 13.8 (the chest LEAVES the deck, orbiters, arcs, camera punches to zoom 5, speed lines) | failed charge for LEGENDARY 14.9-16.7 | open 16.8 | weapon 18.0 | temper to B, seal 24.8 | end 25.3 | buttons 28.6.

**KRAKEN'S -> MYTHICAL, grade A: 41.9 s**
| s | what | WHY |
|---|---|---|
| 0-2.3 | BOSS DEFEATED; night falls, moon | no chest lands: something is wrong |
| 2.3-2.8 | planned held breath: the sea goes still | silence before the gift |
| 2.8 | an eye opens in the sea; crew turn (3.0-4.3) | the giver is shown before the gift |
| 4.1-5.3 | arms rise; one arm lifts the chest out of the water, camera goes to it | "it should feel like a gift is coming" (157) |
| 5.3-8.7 | the ladder runs 1 -> 6 while it is held; plate KRAKEN'S CHEST / THE RAREST OF SIX; set down at 8.7 | the type is still a reveal |
| 9.7 / 10.2 | arms sink, eye closes | entry 182: nothing stays without a job |
| 8.9-10.8 | LUCK x1 -> x4 -> x20 -> x100 -> x1,000 -> x10,000, each pop higher; INSANE LUCK! | the counter is the proof of the chest |
| 12.6-16.5 | COMMON, UNCOMMON 13.7, RARE 15.1, EPIC 16.5: quick, certain steps (x10,000 luck) | the luck is seen doing its work: it races the low rungs |
| 18.0 | LEGENDARY: letterbox, gold flood, coin geyser and rain, three crew cut-ins | the brightest rung |
| 19.6-21.4 | charge for MYTHICAL (luck stream, vignette, camera creep) | |
| 21.39-21.59 | planned hold: the crimson IMPACT FRAME (two tones, white outline) | the screen itself is hit |
| 21.6-26 | night, a giant blood moon rises behind the far ship, the sea rises, three red strikes, camera PULLS BACK; word MYTHICAL 23.1 | the darkest rung: the opposite of LEGENDARY (entry 182) |
| 24.6-27.6 | charge for CALAMITY, fails | |
| 27.8 / 29.1 | open / STARFORGE BLADE | |
| 30-37.7 | temper E 32.0, D 32.8, C 33.7, B 34.6, A 35.7, the push for S fails, seal A 37.7 | slower after a top rarity (155) |
| 38.5 / 41.7 | end / buttons | |

**KRAKEN'S -> CALAMITY, grade A: 49.5 s**: as above to 23.1, then
| s | what | WHY |
|---|---|---|
| 24.9-27.4 | the longest charge (2.5 s): the luck stream is at full density, the picture darkens in steps | the one step worth waiting for |
| 27.56 | the letterbox bars slam SHUT | the film itself closes |
| 27.86-29.61 | planned hold, BLACK SCREEN: only the chest's heart gem, beating red at 28.3 and 28.9 | entry 182: "a black screen"; light is taken away first |
| 29.61 | third beat is TEAL; cracks run out from it in three jolts (to 30.37) | the colour says what it is before the word does |
| 30.37 | the black SHATTERS like glass (the shards are the crack sectors) | the black was a pane; the world behind it has changed |
| 30.4-33 | maelstrom sea, black sun, the chest lifted, rain falling UPWARD, teal bolts; camera wide then in | navy + teal + foam only; nothing molten |
| 31.5-34.5 | word CALAMITY / BEYOND MYTHICAL (3.0 s) | |
| 32.67 | the camera PUNCHES in to zoom 4 with the crew cut-ins: the chest is about 460 x 330 px under its word | the wide showed the new world; the climax needs the chest big (lead, army round 1) |
| 35.1 / 36.3 | open / THE WORLD ANCHOR | |
| 37-45.4 | temper, seal A 45.4 | |
| 46.2 / 49.4 | end, "1 in 105,037 chests" rolls up and bounces / buttons | entry 184 |

Other measured lengths (to the buttons): REGULAR 11.6-46.9 s by rarity, GOLD 15.3-45.1, DIAMOND 17.2-49.2, RUBY 22.2-44.4, DEEP-SEA 23.7-46.7, KRAKEN'S 31.1-49.5 (the length also depends on the grade: a low grade ends the temper early).

## 4. Decisions, and where I replaced the brief's proposals
1. **Own procedural chest family** (kept from my earlier pass) instead of the swarm's round-2 sheets: front-on flat 2D, 80 art px wide, drawn in code, because it must animate (lid gap, squash, plating wipe, white outline, open with a heap) and take a rarity on top of a type. The swarm chests are comparable stills but are not built for that.
2. **The same chest gets richer (new today)**: besides the heart gem every rung adds pieces in its colour and keeps the earlier ones: strap gem (UNCOMMON), band gems (RARE), four foot-band gems (EPIC), a flame finial with spikes (LEGENDARY), corner horns and a taller finial (MYTHICAL), cracks of teal light (CALAMITY). Same pieces on all six types.
3. **No odds on screen during the climb** (owner 182). The cause is shown instead: a stream of green luck from the counter into the lock (density follows log10 of the luck), the charge, the darkening. The seven pips at the right edge show where on the ladder we are, never a chance. The model underneath is still honest (section 6).
4. **Type reveal = a climb too**: the chest lands as REGULAR and is re-plated type by type while a six-chest ladder shows the multipliers and the LUCK counter counts. This answers "how will I know if a golden chest is good" (165). DEEP-SEA is brought by a wave; KRAKEN'S skips the plating: the kraken brings it.
5. **Tier ladder of NEW KINDS** (owner 182, "legendary and mythical feel the same"): colour -> rays + deck ring -> levitation, orbiters, camera punch -> gold flood, coins, letterbox, cut-ins -> impact frame, night, blood moon, sea, red lightning, pull-back -> black screen, cracks, shatter, new sea and sky. LEGENDARY is the brightest frame of the film and MYTHICAL the darkest on purpose.
6. **CALAMITY is my own design**, not the lead's blueprint (teal pixel / eyelid / overhead maelstrom): heartbeat in the dark, crack, shatter. Why: it needs no new art to be readable, and the beat gives the 1.75 s of black a pulse instead of a dead screen.
7. **Camera**: zoom 3 for the type act, 4 for the climb, 5 from EPIC. At MYTHICAL and CALAMITY the camera first pulls BACK (zoom 3, then 2) so the new world is seen, then returns to zoom 4 on the chest (a creep at MYTHICAL, a punch at CALAMITY). I override "the chest only gets bigger": for one to two seconds at the top two rungs the WORLD gets bigger instead.
8. **THE TEMPER** (owner 182 picked grade v5): the real weapon sprite lies flat, the unlit part is dimmed, a white-hot front runs along it; letters F..S on a plate under it; POWER counts with each pass; "+N% vs F"; a fail is steam and a retreat. Speed: `(rr <= 1 ? 0.78 : 1) + 0.035 * rarity`.
9. **END**: POWER is the largest number; "1 in N chests" only for EPIC and above, rolling up 1.3 s and landing with a bounce (owner 184); "+N% vs BRASS CUTLASS (640)" compares with a placeholder equipped weapon; EQUIP NOW large, COLLECT beside it; buttons after 2.5 s; waits forever.
10. **Flash safety**: no solid white fills; impacts are a white OUTLINE and two-tone frames; the biggest brightness flips are the rung floods, at most one per 0.9 s.
11. **Variations** (switchable in the bar): CLIMB **AUTO (my pick)** vs TAP (each uncertain step waits for a click: more agency, but 36 chests an hour would be a chore, and the wait hides the timing I planned); SKY **FLOOD (my pick)** vs IN-WORLD (no whole-screen colour, only light in the world: calmer, loses the "the whole screen is this rarity" read); EVENT NONE vs THUNDERSTRUCK.
12. **THUNDERSTRUCK**: three far flashes, then strikes with gaps 1.5 / 1.0 / 0.65 s ("starting slow, then coming more", 157); each strike is a bolt from the edge of the frame into the chest, a x3 chip, the counter popping x100 -> x300 -> x900 -> x2,700; the chest keeps its lightning arcs for the rest of the film.

## 5. Checks (brief section 12), numbers
Run on the final code, 2026-12-16 18:16-18:21 UTC (after the last change).
- **Errors**: `tools/outputs.js`: all five watch paths, ladder, gap, grade, end, two motion dumps: **0 page errors, 0 console errors, 0 failed requests**. `tools/paths.js`: 114 more full plays (6 types x 7 rarities, 6 with THUNDERSTRUCK, 6 IN-WORLD, 60 honest rolls): 0 throws, 0 errors, every one reaches the end screen. TAP variant played in real time with real clicks (2 taps, ended); EQUIP NOW and COLLECT clicked with the real mouse (cursor turns to a pointer, choice registered); HONEST ROLL and REPLAY buttons pressed. The page does not scroll (document width 1280).
  Known and intended: a forced rarity below a chest's guaranteed floor is raised to the floor (DIAMOND never lands COMMON, KRAKEN'S never below LEGENDARY: its luck makes those steps certain).
- **motionlint** (30 fps dumps, `python3 tools/motionlint.py`):
  - REGULAR -> COMMON: 388 frames, focal motion mean **12.5 %/frame**, still runs >= 400 ms: **1** (1500-1900 ms: the name-plate read beat; only twinkles move), "cuts" 15: all are bursts or camera moves, not edits: 2067-2167 (push-in to the climb shot), 4333-4433 (the lid bursts open), 6200 (the weapon flips flat for the temper), 9733-9933 (move to the end shot).
  - KRAKEN'S -> CALAMITY: 1487 frames, mean **14.7 %/frame**, still runs: **1** (27900-28300: black screen before the first heartbeat, planned), "cuts" 14: 13033 UNCOMMON flood, 14433 RARE, 15833 EPIC, 17200-17333 LEGENDARY, 21400-21767 MYTHICAL impact frame and burst. Every one is a rung LANDING; none is mid-upgrade.
  - Planned held breaths (`REVEAL.holds()`): 2300-2800 the sea goes still; 21390-21590 the impact frame; 27860-29610 the black screen.
- **gpucost** (`node tools/wb/gpucost.js <url> 30`): **PASS**. Final run: gpuReadsPerSec 0.0 (limit 2), filtersPerSec 0.0, newCanvasPerSec 5.2 (limit 60; bakes at load), errors 0. (A run at 17:57 measured 0.4 and 18.7, also PASS: the load-time bakes fell inside its window.) Headless draw cost measured earlier with `REVEAL.bench`: 4-6.5 ms a frame, worst 11.7 ms (kraken arms) and 11.3 ms (shatter).
- **pixelgrid** on the chest in reveal frames: COMMON frame (zoom 4) [480,368,800,616] grid 4: **100 % PASS**, 30 colours; EPIC frame (zoom 5) grid 5: **98 % PASS**; LEGENDARY frame grid 4: 97 % PASS; CALAMITY frame (zoom 4): 94 % PASS; the weapon in the temper (zoom 5) [270,160,1000,340] grid 5: 94 % PASS, so the weapon sits on the same pixel grid as the world. The words and numbers are drawn at screen resolution on purpose.
- **Pictures** (this folder): `reveal4-watch-regular-common.png`, `-gold-rare.png`, `-diamond-epic.png`, `-kraken-mythical.png`, `-kraken-calamity.png` (a frame every 250 ms, labelled), `reveal4-ladder.png` (seven rungs + black screen, cracks, break, wide), `reveal4-gap.png` (REGULAR vs KRAKEN'S, same seven moments), `reveal4-grade-FvsS.png` (the same MYTHICAL Starforge Blade: F = POWER 2,320, 1 in 1,114; S = 4,930, 1 in 6,683), `reveal4-end.png` (RUBY -> LEGENDARY A).
- To repeat: `cd tools && node outputs.js && python3 compose.py` (writes `../dump/`, about 150 MB, deleted after use), `node paths.js`.

## 6. The honest model (model.js)
Chest odds 62 / 25 / 9 / 3 / 0.9 / 0.1 %, luck x1 / x4 / x20 / x100 / x1,000 / x10,000, THUNDERSTRUCK x3 a strike. The rarity is a climb: each step has a base chance, raised by luck as `min(0.97, 1 - (1 - p)^luck)`; luck only ever acts BEFORE the step it affects. The grade is a second climb with odds that give F..S = 15 / 20 / 22 / 20 / 13 / 7.5 / 2.5 %. "1 in N" = 1 / (chance of that rarity over all chests x chance of that grade). 60 honest rolls gave 37 REGULAR, 13 GOLD, 6 DIAMOND, 2 RUBY, 2 DEEP-SEA.

## 7. His asks, one by one (my list from brief section 2 and entries 182, 184)
| # | his ask | status | where to look |
|---|---|---|---|
| 1 | climbs "up and up and up" on the same chest, never instant, "why did it upgrade" (153, 169) | MET | every rung has a charge of 1.05-2.5 s: kraken-calamity 19.6-21.4, 24.9-27.4 |
| 2 | not too fast to process (162, 169) | MET | words hold 0.9-3.0 s; ladder picture |
| 3 | 36 chests an hour (154) | PARTLY | REGULAR -> COMMON is 12.9 s, skippable; not tested with a real player |
| 4 | BOSS DEFEATED, six chest types, type reveal with "PEAK" animation (155, 156) | PARTLY | 0-5 s of gold-rare / diamond-epic; the plating wipe is modest, the kraken's is strong |
| 5 | slows down after a top result; the grade then feels "I REALLY HOPE" (155) | MET | temper 3.0 s on a COMMON, 8.4 s on a CALAMITY (37.0-45.4) |
| 6 | chest bigger / richer per rung (156, 170, 175) | PARTLY | richer: yes (ornaments, aura, lift); bigger: zoom 4 -> 5 at EPIC; at MYTHICAL / CALAMITY it is small for 1-2 s in the wide, then back to zoom 4 |
| 7 | EQUIP NOW, COLLECT to the side (156) | MET | reveal4-end.png |
| 8 | the kraken brings a gift (157, 175) | MET | kraken-calamity 2.3-10.8 |
| 9 | THUNDERSTRUCK starts slow, comes faster, chest gets a lightning look (157, 170) | PARTLY | EVENT button; strikes at gaps 1.5 / 1.0 / 0.65 s; the chest gets arcs, not a new body |
| 10 | the weapon shows how insane it is (157) | PARTLY | weapon 36.3; the borrowed weapon sprites are small and some are plain |
| 11 | calamity readable, not molten, belongs on the sea (153, 161) | MET | ladder picture, 27.6-34.5 |
| 12 | numbers tick then jump (161) | MET | LUCK 8.9-10.8; POWER on the end card |
| 13 | not choppy (169) | MET by measure | 60 Hz simulation; motionlint above. Not judged by a human eye in a real browser at speed |
| 14 | F-S never rushed, not "words slapped on" (162, 165, 171), THE TEMPER (182) | MET | reveal4-grade-FvsS.png; 37.0-45.4 |
| 15 | chest not tiny (164, 165, 173) | PARTLY | 320-400 px wide (250-310 tall) in the climb and under every rarity word; 160-240 px wide in the arrival wide and for 1-2 s in the MYTHICAL / CALAMITY wides |
| 16 | "how will I know a gold chest is good" (165) | MET | six-chest ladder with multipliers + LUCK counter + NICE / AMAZING / INSANE LUCK |
| 17 | cooler the rarer; LEGENDARY and MYTHICAL must differ (165, 182) | MET | 18.0 (bright gold) vs 21.4-26 (night, blood moon) |
| 18 | end: hero pose with the weapon, strength shown long, waits (169) | MET | 46.2 onward; never leaves by itself |
| 19 | LUCK counter x1 at the start, huge, shaking and popping upward (170, 171, 182) | MET | every type step, every strike |
| 20 | no "NEXT: CALAMITY 50 %" (182) | MET | no chance is drawn anywhere in the climb |
| 21 | black screen and a crazy cinematic into CALAMITY (182) | MET / PARTLY | 27.86-30.4 is there and reads; "the most cinematic craziness ever" it is not yet |
| 22 | the tentacle only when it has a job (182) | MET | arms gone at 9.7, eye at 10.2 (the KRAKEN'S chest itself keeps its own tentacle feet: that is the chest's design) |
| 23 | "1 in N" on the end screen, EPIC and up, rolls up (184) | MET | 46.4-47.8 |
| 24 | "feels like a treasure chest", flat 2D (173, 174) | PARTLY | flat and chunky, but less rich than his stock reference |

## 8. What is weak (my own verdict)
- **LOW QUALITY: the borrowed weapon art.** The weapons come from `swarm/m4-weapons` and are small; the Starforge Blade is a grey slab and the World Anchor is dull. The film ends on its weakest sprite. The temper is only as good as the weapon under it.
- **The type plating wipe** (REGULAR -> GOLD -> ...) is a colour change with a chip; it is the least "peak" beat on the common paths.
- **Chest size at the top**: the camera pulls back for 1-2 s at MYTHICAL and CALAMITY before it returns to zoom 4. The chest never gets BIGGER than at LEGENDARY (zoom 5), so "bigger on every rung" stops being true at the top.
- **Kraken arms, wave and maelstrom are simple code art** (tubes and bands). They read, they do not amaze in a still.
- **Rarity ornaments are small** (gems of 4-8 art px); visible at zoom 4, lost in a wide.
- **REGULAR -> COMMON is 12.9 s**; I did not find a way to make it under 10 s without rushing the grade.
- The crew cut-in panels reuse the fight busts; no new faces were drawn.
- During moves the camera zoom is not a whole number for a few frames (pixels shimmer).
- No fish-shoal omens, seals or false ending from the lead's blueprint; none of `revealkit-art/` or the army's pieces were used (they landed late).
- A step that luck makes certain still flickers the next pip; some may read that as a chance.

## 8b. The lead's army round 1 (docs/army/LEARNINGS-R1.md, read 18:15 UTC)
Checked against its five faults: (1) no number on screen is ever above its real value (LUCK ticks up to the real value, POWER and "1 in N" count up to it, a failed grade push never previews the next POWER); (2) the CALAMITY arrival is this page's own picture (maelstrom + black sun over our deck), not the shared whirlpool; (3) chest size: fixed for the CALAMITY word with the punch-in, still small in the two wides; (4) one weapon sprite is used from the chest to the captain's hand; (5) world, chest and weapon share one pixel size per shot (pixelgrid above), words are screen-resolution.
Not taken from the army (no time left to do it well, and each would replace a set piece that already reads): a08 speed-lines-become-rays, a07 the black sun eating LEGENDARY's sun, a12 the under-hull omen, a13's weapon silhouette. They are the obvious next round for this page.

## 9. Not checked
- No human watched it at real speed in a real browser window; all motion judgment is from consecutive frames and motionlint.
- Only Chromium (headless), only 1280x720. No phone, no sound (by rule).
- Frame rate on a weak laptop (only the headless draw cost above).
- The comparison weapon (BRASS CUTLASS 640) and all POWER numbers are placeholders from my model, not the game's economy.
- The rival directors' versions (reveal5/d1-d3) were not looked at.

## 10. Dependencies (read-only, outside this folder)
`../../../shared/state.js, people.js`; `../dojo/engine.js, labclips.js, clips.js, clips2.js, skills.js`; `../swarm/m4-weapons/base.js, weapons.js, arts.js, items_a..d.js`. If the lead ships this page, these must ship with it.

## 11. Mistakes worth remembering
- A sequencer that ran events before ending tweens let a tween's last frame overwrite the event (the black screen stayed covered for 2.5 s). Order is now: ending tweens, events, running tweens.
- Callbacks that read the moving time cursor instead of a captured copy (three bugs). Capture the time in a local first.
- The weapon canvas is a padded square; the temper needs the tight box of the sprite, not the canvas.
- Things hidden behind the far ship (moon, kraken eye) looked fine in my head and were invisible in frames. Only frames count.
- **The control bar was 1,458 px wide in a 1,280 px stage: IN-WORLD, HONEST ROLL and REPLAY were off the right edge** (found at 18:09 UTC only because the real-mouse click test scrolled the page). Fixed (smaller type and padding; `scrollWidth` is now 1280, REPLAY ends at x 1272). Filming through `REVEAL.seek` never shows the bar: test the page with real clicks too.
- The held KRAKEN'S chest was half behind the six-chest ladder and its name plate lay where the chest is set down: hold point lowered 18 px, the plate now leaves at 7.85 s.
