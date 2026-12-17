# RANKS: the leaderboard (pages/ranks, brief 271 JOB A1, 2026-12-17 02:50 UTC, Fable helper)

## Brief 289 (2026-12-17, P3 page side, the one game): read this first
Titles itself LEADERBOARDS; persist:true (?fresh=1 for robots). check.js: fails [], errors [].
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
His words: "mock up some of the pages like leaderboard ... a picture of their face next to their roblox username, whether its based on ENDLESS STAGE, RAREST WEAPON DROP ... showing what # we're at whether it says 100+, which is always visible if we're not top 100" (271); "if you're making some kind of podium ... use looks from ingame, like the bodies from ingame ... Make the mockup ones hold like rare weapons" (273).
Open: http://127.0.0.1:8765/fxkit/pages/ranks/index.html  switches: ?board=deep|drop|hit|bounty|boss|catch|crew ?scope=server|friends|global ?period=week|all ?f2p=1 ?me=1 ?fast=1 ?noshell=1. Not published.
Files: index.html, ranks.js (everything; window.PAGE_RANKS), check.js (robot + stills), shots/. Reads only: shared/state.js, shell.js (page id leaderboard, title RANKS), people.js.

## ALL DATA IS MOCK
Names are generated (word lists NA/NB in ranks.js: "brinebeard_2011" style), no real user. Every value is a seeded curve between a made-up #1 and #100 (BOARDS[].all / .week = [top, hundredth, yours]). Titles, rank-change arrows, grades, LUCK numbers and the small "1 IN N" on the card are mock (the 1 IN N is a separate made-up number, never the LUCK number rewritten). SERVER = 14 captains, FRIENDS = 9, both built around your own value.

## What is on the page
- 7 picture tabs: DEEPEST (endless stage), RAREST DROP (weapon + rarity colour + grade + LUCK xN), BIGGEST HIT, BOUNTY (total power), BOSS HUNTER, BIGGEST CATCH, and my addition TOP GUILDS (flags instead of faces). The sign under the podium says what the number means.
- SERVER / FRIENDS / GLOBAL, THIS WEEK / ALL TIME, and FREE TO PLAY ONLY (his own decision in DECISIONS: a free-to-play leaderboard).
- THE PODIUM: the top three as full in-game captains from the avatar maker (random look + coat, boots, aura; hats left off so the crown reads), each holding a rare+ weapon (on RAREST DROP: the weapon they pulled), on three cargo stacks in front of the dusk sun. #1 is drawn at 3x, the others at 2x. Order of arrival: 3rd, 2nd, 1st drop in and land; crowns drop on; numbers count up; #1 gets slow rays (in the drop's rarity colour on RAREST DROP) and a gold glint over its plate (gold, not the Robux rainbow).
- THE LIST: rank 4 to 100, six whole rows, a face in a brass porthole, name, title, the value, an up/down arrow or NEW. Wheel, drag, arrow keys; it always stops on whole rows.
- YOUR ROW, pinned, always: "#100+" outside the top 100 with the honest gap ("65 MORE STAGES TO ENTER THE TOP 100" = the value of #100 minus yours plus 1); inside it shows your rank and the gap to the captain above. Click it: the list scrolls to your row, which pulses gold. On a podium it says so.
- Tap any captain (row or podium): a pop-up card (not a page: owner 275): the full figure, name, title, rank, deepest stage, biggest hit, fruit, sea reached, rarest drop with rarity, grade, LUCK xN and a small 1 IN N.

## Invented (not in the game)
TOP GUILDS board; FREE TO PLAY ONLY as a toggle; titles; rank-change arrows; the fruit names on the card (EMBER, TIDE...); "BOUNTY = total power" (HIS-TASTE says the bounty stat is NOT decided: ask him).

## Weak (blunt)
- Weapon icons are cut out of the hero drawing (people.js has no icon call): small and dark in the row tiles; only 14 weapons exist there, so the top of RAREST DROP repeats two mythical names.
- Auras on podium captains are busy at 3x and hide part of the body.
- The card's stats are random per captain, not derived from the boards.
- The #2/#3 plates are tight: long names shrink to 16-18 px.
- A real global rank past 100 is not shown (the page only knows the top 100, as Roblox ordered stores do): "#100+" plus the gap is the honest version.
- Text is canvas text (smooth edges) on pixel art, like the pass page.

## Checks
node docs/redesign/v3/fxkit/pages/ranks/check.js : real clicks on every tab, toggle, the pinned row, a row, a podium captain, the X; wheel both ways; the gap arithmetic; sorted + unique names; 200-click fuzz; fps. Last run: fails [], errors [], 61 fps.
Stills (1280x720): shots/main.png, open_1_slide.png, open_2_land.png, board_<id>.png x7, scope_server.png, scope_friends.png, f2p.png, you_inside_pinned.png, you_inside_found.png, you_on_podium.png, scrolled_end.png, card_row.png, card_first.png.

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- In the game YOUR row is real: DEEPEST = PLAYER.fight.best in WAVES (sea = 5 waves), BOSS HUNTER = bosses beaten; otherwise NOT RANKED YET + what puts you on it; '--' not '#100+'; no invented guild/weapon/arrow; your card shows only real stats. check.js 'wheel to the end (6005 of 6006)' failed 2 of 3 runs after 310-C and passed the 1 run of the pre-310 file; lab mode code is unchanged, so likely a timing flake (the scroll eases to its target), not proven.

## Brief 316-P2 (2026-12-17 08:45 UTC, Opus 5.5 helper): page-gate fixes
Backups *.bak-316. Stills before/after: docs/reviews/2026-12-17-pagegate-run1/fixes-p2/<page>-<state>-before|after.jpg; measured-after.json there. check.js fails [] after.
- LOVED page (his 280): only the #1 captain changed: drawn at 2 px like #2/#3 (POD[0].k 3 -> 2; was a mixel); his crown re-baked at 30 x 20 art px and drawn at 2 (was 15 x 10 at 4). Nothing removed.
- Still failing the gate by the letter: the red rank-change number (e.g. '3', #FF5A4A on navy) is 4.32:1, and there is no single primary (valve 49: a board you tap people on). Not changed: outside this brief.
