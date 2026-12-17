# b07 LEARNINGS: THE BREAK v2 "SWALLOW" (for army round 3)
Written 2026-12-16 18:40 UTC by Opus 5.5 (soldier b07). Six builds. Four full films judged on watch.png and strip.png (consecutive frames), plus two snapshot sheets. Versions are kept in my scratchpad only, not in the folder.

## What I tried, in order
1. **v1 (snapshots).** a04's swallow at k=4 over my own blood-night composition: the eye right BEHIND the chest, the moon, the counter, MYTHICAL on the deck. Then a procedural log-spiral maelstrom and an abyss arrival.
   - The counter covered the kraken's pupil, so I moved it top-left.
   - The moon sprite and the pulled moon did not match, so one procedural `moon(k)` now draws both.
   - The maelstrom was a perfect graphic lollipop swirl that did not read as water.
   - The fall ended on 300 ms of BLACK (the core filling the screen): a second black, which is banned in spirit.
   - The arrival had a flat rectangle "shelf" under the chest that read as a plinth (a03's warning), and the landing impact was a full-screen teal frame (a brightness flip).
2. **v2.** Water texture for the maelstrom: a low-frequency wobble on the arm phase, thin flow lines (`frac(u*9) < 0.12` gated by a sin-product noise), and a dimmer brightness ramp. It now reads as water.
   - The arrival got a dune instead of the plinth, a sunken anchor, kelp, surface beams and boulders.
   - The landing two-tone went from inverted (dark -> teal) to normal (bright -> teal).
3. **v3 (film 1).** The eye's core became a dim THROAT: the spiral continues inside rc at palette levels 0-3 and fades to void at depth. The fall now ends on a navy tunnel, not black.
   - Verdict: the fall was continuous frame to frame, but the first ~1 s (z^1.9 easing) looked identical to the hold.
   - The 6% foam rim at full zoom was a heavy white donut.
4. **v4 (film 2).** Changed the zoom to `0.35k + 0.65k^2`, the fall to 2.0 s, the foam rim to 5% plus a 11% teal band, 420 flecks, and streak length tied to the fall speed.
   - Removed the two-tone impact at the throat -> arrival cut: two brightness flips in 66 ms. A plain dark-to-dark cut is cleaner.
   - The arrival pan now starts at camY 60, past the ugliest part of the funnel.
   - Moved the ship to the lower-left rim: at angle -2.3 it was off-screen and nobody saw it.
5. **v5 (film 3).** The moon is drawn OVER the chest so it goes in through the lock (it used to vanish behind the chest), with a 3 px gulp.
   - Exhale tiles in flight carry a teal or foam spark. Without it, the first 300 ms of the exhale were invisible, because the far tiles (first out) are dark calm sea.
6. **v6 (film 4, final).** Life in the end hold (the chest floats 1 px, bubbles from its seams, wandering glints, the shaft breathing in 2 hard steps) and the counter label fix.

## What WORKED and why
- **Exact time-reversal = the mirror reads instantly.** Each tile gets `xs = exA + (drainB - (s + dur)) * 0.72` and flies `spiral(tile, 1 - v)`. The S-arms of the swallow (4400-4800 ms) come back as teal S-arms (7700-8000). The eye recognises the shape before it recognises the colour.
- **The spark on each exhale tile** (1 px teal/foam at the tile's position while v < 0.75, on ~1 in 4 tiles). The exhale reads from its first frame instead of 300 ms late.
- **A per-pixel log spiral solves the continuous fall at one pixel size.**
  - Precompute LR = log r and TH = atan2 per art pixel once (57,600 floats each).
  - Each frame: `lw = LR - log z`; `u = TH*3/2π + 1.45*lw - spin + 0.09*sin(5TH + 6lw - 2.3spin)`. The palette level comes from the radial brightness, the arm band (`frac(u) < .06/.2/.34`), the flow lines and a 4x4 Bayer dither.
  - The cost is about 4-6 ms a frame, and filming 510 frames took ~105 s.
  - Zooming a log spiral looks like rotation (self-similar), so the FALL is sold by the non-self-similar things: the eye (fixed radius 7 art px) growing to fill the screen, the outer calm sea receding, the radial foam streaks lengthening, and the ship carried off.
- **The throat instead of a black hole** (a dim spiral at levels 0-3 inside the rim, fading to void at depth over 2.6 log units). There is no second black, it reads as a tunnel, and it avoids round 1's "chest in a black hole" picture.
- **The moon as the last piece**, pulled whole and shrinking over the chest into the lock, then a 3 px gulp. It gives the swallow an ending you can read.
- **The heartbeat as navy rings** (#16244a, then #0B1026; radius 2 -> 36 and 2 -> 24 over 260 ms, 180 ms apart). It is visible on #05060a, it is not teal (so the pixel stays the first teal), and motionlint shows it splitting the black into 800 + 767 ms.
- **The honesty check was built in, not bolted on.** Every post-resolve change reads `OUT === 'cal' && t > TL.x`, and the frozen clock is `min(t, resolve)`. Result: 67/67 frames (0-2200 ms at 30 fps) are pixel-identical between `?outcome=myth` and CALAMITY; the first difference is at 2233 ms, the first frame after the resolve.

## What FAILED or is still weak (be strict)
- **The exhale's middle (8100-8700 ms) is noisy.** Hundreds of tiles in flight over the centre make a ragged grain before the eye forms. It reads as "unfurling", but it is not beautiful. a04 had the same flaw. A fix to try: the inner tiles travel faster, or only every 2nd tile flies while the rest fade in.
- **The funnel at the start of the arrival (11700-12100) reads as a striped cone or a "drill".** A per-row stripe function with a limb shade is not enough to look like a hanging column of water. It wants drawn art (3-4 frames, foam sheets peeling off).
- **The arrival is calm, not spectacular.** The composition is clean and big (chest 284 px, word under, counter top-left), but the abyss is dark navy with thin details. Motionlint still finds 534-667 ms "still" runs in the hold (the sparks and bubbles are too small to count). It is a good HAND-OFF, not a peak.
- **The MYTHICAL stand-in is static before the resolve** (rays, rain and 2 bolts). That belongs to b03-b05, but this break only lands with a big MYTHICAL in front of it.
- Near-black runs ~1.9 s in total (the gem dying 350 ms + black 1,250 + pixel 350). The rule is met (the true black is 1.25 s), but a viewer may feel it longer.

## What surprised me
- Making the exhale the EXACT reverse was better than any designed exhale. The order (far first, eye last) also means the eye forms LAST, exactly on the point where the gem died: the link lands twice.
- The best fix for the fall was not making it faster. It was making the early fall DIFFERENT from the hold (the linear term in the zoom curve, and streaks that appear at once).
- Removing an impact frame made a cut better. Two flips in 66 ms read as a glitch; a dark-to-dark cut reads as "we came through".

## The 3 things the next army should try
1. **Drawn art for the abyss funnel** (a hanging water column, 3-4 frames, foam sheets peeling off, a ragged tip), and one big sea creature or ruin silhouette in the abyss that MOVES slowly, so the arrival hold has a second focal life.
2. **Fix the exhale middle**: inner tiles fly 2x faster, or the swallow tiles near the chest (which were hidden behind it on the way in) skip the flight and fade in place.
3. **Use the log-spiral zoom for every "fall into X"** (its cost is tiny and its pixel size is constant). Try a 1-2 frame whole-screen spin-blur (a palette shift along the arms) at peak speed to sell velocity.

## The 3 things the next army should never do
1. **Never end a fall on a black core that fills the screen.** It is a second black. Make the inside of the eye a dim continuation (a throat).
2. **Never put two brightness flips inside 70 ms at a cut** (an impact frame on top of a dark-to-dark cut). It reads as a glitch.
3. **Never draw an "eaten" object under the eater.** The moon vanished behind the chest until it was drawn over it. Anything entering the keyhole must be drawn on top and end on the gem.

## Numbers worth reusing
- k=4 (320x180) for the whole film. Gem point (160, 92). r2d rung 6 at (120, 55), rung 7 at (120, 53).
- Swallow: drainA 3250, drainB 5150, start ∝ sqrt(max(0, d - 40)), travel 420 - 140·d/dmax, turn 1.9 rad. Exhale: time factor 0.72, travel 0.85x.
- Black 1,250 ms; lub +450, dub +630; pixel 350 ms (1/3/1/3 px).
- Fall: 2,000 ms, z from 1 to 27, eye radius 7 art px, foam rim 0.05 log, teal band 0.11 log, throat depth 2.6 log.
- Arrival: tilt 120 px over 750 ms (ease in-out); drop 250 ms (quadratic); impact 2 frames; word from bubbles 520 ms plus 420 ms travel.
