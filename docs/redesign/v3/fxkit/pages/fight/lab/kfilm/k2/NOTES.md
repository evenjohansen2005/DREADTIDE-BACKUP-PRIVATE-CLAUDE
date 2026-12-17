# K2 ONE TAKE: the Kraken's chest, COMMON -> CALAMITY in one continuous camera (brief 134, round 1)
Written 2026-12-16 16:55 UTC (date -u) by the K2 director (Opus 5.5 helper). Dev files only; nothing published.

Open: `/fxkit/pages/fight/lab/kfilm/k2/film.html` (served from docs/redesign/v3). Plays on load and loops; `?t=<ms>` seeks; `?hold=1` pauses there.
`window.KFILM = { ready, dur (31600), t(), seek(ms), shots(), pause(), play(), render(ms), errors, prof }`.
Files: film.html, film.js, NOTES.md, film-watch.png (every 250 ms), film-ladder.png (each rung at its NAME), film-strip-offering.png,
film-strip-legendary-mythical.png, film-strip-calamity.png (36 consecutive frames each, 33 ms apart), dump/ (949 frames, 30 fps, 640x360 = the exact pixel grid).

## The approach (why it looks like this)
- ONE pixel size for the whole film: everything is drawn into a 640 x 360 buffer shown at 2x. The world (sky, moon, sea, ship, the arm, all FX) is
  procedural, so the camera can push and pull smoothly while every pixel stays whole. Glows are stepped discs, rays are 3-tone wedges, there are no gradients and no ctx.filter.
- The sprites (captain, Brakka, Tide, the regular chest) are drawn 1:1 only while the camera is at zoom 1. When the chest's light takes over the night (11.15 s)
  everyone becomes a SILHOUETTE rim-lit in the current rung colour. Silhouettes have no inner pixels, so they scale cleanly with the push.
- THE CHEST is one swappable function: `K2.chestArt(W, state) -> { c, mask, ox, oy, w, h, top, seam, lock }` (W = buffer px wide; state 'closed' | 'open').
  The default bakes KRAKENGIFT.drawChest per even width (pre-baked at load, about 5 s). To drop in the new flat chest from chestswarm/s11,
  replace `K2.chestArt` (pixel art: snap W to whole multiples). Everything else (rim, tint, seam light, lock glow) reads the anchors.
- THE CAUSE of every rung: the kraken's arm stays coiled behind the chest, and a light pulse travels down it along the suckers and lands in the chest,
  in the NEXT rung's colour (the held breath: teal pulses that land in the lock with a ring). Then a white OUTLINE hit frame, the colour floods in over 180 ms,
  the word appears AFTER the colour, and the camera punches in one step.

## Shot list (one take, no cuts; times in ms)
| ms | what moves |
|---|---|
| 0-4100 | A REGULAR CHEST at zoom 1 (the game as it is), slow drift. NEXT: UNCOMMON 1 in 2: the charge (motes drawn in, tremble), it makes it (1500, green ring); NEXT: RARE 1 in 3: charge, the light SINKS back (3400), the lid flops open, a grey puff, "1 step." |
| 4100-5400 | STILLNESS: the wind dies (the flag drops, the glints stop, the moon road goes still), thin letterbox, the camera TILTS UP from the deck to the sea |
| 5400-7500 | THE TELL: a teal eye opens in the black water (it drifts, the pupil breathes and turns), suckers light in a curve under the surface; the captain steps back; THE LADDER (6100) runs REGULAR -> GOLD -> DIAMOND -> RUBY -> DEEP-SEA -> KRAKEN'S (6 / 6, teal) |
| 7500-10300 | THE GIFT: the arm rises out of the sea, the camera tilts up with it; the chest held high against the moon, water pouring off; lowered gently; the camera tilts back down with it |
| 10300-11150 | COMMON: it lands pale (water ring, the captain staggers, Tide crouches), the word COMMON |
| 11150-12300 | the night darkens: the lantern dies, people become rim-lit silhouettes; the camera begins to ride the chest |
| 12300-14160 | THE HELD BREATH: 7 teal pulses run down the arm (gaps 520 -> 120 ms), each LANDS in the lock (ring + seam flare); the beak trembles; the camera creeps 1.0 -> 1.55 |
| 14160-18900 | THE CERTAIN RUNGS, ~1.1 s each and quickening: UNCOMMON 14460, RARE 15640 (rays leak from the seam), EPIC 16740 (it LIFTS off the deck, rays turn), LEGENDARY 17860 (110 ms hit-stop, coin geyser, letterbox thickens). Each: light runs down the arm in its colour, outline hit, colour, word, camera punch-in. Under each: "NEXT: X  CERTAIN / a regular chest: 1 in N"; the regular chest's silhouette on the left with "REGULAR: stopped at UNCOMMON" |
| 18900-20900 | MYTHICAL 1 in 2: the long charge (2 s): pulses quickening 520 -> 150 ms, 46 red motes drawn in from far, tremble |
| 20900-22500 | MYTHICAL: hit-stop 140 ms, the colour floods red; the camera PULLS BACK (2.6 -> 1.7) so the world event is seen: the moon bleeds crimson, the sea climbs the rail, lightning |
| 22500-24800 | CALAMITY 1 in 10: the longest held breath (2.3 s): ambient time slows to 50% then 12%, teal cracks open in the lid one by one, a teal ring pulses, the camera creeps 1.78 -> 3.05 (planned held breath) |
| 24800-24866 | IMPACT: 2 frames, two tones (navy + teal rings and rays, the chest a navy silhouette); never white |
| 24900-27700 | THE BREAK: the camera pulls all the way out (3.1 -> 0.82): the sea curls up into a wall around the ship (we are in the eye of the maelstrom); currents slide down the wall and race across it; a twisting water column lifts the chest; CALAMITY (25400) + "1 in 10 after MYTHICAL / 1 in 20 from this chest" |
| 27700-31600 | THE LID BURSTS (28300): the camera pushes back in; foam ring + sparks + shake; a teal and foam beam rises; the anchor rises out of the light, ring first, black with a foam outline; held to the end, then the loop |

