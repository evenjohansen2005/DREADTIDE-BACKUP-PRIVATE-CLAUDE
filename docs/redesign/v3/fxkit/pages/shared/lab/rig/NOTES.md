# NOTES: the BONE RIG direction for the character builder (folder `lab/rig`, 2026-12-14)

Open: `http://127.0.0.1:8765/fxkit/pages/shared/lab/rig/index.html` (dressing room). Sheets are drawn by the rig itself: `view.html?s=styles|hero|outfits|rarity|foes|anim_attack|closeup`.
Files: `rig.js` (engine, 226 lines), `parts.js` (human rig, hero parts, animations, stances, races), `gear.js` (items), `foes.js` (enemies, bosses), `sheets.js`, `room.js` + `index.html`, `check.js`.

## The idea in four lines
A character is BONES + small hand-pixelled sprites pinned to bones + limbs drawn as pixel strokes. An animation is a list of key POSES (bone angles), so it
is drawn zero times: every outfit, enemy and boss whose bones carry the same names plays it. A frame is composed on the art-pixel grid with no blending
(sprites turn in 22.5 degree steps; 90 degree turns are lossless), then one clean-up pass draws the outline, the shade line under overlapping parts, the
rim light, and removes dirt. Cloth, plumes, tails, flames, chains and tentacles are chains of bones that sway by themselves.

## The API in ten lines
```js
RIG.S(name, [pivotX, pivotY], rows, {dir, set})   // a sprite: rows of letters; set = hand-drawn turned versions {22.5:{p,rows}, 45:..}
RIG.item(id, {slot, name, rar, mats, on, seg, bones, flags, aura, rest, anim})   // a wearable
RIG.foe(id, {rig, P, pal, look, gear, style, race, extra})                      // an enemy or boss
RIG.anim(set, name, {loop, keys:[{d, in, p:{bone: angle, root:[x,y], footF:[x,y], v:{head:'shout'}, sq, len, cast, flash}, smear}]})
var ch = RIG.make({rig:'human', race, style, look, pal, gear:{hat, coat, boots, trinket, weapon, aura}})   // or RIG.make('boss')
var fr = RIG.frame(ch, 'attack', frameIndex, time)       // pose + smear + sway + aura + clean-up -> an art-pixel buffer
RIG.draw(ctx, fr, x, groundY, pixelSize, flip)           // whole-number pixel size only
RIG.pose(ch, anim, f) / RIG.render(ch, pose, t, opt)     // the two halves of frame(), for custom poses
RIG.bust(fr, w, h)                                       // the small size: a crop of the same frame
RIG.races, RIG.stances, RIG.hairs, RIG.marks             // body, fighting style, hair, face marks: plain data like items
```

## How to add a hat (minutes). The whole data of the Rare tricorn: 2 lines + a 13-row sprite
```js
S('hat_tricorn', [14, 26], [ ...13 rows of letters, A B C = cloth light/base/shadow, X Y Z = the rarity colour... ]);
I('tricorn', { slot: 'hat', name: 'Gull-Feather Tricorn', rar: 2, mats: { A: CLOTH.dark, D: '#f4f1e6' }, flags: ['hat'], vals: { hairClip: 7 }, on: { head: [{ s: 'hat_tricorn', dz: .4 }] },
  bones: [{ n: 'plume', p: 'head', at: [-3, -25], a: 245, inh: 1, z: 8.3, chain: { n: 7, seg: 3, curl: -13, amp: 10, per: 12 }, L: [{ t: 'chain', w0: 5, w1: 2, bands: [[1, 'D']] }] }] });
```
It is then worn in all 8 animations, by every body and every enemy, with no further drawing. Change `rar` and the trim recolours itself.
Items with NO new drawing at all (data only): every boots piece except its foot sprite, every aura, the Borrowed Shadow, the Kindlewing wings, the capes.

