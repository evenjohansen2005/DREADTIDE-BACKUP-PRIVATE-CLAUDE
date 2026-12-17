# Brief 316-P (two helpers, P1 and P2): fix the pages the PAGE GATE failed, so each passes: one clear NEXT, one pixel grid, a place not a form, and the WOW visible
GOAL (what he will SEE): every page tells a stranger in 5 seconds what it is for and what to tap next (one gold main button), looks like a place in the game (not a menu of boxes), and shows its best thing; the page gate passes it.

Written 2026-12-17 ~08:19 UTC (machine time) by the orchestrator (Opus 5.5). Helpers: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "I also want pages to be clear like it must pass you and some judges for being visually appealing and easily understandable and maybe more u perdonally think of, ur the orchasdtartor and the smartest" (319)
- "if you feel any page feels off like the art isnt the best it could be, improve that too." (307)

## Read first (only these)
1. docs/reviews/2026-12-17-pagegate-run1/REPORT.md IN FULL (the fails and the top 3 fixes per page, with stills in shots/), tools/pagegate/README.md and ANSWERS.md (how to re-run the gate on your pages).
2. docs/briefs/ART-DIRECTION.md and docs/briefs/HIS-TASTE.md IN FULL, docs/DISLIKES.md, docs/PLAYBOOK.md rules 46-52 (understanding tests U1-U11; the SAFETY VALVE 49: never delete what he liked; pass the rule another way).
3. The NOTES.md of each page you own (what was already tried and judged).

## Who owns what (back up each file first as <file>.bak-316 in the same folder)
- P1 owns pages/guild/*, pages/skills/*, pages/pass/* (under docs/redesign/v3/fxkit/). Fix the REPORT's top 3 for GUILD (a place with the guild boss seen; one gold JOIN; RICH: HIT THE BOSS as the primary), SKILLS (a new player opens on something owned, not a padlock; the fruit/lock re-drawn on the page's grid; one primary NEXT), PASS (CLAIM is the one primary, PREMIUM smaller or after the claim; SHE = the Ghost Fleet ship visible; small lowercase lines readable).
- P2 owns pages/crew/*, pages/treasury/* (the STORE), pages/ranks/*, pages/rolls/*, pages/armory/*. Fix: CREW (stars under each mate, one primary NEXT, RICH deck salient), STORE (the LANTERN re-baked on the 2-px grid; "+10%" readable; one big FEATURED pill), RANKS (LOVED, his 280: only the #1 captain re-drawn on the 2-px grid; nothing removed), ROLLS (ROLL 10 steps down when a free roll exists; the MOONFALL icon not over "YOUR"), ARMORY (RICH: the anchor not covering the captain; the silhouettes say where each really drops, not 26x "SEA 1 BOSS"; "LATER" labels to 4.5:1).
- NOT the fight (pages/fight/**: another helper), NOT shared/shell.js or shared/pointers.js, NOT fishing (frozen), NOT daily (it passes).

## Rules for every fix
- ONE primary NEXT per page state: the gold big button is the one thing to do now; everything else is visibly secondary.
- ONE pixel grid per scene: art at the page's own screen-px per art-px (a bigger object is drawn with MORE art pixels, never with bigger pixels; ART-DIRECTION R8).
- A place, not a form (his rejection of "pages made of text, numbers and rectangles"): show the thing (the boss, the ship, the mate), then the ledger.
- No colour-blindness work (his 168, 320). No phone. No new sounds. No image-generation tools (all art code-drawn).

## Check (all must pass before you report)
- Re-run the page gate on YOUR pages (tools/pagegate, three states) and put the before/after table in your report; target PASS on every state (appeal median >= 8 needs the stills to look good: LOOK at them enlarged yourself first).
- Each page's own check.js 0 fails; node docs/redesign/v3/fxkit/game/p3-pages-walk.js 0 fails; P2 also crew/onecrew-robot.js.
- Before/after stills per page in docs/reviews/2026-12-17-pagegate-run1/fixes-p1/ or fixes-p2/ (JPG).

## Report (under 150 words, weakest first)
Which page states still FAIL and why; the gate's before/after; what you did NOT check. No praise. One round with one fix pass, then stop.
