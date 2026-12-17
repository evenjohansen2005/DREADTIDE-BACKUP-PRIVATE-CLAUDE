# Icons 044 / FINAL set (2026-12-14, toy-maker)

Open: http://127.0.0.1:8765/fxkit/pages/lab/icons/final/index.html (frame switcher 1 PLAQUE / 2 NAVY TILE / 3 KEYLINE; live buttons: press = pressed, double-click = disabled, SOUND and AUTO toggle; the four skill states with a live 8 s cooldown on click; the deck preview at 844 x 390; the sheet; the size test).
Rebuild: `node docs/redesign/v3/fxkit/pages/lab/icons/final/make.js` (from the project root, preview server on :8765; `--scene` re-grabs the deck). Click test: `node .../final/check.js <outdir>`.

Files: `icons.js` (all drawings + rasteriser, works in node), `frames.js` (three frames, button and skill states), `page.js`, `index.html`, `make.js`, `check.js`,
`sheet.png` (every icon in every frame, x4, labelled below, + skill states per frame + rarity marks), `tiny.png` (numbered, no names, 24/32/44 px icon per frame on deck colours),
`key.txt` (number -> meaning), `on_deck.png` (3 frames at 844 x 390, then 3 at 1600 x 900), `deck_scene.png` (the scene under it, see below).

## What it is
- Base: the CHUNKY drawings of `../chunky/` (copied code, same rasteriser: 3-tone toy pieces, top-left light, ink outline, one glint). Everything is drawn natively at 24/32/44, no scaling.
- JEWEL rim light (from emblem B) on coin, pearl, gem, bounty a and c, the three elite takes, boss, new and six rarity pips: a pale rim on the bottom-right edge, a one-pixel half-see-through glow ring outside the outline, and a 4-point sparkle.
- Three FRAMES, same geometry: pad = N/6, box = N + 2 pad, lip = N/12 (24 px icon -> 32 x 34 art px button = 64 x 68 CSS on a phone at 2x).
  1. PLAQUE: dark oak plaque, grain, brass L-corners with rivets, dark lip. 2. TILE: the nav bar's plate (line #05070F, gold trim #FFC440, face #131C40), rounded, lip. 3. KEYLINE: no frame, a 2-4 px white keyline cut round the icon's own silhouette and a hard shadow under it (it shrinks to 1 px when pressed).
  States: idle / pressed (drops by the lip, darker) / disabled (grey frame, grey icon). Skills: READY (idle), COOLING (grey icon, dark clockwise wedge, big seconds), LOCKED (slate silhouette + padlock), TAP NOW (gold face or gold keyline, corner sparks, hand, TAP in 2x pixel letters).
- Redrawn, three takes each (a/b/c = drawing order, NOT a rank): ship's wheel, crew, collection, ship upgrades, sound, restart, Sea King horn, auto, bounty, luck, elite. Numbers 1-32 = the set with take a; 33-54 = takes b and c (see key.txt). Luck has no green (COMMON 17): dice, shooting star, gold horseshoe.
- on_deck: the openings toy (O3, 26 s, the shared fight) is loaded with its own HUD switched off (make.js rewrites one line of toy.js in the request, the file is untouched) and saved as its 422 x 195 art pixels. Phone = that frame at 2x. 1600 x 900 = 400 x 225 at 4x: the middle 400 columns plus 30 repeated plank rows (a made-up extension of the deck, not the toy's real wide view).
  HUD: nav strip left (wheel, hero pressed, crew, book, ship, shop), auto, skill bar right (fist ready, sword cooling, fruit TAP, ultimate locked), horn above it, sound + settings top-left (18 px icons = 48 CSS), counters top-right (unframed, jewel rim).

## Weakest first (my view, not judged)
1. SHIP'S WHEEL c (on its post): at 24 px the knobs on a stalk read as a flower.
2. KEYLINE frame: the white keyline fills the hole of every ring shape (restart a/b, wheels, horseshoe) and at 24 px eats a third of the button; the pressed state is only a 2 px drop.
3. BOUNTY b (price tag) is a pale blob at 24; BOUNTY c's coin stack reads as pancakes under a black hat.
4. ELITE b (violet flame round a star) reads as a ghost with a face.
5. AUTO a (wind-up key) may read as "key / unlock"; AUTO b's glove is a white ball at 24.
6. SEA KING HORN a/b: the monster is clear at 44, small at 24 (a = a green head with a red mouth; b = a yellow eye in the bell). PLAQUE: wooden icons (wheel, barrel, board, ship) sit on wood; I darkened the oak but contrast is lower than on the navy tile.
7. Jewel glow ring is half see-through (alpha 150): on the bright tap-gold plate it nearly vanishes.

## Rules check
- Pixel: whole pixels at every size, top-left light, ink outline 1 px (2 px at 44), one glint; jewel icons add the rim + sparkle. Colour code: violet = elite, red = boss, no green luck (ivory dice, gold star, gold horseshoe: the brief asked for gold). Gold still appears as material (hilts, hubs, brass, coins); not audited icon by icon against COMMON 17.
- Page errors 0 (make.js and check.js, frame switch, press, double-click, cooldown click, at 844 x 390 and 1300 x 900).
- Hard to port (COMMON 12): nothing at runtime if each state is a pre-made image. The cooldown wedge is per-pixel here (use a radial frame strip); the keyline and shadow are computed from the icon (bake them); the glow ring is 60 % alpha (bake into the sprite).

## Not checked
No fresh judges (the brief's re-test of the changed icons is the conductor's), no look-alike or squint numbers for the new takes, no colour-blind check, no real phone, sound not relevant. Takes were looked at enlarged by me only.
