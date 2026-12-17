# STORYBOARDS: the three reveals as still key frames (brief 100, Opus 5.5 helper, 2026-12-15 ~22:50 UTC). Dev files; nothing published.

Open: `http://127.0.0.1:8778/fxkit/pages/fight/lab/chest/boards.html` (serve `docs/redesign/v3`). Tabs TYPE / RARITY / GRADE / ALL; click a thumbnail to see that frame at 1280x720.
Files: `boards.js`, `boards.html`, `boards-type.png`, `boards-rarity.png`, `boards-grade.png` (1400 px wide, one row per variant, 4 frames at 320x180, a caption + ms under each).
Hook: `BOARDS.sheet(stage)`, `BOARDS.frame(stage, row, i)`, `BOARDS.props()` (every new prop alone, for pixelgrid), `BOARDS.errors()`.

## What is in it
- 20 rows x 4 beats = 80 frames (ANTICIPATION, MID-CLIMB, HIT, HOLD): TYPE 6 (T1, T2, T5, T3 on T1, TW1 TARP PULL, TW2 DECK GIVES WAY), RARITY 7 + 1 (R3, R3+ at CALAMITY, RW3 THE COUNT, R4, R5, R6, RW1 SIX CHAINS, RW2 THE SALUTE), GRADE 6 (G3, G4, G5, G7, GW1 TEST CUT, GW2 GEM SOCKETS).
- Same result per stage so the boards compare fairly: TYPE lands on RUBY (after REGULAR > GOLD > DIAMOND); RARITY on LEGENDARY (+ R3 at CALAMITY); GRADE on A after a near-miss at S.
- Every frame: the real deck layers, the captain at fight size (58 art px = 116 screen), THE SLAM CHEST: chest.js `chest()` ported line for line into `slam()` with material palettes (oak / gold / diamond / ruby / deep-sea / abyss); chest.js untouched. Chest grows by whole steps: 2 > 3 > 4 screen px per art px.
- CALAMITY follows the lead's correction (owner: "why is that on the sea?"): no fire. Abyss-navy night, a thin moon, the sea opens into a MAELSTROM that swallows the far ship's hull, teal light from below; the chest becomes an abyss chest with a foam crest. Colours #0B1026 / #19D3C5 / #E8FFF9.
- RW3 THE COUNT (the owner's number idea): the big number IS the "1 in N": 1..5 fast, JUMPS to 12, keeps climbing, LEGENDARY locks when it crosses 40. A knotted rope above carries the thresholds 2 / 4 / 7 / 14 / 40 / 222 / 2000.
- Grade weapon: m4's LIGHTHOUSE LANCE (bright, sea-themed; the navy STARGLASS was too dark to be the focal point). Grade colours are a heat scale (cold iron F > white-gold S), not the rarity colours.

## Checks (numbers)
- 80 frames render (BOARDS.count() = 80). Errors: page 0, console 0, failed requests 0, BOARDS.errors() [].
- tools/pixelgrid.py on every new prop alone at its scale (`BOARDS.props()`): chests ruby k3, abyss k4, flood k2, gold+cracks k2, deep k3; tarp, lantern, nest, compass, anvil, hammer, wax seal, cloth bundle, socket bar, gem, chain, padlock, puff, 7 targets: ALL 100% PASS. In-scene crops: captain 97%, ruby chest k3 95%, oak k4 100%. (Crops with glow behind fail by design: light is allowed to be smooth.)
- Words: tier words 84-104 px with 4 px ink outline; "1 in N" 32-34 px. DEVIATION: the grade letter is 176-200 px (one glyph; at 90 px it was 22 px on the 320 sheet and read as nothing).

## Ranking (my eyes only, no fresh judge; best first, one honest line each)
TYPE
1. T5 SKIN CRACKS: the change is SEEN (old skin bursts off, shards stay on the deck at the hold); F1 cracks are small at fight size.
2. T1 SILHOUETTE FLOOD: one object, clean; but F1/F2 the chest is only 140 px, the flood line hard to read at 320.
3. TW2 DECK GIVES WAY: the crater hold with light from below is the strongest TYPE hold; F1 is only a shadow (empty frame).
4. T2 DECK TELLS FIRST: the glints/frost read at 1280 but turn to dots at 320; good anticipation, weak as a picture.
5. TW1 TARP PULL: the gift feeling is right; the flying tarp reads as a paper scrap, the corner peek (F2) is muddy.
6. T3 LOOKOUT (weakest): the shout bubble fights the chest for focus (two focal points); fun, but it is a label.
RARITY
1. R3 MAST OF LANTERNS: height = rarity in one glance, the stall under the 6th lantern IS the near-miss; lanterns are small at 320.
2. RW3 THE COUNT: the number reads instantly and the jump is a real "oh!"; the threshold rope is too small to read.
3. R5 SHOCKWAVE RINGS: cheap, clear, the gold ring sweeping the deck is a big hit; rings look a bit like UI target circles.
4. R4 SKY RUNGS: biggest world change, gold sunset behind the chest is lovely; the blue sky shattering is a "sky crack" (banned for calamity; may irritate him here too).
5. RW1 SIX CHAINS: honest (two locks stay shut = desire); chains and padlocks are mush at fight size and 320.
6. RW2 THE SALUTE: celebratory, but the fireworks pull the eye off the chest (rule 1).
7. R6 THE CHEST BREATHES (weakest): the breath puffs read as cartoon rain clouds; not cool.
R3+ at CALAMITY: the maelstrom + abyss chest finally feels big; the exploded top lantern itself is not shown (it just vanishes).
GRADE
1. G3 THE COMPASS (blade = needle): readable at any size, the near-miss is the needle trembling under S; dial letters are small at 320.
2. GW1 TEST CUT: shows how strong the weapon is (halves on the deck, the cannon bitten); the weapon in the captain's hand is tiny.
3. GW2 GEM SOCKETS: a count anyone reads (5 of 6); generic star-rating feel.
4. G4 THE FORGE: rhythm needs motion; as stills, Brakka and the hammer are small; the strike frame is good.
5. G5 THE WAX SEAL: the seal reads as a red ball until the letter shows; the bundle is fine.
6. G7 THE APPRAISER (weakest): Wren is tiny, the loupe floats, her face cannot change at fight size; the bubble carries everything.

## Not checked / weak
- No fresh eyes; no motion (timings are captions, not tested); flash rate not testable on stills; staging/HUD ignored (parked).
- The rarity chest stays oak + light at LEGENDARY: a plain box under a big event (rule 2) on most rarity boards; only CALAMITY gets its own material.
- Mixed grids on screen (deck 2 px, chests 3-4 px) are allowed by rule 0 but not judged next to the real fight page.
