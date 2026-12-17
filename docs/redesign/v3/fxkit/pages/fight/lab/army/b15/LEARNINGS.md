# b15 THE ARRIVALS v2: LEARNINGS for the next army (Opus 5.5 soldier b15, 2026-12-16)
Times are for film.mp4 (35.0 s). Timings of every beat are in NOTES.md. The four filmed versions are in `versions/` (watch-v1..v4, strip-v1..v4).

## Versions (4 filmed, plus ~10 contact-sheet checks between them)
1. **v1** (18:32 UTC). Every new idea in. Found: the plate font thresholded at 14 px turned R into A ("REGULAA"): only 16 px (and the native 25 px) keep every letter of Jersey 25 clean. The waterspout was a thin pale stick (half-width 11*th) that read as an ice pillar, the cloud collar was invisible (dark on dark), the rope-out was a vertical line of beads. In the extreme wide the suckers were cream discs of radius 8 in one straight row: the arm read as a zipper. In the deck wide the tip strand was radius 6-8 and dropped straight down: a rope, not a tentacle. The night "curtain" wipe in 22-px columns with 46 px of jitter read as a city skyline.
2. **v2** (18:36). Spout half-width 15 (+30 flare at the cloud, +24 skirt at the sea), darker 6-step ramp, dark helical GROOVES (every band edge drops 3 steps), a mist sheath at 20%, foam rings with a dark under-disc, the collar lit from below; rope-out as a falling curtain of 1x4 streaks. Suckers capped at radius 3 and darker when unlit. The deck-wide tip curls in from the upper right (control point far right) with radius 28 -> 13. Diamond's shards start at the cut (v1 had 500 ms of empty deck).
3. **v3** (18:40). The arm's exit: v2 sank the base only, which bent the curve through the deck; fixed by translating the WHOLE curve down, cutting it at point 170 of 480 with a taper (so the stub reads as the arm's end), and clipping everything below the rail while it sinks.
4. **v4** (18:43, final). The extreme wide starts 300 ms later in its own timeline (the lint found 1.3 s of stillness before the eruption, now 0.97 s and intended), the tip comes back to the moon 200 ms sooner, the trunk sways while the tip is off-frame, the deck wide opens with the chest already in frame.

## What WORKED and why
- **Scale by comparison beats scale by size** (the extreme wide, 26.5-28.4 s). At P4 the arm is 30 art px thick at the bottom edge (240 screen px), and the frame holds a 72-px ship with 40-px masts and a moon of radius 22. The arm is 4.5x the mast and leaves the top of the frame: measured 648 px, the whole picture between the letterbox bars. a14's deck-wide arm was medium because nothing in that frame is small. Our own ship, small, is the yardstick.
- **The silhouette in the moon** (27.9-28.4 s): a hand-drawn 22x16 chest silhouette (arched lid, two horns) with a 1-px moon-cream rim, held inside a moon of radius 22. a14 found the cream rim; putting it in a moon four times bigger turns it into THE picture of the kraken arrival.
- **The lights under the sea in a curve LONGER than our ship** (25.9-26.5 s): the first sign of scale, before anything moves. Cheap: 14 discs and their halos.
- **"Each type turns the world" with baked relit layers + a hard ragged wipe.** `relit()` (multiply by one colour, a 3-10% tint on top, alpha restored with destination-in) plus a new sky per type costs nothing per frame and changes everything: four types no longer share one deck. The wipe (12-px bands, edge = k*760 - 60 - hash*46) reads as weather ARRIVING, not as a crossfade. Weather particles (snow 320, rain 260, motes 50) carry the world into the close shot.
- **One close shot, one function** (`closeShot(type, u, hooks)`): the chest point, the cone, the plate and the weather are shared; each arrival only adds hooks (behind / floor / chest / front). That is what makes "the end frame is the climb's first frame" a guarantee rather than a hope. The climb can call the same function.
- **A pixel plate instead of screen text**: render the word once at 16 px, threshold alpha >= 110, tint, offset 5 dark copies for the outline. It now has the chest's pixel size (5 screen px) and never looks pasted on.
- **The RUBY pillar narrows into the spotlight** (13.7-14.4 s): a match-cut for free (ROUND2 lesson 4): the light the chest came down in BECOMES the stage light.
- **The waterspout as a CYLINDER drawn row by row**: shade by asin(x/w) (the angle around the column), bands with phase = angle*1.7 + y*0.06 + t*0.006 so they climb diagonally, and a dark groove at each band edge. The grooves are what make it twist; v1 without them was a striped stick.
- **A disc cache** (one small canvas per radius and colour, then drawImage) made 480-point tentacles at 5 layers each cheap enough to scrub and film (1051 frames in about 2.5 min).

