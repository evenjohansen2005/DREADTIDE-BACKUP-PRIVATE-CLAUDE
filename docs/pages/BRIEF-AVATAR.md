# BRIEF: THE CHARACTER BUILDER (avatar, enemies, bosses, gear). Owner entry 56: "has to be CRAZY GOOD, cause the avatar builder might be the source for
# how we make every enemy, boss and equipment in the future. Extensive research, TONS of variations, tons of creativity."

Read `/home/user/Ny mappe/docs/pages/BRIEF-COMMON.md` first (pixel rules, method, what failed before). You do not build a page; you explore ONE direction
for the character builder in your own folder `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/shared/lab/<yourname>/` and touch nothing else. Several
helpers explore different directions at the same time; the best one (or a merge) becomes the game's system, so yours must be a real working proof, not a
drawing.

## The game facts
A 2D UI-only pirate game for Roblox, One Piece-INSPIRED: pirates, marines, sea beasts, devil-fruit-like powers, swords, guns, haki-like auras. ORIGINAL
characters only: no copied characters, names, faces or outfits from any show or game. The player has gear slots and rarities (grey common, green uncommon,
blue rare, purple epic, gold legendary, red-pink mythical, white secret). Read (read only): `/home/user/Ny mappe/docs/game/09-gear-dungeons.md`,
`06-combat.md`, `03-story-bosses.md`, `05-skills.md`, `04-rolls.md` and the gear/boss/skill data in `/home/user/Ny mappe/src/ReplicatedStorage/Data/` so
the builder can express what the game really has (weapon kinds, fruits, bosses by arc).
The fishing page shows the house art level: open it (see the common brief), and look at `docs/redesign/v3/fxkit/sea/creatures.js` + `pix.js` (how 49
creatures are made from one maker and turned into pixel art, with finishes like gold/diamond/molten: `PIX.special`, `PIX.wear`). The cat's monster mouth
in `sea/inventory.js` was judged SLOPPY because it was generated from ellipses: whatever you build, the parts the eye rests on (face, hands, weapon, teeth)
must look hand-made.

## What "the builder" must be able to do (prove each with pictures)
1. THE PLAYER: body, skin, hair, face, and gear layers (hat, top/coat, bottom, weapon, off-hand, trinket, a power aura). Changing one piece redraws the
   figure at once. Higher rarity must be visibly cooler by SILHOUETTE and effect, not only colour.
2. EVERY ENEMY AND BOSS FROM THE SAME SYSTEM: the same parts/rig/recipe language must make a marine grunt, a huge brawler, a gunner, a non-human
   sea-beast or fish-man, and a BOSS two to four times the player's size with a second phase. If your system can only make player-shaped people, say so:
   that is a serious limit.
3. ANIMATION from one rig so all gear follows: idle (breathing, cloth sway), attack (anticipation, strike, recover), skill cast, hit, victory, defeated.
   Readable at 8 to 12 fps; snappy key poses, smears allowed.
4. TWO SIZES from one design: a big stage figure (Fight, Gear) and a small chibi or bust (lists, rankings, crew).
5. CHEAP TO EXTEND: adding a new hat or a new enemy must take minutes and little skill, because hundreds will be made later (by AI helpers). Show the
   data for one item and one enemy; count the lines.
6. A ROBLOX ANSWER: say how this ships in Roblox (layered ImageLabels with sprite sheets per layer? baked sheets per outfit? how many images for 5 slots x
   30 items x 6 animations?) and what that costs. A system that needs thousands of uploaded sheets is a bad system; say the number.

## Method
- RESEARCH FIRST (web search with neutral words; never search with this project's name, any person's name or any key): how do pixel games do layered
  paper-doll characters and modular enemies (for example LPC/Universal sprite generators, Stardew-style layered farmer, Terraria armour layers, Dead
  Cells' 3D-to-pixel pipeline, skeletal 2D rigs like Spine/DragonBones used with pixel art, procedural pixel animation, Roblox 2D games with avatars)?
  What do hit anime/gacha/idle RPGs do to make a character feel OWNED and gear feel desirable? Write `RESEARCH.md` (sources with links, what you take).
- Then at least SIX looks/proportions for the hero inside your direction, same starter outfit, side by side, enlarged (`styles.png`). Judge as a hostile
  art director AND as an 11-year-old Roblox player (cool enough to want to dress up? readable at phone size? fits beside the fishing art?). Pick one.
- Build the working proof: a dressing-room page `index.html` (click gear, the figure changes; buttons play each animation; enemies and the boss stand
  beside the player for scale).
- At least 4 items per slot in at least 4 rarities, 4 enemies, 1 boss with phase 2. Every piece judged enlarged, frame by frame; three polish passes.
- Sheets to deliver: `styles.png`, `hero.png` (the picked hero big, front idle + each animation's key poses), `outfits.png` (30 random outfits),
  `rarity.png` (one slot from common to mythical side by side), `foes.png` (enemies + boss with the player for scale), `anim_attack.png` (frame strip
  enlarged), `closeup.png` (face, hands, weapon at 8x).
- `NOTES.md`: the API in ten lines, how to add an item/enemy, the Roblox plan with image counts, what is weak (be blunt), what you would steal from the
  other directions.
Report in under 350 words. Your report will be compared against the other directions by a strict judge who looks at the enlarged sheets.
