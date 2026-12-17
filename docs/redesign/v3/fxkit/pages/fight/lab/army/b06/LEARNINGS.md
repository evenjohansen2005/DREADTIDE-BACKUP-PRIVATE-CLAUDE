# b06 LEARNINGS: THE BREAK v2, SHATTER (for army round 3)
Opus 5.5, soldier b06, 2026-12-16 18:46 UTC. Honest notes. Times are ms in film.mp4. "art px" = 1 pixel of the 320x180 shot canvas (4x4 on screen).

## Versions filmed (5 films, each judged on watch.png plus strips of consecutive frames)
1. **v1** (the whole structure, first film):
   - The MYTHICAL sun was cut in half by the sea and rail (it read as an arch).
   - The rigging was black on near-black (invisible).
   - The counter was small.
   - About 78 glass cells made a dense web.
   - The maelstrom's foam "lanes" were hash cells of ~56 per turn x 11 per log unit, so they read as fish-scale DIAMONDS (a galaxy, not water).
   - The arrival walls were straight trapezoid lines (a diagram of a funnel).
2. **v2**:
   - The horizon moved down (the whole black disc shows) and the ropes are drawn in a lit red.
   - The counter went from 20 to 30 px font, and the glass from 78 to 50 cells.
   - Maelstrom lanes: 150 cells per turn x 3.2 per log unit, so they are long, thin streaks along the arms, plus whitecaps where arm > 0.93. It became WATER instantly.
   - The arrival walls became curved, but they bulged into the frame like two cocoons.
3. **v3**: the walls became standing waves: a near-vertical face that leans IN at the top (`22*k^3`), a curling lip (`(10-e)^2*0.16` px over the top 10 rows), a foot that spreads toward camera, and a wobbling, climbing inner face. That reads as the sea standing up.
4. **v4**:
   - The world falls faster (release window 950 -> 640 ms), so the gem's red light hangs ALONE for ~600 ms before it dies. In v3 it died while shards were still on screen.
   - Fixed a 3 px mismatch between the gem's death point and the lamp: the surge jolt left the chest 3 px high at the freeze.
   - The crest edge wobbles. Our ship is bigger, with lit sails, on the far crest.
5. **v5 (final)**:
   - Fixed a 2-frame dip to black at the burst (9,133): resting black shards were drawn plain, so the teal cracks vanished. Each resting shard now carries its crack pixels.
   - The landing flash is 2 frames (it was 3).

## What WORKED, and why
1. **The continuous fall is SOLVED by a log-spiral computed per pixel** (strip-fall.png, 11,300-12,470). Zooming pixel art needs whole steps, and every round-1 break fell in steps. A log-spiral is self-similar, so "falling" is just `w = ln(r) - Z`: one smooth number change, one pixel size, at 60 fps on a 320x180 canvas.
   - Ingredients: 4 arms, `phi = theta - 1.15*w - spin`, and spin coupled to depth (`spin = 0.0007*t + 1.05*Z`), so you twist as you fall.
   - Depth follows `Z = 3.78*p^2.3` over 3.0 s, so the fall accelerates. The eye's core radius is `5*e^Z` px, filling the screen at Z = 3.7.
   - An 11-step navy/teal/foam ramp with 4x4 Bayer (±0.05).
   - Spray streaks from the centre: their length grows with distance, and their period shortens as the fall speeds up.
