> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# 19. What should be changed, improved, removed, added

Ordered by the owner on 2026-12-08: "once you're done writing EXTREMELY DETAILED, at the end you go over everything ... and write what you think should be changed, imrpoved, removed, added. Don't be stupid."
**Part B (the recommendations) is written last, in the closing pass.** Part A is the pile of things noticed while reading; add to it the moment something is seen, with the file it came from.

## Part A. Raw observations (append as you read)
- Rolls: `Earliest = "After <boss>"` on all 130 items is never read; every item drops from roll one. The data clearly meant "you roll the powers of the bosses you have beaten". (04)
- Rolls: luck never resets although the data comment says it resets on Rare+; Mythical gets a quarter of the boost although the comment says never; hard pity works. (04)
- Rolls: a roll of 10 keeps one item; the old active item is destroyed unless stashed first; choosing a slot after the roll was decided by the owner and is not built. (04)
- Rolls: "Awakened" fruits are separate pool items, yet `canUseSkillDef` lets an Awakened fruit use its base fruit's moves too, so awakening was meant as a step up from the base fruit. Ice/Lightning/Sand Awakened (Mythical) have lower stats than Legendary Magma/Darkness. (04, 07)
- Rolls: Cutlass, Katana and Pipe each have two plain hits and nothing else; Bloodlines give no moves at all, only numbers (and four passives at the top). (04)
- Rolls: a fruit/style/weapon passive only works while one of that item's moves is equipped. Nothing tells the player. (07)
- Bosses: every boss has a real gimmick taken from the story; the fields exist in data; whether the engine honours each one is checked in 06.
- Bosses: the first-clear reward text for the Magma Admiral is "Mythical Reroll"; milestone drops exist for 4 arcs (a guaranteed Rare+ fruit after Sea Restaurant, Epic+ bloodline after Frozen Kingdom, Legendary+ bloodline after Shipwright City, Mythical+ fruit after Navy HQ). These are strong moments with no presentation of their own. (07)
- Crew: Knight of the Sea has two different unlock bosses in the data; Sniper's short and medium missions have a roll chance and no roll reward; mission Beli does not grow with the story; Crew Stamina and Crew Master do nothing. Crew passives are plain numbers except the Archaeologist (6th move slot), the Shipwright (cooldowns) and the Doctor (regen). Comments promise crew ACTIVE abilities "in Phase 3". (10)
- Jobs: three payout formulas for the same job (auto with 1.42^B, manual claim without, switch without); Job Efficiency I/II do nothing; one job matters at a time, so the Jobs page is a list with one right answer. (08)
- Fishing: 2^B makes it the best income by far; the only "active" income; cast, wait 5 s. (08)
- Free Bloodline roll timer only counts while the client sends TrainingSync; it is the one roll hook visible on every page. (08)
- Daily: day N of the streak gives N rolls of EVERY type (28 a week x 4), challenges up to 11 of every type a day, playtime up to 7 of some types: this is why the owner sits on about 700 rolls of each type. Rolls are far more plentiful than anything to want from them. (08)
- Rebirth: wipes the whole save and puts a long list back; keeps the full build and all unspent rolls (+5 each); loses training and story. The requirement text says Beli and Bounty are "needed", in fact everything resets. Credits: 10 x rebirth number; the shop needs about 2,000 for the one-time perks plus hundreds per stackable line, so it takes very many rebirths. (07)
- Upgrades: 36 lines of "+x% per level"; two never do anything (Equipment Luck, Crew Stamina); everything adds into one sum, so late purchases barely move the number (the economy overhaul is about this). (07)
- Gear: 169 pieces, only DMG% and HP% are read; the other promised effects (crit, anti-dodge, dodge resist, stun resist) are words. No selling, no duplicates, no levels: "Auto-Salvage" just throws drops away. Only 14 pieces are ever sold in the shop. (09)
- Dungeons: 6 reachable, 1 for an arc that does not exist (Elbaf, "The Red Emperor"); endless floors, same fight engine, random enemy NAME only (no patterns, no mechanics): the boss gimmicks of the story do not exist in dungeons. (09)
- Dungeons still multiply enemy HP and damage down by an arc table (`ARC_SCALING`); story fights no longer do (the stage numbers are the real ones). (06, 09)
- Server: the page unlock order has two versions (UnlockTier comment: roll first; Tutorial module: fight, upgrade, job, roll). (07)
- Save: no session lock on SetAsync; debug prints on every save; DEV_MODE switch; the DataStore name still says PirateOdyssey_v1. (12)
- Offline pay ignores the story multiplier and is capped at one hour of the best job; gems come only from being online (1 a minute). (12)
- Fights: the engine is rich (24 working passives, phases, 12 boss mechanics, diminishing statuses, stun immunity) but almost none of it is visible as a choice: auto-pick always takes the biggest number and never a utility move; the enemy's next move name is always sent to the client. (06)
- Fights: the four "milestone drops" add a name to a list nobody can equip from: the player is told he got a Mythical fruit and gets nothing. (06)
- Fights: "Mythical Reroll" for beating the Magma Admiral is just +1 roll of each type. (06)
- Fights: enemy move `Type` is never read; the Clown's "blades pass through him" and every "Evasion" move are a wasted turn. The player's Anti-Dodge stat does nothing now (enemies never dodge). Speed is far more than "opening" speed. (06)
- Fights: boss damage climbs by hidden steps from round 15 and +5% a round after 20; the owner already decided this becomes a visible, smooth rage bar. (06, decisions)
- Fights: gear's promised crit / anti-dodge / resist effects are not read anywhere. Haki texts on the Train page partly disagree with the engine (Observation dodge, "KO chance"). (06)
- Fights: losing costs nothing and the 5-loss mercy is silent; winning repeats pays at least 10% of the best job, with a win streak up to +50%. First-clear rewards pay once per save (after 5.1), so a rebirth replays 93 stages for repeat pay only. (06)
- The post-timeskip line "The Tyrant Warlord's power activates. The crew scatters across the world. Two years begin now." is a single toast: the biggest story beat of the first half has no scene. (06)
- Rolls: nothing writes the save's `FruitsOwned` / `StylesOwned` / `WeaponsOwned` / `BloodlinesOwned` lists when you roll (only the milestone drops add a name), so the game has no record of what a player has ever held. (02, 04, checked 2026-12-08)
- Rolls: the `Earliest` values are a rough sketch, not a tuned plan: all 23 "Start" items are Common (22) or Uncommon (1), 28 items arrive at once after arc 4, and four of the eight Secrets are marked "After Shark Captain" (arc 5). Reading the field as it stands would break the first-roll guarantee (Rare or better) and dump the top of the pool in East Blue. (04, counted 2026-12-08)
- Rolls: base rates Common 53.9%, Uncommon 25, Rare 14, Epic 5, Legendary 1.5, Mythical 0.5, Secret 0.1; hard pity 50 / 200 / 500. With the daily sources (streak day N gives N of every type, challenges up to 11 of every type a day) a regular player passes the Legendary pity every few days and the owner's 700 banked rolls per type already guarantee a Secret in each type. (04, 08)
- Skills: 82 of 308 moves are UTILITY and auto-fight never uses one; Bloodlines have no moves; elements exist only in names; the hit effect is picked from words in the move's name. (05)
- Client: about 2,500 lines of pages nobody can open (Hub 1,262, Story 627, Events 315, Achievements 270, Simple 51); the after-fight screens and nearly every celebration are still the original drawing under the rebuilt shell; server tables are copied into RebirthView, DungeonView, ShopView, RobuxView and RerollsView (rates) and must be kept in step by hand; UpgradesView, ShopView and SkillsView name specific upgrades, arcs and a crew member in code. (13, 14, 15)
- Art: 26 of 42 fruits have a render; Magma, Darkness, Sun God and Tremor have none; no Awakened fruit, Style, Weapon or Bloodline has its own picture; ordinary enemies are five crew renders reused. (15.8)
- Identity: the tutorial's first roll and the only free timed roll are Bloodline rolls, the one type with no art and no moves. (04, 16)
- Risk: the music track's own comment names a One Piece theme; Coby is the only real character name in the game; many move names are the series' own (Shambles, Gamma Knife, El Thor, Raigo, Seis Fleur). (12, 17)

