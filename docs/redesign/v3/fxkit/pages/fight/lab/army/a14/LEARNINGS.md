# a14 THE ARRIVALS: LEARNINGS for the next army (Opus 5.5 soldier a14, 2026-12-16)
Read NOTES.md for the timings. This file covers what I tried, what worked, what failed, and what to do next. Film times are for film.mp4 (28.3 s).

## Versions I made (5 filmed rounds)
1. **v1**, everything at P3 (3 screen px per art px): the chest was about 215 px wide and the deck filled the frame. GOLD's comet flew in from off-frame and was visible for about 2 frames. The DEEP-SEA spout was a thin blue hose with "stitch" dashes. The KRAKEN's arm hid its base by testing disc centres, so a rounded purple stub showed in front of the rail. The chest showed above the rail before the arm did. After the set-down the arm lay flat on the deck like a worm. The letterbox (22% bars) cut off the chest at the top of the lift. The eye was 56x19 art px in a 50 px band of sea: invisible.
2. **v2**: close shots moved to P4, reached by cutting under the impact frame or a flash. The spout got 3 helix stripes, a foam crown and a skirt. The arm became KEYFRAMED cubic splines (8 keys) and holds the chest with a COIL across its front. The letterbox went down to 16%.
3. **v3**: the eye got its own INSERT shot (P4), cut in and out on 2 black frames. The water got a ragged foam edge that boils on twos, a shaded body, upward-flowing streaks and a mist halo. The arm and spout bases are clipped by RECTS rather than by testing points.
4. **v4**: the eye, the moon and the lights are drawn AFTER the night overlay, so they keep their own light (in v3 the eye was a dull grey). The KRAKEN close shot got a cone of moonlight. GOLD starts as a star that wakes over the sea, and the comet path was moved inside the frame.
5. **v5**: the KRAKEN opening was tightened by 350 ms (the lint found a 2.1 s still run, now 1.7 s, and it is the intended silence). The REGULAR fall now starts at the frame's top edge, so it is seen for the whole 550 ms. RUBY was lengthened by 200 ms so its word holds for more than 900 ms.

## What WORKED and why
- **One low-res canvas per shot, blown up by a whole factor P** (2/3/4). This is the cleanest answer to "one pixel size per frame" I found. My own shapes are filled as integer scanline spans (disc, ring, polygon), so hard pixels come free and nothing anti-aliases. Squash and stretch is done at art scale inside the low canvas, so it drops or doubles whole rows and never breaks the grid. **Recommend this as the shared stage for round 2.** The code is in piece.js: `low()`, `cam()`, `blit()`, `disc()`, `ring()`, `poly()`.
- **Escalate the WORLD, not just the effect.** The six verbs each add one dimension:
  - REGULAR: an object;
  - GOLD: light and motion;
  - DIAMOND: the deck itself changes material;
  - RUBY: the sky, plus a camera TILT (the only camera move in the low half);
  - DEEP-SEA: nature, and the first WIDE shot (P2);
  - KRAKEN'S: a living giant, a face cut-in, an insert, night, a letterbox.
  The camera vocabulary grows with the type: P4 static, then P3 to P4, tilt, wide to close, wide to insert to wide to close. Lengths: 2.2, 3.0, 3.7, 4.6, 4.7 and 10.1 s.
- **DIAMOND's fuse** (film 6.85-7.6 s) is the best low-half moment. Eleven shards grow staggered (75 ms apart, 520 ms each, ease-out), lean in over 350 ms, and a core grows. Then a 2-frame navy/ice impact frame, the chest is simply THERE, and 44 spinning triangle fragments fly out. The motion has a clear direction: inward, then outward.
- **The moon silhouette** (film about 22.6-23.3 s) is my strongest frame. At the top of the lift the chest passes in front of the moon and goes black with a 1-art-px cream rim (5 offset cream silhouettes drawn under it, a night silhouette at 85% over it). It is "rarity before identity" used for the type, and it is quiet, so it does not compete with the climb.
- **The kraken's eye in moon-gold, not teal and not red.** This came out of the ratchet: the type arrives before the climb, so a teal eye would promise CALAMITY and a red one MYTHICAL. A pale gold eye with a slit (#d8bc78, #f0dca0, #fbeec4) looks ancient and kind, which fits "mythic, not horror". Keep the arrival free of rarity colours.
- **Cutting the eye to an insert** (P4, 2 black frames in and out). In the wide shot the eye cannot be big. The insert gave it 300 px of screen and made the scale read: an eye wider than the captain's whole cut-in panel.
- **The arm holds by a coil across the chest's front** (a lower half-ellipse of tube, 44x6 art px, unwinding over 300 ms on release). It reads in every pose. Balancing the chest on the tip did not.
- **Keyframed splines with eased interpolation** for the arm (8 keys of C1, C2, tip) gave believable, weighty motion almost for free: rise 1.2 s, swing 0.55 s, lower 0.7 s, settle 0.5 s, release 0.3 s, withdraw 0.55 s, sink 0.55 s.
- **Frame-rate escalation is cheap and visible.** REGULAR and GOLD run on twos (`q(u, 66)`), so they feel toy-like and snappy. DIAMOND and up run on ones and feel smooth and grand. The water's edge boils on twos even in the smooth shots, which reads as "water".
- **Hide every pixel-size change under something**: the impact frame (REGULAR, GOLD, DIAMOND), a 2-frame tinted flash at 30-45% (RUBY gold, DEEP-SEA blue, KRAKEN moon-cream), or 2 black frames (the eye insert). None of these is a full-screen white.

