# CLARITY SHEET (brief 068), round 1, 2026-12-15

Page: `fxkit/pages/fight/lab/clarity/index.html` (http://127.0.0.1:8765/fxkit/pages/fight/lab/clarity/index.html). Files: `index.html`, `clarity.js`, `shoot.js`, `NOTES.md`; pictures `sheet.png`, `zoom-A..G.png`; numbers `stats.json`.
Repeat: from `/home/user/Ny mappe`, `node docs/redesign/v3/fxkit/pages/fight/lab/clarity/shoot.js` (server on 8765, root `docs/redesign/v3`). The shot freezes the idle at time 0.

## What it reads (read-only)
`pages/shared/state.js`, `pages/shared/people.js` (loads `shared/builder/*`), `fight/lab/swarm/m1-enemies/m1_cast.js` (M1CAST.install, as the slice does). Sprites: `PEOPLE.draw(.., { size: 'stage', anim: 'idle', tick 0..7, flip })` on a 200x150 canvas, feet at (100,130), the same call the dojo engine's `spr()` makes. The deck background is a copy of slice.js `drawBg` + `skyLife` (palette `slicedawn`, time 0, no storm), placed with the slice camera at SIZE 1 (k 3, feet at screen y 480).

## Line-up
Crew `wren` x 215, `sorrel` x 300; captain `PEOPLE.avatar()` x 400; enemies `m1_brawler` x 760, `m1_gunner` x 850 (regular tier of the slice), elite `m1_chief` x 940 (the slice's elite). Enemies flipped (face left). Bars: the slice's bar painter at k 3 sizes (crew 28x5 green, captain 66x10 green, regular 56x10 red, elite 56x14 red on the gold/violet plate), all full.

## Sizes (whole-number scale nearest the brief's target)
Art heights (idle tick 0): wren 56, sorrel 58, captain 58, brawler 55, gunner 57, chief 68. Scale 2 for all (3 would be further from every target). Screen heights: 112, 116, 116, 110, 114, 136. The captain is 116, not 135, and the crew are as tall as he is.
Bands are 200 px, not about 100: a 136 px elite plus its bar does not fit in 100 without overlapping the band above. The page is 1280x1400 and scrolls.

## Treatments (functions on art pixels, clarity.js)
- `outline(a)`: #1a1020 on every empty pixel 4-touching the figure.
- `reduce(frames, 7)`: nearest-colour merge (redmean distance) over all 8 idle frames of the figure until 7 own colours remain, + the outline = 8. The more-used colour survives; the darkest always survives.
- `cleanup(a)`: 2 passes; a pixel with no same-coloured 4-neighbour takes the most common neighbour colour; a pixel between two equal neighbours (L=R or U=D) of another colour takes theirs. Never made empty, outline untouched.
- `contrast(frames)`: areas >= 4 % of pixels; each pushed away in brightness from its main big neighbour by 7.5 % of their brightness difference.
- `team(frames, side, elite)`: accent = most saturated colour holding 1-12 % of the pixels -> #2fd6c3 (ours), #8c3b36 (regulars), #7a3fd0 (elite); other colours: ours x1.10 with red +5 %, blue -7 %; theirs x0.88 with red -7 %, blue +7 %.
- `rim(a, side)`: ours, figure pixels whose right neighbour is outline/empty blend 55 % to #ffc878; theirs, left edge to #8fc8ff.
- F/G background: band desaturated 25 %, darkened 10 %; radial warm ellipse under the captain (78x16, alpha 0.5) and crew (52x11, 0.22).

## Numbers (stats.json)
Errors: 0 page, 0 console, 0 failed requests, 0 PEOPLE errors.
Colours (A -> C): wren 31->8, sorrel 26->8, captain 37->8, brawler 24->8, gunner 31->8, chief 25->8. G: 11-14 (the rim adds blended colours).
Isolated pixels left (tick 0): C 59 / 59 / 101 / 93 / 30 / 112; D 5 / 2 / 15 / 13 / 5 / 11; G 26-70 (rim).
D pixels changed (8 frames): 1192 / 1327 / 2081 / 1873 / 1206 / 2342. Contrast gain of touching big pairs: mostly +5..+30 %, some negative (wren -12.3, sorrel -9.5, captain -7.5, brawler -16.7, gunner -6.5, chief -37.6).
E accents picked: wren #b068ad, sorrel #2f8d88, captain #17a79b (already teal), brawler #73617b, gunner #b0522c, chief #b13e34.

## Did not behave
1. C: no figure reaches 0 speckle (30-112 isolated pixels remain); sorrel's light shirt merged into the pink of her skin/hair family.
2. D: cleanup removed eyes/mouth on sorrel (face blank) and thinned others' faces; the chief's crown detail lost; contrast lowered some pairs (list above), so "+15 %" is not met for every pair.
3. E: brawler's accent pick is a grey-violet (#73617b), not the rust bandana (14.5 % of pixels, above the 12 % cap). First try with no cap (>= 1.5 %) recoloured hair/skin/main cloth (wren skin, sorrel hair, captain hair, chief coral body) to the team colour; the cap was added in this round.
4. G: rim takes colours to 11-14 and adds isolated pixels back (26-70).
5. Band height 200 (brief: about 100); captain 116 px (brief: about 135); elite bar sits 20 px over his head as the others.
