# THE CORE LOOP FIX (orchestrator's own synthesis of LEAVE LOG run 1; 2026-12-17 ~07:50 UTC). Mine. Source: docs/playtest/2026-12-17-leave/LEAVE-LOG.md (two claims re-checked by me: AUTO on by default, slice.js `auto: true`; EQUIP NOW gold on a -96% COMMON, frame L02).

## The diagnosis in one line
The first 2 minutes are a good trailer (boss, coin fountain, chest climb to LEGENDARY, the blade in his hand); after that the game has EARN and PUSH but no SPEND, no CHOOSE, no NEW: a treadmill with no handle (15 new things in minutes 0-2, 6 in minutes 2-30; longest stretch with nothing new 528 s; real choice 2.5% of the time).

## Root causes (not symptoms)
1. NO SINK, NO LEVER: doubloons pile up (5,561 by 30:00) and nothing on the fight screen spends them. The idle genre's loop is earn -> spend -> visibly stronger -> push -> wall -> spend; we are missing the middle, so a wall is a dead end (7 defeats, each followed by replaying the same 5 waves).
2. THE TAP DOES NOT MATTER: AUTO is on from second 0 and fires the cards; 448 taps changed nothing but a QUEUED label. The BREAK window already in slice.js ("a BREAK is answered by a card") is answered by AUTO too, so the player never learns it.
3. NOTHING NEW AFTER MINUTE 2: the SAME boss (Harbour Warden) for 10 seas, the same enemies, the sea only changes the sky tint; the goal chip says REACH WAVE 10 until wave 50.
4. THE CHEST CHAIN GOES DOWN: LEGENDARY at 1:40, then COMMON / the same Noonblade / COMMON, each pushed with a gold EQUIP NOW (brief 312-A fixes the button and the duplicate).
5. THE GAME NEVER POINTS ANYWHERE: 0 page visits in 30 minutes; the systems that already exist (upgrades, forge, crew and fruit rolls, daily, pass) are never reached (312-A adds badges; badges alone are not enough for a kid who never looks down).
6. Smaller: the crew lies DOWN most of each wave from sea 5 (crew HP does not scale); LUCK x98.3 "1 in 20" on a COMMON confuses; CLAIM sits over the FIGHT tab far from the chest.

## What already exists and must be CONNECTED, not rebuilt (check docs/SHELF.md before any brief)
pages/upgrades (rows that spend doubloons), armory forge (temper/enchant), crew rolls (PLAYER.crew), fruit rolls (PLAYER.fruit, the FRUIT card), daily, pass, 13 crew/fruit moves (cf/<id>), boss designs OLD LANCE / MORAY / BISHOP / LANTERN MAW in pages/trailer/bossdesign, the BREAK window in slice.js.

## The plan (my picks; FIXES go in the default game, TASTE goes behind ?hook=b so he plays both)
FIXES (no taste involved; default):
- F1 the chest end card never pushes a downgrade; a duplicate is +1 STAR (312-A, running).
- F2 dock badges for real news (312-A, running).
- F3 the goal chip climbs (next goal when one is met: wave 10 -> beat the sea-2 boss -> reach sea 5 ...).
- F4 crew HP scales with the captain's level (no crew lying dead from sea 5).
- F5 the LUCK panel only on rare-or-better results; CLAIM next to the chest.

THE FIRST-SESSION SCRIPT (?hook=b; the idea: every chest UNLOCKS a new kind of thing, so minutes 2-10 keep giving "new"):
- B1 THE LEVER: one UPGRADE button on the fight screen (next to the cards) that spends doubloons on the next row of pages/upgrades (damage / crew HP / coin gain); the first boss reward covers the first buy; it glows when affordable; the DEFEAT panel puts it next to "you lost by 29%". A wall becomes a decision. (Economy numbers from PACE-292 / the upgrades page, one source.)
- B2 THE TAP MATTERS: AUTO is OFF until the first boss is beaten; cards pulse when ready; the Warden's BREAK window is announced ("TAP NOW") so the first win is the player's own; "AUTO UNLOCKED" is itself a reward after the first chest.
- B3 THE UNLOCK CADENCE (a new thing every 60-120 s for 10 minutes): chest 1 = the LEGENDARY blade (keep, it works); chest 2 = a CREW pull (a free crew roll ticket that plays the crew reveal and puts the mate on deck: the CREW card changes); chest 3 = a FRUIT (the locked FRUIT socket fills: a new card with its own move); then the forge (temper the blade with scrap), the daily. Chests stop being "another weapon, probably worse" and become "the next system".
- B4 SEA 2 HAS ITS OWN BOSS: OLD LANCE (the narwhal he liked) at the end of sea 2, so the second boss is new (later Moray, Bishop: one per sea).
- B5 THE COLD OPEN (for the TikTok scroller who quits at 0:20): the game opens on the Warden at low HP with SKYFIRE ready and "TAP" on it; the boss dies by his tap within 5 s, the chest climbs; then the normal waves start.

## How it is judged
Re-run the leave robot (tools/playtest/leave.js) on ?hook=b and the default, with a second robot rule "a curious player tries the dock every 3 minutes" and "KEEP the better weapon". Targets for ?hook=b: strict longest nothing-new under 120 s in minutes 0-15; real choice over 15% of the time; P2 quit minute later than 15:00; P3 still there at 1:00. And HIS play of both versions decides.

## Order (by value and by file owners)
312-A (running) -> after 310-A releases slice2: F3 F4 F5 + B2 + B5 in one fight helper -> B1 (fight HUD + upgrades page) -> B3 (chests -> crew/fruit tickets) -> B4 (OLD LANCE wired with the full WARDEN API) -> leave robot re-run on both.

## MY VERSION (his 318, 07:58 UTC: "make your own version as exact as you want it overnight ... From stuff from my text too")
- The OLD game is saved twice: the live DREADTIDE artifact stays at v 1797485131-8b3e (not touched tonight), and git branch `saved/dreadtide-1797485131` (commit 39b504a) holds its exact files.
- So no switches: main becomes MY version, built in full (F1-F5 and B1-B5 above), one commit per feature so any single feature can be taken out if he dislikes it. It is shown as a SEPARATE artifact ("DREADTIDE: night version") so he can play old and new side by side in the morning; DREADTIDE itself changes only on his word.
- His texts that shape it (verbatim in OWNER-LOG): the hook must not be a chore (308); love it or want to continue instantly; models and animations that make you leave (309); EXTRAVAGANT, a movie, amaze instantly (NORTH-STAR); surprise and anticipation, not predictable payouts (DOPAMINE); bosses that look good with good animations, new enemies, crew, weapons, skills, fruits (308); "why will people want them?" for the crew (276); ROLL stays its own page (105): a chest gives a roll TICKET and points to ROLLS, the roll itself happens there.
- Judged by: the leave robot on my version vs run 1 (the old game), then his play.
