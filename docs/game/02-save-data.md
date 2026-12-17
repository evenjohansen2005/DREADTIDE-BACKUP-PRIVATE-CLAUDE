# 2. The save: every field a player has

Source: `src/ReplicatedStorage/Data/DefaultState.lua` (301 lines, read in full). `DefaultState.CreateState()` returns a deep copy of `DefaultState.State`. Identical in ORIG and NOW except one added line (`Story.BestStageEver`, NOW only). The DataStore key is `PirateOdyssey_v1` (see `12-server.md`).

Anything the code calls `state.X` that is NOT in this template is computed at runtime or added later: `state.Combat` and `state.Economy` (multiplier tables rebuilt by `BuildCalculator.applyBuildBonuses`, see `07-power-progression.md`), `state.ProcessedReceipts`, `state.RedeemedCodes`, `state.UIFlags`, `state.Gamepasses`, top-level `state.MusicEnabled` / `state.SFXEnabled` (a known bug: saved top-level, read from `Settings`).

## A new player starts with
| Group | Field = default | Meaning |
|---|---|---|
| Stats | `Beli = 5000` | money |
| | `Bounty = 0` | fame; gates rebirth; drives the title |
| | `Arc = "East Blue Dawn"`, `Rebirths = 0` | |
| | `Damage = 50`, `MaxHP = 500` | flat bases, before the build |
| | `CritChance = 0`, `DodgeChance = 0`, `AntiDodge = 0` | |
| | `Speed = 100` | comment: "affects who goes first (opener only)" |
| | `Defense = 0` | comment: "flat % damage reduction, cap 60%" (the code caps differ, see combat) |
| | `CritBonus = 0`, `AntiDodgeBonus = 0` | from gear, percentage points |
| | `CombatRegenPct = 0` | from crew (Doctor: 2%) |
| | `CooldownReduction = 0` | from crew (Shipwright: 1) |
| Training | `Current = "Physical"`, `PhysicalLevel = 1`, `PhysicalXP = 0`, `PhysicalXPToNext = 20000` | |
| | `Title = "Rookie I"` | training title |
| | `XPPerSecond = 0.0` | |
| | `NextUnlockText = "Reach Physical Lv.3 to unlock stronger training options."` | |
| | `HakiUnlocked = {Armament=false, Observation=false, Conqueror=false}` | |
| Rerolls | `Bloodline = 2`, `Fruit = 1`, `Style = 0`, `Weapon = 0` | unspent rolls per type |
| Pity | `Bloodline = 0`, `Fruit = 0`, `Style = 0`, `Weapon = 0` | the luck counter per type |
| Timers | `BloodlineRemaining = 1800` | seconds to the next free Bloodline roll (shown in the header) |
| Fishing | `LastCatch = "None"`, `LastCatchBeli = 0`, `AutoFishOwned = false`, `AutoFishEnabled = true`, `RodName = "Basic Rod"`, `LuckBonus = 0`, `Streak = 0` | |
| Build.Active | `Bloodline = "Civilian"`, `Fruit = "None"`, `Style = "Brawler"`, `Weapon = "None"` | what you fight with |
| Build.Stored | all four `nil` | Safe Stash (one item per type) |
| Build.Stored2 | all four `nil` | Safe Stash 2 (gamepass "Extra Stash Slot") |
| Inventory | `BloodlinesOwned = {"Civilian"}`, `FruitsOwned = {"None"}`, `StylesOwned = {"Brawler"}`, `WeaponsOwned = {"None"}`, `EquipmentOwned = {}`, `CrewOwned = {}` | everything ever obtained (the four build lists are display only: nothing re-equips from them) |
| Skills | `UnlockedSlots = 3` (comment: "3 base slots; buy upgrades to unlock 4, 5, 6") | |
| | `Equipped = {[1]="Jab", [2]="Brace", [3..6]=nil}` | Jab and Brace are Brawler moves |
| Equipment.Equipped | `Hat`, `Armor`, `Boots`, `Accessory` = nil | four gear slots |
| Crew | `UnlockedSlots = 1`, `HasRobuxFourthSlot = false`, `Equipped = {false,false,false,false}`, `Missions = {}` | missions: `{[crewName] = {Tier=N, StartTime=unixtime}}`; "Crew passives remain active while on mission" |
| Story | `BestStageEver = 0` (NOW only: global stage index 1..93 of the best clear ever, survives rebirth, first-clear rewards pay once per save) | |
| | `CurrentArc = "East Blue Dawn"`, `CurrentStage = 1` | |
| | `Progress[<arc>] = {HighestStageCleared = 0, BossCleared = false}` for all 18 arcs | comment before the last five: "New World arcs (unlocked after Paradise Rebirth)" |
| | `ConsecutiveLosses = {}` | `{["Arc:StageId"] = count}`, resets on a win (mercy rule) |
| Upgrades | `Combat`, `Training`, `Economy`, `Utility`, `Progression` = `{}` | `{UpgradeName = level}` per category |
| Jobs | `Active`, `StartTime`, `Duration`, `Reward` = nil | one job at a time |
| Dungeon | `ActiveRun = nil` | `{DungeonId, Floor, AccumulatedBeli, AccumulatedBounty, AccumulatedDrops, AccumulatedRerolls, AutoFight}` |
| | `DeepestFloor = {}` | `{[dungeonId] = highestFloor}` |
| | `AutoSalvage = {Common..Mythical = false}` | per-rarity auto-salvage of dungeon gear |
| Settings | `ConfirmRebirth = true`, `RerollConfirmThreshold = "Epic"`, `MusicEnabled = true`, `SFXEnabled = true` | the reroll confirmation exists since ORIG |
| Haki | `Armament = 0`, `ArmamentXP = 0`, `ArmamentXPToNext = 20000` (same three for Observation and Conqueror) | |
| | `ArmamentUnlocked`, `ObservationUnlocked`, `ConquerorUnlocked` = false | |
| | `TrainingType = "Physical"` | one of Physical, Armament, Observation, Conqueror |
| Currency | `Gems = 0`, `RebirthCredits = 0` | |
| RebirthShop | one-time perks, all `false`: `GemPack`, `JobEfficiency1`, `JobEfficiency2`, `VeteranInstinct`, `LuckyFisher`, `BountyHunter`, `FishAutoCast`, `CrewMaster`, `KeepT1Upgrades`, `RerollFortune`, `HakiProdigy`, `AutoUpgrade` | |
| | stackable boosts 0-20, all `0`: `EternalStrength`, `EternalVitality`, `BeliMastery`, `XPMastery`, `CriticalEye`, `DodgeMastery`, `AntiDodgeMastery`, `SpeedDemon`, `DefenseWall` | |
| Flags | `IntroSeen`, `FirstRollDone`, `FirstFightWon`, `FirstUpgradeDone`, `FirstJobDone`, `TutorialComplete` = false; `UnlockTier = 0`; `SeenBossIntros = {}` | the four First* flags are the tutorial steps |
| Daily | `StreakDay = 0` (last claimed day), `StreakClaimedTime = 0`, `StreakMissed = nil` (one-day grace already used), `PlaytimeSeconds = 0`, `ClaimedTiers = {}`, `DayStartTime = 0`, `LastLoginTime = 0` (for the return gift), `PassiveBountyToday = 0` (cap 50,000 a day), `ReturnGiftCount = 0`, `ReturnGiftWindowStart = 0` (28-day window) | |
| Shop | `Slots = {}` (`{Name, Rarity, Type, Price, Sold=false}`), `RefreshTime = 0`, `LastManualRefresh = 0` (30 s cooldown) | gear shop |
| top level | `ParadiseRebirth = false` | comment: "set to true after The Magma Admiral beaten + 12 arcs cleared + 50M Bounty" |
| | `Achievements = {}`, `TotalBeliEarned = 0`, `TotalWins = 0`, `TotalRolls = 0`, `JobsCompleted = 0`, `FishCaught = 0` | lifetime trackers |
| | `LastLogoutTime = 0` | for offline pay |
| | `ClaimedEvents = {}` | |
| | `BattlePassXP = 0`, `BattlePassTier = 0`, `BattlePassClaimed = {}`, `BattlePassFreeClaimed = {}`, `BattlePassPremClaimed = {}`, `BattlePassPremium = false` | |
| | `HardPity = {}` | `{[category] = {Legendary=n, Mythical=n, Secret=n}}` |
| | `FirstPurchaseBonus = false` | first Robux purchase bonus given |

