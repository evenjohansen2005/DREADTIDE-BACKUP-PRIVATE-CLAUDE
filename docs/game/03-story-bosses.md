# 3. The story: 18 arcs, 93 stages, 18 bosses

Sources: `src/ReplicatedStorage/Data/StoryArcs.lua` (1205 lines; same in ORIG and NOW), read through the generated catalog `catalogs/stages.md`, which holds every stage with every number, every enemy move and every phase. This file is the reading of it: who each enemy is, what each boss does, what each boss unlocks. One Piece identities are my reading of the names and moves; the game never uses the One Piece names.

## How a stage is defined (the fields)
`Name, HP, Damage, Speed, AntiDodge, IsBoss, RecommendedDamage, RecommendedHP, FirstClear` (text: "6000 Beli, 12000 Bounty, Style Reroll, Weapon Reroll"), `Repeat` (text), `Drops` (text) + `DropTable` (`{ItemName, Chance}`), `CrewUnlock`, `Pattern` (the enemy's moves in order, looping), `Phases`, `Portrait` (only Captain Ironaxe has one: rbxassetid://77727461177694), `BossIntro`.
- A move: `{Type, DamageMult, Name}` plus optional `NoDodge`, `MultiHit`, `DefensePenetration`, `Effect`, `WeakenedChance/Value/Turns`. Types used: Normal, Physical, Heavy, Poison, Evasion, Buff. (The combat review found the engine does not read `Type` for arcs 1-5; see `06-combat.md`.)
- Effects a move can put on the player: `Slow`, `PlayerSlow`, `PlayerExposed` (Value, Turns), `PlayerWeakened`, `PlayerHealDenied`, `PlayerPoison` / `PlayerBurn` / `PlayerBleed` (DamagePerTurn, Turns), `PlayerStun`, `PlayerDemoralized`; on the enemy: `DefenseUp` (Value, Turns).
- A phase: `{HPThreshold, LogMessage, StatsBoost {DMGMult, AntiDodge, Speed}, HPRestore, Pattern}`, may also replace `GasField` / `BirdCage`.
- Special mechanic fields: `Defense`, `LogiaResistance`, `ExecutionTimer`, `PlayerMissChance`, `RegenPct`, `ShadowStealPenalty` + `ShadowReclaimTarget`, `NoWinRounds`, `EnergySteriods {StackDMGBonus, RecoilPct, EveryNTurns}` (spelled that way), `GasField {DmgPctPerRound}`, `BirdCage {DmgPct, EveryNTurns}`, `ScalingAntiDodge {PerRound, Cap}`, `DyingBlaze {HPThresholdPct, ATKPerTurn}`.
- Enemy numbers run from Marine Grunt (HP 800, damage 45) to The Dragon Emperor (HP 2,000,000, damage 1,200); first-clear Beli from 400 to 8,000,000,000.

## Arc by arc
Format: stages in order (One Piece identity in brackets); **boss**: gimmick as built; first clear; unlocks.

**1. East Blue Dawn** (6 stages; Shells Town). Intro: a young pirate captain locked in a cage by a corrupt Marine Commander with an axe for a hand; a wandering swordsman is found here.
Marine Grunt (HP 800, damage 45: fight 1 of the game), a second Marine stage, Marine Swordsman, Iron Mace Captain (drops the weapon Iron Mace 20%), Marine Officer.
**Captain Ironaxe** (Axe-Hand Morgan): HP 3,200; plain six-move pattern ending in "Command Strike" x1.7. First clear 6,000 Beli, 12,000 Bounty, 1 Style roll, 1 Weapon roll. Gear: Commander's Coat 12%, Ironaxe Edge 8%. Unlocks crew **Swordsman**, job Dock Work.

**2. Clown Harbor** (4; Orange Town). "The clown's sliced-up body makes him immune to blade attacks, but he bleeds all the same."
Clown Pirate, Beast Tamer & Lion (Mohji and Richie), Acrobat Swordsman (Cabaji; drops Cutlass 18%).
**The Clown** (Buggy, Split Fruit): HP 4,000; has an `Evasion` move "Split Escape" (damage 0). First clear 10,000 Beli, 28,000 Bounty, Style + Weapon roll. Gear: Jester Cape 10%. Unlocks **Navigator**, job Delivery Routes.

**3. Quiet Shore** (3; Syrup Village). The butler who is the pirate assassin Black Cat; "a brave sniper joins the fight here".
Black Cat's Crew, The Hypnotist (Jango; has a `Buff` move "Hypnosis").
**The Black Cat** (Kuro): HP 5,000; "Hundred Slash" x0.6 with `NoDodge`; "Sudden Strike" x1.8. First clear 15,000 Beli, 40,000 Bounty, Weapon + Style roll. Gear: Shadow Cape 12%. Unlocks **Sniper**, job Village Guard.

**4. Sea Restaurant** (3; Baratie). 5,000-man armada; "the best cook on the seas is here".
Armada First Mate (Gin), Shield Commander (Pearl; drops Shield Commander's Guard 18%).
**The Armored Pirate** (Don Krieg): HP 6,800; two `Poison` moves "MH5 Poison Gas" x0.4; "Great Sea Special" x1.8. First clear 22,000 Beli, 70,000 Bounty, Style + Fruit + Weapon roll (the first Fruit roll from a boss). Gear: Armored Plate 8%. Unlocks **Cook**, job Bounty Hunting.

**5. Fishman Fortress** (6; Arlong Park). "Defeating the shark captain is the first real wall: this fight defines whether your build is ready for the Great Sea."
Fishman Grunts, Fishman Grunt, Fishman Sniper (Chew; Marine Boots 16%), Six-Arm Swordsman (Hatchan), Fishman Martial Artist (Kuroobi; Fishman Scale 20%).
**Shark Captain** (Arlong): HP 10,000; `Evasion` "Shark Dive"; "Shark Torpedo" x1.8. First clear 120,000 Beli, 250,000 Bounty, Bloodline + Fruit roll. Gear: Shark Saw Blade 8%, Fishman Scale 15%. No crew. Job Escort Mission.

**6. Execution Port** (4; Loguetown). "The Smoke Marine's Elemental body is your first taste of what makes Great Sea enemies different: normal strikes pass right through him."
Marine Sergeant, Marine Lieutenant, Marine Swordswoman (Tashigi).
**The Smoke Marine** (Smoker, Smoke Fruit): HP 12,000; `Defense 10`, **`LogiaResistance 0.2`** (the first "Elemental body"); "Smoke Net" puts Slow 2 turns; "Elemental Discharge" x2. Intro: "Only Armament Haki-enhanced attacks can truly reach him." First clear 50,000 Beli, 150,000 Bounty, Bloodline + Style + Weapon roll. Gear: Marine's Jutte 15%. Unlocks **Marine Captain**, job Pirate Raid.

**7. Frozen Kingdom** (4; Drum Island). The Tin King hoarded all doctors; "a young reindeer doctor who ate the Human-Human Fruit lives here".
Frozen Kingdom Soldier, Chess & Frizzy Hair (Chess and Kuromarimo), Bison Guard (Dalton; Defense 5).
**The Tin King** (Wapol, "Munch Munch Fruit"): HP 22,000; Defense 10; "Big Eat" exposes the player 15% for 1 turn; **phase at 50% HP**: "THE TIN KING SWALLOWS A CANNONBALL: MUNCH MUNCH TRANSFORMATION!" (damage x1.15, anti-dodge 35, speed 116; new pattern with "Munch Rain" 3 hits). First clear 120,000 Beli, 500,000 Bounty, Bloodline + Fruit roll. Gear: Frozen Kingdom Medal 12%. Unlocks **Doctor**. (No job is tied to him.)

**8. Desert Kingdom** (7; Alabasta). "The Sand Warlord's sand body cannot be touched without Haki or water, and his poison hook steals the moisture from your very wounds."
Desert Syndicate Agent Pair, Agent No.5 & Partner (Mr. 5: "Firecracker Punch", "10 Kilo Slam"), Agent No.3 & Partner (Mr. 3: "Candle Wall", "Colors Trap" slows), Agent No.2 (Mr. 2: "Ballet Kenpo"), The Blade Man (Mr. 1; `LogiaResistance 0.5`), The Archaeologist (she is fought here as stage 6: "Eight Bloom Slap", "Hundred Bloom Wing").
**The Sand Warlord** (Crocodile, Sand Fruit): HP 30,000; Defense 15; "Sables" weakens the player 20%; **phase 2 at 60%**: "His sand trap tightens. Healing is now denied!" ("Desert Blade" puts `PlayerHealDenied` 3 turns, "Quicksand Trap" exposes 20%); **phase 3 at 30%**: "The Poison Hook emerges. You are POISONED!" (Poison Hook: 250 a turn for 4 turns). First clear 500,000 Beli, 2,000,000 Bounty, 2 Bloodline rolls + 1 Fruit roll. Gear: Desert Syndicate Cloak 10%. Unlocks **Archaeologist** (her passive is the 6th move slot), job Navy Evasion, the Desert Kingdom dungeon.

**9. Sky Island** (6; Skypiea). "His Mantra (Observation Haki) means he sees your moves before you make them. Raigo, his ultimate, will erase you if you let him charge it."
White Berets, Sky Warriors (Shandians), Sky Lancer (Shura; "Ordeal of String"), Sky Priest (Gedatsu; "Ordeal of Swamp" slows 3 turns), Iron Priest (Ohm; **`ExecutionTimer 150`**).
**The Thunder God** (Enel, Lightning Fruit): HP 48,000; `LogiaResistance 0.5`; "Volt Tackle" stuns 1 turn, "Lightning Burn" burns 160 a turn, "Raigo" x3.5; **phase at 50%**: "MANTRA ACTIVATED: He sees your every move. Raigo is coming." (damage x1.25, anti-dodge 50, speed 175; "RAIGO: FINAL VERSE" x4). First clear 2,000,000 Beli, 8,000,000 Bounty, 2 Fruit rolls + 1 Style roll. Gear: Gold Mantra 8%. No crew. Job Open Sea Scout.

**10. Shipwright City** (6; Water 7 and Enies Lobby). "Your crew fights to reclaim the Archaeologist from the World Government. CP9 are the finest assassins alive: masters of Cipher Arts."
Door Agent (Blueno; **`PlayerMissChance 0.3`**), Giraffe Agent (Kaku; "Four-Sword Style"), Wolf Agent (Jabra; `RegenPct 0.03`), Hair Agent (Kumadori; "Life Return Strike"), Owl Agent (Fukurou).
**The Leopard Assassin** (Rob Lucci): HP 68,000; Defense 40; "Iron Guard" (+15 defense 3 turns); **hybrid form at 65%** (heals 25% HP; damage x1.25, speed 162, anti-dodge 42; "Shockwave Palm" x2.8 with `DefensePenetration 0.5`); **full leopard at 30%** ("Conqueror's Haki is your only lifeline"; "Killing Claw" x3). First clear 8,000,000 Beli, 30,000,000 Bounty, 3 Bloodline + 2 Fruit rolls. Gear: Cipher Agent Badge 8%. Unlocks **Shipwright**, job Warlord Contact.

**11. Ghost Ship** (6; Thriller Bark). "He will steal yours at the start of every fight. Your damage is diminished until you reclaim what is yours."
Zombie Generals, Zombie Soldiers Horde, Mad Doctor & Zombie Maid (Hogback and Cindry; `RegenPct 0.05`; "Doctor's Formula" demoralizes 20%), The Ghost Princess (Perona; "Negative Hollow" demoralizes), Invisible Hunter (Absalom; `PlayerMissChance 0.3`; bleed).
**The Shadow Warlord** (Gecko Moria, Shadow Fruit): HP 95,000; Defense 25; **`ShadowStealPenalty 0.15`, `ShadowReclaimTarget 10000`**; **Shadow Asgard at 50%** ("1,000 shadows devoured!"; damage x1.25, speed 148, anti-dodge 38); **Shadow Giant at 30%** ("Gigant Shadow Fist" x3.5 twice in the loop). First clear 20,000,000 Beli, 80,000,000 Bounty, 3 Fruit + 2 Bloodline rolls. Gear: Ghost Ship Sickle 8%. Unlocks **Surgeon** ("Surgeon of Death"), job Revolutionary Work, the Ghost Ship dungeon.

**12. Grove Archipelago** (3; Sabaody). "You cannot win this fight. Survive until rescue arrives."
Celestial Dragon Guards ("Pacifista Beam"), Navy Sumo Guard (Sentomaru).
**The Light Admiral** (Kizaru): HP 999,999,999; Defense 60; **`NoWinRounds 10`**; burns 350 a turn. First clear pays **0 Beli, 0 Bounty**. Surviving 10 rounds ends the fight as cleared ("a Warlord will intervene"). Job: none. (The catalog shows the name "The Light Admiral" twice: here and as a normal stage in arc 13.)

**13. Great Prison / Navy HQ** (10 stages; Impel Down and Marineford). "Ten encounters stand between you and the Magma Admiral... You cannot stop. You cannot rest."
Great Prison Blugori, The Poison Warden (Magellan; poison 300 a turn for 6 turns), Dark Emperor's Crew (Blackbeard's crew), The Quake Emperor (Damaged) (Whitebeard, fought as an enemy), The Golden Admiral (Sengoku; Defense 20), The Ice Admiral (Aokiji; Defense 20; his "Ice Age" uses `PlayerBurn`), The Light Admiral (beatable here: HP 120,000), The String Warlord (HP 85,000), The Phoenix Commander (Marco; `RegenPct 0.04`).
**The Magma Admiral** (Akainu): HP 160,000; Defense 35; `LogiaResistance 0`; burns 280 a turn; "Absolute Justice" x3.5 `NoDodge`; **phase at 50%**: "ABSOLUTE JUSTICE ACTIVATED: There is no mercy. No escape." (damage x1.3, anti-dodge 60, speed 160; x4 NoDodge). First clear 80,000,000 Beli, 200,000,000 Bounty, **"Mythical Reroll"** (how that text is paid: see ActionFight in `06-combat.md` / `04-rolls.md`). Gear: Great War Veteran Cape 6%. Job Navy HQ Defector. Beating him is one of the three Paradise Rebirth conditions.

*(The five arcs below are the New World: the save comment says "unlocked after Paradise Rebirth".)*

**14. Undersea Kingdom** (5; Fish-Man Island). Fishman Guard, Fishman Elite, Squid Warrior, Blowfish Fighter.
**The Steroid Shark** (Hody Jones): HP 400,000; Defense 40; **`EnergySteriods {StackDMGBonus 0.3, RecoilPct 0.08, EveryNTurns 4}`**; **Steroid Overdose at 50%** (damage x1.4, anti-dodge 68, speed 170). First clear 150,000,000 Beli, 300,000,000 Bounty, 2 Fruit rolls. Gear: Undersea Kingdom Pearl 8%. Unlocks **Knight of the Sea** (the crew table says "after The Soul Empress"; the stage data says here: check in `10-crew.md`), job Seafist Training.

**15. Hazard Island** (5; Punk Hazard). Centaur Patrol, Toxic Slime (Smiley; `GasField 0.003`; poison), Haki Commander (Vergo), Snow Harpy (Monet; `LogiaResistance 0.2`, GasField).
**The Gas Scientist** (Caesar Clown, "Gas Fruit"): HP 350,000; Defense 25; `LogiaResistance 0.2`; **`GasField {DmgPctPerRound 0.003}`**, doubled to 0.006 in phase 2 at 50% ("the entire arena becomes a gas chamber"; damage x1.35); "KYP Missile" x3.5 NoDodge. First clear 350,000,000 Beli, 700,000,000 Bounty, 3 Bloodline rolls. Gear: Hazard Island Suit 6%. Job Chemical Smuggling.

**16. String Kingdom** (5; Dressrosa). Gladiator, Stone Titan (Pica; `LogiaResistance 0.25`), Sticky Commander (Trebol; 0.2), Flag Commander (Diamante).
**The String Warlord** (Doflamingo, "The Heavenly Demon"): HP 500,000; Defense 35; **`BirdCage {DmgPct 0.05, EveryNTurns 5}`** (every 3 turns in phase 2), **`ScalingAntiDodge {PerRound 5, Cap 80}`**; phase 2: damage x1.25, anti-dodge 78, speed 175, "Gods Descent" x4 NoDodge. The game calls the cage the "Wire Dome". First clear 800,000,000 Beli, 1,600,000,000 Bounty, 3 Fruit + 3 Style rolls. Gear: String King Cloak 5%. Job Colosseum Champion, the String Kingdom dungeon.

**17. Sweet Kingdom** (5; Whole Cake Island). Sweet Commander, The Biscuit Commander (Cracker), The Juice Commander (Smoothie), The Mochi Commander (Katakuri; "Observation Jab").
**The Soul Empress** (Big Mom): HP 700,000; Defense 50; `EnergySteriods {0.25, 0.06, 4}`, `ScalingAntiDodge` cap 85; "Armor Harden" (+10 defense for 999 turns); **Hunger Rampage at 50%** (damage x1.5, anti-dodge 80, speed 172; "Soul Scream" stuns). First clear 3,000,000,000 Beli, 6,000,000,000 Bounty, 3 Weapon + 3 Fruit rolls. Gear: Sweet Domain Crown 4%. Job Sweet Domain.

**18. Samurai Country** (5; Wano). Beast Pirate, The Plague General (Queen; EnergySteriods; poison 2,500 a turn), The Drought General (Jack), The Wildfire General (King; burns up to 5,000 a turn).
**The Dragon Emperor** (Kaido): HP 2,000,000; Defense 50; `ScalingAntiDodge` cap 90; **`DyingBlaze {HPThresholdPct 0.2, ATKPerTurn 0.1}`**; "Thunder Club" x3.5 with a 40% chance to weaken the player 40%; **Dragon Form at 50%** ("The sky itself darkens as he transforms!"; damage x1.3, anti-dodge 84, speed 185; "World Destroyer" x5 NoDodge). First clear 8,000,000,000 Beli, 16,000,000,000 Bounty, 5 Weapon + 5 Bloodline + 5 Fruit rolls. Gear: Dragon Emperor Scale 3%. Job Demon Island Raider, the Samurai Country dungeon.

## What repeats across the ladder
- First-clear rolls grow with the story: 2 rolls from the first bosses, 5 from the Leopard Assassin and the Shadow Warlord, 15 from the Dragon Emperor. The first boss Fruit roll is at arc 4.
- Mechanics are introduced one at a time, in story order: an evasive move (arc 2), an undodgeable move (3), poison (4), the Elemental body (6), a mid-fight transformation (7), healing denied and three phases (8), stun and a charged ultimate (9), a missing player (10), defense-piercing hits and a self-heal (10), stolen damage (11), a fight that cannot be won (12), a ten-stage gauntlet (13), a self-harming rage (14), an arena that hurts every round (15), a timer cage and rising accuracy (16), then all of them stacked (17, 18).
- Crew members join in story order (see `10-crew.md`), and stage 6 of arc 8 is a fight against the future crew member The Archaeologist.
- The ORIG Home page calls the current arc a chapter ("CHAPTER 16: YOUR VOYAGE: SAMURAI COUNTRY: The Dragon Emperor awaits" on the owner's save).

Not yet read here: the code inside `StoryArcs.lua` outside the tables (if any), and how `FirstClear` text is turned into rewards (ActionFight). Both are covered when those files are read.
