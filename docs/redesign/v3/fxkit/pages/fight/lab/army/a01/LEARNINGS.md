# a01 LEARNINGS: THE BREAK, EYELID focus (for army round 2)
Written 2026-12-16 ~18:10 UTC by Opus 5.5, soldier a01. Honest notes from 4 build-and-film rounds (each round: film at 30 fps, then judge watch.png plus contact sheets of consecutive frames).

## What I tried, including what I threw away
1. **Round 1, the straight blueprint at 2x pixels everywhere.** The enemy-ship layer (deck-ship.png), drawn at 3x behind a sea wall, put a big dark hull rectangle over the kraken's eye. **Fix:** drop that layer for MYTHICAL; a sea wall and an enemy ship do not belong in one frame anyway.
2. **A 1-frame bone-white silhouette of the whole chest at the surge.** It read as a pink blob, a glitch. **Thrown away** for a 200 ms cross flare on the gem (red and bone, 9 px arms shrinking). Whole-sprite tint flashes on a busy sprite look like errors.
3. **The counter staying small in the top-left during the break** (lowres 25 glyphs at 3x, about 75 px). Its shatter read as confetti in a corner, not as the cause of the black. **Changed:** at the surge it ducks for 40 ms, then leaps in an arc to centre top and swaps to a bigger raster (lowres 36, about 108 px) mid-air. The size swap mid-leap is invisible. Now the break has a protagonist.
4. **Reel digits with the clip window equal to the glyph box** (which has padding): the rolling digits showed as half-digits floating under the number, like garbage. **Fix:** clip to the ink rows only (`y0-2 .. y1+3` of the glyph mask) and roll by that height. Also, only the units digit spins continuously; higher digits move only during a carry (a real odometer). Spinning all three looked broken.
5. **The CALAMITY word at lowres 80, scale 2:** 560 px wide, about 44% of the screen. Too small for "full width". **Fix:** letter spacing 5 lowres px and drawn at 3x: about 1,000 px wide, a cap height of about 150 px. Jersey 25 is narrow (about 0.44 em per glyph), so plan for letter spacing.
6. **Two-tone impact frames as "teal on navy"** (the bright parts become teal). On a dark maelstrom this is DIMMER than the normal frame, so it read as a dropout. **Inverted** (dark parts become TEAL, bright parts NAVY): a real hit.
7. **The waves, version 1: narrow 70 px columns.** They read as two small "T" shapes. **Version 2: slanted slabs with a big curl.** They met over the chest like a tunnel. **Version 3 (kept):** a leaning face (46 px of lean, curved), a foam lip, a body 150-270 px thick with a ragged back that sheds drops, a tapered bottom, and the LETTERS drawn foam-bright INSIDE the wave body. That last part is what makes "the wave freezes into letters" readable. Even so, the waves are the weakest-looking element (see below).
8. **A teal water column under the risen chest** looked like a staircase (2 px stripes in a stepped trapezoid). **Thrown away** for ripples on the pupil's water line and a foam skirt while it rises.
9. **Digits peeling off the final counter and spiralling into the pupil** read as random glitch pixels at film size. **Replaced** with teal drops falling from its cracks. That is quieter, and it reads as "spilling".

## What WORKED, and why
- **The red kraken eye over the rail, staring down at the chest** (the revealkit kraken_eye frame 3 at 3x: 672x432, the lens centred at about (640, 280), the deck layer hiding its lower third). It is the best single MYTHICAL frame I have seen in this project: one focal glow, a clear "witness".
- **The freeze and drain at the surge.** Rain stops in mid-air, a bolt hangs at 55% alpha, and the world goes to a grey ramp in 140 ms (`#08080c .. #8c8590`, slightly violet, NOT neutral grey). The eye, the chest and the counter keep colour. It is the clearest "something is wrong" in the piece, and it costs nothing (a pre-baked remap).
- **The kraken shutting its eye** (90 ms per drawing: open, closing, slit, shut), then sinking 300 px in 380 ms (ease-in) behind the rail. Viewers will read "even the kraken looks away" with no text. It also gives the tentacle complaint (182) a structural answer: guests leave on screen.
- **Corner-first lid close.** The top lid edge is `cy - gap*(1 - k*nx^2)`, with the curve k growing from 0 to 1.25 as the gap closes (ease-in over 150 ms, a 3 px grid). It reads as an eye closing, and it matches the almond of the opening, so the black is a BLINK.
- **The opening as slit, flutter, snap:** 150 ms to a 96 px almond, a 2 px tremble, half-close to 32 px (70 ms), then a 330 ms back-ease snap. The tiny half-close is what makes it a creature. Using the full-width almond (half-width 620 px, then growing to 1350 px) keeps "eye" readable until the corners leave.
- **The pupil-pin disc** (r 190 to 14 px, back-ease, 2 px teal rim) right after the snap.
- **Pre-baked luminance remaps** (the red night, the grey drain, the two-tone frames): one `getImageData` at bake time each. It gives a coherent hue-shifted world change for free. The red ramp I used: `#0c0208 #1e0412 #36081c #58122a #86203c #c03a56 #f07088`, which matches the kraken-eye wall colours (`#58122a`, `#3e0c20`).
- **The 3x eye stage for the CALAMITY arrival.** The third fall stage is a cut anyway, so going to 3x there costs nothing and keeps one pixel size per frame. The chest is 240x213 inside the black pupil: the strongest end composition.
- **True black for 1,250 ms is fine** when the slam is visible. With the lids-as-eye close, the black never looked like a crash on the strips.

