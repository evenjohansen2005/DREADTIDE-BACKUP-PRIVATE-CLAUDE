# GOLD WINDOW toy (brief 032, toy-maker, 2026-12-14)
Belief under test: a tap that pays in LUCK (never in damage) feels worth it, and leaving the game on auto never feels punished.
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core/gold/index.html (add `?c=2` or `?c=3` for a concept). Server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`.
Files: `index.html`, `toy.js` (all numbers in `KN` at the top: `feel`, `cd`, `odds`, `luckCap`, `faceOff`), `check.js` (numbers), `strip.js` (strips), `shot.js` (dev screenshots to the scratchpad), `strips/main.png` (12 frames, 4 per concept), `strips/phone.png` (844 x 390).
Copied from `../../cast/deck/` (not edited there). The deck's set pieces (roll, sea boss, raid, scripted mythical) are switched off by knobs; the farm runs forever.

## What it does
- The deck fight farms on its own. When a skill is ready a WINDOW opens (one at a time, real time so hit-stops do not eat it). Each slot has its own feel:
  style SNAP 0.85 s, the ring speeds up, gold the last 38%; weapon EDGE 1.4 s, a narrow gold band just before the end, then a late tail; fruit SWELL 2.0 s, the ring GROWS out, gold in the middle; ult HEARTBEAT 2.4 s, three jumps, gold on the last beat and the world slows to half while it is gold.
- Untouched: the window ends and the SHORT form fires. Tapped early or late: the SHORT form fires at once (a tap is never worse than no tap). Tapped in GOLD: the FULL form (GALE RUSH adds a third jab and an air spike; TIDE CUT stands still, the blade clicks, an X lands; FLAME FIST a long gather and three pillars; TIDE BREAKER its cut-in) with the SAME damage number as the short form, and a gold die flies to the bank (top left, 2 slots).
- The next drop (every 6 to 9 s, REAL rolls against `KN.odds`, 46/30/16/7/1) that finds a die in the bank is rolled twice: two columns climb side by side, each with a gold die whose pips count its steps; both stand 0.42 s; the worse one cracks into coins; the better opens.
- Cap: at most 2 dice banked. A gold tap on a full bank still plays the full form, the die bounces off the bank and breaks into 4 coins, and it is COUNTED (`cnt.capped`).
- THREE CONCEPTS on the switch (plates 1 2 3, top centre): 1 RING ON THE ICON (tap the icon); 2 RING ON THE FOE (the ring closes on the boarder in front, a small icon of the slot rides on it; tap anywhere on the scene); 3 GLINT ON THE HERO (no ring: his outline flickers / a spark runs up the blade / flames gather / red heartbeats; gold = a star on him and a gold dashed frame; tap anywhere). What each tries to prove: 1 that the HUD can carry it; 2 that the timing reads where the eye already is; 3 that the body alone can tell the time.

## Numbers (2026-12-14, `check.js`; repeat with `node docs/redesign/v3/fxkit/pages/fight/lab/core/gold/check.js [cold|sim|clicks|big]`)
- sim, 180 s toy time, 844 x 390 (the logic is the same in all three concepts; the numbers were identical):
  - hands off: 87.5 kills/min, 28 windows (9.3/min, each open 1.48 s), coins 4671, drops 10/11/5/2/1 (mean tier 2.07).
  - perfect robot: 76.5 kills/min (-12.6%), 26 gold, 25 lucky drops, 18 of them upgraded, CAPPED 1 of 26, coins 5452, drops 4/13/5/4/2 (mean 2.54).
  - random taps in the window: 3 of 28 gold (11%), 21 early. Early every time: 88.8 kills/min (waiting for auto costs nothing).
  - before tuning (skills every 9 to 24 s, drops every 8 to 12 s) a perfect tapper was CAPPED 19 of 40 and lost 23% of kills: the cap and the pace both depend on skill rate vs drop rate.
- clicks (real mouse, 844 x 390): 0 dead of 50 (3 plates x 3 pages, book, 4 icons, the scene, 18 gold attempts, 3 early). A robot that clicks once the state says "gold": 18 of 18 gold; click took 131 to 185 ms.
- cold run, 180 s REAL time, concept 1, untouched, 844 x 390 headless: 0 page errors, 0 engine errors, fps 57 to 60 (5 s windows), 87.9 kills/min, 28 short forms, words max 2. Concepts 2 and 3 got the 180 s run only through TOY.advance (0 errors; fps not measured for them).
- Smallest text 26.9 CSS px at 844 x 390 (damage digits, 10 art px; = 26.9 units); 62.5 px at 1600 x 900. Tap targets: icons 70 px, plates 49 x 46 px, scene = whole screen in 2 and 3. Most words in one frame: 2 (TIDE BREAKER).

## Weakest first
1. A perfect tapper gets FEWER kills (-12.6%) because full forms are longer. Damage per hit is never higher, but pace is lower: a careful player may feel the fight slow down when he plays well. Coins still higher (+17%) through better drops.
2. Random tapping (a child mashing) hits gold 11% of the time; most taps land early and fire the short form. Nothing is lost, but the window may read as "tap later" only after many tries. Not tested on a person.
3. Dice pips are small (4 art px); the two-roll face-off for low tiers (green vs blue) is quick and quiet; only epic+ dims the world.
4. Concept 2's ring sits over the fight and gets busy when the foe dies mid-window (the ring slides to the next boarder).
5. Concept 3's cues differ per slot but the gold star sits at head height, not on the blade.
6. The cap is honest but a capped tap still looks like a success (full form) with a broken die; whether that reads as "wasted" is unjudged.

## Hard to port to Roblox
The closing rings (per-pixel dithered circles at any radius) would be a sprite sheet of ~16 ring sizes per colour; the gold band likewise. Dice, plates, stars, gold frame: easy. The column halo and screen dims are per-pixel (as in the deck staging).

## Not checked
Sound by ear. A real phone and real thumbs (reaction time of a person, not a robot reading state). A fresh judge on the three concepts (I do not rank them). Runs longer than 3 minutes.
