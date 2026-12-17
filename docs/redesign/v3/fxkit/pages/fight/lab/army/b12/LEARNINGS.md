# b12 LEARNINGS: the counter v2 (for army round 3)
Written 2026-12-16 18:36 UTC by Opus 5.5 (soldier b12). 1 art px = 4 screen px (STAGE.shot(4)). Times are ms at 30 fps.

## What I tried, in order (including what I threw away)
1. **Everything at 4x in one 320x180 shot** (a10 was 2x). The counter at 4x looks like his photo 1 (thick outline, fat digits), and the chest is finally big (rung 1 = 176 px, rung 6 = 272 px tall) while sharing the frame with a big counter. The deck is seen 1:1 through a window at (160,120) of the 640x360 art. KEEP.
2. **Three reels, filmed on 30 consecutive frames of the mega pop (x4,320 -> x311,040):**
   - `reel=set` (a10's whole-digit shuffle, restricted to the target's digits 3/1/0/4): FAILED HONESTY. Whole-digit frames read as real values: x44,001, **x311,333**, **x310,000**, x311,444. A number one digit off the truth is the worst kind of lie.
   - `reel=own` (each reel slides a strip of only its OWN final digit): honest, but every frame shows two half-digits stacked; the number reads as garbage for 400 ms.
   - `reel=slot` (KEPT): when the roll starts, every digit becomes a dark slot window with moving green streaks (a blur no one can read as a digit); 110 ms before its lock, the true digit drops in from above (back-ease 1.6) and locks with a hop + flash. The number visibly WIDENS from 4 to 6 slots first, so you feel the size before you read it. Every frame shows either the real old number, slots, or true digits.
3. **The strain without numbers**: shake 1 -> 3 art px (every 33 ms), the rim flickers #B0183E / #FF6B8E (every 133 ms, then 66 ms), the fill top band goes #FFFBEA (white-hot), the fire grows x1.8 with a white tip band, the chest rattles 1-2 px, the world shakes 0 -> 2 px. It reads as "about to burst" with x311,040 rock still. Enough; no number motion is needed.
4. **Cracks v1 (a10's 1 px lines)** were invisible at 4x on a busy number. v2: a 3 px dark seam with a 1 px #FFF4DA core, the newest seam flashing #FFFFFF for 2 frames + a 3 art px jolt. Readable on the strip.
5. **The leap to centre v1** (350 ms, ease in-out, 14 px arc) floated. v2: 250 ms ease-out, 18 px arc, 50 ms squash before, 70 ms squash on landing + a ring. It now reads as a jump.
6. **Level 3 v1 (F27, two lines)** looked SMALLER than level 2's plated one-line counter (the plate made L2 wide). Fixed to F32. Lesson: judge level size by total silhouette area, not by font size.

## What WORKED, and why
- **The freeze picture** (20.03-21.1 s): a violet-grey frozen world (a01's ramp, pre-baked once), grey stream particles hanging in the air, and the only colour on screen is the burning green counter and the chest. One dominant picture. The stream hanging is the bridge: you see what the counter was doing when time stopped.
- **The slot reel** (8.47-9.0 s): it is honest AND it is the slot-machine feeling; the widening is the dopamine.
- **Five levels as five BEHAVIOURS** (stills at 1.4 / 2.7 / 6.0 / 7.0 / 9.9 s): L1 small plain line; L2 a dark plate (a banner) appears, clovers bob; L3 the plate leaves and the number takes its own line and drips; L4 rays open and it breathes 8% every 800 ms; L5 huge, 16 rays, clover rain onto the deck, each heartbeat thumps the deck. Each is nameable in one word: line, plate, drip, breath, rain.
- **The docked counter at F29** (cap 72 screen px): the fire, the gold crown and the red rim read from the far end of the room.
- **The honest STAY path**: same code until RES; the stream simply runs dry at the lock and the counter exhales.
- **Honesty measured**: CAL vs STAY are pixel-identical for frames 1-601 (0-19,967 ms); the first different frame is 20,033 ms (the first after RES = 20,000).

## What FAILED or is weak (honest)
- **The first honesty run FAILED**: the STAY stream's tail started to fade 40 ms before the resolve (frame 19,967 differed). One frame of tell. Fixed (the tail may never start before RES). Lesson: run the pixel diff; you will not see it by eye.
- At centre, the fire (26 art px tall) covers LUCK and the clovers; the word is hard to read in the strain/freeze frames.
- The level-4/5 rays are plain lines; they cross the deck's rigging and look busy against the sunset.
- The tier word sits beside the chest, small (F15); fine for a counter piece, not a final answer.
- The LEGENDARY gold world (golden_deck) has a different ship silhouette from the normal deck, so the wipe shows the rigging jump.
- The return (23.9-26.3 s) is a static counter over the spinning eye: a hold with only foam drips.

## What surprised me
- An off-by-one honest-looking number (x311,333 one reel early) is MORE misleading than wild random numbers: it looks like a real result.
- Making the reel honest made it more exciting, not less: blur slots promise "something big is landing" without lying about what.
- Film timestamps are float: frame 601 is 19,999.98 ms, so a "t < RES" branch is still in the shared part. Keep RES on a frame boundary or check by frame index.

## The 3 things the next army should try
1. **Slot reels with a sound-like rhythm**: lock stagger by size (60 ms normal, 90 ms mega); try 140 ms for the last digit only (the "last cherry" hold), still showing only blur until it lands.
2. **Fire that parts around the word**: draw the flame tongues from the number's sides and leave a gap behind LUCK, or move LUCK under the number when it burns.
3. **The freeze as the counter's moment**: try a whole-step zoom (4x -> 6x shot, under the cream frame) onto the counter at the third crack, so the shatter fills the screen.

## The 3 things the next army should never do
1. Never let a reel show a whole digit that is not its final one (no shuffle, no count-up, no backward roll): use a blur.
2. Never start ANY outcome-specific motion before the resolve frame, not even a fade's first step; prove it with a pixel diff of both outcomes.
3. Never crack the counter during a strain that both outcomes share: a crack is a promise.

## Numbers to reuse
- Layouts (art px at 4x, cap centre y): L1 F16 y22 one line; L2 F21 y24 one line + plate; L3 LUCK F10 y12 / number F32 y37; L4 F11 y16 / F35 y45; L5 F12 y19 / F46 y57; dock F9 y9 / F29 y32 at x60; centre F13 y18 / F50 y60. Leaps 4/5/6/8/10 art px.
- Slot: window = cap + 2*outline + 3; fill #0E2A18, frame #0B2414, shadow #07060E; 3 streak columns (middle 2 px), dashes 5 on / 4 off scrolling 0.45 px/ms in G.a / G.c; drop-in 110 ms eBack(1.6).
- Freeze ramp: #08080c #15131b #221f29 #332f3b #46414f #5c5766 #736d7d #8c8590 (l^0.7 into 8 steps), drain 140 ms.
- Strain 1,100 ms; resolve -> leap 80 ms later (250 ms) -> cracks +290/+470/+650 after landing... (20,620 / 20,800 / 20,980) -> shatter 21,150 -> black 21,284 -> shards gone 21,700 -> pure black 1,250 ms -> pixel 22,950.
