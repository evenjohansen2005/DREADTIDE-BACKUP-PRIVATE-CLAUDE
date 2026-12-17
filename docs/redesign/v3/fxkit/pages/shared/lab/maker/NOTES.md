# NOTES: the RECIPE MAKER (lab direction "maker"), 2026-12-14

Open: `http://127.0.0.1:8765/fxkit/pages/shared/lab/maker/index.html` (the dressing room). Sheets: `sheets.html?s=<name>`.
Files: `maker.js` (pixel engine, 207 lines), `stamps.js` (156 hand-typed pixel maps), `rig.js` (recipes to parts: biped and sea-beast rigs, hats, hair,
weapons), `data.js` (ALL content: 52 items, 40 enemies, 2 bosses with phase 2, 5 stances, 6 animations), `room.js` (dressing room), `sheets.js`.
About 1,060 lines in all. Nothing outside this folder was touched.

## What it is, in one paragraph
A character is a RECIPE (one line of data), a pose is a few joint angles. The rig turns both into 60 to 150 PARTS: clean shapes for the big forms
(tapered limbs, ellipses, polygons) and HAND-TYPED STAMPS where the eye rests (eyes, mouths, hands, emblems, weapon heads). The pixel pass then asks
for every art pixel "which part owns me" (nine sample points, the majority wins, never a blend), gives it one of FIVE tones of that material's fixed
ramp from the part's own form, and runs five clean-up rules. The result is indexed (material + tone), so a finish is only another ramp.

## The API in ten lines
```js
MAKER.mat(name, hex, {metal, glow})          // a material = a fixed ramp [line, shadow, base, light, shine]; shadows lean violet, lights warm
MAKER.stamp(name, rows, {ax, ay})            // a hand-made pixel map; letters are TONES (0-4) or fixed inks, never colours
MAKER.render(parts, {flip, rim, box})        // parts -> indexed frame {w, h, ox, oy, m[], t[]}; flip mirrors but keeps the light top-left
MAKER.paint(frame, finish, step)             // -> canvas. finish: gold, diamond, molten, ghost, frozen, stone, shadow, flash
MAKER.aura(frame, kind, colours, step)       // pixel aura that grows off the frame's outline (12 kinds by parameters)
RIG.frame(recipe, pose, {flip})              // one finished frame of any recipe (biped or serpent)
RIG.anim(recipe, name, {flip})               // idle | attack | cast | hit | victory | defeated -> [{fr, hold, pose}], cached, frames made lazily
RIG.draw(ctx, recipe, name, tick, x, y, k)   // draws one tick with aura behind, borrowed shadow, hit flash
RIG.ITEMS / RIG.FOES / RIG.BOSS / RIG.BOSS2  // the content tables
RIG.weapon(spec)                             // a blade or pole built UPRIGHT by pixel rules; MAKER.point turns it in 12 pixel-true steps
```

## How to add things (counted)
- **An item = 1 line** in `ITEMS` (150 to 250 characters, 6 to 14 fields). Example, the whole Rare hat:
  `tricorn: { slot: 'hat', name: 'Gull-Feather Tricorn', r: 'rare', k: 'tricorn', c: 'black', trim: 'brass', feather: 'white' }`
- **An enemy = 1 line** in `FOES` (250 to 400 characters). Example:
  `{ id: 'taxsgt', name: 'Tax Sergeant', build: 'chunkF', skin: 'skin2', hair: ['bald'], beard: ['stache', 'hbrown'], hat: {k: 'kepi', ...}, top: {...}, weapon: clubw, trinket: {k: 'worn', at: 'belt', s: 'ledger'}, st: 'heavy', face: {e: 'mean', m: 'frown'} }`
- **A boss phase 2 = an override of 8 fields** (`BOSS2 = mix(BOSS, {...})`).
- A NEW hat shape = 1 to 4 lines of points in head units in `HATS`. A NEW stamp (a weapon head, an eye set) = 3 to 16 typed rows. A new body
  type = 1 line in `BUILDS`. A new race = 1 line in `RACES`. A new stance = 1 line in `ST`; a new attack = 4 or 5 pose lines.