## Part B. What I think should change (closing pass, 2026-12-08)

How to read the marks: **[DECIDED]** = the owner already decided it and it is not built; **[PLANNED]** = already in the economy or combat plan; **[NEW]** = my proposal, the owner has not seen it. Every item names what it rests on. Nothing here asks for a thing that already exists: where part of it exists, that is said.

### OWNER RULINGS ON PART B (2026-12-08, after the chat report). These override the items below.
- **REJECTED: the pool growing with bosses beaten.** "The pool should NOT grow with bosses beaten, that takes the part of rolls where you could get ANYTHING removed." Every item stays rollable from roll one. `Earliest` is dead data; do not build on it. (Strikes the "ADD: the pool grows with the bosses you beat" item in B.2, the "final item list with its pool gates" in B.13 step 2, and the second bullet of B.14.)
- **NOT WANTED: tuning roll income.** "roll income soundsd weird." Do not raise it again unless he does. (Strikes "tune the roll faucet" in B.2 and the first bullet of B.14: rolls stay high-volume.)
- **ORDER CHANGED BY HIM:** build the Rolls page now, finished: "start making the roll page with whatever you need, like blender and whatnot to genuinely finish the page (example, with 1 fruit from common-secret made properly), and everything else made on the page like UI." Work log: `docs/redesign/v3/NOTES.md`, section "ROLLS v4".

