# b09 LEARNINGS: THE CALAMITY ARRIVAL as "THE SEA FALLS UP" (for army round 3)
Written 2026-12-16 18:34 UTC by Opus 5.5 (soldier b09). 320x180 art canvas at 4x for every frame; 1 frame = 33 ms.

## What I tried (watch-v1.png, watch-v2.png, watch.png = final)
1. **v1**: the chest fell 464 art px in ONE ease-in (u^2) over 2.4 s with the camera locked to it, and the seabed was revealed only in the last 300 ms (3050-3400). Verdict on strip.png: the arrival in the new world flashed past; you could not tell where you landed before the slam. The LUCK label sat on top of the digits (I placed it above the 'x', the shortest glyph). The sea-sky was a 38 px strip: it read as a teal band, not as an ocean overhead. THROWN AWAY: the single-ease fall.
2. **v2**: the fall split into three verbs: CARRIED (eio, 1000-2650: the throat brings the chest out of the sea and the camera settles 150 ms later), HELD (2650-3100: it hangs in the throat's tip and trembles 1-2 px for the last 200 ms), DROPPED (3100-3400: u^2 over 102 px). The world now gets ~800 ms on screen before the slam. Sea-sky band 38 -> 50 art px. Dithered seams (2-row checker) between depth bands instead of hard stripes.
3. **v3/v4**: the counter font 24 -> 30 px (it reads at a glance now, ~84 screen px tall), three FROZEN SHOALS + 12 pieces of our ship's wreckage streaming past during the fall, foam speed streaks (avoid a 50 px corridor around the chest), a live shoal and the whale's shadow in the sea-sky for the hold, crew 5x13 -> 7x17 px with a V of raised arms (at 5x13 the raised arms read as ears).

## What WORKED and why
- **Going THROUGH the bottom of the sea instead of into the maelstrom.** All four round-1 breaks ended looking down at the vortex; continuing the same fall and coming out underneath gives a NEW place with no new colour: the sea becomes the sky. "Bottom of the sea" is literal and readable in one still (8000 ms frame).
- **The throat as the guest that leaves**: seen from the side it is just a column of rows with 4 helix stripes (phase = wy*0.085 - t*0.011, drawn only where cos > 0) and foam edges. It carries, holds, lets go, then withdraws (3550-4300) and closes: cause and exit both on screen.
- **The hang (450 ms) before the drop**: the best beat of the piece (2650-3400). Tension with nothing new added; the reveal of the world happens DURING the hang, not during the fall.
- **Letters falling OUT of the sea**: draw the letters BEFORE the water so the sea's underside hides them until they emerge. Each letter: 300 ms u^2 fall, 1 frame pressed 2 px, 6 dust pixels, 1 px shake; the last letter 3 px shake; then a 2-frame 55% navy dim under the word. Weight comes from the one-by-one rhythm (150 ms) more than from size.
- **Counter transformed = made of the new world's matter**: 48 bubbles (6 per digit, 18 ms apart, 650 ms flights with a 3 px wobble) rise from the gem; a digit appears only when its last bubble arrives (6180 + 96*j ms). It reads as "the luck came back, changed" without any new number.
- **Everything on one 320x180 canvas** and pre-baked sprites (ruin, ground, ship, ribs, letters, digits) with a generic finish(): hard alpha >= 110, a 1 px rim on top edges (light from the sea above), a 1 px ink outline. The rim makes every silhouette read on navy.
- **Remapping the chest's gold/orange trim to pearl silver** at load: the CALAMITY chest finally matches the CALAMITY palette (0 orange pixels measured).

## What FAILED or is weak (honest)
- **The fall through the water (1300-2300) is the weakest second**: flat blue depth bands, the chest pinned near the top of the frame, small frozen fish. It reads as "moving down" but not as "deep". It needs a bigger landmark passing the lens (a kraken-sized silhouette, a sunken mast) and the light should change with depth.
- **The throat reads as a barber pole** up close (4 even stripes). Uneven stripe widths and foam flecks thrown off it would sell water.
- **The hold is pretty but busy in the middle value range**: ruin, ship, sky are all navy/n2/n3; only the chest, word and counter pop. The crew at 17 px are still small; a 1.2 s close cut-in on their upturned faces would help (lit teal from above).
- **Polygon wedges and light shafts use canvas paths**, so their edges are anti-aliased (soft at 4x). Minor, but visible in the 1066-1450 shards.
- The word is 26 art px tall (104 screen px); it lands but it is not huge.

## What surprised me
- The single biggest improvement was a pause (the hang), not an effect.
- Drawing order did the storytelling: "things emerge from the sea" is just "draw them before the water".
- A navy silhouette of the shared whale, clipped to the water's rippling edge, is the grandest thing in the hold for zero new art.

## The 3 things the next army should try
1. A deeper fall: one huge silhouette (the kraken's shadow, an old sunken ship) passing the lens at 1.5-2 s, and the water's light growing from navy to teal as we near the bottom.
2. A 1.2 s cut-in after the word lands: the crew's faces from below, lit teal by the sea-sky, mouths open, then back to the wide hold (one size per shot: the cut-in at k=6).
3. Hand this world to the weapon (b13): the lid opens and the weapon rises UP into the sea-sky, so the end card is set under the ocean.

## The 3 things the next army should never do
1. Never reveal a new world only in the last 300 ms before a slam: give it a held beat (450+ ms) first.
2. Never position a label relative to the first glyph's height (the 'x' is short): use the tallest glyph.
3. Never use the art-B maelstrom-from-above picture as the CALAMITY ending again; and never leave the r2d chest's orange trim in a CALAMITY frame.

## Numbers to reuse
Camera: eio from world -455 to -50 over 1000-2800 ms. Chest bottom: -330 -> 24 (eio, 1000-2650), hang, 24 -> 126 (u^2, 3100-3400). Ground 124, ruin top step 44 (letters stand on it), sea underside ~0-8 (two sines + a sharpened |sin|^3 crest, ripples 0.13 px/ms from x=160). Depth bands -260/-130/-50/-16. Counter font 30, LUCK 14, base world -12. Shake: 4 px over 650 ms after the slam, alternating sign per frame.
