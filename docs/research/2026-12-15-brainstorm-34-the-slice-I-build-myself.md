# Brainstorm 34: THE SLICE, one fight I build myself for his review (owner entry 99, 2026-12-15 07:24 UTC). NOT STARTED: he reads first.
## What it is
One page, about 75 seconds, one opinionated combination of what twelve builders and his own words taught, no switches except SIZE (3) and WAVE (together / one by one). Not a thirteenth experiment: the version I would bet on.
## Built from what exists (nothing new invented)
Stage and skills: the swarm deck and clips, played IN PLACE through parts/p6-splitter kit.js (SPLIT: hit form or kill form, real damage against real bars, damage spread over a crowd, enemy counter-hit, bars with ghost trail and FINISH). Live loop: taken from the gen-1 pages that already fight in place (H states, F heavy, E horde). Enemies m1, boss m2 drawn into our deck (G's way). Captain = people.js.
## Decisions and the evidence behind each
1. Skills never cut away (8 of 12 pages cut to the clip's own scene; all eight builders called it a fault; H/F/E did not cut).
2. Camera still. Hero 27% of screen height. One pull-out for the boss entrance only (A at 17% = 66 px on phone, deck empty; L's moving camera: hero swung 20-34%, taps moved the camera).
3. Captain at 36% across (where every clip draws him). Two crew small at the rail behind him, no bars, pot-shots only (crew unclear = a reason r3 was rejected; crew as fighters waits for the engine's switch). Three enemies to his right, half a body apart, never stacked. Boss 2x a man, right side.
4. Wave = his "together": three enemies at 220 HP, area cards, bars fall together, deaths inside the last 2 s, wave about 7 s, ends on a FINISH. Exception: at second 0 one weak enemy is already flying and dies by second 1.
5. No dead stretch (every page had 12-29 s dead around the boss): boss bar in three segments of about 6 s; each segment ends in a BREAK window where a card plays its kill form; reward at most 4 s with the next wave already walking in.
6. Danger that is felt (10 of 12 pages: captain never low): ordinary enemies wind up and hit; wave leaves him at 70-90%; the boss's telegraphed blow takes 35%; one mate steps in and is knocked down at the boss's second segment, the captain glows and hits harder (LAST STAND, light version of his idea); second wind at 15%.
7. Four cards WEAPON 4 s, STYLE 7 s, FRUIT 10 s, ULTIMATE 25 s. AUTO on at start; MANUAL waits for the tap; FINISH pays extra. Skills: Keel Breaker (splash), Smoke Fan (chain), Moonwell (all), Skyfire Salute (finisher only, as three builders found).
8. Frame at 31% of the screen: level top-left, plate top-centre (SEA 1, WAVE n, BOSS IN n) with AUTO and 2x under it, coins top-right, one next-goal line, bottom row HP + four cards + ROLL (locked with its reason until the boss dies, then glowing = the door to the next page), and the existing bottom bar.
9. Left out on purpose: fever, chains, loot physics, marching, ships, states, slow motion, sound.
## Second by second
0.0 opens mid-swing, enemy in the air. 1.0 first kill, coins. 2.5 WEAPON pulses. 4.0 Keel Breaker lands on wave 2's three, bars to about 40%. 6-8 one flashes FINISH, STYLE finishes it, the other two fall inside 2 s, WAVE CLEARED for under a second. Waves 3-4: first real hits on the captain. 30 BOSS IN 1. 35 boss enters. 41, 47, 53: segment breaks, each a finisher. 44 the big blow, a mate goes down, LAST STAND. 55-60 boss dead, chest, new skill on the FRUIT card, ROLL lights up. 62 SEA 2, waves go on.
## Checks before he sees it
Scripted run both sizes with error listeners = 0; every card tapped in MANUAL; every state reached; strip of the first 5 s looked at by me for overlap and unreadable numbers. No fresh-player polish rounds first.
## Honest risks
The splitter kit was made to show one skill at a time; running a continuous fight on it may fight back. I have not read that code yet. Estimate 60-90 minutes once started; could slip. No sound. The engine builder (brief 066) is making the many-switch version in parallel; if the slice plays well its timeline becomes that engine's default.
## Faster alternatives
(a) The twelve rough pages reach him first anyway (LAB tile being built). (b) I polish the best existing rough page instead of building new: faster, but keeps that page's faults.

## Deeper pass after his go (2026-12-15 07:29 UTC): the unasked questions, answered (full text: fxkit/pages/fight/lab/slice/SPEC.md)
Tap on a card that is not full = shake + seconds left. Tap during a skill = queued, fires right after. 2x speeds skills too. Tab hidden = paused. He can never lose: second wind at 15%, and if that is not enough "PUSHED BACK ONE WAVE" with everything kept. Levels mean something: LV 2 by wave 3 = more HP and a full heal. Coins are spent in minute one: the boss unlocks ROLL, a roll costs coins and puts a NEW skill on a card (fight -> coins -> roll -> stronger = the loop in one screen). Locked navigation tabs say how to unlock, never nothing. Colours: gold = reward/finish, red = danger, cyan = charge, green = health. Build split in two halves with one written contract (window.SLICE): the fight (canvas) and the page frame (every button), so both can be made at once and reviewed apart.
