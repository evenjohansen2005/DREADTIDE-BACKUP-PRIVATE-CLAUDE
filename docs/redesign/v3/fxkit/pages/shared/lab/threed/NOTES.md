# NOTES: direction "threed" (3D-to-pixel character builder), 2026-12-14

Open `index.html` (dressing room). Rebuild every sheet: `node shoot.js` (then the two reference sprites are pasted into `vs_reference.png` by the
PIL lines in this file's last section). Robot test: `node check.js` (last run: 403 clicks, errors []). Layer measurement: `node verify.js`.
Files: `r3d.js` engine (291 lines), `rig.js` rigs, faces, animations (185), `data.js` content (233). No library.

## The API in ten lines
1. `R3D.figure(recipe)` -> a figure. recipe = `{ race, stance, skin, hair, hairCol, eye, P:{size table overrides}, wear:{hat,coat,boots,weapon,trinket,aura}, extra:[parts] }`.
2. `R3D.render(fig, { anim, f, yaw, w, h, ox, oy, tick })` -> `{ img, w, h, slot, z }` one frame at art-pixel size (no smoothing anywhere).
3. `R3D.draw(ctx, res, x, y, px, flip)` puts it on a canvas at a whole-number scale; `flip` mirrors for enemies.
4. `R3D.bakeAnim(fig, name)` -> the frames (bone matrices, sway bones already simulated); `R3D.anim(fig, name)` -> its frame count and rate.
5. Animations: `idle, attack, cast, hit, victory, defeated`; attack resolves by weapon and stance to `attack, punch, smash, shoot`.
6. `R3D.ITEMS[id] = { slot, rar, name, paint, bulk, parts, hideHair, tip, smear, attack, lift }`; `R3D.list(slot)` -> items by rarity.
7. `R3D.FOES[id]` = a recipe; `R3D.phase2(recipe)` -> the second phase; `R3D.small(recipe)` -> the chibi for lists.
8. `R3D.RACES`, `R3D.STANCES`, `R3D.BODIES`, `R3D.AURAS`: tables, add a row to add one.
9. `R3D.mat(name, '#hex' | {ramp:[4 colours], flat, glow})` registers a material; `R3D.STAMPS[name]` = rows of letters, a hand-made bitmap.
10. Part makers: `ell` (ball to box), `lathe` (turned profile), `tube` (swept path), `prism` (flat outline); `stamp`, `spark`, `emit` for pixel details.

## How to add things (measured on what is in data.js)
- A hat: `I.kepi` is 3 lines (crown, band, peak, badge stamp). A coat that is just cloth is 1 line (`paint`). The Mythical octopus hat is 5 lines.
- An enemy that wears existing items: `recruit` is 1 line. With its own props: `sergeant` 2 lines, `bruiser` 3 lines. The boss with phase 2: 8 lines.
- A race: 1 to 3 lines. A stance: 2 poses + 1 line. A new attack: about 4 poses + 1 line.
- Weak point: coordinates are typed blind (x, y, z on a 17x15x15 head). A helper needs the picture loop: edit, `node shoot.js closeup`, look. Poses
  are harder than items: it took me four tries to get a wind-up that is not hidden by the big head.

## What is in it (against the brief and the design document)
- Slots as the document says: Hat, Coat, Boots, Trinket (worn tag: neck, belt, off-hand, back), the Weapon in the hand, and the fruit Aura.
- From the list: 6 hats (#1, 3, 4, 7, 8, 10), 6 coats (#11, 13, 15, 16, 19, 20), 6 boots (#21, 23, 25, 27, 29, 30), 6 trinkets (#31, 33, 35, 36, 39, 40)
  = 24 named pieces, one per rarity step in each slot. 9 weapons = the nine shapes. Auras: Emberwake, Rimeveil, Gloomtide, Stormlash, Kindlewing.
- Enemies from the list: Harbour Recruit, Tax Sergeant, Galley Bruiser, Reef Lancer; plus my own gunner and a sea serpent on a second rig.
  Boss: Commodore Brasswick with the bell; phase 2 = cracked bell, clapper flail.
- 5 races (human, sea-born, giant-blooded, beast-born, sky-born), 3 stance families (blade, brawler, heavy), 4 body tables + the chibi table.

## What from the list this system cannot do, or did not do
- Not built: stance families kicker and agent; 4 of 5 bosses; 8 of 12 enemies; auras Dunesong, Cinderheart, Quakeglass.
- Faked or thin: Rimeveil has no hexagon plates (it is a pale flame with motes); Kindlewing has no wing shapes; Stormlash bolts are random,
  they do not jump from hat to weapon; Gloomtide is a dark flame, not a lagging outline (the lagging copy exists only as The Borrowed Shadow).
- "A Mythical piece changes the idle pose": no. "The octopus looks at what you tap": no, it only blinks. "A new flag strip per boss beaten": no.
- Furnace-Heart "glows brighter at low health", Peg-and-Wheel, Tidewoven hem of running water: would need new parts or state inputs; the hem is
  the hardest, flowing water from flat-shaded meshes will look like plastic.
- The Dry Queen (lower half a column of falling sand) and Hollow Jack (an empty coat) are possible only as a new rig or as effects, not as recipes.
- Secret tier (the stage reacts): outside a character builder.
- Rule clash: gear art uses gold, blue, green and purple freely, while the common brief reserves those colours for rarity. Not solved.

## THE ROBLOX PLAN (thought through, with numbers)
Roblox cannot run this renderer per frame in a UI, and a ViewportFrame cannot render tiny without smoothing, so the baked sheets are what ships.
- **Per outfit: impossible.** 6^5 outfits in this proof alone; the real game has 169 gear pieces.
- **Route A (safe): one sheet per piece, stacked ImageLabels.** Each piece is rendered with the naked body as a hold-out, so piece-against-body
  overlap is exact. Piece against piece is decided by a per-frame order table baked with the sheets. MEASURED (`verify.png`, 14 random outfits x 40
  frames): **9.7% of figure pixels differ from the true render, worst frame 16.8%.** That is visible, mostly where hair meets a hat and where a
  weapon crosses a coat. It was 27% before all layers were baked under the same attack family, so the layers must share stance and attack.
  Fixes not done: split each piece into a front and a back half (two cells per frame, same image), which is the classic paper-doll answer.
- Frames per piece with the document's 5 stances: idle 5x6 + 6 attack families x8 + cast 8 + hit 4 + victory 8 + defeated 6 = 104.
  Body-hugging pieces fit 80x96 cells: 120 cells in one 1024x960 image. Weapons need 144x112 cells: 2 images each.
- **Image count for the document's content:** 40 gear + 29 weapons x2 = 58 + bodies 5 races x 4 skins = 20 + hair 4 + auras 8 + effects 3 +
  12 enemies + 5 bosses x 2 phases x 3 = 30 + chibi atlas 2 = **177 images**. With all 169 real gear pieces: about **306**. Under 400, but every new
  stance or attack family makes every sheet bigger, and at 7 attack families the body pieces spill into a second image (then about 500: over).
- The brief's question (5 slots x 30 items x 6 animations): 150 sheets, 180 if a fifth of them are weapons.
- Per figure at run time: 7 ImageLabels + aura + effects, each frame sets ImageRectOffset and ZIndex. Enemies and bosses are whole sprites: 1 label.
- **Route B (exact, risky): port the rasteriser to Luau and bake the equipped outfit once on the client into an EditableImage.** About 300 lines.
  Zero gear uploads, exact overlaps, any angle. Costs: the API must be enabled for the experience, memory is tight (about 4 MB per 1024x1024),
  and nobody has measured the Luau bake time; my guess of one to two seconds for 104 frames is a GUESS. Do not plan on it before a test in Studio.
- Lost in Roblox either way: the aura hugging the real outline (it becomes a generic flame sheet), hue-shifted hair dyes (tint multiplies), the
  Borrowed Shadow as a true copy (needs the layers drawn twice in black: 7 more labels).

## What is weak (blunt)
1. **As a still picture it loses to the reference sprites.** `vs_reference.png`: theirs have cleaner cloth shapes, a bigger readable face and drawn
   hands; ours is softer and blobbier, the classic low-res-3D look, and fists are mittens with a thumb bump. An 11-year-old choosing from two
   stills picks theirs. Ours wins only when it moves, when the kid's own hat is on it, and at the Legendary and Mythical end.
2. Faces: readable (hand-placed, 7 expressions, 3 views) but small and half under the fringe; brows are mostly hidden; mouths sit low.
3. The big head hides raised arms. Overhead swings cannot read on the hero; the wind-up had to become a pull-back. Bosses with small heads are fine.
4. Common gear is dull at this size: Rope Sandals and the Lucky Fish Hook are two or three pixels. Coral Plate and Furnace Harness read as blobs.
5. Enemy faces are weak: the Bruiser's is a 2-pixel dot face, the Recruit and Sergeant look alike. The Tax Sergeant's ledger does not read.
6. The serpent has no cast or hit acting of its own beyond bending; its eye was fixed late and I did not re-inspect it enlarged.
7. Smears are swept from the blade path with hand-set frames and colours. They are not hand-drawn frames.
8. Polish: one full pass and several targeted fixes, not the three passes the brief asks. Outfits sheet shows clashes nobody curated.
9. The dressing room is a lab tool: the panel takes about 30% of the screen (the page rule is 18%).
10. Rim light exists but is faint (one pixel on the shadow side).

## Invented (not in the real game)
Body types, races as bodies, stance families, auras, every item's look, the boss's phase 2, all numbers. Names come from the design document.

## What I would steal from the other directions
- From a hand-drawn paper-doll: drawn hands, drawn faces at a larger size, and cloth folds. Best merge: this rig makes the poses, the overlaps and
  the enemies; an artist (or a 2D helper) redraws the face and hands per view as larger stamps.
- From a 2D skeletal rig: front/back layer splits per bone, which would cut the 9.7% layer error.
- From a parts "maker": a picture-first editor, so items are not typed as blind coordinates.

## Repeat the reference sheet
`node shoot.js vs_reference`, then paste `docs/research/apl-art/gg-heroes/bald.webp` and `archer.webp` at (20,*) and (470,*) with PIL
(white background, bottom aligned to y 810). Those two pictures are reference only and must not ship.
