# THE HERO CHEST, LIT: method M2 HAND (brief 131, experiment E15). Opus 5.5 helper, 2026-12-16. Dev files only; nothing published, no sound. Brief 122 files untouched.

## READ THIS FIRST
- `chestart2.js` = `window.CHESTART2` (alias `HEROCHEST2` on the page): `ready`, `frame(rar, lid, fin)` -> canvas at art px (transparent, outlined; floor point at `size.ox, size.oy`),
  `draw(g, rar, lid, fin, x, y)` (pool + contact shadow + chest + rays on a scene canvas at art px), `bake()`, `info` (cast / paint ms), `RAR`, `LIDS` {closed 0, cracked 8, half 35, open 100}.
- `chestart2.html?rar=common..calamity&lid=0|8|35|100 (or closed|cracked|half|open)&fin=reg|gold&cap=1` (cap = the captain beside it). Robot hooks `window.CA2PAGE`.
- `chestart2-shoot.js` rebuilds: `chestart2-sheet.png` (GOLD: rows = 7 rarities, columns = 4 lid angles), `chestart2-sheet-regular.png`, `chestart2-deck-closed-gold.png`,
  `chestart2-deck-open-legendary.png`, `chestart2-deck-captain.png`, `chestart2-shot-open-legendary.png` (page screenshot), `chestart2-sprite-*.png` (for pixlint).
  `chestart2-vs.png` (122 B gold | M2 closed gold | M2 open legendary | a crop of the Lantern Maw from art/seaking/lab.html?k=angler, all at 2 screen px per art px) and
  `chestart2-x3-closed-gold.png`, `chestart2-x3-open-legendary.png` were composed with PIL from those (the recipe is in this session's log; rerun the shooter first).

## The method (HAND)
No sculpt kit. The shapes are written by hand as distance functions: the body box with its cavity, the plinth, the straps, a shield lock plate, a staple, a ring handle on the
right side, gold top band and corner caps (gold only), and the lid in its own hinge frame (band box + half-cylinder dome, hollow, straps, lip band, gold edging ring on the
arch, A's hasp + knuckle). A coin-heap ellipsoid with bumps appears once the lid opens. One cast per (lid angle, finish) writes a G-buffer at art resolution (part, normal,
position): 8 casts. Then each pixel is painted: light value -> one of 5 hand-made hue-shifted tones per material (oak, walnut, inside, iron, gold, ruby, teal; metal also
has a glint), so the dome gets clean bands. Wood grain comes from uv: planks on the faces, staves on the dome, straight boards on the dome's end cap. Rivets, gold studs,
gems (teal on the lid straps, ruby on the hasp, a ruby and a teal 7x7 on the heap) and the keyhole are stamped motifs. A cleanup pass merges lone pixels into their cluster.
A sky rim takes the top and left silhouette one tone up. Outline: one ink #0d0814 outside; inner lines use the far side's darkest ramp tone (lighter than the ink).
INNER LIGHT per rarity (ART-DIRECTION 3 hex at the ramp's middle; CALAMITY = navy #0B1026 / teal #19D3C5 / foam #E8FFF9):
- CLOSED: the seam row and the keyhole glow, plus a small floor pool.
- CRACKED: the gap shows the lit inside, slits of light fan sideways.
- HALF / OPEN: the lid's inside face is lit in 3 bands by distance from the hinge, keeping its plank seams. The heap takes a tint, rays fan OUT to the sides (3 tones) so the lid and heap stay visible, and the floor pool grows.
Light changes are repaints only, with no re-cast.

## Numbers (2026-12-16, headless Chromium in this container)
- Bake of all 56 states (7 rarities x 4 lids x 2 finishes) at load: 3.3-5.4 s (casts 0.25-0.58 s each; the rest is painting). Afterwards, drawing a frame is a blit.
- pixlint `--grid 1`:
  - closed gold: 26 colours, outline dark 100%, orphans 0.6%, doubles 0.
  - open legendary: 48 colours, outline dark 100%, orphans 0.4%, doubles 0. Its PILLOW flag (r_edge 0.34) is the light source in the centre (lit heap and lid face). Looked: no inset bands.
- pixelgrid on the closed deck shot: 100%. Page errors / console errors / failed requests / PEOPLE errors: 0 / 0 / 0 / 0.

## Weak / not checked
- Worst at 3x:
  - The coin heap is a busy screen-space pattern, not separate coins.
  - The lid's inside bands are flat colour fields.
  - The keyhole and shield are small for a hero.
  - There is no glow halo anywhere, so it is below the Maw's light quality (the Maw has mottled depth and soft rings around its lure).
- Worst rarity on the deck: COMMON. The pale light reads as grey and silver against the gold. CALAMITY reads as teal only; its navy and foam barely show.
- Not checked: motion between the angles, fresh eyes, other backdrops, the captain beside the open chest (only `chestart2-deck-captain.png`, closed).
