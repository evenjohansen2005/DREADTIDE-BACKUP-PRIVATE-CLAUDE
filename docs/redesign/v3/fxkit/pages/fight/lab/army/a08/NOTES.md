# a08: LEGENDARY, "SUNBURST AND COMIC PAGE" (army round 1)
Opus 5.5, 2026-12-16 (finished 18:07 UTC). Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/a08/index.html (loops, 9.6 s).
Files: `piece.js` (the piece), `make.py` (chest variants, cracks, coins, stars; imports `chestswarm/r2a/make.py` read-only), `film.mp4`, `watch.png`, `strip.png` (impact at 2750 ms).
Shared art used: `revealkit-art/busts/` (captain wow / wow_goldlow / tears_goldlow, brakka tears_goldlow, wren grin_goldlow). The panels and the page layout are my own (baked at run time).

## What it is
One continuous LEGENDARY step, from the floating EPIC chest to the crowned chest resting in golden hour.
Every shot is drawn on a 320x180 art canvas and blown up 4x, so a frame never mixes pixel sizes (v1 used 3x for the wide shot and the chest was too small).

| ms | beat | what you see |
|---|---|---|
| 0-500 | rest | EPIC chest floating on the dusk deck, purple halo breathing in 2 hard steps |
| 500-1360 | THE CHARGE (symmetric) | the chest trembles (1 then 2 px), 34 pale motes with short trails are drawn into the lock, the lock glints 3 times, faster each time; 1200-1360 the motes freeze (ma) and only the chest trembles |
| 1360-1700 | RESOLVE | a cross-flash on the lock, then gold cracks run out from it in 3 steps (110 ms apart, a 2-3 px shake on each), 4 thin light leaks rise from the lid |
| 1700-2750 | REACTION FIRST | cut to the captain at 4x, dimmed to dusk plum, eyes wide; gold up-light rises behind him (1830); at 1950 the gold-lit bust climbs his face bottom-to-top in 450 ms with a pale leading edge; sparks rise; at 2520 the dark focus lines catch the gold (they become the sunburst's rays a beat later: a match cut) |
| 2750-2850 | IMPACT | 2 frames: gold field, dark sun-ray shadows, dark chest silhouette; 1 frame: dark field, cream chest. The chest grows one step (EPIC rung to the LEGENDARY body) under these frames |
| 2850 | THE SUNBURST | the whole frame: 20 hard-pixel wedges in two hue-shifted gold ramps, 6 radial bands, rotating 1 degree per 90 ms; 8% letterbox slides in; 18 coins erupt from the lid; a 6 px heavy shake decays over 650 ms |
| 2950-6550 | COIN RAIN | 54 chunky coins (9x9, 4-frame spin), some bounce once off the lid |
| 3280-3850 | THE CROWN | a shaft of pale light from straight above; the crown floats down in it, hovers, then drops the last 14 px onto the beat |
| 3850 | CLANK | 100 ms hit-stop (the sunburst freezes too), 8 stars fly out, the chest is crowned, the sunburst pulses |
| 4050 / 4400 / 4680 | THE COMIC PAGE | 3 panels slam in (170 ms, back-ease overshoot): the captain crying with joy (left, big), Brakka with the wrench (right top), Wren grinning (right bottom). Halftone + flickering focus lines inside (3 fills cycled every 100 ms), faces pop up 3 px on arrival then bounce 1 px on a 2-step beat (cheering) |
| 4890-5050 | THE WORD | LEGENDARY falls from above the frame (ease-in, 160 ms) and slams: 1 squash frame, overshoot +3/-3/+1, a 4 px shake, gold dust blown sideways, every face jolts, then a pale shine sweeps the letters (360 ms) |
| 5050-6550 | THE PAGE HOLDS | 1.5 s to read the faces; the word shines again every 2.4 s |
| 6550-6830 | EXIT | the panels leave the way they came, staggered 80 ms |
| 6750-7250 | THE IRIS | the sunburst collapses as a hard disc INTO the chest; under it the deck is now in golden hour with god rays from the top left |
| 7320-7480 | LANDING | the crowned chest drops 22 px to the deck: thud, dust, shake; coins rain down onto the planks and STAY as a pile |
| 7480-9200 | AFTERGLOW | golden hour, drifting god rays, rising motes, the chest glints every 1.5 s, the word stays (held 4.1 s in total) |
| 9200-9600 | dip to black (4 hard steps) for the loop |

The five beats (crown 3850, P1 4220, P2 4570, P3 4850, WORD 5050) accelerate: 370, 350, 280, 200 ms. Each beat pulses the sunburst outward for 100 ms. That is the music, without sound.

## His words it serves
- "I want like the luck shaking and popping upwards whenever something happens" (182): the counter is a10's piece, but the same idea runs through this one: every event lands on a beat with a pop (the crown, three faces, the word).
- "legendary and mythical feels somewhat the same" (182): LEGENDARY here owns the FRAME and the PEOPLE. The light comes from ABOVE (the crown's shaft, the god rays), the world is gold and happy, the faces cry with joy. Nothing in it is red, dark, stormy or about the sea.
- "its INSANELY fast I cant even process" and "why did it upgrade" (169): there is a visible charge and a visible cause (the cracks) before the step, the word is held 4.1 s, and the page holds 1.5 s.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171): 4x pixels everywhere after v1, a hue-shifted gold ramp on the word, the shared busts in panels.
- "Every higher tier is a NEW KIND of event" (182, README rule): the first full-frame takeover and the first faces in the climb.
- "the chest look tiny" (164): the chest is 304x296 screen px in the sunburst (4x), not 228 (3x, v1).
- "Nothing on screen without a reason" (182): the panels enter on their beat and leave; the shaft exists only while the crown is in it; the sunburst leaves through the iris; only the coin pile stays, as evidence.

## Blueprint (loop 3 E, loop 5 path 4): used, changed, dropped
- USED: reaction first, face lit gold from below; the white-gold sunburst over the whole frame; coin rain; the 3-panel comic page; the word slamming with a shine sweep; the crown; 8% letterbox; gold/cream impact frames; golden hour after.
- CHANGED: the blueprint showed the word at the same time as the panels (2000 ms). I put the word AFTER the three panels, as the 4th and biggest beat of an accelerating rhythm. A drumroll needs a last hit.
- CHANGED: the crown is not swapped in under a flash. It descends from heaven in a shaft of light and lands on a beat of its own (light from ABOVE is LEGENDARY's direction, loop 4 Q4). The chest's size step still happens under the impact frame.
- CHANGED: "the sunburst shrinks back into the chest" became a hard-edged iris that reveals golden hour underneath, so the zone swap happens as the sunburst leaves.
- ADDED: the focus lines in the reaction shot turn gold just before the impact, so the lines become the sunburst's rays (a match cut).
- ADDED: the afterglow coin pile on the deck (C2 technique 16).
- DROPPED: the gold shoal omen (a12's piece), the seals (a11's), the luck counter's gold cheer-hop (a10's). They would fit at the start of this piece.
- DROPPED: "Tide and Wren hugging" (no such art); Wren alone grins in panel 3.

## Rules check (measured on the 30 fps dump)
- Big brightness flips (mean luminance change > 40/255 between frames): 1733 (cut to the face, darker), 2767, 2833, 2867 (the impact). At most 3 in any second.
- No solid white fills: the lightest fill is #FFF1C2. Pure #FFFFFF appears only as eye and teeth pixels in the bust art (at most 288 px in a frame).
- One pixel size per frame: every shot is a 320x180 canvas at 4x; text is baked from the font at art size and thresholded.
- No getImageData or filters per frame: all bakes run before `window.PIECE` exists (sunburst: 72 frames; iris discs: 49; panels: 3 fills each).
- The charge (500-1360) uses only the CURRENT tier's colour (purple) and neutral motes. Nothing gold shows before 1360.
- motionlint: no still runs of 400 ms or more; focal motion mean 16.5% px per frame.
