# a02 LEARNINGS: THE BREAK, SHATTER (for army round 2)
Opus 5.5, soldier a02, 2026-12-16 18:20 UTC. These are honest notes: what I built, threw away, measured and would do next. Times are ms in film.mp4. "art px" = 1 pixel of the 640x360 buffer (2x2 on screen).

## The versions (7 films, each judged on watch.png plus strips of 36 consecutive frames)
1. **v1** (one shatter into black, then the eyelid-less pixel, crack, burst and word). It worked end to end on the first film. Problems:
   - The MYTHICAL ray fan (radius 330 art px) turned the whole frame into a red pinwheel and buried the deck.
   - The cracks were straight polygons that read as a SPIDER WEB / bicycle wheel.
   - The chest's lock was at y 267 but the maelstrom's eye at y 184, so the burst opened 83 px away from where the eye was looking.
   - The black lasted 1.7 s (I estimated when the shards would be gone instead of measuring).
2. **v2**:
   - Jagged SHARED edges: each edge is a seeded polyline used by both cells and by the crack drawing, so the cracks exactly match where the pieces later separate.
   - The chest floats with its lock at (320,184), the maelstrom centre.
   - The fan shrank to radius 165.
3. **v3**: tried contrast-stretching the grey. The image went almost black, because the blood-night world has low LUMINANCE (red has little green). Fix: rank by 0.7·max(R,G,B)+0.3·mean, stretch between the 2nd and 97th percentile, and quantise into 5 greys (#0C0D12..#BCC0CC). Now the frozen frame reads like a photograph.
4. **v4**: the kraken's eye moved IN FRONT of the far rigging. Behind the ship, the ship's flag crossed its pupil.
5. **v5**:
   - A glass glare sweeps the grey frame before the cracks.
   - The quiet lamp is legible: 1 px plus a dim halo, held 300 ms, then breaths in 50 ms steps.
   - The black-glass cracks are radial only, with one small ring. With all the rings they were a web again.
   - The cracks throb.
   - The word is bigger (80 px font).
   - The word pieces slam home TOGETHER: ease k², each piece's end time staggered by only 0-70 ms.
6. **v6**:
   - Retimed so the black is 1.27 s (measured by counting non-black pixels per frame).
   - The diagonal shine on CALAMITY became wavy SEA-CURRENT lines.
   - Fixed a draw-order bug: the 2-frame lock flash was drawn UNDER the word layer and was invisible.
7. **v7 (final)**: added a visible RESOLVE (the seal surges at 2,400) before the counter rolls backwards. In v1-v6 the backward roll started 550 ms before the freeze, inside the "symmetric" strain. That was a tell before the resolve, which breaks the ratchet.

## What WORKED, and why
1. **The falling shards carry pieces of the frozen moment** (5,000-6,300). Fragments like "MYTHI", "CAL", "x965", the captain's terrified eyes and the kraken's pupil tumble past. This is the strongest image in the piece. The world you were just in is physically broken and falling, and you can still read it. It only works because the frame was FULL of readable things before the freeze (a word, a counter, a face, an eye). An empty frame would shatter into anonymous grey triangles.
2. **One screen point for everything.** The lock, the crack origin, the last falling piece, the teal pixel, the burst point, the maelstrom's eye and the CALAMITY chest are all at (320,184). In the black, the eye is ALREADY where the pixel lights. This was the single most important fix between v1 and v2.
3. **Grey plus ONE colour.** At 3,400 the whole frame is 5 greys and only the lock is teal. That is the first leak of CALAMITY's palette, and it is honest because CALAMITY is already decided. Colour as the cause is clearer than any effect.
4. **Two shatters with OPPOSITE physics.** The old world falls DOWN under gravity, outer rings first, and the chest last, as if the world crumbles toward its cause. The black bursts OUTWARD from the centre, pushed by light. The same tool with an opposite direction gives an opposite emotion (death, then birth).
5. **Jagged shared edges** (polylines subdivided every ~11 art px, ±min(9, seg·0.55) px offset, seeded by the edge's end points). The cracks and the shard outlines are the same lines, so the moment the pieces move apart the viewer sees "those cracks were real".
6. **Black glass shards with a foam edge facing the light and a teal rim** (9,000-9,500). The opening looks like light pouring through broken glass, with no blur and no alpha.
7. **The dead stop in FULL colour for 6 frames before the grey.** The freeze is felt as a freeze, because the rain, embers and shake were moving a moment before. Going straight to grey would read as a filter, not a stop.
8. **Word shards accelerating IN (k²) and all landing within 70 ms** at the lock. An ease-out version (v1-v4) assembled early and then sat for 250 ms before the lock, which killed the snap.
9. **Measuring instead of estimating.** Counting non-black pixels per frame found the black was 1.68 s when I believed it was 1.2 s.

## What FAILED, and why
1. **Concentric ring cracks read as a spider web**, even when jagged. In the black-glass phase I kept only the radials plus ring 0-1, and it reads as cracked glass with light bleeding. In the grey phase the final stage still draws every edge (it must match the shards), and for about 200 ms it is still a bit webby. Next time use fewer rings with arcs only near the impact, or Voronoi cells for the outer part.
2. **The MYTHICAL setup is the weakest part of my film.** The ray fan wedges are big flat triangles, the deck is a monochrome red ramp, and the chest is only 160x136 screen px (19% of the frame height) because the one-pixel-size rule stops me scaling it. The shatter is only as good as the frame it breaks, so in a real build the a05/a06 MYTHICAL frame should be the input.
3. **The 2-frame two-tone impact at the burst is mostly hidden**, because at k=0 the black shards still cover the frame. It only shows in the opening hole. Either drop it or make the impact frame the first 2 frames of the hole only, on purpose.
4. **The fall cuts in the maelstrom** (11,150 / 11,800 / 12,450) are hard cuts with thin foam streaks over them. They read as zoom steps, not as a camera falling. A real cover (a passing wall of foam, a full-width spray band) is needed.
5. **The bake time.** Rotating about 60+60 shards x 8 angles in JS, plus the word shards, takes 1-5 s on page load (it varied by run). In the game, the shard rotations should be pre-rendered offline to a PNG atlas, or baked in a worker during the boss fight. The rotated shards themselves are cheap: live playback ran at 60 fps median.
6. **The surge mark at 2,400 is small** (a 26 px cross plus a ring on the lock). It is honest, but easy to miss. The resolve of the last seal should be a bigger, clearer beat. That is a11's seal-snap grammar.

## Surprises
- The red world has low luminance, so "make it grey" needs a red-aware brightness and a percentile stretch, or everything goes near-black.
- A 1-art-px teal pixel (2x2 screen px) in black is easy to miss in a contact sheet. A dim 1 px halo (#0B5E66) makes it findable without making it "bigger than one pixel".
- Reading the counter's digits rolling backwards in grey shards later ("x965") is a nice accident: the broken luck number falls with the world.
- motionlint flags the shared maelstrom ring animation as about 100 "hard cuts", because every pixel changes every frame. The tool's cut threshold does not fit full-frame texture loops, so judge those by eye.

## The 3 things the next army should try for this piece
1. **Feed it a REAL MYTHICAL frame.** Take a05's or a06's final MYTHICAL frame as the frozen picture, so the shards carry the best art of the game (woodblock shards would be stunning: black/blood/bone pieces falling into black). The shatter code takes any 640x360 picture.
2. **Make the shards fall in DEPTH order with parallax.** For example, the captain's panel and the word fall first and fastest (near the camera), and the sea and sky fall last and slowest. Give each shard a 1-2 px darker "thickness" edge on its trailing side, so it reads as glass with weight. Also try the last piece (the chest) pausing for 200 ms alone in the black before it drops.
3. **Try the second shatter as a SLOW crack, then a FAST burst.** Hold the cracked black for 600-800 ms while light leaks through the cracks only (the maelstrom visible only inside the crack lines, as a mask), then burst in 300 ms. That gives a real "light behind the glass" phase. Also try the CALAMITY word forming from the SAME black shards that just flew out (they turn around and come back as the letters): one object, three jobs.

## The 3 things it should never do
1. **Never shatter an empty or busy-but-unreadable frame.** If the frozen frame has no word, face or eye in it, the shards become anonymous triangles. Freeze on a frame with at least 3 readable things.
2. **Never let a CALAMITY-only signal (a teal pixel, the counter rolling backwards, a crack) start before the visible resolve of the step.** The strain must be identical on success and failure up to that frame. (I got this wrong for six versions and only caught it on the honesty pass.)
3. **Never use straight-edged, regular radial-plus-ring geometry with light lines.** It reads as a spider web or a bicycle wheel, not as glass. Use jagged, shared edges, dark crack cores with a one-sided glint, and few rings.

## Numbers worth reusing
- Freeze: 200 ms in colour, then 100 ms at 2/3 grey, then grey. Glare band 22+5 px wide, slope 0.55, crossing in 320 ms.
- Cracks: 5 stages x 120 ms. Hold 200 ms with 1 px separation and a 1 px tremble on alternate frames.
- Fall: release outer to inner at 150 ms per ring + rand(320) ms; the centre piece +300 ms. Gravity 0.00085 art px/ms². Outward drift 0.02-0.05 px/ms. Spin 0.05-0.14 °/ms, quantised to 15°, max 105°.
- Black: 1.0-1.3 s (measure it). Lamp: 1 px with a halo for 300 ms, then breaths in 50 ms steps.
- Black-glass crack: 5 x 130 ms, then a 260 ms throb at 66 ms. Burst: speed 0.22-0.36 px/ms + 0.0012 px/ms² acceleration, 35 ms per ring from the centre, kick 4 art px decaying over 300 ms.
- Word: 18 shards, 240-400 px away, k² ease, all landing within 70 ms. Then a 2-frame two-tone lock and a 3 px kick decaying over 360 ms.
