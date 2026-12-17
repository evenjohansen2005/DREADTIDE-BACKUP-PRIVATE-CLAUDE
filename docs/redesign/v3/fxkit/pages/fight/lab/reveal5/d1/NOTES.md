# D1 THE BLUEPRINT: NOTES (brief 140). Opus 5.5, director D1. Started 2026-12-16 17:40 UTC.

Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d1/reveal.html (path 6 plays on load). Kit API: kit/README.md. Midpoint: MIDPOINT.md.
Tools (run from this folder, server on 8765): `node tools/shoot.js check|frames|dump|watch`, `tools/watchall.sh` (the 7 watch sheets), `tools/keys.sh <path> <ms,...> <name>` (key-frame sheets), `node tools/checks.js black|symmetry|flash|images`, `tools/motionall.sh` (30 fps dumps + motion lint; dumps deleted after), `python3 tools/make_chests.py` (the six chest types). Prefix node with `NODE_PATH=$(npm root -g)`.

## What I built (all seven paths; lengths to the END screen, measured 2026-12-16 ~19:40 UTC)
1 REGULAR COMMON 8.7 s | 2 GOLD RARE 14.2 s | 3 DIAMOND EPIC 18.3 s | 4 GOLD+THUNDER LEGENDARY 26.4 s | 5 KRAKEN'S MYTHICAL 38.9 s | 6 KRAKEN'S first CALAMITY 51.3 s | 7 REGULAR->MYTHICAL 28.8 s (final build, 2026-12-16 ~20:30 UTC). Plus any chest type x any rarity x any grade from the buttons (seal sequences are made to reach the forced rarity, doubles only where needed).