- A new KIND of moving part (the lure, the cloud, the octopus hat, the water hem) = 1 to 3 lines of rig code each. That is programmer work, not data.
- Time: I wrote the 40 enemy lines in one go without looking at them, then fixed about 8 after seeing the sheet.

## What was built against the brief
1. PLAYER: race (6 bodies), skin, hair (11), dye, face (17 eye sets, 15 mouths), style (5 stances), hat, coat (legs come with it), boots, trinket
   (worn at neck, belt, shoulder, back or off-hand), weapon (9 shapes), fruit aura (8). Click = redraw (0.15 to 0.2 s in the robot test, including the click and the item list).
2. ENEMIES AND BOSSES from the same recipe language: 40 enemies (`foes40.png`), including fish-men (shark, frog, octopus heads), a six-armed
   swordsman, skeletons, giants at 1.3 to 1.5 scale, a bird-man, and three sea beasts on a second rig. Boss: Commodore Brasswick at 2.05 scale
   (2.3 hero heights) with phase 2; a second boss on the serpent rig. NOT player-shaped only.
3. ANIMATION: six sets from one rig, 10 ticks a second; attack = anticipation 2, smear 1, cut 1, hold 2, recover 2 (`anim_attack.png`).
   Five attack kinds by weapon and style: swing, thrust, gun, fist, kick.
4. TWO SIZES: stage figure, MINI (the same recipe with `build: 'mini'`) and BUST (a crop) (`sizes.png`).
5. CHEAP TO EXTEND: see the counts above.
6. ROBLOX: below.

## Served from the design document (`docs/research/2026-12-14-character-and-equipment.md`)
- Slots are Hat, Coat, Boots, Trinket (with a worn-where tag) plus the rolled Weapon; race = body, fruit = aura, style = stance.
- Gear from its list: 32 of 40 (hats 1 2 3 4 6 8 10; coats 11 12 13 15 16 18 19 20; boots 21 22 23 25 27 29 30; all ten trinkets 31 to 40).
- Enemies from its list: 8 of 12 (Harbour Recruit, Tax Sergeant, Knife Juggler, Galley Bruiser, Reef Lancer, Dune Stalker, Stitched Deckhand,
  Cell-Block Warder). Boss: 1 of 5 (Brasswick, with the cracked-bell phase). Auras: 8 of 8. Stances: 5 of 5. Body types: 6.
- The rarity ladder is drawn as asked (`rarity.png`): plain, + trim, + silhouette piece, + motion, + looping effect, + living part.
- **What from the list this system cannot do, or does not do yet:**
  - Peg-and-Wheel (26): needs one leg replaced; the rig draws both legs from the same spec. A rig change, about 15 lines. Not built.
  - The Borrowed Shadow (40) is drawn the SAME size and one frame late; "taller" needs a second render of the recipe at a larger scale. "Grows
    through the fight" is a fight rule.
  - The Dry Queen (lower half a column of sand) and Hollow Jack (a coat with nothing inside) need a new lower body and an "empty body" option. Not built.
  - Tent-Pole Tumbler (standing on a pole) needs a prop under the feet. Cloud Drummer, Yard Rigger, Butler with Shears are plain data (the saw
    and shears stamps exist) but were not written. Tollmaster Mur and Okonjo Slate would be shape work like the bell. Not built.
  - Per-enemy attack TELLS (the recruit wobbles, the sergeant slaps his ledger): every enemy uses the shared sets by weapon class. A tell is 2 to
    4 pose lines per enemy; none written.
  - Reactive parts (the octopus eye follows a tap, the compass needle points at the enemy, a flag strip per boss beaten): they loop; nothing is
    wired to game state.
  - Stormlash "jumps between hat and weapon": my bolts are random beside the figure. Rimeveil, Dunesong and Quakeglass are thin. Gloomtide only drips.
  - Hats 5, 7, 9, coats 14, 17, boots 24, 26, 28: not made. 5, 7, 14, 17, 24, 28 are within reach; 9 (antlers of coral) too.
  - Secret rarity ("changes the stage") is outside a figure builder.

