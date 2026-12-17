# K3 SAKUGA: THE KRAKEN FILM, round 1 (brief 134). Opus 5.5 director K3, 2026-12-16 16:46 UTC.
Files: film.html, film.js (everything, including the chest), film-watch.png (one frame every 250 ms), film-ladder.png (each rung at its NAME moment),
film-strip-offering.png, film-strip-legendary-mythical.png, film-strip-calamity-break.png (36 consecutive frames, 33 ms apart), dump/ (30 fps, 1551 frames).
Run: serve docs/redesign/v3, open /fxkit/pages/fight/lab/kfilm/k3/film.html (plays, loops); ?t=<ms> seeks and pauses. window.KFILM = { ready, dur, t(), seek(ms), shots(), play(), pause(), errors() }.

## How it is built
- Every frame is a pure function of t. Each shot has ONE pixel size k (2 / 4 / 5 / 6 / 8 screen px per art px): painted on a ceil(1280/k) x ceil(720/k) art canvas, blown up by k. Only words (Jersey 25) and letterbox bars are at screen resolution.
- Glows = stepped rings; rays = 3-tone wedges (dark, colour, light core); polygons are scanline-filled (hard edges). No ctx.filter, no getImageData (the maelstrom uses createImageData + putImageData into a buffer). Render ~3-9 ms a frame headless.
- THE CHEST is ONE swappable painter: `window.K3CHEST = { w, h, draw(g, x, y, st), sil(colour), whole }`, flat 2D pixel art 64 x 58 (black pearl shell, scallop lid, two plum tentacle bands with suckers, hooked beak lock with teal rim, coral crown). st = { tier 0..6, t, lid (gap px), lift, trem, sq, lit (suckers 0..1), cracks (0..1), lidFly [dx,dy], noShadow, noRim }. Define window.K3CHEST before film.js loads to drop in the new chestswarm/s11 art; sil(colour) is used for impact frames and smears.
- Each rung ADDS to the same chest: the suckers, the band stripes, the lock gem and a 1-px rim take the rarity colour (LEGENDARY+ a double rim); the seam opens; then aura size, rays, lift, the world (see ladder).
- Reused read-only: chest/chests.js (the five ladder chests + the regular chest), chest/deck-deck.png + deck-us.png (night-tinted at load), shared/people.js (captain, two crew busts), Jersey 25.

## Shot list (51.7 s, 12 shots, 11 cuts)
| # | ms | k | shot | what moves |
|---|---|---|---|---|
| 1 | 0-5200 | 2 | STILL NIGHT + THE TELL | wind dies (sea glints slow to a stop), bars slide in, slow tilt; bubbles + a teal shadow; the eye: a slit trembles, squeezes shut (anticipation), SNAPS open with overshoot at 3680-3900; suckers light one by one under the water; ripples; the captain staggers back |
| 2 | 5200-6800 | 8 | CUT-IN: THE EYE | hold-then-snap: the slit pupil trembles 700 ms, snaps ROUND in 160 ms (gentle: a gift); ripples; focus lines |
| 3 | 6800-10400 | 4 | THE STAKES | the five chests pop up with smears + overshoot, a light runs up the ladder and does not stop, focus lines into the empty 6th slot, KRAKEN'S slams down (2 teal impact frames at 9233-9300), dust ring, shake; LUCK x1 vs LUCK x10,000 |
| 4 | 10400-15300 | 4 | THE OFFERING | the sea bulges, the arm rises with the chest in its curled tip (smear), captain staggers, holds it against the moon in a moonbeam (suckers glow in a running wave), lowers it in an arc, 1-px squash + water rings + spray, the arm sinks |
| 5 | 15300-17900 | 5 | THE KRAKEN'S CHEST | close-up, water drips, the lid breathes light, tilt; KRAKEN'S CHEST + LUCK x10,000 slam in |
| 6 | 17900-20900 | 8 | MEMORY: A REGULAR CHEST | a manga panel slides in with speed lines; "NEXT: UNCOMMON 1 in 2"; the plain chest trembles and charges grey, the light sinks back, the lid pops: grey puff, COMMON, "it stopped at its first step" |
| 7 | 20900-22800 | 8 | CUT-IN: THE CREW | three slanted panels slam in from left / right / below (260 ms apart) with smears and overshoot; focus lines boil; sweat |
| 8 | 22800-25300 | 8 | THE HELD BREATH | the beak lock: pulse rings at 500 -> 80 ms, tremble, the seam cracks, light leaks, slow drips, focus lines close in |
| 9 | 25300-32500 | 5 | THE CLIMB: CERTAIN (one shot) | COMMON wakes 25300; UNCOMMON 26700, RARE 27800, EPIC 28800, LEGENDARY 30600 (bursts); each: CAUSE (light drawn in on spirals, focus lines, tremble, squash) -> hit-stop -> impact frame(s) -> colour floods -> word 220 ms after the colour; odds "CERTAIN" beside "a regular chest: 1 in N" |
| 10 | 32500-37100 | 6 | MYTHICAL: 1 in 2 | 2000 ms charge: the world darkens, red motes spiral in, three lightning strikes, 160 ms hit-stop, 3 red impact frames (34600), red floods, moon crimson, the sea rises past the rail, MYTHICAL |
| 11 | 37100-39100 | 8 | THE FREEZE | planned held breath: MYTHICAL frozen; a teal crack runs down the CALAMITY gem, it trembles; the captain sweats; "1 in 10" |
| 12 | 39100-51700 | 5 | CALAMITY (one shot, 12.6 s) | longest held breath 39100-44200: red drains, the sea goes still, the eye wakes under the ship, suckers go dark; a tentacle rises and TOUCHES the lock (42400 = the cause), suckers relight teal, cracks spread, pulses quicken, 300 ms total freeze; SNAP 44500: 4 navy/teal impact frames, the maelstrom opens, foam walls rise, a water column lifts the chest while the deck drops away (camera rises with it), CALAMITY at 45400; 47700 anticipation (squash, seam beams), 48400 the lid BURSTS (2 impact frames, lid flies off with a smear), light column, the anchor rises in it, hold to the end |

