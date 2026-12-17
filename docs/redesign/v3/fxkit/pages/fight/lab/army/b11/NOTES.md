# b11 THE SEALS v2: notes
Army round 2, soldier b11 (Opus 5.5), 2026-12-16, 18:17 to 18:45 UTC. Page: `http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b11/index.html` (loops, 22.35 s).
Film: `film.mp4` (30 fps), `watch.png` (every 250 ms), `strip.png` (the DOUBLE, 12.03-13.20 s), `strip-sigh.png` (the exhale, 1.8-2.9 s), `strip-epic.png` (the last seal into EPIC, 18.0-19.0 s), `versions-snap.png` (the three snap versions, same seal, consecutive frames).

## What it is
Two honest paths on ONE chest skin (r2a: rung 1 COMMON grey iron, 2 UNCOMMON wood + green gem, 3 RARE silver + blue, 4 EPIC gold + violet; the same rung art on every path, so a tier always looks the same). Each path opens on a close shot (a14): the chest alone under a stepped spotlight, 6 screen px per art px (`STAGE.shot(6)`, 214x120 art px, presented once). EPIC punches to `STAGE.shot(8)` under its dark impact frame. Nothing else changes pixel size.

| film time | what |
|---|---|
| 0-1.0 s | fade in, path A: 3 bone-wax seals, each locking a vertical chain strap |
| 1.45 s tap, 1.87 snap | seal 1 EXHALES: THE SIGH (below) |
| 3.47 tap, 3.89 snap | seal 2 SURGES -> UNCOMMON: the new rung spreads OUTWARD FROM THE BROKEN SEAL (200 ms), hop, sparks, word |
| 6.09 tap, 6.85 snap | seal 3, the LAST one, on the lock: 760 ms strain + creeping letterbox, SURGE -> RARE: 2-frame navy impact, then light runs out along the plank rows (each row at its own speed), a light column, word drops in with a ring |
| 10.05 s | path B: 4 seals |
| 11.50 tap, 11.92 snap | THE DOUBLE (below) |
| 15.47 tap, 15.89 snap | seal exhales (the sigh again, in blue wax) |
| 17.49 tap, 18.25 snap | the LAST seal SURGES -> EPIC: 3-frame violet impact with speed lines, the camera punches 6 -> 8 px per art px, the chest lifts 7 art px and floats, arcs, EPIC, the captain's eyes cut in (18.9-19.9), the lid seam glows |

Every seal, identical up to its snap: the next seal blinks (cream ring, 450 ms), the pixel hand comes in and dips 2 px on the tap, then the STRAIN (420 ms; 760 for the last seal): the LUCK STREAM (a10) flows from the docked clover top-left into the seal (22 clover motes on one cubic curve), motes gather into it, the kit's 3 crack frames, the seal throbs 1 px in its last 40%, the strap rattles, the chest trembles 1 px. The clover pumps while it feeds. Then the snap: a hit-stop holding the seal SPLIT in two with a line of cream light (exhale 60 ms, U 70, R 85, E 120), then the halves fly and tumble, chips, the chain whips (verlet), a cream star, TWO shock rings and a 1 px camera kick (version 2, "crunch"). Everything broken stays on the deck.

