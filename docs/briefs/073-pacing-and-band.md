# Brief 073: make the fight READABLE: one main action at a time, attacks that feel like attacks, the skill-name band as a breather
(Starts only after brief 071 is finished: same file.) Read first: `docs/LESSONS.md`; this brief; `docs/redesign/v3/fxkit/pages/fight/lab/slice2/NOTES.md`; `slice2/slice.js` (the KN and CARD tables, the enemy AI, the captain/crew attack code, the number and flash code).
Project root `/home/user/Ny mappe`. Preview server http://127.0.0.1:8765 (root `docs/redesign/v3`). Node + Playwright from the project root. Desk 1280x720 ONLY. Work only in `slice2/`; you own `slice.js`, `warden.js`; do not edit hud files (another helper may), write wishes to `slice2/NEEDS-fight.md`.
## Owner's words
"Its still a bit TOO FAST, like you can't really understand what is happening." "It never really felt as if the regular mobs were attacking us." "Do you remember that SKILL NAME that went across the page... that could be used to slow down the fight and make us feel as if a skill is being used. Obviously not by a lot, but it can be a breather."
The cause (my reading): six fighters act at the same time, so no action has focus, and our side barely reacts when hit. Do NOT add new effects in this round. Change timing, focus and reactions only.
## 1. ONE MAIN ACTION AT A TIME (an "action token")
- There is one token. Whoever holds it performs a MAIN action: an enemy attack (from the start of its tell to its return home), a captain basic attack, a card skill, a boss move. Only one main action runs at a time. Crew ranged shots and passive things (heal tick, coins flying, numbers) are MINOR and may overlap, but at most one minor shot is in the air at once.
- Turn order in a wave: captain basic -> enemy A attack -> captain basic -> enemy B -> captain basic -> enemy C ... with 180 ms of stillness between main actions. Crew fire one minor shot during each captain basic. A card tap is queued and takes the token at the next gap (max wait 900 ms), shown as queued on the card.
- Timings (put in KN): captain basic 560 ms whole (dash 180, strike + 50 ms hit-stop, return 260); enemy melee 1,150 ms whole (tell 450, sprint 220, strike + 60 ms hit-stop, hop back 320, settle 100); enemy gun 900 ms (aim tell 500 with the sight line, shot 80, recoil 320); enemy lob 1,100 ms; reach 1,000 ms.
- While an enemy holds the token he is the star: he steps 12 px forward at the start of the tell, the other enemies dim to 80% brightness and stand still (idle breathing only), and a small "!" sits over his head for the tell.
## 2. BEING HIT MUST BE FELT (ours and theirs)
- The one of ours who is hit (captain or a crew mate; enemies choose: 60% captain, 40% a crew mate while crew stand): white flash 60 ms, knocked back 22 px along the deck with ease-out over 160 ms and returns over 240 ms, squash to 90% width for 90 ms, a red number born at the body (already built), his bar loses a chunk with a 400 ms white ghost trail, 4 px screen shake for hits of 40+ damage only, and a short dust puff at his heels. A crew mate at 0 HP: knocked flat, stays down until the next wave.
- Raise enemy damage so it matters: regular melee 45, gun 35, lob 55 (splash 20 to the neighbour), elite 80. Target: the captain ends an ordinary wave of three at 70-88% and the two crew have lost visible HP; nobody dies in waves 1-4.
- Enemies hit by the captain's basic: the same 60 ms flash, a 14 px knock-back and return. No red fills.
## 3. PACE
- With the token, a wave of three regulars (220 HP each) should last 9-11 s; wave 1 fodder still gives a first kill inside 1.5 s. Raise card cooldowns to keel 6 s, smoke 9 s, moon 13 s, skyfire 26 s (charges still start at 40%). Speed button 2x doubles everything as now.
- Between waves: 900 ms of calm (enemies of the next wave walk in from the right edge to their spots over 700 ms, in stance on arrival; our side stands ready).
## 4. THE SKILL BAND (the breather)
- When a card fires (it has just taken the token), before its clip: world time scales to 25% for 420 ms (ease in 80 ms, out 120 ms) while a band sweeps across the fight band at y 150-214: a dark stripe with a gold edge enters from the left in 120 ms, holds, leaves to the right in 120 ms; on it the skill's full name in big letters (e.g. "KEEL BREAKER") and, at its left end, the card's small picture. The captain strikes a ready pose during the hold. Then the clip plays at normal speed.
- The ULTIMATE (skyfire) gets a taller band (y 130-234), 560 ms, with a white flash line under the name.
- To stop the band from becoming wallpaper: if the same card fired less than 12 s ago, use the SHORT form: no band across the page, only the name popping large over the captain for 300 ms with a 200 ms slow at 40%.
- In AUTO the same rules apply. At 2x speed band times halve.
- The boss's stage change shows his own band in red with the stage name ("THE WARDEN: ANGRY", "THE WARDEN: RAGE"), 500 ms.
## Check
Extend `slice2/run2.js`: over 90 s on AUTO log every main action with start/end and assert no two overlap (print the count of overlaps: must be 0); print wave lengths, first kill, captain's lowest HP per wave, crew HP lost, bands shown (full / short), longest stretch with no main action (must be under 1.2 s outside wave changes), page/console/request errors (0). Pictures: `p1-strip-enemy-attack.png` (16 frames at 75 ms: tell, sprint, strike, our man knocked back, hop back), `p1-strip-band.png` (12 frames at 50 ms of a card firing with the band), `p1-rest.png` (live).
## Report (under 120 words)
Numbers above, files, what still reads badly. No praise. One round, then stop.

## ADDED after brief 074 (the frame helper's wishes, do them in this round)
- `SLICE.state().crew` = [{id, name, hp, max, down}] and an event `crewup {id}` when a crew mate returns at the next wave. Do not edit hud files; the frame reads these.
- A real way to add coins: `SLICE.addCoins(n, fromX, fromY)` that raises the coin count (the loot chest calls it).
- At the boss's death, delay the fight's own coin shower by 600 ms so the loot chest's opening is seen first.
- More wishes from the frame helper (round 2), do them too: `SLICE.pause(bool)` that truly freezes the fight (world time, timers, clips) and resumes at the earlier speed (today `setSpeed(0)` becomes 1); an event `heal {amount, from, to}` each time a crew mate heals; an event `hit {amount, by, target, crit}` for every damage dealt by our side and `hurt {amount, by, target}` for damage to our side.
