> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# The character and its equipment: what the game has, what great games do, and a model for the pixel game (2026-12-14)

Written by a research helper on 2026-12-14 (machine date). Job: the layer between the avatar builder (`docs/pages/BRIEF-AVATAR.md`) and the fight
concepts (`docs/pages/BRIEF-FIGHT.md`): THE CHARACTER (stats and identity), EQUIPMENT (gear as objects of desire) and the GEAR PAGE concept.
Nothing in `src/` was edited. Nothing here is built; it is a design proposal with eight rough concept stills.

**How to repeat this work.** Read, in this order: `docs/game/09-gear-dungeons.md`, `07-power-progression.md`, `06-combat.md`, `05-skills.md`,
`04-rolls.md`, `10-crew.md`, `02-save-data.md`, `19-what-to-change.md`, `docs/game/catalogs/gear.md` and `rollables.md`, then the code named in
section 1. The stills: `python3 docs/redesign/v3/fxkit/pages/gear/lab/concepts/make_concepts.py <path to Jersey25-Regular.ttf>` (PIL only; the art is
drawn on a 320x180 grid and scaled x4). Web research: about 15 searches with neutral words (genre and game names only); every source used is linked
in section 2.

**Labels used.** REAL = the code or data does it today (file named). TEXT ONLY = the game prints it and no code reads it. NEW = my invention; the
server has nothing for it. Numbers in proposals are placeholders (the owner: "Economy isnt being added yet").

**One warning about names.** The current data is full of words that belong to an existing show (Haki, Devil Fruit, Logia in field names, Elbaf,
Seastone, Mantra, Impel, Marineford, and many move names; `19-what-to-change.md` B.10 already flags this). When this document describes TODAY it
uses the data's own words so files can be searched. Everything PROPOSED uses original names only.

---

## 1. WHAT THE GAME HAS TODAY

### 1.1 Every stat

The template is in `src/ReplicatedStorage/Data/DefaultState.lua` (`docs/game/02-save-data.md`). The power formula is
`BuildCalculator.applyBuildBonuses` (`src/ServerScriptService/Server/BuildCalculator.lua:553`), run after almost every action. The fight reads the
result in `src/ServerStorage/CombatResolver.lua` (`initSession` line 247, `processTurn` line 392).

| Stat (field) | Start | What raises it | What the fight does with it | Verdict |
|---|---|---|---|---|
| `Stats.Damage` | 50 | +2 per Physical level, +3 per Armament level, +5 per Conqueror level (flat), then x (1 + the whole damage pile) | every hit = Damage x move % x multipliers (`CombatResolver.lua` about 661 to 751) | the one stat that decides fights |
| `Stats.MaxHP` | 500 | +15 per Physical level, +25 per Conqueror level, then x (1 + the whole health pile) | your life; barriers and heals are % of it | real |
| `Stats.CritChance` + `Stats.CritBonus` | 0 | Armament +0.5 a level, rolled items, upgrades, crew, rebirth shop | chance of x1.75 (cap 65%, `Economy.K.caps`, `Shared/Economy.lua:58`); +15 points while Focused | real. `CritBonus` is described as "from gear" in the save, but nothing writes gear into it |
| `Stats._CritDamageMult` | 1.75 | upgrade Critical Mastery, passive Perfect Cut | size of a crit | real, hidden |
| `Stats.DodgeChance` | 0 | Observation +1 a level (+2 more per level inside the fight), items, upgrades | chance to avoid a hit, minus the ENEMY's anti-dodge, cap 55% | real, but 36 of 55 enemy anti-dodge values cancel all of it (`19-what-to-change.md` B.4) |
| `Stats.AntiDodge` + `AntiDodgeBonus` | 0 | Observation, items, upgrades, rebirth shop, 30 or so gear lines | **nothing** (enemies never dodge; `06-combat.md` 6.10) | DEAD, and sold in four places |
| `Stats.Speed` | 100 | items ("Opening Speed"), upgrade Sprint Practice, rebirth shop | `OpenerWon = Speed >= enemy Speed` decides who acts first in EVERY round, and a faster enemy costs you up to 15 dodge points | real and misnamed: it is far more than an "opening" |
| `Stats.Defense` | 0 | items, upgrades, crew, rebirth shop | damage taken x (1 - def/(def+100)), cap 75% | real |
| `Stats.CombatRegenPct` | 0 | the Doctor (2%) | heal per round | real, one source |
| `Stats.CooldownReduction` | 0 | the Shipwright (1) | cooldowns tick faster | real, one source |
| `Stats._VitalityShield`, `_ConquerorAura`, `Skills._DMGMult`, `Build._FruitPassiveMult` | 0 / 0 / 1 / 1 | tier 3 upgrades; move synergy | start barrier; chance the enemy skips; all move damage; strength of seven passives | real, hidden from the player |
| Haki levels (`Haki.Armament`, `.Observation`, `.Conqueror`) | 0 | training, one track at a time | Armament: +5% damage per 5 levels, and level 15 is a KEY (passes barriers and "elemental bodies"); Observation: dodge, counter at 15; Conqueror: enemy "defense down" at the start, entry stun from 10 | real, and the most "character-like" stat in the game: level 15 opens bosses |

So the player has **seven visible numbers and about six hidden ones**. A child can name two (damage, health).
The planned economy already reduces all of it to two products: `Economy.power(stats)` = EDPS x EHP, "speed is a separate threshold check"
(`Shared/Economy.lua:160-166`). Section 3 builds on exactly that.

### 1.2 How power is computed, and what share gear has

"Everything is additive inside one sum" (`docs/game/07-power-progression.md` 7.1): rolled items, upgrades, crew, gear, rebirths all add percentages
into `dmgBonus` and `hpBonus`, then `Damage = floor(Damage x (1 + dmgBonus))`.
- Upgrades alone can add about +1,100% damage (Combat Manual 160, Battle Hardening 240, Open Waters Mastery 400, Haki Reinforcement 300).
- The four rolled items add up to about +186% each at the very top.
- **The four best gear pieces in the game add about +208% damage** (Hat +52, Armor +58, Boots +36, Accessory +62) into the same pile. The diagnosis
  in `19-what-to-change.md` B.1: upgrades are worth about x36 damage, the whole rolled build about x2.2. Gear is smaller still.
- The planned rework is "power = Build x Training x Legacy" (task 5.2b), and `Economy.K.gearBudget = {1.00, 1.04, 1.08, 1.12, 1.18, 1.25}` by
  rarity already exists (`Shared/Economy.lua:56`): a piece of gear is meant to be worth 0% to 25%. **Any equipment model must live inside that
  budget or say that it breaks it.**

### 1.3 Gear: four slots, 169 pieces

Data: `Pools.Equipment` (`src/ReplicatedStorage/Data/Pools.lua:286` to about 512). Catalog: `docs/game/catalogs/gear.md`.
Equip code: `Actions/ActionEquip.lua` (43 lines). Page: `Client/Pages/PageEquipment.lua` is a 35-line wrapper (it rebuilds when the four equipped
names, the count owned or the filter change); the drawing is `Client/GearView.lua` (205 lines: "LOADOUT", "VAULT", EQUIPPED tags, a ViewportFrame).

| Slot | Pieces | What the names really are | Problem |
|---|---|---|---|
| Hat | 30 | caps, crowns, helms, but also "Shadow Cape", "Ghost Lantern", "Oni Fragment", "Elbaf Stone Shard" | a third of the hats are not hats |
| Armor | 50 | coats, plates, cloaks, a "Banner" | fine |
| Boots | 27 | boots, wraps, sandals, "Phantom Thread", "Fishman Scale" | none above Legendary; two Legendary, one Epic from the shop |
| Accessory | 62 | **32 of 62 are weapons by name** (Reef Blade, Abyssal Trident, Shark Saw Blade, Marine's Jutte, Dragon Emperor's Club), the rest are trinkets, shields, medals, belts, a fishing rod, "Colosseum Dust" | collides with the rolled Weapon; the player can hold a rolled katana and wear a trident |

Rarity: 19 Common, 25 Uncommon, 29 Rare, 39 Epic, 35 Legendary, 22 Mythical, **no Secret gear** (the shop price table has a Secret row nobody can use).
Sources: Dungeon 97, Boss drop 34, "Dungeon drop" 17, Store 14, Fishing 7.

**What a piece does.**
- REAL: `DMGMult` and `HPMult` only. `_applyEquipmentBonuses` (`BuildCalculator.lua:394-415`) reads those two (and the legacy flat fields) and
  nothing else.
- TEXT ONLY: the data rows DO carry `CritBonus`, `AntiDodgeBonus`, `DodgeBonus`, `DefenseBonus`, `SpeedBonus` (for example `Pools.lua:332`
  Gold Mantra `Bonuses={DMGMult=0.28, CritBonus=18}` and line 493), and the page prints "+16% Crit", "+12 Anti-Dodge", "+10% Dodge Resist",
  "stun resist". No code reads them from gear. 99 of 169 pieces (counted by script over `catalogs/gear.md`) promise something that does nothing.
