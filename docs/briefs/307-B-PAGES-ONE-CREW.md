# Brief 307-B: one crew, one fruit, one loadout on the pages (HANDOFF 9 item 2, page side; part of item 1)
GOAL (what he will SEE): a NEW GAME's CREW page shows the two mates he really has (Wren and Sorrel, on deck), not a mock Kuroshio; a crew roll on ROLLS puts the new mate in his roster; putting a mate on deck on the CREW page is what the fight shows; the fruit he rolled is the one on the SKILLS page; ROLLS spends his roll items before gems.

Written 2026-12-17 by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123 (an old doc's "/home/user/Ny mappe/X" = the repo root + X). Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (running; if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git (I commit after checking). Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "When I get a weapon its all cool looking, i go to armory and its swapped to some sloppy low quality, different item but same weapon / rarity, but then I go back to fight, and it kept the same sloppy weird thing" (294) -> ONE item = ONE identity everywhere; the same for a crew mate and a fruit.
- "Keep going, an extra for you aswell is that if you feel any page feels off like the art isnt the best it could be, improve that too." (307)
- "You should be able to buy fruit rerolls, and crew rerolls, and gems." (282)

## Decided (do not re-open)
- Slots WEAPON / FRUIT / CREW / ULTIMATE (DECISIONS 02:44 Q8). "A new fruit REPLACES the old; 1 free storage slot, more for Robux/gems" (Q5). Crew mates come from crew rolls (my working answer since 286; his Q6 is open, so build nothing else for it).
- A NEW GAME (state.js, ?game=1) starts with: Wren + Sorrel owned (0 stars), deck ['wren', 'sorrel'], NO fruit (PLAYER.fruit = null), and the rolls page's free roll(s) as today. Outside the game (no ?game=1) every page keeps its demo data exactly as now.

## THE DATA CONTRACT (you WRITE it; brief 307-A's fight reads it in parallel)
- `PLAYER.crew = { owned: { <mateId>: { stars, copies } }, deck: [frontId, behindId] }`
- `PLAYER.fruit = { id, stars } | null`  (ids: gulls, salt, undertow, lantern, moonfall)
- `PLAYER.loadout = { weapon, fruit, crew, ultimate }` (exists; fruit and crew now FOLLOW PLAYER.fruit and PLAYER.crew.deck[0]: 'c-<mate>' for crew, the fruit id for fruit)
- `PLAYER.items.roll_fruit`, `PLAYER.items.roll_crew` (exist in the contract: spent before the free roll and before gems)
- Write these into docs/redesign/v3/fxkit/game/DATA-CONTRACT.md (one row each: field, shape, who writes, who reads) and the new-game defaults into shared/state.js. Do not bump saveVersion unless an EXISTING field changes shape (these are new fields).

## Read first (only these)
1. docs/briefs/COMMON.md, docs/briefs/HIS-TASTE.md, docs/DISLIKES.md (sections 1-2, the 266-299 table).
2. docs/redesign/v3/fxkit/game/DATA-CONTRACT.md, P3-NOTES.md; docs/redesign/v3/fxkit/pages/shared/state.js, SHELL-NOTES.md section 0.
3. crew/crew.js + crew/NOTES.md; rolls/rolls.js + rolls/NOTES.md; skills/skills.js + skills/NOTES.md (each page's check.js).

## Files you own (and ONLY these)
- docs/redesign/v3/fxkit/pages/shared/state.js (new fields + new-game defaults ONLY), docs/redesign/v3/fxkit/game/DATA-CONTRACT.md, pages/crew/* (not crew/art/rigs.js: read only), pages/rolls/*, pages/skills/*.
- Do NOT edit: shared/shell.js, fight/lab/** (brief 307-A owns slice2/, brief 307-C owns crewfruit/), armory/, daily/, pass/, treasury/, ranks/, guild/, the fishing page.

## What to change (numbers are the spec)
1. CREW page: in the game it reads PLAYER.crew (roster = owned mates with their stars/copies; mates not owned stay the existing "?" ROLL tiles; bond shows 0 for a new mate unless a field exists: no invented numbers); IN FRONT / BEHIND / REST write PLAYER.crew.deck (2 slots; the locked SEA 5 and GAME PASS slots stay locked as now) and call PLAYER.changed('crew'). The selected mate on arrival = deck[0].
2. ROLLS page, CREW tab: a roll adds the mate to PLAYER.crew.owned (a repeat = +1 copy; stars from copies by the page's existing rule) and PLAYER.changed('crew'); spends items.roll_crew first, then a free roll, then gems (the price as now). FRUITS tab: a roll sets PLAYER.fruit (replace rule + storage as now), spends items.roll_fruit first, then free, then gems. The page's mock player (`M`, line ~31) is used only outside the game.
3. SKILLS page: FRUIT tab = the owned fruit's move only (none -> one locked tile "ROLL A FRUIT"); CREW tab = the moves of owned mates; the loadout's FRUIT = PLAYER.fruit, CREW = the deck's front mate (shown, not picked here: picking a crew move = putting that mate in front on the CREW page; say this in one short line under the slot, plain words). WEAPON and ULTIMATE as today. Rename the skills page's "IN HAND" tag to "IN USE" (the armory uses IN HAND for weapons: one word, one meaning).
4. Every page still fills the window (fractional fit) and stays on one pixel grid (tools/pixelgrid.py on any new drawing: >= 80% and < 64 colours).

## Do NOT
No phone, no sound, no new systems, currencies or buttons beyond what is named here, no signs or arrows, nothing outside owned files, no publish, no git.

## Check (desk 1280x720; from the repo root)
- Each page's check.js: 0 errors. `node docs/redesign/v3/fxkit/game/p3-pages-walk.js` if it runs (read its usage line first).
- Your walk robot (new file pages/crew/onecrew-robot.js): NEW GAME (?game=1, fresh context) -> CREW shows exactly wren+sorrel on deck and owned; ROLLS crew free roll -> a new mate in PLAYER.crew.owned; CREW: put it IN FRONT -> PLAYER.crew.deck[0] = it; ROLLS fruit roll -> PLAYER.fruit set; SKILLS shows that fruit and the front mate's move in the loadout; reload keeps all of it; items.roll_crew = 2 set by hand -> the next crew roll spends an item, not gems. Print each step's PLAYER fields; screenshots of each page state (onecrew-*.png) and one contact sheet; LOOK at it enlarged.

## Report (under 150 words, weakest first)
Numbers, files changed, the contract rows, what still looks wrong, what you did NOT check. No praise. One round, then stop.
