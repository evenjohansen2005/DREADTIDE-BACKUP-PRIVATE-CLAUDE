# THINGS THAT LOOK BACK AT YOU: three 9:16 clips (brief 208 loop, builder I), Opus 5.5, 2026-12-16

Invented content (owner allowed it: "it just needs to look good"). Code-drawn pixel art, no sound, no text (captions/voice are the editors' job).
Everything is drawn on a 540x960 ART canvas and shown at 2 screen px per art px (3 for the fish punch-in), nearest-neighbour;
`tools/pixelgrid.py` gives 100% on the 2 px grid for all three. Every eye is ONE function, `eyeball()` in `looksback.js`: a lit sphere whose
iris sits where a gaze vector meets it, so "turning to look at you" is the iris sliding round the ball until it faces the lens; the glint stays put.
The gold fish is the fishing page's own Keg Grouper and its GOLD look: `lib/creatures.js` + `lib/pix.js` are unchanged COPIES of `fxkit/sea/`
(nothing in `fxkit/sea/` was touched). Its eye is redrawn bigger (r 27 art px, the page's is about 16) and with a white, so the gaze reads.

## 1. gold-fish-looks (4.6 s, 138 frames) idea #1 "I caught a gold fish. It's looking at me."
Story light: the sun glow behind the fish. Focal glow: the gold fish, then its eye.
- 0 a gold grouper held up on the line against a bright sky and sea, our ship's rail below; already gleaming (big white star on the gold, sparkles, the GOLD shine band sweeping).
- 600 / 1150 two more big gleams. 0-1500 it sways, bobs and flexes.
- 1500-2400 it goes dead still and the eye turns from the side (iris at the front edge) to stare straight at you; 2300-2700 the pupil widens.
- 1900 the shine stops: no more sparkles, the band freezes off, the gold dulls a step; 1900-2700 the sky dims in 4 steps.
- 2900 hard punch-in to 3x on the head. 3500-3950 one slow blink (gold lid down and up). End 4600.

## 2. crate-with-an-eye (4.6 s, 138 frames) idea #6
Story light: the shaft of light from the surface. Focal glow: the green eye.
- 0 dark water, a slack line drifting down to a dark crate shape far below.
- 550 THE TUG: the line snaps straight (white for 150 ms), pale flash, shake.
- 580-1750 the crate (360x306 art px, planks, iron corners, rope sling with the hook in it) rises fast into the light, bubbles and specks streaking.
- 2150 a crack of green light along the middle plank seam; 2250-2550 it opens into ONE eye (almond lids in the wood), first looking down.
- 2450-2700 looks left, 2850-3050 looks right, 3300-3420 snaps to you (pupil widens, small shake). 3950-4300 blink. End 4600.

## 3. pearl-looks-back (4.0 s, 120 frames) idea #10
Story light: gold from the chest. Focal glow: the pearl.
- 0 a red-and-gold chest in a dark hold, rattling, gold light leaking from the seam.
- 250 THE LID FLIES OPEN: flash, shake, gold rays, 64 coins and rubies burst out and land across the deck.
- 1150 a big pearl (r 78 art px) pops up out of the gold; 1450-1820 falls forward over the lip, bounces, rolls to the front (its iris flashes past once mid-roll, ~2000).
- 2450 at rest the iris is at the bottom, looking at the deck; 2450-3050 it swivels up to stare at you.
- 2950-3350 everything but the pearl goes dark in 4 steps; the pearl keeps a cool glow. 3650 the pupil tightens. End 4000.

## Files
- `index.html` + `looksback.js` (+ `lib/`): `?scene=gold-fish-looks|crate-with-an-eye|pearl-looks-back`, `?v=1` native 1080x1920 (the only format), `?t=<ms>` = that exact frame, no `?t` loops live. `window.LB.draw(t)`, `LB.LEN`.
- `films/<scene>-9x16.mp4` (30 fps, H.264, yuv420p, crf 18), `films/sheet-<scene>.png` (a frame every 250 ms).
- `shoot.js` (Playwright), `sheet.py` (same as the galleon's), `film.sh`.

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
bash film.sh <scene> [workdir]      -> films/<scene>-9x16.mp4 + films/sheet-<scene>.png (about 30 s each; needs NODE_PATH with playwright, defaults to `npm root -g`)
Stills only: node shoot.js <dir> <scene|all> stills 0,1500,3000.   Timings: the comment block above each scene in looksback.js.

## Fixed once after looking at the sheets
- The crate's 0.6-1.2 s was empty dark water (the crate came in only at 1.25 s). Now it rises straight from the tug with an ease-out and is in full view by 1.0 s.
- Before that: crate and pearl were too small for a phone (crate x1.5, pearl r 52 -> 78), the crate eye's glow filled the lid like paint (smaller), fish eye 21 -> 27.

## Honest weak points
- WEAKEST: the crate's first 0.5 s is still mostly dark water and a line; the hook is weak as frame 1 (the brief wants the strangest image first). An editor can start the clip at ~0.5 s (the tug) or open on the 3.4 s stare.
- The gold fish's gold is the fishing page's colour ramp: it reads more "brass/bronze" with dark bars than shiny gold on a dim phone. 2.0-2.8 s the eye is small at full frame (it pays off at the 2.9 s punch-in).
- The chest's gold rays are blocky bars; the coins are small. The pearl's roll is a straight drop-and-roll, no squash.
- No sound. Not judged by fresh eyes or by the owner.
