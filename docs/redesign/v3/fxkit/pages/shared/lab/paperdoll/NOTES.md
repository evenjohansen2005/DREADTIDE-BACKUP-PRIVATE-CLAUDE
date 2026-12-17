# NOTES: the layered PAPER-DOLL builder (folder `paperdoll`, 2026-12-14)

Open: http://127.0.0.1:8765/fxkit/pages/shared/lab/paperdoll/index.html (dressing room). Sheets: `node shoot.js styles hero outfits rarity foes anim_attack closeup variety`.
Robot: `node check.js` (3 loads, every tab and card, every animation after every other, a boss fight through phase 2, 200 random clicks). Last run: 421 clicks, errors [].

## What it is
Every sprite is a hand-typed pixel map (rows of palette letters). Code may only recolour, mirror and quarter-turn a sprite, and place it on an anchor.
Files: `pd.js` engine (148 lines), `parts.js` slim body + head family + hair + faces + the animation script + stances + races, `builds.js` bulky / chibi / giant / serpent,
`items.js` drawing library, `catalog.js` THE GAME'S LIST (follows `docs/research/2026-12-14-character-and-equipment.md`), `foes.js` enemies and boss, `app.js` dressing room.

## The API in ten lines
1. `PD.draw(ctx, spec, anim, tick, x, y, scale, {flip, mode})` draws one figure; x,y = the ground point; anim = idle|attack|cast|hit|victory|defeated; 10 ticks a second.
2. `spec = { build:'slim'|'bulky'|'chibi'|'giant'|'serpent', race, stance, skin, hair:{style,col}, eye, gear:{hat,coat,boots,trinket,weapon,aura}, wear:{region recolours} }`.
3. `PD.bust(ctx, spec, tick, x, y, scale, box)` = head and shoulders from the same layers; `build:'chibi'` = the small list figure (same head, hair, hat, weapon).
4. `PD.addItem(id, { slot, name, rar, pal, map, parts:[{ on:anchor, art|frames, at:[x,y], held, z, path, flipSway }] })`.
5. Anchors every humanoid build gives: head, top, chest, hip, back, shN, shF, handN, handF, footN, footF, centre, ground.
6. `pal` names a colour ramp per letter group (A, B, C, M, G, L); `map` recolours the body's own regions (torso, arm, legs) = sleeves, trousers, boots.
7. `held:1` = the part turns with the hand (a blade drawn once pointing up-right gives 4 poses; `base:'u'|'r'` items are drawn upright / pointing right).
8. `PD.foe(id, phase)` returns an enemy spec; `phase2` in the data is a patch (head set, gear, recolours, faster attack frames).
9. `PD.STANCES[name] = { idle, attack }` replaces those two animations; `spec.anims` lets one enemy carry its own attack tell as frame data.
10. `PD.RACES[name] = { head, skin, extra parts }`; `item.shadow` = a late dark copy behind; `item.lift` = stands above the floor.

## What exists (counted by `sheets.html?sheet=_count`)
53 items (6 hats, 6 coats, 6 boots, 8 trinkets, 12 weapons in 9 shapes, 5 auras, 10 foe-only), 4 races, 3 stances, 5 builds, 6 enemies, 1 boss with phase 2.
382 drawings in all, 37 618 px of area: THE WHOLE THING FITS IN ONE 256 x 256 IMAGE.
From the design list: 24 of its 40 gear pieces by name (hats 1 3 4 7 8 10, coats 11 13 15 17 18 20, boots 21 23 24 27 28 30, trinkets 31 33 35 36 39 40), enemies 1 4 6 7,
boss 1 (Commodore Brasswick, bell, then the clapper flail), auras 1 2 3 5 8, stances blade + brawler + heavy, bodies slim + bulky (+ chibi, giant), races human, sea-born, beast-born, sky-born.

## What it costs to add (honest)
| Thing | Drawings | Lines | Time by hand |
|---|---|---|---|
| A hat | 1 (about 18 x 12), follows the head in every frame of every build incl. chibi and bust | Bell-Ringer's Crown = 15 lines incl. its 4-frame swinging clapper | 10 to 20 min |
| A weapon | 1 (16 to 30 rows), turned by the hand | 17 to 30 | 15 to 30 min |
| A coat | 0 to 4 (recolour line + collar / tails / cape / pauldrons) | 3 to 12 | 5 to 40 min |
| Boots | 0 to 2 tiny | 1 to 3 | 5 min |
| An enemy on an existing body | 0 to 1 (its own weapon) | Harbour Recruit = 1 line + 1 line for the boat-hook | 5 to 15 min |
| A new body type | 10 to 16 (slim has 16: 1 torso, 5 legs, 4 + 5 arms, fingers) | about 90 | 1 to 2 hours |
| A boss | 6 to 8 big (giant = 6, 2 712 px) + hat + weapon | about 130 | half a day |
| A non-human | its own parts AND its own small solver (serpent: 15 lines of code) | about 60 | 1 to 2 hours |
An AI helper cannot type these blind: it needs the loop "type rows, run shoot.js, look at the picture". A small in-browser pixel editor that exports rows would halve the time.

## The Roblox plan
- One ImageLabel per layer, `ResampleMode = Pixelated`, size = art pixels x 4, all cut from ATLASES with ImageRectOffset/ImageRectSize. Never swap `Image` while shown.
- A Luau port of `PD.pose` (about 150 lines) sets Position, ZIndex, Rotation (quarter turns only) and the rect of each label 10 times a second.
- Recolouring: gear is exported already coloured (its palette is fixed). Body regions (skin, coat cloth, trousers, boots) are exported as grey three-tone region
  layers and tinted with ImageColor3, so a body part is up to 4 stacked labels. Loses the hue shift of the hand-picked ramps (weak point).
