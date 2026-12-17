# VERDICT: the four character-builder designs (independent judge, 2026-12-14)

Files here: `VERDICT.md`, six comparison sheets (`cmp_hero.png`, `cmp_legendary.png`, `cmp_attack.png`, `cmp_foes.png`, `cmp_small.png`,
`cmp_outfits.png`), `capture.js` + `compose.py` (repeat: `node capture.js && python3 compose.py`), `evidence/` (every raw frame at 1 art pixel per
design, `meta.json` per design, `measure.json`, room screenshots after real clicks, `closeup_heroes_12x.png`, `attack_boss.png`, `attack_grunt.png`,
`attack_best_outfit.png`, `rooms_best_outfit.png`, two shots of the fishing page).

## 0. How I judged, and what I did NOT judge
- Read: BRIEF-AVATAR, BRIEF-COMMON, the character-and-equipment study sections 3 to 5, the reference-game art study, the hall study's builder
  needs, the fight verdict, and all four NOTES.
- Opened all four dressing rooms in headless Chromium at 1280x720. Real mouse clicks in each: every slot tab, the highest-rarity item in every
  slot, all six animation buttons, seven foe steps, the extra buttons (random, race, stance, phase, finish, turn). 26 to 31 clicks a room.
  **No console or page error in any room.** Then I called each engine directly and saved every figure at 1 art pixel, and built the sheets
  myself at one shared scale. I did not use their sheets for scoring (I looked at `maker/foes40.png` for the count of enemies only).
- The two reference sprites are lossy exports. I scaled them so one of their art pixels is about one of ours (their study measured about
  7 file pixels per art pixel; awakened forms about 4). That is an estimate, good to about 10%.
- NOT judged: real motion at speed (I judge frame strips), sound, a phone, Roblox itself (nobody has put a single figure into Studio), a real
  11-year-old (the "blind pick" below is my own eye, one judge). The random outfits use my dice, not theirs, so they include clashes nobody curated.

## 1. What I measured

