# D1 THE BLUEPRINT: MIDPOINT (brief 140). Written 2026-12-16 18:25 UTC by Opus 5.5 (director D1).

Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d1/reveal.html (plays path 6 on load; buttons for paths 1-7, chest type, forced rarity, grade, +THUNDER, skip, replay, trophy on/off, demo taps vs auto 1.2 s). `?path=N`, `?nostart=1`, `?trophy=0`, `?tap=auto`.
Watch sheets (one frame every 250 ms, labelled with the beat marks): reveal5-watch-path1.png ... reveal5-watch-path7.png in this folder.

## What runs (all seven paths, end to end, 0 page errors / 0 console errors / 0 failed requests)
| path | what | length to END screen | loop-5 guess |
|---|---|---|---|
| 1 | REGULAR, 3 seals hold: COMMON, C | 8.7 s | ~5.8 s |
| 2 | GOLD, S2 + S4 climb: RARE, B | 14.2 s | ~12 s |
| 3 | DIAMOND, S1-S3 climb, settle, S4 exhales: EPIC, A | 18.3 s | ~13 s |
| 4 | GOLD + THUNDERSTRUCK (x4 -> x6 -> x12 -> x24), DOUBLE at S3 (RARE -> LEGENDARY): LEGENDARY, A | 25.9 s | ~18 s |
| 5 | KRAKEN'S delivery, DOUBLE, EPIC, LEGENDARY, settle + honest jolt, MYTHICAL: MYTHICAL, A | 39.0 s | ~32 s |
| 6 | KRAKEN'S first-ever CALAMITY (eyelid black screen, maelstrom, CALAMITY built, eruption): S | 51.7 s | ~45 s |
| 7 | REGULAR -> MYTHICAL (DOUBLE, DOUBLE, +1: the 1-in-10,000 legend), B | 28.0 s | ~25 s |

Every path is a BEAT SHEET built as data (kit/timeline.js; REVEAL.beats() returns it), seekable, with tap windows (a tap rebuilds the sheet so the rest of the film moves up), input frozen in the black screen, skip-to-result that holds the end card.
Rules enforced in TIMELINE at compile time: THE RATCHET (an omen without `certain: true` is dropped), SYMMETRY (a seal strain cannot carry the outcome; it is drawn from k, ms and t only), FLASH GUARD (max 3 impact flashes per second, extras demoted to outline flashes).

## The artists' art is IN (swapped by manifest name, checked every 60 s)
busts (all four crew, 5 expressions, gold-from-below and red-from-above, the MYTHICAL wind cycle), seals (iron/gold/gem/kraken, idle/next/crack/snap/double, small versions for 5-6 seals, chains), creatures (fish shoals normal/gold/red + fry, the kraken's red eye with its frame sequence, the two framing arms, the shadow), world (golden_sky + golden_deck + golden_rays; blood_sky/deck/wall/moon 48-72-104/clouds/lightning + tilted versions; the maelstrom base + 4 rotating rings + fall stages 1-3). Still mine (placeholder or own): the KRAKEN'S delivery arm, the CALAMITY column, the eyelid, the sunburst, the weapon flight, the end card.

## Chest TYPE -> ladder (round 2) and why
REGULAR = r2c (the plain arched classic: humble iron at COMMON), GOLD = r2a (the fat gold frame and big shield lock), DIAMOND = r2a with ICE planks (a recolour, tools/make_chests.py), RUBY = r2b (the skull lock with ruby eyes, red lacquer planks), DEEP-SEA = r2b with ABYSS planks, KRAKEN'S = r2d (the kraken's own chest). Four ladders for six types, so two pairs share a silhouette and differ by material, seals and arrival.

## My doubts (honest)
1. LENGTH: every path is 10-30% over the loop-5 guesses. The extra time is mostly the player's tap windows (demo taps at 320 ms) and the weapon rise. I cut twice already; the next cuts would be the LEGENDARY comic page (1.2 s) and the MYTHICAL second panel set (1.35 s).
2. A GOLD chest is iron grey at COMMON (the decision "every chest starts at COMMON"): the GOLD banner over an iron chest reads oddly. Its seals are gold and it arrives as a gold comet, but the box itself does not say GOLD until it climbs. I would like the lead's view.
3. PIXEL SIZES: the deck is 2 screen px per art px, the chest and the captain 4-5 (the 2026-12-16 16:26 decision). The lead's round-1 lesson says one pixel size per shot; I am unifying all SUBJECTS at 4 (chests, captain, seals) and keeping the backdrop as the 2x far layer. A full one-size shot would mean zooming the deck 2x and losing the sky where MYTHICAL happens.
4. The counter's slot reels showed digits that are not the real luck, and the strain rolled backwards: both break "never show a number that is not real" (lead, round 1). Being fixed now.
5. The CALAMITY arrival ends on the chest in the maelstrom's eye, the same picture every round-1 break ended on. I am building it a new picture (the sea lifts the chest on a column between two frozen waves, seen from the side, under the teal-ringed moon).
6. The KRAKEN'S delivery eye is teal, which hints at CALAMITY before the climb (a14's catch): changing it to pale moon-gold.
7. LOW QUALITY now: the KRAKEN'S delivery arm (my placeholder, a stack of boxes), the eruption column (a plain striped bar), the temper and end backgrounds, the omens in the thin sea strip (fish read as specks: the lead's a12 lesson says cut away to a new shot).
