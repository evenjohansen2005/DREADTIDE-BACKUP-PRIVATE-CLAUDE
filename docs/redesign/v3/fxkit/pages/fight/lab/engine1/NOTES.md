> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# FIGHT ENGINE v1 (brief 066), 2026-12-15

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/engine1/index.html (`?preset=drip|horde|laststand|close|calm|showtime`, `?dev=0` hides the DEV strip, `?wave=horde&size=32&frame=theirs...` sets single axes).
Files: `engine.js` (window.FIGHT, everything), `presets.js` (default + 6 presets), `index.html` (paints the deck in the first milliseconds, loads the rest without blocking), `run.js` (the gate run), `pics.js` (pictures), `run.json` (last run, full numbers).
Repeat (from "/home/user/Ny mappe"): `node docs/redesign/v3/fxkit/pages/fight/lab/engine1/run.js [preset,preset] [--speed 3]` and `node docs/redesign/v3/fxkit/pages/fight/lab/engine1/pics.js`.
Reused, never edited: dojo `engine.js` (sprites, FX painters, clip player) + dojo clips, the P6 SPLITTER `parts/p6-splitter/kit.js` (THE BASE), swarm lanes s1/s2/s3/s5 (card clips), m1 cast (enemies), `shared/people.js` (our orange-haired captain, crew, Brasswick), `lab/icons/final/icons.js`.