| | paperdoll | rig | maker | threed |
|---|---|---|---|---|
| Hero height, solid pixels | 39 art px | 53 | 58 | 57 |
| Reference hero | about 60 | | | |
| Small figure | 26 px chibi (own drawings) | NONE (a bust crop only) | 39 px "mini" (same recipe) | 35 px chibi table |
| Whole scale nearest 48 screen px | x2 = 52 px | x1 = 53 px (full figure) | x1 = 39 px | x1 = 35 px |
| Attack length at 10 a second | 7 frames | 8 | 8 | 8 |
| Boss / hero height | 75 px = 1.9x; phase 2 with flames 2.9x | 111 = 2.1x; second boss 121 = 2.3x | 115 = 2.0x; serpent boss 165 = 2.8x | 120 = 2.1x; phase 2 142 = 2.5x |
| Enemies that exist | 6 + 1 boss | 5 + 2 bosses | 40 + 2 bosses | 6 + 1 boss |
| Items | 53 | 41 | 52 | 38 |
| Outline colour (fishing page uses #0A1226) | #171a30 | #1b1426 | near black #08080d | #0a1226 |
| Colours in the starter hero | 27 | 47 | 37 | 49 |
| Soft (half-transparent) pixels | 0 | 0 | 0 | 0 |
| Images for the game in Roblox (their own count) | 5 to 8 atlases | 2 to 3 (EditableImage) or about 55 | 199 (171 to 290) | 177 to 306 |
| ImageLabels per player figure (their count) | 25 to 35 | 17 (plan B) | about 12 | 7 + aura |

No boss reaches 3x. The brief asks for 2 to 4 times. All four pass the low end only.

## 2. Scores (1 to 5), one sentence of evidence each

| # | Criterion | paperdoll | rig | maker | threed |
|---|---|---|---|---|---|
| 1 | Still appeal of the hero against the reference | **2** | **3** | **3** | **2** |
| 2 | Faces, hands, weapons enlarged | **3** | **3.5** | **2.5** | **2** |
| 3 | Animation: weight, anticipation, wind-up | **2** | **4** | **4** | **3.5** |
| 4 | Gear desire: silhouette by rarity, designed top end | **4** | **3** | **4** | **2** |
| 5 | Range: non-humans, bodies, boss | **2.5** | **4** | **5** | **3.5** |
| 6 | Cost to add an item, enemy, boss | **2** | **3** | **4** | **3** |
| 7 | The Roblox plan | **4** | **2.5** | **3** | **2** |
| 8 | Small-size read | **4** | **2** | **3** | **2** |
| 9 | Fit with the fishing page | **3** | **3** | **4** | **3.5** |
| 10 | Originality | **4** | **4.5** | **1.5** | **4** |
| | **Sum of 50** | **30.5** | **32.5** | **34** | **27.5** |

Evidence, by row (sheet named in brackets):

1. **Still appeal** (`cmp_hero.png`). NOBODY beats the reference sprites in starter gear. My blind pick puts both reference sprites first.
   paperdoll: 39 px with stick limbs, a third smaller than everything beside it. rig: the only face with character (eye whites, brows), on a
   plain body. maker: the liveliest stance and the best blade, but the head is a flat tan ball with two bars for eyes. threed: reads as a
   small 3D render, the face half in shadow.
2. **Enlarged** (`evidence/closeup_heroes_12x.png`). paperdoll: every pixel placed by hand, but the face is five pixels of expression and the
   hands are 3 px squares. rig: best head and face in the lab; fists are square blocks and the cutlass is a grey bar; arms and legs are two-tone
   strokes. maker: chest and arms are one lump of skin tones (its own NOTES say so); hands are stamps that read; the blade has a real shine.
   threed: mitten hands, a mouth of two pixels, cloth that melts.
3. **Animation** (`cmp_attack.png`, `evidence/attack_boss.png`). paperdoll: the wind-up hides the sword behind the head; arms snap between four
   drawings. rig: a clear raise, a crescent, a crouch and a recovery; its boss holds the bell overhead for four frames (0.4 s), the best tell in
   the lab. maker: the whole body lunges and leans; the widest silhouette change between wind-up and strike; no squash. threed: true torso twist
   and the heaviest boss slam, but the hero's big head hides its own wind-up. **No design turns the weapon white in the wind-up**, which the
   fight verdict made the one rule of the fight.
4. **Gear** (`cmp_legendary.png`, `cmp_outfits.png`). paperdoll: the legendary admiral set is the one outfit in the lab that looks designed
   as a whole; the ladder is clear; all of it on a 39 px body in one pose. rig: legendary is good (bicorne, gold blade, rain cloud), mythical is
   noise: pink strokes over the body, the figure is lost. maker: the biggest silhouette changes (cloud hat, lure hood, octopus), stance changes
   with the weapon; mythical keeps the figure readable; the Borrowed Shadow is a blob. threed: at top rarity the shadow and aura are most of
   the picture and the figure is a smudge.
5. **Range** (`cmp_foes.png`, `maker/foes40.png`). paperdoll: charming hand-made enemies, but each body type is 10 to 16 new drawings and the
   serpent needed code; the boss is a 1.9x man with a head swap. rig: a tentacled admiral boss on bone chains proves "any number of bones";
   the hound is weak. maker: 40 enemies on 6 bodies and 2 rigs, fish-men, a six-armed one, giants, three sea beasts, and a phase 2 that changes
   the silhouette (coat off, flail out). threed: bosses have real volume and look heavy; only six enemies, two of them alike.
6. **Cost** (their data, read and counted). paperdoll: a hat is one typed drawing of about 18x12 plus 15 lines; a body type about 90 lines; a
   boss half a day; an AI helper must pixel by hand every time, so quality depends on each helper. rig: a hat is 2 lines plus a 13-row
   sprite; a re-dressed enemy is 1 line; a new body is 4 sprites. maker: an item is 1 line, an enemy is 1 line, phase 2 is 8 fields; the
   author wrote 40 enemy lines blind and fixed 8. The hidden cost: a new hat SHAPE or a new moving part is code inside `rig.js`, which is
   66,000 characters in 358 lines. threed: 1 to 5 lines, but x, y, z typed blind; poses took four tries.
   200 enemies by AI helpers without a drop: only maker has shown anything like it (40 in one go).
7. **Roblox** (their NOTES; nothing tested in Studio by anyone). paperdoll: the cheapest in images (one 256 atlas holds everything today) and
   the only plan with no baking; costs a 150-line Luau port and 25 to 35 labels a figure, five times the hall's limit of 6. rig: plan A needs
   EditableImage (ID-verified owner, a switch per experience, memory limits, one update per frame) and is unbuilt; plan B drops the shared
   outline, shade line and rim light, which are what make its frames look finished. maker: 199 baked images and an exporter that is not
   written; each layer gets its own outline and cast shadows between layers go; enemies are 1 label each, which is right for the fight.
   threed: 177 to 306 images and a MEASURED 9.7% of figure pixels wrong when layers are stacked (worst frame 16.8%). The measurement is the
   most honest thing in the lab; the number is a fail.
8. **Small** (`cmp_small.png`). paperdoll: a real chibi with its own drawings; at 2 screen pixels per art pixel (52 px) hat and weapon read
   in a crowd of 24. rig: has no small figure; the full one at 1 pixel is fine lines and noise. maker: the mini reads by its hat at 39 px but
   its pixels are single screen pixels. threed: 35 px of mush. Nobody states a 6-label small figure. Nobody drew walk, fish, sit or emotes.
9. **Fishing page** (`evidence/sea_rest.png`, `sea_after_click.png`, `sea/lab/creatures/final_truesize_dark.png`). The fish are generated
   forms pixelled into four or five hue-shifted tones with a navy outline. maker is the same technique and so the same family (its outline is
   blacker). threed has the same outline colour and a similar many-toned look. paperdoll and rig are flatter, three tones, more "sprite".
   All four draw the stage at 4 screen pixels per art pixel, as the house rule asks.
10. **Originality.** See section 3. maker's starter hero is the worst case in the lab.

## 3. Originality flags (every figure I would not ship)
- **maker, the starter hero: a straw hat with a red band, an open red vest, blue shorts, sandals, black hair.** That is the lead of the show,
  item for item. It is the default figure of the dressing room and is in every maker sheet. Must go before anything is shown to the owner.
- **maker, enemies in `foes40.png` that follow a known character and not only a role:** Commander's Son (blond bowl cut, pink suit), Beast
  Tamer (white mane with ears), Acrobat Swordsman, Black Cat's Crew, The Hypnotist (top hat and glasses), Six-Arm Swordsman (a pink octopus
  man with six swords), Shark Captain (a saw-nosed shark man with an open shirt), The Blade Man (bald, blades for arms), Invisible Hunter,
  Poison Warden (horned, purple), Jailer Minotaur, Giant Warrior (horned helmet, long beard), String Tyrant Soldier, Sky Raider. The ROLES come
  from the game's own arc data, which mirrors the show; the LOOKS must be redesigned. This is a content fault, not a fault of the system, but an
  AI helper told "make the Arlong Park enemies" will do it again 200 times.
