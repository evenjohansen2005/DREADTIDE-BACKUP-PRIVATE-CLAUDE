# Brief 317-F2: MY VERSION: the LEVER (TRAINING bought with doubloons, right in the fight), small in-fight pops between bosses, iron from bosses, and the chest end card cleaned up
GOAL (what he will SEE): about a minute in, a gold TRAIN button on the fight screen lights up; one tap opens a small panel inside the fight with three rows (DAMAGE, CREW, COINS); buying one makes the next wave visibly faster. Between bosses, every second cleared wave pops a small crate on the deck for 1-1.5 s and coins fly to the counter (sometimes a bit of iron). When he loses to a boss, TRAIN sits next to the defeat panel: the wall becomes a choice.

Written 2026-12-17 ~08:43 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3. Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "I want the HOOK of the game to be upgraded and thats the most dangerous one. I dont want it to feel like a chore." (308)
- "Skip music, focus on the game. You have a saved version right, why dont you make your own version as exact as you want it overnight?" (318)

## Why (the LEAVE LOG, docs/playtest/2026-12-17-leave/LEAVE-LOG.md; read sections 0-4)
5,561 doubloons earned in 30 minutes and NOTHING to spend them on from the fight; the idle fan quits at ~5:00 ("a spend loop visible from the fight within the first 2 minutes ... whose cost the first boss reward just covers"); 7 defeats with nothing to do but replay; the tester's verdict on small chests: help only as 1-2 s pops that feed something you can spend. The forge (armory, forge-data.js) needs IRON (+1 on a LEGENDARY = 2,400 doubloons + 16 iron) and the fight pays none, so it cannot be the first-minute lever.

## Read first (only these)
docs/research/2026-12-17-coreloop-fix.md (B1), docs/atlas/ECONOMY-B.md sections 1 and 3a (IRON: every boss kill 1; salvage), docs/redesign/v3/fxkit/pages/armory/forge-data.js, docs/briefs/ART-DIRECTION.md + HIS-TASTE.md IN FULL, docs/DOPAMINE.md, slice2/shellbridge.js, slice2/chest2/BEATS.md + ui.js (the end card), docs/redesign/v3/fxkit/game/DATA-CONTRACT.md.

## Files you own (and ONLY these; back up each first as <file>.bak-317)
NEW slice2/lever.js + lever.css (TRAIN button + panel + the defeat-panel button), NEW slice2/pops.js (the crates), slice2/shellbridge.js (iron into PLAYER.items; load lever.js/pops.js from here by injecting their script tags, because index.html belongs to brief 317-F1), slice2/chest2/*. Add PLAYER.training to game/DATA-CONTRACT.md (that one section only). NOT slice.js / hud*.js / index.html (brief 317-F1 is editing them now and adds the hooks below), NOT lane J defeat.js/defeat.css, NOT the pages.

## The contract with 317-F1 (it adds these to slice.js; you provide window.TRAIN)
`window.TRAIN = { mul: function (kind) {...} }` with kind 'dmg' | 'crew' | 'coins' (1 when level 0). The fight multiplies the captain's damage, the crew's max HP and the doubloons it pays by these at the moment of use. 317-F1 also emits `defeat` and `wavecleared` through the fight's LIS/emit (it will say the names; until then listen to what exists: SLICE.state(), the existing 'wave', 'cleared', 'boss_dead' events).

## What to make
1. TRAINING: PLAYER.training = { dmg, crew, coins } levels, saved with the shell (PLAYER.changed). A knob table at the top of lever.js: base cost, growth per level, effect per level for each row. Tune so: the first buy is affordable right after the FIRST boss (the wallet is ~195 at 1:00 in the leave log); early buys every ~40-60 s of play; it slows after sea 5; each DAMAGE level is felt (start around +8% per level). Write the numbers and how you chose them in NOTES (they are MINE, not his: mark them "my version, not decided by him").
2. THE TRAIN BUTTON: on the fight screen, gold when something is affordable, quiet when not; one tap opens a small panel INSIDE the fight (the fight keeps running behind it, a tap outside closes it), three rows with level, effect in plain words ("+8% DAMAGE"), cost, BUY; a bought level shows a short pop on the captain or crew. On DEFEAT: a TRAIN button next to the defeat panel with the plain line "you lost by N%: DAMAGE +8% for X".
3. POPS: every 2nd cleared wave a small crate drops where the last enemy fell, opens in 1-1.5 s by itself (no tap, no screen takeover), coins fly to the coin counter; 1 in 5 also gives 1 IRON (shown). Drawn on a canvas at a whole-pixel scale matching the fight (2 screen px per art px), in the game's chest style (small, wooden).
4. IRON: every boss kill pays 1 IRON into PLAYER.items.iron (ECONOMY-B), shown on the boss reward.
5. THE END CARD (from 312-A, left open): the LUCK panel only on RARE or better (not on a COMMON); CLAIM sits by the chest, not over the FIGHT tab; on a duplicate the big number is YOUR weapon's new power ("YOUR NOONBLADE 880 -> 968"), not the duplicate's own.

## Do NOT
No phone, no sound changes, no image-generation tools, no colour-blindness work, no new currencies (doubloons and iron exist), no files outside the list, no publish, no git, no ROLL on the fight page (his 105).

## Check (all must pass before you report)
- A robot NEW docs/redesign/v3/fxkit/game/train-robot.js: a new game earns, the TRAIN button lights after the first boss, a DAMAGE buy raises the measured damage per hit by the knob, PLAYER.training saved and kept after a reload, a defeat shows the TRAIN button, pops fire on every 2nd wave and pay, a boss kill pays 1 iron.
- Keep passing: game/p3-robot.js, game/p3-weapon.js, game/chest-choice-robot.js, slice2/crew-robot.js (if one breaks only because 317-F1 has not added a hook yet, say so).
- Stills 1280x720 in docs/redesign/v3/fxkit/game/317f2/ (the button lit, the panel, a pop, the defeat button, the cleaned end cards); LOOK at them enlarged.

## Report (under 150 words, weakest first)
What still looks or plays wrong by your own eye; the knob table; the robot results; what you did NOT check. One round with one fix pass, then stop.
