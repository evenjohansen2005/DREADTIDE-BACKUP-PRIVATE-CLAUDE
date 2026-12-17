# BEATS: every beat of the chest reveal in the fight (round 266, written 2026-12-17)

Source: `tools/marks.js` (the sequencer's own times, virtual clock) + the films and watch sheets, all looked at. Times are seconds AFTER THE KILL, with CLAIM
tapped 0.5 s after the chest lands (add up to 5 s if nobody taps). OLD = the build he played (workbench 1797470839-963d). Old films: `films/old266/`.

His verdict: "it felt SO quick when I played, and not that crazy. Like there was no CRAZY cinematic moment when I landed on it".

## The fault, found in the numbers
A chest stops climbing when the roll for the NEXT tier is lost. In the old build that lost roll had no picture of its own: the lid opened 0.24 s after it.
All the cinema (LEGENDARY's sunburst, MYTHICAL's black sun) played when the tier was REACHED, before anyone knew whether the chest would stop there.
So the moment of landing, the one the player waits for, was the only beat without a moment.

| path | old: lost roll > lid opens | old: what the landing looked like |
|---|---|---|
| GOLD > EPIC | 12.17 > 12.41 (0.24 s) | nothing: a short charge, then the lid |
| DIAMOND > LEGENDARY | 16.23 > 16.47 (0.24 s) | nothing (the showcase had played 4 s earlier) |
| KRAKEN'S > MYTHICAL | 25.98 > 26.22 (0.24 s) | a 2 s heartbeat that ended in nothing |

## What changed (the rule)
- PASSING through a tier is quick (flood, word, burst, luck chip + count: about 1 s for LEGENDARY and MYTHICAL instead of 4.4 s and 5.7 s).
- The roll for the next tier, from LEGENDARY's roll up, shows that tier's OMEN: its colour leaks in from the edges, its sparks rise from the lock,
  the counter shakes (CALAMITY: the bars creep shut, the heartbeat, the captain's face). Same pictures whether the roll is won or lost.
- LANDING from EPIC up: (a) the omen FAILS (the colour greys and drops off the chest, the chest slumps); (b) a held breath of 0.44 / 0.54 / 0.64 s
  (never frozen); (c) the landed tier's own cinematic, bigger than the pass.
- COMMON, UNCOMMON and RARE landings are untouched and fast.

## REGULAR > COMMON (everyday; unchanged: kill > card 10.9 s)
| t | beat | on screen | feel |
|---|---|---|---|
| 0.0 | kill | Warden dies, coins, BOSS DEFEATED, SEA 1 CLEARED | win |
| 2.2-2.9 | reward | REWARD!, the chest flies in and lands, CLAIM | want |
| 3.2 | claim | HUD leaves, camera in, "STAGE 5 > LUCK x1.05" | it starts |
| 4.3 | type | the ladder stops on REGULAR | fine, small |
| 5.3 | COMMON | the word | flat on purpose |
| 5.9 | UNCOMMON roll lost | short charge, nothing | quick (right for a common) |
| 6.2 | lid | the weapon rises, name, x41.6 | a thing! |
| 8.6-9.3 | THE TEMPER | F > E > D, POWER 48 > 60 | small climb |
| 10.9 | card | LUCK x89.4, 1 in 19 | done |
Rushes: nowhere that matters. No own landing moment: correct for this tier.

## GOLD > RARE (unchanged in the climb: kill > card 15.7 s)
4.5 type GOLD; 5.5 COMMON; 6.2 UNCOMMON won (6.9 word); 8.0 RARE won (8.8 word, rays, deck wave); 10.0 EPIC roll lost; 10.3 lid; 11.9 weapon; 12.9-14.1 temper; 15.7 card.
Rushes: the lost EPIC roll opens the lid 0.24 s later. Left as it is (he asked for the landing moment from the high tiers; RARE is 1 in 4 gold chests).

## GOLD > EPIC (kill > card: old 17.95 s, new 21.06 s)
| t new (old) | beat | on screen | feel |
|---|---|---|---|
| 10.0 (10.0) | EPIC won | violet flood, the chest floats, orbiters, punch-in | good |
| 11.3-12.4 (11.3-12.2) | LEGENDARY roll | NEW: a gold omen frames the picture, gold sparks, the counter shakes | "it could be gold" |
| 12.43 (12.17) | the roll is lost | NEW: the gold greys and falls off, the chest slumps | the near miss |
| 12.69-13.13 | held breath | NEW: dim, one tick of the heart | wait... |
| 13.13-15.28 | EPIC LANDS | NEW: the violet star over the whole frame (0.9 s), EPIC slammed bigger, three violet bolts, the chest surges, the captain's panel | this is mine |
| 15.52 (12.41) | lid | weapon, x31.6 | |
| 21.06 (17.95) | card | LUCK x4,672, 1 in 271 | |

## DIAMOND > LEGENDARY (kill > card: old 22.71 s, new 25.82 s)
| t new (old) | beat | on screen | feel |
|---|---|---|---|
| 12.13 (11.87) | LEGENDARY won | gold flood, short geyser, word (old: the whole showcase here, 4.4 s) | fast, "more?" |
| 13.5-14.8 (15.4-16.2) | MYTHICAL roll | NEW: crimson omen from the edges, red sparks | dread |
| 14.84 (16.23) | the roll is lost | NEW: crimson drops off | near miss |
| 15.10-15.64 | held breath | NEW | |
| 15.64-19.34 | LEGENDARY LANDS | the captain's face (0.4 s), the sunburst over the whole frame (1.85 s), LEGENDARY slammed bigger, a 1.7 s coin geyser, two gold bolts, the crew's panels, a held shot | the moment |
| 19.58 (16.47) | lid | | |
| 25.82 (22.71) | card | LUCK x20,743, 1 in 731 | |

## KRAKEN'S > MYTHICAL (kill > card: old 33.83 s, new 35.40 s)
| t new (old) | beat | on screen | feel |
|---|---|---|---|
| 6.3-7.8 | the gift | the kraken brings the chest, CLAIM | huge |
| 9.8 | type | the ladder runs all six, INSANE LUCK! | |
| 11.5-15.5 | certain tiers | COMMON..EPIC fly by | speed |
| 16.84 (17.32) | LEGENDARY | quick gold (old: full showcase, 4.4 s) | passing |
| 18.53 (20.27) | MYTHICAL won | impact frame, crimson flood, red moon half risen, x2.83 (old: the black sun here) | "mythical!" |
| 20.0-22.0 (24.0-26.0) | CALAMITY roll | 2 s heartbeat, the captain's face, NEW: teal omen, the bars creep shut | almost the next tier |
| 22.00 (25.98) | the roll is lost | NEW: teal dies, bars spring back | near miss |
| 22.26-22.90 | held breath | NEW | |
| 22.90-27.55 | MYTHICAL LANDS | impact frame; the black sun 2.6 s with the LUCK big above the chest, MYTHICAL slammed below, five red bolts, the crew thrown back; then the blood moon to full height, the sea stands up, the word again, the crew's panels, a held shot | the crazy one |
| 27.79 (26.22) | lid | THE KRAKEN'S FANG, x14.7 > x1,380,260 | |
| 35.40 (33.83) | card | 1 in 12,000 | |

## KRAKEN'S > CALAMITY (kill > card: old 42.99 s, new 39.01 s)
Filmed and checked on the sheet (it had only been stills). Same as MYTHICAL up to the roll; then 22.0 the roll is WON: the bars slam to black (22.7),
two heartbeats, the black cracks teal (23.4) and breaks, the dive into the vortex (25.0-25.9), a white silhouette frame, the frozen sea as a throne (26.8),
CALAMITY + the LUCK slam x93,914 > x2,969,848 above the chest (27.7-29.5), panels (30.0), lid 31.3, THE GREAT WAVE x8.0 > x23,758,787, temper to S, card 39.0.
It is 4 s shorter than before only because the passes through LEGENDARY and MYTHICAL are quick now; the CALAMITY set piece itself (9.3 s) is unchanged.
Fixed: the word hopped to the top while the big number was still shrinking (0.15 s overlap). Still weak: see NOTES-chest2.md.

## Round 266b/c (2026-12-17 03:00 UTC): the omen above the bars, the toss, the true first-blow number
Times did not change (the omen fills the charge that was already there; the toss runs under the LUCK count-up): kill to card COMMON 11.07 s, RARE 15.90, EPIC 21.27, LEGENDARY 26.03, MYTHICAL 35.33, CALAMITY 38.97.
MYTHICAL landing (KRAKEN'S, ms after the kill): rung MYTHICAL 19453; omen charge 19997-21997 (teal floods over the frame ABOVE the bars from the edges, rays out of the chest, bars close, "x31.6 ?" beside the counter, counter shakes, two teal heartbeats, captain's shock cut-in); FAIL 21997 (teal drains in 360 ms, bars snap open); held breath 22257-22897; MYTHICAL cinematic 22897-27547; lid 27787; card 35396.
LEGENDARY landing (DIAMOND): omen 12835-14835 in red, the black sun rises behind the chest, "x15.6 ?"; FAIL 14835 (sun sinks); hold 15095; LEGENDARY cinematic 15635-19335; lid 19575; card 25822.
EPIC landing: gold frame as before (fail 12429, land 13129, end 15279).
CALAMITY won: identical to the MYTHICAL landing up to 21997 (same code path), then black 22727, crack 23407, dive 25007, wide 26817, lid 31307, card 39011.
Toss: the old weapon is drawn at 2x (taller than the captain), spins 4 turns in 1.36 s (was 0.76 s) up and back over the rail left of the LUCK panel, drops behind the rail, three white water columns and a ring answer.
First blow: the number on screen is the logged damage (the blow's number no longer joins a crew hit): film MYTHICAL shows 745, log "+820% 81 > 745".
Honesty note: the counter does not tick toward a false luck during the omen; it shakes and the REAL multiplier of the roll in progress hangs beside it with a question mark.
