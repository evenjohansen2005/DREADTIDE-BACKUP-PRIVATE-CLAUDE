# Brief 310-C: his approved items on the pages (an honest first day for a NEW player) + 307-B's open faults
GOAL (what he will SEE): a new player's pages tell the truth: the SKILLS weapon slot is the weapon in his hand, the daily pays an amount that fits a first day, the leaderboard and guild do not pretend he is rank 141 in a guild, the armory shows the weapons still to find as dark shapes, the fishing captain is not cut off, and fruit from any source lands in the one fruit slot.

Written 2026-12-17 ~07:00 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "Sure do ur 7 items, ur gonna be rhe smartest one yet, I told u to pick responsibly. And dont yes man me." (309)
- "Keep going, an extra for you aswell is that if you feel any page feels off like the art isnt the best it could be, improve that too." (307)

## Read first (only these)
1. docs/briefs/ART-DIRECTION.md and docs/briefs/HIS-TASTE.md IN FULL; docs/DISLIKES.md (what he rejected).
2. docs/redesign/v3/fxkit/game/DATA-CONTRACT.md (PLAYER fields: crew, fruit, fruitStore, equipped, weapons, items, afkPerHour), shared/state.js, shared/shell.js (the dock, SHELL.go).
3. The NOTES.md of each page you touch.

## Files you own (and ONLY these; back up each file first as <file>.bak-310 in the same folder)
pages/skills/*, pages/armory/*, pages/ranks/*, pages/guild/*, pages/daily/*, pages/pass/*, pages/rolls/*, the shop page that sells fruit (find it: the code that still writes skills.own for a fruit), pages/upgrades/upgrades.js (its SND map only), pages/shared/state.js (the afkPerHour new-game default only), fxkit/sea/out/* (FROZEN page: ONLY the two fixes in item 7). All under docs/redesign/v3/fxkit/. NOT the fight (pages/fight/** is brief 310-A's), NOT lane J defeat.js/defeat.css.

## What to make
1. SKILLS: the WEAPON slot of the loadout shows the weapon in the hand (PLAYER.equipped.weapon, its name and picture as ARMORY draws it); tapping it goes to ARMORY. No separate "weapon skill" there any more.
2. AFK (ECONOMY CALLS 10: AFK = 15% of the real fight rate): daily.js and pass/kit.js pay `PLAYER.afkPerHour` (the fight writes it, brief 310-A); the fallback is NOT 50000: a new game's default in state.js = 15% of the doubloons per hour a player earns at waves 1-5 (measure it: run the fight with game/p3-pace.js or a short robot, print doubloons per active hour, put the number and how you measured it in a comment). Every "N HOURS OF AFK" text shows the real amount.
3. RANKS and GUILD for a new player: the leaderboard shows his real best (PLAYER.fight.best, wave and sea) and an honest place ("NOT RANKED YET: CLEAR WAVE N" or his real place among the listed players), no fake rank; GUILD shows "NO GUILD YET" and a short list of guilds to join, instead of a guild he is already in.
4. ARMORY for a new player: the weapons still to find are dark silhouettes of their real shapes with "?" and where they drop (e.g. "SEA 1 BOSS"), instead of 14 EMPTY slots.
5. FISHING (sea/out, frozen, only this): the captain must not be cut by the top edge; the word BELI becomes the game's one wallet (DOUBLOONS, its coin icon). Nothing else on that page.
6. 307-B's open faults: (a) fruit from the shop and the pass reward LIGHTHOUSE goes into PLAYER.fruit / PLAYER.fruitStore by the contract, not skills.own; (b) leaving a fruit roll during its show keeps the EAT / STORE / KEEP choice (it comes back next visit, or the roll resolves to STORE); (c) Wren's and Sorrel's tiles use the same move names as their cards (FULL BROADSIDE, LAST BOTTLE; check every mate's tile vs card); (d) upgrades.js asks for sfx/final/slam.webm, a file that does not exist (live too): stop requesting it (no new sound, his rule 121; the EQUIP stays silent as it is today, without the 404).

## Do NOT
No phone, no new sounds, no image-generation tools, no files outside the list, no publish, no git, no fake data presented as the player's own.

## Check (all must pass before you report)
- node docs/redesign/v3/fxkit/game/p3-pages-walk.js (0 fails, 0 failed requests), docs/redesign/v3/fxkit/pages/crew/onecrew-robot.js, each touched page's check.js, game/p3-robot.js and game/p3-weapon.js (still 0 fails).
- A contact sheet BEFORE and AFTER of every changed page with ?game=1 at 1280x720 (docs/redesign/v3/fxkit/game/310c-before.png, 310c-after.png); LOOK at both enlarged.
- tools/pixelgrid.py on the armory silhouettes and the fishing captain (>= 80% on the page's grid).

## Report (under 150 words, weakest first)
What still looks or reads wrong by your own eye; the measured AFK rate and the day-1 daily amount it gives; robots; what you did NOT check. No praise. One round with one fix pass, then stop.
