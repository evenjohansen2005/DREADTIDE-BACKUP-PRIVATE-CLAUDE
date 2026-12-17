# b08 THE CALAMITY ARRIVAL: notes (Opus 5.5, soldier b08, army round 2, written 2026-12-16 18:37 UTC)

## What it is
What the world looks like AFTER CALAMITY lands. 10.6 s loop at 1280x720, two shots, each drawn into ONE `STAGE.shot(4)` canvas (320x180 art px, 4 screen px per art px) and presented once.

| time (film.mp4) | beat |
|---|---|
| 0.00-1.00 | LEAD-IN: one second of a04's break (11.77-12.53 s of a04/film.mp4, 24 frames stretched to 1.0 s; `lead/m01-24.jpg`): the black eye in the teal maelstrom, the chest pushes out of it. |
| 1.00-1.07 | Two-tone impact (navy + teal chest silhouette, then near-black + foam silhouette) at the same screen point as a04's chest. This is where round 1 always stopped. |
| 1.07-2.50 | SHOT W, the world from the SIDE: our ship lists on the rim of the maelstrom; a column of water erupts from the eye carrying the chest (half-size, real colours); the far sea STANDS UP as two breaking waves that curl over the eye; the camera tilts up with the column (120 -> 50 art px) and the ship sinks to the bottom-left corner. |
| 2.50-3.00 | THE FREEZE: a foam frost line climbs from the eye to the sky; below it the water stops and turns to ice (lighter ramp, facets, spray stops, snow starts). |
| 3.00-3.30 | Frozen hold, the chest pulses, a foam ring leaves it. |
| 3.30-3.85 | SHOT D, from our own deck: the crew in silhouette (backs, teal rim light) at the rail; between two frozen sea walls that tower past the frame and curl over like a cathedral arch, the chest RISES into a throne of two frozen wave curls (ease-back, ring, ice shards, small shake). Chest 71 art px = **284 screen px**. |
| 3.85-4.40 | The breath: the rays retract, the snow hangs; CALAMITY lowers into view (cut off at the top), hangs trembling for 60 ms ... |
| 4.40-4.48 | ... and slams down (ease-in, speed streaks). |
| 4.48-5.10 | Impact: 2 two-tone frames, 100 ms hit-stop, squash 1.12x0.78 -> 0.96x1.08 -> 1, 14 px shake decaying 500 ms, cracks run down both walls, ice dust and chunks fall, the crew duck, the chest flinches 1 px, the rays blast out wide. |
| 5.40-6.40 | THE COUNTER RETURNS TRANSFORMED: spray droplets arc up from the sea behind the rail into 8 slots; each glyph of the REAL number x311,040 locks as ice (one foam frame, then the CALAMITY ramp, a 4 px hop and a spark), left to right, 70 ms apart; LUCK and two teal clovers land. No digit is ever shown before it locks (no fake numbers). |
| 6.40-6.75 | The counter's pop: squash, leap 6 px, shake, ring and burst. |
| 6.80-10.60 | The hold, always moving: crew cheering (arms pump, staggered 140 ms), rays rotate, snow drifts, chest breathes 1 px and its gem/pearl glint, a shine sweeps the walls (8.2 s) and the word (9.0 s). |

## His words it serves
- "I want like perhaps a black screen, with some CRAZY cinematic when it goes from like mythical and calamity, I want the most cinematic, anametic crazyness ever, it has to be super creative" (182): the arrival is a new PLACE and a new physics (the sea obeys the chest: it stands up and freezes), not the same whirlpool again.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171), "INSANELY fast I cant even process" (169): one dominant picture per shot, the word gets a 0.6 s build (lower, hang, slam) before the hit.
- "the chest look tiny" (164), "perhaps the chest goes bigger and bigger" (18): 284 px, the biggest chest of the climb.
- "I want like the luck shaking and popping upwards whenever something happens" (182): the counter comes back with its pop (squash, leap, shake, spark), now made of the CALAMITY ice.
- "why the kraken tentacle is there at all times" (182): no guest from earlier tiers appears; the crew are the witnesses.

## Blueprint ideas used / changed / dropped
- Used all four ROUND2 ideas, but as TWO pictures instead of four beats: the ship on the rim + the sea standing up as walls (shot W); the crew silhouettes against teal light + the chest enthroned on frozen waves (shot D).
- Dropped the top-down maelstrom entirely after the lead-in (it is the picture every round-1 break ended on). The first shot after the landing is a SIDE view on purpose: a camera angle round 1 never used.
- The word does not build from particles or water (a03/a04); it is a heavy object that FALLS (weight was asked for).

## Credits (stolen with thanks)
- a04: the lead-in footage itself (its swallow-out ending), and its two-tone impact frames idea.
- a10: kit.js loaded from `../a10/kit.js` (hard-pixel text raster with the `cal` style, clovers, burst, ring, line) and the counter's pop grammar.
- a01: the freeze as the big "rules changed" signal; the word squash numbers.
- a03: "tilt the camera up so the rising thing has scale"; the honest frost colours (navy/teal/foam only).
- a14: impact = 2 frames, then a hit-stop, then a decaying shake alternating every 33 ms.

## Files
- index.html, piece.js (all art is procedural: a 320x180 Uint32 pixel buffer per frame + a few pre-baked sprites), lead/ (24 jpg frames of a04), film.mp4, watch.png, strip.png (word slam, 3.83-5.0 s), versions/ (sheets of v1-v4).

## Honesty and size checks
- HONESTY: this piece has no outcome. It only ever plays after CALAMITY is already decided (it starts at the landing). The one number shown is the real luck value x311,040, and its glyphs appear only as they lock (no spinning or random digits).
- SIZE: the chest at the climax and in the hold is the r2d rung-7 sprite at native 80x71 art px at k=4 = 320x284 screen px (bottom 2-6 art px hidden by the front throne curl and the counter label).
