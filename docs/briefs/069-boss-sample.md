# Brief 069: BOSS SAMPLE = one new boss built from parts, moving smoothly, on an empty deck
Read first: `docs/LESSONS.md`; this brief; `docs/redesign/v3/fxkit/pages/fight/lab/slice/index.html` and the top 120 lines of `slice.js` (only to reuse the deck background and the captain sprite, read-only by `../` paths).
Project root `/home/user/Ny mappe`. Preview server http://127.0.0.1:8765 (root `docs/redesign/v3`). Playwright installed; run node from the project root. Desk 1280x720 ONLY.

## Why (owner)
"The boss is honestly so ugly, and needs complete remodeling, his animations feel so bad, so choppy, nothing cool." "It must feel like its dangerous, GOOD animations... It must feel something when he dies, like it falls apart, is cut into pieces." Players will kill hundreds of bosses, so every move is short.
The old boss was one small sprite scaled up with 2-4 poses. This sample tests another way: a PARTS RIG.

## What to build: `fxkit/pages/fight/lab/boss1/index.html` (+ `boss1.js`, `NOTES.md`)
A 1280x720 page: the slice's deck background, the captain standing at feet x 400, y 500, about 135 px tall (idle only), and the boss at feet x 900, y 500, about 260 px tall, facing left.
THE BOSS, original design "the Harbour Warden": a huge man, shoulders twice his head width, a long dark navy coat (#1d2440) with brass trim (#d9a441), a wide tricorne hat, a grey braided beard, one glowing eye (#ff5a3c), and a ship's ANCHOR on a chain as his weapon (the anchor about 90 px tall). Pixel art at 1 art pixel = 3 screen pixels (so he is about 87 art px tall). Palette: at most 14 colours, a 1 art-pixel outline #120c1c around every part, flat colours with one shade each, no dithering. Big readable shapes first.
PARTS, each drawn in code onto its own small canvas (art pixels), each with a pivot: legs+boots (one part), coat skirt (2 flaps that swing), torso, head with hat (eye glow is a separate tiny part), beard, upper arm L/R, forearm+fist L/R, anchor, chain (drawn as a curve of links between fist and anchor). Parts are placed on the 1280x720 canvas with rotation and fractional positions (nearest-neighbour, `imageSmoothingEnabled=false`); rotating by code is allowed.
STEP 1 before any detail: fill all parts flat black and shoot `boss1/silhouette.png`. He must read as "huge man with hat and anchor" in black. Adjust shapes until he does. Then colour.
MOVES (each a function of time with easing; cubic ease-in/out; nothing at constant speed; secondary motion: coat flaps, beard and chain lag 80-120 ms behind the body):
- IDLE (loop 2.4 s): breathing (torso 2 px), weight shift, coat sway, anchor rests on the deck, eye flickers, head follows the captain.
- SWING (1.3 s): 350 ms wind-up (leans back, anchor drawn behind him, eye flares), 120 ms strike (anchor arcs over and lands at x 480 near the captain; chain taut; deck crack decal + dust + 8 px screen shake that decays), 80 ms hit-stop, 750 ms recovery (pulls it back, he is open).
- THROW (1.4 s): he whirls the anchor on its chain once overhead (400 ms), throws it flat across the gap (160 ms) to x 430, yanks it back (300 ms), recover.
- SLAM (2.2 s): a red zone ellipse grows on the deck under our side for 1,000 ms while he rises on his toes holding the anchor high with both hands; 140 ms drop; shockwave ring, planks jump, heavy shake; 900 ms recovery on one knee.
- HURT (300 ms): head snaps back, torso recoils 6 px, white flash on parts for 60 ms.
- STAGE CHANGE (1.0 s): he roars (head back, arms wide), coat tears (swap coat flap canvases to torn versions), hat flies off in stage 3.
- DEATH (2.2 s): a white cut line crosses him, 120 ms freeze, then the PARTS separate along that line and fall with gravity and spin (anchor drops last and sticks in the deck), dust, coins burst. A second death variant: he staggers back and goes over the rail.
Controls on the page: keys 1-7 play IDLE, SWING, THROW, SLAM, HURT, STAGE, DEATH (and D for death 2); with no key for 3 s it loops through all of them. A small label in a corner names the move.
The captain only stands and flinches when hit; no HP, no HUD, no numbers. This is an animation sample.

## Check and pictures (I judge from these)
`boss1/shoot.js` at 1280x720: 0 page errors / console errors / failed requests; writes `boss1/silhouette.png`, `boss1/rest.png` (full frame, idle), and for SWING, THROW, SLAM, DEATH a strip `boss1/strip-<move>.png` of 12 frames evenly spaced over the move, each frame cropped to x 300-1180, y 150-560, laid out 6 x 2.
## Report (under 120 words)
Error counts, fps, the files, and what you could not make look right, stated plainly. No praise. One round, then stop.
