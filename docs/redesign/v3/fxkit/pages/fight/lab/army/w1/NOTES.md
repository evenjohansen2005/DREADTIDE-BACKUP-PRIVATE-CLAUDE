# w1 THE WEAPONS (army weapon artist w1). Written 2026-12-16 19:06 UTC by Opus 5.5.

Seven pirate weapons, one per rarity, drawn in code pixel by pixel (`draw.py`, Python + PIL; no image AI). Each one is a NEW KIND of object, not a recolour.
Open the piece: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/w1/index.html (MYTHICAL, the Kraken's Fang) and .../w1/cal/index.html (CALAMITY, the Maelstrom Edge). Knobs: `?g=F..S`, `?tier=MYTHICAL|CALAMITY`, `?ha=<deg>` (hold angle, default -18).

## Files
- `weapons/<tier>.png`: the sprite, 1 px per art px, TIP UP, with a 1 px ink outline. `weapons/<tier>-fill.png`: THE TEMPER MASK (grey value = fill order 1..255 from hilt to tip, alpha 0 = never filled). `weapons/meta.json`: the grip pixel (gx, gy) and the length grip->tip.
- Picks: common, uncommon, rare, epic, legendary, mythical, calamity. Variants kept: mythical-ivory, mythical-b (trident), calamity-b (leviathan spine).
- `sheet.png`: the 7 picks at POSE SIZE (6 screen px per art px) on the real deck art; row 2 the black silhouettes; row 3 each one tempered to 55% (true sprite behind the front, the rest darkened toward ink, the hot front). `variants.png`: the same for the mythical and calamity variants.
- `draw.py` (re-run: `python3 draw.py`), `sheet.py` (`python3 sheet.py`, `python3 sheet.py --variants`).
- `weapon.js`: loads a sprite + mask and gives b13's piece `raster/sil/pix` at any angle (native nearest-pixel rotation about the grip, outline re-drawn after rotating).
- `piece.js` + `index.html`: a copy of b13 with the starforge swapped for w1's weapons (every change marked `w1:`). `cal/index.html` = the same piece at CALAMITY. `film.mp4 / watch.png / strip.png` (strip = the S beat, 10.83-12.0 s) for both. `honesty.js` (b13's, pointed at w1).

## The family (one pirate crew's armoury, from deckhand to sea legend). Lengths grip->tip in art px (x6 = screen px in the pose).
| tier | weapon | the new KIND | silhouette in black | the fill (mask) | length |
|---|---|---|---|---|---|
| COMMON | THE BILGE CUTLASS | a worn sailor's blade: curved, clip point, iron shell guard + knuckle bow, cord-wrapped wood grip, two nicks in the edge, rust on the spine | a thin curved blade with a D-guard | the blade, hilt to tip | 47 (282 px) |
| UNCOMMON | THE BOARDING AXE | a long-hafted axe: bearded head with a SEA-GLASS GREEN edge, back spike, top spike, iron LANGETS riveted down the haft, green rope grip | the axe head on a pole | the langets, then the head (so the fill climbs the haft first) | 51 |
| RARE | THE WHALER'S HARPOON | a whaling iron: blued-steel two-flued barbed head with a BLUE CHANNEL, iron shank, brass ferrule, a coil of line looped off the shaft | a long arrow with a rope loop on the side | ferrule, shank (blue channel), head | 55 |
| EPIC | THE DROWNED ANCHOR | a ship's anchor carried upside down as a maul: ring pommel, wooden stock = the guard, chain round the shank, the arms arch over the top, PURPLE runes in the shank and on the inner arch + fluke edges | a T with a big arch and two spades: an anchor at a glance | FORKS: up the shank to the crown, then down BOTH arms into the flukes | 51 |
| LEGENDARY | THE HELMSMAN'S GREATSWORD | a broad straight greatsword whose guard is a SHIP'S WHEEL (8 spokes, 8 handles; the side handles are the cross-guard), GOLD fuller, gold-wire grip, gold crown pommel with a ruby | a sword through a spoked wheel | the blade + gold fuller | 55 |
| MYTHICAL | THE KRAKEN'S FANG | a sea monster's tooth made a blade: dark crimson, hooked, SAW-BACKED (teeth point at the tip), a burning red cutting edge and a red vein of light, two tentacles curl down as the guard, a slit-eye pommel | a broad hooked saw-tooth with curling quillons | the whole fang | 57 |
| CALAMITY | THE MAELSTROM EDGE | a blade made of the sea itself: navy, three breaking-wave crests up its cutting edge and a fourth breaking over the point, foam on every lip, a TEAL current spiralling up the core, a water-trough guard, a teal pearl pommel | a column of hooked claws (a Hokusai wave stood on end) | the whole wave, hilt to tip | 57 |

