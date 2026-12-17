# a06 LEARNINGS (MYTHICAL: WOODBLOCK). Written 2026-12-16 17:59 UTC by Opus 5.5 (soldier a06)
For the next army. Honest, with numbers. All sizes are in art px (1 art px = 3 screen px; the view is 427x240 art px).

## What I built, and the versions I threw away
1. **v1** (first film): the print layers drawn in the order sky, sea, WAVE, eye, ship, deck. FAILED: the other ship's hull posterized to black and sat IN FRONT of the black wave, so the right half of the screen was one black mass. The wave was only visible as a thin crest; the eye was the only readable thing.
2. **v2**: the wave moved IN FRONT of the ship (behind the rail), made bigger (crest from x 427 to x 180, peak at y 2), claws 10-21 px long with a hook (they were 7-14 and read as "commas"). The ship hull mapped to bone with black plank lines every 4 rows instead of black. This is the version that works: wave, eye and chest are three separate shapes.
3. **The gold glow**: v1 used random dither (it looked like sand or TV static). Replaced by a 4x4 Bayer dither with 8 ray wedges: clean, deliberate pixels.
4. **The carving (the tell)**: v1 revealed ALL black pixels of the print in random 2-10 px runs: the solid black sea became a dirty smudge around the chest. v2 revealed them radially from the chest: still a smudge. v3 reveals ONLY EDGE pixels (black pixels with a non-black neighbour), radially, 10 stages in 650 ms: it now reads as LINES being cut into the world (the moon's circle appears in an empty sky, the scale-waves, lines across the chest). Big difference for one rule.
5. **The lightning**: v1 flickered the whole sky black twice in 200 ms = 4 big brightness flips. Cut to one sky flip (2 frames); the second bolt flicker keeps the sky red.
6. **The peel**: v1 used ease-in over 1.1 s: 500 ms of almost nothing, then a rush. v2: the corner lifts 34 px with ease-out (250 ms), HANGS for 150 ms, then a smoothstep/quadratic mix over 900 ms. Much better: the lift is anticipation, the pull reads.
7. **The landing**: v1 ended with 2.6 s of a static dim red scene. Added the chest leap (10 px, 420 ms), the counter pop (6 px, 360 ms) and the red moon. Still the weakest part (see below).

## What WORKED and why
- **Re-cutting the SAME world rather than drawing a new one.** The deck, ship, crates, chest, busts and kraken eye are all the shared art, posterized at bake time by one rule: luminance < ~60-80 = black, strongly red (r - max(g,b) > 70) = red, light = bone, mid = red (for the chest/busts) or hatching/bone (for the deck). Because it is recognisably our ship and our chest, the change reads as "the picture changed", not "we cut to another scene". That is the whole point of technique 17.
- **Printmaking verbs as the beats.** CARVE (the tell), ROLL (the red pass), STAMP (the key block), SEAL (the word), PULL (the exit). Each is a physical, readable motion, and each is a new KIND of event. The press is 3 hits in 333 ms but never confusing, because each hit is a different picture: black-on-red silhouette (2 frames), bone paper with red only (a wipe), full print over-inked (2 frames).
- **The over-inked stamp frame** (the black dilated 1 px for 2 frames, then normal) is a print-native impact frame; it hits harder than the shake alone.
- **3 colours force good looks.** No gradients are possible, so every shape is graphic. The stills at 3.3-7.0 s are the best-looking frames in this piece by far.
- **Moving on 4s (133 ms per drawing)** for the whole print (sea, claws, hair) makes it feel like a moving woodblock, different from our world which moves every frame. Frame-rate as a style marker works.
- **The seal (hanko)** is the most readable MYTHICAL word I have seen us make: red #FF2E63 block, bone letters 34 px font (about 22 art px tall), worn edges (35% of edge pixels removed). It stays on through the peel, which ties the two worlds together.
- **The kraken as the EYE OF THE WAVE.** One shape: the wave that looms over the deck has the eye in its face. It enters with the wave and leaves with the print (fixes "the tentacle is there at all times").
- Performance: everything pre-baked; per frame 1-2.5 ms (only drawImage at whole px and fillRect). motionlint: 0 still runs >= 400 ms, 2 hard cuts (the impact frame in and out, on purpose).

## What FAILED or is still weak (honest)
- **The aftermath (8.7-10.5 s) is the weakest part.** Our normal style after the print looks flat and dim: blood night = the deck luminance mapped to red, which kills the contrast. After the most striking frames of the piece, our own style looks poorer. The landing pop helps for 0.5 s, then nothing happens for 1.8 s. In the real reveal this is where the next beat (open, or the CALAMITY break) takes over, but on its own it sags.
- **The grey drain (1.6-2.35 s) is ugly as a picture** (flat blue-grey). It works as "the celebration dies", but nobody would screenshot it.
- **The wave's hollow** (the sky under the lip) shows the other ship's rigging through it and reads a bit like a red dome; the curl does not yet look like it curls INTO itself. Hokusai's claws are fractal (claws on claws); mine are one row of hooks.
- **The splats** around the seal are small (1-3 px) and few (34): they barely register at 1280x720.
- **The counter in the print** (bone digits, black outline, red outline outside) is muddy; a red cartouche behind bone digits would be cleaner.
- **The counter vanishes** during the red pass and the stamp (2.67-3.0 s) and pops back at 3.0 s. Nobody will notice, but it is an inconsistency.
- **The brayer's first 70 ms barely move** (ease-in-out): the roller should start with a visible kick.
- The triptych covers the chest and the eye for 1.2 s. It reads (the faces cut into 3 colours look great), but it is a cut-in that stops the world.

## What surprised me
- The shared busts and the kraken eye survive the 3-colour cut BETTER than the deck. Faces with big outlines become instant ukiyo-e actor prints. The deck needed its own thresholds (black < 78, bone >= 88) and a separate rule for the hull.
- Edge-only reveal vs all-pixels reveal is the difference between "carving" and "dirt". One line of code.
- The flap of the peel is a big flat bone triangle (light area) and it still does not feel like a flash, because it MOVES and has a hard black edge. Moving light areas are fine; static light areas are not.
- Keeping the WHOLE piece on one 3x grid (deck at 3x, chest at 1:1 art = 3x) was easy and made the chest bigger than the 2x starter (255 x 264 screen px). The posterized layers line up perfectly because everything is cropped from the same 640x360 deck at (107, 60).

## 3 things the next army should try for this piece
1. **Registration shake as the impact language of the print.** Separate the print into its 3 blocks (red, black, bone) and on each hit offset the red block 2 art px from the black for 2-3 frames (misregistration), instead of a camera shake. It is native to the medium and would make every hit look different from LEGENDARY's shake.
2. **Make the aftermath carry the print's marks.** After the peel, leave more of the print in our world: the claw-crests turned to real foam on the sea, the wave as a real wall behind the rail settling down, ink-black rain, the seal printed on the chest's lid. Or skip the peel and let the CALAMITY break tear the print itself (a01-a04 could start from the print).
3. **Hokusai's fractal claws and a 4-6 drawing wave.** Claws that grow smaller claws, a curl that closes into itself, the lip dropping 3-4 px per drawing towards the chest over 4 s so the threat grows, and the eye's pupil tracking the chest.

## 3 things the next army should never do
1. **Never reveal the solid blacks of a print in random runs**: reveal lines (edges) first, fills on the hit. Random runs over solid black read as dirt.
2. **Never put a black creature/wave behind a black object of the same value** (the v1 hull): in 3 colours, value separation is everything; check every overlap pair (black on black kills both).
3. **Never flicker a big area (the sky) more than once per hit**: with the impact frame, the brayer and the stamp already in the same second, a double sky flicker breaks the 3-flips-per-second rule.

## Numbers to reuse
- Palette: ink (27,12,22), print red (222,30,72), bone (236,222,188); seal = exact MYTHICAL #FF2E63. Nearest-colour weights r*3, g*4, b*2.
- View: deck crop at (107, 60), 427x240 art px, drawn at 3x. Chest bottom-centre (213, 206).
- Press: impact 2600-2667, brayer 2667-2933 (ease in-out), stamp 2933 (2 over-inked frames), shake 4 px / 330 ms.
- Print anim: 133 ms per drawing, 3 drawings. Wave rise 900 ms ease-out from +160 px. Eye open: frames 0,2,3,4,3 at 4000/4180/4300/4420/4520.
- Seal: fall 140 ms ease-in from y -60 to y 10, 1 px squash for 2 frames, shake 3 px / 220 ms.
- Peel: lift 34 px in 250 ms, hang 150 ms, pull 900 ms; flap shadow +4 px black at 45%.
