# Brainstorm 42: THE WHOLE GAME, planned (v0) (Opus 5.5, 2026-12-15 16:53 UTC (machine time of the first write; last change 17:04), entries 136-138)
A PLAN, not a build. Asked for in entry 136: "plan out all the equipment, drops, every other page / sub-page and button that we want to have in the future, begin planning economy (not creating ...), planning monetization a bit more". Every line with an entry number is HIS; everything else is MINE (a proposal to argue with). Numbers in here are placeholders: real numbers come from simulators later ("thats for the LONG distant future before we release", 136).
Inputs: his entries 13, 33, 55, 59, 68, 74, 79, 90, 94, 102, 105, 108, 111, 113, 114, 124, 136; brainstorms 40 (sketches) and 41 (when you fire); core-loop research 1-11; the SHELF (swarm m3 hero looks, m4 36 weapons with clips, m6 rewards, s1-s6 skill lanes, gear/lab concepts, the avatar maker). Two helper files arriving: the full catalogue of what exists, and item-uniqueness research; this plan will be checked against both.

## 0. The spine (his words, brainstorm 40)
An endless wave fight with a record ("wave x, best 21, boss in ...", 108), modes ("swap from infinite, storymode, or other cool shit in the future that we add", 108), runs that end in a YOU LOST screen with "everything you got in the run" (111), auto with his hands on the ultimates (89). Around it: a hero you customise and EQUIP (55, 108), a ROLL page (105), fishing (111), a hall of players (59), Sea King raids (79), server luck (13).
The long chase (my lean from brainstorm 40): THE BUILD (cards and EQUIPMENT), with one server layer (raids, server luck) and code variants on everything.

