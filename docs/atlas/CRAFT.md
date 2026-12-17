# CRAFT ATLAS: pixel art, animation, VFX, UI, production (index). Started 2026-12-16 15:05 UTC by Opus 5.5.
Binding rules live in `docs/briefs/ART-DIRECTION.md` (0-24 + R0-R26) and `docs/REVEAL-BIBLE.md`; this file indexes the KNOWLEDGE behind them.

## Sources
- `docs/reports/Pixel art and 2D production craft.md` (2026-12-16; ~19 code-checkable rules; evidence table). Notes: `research_notes/Pixel art and 2D production craft/` (fundamentals, characters/props, environments/light, animation/VFX, UI/typography, pipelines).
- `docs/reports/Brain science and cinema for reveals.md` sections on game feel and anime timing (Celeste freeze/shake/squash numbers, Smash hitlag formula, Kanada timing, impact frames, flash limits).
- In-house: ANIMATION-BIBLE.md, LESSONS 19/54/139-140/172, the visual sweep (`atlas/sweeps/visuals.md` + sheets), tools/pixelgrid.py, tools/pixlint.py (E5), tools/cvd_check.py.

## Strongest craft knowledge (practitioner consensus unless marked)
- ONE PIXEL SIZE PER FRAME; whole-pixel positions and integer scales; no outer anti-aliasing or dither on moving figures; outlines a dark hue-shifted shade, not #000 (ours: #0A1226 figures, #0A0503/#130A0B chests).
- Lines: 1 px, touching only diagonally, slopes from equal runs (1:1, 1:2, 1:3), curve runs shrinking steadily (5,2,2,1,1 smooth; 5,2,1,2,1 lumpy).
- Ramps: ~9 swatches, hue shifting ~+20 deg per step toward light, saturation peaking mid-ramp; each asset takes a 3-4 step slice of a master ramp.
- Shade from ONE light direction; pillow shading (light growing toward the centre in every direction) is the classic mistake (pixlint measures it; a tube's centre highlight is a false alarm).
- Depth comes from COLOUR before parallax: each layer back is less saturated, lower contrast, closer to the sky's hue; 3-5 layers; parallax speeds in whole pixels.
- Mood in swappable palette tables (Ferrari's colour cycling; Dead Cells' late gradient maps): one drawing, many places and times of day.
- The brightest pixel on screen belongs to the story light (the Lantern Maw lesson, confirmed by Celeste's light pools).
- Animation: 4-8 frames per cycle (6 usual); fewer frames = longer holds; one smear per strike; even ONE frame of anticipation helps (Skullgirls); enemies need more anticipation than players. Big creatures = part rigs with frame swaps on key parts, redrawn at set angles, never rotated bitmaps.
- VFX: flash 1-2 frames -> big shape -> holes -> scatter and fade; solid pixels with on/off alpha; test on light and dark backgrounds.
- UI: body text >= ~9 art px (18 screen px) with a 1-art-px outline over art (Xbox XAG 101 scaled); 3 type sizes + an equal-width number face; neutral chrome with one accent so rarity colours keep their meaning; icons judged by silhouette first.
- Production: a numeric style guide + a line-up sheet (new asset beside approved ones on several backgrounds) + generators that randomise INSIDE hand-made templates (Wesnoth bible; pixel-spaceship masks; Dead Cells 3D-to-pixel for animation economy, at the cost of flicker).

## Weak or missing (research gaps)
Materials (wood, rope, cloth, scales), storms/lightning/fire/splash pixel recipes, measured colour shifts per layer, how often generators produce rejects, anything measured with 9-17 year olds. Next step for gaps: frame-by-frame study of a few praised pixel games' VFX (GIF tutorials that text tools cannot read).
