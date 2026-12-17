# Reveal kit art A: CREW BUSTS + PANELS (brief 138). Opus 5.5, 2026-12-16 17:50 UTC.

Everything comes from `make.py` (Python 3 + PIL, no image AI). Run `python3 make.py` to rebuild every sheet, `manifest.json`, `preview.png` and `preview-scene.png`; `python3 make.py captain` writes a 3x test sheet to the scratch folder. Every pixel comes from shapes, cel-shade polygons and character grids (eyes, mouths, skull). Each part has a material ramp (-2..+2, hue shifted) and the game's outline navy #0a1226 (the silhouette plus the lines where a part sits on top of another). The lights are a second render pass on the same pixels, so gold and red versions always match the plain one.

## Files
- `busts_captain.png`, `busts_brakka.png`, `busts_tide.png`, `busts_wren.png`: frame 96x112, anchor [48,112] (bottom centre). Rows:
  0. grin, wow, tears, terror, det (plain light)
  1. wow_goldlow, tears_goldlow, grin_goldlow (LEGENDARY: GOLD FROM BELOW, the reaction-first tell)
  2. terror_redhigh, det_redhigh (MYTHICAL: RED FROM ABOVE)
  3. wind_redhigh_0..2 (MYTHICAL wind cycle, red, 8 fps loop)
  4. wind_0..2 (the same cycle unlit)
- `busts_captain_var.png`: 3 VARIATIONS of the hardest piece, the captain's LEGENDARY tell (wow, lit from below): A banded (= the sheet's), B a dark face with a hard gold rim and gold in the eyes, C a warm gold flood.
- `panel1.png`, `panel2.png`, `panel3.png`: the comic PANELS for 1-, 2- and 3-panel layouts. 6 frames each: calm border, calm speed lines, calm mask, tilted border, tilted speed lines, tilted mask. Draw order: fill (the tier colour), then the speed lines tinted lighter, then the bust (clipped by the mask), then the border on top. Calm = LEGENDARY. Tilted = MYTHICAL: shake it 1-2 px.
- `manifest.json`: names are `<who>_<suffix>` (for example `captain_wow_goldlow`, `brakka_tears`, `tide_terror_redhigh`, `wren_wind_redhigh` as a 3-frame strip) and `panel<n>_<calm|tilt>_<border|speed|mask>`. Load by name, never by row.

## Who is who (identity kept from people.js / data.js)
- CAPTAIN: copper spiky hair swept right (#e2671f ramp), teal eyes, teal scarf, cream shirt, brown strap. TEARS: a fist raised. TERROR: hands gripping the rail.
- BRAKKA: big, bald, brass goggles on the brow, a full red beard and moustache, an olive work shirt with leather braces. TEARS: the wrench thrown up (brainstorm 3, 2,300 ms).
- TIDE (reef singer, sea-born, "her" in the storyboard): pale blue-grey skin, a coral fin-ray crest, fin ears, scale marks, ivory robe with coral trim. TERROR: hides behind the MAST, gripping it (brainstorm 3: "Tide hiding behind the mast").
- WREN (chartkeeper): dark skin, white hair in a high tail, purple eyes, plum coat with a cream collar.

## Which beat uses what
- RARE: `*_grin` (a quick single cut-in, or none: loop 2 says no panels at RARE).
- EPIC: 1 panel, `captain_wow`.
- LEGENDARY: start on `captain_wow_goldlow` BEFORE the chest turns gold (the Spielberg face), then the 3-panel page: `captain_wow_goldlow`, `brakka_tears_goldlow`, `wren_tears_goldlow` / `tide_grin_goldlow` in `panel3_calm` (or panel2 for the captain).
- MYTHICAL: tilted panels, `*_terror_redhigh` and the `*_wind_redhigh` loop; `captain_det_redhigh` when he sets his jaw before CALAMITY.
- The temper / the last seal: `captain_det`.

## Fix round 1 (2026-12-16, after his look at the lit versions)
- RED FROM ABOVE was a dark mask with white eyes (horror). Now the crown, hair, brow ridge, every top edge and a cheekbone row are lit hot red-pink, and the lower face sits in a red-violet shadow that keeps the face's own values, so brows and mouth read.
- GOLD FROM BELOW was brown-gold mush. Now every lower edge (chin, nose, cheeks, brows) gets a bright warm rim, the lower face is lit one tone up, and only the crown falls into a COOL blue-violet shadow, so skin and hair keep their own hues. Wren got the most help.
- Each lit face was checked at 1x: the expression still reads.

## Honest weak spots
- The red-lit versions are now readable rather than spooky; if a director wants MORE drama, darken the panel fill, not the face.
- Wren's gold-lit wow is still the weakest lit face (dark skin under a cool forehead shadow).
- The wind cycle is small motion; add whole-px shake and spray for the full MYTHICAL feel.
- Shirts and coats are simple; the faces got the time.
- My pick of the three LEGENDARY-tell variations: A for the page, B for the black-screen moment before the gold flood, C on the white-gold sunburst. (B and C use their own light passes and were not changed in this round.)