**THE SIGH (exhale).** The halves fall LIMP (power 38 instead of 72, slow tumble), 8 grey chips, and the luck that went in comes back out as GREY WAX SMOKE: 9 puffs (discs of r 1-4 art px, #6e6b7c/#8f8c9c with a #b6b3c2 glint) roll out of the crack, rise, and break into dithered dots over ~1 s, plus grey motes drifting up from the lid seam. The chest SINKS 1 art px (6 screen px) from 60 to 760 ms after the hit-stop, then rises. Dust at the feet. Calm, readable, not sad.

**THE DOUBLE (its own beat, 3.1 s).** At the snap the world FREEZES: a hard cut to a pre-baked cold grey deck, the chest dimmed, every falling piece stops in the air, the struck seal hangs mid-strain (0-80 ms). Then TWO seals glow: the struck seal turns green-lit with growing rings and 4 orbiting sparks (80 ms), then its neighbour (260 ms), linked by an arc of luck. At 520 ms seal one SNAPS: the colour returns, the chest flashes a green silhouette and is UNCOMMON for 180 ms while the word UNCOMMON streaks past right to left with a 3-ghost smear (the skipped tier, visibly). At 700 ms seal two SNAPS: navy impact frame with speed lines, RARE lands (plank light, column), a 2 px shake, the chest hops 7 px, RARE drops in, the kit's pixel DOUBLE! stamp drops in under it with a gold ring, twice the debris.

## Which of his words it serves
- "I want like the luck shaking and popping upwards whenever something happens" (182): the luck stream is the visible CAUSE of every snap; a surge sends it bursting out as sparks; an exhale sends it out as grey smoke.
- "it felt nothing like upgrading" / "why did it upgrade" (169): the new tier GROWS OUT OF THE SEAL THAT BROKE (the wipe starts at that seal), so the cause and the change are in one place.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171), "the chest look tiny" (164): one pixel size per shot, chest 318-348 px tall from COMMON, 464 px at EPIC.
- "you cannot rush" (171), "INSANELY fast I cant even process" (169): words hold 1.4-2.6 s; the DOUBLE gets a 520 ms freeze before anything happens so the eye can read "two seals".
- "I don't like the next : calamity 50%" (182): no odds, no "next", no numbers.
- The ratchet (README): proven by pixel comparison (below).

## HONESTY CHECK (run: `node <this folder>/honesty.js` from /home/user/Ny mappe; result in `honesty.txt`)
The page takes `?a=XUU&b=DXU` (X exhale, U surge, D double) and `?only=a|b`. Five cases, 11 variant pairs, every 1/60 s frame hashed over the full 1280x720 canvas from the path start to the snap: ALL IDENTICAL.
- path A seal 1: exhale vs surge vs double, 113 frames identical; first difference 63 ms AFTER the snap (the hit-stop's split pose is shared too).
- path A seal 2: exhale vs surge vs double, 234 frames identical.
- path A last seal: RARE vs exhale, 411 frames identical.
- path B seal 1: double vs exhale vs surge, 113 frames identical; first difference 13 ms after the snap (the freeze).
- path B last seal: EPIC vs exhale, 492 frames identical; first difference exactly at the snap frame (8,200 ms).
One false alarm on the way: a variant with fewer outcomes than seals left a seal undrawn (a test bug, not a tell); fixed by always drawing every seal.

## SIZE CHECK
COMMON 53 art px x6 = 318 px tall (378 px wide); RARE 56x6 = 336 px; EPIC at the climax 58x8 = 464 px tall (568 wide) of 720. Target 240: passed from the first frame.

## Blueprint / round-1 ideas used, changed, dropped
- USED from a11 (credited; much of its code is reused): straps, verlet chains, halves + chips that stay on the deck, hit-stop holding the split pose, dark two-tone impact frames, the last seal on the lock with a longer strain and letterbox, the hand, the seals re-colouring to the reached tier, the EPIC punch and the eyes cut-in.
- USED from a10: the luck stream as the cause (rewritten small: a clover as the source, 22 motes, no number).
- USED from a14: the close shot with a spotlight as the first frame.
- USED from revealkit-art/seals: `seal_iron.png` frames (idle + 3 crack frames), palette-mapped once per tier at init (bone, green, blue, violet), and `double_word.png` as the pixel stamp (fixes a11's rotated font stamp).
- CHANGED: the UNCOMMON wipe now spreads from the broken seal outward, not left to right. The RARE light runs along plank rows instead of a ring (a11's "blue donut"). A DOUBLE breaks the struck seal AND its neighbour (two seals = two tiers you can count in the debris). OPEN QUESTION for the lead: in the game this means a double spends the next seal too; if seals are "chances", the next seal should be a bonus one, or the double should be drawn on one seal (e.g. a seal with two rims).
- DROPPED: a numbered luck counter (b12 owns it); only its clover icon stays as the stream's source.
