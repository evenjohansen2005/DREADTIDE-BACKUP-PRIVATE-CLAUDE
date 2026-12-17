# Brief 312-A: the chest never tricks the player, duplicates are worth something, and the game POINTS at what to do next (fixes from the LEAVE LOG run 1)
GOAL (what he will SEE): after a LEGENDARY, a COMMON chest no longer offers to throw the LEGENDARY away with a big gold EQUIP NOW; the same weapon again visibly becomes a STAR on the one he holds; and when he has doubloons to spend, a free roll, or a new weapon, the dock tab lights up with a badge so he knows where to go.

Written 2026-12-17 ~07:48 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "I want the HOOK of the game to be upgraded and thats the most dangerous one. I dont want it to feel like a chore." (308)
- "u have to love the game or want to continue instantly, it mihht be bad models or amimations that make u wanna leave instantly, or hook, or game loop" (309)

## What the LEAVE LOG found (docs/playtest/2026-12-17-leave/LEAVE-LOG.md; read sections 0-2 and the leave frames L02, L05, L06, L11)
- 02:49 and 05:51: a COMMON at -96% vs the held NOONBLADE ends on EQUIP NOW as the big gold button and KEEP small (frame L02): a new player throws away his LEGENDARY.
- 04:43: the second LEGENDARY climb ends in the SAME Noonblade, shown like a new weapon (frame L05): a let-down with no value.
- 05:40 to 30:00: 1,250 then 5,561 doubloons and nothing on the fight screen ever points at ARMORY, SKILLS or ROLLS (no badge in 30 minutes).

## Read first (only these)
1. docs/DECISIONS.md: search "DUPLICATES" (line ~235: same weapon = a STAR, max 5; any other = SCRAP that TEMPERS sure to grade B) and the economy lines near it; docs/redesign/v3/fxkit/game/DATA-CONTRACT.md (PLAYER.weapons stars, items, equipped).
2. docs/redesign/v3/fxkit/pages/fight/lab/slice2/chest2/ (BEATS.md, reveal.js section 7 THE END, chest2.js THE RETURN), slice2/shellbridge.js onWeapon (how a chest weapon reaches PLAYER.weapons) as READ ONLY.
3. docs/redesign/v3/fxkit/pages/shared/shell.js: the dock badges that already exist (search `badges`), how a page sets one.

## Files you own (and ONLY these; back up each first as <file>.bak-312 in the same folder)
- docs/redesign/v3/fxkit/pages/fight/lab/slice2/chest2/* (the reveal's end card and its choice).
- docs/redesign/v3/fxkit/pages/shared/shell.js (badges ONLY: who sets them from PLAYER).
- A NEW file docs/redesign/v3/fxkit/pages/shared/pointers.js if you need one (loaded by shell.js).
- NOT slice2/slice.js, hud*.js, shellbridge.js, crewdeck.js, index.html (brief 310-A is editing them now); NOT the pages (brief 310-C). If you need a one-line hook in one of those, write it in your report and I will add it.

## What to make
1. THE END CARD decides honestly: if the new weapon is STRONGER than the held one, EQUIP NOW stays the big button; if it is WEAKER, the big button is KEEP (it goes to the armory) and the weaker one shows its real use; nothing equips a downgrade by the big button. The power comparison stays visible.
2. DUPLICATES by the decided rule: the SAME weapon again = "+1 STAR" on the one he owns (show the star landing on it, the power going up; max 5), not a second copy; any OTHER weaker weapon = SCRAP as DECISIONS says (show what it gives). Write the result into PLAYER by the contract.
3. POINTERS: the dock badge lights when there is something to do on that page: ARMORY (a new weapon, an affordable upgrade or temper), ROLLS (a free roll, roll items), SKILLS (a new move), DAILY (a claim ready). One rule table in one place; a badge clears when the page is visited. Nothing flashing all the time: only real news.

## Do NOT
No phone, no sound, no image-generation tools, no files outside the list, no publish, no git, no new currencies.

## Check (all must pass before you report)
- A robot (NEW docs/redesign/v3/fxkit/game/chest-choice-robot.js): (a) hold a LEGENDARY, open a COMMON: the big button is KEEP and the LEGENDARY stays equipped after tapping it; (b) open the same weapon again: stars +1, no second copy; (c) a stronger weapon: EQUIP NOW equips it; (d) with doubloons for an upgrade / a free roll: the ARMORY / ROLLS badge shows, and clears after a visit. Pictures of each end card (1280x720) in docs/redesign/v3/fxkit/game/312a/; LOOK at them enlarged.
- Keep passing: node docs/redesign/v3/fxkit/game/p3-robot.js and game/p3-weapon.js (if a check there assumed the old big button, update it and say so), 0 page errors.

## Report (under 150 words, weakest first)
What still reads wrong by your own eye; the robot results; any one-line hook you need in a file you do not own; what you did NOT check. No praise. One round with one fix pass, then stop.
