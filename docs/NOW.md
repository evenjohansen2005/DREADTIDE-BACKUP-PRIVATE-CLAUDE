# NOW (one page; rewritten whole at every step). Last rewrite: 2026-12-17 06:37 UTC by the orchestrator (session_01Ki5FEKoJr8MtHHN93U8P5c, Opus 5.5 extra-high).

READ FIRST: docs/HANDOFF-2026-12-17.md (the entry point), docs/LEARNING-2026-12-17.md (what this session learned, measured and found).

## STATE (owner 307: "Keep going" = the save + HANDOFF 9 item 2, then item 1; improve art that feels off; CONSULT him on other changes)
- DONE by me (in the repo, not published): the fight's progress is saved between pages (slice.js block PROG: level, XP, wave, best, max HP; a cleared wave or a dead boss saves the next wave); robots p3-robot + p3-weapon 0 fails; my save check passes at 3 points. Forge enchant chips: boss names fit (forge.css). Tools made portable: ship.py, quotes/check.py, quotes/anyq.py.
- RUNNING (3 helpers, Opus 5.5 MEDIUM, each its own files; started 06:27 UTC):
  - 307-A FIGHT (fight/lab/slice2/*): the deck crew from PLAYER.crew on deck, card 2 = CREW (front mate's move), card 3 = FRUIT from PLAYER.fruit, CLIPMAP with stand-ins until 307-C's clips exist.
  - 307-B PAGES: DONE 06:45 UTC, committed 8ca316b. One crew, one fruit, one loadout (PLAYER.crew / PLAYER.fruit); my re-run of onecrew-robot: 17 ok, 0 fails; contact sheet pages/crew/shots/onecrew-contact.png looked at. FIX LIST for the next round: (1) shop fruit + pass LIGHTHOUSE still write skills.own, not PLAYER.fruit; (2) leaving a fruit roll mid-show loses the EAT/STORE choice; (3) Wren/Sorrel tiles say VOLLEY/BOTTLE, cards say BROADSIDE/LAST BOTTLE; (4) sfx/final/slam.webm 404 on armory EQUIP (missing in live too, pre-existing).
  - 307-C CLIPS (new folder fight/lab/crewfruit/): 13 fight clips cf/<id> (5 fruits, 8 mates), reel + sheet + strips.
- After they report: I check each (pictures enlarged, two claims re-measured, robots), wire 307-C's keys into 307-A's CLIPMAP if needed, run ship.py prepare, then UPDATE the DREADTIDE artifact only after his look at the reel (or his word).
- Servers: 8765 (docs/redesign/v3) as background task, started ~06:18 UTC (2 h: restart before ~08:15).
- Loop: OFF (supervised). Safety net trig_013WqMz2JzWq8dFNU5k8hmto disabled. Helpers wake me when they finish.

## OWNER 308: AUTONOMOUS NIGHT. The plan: docs/briefs/308-NIGHT-PLAN.md (waves 1-4, caps, rules). Asked him 5 questions at 06:37 UTC (he answers once, then sleeps; after that I decide alone with the defaults):
- A. Usage % left / a cap (default: at most 12 helper runs tonight, max 3 at once).
- B. DREADTIDE: one update near morning after ship.py + robots + my look, rollback id in NOW (default yes).
- C. The 7 items below (default: yes to 1, 2, 3, 5, 6; 4 into the hook variants; 7 only with his yes).
- D. Videos: private #video-feed only, 3-5 good ones, not a fixed one an hour (default as written).
- E. Fresh session after 2 compactions (not 4-6), reading HANDOFF + LEARNING + NOW + the night plan.

## THE 7 EARLIER ITEMS (asked in chat 2026-12-17 06:28 UTC; my pick first in each)
1. WEAPON card: the held weapon decides the move (pick) vs a separate WEAPON skill from the SKILLS page.
2. AFK rate = 15% of the real fight rate (decided in ECONOMY CALLS 10, never built): day 1 daily ~2,000 doubloons instead of 100,000.
3. New-player honesty: real best stage on the leaderboards; guild page "no guild yet" + guilds to join, instead of fake rank 141 and a fake guild.
4. Small chests from elites (open question): 3-4 reveals in the first session instead of 1.
5. Armory for a new player: weapons still to find as dark silhouettes with "?" instead of 14 EMPTY slots.
6. ART: redraw the 7 reveal weapons at double resolution (one pixel size beside the 2-px scene) + the starter RUSTED CUTLASS at reveal quality (his 294 "sloppy").
7. FISHING (frozen): may I fix only the captain cut off at the top edge and the BELI words?

## NEXT
1. Check the three helpers' work; fix rounds of at most 3 points; then his look.
2. Then HANDOFF 9 item 1 (every item works) + whatever he approves of the list above.
