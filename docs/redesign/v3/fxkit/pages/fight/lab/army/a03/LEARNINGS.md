# a03 LEARNINGS: THE BREAK, focus THE DEEP. Written 2026-12-16 17:59 UTC by Opus 5.5 (soldier a03). Honest, for round 2.

## What I tried, in order (5 filmed rounds plus 2 snapshot rounds)
1. v1 (16 s): the whole story worked first time as a SEQUENCE, but three beats were weak.
   - The sea wall had vertical teal "veins" on a navy face. It read as a curtain or a night sky, not water.
   - The underwater surface and hull left the frame in about 300 ms (eOut on the sink), so you never saw them.
   - Under the CALAMITY chest I put a "water column" (a teal rectangle). Seen top-down it read as a pedestal or a pipe. Thrown away.
2. v2: horizontal depth bands on the wall's face (#123a5c / #14506a / #137078 / teal / foam) and foam streaks racing UP the face. It now reads as water.
   - Foam claws (hooks of 4 px squares) curl over the crest.
   - The deck darkens under the wave's shadow (a navy silhouette layer at up to 50%).
   - The surface timing became eIn over 1.8 s, so you see the hull from below for about 1 s.
   - The chest went from 3x to 4x at the end.
3. v3: the word build. "Two waves run in from the sides and leave letters behind" was drawn as thin vertical crests that looked like ( ) brackets. Replaced by letters FILLING with water from below, in pairs from the outside in, with a foam water line and little splashes. That reads instantly and is the best small idea in the piece.
4. v4: retimed (16 -> 14.4 s). The MYTHICAL lead-in was 2.4 s of almost nothing, and the stand-in is not my piece, so it went to 0.9 s plus 0.8 s of strain. Added the wind tearing spray off the crest (160 particles streaming left), because the hang was 500 ms of a static frame.
5. v5: the crash. The falling sheet was NAVY and then cut to a much LIGHTER underwater shot: a visible brightness jump. The sheet body is now #22597a, the same colour as the top of the underwater ramp, so the cut is seamless. I also added the drowned LUCK counter left behind near the surface.