## How to add an enemy
- Re-dress (1 line, 0 sprites): `R.foe('gunner', { name: 'Powder Gunner', rig: 'human', pal: {...}, look: { hair: 'pony', mark: 'patch' }, gear: { hat: 'tricorn', coat: 'vest', boots: 'boots', weapon: 'flintlock' } });`
- New body (3 lines + 4 sprites, the Galley Bruiser): other bone lengths in `P`, his own head (19 rows), three faces (9 rows each), torso (23 rows), fist (9 rows), boot (7 rows).
- New kind of body (the hound: about 20 lines of rig + 4 sprites + a 6-animation set of 25 lines). Paid once per body TYPE, not per enemy.
- A boss is the same: Brasswick = the human rig at 2.3x + one big head (31 rows, hand-made) + the shared officer torso; his bell is a chain of bones with a sprite at the end. Phase 2 is 3 lines.

## What is in the proof (counted)
- Hero: 6 proportions tested (`styles.png`), B picked. 7 hand-made faces, 3 hair styles, 6 hair colours, 6 skins, 2 marks, 4 bodies (human, sea-born, giant-blooded, beast-born), 3 stances (blade, brawler, heavy).
- Gear: 7 hats, 7 coats, 6 boots, 9 trinkets (neck, belt, back, off-hand), 7 weapons in 7 of the nine shapes, 5 auras. Rarities Common to Mythical in every slot.
- From the design list (section 5): 22 gear pieces (1, 3, 4, 8, 9, 10, 11, 13, 15, 16, 18, 20, 21, 23, 27, 29, 30, 31, 35, 36, 38, 40), 3 enemies (Harbour Recruit, Galley Bruiser, Reef Lancer), 1 boss with phase 2 (Commodore Brasswick), 4 auras (Emberwake, Rimeveil, Stormlash, Kindlewing).
- Mine, not on the list: Striped Shirt, Captain's Bicorne, Sea-King Helm, Buccaneer Boots, Stormrider Cape, Plank Buckler, Reefbreaker Shield, Tide Orb, the weapons' names, Powder Gunner, Tide Hound, and a bonus boss The Drowned Admiral (human arms on 6 tentacles, phase 2 grows 4 more): kept because it proves "any number of bones".
- Animations (10 frames a second): idle, attack, cast, hit, victory, defeated, + shoot, punch, smash, idle_bounce; a beast set of 6. About 95 sprites in total.
- `check.js`: 346 real clicks (every tile, every animation after every other, every foe beaten, 200 random), 1282 frames rendered (every frame of every animation of every foe, 6 outfits, stances, bodies), boss reaches phase 2, errors []. First tap to changed figure: 12 to 26 ms.

## The Roblox plan, with the number
Nothing here needs a sheet per outfit or per animation. Animations are numbers.
- **Plan A (recommended): the compositor runs in Roblox on an EditableImage.** It is this file's logic on a small buffer (a figure is 200x150 art pixels; all figures of a scene go into ONE EditableImage, because only one can be updated per frame; 10 updates a second). Images to upload: the sprite ATLASES only. This proof's 95 sprites fit in one 512x512. The full list (40 gear, 29 weapons with angle sets, 12 enemies, 5 bosses x 2 phases, bodies, faces) is about 300 sprites = **2 to 3 images of 1024x1024, in total, for everything**. "5 slots x 30 items x 6 animations" = 150 sprites = 1 atlas (a frame-per-item paper doll would need 150 x about 50 frames = 7,500 drawn cells). Conditions: the owner must be ID-verified and switch on the Mesh/Image APIs for the experience; client memory budget applies (these buffers are tiny). NOT built or tested in Studio.
- **Plan B (no EditableImage): bake with this same tool.** Enemies and bosses have fixed outfits: one baked sheet each (12 enemies) and 2 to 3 per boss phase (5 x 2 phases) = about 40 images. The player is drawn live as about 17 ImageLabels (one per bone) from pre-turned atlases: weapons in 16 directions (1 atlas), hats/coats/hands/feet (1 atlas), limb strokes in 16 directions tinted with ImageColor3 (1 small atlas), smears and aura loops as ordinary sprite sheets (about 10). **About 55 images.** Cost of plan B: each part carries its own outline, so the shared outline, the shade line and the rim light are lost on the player, and auras can no longer hug the outline.
- Either way far under the 400 budget. No effect here uses blur, blend modes or masks.

