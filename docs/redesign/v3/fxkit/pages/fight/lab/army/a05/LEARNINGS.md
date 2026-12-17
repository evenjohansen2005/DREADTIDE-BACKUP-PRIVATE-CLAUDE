# a05 LEARNINGS: MYTHICAL / BLOOD NIGHT (for army round 2)
Written 2026-12-16 ~18:05 UTC by Opus 5.5 (soldier a05). Honest. Times refer to film.mp4 (13.0 s, 30 fps).

## The versions (none of them kept as separate files; all were filmed or shot at key frames)
1. **v1** (the first build, 14.0 s): this already had the whole beat list.
   - Clouds were jagged "stalactite" bands (a sine-edged mass). They read as MOUNTAINS hanging from the sky, not clouds.
   - The sea wall was filled with per-pixel noise in 4x8 blocks. It read as pink rubble.
   - The blood remap mapped the deck to mid red (#58122C to #7A1C38), so the deck was a flat salmon-red floor: a "red tint", not a night.
   - The foreground sail came out bright salmon and stole the eye from the chest.
   - The moon sat behind the far ship's sail.
   - A bug moved the black-flash chest silhouette 12 px too high.
2. **v2**:
   - The deck was remapped darker (the blood ramp's top end pushed out to luminance 0.92, the foreground layer to 1.05). The night became a NIGHT.
   - Coins from LEGENDARY's coin rain were left lying on the deck.
   - A red pool of light now sits under the chest after the hit.
   - The cut-in panels were moved off the counter.
   - Tried a final cut to a x3 close on the landed chest. Thrown away: at x3 the moon is cut in half at the frame's top edge, and the close shot loses the world, which is the whole point of MYTHICAL.
3. **v3**:
   - The timeline was tightened by 500 ms in the grey phase. motionlint found 2300-2867 ms STILL: a dead half-second after the drain.
   - Clouds became billows: overlapping discs drawn top to bottom, each with 3 lighter discs offset up-left.
   - The clouds PART around the moon in the red phase. Before that, the moon was hidden behind them.
   - Spray now streams left off the wave crests.
4. **v4 (kept)**:
   - The pre-hit chest is red-lit, not grey.
   - The clover fire uses fat 5-px tongues; v3's 1-3 px tongues looked like GRASS.
   - The LUCK label moved under the number, so the fire has room above it.
   - Outline bakes no longer draw a line at the image edge.
   - The storm stays in the final hold. It used to vanish and leave an empty sky.

## What WORKED (and why)
- **The black-flash pair at the hit (6633-6733).** Two frames of black silhouettes on #C8183E, then two frames of 1-px #FF2E63 outlines on black. It is the strongest single moment in the piece. It works for three reasons:
  - it is the first time the whole frame becomes a graphic;
  - the chest's NEW crowned outline is seen first as a shape (the new form is a silhouette before it is a colour);
  - the world comes back from it TILTED, so the tilt is hidden under the flash and the eye never sees a rotation happen.
  - Shift the two frames in opposite directions (+3 px, -2 px). It reads as a jolt.
- **The tilt, 6 degrees, rotated at art resolution (640x360) with nearest-neighbour, then scaled x2.** One pixel size holds even when tilted. The jaggies on the planks read as "drawn tilted", not as broken. Pad every layer by 48 px (stretch its edge columns and rows) so no corner opens up. Change the angle only in steps under a jolt (6, 3, 1, 0). A smoothly changing angle would shimmer every frame.
- **The kraken entering for a reason.** The arms (shared kraken_arm.png) rise in 800 ms right after the hit. The eye (kraken_eye.png) surfaces 30 px and opens over 4 frames (closed, crack, half, open at 150 ms each). Both sink back in the settle. Between 6750 and 9400 the frame is full but readable: eye above the chest, arms at the edges, word at the top, faces in the corners. Answers his 182 tentacle complaint directly.
- **The cloud-shadow drain (2100-2620).** A hard, jagged vertical edge races right to left across the whole world (drawn in 4-row strips of the gold render over the drained render: crisp, no clip paths). It is a READABLE event, "a cloud passed over the sun", where a fade is just a fade. The gold motes then stop and fall as grey specks (900 ms). Cheap and very legible.
- **The match cut gem -> moon (4150-4900).** A red jewel in a gold bezel grows a slit pupil over 6 frames (55 ms each), then a hard cut to a red moon of the same size in the same place. Both inserts are drawn at x2, not by zooming, so the pixel size stays the same. The rhyme then lands a third time when the kraken's slit eye opens above the chest. Gem, moon and eye: three red circles. Of everything here, this beat is the most "cinema, not a game UI".
- **Lightning DOWN** (5 baked bolt sprites, midpoint displacement in 6 passes, a 3-px #7A0E2A body, a 1-px #FF2E63 line and a #FFD0D8 core under it, 3 short branches, a splash). Flickering on the pattern [1,1,0,1,1,1,0,0,1,1] per 33 ms reads as real lightning. It is thin, so it does not count as a big brightness flip.
- **The hush.** For 300 ms (6300-6600) the rain is frozen mid-air and only the lock glows. The rain clock simply stops (`rt` is held). On consecutive frames it looks like the world holding its breath. It costs nothing.
- **The shared art.** The busts (wind_redhigh row 3) in the tilted panels (mask col 5, speed col 4, border col 3) gave instant, good-looking terror faces. One afternoon of an artist saved every soldier a day.

## What FAILED or is weak (and why)
- **THE WEAKEST: the sea wall.** It still reads more like rolling pink hills than a wall of water.
  - What I tried: claw crests every 62 px, a power-curve shading (gamma 2.2) so it is dark low and light at the top, 340 vertical streaks, spray blown off the crests.
  - What is still missing: (a) a huge curling breaker that leans OVER the ship (a silhouette that overhangs); (b) the wall's face must MOVE downward visibly (the streaks scroll only 8 px); (c) it should be darker than the sky behind it, so it reads as a mass.
  - Next army: draw the wall as 3-4 hand-shaped giant waves (Hokusai) with overhanging lips, not a band with bumps.
- **The chest is small in the wide shot** (80x68 art px x2 = 160x136 screen px, 19% of the height). MYTHICAL's power here is the WORLD, so I chose the wide. But he has said "the chest look tiny" (164).
  - At the climax the panels are bigger than the chest.
  - A x3 wide would crop the moon and the eye.
  - Unsolved. See "try" 1 below.
- **The UI is drawn at 2 screen px per art px while the opener's world is at 3.** For 2.1 s the counter's pixels are smaller than the world's. Strictly, that breaks one pixel size per frame. In the wide (most of the film) both are 2.
- **The grey phase (2100-4150) is the slowest stretch.** It has real content (clouds, rain, wind, pennant, shoal, shadow), but it is all small and dark. On watch.png it looks like a grey slideshow. The shoal fish are 12 px and the shadow is faint, so the omen reads only if you look for it.
- **The opener's strain (1300-2100) is invisible on watch.png:** 2-3 px of sinking and a 1-px tremble. This is the "symmetric suspense" beat, and it needs a bigger body: a squash, the lid lifting a pixel, light leaking.
- **Bubble clouds.** The disc billows are readable but too round and regular: cartoon cumulus, a little "soap bubbles". Mix in flat-bottomed anvils and torn scud.
- **The fire on the counter is small** (a 15-24 px flame on a 22 px number). It reads as fire at full size, but it is lost on a contact sheet. That is fine for "burns behind the action".

## What surprised me
- How much **the black pair + tilt** outperforms everything else. Two cheap frames did more than 4 s of world-building.
- **Luminance remaps are too uniform.**
  - A pure "map luminance to a red ramp" makes everything the same red.
  - The fix was a per-layer range (deck mapped darker than sky, foreground darker still) plus a 0.08 mix of the original colour.
  - Depth by darkness: near = darker = silhouette. That one parameter turned "red filter" into "night".
- **motionlint's STILL report caught the dead half-second after the drain** that I had not noticed on the watch sheet. Run it every round.
- **The cut-ins steal salience easily.** At 2x they are 232-328 px panels and fill the frame. The 260 ms stagger and different entry sides keep them readable. But the chest needs its own light (the pool, the embers) to stay the focal point.
- **The match cut needs NOTHING moving across the cut.** It works because the circle stays put.

## The 3 things the next army should try
1. **A closer, bigger chest without losing the world.** Try a x3 shot that frames the chest LOW with the eye filling the top. Move the moon into the eye's shot, or drop it after the match cut. Or keep x2 and redraw a larger MYTHICAL chest (100+ art px tall) just for this tier: "it grows one step at MYTHICAL" (loop 2) was the plan.
2. **Hand-drawn breaking waves** for the wall, overhanging the ship, with a falling lip during the hold. Make the wall the biggest SHAPE on screen at 6000 ms, so the hit has something to break.
3. **Reaction-first at the drain.** The captain's face, lit gold from below, goes grey and then red from above IN the cut-in, before we see the world change (C1 #25). The busts row 2 (terror_redhigh) and row 1 (goldlow) exist. A face would make the 2 s grey phase emotional instead of slow.

## The 3 things the next army should never do
1. **Never fade between lights.** Use hard wipes with a direction (shadow sweeping across, light pouring down) or hard steps (3 at most). A fade makes MYTHICAL look like a filter, and LEGENDARY and MYTHICAL blur again.
2. **Never put the kraken on screen without a job.** Here the shadow passes during the omen, the arms and eye come only between the hit and the settle, and everything sinks in 1 s. His 182 complaint is exactly about an idle tentacle.
3. **Never zoom or rotate smoothly.**
   - Change the zoom only by whole steps on a cut or a flash, and the tilt only by fixed angles on a jolt.
   - Rotate at art resolution and scale by an integer after.
   - A rotation drawn straight to the screen makes 1-px jaggies on 2-px pixels: mixed pixel sizes, which he will see as "not really 2D" (174).

## Numbers worth copying
- **Palettes:**
  - BLOOD ramp: #07020A #140410 #26081A #3C0C22 #58122C #7A1C38 #A02A46 #C84058.
  - Wall: #0E0208 to #7A1C36.
  - Foam: #B8344E #FF8A9A #FFE4E4.
  - Ink: #040006. Pale (in place of white): #FFD0D8.
  - Clover fire: #2E7D32 #6BE35A #C8FF6A #E8FFB0.
- **Remap ranges (lo / hi luminance; mix = share of the original colour kept):**
  - sky: 0.03 / 0.70;
  - deck: 0.03 / 0.92;
  - foreground: 0.03 / 1.05;
  - mix 0.08 for all three;
  - gold: 0.04 / 0.70, mix 0.35 on the deck.
- **Shake:** 5 art px, alternating x, y = half of x, halving every 120 ms, 600 ms in all.
- **Letterbox:** 8% before the rise, 10% at the hush, 12% after the hit.
- **Durations:** charge (drain to hit) 4.5 s; hit pair 140 ms; witness and faces 2.9 s; settle 1.4 s; hold 1.5 s.
- **Performance:** everything is baked at load. Each frame draws 1-2 world renders (736x456) and one rotation. No ctx.filter and no getImageData per frame.
