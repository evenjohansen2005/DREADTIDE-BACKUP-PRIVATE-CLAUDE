# 12. The server: how a player action becomes a saved change

Read in full (NOW): `ServerMain.server.lua` (299), `ActionRouter.lua` (117), `ServerTick.lua` (363), `DataService.lua` (281), `Rewards.lua` (41), `ReplicatedStorage/Data/DataIndex.lua` (75), `Shared/GameConstants.lua` (59), `Shared/Clock.lua` (36), `Shared/Rng.lua` (45), `Shared/Utils.lua` (129), `Shared/Economy.lua` (203).
ORIG differences: in ORIG `ServerMain.server.lua` was 660 lines and held everything that is now in `ServerTick.lua`; `Rewards`, `Clock`, `Rng`, `Economy`, `ServerTick` did not exist (currency was changed in place, time was `os.time()`, randomness `math.random`). The moves were made "unchanged in meaning" (ServerTick header). Exact diffs: `18-branches-changes.md`.

## 12.1 Remotes (folder `ReplicatedStorage.Remotes`, created by ServerMain)
| Remote | Kind | Use |
|---|---|---|
| `LoadData` | RemoteFunction | client asks for its save once; returns the whole state |
| `Action` | RemoteEvent (client to server) | every player action: a table `{Type = "...", ...}` |
| `StateUpdate` | RemoteEvent (server to client) | the whole state, or a partial table, after each action and from ticks |
| `Toast` | RemoteEvent | `{Text, Color}`; colours used: RED, GOLD, TEAL, MUTED, GREEN, BLUE, PURPLE, LEGENDARY, MYTHICAL, SECRET |
| `CombatLog` | RemoteEvent | fight log lines |
| `ArcCleared` | RemoteEvent | the arc-cleared cinematic |
| `HakiUnlock` | RemoteEvent | the Haki-unlock cinematic |
| `LeaderboardData` | RemoteEvent (both ways) | client asks, server answers with the boards |
| `Announce` | RemoteEvent (to all clients) | server-wide lines (Mythical and Secret rolls) |

## 12.2 Loading a player (`RF_LoadData.OnServerInvoke`)
1. If the save is already in memory, return it (a second call would roll back progress and pay offline earnings again).
2. `DataService.load`: up to 3 tries on `PlayerDS:GetAsync("player_" .. UserId)` (waits 2 s, 4 s). **If it fails, the player is kicked** with "We couldn't load your save right now. Your progress is safe, please rejoin in a minute." (never a fresh save over a failed load). No data at all = `CreateState()`.
3. Loaded data: `runMigrations` (save version 1; migration 0 adds `ClaimedEvents`, Battle Pass fields, `HardPity`, `FirstPurchaseBonus`, `Shop.LastManualRefresh`), `mergeDefaults` with the template (new fields appear in old saves), number keys repaired on every load for the three Battle Pass claim tables, `Crew.Equipped` (padded to 4 with `false`) and `Skills.Equipped`.
4. Unless DEV_MODE: `MarketplaceHandler.checkGamepasses`, then `BuildCalculator.applyBuildBonuses`.
5. `ServerTick.onLogin` (below).
6. Leaderboard update in the background; a Roblox `leaderstats` folder: Beli (text, `Utils.fmt`), Bounty (text), Arc (text), Rebirths (number), refreshed every 5 s.
7. `Analytics.onPlayerJoin`.
DataStore: **`PirateOdyssey_v1`**, key `player_<UserId>`. `DEV_MODE = false` (when true, every session starts from a rich test save: 5,000,000 Beli, 1,000,000 Bounty, 2 rebirths, cleared through Execution Port, 20 rolls of each type, luck counters at 95, four crew, Physical 25, Armament and Observation 50).