- **All four, the marine grunt:** white uniform, cap, neckerchief (blue in maker, red in paperdoll). Change cut and colour (the fight verdict
  said the same).
- threed's starter (spiky hair, red headband, sleeveless top): a generic martial-arts lead, not one character. Watch it, do not ship it as the
  face of the game.
- paperdoll's and rig's starters, Brasswick in all four, rig's tentacled admiral, maker's leviathan: fine.
- An octopus as a hat, a cloud over a bicorne, a lure hood: original and the best ideas in the lab (they come from the design list).

## 4. THE DECISION

**The base is `maker` (the recipe factory).** Reasons, in order:
1. The owner's sentence is about the future: every enemy, boss and piece of gear. maker is the only design that has shown the scale (40
   enemies, 6 bodies, 2 rigs, 52 items, 8 auras, 5 stances) with one line of data each.
2. Its frames are indexed (material + tone). That makes the fight's white tell, the hit flash, locked-item silhouettes and finishes (gold,
   frozen, ghost) free at bake time, and it is the fishing page's own technique, so the game stays one family.
3. Its Roblox answer for enemies (one baked sheet, one label) fits a duel of 3 to 4 s per enemy and a hall of 24.
4. Its faults are the ones another design has already solved: the face (rig), the small figure and the designed top-end pieces (paperdoll),
   the layer test (threed). Its originality fault is content and is fixed by redrawing data lines.
