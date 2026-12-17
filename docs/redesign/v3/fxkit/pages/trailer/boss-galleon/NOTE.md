# THE DAMNED GALLEON: boss entrance (brief 203, JOB D1), Opus 5.5, 2026-12-16

What it is: an 8.0 s boss entrance for TikTok. A colossal ghost galleon rises bow-first out of a black sea in front of our small ship.
It is invented content (not in the game), as the owner allowed for this sprint. Code-drawn pixel art, no sound.
Built the way THE LANTERN MAW was: the sculpt kit (`../../fight/lab/art/seaking/sculpt.js`, used read-only) bakes every big part ONCE,
then the images are moved. SCALE: the galleon is about 600 art px wide and 900 tall (fills the 9:16 frame; masts go past the edges).
ONE STORY LIGHT: the green lantern in the crow's nest (before it lights, the only light is the eyes: a second, green-tinted bake).
ONE FOCAL GLOW: the figurehead skull's eye sockets.

## Beats (ms)
0 the hook: two green eye sockets in a horned skull figurehead, dead centre, the sea bulging round it; our ship small at the bottom left, its one warm lantern.
120 the eyes ignite brighter / 450 + 850 the sea heaves, our ship rattles / 1200 the hull BURSTS through (flash, spray, big shake), water pours off.
2000-3080 three pairs of broken masts unfold upward like titan ribs; each pair's lanterns tick on (tick, tick, tick); the stern castle and main mast slide up.
3150 the crow's nest lantern ignites: the whole ship changes from eye-lit to lantern-lit (dithered crossfade in 5 steps).
4050 THE FLARE: the eyes flare, white frame + green frame, 100 ms freeze, a screen-wide streak and a shock ring.
4700 / 4980 / 5240 the bow cannons fire green fire (jets, fireballs at the camera, green smoke), the last volley with a green flash.
5650 the name slams: THE DAMNED / GALLEON + "IT NEVER STOPPED SAILING" (Jersey 25, thresholded at art res: crisp), 100 ms freeze.
6450 ghost crew rise at the rail and raise green lanterns one by one / 7250 the last beat: the eyes flare at YOU (flash, ring, shake). Ends 8000.

## Files
- `index.html` (+ `galleon.js`): `?v=1` native 1080x1920 (art 540x960 at 2x), default 1280x720 (art 640x360 at 2x); `?t=<ms>` = that exact frame; no `?t` loops live. `window.GAL.draw(t)`.
- `galleon-9x16.mp4`, `galleon-16x9.mp4` (30 fps, H.264, yuv420p, crf 18, 241 frames = 8.03 s).
- `sheet-9x16.png`, `sheet-16x9.png`: a frame every 250 ms, time under each. `poster-*.png`: the 7.67 s frame.
- `shoot.js` (Playwright, needs the server on 8765), `sheet.py`.

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
node shoot.js <dir> film both      -> <dir>/f-16x9, <dir>/f-9x16 (about 35 s)
ffmpeg -y -framerate 30 -pattern_type glob -i '<dir>/f-9x16/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 galleon-9x16.mp4
python3 sheet.py <dir>/f-9x16 sheet-9x16.png
Stills: node shoot.js <dir> stills both 0,4100,6000   Timings: the T table at the top of galleon.js. Bake: about 1-4 s at load.

## Honest weak points
- 1.2-3.1 s is dark and murky (the hull is lit only by the eyes until the lantern); on a dim phone it is the weakest stretch. In 16:9 the camera is up in the dark masts at 2.4-3.0 s.
- The water pouring off the hull reads as dotted streaks (a bit like rain), not as sheets.
- The hull's planks barely show at phone size; the hull is a dark U with wales. The skull, horns, ribs and lanterns carry the shot.
- The rib-masts rotate while unfolding with nearest-neighbour rotation (jaggy for about 0.4 s each); at rest they are crisp.
- Our ship and the ghost crew are small (on purpose, for scale); the crew read as figures only in 16:9 or full screen.
- Not judged by fresh eyes or by the owner.
