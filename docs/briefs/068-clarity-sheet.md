# Brief 068: CLARITY SHEET = our figures at small size, in six treatments, to pick from
Read first: `docs/LESSONS.md`; this brief; the top 120 lines of `docs/redesign/v3/fxkit/pages/fight/lab/slice/slice.js` and its `index.html` (to see which scripts give the captain, the two crew, and the enemy sprites, and how they are drawn; reuse those scripts read-only by `../` paths).
Project root `/home/user/Ny mappe`. Preview server http://127.0.0.1:8765 (root `docs/redesign/v3`). Playwright installed; run node from the project root. Desk 1280x720 ONLY, no phone.

## Why (owner)
"Our characters, crew, enemies need to be clearer... if we make them smaller, a lot of our details are going to look like tons of colors. Go with some variations to learn and pick from them." And: "make it VERY CLEAR who we are. Im not talking about a big red arrow." Reference for readability at this size: `docs/research/apl/owner-shots/17-boss-wave-15-again.webp` (dark outlines, big heads, few flat colours, strong silhouettes).

## What to build: one page, `fxkit/pages/fight/lab/clarity/index.html` (+ `clarity.js`, `NOTES.md`)
A 1280x720 page with the slice's deck background. Seven horizontal bands stacked (each about 100 px high; the page may scroll or use two columns: your choice, but every figure is drawn at its real game size): band 0 = AS NOW, bands 1-6 = treatments. In each band the same line-up, in idle (breathing), in fight positions: crew at feet x 215 and 300 (about 115 px tall), captain at x 400 (about 135 px tall), then a 280 px empty gap, then three enemies at x 760, 850, 940 (about 130 px; the third is the elite at about 150 px). Use whole-number sprite scales nearest these sizes. A big label left of each band (A, B, C...) with its name.
Treatments (each is a function applied to the sprite's pixels on an offscreen canvas, so it would work on any figure):
- A AS NOW: unchanged.
- B OUTLINE: a 1 art-pixel dark outline (#1a1020) around the whole silhouette; inner lines untouched.
- C FEWER COLOURS: outline as B, and each figure's palette reduced to at most 8 colours (merge nearest colours; keep skin, hair, main cloth, one accent, darks), so no dithering or speckle remains.
- D BIG SHAPES: as C, plus remove 1-pixel details (isolated pixels and 1-px stripes take their neighbour's colour), and raise contrast between adjacent big areas (hair vs face, cloth vs skin) by 15%.
- E TEAM COLOURS: as C, plus identity by colour: our three figures get ONE shared accent (teal #2fd6c3 on sash/scarf/trim: recolour each figure's existing accent colour to it) and their palettes warmed and brightened 10%; enemies cooled and darkened 12% with a dull red accent; elite gets a violet accent.
- F STAGE LIGHT: as B, plus a soft warm light on the deck under our side only (an ellipse glow under the captain, faint under crew), a 1-px warm rim light on our figures' right edges and a cool rim on the enemies' left edges; background behind the fight band desaturated 25% and darkened 10% so figures stand off it.
- G ALL IN: C + D + E + F together.
Also draw in every band: a thin green bar over each of ours, red over each of theirs (same as the slice), so the read is judged with bars on.
No arrows, no labels on figures, no "YOU" text.

## Check and pictures
`clarity/shoot.js`: opens the page at 1280x720, 0 page errors / console errors / failed requests, writes `clarity/sheet.png` (the full page) and `clarity/zoom-<A..G>.png` (each band alone, enlarged 2x with nearest-neighbour).
## Report (under 120 words)
Error counts, the scales and real pixel heights used, which treatment functions did not behave on which figure, files written. No opinions on which looks best. One round, then stop.
