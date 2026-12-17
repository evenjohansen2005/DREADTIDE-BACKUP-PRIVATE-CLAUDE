# boss1: the Harbour Warden, parts rig (brief 069), round 1, 2026-12-15

Page: `fxkit/pages/fight/lab/boss1/index.html` (+ `boss1.js`). Check: `node docs/redesign/v3/fxkit/pages/fight/lab/boss1/shoot.js` from the project root (server 8765). Desk 1280x720 only.

## How it is built
- 14 colours (`C` in boss1.js). Every part is painted in code onto its own canvas at 1 art px = 1 canvas px. A 1-px #120c1c outline is added automatically around every part, and black and white copies are made for the silhouette and the hit flash.
- Parts and pivots: legs (stand; kneel variant), coat flaps F/B (plus torn variants), torso (waist), head (neck; open-mouth variant), hat (neck), eye, beard (chin), upper arm (shoulder), forearm+fist (elbow), anchor (ring), chain (links along a quadratic curve from fist to ring).
- Drawn at 3 screen px per art px with rotation and fractional positions, nearest neighbour.
- Moves are keyframes (`M.*`) eased cubic in/out (strikes cubic in). Each move starts and ends on the live idle, so it cannot pop.
- Secondary motion: flaps, beard and chain read the pose 100-160 ms in the past.
- Every frame is a pure function of time. DEATH re-simulates the falling parts from the cut at 120 Hz each frame. `BOSS1.freeze(move, ms)` therefore gives exact frames.
- Deck: the painter from slice.js `drawBg`/`skyLife` (dawn palette), copied and split into back (sky/sea) and front (rail/deck) layers so the boss can go behind the rail.
- Captain: the PEOPLE avatar at scale 7/3 (135 px). That scale is not a whole number, so his pixels are uneven.

## Check, round 1
0 page errors, 0 console errors, 0 failed requests, 60 fps. Files: silhouette.png, rest.png, strip-swing/throw/slam/death.png, shoot.json.

## Known faults
- DEATH: the cut torso halves land as stiff blocks, and the heap reads as a pile of boxes, not a body cut in two. Coins are small.
- DEATH 2: the splash at the rail is small and mostly hidden by the rail.
- SLAM kneel: the coat flaps follow the lean and poke slightly into the deck. Standing up from the kneel swaps the leg canvas in 160 ms (a visible pop).
- Captain at 7/3 scale: uneven pixels.
- The hat lands about 100 ms after the STAGE move ends (small jump).

## Round 2 (coordinator's fix list, 2026-12-15)
- Captain: whole scale 2 (116 px).
- Head and hat painted 25% larger, and the hat raised so the face shows. Angry brow added (a 2-px line, low at the nose, sticking out of the face line). Eye is 3x3 with a 1-px core; additive glow about 10 px that pulses in idle and flares to 22 px in wind-ups. Two braids, lagged 120 and 170 ms.
- DEATH 1 rebuilt: two slashes, each 60 ms plus a 60 ms hit-stop, then a 120 ms freeze at 40% saturation. The assembled boss image is masked into 8 pieces by the two slashes plus two jagged fracture lines, and each piece is re-outlined. Pieces: gravity 2200 px/s², one bounce at 30%, friction, fade over 400 ms starting 900 ms after landing. The anchor is tossed, lands last and sticks with a 9 px shake. 40 coins of 12 px with a twinkle.
- Legs are now a thigh and a shin+boot per leg. The kneel is a real pose of those parts, and the stand-up blends over 180 ms. Coat flaps are clamped above the deck and bend outward.
- STAGE is 1.2 s, and the hat lands inside it.
- REACH SLAM (key 8, 2.45 s): 300 ms tell with a dotted arc and a landing ring, 140 ms flight to x 320, crack decal for 2 s, 500 ms drag back with sparks and a gouge line. The captain is hit at 704 ms.
- Check: 0/0/0 errors, 59.8 fps, 8 death pieces. Boss height about 266 px.
- Still wrong: the clamped front flap sticks out stiffly in the kneel; landed death pieces lie as flat wedges; the REACH dotted arc runs close to the top of the frame.
