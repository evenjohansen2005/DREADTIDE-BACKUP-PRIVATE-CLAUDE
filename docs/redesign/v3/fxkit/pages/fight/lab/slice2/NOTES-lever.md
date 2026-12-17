# NOTES: THE LEVER (TRAIN), THE POPS, IRON, the end card (brief 317-F2, 2026-12-17)

Written by helper 317-F2 (Opus 5.5). Every number below is **MY VERSION, NOT DECIDED BY HIM**.

## Files
- NEW `lever.js` + `lever.css`: PLAYER.training, `window.TRAIN.mul(kind)`, the TRAIN button (HUD, left, under the goal sign), the panel, the buy pop, the defeat box.
- NEW `pops.js`: the small crates (every 2nd cleared wave), the iron bar pop (`POPS.showIron`).
- `shellbridge.js`: loads lever.css / lever.js / pops.js (index.html belongs to 317-F1), a `TRAIN` stub (x1) until lever.js runs, 1 IRON per boss kill into `PLAYER.items.iron`, the FIGHT tab is no longer hidden while CLAIM shows.
- `chest2/chest2.css`: CLAIM stands right of the chest (772, 392), with a small arrow to it, not over the FIGHT tab. `chest2/ui.js`: the LUCK panel only on RARE or better; a duplicate's big number is YOUR weapon's new power. `chest2/chest2.js`: the duplicate's "YOUR <NAME>", "+1 IRON" on the SEA CLEARED plate.
- `game/DATA-CONTRACT.md` section 5; robot `game/train-robot.js`, stills `game/317f2/`.
- Backups: `<file>.bak-317` beside each changed file.

## The knob table (top of lever.js)
| row | base cost | growth per level | effect per level | costs L1..L6 |
|---|---|---|---|---|
| DAMAGE | 280 | x1.18 | +8% captain damage (additive: L5 = +40%) | 280, 330, 390, 460, 545, 640 |
| CREW | 300 | x1.20 | +15% crew max HP | 300, 360, 430, 520, 620, 745 |
| COINS | 340 | x1.25 | +6% every doubloon the fight pays | 340, 425, 530, 665, 830, 1040 |
Costs are rounded to 5. Max level 99.

Pops (top of pops.js): every 2nd cleared normal wave; doubloons = (12 + 4 x sea) x TRAIN coins; 1 in 5 also 1 IRON; the crate lives 1.2 s (fall 0.22, shake 0.30-0.54, open 0.54, paid 0.58, gone 1.2). Boss: 1 IRON per kill.

## How I chose them
- Source: the LEAVE LOG wallet by minute (0:19, 1:195, 2:475, 3:837, 5:1251, 10:2508, 20:4106, 30:5561), the first boss dying at 1:12, and the robot's own run: wallet 157 before the first boss (6x, with two crates), 237 after its second segment, ~430 after its reward.
- FIRST BUY RIGHT AFTER THE FIRST BOSS: the cheapest row (DAMAGE 280) must be above what the wallet holds during the boss (~240) and under what it holds after the reward (~430). Measured: the button lit at wallet 293 in phase 'reward' (train-robot.json litEvents). The first try (CREW 200) lit DURING the boss at 213, which is why the bases went up.
- CADENCE: a greedy simulation on that wallet curve (+15% for the crates; scratchpad sim.py, method: buy the cheapest row whenever affordable, second by second) gives buys at 1:11, 2:05, 2:53, then about one per 50-75 s up to minute 10, then one per ~150 s (10-20 min) and ~200 s (20-30 min): fast early, slow after sea 5 (the income itself flattens there, and the costs keep growing).
- +8% DAMAGE per level: the brief's start. Felt: the robot sees every plain blow go from 487 to 525 (Math.random held). Honest: next to a LEGENDARY chest blade (x5+ damage) +8% is small; it is felt as a NUMBER, not as a visibly faster wave. CREW +15% because the crew lie DOWN from sea 5 (leave log); COINS +6% is weaker on purpose (it compounds).

## Not checked / weak
- The 30-minute cadence is a simulation on run 1's wallet, not a played run (the leave robot has not been re-run with TRAIN).
- COINS: slice.js (317-F1) multiplies kill, segment and boss coins by TRAIN 'coins'; SLICE.addCoins is not multiplied, so pops.js multiplies its own crate (no double count). The wave-clear coin is slice.js's to decide.
- The pop positions (captain 396,360; crew 250,340) are fixed points; with another gap preset they can sit off the figure.
- Phone layout not looked at (his 105).