Ladder logic: tool -> working weapon -> trade gear (whaling) -> ship's gear made a weapon (the anchor) -> the ship's own symbol (the wheel) -> a monster's body (the fang) -> the sea itself (the wave). Size grows too: width 7 -> 29 art px, the silhouette gets more complex at every step. The rarity colour is the emissive part of each (green edge, blue channel, purple runes, gold fuller, red edge, teal current), never a whole-sprite tint. CALAMITY colours appear only on CALAMITY.

## In the piece (b13 + w1)
- The sword is w1's sprite at 1 art px = 6 screen px in the pose (MYTHICAL 57 art px = 342 px; b13's starforge was 2x-scaled m4 art).
- THE TEMPER fills the MASK in its own order: behind the front the TRUE sprite (its own light), ahead of it the same sprite darkened 74% toward ink (#161428), the front a 2-step hot band (#FFF4D8 / #FFB060). Nothing is tinted (b13's v5 bands over a coloured blade went brown). The grade letters, POWER and the seal carry F..S, as in b13.
- The weapon is held at -18 deg (leaning back, away from the ruler and the card): upright, any guard reads as a horn on his head (the victory pose's fist is at his forehead).
- The part above the fist is drawn a second time IN FRONT of the captain (no aura), so the guard is not lost in his hair.
- Honesty re-checked: g=C is pixel-identical to g=S until 8833 ms (C's pause ends 8830), as b13. 0 page errors in both films.

## What I tried and threw away
- MYTHICAL as IVORY with red veins (`mythical-ivory.png`): it reads as a BLOODY BONE (mythic must not be horror, young audience). Replaced with the dark crimson fang with a burning edge.
- The fang's veins as a wobbling sine with many branches: speckle noise at 6x. Now one clean channel with a branch every 9 px.
- Tentacle guard as full spirals (2.1 turns): two round "goggles" on the blade. Now 1.3 turns, hooking down like quillons.
- MYTHICAL B, THE BLOOD-TIDE TRIDENT (`mythical-b.png`): good silhouette (three red-glass barbed tines, a red eye in the fork, the fill splits three ways), but a polearm is thin in the pose and a trident is the sea king's emblem, not a monster's. Kept as the alternative.
- CALAMITY A v1: crests as ring segments: they read as bulbs and blobs. v2 stamps ONE hand-drawn breaking-wave crest (an 11x10 array) four times: reads as waves at once.
- CALAMITY B, THE LEVIATHAN'S SPINE (`calamity-b.png`): vertebrae stacked into a blade, spined both sides, teal light in every joint (the temper would light it joint by joint, the best fill idea of the set), fin guard. Strong silhouette but reads as a fish skeleton / pine tree, and the foam fang tip is a block. Kept as the alternative.
- LEGENDARY wheel at radius 7: a gold spider. Radius 8.9 with handles to 12: a ship's wheel.
- RARE head v1 (a polygon with no bevel): a pale blob. Now two lit/shaded faces, a blue ridge channel, lit barb edges.
- b13's upright hold (0 deg) with my weapons: a horn on his head. -18 deg reads as held (ref 08 holds diagonally).

## His words it serves
- "holding our weapon so they can see it what they got" (169): every weapon reads at pose size, in colour and in black.
- "the same thing in a new colour" rejected (182): seven different objects, the silhouette row proves it.
- "cant be slop at all" (81): every pixel is placed by code I wrote; nothing generated.