## THE ROBLOX PLAN (budget asked: under 400 images)
Roblox cannot run this pixel pass per frame. So the maker is the FACTORY and Roblox gets baked pictures:
- The figure is a stack of ImageLabels, one per LAYER, each showing one cell of that layer's sheet (`ImageRectOffset`, `ResampleMode = Pixelated`).
  A layer = one owner (body, legs, coat, hair, hat, trinket, weapon) in one of three depth bands (back, mid, front). `layers.png` proves it: the
  same figure exported as 9 layer pictures and stacked equals the one-pass picture, except that cast shadows between layers are lost.
- Poses: 9 shared (hit, defeated, victory) + 5 stances x 13 (idle 4, attack 5, cast 4) = **74 poses**. One 1024 x 1024 sheet holds 100 cells of
  96 x 96 art pixels, so one band of one item = ONE image.
- Rigid things are NOT sheets: a hat is one small picture placed from a table of head positions; a weapon is one small picture with its 12
  directions, placed from a table of hand positions and directions. The tables are numbers the maker prints (74 rows per stance).

| What | How many | Images each | Images |
|---|---|---|---|
| Bodies (6 races; human in 5 skins) | 10 | 2 bands | 20 |
| Faces (all eye and mouth stamps) | 1 atlas | | 1 |
| Hair | 10 | 2 bands, white ramp tinted with ImageColor3 | 20 |
| Hats | 10 | 1 small picture (animated ones: an 8-cell strip) | 10 |
| Coats with their legs | 10 | 3 bands | 30 |
| Boots | 10 | 1 | 10 |
| Trinkets | 10 | 1 | 10 |
| Weapons | 29 | 1 (12 directions) | 29 |
| Auras | 8 | 1 strip | 8 |
| Smears, bursts, rings | 1 atlas | | 1 |
| Enemies, baked whole (13 frames) | 40 | 1 | 40 |
| Bosses, baked whole, 2 phases | 5 | 2 phases x 2 sheets | 20 |
| **Total** | | | **199** |

- With the design list's 12 enemies instead of my 40: 171. With the brief's "5 slots x 30 items": hats 30 + coats 90 + boots 30 + trinkets 30 +
  weapons 30 + the 80 fixed = **290**. All under 400. Baking every outfit instead would be 30^5 sheets: never.
- On screen at once: the player's stack is about 12 ImageLabels; an enemy is 1.
- Costs to say plainly: (a) cast shadows between layers are lost and every layer has its own dark outline (the reference game looks like that
  anyway); (b) an aura cannot hug the outline in Roblox: it becomes a looping flame strip behind the figure plus a UIStroke-like glow picture;
  (c) FINISHES are free here but not there: gold and frozen can be an ImageColor3 tint over a grey-ramp bake plus a UIGradient sweep; diamond,
  molten and ghost need their own baked sheet per thing that can have them (+1 image each); (d) the exporter (canvas to PNG files plus the pose
  tables as Luau) is NOT written; it is the next 60 lines; (e) the 1024 px upload limit is from memory, check it first.

## Checks and how to repeat them
- `node check.js` (prints `errors []`): 3 fresh loads; every item of every slot clicked; all 36 pairs of animation buttons after each tab; race
  and style cycles with an attack; every one of the 41 opponents attacked and attacking, boss in both phases; 200 random clicks. Last run:
  838 clicks, errors [], the loop still ticking after each load.
- `node shot.js "sheets.html?s=<name>" out.png` for: styles, hero, outfits, rarity, foes, foes40, anim_attack, closeup, finishes, sizes,
  identity, auras, layers. `vs_reference.png` was composed with PIL from two reference sprites and two of ours at the same pixel scale.
- Three polish passes, the ugliest thing each time: (1) skin shadows came out red and outlines brown: ramp rule rewritten; hands looked like pig
  snouts: restamped; boss cuffs were gold balls: flat bands. (2) the boss's weapon was a tiny stamp on a huge arm: big forms are now shapes (bell,
  flail), teeth are made by rule at the head's size; the feather was a marshmallow: redrawn with a spine. (3) against the reference: stance
  widened and leaned, limbs thickened, outline darkened to near-black, cloth got fold bands.

