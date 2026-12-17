# FB2 (Fable builder 2, brief 209): GRANDFATHER ATOLL, "the island was the catch"

## Three candidate ideas (written before building)
1. GRANDFATHER ATOLL: you fish beside an island, the "rock" next to your boat opens an eye, and the island stands up: it is the shell of a turtle bigger than the screen, while the CATCH WEIGHT counter climbs from 2 kg into the billions. WHY: it stacks everything the panels loved (looks back at you, bigger than the screen, a number climbing into the millions, a horror twist on something normal) on the one page the owner approved (fishing).
2. THE TIDE GOES OUT: the whole sea drains into a hole in one second, the ship lands on the seabed among wrecks, and the wall of water comes back with something inside it. WHY: "a sea that does something impossible"; but it is two ideas in one clip and the reward is unclear.
3. THE DROWNED MOON: the moon's reflection in the water blinks; it is an eye, and the real moon is gone. WHY: a strong single image, cheap to stage; but the Black Sun Whale already "ate the moon" and it has no number and no reward.
BUILT: 1.

## What was built
GRANDFATHER ATOLL, an invented CALAMITY fishing catch (NOT in the game; code-drawn pixel art, no image AI, no sound in the film).
`films/atoll-9x16.mp4`: 1080x1920, 30 fps, H.264 crf 18, 258 frames = 8.6 s. `films/atoll-9x16-sheet.png`: a frame every 250 ms. `films/poster-frame0.png`.
Method = the Lantern Maw's: head + neck, jaw, the shell with its island (palms, huts with lit windows, a lighthouse), and the flipper at 5 angles are baked ONCE with the sculpt kit
(`../../fight/lab/art/seaking/sculpt.js`, loaded read-only) at ART resolution and only moved afterwards. The eye is drawn live so it can blink and look.
SCALE: the shell is 620 art px wide (wider than the 540 frame). ONE STORY LIGHT: the low dusk sun behind it (warm rim). ONE FOCAL GLOW: the teal eye.
Pixel grid (tools/pixelgrid.py): shot A/C 100% on the 4 px grid, shot B 100% on the 2 px grid (one pixel size per shot, UI text included).

## Beats (ms)
SHOT A (close, 4 screen px per art px)
0 the hook: a mossy "rock" beside our ship has a huge teal eye, already open and looking at YOU; the line is taut; CATCH WEIGHT 2 KG, COMMON.
240-400 it blinks / 470-600 the eye slides to the ship / 650 the sea bulges, the ship rattles, the counter ticks 2, 3, 5, 9, 17, 40.
SHOT B (wide, 2 px)
1200 BURST (teal flash, cut wide): the head shoots up on a neck (full height 2500), the island starts to rise, birds leave, waterfalls pour off the rim; the weight races; UNCOMMON.
1750 RARE / 2350 EPIC + the beak opens (2300-3100) / 3000 LEGENDARY + a blink / 3500 the shell is fully out (bigger than the frame) / 3450-3950 the flipper lifts out / 3700 MYTHICAL.
4500 THE SLAM: the flipper hits the sea next to our ship, 100 ms freeze, flash; CALAMITY, 4,812,000,000 KG; the sea lights up teal; the wave lifts the ship.
5150 GRANDFATHER ATOLL slams in, 5400 "1 IN 80,000,000" / 5350-6250 the head comes down over our ship.
SHOT C (close, 4 px)
6400 cut: the head fills the frame over the tiny ship, the eye on the ship / 7080-7300 it squints / 7300 the eye snaps to YOU (80 ms freeze, flash, ring, shake), the pupil widens / 8130 a slow blink. Ends 8600.

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
NODE_PATH=/usr/local/lib/node_modules_global node shoot.js <dir> film        -> <dir>/f/f0000.png ... (about 90 s)
ffmpeg -y -framerate 30 -pattern_type glob -i '<dir>/f/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 films/atoll-9x16.mp4
python3 sheet.py <dir>/f films/atoll-9x16-sheet.png        Stills: node shoot.js <dir> stills 0,4500,7400
Page: index.html?v=1&t=<ms> (always 1080x1920); no ?t loops live. Timings: the T table at the top of atoll.js. Bake about 2.7 s at load.

## HOW THIS COULD BE IN THE GAME
A CALAMITY catch on the fishing page (1 in 80,000,000 with the best rod, as a larp number). Fishing already has depth and rarity; this adds CATCH WEIGHT as the number that climbs while you reel: every find has a weight, the reel fight shows it rising, and a rarity is simply a weight band, so the ladder (COMMON to CALAMITY) lights up as the weight passes each band. Grandfather Atoll is the top of that ladder: you do not land him, he surfaces, and the catch pays out as a trophy (the island on the trophy shelf, a title, a pet-sized hatchling) plus a world event: for ten minutes every player on the server sees the island standing behind their own deck, and fishing in his shadow gives boosted luck. Later he can be a sea king fight (the flipper slam is a telegraphed attack that sends a wave across the deck; the eye is the weak point; the village on his back is the timer: save the lighthouse). Cheap to ship: six baked images moved up and down, an eye, and a counter.

## The weakest second (honest)
- 4.75-5.35 s: after the slam the picture rests (only spray, the wave and the name landing). It was 0.3 s longer; fixed once by starting the head's descent at 5350 instead of 5650.
- Still weak: the raised flipper (3.6-4.4 s) reads as "a second neck" for a moment until it swings; the waterfalls are dotted strips, not sheets; the shell's flank is large and plain at phone size; the island's huts and lighthouse are tiny in the wide shot (they are there for scale). The head only translates (no tilt).
- Not judged by fresh eyes or by the owner.

## Owner 219 (arrived mid-build): "everything must LOOK LIKE THE GAME"
What already matches: the fight page's dusk sky (purple to orange bands), bright and saturated (no dark murk), whole-number pixels (100% on the grid in every shot), the #0A1226 outline, Jersey 25 for every word, the game's rarity words and colours, a counter that climbs like LUCK.
What does NOT match yet (honest): the turtle is baked with the sculpt kit (shaded with 8-9 tones per material, the Maw method), not flat 2-3 tone sprites; our ship is a small hand-drawn sprite, not the game's deck ship; no real crew sprites appear in the film itself.
What was done about it: the TikTok ends on 1.4 s of the REAL fight page (the deck, the captain, TIDE BREAKER, the damage total) so viewers see the game. To go further: re-bake the turtle with 3-tone ramps (shorten every ramp in MATS to 3 colours + highlight), and replace the ship with the game's deck sprite (reveal-vertical/deck-ship.png) scaled down by a whole factor.
