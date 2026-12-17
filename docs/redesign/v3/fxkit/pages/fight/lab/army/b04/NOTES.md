# b04 MYTHICAL: THE PRINT TEARS (army round 2). Written 2026-12-16 18:31 UTC by Opus 5.5 (soldier b04)
Built on a06 (WOODBLOCK). The bake helpers, the print layers (claw sea, claw wave, ship/deck/chest posterize, seal, counter) and the brayer/stamp are a06's code, credited and changed. The torn hole, the carving-on-gold, the burst, the shreds, the rip and the storm close shot are new.
Page: `index.html` (`?out=stay` plays the other outcome). Film: `film.mp4` (8.75 s, 30 fps), `watch.png`, `strip.png` (5500-6667 ms: the crack and the burst). Honesty: `honesty.js`.

## The ONE picture
The MYTHICAL chest, in full colour and BIG (rung 6 at 4 screen px per art px: 376 px tall with crown and rays, the box alone ~240 px), bursting through a hole torn in the 3-colour print, in front of a huge red moon, with bone paper lips and shreds flying. Everything else serves it.

## Timeline (ms in film.mp4)
| ms | beat |
|---|---|
| 0-900 | LEGENDARY afterglow, wide shot (k=3): the shared golden_sky + golden_deck, rung-5 chest with a Bayer gold glow, gold motes, LUCK x311,040. |
| 900-1700 | The strain: tremble 1-3 px. Identical code for every outcome. |
| 1700 | THE TELL: the chest freezes and the first gouge cuts into its lock. (With `?out=stay` the chest instead sinks 1 px and a gold ring puffs out: it stays LEGENDARY.) |
| 1700-2700 | THE CARVING: only the print's LINES (edge pixels of the key block) are cut into the still-GOLD world in 16 stages, spreading out from the chest; the newest cut is bright, every older cut is ink with a 1 px light lip under it (a groove in wood); 90 chips flick up at the gouge front. The sea becomes wave scales, the moon's ring appears in an empty sky. No grey drain. |
| 2700-2850 | Silence. |
| 2850-2917 | Impact: the carved gold world in two tones (ink on red), 2 frames. |
| 2917-3150 | The brayer rolls the red block on (a06). |
| 3150-3217 | The key block is STAMPED over-inked (2 frames), shake 4. THE PRINT IS PRESSED. |
| 3217-5300 | The living print, moving on 4s (133 ms per drawing): claw sea, rain, TWO claw waves rise (right at 3300, its mirror at 3460) and grab toward the chest; 4300-4440 the MYTHICAL seal (hanko) is stamped top right; 4700-5300 the claws creep 3 px x 3 steps closer; from 5000 the printed chest rattles. |
| 5300 / 5620 | A REAL lightning bolt in OUR style (pink-white core, MYTHICAL glow) strikes through the print and CRACKS the paper along its path: through the crack our storm shows in colour. The second bolt widens it. |
| 5900-5967 | Impact: red field, the printed chest inside a bone ring. Under it the cut from the wide shot (k=3) to the close shot (k=4). |
| 5967-6400 | THE BURST: the hole rips open from the crack around the chest (260 ms ease-out, torn bone fibre edge, cast shadow), 22 shreds of the print fly out tumbling (front = print, back = bone), two shock rings; the real chest leaps up from below through the hole (overshoot -12 px), lands at ~6420 (shake). Behind: blood sky, the RED MOON (104 px disc) directly behind the chest, rain, embers. Lightning at 6050. |
| 6500 | The counter pops and catches green fire. 6900: lightning left. |
| 7300-7720 | THE RIP: the storm wind tears the rest of the print away (8 border sheets fly out, tumbling, showing their bone backs); the seal is torn loose, flips once and |
| 7560 | SLAMS back onto our world (splats, shake 4, a lightning bolt on the same frame). The action that ends the piece. |
| 7600-8450 | Hold in our style: scraps of the print blow across in the wind, rain, embers, aura flicker, small bob. 8450-8750 fade for the loop. |

## His words it serves
- "legendary and mythical feels somewhat the same" / "if the higher tiers can get even crazier animation" (182): MYTHICAL changes the MEDIUM (print), then destroys it. LEGENDARY's gold is not drained: it is carved, printed over and torn (each tier destroys the last one's symbol, round-2 lesson 5).
- "THE MOST IMPORTANT IS GOOD LOOKING" (171): the print stills and the chest-before-the-moon close shot.
- "INSANELY fast I cant even process" (169): one beat at a time; the burst is fast but sits after 600 ms of the crack as a held promise.
- "the chest look tiny" (164) / "Chest is still small" (165): 376 px at the climax.
- "I want like the luck shaking and popping upwards whenever something happens" (182): the counter pops and catches fire on the landing.
- "i dont get why the kraken tentacle is there at all times" (182): no guest. The claw waves leave with the print.
- "Mythic, not horror": claws and storm, no eye, no gore.

## What I used, changed, dropped (and why)
- USED from the brief: carving lines from the chest, no grey drain, 3 colours, claw waves, the press, the tear with the storm bursting through, an action ending, the big chest.
- CHANGED: "the storm bursts through" is done by TWO forces in order: a lightning bolt in our style first CRACKS the print (a cause the eye can follow), then the chest itself bursts through the crack. A tear with no visible cause read as arbitrary in my head; a bolt from our world hitting the print is the clearest "our world fights back".
- CHANGED: the wide shot for the world (carve, print) and a 4x close shot for the climax, cut under the impact frame. Same art, a different crop: one pixel size per shot.
- CHANGED: the seal survives the tear and is stamped AGAIN onto our world: it ties the two media together and is the last action.
- DROPPED from a06: the grey drain, the wave's eye (a guest), the actor-print crew triptych (would be a 4th beat), the quiet peel.
- DROPPED from the shared art: the blood sea wall (it hid the moon) and the other ship (its hull cut the moon in half); I masked the ship out of blood_deck at bake time.

## Checks
- HONESTY: `node .../b04/honesty.js` seeks both outcomes (default = MYTHICAL, `?out=stay` = the chest exhales, stays LEGENDARY) and compares the canvas: 52 frames (0-1700 ms) pixel-identical, the first difference at 1733 ms (the tell). The tell (the carving) is only shown when MYTHICAL is certain.
- SIZE: rung-6 chest at k=4 = 94 art px x 4 = 376 screen px tall (52% of 720) including crown and rays; the box alone ~240 px.
- motionlint: 0 still runs >= 400 ms; 6 hard cuts, all on purpose (2867/2933 impact, 5933 impact + 3x->4x punch-in, 6000 burst, 6100 bolt, 7600 seal slam + bolt).
