# P8 BOSS (parts lane, brief 063, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p8-boss/index.html (`?item=<id>` opens one item live; no item = PLAY ALL, 14 s each).
Files: `p8kit.js` (the live boss fight + every rule as a flag), `p8items.js` (18 items), `page.js` (switcher + `window.P8` / `window.P8_BOSS`), `index.html`, `shoot.js`, `check.txt`, `sheet.png`, `sheet_phone.png`.
Built on the m2 swarm bosses (`../../swarm/m2-bosses/kit.js`, `bosses_a.js`, `bosses_c.js`: loaded, not edited). The m2 bosses are scripted 9 s loops drawn as a function of time; this kit drives them LIVE by turning the boss's state (enter / idle / tell / attack / stun / dead) into a pose time inside its loop (`BOSS[id].pose`). Bosses used: OLD BEACON, THE HOARD, BARON HOURGLASS. Captain = PEOPLE avatar (same as swarm). Deck, sky, painter = m2 kit.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p8-boss/shoot.js --check --sheet --phone`.

## The fight under every item (brainstorm 31 numbers, all in `P8K.KN`)
Captain 1,000 HP, basic 40-60 every 0.6 s, crit 15% x2. Four auto cards 300/400/500/600, charge 12-15 s (start part-charged: first card ~4 s). Boss 6,000 HP in 4 segments. Swipe 25 every 3.2 s (0.5 s wind-up). Big attack 250, 1.5 s telegraph (red zone + sight line / arrows), every 9 s, auto-DODGE chance 30%; a hit >=12% of his HP = CRUSH (knock-down, shake, hit-stop). SECOND WIND at 15% -> 60% (he cannot fall here; losing is p9). AUTO fires a card when full but waits out a big wind-up; SMART (shown on the chip) holds a full card up to 4 s for FINISH / open eye / wind-up / x2 window.

## Items (idea / cost on a fight page)
1. ENTRANCE + BAR FILLS (safe, Beacon): red sky 0.7 s, rises from the sea, name lands, bar fills block by block, FIGHT!. Low.
2. FOUR SEGMENTS THAT SHATTER (safe, Hoard): each empty block falls off the bar as an object, 0.9 s stagger, hit-stop, SEGMENT n/4, cracks on the body. Low.
3. BIG ATTACK: RED ZONE 3-2-1 (safe, Beacon): eye red, sight line locks, zone + 3-2-1 digits, beam 250 CRUSH or DODGE. Low.
4. PUNISH WINDOW: OPEN! (safe, Beacon): after each big attack 2.5 s slumped, x1.5. Low.
5. GUARD BREAK (safe, Beacon): guard bar 700, half damage while up; empty = BREAK 4 s at x2 gold. Low.
6. STOP THE WIND-UP (wild, Hourglass): STOP IT meter during a 2 s wind-up; 450 damage = STAGGERED 3 s x2, else sand wave. Low.
7. PHASE 2 AT HALF (safe, Hoard): 1.8 s roar, red sky stays, darker bar, attacks 40% faster, coin saw thrown twice. Medium.
8. ENRAGE: THE SAND RUNS OUT (safe, Hourglass): 20 s sand clock by the bar; then flips, ENRAGED, attacks x2 often, x1.5 hard. Low.
9. SEGMENT FINISHERS (safe, Hoard, SMART): segment <25% = gold block + FINISH; the next card ends the whole segment (gold slash, zoom, coins). Medium (p5 clips go here).
10. DEATH + PAYOUT CHEST (safe, Hoard): slow-mo x0.3 + zoom, heap, coins fly HOME, chest drops, purple beam BEFORE the item, EPIC cutlass flies to him. Medium.
11. REWIND, TIME HEALS BOTH (wild, Hourglass): at half he rewinds 5 s (sepia, numbers fly back), boss up to max 62%, captain's HP rewinds too. Medium.
12. WEAK SPOT: THE EYE OPENS (wild, Beacon, SMART): shutters; open 1.6 s of every 4.2 s, x2 pink with a draining timer. Low.
13. ADDS + SHIELD (safe, Hoard): at 75%/50% three coin imps with bars + blue SHIELD (hits do 0); last imp dies = SHIELD BROKEN, 1.8 s stun. Medium.
14. LAST STAND -> EXHAUSTED (wild, Beacon, SMART): last segment: three fast beams (90 each), then EXHAUSTED 4 s, FINISH executes whatever is left. Medium.
15. IT PAYS WHILE IT BLEEDS (wild, Hoard): every 400 damage throws 3 coins to the counter (+30). Low.
16. PAR TIME, THREE STARS (wild, Hourglass): fight clock vs PAR 0:30; KILL / FAST / CLEAN stars after the kill, each pays. Low.
17. NO BAR: THE BODY IS THE BAR (wild, Beacon): no boss bar; 4 lamps on its gallery = segments, glass cracks, smoke below half. Low.
18. THE WHOLE BOSS (combined, Beacon): 1+2+3+4+7+9+14+10 on one boss, to judge the rhythm. Sum of the above.

