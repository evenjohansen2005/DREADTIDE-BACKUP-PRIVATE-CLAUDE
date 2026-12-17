# STUDY: the anatomy of a hit (ms)

From fighting-game frame data (60 fps = 16.7 ms a frame), brawlers and action games, and anime key animation (smears, impact frames, cut-ins). Typical numbers, not law.

## One hit, start to finish
| beat | light | heavy / skill | ultimate finisher | job |
|---|---|---|---|---|
| anticipation | 50-80 | 150-300 | 300-600 (+ cut-in) | the opposite move first: crouch, pull back, squash. Points the eye. |
| strike / smear | 16-50 | 50-100 | 80-120 | the fast part: one stretched smear frame or after-images instead of in-betweens. Never eased in. |
| contact | 1 frame | 1-2 frames | 2-4 frames | target flashes white (or the screen inverts), impact star, slash line. |
| hit-stop | 30-60 | 80-150 | 150-250 | both freeze, the victim jitters 1-2 px. This is the weight. |
| shake | 2-3 px, 100 | 4-6 px, 200 | 8-12 px, 400 | decays fast, along the hit. |
| knockback / recoil | 4-8 px, 80 | 30-100 px, 150-300 | off screen, 300-500 | fast then slow (ease-out); attacker recoils a little. |
| aftermath | sparks 150 | dust, debris, ring 300-500 | debris, smoke, big number 600-900 | particles carry the energy on after the figures stop. |
| recovery | 100-150 | 200-300 | 300-500 | follow-through; the part that can be cancelled. |

## Light, heavy, ultimate
- **Light**: short everything, small freeze, tiny push. Sells rhythm; the 3rd hit of a string is the heavy one (longer freeze, launch).
- **Heavy / skill**: readable wind-up, one big smear, longer freeze, far knockback, a second effect layer (ring, debris, scorch).
- **Ultimate**: stop the world (dim, cut-in with face and name, 400-700), a flurry of quick hits with tiny freezes, then ONE final blow with an inverted frame, the longest freeze, the biggest number. The replay form drops the cut-in.

## What reads as FAST
- **Overlap**: the next thing starts before the last ends (next enemy slides in while the dead one still flies; the mate leaps in during the hero's swing).
- **Cancel**: the next attack cuts the recovery; no return to idle inside a string.
- **Few strike in-betweens**: snap, smear, hold. Speed is the contrast between a held pose and a one-frame jump.
- **Enemies arrive and leave fast**: a 200 ms slide, not a 2 s walk; no bodies lying around.
- Slow: linear tweens, even frame holds, idle between hits, long deaths, walk-ins.

## Three common mistakes
1. **No hit-stop, or a one-sided one** (attacker keeps moving): hits pass through air.
2. **Easing the strike** and drawing every in-between: a slash becomes a wave. The strike must be the shortest beat.
3. **Effects bigger than the read**: full-screen flash and shake on every light hit leave the ultimate nowhere to go; a white blob instead of a shape (an effect needs a silhouette: crescent, star, ring).
