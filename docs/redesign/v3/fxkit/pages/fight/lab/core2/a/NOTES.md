# CORE2 A "LANE" (brief 061 + 062 event log, addendum 93, peek fixes), 2026-12-15

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/a/index.html (server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`).
Keys 1 / 2 / 3 = sizes, A = AUTO/MANUAL. Robots: `window.CORE2 = { ready, state(), tap(i), tapAt(x, y), auto(b), speed(n), size(n), log(), pause(b), advance(ms), fire(i, 'hit'|'fin', skill) }`.
Files: `index.html` (loads the reused lane code, unchanged), `lane.js` (everything of mine; numbers in `KN`), `run.js` (the gate run + pictures), `run.json` (last run, full logs), `first5.png`, `sizes.png`, `boss.png`, `phone.png`.

## What it is
The whole screen is one wide deck at night: captain + three crew (Quill, Oro, Tide) in a line on the left, up to four m1 swarm enemies on the right, each with an HP bar. Only HUD: SIZE top-left, AUTO/MANUAL + 2x beside the plate, plate "SEA n  WAVE n  BOSS IN n" + the boss's face top-centre, coins top-right, captain HP bar left of the cards, four cards bottom-centre (picture = the skill's own best still from SWARM: BEST OF, one word, charge bar, TAP when full).
- Fight: everyone attacks by themselves. Captain dash-slash every 0.82 s; crew throw knife / bomb / water bolt every 1.3-1.9 s; enemies wind up (450 ms windup pose) and hit back (front one lunges, the rest throw), the captain flinches and loses HP (red number). +15% HP after each wave; at 15% a SECOND WIND refills him (logged). He cannot lose.
- Cards: WEAPON = KEEL BREAKER, STYLE = SMOKE FAN, FRUIT = MOONWELL, ULTIMATE = SKYFIRE SALUTE. AUTO is on at start and fires a full card after 1.5 s; a tap fires at once (or queues it as GO until the front enemy is in reach); MANUAL waits. A card on a healthy enemy plays the clip's short form with its death removed (HIT, big damage, survivor hurt); if the hit would kill or the enemy is in FINISH (bar flashing, word FINISH) it plays the full form with its kill (FINISHER, 3x coin burst, word FINISH!). Other enemies take 45% of the card as splash.
- Wave 5 = OLD BEACON (m2): rises, grips our rail; every 6.5-8 s ONE telegraphed attack: the eye goes red, a dotted sight line crawls to the captain, a red zone under him, then the beam (26% of his HP, shake). Death = the m2 break (slump, keeper in the lamp room, BREAK!), coins, it sinks. Then the m6 reward SKY TEAR plays (MYTHICAL! DAWNSPLITTER), the new skill flies from the captain into a card by itself (LANTERN SNUFF onto WEAPON; after boss 2 KEG KICK onto STYLE), then SEA 2: the deck fades to the ember palette, waves go on, endless.
- SIZE: three camera sizes. Hero height (58 art px, measured) as a share of screen height: SIZE 1 = 17%, SIZE 2 = 22%, SIZE 3 = 27% (view height 341 / 264 / 215 art px; feet at 70% of the height). The camera never moves on its own (this is the "widest view" variant; B is the moving camera).

## How it is built
- The swarm clips are played by the dojo engine (`dojo/engine.js`, unchanged) into its hidden 1280 x 720 canvas, and pasted into a wider world (860 x 400 art px) that I draw: each clip is wrapped once: its 'bg' hook clears the engine's own background (our wide deck shows through; the clip's own dress, recolours and dims still draw), the 'back' hook draws our crew, other enemies and boss again inside the clip so layering stays right, the 'top' hook copies the finished frame out and clears it, so the engine's display canvas only keeps cut-ins and shouts (drawn full-height on top). The engine camera and its coin counter are switched off; its shakes are read and applied to the whole world. A scene recolour (Keel's gold) is applied to the whole wide deck. A full-frame overlay (Lantern Snuff's dark) is spread over the whole world by sampling the clip's corner pixels.
- The clip's foe is re-dressed as our front enemy (its handle swapped) and its numbers are rescaled so the biggest number = our real damage.
- The boss: m2's own beacon code draws into a 320 x 180 canvas that is pasted shifted (-54, -29) so its fists sit on our rail; I pick its time (entrance 0-2.35 s, an idle loop 2.4-3.4 s, the tell 3.5-4.98 s, the death 5.0-7.9 s). The sight line, zone and beam are mine (aimed at our captain).
- Rendering: world -> integer upscale of the view -> smooth fit to the screen (pixels stay even at the non-whole sizes); all text and bars on the screen layer.

## Which swarm clips split into HIT + KILL (wanted list; checked with `CORE2.fire(i, 'hit', skill)`, frames looked at)
| clip | hit (death removed) | note |
|---|---|---|
| KEEL BREAKER (s1 keel) | YES | short form as the hit, full form (home run) as the finisher |
| SMOKE FAN (s2 smokefan) | YES | the foe stays half-hidden in smoke for a moment |
| MOONWELL (s1 moonwell) | YES | |
| LANTERN SNUFF (s1 lantern) | YES | the dark is a full-frame overlay: spread over the wide world |
| KEG KICK (s2 kegkick) | YES | one engine white flash frame on the foe |
| SKYFIRE SALUTE (s2 skyfire) | NO: finisher only | its short form hides the foe after the hit; the card waits until its damage would kill the front enemy (or the boss) |
| SKY TEAR (m6) | reward only | its showreel foe is hidden and its numbers muted |

## Numbers (gate run, `node docs/redesign/v3/fxkit/pages/fight/lab/core2/a/run.js` from the repo root)
Run 2026-12-15 (after the peek fixes), Playwright headless Chromium, one page at a time, 150 s real each, listeners on pageerror / console error / failed request. Robot: untouched AUTO, a tap on a charging card at 8 s, a tap on an enemy at 12 s, SIZE button at 50 s, MANUAL 62-85 s tapping every full card with real mouse clicks, AUTO back, key 3 at 100 s, 2x 120-135 s. Game seconds are more than real seconds because of the 2x window.
| | 1280 x 720 | 844 x 390 |
|---|---|---|
| pageerror / console error / failed request | 0 / 0 / 0 | 0 / 0 / 0 |
| app errors (lane, PEOPLE, M2) | 0 | 0 |
| game seconds in 150 s real | 165.7 | 165.7 |
| cards fired WEAPON / STYLE / FRUIT / ULT | 11 / 9 / 7 / 4 | 11 / 9 / 6 / 4 |
| finishers | 11 | 13 |
| bosses dead | 3 | 3 |
| reward landed (SKY TEAR) | yes, 47.7 s | yes, 50.9 s |
| sizes used | 1, 2, 3 | 1, 2, 3 |
| fps (last 120 frames, headless software) | 60 | 60 |
| seconds to first kill (after the body already flying at 0 s) | 1.64 | 0.83 |
| seconds to first card | 5.56 | 4.51 |
| seconds to first boss dead | 43.8 | 47.0 |
| kills | 46 | 46 |
| kills per 10 s | 7,4,4,0,1,3,5,3,3,1,0,3,3,8,0,1,0 | 4,7,4,0,1,0,6,4,4,0,1,3,3,5,3,1,0 |
| longest gap with no kill / no card (s) | 17.2 / 16.2 | 17.4 / 15.7 |
| 'special' events | 16 (11 finisher, 2 new_skill, sea_2, sea_3) | 17 (13 finisher, 2 new_skill, sea_2, sea_3) |
| captain hurt events / second winds | 36 / 0 | 35 / 0 |
| manual card taps (real clicks) / tap on enemy / tap on charging card | 11 / answered 'foe' / shake, no fire | 6 / 'foe' / shake |
The first card lands between 4.1 and 5.6 s over three runs: AUTO waits until the front enemy stands in reach and the captain's swing has landed.
Start: `CORE2.ready` at 1.58 s after navigation (headless, ~50 scripts); the deck is drawn as soon as lane.js runs, the engine's sprite warm-up now runs behind the fight. An earlier run with both pages at once ran at ~10 fps and only 68 game seconds: the sim step cap is now 120 ms so game time keeps up with real time on a slow machine.
Pictures: `first5.png` (12 frames, 0-5 s), `sizes.png` (17 s at SIZE 1 / 2 / 3), `boss.png` (OLD BEACON entrance, sight line, beam on the captain, BREAK, SKY TEAR, the new skill landing on the card), `phone.png` (844 x 390 at 3, 20, 42 and 95 s).

## WHAT WORKS
- The first 5 s follow the script: opens mid-swing with a body already flying, first kill 0.8-1.7 s, coins fly to the counter, WEAPON card full at 2.5 s with TAP + hand, KEEL BREAKER fires itself at 4.1-5.6 s as a FINISHER and the wave ends (first5.png).
- The swarm clips look like they happen IN the wide fight, not in a box: the deck, crew and other enemies stay around them, the gold recolour of KEEL and the dark of LANTERN SNUFF cover the whole screen.
- HIT vs FINISHER from the same clip (death removed or kept) works for 5 of 6 card clips; the FINISH word on a flashing bar gives MANUAL a reason to wait.
- The boss reads as a boss: it rises from the sea, grips our rail, one attack with a long readable tell (red eye, crawling sight line, red zone) and a beam that visibly takes a quarter of the captain's HP.
- Boss -> SKY TEAR -> the new skill flies into a card -> SEA 2 tint, with no choice screen, every ~44-51 s.

## WHAT DOES NOT
- PACE: 46 kills in 166 game s = one every 3.6 s, slower than the 2-3 s target; the boss fights (13-16 s with nothing else dying) make the 17 s no-kill gaps.
- The LANE view is small: at SIZE 1 on the phone the captain is ~66 CSS px tall, and card skills drawn for a 256 x 144 stage use less than half the screen width at SIZE 1 (rule 32's "a third of the screen" is not met at SIZE 1).
- The wide deck is mostly empty sky and planks; the clip's own extras (s2 barrels, the m6 book tile) pop in and out at the clip edge.
- The captain never needed SECOND WIND in 150 s (HP low point ~40%): enemy damage is felt but not a threat.
- Numbers from the clip and mine can still crowd at the boss's lamp, and the clip's big number can sit near my FINISH! word.

## Carry into the next generation
- The clip paste method (clear the engine background in 'bg', redraw the live figures in 'back', copy out in 'top', spread full-frame overlays): any swarm clip can run inside any live scene.
- HIT = clip with the foe's death removed / FINISHER = full clip: no new animation needed; finisher-only list above.
- Rescaling the clip's own numbers so the biggest = the real damage (HP bars and numbers agree).
- The boss as someone else's timeline with chosen segments (entrance / idle loop / tell / death) plus our own aimed telegraph.

## What is rough / the three things I would fix first
1. Pace: more, weaker enemies per wave (4-5 fodder + 1 ordinary) and two small adds during the boss, so a kill lands every 2 s also in boss waves.
2. Size: SIZE 1 is too small on a phone; for LANE the smallest useful size is ~20% (drop 17%), and card skills should get a short screen-wide moment (tint + big shape on the screen layer) since the camera here does not push in.
3. Fill the wide deck: something on the far left/right (rigging, a second mast, the enemy ship's bow where enemies come from) so the edges are a place, and keep clip-only props off (s2 barrels, m6 book).

## Hard to port to Roblox
- The clip paste trick (clear the engine background, re-draw figures inside the clip) is a browser trick: in Roblox each skill must be rebuilt as image labels in the same world frame. The swarm clips themselves are per-pixel drawings (sprite sheets needed).
- The corner-pixel overlay test, the beacon's per-pixel painter, the smooth fit at non-whole sizes (Roblox scales whole frames smoothly anyway).
- Figure count: 4 of ours + 4 enemies + boss + projectiles stays near the ~10 animated figures limit.

## Not checked
Sound (none). A real phone (only an 844 x 390 viewport). Fresh judges. Runs past 150 s (sea 3+). Blind-player dead-tap test beyond the robot's taps. I did not add to the seat notebook `docs/seats/toy-maker.md` (told not to touch shared files this round).
