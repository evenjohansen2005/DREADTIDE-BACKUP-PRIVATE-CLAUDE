# THE CLIMB in motion (brief 130, experiment E17). Opus 5.5 helper, 2026-12-16 16:53 UTC. Dev files; nothing published.
Open: `http://127.0.0.1:8765/fxkit/pages/fight/lab/climb/climb.html?v=1..3&case=zero|two|dream|kraken|calamity` (`&speed=1.5`, `&clean=1`, `&t=<ms>`; V3: click while TAP! is up = the tap, auto after 1.5 s; `&tap=600` scripts the taps, which the dumps use; otherwise a click replays).
API: `window.CLIMB = { ready, v, kase, len, t(), seek(ms), render(ms), play(), beats(), freezes(), errors }`. Each frame is a pure function of time and taps; a live tap rebuilds only the future (tested: the TAP beats moved 400 ms earlier on a click, 0 errors).

## Files (mine only)
`climb.html`, `climb.js` (engine copied from ../upgrade/upgrade.js, which was not edited), `climb-dump.js` (30 fps dump), `climb-sheets.py` (ladder + strip), `climb-ladder-v1..3.png`, `climb-strip-v1..3.png`, `dump-<case>-v<N>/` (all 15 variant x case dumps + meta.json).
Read only: `../chest/deck-*.png`, `../chest/evo/{genome,chestgen,chestbig}.js`, `../../../shared/people.js`, Jersey 25.

## Design as built (CLIMB.md sections 3b, 4, 5)
- **The same chest throughout.** The chest is one `CHESTBIG.bake` of the chest type's own genome seed (REGULAR seed 0, GOLD 1, DEEP-SEA 4, KRAKEN'S 5), re-baked big. It is never swapped and never re-baked. Each rung lays more on the same pixels:
  - the chest's own straps are re-lit in the rung colour. The strap pixels are found by colour (gold trim or iron), then recoloured by luminance ramp onto the same bake, and cross-faded with the old colour at each flood.
  - a rim light runs around the silhouette.
  - the seam light and the lock gem are repainted in the rung colour.
  - the aura and the deck light grow with each rung.
- **No solid white fills.** The impact is a white OUTLINE (1 frame, 2 art px) plus an additive light star in the new colour.
- **The cumulative ladder:**
  - UNCOMMON: straps, rim and gem in colour, plus a pop of sparks.
  - RARE: the lid stays cracked 2 px and rattles while charging; rays leak; rivet glints.
  - EPIC: the chest lifts and hovers (6 px, bobbing); rotating back rays; the deck darkens.
  - LEGENDARY: a 200 ms held breath (hit-stop) before the burst on a real gamble; a coin geyser; letterbox bars slide in; the crew turn to look (hit pose, then idle); a thick-outlined word.
  - MYTHICAL: the sea rises behind the rail with foam waves; background lightning; a pink screen tint; the LUCK counter shakes; the crew cheer.
  - Each burst also washes the sky in the rung colour and settles back to faint. Learned from the Starr Drops board (whole-screen floods), kept to the sky only (R3).
