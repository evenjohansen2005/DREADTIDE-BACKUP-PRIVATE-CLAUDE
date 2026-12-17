# b01 LEARNINGS (LEGENDARY: ASCENSION + SUNBURST), for army round 3
Opus 5.5, 2026-12-16 18:46 UTC. Film: `film.mp4`, 13.1 s, 30 fps, all at 4 screen px per art px. Every version is in `versions/`.

## What I tried, in order (5 filmed versions + frame checks between them)
1. **v1** (`versions/v1-watch.png`). The whole structure worked first time (deck, face, beam, climb, heaven, crown, page, dive, golden deck). Faults seen in the frames:
   - the climb's sky between the masts and the clouds (4.0-4.3 s) was 700 ms of flat navy: the cloud underside sat 150 art px above the deck and its body colour (#382652) was the SAME as the sky's top (#3A2252), so the ceiling was invisible;
   - the chest drawn over the cloud underside looked like it was in front of the cloud, not in it;
   - lens wisps were drawn over the deck and the chest (dark blobs on the ship);
   - the sun disc was invisible: a bug (`rows(x, cx, cy, q[1], q[1])` passed the colour as the radius) and the disc's cream equalled the sunburst's inner band;
   - the cloud sea read as bubble wrap: every puff was a full circle with a lit top and a dark bottom, all the same size;
   - the dive hid the chest for ~400 ms (it sank into the sea, then a cover wipe, then it was inside a cloud).
2. **v2**: the ceiling came down to 70 art px above the deck and got a pink-lit underside (#F4A890 rim, #5A3A70 body) under a darker violet sky: now it reads as a ceiling. Puff shading changed to rim / light / mid only, with a darker right part (no dark bottoms), and puffs flattened (ellipses 1.5-1.7x wider than tall) in three depth rows. The sunburst ramps were darkened one step (the corners go to #843E12) so the cream disc pops. Removed the cover wipe.
3. **v3**: the match-cut (the face gets a shaft of light from above in the last 220 ms; the deck shot opens on the same shaft at the same x). Golden underside and golden sky lightened (they read brown-red). Removed the descent "speed lines" (1 px vertical streaks read as RAIN, not speed).
4. **v4**: rebuilt the dive: the camera dives WITH the chest (the chest stays at y 132-138, the sea surface rushes up past it, billows stream up over the lens), and the chest stays fully drawn inside clouds (the climb too) with billows crossing in front. The heaven cloud sea got an inside (a flipped band ramp) so diving into it is not a flat orange screen.
5. **v5 (final)**: the time inside the lower cloud cut from ~450 to ~250 ms, the halo kept identical across the heaven/lower cut, the framing offset kept constant (in v4 an easing offset made the falling chest RISE on screen for 400 ms).

## What WORKED and why
- **The break frame is heaven** (4.9-5.3 s, `strip.png`). 2 gold + 2 dark impact frames, then on the very first heaven frame the sun disc, the turning rays, the cloud banks and the chest bursting out of the sea throwing cloud chunks are all there. a09's flat arrival beat is gone. The camera is still rising for 900 ms after the break (the sea sinks 46 art px), so the momentum of the climb carries into heaven.
- **The sunburst needs a SOURCE.** a08's sunburst was a wallpaper. Centred on a cream disc (r 32-44, #FFF8E0 / #FFF1C2 / #FFE58A) placed just above the chest's lid line (sun centre y 70, chest top y 66), it becomes god rays: the chest is backlit by the sun, the crown sits against the disc.
- **Depth in heaven is cheap**: 5 layers that move at different speeds (rays turn at 1 deg per 90 ms; far islands drift 2-4 art px/s at 0.35 parallax; the mid bank 4 px/s at 0.6; 7 gold birds (3x2 px, 2-frame flap at 160 ms) at 0.45; the sea 7 px/s at 1.0). Aerial perspective: the further the layer, the closer its colour to the sky.
- **The crown born in the sun.** A cross glint at the sun's core (260 ms), the crown as a dark silhouette lighting up, then a08's float-hover-drop. One new idea, zero new art.
- **One camera for the whole climb.** World y: the deck picture 0..360, a 420 px sky extension above it built from the deck sky's own top-row colour, the cloud underside at -70. Camera = chest foot - 138 (lagging 90 ms), clamped to the deck framing. The deck, masts, sky and ceiling pass in one move; motionlint finds no cuts in 2.8-4.9 s.
- **The crew make the landing mean something.** PEOPLE stage figures (58 art px) at 1 art px: idle at the start, `victory` (arms up) while it rises and while it comes back, a 6 px `jump` frame on the thud, then `victory` with a 2 px bounce. That is a09's missing witness, for free.
- **Hash-checking the honest twin** in node (playwright, md5 of each 30 fps frame): 38 identical frames, first difference at 1267 ms. Cheap and conclusive.

## What FAILED or is still weak (honest)
- **The inside of the cloud on the way up (4.45-4.9 s) is the weakest picture**: flat lilac bands with a few pink puffs; it reads as "purple sky with clouds", not "inside a cloud". A real fog layer (dithered, crossing the chest) would sell it.
- **The golden sky under the clouds on the way down (9.95-10.5 s) is muddy**: the shared golden_sky.png has a dark plum top, so my extension goes gold -> plum -> gold. A new sky band above the golden deck is needed.
- **The end hold (11.3-12.6 s)** is the same picture for 1.3 s; only the bounce, coins and glints move. Better than a08/a09 (the crew cheer) but still a hold.
- **The opening (0-1.25 s)** is a08's charge: correct and honest, but small motes on a big frame.
- **The chest is 288 px, not bigger.** I stayed at 4x so the camera could travel continuously; a whole-step push to 5x (370 px) under the crown clank was planned and not built.
- **Crew and chest share a scale problem**: the chest (72 rows) is taller than the people (58 rows). It reads as "a giant reward", but some may read it as a wrong scale.
- **The panels' "3 frames of motion"** are bust swaps + jumps + 2 px tears; the busts themselves have no in-between drawings. Real 3-frame bust animation (mouth open/close, fist up/down) needs the art lane.

## What surprised me
- Colour equality kills layers: the ceiling was invisible because its body matched the sky to within 4 RGB values. Check every adjacent layer pair for contrast before blaming the composition.
- Drawing a subject semi-transparent inside a cloud reads as a GHOST, not as "in fog". Keeping it solid and passing billows in front of its edges reads better.
- A moving camera framing offset (easing the chest from y 138 to 96 on screen) made a FALLING chest look like it was RISING for 400 ms. When the subject's motion matters, keep the camera offset fixed.
- 1 px vertical streaks on a warm sky read as rain, never as speed.

## 3 things the next army should try for LEGENDARY
1. **A whole-step push 4x -> 5x on the crown clank** (hidden under the hit-stop + sunburst pulse), so the crowned chest is 370 px for the page; re-lay the panels for 256x144.
2. **Hand-pixel the two cloud interiors** (one dusk, one gold) as 320x300 backdrops with dithered fog that crosses the chest, and a new golden sky band above the golden deck (no plum).
3. **Give the end a last action**: the crew run in to the chest, or the captain steps up and puts a hand on the lid (hand-off to the weapon reveal, a13's piece), instead of a 1.3 s hold.

## 3 things the next army should never do
1. Never let two neighbouring layers share a colour (#382652 cloud on #3A2252 sky: an invisible ceiling for 700 ms).
2. Never hide the subject during a travel (the v1 dive lost the chest for ~400 ms); the camera travels WITH it and the world passes.
3. Never pass a colour where a radius is expected without checking the picture (my invisible sun was a swapped array index). Look at every new element alone once.

## Numbers worth reusing
- Canvas 320x180 at 4x everywhere; chest foot on the deck at window y 158 with the window at deck (160, 142).
- Climb: 2800-4900 ms, chest foot 288 -> -190 world px with `k*k*(1.6-0.6k)`, camera = foot(t-90 ms) - 138. Ceiling (cloud underside) at world -70.
- Heaven: sun (160, 70), disc rings 32 / 39 / 44 / 50 px; sunburst bands 46, 62, 84, 112, 150 (pulse 50, 70, 96, 128, 170), 36 frames x 90 ms; sea top at y 136 + camH; camH from -46 to 0 over 900 ms (ease-out) after the break.
- Chest burst: foot y 196 -> 122 in 360 ms (ease-out), -> 140 in 540 ms, then a 2 px bob on 900 ms.
- Dive: 150 ms lift of 8 px, then camH = -(k^1.8)*330 over 250 ms; under the clouds foot -40 -> 300 with k^1.5 over 900 ms, camera = foot - 136, clamped at 142.
- Cloud palettes: heaven sea #FFF6D8 / #FFE7A8 / #F7C873 / #E09A58 / #C27448; dusk underside #F4A890 / #D08094 / #9A6090 / #74487E / #5A3A70; gold underside #FFE6A8 / #F8C088 / #E8A47A / #D08C70 / #BC7A68. Puffs: rim 1.5 px, light to 45% of r, mid below, right 65% one step darker, widened 1.5-1.7x.
