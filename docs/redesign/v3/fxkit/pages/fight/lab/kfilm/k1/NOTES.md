# K1 STORYBOARD+: THE KRAKEN FILM, round 1 (brief 134). Opus 5.5, director K1, 2026-12-16 (finished 16:46 UTC).
Files: film.html (plays on load, loops; ?t=<ms> seeks, ?pause=1 holds), film.js (window.KFILM = { ready, dur, t(), seek(ms), shots(), setChest(fn), pause(on), errors() }),
dump/ (30 fps, 1143 frames) + dump-report.json, film-watch.png, film-ladder.png, film-strip-{offering,leg-myth,calamity}.png.
Reads (never edits): chest/deck-us.png, deck-deck.png, chest/chests.js (the ladder's five chests), shared/people.js (captain, Brakka, Tide), the font.
Tools (scratch, not in the repo): /tmp/claude-0/s/856526756403/scratchpad/k1/shoot.js (dump via KFILM.seek + toDataURL), sheets.py (watch / ladder / strip sheets from a dump).

## How it is built
ONE WORLD: a 640 x 440 art canvas. The camera crops it to 1280 x 720 at a WHOLE zoom k (2 wide, 4 medium/close, 6 close, 8 extreme) and pans by whole art px,
so every frame has one pixel size. k changes only at a cut, or once under the two-tone impact frame (29.8 s). Glows are stepped rings, rays are 3-tone wedges,
and the maelstrom and water column are pre-baked (4 openings x 12 phases). No ctx.filter, no getImageData per frame. The world heels by whole-px column shear.
THE CHEST is one swappable function: `window.KFILM_CHEST(G, x, by, o)` (set it before film.js loads) or `KFILM.setChest(fn)`. It is drawn ~56 x 56 art px, with
o = { col, band, lit, lid, lock, dx, flash, wash, rim, rimW, core }. The stand-in is my own flat 2D kraken chest (black pearl shell, scallop lid,
tentacle bands whose suckers take the rarity colour, a hooked beak lock, a coral crown, a pearl), with a 1 px ink outline.
Each rung ADDS to the same chest: the suckers, seam and keyhole take the colour, then a colour rim (2 px from LEGENDARY), a colour wash that floods in at
each burst, then aura size, rays (from RARE), the lid rattling a crack (RARE), lifting and hovering (EPIC), coins, the letterbox and the crew turning (LEGENDARY).

## Shot list (38.1 s, 10 shots; hard cuts at 4200, 7600, 11000, 12900, 14400, 16800, 22300, 26100, 34500, plus the impact zoom step inside shot 9 at 29800-29900)
| # | ms | shot | what moves |
|---|---|---|---|
| 1 | 0-4200 | ESTABLISHING + THE TELL (wide k2) | the camera tilts down from the moon to the deck the whole shot; the wind dies (the pennant drops limp, glints stop); bubbles, ripple rings, 9 suckers light under the water, the TEAL EYE opens (3050-3700), the captain staggers back |
| 2 | 4200-7600 | THE STAKES insert (k2, slow dolly) | "EVERY CHEST STARTS AT COMMON"; the REGULAR chest rattles and charges its UNCOMMON pip (1 in 2) and gives out ("COMMON. it did not climb", 5020); the light runs GOLD..DEEP-SEA, each one's CERTAIN pips fill higher (0,0,1,2,3); KRAKEN'S hops, its column fills 4 pips at once, "CERTAIN TO LEGENDARY" (6450), then MYTHICAL 1 in 2 and CALAMITY 1 in 10 glow |
| 3 | 7600-11000 | THE GIFT (wide k2, tilt up and down) | an arm rises out of the sea with the chest cupped in its curl, water pouring; it is held up against the moon (9000-9600), then lowered toward the deck; the captain looks up, then crouches |
| 4 | 11000-12900 | CLOSE-UP set-down (k4) | a gentle landing (eased out), the deck dips 1 px, a water ring spreads, the arm lets go and slides out; "KRAKEN'S CHEST" + "6 / 6 the top of the ladder" (12050) |
| 5 | 12900-14400 | REACTION x3 (k6; the busts are drawn at k6 too) | three panels slam in 280 ms apart (Brakka, Tide, the captain), rays turning, a jolt; the chest breathes teal behind |
| 6 | 14400-16800 | THE HELD BREATH (k8 on the beak lock) | pulses ramp 520 -> 80 ms, rings, the lock trembles, pale COMMON light breathes in the seam, drips fall in slow motion, the camera creeps; COMMON, then NEXT: UNCOMMON / CERTAIN |
| 7 | 16800-22300 | THE CLIMB (k4, ONE continuous shot) | 4 rungs, each CHARGE (light motes drawn into the chest; the next colour climbs the tentacle bands sucker by sucker) -> PULSE (beak clack, white outline, hit-stop 70-140 ms) -> BURST (the colour floods the chest, rings, sparks) -> NAME -> SETTLE. Names at 17600 UNCOMMON, 18870 RARE, 20010 EPIC, 21600 LEGENDARY |
| 8 | 22300-26100 | MYTHICAL 1 in 2 (wide k2) | NEXT: MYTHICAL 1 in 2 + "a REGULAR chest gets here 1 time in 9,911"; two huge arms rise from the sea and arch over the ship to the chest (the CAUSE), the sea swells and sprays over the rail, the moon reddens, crimson motes run from the arm tips into the chest; a bolt strikes at 24600, crimson floods the world; MYTHICAL at 24830 |
| 9 | 26100-34500 | THE LONGEST BREATH -> CALAMITY (k6 -> impact -> k2) | NEXT: CALAMITY 1 in 10 (+ REGULAR 1 in 206,500); the world slows down, beats ramp 700 -> 70 ms, one more TEAL CRACK per beat in the crimson light, crimson drains to navy, the captain's panel and a falling sweat drop. 29800: a 3-frame two-tone impact (navy + teal chest silhouette, foam outline; the zoom steps under it). Then the sea breaks: the camera shakes, foam geysers burst over the rail, the maelstrom opens, the ship drops and heels 2 degrees, the crew stagger, a water column lifts the chest; CALAMITY at 31100; "1 in 20 from a KRAKEN'S CHEST", "a REGULAR chest: 1 in 206,500" |
| 10 | 34500-38100 | THE LID BURSTS (k4) | the lid shudders, the light is drawn in; 35500 the pulse, the lid blows away, the tentacle bands let go and open like arms, a stepped pillar of light; the anchor of light rises (35900-37800, held); fade at the end for the loop |

## His lines, and where they are served (frame times)
- "we could really see it going up from a common to a calamity": the ladder 14800 COMMON, 17600, 18870, 20010, 21600, 25130, 31450, + the open at 37300 (film-ladder.png); every rung is on the SAME chest and adds a layer.
- "see how much better the chest is than a regular one": shot 2 (5000-5300 the regular struggles and fails; 6450 the kraken's column fills to LEGENDARY as CERTAIN), and a REGULAR line under every rung (1 in 2 / 7 / 52 / 943 / 9,911 / 206,500, cumulative from tools/climb-sim numbers in CLIMB.md 3b).
- "EVEN BIGGER on animation, special effects": shots 8-10 (the arms, the strike, the maelstrom, the heel, the geysers, the column, the pillar).
- "even more cinematic": the tilts (shots 1, 3), close-ups by whole zoom steps (k4/6/8), the letterbox growing with the stakes (40 -> 80 -> 110), slow-down before CALAMITY, the impact zoom step.
- 169 "INSANELY fast" / "why did it upgrade": certain rungs 1.1-1.7 s each with the word held until the next charge; MYTHICAL 3.8 s; the CALAMITY breath 3.7 s. Every rung has a visible CAUSE before the colour (the bands' suckers fill, motes are drawn in; the arms and the bolt for MYTHICAL; the teal cracks for CALAMITY).

## Checks (2026-12-16 16:46 UTC, headless Chromium)
- 0 page errors / 0 console errors / 0 failed requests; KFILM.errors() empty. Live playback runs in real time (3.0 s played in 3 s).
- motionlint (dump/): 1143 frames, 0 still runs >= 400 ms (no named held breath is still: they all move); 8 hard cuts found, all placed (4200, 7600, 12900, 14400, 16800, 22300, 26100, and 29900 = the impact zoom step). 11000 and 34500 are cuts too but change less than 55% of the screen.
- Flash: 1 big brightness jump in the whole film (4200, the cut into the dark insert); at most 1 in any second; near-white pixels at most 1.7% of a frame; no full-screen white.
- Render: median 3.6 ms, p95 16 ms, max 40 ms per frame (the CALAMITY wide, with the column shear, is the costliest).

## Weakest (honest)
1. The chest stand-in: my own quick flat 2D art. It is dark and busy, and the beak reads as a black wedge; at the bursts the colour wash turns it into a flat tinted shape for about 150 ms. Swap in the s11 chest via KFILM_CHEST.
2. The gift (shot 3): in the wide shot the chest is small (about 120 screen px), the arm is a plain tube, and the kraken never shows more than its eye.
3. The reaction panels use static PEOPLE busts (only a jolt and moving rays): no faces react.
4. Length 38.1 s, longer than the 20-30 s the brief allows the first CALAMITY; the stakes insert (3.4 s) and the gift (3.4 s) are the cuts to make.
5. The small odds lines under the rungs compete with the rays (they have a dark band now).
Not checked: fresh eyes; a real (non-headless) browser at 60 fps; the s11 chest dropped in; any sound (none by rule).
