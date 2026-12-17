# K4 THE WORLD REACTS: KRAKEN'S -> CALAMITY (brief 134, round 1). Opus 5.5 director K4, 2026-12-16 16:26-16:58 UTC.
Page: `film.html` (plays on load, loops; `?t=<ms>` seeks, `&pause=1` holds). `window.KFILM = { ready, dur, t(), seek(ms), shots(), pause(), play(), frame(ms), errors }`.
Files: film.html, film.js, NOTES.md, film-watch.png (every 250 ms), film-ladder.png (each rung at its NAME), film-strip-offering.png, film-strip-legendary-mythical.png,
film-strip-calamity-break.png (36 consecutive frames each, 33 ms apart), dump/ (30 fps, 1189 frames at 640x360, 34 MB).
Shoot scripts (scratch, not in the repo): /tmp/claude-0/s/856526756403/scratchpad/k4/shoot.js (stills | dump | perf | live), strip.py, watch.py.

## How it is built
- Every frame is a pure function of t. Each shot renders into ONE low-res buffer: z2 (640x360, 2 screen px per art px) for wides, z4 (320x180) for mediums, z5 (256x144) for the two held breaths; nearest blit. The words go in a second buffer of the same size: one pixel size per frame.
- One world (sky, stars, moon, far ship, sea, rail, deck, mast and sail, lanterns, crew from PEOPLE, the kraken's arm, far tentacles, rain, lightning) drawn by world px with a camera; a world state W(t) is CUMULATIVE per rung (wind, sail, clouds, moon colour, sea tint, letterbox, rock of the ship).
- An ambient clock (hit-stops freeze it, the held breath before CALAMITY runs it at 0.16) drives every ambient motion, so freezes are real freezes.
- THE CHEST is mine, flat 2D pixel art (black pearl-shell barrel, scallop lid, two plum tentacle bands whose suckers glow in the CURRENT RARITY, the hooked beak pattern from chest/kraken.js, pearl in a nacre rosette, coral crown), baked once; per frame only blits + coloured layers (seam light, rim in the rung colour, suckers, lid lift). SWAPPABLE: `window.K4CHEST.draw(g, bx, by, t, s)` (bottom-centre in buffer px; s = { col, rim, lid, seam, suck, glint, noLid, sil }); internally `chestDraw`, the one function to replace with the s11 art (about 80 x 88 art px).
- The maelstrom is per-pixel from tables baked once per zoom (no getImageData per frame; putImageData of a computed buffer). No ctx.filter. Text is baked once per string (thresholded = hard pixels).

## Shot list (39.6 s, 12 shots; every cut is a shot cut, no cut inside an upgrade)
| # | ms | z | shot |
|---|---|---|---|
| S1 | 0-2800 | 2 | ESTABLISHING: night, the wind dies (sail sags, flag drops, glints stop: a mirror), the camera tilts down from the moon to the deck |
| S2 | 2800-4800 | 2 | THE TELL: bubbles, rings, one TEAL EYE opens in the far water; the captain steps back |
| S3 | 4800-6800 | 4 | THE LADDER (insert): the camera climbs a staircase of six plinths: REGULAR x1, GOLD x4, DIAMOND x20, RUBY x100, DEEP-SEA x1,000, KRAKEN'S x10,000; the light runs up, KRAKEN'S ignites |
| S4 | 6800-10200 | 2 | THE GIFT: the sea bulges, an arm as tall as the mast rises with the chest in its palm, a light climbs the arm, held in a moonbeam, lowered over the rail |
| S5 | 10200-12400 | 4 | SET DOWN: gently, the arm lets go and rests its tip on the chest; KRAKEN'S CHEST, LUCK x10,000 |
| S6 | 12400-13800 | 2 | THE CREW step in (Brakka cheers, Tide flinches) |
| S7 | 13800-16400 | 5 | HELD BREATH 1 (the beak lock): pulses from the lock at 560 -> 110 ms, drops fall; COMMON lights the seams (15500) |
| S8 | 16400-21500 | 4 | THE CERTAIN CLIMB: UNCOMMON 17300, RARE 18200, EPIC 19100, LEGENDARY 20150 (each: a light runs down the kraken's arm into the chest = the cause; seams flood; burst; name; "CERTAIN"); a REGULAR chest panel fails its first step at the same moment |
| S9 | 21500-26200 | 4 | LEGENDARY -> MYTHICAL "1 in 2": the moon bleeds, the eye reopens red, six arms rise from the sea, heartbeats quicken, the moon's beam comes down; MYTHICAL 24900 (2-frame crimson two-tone impact) |
| S10 | 26200-30200 | 5 | HELD BREATH 2 (the longest, slow motion), "CALAMITY 1 in 10": the rain hangs, the crimson fades, the deep turns teal under the ship in beats, the arm's suckers turn teal, the seam cracks teal |
| S11 | 30200-34200 | 2 | CALAMITY: colour drains to navy, the moon eclipses, the ship drops, hit-stop, 2-frame teal/navy impact (30900), the sea breaks into a maelstrom, the horizon heels 3 deg, a column lifts the chest out of the eye |
| S12 | 34200-39600 | 4 | THE BREAK OPEN: the lid shudders 3 times, hit-stop, impact (36150), the lid blows off, foam rings and spray, the weapon's light rises; an anchor silhouette (the class clue) climbs the beam; hold, fade |

motionlint (30 fps dump): focal motion 14.0% px/frame; STILL runs >= 400 ms: 0. Hard cuts reported at 4800, 6800, 10200, 12400, 13800, 16400, 26200, 30200, 34200 (= my shot cuts; 21500 not detected, same palette), plus 20166 (the LEGENDARY gold flood inside S8, not a cut), 24900/24966 and 30966/36166 (the 2-frame impact frames in and out). Planned held breaths (they still move): S7 13800-16400 and S10 26200-30200 (slow motion), hit-stops 20030-20150, 24780-24900, 30800-30900, 36050-36150.
Checks: 0 page errors / 0 console errors / 0 failed requests; live 60 fps at the start in headless Chromium; the maelstrom frames cost 20-30 ms each in headless (software) rendering, about 40 fps live there: NOT checked on a real GPU.

## His lines, and where they are served (frame times)
- "we could really see it going up from a common to a calamity": film-ladder.png. Same chest every rung; cumulative: COMMON pale seams (15900); UNCOMMON green suckers + sparks (17700); RARE lid cracks + blue rays + the wind and sail come back (18600); EPIC lifts and hovers, rays turn, clouds (19500); LEGENDARY hit-stop, coin geyser, gold-ringed moon, gold sea road, letterbox, shooting stars, the crew cheer (20550); MYTHICAL blood moon, red sea, arms, lightning, rain, waves over the rail, the ship rocks (25300); CALAMITY the sea breaks (31900).
- "see how much better the chest is than a regular one": S3 the staircase (LUCK x1 at the bottom, x10,000 at the top, 4800-6800); S8 a REGULAR chest in an insert panel charges "UNCOMMON 1 in 2" while ours charges "CERTAIN", its light sinks back ("STAYS COMMON", 17300) while ours blasts on to LEGENDARY.
- "EVEN BIGGER on animation, special effects ... more cinematic": the world answers every rung (W(t) table above); 4 hit-stops, 3 two-tone impact frames (never white, flash-safe), a pixel maelstrom across the whole sea with a heeling horizon, an eclipse, the column, the lid blown off.
- 169 "INSANELY fast ... why did it upgrade": every rung has a visible CAUSE before the colour (the light runs down the kraken's arm into the chest; MYTHICAL: the moon's beam; CALAMITY: the deep wakes under the ship), the colour first, the word after (~120 ms), each certain rung >= 850 ms, the odds line before every step.
- 172 the climb is the headline: 15.5-34 s of the 39.6 s are the climb.

## Weakest first (my reading; not judged by fresh eyes)
1. The CHEST BODY itself barely changes between COMMON and UNCOMMON (only the suckers, seam and rim take the colour); the chest only becomes visibly "more" from RARE on. The s11 art swap is a chance to give each rung a change on the chest itself (bands, lock).
2. S4/S6 wides keep the chest and people small (the K4 lens: scale over size); the offering reads as an image of scale, not as a close gift.
3. S6 (crew reaction) is weak: three small figures with stock anims.
4. The ladder shot pans fast (2 s for six chests); the labels are readable only in the second half.
5. The maelstrom's spiral is strong but its far rim is a flat ellipse (no wall of water above the horizon); S11 still sits on one composition for ~1 s near its end.
6. The anchor is a placeholder silhouette (round 2's weapon).
Not checked: a real GPU/browser frame rate; the 2-brightness-flips-per-second rule by measurement (by design: impact frames are 2 frames, lightning is a bolt only); fresh-eye judging; sound (none, by rule).
