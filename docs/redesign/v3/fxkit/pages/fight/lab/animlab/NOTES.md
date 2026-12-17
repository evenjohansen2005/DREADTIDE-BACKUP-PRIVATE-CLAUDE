# ANIMATION LAB: notes

`index.html` + `lab.js`: a 256 x 144 pixel world shown at 5x (nearest-neighbour, whole pixels). One hero, enemies slide in from the right, seven clips play in a loop (about 23 s): LIGHT STRING, SWORD SKILL, FRUIT SKILL, ULTIMATE, ULTIMATE SHORT, CREW ASSIST, FARM SPEED. Bottom-right: speed slider (0.25x to 1x), replay buttons 1 to 6 (4s = short ultimate), "old way" toggle (loops the current page's plain attack).
`window.LAB = { play(name), speed(x), clips, old(on), seek(name, realMs), keys(name), info(name), stats(), errors() }`.

How it works: every clip is a pure function of time. Beats are written in "game ms"; hit-stops are a list of `{at, ms}` that stretch real time (`clip.warp(t)`), so a freeze holds every figure while shake, white flash and jitter run on real time. The next clip's enemy is drawn during the last part of the current clip, and the previous clip's flying bodies, particles and numbers keep playing into the next one (overlap). Figures come from `PEOPLE.draw`, cached per frame; squash/stretch, smear stretch, after-images (dithered silhouettes), white/ink/scorch fills, slash crescents, the delayed slash line, impact stars, rings, sparks, debris, dust, speed lines, flame pillar, fireball, smoke, the cut-in band and the pixel digits are drawn by `lab.js`.

## Timing used (ms; "stop" = hit-stop, real time added)
| clip | beats | real total |
|---|---|---|
| light (x3) | anticipation 60, strike/smear 35, contact + stop 50 (3rd: 95), hold 90, recover 80, cancelled at 300 by the next swing; push 5 px in 90; 3rd launches the enemy (230, -330 px/s, spin); next enemy slides in 200 | 1095 (about 350 a hit) |
| sword | crouch 190 (squash to 1.14 x 0.84, glint at 110), dash-through 75 (130 px, smear 1.7 x 0.78, 2 after-images, speed lines, dust), brake 60, held silence 75 (hair line appears at 320), cut thickens 40, contact 400 + stop 130, shake 5 px / 310, enemy bursts up and away, ring 260, debris 520, hop home 560-730 | 950 |
| fruit | charge 360 (44 sparks pulled in, ground ring shrinking, tremble, flicker outline), release 60, fireball 95 (90 px), impact 455: flat orange impact frame 50 + stop 100, shake 6, ring 300, ground ring 320, flame pillar 330, debris 600, scorched enemy launched with smoke, recover to 1000 | 1100 |
| ultimate | charge + dim 150, cut-in (world stop) 640 = slide in 90, hold 460, slide out 90; dash 90; flurry 5 hits every 80 (anticipation 18, strike 22, stop 22, white 30, enemy juggled up 34 px); rise 110; final strike 12; contact 770: inverted frame 66, stop 190, shake 8 / 450, number shows 70 after the white frame; enemy blasted off (520 px/s); land 200, victory | 2110 |
| ultimate short | charge 90, dash 90, 3 hits every 75 (stop 22), rise, final stop 130 with inverted frame | 1026 |
| assist | hero swing 1 (contact 95, stop 40); mate leaps from off-screen left over everyone 300, strikes down 55, contact 355 on the same frame as the hero's 2nd swing, stop 90, shake 6, ring + debris, enemy popped straight up; mate recovers 110, leaps out up-right 300 | 950 (mate on screen about 770) |
| farm | a kill every 450 falling to 340; swing: anticipation 45, strike 30, stop 28 (every 6th a crit: stop 60, bigger number); next enemy starts its 170 slide 10 after the previous kill; 3 coins a kill (6 on a crit): burst 200-260, fly 260-385 to the counter | 15362, 35 kills = 2.28 kills/s |
| old way | walk-in 1600 at 78 px/s, then each hit = 1000 (400 white tell, contact, hot tint 70, 4 sparks), 3 hits, defeated anim 1200 | 5818 for ONE enemy |

## Weakest first
1. **Crew assist slam**: hero, enemy and mate share 70 px at the contact frame. The mate's only strike is the engine's sideways `attack` swing, so a "hammer from the sky" reads as a crowd, not a signature move.
2. **Ultimate flurry**: five hits from the same two poses (attack tick 4/5 and its mirror); without distinct hit poses the flurry reads as one swing repeated. The 5 white flashes in 400 ms make the enemy mostly a white shape.
3. **After-images**: dithered cyan silhouettes are right at full size but turn to a blob when shrunk or when the figure barely moves. They need a real motion pose (lean, trailing sword) to sell the dash.
4. **Fruit skill pose**: `cast` holds the sword; a fruit power should come out of an open palm. The engine's own cast ring at the hand stays on screen through the recovery.
5. **Airborne moves** (hop home, ultimate rise, mate leap) use attack/walkin frames moved by code: no jump, fall or land pose.
6. Ultimate short is 1.03 s (target 0.9). The engine's own slash crescent in attack tick 4/5 doubles with mine (fine for light, noise in the flurry).

## Poses the character engine needs (for the character builder)
- `crouch`: low anticipation, sword drawn back (now: attack tick 2 squashed by a transform).
- `dash`: one horizontal lean frame, sword trailing, hair/scarf streaming back; and `slashEnd`: the follow-through after a dash-through, back to the enemy.
- `jump`, `fall`, `land` (2 frames, squash): for hops, the ultimate rise, crew leaps.
- `downslash`: aerial overhead strike for finishers.
- `stab`: a thrust distinct from `cast`.
- `palm` (fruit release, open hand, sword sheathed or in the off hand) and a looping `charge`.
- Two or three alternate hit poses (`slash2`, `uppercut`, `spin`) so strings and flurries vary.
- Enemies: `launched` / `tumble` (airborne hurt, 2 frames), `knockdown` bounce, `hitHigh` vs `hitLow`.
- Crew: a signature pose each (Brakka: vertical `slam`), and `leap`.
- Bust: a `shout` face (mouth open) for the cut-in.
- A draw option `noArc` so the page draws the slash crescent itself.

## How to repeat
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &)
cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/animlab/strip.js        # all clips; or name clips: ... strip.js sword ult
```
Writes `strips/<clip>.png` (10 to 14 key frames each, labelled with real ms, page at 0.25x), `strips/old.png`, `strips/all.png`; prints real lengths, hit-stops, page errors, and plays the farm clip live at 1x to count kills. Last run (2026-12-14): page errors none, engine errors none, 62 fps, farm 35 kills in 15.4 s = 2.28 kills/s (live count 35).
Open live: http://127.0.0.1:8765/fxkit/pages/fight/lab/animlab/index.html