- Mirror = negative ImageRectSize (or a mirrored copy in the atlas: the area is tiny). The lagging shadow and locked-item silhouettes = the same labels tinted black.
- The white hit flash needs white copies of the sprites (ImageColor3 can only darken): doubles the area, still small. The rim light is baked into the exported pixels.
- Labels on screen: about 25 to 35 per stage figure, 8 to 10 per chibi. Two fighters + four crew chibis = about 110 labels.
- IMAGE COUNT. 5 slots x 30 items x 6 animations: items are NOT drawn per animation, so it is 150 items x about 3 drawings x about 250 px = about 110 000 px
  = ONE 512 x 512 atlas (two with padding and the white copies). Bodies (4 builds) and heads: one 256. Five bosses: one 512. Effects: one 256.
  TOTAL: about 5 to 8 uploaded images for the whole game, against a budget of 400. Baked sheets per outfit would be 30^5: impossible.

## What is weak (blunt)
1. RESOLUTION AND POSE. The hero is 40 px; the reference game's are 60 px and more dynamic. On a still picture an 11-year-old picks theirs (`vs_reference.png`).
   Ours wins only once it moves and once gear goes on. Going to 60 px multiplies every drawing's cost by about 2.2.
2. STIFF LIMBS. Four or five drawn poses per arm, five leg poses. No in-betweens: 10 fps key poses and one shared crescent smear. The bulky and giant builds reuse ONE arm drawing
   quarter-turned, so its shading is wrong when raised. "Defeated" is the kneel, then the whole figure quarter-turned onto its back.
3. COATS ONLY FIT THE SLIM TORSO. Chest and hip overlays are skipped on bulky, giant and chibi (they still get the recolour, capes, pauldrons, hats, weapons).
   Every new body type needs its own chest overlays or goes without.
4. BOOTS barely read (see `rarity.png`, row 3): the feet are 4 px wide. The ladder is there in data but not in the eye below Legendary.
5. THE BOSS is 2.2 times the player, has one leg drawing and plays the human attack script; phase 2 is a swap of head, weapon, coat colour and aura, plus shorter wind-up.
6. THE SERPENT is a stack of blocks and needed code, not only data. The system's language is "humanoid"; anything else is a small program.
7. The rim light is a rule (one tone lighter inside every right-hand outline), so it also lights inner edges. Rimeveil's plates read as blobs. Big auras hide the figure.
8. Colour law: clothes cannot avoid the seven rarity hues. I kept the rarity hue as the TRIM of each piece; the body colour of a coat is free. The owner may overrule.
9. The dressing room is a lab tool: chrome is about 35% of the screen, not a page.

## What from the design list this system cannot do, or only half
- Kicker and agent stances: not made (each needs 2 to 3 new arm/leg drawings per body). Auras 4, 6, 7 (Dunesong, Cinderheart, Quakeglass): not made; Quakeglass and all
  "the stage reacts" / Secret-tier effects belong to the page, not the figure.
- Peg-and-Wheel (a boot that REPLACES a leg): needs a second set of the five leg drawings. Possible, 5 drawings, not cheap.
- The Borrowed Shadow "taller": no scaling is allowed, so it is the same size, late and offset. The Kraken's eye looks about on a timer; it cannot look at what you tap
  or point an arm at the enemy without page code.
- Hats with a "cut" for horns and ears: I use the other rule (the race feature draws over the hat).
- Butler with Shears (very tall and thin), Tax Sergeant (wide and short), The Dry Queen (lower half a column of sand), Hollow Jack (an empty coat): each is a NEW BODY TYPE.
- Set glow ring and Will rings: the "ground ring" layer exists (used by auras and the Tidewoven coat) but no set logic.

## Invented here (not in the real game or the list)
Reef Brute, Harbour Serpent, Plank Buckler, Sun Aegis, the weapon names, the rim light, the chibi and bust.

## What I would steal from the other directions
- A skeletal or procedural rig's in-betweens and squash for BOSSES and for the strike frames.
- A higher-resolution body (60 px) if another direction can afford it; my anchors, slots and catalog format would carry over unchanged.
- The fishing page's finishes (`PIX.special`: gold, diamond, molten) as a post-pass for Secret-tier and "awakened" pieces.

## The six looks (`styles.png`) and the pick
A Pip (2 heads), B Stout (2.3), C Rover (3), D Brick (toy blocks), E Big Hands (rubber toon), F Lanky (4 heads). As a hostile art director: D is a Roblox avatar copy, E's fists
hide the gear, F's head is 10 px so hats and faces have no room. As an 11-year-old: B and A are the cutest, C is the one that looks like a fighter you dress.
PICKED: C for the stage (room for coat tails, pauldrons and boots) and A for lists (same head, hat and weapon). B lost narrowly: its 9 px body cannot show a coat.

## Polish passes done
1. Longer legs and torso, thicker arms, a real fist, white in the eyes, wider idle stance. 2. Cape flutter no longer jumps, serpent in 10 segments, taller bulky legs, hair clipped under hats.
3. After the design document: slots renamed (hat, coat, boots, trinket, weapon, aura), the ladder words, stances, races, the lagging shadow, the boss as Commodore Brasswick.
