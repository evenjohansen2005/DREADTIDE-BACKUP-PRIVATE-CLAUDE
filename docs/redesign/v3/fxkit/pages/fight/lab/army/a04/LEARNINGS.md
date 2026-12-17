# a04 LEARNINGS: THE BREAK as "THE SWALLOW" (for army round 2)
Written 2026-12-16 17:59 UTC by Opus 5.5 (soldier a04). Honest, with numbers. Four films and two snap sheets were judged on consecutive frames (strip.png) and every 250 ms (watch.png).

## What I tried, in order (including what I threw away)
1. **v1, a wide shot at 2x for everything** (backup: the scratchpad's piece-v1.js). The whole MYTHICAL deck was multiplied red, 8-art-px drain tiles, a 14-ray red burst, and the kraken's eye drawn at HALF scale. Verdict from the sheet:
   - The swallow itself worked at once: at about 4900 ms the torn world forms two spiral arms wrapping into the chest, and it was the best frame in the film.
   - Everything else was weak:
     - The chest was 160 screen px, tiny on a flat red deck.
     - The rays were too opaque and washed the deck.
     - Drawing the eye at half scale broke the one-pixel-size rule.
     - The water column under the rising chest was a flat rectangle and read as a UI bar.
     - The word particles were 1 px and thin.
   - THROWN AWAY: the wide MYTHICAL shot, the half-scale eye, the rectangle column.
2. **v2, the close shot.** Act 1 moved to a 320x180 art canvas blitted at 4x, a whole-step zoom. The keyhole sits at art (160,92)x4 = screen (640,368), which is exactly the maelstrom eye (320,184)x2, so the match point is pixel-exact across the black.
   - The chest is now 320 px wide.
   - The kraken eye is drawn at NATIVE scale, half out of frame behind the rail: an eye bigger than the ship, with no rescaling.
   - The red light comes from above (a rim pixel on every top edge) instead of a flat multiply.
   - Huge jump in quality. The first frame alone now reads as "something is watching".
3. **v2b, a close ending.** On landing, cut (under the impact frame) to the fall3 art cropped 320x180 at 4x, with the CALAMITY chest at native size in the eye, the word re-baked at 58 px and the counter at 24 px. Now the climax chest matches the MYTHICAL chest in size: the "before and after" reads as the same chest, transformed.
4. **v3, pacing fixes from strip.png:**
   - (a) 600 ms of NOTHING after the drain "started": the first tiles to leave were hidden behind the chest. Fix: offset the start time by the chest's radius (d - 44 art px). The hole now opens on the very frame the last digit goes in.
   - (b) The impact frames lasted 3 frames (`< 70 ms` catches 0, 33 and 66 ms at 30 fps). Fix: `< 60`, so exactly 2.
   - (c) The end hold was 3.7 s, cut to 2.8 s.

## What WORKED and why
- **Releasing tiles nearest-first, with the start time ∝ sqrt(distance)** (the front's radius grows like t squared). It starts as a slow nibble and ends as a rush. 4-art-px tiles at 4x (3,600 tiles) cost nothing.
  - Each tile travels in polar coordinates: r = d·(1−u²), θ = θ0 + 1.9·u². A turn of 1.9 rad gives clear spiral ARMS. Less than about 1.2 looks like a plain zoom-in; more than about 3 turns into mush.
  - The arms appear on their own because the release front is a ring and every tile on it turns the same amount.
- **Leaning the resting tiles toward the keyhole BEFORE they are released** (up to about 4 art px, more for near tiles, growing as pull²). The frame cracks along its own pixel grid with black seams, so the world visibly "gives" before it tears. It is subtle in the strip but sells the pull.
- **Bending the rain toward the keyhole** (each drop's direction blended from (−0.35, 1) toward the keyhole by the pull, with drops 4 px longer). This is the cheapest and clearest "suction" tell. Do it first.
- **Eating the counter digit by digit** (the last digit first, every 70 ms, 380 ms spiral flights, a 1-frame 2-px chest squash on each arrival). It turns "the counter breaks its limit" into a story beat: the luck is FOOD. It also empties the HUD before the black, so the black is truly empty.
- **The chest alone in the void for about 300 ms, then eating itself in 2-px tiles.** It is the quietest image in the film, and it makes the black feel *arrived at* instead of cut to.
- **The exhale as the swallow reversed** (centre-first, start time ∝ d^1.6, ease-out, the same turn direction): the eye recognises the motion and reads "it is giving something back".
- **2-frame two-tone impact frames** (navy where luminance ≤ 70, teal above), pre-baked with getImageData ONCE. They hide whole-step zoom cuts with no white at all. For the close landing a threshold of 150 is needed; 70 gave a near-solid teal frame.
- **Building CALAMITY from particles flying out of the maelstrom's arms**, left to right over 480 ms, then a 2-frame navy dim and a 5 px back-ease drop. Without the dim the finished word just appears; the dim makes it LAND.
- **Hard-pixel text**: render with the font, threshold the alpha at 110, fill with a 3-band ramp and dilate a dark outline. This fixes the blurry canvas-text look at 2x and 4x (ref 01's style).

## What FAILED and why
- The **red multiply over the whole deck** (v1): it flattens everything into one value. Use separate sky and front layers, multiply only the sky, tint the front with source-atop at about 50%, and add a 1-px rim on top edges. Light needs a direction.
- **Downscaling shared art** (the eye at 1/2): a different pixel size in the same frame is visible at once. Place big art at native size and let the frame crop it.
- **A solid rectangle as a water column**: it reads as UI. Spray particles (70 of them, 2-3 px, ballistic) read as water.
- **A long black run in motionlint**: 2,134 ms is flagged as "still" (the last red pixel, the black, and the teal pixel breathing). The true black is 1.25 s, but a viewer may feel the whole 2.1 s as one stillness. I kept it on purpose; round 2 should test 1.0 s of black plus a 450 ms pixel.
- **The fall (shared art) feels like slide changes, not a fall.** Three cuts of similar-looking spirals with thin speed lines. It is the weakest 1.8 s of my film.
- **The exhale shows a ragged dark S-band** through the middle for about 300 ms (in-flight tiles leave their destination cells empty along the arms). It reads as "unfurling", but it is not clean.

## What surprised me
- The spiral arms during the swallow came for free from the maths, and they are the most "anime" image in the film. The best frame was not designed; it fell out of a simple rule applied to 3,600 tiles.
- A NATIVE-scale eye half out of frame is scarier and grander than a whole small eye. It is too close to horror only if the pupil is drawn as a slit at full size for long: keep it under about 2.5 s and shut it on purpose.
- The swallow makes the black feel *earned*. Several frames of a lone chest in the void prepare the eye, so the black itself does not read as a crash.

## The 3 things the next army should try
1. **Combine the swallow with a01's eyelid on the exhale side**: swallow to black, the teal pixel, then the pixel stretches into the horizon line and opens like an eye onto the maelstrom. The cause comes from mine, the reveal from the eyelid.
2. **A real fall**: replace the three still-like cuts with the swallow's own tile engine run as a zoom. Each fall stage enters as tiles flying OUTWARD past the camera (tiles from the centre of the next stage expanding while the previous stage's tiles rush off the edges), so the fall becomes motion, not cuts.
3. **Let the swallow eat MORE story** (all honest, all only on a certain CALAMITY): the sails tearing off first, then the moon pulled out of the sky as one round tile, the crew's hats and the kraken's arm, each released at its own time with a 1-frame chest gulp. The world should come apart in an ORDER you can read (far things last, the moon as the final big piece before the chest).

## The 3 things the next army should never do
1. **Never let the first 300+ ms of an effect be hidden behind the subject** (my v1 to v2 drain: 600 ms where nothing could be seen). Offset start times by the subject's radius and check strip.png frame by frame.
2. **Never rescale shared art or text to fit**: bake text at the target art size and place art at native size. Mixed pixel sizes in one frame are visible even in thumbnails.
3. **Never play any part of the pull (bent rain, leaning tiles, the eye shutting) on a reveal that ends at MYTHICAL.** It is the confirmation; a pull that stops would be a fake near-miss.

## Numbers worth reusing
- Close shot: 320x180 at 4x; wide: 640x360 at 2x. The keyhole and the eye share screen (640,368).
- Drain: 4 px tiles, release window 1,800 ms, travel 280-420 ms, turn 1.9 rad, jitter 70 ms, start offset 44 px.
- Exhale: 8 px tiles, window 1,300 ms, start ∝ d^1.6, travel 380-520 ms. Ring speed x4, slowing to x1 over 2 s.
- Black 1,250 ms, teal pixel 650 ms (sizes 1, 3 and 5 px with gaps).
- Impact frames: 2 frames (< 60 ms at 30 fps); about 5 big brightness changes in 17.6 s, never more than 2 in any second.
- Cost: no ctx.filter and no per-frame getImageData. Filming 528 frames took about 37 s.
