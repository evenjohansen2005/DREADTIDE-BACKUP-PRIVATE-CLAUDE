# Icons lab: emblem (brief 041). Builder seat: toy-maker.
Open: http://127.0.0.1:8765/fxkit/pages/lab/icons/emblem/index.html (switch A / B at the top; every button is live, sound and auto toggle, skill slots animate).
Rebuild every picture + check 0 page errors: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/lab/icons/emblem/make.js` (last run: errors []).

Files: `icons.js` (all icons, both renderers), `page.js` (page + every test picture), `make.js` (saves the PNGs),
`sheet_A.png`, `sheet_B.png` (88 px, labelled below, alternates at the bottom), `tiny.png` (both sets at 24/32/44, numbered, NO names; number = list order in sheet),
`squint.png`, `sizes_A.png` / `sizes_B.png` (test 1: sky, deck wood, dark nav bar), `buttons_A.png` / `buttons_B.png` (test 4: idle / pressed / disabled),
`skillstates.png` (ready / cooling / locked / tap now, A top, B bottom), `shot_page_B.png`, `shot_phone_844x390.png`.

The list counts 30, not 28: the brief's own groups add up to 4 + 12 + 5 + 5 + 4 = 30. All 30 are drawn in both sets.

## How it is built (shared)
Every icon is one function over a tiny raster API in 0..100 units (circle, ellipse, rounded rect, polygon, thick line, ring, arc, star, arrow head; part 0 erases).
It is rasterised NATIVELY at each art grid (12, 16, 22 px), 4 x 4 samples a pixel, and shown at x2 = 24 / 32 / 44 css px. One pixel scale (2) for every size;
no picture is ever scaled to a non-whole size. A few icons draw a simpler shape when the grid is 12 (`g.N <= 12`).
Light from the top-left everywhere. Port to Roblox: export each icon at 12/16/22 (x2) as sprite-sheet frames (3 sheets, all small); nothing here needs runtime tinting
except the disabled grey, which should be pre-made frames. The cooling pie is per-pixel (hard to port): use 8 to 12 pre-made wedge frames or a rotating half-mask.

## A = EMBLEM
Construction: a rounded tile in the button family's colour (teal skills, blue navigation, green actions, amber currencies, red marks), ink outline,
1 px light rim top-left, dark rim bottom-right; the icon is ONE cream silhouette inside it, details are cut out (negative space), and a 1 px tile-dark drop shadow.
Tones: cream + 3 tile tones + ink. Reads by shape and by family colour.
Weak, in my eyes: crew at 24 (three heads become an "m"), Sea King horn (reads as a telescope or trumpet), roll (barrel) (a pill/drum without wood),
fist at 24 (still a "U" block), shop at 24 (just stripes), settings vs ship's wheel at 24 (both round spiky things; the wheel has no hole).
Also: on a button plate the tile is a frame inside a frame; in the game the tile itself should BE the button.

## B = JEWEL
Construction: no tile. The object is split into coloured parts; each part is shaded BY RULE from its own shape: top/left edge = rim light, bottom/right edge = shadow,
inside = two facets split on the diagonal, deeper than 2 px = one tone brighter (inner glow), one white glint at the top-left of each part,
and the outline is each part's own darkest hue (not black). 5 tones a hue + outline.
Weak, in my eyes: everything at 24 is small (the object has no tile to fill the square), crew at 24 (three coloured blobs), auto (thin cyan rings vanish on the sky),
fishing (the line is 1 px), sound vs back at 24 (both cream left-pointing shapes), the loot sack (dull brown, not candy).

## Redrawn after inspecting the sheets enlarged (the worst five, both sets)
1. ultimate: an 8-ray burst + hole was the same blob as the ship's wheel and the gear (measured 0.97 alike). Now a bolt (A: huge bolt + sparks; B: bolt over a 7-ray burst).
2. open the haul: an open chest read as a burger, then as a plant pot in A. Main is now a tied loot sack (+ glint); the chest is an alternate.
3. crew: three overlapping busts were one blob at 24. Now three heads in a row, middle one higher, bodies split by gaps.
4. premium gem: three crystal shards read as buildings/pencils. Now one cut gem (table, crown, point), one girdle cut in A; not a hexagon or any platform logo shape.
5. fighting style (A): the wrist block made it a monitor on a stand. Now a knuckle fist with no wrist.
Also: bounty and elite get bigger inner shapes at 24; B "new" drops the bubble at 24 (a bare red "!"); fruit lost its full spiral (read as a target).

## Test 3, the most alike pairs (Pearson of blurred 16-grid renders; A = cream glyph only; crude: every centred round shape scores high)
A: sound/back 0.90, settings/luck 0.90, book/ship upgrades 0.90, gem/elite 0.90, book/settings 0.89, sound/auto 0.89, wheel/coin 0.89.
B: gem/elite 0.97, fist/boss 0.96, roll/coin 0.94, roll/luck 0.94, settings/coin 0.93, fist/ultimate 0.93, sound/back 0.93.
By eye on tiny.png and squint.png the real risks are: wheel vs settings (both sets), sound vs back at 24 (B), restart vs "auto: loop + play" (alternate only).

## Not checked
Real judges naming unlabelled icons (the conductor's test). A real phone. Colour-blind reading of A's family colours (teal vs green tiles are close for red-green colour blindness).
