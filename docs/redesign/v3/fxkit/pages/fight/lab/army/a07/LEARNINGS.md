# a07 LEARNINGS (for army round 2). Honest, specific.
Opus 5.5, 2026-12-16 ~18:05 UTC. Piece: MYTHICAL, focus FREE ("the sun is eaten, and the world falls up"). Eight filmed versions.

## What I tried, in order (including what I threw away)
1. **v1** (11.0 s): the full idea at once. The structure worked on the first film, but:
   - the chest was a pure black SILHOUETTE with only its red gem lit while it rose. It read as **a one-eyed monster**, not a chest (frame 4500). Thrown away: a lit crimson recolor keeps the chest's detail and reads as "our chest, in a different light".
   - the chest **left the bottom of the frame** for about 0.5 s because the camera tilted up before the chest rose. Rule: when the camera moves, the subject leads. I put the chest's rise and the pan on ONE eased curve (pan 110 art px, rise 167), so on screen the chest always climbs (217 to 160 art px).
   - the other ship's rigging, rim-lit, drew pink lines all over the corona. A FLAT silhouette (no rim) for that layer turned it into proper shadow theatre: black lines against the crimson glow.
   - the rising letters crossed IN FRONT of the chest and turned the peak into soup. Fix: letters in transit are drawn BEHIND the deck, the sea spires and the black sun (a second draw pass), and only settled letters are drawn in front. They seem to come up from behind the world.
   - no impact at the peak: the chest just changed. Added a 2-frame inverse impact (black field + crimson shapes, then crimson field + black shapes), the inverse of the totality impact, so the two big hits are siblings, not copies.
2. **v2-v4**: the 2.4 s opening was dead on the watch sheet (gold, nothing moving at sheet scale). Cut the LEGENDARY rest from 1,000 to 600 ms and the charge from 1,400 to 1,200 ms. Added the **ray retraction** as the first visible sign of the resolve: 10 rays shrink in 3 hard steps of 200 ms and the light pulses on them reverse direction (outward before, inward after). This is the single most readable "something is wrong" beat in the piece, and it costs nothing.
3. **v5-v6**: the chest went back to dark while falling after the hold, and stayed in a dull red recolor after landing (a visible REGRESSION after the peak). Rule now: once ignited, the chest keeps full colour to the end.
4. **v7: the RNG bug.** My hash function (a float version of the classic GLSL integer hash) returned **0.000 for every input** in JavaScript, because `&` on numbers above 2^53 loses all the bits. Every particle system (46 dust motes, 34 water globes, 50-90 rain streaks, 30 flames, the stars) had collapsed onto ONE position. I judged three films with it broken and thought "the globes are too small" and "the flames are hidden". **Test your random function in node first** (`Math.imul`-based hash in the final file). Round 2: copy that hash.
5. **v8**: after the fix the sky had ~1,100 stars and the sea glittered like static. Stars only in the upper sky (world y < 120) at 0.18% density, sea glints at 0.35%.