## 1. EQUIPMENT
### 1.1 Slots (already in the avatar maker: people.js line 24, `gear = { hat, coat (or top), boots, trinket, weapon, aura }`)
Base clothes stay free in CUSTOMIZE ("the clothes (reminder of EQUIPMENT / gear that is coming later that is not the same as base clothes)", 108). Equipment sits on top and changes the figure on every page ("THE AVATAR MIGHT UPDATE ACCORDINGLY TO WHAT WE HAVE EQUIPPED", 55).
| slot | what it gives (MINE) | what it changes on screen |
|---|---|---|
| WEAPON | damage; DECIDES THE WEAPON CARD's clip; carries a signature rare death | the hero's weapon in every pose (m4's pixel rasteriser already draws a weapon in any pose), the WEAPON card picture, its cut-in |
| HAT | HP or crit | the silhouette's top: the most readable slot at 116 px |
| COAT | defence, crew protection | the body colour mass |
| BOOTS | speed (dash, dodge chance) | small; dash dust colour |
| TRINKET | luck: drops, rare deaths, card charge | a glint on the belt; the trinket's own tiny effect on kills |
| AURA | cosmetic first (a small luck at most) | a glow around the hero; the most visible show-off; the easiest to SELL |

### 1.2 The anatomy of one item: eight layers that make every copy different ("a chance to differ from other peoples stuff", 136)
1. BASE ITEM: the drawing (e.g. a weapon from m4's 36). Rare art, many uses.
2. RARITY: Common, Uncommon, Rare, Epic, Legendary, Mythic, and SECRET (one per sea, absurd). For weapons, m4's own rule: "rarity = how much the weapon is allowed to change" (common changes the enemy's REACTION, rare adds one mechanical trick, epic and up change more; full rule in the m4 NOTES).
3. QUALITY ROLL (MINE): every copy rolls 0.0-100.0 at drop. It sets its stats inside the item's range and a GRADE letter: D, C, B, A, S, SS, and X at 99.9+ (the reference game shows grades D-S and an X at ~0.001%, core-loop 1). The roll is luck only.
4. SERIAL NUMBER: "#312 sword in the world" (68): the order in which that item was found across all servers. Low serials = the first finders. Never changes.
5. RANK NUMBER: "#3158 best sword in the game" (136): where this copy's quality stands among ALL copies of that item, live. Two numbers, two meanings (find order vs best). My lean: show the SERIAL always; show the RANK when it is in the top 10,000, with a gold crown for the top 100 and a name in the hall for #1.
6. INSERTS ("inserts", 136): 0-3 sockets rolled at drop (3 is rare). Inserts are gems; my proposal: PEARLS AND GEMS COME FROM FISHING, so fishing feeds the fight through the equipment (his wish to link them, 79). An insert adds a small stat and TINTS the weapon's clip and trail (a ruby insert makes the slash red).
7. UPGRADE LEVEL ("upgrades", 136): +0 to +15 with gold and scrap. Never fails, never destroys (the research helper is checking Roblox's rules and what players hated). +5, +10, +15 each add a visible stage (glow, then sparks, then a new outline).
8. FINISH / MUTATION: code variants on the same drawing (shiny, golden, storm, cursed, abyss, festive; swarm m3_finish.js exists): one drawing chased five times (core-loop 9). Weather can raise a finish's chance for the whole server ("weather events ... STARLIT can give STARLIT, bloodmoon, festive", 32).
Plus MASTERY (his "if it can get EVEN an upgrade", 74, about the animations): kills with the weapon card evolve its clip in 3 steps (brainstorm 18). And an ENGRAVING: the finder's name stays on the item if it is ever traded.

### 1.3 The "#3158 best sword" screen (MINE; to be mocked up)
On the item card: the drawing big, rarity band, "SERIAL #312", "RANK #3,158 of 41,220", grade letter with its roll ("S 97.4"), sockets, +level, finish name, mastery stars, the finder's name. A tap plays the WEAPON clip and its signature death on a dummy. Others see it when they tap your hero in the hall (59) or in the run summary.
OPEN QUESTION for him: should the RANK count only luck (quality) or also upgrades and inserts (money and time)? My lean: two boards: "best roll" (luck only, cannot be bought) and "strongest" (everything).

### 1.4 Weapons tied to skill clips and rare deaths (136: "some of the equipment WEAPONS can be tied to some of the animation skills / rare deaths, instead of putting like FULLY random special deaths, however we do need some regular cool deaths even at the start")
- REGULAR COOL DEATHS for everyone from the first minute: a pool of 6-8 general deaths any hit can cause (knocked overboard with a splash, spun into the rail, flattened, flung off screen, a barrel crash, a comic one about 1 in 50). The 8 rare deaths already built in slice2/deaths.js are the start of this pool.
- SIGNATURE DEATHS per weapon FAMILY (MINE): blades cut through (the two halves slide), anchors and chains yank the enemy overboard, guns blow him back into the sea, polearms pin and flip him, heavy weapons (mainmast, flails) flatten him into the deck, strange weapons (frameblade, lodestone) do something only they can (frozen, magnetised, turned to coins). The chance rises with rarity and mastery (placeholder: rare 3%, epic 6%, legendary 10%, mythic 15% of kills by the weapon card).
- MYTHIC and SECRET weapons: a unique death AND a unique cut-in, never shared with another item. That is what makes them worth chasing and showing.
- The WEAPON card plays the equipped weapon's clip (m4 already has a clip per weapon: items_a..d.js), so a new weapon is visibly a new move. STYLE, FRUIT and ULTIMATE stay with the ROLL page (§ 3).

## 2. DROPS
| source | what can drop | how often (placeholder) | the moment it is seen |
|---|---|---|---|
| ordinary kills | gold, scrap, common/uncommon gear, card charge | gold on every kill, gear rare | a small item sparkle flies to the bag |
| elites (glowing) | rare+ gear, inserts | 1 in 10 elites | the elite bursts gold, the item spins once in the lane |
| the boss of a sea | a CHEST: gear epic+, gems | every boss | the chest after the boss (today 2.6 s on the live page) becomes the reveal |
| a SECRET boss inside any wave (the reference: 0.5% per wave) | the sea's SECRET item | ~1 in 200 waves | the screen darkens, a name plate, a fight; the server is told |
| Sea King raid (79) | raid-only weapons and auras | raid clock + rare summon | the whole server's chest; the summoner's name |
| fishing (approved page) | pearls and gems for INSERTS, rare crates, the Sea King summon chance (79) | per catch | fishing's own reveal (frozen page; only its drops are wired) |
| ROLL page (105) | STYLE, FRUIT, ULTIMATE skills (and maybe weapon banners) | per roll | the roll ceremony |
| daily chest, codes, events | gems, keys, limited finishes | daily / timed | a pop-up on HOME |
Rules (MINE): every rare drop has PITY (a visible counter, core-loop 9); the pool is never gated by progress (his roll rule: "The pool should NOT grow with bosses beaten, that takes the part of rolls where you could get ANYTHING removed", 8 Dec); a full bag never deletes anything (overflow waits in a "dock" box); everything found in a run is listed on the YOU LOST screen (111).

## 3. EVERY PAGE, SUB-PAGE AND BUTTON (EXISTS = built; HIS = asked by him with entry; MINE = proposed)
### The dock (bottom bar; live today: HOME, FIGHT, FISHING, REROLLS, TRAIN, MORE)
Proposed final dock (MINE): HOME, FIGHT, GEAR, ROLL, FISHING, MORE. TRAIN goes (an old-game page; levels come from fighting); REROLLS is renamed ROLL (105).
### FIGHT (EXISTS, the core)
- Top-left LEVEL CHIP -> CUSTOMIZE pop-up: hair, clothes, skin tone, eyes, face shape (HIS, 108/109).
- PAUSE, AUTO/MANUAL, 1x/2x, SETTINGS, coins (EXISTS).
- WAVE PLATE (wave, best, boss in) -> MODES: ENDLESS (EXISTS as the default), STORY (HIS, 108), HORDE ("I can see HORDE being its own gamemode, with TONS of tiny ones", 102), BOSS RUSH (MINE), SEA KING RAID (HIS idea, 79), DUELS ("Fully autonomous", 90), more later.
- GOAL plate, DMG/S (EXISTS). FRIEND BOOST chip (HIS, 108: "like a 10% friend boost"). SEA KING timer (MINE, from 79). RARE-FIND feed (MINE: "X found an S-grade Stormcaller").
- Four cards WEAPON / STYLE / FRUIT / ULTIMATE (EXISTS); the WEAPON card follows the equipped weapon (§ 1.4).
- Crew plates, captain bar (EXISTS).
- Sub-screens: BOSS CHEST reveal (EXISTS, to grow into the drop reveal); YOU LOST / YOU DIED run summary with a countdown on auto and "hop back in" on manual (HIS, 111; lane J art built); SEA CHANGE sail (EXISTS, 123).
### GEAR (HIS: "EQUIPMENT / gear that is coming later", 108)
- The hero big in his equipment (concepts exist: gear/lab c1 cabin, c2 mirror, c5 two-you ...), six slots around him.
- BAG (inventory): filters by slot, rarity, new; sort by rank.
- ITEM CARD (§ 1.3): equip, upgrade, insert, compare, lock, salvage (to scrap), PLAY CLIP (weapons).
- FORGE: upgrade (+), inserts (put in / swap), reforge (reroll quality; a token), finishes.
- INDEX: every item, silhouettes for unfound, the best roll ever found of each ("world record: X 99.97 by ...").
- LOADOUTS: 2-3 saved sets (a pass sells more).
### ROLL (HIS, 105: "Way more in-depth, and dopamine like rolling")
- Rolls STYLE, FRUIT and ULTIMATE skills (my lean; weapons come from drops so each pull has its own home). Pity counter, odds sheet (Roblox rule), x1/x10, auto-roll, a featured banner on a clock.
### FISHING (EXISTS, approved, frozen): only its DROPS change (pearls/gems for inserts, the Sea King chance).
### HOME (HIS, 59: "a hall of all the players")
- The hall: players walk, tap a card -> profile: level, best wave, best items with serial and rank, rarest find (59 asked for "progress, best/Rarest fish, level").
- DAILY chest pop-up; the server strip (who is online, server luck active, next Sea King).
### MORE (a drawer)
- LEADERBOARDS: best wave, strongest, best rolls per item, and the F2P board ("a F2P page so you can see players who've never spent robux and how far they are", 13).
- EVENTS (pre-built, rotating; no planned updates, 74), CODES (inside SETTINGS, 114), FRIENDS/INVITE (feeds the friend boost), ACHIEVEMENTS (MINE), MAIL (trade arrivals, later), TRADE (68, "WAY in the future").
### SHOP (Robux) as a drawer and as offers in context (§ 5), never a page you must visit.
### SETTINGS pop-up (HIS, 114): music and effects volume, codes; plus effects level and "hide other players' auras" (MINE).

## 4. ECONOMY STRUCTURE (no numbers yet)
- Currencies (MINE, kept to two plus materials, the audit warned of ten): GOLD (soft: from everything; spent on upgrades, crew, small things), GEMS (hard: earned slowly in play and bought with Robux; spent on rolls, reforges, slots, cosmetics). Materials: SCRAP (from salvaging gear; upgrades), PEARLS (from fishing; inserts), KEYS (events, Sea King chests).
- Progression axes: account LEVEL (exists), gear power, skills (rolls), mastery, crew, BEST WAVE.
- Offline pay from the best wave (the reference: "IDLE: 576 gems/hour from your best infinite wave"), capped and shown; online pays more (core-loop 1, 10).
- Sinks that never empty: quality rerolls, upgrades to +15, inserts, finishes, mastery.
- Loss (HIS: "losing later one", 94; a run ends in YOU LOST, 111): a run ending never destroys gear; the run's loot is kept (my lean, his call).
- SIMULATORS to build later (MINE, for "the LONG distant future"): a run simulator (wave reached per power), a drop simulator (items per hour per source, pity), an economy simulator (gold/gems in and out per day per player type: AFK 17-year-old on PC (his player, 13), active, spender).

## 5. MONETIZATION ("NO WE NEED TO MAKE TONS OF ROBUX", 136; "We sell re-rolls, we sell everything basically", 13)
Each product at the moment that makes someone want it (core-loop 9):
| product | the moment | where |
|---|---|---|
| SERVER LUCK ("its SERVER LUCK, someone else buys it for you basically", 13) | a raid or a weather starts | the server strip; the buyer's name in the sky |
| WEATHER for the server ("Robux / monetization to buy weather", 33) | the finish you want needs a weather | the fight sky |
| SEA KING HORN (MINE): summon the next raid now | the raid timer is long | the raid timer |
| GEMS packs, STARTER pack (once, after the first goal) | a roll or reforge you cannot afford | ROLL, FORGE |
| REFORGE tokens (reroll quality) | an item with a bad roll | ITEM CARD |
| LUCK potions (personal, shown in numbers) | a near miss, a secret boss in the feed | fight, ROLL |
| PASSES: VIP, 2x speed, auto+ (better auto; base auto free? see below), bigger bag, extra loadouts, instant roll, auto-fish with the shimmer ("a like a rainbow shimmer or something on the auto fish button to make em want to buy it perhaps", 33) | after the 50th repeat; bag full | their own pages |
| COSMETICS: auras, finishes, name colours, card frames | someone else's shiny in the hall | GEAR, HOME |
| GIFT versions of everything | a friend in the server | every offer |
| PRIVATE SERVER | raids with friends, keeping your server luck | MORE |
Rules: odds and luck effects shown as numbers before buying (Roblox rule, core-loop 9); no fake timers; no failure that destroys a paid item; a skip of COMMON animations is free and the mythic cut-in is never skippable (the reference's most-hated item was a paid skip, core-loop 1). Prices: start low, "after game is released we drag up prices after seeing analytics" (13). The F2P board (13) is his ethics answer.

## 6. ROADMAP (MINE, in order; each step one round he can see)
1. Finish the fight page against the finish line (HANDOVER 5 item 10): wiring round (new enemies, rare deaths, arrivals), the ultimate showpiece, the open window made usable and visible (brainstorm 41).
2. EQUIPMENT ON THE FIGHT PAGE: the equipped weapon draws on the hero and changes the WEAPON card's clip; the regular death pool + 3 weapon-family signature deaths; drops sparkle to the bag; the boss chest reveals an item card.
3. The ITEM CARD and BAG (mock first): serial, rank, grade, inserts, +level.
4. The GEAR page (from the 8 concepts) and FORGE.
5. The ROLL page (STYLE, FRUIT, ULTIMATE).
6. HOME hall (avatar + equipment done by then) and leaderboards with the F2P board.
7. Modes: STORY, HORDE, BOSS RUSH; Sea King raids; duels.
8. Economy numbers with simulators; shop; then the port (113: later, on his word).

## 7. QUESTIONS ONLY HE CAN ANSWER (with my lean)
1. RANK by luck only, or by everything? (lean: two boards)
2. Does ROLL give skills only, with weapons from drops only? (lean: yes)
3. TRAIN leaves the dock; GEAR takes its place? (lean: yes)
4. Inserts from fishing (pearls, gems)? (lean: yes, it wires fishing into the fight)
5. Base AUTO free and a better auto sold, or auto itself sold? (his 33 wanted auto-fish sold; lean: base auto free in fights, extras sold)
6. Does a lost run keep its loot? (lean: yes)
7. Two currencies (gold, gems) plus materials? (lean: yes)
8. Trading: later, with his progress limit (68)? (lean: yes, last)

## 8. WHAT I AM AFRAID OF
- The plan is big; the fight page is not finished. Order matters: equipment on the fight page first (step 2), because that is where it is SEEN.
- Eight layers per item can become a stats page ("too much text" was a rejection, 70). Every layer must show on the picture (glow, tint, crown, number), not only in a list.
- Serial and rank need a server that counts across all players: that is a port-day question (no Roblox talk now, 113); the web mockups can fake it.
- Drawing count: 36 weapons exist; six slots x 7 rarities x seas is far more. The variant layers in code (finish, inserts tint, upgrade glow) are how the count stays reachable; the art cost per new base item must be named before a plan promises it.

## 9. CHECKED AGAINST THE RESEARCH (16:56 UTC; research/2026-12-15-item-uniqueness-and-equipment-money.md, helper output read and checked by me)
- No game shows an official live rank of one item copy in its own UI; CS2 players built it outside the game (float databases, "Top 100 Lowest Float"). His "#3158 best" idea is unusual: a chance to stand out, no template to copy.
- RANK, made concrete: (a) an ESTIMATE from maths: rank ~ copies dropped x chance of rolling better (one counter per item); shown as "Top 0.3%" (stable) plus "#3,158 today" (it worsens as copies drop: "was #3,158, now #4,020" can feel like loss, so the percentile leads); (b) an exact top-100 list. Serials on EPIC and above only (numbering commons is millions of writes for no meaning).
- My open question 1 answered by the research's proposal: a copy rerolled with PAID tokens is marked "REFORGED" and leaves the main rank (its own board); the main rank is luck only. My lean stays: two boards.
- Upgrades: never fail backwards; a paid attempt must always give progress (Roblox's rules: no outcome where the user "simply" loses their payment; paid upgrade chances count as enhancement items with odds). Sell progress (whetstones), never chance.
- Trading (68, last on the roadmap): cap what you can RECEIVE by your sea; trades per day by level (Warframe); a scam quiz (Adopt Me); a wait for new accounts; outcomes of PAID randomness untradeable; dupes impossible before trading ships (Murder Mystery 2 and New World had to shut trading).
- Valorant sells skins whose LEVELS unlock an animation, then a kill banner, then a finisher: the closest proof that "the weapon decides the move's look" sells. Ours comes from drops and upgrades instead of bundles.
- Change to § 1.2 layer 3: keep the 0-100 quality with a grade letter for children; the research's single "Edge" number (like a float, lower is better) is the other option; one number either way.

## 10. CHECKED AGAINST THE CATALOGUE (16:58 UTC; research/2026-12-15-catalogue-equipment-skills-deaths.md, helper output; two claims spot-checked in code: starglass is "legendary / window blade" in m4 items_b.js line 113; the live WEAPON card keel = s1/keelS = Stormcleaver)
- WHAT EXISTS: 62 weapons (36 m4 with clips; 14 avatar-maker weapons, wearable, no clips; 12 lane-added), 13 m3 outfits with clips + 26 maker hats/coats/boots, 17 auras, 7 maker material finishes, 73 skills (146 clips) + 15 dojo + 8 animlab + 18 crew jobs, 8 slice2 rare deaths + 8 m3 kill finishes, 15 reward reveal clips, 8 gear-page concepts; SWARM BEST OF 145 items, 34 favourites.
- THE WEAPON-DEATH MAP ALREADY EXISTS in the m4 clips (his 136 ask is half built): SPLIT family (cleaver, piston, quill, starforge, frameblade) = slice2 CLEAN CUT; SHATTER family (fanfold, hourglass, starglass, watcher, aurora) = FROST SHATTER; LAUNCH / over the rail (belaypin, compass, boardaxe, skysail, figurehead, belltoll, oar) = OVER THE RAIL / punt; SINK (shadowspear); UNIQUE ends for the top tiers (mimic swallows him and burps coins, whale, worldanchor, comet crater, lodestone/clamshell coins, mainmast). So: regular cool deaths for all (the 8 slice2 deaths), the FAMILY death as the weapon's signature, the UNIQUE end only on mythical/calamity.
- THE TWO WEAPON SETS must become one (a real gap): m4's 36 have clips but are not wearable; the maker's 14 are wearable but have no clips. Two ways: (a) make the 36 wearable through m4's own pixel rasteriser (M4.wpn already holds a weapon in the hero's hand at any angle) and add them to the maker's weapon slot; (b) give the maker's 14 clips from s1 (5 are already named by s1 skills: Moonwake Long Blade, Twin Gull Blades, Stormcleaver...). My lean: (a) first: the 36 carry the rarity ladder and the deaths.
- m4's rarity ladder (copied): common = the enemy's REACTION; rare = one mechanical trick; epic = the weapon changes shape or moves its wielder; legendary = the weapon changes the scene; mythical = the weapon is alive, with its own cut-in; CALAMITY (proposed) = made of the world itself, a paper-and-ink beat. This IS the gear rarity ladder: Common / Rare / Epic / Legendary / Mythical / Calamity (my § 1.2 "Uncommon" and "SECRET" fold into it: Calamity is the absurd top).
- SELLABLE KILL FINISHERS ALREADY MADE: m3's 8 finishes (statue, bell, bottled, sign, prismkill, gulp, poster, firework) are cosmetic kill finishers, some already tagged as Robux items in the lane. Valorant sells exactly this ladder. They go into § 5 as cosmetics. NOTE: "poster" is one of them: check it against his "wanted poster is ass" (32) before showing it.
- Two "item changes during the fight" mechanics exist (m3 FORGE-APRON, m4 STARFORGE heat up per hit): a model for the UPGRADE glow stages.
- GAPS confirmed: no inserts/sockets, no numbered copies, upgrades only on paper (an older temper/awaken note, gear concept 4 THE FORGE). Item differences today: only the 7 material finishes.

## 11. THE EQUIPMENT ALREADY DRAWN (17:04 UTC; shared/builder/data.js, rendered equipped with plan-canvas/hero.js, 0 errors)
This is the "tons of equipment for weapons and like equipment clothing" he remembered (136). Each item has a rarity, and the higher rarities ADD something visible (the item's own "adds" line):
- HATS (9): Tar-Stained Bandana, Deckhand's Straw Brim (common); Harbour Guard Kepi (uncommon); Gull-Feather Tricorn (rare, a feather twice the hat); Lantern-Jaw Hood (epic, the lure swings); Stormcaller's Cocked Hat (legendary, its own rain cloud); Sun Admiral Bicorne (legendary); The Kraken's Regard (mythical, a living octopus that looks around); Crown of the Deep (mythical).
- COATS (9): Salvager's Shirt, Sailcloth Vest, Barrel-Stave Cuirass (common); Dockmaster's Peacoat (uncommon); Privateer's Long Coat (rare); Coral-Grown Plate (epic); Tidewoven Greatcoat, Furnace-Heart Harness (legendary); Coat of a Hundred Flags (mythical).
- BOOTS (8): Deck Boots, Rope Sandals, Bilge Waders (common); Marine-Issue Hobnails (uncommon); Sand-Skimmer Wraps (rare); Frostbite Crampons (epic); Anchor-Chain Greaves (legendary); Wake-Walkers (mythical).
- TRINKETS (11): Lucky Fish Hook, Dented Spyglass (common); Cook's Cleaver Charm (uncommon); Message-Bottle Bandolier, Wrecker's Storm Lantern (rare); Parrot of Ill Omen, Shark-Jaw Pauldron (epic); Compass That Points at Fear, Harpoon of the White Reef, Sun Aegis (legendary); The Borrowed Shadow (mythical).
- AURAS (8): Emberwake, Rimeveil (rare); Stormlash, Dunesong (epic); Gloomtide, Cinderheart (legendary); Quakeglass, Kindlewing (mythical).
- WEAPONS (14 wearable, "rolled, not gear" in the maker's own comment; nine shapes): e.g. Rusty Cutlass, Lead Pipe, Brass-Hilt Cutlass, Harbour Flintlock, Moonwake Long Blade, Stormcleaver ... plus m4's 36 with clips (§ 10).
So the plan's slots, rarities and "higher rarity = a visible extra" are ALREADY the shape of the drawn equipment. What is new is only the per-copy layers (quality, serial, rank, inserts, upgrades, finishes) and wiring it to drops and the fight.
NOTE: the maker's comment says weapons are "rolled, not gear". That fits a lean where WEAPONS come from rolls and drops both; his call (question 2 in § 7).

## 12. SECOND PASS against brainstorms 45-49 (machine time 17:25 UTC)
- CONTRADICTION FIXED: three rarity ladders were in play: § 1.2 (common, uncommon, rare, epic, legendary, mythic, SECRET), the m4 weapons (common, rare, epic, legendary, mythical, CALAMITY; no uncommon) and the avatar maker's gear (common, uncommon, rare, epic, legendary, mythical; no calamity). ONE LADDER for the whole game: COMMON, UNCOMMON, RARE, EPIC, LEGENDARY, MYTHICAL, CALAMITY. Calamity is the absurd top (weapons and ultimates only, about one per sea; the "paper-and-ink beat"), replacing my word SECRET. The m4 rule ("rarity = how much the weapon is allowed to change") reads for every slot: uncommon = a trim or a small motion.
- TWO MASTERIES, named apart so they never blur: WEAPON MASTERY grows from kills with the WEAPON card (§ 1.2); SKILL MASTERY grows from duplicate rolls (brainstorm 48). Both evolve a clip in 3 steps.
- CONSISTENT, checked: the first numbered drop is an EPIC weapon (brainstorm 45) and serials start at EPIC (§ 9); the dock (§ 3) matches the order pages open in the first ten minutes (45); the Sea King clock (47) matches the drops table (§ 2); "gold" in the hall (49) matches § 4 (his "beli" was the old name); STORY first (46) matches the roadmap (§ 6, step 7).
- STILL OPEN (his calls, unchanged): weapons from drops, rolls or both (the maker's own comment says weapons are "rolled, not gear"); a lost run keeps its loot; which hall concept.
