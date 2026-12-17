# NOTES: the rarity SECOND CUE (brief 115; Opus 5.5 helper, 2026-12-16 15:09 UTC)

Goal: a SHAPE per rarity tier, so the ladder reads without colour (colour-blind players; ART-DIRECTION R3; Game Accessibility Guidelines / XAG 103: no essential information by colour alone). The rarity hues are unchanged.

## Files
- `rarity.js`: `window.RARITY = { tiers, colors, variants, grid(tier, variant, size), badge(ctx, tier, x, y, scale, opts) }`; opts `{ variant: 'A'|'B'|'C', size: 16|24, silhouette, fill }`. Shapes are defined once in a unit square and sampled at pixel centres, so 16 and 24 share a design. Pipeline: body mask -> flat base colour -> top-left highlight rim / bottom-right shade rim -> details -> orphan clean-up -> 1-art-px outline ring outside the body (8-neighbour), very dark and hue-shifted per tier (never #000).
- `rarity-sheet.html`: the contact sheet (rows A/B/C at 24, the same as silhouettes on parchment, then A/B/C at 16; shown at 2x). `window.SHEET = { ready, canvas, badges() }`.
- `rarity-sheet.png` (normal), `rarity-cvd.png` (2x2: normal, protanopia, deuteranopia, tritanopia; Machado 2009 severity 1.0, matrices from `tools/cvd_check.py`, applied in linear light to the sheet PNG's pixels).
- `rarity-badge-<variant><tier>-<size>.png`: 42 badges at art resolution, transparent background (tier 0 = COMMON ... 6 = CALAMITY).
- Scripts (outside the project, in the session scratchpad): `export.js` (Playwright: page errors, writes the PNGs), `measure.py` (silhouettes, CIEDE2000, CVD sheet), `sil.js` (a quick silhouette check in node, no browser). To repeat without them: open the sheet, save `SHEET.canvas` and `SHEET.badges()`, then apply the formulas below.

## The three systems
- A GEM CUT: round -> square -> diamond -> flat hexagon -> 5-point star -> crown -> wave-spiral (a whirl with a breaking curl bitten out of its rim).
- B SEA OBJECTS: pebble -> scallop shell -> pearl in an open clam -> compass rose -> sun (8 rays) -> anchor with a crown stock -> maelstrom eye (whirl with three flung hooks).
- C FRAME: plain plate -> notched (cross) plate -> riveted (four corner rivets) -> winged -> crowned shield -> spiked coral plate -> breaking wave.
  Changed from the brief's example: MYTHICAL is a SPIKED CORAL plate, not "flaming" (THEME LAW rule 13 and his entry 161: no fire at sea).
- Size grows with rank in every system (ART-DIRECTION rule 8: scale is a reward); CALAMITY is always the biggest and always navy body + teal light + foam edge.

## Measured (2026-12-16 15:08 UTC)
Silhouette difference = |A xor B| / |A or B| of the binary silhouettes (outline included), every pair of the 7 tiers (want >= 25%). Colour = CIEDE2000 between the MEAN colour of each badge (mean in linear light over all opaque pixels, outline included) after simulation; the minimum over the 21 pairs.

| variant | min silhouette diff 24 / 16 | min dE normal | protan | deutan | tritan (24 px) |
|---|---|---|---|---|---|
| A gem | 27% (EPIC-MYTH) / 26% | 18.4 | 2.0 (UNC-LEG) | 3.8 (RARE-EPIC) | 5.5 (RARE-CAL) |
| B sea | 27% (LEG-CAL) / 27% | 15.4 | 1.2 (RARE-EPIC) | 2.7 (RARE-EPIC) | 6.1 (UNC-CAL) |
| C frame | 28% (RARE-CAL) / 25% | 16.1 | 4.4 (UNC-LEG) | 4.8 (RARE-EPIC) | 7.7 (RARE-CAL) |

(XOR over all 24x24 px instead of the union: min 12% / 14% / 16%.) The colour minima stay small by design: the hues are fixed, so the colour-blind pairs collide; the shapes carry the tier.
pixlint (`--bg '#ff00ff'` so the transparent background is the background; `auto` picks the outline colour on badges that touch the border): outline dark 100% on all 42, orphans max 0.0% at 24 / 1.0% at 16, 4-5 colours each, no pure black. PILLOW? flagged on every LEGENDARY badge and A COMMON 16 (yellow base and highlight are close in luma, so the edge-rim light reads as pillow to the tool); not fixed.

## Not checked
Beside the captain on chest/stage.html; tools/pixelgrid.py on a 2x screen capture; strokes under 3 art px were checked by design numbers (narrowest shape-defining strokes: anchor arms 0.32 u = 3.5 px, maelstrom hooks 0.36 u = 4 px, sun rays 0.3 u = 3.3 px at 24), not by a tool; tips of points and spikes narrow to 1-2 px by nature. No motion, no use in the game.