## What is weak (blunt)
1. **The hero's middle is the weakest part.** Arms and torso are tubes with one light band each; at 10x the chest-and-arms area is a lump of
   skin tones. The face, the hat and the blade carry the figure. A hand-drawn chibi has cleverer clusters there.
2. **As a single still, the reference game's sprite beats mine** (`vs_reference.png`): more dynamic pose, real cloth folds, deliberate small
   details (buckle, glove cuff, lens glint). An 11-year-old shown only the two stills picks theirs. Mine wins once it MOVES, changes clothes, and
   stands beside 40 different enemies; and the legendary outfit with aura holds its own.
3. Stamps do not scale. The boss wears the hero's eye stamps on a head only 1.18 times larger; a 4x boss needs XL face stamps (only the beast
   eyes have an XL version). Small trinkets (fish hook, cleaver) are nearly invisible on the stage figure.
4. Poses were written as angles without an editor. Attack and victory read; the kicker and agent stances are bland; defeated is a slump, not a fall.
   No squash and stretch, no secondary motion except cloth sway and a one-pixel breath.
5. Weapons snap to 12 directions; the sheared ones are about 10% thinner. Fine at 10 ticks a second, visible to a purist.
6. Hair under a hat is cut by a straight line; some hats sit oddly on non-human heads (shark, octopus).
7. Coat of a Hundred Flags and the bottle bandolier are messy; Furnace-Heart reads as a grey strap.
8. The dressing room is a lab tool with plank buttons, not a "place": chrome is about 26% of the screen (over the 18% rule) and its harbour
   backdrop is a stand-in. Item names are 21 px (the rule says 20 minimum: passes by 1).
9. The colour rule: I renamed gold trims to brass and took auras off the rarity hues, but coats in crimson, teal and navy still sit near the
   mythical, epic-blue family. A strict reading of "rarity colours only for rarity" would need a duller clothes palette.
10. Speed, measured in headless Chromium: one hero frame 15 ms, an enemy 12 ms, the 2x boss 80 ms, the serpent boss 170 ms. Frames are made
    lazily and cached, but the first play of a boss animation hitches. Fine for a factory that bakes sheets; too slow to run live on a phone.
11. RESEARCH: I ran four searches and read summaries, not the full articles.

## Invented here (not in the real game)
The 6 race bodies, 5 stance sets, all 52 item looks, 40 enemy looks, both bosses' looks and second phases, 8 auras, 8 finishes on people,
the rarity "adds" as drawn. Names of items, eight enemies, the boss and the auras come from the design document; the other 32 enemy names
follow the real arcs and dungeons (`docs/game/03`, `09`). No numbers were invented: the builder has none.

## What I would steal from the other directions
- From a hand-drawn paper-doll direction: its drawn torso-and-arms clusters and hands as STAMPS or as whole hand-made body bands for the five
  stances (74 poses), with my maker supplying everything that hangs on them. That fixes weakness 1 and keeps the scale.
- From a 3D-to-pixel direction (if one exists): its poses. Export joint angles from a real animation tool into my pose format.
- From anyone with a pose editor: the editor.
- What they should steal from this one: indexed frames (free finishes, free hit flash, free silhouettes for locked items), the 12-direction
  rule-built weapons, the clean-up rules, and enemies as data.

## Against the reference game (`vs_reference.png`), honestly
Side by side at the same pixel scale with two of its base sprites. As ONE still picture, a kid picks theirs: the pose is more alive, the cloth has
drawn folds, the fists and gloves are better shapes, and each one is a character he already knows from a show. Ours in the starter outfit is clean but
plainer. Ours in the legendary outfit with an aura is level with their base forms and has things theirs cannot have: it breathes and swings, the
hat rains, the coat's hem runs, the gear is HIS choice, and every enemy opposite is a different body. So: we lose the screenshot of the naked
starter, we win the first ten seconds of play, provided weakness 1 (the hero's middle) is fixed with hand-made body bands.