## What from the design list this system cannot do, or did not
- CANNOT without new drawing: any second facing (front, back); a part bigger than it was drawn (pixel sprites do not scale: every giant needs his own head; Brasswick's bell is a 2x EPX copy, which is generated art); soft things that deform (a cape is a few thick strokes, not painted folds).
- Not the builder's job: Secret gear "changes the STAGE", set ground rings beyond the one ring layer, Will rings (the ring layer exists for the two top auras only).
- Possible but NOT BUILT: kicker and agent stances (2 of 5 missing); cannon and claw weapon shapes; auras Dunesong, Gloomtide, Cinderheart, Quakeglass; Peg-and-Wheel (one leg's bones swapped); the Kraken hat's eye following a tap (it only looks around on a timer); enemies 2 to 5 and 8 to 12; bosses 2 to 5 (the Dry Queen's sand column and Hollow Jack's empty coat are chains and hidden bones, not proven).

## What is weak (blunt)
1. **As a still card the reference wins** (`vs_reference.png`). Their sprites have a wider, lower stance, bigger hands and feet, folds and material shading. Mine has a great head and a plain body: limbs are two-tone strokes with no drawn muscle or cloth, hands are blobs. A kid choosing from two pictures picks theirs. A kid who sees ours swing, flinch, change hats and face a boss three heads taller picks ours. The still gap is real and closes only with hand-drawn forearm/shin/hand sprites (the engine takes them; I did not draw them).
2. **Limbs are generated, against the letter of my direction** ("a hand-made sprite on each bone"). Heads, faces, torsos, hats, weapons, feet, hands are hand-pixelled; arms and legs are not.
3. Only ONE weapon (the cutlass) has hand-drawn 22.5 and 45 degree versions. Everything else turns by the RotSprite-style pass. `closeup.png` shows it is clean (no blur is possible), but thin details (the trident's prongs, the flintlock) wobble at odd angles. 67.5 degrees never has a hand set.
4. The Mythical look is LOUD, not designed: flame chains all whip the same way, the Borrowed Shadow reads as a dark blob behind the busy coat, the kraken hat is one flat pink. The ladder is visible (`rarity.png`) but the top is noise.
5. Rimeveil is a few rising pixels (the list wants hanging hexagon plates). Tidewoven's "running water" hem does not read as water. Coral-Grown Plate's coral crosses the face.
6. The hound is the weakest figure: thin legs, a body sprite that cannot pitch, a bite of two head drawings.
7. Heads never tilt, torsos lean by shearing rows. It reads as stiff next to hand animation; the squash on landing and hit is one row of pixels.
8. Twin blades: the second blade is mostly hidden behind the body. Faces: bosses have one expression (Brasswick's phase-2 head is a second drawing).
9. Colour rule: the wine bandana and the kraken hat's pink sit near the Mythical hue; aura hues are off the rarity hues but Emberwake orange is close to Legendary gold.
10. The dressing room's chrome is about 21% of the screen (rule: 18%); it is a lab page, not a game page. The scene is a plain night deck.
11. NOT CHECKED: motion by eye at speed (only frame strips and a running page in a headless browser), sound, a phone, a real Roblox port, performance of Plan A in Luau.

## Invented here (not in the real game)
Every item name not marked above as from the design list; the trim-colour = rarity rule on the worn piece; the rim light; phase changes on defeat in the dressing room; the foe hitting back.

## What I would steal from the other directions
- From a layered paper doll with drawn frames: hand-drawn hands and forearms for the 6 key poses (as `v` variants, the way faces work here).
- From a 3D-to-pixel pipeline: true turnarounds and foreshortening for the boss, and its lighting for big bodies.
- From a recipe/generator direction (like `PIX.special` on the fishing page): finishes (gold, molten) as a palette pass in the clean-up step, which this compositor could run for free.

## The second look after the reference game arrived (what changed)
First hero was 40 px tall with a 16 px head: thrown away. Now about 58 px, 2.5 heads, thick dark outline, three tones, a warm rim light on the back edge, a fighting stance at rest. `vs_reference.png` puts three of ours beside two of theirs at the same pixel scale.