## 12.3 Login work (`ServerTick.onLogin`)
- **Return gift**: if the last login was 48 hours or more ago and fewer than 4 gifts were given in the current 28-day window. Days absent >= 8: 200,000 Beli and 3 rolls of every type; >= 6: 100,000 and 2; >= 4: 50,000 and 1; else 20,000 and 1. Beli is multiplied by 1.42 ^ (bosses cleared). Stored as `state._returnGift {DaysAbsent, Beli, Rerolls}` for the Welcome Back card.
- **Offline earnings**: only if the save has logged out before and was away at least 60 s. Seconds are capped at 4 h (VIP 8 h, VIP+ 12 h). Beli = best unlocked job's reward / duration x `Economy._BeliMult` x 0.25 x seconds, capped at the job's reward x 3,600. XP = `getXPPerSecond` x 0.25 x seconds into Physical only, with level-ups (`PhysicalXPToNext = floor(20000 x level^1.75)`). Payload `state._offlinePayload {secondsAway, realSecondsAway, beliEarned, xpEarned, returnGift}`. Known defect noted in the file: a stale payload from an earlier session can be sent again.
- A fight in progress is dropped (`state.Combat = {Active = false}`).
- Old-save repairs: Haki table, Dungeon table, `Build.Stored2`, Haki unlock flags copied from `Training.HakiUnlocked`, missing stats (Speed set to 10 if missing), tutorial flags (if `TutorialComplete` or `IntroSeen` then the First* flags are set; FirstJobDone needs a completed job), an invalid `Story.CurrentArc` resets to East Blue Dawn stage 1, a beaten boss with the arc not advanced advances it, at least one equipped move ("Jab").
- `applyBuildBonuses`, `Training.XPPerSecond`, and a first gear shop if empty (`RefreshTime = now + 300`).

## 12.4 An action (`ActionRouter.handle`)
- Client fires `Action` with `{Type=...}`. Special case handled in ServerMain: `AFKRejoin` saves and teleports the player back into the same server.
- Rate limits: 0.15 s between any two actions; per type: Reroll 1.0 s, BuyUpgrade 0.5, RefreshShop 30, DeployCrewMission 2, CollectCrewMission 1, BuyShopItem 0.5, ClaimEventReward 1. A limited action still answers with a state push so the client's "pending" flag clears.
- **Every function on an action module is a client-callable action** (`registerAll`). Modules: ActionReroll, ActionFight, ActionTrain, ActionEquip, ActionSkills, ActionCrew, ActionUpgrades, ActionJobs, ActionFishing, ActionRebirth, ActionDaily, ActionShop, ActionDungeon, ActionMisc, ActionEvents, ActionGemShop, ActionRebirthShop. (The full list of action names is filled in section 12.8 as each module is read.)
- The handler runs in a pcall with `(state, action, player, services)`. On an error the player sees a red toast "Server error: ..." (first 80 characters).
- Unless the handler set `state._handledUpdate` (fight turns do their own pushes): achievements are checked, then the whole state is pushed to the client.
- `services` = PrototypeData (the DataIndex), CombatResolver, Utils, GameConstants, DataService, LeaderboardService, EventService, BuildCalculator, AchievementChecker, the remotes, Analytics.

## 12.5 Every second and every minute (Heartbeat in ServerMain)
- **Every 60 s**: save every online player.
- **Every 5 s**: refresh `leaderstats`.
- **Every 1 s** per loaded save, `ServerTick.step(state, 1, ctx)`:
  - UTC day change (`floor(now/86400)` differs from `Daily.DayStartTime`): playtime seconds, claimed playtime tiers, passive bounty of the day, daily task progress and task claims are reset.
  - Playtime +1 s; **1 gem per 60 s online**.
  - **Auto-fish** (gamepass, and not switched off): when the cooldown (`Fishing._Cooldown` or 5 s) has passed, `rollFishCatch(state, 3, 3)` and `grantFishCatch`; a gear drop toasts "Rare catch! <item>"; a partial state push.
  - **Auto-upgrade** (rebirth shop perk): buys the cheapest affordable upgrade (tier 1 always, tier 2 at 6 bosses cleared, tier 3 at 15), one per second, cost `floor(BaseCost x GrowthRate^level)`.
