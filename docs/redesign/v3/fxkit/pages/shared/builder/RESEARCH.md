# RESEARCH for the "maker" direction (recipe maker), 2026-12-14

How it was done: four web searches with neutral words (listed at the end), the two local research files the coordinator named
(`docs/research/2026-12-14-anime-pixel-legends-art.md` with its pictures, `docs/research/2026-12-14-character-and-equipment.md`), and a close read
of the house code (`sea/creatures.js`, `sea/pix.js`). Labels: SEARCHED (a result of today's search says it), SEEN (I looked at the picture or code),
MEMORY (what I know from before; not re-checked today, treat as a lead).

## 1. How pixel games make many characters

| Way | Who | How it works | Cost of one new hat | What I take | What I leave |
|---|---|---|---|---|---|
| Layered paper doll, hand-drawn per frame | LPC / Universal sprite sheet generator (SEARCHED) | every item is a full sheet with the same frame grid as the body; layers have a z position; items that go in front AND behind the body are split in two layers ("draw the weapons on two separate layers", "cut out arms, legs and heads into separate layers") | one artist draws the hat on every frame of every animation | the z-band idea: one item = up to three depth bands. This is my Roblox export (`layers.png`) | drawing each item on each frame by hand: hundreds of items x ~100 frames is impossible for us |
| Layered farmer / armour layers | Stardew-style farmer, Terraria armour (MEMORY) | body, shirt, pants, hair, hat as separate strips; colours by tint; few frames per item because the body's poses are few | small, because poses are few and items are tiny | keep the pose count small (about 100) so one item fits one 1024 px sheet | tint-only recolour: flat, loses hue-shifted shadows |
| 3D model rendered to pixels | Dead Cells (SEARCHED: "most animations are 3D prerendered with a pixel art shader", keyframes first, then interpolation; the pipeline was built so one artist need not redraw every retake) | a rigged 3D model is posed, rendered small without smoothing, with normal maps for light | a new hat is a 3D model: an hour for a modeller, then free on every frame | THE core idea: pose once, render to pixels by rule, gear follows the rig for free. My maker is the 2D version: shapes instead of meshes, a tone from each part's own form instead of a normal map | 3D modelling skill for every item; and the "melted" look when small faces are rendered instead of drawn |
| Skeletal 2D rigs on pixel art | Spine / DragonBones (MEMORY), a pixel artist's note that skeletal animation is used "because hand-animating every possible pose is impractical" (SEARCHED) | sprite pieces rotated by bones | a new hat is one small picture | one rig for everything | rotating pixel pieces at free angles: it shimmers and breaks the grid. My stamps turn only in 12 pixel-true steps (flip, quarter turn, a shear of one pixel every two) |
| Parts with key colours | sprite generators (SEARCHED: "a couple of colors as key colors in the templates to replace them") | palette swap | zero | my stamps are typed in tone letters (0 to 4), never in colours, so any stamp takes any material ramp or finish | |
| Part swaps on one template | the reference game (SEEN: `apl-art/gg-heroes/*.webp`) | ~60 px chibi, 2.2 to 2.5 heads, black outline, 3 tones, ONE pose, enemies are recolours | one still picture | the proportions (a big head reads at phone size and carries the face), the thick dark outline, the oversized weapon | no animation, one body, recoloured enemies, rarity not worn |

## 2. What makes a character feel OWNED and gear feel wanted (from the design document and the reference notes; MEMORY for the named games)
- The silhouette must change, not the colour: every strong gacha shows an "awakened" form 1.5 to 2 times larger with wings, a bigger weapon, an aura
  (SEEN on the reference's two-form heroes). Here: each rarity step ADDS one named thing (trim, silhouette piece, motion, looping effect, living part).
- Six kinds of change that never fight for the same pixels (design document 3.2): race = body, fruit = aura, style = stance, weapon = hand, gear =
  clothes, title = name. The maker has one data field for each.
- The figure must be visible everywhere at once (stage, lists, rankings): one recipe, three outputs (stage, mini, bust).
- Finishes sell duplicates (the fishing page's gold / diamond / molten catches): free here, because the picture is indexed.

## 3. Roblox facts used (SEARCHED today + project notes)
- An ImageLabel shows one cell of a sheet with `ImageRectOffset` / `ImageRectSize`; a loop sets the offset per frame (official docs page found).
- MEMORY, not found in today's results: uploaded images are scaled down to 1024 x 1024, so a sheet is at most 1024 px on a side. The plan in NOTES
  assumes this limit; check it before export.
- `ResampleMode = Pixelated` keeps pixels hard when a small picture is shown large (MEMORY; the fishing page already relies on it).

## 4. What I take, in one list
1. Dead Cells' principle (pose once, pixels by rule), done in 2D so nobody needs to model.
2. LPC's depth bands for the Roblox export.
3. The reference game's proportions and outline, plus everything it lacks (frames, bodies, worn rarity).
4. The house method (`pix.js`): the majority colour per art pixel, never a blend; flat tone bands; a one-pixel outside line; finishes as repaint rules.
5. Against "generated blobs": hand-typed stamps for eyes, mouths, hands, emblems, weapon heads; blades built upright by pixel rules; five written
   clean-up rules (no lonely pixel, no one-pixel hole, no one-pixel island of tone, a line or cast shadow where one part lies on another, the
   outline in the dark tone of the colour it borders with a light edge top-left).

## Searches made (neutral words, no project or personal names)
- "Dead Cells 3D to pixel art pipeline skeletal animation low resolution render no antialiasing"
- "Universal LPC spritesheet character generator layered paper doll how layers work"
- "procedural pixel art character generator skeletal rig rasterize to pixel grid palette outline cleanup orphan pixels"
- "Roblox ImageLabel sprite sheet animation ImageRectOffset maximum image size 1024 layered 2D character"

## Sources
- Dead Cells pipeline: https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells (the article the
  results point to; the mirrored copy found: https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells),
  https://80.lv/articles/case-study-dead-cells-character-art-pipeline , developer reply: https://steamcommunity.com/app/588650/discussions/0/1291817208492158139
- LPC generator: https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator , layer discussion
  https://lpc.opengameart.org/node/86658 , Godot plugin keeping layers apart: https://lpc.opengameart.org/node/147777
- Pixel character and cosmetic system write-up: https://soulbound.game/news/how-we-built-a-pixel-art-character-and-cosmetic-system/
- Procedural sprites from parts: https://www.gamedeveloper.com/programming/gen-jam-2016-procedurally-generating-sprites
- Roblox: https://create.roblox.com/docs/reference/engine/classes/ImageLabel/ImageRectOffset ,
  https://devforum.roblox.com/t/how-do-i-cut-out-a-image-from-a-sprite-sheet/106974
- The first gamedeveloper.com link above is my reconstruction of the original address and was NOT opened today; the jikguard mirror and the others
  are addresses the search returned. I did not open and read the pages in full; the claims above are what the search summaries state.
