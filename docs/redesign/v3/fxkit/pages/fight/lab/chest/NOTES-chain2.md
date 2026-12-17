# ONE SCENE: THE CHEST CHAIN 2 (brief 098, Opus 5.5 helper, 2026-12-15)
Open: http://127.0.0.1:8777/fxkit/pages/fight/lab/chest/chain2.html (serve docs/redesign/v3; desk 1280x720). `?ext=0` = no modules (internal fallbacks).

## Files (mine only)
`chain2.html`, `chain2.js` (copied from chain.js and changed; chain.js untouched), `chain2-card.png` (KRAKEN'S chest, MYTHICAL! rung, LUCK x10,000 pill).
Called, read only: CHESTS.draw + CHESTS.pick, THUNDER.play 'stack' + THUNDER.drawLightningChest, KRAKENGIFT.play 'cradle' + drawChest, CALAMITY.play 'sea' (DEEP-SEA arrival) / 'sky' (CALAMITY rung), FINALE2.play 'hero' (fallback FINALE 'pose').

## Flow (one chest, one deck)
BOSS DEFEATED -> the tier's own ARRIVAL -> its NAME -> (1 in 15) THUNDERSTRUCK -> rarity climb (each rung SHOUTS its name, 60-90 px, in its colour; the chest steps up) -> lid opens, weapon rises -> grade stamp F..S + a 44-50 px ladder on a plate -> FINALE2 over our scene (drawBackdrop = our deck with the open grown chest).
- Arrivals: REGULAR falls + bounce 0.6 s; GOLD comet trail + coin geyser 1.2 s; DIAMOND frost ring, ice spikes grow into a shell, the shell cracks off 1.6 s; RUBY sky reddens, a ruby spotlight beam, the chest descends in it 1.8 s; DEEP-SEA = CALAMITY 'sea' hosted (its word CALAMITY is filtered out by a proxy ctx: that word belongs to the top rung); KRAKEN'S = KRAKENGIFT 'cradle' hosted. OPEN 36 uses 091's internal sea rise / tentacle.
- Names: DECKHAND'S CHEST, GOLD CHEST, DIAMOND CHEST, RUBY CHEST, DEEP-SEA CHEST, THE KRAKEN'S GIFT.
- STORM: THUNDER 'stack' hosted, opts.luck = the tier's luck, strikes rolled first (chain-sim STRIKES 35/25/18/12/7/3 % for 2..7, x3..x30). Afterwards the chest is drawn with THUNDER.drawLightningChest at the scale of thunder's last frame (from done().pos), shown at the 1.5 step, settling from its float to the deck in 450 ms. The rarity is rolled from chain-sim's table_for_luck(tier luck x storm).
- GROWTH (lead's style rule): the chest is ONE art-res sprite (64 art px wide) drawn on the screen at a WHOLE number of screen px per sprite px: rungs COMMON..CALAMITY = 1.0/1.5/1.5/2.0/2.0/2.5/3.0 (2/3/3/4/4/5/6 px). After a storm the floor is 1.5. Each step is punched in: whole-art-px hop + a colour flash over the silhouette. The captain steps back 12/28/40 art px at 2.0/2.5/3.0 so the chest never covers him.
- LUCK pill top-centre the whole time (x1 before the chest lands). Tags: KRAKEN'S LUCK if luck >= 10,000; STORM LUCK if struck; FAIR WINDS if luck >= 20; none below. (Hidden while THUNDER / KRAKENGIFT draw their own pill.)
- Odds: tools/chain-sim.py (tiers 62/25/9/3/0.9/0.1; REGULAR MYTHICAL 0.01; grades 15/20/22/20/13/7.5/2.5; LUCK 1/4/20/100/1,000/10,000 computed from the tables). oneIn = P(tier) x P(storm state) x P(rarity | luck) x P(grade).
- Item to FINALE2: id, name, rarity, grade, serial, oneIn, mark 'thunderstruck' if struck, dmg = DMG[r] x (1 + 0.15 g) (12..140 sample), equippedDmg 30.
- Kept from 091: the order, the slow-down rule, the grade timings and held breath, the FAST flick (Regular+common, FAST below EPIC: <= 0.6 s, no reveal), FINALE only FULL or EPIC+.
- SKIP: tap/click after 1 s of any stage jumps to its end state (arrival, storm, climb, CALAMITY, grade); a module is stopped after 1 s and we jump on. FINALE2 handles its own clicks.

## Host contract as used
host = { backdrop, chest, chestPos { x: 544, y: 508, scale }, captain, space: 'screen' }: SCREEN px (kraken/calamity hand a 1280 ctx; thunder pre-scales its art ctx by 0.5). host.chest draws our sprite at 2 x scale screen px per sprite px. host.captain maps unknown poses (stagger, lookup, shield, crouch) to idle.
A module that ignores the host gets a 220 ms dissolve in; every module exit gets a 300 ms dissolve from its last frame (covers its leftover tint).

## Check (2026-12-15 ~22:40 UTC, headless Chromium, own server 8777; scripts in the session scratchpad b098/: shoot.js NAME OPTS, sweep.js)
- Page errors / console errors / failed requests: 0 / 0 / 0 for all six forced tiers, all seven rarities, a forced storm, real-click skips in every stage, OPEN 36 (36 chests at speed 4: tiers 21/12/3/0/0/0, rarity 15/8/9/4/0/0/0, 4 storms).
- Host honoured (backdrop + chest calls > 0): THUNDER yes, KRAKENGIFT yes, CALAMITY sea + sky yes, FINALE2 drawBackdrop yes.
- BOSS DEFEATED -> the weapon's buttons (real ms, headless, so module scenes run slower than a real browser): REGULAR common FAST 554 (to hand; no reveal); GOLD + storm (4 strikes) -> LEGENDARY B 20,566 (THUNDER took 8.3 s vs its 6.4 s plan); DIAMOND -> EPIC C 10,611; RUBY -> MYTHICAL B 18,491; KRAKEN'S -> MYTHICAL A 25,615; DEEP-SEA -> CALAMITY S 34,688.
- Strips: b098/regular-common-fast.png, gold-storm-legendary.png, diamond-epic.png, ruby-mythical.png, kraken-mythical-A.png, deepsea-calamity.png (+ handoff-storm.png, handoff-finale.png).

## Weak (my eye)
- Into FINALE2: the deck and open chest stay, but the captain pops from the 2-px to its 4-px grid, the hovering weapon, grade letter and pill vanish in one frame.
- Out of THUNDER: its storm tint ends with our 300 ms dissolve, not a lift (thunder keeps the dark to the end).
- Long: CALAMITY ~35 s and KRAKEN'S ~26 s to the buttons in headless; the dark kraken chest body is not brighter than the MYTHICAL red rays (only its pearl is).
- At 3.0x the weapon hover and grade sit tight against the chest's top. Fast low rungs (70-200 ms) flash their names for less than 300 ms.
- Hard to port: per-frame procedural fx, the ctx proxy, composite washes.

## Theme change (lead, 2026-12-15 ~22:45 UTC: no molten/fire CALAMITY at sea)
CALAMITY rung in chain2 = abyss teal #19D3C5 on deep navy #0B1026 with foam #E8FFF9: its ladder colour, rung word, pillar (fallback), pool, rays, and the sky turns navy-teal instead of staying MYTHICAL red. `CAL_CONCEPT = 'sky'` (one constant) picks the calamity.js concept played at the rung; swap it when a sea-born concept (maelstrom / abyss) exists. calamity.js 'sky' still draws its own warm rings/fissures for ~1 s (not my file).

## Brief 101 polish (2026-12-15 23:04 UTC). Lead's urgent change: NOTHING shorter; minimum holds at FULL (the default): landing + name >= 800 ms; each rung = anticipation 300-400 ms (the chest trembles harder, sinks 1 px, the next colour gathers) -> hit -> word held 750 ms (EPIC 900, LEG 1000, MYTH 1100, CAL 1200); grades >= 350 ms a step, the last 1,200 ms, final hold 800; open 400, rise 450; COMMON shows its word in FULL; FULL never flicks (Regular common FULL = 6.95 s to hand + toss).
- SCALE = 1.0/1.5/2.0/2.5/3.0/3.0/3.0 (3x = 6 px at LEGENDARY and up); after a storm the floor is 2.0 (THUNDER ends at 4 px). Rung words 64-90 px. The small F..S ladder is removed (grade redesign pending). Gap flare 3 art px tall (no thin lines).
- CAPTAIN STEP-UP: two 350 ms beats before FINALE2 at 3 px (screen res, compose()): beat 1 where he stands, beat 2 half-way to FINALE2's spot; then FINALE2's 4 px.
- Demo damage on FINALE2's scale: DMG 60/90/160/420/1100/2900/8400 x grade 0.8..1.7, current weapon 340 (LEGENDARY B = 1,375, +304%; CALAMITY S = 14,280).
- Strips: scratchpad/b101/gold-storm-legendary.png, kraken-calamity.png (0 errors; host honoured by THUNDER, KRAKENGIFT, CALAMITY, FINALE2).