### B.1 The diagnosis: five things the reading showed
1. **The game is three layers that do not talk to each other.** The adventure (18 bosses, each with his real gimmick), the build (130 One Piece powers) and the idle economy (Beli into upgrades). Today almost all power comes from the third (upgrades are worth about x36 damage against about x2.2 from the whole rolled build), so the build is decoration and the bosses' gimmicks are beaten by numbers. The owner's own sentence, "a fighting game where you build your fighter and idle makes you stronger", needs the build to be HOW you beat a boss and the idle systems to feed it.
2. **The One Piece identity lives in names.** A fruit is a stat line and two to five moves that all follow one template (put Exposed or Break on, press the big hit). Its element is a word. The engine can do an Elemental body, heal denial, shadow theft, a bird cage, steroid stacks: but only for bosses, never for the player's own fruit. So holding the Flame fruit does not feel like holding THE Flame fruit, whatever the page looks like.
3. **Rolling has nothing to chase.** Every item drops from roll one; luck only climbs; the hard pities are passed routinely; rolls arrive by the dozen a day; nothing records what you have held; the result barely changes your power. The reveal is well staged per rarity and says nothing about the specific item.
4. **The fight engine is richer than anything the player sees or decides.** 24 passives, phases, twelve boss mechanics, diminishing statuses: and auto-fight presses the biggest number, never a utility move, while the damage ramp is hidden. Measured before (STATUS): about 3 in 4 new players lose fight 1.
5. **Many things on screen promise what the code does not do.** Dead perks and upgrades that cost currency, gear effects that are only text, a milestone "drop" that gives nothing, product buttons with no product, a dead stat sold in four places, two onboarding orders, texts that disagree with the numbers.

