# Brief 317-F1: MY VERSION of the fight's first minutes: the player's tap matters, the goal climbs, the crew stays up, the opening promises the prize (from LEAVE LOG run 1 + the page gate)
GOAL (what he will SEE as a new player): the game opens on a 3-second promise (the Harbour Warden looms over his chest: "SINK HIM. HIS CHEST IS YOURS."), then the first wave with a pulsing card and "TAP"; his own taps win the first boss (AUTO unlocks after it, as a reward); the goal at the top always shows the NEXT goal; the crew does not lie dead from sea 5; a rich save shows its real level.

Written 2026-12-17 ~08:43 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "I want the HOOK of the game to be upgraded and thats the most dangerous one. I dont want it to feel like a chore." (308)
- "u have to love the game or want to continue instantly, it mihht be bad models or amimations that make u wanna leave instantly, or hook, or game loop" (309)
- "Skip music, focus on the game. You have a saved version right, why dont you make your own version as exact as you want it overnight?" (318)

## Read first (only these)
1. docs/research/2026-12-17-coreloop-fix.md (the plan: you build F3, F4, B2, B5 and the page-gate fight fixes below), docs/playtest/2026-12-17-leave/LEAVE-LOG.md sections 0-3, docs/reviews/2026-12-17-pagegate-run1/REPORT.md (the fight row and its fixes).
2. docs/briefs/ART-DIRECTION.md and docs/briefs/HIS-TASTE.md IN FULL; docs/REVEAL-BIBLE.md section 0 (anticipation: the promise before the payoff).
3. docs/HANDOVER-TECH.md sections on the fight (slice2: S state, KN knobs, LIS/emit, cards, AUTO, BREAK window, PROG save block); slice2/slice.js itself.

## Files you own (and ONLY these; back up each first as <file>.bak-317 in the same folder)
docs/redesign/v3/fxkit/pages/fight/lab/slice2/{slice.js, hud.js, hud-extra.js, hud.css, hud-extra.css, index.html}. NOT shellbridge.js, chest2/*, crewdeck.js (brief 317-F2 owns them), NOT lane J defeat.js/defeat.css, NOT pages outside the fight. Keep the PROG save block working.

## What to make (one commit-sized feature each; write in slice2/NOTES.md which lines belong to which feature so each can be taken out alone)
1. B5 THE PROMISE (new player only, once): a 3-4 s opening shot before wave 1: the camera on the Harbour Warden looming at the far end with his chest glowing, the line "SINK HIM. HIS CHEST IS YOURS.", a "BOSS IN 5 WAVES" marker; a tap skips it. Then wave 1 starts. Drawn with the engine's own figures and the existing chest art; no new art style.
2. B2 THE TAP MATTERS: for a new player AUTO is OFF until the first boss is beaten; the first ready card pulses with "TAP" (once the player has tapped 3 times, only the pulse stays); the Warden's BREAK window shows "TAP NOW" on the right card; after the first boss chest: "AUTO UNLOCKED" as its own small reward moment, AUTO turns on, and the AUTO button stays the player's choice from then on. A returning save keeps its own AUTO setting.
3. F3 THE GOAL LADDER: the goal chip always shows the NEXT real goal and moves on when one is met (e.g. BEAT THE WARDEN -> REACH SEA 2 -> BEAT THE SEA-2 BOSS -> REACH SEA 5 -> ...); never a met goal left on screen.
4. F4 CREW HP SCALES: the crew's max HP grows with the captain's level the same way the captain's does (KN.lvHp), so from sea 5 the crew is not DOWN most of each wave. Measure: % of time each mate is DOWN in waves 21-25, before vs after.
5. PAGE-GATE FIGHT FIXES: (a) a rich save (PLAYER.level set, no PLAYER.fight) shows its real level: PROG.load falls back to PLAYER.level; (b) no full-screen red damage edge in the first seconds of a new game (only when the captain is really in danger); (c) load: find what the first load waits for (tools/game/crawl.js lists files) and defer only what is safe to defer; report the load time before/after.

6. HOOKS FOR BRIEF 317-F2 (another helper builds TRAINING in a new file lever.js at the same time): wherever the fight computes the captain's damage, the crew's max HP and the doubloons a kill/wave/boss pays, multiply by `(window.TRAIN ? TRAIN.mul('dmg') : 1)`, `TRAIN.mul('crew')`, `TRAIN.mul('coins')` respectively, read at the moment of use (so a purchase works at once); and emit a `defeat` and a `wavecleared` event through the existing LIS/emit if they do not exist yet (say their names in your report).

## Do NOT
No phone, no sound changes, no image-generation tools, no colour-blindness work, no files outside the list, no publish, no git, no ROLL on the fight page (his 105).

## Check (all must pass before you report)
- node docs/redesign/v3/fxkit/game/p3-robot.js, game/p3-weapon.js, game/chest-choice-robot.js, pages/fight/lab/slice2/crew-robot.js, pages/crew/onecrew-robot.js: 0 fails (if a check assumed AUTO on from the start, update it and say so).
- A short new-player run with tools/playtest/leave.js (read tools/playtest/README.md; 5 minutes is enough) on YOUR version: first tap time, the time the first boss dies, whether AUTO unlocked, and frames of the promise, the first TAP, the BREAK "TAP NOW", AUTO UNLOCKED.
- Stills 1280x720 of each feature in docs/redesign/v3/fxkit/game/317f1/; LOOK at them enlarged.

## Report (under 150 words, weakest first)
What still looks or plays wrong by your own eye; the robot results; the 5-minute run numbers; the crew DOWN % before/after; load before/after; what you did NOT check. One round with one fix pass, then stop.
