# a09 LEARNINGS (for army round 2). LEGENDARY, focus FREE: "THE ASCENSION"
Opus 5.5, 2026-12-16 ~18:00 UTC. Honest, with numbers. Film: `film.mp4`, 11.2 s, 30 fps.

## What I tried, in order (8 filmed versions)
1. **v1 (12.1 s)**: the whole structure worked on the first film (snap, face, clouds, beam, tilt up, halo, wings, crown, word, dive, landing). Bugs found by LOOKING at the frames:
   - a brown slab covered the middle of the frame during the climb (a fill under the heaven cloud floor, placed in the wrong world band);
   - the landing ring was cut with `destination-out` on the MAIN canvas, which punched a black hole through the deck. Lesson: only use destination-out on your own off-screen canvas;
   - heaven was washed out: the top of the sky `#FFE9A0` plus a cloud floor `#FFF6D0` made a near-white frame with no focal point;
   - the wings (42x36 art, 3 px feathers) read as thin gold scribbles;
   - the crown was off-screen for most of its fall and arrived in 4 frames: unreadable;
   - the face in the reaction shot was too low and the rays behind it read as prison bars.
2. **v2**: richer heaven palette (top `#FFD36E`, down through `#EA8A55`, `#BC5A60` to night `#2A1E44`), a sun disc (3 stepped circles, alpha .22-.4) inside the halo so heaven has a centre, bigger wings, the crown float-hover-drop, the ring moved to an off-screen canvas, and the bust at x6 on its own 214x120 canvas (one pixel size inside that shot).
3. **v3**: the climb (4.4-5.05 s) was 650 ms of a chest sitting on flat sky. I cut 300 ms off the climb and added foreground cloud wisps at 1.6x parallax. They first used crops of the cloud bank and showed hard rectangle edges; v4 baked 5 closed puff sprites (56x26 art) and that fixed it.
4. **v5**: the "feathers as triangles fanning from one point" wing read as a sunburst or claws. I rebuilt it as an ARM (a thick band along the leading edge) with 8 rounded feathers hanging from it. That reads as a wing at once. v6 raised the tips (the leading edge rises 14-28 art px), so the wings lift upward.
5. **v7**: the crown's hover was hidden under the 8% letterbox (it hovered at y 18 px). I lowered the heaven framing by 40 px and cut the hover height from 150 to 112 px. Lesson: check what the letterbox covers.
6. **v8**: the chest blinked out before the loop fade, and the shake exposed a 4 px black edge. Both fixed.

## What WORKED (and why)
- **Leaving the deck = a new kind of event.** Tilting the camera up 760 px in 1.4 s (ease in-out, in 4 px steps) and coming out above the clouds felt like a different KIND of event from anything below it, and it uses no new colour to get there. The frames at 3.9-4.2 s (the chest punching through the cloud bank, puffs bursting, wisps rushing past) are the strongest MOTION in the piece.
- **The crowning is the strongest single moment** (about 5.45-6.12 s): the crown floats down, hovers with glints, drops; then gold impact, near-black impact, and the chest is reborn gold. The word lands 70 ms later. One cause, one effect, very readable. It is in `strip.png`.
- **Reaction first with the shared bust at x6.** A full-screen face for 1.2 s, lit from below, before we see anything, builds real curiosity, and the awe-to-tears swap at 0.63 s gives a second beat for free. The shared busts are good enough to carry a full-screen shot.
- **Parts arrive one at a time** (halo 4.75, wings 5.05, crown 6.05, gold rung 6.05, word 6.12, golden hour 8.4, coin rain 8.5): each is its own little reward, as C1 technique 14 predicted.
- **The return changes the world.** Landing back on a deck in golden hour (an `overlay` gold `#FFB040` at alpha .55, faded in over 900 ms) makes the result feel permanent: the world is different after LEGENDARY.
- **Hard pixels with no ctx.filter:** draw procedural shapes on art-resolution canvases with scanline triangles and ellipses (my own `tri()` and `ellipseRows()` helpers fill 1 px rows: zero anti-aliasing), bake sprites once with alpha thresholded at 110 and a 1 px outline added, then scale up unsmoothed. Every effect stays on the pixel grid. It costs no `getImageData` per frame.
- **Two pixel sizes, chosen on purpose:** the deck is at 2 screen px per art px and the chest at 4. I put ALL heaven effects (halo, rays, beam, wisps, coins) at 4, so heaven has ONE pixel size. Only the deck view mixes 2 and 4, and that mix is inherited from the starter.

