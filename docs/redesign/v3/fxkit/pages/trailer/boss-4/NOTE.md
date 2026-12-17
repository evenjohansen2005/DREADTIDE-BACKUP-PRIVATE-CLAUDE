# OLD BEACON: NEW BOSS entrance (brief 209, builder B4), Opus 5.5, 2026-12-16

What it is: an 8.0 s boss entrance for TikTok, 1080x1920 native. A lighthouse on a rocky islet at a storm-red dusk; the "rock" opens two amber eyes;
the whole islet stands up: it is a crab the size of a fortress, wearing the lighthouse as its shell. Invented content (not in the game), code-drawn pixel art, no sound.
DIFFERENT from the Galleon and the Whale on purpose: warm dusk (violet sky, sunset orange, rust-crimson shell, white-and-red tower) instead of a dark teal night;
a squat, wide silhouette (claws up in a V around a tall tower) instead of a tall ship or a long whale; a story of a light you trust that turns on you.
Built like THE LANTERN MAW: the sculpt kit (`../../fight/lab/art/seaking/sculpt.js`, read-only) bakes the body (carapace, legs, eye stalks, mouthparts, barnacles, rock, tower)
and the left claw in 4 poses (rest, up, up-shut, slam; the slam pose is baked 1.3x because it reaches toward us, never scaled); the right claw is the mirror. ~3 s bake at load.
- SCALE: the crab is ~700 art px wide (claws and legs past both edges), lamp to waterline ~680; our ship is 100.
- ONE STORY LIGHT: the lighthouse lamp (the bake's point light; a sweeping beam on screen; it finds our ship as a spotlight).
- ONE FOCAL GLOW: the lamp; it flares whenever the beam faces the camera (0.75 s, and the final look at 7.3 s).

## v2 (same day, owner direction 219: "look like the game, bright, the game's own deck in a shot")
- Palette: the sky and sea are the fight page's own dusk bands (sampled from slice2: #2A1E44, #3E2652, #5E3062, #8A4468, #B0606C, #C87A6A, sea #4A3058);
  every material is 4-6 flat tones + one highlight, ambient raised (0.07 -> 0.25), texture noise cut, and the outline is the game's shared #0A1226.
- THE GAME'S OWN DECK: `deck.png` (540 x 140 art px) is the real fight page's rail, deck, crates, captain, WREN and SORREL with their HP bars, captured from slice2
  (read-only) by `deck-capture.js`: Playwright holds the fight at its first frame, grabs #fight three times (normal; the 640x360 backdrop bitmaps replaced by magenta =
  sprites only; only the backdrop bitmaps = clean deck), then deck = clean deck below the rail + sprites (x < 350 art px; the enemies on the right are dropped), rail gaps
  made transparent. It sits at the bottom of every frame at the game's own scale (2 screen px per art px): we watch the boss FROM OUR DECK, as on the fight page.
  The tiny side-on ship of v1 is gone; the beam spotlights the crew; the slam lands just past our rail and the drops rain on the deck, which jolts.
- The card moved up (centre y 706) so the crew stay visible under it. The v1 film was overwritten; v1 code is not kept.

## Beats (ms)
0 frame 0: the lighthouse on its islet, beam sweeping wide left, sunset behind, our deck and crew at the bottom (already striking, not dark).
450 the two knobs on the rock OPEN: amber eyes with slit pupils (glint). / 750 the beam faces us: lamp flare. / 800 the sea starts to boil.
1100 BURST: the islet stands up (the crab rises 232 px, back-ease), camera tilts up; 1250 / 1340 the claws erupt from the sea on both sides. Scale is read by 1.5 s.
2120 a blink. / 2250-2750 the beam tilts down and FINDS our crew on the deck (spotlight); the eyes look down at them.
3050 the left claw rises high (anticipation). / 3520-3600 it comes down (speed lines) / 3600 THE SLAM just past our rail: flash, 120 ms hit-stop, claw OUTLINE flash 360 ms, a crown of water, a ring, drops on our deck, the deck jolts.
4250 the claw lifts back up. / 4330-4750 the right claw goes up too; 4750 THE ROAR: both claws in a V, body rears, lamp pulse ring, shake. 5210 / 5470 CLACK CLACK (claws snap shut).
5750 the card: NEW BOSS / OLD BEACON / THE LIGHTHOUSE WALKS (Jersey 25 thresholded at art res), 100 ms hold.
6900-7350 the beam turns to face YOU: the lamp becomes a star; 7300 the eyes snap to the viewer (round pupils, bigger), ring, clack. Ends 8000.

## HOW THIS COULD BE IN THE GAME
OLD BEACON is the boss of the STORM STRAIT (one of the three painted alternative seas waiting in the game reference): sailors steer for the only light in the storm,
and the light walks to meet them. FIGHT GIMMICK: the lamp's beam sweeps the deck in a readable rhythm; whoever stands in the beam is marked and the claw slams that lane
next, so the player times skills (or a crew mate's dodge) to the sweep; break the lamp (stage 2) and it fights blind, swinging wildly but missing more. Its drop is the
BEACON LENS, a LEGENDARY trinket (gear slot "trinket": a ship's lantern lens that marks one enemy per wave for bonus damage). The sculpted parts are already separate images
(body, claw poses), so the fight page could move them the way the Lantern Maw is moved.

## Files
- `index.html` + `crab.js`: `?v=1` native 1080x1920 (art 540x960 at 2x), default 1280x720 (16:9, NOT filmed or checked); `?t=<ms>` = that exact frame; no `?t` loops. `window.CRAB.draw(t)`.
- `films/old-beacon-9x16.mp4` (30 fps, H.264 yuv420p crf 18, 241 frames = 8.03 s); `films/sheet-9x16.png` (every 250 ms); `films/still-9x16-1500.png`, `films/still-9x16-7733.png`.
- `deck.png` + `deck-capture.js` (how it was cut from the real fight page), `shoot.js` (Playwright, server on 8765), `sheet.py`. Stills: also `films/still-9x16-2900.png` (the spotlight on the crew).

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
node shoot.js <dir> film 9x16      -> <dir>/f-9x16 (about 30 s)
ffmpeg -y -framerate 30 -pattern_type glob -i '<dir>/f-9x16/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 films/old-beacon-9x16.mp4
python3 sheet.py <dir>/f-9x16 films/sheet-9x16.png      Stills: node shoot.js <dir> stills 9x16 0,3800,7600.   Timings: the T table at the top of crab.js.

## The weakest second (fixed once) and honest weak points
- WEAKEST SECOND was 3.6-4.6 s: a 330 px water column stood exactly in front of the slamming claw and hid it (the big move became "a geyser"). FIX: a low, wide crown
  (150 px) of solid water blobs; the claw stays visible above it, with a warm outline flash for 360 ms. It is still the muddiest beat: the claw is the same rust colour as the body behind it.
- The shell texture has a regular dotted tubercle pattern that reads a bit like a print at real size.
- 2.0-2.5 s and 5.2-5.7 s are holds with only the beam (and clacks) moving; at 4 fps on the sheet they look static, in motion the beam carries them.
- The mouthparts read as a comb; the rock on its back is smooth ovals (little crevice detail).
- The crew are small (the game's real scale) and static (a captured frame: they do not react). A wide strip of empty sea lies between the crab and the rail before the camera tilts.
- Bright and flat now, the crab reads a bit 'plastic orange'; the barnacles are plain bumps. 16:9 is untested. Not judged by fresh eyes or by the owner.
