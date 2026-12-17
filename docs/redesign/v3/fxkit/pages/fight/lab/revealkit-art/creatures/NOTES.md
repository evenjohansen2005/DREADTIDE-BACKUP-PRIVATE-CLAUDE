# CREATURES (artist B, brief 138), 2026-12-16 17:56 UTC, Opus 5.5

Regenerate: `python3 make.py` (needs ../world built first for the scene preview). `pxkit.py` holds the shared helpers: hard masks, stepped ramps, a mini sculpt (the Lantern Maw method, reduced), RotSprite, previews. All sheets are 1 art px = 1 PNG px, transparent, frames in a row. `manifest.json` gives every piece a name plus `col` (the start cell when several pieces share a row).

## What each piece is for
| name | tier / beat | notes |
|---|---|---|
| fish_{normal,gold,red}_swim, fry_*_swim | omen shoals (gold = LEGENDARY, red = MYTHICAL) | 12x12 cells, the fish faces RIGHT (flip for left). Mix fry (far) and sardines (near). The red fish have glowing pink eyes. |
| fish_*_leap | fish jumping out of the stream | 3 poses: rising, level, diving (RotSprite of the real fish). Pick the pose by the arc slope. |
| sparkle_gold / sparkle_red | glints riding the shoal | 4 frames; play 0-1-2-3-2-1-0 |
| whale_{normal,gold,red}_swim / _blow | the WHALE premium (3-4 whales instead of the shoal) | 88x44 humpbacks (white fins, pleats, hump). The blow frame has a V spout. **Clip them to the sea band (y > 156)**: they are as tall as the sea band, so let them surface, not float. |
| kraken_eye (THE PICK) | MYTHICAL: the kraken answers | 224x144, 6 frames: 0 closed, 1 the crack (a burning seam), 2 opening, 3 OPEN, 4 GLINT (the pupil slams thin + a star flare), 5 closing. The eye looks out through a TEAR in the water wall: the water flows around it (animated per frame), foam pours over the brow, and the border melts into the wall palette. Place the iris at about (440,118) inside world/blood_wall frame 2, BEHIND deck-ship (the enemy rigging in front of it gives the scale, as the Maw does). |
| kraken_eye_varB / _varC | alternatives | B = concentric "target" iris (hypnotic, flatter); C = ember veins (noisy at 2x). I pick **A** (radial fibres glowing toward the slit). |
| kraken_arm_left / _right | MYTHICAL framing arms | 136x320, poses rise / tall / coil. The right arm is lit natively (the moon rim stays upper-left): do not flip the left arm. Roots go below the screen: anchors at about (28,380) and (612,380). |
| kraken_shadow | the shadow under the red shoal (before the sky turns) | 360x96, 4 frames, swims LEFT mantle-first; 2 hard alpha steps. Draw it under the fish, on the open sea (blood_sky's sea band), not over the risen wall (it vanishes there). |

Palettes: MYTHICAL skin = plum-black shadows to moon-lit rose; the iris uses #FF2E63 as its core. The wall palette `WALL` must match world/make.py `WALL` (kept identical).

## What is weak (honest)
- The eye's skin away from the socket is dark and fairly plain; the Lantern Maw has richer texture. The open and glint frames carry it; the closed frame is the weakest frame.
- The arms read well but are smooth tubes; the suckers are a regular row (beads). Good enough as framing at the screen edges, not for a close-up.
- The whales are big against the thin dusk sea band (44 px): they work surfacing, partly hidden by the rail; a directors' clip is required.
- The shadow is subtle by design; on a bright sea band it reads, on dark water it is invisible.
- The gold shoal at high density reads as coin litter; 30-40 fish across 300 px is the sweet spot (see preview-scene.png, panel 1).

Previews: preview.png (every sheet at 3x), preview-scene.png (3 beats at 2x: gold omen on the dusk deck, red omen with the shadow, the full MYTHICAL with eye + arms).