It does NOT win as it stands: it is last on faces and on originality, and its exporter does not exist.

### Taken from the others, exactly
**From `rig`:**
- The hand-pixelled HEAD and FACE sprites: `RIG.S(...)` heads in `rig/parts.js`, the seven faces and `RIG.FACE_V` (a face is a variant picked
  by the pose key `v:{head:'shout'}`). Re-typed as maker tone stamps (`MAKER.stamp`, letters 0 to 4), one head set per race, plus an XL set for
  bosses. This replaces maker's ellipse head.
- Bone chains for secondary motion: the `chain: {n, seg, curl, amp, per}` spec in `rig/gear.js` (plume, cape, bell chain, tentacles). maker
  gets one generic chain part so a new moving thing is data, not rig code.
- The key-pose format of `RIG.anim` with `d` (hold), `sq` (squash) and `smear`, and the boss's 0.4 s overhead hold. maker's poses gain hold
  and squash.
- The tentacled admiral as the model for "a boss is a rig with more bones".
**From `paperdoll`:**
- The chibi as its own hand-typed drawings: the `chibi` build in `paperdoll/builds.js`, `PD.bust`, drawn at 2 screen pixels per art pixel.
  The hall figure is this, driven by the same item ids, with at most six layers.
- The atlas plan for the SMALL figure only: one ImageLabel per layer cut from one atlas with ImageRectOffset, the anchor list of `pd.js`
  (head, top, handN, handF, ground) for the name tag, rod and sword.
- `catalog.js` as the format of THE GAME'S LIST (design-list number, name, rarity, slot in one table) and the trim rule (rarity hue only on trim).
- The legendary admiral set and the storm hat as the standard of "designed": re-typed as stamps for the hat fronts, badges and blade guards.
**From `threed`:**
- `verify.js`: the layered stack compared with the true one-pass frame, counted in pixels. It becomes the exporter's test.
- The hold-out bake (each piece rendered with the naked body cutting it) and the per-frame order table.
- Its torso twist and its boss slam as pose reference; the front and back split per piece it names as the unbuilt fix.

