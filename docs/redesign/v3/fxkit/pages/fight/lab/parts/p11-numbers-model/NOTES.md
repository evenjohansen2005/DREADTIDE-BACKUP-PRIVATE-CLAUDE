# P11 NUMBERS MODEL (combat parts swarm, brief 063, 2026-12-15 07:57 UTC)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p11-numbers-model/index.html (`?item=<id>` opens one scenario).
What it is: the fight's maths as ONE seeded stepper (`sim.js`, no DOM, runs in node and the browser). The same stepper drives the 100-run Monte Carlo AND the live preview on the swarm deck (real captain via PEOPLE, real m1-enemies Tarbacks/Brinebound/Tick Court/Gillfolk recipes, elites in violet light, the builder boss Brasswick), so what you watch IS the numbers. Sliders (HERO / DEFENCE / ENEMIES / BOSS / WAVES, caps shown in red when passed) re-run 100 runs in ~120-200 ms and restart the preview.
Files: `sim.js` (model), `scen.js` (18 scenarios + the CALM/TENSE/BRUTAL sets), `view.js` (preview renderer: HP bars, ghost trail, guard layer, segmented boss bar with the FINISH zone, telegraph "!" and the red deck band for the big blow, pop-ups by importance, defence words, card pips, captain plate), `page.js`, `index.html`, `report.js` (node table below), `shoot.js` (check, sheet, phone sheet). Engine/m1 files loaded, never edited.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p11-numbers-model/shoot.js` and `node docs/redesign/v3/fxkit/pages/fight/lab/parts/p11-numbers-model/report.js`.

## The model (all knobs in `NM.BASE`)
Hero swings the front enemy every `aint` (crit roll, `cleave` targets); 4 cards on their own cooldowns fire on AUTO after `autoDelay`, splash to the other engaged foes; a card can be `finishOnly` (the ULT). Up to `front` enemies engage at once, the rest queue. Each enemy: timer -> wind-up (telegraph) -> blow. A blow resolves: crew aggro -> DODGE -> CREW SAVE -> PARRY -> BLOCK -> ARMOUR flat -> ARMOUR % -> SHIELD -> HP, THORNS back; LIFESTEAL heals on damage dealt; SECOND WIND once per wave. Elites have a GUARD pool: empty = BREAK (2 s stun, x1.5 damage). Elites and every boss segment open a FINISH window at 25% (2 s); modes: 0 needs a ready card, 1 AUTO holds its last card / the ULT for it, 2 free. Boss: big blow every `bigEvery` with a `bigWu` telegraph, enrage clock. Waves grow (`hpScale`, `dmgScale`, more foes, cap `maxFoes`), heal between waves.
Verdict rules: CRUEL = deaths > 25/100, or one blow > 35% HP, or boss won under 10%; BORING = 0 deaths and waves end > 92% (boss > 70%), or HP never below 80%, or regulars die < 0.7 s; SLOW = boss > 70 s or a dull gap (no kill/card/break/finish/segment) > 12 s; else CALM (0-2 deaths), TENSE (3-12), BRUTAL (13-25).

## The 18 items (200 runs each, `node report.js`, seed 11)
| # | scenario | TTK fodder/reg/elite/boss s | wave end | boss end | lowest | deaths/100 (wave) | finish /min, used | dull gap s | kill spread s | top procs /min | verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | BRAINSTORM 31 AS WRITTEN | 0.3 / 1.1 / 4.5 / - | 89% | - | 0% | 100 (w5:100) | 3.0, 47% | 6.8 | 4.9 | BREAK 1.8 | CRUEL: 100 of 100 runs die |
| 2 | CALM . minute one | 0.4 / 1.8 / 6.7 / 37.9 | 85% | 27% | 27% | 0 | 3.9, 94% | 6.6 | 6.3 | BREAK 1.6 | CALM: safe, but HP moves (low 27%) |
| 3 | TENSE . minute ten | - / 1.1 / 3.5 / 26.0 | 79% | 37% | 11% | 10 (w30:10) | 4.3, 80% | 6.6 | 8.8 | BREAK 1.9 | TENSE: deaths 10/100, low HP 11% |
| 4 | BRUTAL . hour ten | - / 1.0 / 3.4 / 20.3 | 77% | 40% | 13% | 20 (w70:20) | 4.6, 77% | 6.3 | 7.6 | BREAK 2.2 | BRUTAL: deaths 20/100, low HP 13% |
| 5 | THE SLICE'S KNOBS | 0.2 / 1.0 / 4.6 / 24.9 | 91% | 41% | 1% | 0 | 4.3, 94% | 5.1 | 4.6 | BREAK 2.1, SECOND WIND 1.1 | CRUEL: one blow takes 44% HP |
| 6 | GLASS CANNON | 0.2 / 1.0 / 3.4 / 27.3 | 88% | 33% | 31% | 6 (w5:6) | 4.8, 90% | 6.5 | 4.6 | BREAK 1.4 | TENSE: deaths 6/100, low HP 31% |
| 7 | TURTLE WALL | 0.6 / 3.1 / 8.4 / 55.9 | 94% | 60% | 60% | 0 | 3.0, 99% | 7.3 | 7.8 | BLOCK 18.3, BREAK 1.3 | CALM: safe, but HP moves (low 60%) |
| 8 | DODGE AT CAP | - / 1.1 / 3.4 / 26.0 | 84% | 45% | 23% | 10 (w30:10) | 4.2, 78% | 6.6 | 8.7 | DODGE 9.2, BREAK 1.9 | TENSE: deaths 10/100, low HP 23% |
| 9 | LIFESTEAL HORDE | 0.4 / 1.8 / 6.7 / 38.1 | 96% | 99% | 80% | 0 | 4.1, 94% | 6.6 | 5.5 | LIFESTEAL 61.6, BREAK 1.7 | BORING: no danger: waves end at 96%; HP never below 80% |
| 10 | THORNS VS SWARM | 2.3 / 4.1 / 14.0 / - | 47% | - | 0% | 100 (w3:1 w4:34 w5:66) | 1.6, 90% | 6.2 | 9.1 | THORNS 100.6, BREAK 2.4 | CRUEL: 100 of 100 runs die |
| 11 | THE ELITE WALL | 0.6 / 2.3 / 9.7 / - | 80% | - | 61% | 0 | 4.2, 83% | 6.3 | 10.3 | BREAK 9.3 | CALM: safe, but HP moves (low 61%) |
| 12 | FINISH NEEDS A CARD | - / - / - / 36.8 | - | 48% | 48% | 0 | 5.8, 72% | 6.4 | - | - | CALM: safe, but HP moves (low 48%) |
| 13 | AUTO HOLDS THE ULT | - / - / - / 40.9 | - | 45% | 45% | 0 | 5.6, 99% | 6.9 | - | - | CALM: safe, but HP moves (low 45%) |
| 14 | ENRAGE CLOCK | - / - / - / - | - | - | 0% | 100 (w5:100) | 3.1, 99% | 6.0 | - | - | CRUEL: 100 of 100 runs die; one blow takes 39% HP |
| 15 | CREW FALLS FIRST | - / 1.1 / 3.5 / 26.0 | 88% | 60% | 44% | 0 | 4.3, 80% | 6.5 | 8.7 | BREAK 1.9, MATE DOWN 0.4 | CALM: safe, but HP moves (low 44%) |
| 16 | DIE TOGETHER | - / 5.0 / - / - | 66% | - | 47% | 0 | 0.0, - | 5.0 | 3.0 | - | CALM: safe, but HP moves (low 47%) |
| 17 | THE WALL (no upgrades) | 0.6 / 2.7 / 8.5 / 41.2 | 66% | 22% | 0% | 100 (w5:2 w9:93 w10:6) | 2.7, 93% | 6.7 | 8.6 | BREAK 2.8 | CRUEL: 100 of 100 runs die |
| 18 | SECOND WIND + CREW SAVE | - / 1.1 / 3.5 / 26.0 | 79% | 42% | 20% | 0 | 4.3, 80% | 6.6 | 8.7 | BREAK 1.9, SAVED 0.2 | CALM: safe, but HP moves (low 20%) |

One line per item (idea / what it costs to put on a fight page):
1 BASE: brainstorm 31 verbatim / nothing to port: it is the warning (the boss's 250 blow every ~10 s on top of 40-dmg hits kills 100 of 100 unupgraded captains at wave 5).
2 CALM: tuned set 1 / a numbers object swap (cards 150-450, splash 0.35-0.7, regular 260 HP, boss 12 per hit + 160 blow every 14 s, heal 30% between waves, ULT finisher-only).
3 TENSE: tuned set 2 (waves 21-30) / same object, hero growth power x9.1, HP x4.45 against enemies x1.08 HP, x1.05 hit per wave.
4 BRUTAL: tuned set 3 (waves 61-70, frontier) / same, power x234, HP x43.2, heal 10%, 4 at once.
5 SLICE: fight/lab/slice/SPEC.md's numbers / finding only: its boss blow 350 grows with the wave to 442 = 44% of HP in one hit (if it scales); second wind fires 1.1/min.
6 GLASS CANNON / one stat line; teaches crit is fun but 600 HP dies 6/100 at the boss.
7 TURTLE WALL / block+armour cap; safe and SLOW-ish (boss 56 s, BLOCK 18/min: the word would spam, needs a quiet BLOCK pop).
8 DODGE AT CAP / one stat; 9 DODGE/min = a good proc rate to SEE; deaths 10/100 with 3,400 HP.
9 LIFESTEAL HORDE / one stat; BORING: 15% steal vs crowds = HP never below 80%. Cap it lower or make crowds hit harder.
10 THORNS VS SWARM / one stat; CRUEL: thorns cannot replace damage (100 deaths): enemies do NOT kill themselves on him.
11 ELITE WALL / guard pool + BREAK window; every elite gives two payoffs (BREAK 9/min, FINISH 85% used).
12 FINISH NEEDS A CARD / mode 0; AUTO burns cards so 28% of windows are MISSED.
13 AUTO HOLDS THE ULT / mode 1 + finishOnly ULT; 99% of windows become finishers: the rule to ship.
14 ENRAGE CLOCK / a timer on the boss; turns slow into 100% lost: only for the frontier, never for farm waves.
15 CREW FALLS FIRST (owner entry 97) / crew bodies with HP that take 50% of blows; captain ends boss at 60% while mates drop (0.4 MATE DOWN/min).
16 DIE TOGETHER (entry 97) / cleave 4 + all-hit cards; spread first-to-last kill 3.0 s, but first kill only at ~7 s (no kill inside 2 s: breaks rule 24).
17 THE WALL / an unupgraded captain stops at wave 9 (93/100): the natural door to UPGRADES.
18 SECOND WIND + CREW SAVE / two saves on TENSE: deaths 10 -> 0. Too strong together; ship ONE.

## Which set when (my proposal, not a ranking of looks)
- MINUTE ONE: CALM. Waves end 85%, the boss leaves him 27% with 0 deaths: the bar visibly drops (danger seen) and he never falls.
- MINUTE TEN: TENSE. 10/100 die, all at the boss (wave 30), lowest HP 11%: the boss is the check, waves stay farmable.
- HOUR TEN: BRUTAL only at the frontier wave (20/100 die, all at the boss); the waves he farms AFK must be CALM-or-easier (AFK for hours is real: no deaths while away).

## My top 3 / worst 3 (what each proves)
TOP: 13 AUTO HOLDS THE ULT (99% finish windows used vs 72%: one rule makes every boss segment end in a payoff); 2 CALM (hits every brainstorm target except regular TTK 1.8 s vs 2.5); 17 THE WALL (tells where an unupgraded captain stops: wave 9).
WORST: 10 THORNS (100 deaths, the idea does not work as a build); 9 LIFESTEAL HORDE (BORING, 80% floor); 7 TURTLE WALL (boss 56 s, BLOCK word 18 times a minute).

## Plug into a fight page
`<script src="parts/p11-numbers-model/sim.js">` then `var F = new NM.Fight(NM.merge(NM.BASE, P11S.SETS.CALM), seed, { from: wave, to: wave })`; each frame `F.step(dt)` and `F.drain()` -> events `{t, e, v, id, dmg, how, big, dur}` (hit, crit, card, finish, hurt, proc DODGE/BLOCK/PARRY/SAVED/LIFESTEAL/SHIELD/THORNS/ENRAGE/MATE DOWN, windup, break, window, missed, seg, kill, boss_dead, second, down, clear, wave, boss_in); read `F.hero`, `F.foes` (hp, max, guard, win, st) for bars. Balance check of any page: `NM.monte(cfg, 100)`; compare a page's own `CORE2.log()` with `NM.measure(log)` (kills/10 s, hurt/min, longest dull gap). Renderer pieces (bars, pop-ups) in `view.js` read the same state.

## Check (2026-12-15 07:57 UTC, shoot.js --check --sheet --phone, one browser)
18 scenarios played live 5 s each + 18 fast-forward snaps + 4 phone snaps: pageerror 0, console-error 0, failed-request 0, PEOPLE errors 0, fps 61.

## Could not make work / not checked
- Boss = the builder's Brasswick (m2 bosses are a separate self-contained painter; not loaded). Crew = three copies of brakka.
- Regular TTK stays 1.1-1.8 s, not 2.5: card splash still finishes them; lower splash makes waves slow. Judgement call left open.
- Hero growth for minute ten / hour ten is an assumed multiplier, not an upgrade economy (brief: no economy).
- Phone (844 x 390): preview + verdict + deaths readable; sliders and the result tiles are hidden there.
- Pop-ups merge only by offset (no count-up number); damage words can overlap at 6+ foes. Roblox port: the sim is plain maths (easy, Lua); the preview's text pop-ups are TextLabels (easy).
- No sound; not judged by anyone but me.