- No passive on any piece: the catalog has `PassiveName` and `PassiveDesc` columns for gear and all 169 are empty. `getActivePassives`
  (`BuildCalculator.lua:103-123`) only looks at Bloodlines, Fruits, Styles and Weapons.
- No level, no duplicates, no selling. "Auto-Salvage" (`ActionDungeon`, `Dungeon.AutoSalvage`) throws the drop away and pays nothing.
- No sets. The names clearly come in families (Phantom Captain's Hat + Coat + Phantom Greaves + Spectral Chains; Marine Cap + Coat + Boots;
  Samurai Plate + Sandals + Forged Blade) but no field joins them.
- "Enchanted" pieces (14 rows, `Pools.lua:316-333` and after): a boss piece's stronger twin, one rarity higher, 2% on any kill of that boss
  (`ActionFight`, `06-combat.md` 6.3). They are separate items; the base piece stays in the list.

**Rarity does not order power.** The numbers climb by DUNGEON, not by rarity: the Common "Giant's Bone Chip" (+18% damage, +28% health) beats the
Epic shop piece "War Boots" (+22% health); the Uncommon "Elbaf Iron Boots" (+22 / +38) beats the Mythical shop "Legend's Crown" (+40 / +20) in
total. So the colour the game teaches as "better" is wrong about a third of the time, and the last dungeon's pool is for an arc that does not exist.