### B.2 Rolls and the build (the dopamine core)
- **CHANGE [DECIDED]**: the player chooses the slot BEFORE anything is replaced. Today the server equips the new item and destroys the old one at once; "Where does it go?" can only move the new item. Needs a server step (hold the rolled item, then a place action: equip, stash, stash 2, or discard). This is also the real fix for "I might trash something by accident": the existing confirm (the reroll threshold in Settings) guards one case only.
- **CHANGE [NEW]**: make the rolled build carry a real share of power. This is task 5.2b (Build x Training x Legacy) [PLANNED]; I only add that it is the precondition for every visual on the Rolls page meaning anything.
- **CHANGE [NEW]**: tune the roll faucet against the pities (economy task 5.6 [PLANNED]). The game is built for volume rolling (1x / 3x / 5x / 10x, low rolls never block, a server shout for the top). Keep that; it suits the genre. But set daily roll income so that, for a regular player in the one-week game, a Legendary is a day's event, a Mythical the week's, and a Secret is not guaranteed by a banked pile. Decide the luck rule and make the code match the text (today it never resets; the data comment says it resets on a Rare or better).
- **CHANGE [NEW]**: the first roll of a new player should be a Devil Fruit (the guarantee already exists per type). Today step 4 of the tutorial and the free 30-minute roll are Bloodline rolls: numbers only, no art, no moves.
- **CHANGE [NEW]**: never hand back the item you already hold (re-draw it). With spin-and-replace a duplicate is a dead roll. (Not "collect duplicates": the owner ruled that out.)
- **ADD [NEW], leaning on what exists**: the pool grows with the bosses you beat. The data's own idea (`Earliest` on all 130 items, comments such as "desert power at Mythical tier"). It ties the gacha to the adventure: beating the Sand Warlord puts the Sand powers in your pool, with a moment for it. **Cost, said plainly**: the current `Earliest` values cannot be used as they are (all Start items are Common, four Secrets arrive at arc 5); the gates must be redone with the final item list, and every gated pool needs at least one item of each rarity it can roll.
- **ADD [NEW]**: write the owned lists on every roll (the four lists exist in the save and stay empty), so the game knows what you have ever held. That is what a collection view needs: 130 silhouettes that fill in. The owner deferred an "Index page" in October; I would bring it back as part of Rolls, because "the stash is not captured" is this missing record.
- **IMPROVE [NEW]**: a 10-roll shows its ten results, then the best one rises. Today nine vanish unseen and the screen says "BEST OF 10".
- **IMPROVE [NEW]**: the reveal should be about the item, not only its rarity: its element colour and effect, its signature (see B.3), the boss it came from. Today a Mythical Flame and a Mythical Ice get the same red lightning.
- **DECIDE [NEW]**: Awakened fruits. Today eight separate pool items; three Mythical ones are weaker than two Legendary fruits; none has its own art; the code already lets an Awakened fruit use its base fruit's moves. Simplest fix that fits build-for-change: keep them as items, make each strictly better than its base, and draw it as the same fruit awakened.
- **REMOVE**: the "milestone drop" that only adds a name to a list: either make it a real guaranteed roll with the full reveal (it is a great moment: "the Rookie Seas are behind you") or delete the toast.

### B.3 Content: make each power be its One Piece self
- **ADD [DECIDED 2026-12-06]**: elements on every move and enemy, with weaknesses; the stash is the team you swap before a boss.
- **ADD [NEW]**: one signature trait per item, written as a tag on the item (never a name in a rule), reusing engine parts that already exist for bosses: an element fruit gives its holder an Elemental body (the engine already has it and its Armament counter), the Phoenix regenerates, the Shadow fruit steals damage, Darkness denies heals, Tremor breaks defense. A trait works while the item is active (rules 2.0 already says passives do).
- **CHANGE [DECIDED: content is open]**: redo the move sets by role and element after the rules are set. Facts to design against: 38 BASIC moves differ only by a number; Rare adds almost nothing over Uncommon; Poison is nearly absent; Cutlass, Katana and Pipe are two plain hits; 189 of 308 moves are generated by loops in the data file.
- **CHANGE [NEW]**: Bloodlines need a reason to exist beyond numbers (a race trait per bloodline is the smallest version), or they should stop being the roll a new player sees first.
- **ORDER [NEW]**: content on paper first (final item list, element, trait, moves), then ONE fruit finished end to end (model, trait in a fight, move effects, its own reveal), judged live by the owner, and only then the page. The December Rolls attempts failed for this reason: a page cannot carry an identity the item does not have.

