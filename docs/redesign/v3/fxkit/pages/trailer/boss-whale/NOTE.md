# THE BLACK SUN WHALE: boss entrance (brief 203, JOB D2), 2026-12-16, Opus 5.5
An invented boss (not in the game) for TikTok. Code-drawn pixel art, no sound. Made with the Lantern Maw method: parts written in 3D and baked ONCE with
`fight/lab/art/seaking/sculpt.js` (loaded read-only, not copied or edited), then only moved, cross-faded and overlaid per frame.
SCALE: the body is ~620 art px long (it overflows the 360 px wide vertical frame); the close-up head is baked at 4.4x. ONE STORY LIGHT: the eclipse corona
(a top light with a teal rim on every part). ONE FOCAL GLOW: the white foam eye, whose pupil is itself a black sun with a corona.

## Files
- `index.html` the shot. `?v=1` = native 9:16 (art 360x640, x3 = 1080x1920); default = 16:9 (art 640x360, x3 = 1920x1080). `?t=<ms>` = one frozen frame (deterministic). Loops 9 s.
- `whale.js` the creature (WHALE.build, ~4 s bake): wide body (dark + star-lit copy; the star pixels are the difference), the diving pose, the close-up head
  (dark + lit by the eye as a point light), the eye, three tail-fluke angles. Details: a broken mast with a torn sail and four harpoons in its back, barnacle crust,
  a toothed mouth line, ventral pleats, a knobbed humpback fin, scars, star-map ribs on the flank and a ring of stars round the eye.
- `scene.js` the timeline (all a function of t), sky/sea per pixel, eclipse, text (Jersey 25, thresholded to crisp pixels). `common.js` copied from `trailer/shots/`.
- `parts.html` dev view of every baked part. `film.js` (copied from trailer/shots, accepts a query; crf 18), `sheet.py`.
- `films/black-sun-whale-9x16.mp4` (1080x1920, 9.0 s, 270 frames), `films/black-sun-whale-16x9.mp4` (1920x1080, 9.0 s), `films/sheet-9x16.png`, `films/sheet-16x9.png`
  (a frame every 250 ms, time printed), `films/still-9x16-6100.png` (tail before the black sun), `films/still-16x9-2300.png` (whale across the eclipse).

## Beats
0.00 a crescent moon, a black disc sliding over it | 0.70 total eclipse: white flash, shake, the teal corona ignites | 1.15 the whale's silhouette slides across the black sun
(our ship a speck on the horizon) | 1.65-2.70 the star-map ribs light one by one (tick, white pop, 1 px shake each), the eye ring last | 3.30 CUT close on the head, eye shut |
3.42 a white slit | 3.87 THE EYE OPENS: flash, shake, two shockwaves, the face lights from the eye, motes stream out, the pupil contracts | 5.00 CUT wide: it falls out of the sky |
5.45 IMPACT: flash, shake, a wall of water, the whole sea lights teal in rings | 5.65 the tail rises in front of the low black sun, pouring water, raining stars |
6.62 the tail SLAMS: flash, shake, second wall of water | 7.00 the head surfaces, eye blazing, "NEW BOSS / THE BLACK SUN WHALE" slams (2x for 2 frames, flash, shake) |
7.50 "IT SWALLOWED THE MOON." | 8.20 the eye flares again (shockwave). 9.00 end.

## Re-film
Server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`. From this folder:
`node film.js "index.html?v=1" 9000 $PWD/films/black-sun-whale-9x16.mp4 $PWD/films/sheet-9x16.png` and `node film.js "index.html" 9000 $PWD/films/black-sun-whale-16x9.mp4 $PWD/films/sheet-16x9.png`
(NODE_PATH=$(npm root -g) if playwright is not found). ~25-60 s each.

## Rounds (looked at the sheets each time)
1. First cut: sea was blotches, splash = white bars (the look NOTES-kit says was rejected), the tail invisible against the dark sky, the eye small and cute.
2. Sea as thin swell lines; the tail now rises in front of a low black sun (silhouette against the corona); close-up rebaked at 4.4x; eye overlay rewritten
   (almond aperture, heavy lids, black-sun pupil). Found and fixed a mask bug that hid the eye entirely.
3. Splash rebuilt as a ragged wall of water with a foam crest; head bake extended (its top was cut flat); 16:9 name card centred; slit starts earlier; flashes shorter.

## Honest weak points
- 3.30-3.87 (close-up before the eye opens) is the darkest stretch: ~0.5 s of a black head with a slit. In 16:9 it reads as murk.
- The eye still reads a little "drawn" (a clean almond outline) next to the baked head; it is the brightest thing, but it is not as monstrous as the Maw's veined eye.
- The splash walls read as water but are a bit dome/jelly-like; the fall into the sea (5.0-5.45) is fast and the whale is half off-frame.
- The wide sea is flat compared with the creature; the bottom third of the 9:16 frame is empty in 0-3.3 s (TikTok captions sit there, so it may be fine).
- Not judged by fresh eyes; no sound (by rule).
