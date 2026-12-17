# CORE2 J "MARCH" (brief 062 + addendum entry 93 + "seen in the peek"), 2026-12-15

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/j/index.html . Keys 1/2/3 or the SIZE button (top left) = camera size.
Files: `index.html` (stage, HUD), `j.js` (everything; all knobs in `KN` at the top), `run.js` (the scripted run), `run-desk.json` / `run-phone.json` (numbers + full event log), `first5.png`, `sizes.png`, `boss.png`, `phone.png`.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/j/run.js desk 150` (and `phone 150`). The run: AUTO, MANUAL from 40-62 s (taps only on FINISH or in the boss brawl), 2x from 70-95 s, sizes 1/2/3 at ~14 s and 100-106 s.

## The idea
The captain ADVANCES. Each cleared wave: he runs right for 1.6 s while the ground scrolls (PIER -> BEACH -> GATE -> FORT -> BEACON), the place name pops once, the route on the plate fills to the next node, and the lighthouse on the horizon grows (scale 1, 2, 2, 3, 4). At the end of the route the lighthouse wakes up: OLD BEACON (m2). Boss dead -> m6 Sky Tear -> SNUFF (Lantern Snuff) lands on the WEAPON card -> SEA 2 (night tint), new route.

## How it is built
- My own world: a procedural art canvas (places, parallax islands, the lighthouse) shown at 2.5x / 3x / 4x. Figures are `DJ.spr` sprites of PEOPLE (our orange-haired captain, builder foes urchin/recruit/cadet/smuggler/fencer, bruiser = violet elite). All figures are drawn with a streak colour, so no white-tell silhouettes.
- Cards = the lane clips (`s1/keelF`, `s2/smokefan_f`, `s1/moonwellF`, `s2/skyfire_f`, later `s1/lanternF`) played on the dojo engine's own canvas over the world, after a 0.14 s punch-in. Damage is applied to MY enemies at the clip's first kill beat.
- Boss: `M2.render` of OLD BEACON, driven phase by phase through an `Object.create` wrapper (hero, hp, no mast, no m2 HUD): rise -> brawl -> tell (sight line + red zone) -> beam HITS the captain (-380, stagger) -> slump -> brawl -> m2's own finish/break. Lane and m2 files untouched.
- Two-way fight: HP bars over every head; the captain's big bar left of the cards; enemies wind up 0.55 s (red "!") then hit 38-62 (elite x1.6); +250 HP each march; SECOND WIND at 150 HP. Fodder 2 hits, normal ~4, elite ~8.
- FINISHERS: an enemy at <=35% HP flashes "FINISH". A card fired then plays the FULL clip and kills every low enemy (14 coins each). Otherwise only the clip's HIT PART plays (cut 60 ms after its first impact) and survivors are left at >=12% (so they become FINISH).

## Which clips split into hit + kill (wanted list)
All five split at their first kill beat (cut ms / full ms): KEEL BREAKER F 1660/2700, SMOKE FAN F 1010/1730, MOONWELL F 1780/2700, SKYFIRE SALUTE F 1130/4370 (the hit part loses the whole firework, it really is a finisher), LANTERN SNUFF F 840/1470. None had to be finisher-only. In the boss scene the cards are NOT clips (their foe would be a deck cadet): a dash + three cuts + finisher in the m2 scene with a tint and big numbers.

## Numbers (150 s, 0 page errors, 0 console errors, 0 failed requests at both sizes)
Measured while ~11 other builders ran Chromium (load average 29-44 on 4 cores): times run late. An earlier unloaded run gave first kill 1.37 s and first card 4.14 s.
| | desk 1280x720 | phone 844x390 |
|---|---|---|
| fight visible after load | 1.1 s | 0.9 s |
| first kill / first card | 2.77 / 7.02 s | 2.80 / 5.98 s |
| boss in -> dead | 36.2 -> 48.5 s (three bosses, three deaths) | 39.8 -> 52.0 s (three) |
| reward landed (new card) | 56.9 s | 60.1 s |
| kills / per 10 s | 37 / 2.46 | 41 / 2.73 |
| kills per 10 s windows | 2 4 4 1 1 0 3 7 5 1 2 4 2 0 1 0 | 3 4 4 3 0 1 3 6 3 2 4 4 2 1 1 0 |
| longest gap no kill / no card | 14.2 s / 15.9 s | 15.1 s / 13.8 s |
| cards fired | KEEL 2, SMOKE 4, MOONWELL 4, SKYFIRE 3, SNUFF 5 | 2, 5, 4, 3, 4 |
| special | 20 (15 march, 5 finisher) | 19 (14 march, 5 finisher) |
| hurt events / second wind | 17 / 0 | 12 / 0 |
| fps (headless, end of run) | 53 | 61 |
Sizes (hero 58 art px): SIZE 1 = 20%, SIZE 2 = 24% (default), SIZE 3 = 32% of screen height. Card clips show him at 40% (engine stage); the boss at 32% (m2 stage) whatever the size.

## WHAT WORKS
- The march reads at once: by 20 s a stranger has seen three places, the route marker move twice and the lighthouse grow. "BOSS IN 2" has a picture: the lighthouse is the boss.
- The boss as the route's end: the thing you walked toward stands up. Its beam is the one telegraphed attack and it visibly takes 38% of the bar.
- Hit-part / finisher split works on every clip and makes MANUAL mean something (wait for FINISH = bigger loot).

## WHAT DOES NOT
- The march costs fight time: 1.6 s x 4 with no kill, plus the boss and the 6 s reward = the zero windows above (40-60 s, 130-150 s). Kills drop to ~2.5 per 10 s, not one every 2 s.
- Every card CUTS to the lane's night deck with the lane's own foe (a cook, a cadet): the place I marched to vanishes for 1-4 s. This is the biggest break of the idea. The boss scene is also a ship deck, not the sea wall I walked onto (a 0-frame cut).
- Marching is a walk cycle in place on scrolling ground; the captain does not jump steps or fight on the run. Enemies of the next wave run in during the march but nothing happens on the way.
- Thrown foes use the builder's tumble pose (big, upside down for a few frames). Boss eye sits under the coin counter. Second wind never triggered (enemies too weak to bite).
- Hard to port: the places are per-pixel drawing (would be pre-made strips per place, easy), the lighthouse scale steps (4 images), the m2 boss is per-pixel (as m2 notes say).

## Carry into the next generation
1. The ROUTE + a landmark that grows and then IS the boss. 2. March SHORT (0.8 s) and fighting on the run (the next wave meets him halfway). 3. Card clips need my place as their background (an engine hook for the bg), or the march idea is undone 8 times a minute. 4. Keep the hit-part / finisher cut: all five TOP clips split cleanly.

## Not checked
Sound; a real phone; long play beyond 150 s; the seat notebook (not updated: told to touch only this folder).
