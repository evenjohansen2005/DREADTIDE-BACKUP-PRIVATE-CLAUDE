# FIGHT CORE, variant B "CLOSE DECK" (brief 061 + brief 062 event log + owner entry 93 addendum), 2026-12-15 06:35 UTC

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/b/index.html (`?hold=1` starts paused, for robots).
What it is trying to prove: the captain is the star. The camera sits close (hero 30 % of the screen height), two crew stand small at the rail behind him and throw now and then, and the camera breathes: it pulls out smoothly for the boss and for wide skills (SKYFIRE, MOONWELL) and pushes back in after.

## How it is built
- Files: `index.html` (loads the reused code), `core.js` (everything new), `shoot.js` (the scripted run and the pictures). Nothing outside this folder was edited.
- Reused, unedited: `shared/people.js` (our orange-haired captain, enemies, crew), `dojo/engine.js` + clips, swarm lanes s1 (KEEL BREAKER FULL, MOONWELL FULL, LANTERN SNUFF FULL), s2 (SMOKE FAN, SKYFIRE SALUTE), s3 (LIGHTHOUSE FULL), m1 (enemy looks, through `M1CAST.install()`), m2 (bosses BARON HOURGLASS, THE HOARD, OLD BEACON, through `M2.render`), m6 (SKY TEAR reward clip), `lab/swarmbest/stills.png` (card pictures).
- The dojo engine draws ONE clip at a time into a hidden 1280 x 720 canvas (a 256 x 144 art stage). Ordinary fighting is a stream of short clips that core.js builds on the fly: the enemy in front winds up and strikes (every second segment), then the captain swings up to 3 times. A card plays its swarm clip with the live enemies put into it: the clip's own enemy takes the front enemy's look (the clip foe's handle is swapped), the two behind stand in the clip and take card damage.
- FINISHERS (entry 93): front enemy at 70 HP or less = bar flashes + the word FINISH; a card fired then plays the clip's own kill (12 coins instead of 3-4). Otherwise the clip's death is switched off (`foe.death = null`) and the enemy keeps standing, hurt.
- The boss is the m2 lane's own renderer (320 x 180 art stage) drawn through the same camera; its own boss plate is switched off (`scene().noHud`) and replaced by a named bar under our plate. Its one big attack (the lane's tell, then the strike) takes 380 HP off the captain. A card fired during the boss is a strike on the boss (flash in the card's rarity colour + a big number); it does not play a clip.
- Boss dead -> SKY TEAR reward clip -> the new skill flies from the centre onto its card by itself (MOONWELL onto FRUIT; next boss: LANTERN SNUFF onto WEAPON) with the charge full, so it is used within 1.5 s -> next sea (a colour wash) -> waves go on, endless, a boss every 5th wave.
- Camera: the PEOPLE stage hero is 58 art px = 40 % of the clip stage, so all three sizes see MORE than the clip frame. Outside the frame each art row is continued with its edge colour, only when the three outermost pixels agree, are not black, are shared by a neighbouring row and hold 4 frames (so swords, sparks and flashes do not smear). The engine is never asked to zoom; the camera scales the finished frame.
- HUD (screen space): plate top-centre "SEA n  WAVE n  BOSS IN n"; AUTO/MANUAL and 1x/2x right beside the plate; SIZE top-left; coins top-right; four cards bottom-centre (picture, one word, charge bar, white auto-countdown line, "TAP" plate in MANUAL); captain HP bar with heart LEFT of the cards (large) and over his head (small); small HP bars over every enemy; boss bar under the plate.
- AUTO is on at start and fires a full card after 1.5 s. A tap on a full card fires it at once (it cuts the running basic segment short); during a card clip it is queued ("NEXT"). A tap on a charging card wiggles it; a tap on the fight makes a spark and a small number (no dead taps). A wide skill tapped in the first 60 s does not move the camera (rule 31).
- Robots: `window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log(), hold(b), step(ms), snap(), cards(), buttons() }`. `log()` = `{t, e, v}` in GAME seconds since the fight began (the page shows the deck + plate from its first frame; the fight starts 0.85-2.0 s after page open in the runs below).
- Knobs: all numbers in `KN` at the top of core.js (HP, damage, charge times, sizes, camera rate, coins).

## Hero height (keys 1 / 2 / 3 or the SIZE button)
Measured from the idle sprite (58 art px) x camera scale / screen height: **size 1 = 24 %, size 2 = 30 % (default), size 3 = 36 %**. Boss and wide skills: rest size x 0.74 (18 / 22 / 27 %).

## Repeat the run
`cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/b/shoot.js` (both runs + pictures, about 6 min) or `... shoot.js pics` (pictures only). Run script: 150 s real time; AUTO first; key 3 at 20 s, SIZE button at 35 s, key 2 at 50 s; MANUAL at 60 s and real mouse clicks on every full card until 100 s; AUTO again; 2x from 110 to 125 s; two taps on the fight. Listeners: pageerror, console error, failed request. Full results with the whole log: `run-desk.json`, `run-phone.json`.

## Numbers (2026-12-15 06:33 UTC; frame rate median 60 in both runs)
| | 1280 x 720 | 844 x 390 |
|---|---|---|
| page errors / console errors / failed requests | 0 / 0 / 0 | 0 / 0 / 0 |
| app errors (PEOPLE, m2, ours) | 0 | 0 |
| game seconds covered by 150 real s | 161.5 | 165.1 |
| cards fired: WEAPON (KEEL then SNUFF) / STYLE SMOKE / FRUIT (BEACON then MOONWELL) / ULTIMATE SKYFIRE | 8 / 8 / 7 / 4 | 8 / 9 / 8 / 4 |
| bosses killed / rewards landed | 3 / 3 (MOONWELL, SNUFF, MOONWELL) | 3 / 3 |
| sizes used | 1, 2, 3 | 1, 2, 3 |
| seconds to first kill / first card / first boss dead | 1.20 / 3.97 / 43.5 | 1.22 / 3.95 / 43.5 |
| kills, kills per 10 s | 43, 2.7 | 45, 2.7 |
| kills in each 10 s | 5 4 4 1 1 1 3 4 3 1 0 5 4 4 2 1 | 5 4 4 1 1 1 3 4 3 1 0 5 3 5 1 2 |
| longest gap with no kill / no card (s) | 14.2 / 15.7 | 14.2 / 15.7 |
| 'special' events | 28 (finisher 13, pull_out 9, new_skill 3, second_wind 1, sea 2) | 30 (finisher 13, pull_out 10, new_skill 3, second_wind 1, sea 3) |
| hits taken by the captain ('hurt') | 29 | 30 |
| waves reached, waves logged | 15 | 17 |
An earlier run under a machine load of 40 (12 builders at once) ran at a median 19 fps, covered only 124.6 game seconds and still had 0 errors.
The two long gaps (14 s no kill, 16 s no card) are the boss (about 9.7 s) plus the reward clip and the landing (about 7.6 s): no ordinary enemy dies in that window.

## Pictures (all looked at enlarged)
`first5.png` (12 frames, 0 to 4.6 s, 0.42 s apart), `sizes.png` (one moment at 24 / 30 / 36 %), `boss.png` (Baron Hourglass: tell, the strike and -380 on the captain, BREAK with the coin burst), `phone.png` (844 x 390: first card, wave 2, boss strike, MANUAL with TAP on two cards and NEW on MOONWELL).

## Which swarm clips split into HIT + KILL (entry 93 asks for this list)
How: the same clip with the enemy's death switched off = the HIT form; untouched = the KILL (finisher) form. Every clip with one dying enemy can be split this way (all six used here: KEEL BREAKER F, SMOKE FAN, LIGHTHOUSE F, SKYFIRE SALUTE, MOONWELL F, LANTERN SNUFF F).
Looked at in the HIT form: SMOKE FAN only (the enemy stands in the smoke, hurt: reads fine). NOT looked at in the HIT form: the other five. Expected weak there from how they are drawn: KEEL BREAKER FULL (its full beat is a home run to the horizon; without the flight the bat meets a standing man), MOONWELL FULL (the moon halves clap on a man who then just stands), SKYFIRE (the 9999 count-up on a survivor). Those three probably work only as finishers; the clean fix is the SHORT form as the hit and the FULL form as the finisher.

## WHAT WORKS (my own look, not a judge)
- The close camera: the captain fills the left third at 30 %; the swarm clips play at full size inside the scene, and the deck continues past the clip frame without a visible box in most frames.
- The first five seconds follow the script: opens mid-swing with an enemy already flying and coins in the air, first kill 1.2 s, first card full about 2.5 s with a hand on it, fires itself at 3.97 s.
- A two-way fight: enemies wind up ("!") and hit (red number, flinch, red screen edge); HP bars everywhere; FINISH on the front enemy; second wind at 15 % happened once per run.
- The boss: the camera pulls out, the m2 boss walks in, one telegraphed attack takes 380 off the captain, BREAK, coin burst, then the new skill lands on its card and is used within 1.5 s.

## WHAT DOES NOT (weakest first)
1. Numbers do not agree: our HP is in tens (enemies 40-200 HP) but the swarm clips print their own 3200 / 12800 / 9999 (rule 24: unearned giant numbers read as fake).
2. Four boss/reward stretches have no kills for 14 s and no cards for 16 s; the boss itself is a scripted 9.7 s loop where cards only flash a number on it (no clip plays during the boss).
3. Scene jumps: every card clip brings its own palette and dressing (golden KEEL, night SMOKE with a mast, sunset boss deck), so the "place" changes every few seconds; the boss deck is a different art set from the fight deck.
4. Edge continuation still smears a figure that flies off the right edge for a few frames (a brown band, first5 frame 5), and the boss frame's right edge shows as a faint seam.
5. Enemies still stand close (slots 46 art px apart, about one body width): three bodies plus the lunging captain make a clump while he swings. Only three are shown; the fourth waits off screen.
6. The pointing hand reads as a white blob at the deck line, not as a hand.
7. In a card clip the two enemies behind are drawn by us standing still; they do not react to the clip until the kill moment.

## The three things I would fix first
1. One damage scale: let the clips' numbers be OUR damage (pass the dmg into the clip, or hide the clip's number and draw ours).
2. Split every card into SHORT form = hit and FULL form = finisher, and let cards play real clips on the boss (the boss as the clip foe, `bossH`).
3. One deck: force every clip onto one palette and one dressing (or hide the kits' dressing) so the place stays put and only the effects change.
Carry into the next generation: the clip stream (segments built on the fly + card clips with swapped enemy handles and switchable deaths), the edge-continuation camera, starting the fight before the engine's warm-up.

## Hard to port (COMMON 12)
Edge continuation reads pixels every frame (in Roblox: draw the deck wider than the clip art instead). The camera scales by non-whole factors (uneven pixels). The colour wash for the next sea is a translucent full-screen fill.

## Not checked
Sound (none). A real phone. Fresh judges. The HIT form of five of the six clips (above). Long play past about 165 game seconds. THE HOARD and OLD BEACON fights were reached in the runs but not looked at in pictures.
