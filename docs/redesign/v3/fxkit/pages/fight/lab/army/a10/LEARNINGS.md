# a10 LEARNINGS: the luck counter (for army round 2)
Written 2026-12-16 18:10 UTC by Opus 5.5 (soldier a10). Honest, with numbers. Art px = 2 screen px. Times are ms at 30 fps (1 frame = 33 ms).

## What I tried, in order (including what I threw away)
1. **v1: everything on a 640x360 ART canvas, blitted at exactly 2x.** Text and clovers are rasterised at art resolution, alpha-thresholded (>=110) and cached. This made "one pixel size per frame" true by construction, even while the counter squashes, grows and shrinks (squash = re-rasterise the glyph with ctx.scale(sx, sy), quantised to 0.05 steps; size change = a different integer font size, never image scaling). KEEP THIS. It also means the chest is drawn at 2x (80 art px wide = 160 screen px): small, the cost of the rule.
2. **v1 bug: the new value showed on the impact frame**, 190 ms before the reels started (you saw "x311,040" flash, then the reels spun from x4,320). Fix: until the roll starts, draw the OLD string. Lesson: the number must never change before its own animation.
3. **v1 reels: the clip window was the glyph's full raster height** (outline + descender pad), so two digits showed stacked in every frame. v2: window = cap + 2*outline + 5 art px. Still messy: with 10-19 steps in 230-500 ms, every frame showed two half digits. **v3 (kept): during the first 72% of each reel's spin, show WHOLE digits only (no sub-step offset); only the last 28% slides with the overshoot.** In the strip it now reads as a slot shuffle racing through real-looking numbers (x59,742 -> x074,174 -> x297,596 -> x309,717 -> lock). This was the single biggest quality jump. See `strip-megapop.png`.
4. **Clovers v1 were dark blobs**: the four leaves overlapped into one disc, and my canvas-composite shading did not show (never found why). v2: shade per pixel from the mask at cache time (lit edge top-left, shade bottom-right, 1 px dark line, INK shadow offset 1), cut a 1 px cross gap between leaves, separate stem. Readable from 10 art px up.
5. **Layouts v1 had no headroom**: at levels 3-5 the leap pushed "LUCK" off the top of the screen. Final layouts (art px, cap centre y): L1 one line F28 y36; L2 one line F34 y38; L3 split LUCK F16 y30 / number F44 y64; L4 F18 y36 / F60 y80; L5 F20 y44 / F86 y104; dock F11 y13 / F30 y35 at x=78; break F22 y44 / F96 y110. Leap heights 12/16/20/24/30 art px. Rule: top line y must be > leap + 8.
6. **Fire v1 was "grass"** (independent column heights). v2: 3+ tongues per number (one per ~9 art px), each a triangle with power 1.4 falloff, heights re-rolled at 12 fps (83 ms), 4 bands (tip #E2FFB0, #B4F57A, #72E05E, base #2A8A3C) inside a 1 px dark #0B2414 line, plus embers. Reads as flame. Base at the number's upper third so the digits stand IN the fire.
7. **Shatter v1 was too slow** (shards moved ~20 px before the cut, it looked like a glitch). v2: shard speed 0.16-0.46 px/ms outward from the impact point (x1.4 near it), up-kick 0.1-0.24, gravity 0.0009 px/ms²; frame 1 is cream silhouettes of the shards on a world darkened to 80% (#12020A); the world stays dark (70%) until the black so there is no extra brightness flip. Now it is a real explosion. 26 Voronoi seeds (10 clustered at the impact), cells pre-cut once at init (getImageData only there).
8. **Teal return v1 was hard to read** (teal rim on a teal sea). v2: navy line + FOAM rim (#E8FFF9) = legible. The crack seams v1 were drawn across everything (grey scribbles); v2 masks them to the counter's own pixels (destination-in with the teal snapshot), drawn after the digit wave ends.

## What WORKED, and why
- **The mega pop** (8750-9600): squash 60 ms -> leap 130 ms -> hang with a 1-2 px alternating shake while 6 reels lock left to right 55 ms apart -> fall 130 ms -> land squash 70 ms -> bounce 180 ms. Plus a shockwave ring and 46 sparks at the apex. The racing reels are the dopamine: big numbers flickering past. He said players "love HIGH numbers" (184); the reels show MANY high numbers in a second.
- **The cause tag hanging 220 ms at the source** (pop 160 ms: size 0.5 -> 1.35 -> 1.12 -> 1, then a 6 px rise) before it flies. You always know what caused the pop. Flight 250-370 ms on a cubic curve, alternating sides, with a 6-dot trail.
- **The stream** as the visible cause of each climb step: 60-170 clover sparks on one cubic curve, 2-4 lanes, a bright comet head, a pulsing plus at the lock. Thickness grows with each step; at MYTHICAL it turns half red-pink (hot). The counter "pumps" a 50 ms squash every 220 ms while it flows.
- **The drag**: the chest pulling the counter out of the corner (1,000 ms, eIO) gives the break a cause and moves the counter to centre without a cut.
- **Shards as the last thing alive in the black** (22884-23300): the black feels caused. Then 1,250 ms of nothing.
- **The pour**: 8 glyphs x 115 ms, each a 120 ms hop then a 580 ms quadratic fall on a spiral, font size stepping 96 -> 12 (pixel-true). Each arrival = a ring + a plus flare in the eye. A rhythm of small rewards on the way out.

## What FAILED or is weak (be honest)
- **The strain's free-spinning reels show random numbers** (x914,199, x893,977, x681,744) for ~650 ms before the backward roll. Intended as "the digits blur, the world runs wrong", but a player may read it as the luck CHANGING (up or down). That brushes against the ratchet. Round 2: during the strain, spin ONLY the low digits, or blur them into vertical streak glyphs that cannot be read as numbers.
- **The backward roll (200 ms) is not readable** as backwards at 30 fps with whole-digit steps: it just looks like more shuffling. It needs either slower steps (1 digit per 2 frames) or a visible direction (digits sliding UP with the half-step offset kept).
- **The docked counter is small** (F30 = 36 screen px cap) and sits over the sail; its gold crown at LEGENDARY and its fire at MYTHICAL are barely noticed at full-screen size. The ignite (19520) is a 9 px hop: too small for "the counter catches fire". Round 2: dock bigger (F40), and make the ignition a full pop (leap + flare 2x the width).
- **Levels 2 and 3 are not different enough.** Level 2's change (clovers sway, lighter rim) is invisible; only the split at level 3 reads. Level 4's heartbeat (4% for 90 ms every 900 ms) is too weak. Level 5's glint wave reads.
- **The god rays at LEGENDARY and the moon at MYTHICAL are placeholders** (flat translucent bands, a plain disc). Not my piece, but they make my frames look cheaper.
- **The CALAMITY word is a stand-in**; and the counter's teal return competes with it for the top of the frame for 1 s.
- **motionlint** reports 30% "still" time and 8 cuts: the stills are measured on the chest (the counter at the top moves during them; the 1.7 s black is intended), the cuts are the 3 lightning strikes, the shatter, the cut to black and the 3-step fade. None is a mistake, but the 3-step end fade could be a smoother 6-step one.

## What surprised me
- Whole-digit reel frames look BETTER than smooth sub-step scrolling in pixel art. Smoothness is the enemy here; legible flicker is the pleasure.
- A one-frame cream silhouette did more for the shatter than any amount of particles.
- Re-rasterising text per size/squash is cheap enough (cache hit rate high after the first pass): no per-frame getImageData, 943 frames filmed with no errors.
- Teal-on-teal: the CALAMITY palette needs the foam colour as the separator; navy alone vanishes on the maelstrom.

## The 3 things the next army should try
1. **Reel the counter with a slot WINDOW**: draw a dark plate behind each digit only during the roll (a 1 art px navy frame, 2 px shadow), so the shuffle reads as a slot machine, then the plate snaps away on lock. Keep whole-digit frames for the first 70%.
2. **Make every level a NEW BEHAVIOUR, not a style**: L2 the clovers start to bob; L3 the number gets its own line AND a pedestal plate; L4 it breathes (8%, not 4%) and drips; L5 it is so heavy the deck shakes 1 px when it lands. Then judge with one still per level side by side: each must be nameable.
3. **The strain without fake numbers**: try the digits stretching vertically (re-rasterised sy 1.0 -> 1.6) and vibrating, the comma popping out, the x spinning like a coin, instead of random values. The counter can look like it is bursting without showing any number other than the true one.

## The 3 things the next army should never do
1. Never show the new value before its animation (the impact frame must still show the old number).
2. Never scale a pre-rendered glyph or sprite by a non-integer factor; re-rasterise at the new size, or the pixel size breaks (and it shimmers).
3. Never use a rarity colour on the counter before that rarity happened (no gold rim at x100, no red before MYTHICAL, no teal before the black). The counter's own colour is luck green; it borrows a tier's light only when the tier is real.

## Numbers to reuse
- Pop: inhale -90..0 ms (sy 0.94), squash 0-60 (sy 0.80, sx 1.12), leap 60-190 (eOut, sy 1.16 -> 1.04), hang 190-(190+230+55*(digits-1)) with a 1-2 px shake every 33 ms, fall 130 ms (eIn), land 70 ms (sy 0.86), bounce 180 ms at 18% of the leap. Reels start at +190 ms, lock at +230 + 55*k ms (k = digit index from the left), eBack(1.25) for the last 28%, per-digit 3 px hop and 50 ms cream flash on lock.
- Luck green: #E2FFB0 / #B4F57A / #72E05E / #3FB24E, line #0B2414, rim #2E8C46 (L1), #5CC85A (L2), #C8FF6A (L3+), gold rim #FFD23C at LEGENDARY only, red rim #B0183E + line #1A0610 at MYTHICAL.
- CALAMITY counter: fill #E8FFF9 / #8FF5E8 / #19D3C5 / #0E8C8A, line #0B1026, rim #E8FFF9.
- Black: shards fade 22884-23300 in 3 steps, pure black 1,250 ms, teal star 300 ms (arms 4-6 art px, blinking every 100 ms), line 200 ms to 220 art px, eye 350 ms (column-by-column lens, hard edges).