## What FAILED, or is still weak (honest)
- **The waves are the weakest art.** They are procedural rows of flat colour: a navy body, teal and foam edges. They read as "water walls", not as crashing, curling sea. They need a drawn breaking-wave sprite (3-4 frames: curl, throw, crash), ideally by an art helper, not code rows.
- **The impact frame at the meet:** the chest silhouette in teal on the navy core reads as a teal blob. It needs a hand-made two-tone chest (outline plus a few interior lines), not a flat tint.
- **The fall2 stage of the shared maelstrom art** shows only partial spiral arms at the edges, and fall3 is a glowing ring around a blobby black core. The three stages are not one continuous zoom, so the fall reads as "cuts" more than "falling". The focus lines help, but only around the cuts.
- **The MYTHICAL context (0-1500 ms) is almost static:** rain, two bolts and the pulse. That is fine as a lead-in, but it is not a MYTHICAL set piece (that is a05/a06/a07's job).
- **The counter's green fire is just rising 3-9 px squares.** It reads as "sparkles", not as flames. a10 should own a real flame cycle.
- **motionlint flags 70 "hard cuts"**: these are the maelstrom ring frames (most pixels change every frame when the 12-frame rings play fast), not real cuts. The tool cannot tell a spinning full-frame layer from a cut. The real cuts are 3013-3163 (slam), 7250, 7950 and 8650 (fall stages), and 10350 (impact). The one STILL run it reports (3267-4833) is the black plus the lamp, on purpose.
- I did not test the "taps stop working in the black" (input freeze) because the piece has no input.

## What surprised me
- **The freeze is stronger than the storm.** Stopping the rain did more than any amount of lightning.
- **Glyph padding ruins reels.** The rendering is fine; the window is what breaks them.
- **An inverted two-tone (dark becomes teal) is the right impact on dark scenes.** Every C1 table entry assumes the bright parts become the bright tone, which is backwards for a night sea.
- **The kraken eye art includes a "closing" drawing.** The revealkit artist anticipated an exit. Look for exits in shared sheets before inventing them.

## 3 things the next army should try for this piece
1. **A drawn breaking-wave sprite for the CALAMITY letters** (3-4 frames of curl, throw and crash at 3x, foam lip, navy body), and letters that rise out of the water as the wave collapses (bottom-up mask), instead of being revealed left to right.
2. **A true continuous fall:** keep the zoom stages but cross-cut on matching ring phases. Or draw a 4th and 5th stage, so each stage lasts at most 450 ms, with the ship speck passing the camera on the way down (scale).
3. **Make the sea's eye LOOK:** after the pupil pins, offset the pupil 6-9 px toward the chest's future position, or let the iris rings contract one step when the chest rises. Also try the lamp at the exact screen spot where the kraken's pupil was (about (640, 280)) and let it drift to the centre. That is a match cut across the black.

## 3 things the next army should never do
1. **Never tint a whole complex sprite to one colour for a flash frame** (bone chest, teal chest): it reads as a glitch or a blob. Flare a point (the gem) or draw a deliberate two-tone version.
2. **Never show CALAMITY's teal before the lamp,** even when the surge already makes it certain. The lamp's power is that it is the FIRST teal pixel of the whole film. (Also C2's rule: no colour leaks before the step.)
3. **Never leave a guest on screen after its job** (the kraken eye, a tentacle, a counter). Give every guest an exit on screen. Here the kraken shuts its eye and sinks; the counter shatters. Exits are as readable as entrances and they solve 182's "there at all times".

## Numbers worth reusing
- Pixel grids: MYTHICAL view 3x (the deck art 640x360 drawn 1920x1080 at offset (-320, -240)); the maelstrom look and falls 1-2 at 2x; the eye stage onward at 3x (offset (-320, -184) puts art (320, 184) at screen (640, 368)).
- The surge: chest jump 18 px (110 ms out, 220 ms back to 6 px), shake 9 px for 200 ms, drain 140 ms.
- The counter break: roll starts 100 ms after the surge, `V = 311040 - (160u^2 + 20u)`, cracks at +400 / +570 / +710 ms, shatter at +830 ms, lids at +963 ms.
- The lids: 150 ms, 3 px columns, curve k from 0 to 1.25. Black 1,250 ms. Lamp 300 ms (cross flare 1 frame, 80 px arms). Line 200 ms ease-in. Slit 150 ms to 48 px half-height, flutter to 16 px, snap 330 ms (back 1.3); impact 2 frames at snap+200.
- The fall: three cuts 700 ms apart. Rings at the base fps (16/10/6/4) times up to 3.5.
- The word: Jersey 25 at 80 lowres px, letter spacing 5, at 3x; fronts in 750 ms (k = 0.12x + 0.88x^2), impact 2 frames, shake 12 px over 450 ms.
