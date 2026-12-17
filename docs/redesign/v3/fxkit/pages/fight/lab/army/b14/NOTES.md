# b14 THE OMENS v2: notes
Soldier b14, army round 2 (Opus 5.5), 2026-12-16, 18:17 to 18:40 UTC. Built on a12 (the under-the-hull shot, its code for the hull, water, shoal ball and heave) and a07 (the sun as LEGENDARY's symbol). Copied unchanged from a12/revealkit: `art/shoal_fish.png`, `art/shoal_sparkle.png`, `art/flyfish_gold_a12.png` (a12's gold flying fish). The crew busts are revealkit-art/busts (art A), loaded from there.

Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b14/index.html (19.2 s, loops). Honesty variants: `?stop=1`, `?stop=2`, `?stop=3` end the climb at the 1st, 2nd or 3rd resolve with an exhale and no omen.
Film: film.mp4 (30 fps), watch.png (every 250 ms), strip.png (7.5-8.7 s: the back rises, the eyes open, look at the shoal, snap to us).

## What it is
The chest is r2d (the KRAKEN'S chest), EPIC to CALAMITY. Each step has the same grammar:
deck hold, then the IDENTICAL strain (1 px tremble, letterbox creeping to 10 art px), then the resolve. When the step comes, the resolve IS the omen: its own cut-away shot. A deck shot follows with the consequence, and then a crew shot at the rail. The tier hits are stubs (impact frames, the next rung, the word); other soldiers own those set pieces.

| step | omen shot (own place) | consequence on deck | crew at the rail (seen from the water) |
|---|---|---|---|
| EPIC -> LEGENDARY | THE SKY 1.5-3.3 s: a low sun on the horizon; ~31 flying fish in 4 depth layers leap from the sea and cross the sun as black silhouettes with gold rims; the last, 116 art px long, passes the lens over the sun | 3.3-4.15 s: the gold light steps onto the deck in 3 hard steps; its shadow and the shoal's shadows race over the planks; gold glints rain; one fish falls out of the sky and flops beside the chest | 4.15-5.0 s: wonder, faces lit gold from above, glints falling, three fish cross the sky behind them |
| LEGENDARY -> MYTHICAL | THE DEEP 7.0-9.1 s: under our hull. The red shoal is ALREADY balled in fear when we cut in. A back wider than the ship rises from below (0.8 s). Two eyes open (slit, half, full); they watch the shoal; then they SNAP to us (8.4 s: the pupils centre, a flare, the shoal flinches). The eyes close and the back sinks (it exits on screen) | 9.1-9.9 s: the ship HEAVES (the whole frame lifts 5 art px = 20 screen px and drops), the chest hops, a swell runs left, the gold drains to dusk | 9.9-10.7 s: terror, faces red-lit from below, sweat flying, a 1 px tremble |
| MYTHICAL -> CALAMITY | THE EMPTY SEA 12.6-14.6 s: the water under the hull is FULL (64 fish of all three colours, milling); everyone stops dead (80 ms); everyone bolts LEFT, accelerating, with streaks; five giants pass the lens (the largest 236 art px = 944 screen px); then nothing. The light leaves in hard steps (red, half, grey), the surface flattens, the motes stop. ONE last fish, which had been trying to flee slowly, stops mid-stroke at 13.42 s; two crystals appear, then rime (foam #E8FFF9) grows around it; its last bubble hangs. 14.1 s: one teal pixel blinks far below | 14.6-15.4 s: the red rain STOPS in the air, the colour drains in 2 hard steps, the sea goes flat, the ship SINKS 4 art px as the water withdraws | 15.4-16.2 s: drained grey, no tremble, slow rise; a sweat drop falls from the captain and STOPS in the air |

Then the bars close (16.2 s), black for 1.2 s with one teal pixel beating at the lock, and a CALAMITY stub (17.56 s on).

## His words it serves
- "if the higher tiers can get even crazier animation ... legendary and mythical feels somewhat the same" (182): each omen is a different PLACE and a different KIND: the sky and abundance (up, light, many small things) / the deep and presence (down, dark, one huge thing that looks at you) / the same deep emptied (absence, stillness, cold). Rule 6 of ROUND2 (LEGENDARY = the sky, MYTHICAL = the sea, CALAMITY = the abyss).
- "I dont get why the kraken tentacle is there at all times" (182): the kraken appears once, 2.1 s, does its job (it looks at us), closes its eyes and sinks on screen. In the CALAMITY omen it is absent; even the light leaves.
- "I don't like the 'next : calamity 50%' at all, why should it tell?" (182): no text, no odds. The world tells, and only when it is true.
- "INSANELY fast I cant even process" (169): every omen opens with a breath (the sun alone 300 ms; the shoal already in fear 200 ms before the back appears; the full calm sea 240 ms before the bolt) and holds its payoff (the eyes ~0.85 s, the frozen fish ~1.2 s).
- "Things enter when they act and leave after" (README/182): the crew enter when there is something to react to and are cut away; the fish, the back and the giants all leave the frame.
- THE RATCHET (README): the strain is one function (`hold` with `strainAt`) used before every resolve. Measured: see the honesty check below.

## Blueprint / brief: used, changed, dropped
- USED: a12's under-the-hull shot (its hull, water bands, shoal ball and the deck heave, redrawn for a 320x180 art canvas); the gold flying fish (a12's sprite) for the fish that lands; a07's sun as LEGENDARY's symbol; the brief's three omens and the "deck consequence" shots.
- CHANGED: the brief asks for 1.2-2 s per omen. SKY is 1.8 s, EMPTY 2.0 s, DEEP 2.1 s: the back needs 0.8 s to rise before the eyes can pay off. Below 2 s the eyes came too soon after the cut to read as "it was there all along".
- CHANGED: the kraken is not a passing shadow (a12) but a BACK that rises toward us and fills the lower 2/3 of the frame. Its size is shown by the frame never containing its edges, and its eyes are the payoff. Added: the eyes first watch the shoal, then snap to us. That snap is the moment.
- ADDED: a crew shot after each omen, seen FROM THE WATER looking up at the rail (a new camera, which also gives the 3 omens one shared rhyme: wonder / fear / grey stillness). The terror busts' own rail bar sits on my rail.
- ADDED: the frozen fish's rime uses CALAMITY's foam colour, and one teal pixel blinks below. This is allowed because the omen only plays when CALAMITY is certain (a true promise). It is also the first teal light, which the black's teal pixel picks up (a03's link).
- DROPPED: the look-ahead at the end of a boss fight (a12's section A). The brief did not ask for it and it was a12's weakest part.

## Honesty check (pixel-identical until the resolve)
Each `?stop=N` variant was filmed at 30 fps and compared by md5 with the full film:
- stop=1: 45/45 frames identical before the resolve at 1,500 ms; the first different frame is 1,533 ms.
- stop=2: 210/210 identical before 7,000 ms; first different 7,033 ms.
- stop=3: 378/378 identical before 12,600 ms; first different 12,600 ms (the resolve frame itself).
Each omen plays ONLY before its true tier: the gold sky only in front of LEGENDARY, the eyes only in front of MYTHICAL, the empty sea only in front of CALAMITY. A stop path shows the exhale (the chest sinks 1 px, a grey puff, the glow dims) and no omen.

## Size check (screen px; art px x4 in every shot except the crew shot, x3)
- SKY: sun disc 416 px across; flying fish 88 / 152 / 256 px long by layer; the lens fish 464 px long.
- DEEP: the back 1600 px wide (wider than the screen), up to 512 px of the 720 height; each eye 240x96 px (264x120 with the lid).
- EMPTY: the lens giants 944x432, 488x220, 312x136 px; the last fish 216x108 px.
- DECK: chest 220 px (EPIC), 260 (LEGENDARY), 272 (MYTHICAL), 284 (CALAMITY) tall. The crew busts are 336 px tall.

## Files
- index.html, piece.js (the piece); art/art.py draws flysil_*.png (flying-fish silhouettes, 4 sizes x 3 poses), lensfish_0..3.png, lastfish.png (plain | frozen), mass.png (the kraken's back). `python3 art/art.py` rebuilds them.
