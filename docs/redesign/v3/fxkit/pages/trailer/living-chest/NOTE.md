# THE LIVING CHEST: two invented 9:16 clips (brief 208 loop, builder H), Opus 5.5, 2026-12-16

INVENTED footage: none of this is in the game. Code-drawn pixel art, no sound, no image AI.
Art used (copied into `art/`, the sources were not edited): the game's deck layers `fight/lab/chest/deck-{sky,ship,deck,us}.png` (byte-identical to reveal4v2's) and the KRAKEN'S chest `fight/lab/chest/kraken-chest-reveal-closed.png`. The crew silhouettes are `PEOPLE.random(7|23)` from `shared/people.js`, filled black. The calamity colours are reveal4v2's vortex (#E8FFF9 #7CF0E0 #19D3C5 #0E7C88 #0A4A5E).
Pixel grid: 1 art px = 6 screen px in the wide shots (the deck's 2x grid at a whole camera zoom of 3), 12 in the stare close-up. Every move is a whole art px. Nearest-neighbour throughout.

## Clip 1 `breathing-chest` (5.5 s, `films/breathing-chest-9x16.mp4`) - "Did the chest just move? Don't touch it. It is breathing."
STORY LIGHT: the amber keyhole in the pearl plate. FOCAL: the chest (74% of the frame width). Everything else is graded down to dusk violet (one multiply).
- 0: chest still, the keyhole glows faintly; it BEATS like a heart at 300/520 and 1250/1470 (the weakest-second fix, see below). Two crew silhouettes at the frame edges.
- 800: the jolt: shifts 2 art px (3 for one frame), the lid hiccups 2 px open for 110 ms, a dust burst at the feet, camera kick. The crew step back (820).
- 1600 / 2400 / 3200: three breaths (760-800 ms each; gap 5, 7, 8 art px): the lid lifts, holds, settles; a thin amber line and two slit eyes in the dark gap; the tentacle bands stretch across the gap; the planks bow under it (up to 2 art px) with creak cracks. Crew step back at 2250 and 3450.
- 4000: the lid rises to 12 px. 4200: CUT to 12x on the gap: the eyes open wide (round, pupil dead centre, catchlight), looking at the camera.
- 4600: SNAP shut: one cream flash frame, heavy shake, a dust ring rolls out low, the keyhole goes dark; crew step back once more (4650). Still from 5000; one faint keyhole flicker at 5150. Ends 5500.

## Clip 2 `black-hole-on-deck` (5.8 s, `films/black-hole-on-deck-9x16.mp4`) - "The calamity chest opened. A small black hole sat on my deck. Fine."
STORY LIGHT: the teal accretion ring (it lights the deck in 3 flat steps). FOCAL: the hole (radius 20 art px, disc 144 wide). The lantern is the only other warm light and its glow is smeared toward the hole.
- 0: the hole is already spinning (disc on the deck plane, brighter on the near-left side, a lensed arc over the top, photon ring); coins already spiral in; the whole picture is bent by a gravity lens (every pixel sampled from farther out + a swirl), so the rail, planks and rigging curve toward it.
- 0-5800: 26 coins spiral in on loops; the lantern swings toward the hole and leans; ropes sag toward it.
- 700 / 1150 / 1650: loose planks lift, turn and slide in.
- 2000-3250: the crate is dragged in, stretches to a streak and is gone; 3250 teal flash (soft) + shock ring + shake.
- 3500-4300: the deck tilts (the frame rolls 6.3 degrees about the hole and keeps creeping).
- 4300-5450: a gull flies in from the top right, is caught, circles, spaghettifies and vanishes; 5450 pop ring + shake. Ends 5800.

## Files
- `index.html` + `living.js`: `?clip=breath|hole` (default breath), `?v=1` 1080x1920 (default 1280x720, not filmed), `?t=<ms>` that exact frame, no `?t` loops live. `window.LIV.draw(t)`. The beat tables `TB` / `TH` are at the top of living.js.
- `films/*-9x16.mp4` (30 fps, H.264, yuv420p, crf 18; 165 and 174 frames), `films/sheet-*.png` (one frame per 250 ms).
- `shoot.js` (Playwright; needs the server on 8765), `sheet.py`.

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
node shoot.js <dir> breath film 9x16      -> <dir>/f-breath-9x16/   (same for `hole`)
ffmpeg -y -framerate 30 -i '<dir>/f-breath-9x16/f%04d.png' -vf format=yuv420p -c:v libx264 -crf 18 films/breathing-chest-9x16.mp4
python3 sheet.py <dir>/f-breath-9x16 films/sheet-breathing-chest.png
Stills: node shoot.js <dir> hole stills 9x16 0,3250,5450

## The weakest second, fixed once
Looking at the first sheets at real size: clip 1 0.0-1.5 s was a dead still chest (the jolt's 2 px was invisible). Fix: the keyhole beats twice like a heart, the jolt opens the lid 2 px for 110 ms with a bigger dust burst and shake. Also before that: the camera went from 4 to 6 screen px per art px (the chest was a third of the width; now 74%), the hole grew from radius 13 to 20, the things being pulled in are drawn after the dusk grade so they read.

## Honest weak points
- Clip 1, 0-1.5 s is still the quietest stretch (the brief asks for a still chest there); a caption has to carry it.
- The breathing eyes in the wide shot are small (7x3 art px); they only really read in the 4.2 s close-up.
- The crew silhouettes read as dark lumps at the edges more than as people.
- Clip 2: the coins and planks are small next to the ring; the crate's stretch is short (it is lensed into a wedge before it reaches the disc); the sail is out of frame, so "the sail ripples" is not shown (the code ripples our own sail, but the framing crops it). The gull is a small white streak.
- The tilt shows a dark wedge at the frame edge (the rotated picture's corner).
- Not judged by fresh eyes or by the owner.