## What WORKED and why
- **The pixel is the gem.** The red gem is the last light to die (5600 ms). After 1.25 s of black, the teal pixel appears at the SAME screen spot (640, 488). The eye is already there, so the pixel is found instantly, and it tells a story: the red died; something woke up in the new colour. Put the first light of the black exactly where the last light of the old world went out.
- **Freeze the world, let only the sea move.** At the result (1700 ms) the pulse, rain and counter all stop dead. The surge then plays over that freeze. It is a cheap way to say "the rules changed" without any text. It is also honest, because it only plays on a real result.
- **The colour promise.** Navy, teal and foam appear for the first time on the surging wall's crest. That colour IS the confirmation, so no word is needed.
- **The dive as editing.** Four hard cuts (500, 450, 400 ms apart) hidden under foam rings rushing past the camera (a 2x2-pixel ring, radius 40 -> 1040 px, LINEAR over 340 ms). With radial speed lines and ring fps rising (fall1 14, fall2 18, fall3 22 fps), it feels like falling. The ring has to be LINEAR: with eIn it is still tiny (r about 100) at the cut and hides nothing.
- **The 450 ms on the empty eye before the burst** is the best held breath in the piece. It is the "ma" before the chest explodes out.
- **Hard-pixel text:** render the word at ART scale (64 px font) on an offscreen canvas, threshold alpha > 110 once at init, then draw at 2x. It looks like pixel art, unlike the template's anti-aliased S.text at 128 px.
- **Matching colours across a cut** (falling sheet #22597a = top underwater band) makes a scene change feel like one continuous event.

## What FAILED, or is still weak (be strict)
- **The wall does not feel HUGE.** It towers about 20 px over the masts with its crest at y about 70. Without a camera tilt-up (we have no taller deck art), it never reads as a tsunami. It still reads as a backdrop rising. This is the weakest beat. In the hang (2650-3050), only the spray and a 22 px creep move.
- **The crash reads as a WIPE**, not as weight. A flat jagged edge sweeps down in 444 ms. There is no moment where the lip HITS the deck: no splash at the chest, no planks, no hit-stop on contact.
- **The MYTHICAL stand-in is thin**, but that is a05's job. The break only lands if MYTHICAL is huge, so pair this with a05.
- **The black, measured:** motionlint calls 5567-7600 ms one still run (2033 ms). That is the 1.25 s black plus the slow pixel breath. It is intentional, but the pixel breath (600 ms) could be shorter or move more.
- **The end hold (11.9-14.4 s)** has only the art's loop, a bob and the gem glint. It is fine, but not a peak. The overhead scale reveal (the ship as a speck, maelstrom_still) is missing, and that would be the real "we are small, this is huge" moment.
- Particle spiral (7.45-8.4 s): it was too dim and sparse in v3. After brightening it is OK, but it is still the least "good looking" part. Scattered pixels are not as beautiful as drawn art.

## Surprises
- The shared revealkit-art maelstrom (rings and fall stages) is excellent. A direct cut from my procedural spiral to it is a real "WOW" jump, which is better than a smooth match.
- Underwater, the posterised depth bands that SCROLL (the band edges move up 0.09 px/ms) sell the sinking much more than the chest moving. The camera follows the chest; the world moves.
- The template's text and drawDeck are not enough for a cinematic: I drew the deck layers myself so I could put the wall BETWEEN the sky and the ship. Builders should expect to split layers.
- Filming is fast (about 40 s for 432 frames). Use many cheap iterations with a seek-snapshot script before filming.

## 3 things the next army should try for this piece
1. **A real scale beat for the wave:** pre-draw a taller sky and wave plate (640x720 art) and do a TILT-UP (pan the camera up 360 px over 600 ms, whole px) as the wall rises, so the crest is seen high above the masts. Then crash DOWN through the frame. Also try a Hokusai-style giant claw lip (pre-drawn, 200+ px) instead of procedural hooks.
2. **Contact on the crash:** a 3-frame hit-stop when the lip reaches the chest. The chest is knocked down 8 px, foam explodes sideways from the impact line (40 droplets) and the screen goes underwater ON that hit. That gives weight, not a wipe.
3. **End with the overhead scale reveal:** after CALAMITY stands, pull out in whole steps (fall3 -> fall2 -> fall1 -> maelstrom_still) under foam wipes until our ship is a 13-px speck at the edge (maelstrom_ship.png), held for 1.5 s. Also try the pixel breath at 300 ms instead of 600, with a faint sonar ring every 300 ms so the black has a pulse.

## 3 things the next army should NEVER do
1. **Never put a vertical column or pedestal under an object seen from above.** It reads as furniture. In a top-down shot, depth comes from rings around the object, not columns under it.
2. **Never cut from a dark scene to a lighter scene of the "same" place.** It reads as a glitch (my navy sheet -> light underwater). Match the colours on both sides of a cut, or put a flash or wipe between them.
3. **Never ease-in a wipe that has to hide a cut.** At the moment of the cut it must already be big (linear, or ease-out). Also, never draw full text at 128 px with the canvas font and call it pixel art. Threshold it at art scale.

## Numbers to reuse
Black 1250 ms. Pixel 4 px, breathing to 8 px. Wall rise of 168 px in 650 ms (eOut) plus a 22 px creep. Crash sweep of 444 ms (quad ease-in) with an 8 px vertical shake. Impact frames 66 ms, two-tone navy. Dive cuts 500, 450 and 400 ms. Eye hold 450 ms. Burst 420 ms (eBack, s = 2.2) at 4x. Letter fill 190 ms per pair, 100 ms stagger, outside-in. Underwater ramp: #2c6f8a #22597a #1a4566 #143453 #0f2541 #0B1026 #080c1c #06081a #04050a.