## Which scripts touch which field (generated 2026-12-08 from NOW by a regex over `src/`; S = server, C = client; counts are mentions)
| Top-level field | Written in (server S / client C : file x times) | Read in |
|---|---|---|
| `Stats` | S:ServerTick x6, S:BuildCalculator x5, S:ActionFight x5, S:DataService x4, S:ActionRebirth x1 | C:StateWatcher x30, C:PageHub x19, S:ActionFight x17, C:PageHome x17, S:AnalyticsService x16, C:PageFight x13, S:ActionDungeon x12, S:ServerTick x11, C:RebirthView x10, S:ServerMain.server x8 |
| `Training` | S:ActionTrain x9, S:BuildCalculator x6, S:DataService x5, S:ServerTick x5, S:ActionCrew x3, S:ActionMisc x2, C:StateWatcher x1, C:PageTrain x1 | S:ActionTrain x18, C:StateWatcher x11, S:ServerTick x10, C:LiveUpdaters x9, C:PageHome x7, S:AchievementChecker x4, S:BuildCalculator x3, C:TickLoop x3, C:GameHelpers x2, C:WelcomeBack x2 |
| `Rerolls` | S:ActionDaily x3, S:MarketplaceHandler x2, S:ActionMisc x2, C:TickLoop x2, S:BuildCalculator x1, S:DataService x1, S:ServerTick x1, S:ActionCrew x1 | C:PageRerolls x8, C:PageShop x8, C:PageHub x5, C:Navigation x4, C:RerollsView x4, S:ActionDaily x3, S:ActionReroll x3, S:MarketplaceHandler x2, S:ServerTick x2, S:ActionMisc x2 |
| `Pity` | S:ActionReroll x3, S:DataService x1, S:ActionRebirth x1 | C:PageRerolls x8, S:ActionReroll x4, C:RerollsView x2, S:ActionRebirth x1 |
| `Timers` | C:TickLoop x3, S:ActionTrain x2, C:StateWatcher x2 | C:StateWatcher x9, C:PageHome x6, C:PageHub x6, C:TickLoop x4, S:ActionTrain x3, C:Navigation x2 |
| `Fishing` | S:BuildCalculator x10, S:ActionFishing x3, S:ServerTick x2, S:DataService x1, C:FishingView x1 | C:LiveUpdaters x24, S:ServerTick x8, C:FishingView x7, S:BuildCalculator x6, C:StateWatcher x6, S:ActionFishing x3, S:DataService x1, C:PageFishing x1 |
| `Build` | S:ActionReroll x15, S:ActionRebirth x6, S:BuildCalculator x1, S:DataService x1, S:ServerTick x1 | C:PageRerolls x36, S:ActionReroll x17, C:PageHome x12, C:PageHub x12, S:BuildCalculator x8, C:StateWatcher x7, S:AchievementChecker x6, S:ActionRebirth x6, C:RerollsView x5, C:BuildReveal x4 |
| `Inventory` | S:ActionRebirth x6, S:ActionFight x4, S:DataService x2, S:ActionCrew x2, S:ActionDungeon x2, S:ActionShop x2, S:BuildCalculator x1 | S:ActionCrew x7, S:ActionDungeon x7, S:ActionRebirth x6, S:ActionFight x4, S:ActionShop x4, S:BuildCalculator x3, S:ActionReroll x3, C:CrewView x2, C:GearView x2, S:ServerTick x1 |
| `Skills` | S:BuildCalculator x6, S:ActionReroll x5, S:ServerTick x3, S:DataService x2, S:ActionFight x2, S:ActionRebirth x2, C:StateWatcher x2, S:ActionSkills x1 | S:BuildCalculator x10, C:StateWatcher x10, S:ActionFight x8, S:ActionDungeon x7, S:ActionReroll x6, S:ActionRebirth x5, S:ServerTick x4, C:SkillsView x4, S:DataService x3, C:PageHub x3 |
| `Equipment` | S:ActionEquip x3, S:ActionRebirth x1 | C:StateWatcher x6, C:PageEquipment x4, S:ActionRebirth x3, S:AchievementChecker x2, S:ActionEquip x2, C:GearView x2, C:PageHub x2, S:BuildCalculator x1 |
| `Crew` | S:ActionCrew x10, S:MarketplaceHandler x8, S:DataService x6, S:BuildCalculator x4, S:ActionRebirth x3, C:StateWatcher x2 | S:ActionCrew x15, C:PageHub x9, S:DataService x6, S:ActionRebirth x6, C:StateWatcher x6, C:PageHome x6, S:BuildCalculator x5, C:PageCrew x5, S:AchievementChecker x4, S:MarketplaceHandler x4 |
| `Story` | S:ActionFight x17, S:ServerTick x8, S:DataService x3, S:ActionRebirth x1, C:PageHome x1, C:PageHub x1 | S:ActionFight x25, C:PageStory x25, S:ServerTick x14, S:BuildCalculator x11, C:GameHelpers x11, C:PageHome x10, C:PageFight x8, C:PageHub x8, C:RebirthView x6, S:ActionRebirth x5 |
| `Upgrades` | S:BuildCalculator x3, S:ActionRebirth x3 | S:BuildCalculator x5, C:PageHub x5, S:ActionRebirth x2, S:AchievementChecker x1, S:ServerTick x1, C:UpgradesView x1, C:PageUpgrades x1 |
| `Jobs` | S:ActionJobs x11, S:ActionMisc x1, S:ActionTrain x1 | S:ActionJobs x9, C:StateWatcher x8, C:LiveUpdaters x6, C:Navigation x6, C:PageHome x6, S:ActionTrain x5, C:JobsView x5, C:PageHub x4, S:BuildCalculator x2, C:PageJobs x2 |
| `Dungeon` | S:ActionDungeon x15, S:DataService x3, S:BuildCalculator x1, S:ServerTick x1, S:ActionRebirth x1, C:StateWatcher x1 | S:ActionDungeon x24, C:StateWatcher x5, S:DataService x3, C:DungeonView x3, C:PageHub x3, S:ActionFight x2, S:ActionRebirth x2, C:PageFight x2, S:BuildCalculator x1, S:ServerTick x1 |
| `Settings` | S:ActionMisc x3, S:ActionRebirth x1 | C:StateWatcher x7, S:ActionMisc x1, S:ActionRebirth x1 |
| `Haki` | S:ActionTrain x24, S:ServerTick x4, S:DataService x1, C:StateWatcher x1, C:PageTrain x1 | S:ActionTrain x36, C:LiveUpdaters x12, S:AchievementChecker x6, S:ActionDungeon x6, S:ActionFight x6, C:StateWatcher x6, S:BuildCalculator x4, C:PageHome x4, C:PageHub x4, C:SkillsView x2 |
| `Currency` | S:ServerTick x3, S:DataService x1, S:ActionGemShop x1, S:ActionRebirth x1, S:ActionRebirthShop x1 | S:ServerTick x3, S:ActionGemShop x2, S:ActionRebirthShop x2, C:Navigation x2, C:RebirthView x2, C:RobuxView x2, C:PageRebirth x2, C:PageRobux x2, S:DataService x1, S:ActionRebirth x1 |
| `RebirthShop` | S:BuildCalculator x3, S:ActionRebirthShop x3, S:ActionRebirth x1 | S:ActionRebirthShop x4, S:ServerTick x2, S:ActionDungeon x2, S:ActionFight x2, C:RebirthView x2, C:PageRebirth x2, S:BuildCalculator x1, S:ActionRebirth x1 |
| `Flags` | S:ActionMisc x16, S:ActionFight x4, S:ActionReroll x4, S:ActionJobs x2, S:ActionTrain x2, S:ActionUpgrades x2, S:BuildCalculator x1, S:ActionRebirth x1 | C:PageHub x11, C:StateWatcher x8, C:PageHome x7, S:ActionFight x6, S:ActionMisc x6, S:ActionReroll x4, C:Tutorial x3, C:PageFight x3, S:BuildCalculator x2, S:ActionJobs x2 |
| `Daily` | S:ServerTick x15, S:ActionDaily x11, S:ActionTrain x8, S:BuildCalculator x3, S:ActionCrew x3, S:ActionDungeon x3, S:ActionFight x3, S:ActionJobs x3 | C:PageHome x18, C:PageHub x18, S:ActionDaily x10, S:ServerTick x9, S:ActionTrain x8, S:AnalyticsService x4, C:DailyView x4, C:MoreDrawer x4, S:BuildCalculator x3, S:ActionCrew x3 |
| `Shop` | S:ServerTick x6, S:ActionShop x5, S:DataService x1, S:ActionRebirth x1 | S:ActionShop x4, C:PageShop x4, S:ServerTick x3, S:DataService x2, S:ActionRebirth x1, C:ShopView x1 |
| `ParadiseRebirth` | S:ActionRebirth x2 | S:ActionRebirth x2, S:BuildCalculator x1, S:ActionFight x1, C:RebirthView x1, C:PageRebirth x1, C:PageStory x1 |
| `Achievements` | S:AchievementChecker x2, S:ActionRebirth x1 | C:StateWatcher x4, S:AchievementChecker x2, C:PageAchievements x2, S:ActionRebirth x1 |
| `TotalBeliEarned` | S:ActionJobs x2, S:BuildCalculator x1, S:ServerTick x1, S:ActionDungeon x1, S:ActionFight x1, S:ActionGemShop x1, S:ActionRebirth x1, S:ActionTrain x1 | S:AchievementChecker x3, S:ActionJobs x2, C:JobsView x2, S:BuildCalculator x1, S:ServerTick x1, S:ActionDungeon x1, S:ActionFight x1, S:ActionGemShop x1, S:ActionRebirth x1, S:ActionTrain x1 |
| `TotalWins` | S:ActionFight x1, S:ActionRebirth x1 | S:AchievementChecker x3, S:AnalyticsService x2, S:ActionFight x1, S:ActionRebirth x1 |
| `TotalRolls` | S:ActionRebirth x1, S:ActionReroll x1 | S:AchievementChecker x1, S:ActionRebirth x1, S:ActionReroll x1 |
| `JobsCompleted` | S:ActionJobs x1, S:ActionRebirth x1, S:ActionTrain x1 | S:AchievementChecker x1, S:ServerTick x1, S:ActionJobs x1, S:ActionRebirth x1, S:ActionTrain x1, C:LiveUpdaters x1 |
| `FishCaught` | S:BuildCalculator x1, S:ActionRebirth x1 | C:LiveUpdaters x2, S:AchievementChecker x1, S:BuildCalculator x1, S:ServerTick x1, S:ActionRebirth x1, C:FishingView x1, C:PageHub x1 |
| `LastLogoutTime` | S:ServerMain.server x2 | S:ServerTick x1 |
| `ClaimedEvents` | S:ActionEvents x2, S:ActionMisc x2, S:DataService x1, S:ActionRebirth x1 | S:ActionEvents x2, S:ActionMisc x2, C:PageEvents x2, S:DataService x1, S:ActionRebirth x1 |
| `BattlePassXP` | S:EventService x3, S:DataService x1, S:ActionRebirth x1 | S:EventService x2, S:DataService x1, S:ActionRebirth x1, C:BattlePassView x1, C:PageBattlePass x1 |
| `BattlePassTier` | S:EventService x2, S:DataService x1, S:MarketplaceHandler x1, S:ActionGemShop x1, S:ActionRebirth x1 | S:EventService x4, S:ActionMisc x4, C:PageHome x2, C:PageHub x2, S:DataService x1, S:MarketplaceHandler x1, S:ActionGemShop x1, S:ActionRebirth x1, C:BattlePassView x1, C:DailyView x1 |
| `BattlePassClaimed` | S:ActionMisc x8, S:DataService x2, S:MarketplaceHandler x2, C:StateWatcher x2, S:ActionRebirth x1 | S:ActionMisc x8, S:DataService x4, C:StateWatcher x4, C:PageHome x3, C:PageHub x3, S:MarketplaceHandler x1, S:ActionRebirth x1, C:BattlePassView x1, C:DailyView x1, C:MoreDrawer x1 |
| `BattlePassFreeClaimed` | S:DataService x2, C:StateWatcher x2, S:ActionRebirth x1 | S:DataService x8, C:StateWatcher x4, S:ActionRebirth x1 |
| `BattlePassPremClaimed` | S:DataService x2, C:StateWatcher x2, S:ActionRebirth x1 | S:DataService x6, C:StateWatcher x4, S:ActionRebirth x1 |
| `BattlePassPremium` | S:MarketplaceHandler x2, S:DataService x1, S:ActionRebirth x1 | S:ActionMisc x3, S:DataService x2, C:BattlePassView x2, C:DailyView x2, C:PageHome x2, C:PageHub x2, S:EventService x1, S:MarketplaceHandler x1, S:ActionRebirth x1, C:MoreDrawer x1 |
| `HardPity` | S:ActionReroll x8, S:DataService x1, S:ActionRebirth x1 | C:PageRerolls x12, S:ActionReroll x8, C:RerollsView x2, S:DataService x1, S:ActionRebirth x1 |
| `FirstPurchaseBonus` | S:DataService x1, S:MarketplaceHandler x1, S:ActionRebirth x1 | S:DataService x1, S:MarketplaceHandler x1, S:ActionRebirth x1, C:RobuxView x1, C:PageRobux x1 |
| `Gamepasses` | S:MarketplaceHandler x27, S:ActionGemShop x2, S:ServerTick x1, S:ActionRebirth x1 | S:BuildCalculator x6, S:ServerTick x5, S:ActionReroll x4, S:MarketplaceHandler x3, S:ActionGemShop x3, S:ActionFishing x2, S:ActionRebirth x2, S:ActionTrain x2, C:ChooseSlot x2, C:FishingView x2 |
