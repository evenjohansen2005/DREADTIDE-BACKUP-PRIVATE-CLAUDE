# CORE2 K "BASELINE" (brief 062 + 061, addendum 93, peek check). One round. 2026-12-15.

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/k/index.html . Keys 1/2/3 or the SIZE button = camera size.
Files: `index.html`, `k.js` (everything; every number in `KN` at the top), `run.js` (the scripted run), `run_1280.json` / `run_844.json` (metrics + full event log), `first5.png`, `sizes.png`, `boss.png`, `phone.png`.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/k/run.js 1280` (and `... run.js 844`). 150 s each, at 1x; MANUAL from 70 to 100 s (taps a full card when a foe shows FINISH, else after 2.5 s); sizes 1/3/2 at 20/30/40 s.

## The idea: the closest honest copy of how Anime Pixel Legends fights (owner shots 02-05, 09)
- Four of ours in one staggered line on the left (captain front, ORO gun, BRAKKA hammer ripple, SORREL green orbs and every third cast a heal), up to four enemies in a line on the right (swarm m1 Tarbacks in sea 1, Brinebound in sea 2), everybody auto-attacks on its own clock (0.6-1.25 s), a number on every hit, an HP bar over every head.
- A card firing = their ult BANNER: a full-width band across the sky with the captain's face and the skill name big, while the skill plays IN THE LANE (no cut-away, the fight never stops).
- After every wave: their level-up lines stacked in the lane ("CAPTAIN LEVEL 3!", "+30 COINS!"); team regains 30% HP.
- Wave 5 = Baron Hourglass (swarm m2, his own drawing, driven by mapping our state onto his timeline): enters as pouring sand, named bar under the plate, 2 fodder minions that respawn (their boss waves have minions), ONE telegraphed attack (1.5 s red band on our deck + his hands spin) then a sand wall that takes 30% of the captain's HP and 20% of each mate's. Boss dies -> an orb climbs blue, purple, gold, stops at LEGENDARY, the new skill flies onto a card (NEW tag) -> SEA 2 (moonlit palette), endless.
- Sizes (hero 58 art px): SIZE 1 = 16.1% of screen height, SIZE 2 = 24.2% (default), SIZE 3 = 32.2%. During a boss SIZE 3 uses the SIZE 2 camera (he is 2.6x a man and was cut off).
- Addendum 93, chosen: HP bars + two-way damage as in their game (enemies wind up 0.42 s with a flashing "!" over their bar, then hit; red numbers; the captain flinches). Enemies take 4-8 basic hits (normal 200 HP, fodder 75, elite 460, +10% a wave). SECOND WIND at 15% (logged hurt + special second_wind). FINISH rule ADDED because it does not break the copy: a foe at 30% HP (boss 15%) blinks its bar and the card that reaches it kills it with a bigger burst, the word FINISH! and 4x coins (logged special finisher). Their game has no finishers; this is our addition.
- Card skills are MY in-lane versions of the judged TOP skills (named after them, built from their one idea), NOT the swarm clips: SMOKE FAN (6 shots build a smoke wall, the last lights it), KEEL BREAKER (leap, slam, a light pillar, planks fly, front two thrown), MOONWELL (a moon rises, a crescent climbs from a puddle through one foe into it, it cracks), SKYFIRE SALUTE (three shells over their line, sparks rain), boss rewards LANTERN SNUFF (lanterns out one by one, one line crosses the black, lights on) and STORM CALL (four bolts walk toward them). So the "which clips split into hit + kill" list cannot come from K: I did not play any clip. Every K skill splits by itself (hit on healthy foes, kill on FINISH ones) because damage is per target.

## Numbers from the event log (150 s run, 1280x720 / 844x390)
| | 1280 | 844 |
|---|---|---|
| first kill | 2.20 s | 2.55 s |
| first card | 4.04 s | 4.08 s |
| boss in / boss dead | 26.7 / 43.9 s (2nd: 78.6 / 101.0) | 25.4 / 44.4 s (2nd: 82.1 / 104.7) |
| reward landed (new skill on a card) | 48.2 LANTERN SNUFF, 105.3 STORM CALL | 48.7, 109.0 |
| kills, per 10 s | 45: 4 5 3 2 1 3 6 3 2 2 0 6 4 2 2 (avg 3.0) | 46: 4 5 4 2 1 3 4 3 3 2 1 5 5 1 3 |
| longest gap with no kill | 12.5 s (boss + reward) | 10.7 s |
| longest gap with no card | 7.6 s | 12.9 s (MANUAL stretch) |
| cards fired | 49 (SMOKE 17, KEEL 4, MOON 7, SKY 7, SNUFF 10, STORM 4) | 49 |
| special | 79 (banner 49, finisher 22, boss_tell 5, second_wind 1, sea 2) | 69 (finisher 12) |
| captain hurt | 85 hits, 2729 HP | 84, 2898 |
| waves reached | sea 3 wave 15 | sea 3 wave 15 |
| pageerror / console error / failed request / http>=400 | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
Every card slot fired at least twice; all three sizes used; boss died twice; reward landed twice. Page to first drawn fight: about 0.5-0.8 s in-page (`CORE2_MARK`).

## WHAT WORKS
- It reads at once as THEIR fight: two lines facing off, constant small numbers, bars over heads, a banner every ~3 s. Busy and fast, like the shots.
- The enemy wind-up "!" plus red numbers make the hit-back readable; the boss's red band + sand wall is the one moment the player watches.
- FINISH gives MANUAL a reason: in the manual stretch the player can wait for a blinking bar; in AUTO finishers still happen by luck (22 in 150 s).

## WHAT DOES NOT
- It is THEIR clutter: a banner every 3 s, numbers everywhere, level-up lines on top of the lane and sometimes on top of the banner (phone.png, sizes.png). The owner already called our last page cluttered; this baseline is the clutter yardstick too.
- Skills are small next to the swarm clips: they happen beside 7 other bodies; the banner covers the sky shapes (the moon of MOONWELL sits behind it).
- Kill pace dips to 0-1 per 10 s in boss waves and the reward; normal waves give a kill every 2-3 s.
- First kill 2.2 s (brief asks 1.5 s; it depends on which crew picks the weak foe).
- Waking cost: one figure frame costs ~45 ms to bake (PEOPLE.draw); the first ~5 s run at a low frame rate while frames bake (max one per screen frame, the rest trickle). The clock keeps real time.
- All four crew stand in one line, so at SIZE 3 the back mate is cut at the left edge.

## Carry into the next generation
- Their pacing numbers (attack every 0.6-1.3 s, a card every ~3 s, waves 5-8 s, minions in the boss wave) are a good floor for "never dead".
- Keep the FINISH rule (blinking bar = the moment to tap) and the enemy "!" wind-up.
- Drop their banner-on-every-card and stacked level-up text; give the skill the screen instead.

## Hard to port (COMMON 12)
Enemy sun rim and hero sun rim are per-pixel at load (needs pre-made lit frames); tints are one overlay label (easy); bars, banner and cards are plain labels (easy); the boss is m2's per-frame painter (needs his sheet).
Not checked: sound (none wired), a real phone, the blind-play tool, the seat notebook (brief says touch only this folder).
