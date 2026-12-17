# b10 LEARNINGS: EPIC = GRAVITY (for army round 3)
Opus 5.5, 2026-12-16 18:28 UTC. Judged on watch.png/strip.png and on full-resolution consecutive frames.

## What I tried (all filmed: v1/, v2/, v3/ in this folder, same timeline, same strain)
1. **v1 FLOAT (the blueprint):** the chest lifts, the punch hits while it floats, it STAYS floating with the debris orbiting it and a slow purple ring breathing under it. Verdict: calm and pretty, but it reads as a small LEGENDARY (up = the sky's direction), the punch has no physical cause, and the hold is a hovering object with nothing to feel. Thrown away.
2. **v3 WELL:** no lift; the chest sinks 2 px and pulls the deck's debris along the floor toward it, then the same slam. Verdict: the pull is invisible at film speed (bits slide 20-40 art px along a busy plank texture); the wind-up has no picture. And a pull-in is the swallow grammar of the CALAMITY break (a04): it steals from the top. Thrown away.
3. **v2 SLAM (kept):** gravity LETS GO (lift 22 art px, everything on the deck hangs), then comes back heavy: impact frames, the punch, the chest slammed into a cracked deck, a floor ring, plank cells hopping, debris thrown outward. The first version where "gravity" is a thing you can name from one still (the hang) and feel from one strip (the slam).
4. v2 needed three passes: (a) the first k=6 framing put the chest's bottom under the letterbox (CAM6.y 184 -> 190); (b) the shock ring and dust were drawn after the chest and crossed its face (moved to a floor layer before the chest); (c) the hang only read once there was something HEAVY in the air: 5 cannonballs and a plank. Wax chips floating read as dust; a floating cannonball reads as "gravity is off".

## What WORKED and why
- **Up, then DOWN.** A 580 ms lift (eOut) + 100 ms tremble at the top + a 2-frame impact = a wind-up the eye can follow, and the slam pays it off. The lift is the inhale; the slam is the hit.
- **The growing shadow** (16 -> 46 art px wide, alpha 0.45 -> 1, a purple rim from 60%) while the chest hangs: the cartoon promise of a drop. It sells the slam before it happens.
- **Heavy props.** The cannonballs (7x7 px, iron ramp #3a3f4e/#8a92a8/#22252f) lift less (12-22 px) and roll farther after the slam (vx x1.6 x0.55 heavy): mass is visible.
- **The match-cut:** 46 rising dust columns in the hang sit at the same x columns as the impact frame's 46 falling streaks (same hash), so the dust "turns around" in one frame.
- **The punch hidden in 2 dark frames:** frame 1 at k=4 with the RARE silhouette still lifted, frame 2 at k=6 with the EPIC silhouette already down. The eye reads "it fell and grew", no jump. motionlint flags exactly these 2 cuts (intended).
- **The word FALLS and lands** (eIn 150 ms, 2-frame squash, a 1 px camera thud): the word obeys the tier's rule. Cheap and on theme.
- **The floor ripple:** the deck redrawn in 16x8 art-px cells that hop 1-2 px where the flat ring (ry = 0.16 rx) passes. About 30 drawImage calls per frame, 520 ms. Reads as "the floor shook" without any full-screen shake.
- **Honesty by construction:** nothing after the snap is computed before it (particles start at T.fly); the strain, stream, letterbox and counter pump are position-based. Measured: surge vs exhale pixel-identical for every frame up to 1,767 ms (the end of the hit-stop); the first different frame is 1,800 ms.

## What FAILED or is weak (honest)
- **The RARE hold (300-1000 ms) is still** (motionlint: one 700 ms still run). Only the "next" ring blinks. In the real climb this is the RARE word's hold, so it is less of a problem, but as filmed it is the weakest 0.7 s.
- **The hold after the slam (2.9-4.5 s) is a static composition** with a pulsing rim, small arcs and one aftershock. Fine for something that plays 3 times an hour, but nothing grows in it.
- **The seal halves fall down the chest's front face** after the slam (they hung above the chest): reads as bits on the chest for ~5 frames.
- **"LUCK" at 10 art px (k=6) is rough** (the K closes up). 12 px is the floor for Jersey 25 thresholded.
- **The purple sunset sky** sits close to EPIC purple; the impact frame and the chest's rim separate fine, but the rising purple dust is hard to see over the sky part of the frame.
- No sound, so the slam's weight is all picture: it would gain the most from a low thud.

## What surprised me
- The punch is not what sells EPIC; the HANG is. Without the 100 ms at the top, the slam was just a flash.
- A prop with obvious mass (a cannonball) does more for "gravity" than 40 particles.
- Going UP is the most natural "magic" move and the wrong one for EPIC, because the next tier already owns the sky.

## The 3 things the next army should try for this piece
1. **Make the hang longer for bigger chests only** (a regular chest 100 ms, a KRAKEN'S chest 250 ms with the whole ship tilting 1 px toward the chest), keeping the strain identical: the hang is after the snap, so it may vary honestly.
2. **Leave a mark that lasts:** the dent and cracks under the EPIC chest should still be there when LEGENDARY lifts it into the sky (a crater left on the deck = the record of the climb, like a11's wax).
3. **A drawn impact pose:** 2-3 frames of the chest squashing (wider, 2 px lower) on the slam frame, drawn as sprites (not scaled), and the lid bouncing 1 px.

## The 3 things the next army should never do
1. **Never let EPIC go up and stay up.** Up is LEGENDARY's place; EPIC's gravity points down.
2. **Never draw the shock ring over the subject.** Floor effects go on a floor layer before the chest; only debris in the air goes after.
3. **Never change k without a dark impact frame,** and never twice in one tier: one punch per tier is what makes it the FIRST camera punch.

## Numbers to copy
- k=4 (chest 224 px) -> k=6 (chest 348 px, 48% of 720). CAM4 (160, 142), CAM6 (213, 190); chest bottom-centre at world art (320, 290).
- T: tap 1000, snap 1650 (strain 650), hit-stop to 1767, lift to 2350 (22 art px, eOut), hang 100 ms, impact 2450-2516 (2 frames), word falls 2640-2790, aftershock 3420, out 4500-4800, loop 5000.
- Shake after the slam (art px, per 33 ms frame): y 3,-2,2,-2,1,-1,1,0,-1,0,1,0; x +/-1 for 6 frames.
- Floor ring: rx 20 -> 190 in 380 ms (eOut), ry = 0.16 rx, #E2C4FF for 200 ms then #8A3FE0. Debris kicked when the ring reaches it: delay = 1.8 ms per art px from the centre.
- Impact frame: #12061f, silhouette #ecc8ff, 46 falling streaks (#3A1466 / #8A3FE0, tips #E2C4FF).
