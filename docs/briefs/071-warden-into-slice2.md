# Brief 071: put the new boss (the Harbour Warden rig) into the fight page in place of the old boss
Read first: `docs/LESSONS.md`; this brief; `docs/redesign/v3/fxkit/pages/fight/lab/boss1/NOTES.md` and `boss1.js` (the rig: parts, moves IDLE, SWING, THROW, SLAM, HURT, STAGE, DEATH, DEATH 2, REACH SLAM); `docs/redesign/v3/fxkit/pages/fight/lab/slice2/NOTES.md` and the boss section of `slice2/slice.js`.
Project root `/home/user/Ny mappe`. Preview server http://127.0.0.1:8765 (root `docs/redesign/v3`; if down: cd there, `nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &`). Node + Playwright from the project root. Desk 1280x720 ONLY. No phone. No ROLL.
## Owner's words
"The boss is honestly so ugly, and needs complete remodeling, his animations feel so bad, so choppy." "It must feel something when he dies, like it falls apart, is cut into pieces." "A boss like a kraken can slam its arm very far away" (long reach across the gap).
## What to do (work only in `slice2/`; `boss1/` is read-only, copy what you need into a new file `slice2/warden.js`)
1. `slice2/warden.js` = the rig from boss1.js as a module: `WARDEN.draw(ctx, x, feetY, t, state)`, `WARDEN.play(move)`, `WARDEN.busy()`, `WARDEN.setStage(1|2|3)`, `WARDEN.deathPieces()`. Scale him so he stands about 230 px tall in the fight band (the captain is 116), feet y 500, at the enemy side (x about 930 at MID; he shifts with the GAP presets like the enemies do).
2. In `slice.js` replace the old boss sprite, his tints and his old attacks completely. The boss fight uses ONLY the Warden:
   - Entrance 1.2 s: he drops from the moored ship's rail onto our deck (lands with a deck shake and dust), then IDLE.
   - Stage 1: SWING (melee: he strides into the gap 120 px, swings, strides back) and THROW (anchor flies the gap and comes back). Stage 2 adds REACH SLAM (lands behind the captain, drags back along the deck: it hits the crew first, then the captain on the drag). Stage 3 adds SLAM with the red zone. Stage change = his STAGE move (coat tears, hat off in stage 3) at each third of his HP, 1.0 s, during which nobody attacks.
   - Damage to us lands on the exact contact frame of each move (anchor touching the target), with the hit feedback slice2 already has (white flash 60 ms, recoil, red number from the body). Use the damage numbers the old boss had for swing / thrown / slam; REACH SLAM = the thrown value on each of the two contacts.
   - HURT plays on our card hits and crits only (not on every basic hit: there his parts just flash white 60 ms).
   - BREAK window as now: he kneels (use the kneel pose from SLAM's recovery) for the window.
   - Death: alternate DEATH (cut apart) and DEATH 2 (over the rail) between kills, then the coin burst and chest as now. The HUD boss plate keeps working (name "THE HARBOUR WARDEN", stages).
   - Storm weather stays tied to his entrance and death.
3. Keep his whole fight 24-30 s on AUTO and the longest stretch with no hit on him, no hit from him, no break and no reward under 5 s (the old entrance had an 8 s lull: the first SWING must start within 1.5 s of landing).
## Check
Extend `slice2/run2.js`: a URL switch `?boss=1` that starts at the boss wave; play two boss fights on AUTO; print page errors, console errors, failed requests (must be 0), boss length, lull, his moves used (count per move), our lowest HP, crew downs. Pictures: `slice2/b1-rest.png` (he stands facing our group, live), `slice2/b1-strip-swing.png`, `b1-strip-reach.png`, `b1-strip-slam.png`, `b1-strip-death.png` (16 frames at 75 ms each, cropped to the fight band).
## Report (under 120 words)
Numbers, files, what still looks or plays wrong. No praise. One round, then stop.