2. **The gem's last light hangs and dies on ONE pixel, then the teal lamp lights on THAT pixel** (5,500-7,500). The a03 link becomes something you SEE. The world falls, the red light refuses to fall, it shrinks (cross 5 px, then plus, then 1 px, then a dark 1 px over 860 ms) and goes out; 1.03 s later the first teal pixel of the whole film lights there. This is the emotional hinge of the piece.
3. **Two colours alive in a grey world.** After the drain, only the gem (red) and the counter (green, still burning) keep colour. Colour = alive. The counter dies first (it shatters), the gem dies last. No text is needed to say "the luck broke the world".
4. **The counter explodes UP and the world falls DOWN.** It is the same tool (Voronoi shards) with opposite physics, so the two shatters do not feel repeated.
5. **Voronoi with jittered sample coordinates** (value noise, ±2.6 px) gives jagged, glass-like shard edges in about 30 lines. The cracks are the cell borders, so the crack drawing and the shard shapes match exactly (a02's lesson, done generically).
6. **Rotating shards with canvas `rotate()` on the ART canvas, smoothing off, angles snapped to 15°.** This is nearest-neighbour sampling at the art pixel size: crisp, no pre-baked rotations, and a 582 ms total bake (a02 needed 1-5 s).
7. **THE SEA STANDS UP as the arrival.** A side view at the bottom: the chest on the bared floor, two curling walls of sea surging up in 560 ms, the far side of the funnel rising behind (760 ms) with our own ship on its crest. It is new (no hole, no whirlpool from above), it has scale (the tiny ship), and it keeps moving (climbing current, peeling spray, motes, a gem glint).
8. **One pixel size for the entire film** (k = 4). The r2d chests are 80x68 and 80x71 art px, so at 4x they are 272 and 284 px tall with no scaling at all. Rule 2 (chest ≥ 1/3 of the screen) and rule 3 (one pixel size) are satisfied by the same choice. Pick k from the chest sprite's height.

## What FAILED, or is still weak (honest)
1. **The arrival walls are code texture**, not drawn water: stripes plus a wobble. They read as standing sea in motion, but a still frame looks like textured rock with a foam rim. They need a drawn wave-face texture (3-4 frames of churn) from an art helper.
2. **The MYTHICAL picture is mine, not the winner of round 2.** It is a clean a07 eclipse, but it is static compared with a real MYTHICAL set piece. The shatter needs the REAL final MYTHICAL frame fed in (any 320x180 canvas works).
3. **The frozen grey world, 2,900-3,700 (800 ms), has only the counter moving** (motionlint: STILL). It is on purpose, but the counter is ~40 px tall on screen, so the motion is small. The counter could leap to the centre of the frame (a01) for its strain.
4. **The crack in the black has a small "flower" of ring cracks at the centre** (rings 0-1 borders), which reads a little like a cell or a flower, not an impact point. Radials only, or a 3x3 star core, would be cleaner.
5. **The throb's light leak is subtle.** The sea behind is dark navy at r > 40, so "lift by 3 steps" still shows little. It needs a brighter leak, or a crack phase that lasts longer.
6. **At the burst the flying shards show their full cell outlines** (foam and teal edges): a brief web for ~150 ms (9,200-9,300). It reads as glass breaking, but a little busy.
7. **The landing cut** (12,600) is honest but abrupt. We fall into black, then flash, then we are on the floor. A drop of the chest from above into the floor shot (with the camera's motion continuing downward) would make the landing a physical hit.

## Surprises
- The hash-cell foam lanes changed the maelstrom from "galaxy" to "water" with ONE change of aspect ratio (cells long along the arm, thin across it).
- A 1 px offset in a "rest" pose (the jolt) breaks the one-screen-point rule silently. Check the death pixel and the lamp pixel numerically, not by eye.
- Resting shards drawn as plain black looked fine in stills but made a 2-frame dip to black in the strip. Only consecutive frames catch this.

## The 3 things the next army should try
1. **Feed the real MYTHICAL winner into this shatter** (b03/b04/b05's final frame at 320x180). Keep the rule: only the gem and the counter keep colour in the grey.
2. **Use the log-spiral fall for EVERY camera travel into a vortex** (a whirlpool, an eye, a portal), and try it for b07's spiral-out too (run Z backwards). Try a short 300 ms "camera keeps falling" into the floor shot: the chest drops into frame from above and lands on L.
3. **Give the arrival a drawn wave-face** (curl, churn, 4 frames) and one more layer of scale: crew silhouettes on the ship on the crest, or a second ship. Let the counter's return pour teal drops into the floor.

## The 3 things it should never do
1. **Never zoom pixel art for a fall.** Either compute the field per pixel (self-similar shapes such as log-spirals and rings) or cut. Stepped zooms read as slides.
2. **Never let the old world's last light and the new world's first light sit on different pixels.** Measure both (here art (160, 90)). Re-check after every pose change.
3. **Never colour the lock teal before the black** (a02 did). The first teal pixel of the film is the most valuable pixel in the game. Spend it in the black, nowhere else.

## Numbers worth reusing
- Shot canvas: 320x180 at k = 4. L = (160, 90). Chest top-left (120, 52) for rung 6, (120, 50) for rung 7 (gem at (40, 38) / (40, 40) in the sprite).
- Freeze 200 ms in colour, then the drain in 2 steps (80 ms apart). Counter cracks every 200 ms, shake amplitude = cracks + 1 art px, shatter at +680 ms. World cracks 5 x 110 ms (radii 16/42/80/130/all). Hold 250 ms (1 px separation, every third piece trembles at 33 ms).
- Fall: release outer -> inner over 640 ms + rand(180). Sag 1 px for 90 ms, then gravity 0.00085 x (0.8-1.3) art px/ms². Drift 0.01-0.04 px/ms outward. Spin 0.05-0.14°/ms, snapped to 15°, max 120°.
- Last light 860 ms (cross, then plus, then 1 px, then dark). Black 1.03 s. Lamp 300 ms, then breaths at 75 ms. Black crack 5 x 140 ms (radii 10/26/55/100/all), throb 300 ms at 66 ms. Burst 35 ms per ring, speed 0.22-0.36 px/ms + 0.0012 px/ms², kick 4 art px over 300 ms.
- Fall: 3.0 s, `Z = 3.78*p^2.3`. Arrival: walls rise in 560 ms (ease-out), far wall in 760 ms. Word flies 750 ms with k², lands within 70 ms, 2 inverted frames, then a 3 px kick over 360 ms.