## How it works (the part the next generation needs to know)
- ONE art canvas (art pixels) shown at a WHOLE number scale k. Hero = 58 art px, so the size axis picks k: k = nearest whole number to size% x screen height / 58. Everything (backdrop, figures, numbers, bars) is drawn in art px; the HUD is drawn at screen resolution in Jersey 25.
- CARDS IN PLACE (MUST FIX 1): a card calls `SPLIT.build(clip, {target, crowd, power, spread, mode})` with the enemies that are REALLY standing there (their ids, HP, positions). The dojo engine renders the clip into its own art canvas; this engine enlarges that canvas to the size of our world and offsets its transform (`setTransform` + offset) so clip coordinates land on our deck (clip hero x 92 / feet 126 = our captain). The clip's background, dims, camera zoom, cut-ins, coin counter and HUD layers are switched off; its figures, effects and numbers (rewritten by SPLIT to real damage) are laid over our running world. Same deck, same palette, the real enemies, real HP bars (ours, following `SPLIT.hpAt`). A clip's screen shake shakes our whole world; its invert flashes fill our whole world (no box). After the clip `SPLIT.after()` gives the new HP; survivors stand where the clip left them and walk back to their slot.
- HIT / KILL: a card on a target at <= 25 % plays the KILL form (`mode:'kill'`, the clip's own death) and pays x3 (`FINISHER!`, `FINISH x3` when several die); otherwise `mode:'auto'` = the HIT form unless the card's power is enough to kill. Horde fodder are not in the clip: they are blown away by our code on the clip's big blows.
- The live fight between cards: captain basic = a cyan sword-wave crescent that flies through the line (no lunging into bodies); enemies walk to slots >= 44 art px apart, wind up (red "!"), melee lunge (front ones) or throw a bomb arc (back ones); crew throw arcs from the rail or fight in the line.
- Fixed 60 Hz steps, seeded random: the same config gives the same fight. `FIGHT.hold(true)` + `FIGHT.step(ms)` give exact frames.
- Load (MUST FIX 4): the inline script paints the deck before any file arrives; people + dojo engine + m1 + icons + this engine load first (people builder files are preloaded in parallel); the dojo's 13 s sprite warm-up is skipped (sprites bake on demand with a 9 ms per frame budget, the rest in idle time); icons and busts are made after the first frames; the swarm lanes + splitter load second, behind the running fight (cards fill meanwhile).

## API
`FIGHT.start(config)` (merged over the default) | `FIGHT.preset(name)` | `FIGHT.set(axis, value)` (live; `extras` takes `{fever:true}`) | `FIGHT.config()` | `FIGHT.log()` -> `[{t, e, v}]`, e = kill | hit | card | wave | boss_in | boss_dead | reward | hurt | special | payoff (t = game seconds) | `FIGHT.state()` (time, wave, sea, hp, boss, clip, cards, coins, k, heroPct, frame cover %, lows, fps per second, errors) | `FIGHT.tap(i)` (card 0-3) | `FIGHT.auto(bool)` | `FIGHT.speed(n)` | `FIGHT.hold(bool)`, `FIGHT.step(ms)` | `FIGHT.ready`, `FIGHT.firstFrameMs`, `FIGHT.marks`.
payoff values: kill (any non-fodder kill or 2+ fodder within 0.5 s), finisher, card, wave_clear, break (boss segment), boss_dead, reward, fever, second_wind.

## Every config field (default first)
| field | values | what it does |
|---|---|---|
| wave | **together** / drip / horde / mixed | together: 3-4 enemies, the captain's wave hits all (75 %), every card becomes area ('all'), bars fall together, deaths cluster, climax = multi-FINISH. drip: front enemy takes the full hit, cards keep their own spread, they die one by one. horde: 8 fodder on deck (half size, no bars, one hit) refilled up to 20 a wave + 2 real ones with bars (+ an elite on wave 4); the wave hits the front 4. mixed: together, drip, horde in turn. |
| size | 22 / **27** / 32 | hero % of screen height, as a whole number scale (see "could not fix"). Boss pull-out = one whole step smaller, only if the captain stays >= 20 %. |
| crew | none / **rail** / line | rail: three mates small at the rail behind him, throw arcs, no bars. line: Brakka, Oro, Sorrel full size beside him with small bars; enemies sometimes hit them; on the boss each big slam KNOCKS OUT one mate (he takes 60 % of it), every mate down = captain power +30 % + gold aura, all down = LAST STAND; they get up after the boss. |
| boss | alone / **adds** | adds: a regular walks in with the boss and one more every 5 s (max 2), so kills keep coming. |
| pace | calm / **tense** | the number set (brainstorm 31); calm = enemies hit at about half. `hpMul` and `dmgMul` (DEV strip: hp x / dmg x) scale enemy HP and damage on top. |
| frame | bare / **full** / theirs | bare: plate + AUTO/2x + cards + a captain bar left of the cards. full (brainstorm 32 tightened, 25.8 % of 1280x720): level top-left, next-goal line, plate top-centre (SEA, WAVE, BOSS IN pips), AUTO / 2x / STORY under it, coins top-right, loot bag, HP block (+ crew dots), four cards, ROLL, the bottom bar (HOME FIGHT JOBS REROLLS TRAIN MORE). theirs: laid out like owner-shot 15 (LV box, big WAVE plate with BEST / BOSS IN, PAUSE 2x AUTO, currency, CREW ONLINE + STATS, a left column of 7 page buttons, 4 wide cards + SUMMON). |
| extras.fever | off | kills fill a bar in the plate; full = 6 s FEVER (gold tint, double attack, double damage, double coins). |
| extras.chain | off | a card within 2 s of the last clip = CHAIN x2 / x3 (+25 % each). |
| extras.loot | **on** | coins burst out of every kill, bounce once on the deck and fly to the counter; a chest drops and pops at each wave end; the boss pays a big burst. Off: the counter just counts. |
| extras.sink | off | an enemy ship on the sea; it sinks at each wave end and the next one sails in; the boss's ship has red sails. |
| extras.cinema | off | slow motion (0.3x, 0.9 s) on the wave's last kill only. |
| hpMul, dmgMul | 1 | multipliers on enemy HP and damage. |
| auto | true | AUTO fires a full card after 0.45 s; MANUAL waits for the tap. |

Numbers in one place (`PACE` at the top of engine.js): hero 1,000 HP, basic 40-56 every 0.64 s, crit 15 % x2; fodder 60 HP, regular 300 (36 dmg / 2.2 s, wind-up 0.6 s), elite 820 (58 / 2.8 s, wind-up 0.85 s); boss Brasswick 9,000 in 4 segments, swipe 26 / 2.9 s, BIG slam 150 after a 1.5 s tell (red zone under the captain + "!" + countdown on the boss bar), break window 2.4 s at x1.5; cards 430 / 340 / 300 / 950 power, charge 13 / 15 / 18 / 30 s. Wave heal 12 %; boss reward heals fully; SECOND WIND at 15 % -> 60 % once per wave; he cannot die (1 HP floor).
Pacing rule added (my own, to meet "never more than 6 s without a payoff"): when no payoff has happened for 3.4 s (2.8 s in a boss), cards charge 2.5x. Cards also charge 1.4x during a boss and 0.5x while a clip plays.

## The run (run.json, 2026-12-15 ~09:20 UTC; 120 game seconds each at 3x game speed; AUTO 0-60 s, MANUAL 60-85 s with real taps incl. one on a charging card, AUTO again; machine load average 4-10 from other agents)
| preset | size | 1st frame ms | 1st kill s | 1st card s | boss dead s | longest no-payoff s | low HP wave % | low HP boss % | fps med/min | kills | cards | errors p/c/r |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| default | 1280x720 | 83 | 0.63 | 2.87 | 80.8 | 5.13 (at 100.32) | 83.7 | 29.2 | 60/18 | 38 | 26 | 0/0/0 |
| default | 844x390 | 89 | 0.63 | 2.87 | 80.55 | 5.12 (at 99.68) | 83.7 | 33.1 | 60/17 | 36 | 26 | 0/0/0 |
| drip | 1280x720 | 94 | 0.63 | 2.87 | 90.23 | 4.85 (at 103.6) | 84.7 | 58.7 | 60/24 | 33 | 26 | 0/0/0 |
| drip | 844x390 | 76 | 0.63 | 2.87 | 95.6 | 4.27 (at 48.5) | 86.9 | 48.3 | 60/23 | 33 | 27 | 0/0/0 |
| horde | 1280x720 | 79 | 0.03 | 2.87 | 73.05 | 4.95 (at 21.95) | 55.3 | 31 | 60/28 | 121 | 25 | 0/0/0 |
| horde | 844x390 | 78 | 0.03 | 2.87 | 80.97 | 4.96 (at 21.92) | 70.3 | 41.2 | 60/30 | 123 | 25 | 0/0/0 |
| laststand | 1280x720 | 59 | 0.63 | 2.87 | 64.77 | 5.94 (at 74.03) | 72 | 88.4 | 60/18 | 29 | 27 | 0/0/0 |
| laststand | 844x390 | 78 | 0.63 | 2.87 | 66.18 | 5.91 (at 99.52) | 82.4 | 88.4 | 60/19 | 29 | 27 | 0/0/0 |
| close | 1280x720 | 85 | 0.63 | 2.87 | 78.78 | 5.05 (at 20.48) | 80 | 25.4 | 60/18 | 36 | 26 | 0/0/0 |
| close | 844x390 | 67 | 0.63 | 2.87 | 81.88 | 4.97 (at 21.13) | 83.7 | 27.7 | 60/20 | 37 | 26 | 0/0/0 |
| calm | 1280x720 | 75 | 0.63 | 2.68 | 61.57 | 4.61 (at 78.32) | 91.4 | 84.5 | 60/20 | 72 | 26 | 0/0/0 |
| calm | 844x390 | 94 | 0.63 | 2.68 | 61.58 | 4.88 (at 78.27) | 91.4 | 83 | 60/20 | 71 | 27 | 0/0/0 |
| showtime | 1280x720 | 100 | 0.63 | 2.87 | 64.87 | 5.85 (at 97.87) | 78.2 | 70.7 | 60/19 | 36 | 28 | 0/0/0 |
| showtime | 844x390 | 75 | 0.63 | 2.87 | 65.05 | 7.41 (at 92.72) | 52.8 | 45.6 | 60/20 | 36 | 25 | 0/0/0 |

First frame = ms from page start to the first frame of the running fight (the deck is painted before that, at ~0 ms). Slow machine (Chrome CPU throttling 4x, cache off): first fight frame 234 ms, lanes (cards ready) 389 ms, at 3 s wall the fight was at 3.4 game s with 1 kill.
FPS = real frame rate per second over the run (median / worst second); the worst seconds are sprite bakes (first use of an animation) and the first frame of a clip. Hero size: 24.2 % at 1280x720 (k 3) and 29.7 % at 844x390 (k 2) for size 27; 32.2 % (k 4) for size 32 at 1280x720.
MUST FIX check: 1 cards in place: yes (4 card clips + 2 reward clips, all through SPLIT on the real enemies). 2 longest gap without a payoff 4.3-5.9 s in 13 of 14 runs; showtime at 844x390 had 7.4 s once (FAILS the 6 s line there); boss alone (laststand) and adds both run; the reward moment is 2.0 s after the boss dies and the next wave walks in 1.3 s later. 3 ordinary waves: lowest 72-92 % in most runs (horde 55 % and showtime-phone 53 % once: sea-2 waves after a hard boss); boss: 25-48 % in default / horde / close / drip-phone; easier in drip-desktop 59 %, laststand 88 % (mates take the slams), calm 83-85 % (by design), showtime 46-71 % (fever doubles damage); second wind fires in some runs. 4 first fight frame 59-100 ms after the page starts (234 ms with the CPU slowed 4x; the deck is painted at 0 ms), fps median 60 in every run, whole-number scale only. 5 four cards with charge bars, AUTO / MANUAL (25 s of real taps in every run), FINISH = KILL form, never a dead tap (a charging card wiggles, shows its % and gets +4 %; a tap in the fight = an extra cut on the nearest enemy; every frame button answers with a motion or one line).
Pictures: first5.png, boss.png (entrance, tell, slam, BREAK, a card on him, BOSS DOWN + FINISH x3 + NEW SKILL), frames.png (bare | full | theirs, same moment), phone.png (844x390). They were made one tuning step before the table (cards charge a bit faster in a boss now); 0 page errors while making them.

## Parts lanes: what I used, what I left
- p6 SPLITTER: the whole base (build, hpAt, after, spreads, crowd, kill/hit). Not used: its HUD, its survivor counter (our enemies hit back in the live fight instead).
- p1 numbers: SIZE LADDER (basic 2x white, crit 3x gold on a red plate, finisher 4x gold, captain's losses red falling on his left), ONE PER FOE (hits within 0.6 s add into one number with a bump). Left: overkill split, element inks, streak caller, wave tally, big roll.
- p2 bars: TIER LADDER (fodder none, regular, elite longer + violet pip), GHOST TRAIL, BOSS SEGMENTS (face + name + 4 segments under the plate, a segment flies off on BREAK), CAPTAIN OVER HEAD + BY THE CARDS, FINISH MARK (gold blinking bar). Left: guard shell, stagger meter, shield layer, hits-left badge.
- p3 enemy attacks: the wind-up "!" tell, melee lunge + thrown bomb arcs, BOSS SLAM (red zone + countdown + big hit + deck cracks + shake). Left: intent numbers, ten nibblers, their ship fires.
- p4 defence: only SECOND WIND (and a crew save: in LAST STAND a mate takes the slam). Left: dodge / block / parry / bubble / lifesteal (they are build stats; no build exists here yet).
- p5 finishers: KEEL BREAKER rule (gold bar + FINISH + the card plays the kill clip, coins x3); FINISH word on the deck under the enemy (never on top of numbers); FINISH badge on full cards. Left: lantern snuff basic-hit finisher, wanted poster, segment cleave as its own clip.
- p8 boss: segments, telegraphed big attack, break window, phase 2 look at half (Brasswick's second outfit), adds. Left: guard break, enrage, eye weak spot, par time, rewind. The m2 swarm bosses (Hoard, Beacon, Hourglass) are NOT used: they are scripted painters; Brasswick is a real figure that SPLIT clips can target.
- core2 lessons taken: H/F/E clips on live enemies (now with no window at all), G boss in our scene, K's danger and pace floors, B's camera sizes (now whole numbers).

## What is rough (weakest first)
1. Cards still hold the screen while they play (clip 1.7-3.2 s, a card about every 4-5 s): the enemies inside the clip cannot act during it. Walkers and dead bodies keep moving; the rest waits. It is less of a slideshow than gen 1 (no scene cut, no other deck), but it is still "skill, fight, skill".
2. Boss danger varies a lot run to run (20-79 % lowest): cards with breaks and levels can end him fast. laststand is easy on the captain because mates take the slams; showtime's fever doubles damage. Tune `PACE.boss` per preset if the owner wants the same danger in all.
3. In clips the hero is shifted by SPLIT when the target is not on the clip's slot (the boss stands 42 px further out): he can overlap the boss's front edge during the strike. Some clips throw the killed enemy high into the sky over the plate (Keel's home run).
4. Horde: the fodder crowd overlaps itself (two rows of half-size bodies); gap 6.2 s once (the wave refills, cards wait for real targets).
5. Reward skills are fixed (Needlepoint on STYLE after boss 1, Moonwell on FRUIT after boss 2); no roll ceremony.
6. Words: big event words (BREAK!, FINISHER!, CHAIN, FEVER) are plain outlined text, centre-top; no art yet.
7. The level box, loot bag, ROLL, dock and STORY button are placeholders that answer a tap with one line.

## What I could not fix
- Exact 22 / 27 / 32 % with whole pixels: the hero is 58 art px, so hero % = 58 x k / screen height (k = floor(wanted + 0.55)). At 1080 high the three sizes come out exactly (21.5 / 26.9 / 32.2 %); at 720 they are 24.2 / 24.2 / 32.2 % (22 and 27 share k = 3); at 390 (phone) all three are 29.7 % (k = 2). Three distinct sizes need a 1080-high screen, or figures drawn at a second art size.
- The clip's own skill-name cut-ins and shouts are switched off with its HUD (they were the clutter); a card has no name banner now.
- Boss pull-out at 720p: one step smaller would make the captain 16 %, so it is skipped there (it works at 1080: 26.9 -> 21.5 %).
- Hard to port to Roblox (COMMON 12): the clip-in-place trick is canvas-only (setTransform offset into a shared world); in Roblox each clip must be a sprite-sheet sequence placed at the target. Ghost bars, crescents, coins and words are labels (easy). Runtime tints on hit are not used.
Not checked: sound (none), a real phone or touch, blind players, judges, runs past 120 s (sea 3+), MANUAL mode for long, the owner's 1920x1080 screen by eye (only computed).
