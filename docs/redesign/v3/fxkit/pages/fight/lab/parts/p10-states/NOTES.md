# P10 STATES (parts lane, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p10-states/index.html (starts on ALL = every item 12 s; `?item=<id>` opens one; `&clean=1` hides the lab controls; tap the fight = next item).
Each item is a LIVE fight on the swarm deck: the real captain (PEOPLE avatar), dojo + m1 enemies (powder monkeys, frost bottle, spitter/kiter as ranged), Brasswick as boss. Every enemy has an HP bar with a STATE ICON ROW under it; the captain has a bar over his head and a plate top left with HIS state icons.
Files: `kit.js` (live fight copied from p4-defence's kit, renamed P10K, + THE STATE ENGINE), `items.js` (20 items), `page.js` (switcher), `shoot.js` (sheet, phone sheet, check, sim), `smoke.js` (my quick 45 s sim of all items). Nothing outside this folder edited.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p10-states/shoot.js --sheet --phone --check --sim` (output in `check.txt`).
API: `window.P10STATES` (= `window.P10`) `= { ready, items(), play(id), state(), seek(id, ms), best(id), log(), errors() }`. `state()` gives hero hp + states, each foe's hp + states (with stacks), `reacts` (count per reaction name), `tickDmg`.

## The one engine under every item (kit.js)
- `ST` table (knobs): burn 12/0.5 s 4 s; soak 6 s; freeze 2.6 s (elite x0.75, boss x0.45 or a gauge); bleed 6 x stacks (max 5) + 15 x stacks every time the foe swings; weak = deals 50%; stun 1.5 s; mark x1.5 taken + x3 coins; curse x1.25 taken + jumps on death; slow = half attack charge, double wind-up, half move; oil (fuel); poison 3 x stacks (max 10); blind 80% miss; fury (buff: attack x2 speed, x1.3); ward (buff: -60%).
- Every state has 4 parts: WORD on first apply (stack count `x3` on re-apply), LOOK on the body (a tint copy + an object: flames, drips + puddle, ice block with cracks in its last 0.7 s, blood drops + growing pool, grey + down arrow, orbiting stars, gold reticle that snaps shut, violet skull + wisps, tar + clock, black slick with a moving glint, green bubbles, steam puffs), ICON 5x5 under the HP bar with stack number and a draining time line, TICK NUMBERS in the state colour (each tick, or `tickMode:'sum'`: one number per foe that counts up).
- `REACT` table, one place: `soak+hit:shock` CHAIN (x2, jumps through every soaked foe), `freeze+hit:heavy` SHATTER (x3), `oil+apply:burn` BLAZE (150 + double burn + spreads along the oil), `soak+apply:burn` STEAM (90 + blinded), `freeze+apply:burn` MELT (120, leaves soaked), `soak+apply:freeze` DEEP FREEZE (x1.8 ice), `poison+apply:burn` FLARE (stacks x20 around). On the CAPTAIN the pairs only protect: soaked = fire FIZZes; water on a burning captain = PUT OUT.
- Reactions get: a big word in the reaction colour, a burst, a 0.16 screen tint, a shake and an 80-110 ms hit-stop.

## Items (idea / cost to put on a fight page)
| # | id | item | idea | cost |
|---|---|---|---|---|
| 1 | burn | EMBER SHOT: BURNING (safe) | fireball sets the healthiest unburnt foe burning; flames, orange flicker, small tick numbers; fodder BURNED OUT | low |
| 2 | wildfire | WILDFIRE (wild) | horde; a burning death throws flame to neighbours (26 px): the fire walks the line; ticks as one counting number | low |
| 3 | chain | SOAK + LIGHTNING = CHAIN (safe) | TIDE WAVE soaks the line, STORM CALL bolt jumps foe to foe through the wet ones, each x2 | low |
| 4 | blaze | OIL + FIRE = BLAZE (safe) | kicked barrel oils the line; EMBER SHOT = fire pillar, blaze hops along the slick | low |
| 5 | shatter | FROST + HEAVY = SHATTER (safe) | ice blocks stop foes mid-swing; smash or crit on a block = x3, shards, hit-stop | medium (ice block per body size) |
| 6 | steam | FIRE ON WATER = STEAM (wild) | a defensive reaction: steam blinds the soaked line, their blows MISS | low |
| 7 | bleed | BLEED: IT HURTS TO MOVE (safe) | cuts stack bleed x1-x5; a bleeding foe that swings tears open (BLEEDS) | low |
| 8 | toxin | TOXIN x10 = BURST (wild) | every basic +1 poison; at x10 all poison still owed lands as one green number | low |
| 9 | weak | WAR CRY: WEAK (safe) | grey drooping foes; their blows on him shown full (struck through) and half; SAVED on the plate | low |
| 10 | stun | STUN BREAKS THE WIND-UP (safe) | the card waits for an elite's tell, ANCHOR SMASH: INTERRUPTED + stars | low (one AI rule) |
| 11 | mark | BOUNTY MARK (safe) | toughest foe of a wave gets a gold reticle, x1.5 gold numbers, everyone hits it, BOUNTY x3 coins | low |
| 12 | curse | CONTAGIOUS CURSE (wild) | one HEX; on death the violet skull flies to the next foe | low |
| 13 | slow | TAR POT: SLOWED (safe) | ankle-deep tar, half-speed idle, wind-ups twice as long: two free hits per swing | low |
| 14 | heroburn | CAPTAIN ON FIRE (safe) | bomb throwers burn the CAPTAIN (flames, flickering plate bar, his icon); his TIDE WAVE puts him out, then bombs FIZZ | low (same code, pointed at him) |
| 15 | herofreeze | CAPTAIN FROZEN: BREAK OUT (wild) | 1.6 s ice block on him (once per 6 s), cracks, BREAK FREE burst hurts the front foes | medium |
| 16 | fury | CAPTAIN FURY, A GOOD STATE (wild) | under 70% HP: red flare, attack x2 speed, FURY icon drains on the plate | low |
| 17 | prism | ELEMENT ROULETTE (wild) | random-element cards (60% picked to fit what is on the front foe): reactions appear on their own | low once the engine exists |
| 18 | reckoning | RECKONING (wild) | 3 cards stack burn/poison/bleed on all; card 4 cashes every state's owed damage x1.5 as one gold number per foe | medium |
| 19 | bossgauge | BOSS: CHILL METER (safe) | boss never freezes at once: CHILL 34/68% meter under its bar, then FROZEN SOLID 2.2 s, x2 damage, slam cancelled | medium |
| 20 | doom | DOOM PREVIEW ON THE BAR (wild) | the bar hatches the damage the states still owe; a skull when they will kill | low |

## My top 3 (reasons; the judges decide)
1. SOAK + LIGHTNING = CHAIN (3): two cards that need each other, the payoff is a line of jumping bolts with doubled numbers: a combo a child sees without reading. Fits core2 C (combo) and H (states) at once.
2. BOSS: CHILL METER (19): turns states into the boss's BREAK window (p8) that the player builds himself; the meter is a visible goal on the boss bar.
3. CAPTAIN ON FIRE (14): states going BOTH ways with the same word/look/icon on him, and the cure is one of his own cards: danger with a visible answer, never a punishment.

## My worst 3 (reasons)
1. DOOM PREVIEW (20): a hatch on a 14 px fodder bar is 1-2 px at phone size; it is a reading aid, not a moment.
2. WILDFIRE (2): with fodder at 60 HP the captain's basics kill as fast as the fire spreads, so the walk of the fire is often only 2-3 foes long.
3. WAR CRY: WEAK (9): correct but quiet: grey tint + arrow + a struck-through number is the least exciting frame; SAVED counts slowly on heavy waves.
Also: in crowded frames the state WORDS still stack on each other (STEAM over 3 foes at once); the shout band and a boss's bar can share rows.

## How to plug into a fight page
Load `kit.js` style engine or copy only the state part: `ST`, `REACT`, `addState(e, id, o)`, `tickStates(e)` (call each frame for every foe and the captain), `takenMul(e)` (multiply incoming damage), `held(e)` (skip the AI while frozen/stunned), `bodyMode(F, e)` (pick the tint copy), `backLook/frontLook(F, c, e, x, y, top)` (draw under/over the body), `iconRow(F, c, e, cx, y)` (under the bar). Damage calls: `hitFoe(f, amt, kind, { elem, heavy, apply, applyO })`; the reaction table runs inside. One fix to carry back to p4's kit: callbacks scheduled from inside `after()` callbacks were lost (fixed here in `update`).

## Hard to port (COMMON 12)
Tinted copies are pre-made sprites per state colour (9 tints x frames used: count them); ice block, flames, drips, stars, reticle, skull, tar = small sprites, portable. The steam puffs use alpha (fade a label: fine). Zig-zag and fire pillar are drawn per pixel: make them sprite sheets.

## Numbers
2026-12-15, `shoot.js --sheet --phone --check --sim`: every item played live at 1280x720 (6 s each) and 844x390 (2.5 s each), plus a 60 s headless sim of each.
**pageerror 0, console-error 0, failed-request 0, PEOPLE errors 0.** fps 60.5 at 1280x720, 56 at 844x390.
Seen at 844x390 (sheet_phone.png): words still readable; weak spots = stacked words when 3+ foes get a state in the same frame (items 6, 10, 18), tick numbers (size 1) are small.
Danger: captain HP after 60 s ranges 87 (fury, on purpose) to 1,000 (shatter, bleed: ice and bleed keep foes from hitting). Steam/heroburn/fury end near 120: TOO HARSH for minute one at DMG_MUL 1.3-2.2; the others sit at 25-95%.
```
sheet.png 20
sheet_phone.png
1 burn: 60 s waves 8 kills 29 hurt 47 taken 1389 heroHp 442 tickDmg 828 states 18 firstState 2.88s burn reacts {} firstReact -
2 wildfire: 60 s waves 7 kills 52 hurt 61 taken 900 heroHp 820 tickDmg 2254 states 52 firstState 3.2s burn reacts {"SPREAD":36} firstReact -
3 chain: 60 s waves 10 kills 33 hurt 39 taken 1375 heroHp 641 tickDmg 0 states 25 firstState 2.53s soak reacts {"CHAIN x2":4,"CHAIN x3":3,"CHAIN":1} firstReact 4.85s
4 blaze: 60 s waves 8 kills 27 hurt 46 taken 1487 heroHp 309 tickDmg 312 states 33 firstState 2.75s oil reacts {"BLAZE":10} firstReact 5.4s
5 shatter: 60 s waves 8 kills 26 hurt 25 taken 744 heroHp 1000 tickDmg 0 states 28 firstState 2.43s freeze reacts {"SHATTER":10} firstReact 4.77s
6 steam: 60 s waves 9 kills 32 hurt 46 taken 1842 heroHp 121 tickDmg 672 states 45 firstState 2.43s soak reacts {"STEAM":9} firstReact 4.73s
7 bleed: 60 s waves 10 kills 25 hurt 33 taken 854 heroHp 1000 tickDmg 996 states 21 firstState 0.98s bleed reacts {} firstReact -
8 toxin: 60 s waves 9 kills 21 hurt 30 taken 1220 heroHp 859 tickDmg 1020 states 21 firstState 0.98s poison reacts {"TOXIC BURST":9} firstReact -
9 weak: 60 s waves 4 kills 7 hurt 26 taken 1105 heroHp 255 tickDmg 0 states 8 firstState 3.33s weak reacts {} firstReact -
10 stun: 60 s waves 5 kills 11 hurt 7 taken 506 heroHp 885 tickDmg 0 states 13 firstState 2.03s stun reacts {} firstReact -
11 mark: 60 s waves 9 kills 31 hurt 50 taken 1267 heroHp 665 tickDmg 0 states 9 firstState 1.12s mark reacts {"BOUNTY":8} firstReact -
12 curse: 60 s waves 6 kills 48 hurt 52 taken 753 heroHp 951 tickDmg 0 states 36 firstState 5.27s curse reacts {"JUMP":30} firstReact -
13 slow: 60 s waves 6 kills 20 hurt 34 taken 1360 heroHp 240 tickDmg 0 states 21 firstState 3.98s slow reacts {} firstReact -
14 heroburn: 60 s waves 8 kills 28 hurt 81 taken 1934 heroHp 121 tickDmg 0 states 40 firstState 2.8s burn reacts {"PUT OUT":11,"FIZZ":6} firstReact -
15 herofreeze: 60 s waves 8 kills 25 hurt 37 taken 993 heroHp 847 tickDmg 0 states 7 firstState 2.5s freeze reacts {"BREAK FREE":7} firstReact -
16 fury: 60 s waves 10 kills 26 hurt 38 taken 1813 heroHp 87 tickDmg 0 states 4 firstState 16.32s fury reacts {} firstReact -
17 prism: 60 s waves 8 kills 27 hurt 44 taken 1475 heroHp 360 tickDmg 168 states 31 firstState 4.13s poison reacts {"FLARE":1,"SHATTER":2,"CHAIN":1,"BLAZE":2,"CHAIN x2":1} firstReact 13.03s
18 reckoning: 60 s waves 8 kills 28 hurt 48 taken 1574 heroHp 259 tickDmg 1863 states 44 firstState 1.93s burn reacts {"RECKONING":3} firstReact -
19 bossgauge: 60 s waves 3 kills 4 hurt 16 taken 825 heroHp 532 tickDmg 0 states 8 firstState 2.62s freeze reacts {} firstReact -
20 doom: 60 s waves 10 kills 35 hurt 46 taken 1446 heroHp 592 tickDmg 1830 states 46 firstState 2.43s burn reacts {"FLARE":6} firstReact 17.38s
1 burn: kills 3 states 2 reacts {} taken 111 heroHp 889
2 wildfire: kills 3 states 2 reacts {"SPREAD":1} taken 68 heroHp 932
3 chain: kills 4 states 3 reacts {"CHAIN x2":1} taken 100 heroHp 1000
4 blaze: kills 4 states 3 reacts {"BLAZE":1} taken 76 heroHp 1000
5 shatter: kills 3 states 4 reacts {"SHATTER":1} taken 45 heroHp 955
6 steam: kills 3 states 6 reacts {"STEAM":3} taken 170 heroHp 830
7 bleed: kills 3 states 2 reacts {} taken 80 heroHp 1000
8 toxin: kills 2 states 2 reacts {"TOXIC BURST":1} taken 134 heroHp 866
9 weak: kills 0 states 2 reacts {} taken 188 heroHp 812
10 stun: kills 1 states 2 reacts {} taken 31 heroHp 969
11 mark: kills 3 states 1 reacts {"BOUNTY":1} taken 121 heroHp 879
12 curse: kills 3 states 1 reacts {} taken 94 heroHp 906
13 slow: kills 2 states 3 reacts {} taken 136 heroHp 864
14 heroburn: kills 2 states 3 reacts {"PUT OUT":1,"FIZZ":1} taken 173 heroHp 827
15 herofreeze: kills 2 states 1 reacts {"BREAK FREE":1} taken 162 heroHp 838
16 fury: kills 3 states 0 reacts {} taken 144 heroHp 951
17 prism: kills 3 states 3 reacts {} taken 115 heroHp 885
18 reckoning: kills 4 states 6 reacts {} taken 113 heroHp 1000
19 bossgauge: kills 3 states 1 reacts {} taken 7 heroHp 1000
20 doom: kills 4 states 5 reacts {} taken 114 heroHp 886
viewport 1280x720 fps 60.5
viewport 844x390 fps 56
people errors []
pageerror 0 console-error 0 failed-request 0 []
```

## Not checked
Sound (none); the 12 core2 pages (no state engine merged into any); a second judge (I wrote them); Roblox port (estimated); the shake reduce option; more than 8 foes with states at once.