## Checks (2026-12-16, headless Chromium, desk 1280x720)
- Page errors / console errors / failed requests: 0 / 0 / 0 (hold mode, play mode and dump).
- Live play: 60 fps rAF in headless (software rendering); frame cost median 3.8 ms, worst about 40 ms on first-visit cache misses (KFILM.prof has section times). Load (bakes) about 5 s.
- motionlint (dump/): 949 frames, focal motion mean 16.2% px/frame, **still runs >= 400 ms: 0**. "Cuts" it flags: 20900 = the MYTHICAL colour flood (a 180 ms crossfade of every light from gold to red: the whole screen changes colour, there is no camera cut); 24800 + 24900 = the planned 2-frame impact and the return from it; 31600 = the loop wrap. **There are no shot cuts.**
- Planned held breaths: 12300-14160 (moving: pulses + creep) and 22500-24800 (slowed time + creep). Neither is still.
- Flash safety: no white fills (the hit frames are white OUTLINES); the impact frame is navy + teal; lightning is thin pink lines.

## What serves his lines (frame times)
- "see how much better the chest is than a regular one": the film OPENS on a regular chest at game size that struggles (1 in 2 yes, 1 in 3 no, 0-4100). Every certain rung then shows "a regular chest: 1 in 2 / 3 / 8 / 18 / 11 / 21" under "CERTAIN"; the regular chest stays in frame as a dark silhouette with "REGULAR: stopped at UNCOMMON" while the kraken's chest passes that rung in 300 ms (14460) and keeps going. The prologue is flat and static on purpose; the kraken's film is the cinema.
- "we could really see it going up from a common to a calamity": film-ladder.png. Every rung is the SAME chest with one more layer: COMMON pale (11900); UNCOMMON ring + green pool (14900); RARE rays leaking (16050); EPIC lifted, turning rays, purple pool (17150); LEGENDARY gold geyser, thick rim, letterbox (18300); MYTHICAL red world, the moon, the sea (21500); CALAMITY the sea breaks (26000).
- "INSANELY fast / why did it upgrade": no rung is under 1 s; each has a visible cause (light down the arm) before its colour; the words come after the colour.
- "EVEN BIGGER on animation, special effects, cinematic": one continuous camera with a tilt-up, a ride on the arm, a creeping push, a punch-in per rung, a pull-back for MYTHICAL, the huge pull-out at the break, the push back in for the weapon.

## Weakest (honest)
1. The very start (0-4 s) is a flat side view at game size with small figures. It is that way on purpose (the regular chest = the game as it is), but it is the least beautiful part, and the regular chest's struggle is small on screen.
2. The maelstrom is a wall of current streaks curling up on both sides. It reads as "the sea rose around us", but not yet as a SPIRAL; it has no depth past the wall and no foam spiral seen from above.
3. The anchor at the end is a simple procedural silhouette (shaft, stock, ring, flukes); the weapon light is strong, the weapon itself is plain.
4. The silhouettes' rims flicker a little as the zoom changes (they are rescaled each frame); the arm is discs along a curve and reads as a "noodle with dots" at some angles.
5. The 2-frame impact is a big brightness change (navy + teal over a red frame): it is a flip, and the MYTHICAL flood 3.9 s earlier is another. Within any one second, at most 2.
Not checked: a real GPU browser (only headless software rendering), fresh eyes, the new s11 chest art (not there yet), sound (none by rule).
