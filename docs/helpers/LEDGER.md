# HELPER LEDGER (owner 309: "analyze every helper ever and learn how to prompt them and detail them better each time, and log that so every version after you gets smarter")
One row per helper, written when its report is CHECKED (not when it says done). Columns: brief | launched (UTC) | tokens | minutes | first-round result as checked by the orchestrator | what I had to fix or redo | what the BRIEF missed (the lesson). The lessons are gathered into docs/helpers/BRIEF-CRAFT.md.

| brief | launched | tokens | min | checked result | fixed/redone by me or the next round | what the brief missed (lesson) |
|---|---|---|---|---|---|---|
| 307-A fight crew + CREW/FRUIT cards | 06:27 | 333k | 24 | deck crew from PLAYER.crew works for 4 decks; cards right; robot 12 cases 0 errors | 2 p3-robot checks still on the old fruit rule (I moved them to card keys); crew moves played by the CAPTAIN as stand-ins | when a contract changes, the brief must list the OLD robot checks that will break and say who updates them |
| 307-B one crew/fruit/loadout on the pages | 06:27 | 265k | 13 | onecrew robot 17 ok 0 fails (re-run by me); contact sheet right | 4 faults carried to 310-C (shop/pass fruit, roll left mid-show, move names, slam.webm 404) | list EVERY writer of a field that changes meaning (the shop and the pass also wrote fruit) |
| 307-C 13 crew/fruit clips | 06:27 | 466k | 31 | 13 clips, SPLIT ok, 100% grid, lab page clean; good art (UNDERTOW, LANTERN, MOONFALL, ONE STROKE) | in the REAL fight a clip draws its own foes (an extra fishman), the mate stands at clip x46; SALT and SNACK TIME weak; numbers pile | a clip brief must demand the check IN THE REAL PAGE, not only in a lab page; "never drawn twice / same enemy count" must be a robot check |
| 310-A moves in the real fight | 07:02 | | | | | |
| 310-B leave log tester | 07:02 | 280k | 45 | 30 real minutes, 0 errors; LEAVE-LOG with numbers, 12 leave frames, peaks; 2 claims re-checked by me (AUTO on by default: slice.js auto:true; EQUIP NOW gold on a -96% COMMON: frame L02) = TRUE | none needed | the robot always pressed EQUIP NOW, so wall times are pessimistic; judged 18 of 45 sheets fully: next run must say 'judge every sheet' and give the robot a KEEP-the-better rule |
| 310-C his items on the pages | 07:02 | | | | | |
| 311-V video study | 07:26 | | | | redirected at 07:33 to build on the earlier research | MY BRIEF MISSED the existing hook research + his votes (he had to remind me, 314). CLAUDE.md says read docs/SHELF.md before ANY brief; I skipped it. Rule: grep SHELF.md, docs/videos, docs/research_notes for the topic before writing a brief |
| 311-G GitHub scout | 07:26 | 196k | 11 | SCOUT.md + repos.csv (67) + VAULTS.md; 5 trials worked (PySceneDetect found the reel's 11 shots; pixelfx renders; odiff 0.1 s/pair) | not yet looked at by me in depth | the brief worked first time: concrete areas in value order + 'try the top 5 on OUR material' gave measured results, not a list |

## Patterns so far (feed BRIEF-CRAFT.md)
- Helpers check what the brief names and little else: every "it must look right in X" needs a robot or a picture of X in the Check list.
- Report "weakest first" works: all three named their real weak spots honestly; my own look found ONE more each (always look).
- Token cost per helper ~265-470k; a clip/art helper costs the most.