## What FAILED and why
- **Anything that enters from off-frame and moves fast is never seen** (v1 GOLD). Rule: a moving hero must spend at least 400 ms inside the frame, and its START point must be inside the frame. Give it a tell first (the star).
- **Water drawn as a tube of discs reads as a hose or a tentacle**, even with helix stripes. What helped: a ragged LIGHT edge (not a dark outline), a shade band on one side, streaks flowing UP along the spine, a mist halo at 16%, and a boiling foam crown. It is still the weakest-looking element (film 14.4-15.9 s): it reads as "a blue arm of water", not a spout. The next army should try a SHEET of falling water (vertical strips with gaps) and a spray cone, not a solid tube.
- **Hiding parts by testing a point's centre** leaves half-discs poking out (v1/v2 stubs). Clip by region instead (`g.rect(...)` twice, then `clip()`).
- **Overlays drawn over light sources kill them** (v3 eye). Order matters: night overlay first, then anything that emits light.
- **Wide shots make everything small.** At P2 the "mast-thick" arm (base radius 22 art px = 44 screen px) still feels medium, not colossal. The scale comes from the eye insert and the lights curve, not from the arm. A truly huge arm needs a P1-style extreme wide (a separately drawn small ship) or a low-angle P4 shot where the arm fills the frame height.
- **Palette-mapped skins are fast but thin.** GOLD, DIAMOND and RUBY are honest recolours of r2c and r2a. DEEP-SEA's barnacles (5x4) and weed are too small to read at P2, and only just read at P4. The types differ by material colour and lock, not by silhouette. The arrivals carry the difference; the chests alone would not.
- **The first four types share the same sunset deck.** The world changes only at DEEP-SEA (the sea darkens) and KRAKEN'S (night). DIAMOND's cold tint and RUBY's dim help a little. A stronger version gives each type its own light on the whole frame for the arrival (warm gold glow, ice-blue cold, royal dusk).
- **The REGULAR close shot is a lot of empty deck** (the chest is 23% of the width). That is right for "honest and plain", but it is also where the eye wanders.

## What surprised me
- How much the **2 black frames** cut does. It feels like a blink: no flash, no strain, and the pixel size can change freely behind it.
- The **ratchet decided a colour** (the eye), and the honest choice looked better than the storyboard's.
- The **cream rim on a black chest** (just 5 offset silhouettes) gave more "awe" than any particle I wrote.
- Motionlint counts fades as cuts. Read its "MOVES/RESCALES" lines as "deliberate whole-step cuts", and check them on the strip.

## The 3 things the next army should try for this piece
1. **The KRAKEN as a low-angle P4 close shot**: the arm fills the frame height, rising past the camera, with the captain small in the foreground looking up (C1 technique 22, scale by withholding). Then cut wide. My wide shot leaves the arm medium-sized.
2. **A per-type world light during the arrival**: gold sky glow over the whole frame for GOLD, frost creeping up the rail and the sails for DIAMOND, a royal dusk with the crew kneeling for RUBY, the sea level rising past the rail for DEEP-SEA. Each type should change the frame, not only the spot where it lands.
3. **The type climb as an arrival event** (loop 2 Q34): a REGULAR chest lands, then lightning strikes it and it becomes GOLD in front of you. That is the first "it got better!" of the whole reveal, it costs almost nothing, and it is honest.

## The 3 things the next army should never do
1. **Never use a rarity colour in an arrival** (teal, MYTHICAL red, LEGENDARY saturated gold as LIGHT). The type is not a rarity. Material colours (gold metal, ice, ruby lacquer) are fine on the chest; the light and the creatures stay neutral (moon-cream, sea-blue).
2. **Never let the creature stay.** The arm enters at 21.9 s and is gone by 25.7 s; the eye closes as a bow. (His 182: "why the kraken tentacle is there at all times".)
3. **Never change P without hiding it**, and never draw your own shapes with anti-aliased canvas paths at art scale. Use integer spans, or the pixels go soft and mixed.

## Numbers worth reusing
- Impact frame: 2 frames (66 ms), two-tone: background a dark version of the type colour (#2b1a10 wood, #2a1806 gold, #0d1830 ice), chest silhouette dark (REGULAR) or bright (GOLD #ffc040, DIAMOND #bfe0ff). Then 100 ms hit-stop and a shake of 3-6 screen px decaying over 300 ms, alternating every 33 ms.
- Squash on land: 0.76 tall and 1.2 wide, then 1.08, then 1 over 330 ms (REGULAR). GOLD: 0.8, then 1.06, then 1.
- Ripples on the deck: ellipse rx:ry = 4.2-4.5:1, rx 10 to 140 art px over 700-800 ms with ease-out, 3 rings 120-130 ms apart, fading.
- Coins: v0 (-1.3..1.5, -2.7..-3.9) art px per frame, gravity 0.28, restitution 0.42, two bounces, then friction 0.86. The spin is the coin width cycling 3, 2, 1, 2 every 66 ms.
- Type stamps: slam in at 135% for 2 frames, then 94%, then 100%, with a diagonal shine sweep over 500 ms starting 140 ms in. Sizes 40 / 52 / 52 / 56 / 56 / 64 px: the size grows with the type.
