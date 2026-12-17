# b03 LEARNINGS (for army round 3). Opus 5.5, 2026-12-16 ~18:35 UTC. Piece: MYTHICAL, THE ECLIPSE v2. Four filmed versions.

## Versions
1. **v1 (10.2 s)**: the whole structure in one pass (wide k=2 -> insert k=12 -> wide -> tilted rise -> peak k=4). The peak picture worked at once. Faults: (a) the first impact frame of each pair was never filmed because 102 x 33.33 ms = 3399.99 < 3400 (both pairs lost a frame); (b) the enemy ship's mast and yards crossed the black disc and the docked chest; (c) the lens debris (pure #12040C with a 1 px rim) was invisible on the dark deck; (d) the gem in the insert was a checkerboard (Bayer dither in the remap); (e) the chest did not move on screen for the first ~0.8 s of the rise.
2. **v2**: impact times moved 5 ms earlier (frame-safe); PARALLAX: the world drops 270 art px (pow 1.6, accelerating) while the sky pans 95, so the deck leaves the frame and the disc is clean at the dock; lens debris got a 2 px #FF2E63 rim and crosses the bright sky at 1.8 px/ms; no dither inside the gem. Result: the fall reads in stills.
3. **v3**: motionlint found 4 still runs (1.7 s) in the opening and the hold. The LEGENDARY rest was compressed 700 -> 400 ms (time remap, everything after shifts 300 ms); the hold got embers inside the disc, a 4-step bob (0,-1,-2,-1 per 300 ms), a ring rolling out of the gem on each heartbeat; the Dutch angle steps -4 -> -5 -> -6.3 deg on heartbeats. Still runs: 0.
4. **v4 (kept)**: the dying sun shards at the peak 5x16 -> 8x26 art px; at 5x16 they read as specks.

## What WORKED and why
- **The match-cut as the CAUSE.** The gold gem turning red (3 row-steps, 66 ms each), an insert where only the gem stays lit, then a hard cut to a red moon of the same size on the same screen point (insert gem 11 px x12 = 132 px; moon r 29 x2 = 118 px). Because the moon then eats LEGENDARY's sun, rule 5 is not a picture change but a story: MYTHICAL's own gem kills LEGENDARY's symbol.
- **Parallax for "falling up".** Sky pan 95 px, world drop 270 px (accelerating), chest screen y only 77 px up. The world falling away reads as the camera rising with the chest; it beat a07's single shared pan.
- **Lens debris must be rimmed and cross the BRIGHT part of the frame.** Dark shapes over the dark deck vanished (v1); with a 2 px crimson rim over the corona they read as huge things passing the camera in 6-10 frames.
- **The size jump hidden in the peak pair.** k=2 (chest 176 px) -> k=4 (chest 376 px) in the 66 ms of black/crimson shapes. The new framing is seen first as a silhouette. It feels like the chest swells to fill the sun.
- **A growing ring + heartbeat gives the dim middle a pulse.** Rings rolling out every 640 -> 300 ms (accelerating) plus a 1 px jolt and a one-band sky brightening for 66 ms. motionlint: 0 still runs.
- **The pixel tools**: discs, rings and lines drawn as fillRect spans (never canvas arcs, which antialias); rotation only via drawImage with smoothing off at art resolution; letters baked and thresholded at init.

## What FAILED or is still weak (honest)
- **The gold opening (0-1.6 s) is the weakest stretch**: the rays are wide pale alpha smears, the chest is 176 px on a busy gold deck, and on watch.png 7 frames look the same. It is the symmetric charge (it must look the same for every outcome) but it needs a bigger body.
- **The lens debris read as outlined boxes**, not as things inches from the lens: no scale cue (a near object should be cut by the frame edge, darker, and its rim thicker on the light side).
- **The chest is small in the rise** (176 px). The big chest only arrives at the peak.
- **The k=12 insert's background is flat brown stripes**; the insert is 550 ms and could be shorter (400).
- **The peak hold (4 s)** moves, but only in small things (embers, rings, glint): good for a still, low dopamine for 4 s. In the real flow the lid/weapon piece should take over after ~2.5 s.
- **The rigging silhouettes in the peak** are a 0.5x nearest downscale of the deck art: thin rigging lines break into dotted lines.

## Surprises
- **Frame timing**: an event at exactly N x 33.33 ms can be missed by the film (float < N). Put impact frames a few ms BEFORE a frame boundary.
- **Parallax was a bigger win than any debris.** The world leaving the frame said "up" before a single particle did.
- **The ring's growth alone is not visible on a contact sheet**; the heartbeat rings rolling out of it are.

## 3 things the next army should try
1. **A k=4 rise**: keep the chest at 376 px from the totality on (crop the world), so the big chest is not only the last 4 s; compare with this k=2 rise.
2. **Real near-lens debris**: one piece per second, cut by the frame edge, 1.5-2x the chest's size, motion-smeared into 3 held drawings, the rim thicker on the sun side.
3. **The charge with a body**: the gold sun's rays bend toward the chest during the charge (identical for every outcome), the chest squashes 1-2 px per beat; then the resolve reverses them.

## 3 things the next army should never do
1. **Never let world silhouettes cross the dominant picture** (masts through the black sun): drop the world out of the frame (parallax) before the dock.
2. **Never dither a small jewel**: a Bayer dither on a 11 px gem turns it into a checkerboard; dither only large areas.
3. **Never time an impact frame exactly on a frame boundary** (3400 ms at 30 fps): it can vanish.

## Numbers to reuse
- Shots: wide k=2 (640x360), insert k=12 (107x60), peak k=4 (320x180). Sun (320,84) r 28 at k=2; moon r 29 starts at (291,93); peak disc r 64 -> 66 at (160,84), chest bottom at y 132.
- Sky ramp near -> far: #E0305C #C42452 #B01E48 #84163C #5E1032 #420C28 #2C081E #1C0616, band 26 px (k=2) / 15 px (k=4), y squashed x1.15, Bayer dither.
- Rise 3161-5600 ms; sky pan 95 px inOut; world drop 270 x k^1.6; Dutch -0.07/-0.09/-0.11 rad; lens debris 1.8 px/ms; heartbeat 640 ms x0.88 per beat, min 300.
- Honesty: `node .../b03/honesty.js` -> 48 frames (0-1567 ms) pixel-identical between MYTHICAL and LEGENDARY-stays; the first difference is the resolve at 1600 ms.
