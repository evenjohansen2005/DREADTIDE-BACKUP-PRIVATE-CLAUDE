# JOB C: THE WEAPON REEL (brief 203). Written 2026-12-16 ~21:20 UTC by Opus 5.5 (builder C).

A slot-machine reel of 49 weapons from the shelf. Rarities climb from COMMON to CALAMITY. The reel starts at 520 ms per weapon and speeds up by x0.87 each tick down to 80 ms per weapon (a blur of blades with falling speed streaks). The last four calamities slow down again as a near miss (130 / 200 / 300 / 460 ms, ending on THE MAELSTROM EDGE). Then THE GREAT WAVE drops in: a teal flash frame, hit-stop, shake, foam shock rings, the sea rises and "CALAMITY" / "THE GREAT WAVE" land huge. The end card follows ("WHICH ONE IS YOURS?", then "DREADTIDE - COMING SOON"). No sound.

## Files
- `reel-9x16.mp4`: 1080x1920, 11.4 s, 342 frames, 30 fps H.264 crf 18. `reel-16x9.mp4`: 1280x720, the same timing.
- `watch_v.png`, `watch_h.png`: watch sheets with a frame every 250 ms and the time printed.
- `index.html` + `reel.js`: the page. Open `http://127.0.0.1:8765/fxkit/pages/trailer/weapons/index.html` (9:16, loops live). `?h=1` gives 16:9 and `?t=<ms>` gives one exact frame. `REEL.seek(T)` is the film hook.
- `art/`: every weapon baked once at 1 px per art px, tip up.
  - `art/m4/*.png`: from m4-weapons/arts.js through its own native rasteriser (M4.raster, angle 0), with k chosen so each weapon is about 56 art px tall. `bake_m4.html` + `bake.js` make these; the states are in `bake_states.json` (fanfold open, coral grown, starforge hot...).
  - `art/m6/*.png`: Dawnsplitter and the Undertow Trident (m6kit shapes at s=2). Made by `bake_m6.html` + `bake6.js`.
  - `art/w1`, `art/w2`: trimmed copies of the army w1/w2 sprites.
- `sheet.js` / `sheet.py` (watch sheets), `stills.js` (full-size stills).

## Re-film
```
cd "/home/user/Ny mappe"; export NODE_PATH=$(npm root -g); U=http://127.0.0.1:8765/fxkit/pages/trailer/weapons/index.html
node tools/trailer/film.js "$U?t=0" 0 11400 OUT_V --seek "REEL.seek(T)" --ready "window.REEL&&REEL.ready" --canvas '#c' --w 1080 --h 1920
node tools/trailer/film.js "$U?t=0&h=1" 0 11400 OUT_H --seek "REEL.seek(T)" --ready "window.REEL&&REEL.ready" --canvas '#c'
ffmpeg -framerate 30 -pattern_type glob -i 'OUT_V/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 reel-9x16.mp4
SHEET_TMP=/some/tmp node docs/redesign/v3/fxkit/pages/trailer/weapons/sheet.js v   (or h)
```
Re-bake the art (only needed if a source weapon changes): `node .../weapons/bake.js` and `node .../weapons/bake6.js`.

## Pixel rules
There is one pixel size per frame. Every frame is drawn on an art canvas (screen / P, plus a 3 px margin for the shake) and scaled up by the whole number P with nearest neighbour. P is 17 in the 9:16 reel (10 in 16:9). After the slam it is 19 (12 in 16:9): the cut happens on the flash frame, never as a visible rescale. Rays, rings, streaks, foam and the glint are all solid art pixels. Only the Jersey 25 words are drawn at screen resolution, with an #0A1226 outline and drop shadow. Flashes are coloured, never white: one frame on each rarity change and one teal frame on the slam.

## What was picked (49)
- m4: 31 of 35. Dropped: the lantern flail, serpent whip, comet flail and frame bar. Their weapon IS the effect, so alone they draw as a stick or a handle.
- w1: 9 (the 7 picks plus the Blood-Tide Trident and the Leviathan's Spine). w1's "Boarding Axe" is renamed BEARDED AXE so it does not repeat m4's Boarding Axe.
- w2: 7. THE GREAT WAVE is the one the reel stops on.
- m6: 2 (DAWNSPLITTER, UNDERTOW TRIDENT).

## Improvements made after looking (3 rounds)
1. Round 1: the weapons were too small, there were no speed cues, and the text sat in TikTok's top and bottom UI zones. P went from 15 to 17, falling streaks were added for the blur, and the hook moved to y 240. The final words now stay inside y 230-1560.
2. Round 2: a colour-mix bug drew every non-calamity burst as flat grey (the mix returned rgb() and was fed back into hex()). The final's huge discs also hid the rays. Fixed both and toned the bursts down so the weapon stays the focal point. The first frame's oversized stamped text was removed, the 16:9 text column fixed, and a heartbeat ring added so the end card keeps moving.
3. Round 3 (frame by frame around the slam): two dead frames during the drop are gone (it now starts in view). The grey half-disc behind the calamities is gone. A 3 px margin stops the shake from showing black edges.

## Honest weak points
- The first 2.5 s are commons on grey bursts. They are the least exciting stretch, and the hook text has to carry them.
- Some m4 calamities (the whale, the mimic chest, the mainmast) were designed as scene gags. Alone they read as a fish, a box hammer and a sail on a stick, not as top-tier blades.
- The end card is about 3 s of mostly static weapon: particles, rings and a glint, but no new event after "DREADTIDE - COMING SOON".
- In 9:16 the weapon name sits at y ~1500-1540, near TikTok's caption area.
- The m6 items are drawn at s=2 (their own blockier shapes), so they look flatter than the m4/w1/w2 weapons.