### What must NOT be merged
- **Two engines.** One pixel pass (maker's). Not rig's compositor beside it, not a 3D renderer feeding it. Sprites from rig come in as data.
- **EditableImage as the plan.** It stays a later experiment. Nothing may depend on it.
- **Two body sizes.** No 39 px slim body beside the 58 px one. One stage body size, one chibi size.
- **Two ways to turn a weapon.** maker's 12 pixel-true directions only; not rig's 22.5 degree turning of drawn sprites.
- **Three outline colours.** One, written below.
- **All four casts.** No figure is carried over without passing the cast rule; the four starter heroes are all dropped for one new one.
- **paperdoll's 25 to 35 labels on the stage figure**, and rig's coloured outline halos round rare items (they read as glitches in `cmp_outfits.png`).
- **threed's layered sheets** (9.7% error) and its blind x, y, z item format.

## 5. ROUND TWO: eight work items, in priority order

| # | Work | Acceptance test (checked from a picture) |
|---|---|---|
| 1 | **Original cast gate and a new starter hero.** Drop the straw-hat figure; redesign the 14 flagged enemies and the marine grunt; write the banned list into the data file. | A sheet of every figure as a black silhouette and in colour: a fresh critic who knows the show names no character. No starter wears a straw hat, an open red vest or blue shorts. |
| 2 | **Hand-made heads, faces and hands** as tone stamps (from rig), per race, with an XL set for bosses. | `cmp_hero` remade with the same two reference sprites: a fresh critic picks OUR starter first in a blind pick of three. At 12x the face shows eye whites, a glint, brows and a mouth in seven expressions; no boss wears hero-size eyes. |
| 3 | **The hero's middle:** hand-made chest, forearm and fist clusters for the five stances; cloth folds on coats. | At 12x no flat patch of one skin tone is larger than 5x5 art pixels on chest or arms; the fist shows fingers or a thumb; coat and vest show a fold line. |
| 4 | **The fight language:** every attack = wind-up held 3 to 5 frames with the WEAPON painted white (the indexed `flash` ramp on the weapon's material only), smear, contact, recover; squash; chains; a tell for each of the 12 list enemies. | A frame strip at 6x of hero, grunt and boss: the weapon is fully white on at least 3 frames in a row (0.3 s) before the smear, and on no other frame. A film strip of a duel shows one enemy beaten in 3 to 4 s. |
| 5 | **The Roblox exporter and one proof in Studio:** sheets, pose tables, a white copy for the tell; one hero stack, one enemy, one boss on a phone. | A Studio screenshot beside the browser frame of the same pose with a difference picture: under 2% of figure pixels differ (threed's method). A table of images recounted from real files: 250 or fewer. At most 12 labels for the hero, 1 for an enemy. |
| 6 | **The small figure:** paperdoll's chibi re-drawn for the new hero, same item ids, six layers at most, poses idle, walk (4), fish, train, sit, wave, cheer. | 24 of them at 52 px on a 1280 stage: a fresh critic points at the one legendary within 3 s and names the hat of five picked at random. A count of labels in the picture: 6 or fewer each. |
| 7 | **The rarity ladder and the 40 list pieces,** with the top end designed, not loud. | The rarity sheet as black silhouettes: every step from Rare up differs in outline. In the mythical outfit at 8x the face and the weapon are fully visible and aura plus effects cover under a quarter of the figure's box. |
| 8 | **Five bosses at 2 to 4 times,** each with a phase 2, including the sand-column queen and the empty coat. | Heights measured on solid pixels: every boss 2.0x the hero or more, at least one 3.0x or more. Phase 1 and 2 of each tell apart as black silhouettes. Each boss face at 8x is an XL stamp. |

Order matters: 1 to 3 decide whether the still picture wins, 4 and 5 decide whether the figure can serve the fight and exist in Roblox at all.
Do not start 7 or 8 before 5 has a picture from Studio.

## 6. THE ART RULES the final builder must fix in writing
1. **Sizes.** Stage figure 58 art pixels tall at 4 screen pixels each (232 px, about a third of the stage). Head with hair 24 px tall and
   22 px wide (2.4 heads). Eyes 3 wide by 4 tall with a white and one glint pixel. Chibi 26 art pixels tall, head 14, at 2 screen pixels each
   (52 px). No other figure sizes. Bosses are built at their own size, never scaled sprites: faces come from the XL stamp set.
2. **One facing:** three-quarter right, light from the top left; a flip mirrors the figure and keeps the light.
3. **Outline.** 1 art pixel, colour #0A1226 (the fishing page's), round the whole silhouette. Inner lines use the material's own line tone,
   never the outline colour. Effects and auras have no outline. In Roblox each baked layer carries its outline; the exporter test (item 5)
   decides whether that is seen.
4. **Shading.** Every material is a fixed ramp of five: line, shadow, base, light, shine. A surface shows three steps (shadow, base, light);
   shine only on metal, glass, eyes and one skin glint. Shadows lean to blue-violet, lights to warm. No dithering on figures, no blending,
   no half-transparent pixels.
5. **Rim light.** One warm pixel on the back (right) edge of the silhouette only, never on inner edges, off on the chibi.
6. **Palette.** One table of named ramps; data names a ramp, never a hex. The seven rarity hues at full strength are not in the clothes
   table. Aura hues sit off the rarity hues (the design list's eight).
7. **How rarity shows,** each step keeping the ones below: Common a plain shape in two tones; Uncommon a trim in a second material; Rare a
   piece that changes the outline; Epic one part that moves by itself; Legendary a looping effect that leaves the body and a shape made
   only for that piece; Mythical a living part; Secret changes the stage (the page's job). The rarity hue appears only on the trim or glow
   of the piece. The test is always the black silhouette.
8. **Never hide the figure.** Face and weapon hand stay visible in every outfit; aura and effects under a quarter of the figure's box.
9. **Where the eye rests is hand-made:** head, face, hands, weapon heads, emblems, teeth are stamps. Generated forms are for limbs, torsos,
   cloth, tails and big bodies only.
10. **The fight tell.** White means "now". Only a weapon (or fist, or jaw) in a wind-up may be pure white; nothing else on a figure is.
11. **The original cast rule.** No figure may match a character of any show or game in two or more of: hat, hair, colours of top and
    bottom, weapon habit, scar or mark. Banned outright: a straw hat on a captain, a straw hat with a red top and blue shorts, green
    hair with three swords, a black suit on a kicking cook, a long nose on a sniper, a saw nose on a shark man. Every new figure goes on the
    silhouette sheet and is looked at by someone who did not make it. Enemy data lines are written from the ROLE and the place, never from
    an arc of the show.

## 7. The ten biggest risks of the chosen base
1. **The face fix does not take.** Stamps do not scale and sit on a generated head; if the head stamp and the body do not read as one drawing,
   the hero keeps losing the still picture. Guard: item 2 is tested before anything else is built.
2. **Image count grows with poses.** 74 poses a stance set times layers; every new stance or attack re-bakes every coat (3 images each).
   199 becomes 290 with 30 items a slot and passes 400 with a sixth stance or the 169 real gear pieces. Guard: freeze the pose list first.
3. **The exporter does not exist and nothing has been in Studio.** Per-layer outlines, lost cast shadows, the 1024 px limit taken from memory.
4. **The white tell and finishes cost sheets.** A tint cannot whiten, so each weapon needs a white copy (about 29 more images); diamond, molten
   and ghost need a sheet per thing.
5. **Auras cannot hug the outline in Roblox.** The best-looking part of the top outfits becomes a flame strip behind the figure.
6. **"Data only" is half true.** A new hat shape or moving part is code in a 66,000-character `rig.js` of 358 lines. Guard: split the file
   and add the generic chain part before content work.
7. **Poses are typed as angles with no editor.** The kicker and agent stances are bland; defeat is a slump. 200 enemies will share five
   attacks unless tells are cheap to write.
8. **Copies come back.** The game's own data is the show's arcs; helpers will draw what the names suggest. Guard: rule 11 and the sheet.
9. **The hall's limit.** The player stack is 12 labels and the hall allows 6; the small figure is a second set of art to keep in step with
   every new item.
10. **The generated look is the look that was called sloppy** (the cat's mouth on the fishing page). At 4x on a phone the lump of the
    torso and the tube limbs may read as cheap beside hand-drawn rivals. Also unmeasured: the pixel pass takes 80 to 170 ms for a boss
    frame, so nothing can be made live on a phone; everything must be baked ahead.

## 8. If the owner disagrees with the base
The second choice is `rig` with maker's recipe tables on top: it has the best faces and tells today and scored 32.5. It loses because its
finished look depends on a whole-figure clean-up pass that Roblox can only run through EditableImage, which nobody has tested, and because
its limbs are generated strokes anyway. `paperdoll` is the safest in Roblox and the best small figure but cannot make 200 enemies without 200
artists. `threed` should stop as a direction; its measurement method and its poses live on.
