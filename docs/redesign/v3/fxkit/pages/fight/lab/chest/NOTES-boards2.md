# STORYBOARDS 2 (brief 102, Opus 5.5 helper, 2026-12-15). Stills only. Nothing published, nothing outside boards2.* touched.
Files: `boards2.js` (window.B2), `boards2.html` (tabs CALAMITY / NUMBER / WEAPONS / AURAS / ALL; click a frame = 1280x720), `boards2-calamity.png`, `boards2-number.png`, `boards2-weapons.png`, `boards2-auras.png` (1400 px wide, frames 320x180, 1-line captions; the tier-dress rows are 7 tiles of 180x180 so the 7 tiers sit side by side).
Run: `cd docs/redesign/v3 && python3 -m http.server 8780 --bind 127.0.0.1`, open /fxkit/pages/fight/lab/chest/boards2.html. Export: scratchpad `b102/shoot.js` (Playwright: `B2.sheet(name).toDataURL()`, `B2.render(sec,row,i)`).

## How it is built (style match, ART-DIRECTION rule 0)
Every scene is painted on a 640x360 art canvas and blitted at exactly 2x; words at screen res on top. Chests: `CHESTS.draw` (pixel chests, whole multiples m = 1, 2, 3) and `KRAKENGIFT.drawChest`. Weapons: m4's `M4.raster`; the 4 new weapons are written in m4's primitive language (cap/ell/poly/line/rect) with 7 extra materials added to `M4.MAT` at runtime (b2teal, b2foam, b2glow, b2drift, b2kelp, b2verd, b2abyss), so they get m4's outline + light for free.
THE TIER DRESS = `B2.dressed(def, ang, tier)`: raster -> per-pixel recolour in weapon (u, v) space + aura behind + fx in front. Works on any m4 def (row 4 of the weapons sheet: 7 untouched weapons at CALAMITY).
Sea painters (per pixel, flat tones, no dither): log-spiral maelstrom, twisting water column, wall of water with the moon seen through it, the drowned moon.

## Checks (headless Chromium, port 8780)
- Page errors / console errors / failed requests: 0 / 0 / 0. Sheets render in 0.12-0.6 s each.
- tools/pixelgrid.py (2-px grid unless noted): K1 HIT ruby chest [600,100,724,246] 100% PASS, 52 colours; K2 HIT chest at 3x [590,170,730,296] 100% at grid 2 (39% at grid 6: the crop holds the 2-px wave around it); N3 depth gauge [1004,160,1156,312] 100%, 23 colours; THE DROWNED BELL card at 4x [800,200,1040,420] 100% grid 2, 97% grid 4, 34 colours; the captain (reference) 100%.
- FOCAL (rule 1), p98 luminance chest box vs rest of frame: K1 HIT 237 vs 154; K2 HIT 242 vs 208; K3 HIT 214 vs 154 (after dimming the foam to teal in the HIT frames; before, K1's foam arms were brighter than the chest: 208 vs 247).

## Ranking per section (one honest line per variant: clear at 320x180? at sea? would a player go crazy?)
CALAMITY
1. K1 THE MAELSTROM: clearest; the spiral reads in one glance, the chest riding the column is the one warm thing; pure sea. Crazy at HIT, the HOLD is calmer.
2. K3 THE DROWNED MOON: clear and strange in a good way (the moon under the ship); the ANTICIPATION frame is just a moon, weak alone.
3. K2 THE WALL OF WATER (weakest): reads as a striped teal band, not a towering wave; no curl, the crest teeth are thin; the gem-in-glass HIT is the best single frame of the row.
NUMBER
1. N1 LUCK LOG + IT KEEPS GOING: clear (big number, one colour); the kraken bringing the x25 card is the scream moment. The cards are small at 320 (the event name is 30 px at full size).
2. N2 ODDS CLIMB: instantly understood; the growing size carries it; little world reaction until CALAMITY.
3. N3 DEPTH GAUGE (weakest): the gauge is small beside the number, the chain is thin and the underwater light at 300/2,000 is subtle; the 11,000 frame (cracked glass, chest breaking the surface) is good.
WEAPONS
1. Tier dress on THE LIGHTHOUSE LANCE / WORLD ANCHOR: each tier distinct at a glance; the anchor at CALAMITY is finally alive.
2. 4 new weapons: THE MAELSTROM and LEVIATHAN'S SPINE read as their names; DROWNED BELL is small at hand size; LIGHTHOUSE LANCE's beam move is the best still.
3. Tier dress on small weapons at CALAMITY (weakest): the halo + veins swamp a 30-px cutlass (and the spyglass/coral/axe tiles); the weapon is not the brightest thing there. Signature-move SPINE still reads as a bead chain at 320.
AURAS
1. CALAMITY 3x deck whirlpool + LEGENDARY/MYTHICAL 2x: big, clear, the colour is the rarity.
2. KRAKEN's tentacle shadows and DEEP-SEA bubbles: readable at 2x, at sea.
3. GOLD / ICEBOUND / RUBY / STORM at fight size (weakest): the aura is a few pixels at 320x180; only the 2x copy reads. Two chests on screen is a storyboard comparison, not a staging.

## Near a rejection, and why it is different
- CALAMITY near the rejected thin white ink (153): here it is filled teal/navy/foam shapes, every effect >= 3 art px. Near the molten calamity (161): no fire anywhere; the event is the sea.
- Ruby gem pulse near lava: red only as a gem glint and a pulse ring, no flow, no cracks.

## Not checked / not done
No fresh-eyes judging; no stage.html HUD check (frames were built on the lab deck, not under the HUD); no animation timing; the Kraken chest has no rarity version; captions are mine. Weapon "signature moves" are stills of moves that do not exist yet (m4 clips needed).
