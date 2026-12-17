# WORLD (artist B, brief 138), 2026-12-16 17:56 UTC, Opus 5.5

Regenerate: `python3 make.py` (everything, about 30 s; also writes manifest.json, preview.png, preview-scene.png) or `python3 make.py maelstrom|golden|blood|woodblock` for one set (no manifest then). Uses ../creatures/pxkit.py and the deck layers in ../../chest/. All layers are 640x360 at 1 art px (show at 2x). Every pixel is computed natively (no upscaled or resampled pixels except the RotSprite tilt); both scene previews pass tools/pixelgrid.py at 100%.

## THE MAELSTROM SEEN FROM ABOVE (CALAMITY, the peak)
- Stack: `maelstrom_base` (calm navy sea), then `maelstrom_ring3` (outer) .. `maelstrom_ring0` (the funnel/eye). Each ring is a **seamless 12-frame loop** (1/4 turn; checked: frame 12 equals frame 0 pixel for pixel), so rings can spin at different fps: suggested 4 / 6 / 10 / 16 (inner fastest). Ring seams are hidden by foam churn.
- The light: one story light, the eye glowing from below (everything brightens toward the centre); one focal glow, the chest as a bright star point in the eye.
- `maelstrom_ship` = our ship from straight above (13 px + wake, 8 headings). `maelstrom_still` = the whole shot composed, with the ship at (92,300) and a long wake curving along the current to lead the eye.
- The fall-in: `maelstrom_fall1/2/3` = the same field at 2x, 4x, 8x, each natively redrawn with MORE detail (lanes scale with the zoom), 8-frame loops. Cut between them under a foam wipe. Stage 3 = the throat lit teal by the chest's light around a black abyss with a pouring rim: **the chest stands on (320,184)** over the black (56 px across) for maximum contrast.
- Colours: only navy / teal / foam (#0B1026, #19D3C5, #E8FFF9 + their steps).

## GOLDEN HOUR (LEGENDARY)
`golden_sky` (replaces deck-sky: gold bands, cumulus lit from the top-left sun, a glitter path on the sea), `golden_rays` (3-frame overlay, flat cream at 2 fixed alphas: light in the air, drawn over everything), `golden_deck` (the deck layers glazed gold with sun-facing rims).

## BLOOD NIGHT (MYTHICAL)
- `blood_sky` (replaces deck-sky), `blood_clouds_left/right` (slide in from the sides), `blood_moon_48/72/104` (natively drawn sizes: grow by swapping under a flash; centre (236,58), in the open sky between our sail and the enemy mast, matching the upper-left moonlight on the eye and arms).
- `blood_wall` 3 heights (it towers behind the enemy ship where the eye goes; low over the moon), `blood_wall_high_loop` (4-frame heave), `blood_lightning` (3 forks).
- `blood_deck` = deck layers re-lit (wine ramp + red rim). The pre-drawn 6-degree tilt: `blood_sky_tilt`, `blood_wall_tilt`, `blood_deck_tilt` (pivot 320,260, RotSprite, the floor extended so no corner opens). Swap all three under the impact frame. Sprites (captain, chest, crew) can stay level.

## WOODBLOCK (optional MYTHICAL style switch, for the owner to pick)
`woodblock_world` (3 frames: red sky with a black top band, a bone moon barred with black, rain lines, wave-scale sea, two claw waves framing the ship) + `woodblock_deck` (the deck recut in black / blood red / bone with hard black lines from the original art's edges). Exactly 3 colours.

## What is weak (honest)
- The maelstrom can read as a GALAXY in a still (spiral + sparks on navy). In motion the foam crests and wake sell it as water. If he says "space", add whitecap texture and remove half the sparks (`on = (hsp < 0.22)` in mael_field).
- Woodblock claw waves are the weakest drawing: the curl is a simple hook, not a true Hokusai claw.
- The blood deck is very dark and flat (by design so the chest and the eye own the light), but the deck itself has little to look at.
- preview.png shows the full-frame layers at 1x (3x would be 1920x1080 each); the sprites (moons, bolts, ship) are at 3x, and preview-scene.png shows the layers in use at 2x.
