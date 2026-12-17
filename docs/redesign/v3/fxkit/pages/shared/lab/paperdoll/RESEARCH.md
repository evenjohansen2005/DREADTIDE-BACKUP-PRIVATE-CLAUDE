# RESEARCH: layered paper-doll characters (direction "paperdoll", 2026-12-14)

Method: three neutral web searches (results were thin and are marked), the rest is what is publicly documented about these games and is marked
"from memory, not re-checked today". Reference pictures looked at: `docs/research/apl-art/gg-heroes/bald.webp`, `archer.webp` (see `vs_reference.png`).

## How other pixel games do it
| Source | What they do | What I take |
|---|---|---|
| Universal LPC spritesheet generator (https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator, https://lpc.opengameart.org/node/86658). SEARCHED today | every item is a full sheet redrawn for every frame of every animation and for each body type; an item may use several layers, each with its own z; hats and weapons need a front and a back layer; contributors complain that a new body type means redrawing everything | the z-per-part idea and the split into "behind" and "in front" parts. I REFUSE the frames x items cost: that is exactly this direction's risk |
| Stardew-style farmer (from memory): hats and shirts are small sprites drawn once per facing and placed with a per-frame offset table; trousers are the body frames recoloured; hair hides under some hats | THE core answer: anchors. A hat is one drawing and a table of where the head is. Trousers and sleeves as recoloured body regions. A "hair clip" row per hat |
| Terraria (https://terraria.wiki.gg/wiki/Armor_IDs, talk page). SEARCHED today | the player is many separate part textures (head, body, legs, arms) and armour is drawn per slot over them | body in separate parts with their own layers so an arm can pass in front of a coat |
| Dead Cells (from memory): 3D models rendered to low-res pixel frames | not my direction (the "generated" look was judged sloppy here); I would steal it only for giant bosses |
| Spine / DragonBones with pixel art (from memory): free rotation of parts blurs or jags pixel art unless parts are redrawn at angles | I allow ONLY quarter turns and mirroring (lossless). Blades are drawn once at 45 degrees, so four diagonal poses come free |
| Roblox sprite sheets (https://devforum.roblox.com/t/spriteclip-sprite-sheet-animation-module/294195, https://devforum.roblox.com/t/mobile-imagelabel-issue-with-imagerectsizeoffset/3935576). SEARCHED today | ImageLabel + ImageRectOffset/ImageRectSize; sheets over 1024 px and fractional scaling slice wrongly on mobile; swapping the Image flickers | atlases of at most 1024 px, whole-number scale, never swap Image while visible: only move the rect |

## What makes a character feel OWNED (gacha and idle RPGs, from memory + `docs/research/2026-12-14-anime-pixel-legends-art.md`)
- The reference game: 60 px chibis, one still pose, enemies are recolours, no player avatar, rarity only on the card frame. Awakened forms are a bigger silhouette plus aura.
- So: (1) rarity must be WORN and change the silhouette; (2) the same figure everywhere (stage, list, ranking) so it is "me"; (3) a ladder where each step adds a NAMED thing
  (trim, silhouette piece, motion, looping effect, living part: `2026-12-14-character-and-equipment.md` 4.2); (4) identity split over different KINDS of change so two
  players differ at a glance: race = body, fruit = aura, style = stance, weapon = hand, gear = clothes.
