# Brief 122: THE CHEST ART PASS, the chest as a crafted object with a real opening animation (experiment E12). Written 2026-12-16 15:41 UTC by Opus 5.5 after his 169 ("also the chest models, did you learn anything about art, or creativity didnt you research that? Why hasnt it been applied." (169)).
GOAL (what he will SEE): three far-apart designs of the GOLD chest (and its matching REGULAR chest), each drawn with real pixel-art craft (materials, clusters, light), each with an OPENING animation that has weight (anticipation, the lid swinging on its hinge, light bursting out, follow-through), shown beside the captain at game size and at reveal size.

## His words (verbatim)
- "also the chest models, did you learn anything about art, or creativity didnt you research that? Why hasnt it been applied." (169)
- "Im not sure about that chest you have right now at all, does it even match how our game currently looks?" (160)
- "perhaps the chest goes bigger and bigger by each like common-calamity" (156)
- "Preserve the existing artistic direction and continue independently with the broader research and development initiative." (168)

## Read first (only these)
1. `docs/reports/Pixel art and 2D production craft.md` (the craft: materials, ramps, clusters, outlines, light direction, animation frames, generator rules) and `docs/research_notes/Pixel art and 2D production craft/pixel_fundamentals.md` + `characters_props_construction.md` (materials and props sections).
2. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (0-24 + R0-R26: binding: the 2-px grid, dark hue-shifted outline #0A1226-family, flat tones + one highlight, one light direction, sea-world only).
3. The chests he accepted as "in the game's style" (100% on the grid): `docs/redesign/v3/fxkit/pages/fight/lab/chest/chests.js` + `NOTES-chests.md` (brief 099a) and the live SLAM chest look (his pick A, 152; `chest/card.png`). START from these: same style family, better craft. The generator chests in `chest/evo/` are reference only (their chains read as cracks: a known fault).
4. `tools/pixlint.py`, `tools/pixelgrid.py`, `tools/motionlint.py` (read their docstrings).

## Files you own (and ONLY these)
NEW folder `docs/redesign/v3/fxkit/pages/fight/lab/chestart/`: `chestart.html`, `chestart.js` (window.CHESTART = { designs, draw(ctx, design, tier, x, y, opts), frames(design, tier) }), `NOTES-chestart.md`, outputs `chestart-*`. Do NOT edit chests.js or anything else (another helper uses it right now).

## What to make (numbers are the spec)
- THREE DESIGNS, far apart (the variants must not be confusable): A "the sea-chest" (sturdy, plank wood, iron corners, a heavy hasp), B "the treasure chest" (domed lid, gold trim, a carved lock plate, gems), C "the salvage chest" (barnacled, rope-bound, sea-worn, glinting through gaps). Each as REGULAR and GOLD (same silhouette family, the GOLD clearly richer: material upgrade, not a recolour).
- CRAFT RULES (from the report; state in NOTES which you applied where): one light direction (top-left); per material a 3-4 step slice of a hue-shifted ramp (wood, iron, gold, gem) with saturation peaking mid-ramp; clusters not noise (no orphan pixels except intentional glints); 1-px lines touching only diagonally; outline the darkest hue-shifted step of each material, never #000; no dithering; no pillow shading.
- SIZES: in-game size (about 36-44 art px wide at the fight's 2x) and reveal size (about 96-120 art px wide, drawn at the SAME 2-px pixel size: a bigger drawing, not a scaled sprite).
- OPENING ANIMATION per design at reveal size, 12-16 frames at about 30 fps with holds: anticipation (the chest squashes 1-2 art px and the lid rattles, 3-5 frames), the lid swings open on its hinge (drawn angles, 4-6 frames, one smear frame), light bursts out in the tier colour (hard-edged bands, 3-4 frames), follow-through (the lid bounces 1-2 times, settles, 3-4 frames). Frame-by-frame, not a rotated bitmap.
- LINE-UP SHEET `chestart-lineup.png`: all designs x tiers at in-game size beside the captain (render him with PEOPLE.draw from shared/people.js) on the dusk deck, and at reveal size; plus `chestart-open-<design>.png` = every frame of each opening in a row, labelled with ms.

## Check
pixlint on every chest (outline dark >= 95%, orphans <= 3%, doubles 0; LOOK at any pillow flag); pixelgrid >= 80% on screenshots; motionlint on each opening dump (no frozen stretch inside the opening); 0 page errors. LOOK at the line-up enlarged beside the captain before reporting.

## Do NOT
No new palette outside the game's family; no rarity hue changes; no 3D render or soft shading; no sound; no publishing; no edits outside your folder.

## Report (under 150 words, weakest first)
Lint numbers per chest, which craft rule each design shows best, what still looks weakest, what you did NOT check.
