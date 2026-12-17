# CORE2 variant I "LOOT" (brief 062 + addendum owner entry 93, generation 1, one round, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/i/index.html . Keys 1 / 2 / 3 or the SIZE button (top left) change the camera.
THE IDEA: the fight as a slot machine. Every kill throws physical coins (and every 5th kill a blue gem) that bounce on the deck, lie still for about 0.4 s, then are sucked into the counter (top right), which climbs. Every wave end a chest drops, shakes, shows its rarity light (gold, or blue = rare every 3rd), pops and sprays loot. GOLD runners (a gold copy of the "runner" enemy) cross the whole screen in 5 s: tap them 4 times (in AUTO the captain throws knives at them); under 2.5 s = JACKPOT x2. Bosses end in a fountain of 60 coins and gems. A tap on the deck pulls all lying loot in at once (no dead taps).

## How it is built
- `toy.js` (everything, knobs in `KN`), `index.html`. Reused, not edited: dojo `engine.js` (+ clips, skills), swarm s1/s2/s3 skill clips, m2 bosses (`bosses_c.js`), m6 hauls, `v4/icons.js` (card and coin icons), `shared/people.js` (our captain).
- A LIVE PLANNER builds each stretch of fighting as a dojo clip from the current state: enemies queue in front of the captain (3 on screen, slots 26 art px apart), wind up (red "!" over the head, 480 ms, `windup` pose), strike (`attack` pose, captain flinches, red number, his HP drops), and take 3-5 basic hits (fodder 2, elite more). Every enemy and the captain have HP bars over their heads; the captain also has a big bar left of the cards.
- A card CUTS the plan at that moment, plays the swarm clip with the front enemy's body swapped in, then a new plan is built from the state at the cut. Low enemies flash their bar and show FINISH under their feet; a card on them plays the full KILL clip = FINISHER (bigger loot burst, x2.5).
- Boss (wave 5, 10, ...): the m2 boss loop is drawn on the same canvas (The Hoard, then Baron Hourglass); its own name bar and counter are covered by ours (plate "SEA n BOSS" + red named bar under it). At its TRICK the captain loses 34% HP. Cards fired during the boss = a card picture slams on the boss, a tint, 900 off the bar. Boss dead -> fountain -> m6 haul (h_fireworks, then h_pinata) -> the NEW skill flies onto a card by itself (LANTERN replaces KEEL, then BEAM replaces SKYFIRE) -> next sea palette.
- Sizes: the engine's stage shows the captain at 38% of the height, so the world is drawn SMALLER (zoom 0.5 / 0.63 / 0.79) and its edge rows and columns are stretched to the screen edges (the deck scenes are horizontal bands). Hero height: SIZE 1 = 19.1%, SIZE 2 (default) = 24.1%, SIZE 3 = 30.2% of the screen height (measured from the sprite, `CORE2.state().heroPct`).
- Robots: `window.CORE2 = { ready, state(), tap(i), tapAt(x, y), auto(b), speed(n), size(n), log(), sizesUsed(), runnerScreen() }`.
- First frame: the engine's sprite warm-up is skipped (it took seconds on a busy machine): `ready` 1.5 s after navigation, of which 1.27 s is the page's 30 script files loading; the fight runs from the first drawn frame. Bosses are baked 0.4 s after start, behind.

## Clips: split into HIT + KILL, or finisher only (asked for)
| clip | use | why |
|---|---|---|
| s2 SMOKE FAN full (`smokefan_f`) | SPLIT: hit part = first 760 ms, kill at 950 | the six-shot volley lands before the smoke parts |
| s1 MOONWELL full (`moonwellF`) | SPLIT: hit part = first 1400 ms (cut-in + first cut), kill at 1720 | the first moon slash is a clean hit |
| s1 LANTERN SNUFF full (`lanternF`) | SPLIT: hit part = first 640 ms, kill at 780 | the dark cut lands before the CLICK |
| s1 KEEL BREAKER full (`keelF`) | FINISHER ONLY | the slam at 570 ms already launches him with the plank; the kill is the home run at 1600 |
| s2 SKYFIRE SALUTE full (`skyfire_f`) | FINISHER ONLY | the first hit after the cut-in is the kill (1070 ms) |
| s3 LIGHTHOUSE full (`lighthouseF`) | FINISHER ONLY (not tried as a split) | |
A finisher-only card kills its target whatever its HP (it is still logged as 'finisher' only when the target was low).