## Decisions and deviations (with reasons)
- CHEST TYPES on 4 ladders: REGULAR r2c, GOLD r2a, DIAMOND r2a + ice planks, RUBY r2b + ruby lacquer, DEEP-SEA r2b + abyss planks, KRAKEN'S r2d (tools/make_chests.py; seams read by eye from 6x rulers).
- ONE SUBJECT PIXEL SIZE: chests, captain and seals all at 4 screen px per art px (I first had 5 for three types; the lead's round-1 lesson). The deck backdrop stays the 2x far layer (DECISIONS 16:26); whole shots I own (the CALAMITY arrival) are drawn on one 320x180 canvas at 4x. The temper shows the SAME weapon sprite at a bigger whole-number scale.
- THE FALSE ENDING made strictly symmetric: the chest SETTLES after an EPIC+ result; the next charge is identical whatever comes; only AT the resolve does a coming climb jolt it back to life. (Loop 4 put the jolt before the charge; that leaks the outcome early and failed my symmetry measure, so I moved it.)
- PATH 4: loop 5 wrote "S1 UNCOMMON, S2 exhale, S3 DOUBLE -> LEGENDARY", which is impossible (UNCOMMON + 2 = EPIC). Built as S1 UNCOMMON, S2 RARE, S3 DOUBLE (EPIC flashed) -> LEGENDARY, S4 exhales, so the double lands where the loop wanted it.
- THUNDERSTRUCK multipliers follow tools/chain-sim.py's storm (x1.5, x2, x2: x4 -> x6 -> x12 -> x24), not loop 5's x3 each (that would be a dishonest luck number).
- The rarity WORD clears before the next seal's charge (after its minimum hold), at a time that never depends on the outcome; it evolves in place when set pieces chain (a DOUBLE).
- The KRAKEN'S delivery eye is pale moon-gold, not teal (teal would promise CALAMITY before the climb: a14's catch).
- The counter never shows a number that is not real: a pop rolls UP from the old total to the new one; the strain before the shatter shakes and cracks the REAL number (no backwards roll). (Loop 4 asked for "digits roll backwards"; the lead's round-1 honesty rule wins.)
- THE BREAK keeps the eyelid (my variant) and adds a01's FREEZE (the world stops and drains to grey, only the lock burns teal, the kraken shuts its eye) and a02/a03's one-screen-point rule: the teal pixel lights where the lock's light died, the eyelid opens around it, and the maelstrom's eye is placed on that same point.
- THE CALAMITY ARRIVAL gets a new picture (round 1's four breaks all ended on the chest in a whirlpool): the eye erupts, cut to the side: the sea STANDS UP, a twisting column lifts the chest, two colossal waves curl around it like hands, a giant teal-ringed moon backlights it, the ship is a speck at the foot. Then the hands set it down on the deck.
- MYTHICAL contrast (the lead on a05: "busy and small, red on red"): at the hit the world sinks toward silhouette (a dark veil) so the chest and the kraken's eye are the only bright things; two terror panels, not three.
- "1 in N" (his 184): on the END card for EPIC+, rolling up from 1 and landing with a bounce; N = 1 / (rarity share over all chests x grade share), from tools/chain-sim.py 36 (CALAMITY S = 1 in 314,961). Switch: TROPHY buttons or ?trophy=0.
- Busy-time budget: every path is 10-30% over loop 5's first guesses (mostly the player's tap windows at 320 ms and the weapon rise). Not cut further: his loudest complaint was "INSANELY too fast".

## Borrowed from army round 1 (credit)
a01 the freeze before the shatter; a02/a03 the one-screen-point continuity (lock = pixel = eye = chest); a10 the luck stream as the cause of each step (I had it) and the honesty rule for the counter; a13 one weapon sprite through every shot, one comparison on the card, no M4.warm() at boot (8.9 s -> 2.8 s); a14 the pale delivery eye. a12's omen cut-aways (under the hull for MYTHICAL; a sky shot for LEGENDARY). Not taken (time): a08's speed-lines-become-sunburst match cut, a09's ascension.

## His asks and the loop-5 tests: MET / PARTLY / NOT (times in ms on the named path)
| test | status | where / numbers |
|---|---|---|
| 31 Luck "shaking and popping upwards whenever something happens" | MET | every luck change pops: squash, leap 24-64 px, shake, the value rolls up, clover sparks, land (path 5 7000-7800: x1 -> x10,000; path 4 thunder pops x4 -> x6 -> x12 -> x24) |
| 32 No odds ("why should it tell?") | MET | no NEXT, no %, no 1 in N during the climb; "1 in N" only on the END card |
| 33 LEGENDARY vs MYTHICAL differ | MET (by my eye; blind judges not run) | reveal5-LvsM.png: light from above, gold sunburst, coin rain, joy lit from below vs a sunken blood night, the red eye, lightning down, the tilt, terror lit from above, the counter on fire; different words, zones, guests, camera |
| 34 Black screen >= 1.0 s, then pixel, line, eyelid | MET | measured 1,353 ms where every pixel is <= 10 (path 6 31565-32918); input frozen 31652-33652; lamp 32902, line 33202, eyelid 33402 (reveal5-black.png) |
| 35 Not too fast; a cause for every upgrade | MET | every word held >= 900 ms (1,500 from LEGENDARY, enforced in WORDS); every step follows a seal strain with the luck stream into the lock |
| 36 Smooth and planned (motion lint) | MET (one fixed) | dump/motion-summary.txt (30 fps, all 7 paths): stills only at named holds (the settle ~0.8-1.0 s, the temper result 0.5-1.1 s, the black 1.8 s); every hard cut is an impact frame, a planned shot cut (omen cut-aways, temper, end card) or the maelstrom's churning water loops; never a cut inside an upgrade. Fixed after the run: 2.8 s of stillness at the start of the KRAKEN'S delivery (compressed by 0.9 s, the calm now shimmers) |
| 37 Good looking, a real chest, real 2D | PARTLY | flat front-view round-2 chests at 4x, the artists' art throughout; weak spots listed below |
| 38 The grade and the ending | MET | the temper lasts 2.0-5.3 s by tier (F..C quick, after MYTHICAL/CALAMITY grand with a bolt per letter); the END holds until EQUIP NOW / COLLECT, POWER is the biggest number, one comparison ("vs yours") |
| Symmetric suspense | MET | tools/checks.js symmetry: REGULAR S1 ([0,0,0] vs [1,0,0]) 17 strain frames 2320-2580, 0 different; KRAKEN'S S6 (path 5 vs 6) 33 strain frames 28550-29330, 0 different; both differ right after the resolve |
| Flash guard (max 3 big flips per s) | MET | dump/flash-summary.txt: max 2 big brightness flips in any second on every path (before the fix: 4 on paths 4-6); no near-white full frame (LEGENDARY's inverted frame is now pale gold) |
| Salience: the chest is the hottest region at each hit | MET | chest share UNC 31%, RARE 34%, EPIC 45%, LEG 26%, MYTH 31%, CAL 40% (next: the word, 27-30% at MYTH/CAL) |
| gpucost | PASS | 0 reads/s (after making read-back canvases CPU-backed), 0 filters, 33 new canvases/s |
| pixelgrid | PASS | chest (path 2, resting) 87% on the 4-px grid; bust 87% on 2 px; captain 83% on 4 px. A squash or a vein flash drops a frame to 37-79% for 100-300 ms |
| The kraken has a reason every time | MET | delivery (KRAKEN'S only), MYTHICAL witness (eye + arms enter, exit when the open calms the storm or at the freeze); ACTORS.presence logs it |
| Every hint is a real promise | MET | omens only when certain (TIMELINE drops others); the jolt only at the resolve |
| 0 errors | MET | 0 page errors, 0 console errors, 0 failed requests on all 7 paths (tools/shoot.js check) |

## What is LOW QUALITY (honest)
- The KRAKEN'S delivery: the arm is the artists' MYTHICAL arm (red-lit, so it slightly spoils MYTHICAL's surprise colour) and stays mostly behind the deck; the delivered chest is small (216 px) at COMMON.
- The omen shots are quickly made: the hull in the under-hull shot is a thin dark band; the flying fish are 48-px silhouettes.
- The CALAMITY arrival picture (the sea's hands) is mine, drawn in code in one evening: the waves read as waves now, but they are not at the artists' level.
- The temper background (bands + rays) and the open's hoard are plain.
- The weapons are the M4 stand-ins: THE WORLD ANCHOR held up reads more like a pickaxe; "yours" is now a 120-power starter cutlass, so COMMON C ends at +25% and CALAMITY S at +13,867% (he said they love high numbers, 184).
- LEGENDARY's comic page is static panels (no motion inside the busts beyond the speed lines).
- Low tiers: the chest is ~216-260 px wide at COMMON-RARE (the 4x rule); a11 asked for bigger.
