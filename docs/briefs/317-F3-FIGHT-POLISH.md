# Brief 317-F3: polish MY VERSION's fight: a first boss a beginner wins, TRAIN you can FEEL, crates you notice
GOAL (what he will SEE): a new player tapping by hand beats the Harbour Warden on the first try without a last-second scrape; one DAMAGE buy makes the next wave visibly faster; the crate between waves is a little moment you notice.

Written 2026-12-17 ~10:06 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3. Do NOT run git. Do NOT publish.

## His words (verbatim, OWNER-LOG entry numbers)
- "I want the HOOK of the game to be upgraded and thats the most dangerous one. I dont want it to feel like a chore." (308)
- "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171)

## Read first
docs/helpers/LEDGER.md rows 317-F1 and 317-F2 (what they left open), slice2/NOTES.md (feature map), slice2/NOTES-lever.md (TRAIN knobs), docs/briefs/ART-DIRECTION.md + HIS-TASTE.md IN FULL.

## Files you own (back up each first as <file>.bak-318 in the same folder)
docs/redesign/v3/fxkit/pages/fight/lab/slice2/{slice.js, hud.js, hud.css, lever.js, lever.css, pops.js}. Nothing else.

## What to make (measurable)
1. FIRST BOSS FOR A BEGINNER: with AUTO off and a player who taps each card within ~1 s of it lighting (and answers BREAK late or not at all), the first Warden fight is won with the captain above 35% HP and at most one mate down, in 25-45 s. Tune ONLY the first boss for a new player (e.g. its HP or its first hits), not later bosses. Measure 3 runs each: a good tapper, a slow tapper (2-3 s late), and AUTO (after unlock) on a returning save.
2. TRAIN YOU CAN FEEL: after a DAMAGE buy, the very next hits show it (a short gold flash on the captain's blade and the damage number in gold for the next 3 hits), and the knob lifts so the first 3 DAMAGE levels together make a wave clear at least 20% faster (measure wave time before/after). Keep the cost curve shape; say the new numbers in NOTES-lever.md (mine, not his).
3. CRATES YOU NOTICE: the crate is about twice the size, lands ON the kill spot (move the next wave's entry if needed, or let the crate pop before they arrive), the lid opens fully with a small burst of coins on the 2-px grid; buy pops appear over the captain or the crew they affect.
4. THE PROMISE: the Warden in the opening is not a still: breathe/idle and one slow anchor swing.

## Check (all must pass)
node docs/redesign/v3/fxkit/game/p3-robot.js, game/p3-weapon.js, game/chest-choice-robot.js, game/train-robot.js, pages/fight/lab/slice2/crew-robot.js, pages/crew/onecrew-robot.js: 0 fails. Stills of each item in docs/redesign/v3/fxkit/game/317f3/; LOOK at them enlarged.

## Report (under 150 words, weakest first)
The 3 beginner runs (time, HP left, mates down); wave time before/after 3 DAMAGE levels; what still looks wrong; robots; what you did NOT check.
