# Brief 131: THE HERO CHEST, LIT (experiment E15). B TREASURE rebuilt with real light, in a 3/4 view, by TWO methods side by side. Written 2026-12-16 16:08 UTC by Opus 5.5.
WHY: his words: "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking" (171); "the chest models, did you learn anything about art" (169). Brief 122 chose the DESIGN (B TREASURE: dome lid, gold = the same chest with more on it; borrow A's heavy hinged hasp), but its rendering is flat: two-tone planks, one-tone gold, no light across the dome, a FRONT-ON view (no top, no side, so the open lid reads as a back wall), the light a thin laser column. The image the owner loves most, THE LANTERN MAW, was BAKED from 3D with one story light (art/seaking/sculpt.js). And the reveal's headline is THE CLIMB (docs/atlas/CLIMB.md, read it): the chest's inner light changes colour COMMON -> MYTHICAL -> beyond, so the chest must be lit FROM INSIDE in each rarity colour.

## Read first (only these)
1. docs/atlas/CLIMB.md (what the chest must do in the reveal).
2. docs/briefs/PACK-CHEST.md (binding: his priorities and the 10 rules) and docs/briefs/ART-DIRECTION.md rule 3 (rarity colours, fixed).
3. The design to rebuild: docs/redesign/v3/fxkit/pages/fight/lab/chestart/chestart.js + NOTES-chestart.md + chestart-lineup.png (B TREASURE, REG and GOLD; A's hasp).
4. Method M1: docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/sculpt.js (header comment + box/tube/ell/poly + bake: light, pointLight, rim, spec, emisRamp, ao, outline) and kings.js for how the Maw is built (one story light, one focal glow, palette ramps). NOTES-kit.md "WHY THE MAW WORKS".
5. Craft: docs/research_notes/Pixel art and 2D production craft/ (hue-shifted ramps, selective outline, clusters not noise, one light direction).

## The chest (both methods draw the SAME design)
- B TREASURE's dome lid + body, with A's heavy hinged hasp. Two finishes: REGULAR (iron bands) and GOLD (gold bands, edging, gems: the same chest with more on it).
- VIEW: 3/4 from above-left: the front face, the TOP of the dome and the RIGHT side face are all visible (the box sits slightly turned). The open lid swings back and up on its hinges; its INSIDE face is visible and lit by what is inside.
- SIZE: 2 screen px per art px (the game's pixel size); on a 1280x720 frame the closed chest is about 300-340 screen px wide (150-170 art px). One pixel size per frame, whole pixels only.
- LIGHT: key = the dusk sky (warm, from the upper left/back), fill = cool sky from above, contact shadow + ambient occlusion on the deck; metal gets a specular highlight; gold is a MATERIAL (dark ochre -> amber -> yellow -> near-white glint), never a flat yellow. Plus the INNER LIGHT: a point light inside the chest in the rarity colour, leaking through the lid gap and keyhole and lighting the lid's underside, the hasp, the front top edge and the deck in front.
- Outline: dark outline outside the silhouette (the game's ink, as on the captain); lighter inner lines.

## The states to produce (each method)
Inner light in all 7 rarity colours (ART-DIRECTION 3: COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY navy #0B1026 + teal #19D3C5 + foam #E8FFF9) x 4 lid angles: CLOSED (light only at the seams and keyhole), CRACKED (~8 degrees: light spills from the gap), HALF (~35), OPEN (~100: inside face lit, a heap of coins + 2 gems rising above the rim). For GOLD and REGULAR. Bake/draw them at load (no per-frame 3D); report how long the bake takes.

## Two methods, two helpers (do ONLY yours)
- M1 SCULPT (folder docs/redesign/v3/fxkit/pages/fight/lab/herochest/: herochest.html, herochest.js, NOTES-herochest.md, outputs herochest-*): build the chest from sculpt.js primitives (box with top/side for the body, a half-cylinder of tubes or a clipped ellipsoid for the dome, tubes/boxes for bands, the hasp, rivets, coins as tiny ellipsoids), bake with the dusk key light + the inner point light (pointLight / emissive ramps), palette ramps per material (wood, iron, gold, gem, coin, lid inside).
- M2 HAND (the brief 122 helper, in its own folder chestart/, files chestart2-*): the same 3/4 view drawn by hand in code with hue-shifted 4-5 tone ramps per material and the inner light painted per rarity.

## Outputs (each method, with your prefix)
- <prefix>-sheet.png: rows = the 7 rarities, columns = the 4 lid angles (GOLD); a second sheet for REGULAR.
- <prefix>-deck-closed-gold.png and <prefix>-deck-open-legendary.png: 1280x720, the chest on the deck (backdrop: chest/deck-*.png, as chestart did), centred, its feet ~70% down, nothing covering it.
- <prefix>-vs.png: at the SAME size side by side: the brief 122 B gold (chestart), yours, and a crop of THE LANTERN MAW from art/seaking (render it with its lab page or kings.js) for the light quality bar.
- 3x crops of the closed gold and open legendary (look at them yourself before reporting).
- Page: ?rar=common..calamity, ?lid=0..100, ?fin=reg|gold; window.HEROCHEST (or CHESTART2) = { ready, frame(rar, lid, fin) -> canvas }.

## Check (from /home/user/Ny mappe; server 8765 serves docs/redesign/v3)
- 0 page errors / console errors / failed requests.
- python3 tools/pixlint.py on the closed gold and open legendary sprites (transparent background): dark outline share, orphans <= 3%, 0 doubled outlines; report the colour count.
- LOOK at your 3x crops: is the dome round? is the gold a material? does the open lid read as a lid (its inside face)? does the inner light light the lid underside and the deck?

## Do NOT
No sound, no phone, no publishing, no edits outside your folder, no changes to the rarity colours, no image-generation AI, nothing that costs money. Times only from date -u.

## Report (under 150 words, weakest first)
What looks worst at 3x; bake/draw time; pixlint numbers; which of the 7 rarity lights reads worst on the deck; what you did NOT check.