- **Each step:** CHARGE (light particles drawn INTO the seams, faster as it builds; the chest bulges, then trembles; the odds line blinks) -> PULSE (outline flash, hit-stop 60-120 ms) -> BURST (colour floods out from the seam, pools and rays cross-fade from the old colour) -> NAME (word after the colour; 14 -> 22 art px tall per rung) -> SETTLE.
- **NO STEP:** the last charge, then the gathered light swirls back INTO the lock (the gem flares) while the chest exhales (420 ms). The lid then pops open with a squash; a light column rises with bands travelling up it, plus motes and slow rays. It stops there; there is no weapon yet.
- **CERTAIN steps (3b):** "NEXT RARE CERTAIN". Momentum: charge 420 -> 350 -> 280 -> 220 ms, words held 860 -> 740 ms (all >= 720), no shake, 40 ms hit-stop. Real gambles slow to the full CLIMB.md charges (950-1500 ms) and holds.
- **Odds:** the real hazards from tools/climb-sim.py at the current LUCK, written as "4 in 5", "3 in 5", "1 in 2", "1 in N", or "CERTAIN".
- **LUCK counter** (plain, replaceable): top-centre with a clover; its colour follows the ladder by size. The cause tag ("GOLD CHEST x4", "THUNDERSTRUCK x2") pops near the chest and flies into the counter.
- **Variants:**
  - V1 LUCK FIRST: the chest's luck tag flies in as it lands; the pulses are automatic.
  - V2 STORM DURING: before each real gamble, thunder strikes (1, then 2, then 3, gaps 700/450 ms). Bolts are 5 art px; after each strike blue arcs crawl on the chest. Each strike is LUCK x2 and the odds line updates, e.g. DEEP-SEA EPIC->LEGENDARY 3 in 5 -> 4 in 5, and LEG->MYT 1 in 4 -> 1 in 3.
  - V3 TAP TO CLIMB: a smaller bake (64 px) so the crew are close in size. The crew hold crowbars in the seam; TAP! sits on the chest; on the tap the crew wind up and heave and the pulse lands 220 ms later; certain steps heave on their own.
- **CALAMITY:** the light drains over 750 ms, then dark and silence for about 750 ms (planned). Then teal veins crack across the horizon and a navy wall with teal streaks and a foam crest rises BEHIND the rail and the chest. A teal rim light comes on. This is the first ~3.3 s only.

## Cases and lengths (s, speed 1; V1 / V2 / V3)
| case | chest | climb | length |
|---|---|---|---|
| zero | REGULAR x1 | COMMON, NEXT UNCOMMON 1 in 2, no step, opens | 4.7 / 4.7 / 5.5 |
| two | GOLD x4 | COMMON -> UNCOMMON (4 in 5) -> RARE (3 in 5), stops (EPIC 1 in 3) | 9.7 / 12.2 / 12.4 |
| dream | DEEP-SEA x1,000 | 3 CERTAIN steps fly by, LEGENDARY (3 in 5), MYTHICAL (1 in 4), stops (CALAMITY 1 in 29) | 17.2 / 19.7 / 19.8 |
| kraken | KRAKEN'S x10,000 | 4 CERTAIN, MYTHICAL (1 in 2), CALAMITY (1 in 10) -> the break | 15.5 / 16.5 / 16.5 |
| calamity | KRAKEN'S, lands MYTHICAL (test shortcut) | the CALAMITY charge -> the break | 7.2 / 7.4 / 7.4 |

## Checks (2026-12-16; repeat: `node climb-dump.js V CASE dump-CASE-vV`, `python3 tools/motionlint.py`, `python3 climb-sheets.py V`)
- 0 page errors, 0 console errors and 0 failed requests in all 15 variant x case dumps (1.5 s of live play plus every seek). Also checked: V3 two at speed 1.5 (18.6 s) and the live click test.
- motionlint, dream / zero / two / kraken, all three variants: 0 still runs >= 400 ms, 0 hard cuts. The planned CALAMITY dark hold does not even register as still: the veins and the drain keep moving.
- Luminance flips (mean luma change >= 0.10 between frames): 0 in every checked dump; the largest frame-to-frame change is 0.039.
- Ladder sheets: one frame per rung at NAME + 500 ms. In all three, every rung is visibly more on the same chest.

## Weak (my eye; no fresh judge)
- The open lid's inner face is a flat lit plank block, the same fault as in 121.
- The COMMON rung on the dark deep-sea chest is pale; COMMON -> UNCOMMON is the smallest jump on the ladder.
- The coin geyser coins are 3x2 px, too small to read as a geyser.
- In V3 the crew overlap the chest's handles; the crowbars stay in while the chest hovers.
- The flood tint on the chest still shows briefly as a faint disc.
- The CALAMITY wall is a flat navy shape with streaks; it is not yet "the sea itself opening".
- At MYTHICAL the chest top nearly touches the LUCK counter.

## Not checked
His eyes; blind judges; slow-PC frame rate; the reference boards' NOTES for climbs (none existed; I used board_brawlstars_starr_drops.png); the real LUCK counter (brief 127); the weapon and grade beats (out of scope).
