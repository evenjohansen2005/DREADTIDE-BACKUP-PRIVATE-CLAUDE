# REDRAW SAMPLE (brief 072), round 1, 2026-12-15

Page: `fxkit/pages/fight/lab/redraw/index.html` (http://127.0.0.1:8765/fxkit/pages/fight/lab/redraw/index.html), 1280x720, no scroll.
Files: `index.html`, `redraw.js`, `shoot.js`, `NOTES.md`; pictures `sheet.png`, `silhouettes.png`, `zoom-captain.png`, `zoom-brawler.png`, `strip-attack.png`; numbers `stats.json`.
Repeat: from `/home/user/Ny mappe`, `node docs/redesign/v3/fxkit/pages/fight/lab/redraw/shoot.js` (server on 8765, root `docs/redesign/v3`). Shots freeze every figure on idle frame 0.

## How the figures are drawn (redraw.js)
- Art grid 128x88 per frame, feet at y 82, body x 56, drawn facing right (brawlers are mirrored at draw time). Shown at 2 screen px per art px.
- A figure is a list of parts (legs, torso, coat, head, hair, hat, scarf, arms, weapon, slash arc). A part is filled shapes (ellipse, polygon, tapered capsule) with ONE outline ring (#1a1020) round it, so the outer outline is always closed and overlapping parts get a dark line between them.
- Shade: one shade colour per material, a lower-left crescent 1-2 px (light from the upper right). No dithering.
- Cleanup: any pixel with no same-coloured 4-neighbour takes its commonest neighbour colour (3 passes). Eyes and mouth are stamped after it and kept (the eye highlight is the one deliberate single pixel).
- Skeleton: hip, neck, head, two-bone arms (angles), knees from a fixed leg length. Poses are tables of angles/offsets: idle 4 (breath 1 px, scarf/bandana tail wave), attack 6 (wind 2 with the weapon behind the body, strike 2 with a crescent arc, recover 2), hurt 2 (lean back, squeezed eyes, open mouth).
- Palettes (9 colours each, outline included): captain `#1a1020 #fff4e0 #9aa6b8 #34c4b0 #1c6a6a #ff9a2e #c45a32 #f6c09a #f4c84a`; brawler `#1a1020 #c9cfd4 #4e5f80 #323c58 #74846a #9c3c36 #62262a #c49a80 #8a6a58`. Shared shades: rust shades both hair and skin; deep teal is both the scarf shade and the coat/trousers.
- Backdrop: stepped dusk sky `#2a1e44 #3e2652 #5e3062 #8a4468 #b0606c #c87a6a`, far line `#4a3058`, hull `#3a2220`/`#2a1818`, deck `#8e5e38` with `#86562f` planks, sampled from `slice2/r2-rest.png`.
- OLD column: `PEOPLE.avatar()` and `PEOPLE.enemy('m1_brawler')` (after `M1CAST.install()`), `size: 'stage'`, scale 2, anims idle / attack / hit, read-only as in the clarity sheet.

## Layout
Row 1 (y 0-156, feet 150): captains; row 2 (y 156-288, feet 280): brawlers; columns at x 160 / 480 / 800 / 1120. Line-up strips y 288 / 432 / 576 (144 high, feet at top+139): captain x 388 facing right, brawlers x 772 / 862 / 952 facing left; bars 66x8 green / 56x8 red, 12 px over the head (clamped 4 px under the strip top).
Click a figure: attack then hurt then idle. SILHOUETTES button: every figure flat black.

## Numbers (stats.json)
Errors 0 page / 0 console / 0 failed requests / 0 PEOPLE. Click test on V2 captain saw attack -> hurt -> idle.
| figure | colours | height art (screen) | head share |
| captain V1 | 9 | 64 (128) | 42 % |
| captain V2 | 9 | 67 (134) | 33 % |
| captain V3 | 9 | 64 (128) | 36 % |
| brawler V1 | 9 | 58 (116) | 41 % |
| brawler V2 | 9 | 54 (108) | 27 % |
| brawler V3 | 9 | 59 (118) | 28 % |
| old captain / brawler | 37 / 23 | 58 (116) / 55 (110) | |
Heights include the outline. Stray single pixels left (all 12 frames): 0 everywhere except brawler V2 (8). Open-outline pixels: 0.

## Did not come out right
1. Captain V3: the cutlass on the shoulder lies inside the body outline, so the black silhouette does NOT read "captain with a sword" (only the hat and coat tails read).
2. Captain V2 is 67 art px (aim about 62; the spikes add height); V1 and V3 64.
3. Brute V2: 54 px (aim about 58), arms thick but not "huge" next to the body; back arm hidden behind the hump; 8 stray pixels left in its frames.
4. Hurt eyes (3 px chevrons) read as dots at 2x.
5. Wind-up frames put the blade behind the body, so in V1 wind 1 the blade is mostly hidden.
6. Captain V3 hat is a low tricorn shape in side view; at 2x it reads more as a cap with two points.
