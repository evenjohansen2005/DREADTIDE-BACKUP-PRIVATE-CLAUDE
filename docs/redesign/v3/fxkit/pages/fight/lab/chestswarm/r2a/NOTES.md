# r2a (brief 136): s06 c1 rebuilt + the 7-rung ladder. Opus 5.5, 2026-12-16
Everything is made by `make.py` (PIL, exact shape code, 1x PNGs, at most 24 colours per sprite). Run it with `python3 make.py`, then run `python3 tools/chestswarm/sheet.py <this folder>` from the project root.

## c1: what changed from s06 c1 and why
- **The identity is kept**: a fat gold frame, a domed lid with a ruby on the centre strap, and the OVERSIZED SHIELD LOCK holding a fist-sized ruby.
- **The box is a real pirate chest now, not a flat vector box**:
  - warm walnut planks with grain streaks and dark plank lines;
  - a 3-panel gold grid (corner caps, two side straps and the centre strap), so gold is the frame and the wood shows between;
  - band caps poke above the dome (the bumps on his reference's lid);
  - the corner caps run down into feet.
- **The open hoard is FEW, BIG pieces**, with silver and white for contrast:
  - a 15 px cut ruby as the hero on the centre axis, rising above the lid band;
  - two tall white diamond shards beside it;
  - a silver chalice with a ruby;
  - a big cut sapphire and an emerald;
  - tilted gold and silver coins (wider than tall, so they read as coins, not balls) and a short edge-on coin stack, as the bed.
- **The box front is drawn OVER the hoard**, so the gold rim cuts it cleanly: the treasure sits INSIDE the box, in a near-black mouth.
- **Two pearl strands drape over the rim and hang down the front**: white on the wood, with a ruby pendant. This is ANALYSIS.md rule 3.

## c2 (bolder, same base): THE RUBY HEART
- Closed:
  - a taller dome;
  - the lock grows wings and claws, and its ruby is r=8;
  - a jewelled lid (emerald, ruby, sapphire);
  - rubies on every joint.
- Open:
  - the lid shows its DARK INSIDE face;
  - a 19 px ruby towers past the lid band;
  - a cutlass is plunged into the hoard (it teases the weapon that comes out);
  - coins fly outside the silhouette.

## The ladder (closed; the same chest, the same lock, the same grid every rung; it grows from W 59 to 75)
1. COMMON: iron frame, dull grey-brown wood, a grey stone in the shield lock, no side straps, no studs.
2. UNCOMMON: a bronze frame, an emerald lock, a gem on the lid strap, 2 green studs on the feet.
3. RARE: a silver frame, the side straps arrive (the full 3-panel grid), a sapphire lock, 4 blue studs, and the lid crack glows faint blue.
4. EPIC: the first GOLD rung. An amethyst lock held by gold claws, the crack glows bright purple, and a 1 px purple aura outlines the chest.
5. LEGENDARY: a gold crown rises off the dome, a yellow ray fan bursts behind the lid, the crack blazes, and studs are on every band joint.
6. MYTHICAL: a 5-point jewelled crown, a winged lock with a bigger ruby, emerald and sapphire on the lid, studs everywhere, a 2 px crimson aura and a longer 9-ray burst.
7. CALAMITY (the sea breaking):
   - sea-soaked navy planks under the gold frame;
   - the crown is crowned by a sea pearl;
   - teal gems throughout;
   - breaking waves curl up off both sides of the chest's feet, with foam and spray;
   - a teal and foam ray burst.
   - No orange effects and no rainbow.

`ladder-open-7`: the Calamity chest open, with a giant glowing pearl as the hero, teal sea-glass shards and the same hoard.

Size note: the chest body stays within 61-79 art px. The rays and waves of rungs 5-7 reach outside it (sprite widths 85-136), as baked effects.