**How gear is earned (all REAL).**
| Source | Rule | File |
|---|---|---|
| Story bosses | each drop-table entry rolled on FIRST clear only; any kill has 2% for the Enchanted twin | `ActionFight`, `StoryArcs.lua` `DropTable` |
| Dungeons | 6 reachable (1 unreachable); milestone floors always drop, normal floors 3% to 10%; rarity weights per dungeon; loot held until the run ends | `ActionDungeon`, `Progression.lua:232-370` |
| Shop | 6 slots from 14 Store pieces, capped by arc, free restock every 300 s, prices 5,000 to 1,200,000 Beli | `ActionShop`, `BuildCalculator.generateShopSlots:810` |
| Fishing | 7 pieces (for example Angler's Trophy 5% from a Treasure Chest) | `BuildCalculator.grantFishCatch:170` |
| Crew missions | 15% to 85% to find a piece from every Dungeon or Story pool | `ActionCrew`, `Crew.lua` |
| Upgrade "Equipment Luck" | costs Beli, **never read** | `Economy._EquipLuck` |

### 1.4 The rolled build: what really makes the character

Data: `Pools.Bloodlines` (line 35), `.Styles` (108), `.Fruits` (170), `.Weapons` (234); 130 items, seven rarities; moves in `Skills.lua` (308).
Page: `PageRerolls.lua` is a wrapper around `RerollsView`; the roll is `Actions/ActionReroll.lua` (`docs/game/04-rolls.md`).

| Part | Count | Gives today | Feeds the fight how | Shown on a figure today |
|---|---|---|---|---|
| Bloodline (the "race") | 29 | stats; a passive on the top 5 | the stat pile; passive always live | no. No art at all |
| Fruit | 42 (8 are "Awakened" twins) | stats, 2 to 5 moves, a passive on Mythical and Secret | moves; passive only while one of its moves is equipped (nobody is told) | 26 of 42 have a fruit render; none on a body |
| Style | 30 | stats, moves, passive at the top | same | no art |
| Weapon | 29 | stats, moves, passive at the top | same | no art |
| Haki (trained, not rolled) | 3 tracks | flat stats, two moves, gates | the Armament 15 key, entry stun, counters | a `HakiUnlock` cinematic exists |
| Title | two exist | `Training.Title` ("Rookie I") and the Bounty title in the header ("Emperor" at 350B) | nothing | text |
| Crew | 10, up to 4 equipped | a % each; three change rules (6th move slot, cooldowns, regen) | passive | five renders |

Facts that matter for the model:
- Moves come from three items (fruit, style, weapon). 3 slots at the start, 6 at most (`05-skills.md`).
- "The whole move system is one loop: put Exposed or Break on the enemy, then press the big hit that asks for it" (`05-skills.md` 5.4).
- Elements exist only in names. "The hit effect on screen is chosen by words in the move's name" (5.7).
- The engine CAN do interesting things, but only for bosses: elemental body (`LogiaResistance`, 8 uses in `StoryArcs.lua`), heal denial, a stolen
  shadow (`ShadowStealPenalty`), gas fields (5), a closing cage (3), an execution timer (2), miss chance (2), phases (11), regeneration (3).
  24 passive types work for the player (`06-combat.md` 6.10 lists them). **This is the parts box for gear powers in section 4.**
- A roll REPLACES the active item and destroys the old one unless stashed; rolls arrive by the dozen a day; nothing records what was ever held.
- Skills page: `PageSkills.lua` (wrapper around `SkillsView`); auto-fight never uses any of the 82 utility moves.
- Training page: `PageTrain.lua` (wrapper around `TrainView`); one track trains at a time; texts on that page promise things the fight does not do.

### 1.5 What is confusing or dead weight (the list to act on)

1. Seven visible stats, six hidden; one of the seven (Anti-Dodge) does nothing.
2. 99 of 169 gear pieces print bonuses that are not read. A player who "builds crit" with gear gets no crit.
3. Rarity colour does not mean stronger for gear.
4. Half the Accessory slot is weapons, next to a rolled Weapon.
5. Gear shows nowhere: not on a figure, not in the fight. It is a list of names and percentages.
6. No reason to keep an old piece, no reason to open the page except "bigger number": nothing to finish (no sets, no log), nothing to do with spare drops.
7. "Auto-Salvage" pays nothing; "Equipment Luck" does nothing; the seventh dungeon and its 17 pieces cannot be reached.
8. Bloodlines are the first thing a new player rolls, and they have no moves, no art and no trait.
9. Passives switch off silently when their item's moves are not equipped.
10. Gear's whole contribution is lost in a pile where upgrades are worth eighteen times more.

---

## 2. WHAT GREAT GAMES DO, and the ten principles we take

### 2.1 What was looked at

**The pixel hit on Roblox the owner wants us to beat** (`docs/research/2026-12-14-anime-pixel-legends-art.md`; pictures `docs/research/apl-art/`,
looked at for this document: `bb-best-gears.jpg`, `bb2-Rerolling-Crests.png`, `pg-cursed-king.jpg`).
- WHAT ITS GEAR AND COLLECTION SCREENS DO WELL. (a) The blacksmith is organised BY MAP: nine maps down the left, each with its own 3x3 grid of
  nine pieces, so gear is a collection per place with a visible end. (b) The frame of every tile is the rarity (grey, purple, gold, red-pink),
  told again in a word under the name. (c) The top piece of each map has a PASSIVE and an ABILITY with a name ("every hit burns", "pillars of
  flame erupt under every enemy"): the best item changes the fight, not only a number. (d) Status words are coloured and underlined inside the
  sentence. (e) "Mythics can't be crafted, they only drop": a clear split between what you work for and what you hope for. (f) Locked maps show a
  gold padlock and the exact stage that opens them. (g) The crest roll prints its odds, its pity counter ("1,921 / 10,000") and an AUTO SKIP row of
  rarity tick-boxes, and says "a skipped reroll keeps the old crest": no accidental loss, no sorting chore. (h) One green button means "do it".
- WHERE IT IS WEAK, and where we win. (a) TINY DETAIL TEXT: the stat rows, the passive text and the gear lines under a hero are 6 to 8 pixels high
  in a 675-pixel screenshot; the hero page has ten stat boxes and three scrolling text panels. A child reads the sprite, the stars and the green
  button. (b) RARITY IS NOT WORN: gear is two small icons under the hero. The hero's sprite never changes when gear changes. A Mythic gauntlet and
  no gauntlet look the same in the fight. (c) NO AVATAR: the player owns units, not a self. Nothing on screen is "me". (d) Stats "roll their own"
  ranges per drop ("ATK 30-50, CRIT 10.6%-18.4%"): that is the stat-soup and re-farm chore of loot games, in 7-pixel text. (e) Every screen is the
  same purple window with gold trim; the blacksmith is not a place. (f) Ten stats per hero.
- So: take the map-by-map collection, the named power on the top piece, printed odds, the auto-skip tick-boxes and the padlock with its reason.
  Beat it on the three things it does not have: the gear is ON you, the page is a place, and nobody has to read a number under 20 px.

**Loot games (the Diablo family).**
- The second loot system of the third game was built on "rarity equals power" and "smart" drops aimed at your class; set bonuses got the best
  powers because sets are hardest to finish ([wiki summary](https://diablo.fandom.com/wiki/Loot_2.0),
  [panel transcript](https://diablo.blizzplanet.com/blog/comments/blizzcon-2013-diablo-iii-gameplay-systems-crusader-panel-transcript/9),
  [analysis](https://www.gamedeveloper.com/design/the-devilish-details-of-a-diablo-3-analysis)). Before it, "an enormous variety of bonuses ...
  the vast majority useless to most classes".
- The fourth game was criticised for confusing, niche, conditional affixes and removed many of them in its loot rework
  ([report](https://Gamespot.com/articles/how-diablo-4-loot-reborn-update-will-make-its-items-and-players-more-powerful-than-ever/1100-6523061/),
  [critique](https://www.wowhead.com/diablo-4/de/news/the-problems-with-itemization-in-diablo-4-336951)); then it "fixed its loot problem, but
  now it has an inventory problem" ([PC Gamer](https://www.pcgamer.com/diablo-4-has-finally-fixed-its-loot-problem-but-now-it-needs-to-fix-its-loot-problem)).
  Players call examining each item "the most tedious part of the game" and ask for auto-salvage by rarity
  ([forum](https://us.forums.blizzard.com/en/d4/t/auto-salvage-auto-sell-based-on-rarity-and-item-level/112914)).
- Players also complain when a legendary FORCES one build ([forum thread](https://us.forums.blizzard.com/en/d3/t/is-diablo-itemization-a-cursed-problem/46907)).
  A competitor's designers answer that plain rares must stay able to carry a build, and its "unique" items are valued for "interactions that you
  could not have otherwise" ([report](https://sportskeeda.com/mmo/unlike-diablo-4-path-exile-2-makes-rares-count-post-unique-world)).
  (These are forum and press sources: opinion, not measurement.)

**Roguelites.** One game gives each weapon's legendary version one fixed special affix
([wiki](https://deadcells.wiki.gg/wiki/Affixes)): a legendary is the same item with ONE memorable rule. Another is praised because items
"completely mutate how projectiles, movement" work, where a rival's boons are "flat, purely numeric" (a player review, quoted in the search
results; opinion). In a sandbox game a full armour set changes how you LOOK when complete: an afterimage, a flame trail, a glow, and mixing pieces
loses the look ([wiki](https://terraria.wiki.gg/wiki/Shadow_Armor), [wiki](https://terraria.wiki.gg/wiki/Set_Bonus)).

**Idle RPGs.** The biggest recent one is described as "an RPG-themed slot machine with near-permanent free entries": a boss drops a lamp, a tap
gives one piece for one of ten slots, and the moment is the EVALUATION: keep or sell
([Deconstructor of Fun](https://deconstructoroffun.com/blog/2024/4/15/the-magic-of-legend-of-mushroom)). Its auto-mode sells everything at or
under a chosen rarity without asking and stops for anything better
([guide](https://theriagames.com/guide/lom-magic-lamp/)). Another idle RPG's sequel cut its gear upgrade system because it "required heavy UI
screen hopping and management, which lowered the incentive to try different characters"
([PocketGamer.biz](https://www.pocketgamer.biz/game-analysis-the-evolution-of-idle-rpg-systems)). A single "power rating" on every piece makes
players "spend most of their time hunting for better gear" ([GameDev.net](https://gamedev.net/blogs/entry/2268447-kill-em-with-charm-luring-players-with-gratification)).

**Enhancement ("+15") systems.** The best-known one let a failed upgrade drop a level or destroy the item; players "bounce back and forth between
stars and ... click a ton of times"; the publisher has since removed the level drop and eased the odds
([2025 notes](https://www.maplesea.com/announcements/view/v244_StarForce/),
[change report](https://orangemushroom.net/2025/03/13/kmst-ver-1-2-185-destiny-weapons-huge-star-force-changes),
[player proposal](https://forums.maplestory.nexon.net/discussion/35046/star-force-rework)). Lesson: failure that takes something away is hated
and is being designed out even where it earned money.

**Gacha presentation.** The genre shares one colour code and stages the reveal as a cue: low rarity cool and quiet, top rarity gold or rainbow
with the longest animation ([essay](https://hostedgg.com/blog/gacha-pull-reveal-color-culture),
[visual-culture study](https://pressbooks.library.torontomu.ca/visualculture-howtosee/chapter/chapter-6/)). A card-reveal guide: few tiers, gold
on top, colour paired with MOTION ([Medium](https://medium.com/n3twork/choreographed-emotion-6-steps-to-a-great-card-reveal-ux-a6e6bb8487dd)).
This matches `docs/DOPAMINE.md` laws 2 and 3.

**Roblox luck games.** The game that started the "RNG" wave is one loop, roll for an aura; rare auras get a cutscene; "the endgame is being able
to flex the rarest and coolest auras" to the server ([overview](https://rowatcher.com/news/sol-s-rng-and-the-luck-based-game-craze-why-players-keep-rolling),
[guide](https://beebom.com/best-sols-rng-auras)). In the biggest pirate fighting game on the platform, race "awakening" is the endgame puzzle and
needs other players ([guide](https://www.alphr.com/blox-fruits-get-race-awakening/)). The aura is the thing you wear; other people seeing it is
the reward.

**Auto-battlers.** Eight base parts, every pair makes a finished item; players need cheat sheets
([PC Gamer](https://www.pcgamer.com/teamfight-tactics-items-guide/)); items are colour-coded by ROLE and icons "stay quite simple" to read small
([UI case study](https://www.behance.net/gallery/133371555/Teamfight-Tactics-UI-Design)). Combining is fun; memorising is the cost.

**MMO cosmetic override.** "Fashion is the true endgame" is a running joke with truth in it; players wear the look they love over the stats they
need ([Mein-MMO](https://mein-mmo.de/en/fashion-in-mmos-how-important-is-a-transmog-system-to-you,504167),
[PC Gamer](https://www.pcgamer.com/games/mmo/question-time-do-you-care-about-fashion-in-mmos-or-do-you-just-chuck-any-old-gear-on-and-call-it-a-day/));
charging heavily for it caused a revolt ([PC Gamer](https://www.pcgamer.com/games/world-of-warcraft/wows-pre-midnight-patch-slams-players-with-massive-fashion-costs-as-the-overhauled-transmog-system-makes-outfitting-your-alts-absurdly-expensive-feels-like-they-hired-a-mobile-game-monetization-consultant/)).

**Research on customising.** In a long study of an online RPG, customising the avatar raised identification with it and the wish to play again
([Turkay and Kinzer](https://cyberpsychology.eu/article/view/4340/3412), [chapter](https://igi-global.com/chapter/the-effects-of-avatar-based-customization-on-player-identification/126061));
whether LOOK or ABILITY choices matter more "remains unknown" ([Rogers and Dunlow](https://sigdoc.acm.org/cdq/testing-the-difference-between-appearance-and-ability-customization/)).
Small studies; consistent direction; thin on retention.

### 2.2 The answers to the three questions

- **What makes a kid want the next item?** They can SEE it before they have it (a silhouette on a wall, on a boss, on another player), it is
  visibly cooler than what they wear by shape and motion, it does one thing they can say in a sentence, and getting it is uncertain but close
  ("2 of 4", "one more floor").
- **What makes a build feel like MINE?** Choices nobody else made the same way (race + fruit + style + look), visible on a figure that is always
  on screen, with at least one item whose rule changes how the fight plays, and the freedom to wear the look they like. Plus witnesses.
- **What do players complain about?** Sorting junk by hand; ten stats in tiny text; conditional bonuses nobody can evaluate; upgrades that can
  fail backwards; a best item that forces one build; paying for power; paying for looks they already earned.

### 2.3 The ten principles we take

1. **WORN, NOT LISTED.** Every equipped thing is on the figure, in the page and in the fight. If a piece cannot be seen on the body it does not
   ship. (The rival's weakest point; our strongest.)
2. **FOUR STATS, EACH ONE A SHAPE.** A kid holds four. Everything else folds into them or goes.
3. **RARITY ADDS A THING, NOT A SHADE.** Each step up adds one named visible feature and one mechanical feature, the same on every piece, so the
   rarity can be read from the silhouette in black and white.
4. **ONE SENTENCE OF POWER ON THE TOP ITEMS.** A Legendary has one rule that changes the fight's show. Never a list of affixes, never random
   stat ranges.
5. **COMPARE WITHOUT READING.** Better or worse is answered by the picture (arrows by size and count, the figure's stance, a scale that tips,
   two of you hitting a post). Numbers exist one tap deeper for those who want them.
6. **THE GAME SORTS, THE PLAYER DECIDES.** Only pieces that are better at something, part of a set, or new to the log are ever shown. The rest
   becomes forge material by itself, with tick-boxes per rarity.
7. **UPGRADES NEVER GO BACKWARDS.** The uncertainty is on the upside only (a master strike gives two notches).
8. **SETS ARE A COLLECTION WITH A LOOK.** A set belongs to a place and its boss; finishing it changes the figure (a glow) and the fight (one trick).
9. **WEAR THE LOOK YOU LIKE.** A look slot over the stat slot, free for anything you have owned. Looks are never sold as power.
10. **EVERY PAGE FEEDS THE FIGURE.** A dungeon, a boss, a fish, a crew mission, a daily: each can end with something that goes on the body.

---

## 3. THE CHARACTER MODEL

### 3.1 Four stats and an aura

Stat icons are SHAPES in bone-cream on a dark wooden token. They carry no colour meaning, because seven colours are reserved for rarity
(`BRIEF-COMMON.md`). "Better" is a cream arrow that points up, bigger and stacked for bigger gains (one, two or three); "worse" is one small dull
arrow down. (The task asked for "greener" arrows; green means Uncommon everywhere, so the proposal uses size and count instead. The owner can
overrule.)

| Stat | Icon | The kid's sentence | Real fields folded in | Seen on the figure | Seen in the fight |
|---|---|---|---|---|---|
| **MIGHT** | a fist | "how hard I hit" | `Stats.Damage`, `Skills._DMGMult`, Armament's damage bonus. This is the EDPS half of `Economy.power` without crit | arms and weapon get heavier-looking by band (wraps, bracers, a thicker blade); the idle swing is slower and wider | size of damage numbers, length of hit-stop, how far the enemy slides |
| **GUTS** | a heart | "how much I can take" | `Stats.MaxHP`, `Stats.Defense`, `_VitalityShield`, `CombatRegenPct`. This is the EHP half of `Economy.power` | chest and shoulders broaden by band; stance gets planted | the length of my health bar; a hit makes me slide less |
| **SPEED** | a boot with two dashes | "who hits first, and I slip hits" | `Stats.Speed` (turn order EVERY round, REAL) and `Stats.DodgeChance` with Observation | lighter idle: bouncing on the toes, scarf and coat tails lifted | I move first; dodges leave an afterimage |
| **CRIT** | a four-point burst | "lucky big hits" | `CritChance` + `CritBonus`, `_CritDamageMult` | a glint that runs along the weapon more often | the crit freeze-frame and a bigger number shape |
| **WILL** (not a number: three rings) | three rings round the feet | "my spirit: it opens bosses" | the three Haki tracks. Shown as three rings that fill, because its job is GATES (Armament 15 passes barriers and elemental bodies), not a sum | a dark sheen on the forearms (first ring), a bright eye (second), a pressure ripple on the ground (third) | the enemy flinches at the start; my hits pass a boss's barrier with a crack |

What goes: Anti-Dodge (dead), Defense and Dodge as separate words (folded), "Opening Speed" as a name, every "resist" text.
What a rework throws away here: the four places that sell Anti-Dodge, the stat names on 99 gear texts and 130 item texts, and the page
strings in `GearView`, `RerollsView` and `TrainView` that print the old names.
One headline number is NOT proposed. A single "power" rating makes players stop looking at anything else (section 2, idle RPGs) and would hide
the one honest choice gear has (hit or health). If the fight page needs one figure for "can I beat this stage", use `Economy.power` there, as a
bar against the enemy's, never on an item.

### 3.2 Identity parts, and how each one shows

| Part | Real data behind it | On the avatar (page and fight) | In the fight's show | New or real |
|---|---|---|---|---|
| **RACE** (today "Bloodline", 29) | `Pools.Bloodlines`; stats; 5 passives | THE BODY: proportions, skin, and one feature per family (fins and webbed hands for the sea-born, small wings for the sky-born, tall and broad for giant-blooded, ears and a tail for the beast-born, a mark on the skin for the old lines). It never hides under gear: hats have a cut for horns and ears | one race beat per fight, drawn from parts the engine has: the sea-born start with a water barrier (`OceanShield` exists), the giant-blooded do not slide when hit, the beast-born win speed ties | body = NEW art. One trait per race = NEW rule (asked for in `19-what-to-change.md` B.3). 4 of the traits already exist as passive types |
| **FRUIT** (42) | `Pools.Fruits`, 129 moves, element in the name only | THE AURA and the eyes: a looping effect behind and around the body in the fruit's element, plus one small body change at Epic and above (embers in the hair, frost on the shoulders) | THE SPECIAL: the fruit's moves take their shape, colour and sound from the element; the Mythical and Secret fruits bend the stage light | aura and move look = NEW art keyed to an `Element` tag that does not exist yet (the owner DECIDED elements on 2026-12-06; not built) |
| **STYLE** (30) | `Pools.Styles`, 109 moves | THE STANCE: the idle pose and the basic attack set. Five stance families cover all 30: brawler (fists up, bouncing), blade (side on, weapon forward), kicker (weight back, one knee up), agent (upright, hands loose), heavy (low and wide) | the basic attack animation and where the weapon is held (shoulder, hip, two hands, teeth for the three-blade style) | NEW: a `Stance` tag per style. Five animation sets, not thirty |
| **WEAPON** (29, rolled, not gear) | `Pools.Weapons`, 67 moves | THE THING IN THE HAND: nine shapes cover all 29 (cutlass, long blade, twin blades, heavy blade, mace or pipe, staff or trident, pistol, cannon, claws or gauntlets). "None" = bare fists with wraps | weapon moves use the weapon's smear and hit shape | NEW: a `Shape` tag per weapon. The rarity ladder of section 4.2 applies to weapons too |
| **WILL** (trained) | `Haki.*`, `Progression.HakiTracks` | the three rings and their body marks (3.1) | the entry flinch, the barrier crack, the counter | marks = NEW art; the rules are REAL |
| **TITLE** | Bounty title in the header; `Training.Title` | a name plate under the figure and the frame of the wanted poster; top titles add a small banner behind the shoulder | the entrance card at the start of a boss fight ("ROOKIE", "WARLORD OF THREE SEAS") | REAL data, NEW display |
| **CREW** (10) | `Crew.lua` | not on the body: up to four small figures behind the captain on the Gear and Fight stage | one assist each (a proposal already in `19` B.9) | out of scope here; noted so the stage leaves room |

The rule that makes it "mine": race is the body, fruit is the light, style is the pose, weapon is the hand, gear is the clothes, title is the
name. Six parts, six different KINDS of visual change, so no two parts fight for the same pixels and any two players differ at a glance.

### 3.3 What the avatar builder must therefore support

Layers, back to front: aura back, back item (banner, cape, tank), body with race feature, boots, legs, coat, belt trinket, head, hat, hand item
(weapon), aura front, ground ring (set glow, Will rings). Five stance sets. One facing (three-quarter right; mirrored for enemies). Hats need a
"cut" variant for horned and eared races or a rule that the race feature draws over the hat.

---

## 4. THE EQUIPMENT MODEL

### 4.1 Slots: keep the real four, and make each one visible

| Slot | Today | Proposal | Why it stays | Where it shows |
|---|---|---|---|---|
| **HAT** | Hat (30) | head pieces only | the face is where the eye rests; the hat is the silhouette | head |
| **COAT** | Armor (50) | coats, vests, plates, cloaks | the biggest area of the body; carries the set colours | torso, shoulders, tails |
| **BOOTS** | Boots (27) | boots, wraps, sandals, greaves | the stance; SPEED lives here | feet and shins |
| **TRINKET** | Accessory (62) | one piece with a `Worn` tag: BELT (buckle, pouch, compass), BACK (banner, shield, harpoon, lantern on a pole), NECK (medal, chain), OFF-HAND (hook, buckler, lantern) | the "weird" slot where build powers live | wherever its tag says |

- **No new slot.** Four gear slots plus four rolled parts is already eight things that change the figure; the rival has two gear slots per hero.
  The avatar brief lists "bottom" and "off-hand" layers: legs stay a part of the coat's set (drawn, not chosen), and the off-hand is one of the
  four places a trinket can sit.
- **The weapon is not gear.** It is the rolled Weapon (REAL). The 32 Accessory rows that are blades, tridents, staffs and the like must be renamed and
  redrawn as trinkets (a trophy fang on the belt, a harpoon on the back). That is content work the rename for names already forces.
- Each slot leans to a stat so the choice "wear for hit or for health" (`ORDER.md`, Gear) is readable: HAT leans CRIT, COAT leans GUTS, BOOTS
  lean SPEED, TRINKET leans MIGHT. A piece has one main stat always and a second from Uncommon up. Never more than two.

### 4.2 The rarity ladder: what each step ADDS

One rule for every slot and for rolled weapons. A piece of a rarity has everything the lower steps have.

| Rarity (colour) | ADDS to the look | ADDS to the rules | The show when it is put on |
|---|---|---|---|
| Common (grey) | the plain shape, two tones | one stat | a cloth snap and a puff of dust |
| Uncommon (green) | a TRIM: a second material (brass studs, stitching, a band) | a second, smaller stat | the trim glints once |
| Rare (blue) | a SILHOUETTE piece: a feather, a spike, a high collar, a spur. The outline changes | the main stat counts for a set (4.3) | a sweep of light along the new outline, the figure turns to show it |
| Epic (purple) | MOTION: something on it moves by itself (a chain swings, a flame in a lantern, a tail of cloth in no wind) | one small always-on PERK from a short fixed list (for example "start each fight with a small barrier") | the moving part wakes up with its own sound |
| Legendary (gold) | a looping EFFECT that leaves the body (embers, drips, sparks, a shadow that lags) and a unique shape made for that piece | a LEGENDARY POWER: one sentence that changes the fight's show (4.4) | time slows, the stage darkens, the piece flies on, the power is shown once on a dummy, the name slams in |
| Mythical (red-pink) | a LIVING part (an eye that looks around, a small creature, a flame mane) and it changes the figure's idle pose | the power gains a second half | the frame cracks, the stage light takes the piece's colour for the whole page |
| Secret (white) | it changes the STAGE: the backdrop reacts wherever the figure stands (the sea goes still, stars come out) | NEW tier for gear: only the awakened form (4.5) of an arc boss's signature piece | the screen goes black, one white line, then everything |

Mechanically the ladder must also be true in numbers: **a higher rarity is never weaker than a lower one from the same sea.** Stat size = the
sea's base (which arc it comes from) x `Economy.K.gearBudget[rarity]` (REAL knob, 1.00 to 1.25) x its notches (4.5). A late Common can still beat
an early Epic in raw stat; the figure tells the truth because the late Common LOOKS plain. The log shows the sea's mark on each piece.

Real data supports: rarity, slot, source, two stats per piece, a budget knob per rarity. NEW: the trim / silhouette / motion / effect rule (art),
perks, powers, Secret gear, the sea-base formula.

### 4.3 Sets: a place, four pieces, a glow

- A set is the four pieces (hat, coat, boots, trinket) of one PLACE: a dungeon, a boss's crew, the shop's marine line, the fishing line. The
  names in the data already fall into these families; a `Set` field is NEW.
- **2 pieces:** a small bonus to the set's stat. **4 pieces:** the set TRICK (one sentence, like a legendary power but shared) and the SET GLOW.
- THE SET GLOW (visible at 4 of 4): the four pieces share one trim colour and one emblem, a ground ring in the set's shape turns under the feet
  (a ring of chain, of waves, of coral), and the idle pose gains one flourish. At 2 of 4 the ring is drawn as a broken half. In the fight the
  ring flares when the trick fires. The ring is the same device as the Will rings, so the builder draws one "ground ring" layer.
- A set is finished in the log: silhouettes of its four pieces under the place's picture, "3 of 4", a prize for the full set, then the set
  again in the next finish, exactly the fishing Log (`sea/logpage.js`).
- Mixing is allowed and is the build choice: a full set's trick, or two sets' small bonuses, or three pieces plus one Legendary with its power.
- Keep it small: about 10 sets at launch (6 dungeons, the shop's marine line, the fishing line, 2 boss crews) = 40 set pieces, plus loose
  Legendaries. That is the 169 shrunk to about 60, in line with `19-what-to-change.md` B.9 ("I would shrink it").

### 4.4 Legendary powers: one sentence that changes the fight's show

Rules: one per Legendary (Mythical adds a second half; a set's trick follows the same rules). Written as a TAG on the item, never an item name in
a rule. Each reuses a part the engine already has, so the first batch needs wiring, not new mechanics. Each must be VISIBLE in the fight.

| Power (the sentence) | Engine part reused (REAL, `06-combat.md`) | What the player sees |
|---|---|---|
| "Every 4th hit is a sure crit." | passive type `ThunderCycle` | a 1-2-3 count of sparks over the weapon, the 4th hit freezes the frame |
| "Start each fight inside a bubble." | `OceanShield` barrier | a water shell that cracks instead of the health bar moving |
| "Burns last one turn longer." | `UndyingFlame` | the enemy's flames re-light when they should go out |
| "The first blow that would finish you leaves you on 1." | `SunGodPassive` survive | the hat is knocked off, the figure stays up, the hat lands back |
| "Below a third of your health: hit harder, slip more." | `SurvivorInstinct` | the coat tears open, the aura doubles |
| "Hits sometimes break the enemy's guard." | `TremorAura` | a crack runs over the enemy's sprite |
| "Heal a little of every hit you land." | `DesertDrain` | red motes fly from the enemy into the trinket |
| "Your bleeds bite half again as hard." | `BleedResonance` | the bleed ticks are drawn bigger and the blade drips |
| "Each tick of fire or bleed makes you hit harder." | `ShadowGrowth` | the shadow under the figure grows through the fight |
| "A third of what hits you bounces back." | the `Reflect` buff | a mirror flash on the coat |
| "You always act first." | `LightningSpeed` | the figure is already mid-swing when the round card clears |
| "Your first move each fight hits twice." | `_MultiHit` | a second, ghost copy of the move a beat later |

These twelve are NEW as gear powers and REAL as engine code paths. `getActivePassives` (`BuildCalculator.lua:103`) would have to read the four
equipped gear names as well as the four build items: a small change, to be made by whoever owns `src/`.
Powers must be ADDITIVE TO PLAY, not required: no power may be the only way past a boss (the "forced build" complaint).

### 4.5 Upgrade, temper, awaken: three verbs, each with a show

| Verb | What it does | Cost | The show | Never |
|---|---|---|---|---|
| **TEMPER** (enhance) | adds a NOTCH, up to 5. Each notch raises the piece's stats one step and draws one mark on the piece itself (a rivet, a stitch, a gem). A fully tempered piece gets a sheen | SCRAP (from pieces the game salvaged for you) and Beli | at the forge: the piece on the anvil, a glowing arc sweeps; tap inside the glow for a MASTER STRIKE (sometimes two notches, or the scrap back). Not tapping still works: one notch, plain. Auto is honest about being weaker | never fails, never drops a level, never breaks the piece |
| **RE-STAMP** (carry over) | moves the notches from an old piece to a new one of the same slot | a little Beli | the notch marks lift off as sparks and land on the new piece | never lose progress by finding something better |
| **AWAKEN** | turns a boss's signature piece into its next rarity: same piece, next step of the ladder (4.2), its power gains its second half | the boss's MARK (drops when you beat that boss again; a pity counter guarantees it) and a full set of notches | the page's movie moment: the piece cracks, the boss's silhouette rises out of it and bows or roars, light pours out, the new shape unfolds | never a separate item to re-farm and re-temper |

Real data supports: "Enchanted <name>" twins exist for 14 boss pieces, one rarity higher, 2% on any kill of that boss (`ActionFight`); the
"ENCHANTED DROP!" toast. NEW: notches, scrap, re-stamp, the mark with pity, awaken as an upgrade of the same piece. What a rework throws away:
the 14 Enchanted rows as items, Auto-Salvage as a bin that pays nothing (it becomes the scrap source), and the save needs notches per owned piece
(today `EquipmentOwned` is a list of names).

### 4.6 Looks: wear what you like

- Each slot has a LOOK over the STATS piece. Any piece ever owned can be a look, free, one tap ("wear the look"). Saved looks hang as small
  wanted posters (concept 6).
- **The truth layer:** set glow, Will rings, the legendary power's effect and the aura always show what is really equipped. Shape and colour of
  the clothes follow the look. So a look can never lie about power in a ranking or a future versus mode.
- Looks are earned by play. If looks are ever sold, they are looks only, labelled so, and never the top two ladder steps of earned pieces.
- NEW entirely. Cost: a second name per slot in the save and a second pass in the figure maker.

### 4.7 How gear is earned, so every page feeds the figure

| Page | Gives (REAL today) | Proposed addition (NEW) |
|---|---|---|
| **Fight / Story** | boss drop tables on first clear; 2% Enchanted on repeats | each arc boss shows his signature piece ON HIS BODY in the fight; beating him the first time gives it (guaranteed, not a hidden roll); repeats give his MARK for awakening |
| **Dungeon** | the bulk: 97 + 17 pieces, milestone floors always drop | each dungeon is one SET; the log shows 0 of 4; milestone floors drop the set's missing piece first (smart drop); spare drops become scrap by themselves |
| **Gear shop** | 14 Store pieces, 6 slots, 5-minute restock | the marine line as a set; one "rare on the shelf" slot per restock with a small chance of something above the arc cap (the surprise) |
| **Fishing** | 7 pieces; Treasure Chest 5% | the fishing set (hat, coat, boots, trinket) from chests by zone; a Legendary trinket from the secret catch of a zone |
| **Crew** | missions find a piece (15% to 85%) | the crew member brings back a piece from the place they were sent, shown carried in on return |
| **Forge (inside Gear)** | nothing | temper, re-stamp, awaken; CRAFT one piece of a set from that place's material when the log is at 3 of 4 (the head-start law: the last piece is makeable) |
| **Training** | nothing for gear | Will rings open the forge's upper notches (Armament tier N allows notch N): a reason to train that shows on the body |
| **Upgrades** | "Equipment Luck" (dead) | make it real: better odds of the missing set piece |
| **Rerolls** | the rolled Weapon | the weapon follows the same rarity ladder and can be tempered at the same forge |
| **Daily / Battle Pass** | rolls | a forge token; a look |
| **Rebirth** | all gear and equipped pieces are kept | keep notches and looks too; show the kept figure in the rebirth scene |

### 4.8 Plain summary: new versus supported, and what a rework throws away

- **The data already supports:** four slots; six rarities with a colour each; two stats per piece; five kinds of source; boss drop tables; a
  stronger twin per boss piece; a per-rarity budget knob in `Economy.lua`; 24 working passive code paths; gear and equipped pieces surviving
  rebirth; names that already group into families by place.
- **NEW inventions (the server has nothing):** the four-stat fold and the Will rings as display; the `Worn` tag; `Set`, set bonuses and the set
  glow; perks; legendary powers ON GEAR; Secret gear; notches, scrap, re-stamp, marks, awaken; looks; smart drops; crafting; race traits;
  `Stance`, `Shape` and `Element` tags; every picture.
- **Thrown away by a rework:** the 169 rows' numbers (they were never tuned: rarity does not order them); the text-only bonus lines on 99 pieces; the
  32 weapon-shaped accessories; the unreachable seventh dungeon's 17 pieces; the 14 Enchanted rows as separate items; the shop's arc-gate table
  as copied into `ShopView`; `GearView`'s strings; and **the simulator's fitted fight model** (`tools/sim/combat.lua` runs the real resolver, so
  it survives, but any fitted expectations about gear's share of power, and the week plan's numbers, must be re-fitted once gear carries a perk
  or a power).

---

## 5. THE CONTENT LIST for the avatar builder

Original names and designs. Rarity in brackets. "Sea" = the real arc it is matched to (the arc's place and role, never the show's characters).

### 5.1 Forty gear pieces

**HATS (10)**
| # | Name | Look in one line | What makes the silhouette special | Visible effect |
|---|---|---|---|---|
| 1 | Tar-Stained Bandana (Common) | a knotted head cloth, faded | two knot tails at the back | none |
| 2 | Deckhand's Straw Brim (Common) | a frayed wide straw hat | a broken brim with one bite out of it | none |
| 3 | Harbour Guard Kepi (Uncommon) | a stiff short cap with a brass anchor badge | flat top, hard peak | the badge glints |
| 4 | Gull-Feather Tricorn (Rare) | a three-corner hat, one huge white feather | the feather doubles the hat's height | the feather sways |
| 5 | Reef Diver's Helm (Rare) | a dented copper diving helmet, round window | a ball head with a hose curling back | a bubble now and then |
| 6 | Lantern-Jaw Hood (Epic) | a deep-sea hood with a lure on a stalk | the stalk arcs forward over the face | the lure swings and lights the face |
| 7 | Bell-Ringer's Crown (Epic) | a harbour bell cut down into a helm | a bell shape with the clapper hanging behind | the clapper swings, a faint ring on hits |
| 8 | Stormcaller's Cocked Hat (Legendary) | a black bicorne with a small cloud above it | the cloud floats a hand above the hat | rain falls from the cloud; lightning on crits |
| 9 | Drowned Admiral's Laurels (Legendary) | a barnacled wreath over a rotted peaked cap | coral branches as antlers | water drips upward |
| 10 | The Kraken's Regard (Mythical) | a living octopus sitting as a hat | eight arms framing the face, two holding the brim | its eye looks at whatever you tap; an arm points at the enemy |

**COATS (10)**
| # | Name | Look | Silhouette | Effect |
|---|---|---|---|---|
| 11 | Sailcloth Vest (Common) | a patched canvas vest | open front, rope belt | none |
| 12 | Barrel-Stave Cuirass (Common) | chest armour made of barrel planks and hoops | round and stiff, like a walking barrel | none |
| 13 | Dockmaster's Peacoat (Uncommon) | a short double-breasted coat | wide lapels, two rows of buttons | buttons glint |
| 14 | Net-Mender's Mantle (Rare) | a shoulder cape of fishing net hung with glass floats | floats stick out like round shoulder pads | floats knock together |
| 15 | Privateer's Long Coat (Rare) | a knee coat with turned-back cuffs | flared tails, high collar | tails lift when SPEED is high |
| 16 | Coral-Grown Plate (Epic) | plate armour with living coral on one shoulder | one side much taller than the other | the coral's polyps open and close |
| 17 | Powder-Monkey Bandolier Coat (Epic) | a coat crossed with fuse cords and small kegs | kegs on the back like a pack | a fuse always burning, never arriving |
| 18 | Tidewoven Greatcoat (Legendary) | a coat whose hem is running water | the hem never ends: it pours and pools | a wet trail on the floor; the pool rises as a shield |
| 19 | Furnace-Heart Harness (Legendary) | an iron chest cage round a glowing coal | a round grate in the chest, pipes over the shoulders | smoke from the pipes; glows brighter at low health |
| 20 | Coat of a Hundred Flags (Mythical) | sewn from the flags of beaten crews | a ragged patchwork with strips streaming behind | a new strip appears for each boss you have beaten |

**BOOTS (10)**
| # | Name | Look | Silhouette | Effect |
|---|---|---|---|---|
| 21 | Rope Sandals (Common) | soles tied on with cord | bare toes | none |
| 22 | Bilge Waders (Common) | floppy tall rubber boots | tops folded down unevenly | none |
| 23 | Marine-Issue Hobnails (Uncommon) | square-toed boots with nails | hard square shape | sparks on a step |
| 24 | Rigging Runners (Rare) | split-toe climbing shoes with hooks at the heel | heel hooks stick out | the idle bounces |
| 25 | Sand-Skimmer Wraps (Rare) | wide woven desert shoes | very wide flat feet | a puff of dust each step |
| 26 | Peg-and-Wheel (Epic) | one boot, one peg leg ending in a small wheel | asymmetric: a wheel instead of a foot | the wheel spins when you dash |
| 27 | Frostbite Crampons (Epic) | iron-toothed boots with ice on them | teeth pointing forward | frosty footprints |
| 28 | Gale Spurs (Legendary) | boots with small wind-vanes for spurs | the vanes turn | a slipstream line behind every move; act-first power |
| 29 | Anchor-Chain Greaves (Legendary) | shin armour wrapped in chain, a small anchor dragging | the anchor trails on the ground behind | the anchor digs in when you are hit: you do not slide |
| 30 | Wake-Walkers (Mythical) | boots that stand on a little wave wherever they are | the figure stands a hand above the floor on water | the wave travels with you and crashes on the enemy when you strike first |

**TRINKETS (10)**
| # | Name | Worn | Look | Silhouette | Effect |
|---|---|---|---|---|---|
| 31 | Lucky Fish Hook (Common) | neck | a bent hook on a string | tiny | none |
| 32 | Dented Spyglass (Common) | belt | a brass tube | sticks out at the hip | none |
| 33 | Cook's Cleaver Charm (Uncommon) | belt | a small cleaver in a loop | a square blade at the hip | glints |
| 34 | Message-Bottle Bandolier (Rare) | back | three corked bottles on a strap | bottle necks over the shoulder | a note flutters in one |
| 35 | Wrecker's Storm Lantern (Rare) | off-hand | a caged lantern held low | a second light source in the hand | lights the figure from below |
| 36 | Parrot of Ill Omen (Epic) | back (shoulder) | a scruffy dark parrot | a bird on the shoulder | squawks before the enemy's big move |
| 37 | Shark-Jaw Pauldron (Epic) | back (shoulder) | a real jaw as a shoulder guard | teeth along the top line | the jaw snaps on a crit |
| 38 | Compass That Points at Fear (Legendary) | belt | a big compass whose needle is a tiny hand | the lid stands open | the needle swings to the enemy; a red thread marks its weak moment |
| 39 | Harpoon of the White Reef (Legendary) | back | a whale-bone harpoon with a coil of line | a long diagonal across the whole back | on your first move it throws itself and returns (hits twice) |
| 40 | The Borrowed Shadow (Mythical) | back | a second, taller shadow tied at the ankles | a dark copy of you standing behind, slightly late | it grows through the fight and strikes with you at the end |

### 5.2 Twelve enemies

| # | Name | Sea (real arc) | Silhouette idea | Attack tell |
|---|---|---|---|---|
| 1 | Harbour Recruit | East Blue Dawn | a thin marine in a cap too big, holding a boat-hook two-handed | lifts the hook straight up and wobbles before chopping down |
| 2 | Tax Sergeant | East Blue Dawn | wide, short, a ledger chained to the belt, a truncheon | slaps the ledger shut (the sound is the cue), then swings |
| 3 | Tent-Pole Tumbler | Clown Harbor | a circus acrobat balancing on a striped pole | the pole bends back like a bow before he vaults |
| 4 | Knife Juggler | Clown Harbor | three knives always in the air above a hunched figure | the juggle stops: three knives hang still for a beat |
| 5 | Butler with Shears | Quiet Shore | very tall and thin, tail-coat, garden shears as long as his arm | opens the shears wide and tilts his head |
| 6 | Galley Bruiser | Sea Restaurant | a cook's apron over huge forearms, a frying pan and a ladle | bangs the pan and ladle together twice, hits on the third |
| 7 | Reef Lancer | Fishman Fortress | a sea-born spearman, crest fin, body low, coral spear | sinks down until only the fin and spear tip show, then lunges |
| 8 | Dune Stalker | Desert Kingdom | wrapped head to foot, two hooked blades, cloth streaming | sand rises round the feet a beat before he vanishes and reappears |
| 9 | Cloud Drummer | Sky Island | small wings, a drum on the back, sticks that spark | the drum skins glow one after another; hits on the last |
| 10 | Yard Rigger | Shipwright City | a shipwright with a saw as tall as himself and a tool belt | drags the saw back along the ground throwing sparks |
| 11 | Stitched Deckhand | Ghost Ship | a sailor sewn from two different sailors, one arm too long | the long arm winds up like a rope being coiled |
| 12 | Cell-Block Warder | Great Prison / Navy HQ | a square-shouldered guard with a ring of keys and a door-shield | slams the shield down (stage shake), then charges behind it |

### 5.3 Five bosses (two to four times the player's size, each with a second phase)

| # | Name | Sea and the real mechanic it carries | Silhouette | Attack tells | Phase 2 |
|---|---|---|---|---|---|
| 1 | **Commodore Brasswick, the Bell of the Harbour** | East Blue Dawn (first boss: must be readable and winnable) | a broad officer with the harbour's bronze bell on a chain round his arm, coat too small for him | swings the bell overhead in a full slow circle before a slam (the bell's shadow shows where); rings it for a wave you can see travel | the bell cracks; he fights with the clapper as a flail: faster, shorter tells |
| 2 | **Tollmaster Mur, Keeper of the Reef Gate** | Fishman Fortress (teaches defence: he grows a shield; real fields `DefenseUp`, `RegenPct`) | a huge sea-born with a portcullis strapped on as a shield and a toll-chest on his back | drops the gate in front of himself (defence up: your hits clang); the chest opens and coins heal him unless you hit it | he tears the gate in half and dual-wields the halves; no more shield, double hits |
| 3 | **The Dry Queen Azaphe** | Desert Kingdom (heal denial, a body of sand: `PlayerHealDenied`, `LogiaResistance`) | a tall figure whose lower half is a column of falling sand, an hourglass in each hand | turns an hourglass over: when it runs out, the big hit lands; your hits pass through her until your Will rings crack the sand | the hourglasses shatter and the whole arena floor becomes sand that drains your heals |
| 4 | **Captain Hollow Jack and the Borrowed Crew** | Ghost Ship (steals part of your power until you earn it back: `ShadowStealPenalty`) | a coat and hat with nothing inside but lantern light, carrying a ship's wheel as a blade | the lantern in his chest dims a beat before he reaches for your shadow; the stolen shadow stands beside him and copies your last move | he climbs inside your shadow: a dark copy of YOUR figure, wearing your gear, fights you |
| 5 | **Warden-General Okonjo Slate, the Last Door** | Great Prison / Navy HQ (a timer you cannot stop, a molten body: `ExecutionTimer`, `LogiaResistance`, phases) | a giant jailer built like a vault door: a round wheel-lock in his chest, a key the size of a mast | the wheel-lock in his chest turns one notch per round (the visible timer); the key glows white from the tip down before a sweep | the vault opens: the inside is a furnace, the floor tiles heat up one by one, and he stops defending |

### 5.4 Eight power auras

Auras must be read by SHAPE and MOTION first, because the seven rarity colours are reserved. The hues below sit off the rarity hues on purpose.

| # | Aura | Matches (real fruit family) | Shape and motion | Colour, away from rarity hues | What it does to the special attack |
|---|---|---|---|---|---|
| 1 | **Emberwake** | the flame fruits | tongues rising in a slow twist, sparks drifting up | deep orange to yellow-white | the attack leaves a burning line on the ground |
| 2 | **Rimeveil** | the ice and snow fruits | flat hexagon plates hanging still, then dropping | pale mint and steel, never plain blue | the enemy freezes mid-pose for the hit-stop |
| 3 | **Stormlash** | the lightning fruit | sharp zigzags that jump between the hat and the weapon | lemon with a black core | the screen flashes one frame black-on-cream |
| 4 | **Dunesong** | the sand fruits | a slow spiral of grains from the feet, an hourglass shape | ochre and brown | the attack erodes the enemy's outline |
| 5 | **Gloomtide** | the shadow and darkness fruits | a second outline that lags behind, dripping down | black with a teal edge | the stage light goes out except round the two fighters |
| 6 | **Cinderheart** | the magma fruit | heavy blobs that rise slowly and fall back, cracks in the ground | black crust with orange cracks | the ground under the enemy splits and stays split |
| 7 | **Quakeglass** | the tremor fruit | still air that cracks like a pane, shards hanging | colourless cracks drawn in cream and dark | the whole frame of the screen cracks and resets |
| 8 | **Kindlewing** | the phoenix fruit | two wing shapes of soft flame that fold and open | turquoise-teal flame, never purple or blue | when you heal, the wings wrap the figure |

---

## 6. THE GEAR PAGE: eight concepts

Stills (1280x720, pixel art on a 4 px grid, stand-in figures, NOT final art):
`docs/redesign/v3/fxkit/pages/gear/lab/concepts/c1_cabin.png` ... `c8_hoist.png`, and one sheet `concepts.png`. Maker: `make_concepts.py` there.
The stand-in pirate is built from rectangles; the avatar builder's figure replaces it. Callout text in the stills is concept labelling, not UI.

Every concept had to show: the avatar big and changing live; two items compared at a glance without numbers; the equip show; the upgrade show;
inventory without chores.

| # | Concept in one sentence | Compare at a glance | Equip show | Upgrade show | Inventory without chores |
|---|---|---|---|---|---|
| 1 | **THE CAPTAIN'S CABIN**: your cabin at the stern, sunset sea through three windows, sea chests that arrived since last time, a mannequin wearing what you wore before | the figure tries the new piece on at once; the mannequin keeps the old kit; four stat tokens show arrows | the lid flies open, light in the rarity colour, the piece arcs onto the figure, the figure strikes a pose | a small stove in the corner | only chests with something better, a set piece or a new log entry appear; the rest "drops to the hold" (scrap) through a trapdoor |
| 2 | **THE MIRROR**: you stand in front of a tall gold-framed mirror and the reflection wears the piece you are thinking about | you versus your reflection: the reflection's stance, size of aura and silhouette change; arrows between you | you step through the mirror and come out wearing it; the old piece is left on the other side | the mirror clouds and the piece is polished in the glass | three hooks beside the mirror hold only the best three per slot |
| 3 | **THE ARMOURY WALL**: a wall with a peg and a dark outline for every piece in the game, the ones you own hanging in colour | a spotlight on a peg, arrows by the figure on a turntable | the piece flies off its peg onto you | none of its own | the wall IS the inventory and the log ("61 of 169 found") |
| 4 | **THE FORGE**: a dark smithy, the piece white-hot on the anvil, a smith with a hammer, you watching | none of its own | none of its own | the page: a glowing arc sweeps, hit inside it for a master strike, a notch lights | none of its own |
| 5 | **TWO OF YOU**: on the practice deck two copies of you, one in the worn kit and one in the new, hit two straw posts at the same moment | no numbers at all: the post that bends further, throws more straw and gets the bigger arrows wins; a tough piece is shown by the post hitting back | the losing copy salutes and fades; the winner walks to the centre | the winner's post gets replaced by a bigger one as you temper (the Training page's ladder of objects) | you only ever see one question at a time: "this, or what you wear?" |
| 6 | **THE WANTED POSTER**: a painter's corner where your wanted poster is redrawn every time your kit changes | the poster's row of skull-stars and its picture change | a flash of powder, the new poster slaps onto the board | none of its own | saved looks are older posters on the wall |
| 7 | **THE QUARTERMASTER'S SCALE**: the ship's store, a big brass balance with the worn piece in one pan and the new in the other, shelves and a restock clock behind | the heavy pan sinks: heavier means better; you can switch what the scale weighs (hit or health) with one tap | you lift it off the low pan | none of its own | the shelves are the shop's six pieces; the scale only asks about one |
| 8 | **THE DECK HOIST**: on deck at dusk a crane lifts a cargo net of new loot out of the hold while the crew watches | arrows over the figure; the crew cheers louder for bigger gains | the net bursts, the piece lands on you, the crew reacts by rarity | none of its own | the hold keeps the rest |

### 6.1 Strict judging

Scored 1 to 5 by three judges: a hostile art director (AD), an 11-year-old Roblox player (KID), a designer who needs 100 hours (LONG); plus how
well it shows the five must-haves (SHOWS, out of 5) and the Roblox cost (COST, 5 = cheap).

| # | Concept | AD | KID | LONG | SHOWS | COST | Sum | The blunt verdict |
|---|---|---|---|---|---|---|---|---|
| 2 | The Mirror | 5 | 4 | 4 | 4 | 4 | **21** | One clear idea nobody has to be taught: "that is me, in it". The compare is the figure itself. Weakness: two big figures cost double draws, and the mirror needs a real reason to be visited when nothing is new (answer: looks and the log live in it) |
| 5 | Two of You | 4 | 5 | 4 | 4 | 4 | **21** | The only concept where a child truly needs no numbers, and it is a tiny fight, which is what this game is. Weakness: it compares one thing at a time and takes two to three seconds each; a hundred times it is a chore unless a tap skips to the result. Shows GUTS less naturally than MIGHT |
| 1 | The Captain's Cabin | 4 | 4 | 4 | 5 | 3 | **20** | The best PLACE and the only one that holds all five must-haves at once; chests arriving are a daily reason to open the page. Weakness: it is the expected answer, and a cabin with chests can slide into a dressed-up list |
| 7 | The Quartermaster's Scale | 3 | 4 | 3 | 3 | 5 | **18** | The scale is an excellent comparing device and it is the Gear SHOP solved. As the whole gear page it is a shop counter: the owner already said of an outfitter "I wouldn't even think to go on that page" |
| 4 | The Forge | 4 | 4 | 3 | 2 | 4 | **17** | The best upgrade show by far and a strong movie moment. It is a room, not the page: it compares nothing and dresses nobody |
| 3 | The Armoury Wall | 3 | 3 | 4 | 3 | 3 | **16** | Great as the collection. As the page it is a grid of tiles on a wall: the rival's blacksmith with nicer wood. 169 pegs cannot be over 20 px each |
| 6 | The Wanted Poster | 4 | 3 | 3 | 2 | 4 | **16** | Charming and very "pirate", and the right home for saved looks and the title. It shows a bust, not the body: boots and stance vanish |
| 8 | The Deck Hoist | 3 | 3 | 2 | 3 | 3 | **14** | A good arrival show (the crew reacting by rarity should be stolen) with no page under it; the mast and crowd fight the figure for the eye |

### 6.2 Which two to build

**BUILD A: "THE CABIN MIRROR"** (concept 2 inside concept 1). The place is the captain's cabin (windows on a moving sea, lanterns, arriving
chests); the centre of the wall is the mirror; the reflection wears whatever is being considered. Chests are the inbox, the hooks by the mirror
are the best three per slot, the trapdoor is the scrap. The forge (4) is the stove corner that opens into its own shot for temper and awaken.
The wall (3) is the log pop-up (`logpage.js`). Posters (6) are the saved looks. The scale (7) goes to the shop.
The movie moment, named before building: *you tap the mirror, the glass ripples, you step THROUGH it and the cabin flips left to right; you are
now the one wearing it, the old kit stands in the glass for one beat, salutes and fades.*

**BUILD B: "TWO OF YOU"** (concept 5), as a playable slice. It is the riskiest and the most original, it needs the fight's figure and hit
language anyway, and it answers the hardest must-have (compare without reading) better than anything else. If it holds up in play it becomes the
compare step INSIDE build A (the reflection steps out and both hit the post); if it does not, A stands alone.

Why the others lost as the page: 7 is a shop, 4 is a room, 3 is a grid, 6 hides the body, 8 is one animation.

---

## 7. WHAT TO BE WARY OF

| # | Risk | Guard |
|---|---|---|
| 1 | **Stat soup**: seven stats come back one "+4% something" at a time | Four stats and the Will rings, by rule. A piece has at most two stats. No conditional lines. Anything else must be a perk or power with one sentence, or it is cut |
| 2 | **Kids do not read** | Every state must be understood with the text hidden: test each page with all labels blanked. No text under 20 px; power sentences at 28 px, at most twelve words |
| 3 | **Pay-to-win** | Nothing with a stat, perk or power is sold for Robux. Sold things are looks, labelled as looks, and never the top two ladder steps. The existing rule against paid random items is kept (`04-rolls.md` 4.4) |
| 4 | **Inventory chores** | The game sorts: only better, set or new pieces surface. Auto-scrap by rarity tick-boxes (the rival's "auto skip" row). No bag grid on the main page. Measure: taps from "piece dropped" to "wearing it" must be 2 or fewer |
| 5 | **Power creep**: every new sea makes the last sea's gear worthless | Notches move to the new piece (re-stamp); looks keep old favourites visible; powers and set tricks are not scaled by sea, only stats are |
| 6 | **Roblox image counts**: 4 slots x 60 pieces x 6 animations as sheets is thousands of uploads | The figure is layered ImageLabels on one rig; a piece is one small sheet of its own frames (a hat needs 2 or 3 frames, not 6 animations: it rides the head bone). Budget to prove in the builder: under 400 images for all gear. If a design needs a sheet per outfit, it is the wrong design |
| 7 | **Gear that is a colour swap** | The ladder is checked in black and white: a rarity sheet with colour removed must still be orderable by silhouette and motion. About 10 base shapes per slot is fine for Common to Rare; Epic and above get their own drawn feature |
| 8 | **The fight does not show gear** | A fight concept is not accepted unless the equipped figure is the one fighting and each legendary power has a visible beat. Add this line to the fight judge's table |
| 9 | **Balance against the simulator's fitted model** | Gear stays inside `Economy.K.gearBudget` until the 5.2b power rework lands. Every power is first run through `tools/sim/combat.lua` on three stages (early, middle, late) and listed with its measured gain. Say plainly that the week plan's fits are void once powers exist |
| 10 | **A power that forces one build** | No boss may require a gear power. Each power is "more of something every build does" or opens one new line of play; none is worth more than a set trick |
| 11 | **Rarity colours stolen by effects** (fire is orange, ice is blue, heal is green) | Element hues are moved off the seven rarity hues (section 5.4) and effects are designed shape-first. A reviewer checks every new effect against the seven swatches |
| 12 | **The compare takes too long the hundredth time** | Any show longer than one second can be skipped by a second tap; "equip the best" is one button and is honest about what it ignores (set tricks) |
| 13 | **Looks hide the truth** | The truth layer (4.6): glow, rings, power effects and aura always follow the real gear |
| 14 | **Upgrade gambling** | Temper never fails. The only variance is upside. No "protect" item is ever sold |
| 15 | **Too many verbs** (temper, re-stamp, awaken, craft, look) | Unlock one at a time by story progress; the forge shows only the verbs the player has. Launch can ship with temper and looks only |
| 16 | **Sets kill choice**: full set always best | The trick must be good, not best: three set pieces plus one Legendary must be a real alternative in the simulator |
| 17 | **The race feature fights the hat** (horns, ears, fins under a hat) | Decide the layer rule in the builder now: the race feature draws over the hat, and every hat is tested on all five race families |
| 18 | **Names and designs from the existing show leak in** | The proposals here use original names; the data's borrowed words (section header warning) are listed for renaming. Every new name is searched before use. Bosses are new people who carry the arc's MECHANIC, not the show's character |
| 19 | **The page becomes a dashboard again** | Chrome at most 18% at rest, measured. The cabin is a scene first; stat tokens appear only while something is being compared |
| 20 | **Promises the server cannot keep** (the old game's disease: 99 pieces with text-only bonuses) | A piece's sentence is generated from the same tag the fight reads. No hand-written effect text. A check script lists any tag with no reader |
| 21 | **Smart drops remove surprise** | Smart applies to milestone floors and the craftable last piece only; ordinary drops stay random, and one slot per shop restock can roll above the arc cap |
| 22 | **Dopamine goes flat**: a new hat every few minutes stops meaning anything | The equip show follows the ladder strictly: Common is a half-second snap, Legendary stops time. Top-step shows are rare by design |
| 23 | **Phone size**: the figure and four slots must read on a small screen | The figure is at least 40% of the stage height on the Gear page; slot targets at least 88 px; tested at 640x360 |
| 24 | **Scope**: "I'm not saying generate 100 models for equipment" (the owner) | About 60 pieces at launch from a piece maker (10 base shapes a slot + drawn features for the top), not 169 |
| 25 | **Save migration** | Notches, looks and sets change `Inventory.EquipmentOwned` from a list of names to records. That is a data change with a wipe or a migration; the owner must know before it is built |
| 26 | **Rebirth feels worse if gear is the main power** | Gear, notches and looks are kept through rebirth (gear already is, `07` 7.7); say so on the rebirth page |

---

## 8. What I did not do, and what is weak

- No page was built; the stills are rough and the stand-in figure is made of rectangles. The concepts are judged from stills, not from play.
- I did not open `GearView.lua` beyond its strings, nor the demo page `project/Gear2.dc.html`; `ORDER.md` describes its third version.
- `CombatResolver.lua` was checked against `docs/game/06-combat.md` at the lines cited, not re-read line by line; the 24 passive types are taken
  from that chapter.
- The web sources are press, wikis, forums and two small academic studies. Nothing here is a measured retention result. Quotes from forums are
  opinion.
- The counts "99 pieces with text-only bonuses" and "32 weapon-shaped accessories" come from a word match over `catalogs/gear.md`
  (Crit, Dodge, Defense, Speed, resist; Blade, Edge, Trident, Staff and so on): close, not exact.
- The twelve gear powers are not simulated. Their sizes are unknown.
- The number of images the layered figure really needs in Roblox is the avatar builder's to prove; my budget (under 400) is a target, not a result.
