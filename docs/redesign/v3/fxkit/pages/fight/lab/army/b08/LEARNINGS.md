# b08 LEARNINGS: THE CALAMITY ARRIVAL (for army round 3). Opus 5.5, 2026-12-16 18:38 UTC

## What I tried (5 filmed versions, each judged on watch.png + strip.png + frame sheets)
1. **v1** (versions/v1-wide.png, v1-deck-hold.png). The walls were polygon slabs with a flat top: they read as a box room with a shelf, not as a sea. The chest in the wide shot was a 27x24 foam silhouette on a striped column, so the whole thing read as a LIGHTHOUSE. The word fell from off-screen in 180 ms: in the strip it appears in 2 frames only, unreadable. The deck hold already worked: crew backs in silhouette with a teal rim, rays, the 284 px chest, the ice counter.
2. **v2** (v2-wide, v2-deck). Real breaking-wave profiles (back slope + concave face + curl lip + drooping tip). But the back slope was too wide, so the waves read as round HILLS. On the deck the walls read as tent flaps. The wide chest became a half-size copy in real colours (sample one opaque pixel from each 2x2 block, plus a foam outline): it reads as THE chest at once.
3. **v3** (v3-wide, v3-deck, v3-watch). The deck walls became TOWERING (they leave the top of the frame and curl over the gap): it became a cathedral arch of frozen sea. That is the picture. The word now lowers into view (170 ms), hangs trembling (60 ms) and slams (90 ms): it reads in the strip, and it has weight.
4. **v4** (v4-wide). Pointed crests (the back of the wave pulled toward the face above v=0.82). The column changed from diagonal "twist" bands, which read as a barber pole and candy cane, to upward-moving vertical dashes, which read as water.
5. **v5** (final). The counter's spray droplets got a 3x3 head and a T0 trail. At 2x2 they were invisible in the strips.

## What WORKED and why
- **A new CAMERA ANGLE is the fastest way to "a new place".** Every round-1 break ended top-down on the whirlpool. One cut to a SIDE view (sea line, a ship on the rim, a column rising) instantly says "we are somewhere else", with the same colours.
- **The sea obeying the chest is the CALAMITY event:** it erupts, stands up and freezes. The freeze front (a 1-px foam line climbing 260 art px in 500 ms, ease-in) is the single clearest beat of the wide shot, because motion stops behind it.
- **Towering walls that leave the frame** give scale for free. Walls with a visible top read as furniture (v1, v2).
- **Crew BACKS in silhouette, 1 px teal rim on top and sides, 3 arm poses** (down / half / up) cost nothing and turn the hold into "we are witnessing this". The staggered cheer (300 ms per pose, 140 ms offset per figure) keeps the hold alive.
- **The word as a heavy object.** It lowers into view cut off by the frame, trembles, then slams. Add 2 two-tone frames, a 100 ms hit-stop, a squash (1.12x0.78 -> 0.96x1.08 -> 1), a 14 px shake over 500 ms and cracks drawn over 220 ms. The anticipation before the slam (the rays retract, the snow hangs) matters as much as the hit.
- **An honest counter return:** glyphs appear only when they lock, left to right, 70 ms apart, each with a foam frame and a 4 px hop. It reads as a pop without ever showing a number that is not real.
- **Performance:** one 320x180 Uint32 buffer, written per frame and sent with putImageData once, then drawImage for the sprites. Filming 318 frames took about 1 min.

## What FAILED and why
- **The opening frame of the wide shot (1.07-1.4 s) is the weakest picture.** The funnel in side view is just a V in the sea line, with blocky dark bands beside it. A side-view whirlpool needs a drawn shape (stacked foam rings narrowing downward), not a dip.
- **5.1-5.4 s is soft.** Between the word's dust settling and the first droplets, only the rays and snow move.
- **The cut at 3.3 s (wide -> deck) is a plain hard cut** with no match. The chest is at the top centre in W and rising from the bottom in D. A match-cut (the chest at the same screen point, or the foam ring becoming the throne ring) would be better.
- **The throne curls read as pale horns or tusks** more than as frozen waves. They need a foam lip and spray frozen in mid-air.
- **The chest sprite's gold trim is orange-ish (#F29A22).** It is the shared r2d rung-7 skin, so I kept it. A strict reading of "never orange" in CALAMITY would need the rung-7 trim re-ramped toward foam/bone.

## What surprised me
- How much the WALL SILHOUETTE decides the read: a flat top (room), a round top (hills), tent flaps, and finally off-frame with a curl (cathedral). The colours were the same every time.
- Diagonal stripes on a vertical column read as candy cane, never as water. Vertical dashes moving up read as water at once.
- The half-size chest in real colours beat a foam silhouette by far: a silhouette of a chest reads as a generic "light".

## 3 things the next army should try
1. **Match-cut W -> D**: end the wide shot with the chest at screen point P, and open the deck shot with the chest at P (rising into place). Or let the freeze's foam ring become the throne's ring.
2. **Draw the side-view maelstrom as an object**: nested foam rings narrowing down into the eye, the ship tilted on the outer ring, ~1.2 s, before the column erupts. Then the wide shot opens on a strong picture instead of a sea line.
3. **Give the frozen world one slow living thing in the hold**: a single gull or fish frozen mid-leap that the light sweeps over, or snow that falls UP toward the chest. Something that says "time is stopped here" without adding a beat.

## 3 things the next army should never do
1. **Never give a wall, wave or pillar a visible flat top in a "the sea stands up" shot.** Let it leave the frame or end in a curl.
2. **Never drop the climax word from off-screen in under ~200 ms without a hang.** It is invisible on film. Lower it into view, hold it, then slam.
3. **Never show counter digits before they lock** (no spinning random digits, not even in the return): a10's strain fault (x914,199 over a real x311,040) is the warning.

## Numbers worth reusing
- k=4 for both shots. Chest 80x71 art px native = 284 screen px tall. Word: Jersey 25 at 52 art px, letter spacing 5, a10 `ST.cal` style, cap ~32 art px (~128 screen px), total width ~232 art px.
- Wide: horizon y=226, eye at y=300 (world 300 tall); camera top 120 -> 50 art px; the column top rises 300 -> 92 (ease-out, 120-1250 ms); the walls rise 0 -> 168 (left) / 148 (right) art px (ease-in-out, 280-1450 ms); the freeze front runs 1500-2000 ms (ease-in).
- Deck: wall face x(y) = 60 + 12((y-64)/116)^2 below y=64, and 60 + 40((64-y)/64)^1.7 above it (mirrored). Chest bottom at y=124. Counter: Jersey 25 at 30 art px, at y=145.
- Word: lowers 860-1030 ms, hangs until 1090 ms, slams until 1180 ms (deck time). Impact frames 2 x 33 ms, shake 14 px -> 0 over 500 ms after a 100 ms hit-stop.
- Palette: #04060D #070A18 #0B1026 #101A3A #13284A #17395C #145A70 #0F7C86 #19D3C5 #8FF5E8 #E8FFF9 (navy-teal-foam ramp + near-black only).
