# a03 THE BREAK: THE DEEP (army round 1). Written 2026-12-16 17:59 UTC by Opus 5.5 (soldier a03).

## What this is
MYTHICAL's peak is followed by the result. The sea wall rises and crashes over the ship, and we sink with the chest until the screen is black. Then the chest's gem wakes TEAL far below, the sea starts turning around it, and we dive down the maelstrom. The CALAMITY chest bursts out of the eye, and the word fills with water letter by letter. It is 14.4 s and loops. Open it at `http://127.0.0.1:8765/fxkit/pages/fight/lab/army/a03/index.html`.

## Timeline (ms, these are the constants `T` in piece.js)
| ms | beat |
|---|---|
| 0-900 | MYTHICAL peak (a short stand-in for a05): red-tinted deck, red moon, rain, a red swell behind the rail, the r2d rung-6 chest with a red aura, the pulse at 5 per second (vignette and aura), and the green LUCK counter popping on the pulse. Letterbox at 12%. |
| 900-1700 | THE STRAIN: the chest shakes faster and faster (period 60 -> 30 ms, 2 -> 6 px) and the gem flickers. It looks the same whether or not the step comes (the ratchet). |
| 1700 | THE RESULT: the pulse stops dead. The rain freezes in the air and the counter freezes. From here on, only the sea moves. |
| 2000-2650 | THE SURGE: the swell turns into a wall in CALAMITY colours (navy face, teal band, foam lip). This is the first time teal or foam appears, and it is the promise. The wall rises 168 px (ease-out) to tower over the masts. Foam claws curl over the crest, wind tears spray off it, foam streaks race up its face, and its shadow darkens the deck to 50%. The chest is pulled up 18 px. |
| 2650-3050 | THE HANG: the crest keeps creeping up (22 px) and the spray streams. Everything else stays frozen. |
| 3050-3116 | IMPACT: 2 frames, two-tone. Navy ground, the ship and chest in black silhouette, the falling lip in teal. Never white. |
| 3116-3560 | THE CRASH: the falling sheet sweeps from the top of the screen to the bottom (ease-in quad, 444 ms) with a jagged foam edge and drips. The water body is #22597a, the same colour as the top of the underwater shot, so the cut into the water is seamless. Vertical shake of 8 px. |
| 3560-5600 | THE SINK: underwater. Posterised depth bands (9-colour ramp from #2c6f8a to #04050a) scroll up to show we are sinking, with dithered band edges. The surface and our ship's hull are seen from below, with the storm above in purple, and they slide away upward. Light shafts die with depth. A burst of bubbles rises, then fewer and fewer. The drowned LUCK counter is left behind above us, flickering out. The chest sinks with us in 5 darkening steps, and its red gem is the last light, dying at 5600. |
| 5600-6850 | BLACK, 1.25 s (#04050a). Nothing moves. |
| 6850-7450 | THE QUIET LAMP: one teal pixel (4 px, breathing to 8 px every 600 ms) at exactly the screen spot where the red gem died. The gem woke up in the new colour. |
| 7450-8400 | THE SEA TURNS: three arms of living light (520 particles with trails, foam inside, teal outside) spiral out of the pixel, growing and spinning faster. The centre glides up to the eye position. |
| 8400 / 8900 / 9350 / 9750 | THE DIVE: hard cuts, each hidden under a foam ring rushing past the camera. Shared maelstrom (base + 4 rings, rings sped up 1 -> 2.5x) -> fall1 (14 fps) -> fall2 (18 fps) -> fall3, the eye (22 fps). Radial speed lines thicken through the dive. The cut rhythm speeds up (500, 450, 400 ms): the pulse comes back as editing. |
| 9750-10200 | THE EYE: 450 ms holding on the black core. |
| 10200 | IMPACT 2 frames: navy ground, the CALAMITY chest in teal silhouette. |
| 10200-10620 | THE BURST: the r2d rung-7 (CALAMITY) chest rises out of the core at 4x scale with an overshoot (eBack), throwing a foam ring and spray. The spray then hangs in the air. |
| 10750-11250 | THE WORD: CALAMITY fills with water like 8 small vessels, in pairs from the outside in (C+Y, A+T, L+I, A+M), 100 ms apart, 190 ms each. A foam line rides the water level and splashes jump above each letter. Inside the letters, foam current lines move (pattern above colour). The letters are hard-pixel (art-scale text, alpha thresholded at init). |
| 11250 | The waves meet: 2-frame navy dim, spray thrown out and hanging. |
| 11900 | THE LUCK counter returns from the deep, TEAL now with foam cracks, hopping up at the bottom. |
| to 14400 | THE HOLD: the eye keeps turning (slowing from 22 to 10 fps), the chest breathes, the gem glints. |

## His words it serves
- "I want like perhaps a black screen, with some CRAZY cinematic when it goes from like mythical and calamity" (182): 1.25 s of true black, set up by a sink you can watch happen.
- "Every higher tier is a NEW KIND of event" (README rule, from 182): CALAMITY takes away the deck, the letterbox, the UI and the camera grammar of every lower tier. The world becomes the sea.
- "i dont get why the kraken tentacle is there at all times, it does feel like it causes a big scene change which is cool tho" (182): this keeps the big scene change (deck -> underwater -> maelstrom) and has no creature. The sea itself is the guest.
- "the red molten calamity thing, i just dont get it at all, why is that on the sea?" (161): CALAMITY here is made only of the sea (navy, teal, foam).
- "INSANELY fast I cant even process" (169): every beat is held for at least 400 ms (the hang 400, the eye 450, the black 1250, the pixel 600). The fastest cuts are at the dive, and that is on purpose.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171), "chest look tiny" (164): the CALAMITY chest arrives at 4x (320 px wide).
- "1 in N" stays on the END screen (184): it is not in this piece.

## Blueprint ideas used, changed or dropped
- USED: loop 3 option C, "the deep" (sea wall crashes, sink to black, teal light far below, dive into the maelstrom). Loop 4: the pulse stopping dead, light going DOWN into the sea at CALAMITY, pattern above colour on the word, the counter coming back transformed. C1: the void cut, the quiet lamp, the match position (the pixel is born where the gem died). C3: confirmation, then the show.
- CHANGED: the teal light far below is not an abstract light. It IS the chest's gem, re-lit in the new colour, so the black has a story (the red died; something woke up). The word is not "waves freezing into letters" but letters FILLING with water from below. My first attempt (two waves building the word from the sides) read as brackets and was thrown away.
- CHANGED: the RESULT moment is a freeze of the world (rain, counter, pulse) while only the sea keeps moving. Loop 3 had the chest "screaming light" instead. Freezing is quieter, honest (it plays only on a real result), and makes the sea the actor.
- DROPPED: the eyelid (a01 owns it), and the counter shattering before the black (a10 owns it; here the counter is simply drowned and left behind). Also dropped: crew faces. There are none at CALAMITY (loop 3: "they are silhouettes on the tiny ship").
- NOT DONE: the overhead scale reveal with the ship speck (maelstrom_still) and the column of water carrying the chest back to the deck (loop 3, Q44). Both belong after this piece.

## Assets
Shared: deck layers, r2d rung 6 and 7, revealkit-art/world maelstrom_base, ring0-3 and fall1-3. Everything else (moon, wall, spray, bubbles, falling sheet, underwater, spiral, foam rings, word fill) is procedural in piece.js and baked once at init. There is no getImageData per frame.
