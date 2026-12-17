# Reveal kit art A: CHEST SEALS (brief 138). Opus 5.5, 2026-12-16 17:50 UTC.

`make.py` (Python 3 + PIL) builds everything and reuses the canvas, ramps and outline of `../busts/make.py`. Run `python3 make.py`.

## Files
- `seal_<iron|gold|gem|kraken>.png`: frame 48x40, anchor [24,20] = the seal's centre. Rows 0-3: the 13-px seal (for 3-4 seals); rows 4-7: the SMALL 10-px seal (for 5-6 seals). In each block: idle (1), next (2, 6 fps), crack (3, ~10 fps), snap (4, 12 fps).
- `double_<q>.png`: frame 64x64, 5 frames, 14 fps: the DOUBLE break (two rings, a two-tone starburst in the quality's colour).
- `double_word.png`: the "DOUBLE!" stamp (gold, italic, 2-px outline).
- `chains.png`: 4 rows (iron, gold, gem, kraken), an 80-px chain strip, links repeating every 8 px, anchor [1,4]. Lay it across the chest front; the seals sit on it.
- `chain_pieces.png`: 4 rows x 4 loose bits (frame 20x14) to drop with gravity when the last seal goes.
- `manifest.json`: `seal_<q>_<idle|next|crack|snap>`, `..._small`, `seal_<q>_double`, `chain_<q>`, `chain_pieces_<q>`, `double_word`.

## The four qualities
- IRON WAX (regular): grey-blue wax, the skull embossed.
- GOLD SEAL (gold / diamond): royal RED wax with a gold rim and a gold skull, so it reads on a gold chest (gold wax on a gold chest vanished: tried and dropped).
- GEM SEAL (ruby / deep-sea): a silver bezel with 8 prongs round a faceted violet gem, a tiny skull engraved.
- KRAKEN-BEAK (kraken's): plum wax, a hooked bone beak clamping it from below, teal suckers on the rim.

## How a tap plays (brainstorm 3, Q17-19)
idle -> `next` loops on the next seal (no words, no numbers) -> tap -> `crack` 1,2,3 over ~300 ms (the seal jolts 1 px and swells, light leaks) -> `snap` 0-3 (white flash; from frame 0 hide the chain strip for this seal's span; the ends whip up and then hang) -> if the tier climbs, the set piece; if +2, play `seal_<q>_double` instead of snap and slam `double_word`. Last seal: all chains fall as `chain_pieces`.

## Placing
preview.png shows them ON the real chests (r2a c1, r2d c1) at 3x: chain at ~74% of the chest's height (under the big lock), seals spaced evenly, small seals from 5 seals up. preview-scene.png shows them on the deck at 2x.

## Honest weak spots
- At 2x on the deck the seals are small (26 screen px); they want the 1.5x seal-phase camera push from loop 2 (whole-step to 3x).
- Six small kraken seals on the 80-px kraken chest touch each other; fine as a row, crowded when one snaps.
- The glow ring is warm white for every quality; tint it to the luck colour if wanted.