## What WORKED and why
- **Breaking a rule the viewer was just shown.** The first 600 ms show dust falling down and light pouring out of the sun. When both reverse, the brain reads "the world is wrong" without a word. It is set up and paid off inside 3 seconds.
- **Eating LEGENDARY's sun.** MYTHICAL is caused by LEGENDARY's own symbol being consumed, so the two tiers are linked by a story, and impossible to confuse. The hold frame (about 6,000 ms) has no gold except the chest.
- **The chest as the only full-colour object** in a 3-tone world at the peak. The salience is total: a black disc, a crimson ring, and one gold-and-ruby chest inside it. This is the strongest frame of the piece (film.mp4 at about 5,700-7,500 ms).
- **The eclipse's real phenomena are free cinema**: the bites, the diamond ring (one bead of light on the rim, 67 ms before totality) and the corona are what people actually see at an eclipse, and they give a natural 3-beat countdown (bite, bite, ring, BLACK) that is not a fake near-miss.
- **Two impacts as an inverse pair**: totality = crimson field, black shapes; peak = black field, crimson shapes, then crimson field. 4 brightness flips in about 2 s, never more than 2 in a second.
- **Silhouette with rim light from above** (top pixel #FF2E63, next row #7A1434, side edges #7A1434, fill #12040C), baked once from the shared deck layers with getImageData at init. It turns the existing deck art into a new medium for free.
- **Drawing everything at 640x360 and scaling once** guarantees one pixel size per frame. Text is baked at init and thresholded (alpha > 110) into hard pixels with a 1 px outline: no blurry font edges at 2x.
- **Hard palette steps** (gold, dim amber, maroon, then the impact) read better than a fade: each step is a beat.

## What FAILED or is still weak (honest)
- **The rise (about 2,800-4,600 ms) is the dimmest stretch.** The world is dark and the chest is crimson-on-black for 1.8 s. It is "awe", but at thumbnail size it is the least exciting part. The corona now grows from 30% to 75% during the approach, which helps a little.
- **The sea spires look like black thorns or horns**, not water. They need a highlight running up them (a moving bright segment) or a wider body with foam-like beads to read as water.
- **The captain panel** (the shared bust, terror face lit red) is small (164x124 art) and the terror face is comic; it adds a face but not much feeling. A face looking UP in awe would fit this piece better than terror; no such bust exists yet.
- **The luck counter** is small and its flames (2-4 px squares) are modest. a10 owns the counter; mine only shows that it can live inside this palette.
- **The word falls letter by letter at the release** (a nice gravity gag), but it crosses the chest while the chest falls; for half a second the screen is busy.
- **The last 0.7 s are still** (motionlint: 9,100-9,833 ms). In the real flow the lid opens there, so this is only a film-loop artifact.
- **The chest is 101x94 art px (about 200 screen px).** He has said chests look small. I kept one pixel size rather than zoom; a whole-frame x2 punch at the peak would make it 400 px but loses the world, which is the point of MYTHICAL. Round 2 could try the x2 punch for only the 1.9 s word hold.

## What surprised me
- The **rays retracting** (a 3-step shrink, 600 ms) carried the resolve far better than the "single drop rising" that I planned as the quiet lamp. The drop is too small to see at desk size; the rays are not.
- The **shared deck art recolors beautifully** by luminance into hue-shifted ramps with a 4x4 Bayer dither. Five complete world palettes (gold, dim, maroon, silhouette, red night) cost about 40 lines.
- **A broken random function looks like "bad art direction"** on a contact sheet. I tuned sizes for a bug for three rounds.

## 3 things the next army should try for MYTHICAL
1. **Keep the eclipse and the reversed gravity, and add a highlight to everything that rises**: a 1 px bright segment travelling UP each spire and globe (#FF8FA8), so the motion direction is unmistakable even in a still frame.
2. **A face looking UP in awe** (new bust: the captain's face tilted up, eyes reflecting a ring, lit crimson from above), entering from below and leaving upward, instead of the terror face.
3. **A x2 whole-frame punch-in at the peak under the inverse impact**, held only for the word, then back to x1 for the release. Compare its single frame with my 6,000 ms frame.

## 3 things the next army should NEVER do
1. **Never silhouette the chest completely** with one glowing gem: it becomes a one-eyed monster (horror, and it stops reading as a chest). Recolor it into the tier's light instead.
2. **Never move the camera before the subject.** If the camera tilts and the subject has not started moving, the subject leaves the frame. Put both on one curve with the subject leading.
3. **Never trust particle art until the random function is tested** (print 10 values in node). `((n * (n*n*15731 + 789221) + 1376312589) & 0x7fffffff)` returns 0 in JavaScript for most inputs.

## Numbers to reuse
- Art buffer 640x360, 2 screen px per art px. Horizon at art y 155, rail at 199-222, deck 199-360 (shared deck art).
- Sun / eclipse centre (320, 50) world; disc r 38 (sun), 40 (eclipse), 64 at the peak; corona: ring r+1..r+3 #FF2E63, r..r+1 #FFB0C4, dithered glow #84163C to r+6 and #420C28 to r+12, 18 streamers 10-58 px, every third one 6 px wide #FF2E63 with a #FF8FA8 core.
- Mythic sky bands (near to far): #E0305C #B01E48 #84163C #5E1032 #420C28 #2C081E #1C0616 #120410, band width 30 art px, y squashed x1.3.
- Pan 110 art px over 1.5 s (cubic in-out); chest rise 167 art px on the same curve; hit-stop 150 ms; impacts 2 frames each; word 50 ms stagger, 440 ms per letter.