- **Every 300 s**: a free gear shop refresh for everyone online (`generateShopSlots`).
- Not in `step` (they live in ActionTrain's `TrainingSync`, driven by the client): job payouts, training XP, the Bloodline timer, passive bounty.

## 12.6 Saving (`DataService.save`)
A deep copy of the state with these removed: `Combat`, `Dungeon.ActiveRun`, `Currency._gemAccum`, `Economy`, and the computed fields `Training._XPMult/_HakiXPMult/XPPerSecond`, `Fishing.LuckBonus/_Cooldown`, `Skills._DMGMult`, `Build._FruitPassiveMult`, `Crew._StaminaMult`, `Stats._RebirthBoost`, `Dungeon._Endurance`. `SetAsync` (no session lock). Debug warnings about Battle Pass claims are printed on every save and load.
On leaving: `LastLogoutTime = Clock.now()`, save, wait 1 s, clear memory. On shutdown: save everyone, wait 5 s.

## 12.7 Shared helpers
- `Utils.fmt(n)`: below 1,000 the whole number; 1.0K; from 999,500 "1.0M"; "1.00B"; "1.00T"; "1.00Q" from 1e15. `fmtTime` "MM:SS". `fmtEta` "45s" / "3m" / "3m 20s". `rarityColor`, `deepFind`, `findInPool`, `clearChildren` (keeps instances with attribute `Persistent`), `cleanText`.
- `GameConstants`: `MAX_ROUNDS = 999`; crit multiplier 1.75, crit cap 0.65, dodge cap 0.55, defense cap 0.75 (read from `Economy.K.caps`; in ORIG these were literals, see `06-combat.md`); `DOT_RATE = {Burn 0.35, Bleed 0.30, Poison 0.08}` ("DoT damage as % of attacker's base Damage"); logo image `rbxassetid://78533891005367`; music `rbxassetid://106628806067882` ("King of the Pirate (One Piece Lofi)") and `rbxassetid://77799837126623` ("Share the World (One Piece OP 11 Lofi)"); `SEASON_NUMBER = 1`; `IS_PHONE` (touch without keyboard and the smaller screen side under 700 px); `rSize(pc, mobile)`; `DEBUG_RESET_TUTORIAL = false`.
- `Clock.now()` = `os.time()` (a Studio-only override for simulators). `Rng.next()` / `Rng.int(a,b)` (Studio-only seeding). `Rewards.grant/spend(state, currency, amount, source)` for Beli, Bounty, Gems, RebirthCredits and `Rerolls.<Type>`: plain add and subtract; `spend` returns false and changes nothing when the balance is short.
- `DataIndex` exposes all data as one table (called `PrototypeData` everywhere): DefaultState, CreateState, RarityRates, LuckLevels, Bloodlines, Styles, Fruits, Weapons, Equipment, Crew, Skills, StoryArcs, UpgradeCategories, Upgrades, Jobs, RebirthRules, ParadiseRebirthRules, DailyRewards, PlaytimeTiers, DailyTaskPool, getDailyTasks, Dungeons, DungeonMilestones, DungeonRarityWeights, HakiTracks, DailyInfo, Gamepasses, GamepassIds, Products, ProductIds, PromoCodes, CurrentSeason, Achievements, Events, BattlePass.

## 12.8 `Economy.lua` (NOW only; the overhaul's knobs; "NOTHING in the game requires this module yet" except the stat caps)
`Economy.K`, the planned numbers (sources: `tools/sim/designs/week.json` = "the owner's one-week design", then the economy spec section 14):
- `nominal`: 5 Beli/s at the start, x2.6 per arc.
- `rebirth`: x1.3 power per rebirth for the first 3 ("prestige"), Paradise x1.15, replayed stages are skipped when power is 2x their threat, 4 points per new stage, +5 rolls per type, **gates: rebirth N needs the boss of global stage 37 (Desert Kingdom), 49 (Shipwright City), 68 (Great Prison)**, Paradise needs 50,000,000 Bounty.
- `offline`: free 50% for 4 h, VIP 60% for 8 h, VIP+ 75% for 12 h. `afkPay = 1`.
- `timeOnlyCap` per UTC day: 30 gems, 2 Bloodline rolls, 12,000 Battle Pass XP.
- `sources` in seconds of income: fish cast 4, stage first clear 180, repeat 20, boss first 900, dungeon floor 60 x (1 + 0.05 x floor), crew missions 720 / 2,400 / 4,320, daily streak day N x 600.
- `prices` in minutes of income: upgrade level 1 0.5 and max 180; gear Common 5, Uncommon 10, Rare 20, Epic 40, Legendary 90, Mythical 180; restock 600 s; Beli pack 120.
- `rarityBudget` Common..Secret 1.00, 1.08, 1.17, 1.30, 1.45, 1.62, 1.85; `gearBudget` 1.00 .. 1.25.
- `caps`: crit 0.65, crit multiplier 1.75, dodge 0.55, defense 0.75. `maxRounds = 40`.
- `gacha`: weights 44, 28, 17.5, 8, 2.0, 0.45, 0.05; hard pity Legendary 50, Mythical 260, Secret 3,000; luck = 1 + 2 x (dry / hardPity)^2; 10 gems per roll.
- `determination`: +4% per loss, +8% per quarter of the wall's target time past it, cap 50%.
- `start`: damage 25, HP 250, crit 5%, speed 100. `onboarding`: fight 1 pays 100 Beli, first upgrade costs 60 and gives +20% damage, first fish 40, first boss 1,500; guaranteed minimum first roll: Fruit Rare, Style / Weapon / Bloodline Uncommon.
- `bands`: a wall lasts at most 5 minutes in arcs 1-3, 20 minutes in 4-9, one session in 10-13, half a day in 14-18.
Functions: `stageIndex`, `arcOf`, `arcProgress` (global stage 1..93), `income(p)`, `roundPrice` (2 significant digits, never below 10), `price(minutes, p)`, `rarityBudget`, `gearBudget`, `capStat`, `defenseReduction(def) = min(def/(def+100), 0.75)`, `power(stats)` = effective damage x effective HP, `legacy`, `offlinePay`, `timeOnlyRemaining`, `determination`. Not built yet (they raise an error): `stageThreat`, `floorThreat`, `jobRate`, `incomeMults`, `upgradeCost`, `bestUpgrade`, `rollWeights`, `itemOdds`.

## 12.9 Every action name (filled as the action modules are read)
- ActionReroll: `Reroll`, `StoreStash`, `SwapStash`, `ClearStash`, `SwapStash2`, `StoreStash2`, `ClearStash2` (see `04-rolls.md`).
- ActionFight: `InitFight`, `TakeTurn`, `FleeCombat`, `EnterFight` (dead) (`06-combat.md`).
- ActionDungeon: `InitDungeon`, `InitDungeonFight`, `DungeonTakeTurn`, `RetreatDungeon`, `ToggleAutoFight`, `UpdateAutoSalvage`, `FleeDungeon` (= retreat), `PickDungeonBuff` and `DungeonRest` (do nothing) (`09-gear-dungeons.md`).
- ActionTrain: `TrainingSync`, `SwitchTraining` (`08-income.md`, `07-power-progression.md`).
- ActionJobs: `StartJob`, `CancelJob`, `ClaimJob`. ActionFishing: `GoFishing`, `ToggleAutoFish`. ActionDaily: `ClaimDailyStreak`, `ClaimPlaytimeReward`, `ClaimDailyTask` (`08-income.md`).
- ActionUpgrades: `BuyUpgrade`. ActionRebirth: `Rebirth`, `ParadiseRebirth`. ActionRebirthShop: `BuyRebirthShopItem` (`07-power-progression.md`).
- ActionSkills: `EquipSkill {Slot, SkillName}` (29 lines): the move must belong to the current build ("<move> doesn't belong to your current build."), a move cannot sit in two slots ("<move> is already in Slot N!"), a nil name clears the slot; toast "Equipped: <move>" / "Slot N cleared".
- ActionEquip: `EquipItem`, `UnequipItem`. ActionShop: `BuyShopItem`, `RefreshShop` (`09-gear-dungeons.md`).
- ActionCrew: `EquipCrew`, `UnequipCrew`, `DeployCrewMission`, `CollectCrewMission` (`10-crew.md`).
- ActionGemShop: `BuyWithGems`. ActionEvents: `ClaimEventReward`. ActionMisc: `SetUIFlag`, `toggleMusic`, `toggleSFX`, `SaveSettings`, `RedeemCode`, `CompleteTutorial`, `ResetTutorial` (debug), `claimEventReward`, `claimBattlePass`, `claimBattlePassFree`, `claimBattlePassPremium`, `BuyBattlePassPremium`, `SkipTier`, `RequestLeaderboard`, `DismissTip` (`11-shop-live.md`).
- Handled before the router: `AFKRejoin`.
