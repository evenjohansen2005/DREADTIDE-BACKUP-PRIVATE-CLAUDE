# Icons 041 / chunky (2026-12-14)

Files: `index.html` (switch A/B, live buttons, skill slots with a live 8 s cooldown, sheet, size test, squint, look-alike list), `icons.js` (all icons plus the rasteriser, also works in node), `page.js`, `make.js` (`node make.js` writes every PNG and prints page errors, tone counts and look-alikes).
PNGs: `sheet_A.png`, `sheet_B.png` (labelled, x4), `tiny.png` (numbered, no names), `squint.png`, `buttons_A.png` / `buttons_B.png` (each icon idle / pressed / disabled), `phone.png` (844 x 390). Page errors: 0.

30 icons, not 28: SOUND OFF and AUTO OFF are their own cells. tiny.png key: 1 fist, 2 sword, 3 fruit, 4 ultimate, 5 wheel, 6 hero, 7 crew, 8 book, 9 ship upgrades, 10 bounty board, 11 shop, 12 fishing, 13 settings, 14 sound on, 15 sound off, 16 back, 17 restart, 18 roll barrel, 19 open haul, 20 Sea King horn, 21 auto on, 22 auto off, 23 claim, 24 coin, 25 pearl, 26 gem, 27 bounty, 28 luck, 29 elite, 30 boss, 31 new, 32 locked.

## How it is built (both directions)
Each icon is written once as shapes in a 24-unit frame (circles, rounded boxes, polygons, thick lines). The two directions are two different material systems that turn those shapes into whole pixels. Because the shapes are rasterised at the target size, the 24, 32 and 44 px tests are drawn at 1 art px = 1 screen px. Nothing is scaled, and the outline and border get thicker at 44.

**A CHUNKY:** each part is a fat toy piece with a 3-tone ramp lit from the top-left (light row on top, shade on the bottom and right), a dark line wherever one piece sits on another, a 1 px dark outline round the whole (2 px at 44) and ONE white glint.
**B STICKER:** the same idea, flattened to TWO flat tones with no inner lines, shrunk to 82%, then die-cut: a 2 px white border and a hard dark shadow 1 px right and 2 px down. Where the A shape was too fussy for a flat sticker, the icon has its own B drawing (hero, ship, pearl, boss, crew, luck, horn, crossed blades, net, boat).

Skill states (one icon): READY = gold top rim; COOLING = grey icon, a dark clockwise wedge for the time left, seconds in a 3x5 pixel font; LOCKED = flat slate silhouette plus a small padlock (the LOCKED icon drawn at 14 px); TAP NOW = gold plate, blinking corner sparks, a white pointing hand and the word TAP above.
Buttons: a 32 x 32 art plate. Idle has a 3 px lip, pressed drops 2 px with a darker face, disabled is a grey plate with the icon in grey.

## Redrawn after inspection (the worst five, enlarged)
A ultimate (a busy double star, now one fat burst with a bigger bolt), A horseshoe (the arc angles were wrong and it read as an H), A auto off (white A plus slash was a mess, now a dark A and a thicker slash), Sea King horn A and B (read as a banana; now a fat cone with a tilted bell and three sound strokes), B crew / boat of three / crossed blades (characters vanished in two tones; now dedicated drawings, and the alt-override hook was fixed so they apply).

## Icons I think fail or are weak (not judged by anyone yet)
- A: **Sea King horn** (still reads as a megaphone or cone), **crew** (busy at 24 px), **auto on** (a loop with an A; meaning not obvious), **bounty** (a paper with a skull, close to bounty board and book), **ultimate** (a burst with a bolt could be "power" or "electric"), **net of loot** (alt, a tangle).
- B: **crew** (the faces read as a pig at 24 px), **horn**, **luck** clover (a green blob at 24), **auto on**, **fist** (a round blob; close to coin in the look-alike metric, 0.91), **shop** (the awning stripes are lost).
- Look-alike metric (blurred grey 24 px, correlation; a crude hint, not a judge). Closest pairs in A: ultimate~coin 0.82, wheel~new 0.80, roll~new 0.74. In B: sound~back 0.93, auto~coin 0.92, fist~coin 0.91. B scores higher everywhere because every sticker has the same white rim, so a round sticker looks like any other round sticker when blurred.
- Squint: in A, wheel and settings are both round and toothed, and roll, haul and shop are all boxy brown. In B, most icons become white blobs. B's silhouette is the die-cut, so the inner shape carries less.

## Rules check
- Tones: B = 2 tones + white border + shadow on every icon (3 to 5 colours counted). A breaks a strict "2 to 4 tones per icon": it is 3 tones PER MATERIAL plus the glint, 5 to 17 colours per icon (shop 17, crew 16). Read as 2 to 4 tones per part, it passes. If the rule means per icon, A needs fewer materials.
- Colour code: LUCK is a green clover, but COMMON 17 says luck has no colour of its own. Elite is violet and boss is red, as the code says. No gold on BACK or RESTART (cream). The gem is an aqua crystal (not a hexagon, not green).
- Hard to port to Roblox: nothing at runtime. Every state could be a pre-made frame (the grey and slate copies are a second image each). The cooldown wedge is per-pixel drawing; in Roblox use a radial frame strip or a rotating half-mask.

## Not checked
No fresh judges, no real phone (only the 844 x 390 screenshot), not inside the real nav bar or deck page (flat colour swatches of those scenes only), no colour-blind check, and only the four skill icons get the four states on the live page.