## MY TOP 3 (what each proves; judges decide)
1. LAST STAND -> EXHAUSTED (14): the boss's last 25% becomes a scripted climax (danger, then a guaranteed execute); gives the boss an ending instead of a bar running dry.
2. STOP THE WIND-UP (6): the one rule that gives MANUAL a real decision during a boss (hold a card for the wind-up); in AUTO it still happens sometimes.
3. FOUR SEGMENTS THAT SHATTER (2) + PUNISH WINDOW (4): cheapest rhythm makers; every 1,500 HP and every big attack produces a beat.
## MY WORST 3
1. REWIND (11): the bar going UP reads as losing progress (risk vs rule 5 even with the captain healed); adds ~8 s; in a still it is just a brown screen.
2. NO BAR (17): the 4 gallery lamps are 6 px and are covered by card effects; at 844x390 nobody can read the boss's progress.
3. PAR TIME (16): stars are small and come after the fight; nothing during the fight tells you you are slow except a clock text.

## How to plug into a fight page
`var w = new P8K.World({ boss: 'beacon'|'hoard'|'hourglass', flags: {...} })`; call `w.step()` at 60 Hz and `w.render(ctx2d1280x720, offscreen1280x720)`.
Flags: `entrance:'full'`, `segStagger`, `countdown`, `open`, `guard`, `interrupt`, `phase`, `enrage`, `finish`, `payout:'full'`, `rewind`, `eye`, `adds`, `last`, `toll`, `par`, `body`, `ai:'smart'`, `hp`, `segs`, `dodge`.
Functions a page lifts: `dmgBoss(n, {crit, col, size, fin})` (multipliers, segments, all HP-triggered rules), `hurtHero(n, {big})` (dodge roll, CRUSH, second wind), `segBreak(k)`, `checkFinish()`, `bossDies()`/`payout()`, `drawHud(ctx)` (portrait + segmented bar with ghost trail + meters, captain bars, cards, coins). New boss = an entry in `P8K.BOSS` with `pose(state, ms, p)` and `hit(poseT)`. Knobs: `P8K.KN`. Events: `w.log` in the 062 format (`hit`, `hurt`, `card`, `seg`, `boss_dead`, `reward`, `special` + name).

## Numbers (shoot.js --check, 2026-12-15, 1280x720; full table in check.txt)
Every item played live 6 s + simulated 60 s: **pageerror 0, console-error 0, failed-request 0, P8.errors 0**, fps 61.
Seconds to kill the boss: 26-45 (plain 35-37; guard 28, interrupt 26, eye 21 = too fast; finishers 45, rewind 45, adds 45 = slow). Damage taken per boss: plain 400-675 (ends 33-60%: on target), but 6 items needed a SECOND WIND (phase 1,370, enrage 953, finishers 975, rewind 950, par/body 925-950). Finding: with 3-4 big attacks per fight, the 30% dodge roll alone swings the result by ~500 HP (same item, other seed); the phase/enrage multipliers stack too hard on top of 250 hits. Suggest big 200, phase x1.0 dmg (speed only).

## Hard to port (COMMON 12)
The m2 bosses are per-pixel painted every frame (pre-made pose sprites in Roblox: about 6 poses per boss: idle x2, tell, attack, stun, dead). Camera zoom is a non-integer scale of the whole picture; scene red/sepia = pre-made palettes. Rings/arcs of card effects are per-pixel loops (sprite sheets in a port).

## Could not make work / not checked
Real swarm skill clips as the cards (used four big generic shapes; p6/p5 own that). Lantern Maw not used. Boss hit flash: no white-outline flash (the m2 outline is time-locked), only knockback + spark. Overlapping words when two rules fire in the same frame (PHASE 2 + FINISHER in item 18) are stacked but a stray "x2" still overlaps. Sound, real phone, fresh judges.