## Checks (tools/motionlint.py dump/; headless Chromium)
- 0 page errors / 0 console errors / 0 failed requests.
- Hard cuts flagged: the 11 shot cuts (5200, 6800 is soft, 10400, 15300 soft, 17900, 20900, 22800, 25300, 32500, 37100, 39100) + the IMPACT FRAMES (planned, in-shot): 9233-9300, 27800, 28800-28867, 30600-30700, 34600-34700, 44500-44633, 48400-48467.
- Still runs >= 400 ms: 5 (2900 ms = 6%): 37333-37933 = THE FREEZE (planned held breath); 4233-5200 (end of shot 1: the eye is open, ripples and suckers move but faintly), 10433-10933 (the bulge before the arm, mostly outside the focal centre), 17467-17900 (close-up between lid breaths), 19733-20133 (the regular chest after its puff). The 44200-44500 freeze before the CALAMITY snap is a planned 300 ms hit-stop (under the threshold).
- Flash: impact frames are two tones (rung dark + rung colour), never white, thin lines so the dark dominates; max 2 per burst, bursts >= 1 s apart except the 3 LEGENDARY frames.

## His lines, and what answers them (frame times)
- "see it going up from a common to a calamity": film-ladder.png; 25900 COMMON, 27200 UNC, 28300 RARE, 29300 EPIC, 31300 LEG, 35200 MYTH, 45800 CAL, all the same chest, each with more (rim, rays, lift, coins, red sea, maelstrom).
- "see how much better the chest is than a regular one": shot 3 (LUCK x1 vs x10,000, the kraken chest is the biggest), shot 6 (a regular chest stops at COMMON, 1 in 2), and every rung's odds pair "CERTAIN" / "a regular chest: 1 in 52 / 940 / 9,900 / 206,000".
- "EVEN BIGGER on animation, special effects": impact frames, focus lines, hit-stops, smears, coin geyser, lightning, rising sea, maelstrom, lid burst, light column.
- "insanely fast" / "instantly epic then legendary": certain rungs are 1000-1800 ms each with a visible cause; MYTHICAL gets a 2000 ms charge, CALAMITY a 5 s held breath.
- "why did it upgrade": every rung has a cause before the colour (light pulled in on spirals; the kraken's touch for CALAMITY).

## Weakest (honest)
1. The wide shots (1, 3, 4) are small: k 2 in shot 1 leaves the captain tiny; the offering arm reads as a thick hose more than a mast-thick arm.
2. My chest is a quick pixel painter: a purple box with stripes; the rarity colour on it (suckers, band stripes, rim) is thin, most of the "more" comes from FX around it. Swap in the s11 art.
3. The crew panel + freeze panels use 28-px busts with no expressions (no shock face, only a sweat drop).
4. The CALAMITY tail (45 -> 51.7 s) holds long on one composition.
Not checked: real-time playback smoothness in a headed browser (only headless render cost), fresh judges, phone (not wanted).
