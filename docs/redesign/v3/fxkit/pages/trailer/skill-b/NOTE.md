# JOB E2 (brief 203): two new skill shots, GHOST FLEET VOLLEY and THE SEVENTH DOOR

Made 2026-12-16 by an Opus 5.5 builder. Invented skills for TikTok (allowed by the owner, entries 195, 201, 203); not in the game.

## What it is
- **GHOST FLEET VOLLEY** (4.6 s, `ghost-fleet.html`): the captain holds the cutlass up at dusk; a ghost galleon (dark hull, ghost-green rim, glowing gunports) and three smaller ones stand in the sky, gunports already flaring (hook frame). 0.24 s name band + MYTHICAL SKILL tag. 1.00-1.97 s ten comets of green cannonfire hit the four boarders, accelerating, each with a starburst, shake and a number that joins a stack (x1..x10 counter). 2.15 s the captain swings: BROADSIDE. 2.50 s mega hit: 2 inverted frames (light green, all black silhouettes), 120 ms hit-stop, a pillar of green fire, boarders blasted off. 2.56-3.05 s the stack flies into one number that counts up; 3.05 s **250,000** slams in gold, held to the end while the fleet burns away from the keel up.
- **THE SEVENTH DOOR** (4.8 s, `seventh-door.html`): night; a great iron-bound sea-door with a brass 7 hangs on chains over the deck, red-white light leaking round its seam and through cracks (hook frame). 0.20 s name band. 0.6 s it strains (cracks, tremble), the captain cuts upward. 1.00 s SLAM OPEN: 2 coral flash frames (all black silhouettes), shake, hit-stop; the world turns red, rays and wind pour into the doorway (a turning spiral of light). 1.22-3.24 s seven boarders are torn off the deck one every 250 ms, black against the light with after-images, and pulled through; each lights one of the 7 brass studs on the arch, +1,111 each, the total ticks up at the top. 3.35 s the door slams shut (shake, red flash, dust). 3.52 s **7,777** slams in gold, a shine sweeps it, the door rises back into the dark.

## Files
- `kit.js`: harness (?t=, ?v=1, SKB.frame/png), hard-pixel Jersey 25 text with #0A1226 outline, figure cache with silhouette/rim/white, the dusk deck in 4 pre-made flat palettes (dusk, ghost, dark, red), shake, hit-stops.
- `ghost-fleet.html`, `seventh-door.html`: the shots. `index.html`: links.
- Figures: the captain from the avatar maker (`shared/people.js`, PLAYER look), the boarders of `fight/lab/swarm/m1-enemies` (`m1_cast.js`, installed at run time; nothing edited).
- `films/`: `<shot>-9x16.mp4` (1080x1920) and `<shot>-16x9.mp4` (1920x1080), 30 fps H.264 yuv420p crf 18; `<shot>-<fmt>-sheet.png` (a frame every 250 ms, time printed, art resolution); `still-*.png` (full-res key frames, 9:16).
- Art: 180x320 (9:16) or 320x180 (16:9) art px, shown at 6x nearest. One pixel size per frame (figures at k=1 like the game's 320x180 scene).

## Re-film
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (python3 -m http.server 8765 --bind 127.0.0.1 &)
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/skill-b" && export NODE_PATH=$(npm root -g)
node film.js ghost-fleet.html films/ghost-fleet-9x16 --v ; node film.js ghost-fleet.html films/ghost-fleet-16x9
node film.js seventh-door.html films/seventh-door-9x16 --v ; node film.js seventh-door.html films/seventh-door-16x9
```
Live: http://127.0.0.1:8765/fxkit/pages/trailer/skill-b/seventh-door.html?v=1 (loops), `&t=2000` freezes a frame.

## Passes (looked at the sheets each time)
1. First cut: green sky + green ships = mush, speckled sails (noise), blade glow on the hair, dotted comets, goo-like blasts, gold ring clutter.
2. Dusk sky behind the ghosts (green on purple-coral), one flagship + small fleet, clean torn sails, continuous comet trails, starburst blasts, bottom-up dissolve; door: bigger, rays before opening, bold spiral, band moved onto the deck, only the newest +1,111.
3. Inverted mega frame as a black starburst (was a ring), dust ring removed, merge timing, the 7th boarder now goes through before the door shuts.

## Honest weak points
- The captain is small in 9:16 (58 art px = 348 px of 1920): the subject is the effect, not him. A whole-scene 2x push would fix it.
- Ghost fleet 1.0-2.0 s: ten hits land in one tight cluster of four boarders; at phone size it reads as one green churn with numbers.
- The door's inner spiral is a dotted line, not a filled vortex; the open leaf is a flat slab (no perspective).
- In 16:9 the door's name band covers the boarders' feet for 0.8 s.
- Numbers (250,000 / 7,777) are invented; the stack of the fleet (10 numbers) does not add up to 250,000.