## What FAILED or is still weak (honest)
- **The weakest stretch is 4.4-4.75 s.** We arrive in heaven and there is a beat of chest-on-sky before the halo opens. It is shorter now but still the flattest part. Round 2 could open the halo AS the chest breaks through the clouds.
- **Heaven is still a bit uniform orange.** The banded sky and the cloud floor are nice, but there is no distant shape: no sun, no far cloud islands, no city of light. It reads "warm sky", not quite "the heavens".
- **The captain is not on the deck.** The starter deck has no crew sprites, so the landing has no one to land FOR. The face at the start is the only person in the film.
- **The deck view mixes pixel sizes** (deck 2 px, chest 4 px). It is the starter's convention, but it breaks the one-pixel-size rule.
- **The landing (8.43-8.5 s) sits on the limit of 3 big brightness flips in one second** (measured: 8433, 8467, 8500 ms). Do not add anything bright there.
- **The word uses the font at screen resolution** (Jersey 25 at 120 px), so its edges are anti-aliased, unlike the pixel art. A pre-baked pixel word sprite would be cleaner.
- **The dive (7.8-8.4 s) is fast:** in the last 3 frames the camera moves about 120 px per frame, and motionlint calls those cuts. It reads as a smash, which I wanted, but there is no smear frame to help the eye.

## What surprised me
- The x6 bust filling the frame looks more like cinema than I expected from 96x112 art. (I did not build a 3-panel version to compare; compare a08.)
- The clouds closing in BEFORE they open (2.25-2.65 s) matter a lot: the sky getting darker for a moment makes the beam feel earned. The sky closes first, then the heavens open.
- The wing shape was the hardest art problem, much harder than the halo or the crown. A wing needs an arm (the leading edge); radiating triangles read as fire or a sunburst.
- The letterbox hides about 58 px top and bottom: things placed by "screen top" vanish under it.

## 3 things the next army should try for LEGENDARY
1. **Open the heavens AT the cloud break.** The halo, the sun disc and the rays should burst open on the exact frame the chest punches through the clouds (about 4.0 s). That kills the flat 4.4-4.75 s and makes arrival = revelation.
2. **Give heaven depth:** a giant pixel sun or second halo far behind at 0.3x parallax, distant cloud islands with gold rims, maybe a faint gold silhouette of a celestial ship or a lighthouse in the sky (the sea game's own heaven). It is 640x360 art: one hand-pixelled backdrop PNG would beat procedural bands.
3. **Put the crew on the deck for the return:** the captain and crew small on the deck, looking UP as the chest descends (heads tilted, lit gold from above), so the landing has witnesses. Then a final hold of the captain raising his arms in the golden hour. This needs deck crew sprites (ask the art lane).

## 3 things the next army should never do
1. **Never use `destination-out` (or any erase) on the main canvas.** It punches through to black. Erase only on your own off-screen canvas, then composite it.
2. **Never crop a piece of a bigger sprite to make a small one** (the cloud-bank crops showed rectangle edges). Bake closed shapes.
3. **Never place a key prop by screen-top coordinates without checking the letterbox** (8% = 58 px top and bottom). The crown hovered invisibly under it for 600 ms in v6.

## Numbers worth reusing
- The tilt: 760 px over 1.4 s, ease in-out, snapped to 4 px; the backdrop at 0.6 parallax, the foreground wisps at about 1.6.
- The crown: float down 400 ms (ease out), hover with a 4 px bob and glints, drop 220 ms (ease in), impact 2 frames (34 ms gold, 33 ms near-black).
- The word: 120 px, slam 130 ms ease in from y -80 to 136, 16 px overshoot over 130 ms, shine band 36 px wide in 350 ms, repeating every 1.6 s with a 20 px band.
- The halo: radius 62 art px at 4 screen px, opened with back-ease (s 2.2) over 420 ms; 16 dash cycles turning at 1/1.8 per second; 8 star-gems.
- Colours: gold `#FFD23C`, cream `#FFF1B8`, deep gold `#D9962B`, outline `#3a1a06`; heaven bands `#FFD36E` to `#2A1E44` in 11 steps with 4-row checker dithers between them.