## Numbers (run.js, 150 s wall clock each, AUTO 0-75 s, sizes at 20/26/32 s, MANUAL 75-110 s with scripted taps on full cards and gold runners, 2x 110-130 s)
The machine was shared with 11 other builders: the sim clock ran 125 s (1280x720) and 129 s (844x390) in 150 s of wall time (frame time capped at 50 ms). All times below are sim seconds.
| | 1280x720 | 844x390 |
|---|---|---|
| page errors / console errors / failed requests | 0 / 0 / 0 | 0 / 0 / 0 |
| first kill / first card | 0.07 / 3.97 | 0.07 / 3.95 |
| boss in / boss dead / reward landed | 33.7 / 41.5 / 50.7 | 34.0 / 41.8 / 51.1 |
| kills (per 10 s overall / while fighting) | 42 (3.4 / 4.5) | 44 (3.4 / 4.5) |
| longest gap no kill (all / outside boss + reward) | 19.1 / 5.2 | 19.3 / 6.9 |
| longest gap no card | 15.7 | 16.1 |
| cards fired | SMOKE 7, MOON 5, KEEL 2, SKYFIRE 3, LANTERN 4, BEAM 1 | SMOKE 7, MOON 5, KEEL 2, SKYFIRE 3, LANTERN 4, BEAM 2 |
| hurts (enemy hits on the captain) | 20 | 15 |
| 'special' | 25: chest 7, rare chest 3, gold 4, jackpot 3 (+1 fast), finisher 5, fountain 2 | 23: chest 7, rare 3, gold 4, jackpot 2 (+1 fast), 1 escaped, finisher 3, fountain 2 |
| waves / seas / coins | 13 / 3 / 8965 | 13 / 3 / 8324 |
All three sizes used in both runs. Every card slot fired at least twice (BEAM is the second boss's new skill on the ULTIMATE card, which fired 4 and 5 times in all). SECOND WIND (15% HP) exists but did not trigger in either run (lowest HP was about 58/160 after the boss hit).
Repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/core2/i/run.js 1280x720 150` (and `844x390`), pictures: `pics.js` then `python3 pics.py <frames dir> <this folder>`.
Pictures: `first5.png` (12 frames, 0-5 s), `sizes.png` (one frozen moment, sizes 1/2/3), `boss.png` (card on boss, boss hit -54, fountain JACKPOT, NEW: LANTERN + a gold runner with TAP), `phone.png` (844x390).

## WHAT WORKS
- Loot is always moving: something flies to the counter almost every second, and the counter number visibly climbs. Chests every ~7 s and gold runners every ~30 s give two rhythms on top of the kills.
- The two-way fight reads: wind-up "!" then a red number on the captain, HP bars everywhere, FINISH then a card kill = a bigger burst. Pace while fighting: 4.5 kills per 10 s, longest no-kill gap 5-7 s outside bosses.
- The gold runner is the strongest beat: a clear target crossing the screen, TAP over it, a jackpot when killed.

## WHAT DOES NOT
- Coins and gems are 3-5 art px: at the default size they read as glitter, not as treasure; on the phone they are specks. The fountain at the boss (JACKPOT) is the only loot moment that looks rich.
- Skill clips are other worlds: the deck dress (mast, sail, moon) appears and vanishes with every card, the target's body is swapped in but its death pieces use the clip's original foe; numbers inside clips (3200, 9999) do not match our HP bars.
- Long dead stretches: boss loop 9.5 s + reward haul 7.5-9 s = 17-19 s without a kill. The fireworks haul is mostly an empty deck with a cannon.
- Boss damage is scripted: the boss loop has the captain dodging while our bar says -54. Card damage on the boss is an overlay slam, not a clip.
- Stretched edges show a visible box when a clip tints or recolours its scene (gold, ink), and streaks when effects touch the frame edge.
- The captain still lunges into the front enemy (the engine's geometry: hero x 92, foe x 136); figures touch during swings.
- MANUAL: cards fill and wait, so four TAP words can stand at once.

## Carry into the next generation
1. Loot as OBJECTS sized to read (coins 8-10 art px, gems that glint) and fewer of them; a chest per wave is a good beat.
2. The gold runner (rare thing that runs away, tap it, jackpot) as a recurring event in any variant.
3. The live planner (plan a stretch as a clip, cut it on a card, re-plan from the state) is what makes enemies hit back with the existing clips; split clips into hit + kill by real-ms cut points (table above).

## Not checked
Sound (none). A real phone (only an 844x390 viewport). Runs past 150 s. Fresh judges. Hard to port to Roblox: the stretched edges (per-frame copy of edge pixels; in Roblox: pre-made wider backgrounds), the gold copy of a sprite (made at run time here; would be a pre-made sheet), coins drawn as shapes (a small sprite sheet). No seat-notebook entry was written: the brief allowed touching only this folder.