### B.4 Combat
- **[DECIDED, not built]**: Speed decides the order every round; one status rule set for both sides; Basic / Specials / Ultimate slots with a meter; passives on while the item is active; a visible smooth rage bar instead of hidden jumps (the screen already draws a rage bar; the engine still steps x1.15 to x3.5); the Light Admiral as an obvious survival fight; dodge capped low; smarter auto-fight that guards and heals; auto only on cleared stages.
- **CHANGE [PLANNED]**: enemy moves become real moves (the move `Type` is never read today: the Clown's split, every "Evasion" turn and the poison gas of arc 4 are empty turns). Arcs 1 to 5 then get the teaching ladder of rules 2.0.
- **REMOVE [NEW]**: the player's Anti-Dodge stat as it stands (enemies never dodge; it is sold in four places), or give enemies dodge so it means something. And re-author enemy anti-dodge: 36 of 55 values cancel all stat dodge now that the engine reads them.
- **KEEP**: the after-fight texts are identity and belong in the rebuilt fight: "FALLEN ... You dealt N% of the enemy's HP, this close", the newspapers (THE GRAND LINE GAZETTE on a boss win, the WORLD GOVERNMENT GAZETTE on a boss loss), "NEXT DESTINATION". They are still the old drawing and need the new look.
- **ADD [NEW]**: make losing teach. The 5-loss mercy is silent (rules 2.0 makes it visible at 3). The loss screen should name the one thing to do next from real state (a ready payoff never used, an element mismatch, Armament below what the boss needs).

### B.5 Bosses and the story
- **IMPROVE [NEW]**: the story is a sentence per arc and a toast. The largest beats have no scene: the crew scattering ("Two years begin now" is one toast), the unwinnable Light Admiral, Paradise Rebirth as the time skip. The unreachable Story page shows the wish was there. A boss intro and an arc-complete scene per arc, in the newspaper and wanted-poster language the game already has, would carry "sailing an adventure" better than more systems.
- **FIX**: Knight of the Sea has two different unlock bosses in the data; the name "The Light Admiral" is used for two fights; the Magma Admiral's "Mythical Reroll" is +1 roll of each type; seven bosses lack their Enchanted gear; two story drops point at gacha weapons.
- **DECIDE**: dungeons. Six endless ladders with a random enemy name, no patterns, no mechanics, and a seventh for an arc that does not exist. Either each becomes its boss's gauntlet (his mechanics, his gear) or they shrink to one endless mode. Remove "Elbaf" until its arc exists.

### B.6 Power, upgrades, training
- **CHANGE [PLANNED]**: power = Build x Training x Legacy instead of one additive pile.
- **REMOVE**: upgrades and perks that do nothing: Equipment Luck, Crew Stamina, Job Efficiency I and II, Crew Master. Each takes Beli or credits today.
- **FIX**: texts that disagree with the code: Haki lines on the Train page (Observation dodge, "KO chance", the Conqueror unlock level), "Reward: +1 Reroll" on rebirth (the code gives 5), products named "x1" that give 5, the Dungeon "2x DMG" (1.8x), the gear shop restock price.
- **IMPROVE [NEW]**: training is the one system that is pure waiting, and it gates Haki, which gates bosses (Armament 15 for barriers and Elemental bodies). Say that link on the page: "The Smoke Marine cannot be hurt without Armament" is a reason to train that the page never gives. (Two page redesigns were rejected in December; this is about what the page says, not a new look.)

### B.7 Income: jobs, fishing, offline, dailies
- **CHANGE [PLANNED]**: stop the compounding (jobs x1.42 per boss, fishing x2 per boss) that ends in quadrillions of Beli against prices in millions.
- **FIX**: one job, three payout formulas (auto, manual claim, switch): make it one.
- **DECIDE [NEW]**: the Jobs page is a list with one right answer (the newest job). Either jobs become a choice (Beli against Bounty against training speed against a material) or the page folds into one line on Home.
- **DECIDE [NEW]**: fishing is the only active income and is "press, wait five seconds". Give it one real decision or let it run idle like the rest.
- **CHANGE [PLANNED, owner's numbers]**: offline 50% free with tiered caps; online pays full; active about 2.75x idle.

### B.8 Rebirth
- **[DECIDED, not built]**: keeps training, upgrades and Haki; resets Beli and story; x1.3, 20 rolls, points only from new best-ever records; the gate is new records; skip stages below your record; the New World after 3 rebirths.
- **FIX**: the cinematic's titles run to 500 rebirths ("LEGEND OF THE SEA"); with a one-week game, re-space them to the counts players will reach.
- **REMOVE**: the shop lines that do nothing (see B.6). **FIX**: the shop's list and prices exist twice (server and page).

### B.9 Gear and crew
- **DECIDE**: gear. 169 pieces, of which the engine reads two numbers (damage % and HP %); crit, anti-dodge and resist lines are text; no selling, no duplicates, no levels; "auto-salvage" throws drops away. Either the lines become real and the list shrinks to a set per arc with the boss's signature piece, or gear is cut to those two numbers honestly. I would shrink it: four slots times eighteen arcs is already 72.
- **ADD [NEW, the data's own promise]**: crew in fights. The comments promise crew active abilities "in Phase 3"; today nine of ten are a percent. One assist per fight from an equipped member (the Swordsman cuts, the Doctor heals, the Navigator calls weather for an element) makes the crew the Straw Hats instead of a stat row, and fits the planned team fights.
- **FIX**: Sniper missions with a roll chance and no roll; mission Beli that never grows with the story.

### B.10 Shop, passes, live systems
- **[DECIDED, not built]**: gems stop buying Robux game passes (today every pass is buyable with gems, earned at 1 a minute).
- **FIX**: Skip Tier's product id mismatch (never buyable with Robux); Battle Pass season end date in the past and nothing ends a season; VIP descriptions promise XP and support that nothing grants; the "2x Offline Earnings" button waits for a product that does not exist.
- **DECIDE**: Achievements and Events. The owner chose "coming soon" tiles with server grants off; the server still grants achievements (STATUS). Turn the grants off or build the pages. Four of five events are never active.
- **RISK, flagged, not a ruling**: IP. Names are kept plain on purpose, but the music track is a One Piece theme by its own comment, "Coby" is a real character name, the crew and bosses are meant to be recognisable (Roblox moderation already blocked one generated likeness), and many move names are the series' own. Replace the music and rename Coby before any relaunch; treat likeness as a dial.

### B.11 The first ten minutes
- **CHANGE [PLANNED as 5.7]**: about 3 in 4 new players lose the first fight, and the tutorial locks every tab until a win. The first fight must be winnable by pressing what glows.
- **CHANGE [NEW]**: roll first. Open on the first Devil Fruit roll (guaranteed Rare or better), then win fight 1 with it. The server's own unlock ladder already puts the roll first; the tutorial module puts it fourth. Pick one order and delete the other.
- **FIX**: the build reveal of a new save shows a Common starter item as "YOUR STARTING ..." before the player has rolled anything.

### B.12 Client and code health
- **REMOVE**: the unreachable pages (Hub, Story, Simple; Events and Achievements unless built): about 2,500 lines. Keep the Hub's one good idea, the single "what to do next" card, which Home's hero already half does.
- **FINISH**: the rebuild stops at the fight's edge. After-fight screens, level up, arc complete, Haki unlock, tutorial complete and bounty milestones are the original drawing with the old fonts inside the new shell.
- **CHANGE (build for change)**: pages must read server tables from shared data instead of keeping copies (rebirth shop prices, dungeon scaling, gear-shop arc gates, gem prices, roll-rate maths); remove named content from page code (17 upgrade names in UpgradesView, arc names in ShopView, "the Archaeologist" in SkillsView, crew stand-in names, fruit art looked up by trimmed name).
- **FIX before any relaunch**: save session locking (no lock today), the DataStore key bump with the wipe, debug prints on every save, the DEV_MODE switch, the tutorial reset path.

### B.13 The order I would work in
1. **5.2b** (power = Build x Training x Legacy), as already planned.
2. **Combat and content on paper together**: rules 2.0 + the element chart + one trait per item + the final item list with its pool gates. One document, because each decides the others and decides all art.
3. **One fruit, finished**: model, trait, moves, reveal, in a real fight on the new engine slice (arcs 1 to 3). The owner judges it live.
4. **Rolls**: the place-before-replace server step, owned lists, faucet numbers, then the page and reveal built around what step 3 proved.
5. The economy tasks that do not touch fights (income, rebirth, prices) whenever there is room; onboarding after the new engine; numbers tuned once, last.
Throughout: delete the dead things in B.6, B.10 and B.12 as each file is touched, never as a separate "cleanup" that tunes nothing.

### B.14 What I am not sure of
- Whether the owner wants rolls to stay high-volume (what is built) or become rare events. I recommend volume with an honest faucet; it is his call and it changes the page.
- Whether reading pool gates from bosses is worth redoing the gates for all items. I think yes because it is the one idea that joins the adventure to the gacha; the cost is real.
- How far likeness can go on Roblox without a takedown. I have not checked current enforcement.
- Real time-to-progress for a new player: only the simulator has been run, not a person.
