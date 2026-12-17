# Brief 310-A: the 13 crew/fruit moves must look right IN THE REAL FIGHT (and the 3 weak ones redone)
GOAL (what he will SEE): he puts KUROSHIO in front, taps the CREW card, and Kuroshio, standing where he stands on our deck, cuts the row of enemies THAT ARE THERE in one stroke; no extra enemy appears, no mate is drawn twice, the cut is clearly visible. Same for all 13 moves, against waves and against the boss.

Written 2026-12-17 ~07:00 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123 (an old doc's "/home/user/Ny mappe/X" = the repo root + X). Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171)
- "does it have the right pixel count, it feels like choppy just looking at it" (286)
- "really get creative on the crew : why will people want them?" (276)

## What is wrong now (seen by the orchestrator in the real fight, crew-robot strips)
1. ONE STROKE in the real fight: a BLUE FISHMAN and a second set of figures appear that are not in the fight (the clip's own foes are drawn); the whole cast bunches in the middle; the cut itself is hard to see in 300-1050 ms. Check every one of the 13 the same way.
2. 307-C's own weakest three: SALT STATUES (the salt looks like washed-out silhouettes; the "crumble" is the engine sliding them into the deck, not cracking); SNACK TIME (Biscuit is 20 art px and reads as an egg in a bucket, and he does NOT look like the Biscuit drawn on our deck, a yellow cat-like face in a bucket; the giant eye is half hidden behind the elite); CHECKMATE and STING OPERATION are as small as GULLS though they are EPIC.
3. Damage numbers pile on top of each other in several clips (900 900 900, 250 200 160): in the fight they must read one by one.
4. sheet.png labels GULLS "UNCOMMON"; the game says RARE (rolls.js t:2).

## Read first (only these)
1. docs/briefs/ART-DIRECTION.md and docs/briefs/HIS-TASTE.md IN FULL.
2. docs/HANDOVER-TECH.md section 3.8 (how the fight plays a clip through SPLIT: HIT and KILL forms; what the fight strips from a clip) and 9.
3. docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/NOTES.md (307-C's work log), crewfruit.js; slice2/crewdeck.js (CLIPMAP, how a card picks its clip), slice2/slice.js (search SPLIT, mkMate, DECK, PROG). How today's card clips (keel, wire, moon) map the clip's foes onto the fight's real foes is the model: copy it.

## Files you own (and ONLY these)
- docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/* and docs/redesign/v3/fxkit/pages/fight/lab/slice2/{slice.js, crewdeck.js, shellbridge.js, hud.js, hud-extra.js, hud.css, index.html, crew-robot.js}. Back up each file you change first as <file>.bak-310 (in the same folder).
- slice.js holds the block `var PROG` (the save of level/wave between pages): keep it working.

## What to make
1. Every one of the 13 moves in the REAL fight (slice2/index.html?chest=2&game=1, PLAYER.crew.deck and PLAYER.fruit set by the robot): hits the fight's own enemies (their count, their looks, their places), never a clip-only foe; a mate move is done by the mate FROM its deck spot (hide the deck figure while its clip shows it, back after; never twice); a fruit move by the captain; HIT and KILL forms both look right; against the boss (Harbour Warden, the sea-1 boss) as well.
2. Redo SALT STATUES (the enemies get a salt crust that cracks and breaks off: a real crack, not a fade), SNACK TIME (Biscuit as he looks on our deck, bigger; the kraken under our ship eats the row; the eye in full view; the biggest crew move), and make CHECKMATE and STING OPERATION clearly bigger than the RARE moves (EPIC = more screen).
3. Numbers: one readable number per hit in the fight (stagger or merge; no pile).
4. The AFK rate (his item 2, ECONOMY CALLS 10): in PROG (slice.js), measure the doubloons the player earns per hour of ACTIVE fight (doubloons gained / fight time, smoothed) and write `PLAYER.afkPerHour = Math.round(0.15 * thatRate)` with PROG's save. Nothing else about AFK (the pages are brief 310-C's).
5. Fix the sheet label (GULLS = RARE).

## Do NOT
No phone, no sound, no image-generation tools (all art is code-drawn), no files outside the list, no publish, no git. Do not touch shared/state.js, the pages, lane J defeat.js/defeat.css.

## Check (all must pass before you report)
- Extend crew-robot.js: for each of the 13 moves, a 16-frame strip across the WHOLE clip in the real fight (real ms printed), a count of enemies before/after the clip starts (must match), a check that each mate id is drawn once; one boss case per kind (a fruit, a mate). A sheet of one key frame each. A reel recorded from the real fight (about 40 s).
- Keep passing: node docs/redesign/v3/fxkit/game/p3-robot.js, game/p3-weapon.js, crew/onecrew-robot.js; 0 page errors.
- tools/pixelgrid.py on 3 frames of each REDONE clip (>= 80% on the grid as shown).
- LOOK at the sheet and at least 6 strips enlarged; fix what looks wrong once.

## Report (under 150 words, weakest first)
The weakest 3 moves in the real fight by your own eye and why; enemy-count and draw-once results; robots; AFK rate measured (doubloons/hour active, and the afkPerHour it writes at wave 1 and wave 6); what you did NOT check. No praise. One round with one fix pass, then stop.
