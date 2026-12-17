# Brief 091: THE CHEST CHAIN, clickable: "BOSS DEFEATED -> REWARD: CHEST" -> the chest tier -> the rarity climb -> the GRADE climb F to S, fast at the bottom and slower the higher it got. Six chests. Variants V1 and V3.
Written 2026-12-15 21:35 UTC by Opus 5.5 (brainstorm 58; his entries 153-155). Helper: Opus 5.5, medium effort. A second helper builds the CALAMITY concepts at the same time (brief 092): do not touch its files.
His entry 156 (added 21:35 UTC): "it looks incredibly good" is what matters; the numbers are mine.
GOAL (one sentence, what he will SEE differently): a lab page where every chest feels like a little lottery ticket: most are a flick, and the higher the chain climbs (chest, then rarity, then grade), the slower and more breathless it gets.

## His words (verbatim, with OWNER-LOG entry numbers)
- "what if the weapon was rolled like F-S? That gives such a bigger range of gambling" (153)
- "it might be good that we have 36 per hour or more" (154)
- "OMG i want to get that kraken chest, that rolled a MYTHICAL on A rating" (155)
- "like if they roll a calamity, the F-S should feel like I REALLY HOPE I GET SOMETHING GOOD" (155)

## Read first
1. docs/briefs/HIS-TASTE.md (pasted in your prompt too), docs/briefs/COMMON.md, docs/DOPAMINE.md.
2. research/2026-12-15-brainstorm-58-the-chest-chain.md (ALL of it: the chain, the numbers, the slow-down rule, the six chests, section 9's rules).
3. research_notes/Chest reveal pacing and climbs/ (both notes: Snipe For Animals' climb; climbs and grades).
4. The current CHEST lab: docs/redesign/v3/fxkit/pages/fight/lab/chest/ (NOTES.md, chest.js, index.html): reuse its deck, captain, weapon drawing and the SLAM drop (his pick, entry 152).

## Files you own (and ONLY these)
- NEW docs/redesign/v3/fxkit/pages/fight/lab/chest/chain.html, chain.js, (chain-art.js if you split the chest drawings), NOTES-chain.md.
- whatsnew/index.html: ADD card 8 "THE CHEST CHAIN" (picture from your strips, where = tab CHAIN, look for, works, still wrong, ONE question).
- Do NOT edit: chest/index.html, chest.js (the old lab stays as it is), chest/calamity* (brief 092's), slice2/*, m4 files.

## What to change (numbers are the spec; odds from tools/chain-sim.py; all PLACEHOLDERS, label "sample numbers")
1. FLOW: "BOSS DEFEATED" (big, 0.6 s) -> "REWARD: CHEST" -> the chest SLAMS onto the deck (his pick A) -> stage 1 CHEST TIER -> stage 2 RARITY -> stage 3 GRADE -> the weapon flies into the captain's hand -> a result card with "1 in N" (computed from the tables) for EPIC up.
2. STAGE 1, CHEST TIER: REGULAR 62 / GOLD 25 / DIAMOND 9 / RUBY 3 / DEEP-SEA 0.9 / KRAKEN'S 0.1 (%). The chest's LOOK is the tier (six drawings, brainstorm 58 section 5: Regular worn wood; Gold gilded with coins spilling; Diamond crystal bands, blue keyhole light, frost ring; Ruby red lacquer with a ruby eye that opens first; Deep-Sea barnacled, dripping, cyan glowing veins, rises from the sea; Kraken's: a big tentacle rises past the rail and lays it down, beak-shaped lock). On the way down a chest may UPGRADE once or twice (a flash to the next look) when the roll says so: the shown tier is a FLOOR, never goes back.
3. STAGE 2, RARITY: per-chest tables from tools/chain-sim.py (RAR_BY_TIER). The light through the lid climbs the colours and stops at the truth. ONE NEW ELEMENT PER TIER (section 9): COMMON a snap; UNCOMMON + colour; RARE + light rays; EPIC + a hold; LEGENDARY + the scene recolours; MYTHICAL + the sea and sky react; CALAMITY: call window.CALAMITY.play(ctx, done) if brief 092's file is present (chest/calamity.js), else a placeholder "CALAMITY" in big readable letters (no line art).
4. STAGE 3, GRADE F E D C B A S (15/20/22/20/13/7.5/2.5 %): a big letter stamp beside the weapon that ticks up and stops. THE SLOW-DOWN RULE: step time = base x (1 + height), height 0 (Regular + common) .. 4 (Kraken's + calamity): Regular + common + any grade <= 0.6 s total; from EPIC the letters tick visibly (0.15 s each); LEGENDARY 0.3 -> 0.5 s per letter with a held breath before the last possible step; CALAMITY 0.8 -> 1.2 s per letter, 1.5 s hold on the final one. Tags at the end for great results (ours, not copied): FAIR WINDS / STORM LUCK / KRAKEN'S LUCK.
5. VARIANTS (buttons): V1 THE CHAIN (as above) and V3 TAP UPGRADE (after the chest lands the player may tap it up to 3 times; each tap MAY upgrade the chest tier, 20/25/30% per tap shown on screen; then stages 2-3). PACE: FAST (stream: everything below EPIC <= 0.6 s, auto-continues) and FULL.
6. STREAM TEST: a button "OPEN 36" that opens 36 chests in a row in FAST pace (what an hour of bosses feels like), counting results in a small tally (how many of each chest / rarity / grade).
7. CONTROLS: force chest tier, force rarity, force grade (to show any combo), and RANDOM (the real tables). Skip by tap after a tier was seen once; the GRADE of a MYTHICAL+ is never skipped.

8. (his 156) THE CHEST GROWS: each rarity step scales the chest up with a thump (COMMON 1.0x of ~140 px ... CALAMITY ~2.2x), never covering the captain's face; the growth is part of the climb.
9. (his 156) EVERY STAGE IS A PEAK MOMENT, and each stage has TWO VARIANTS selectable separately (mix and match), so he can pick the best of each:
   - CHEST TIER: A = it upgrades mid-fall with a flash to the next material; B = it lands plain, then its skin CRACKS open to the better material underneath (wood -> gold -> diamond ...).
   - RARITY: A = the light through the lid climbs; B = the bands and keyhole glow in the rarity colour and rays BURST at each step as the chest grows.
   - GRADE: A = a big stamped letter that ticks up; B = a slot reel of letters spinning and slowing to a stop.
10. THE FINALE: after the grade, call window.FINALE.play(ctx, item, opts, done) if brief 093's chest/finale.js is present (the weapon reveal with EQUIP NOW / COLLECT); else fly the weapon to the captain's hand.

## Do NOT
No sound, no phone, no new systems beyond this page (no shop, no luck potions, no trading), no wanted posters, no text walls (words: the chest name, BOSS DEFEATED, REWARD: CHEST, the rarity, the letter, the tag, "1 in N", control labels), no thin white line art for any tier (his verdict on the old CALAMITY), no edits outside the owned files, no publish.

## Check (desk 1280x720; server 8765 serves docs/redesign/v3)
- 0 page / console / failed requests for V1, V3, FAST, FULL, OPEN 36.
- Strips (16 frames spread): (a) REGULAR + common (proves the flick), (b) GOLD -> upgraded to DIAMOND + EPIC + B, (c) RUBY + LEGENDARY + A (the slowing letters), (d) KRAKEN'S + MYTHICAL + A (his example), (e) the OPEN 36 tally after one run. LOOK at each enlarged; ask: does the slowing feel like "I REALLY HOPE"? Is every chest readable at a glance?
- Print the measured total time for (a)-(d).

## Report (under 150 words, weakest first)
What feels weakest, the measured times, files changed, what you did NOT check. No praise. One round, then stop.