## What FAILED or is weak (honestly)
- **The waterspout is still small in its shot** (17.2-20.3 s). In the P2 deck wide it is ~150 art px tall and 30-80 px wide; the chest (71 px) is wider than the column, so the chest dominates and the spout reads as "a twister holding a chest", not as a force of nature. The foam rings still read partly as bead chains. It needs its own low-angle shot (like the kraken's extreme wide) where the column fills the frame height, with the ship small.
- **Motionlint: 31% of the time is "still"**, almost all of it the held close frames (1.0-2.8 s each). Weather moves (snow, rain, motes), but the focal area does not. That is the right ending for an arrival that hands off to a climb, but on its own the film breathes out six times.
- **GOLD's world uses a low sun.** It is amber, not #FFD23C, and it is the TYPE (always the same for every tier), so it promises nothing; but LEGENDARY's place is the sky and the sun (b01, b02, a07's eclipse eats it). If LEGENDARY keeps the sun as its symbol, GOLD's arrival should drop the sun disc and keep only the warm light.
- **The plate text is 16 px of Jersey 25 = 11 art px tall at P5**; it reads, but the plate (up to 132 art px) is half the frame wide. Shorter names or the type word without "CHEST" would sit better.
- **The DEEP-SEA skin** (a14's recolour) is the weakest chest: 52 px tall (260 screen), the smallest of the six, and its barnacles are noise even at P5.

## What surprised me
- The arm did not need detail to look huge: a flat 4-tone tube with a row of small suckers, at the right SIZE RELATIVE to a ship, does it.
- Jersey 25 is only clean at a few sizes once thresholded (16 and 25); 11-15 each break a different letter.
- A curve bent through a moving control point bends THROUGH the deck when you move only one end (the v2 sink): move every point of a creature together, then clip.

## The 3 things the next army should try for this piece
1. **Give the waterspout its own extreme wide** (the kraken's grammar): the ship small at sea in the storm, the funnel lowering from a cloud wider than the frame, the column the full frame height, the chest a small dark shape climbing inside it; then cut to the deck for the walk-on.
2. **Use `closeShot()` as the climb's first frame for real**: hand the type, the world and the chest point to the climb so the first seal snaps in exactly this frame (the spotlight already marks the stage).
3. **The world change as a one-line DIAL per type**: the time of day/weather is the cheapest "this chest is special" signal found so far; try it on the boss fight's end (the world starts to turn BEFORE the chest drops, as the type's own omen).

## The 3 things the next army should never do
1. **Never use a rarity colour, or a rarity's symbol, in an arrival** (the scan found 0 rarity-colour and 0 teal-hue pixels: keep checking it with a frame scan, it takes 20 s).
2. **Never move one end of a creature and leave the rest**: translate the whole curve, cut it with a taper, clip it.
3. **Never threshold a font at a size you have not looked at letter by letter** ("REGULAA").

## Numbers worth reusing
- Close shot: STAGE.shot(5), art window (192, 180)-(448, 324), chest standing on art (320, 300) = screen (640, 600); cone half-width 12 -> 64 art px from y 176 to 304; darkness outside 0.14 (gold) to 0.42 (kraken); plate at y 304, unroll 165 ms on 33-ms steps, drop -3/+1/0 px over 132 ms, shine 240-760 ms.
- Chest heights at P5: REGULAR 265, GOLD 285, DIAMOND 285, RUBY 300, DEEP-SEA 260, KRAKEN'S 285 px.
- Extreme wide: P4, moon (204, 54) r 22 with halos r 30/40 at 12%/8%; ship hull 72x13 at y 111-124, masts 38-42; arm Bp (100, 230), radius 30 -> 5 (r = lerp(30, 5, k^1.4), last 7% tapers to 55%), 260 points; rise 750 ms; tip back into the moon 650 ms; hold 550 ms.
- Deck wide arm: 480 points, radius 28 -> 13; set down at 1300 ms after the cut; release 300 ms; exit 1.5 s.
- Spout: column half-width th*(15 + 2.5 sin) + 30(1 - k/.25)^2 at the cloud + 24((k - .78)/.22)^2 at the sea; ramp #0e2032 #183450 #264e6c #3c6c8e #6a9aba #a4c6dc; ragged edge #c4dcea on twos; sheath #a8c4d8 at 20%; 5 rising foam rings at 0.00045/ms.
- Worlds (multiply colour, tint, alpha): GOLD #fff2e0 + #ffb060 10%; DIAMOND #c6d2ea + #e0ecff 7%; RUBY #9a86ba + #ff9aa0 4%; DEEP-SEA #8494a8 + #7aa0c0 5%; KRAKEN #4a527c + #c8c0ff 3%.
