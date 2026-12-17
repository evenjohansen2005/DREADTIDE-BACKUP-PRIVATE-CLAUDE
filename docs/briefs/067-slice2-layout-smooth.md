# Brief 067: SLICE 2 = the fight page with real distance, smaller figures, smooth movement, no ROLL
Read first, in this order, and nothing else unless you need it: `docs/LESSONS.md`; this brief; `docs/redesign/v3/fxkit/pages/fight/lab/slice/NOTES-fight.md`, `NOTES-hud.md`, `SPEC.md` (the contract).
Project root `/home/user/Ny mappe`. Preview server: http://127.0.0.1:8765 (root `docs/redesign/v3`; if down: cd there, `nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &`). Playwright is installed; run node scripts from the project root; one browser at a time.

## Why (the owner's words on the current page)
"Enemies are way too close, we can make everyone a bit smaller, even the captain." "It needs to be smoother, like every animation, movement etc." "I don't like the roll, the roll is its own page." "DO NOT WORK ON PHONE AT ALL." His reference picture: `docs/research/apl/owner-shots/17-boss-wave-15-again.webp` (look at it: two groups far apart, facing each other in stance, a bar over every head).

## What to do
1. Copy the whole folder `fxkit/pages/fight/lab/slice/` to `fxkit/pages/fight/lab/slice2/` and work ONLY in `slice2/`. The old folder stays untouched (it is published).
2. STAGE NUMBERS at 1280x720 (fixed, do not improvise):
   - Captain about 135 px tall (18.75% of 720). Use a WHOLE-NUMBER scale of his native sprite; pick the whole scale that lands nearest 135 px and write the result in NOTES.
   - Two crew at 88% of the look of the captain: same whole scale, they are natively smaller or are drawn one scale step down only if that keeps them at 105-125 px. They stand BEHIND the captain: captain's feet x 400, crew feet x 300 and x 215, crew feet 6 px higher on screen than his (a hint of depth).
   - Regular enemies about 130 px, elite about 150 px, at feet x 760, 850, 940 (three), or 800, 900 (two). Boss (keep the current boss sprite for now, do not redesign him: another helper does) about 250 px at x 900, alone.
   - So the empty deck between the captain (front edge about x 440) and the nearest enemy (front edge about x 720) is about 280 px. This gap at rest is the most important number in this brief. Measure it and report it.
   - Feet line y 500. Fight band stays y 92 to 516. Remove the size switch (S1/S2/S3) and `setSize`; one size.
3. SMOOTH DRAWING. Today the world is drawn on a 432x244 canvas and scaled up, so movement jumps 3-5 screen px. Change the world drawing so that every figure, bar, number, projectile and effect that MOVES is drawn straight onto the 1280x720 canvas at fractional screen positions (sprite pixels stay crisp: `imageSmoothingEnabled=false`, draw each sprite frame from its own small canvas scaled by the whole scale). The static background may stay low-res. Skill clips played through SPLIT may stay as they are (stepped) this round: say in NOTES what still steps.
4. EASING on every move: dashes ease-in then snap-out (cubic), returns ease-out, knockbacks decelerate, numbers pop with a small overshoot then drift. No constant-speed slides, no teleports. Idle: every standing figure breathes (1-2 px bob at its own phase) so nobody is a statue.
5. CROSSING THE GAP. Both sides fight across the gap, never from rest at arm's length:
   - Captain basic attack: dash to 30 px in front of the target (180 ms), slash (120 ms, hit-stop 40 ms on contact), back to his spot (260 ms).
   - Crew: ranged from their spots (a shot/thrown thing that visibly flies the whole distance in 220-300 ms, with a small impact).
   - Regular enemy: tell on his spot (300 ms: lean back, a glint), sprint to the captain or a crew mate (220 ms, dust), strike (hit-stop 40 ms), hop back in an arc (300 ms). One attacker at a time, the next may start his tell while the first returns. At least one enemy kind shoots from his spot instead.
   - A skill card: the clip plays on the enemies where they stand (SPLIT target = their spots). If a clip only looks right with the captain near them, dash him in first (200 ms) and back after; say in NOTES which clips needed it.
6. FEEDBACK TO OUR SIDE (owner: "I want to see if we heal, like some kind of +55, if we dodge, any effects"): add, with numbers in the `KN` table: crew mate heals the captain +55 every 8 s (green number rising from him, a green tick along his bar, small plus particles); the captain dodges 15% of enemy melee hits (he slides back 24 px and returns, a grey after-image, the word DODGE small above him, no damage); crits 20% of his hits (gold number 1.4x size, the word CRIT, hit-stop 70 ms). One number per target at a time (add up within 500 ms).
7. REMOVE ROLL entirely: the ROLL button, roll phase, roll events, the coin cost, the NEW SKILL card swap, the goal line text about rolling. The boss reward is: coins burst + a chest that pops open + XP. The four cards take the freed width (keep them centred between the HP block and the right edge). Remove the TEST strip and every 844x390 / phone code path and check. Do not add anything in ROLL's place.
8. Keep everything else working: waves, the four cards via SPLIT, boss with three stages, crew bars, weather, AUTO/MANUAL, 1x/2x, the dock.

## Do NOT
No phone sizes. No new systems beyond the list. No boss redesign. No changes outside `slice2/`. No sound. Do not judge your own looks: report numbers and faults only.

## Check (desk only)
A node script `slice2/run2.js` that opens `fxkit/pages/fight/lab/slice2/index.html` at 1280x720, plays 70 s on AUTO, then 20 s tapping each card and AUTO/2x by real mouse clicks, and prints: page errors, console errors, failed requests (all must be 0), first kill s, first card s, wave-of-three length s, boss length s, longest stretch with no kill/break/reward, the measured rest gap in px, count of heal/dodge/crit events seen.
Pictures I will judge from (make exactly these): `slice2/r1-rest.png` (a wave of three at rest, full frame), `slice2/r1-strip-dash.png` (12 frames 50 ms apart of one enemy attack from tell to hop back, each frame cropped to the fight band, in one row or two), `slice2/r1-strip-captain.png` (12 frames 50 ms apart of one captain basic attack), `slice2/r1-boss.png` (boss at rest with our group).

## Report (under 150 words)
The numbers above, the files changed, what still steps, what you could not make right. Write the same into `slice2/NOTES.md`. One round, then stop.
