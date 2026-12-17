# b13 THE WEAPON v2 (army round 2). Written 2026-12-16 18:45 UTC by Opus 5.5 (soldier b13). Built on a13 (round 1).

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b13/index.html (loops, 19.7 s). Knobs: `?g=F..S` (default S). `?tier=LEGENDARY` runs but was NOT designed (it borrows the MYTHICAL open and the fill looks odd on the lance's stripes); do not show it.
Files: piece.js (the piece), index.html (stage + the dojo engine and the m4 weapons, read-only, as a13), film.mp4 / watch.png / strip.png (strip = the S beat, 10.5-11.7 s), honesty.js (the S-vs-other pixel test), shots.js (a contact sheet of any frames of any `?g=`; writes probe.png here, delete after).
Credits: a13 for the knocks, the blast, the lid split, the silhouette spin, the tip-first ignite, the temper's surge/pause plan, the seal art and the 1-in-N log roll (code reused); a14 for "one canvas per shot"; the revealkit-art crew busts.

## The film (MYTHICAL, S; ms in film.mp4)
| ms | shot (px) | beat |
|---|---|---|
| 0-850 | A (4) | the MYTHICAL chest, big (about 300 px of 720 with its crown), on a BRIGHT noon deck over open sea; a soft first knock at 380 |
| 850-1690 | A | THE KNOCKS (a13): five pushes from inside, faster and harder; a small storm knot gathers in the clear sky above the chest |
| 1700-1950 | A | the inhale: the frame dims a little (22%), never to night |
| 1950-2050 | A | THE BLAST: red lightning out of the knot into the lock; 2+1 two-tone impact frames; the lid is blown off spinning |
| 2250-3650 | A | the sword rises as a pure black SILHOUETTE with a 1 px red rim, spinning 450 deg to a 30 deg rest, in the red pillar |
| 4450-4950 | A | THE IGNITE, tip-first: the sword's real pixels flood in from the tip behind a hot front |
| 5300-5800 | A | it turns upright and LAUNCHES up out of the top of the frame |
| 5800-6120 | H (6) | hard cut on the motion: the captain, big, fist up; the SAME sword falls in from the top, hilt first, for 320 ms with a smear |
| 6120-6220 | H | THE CATCH: two-tone impact frames (him and the blade as one shape), shake, shock ring |
| 6280-7000 | H | the pose: rays of tier light open behind the raised blade; MYTHICAL / STARFORGE BLADE stamps on the right (the top of the card) |
| 6920-7370 | H | the blade goes cold: the same sprite darkens (60% toward ink); the F..S ruler appears beside it |
| 7620-10800 | H | THE TEMPER IN HIS HAND: the heat front climbs hilt to tip and fills THAT sprite with the v5 bands (driftwood, iron, steel, silver, white); POWER rides the front, 2,320 -> 4,930; surges 260/260/280/320/440/760, pauses 90/90/110/170/280 (a13's plan, no strain-and-fall-back) |
| 10800 | H | S: 2 frames, the hero and blade in hot cream on the tier's dark red |
| 10870-11220 | H | THE FREEZE: the world drains to cool grey and stops (rays, embers, his breathing); only the blade's white-hot wave moves; the S seal hovers big over the card and presses down in whole native steps (1.6, 1.4, 1.2, 1.1) |
| 11220 | H | THE STAMP: colour snaps back, shake 4 px, rings, dust; the blade keeps a white-gold halo |
| 11870-13120 | C (3) | THE CREW REACT: three comic panels slam in 120 ms apart (Brakka, Tide, Wren), each first in surprise (wow), then at +420 ms the cheer (tears of joy) with a jolt, a 2-frame bounce and sparks; the S seal hangs over the page |
| 13120 | H | back to the pose: the ruler leaves, the filled blade stays (the grade lives on the weapon) |
| 13570 | H | ONE comparison: "+212% vs yours" |
| 14070-15670 | H | "1 in 6,742" ROLLS UP on a log scale (1, 4, 28, 306, 2,199, 5,525, 6,742) and lands gold with a trophy burst; under it "MYTHICAL + S GRADE" |
| 16120-19720 | H | EQUIP NOW (gold, glowing) / COLLECT; held, nothing on a timer; the rays, embers, breathing and a glint on the blade keep moving |

Below S: the front stops, the same pause, then cools (steam rises off the blade), the seal drops in small (no freeze, no crew), the card follows 1.5 s later; the unfilled part of the blade stays dark FOREVER on the card: a C sword shows on the weapon itself where it stopped. COLLECT becomes the gold button if the new weapon is weaker.

## Checks (2026-12-16, this final film)
- 0 page errors (film.js). 592 frames, 19.7 s.
- HONESTY CHECK (honesty.js, md5 of the canvas per frame): g=C is pixel-identical to g=S until 8833 ms (C's last pause ends at 8830); g=A identical until 10067 ms (A's pause ends 10040). Nothing tells the stop before the stop.
- SIZE CHECK: the captain in the pose = 57 art px x 6 = 342 px of 720 (48%); with the raised blade the figure is 102 art px = 612 px. The chest in shot A: box + crown about 300 px.
- Brightness: mean frame luminance up to 0.48 (a13's brightest frame was 0.185); 9 jumps > 0.08, at most 3 in any second (the blast, the catch, the S).
- motionlint: 0 still runs >= 400 ms; 12 hard cuts, all planned (the impact frames, A->H, the stamp's colour return, crew in/out).
- ONE pixel size per shot (STAGE.shot(4/6/3) + present); the seal and the stamp steps are native rasters, never scaled.

## His words it serves
- "they dont get to see how strong their weapon is all that long, like it should be on the dance screen at the end ... where they can choose equip or collect" (169): the temper happens IN the hero pose, so the strength builds in his hand and POWER is on screen from 7.6 s to the end (12 s), then EQUIP NOW / COLLECT.
- "The ending dance animaton is nice like holding our weapon so they can see it" (169) and ref 08 (LOVED): the captain is 342 px tall, the sword raised against tier rays, for 13.6 s.
- "For the weapon grading I like the bottom one the v5" (182): the v5 bands fill the blade, the F..S letters beside it.
- "you cannot rush F-S ... its the reason for the weapons strength" (171): the number rides the heat front; 3.2 s F->S.
- "Yes I want 1 in N ... They love HIGH numbers" (184): it rolls up only on the end card and grows longer as it rolls.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171): a bright noon stage instead of round 1's blood-night mud.

## What I changed from the brief, and why
- THE TEMPER MOVED INTO THE POSE (my main creative call). The brief keeps a13's sequence (catch -> fly-out close-up temper -> pose). I put the temper in the captain's raised hand: the blade is vertical, 55 art px above his fist (330 px of screen), with the ruler beside it. Why: (1) one sword can't change between shots if there is no shot change; (2) the pose that he liked is on screen 13.6 s instead of 6 s; (3) the captain is big in the temper (a13's was a spectator in the corner); (4) the grade stays visible on the weapon in the pose.
- THE ONE SPRITE is the starforge at ONE size (k = 2) and ONE heat state (iron). v1 used the red "ember" state; the v5 bands over red turned the blade brown (judged on frames, dropped). With iron, the bands read exactly like v5, and MYTHICAL is carried by the red rim, the pillar and the aura.
- The temper needs an EMPTY state to fill: before it starts, the same sprite darkens (a shadow, 60% toward #161428), then the light fills it. Without it (v2) the grey bands were invisible on the grey blade.
- The A->H transition: the sword launches UP out of shot A and falls DOWN into his fist in shot H (a13 plunged it down, then dropped it from the top).
- The S stamp scales natively (a seal raster per size) instead of falling (v1's falling seal crossed the name text).
- "+113% vs F" in the temper is gone; the only comparison is "vs yours" on the card.
- Dropped: the quench for S (S keeps the white-gold halo instead); the red moon and the night (no muddy deck); the LEGENDARY verb was not rebuilt.
