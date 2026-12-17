# Phase 5 code map: where each economy system lives today

Verified line by line against the code on `economy-overhaul` at 07b3055 (code identical to cc2837a), 2026-10-26. Line numbers are approximate (~); re-grep the function name. Work in flight in other worktrees (P5-fix: server-decided first clears and a New World server gate; p5-model; p5-sim) is NOT in this map. "not found" means grep found nothing.
Paths: `SS` = `src/ServerScriptService/Server`, `RS` = `src/ReplicatedStorage`, `CL` = `src/StarterPlayer/StarterPlayerScripts/Client`.
Every currency write already goes through `SS/Rewards.lua`; `tools/tests/rewards_guard.luau` enforces it for `src/ServerScriptService` (2 allowlisted dev-only writes in DataService l.124-125). Rewards is plumbing only: the caller passes the final amount, `source` is a label, `ctx` is unused, `Rewards.spend` returns false and changes nothing when the balance is short.

## Currencies (Rewards choke point)
- `SS/Rewards.lua`: `Rewards.grant` (~l.28), `Rewards.spend` (~l.34), `holder` (~l.22), `FIELD` table (~l.10). Currencies: Beli, Gems, Bounty, `Rerolls.<Cat>`, RebirthCredits.
- Call sites (grant/spend count): MarketplaceHandler 16, ActionMisc 19, ActionFight 10, ActionDaily 5, ActionEvents 5, AchievementChecker 5, ServerTick 5, BuildCalculator 4, ActionGemShop 4, ActionCrew 3, ActionDungeon 3, ActionRebirth 3, ActionRebirthShop 3, ActionTrain 3, ActionJobs 2, ActionShop 2, ActionReroll 1, ActionUpgrades 1.
- Parked: ActionRebirth passes detached tables (`{Currency=..}` l.103, `{Rerolls=..}` l.108).

## Jobs and income
- `RS/Data/Progression.lua` `Progression.Jobs` (l.70).
- `SS/Actions/ActionTrain.lua` `TrainingSync` (l.11): client `DeltaTime` clamp (l.22), Physical XP curve `20000*L^1.75` (l.38), Haki XP (l.43-77), passive Bounty with 50k/day cap (l.128-137, spec says remove), job auto-cycle pays at most one cycle per sync (l.140-165, `grantBPXP` 75 at l.164). `SwitchTraining` l.171.
- `SS/Actions/ActionJobs.lua`: `StartJob` (l.9; switch payout l.34-37 skips arc/event mult), `CancelJob` l.55, `ClaimJob` (l.72; l.85-87 no arc mult).
- `SS/BuildCalculator.lua` `getBestUnlockedJob` (l.659), `getXPPerSecond` (l.679), `getMissionXPBoost` (l.687).
- Arc multiplier for jobs: 1.42 per boss, inline (ActionTrain ~l.150; client copy JobsView l.19).

## ServerTick: offline payout, return gift, gems, auto actions
- `SS/ServerTick.lua`: `awaySeconds` (l.29), `onLogin` (l.37), `step` (l.271), `refreshShop` (l.354). Called from `SS/ServerMain.server.lua` (`RF_LoadData` ~l.137, `onLogin` ~l.155; `step` once per second ~l.243; `refreshShop` every 300 s ~l.248-251).
- Return gift: tiers 20k/50k/100k/200k Beli x arc scale, 48 h away, max 4 per 28 days (l.43-80, grant l.73).
- Offline: caps `VIP_CAP_SECONDS` 8 h / `VIPP_CAP_SECONDS` 12 h (~l.89-105: `F2P_CAP_SECONDS` 4 h default, `VIP_CAP_SECONDS`, `VIPP_CAP_SECONDS`), `OFFLINE_RATE = 0.25` (l.88), Beli l.109-121 (cap = bestJobReward*3600), XP l.123-127, grant l.130. Offline ignores arc mult and events.
- `step`: UTC day reset (l.276-280), playtime and gem tick 1 per 60 s (l.289-295, grant "playtime"), auto-fish (l.299), auto-upgrade via RebirthShop.AutoUpgrade (l.320, spend l.342).

## Fishing
- `SS/Actions/ActionFishing.lua`: `GoFishing` (l.14, cooldown l.19-24, `rollFishCatch(state,3,3)`), `ToggleAutoFish` (l.32).
- `SS/BuildCalculator.lua`: `rollFishCatch` (l.136), `grantFishCatch` (l.169; `arcScale = 2.0 ^ clearedArcs` l.144; grants l.187-200; ignores `_BeliMult` and events).
- Client copy: `CL/FishingView.lua` (~l.20-27 `CATCHES` table, ~l.140 multiplier).

## Story fights and first clears (Repeat flag)
- `RS/Data/StoryArcs.lua` (`StoryArcs.Arcs` l.9; stage `FirstClear` and `Repeat` strings).
- `SS/Actions/ActionFight.lua`: `EnterFight` l.17, `InitFight` l.23 (stage lookup l.27-38, progress l.71-79, previous-stage check l.79), `IsRepeat = action.Repeat == true` (~l.139, inside the `state.Combat` setup at the end of `InitFight`; CLIENT-SUPPLIED), `TakeTurn` l.147, win block l.203-372: `isFirstClear` l.212, reward string l.213, Beli l.227, Bounty l.229, `HighestStageCleared` only when first clear and not repeat (l.230), rerolls l.238-246, drops l.250, boss l.287-288, `BossCleared` l.371-372. `grantBPXP` 120 (l.202). `FleeCombat` l.415.
- First clear is decided by `isFirstClear = HighestStageCleared < stageId` (~l.212), which ignores `IsRepeat` for the reward string and Beli/Bounty. `IsRepeat` only blocks recording `HighestStageCleared` (~l.230), drops (l.250), boss flag (l.287) and milestone (l.323). So a client sending `Repeat=true` on an uncleared stage is paid the FirstClear reward string again on every win and the stage is never recorded. Server-only decision (no client flag): not found on this branch (P5-fix is building it).
- Best-ever story stage field (survives rebirth): not found on this branch (`Story.Progress` is wiped by rebirth; P5-fix adds `Story.BestStageEver`).
- Second boss branch at ~l.368-372 (`BossCleared`, `HighestStageCleared`) also guarded by `not isRepeat`.
- Skip / auto-clear below the record: not found.
- State: `RS/Data/DefaultState.lua` ~l.134-138 `Story.Progress[arc] = {HighestStageCleared, BossCleared}`.

## Dungeons
- `RS/Data/Progression.lua` `Progression.Dungeons` (l.232), `DungeonMilestones` (l.352), `DungeonRarityWeights` (l.362).
- `SS/Actions/ActionDungeon.lua`: `ARC_SCALING` (l.14), `getMilestone` l.49, `rollDungeonDrop` l.60, `applyRunRewards` l.160 (rerolls l.185), `InitDungeon` l.215, `InitDungeonFight` l.270 (def `floor*0.4` cap 55 l.296, arc scale l.303-306, milestone mult l.312), `DungeonTakeTurn` l.393, `onDungeonFightEnd` (forward-declared l.10, assigned ~l.435; floor Beli `BaseBeli*(1+0.15*floor)` l.453, Bounty `*(1+0.20*floor)` l.457 skips `_BountyMult`, grants l.528-530, `grantBPXP` 150 l.525), `RetreatDungeon` l.553, `UpdateAutoSalvage` l.610.
- Dungeon depth record: the field exists, `state.Dungeon.DeepestFloor[dungeonId]` (per dungeon; set ~l.192-197 in `applyRunRewards` and ~l.513-517 in `onDungeonFightEnd`; default `RS/Data/DefaultState.lua` ~l.179), and `ActionRebirth` keeps it (`kept.DeepestFloor` ~l.60, restored ~l.136). No rebirth rule reads it yet. Rewards inside a run accumulate in `run.Accumulated*` and are granted at run end.

## Crew
- `RS/Data/Crew.lua` (`Crew.Members` l.11).
- `SS/Actions/ActionCrew.lua`: `EquipCrew` l.10, `UnequipCrew` l.35, `DeployCrewMission` l.56 (spend Beli l.94), `CollectCrewMission` l.115 (Beli roll l.140, grant l.143, reroll reward l.165-169, XP boost l.175).
- Bonuses into power: `BuildCalculator._applyCrewBonuses` (l.352). `_StaminaMult` (set ~l.458) and `_CrewSpeedMult` (set ~l.500) are written and read nowhere else (only `DataService` ~l.203 strips `_StaminaMult` on save). `RebirthShop._JobSpeedMult` (~l.498, Job Efficiency I/II) is also set and never read (spec section 10).

## Daily, playtime, challenges
- `RS/Data/Progression.lua`: `DailyRewards` (l.161), `PlaytimeTiers` (l.175), `DailyTaskPool` (l.186), `DailyInfo` (l.414).
- `SS/Actions/ActionDaily.lua`: `ClaimDailyStreak` l.9 (grants l.48-54, BP XP `100+day*25` l.59), `ClaimPlaytimeReward` l.65 (l.92-98), `ClaimDailyTask` l.105 (l.143, BP XP l.149).
- Playtime counter: `ServerTick.step` l.289.

## Battle Pass and events
- `RS/Data/LiveContent.lua`: `Events` (l.42), `BattlePass` (l.101; MaxTier 30, XPPerTier 12000), `Achievements` (l.10).
- `SS/EventService.lua`: `isEventActive` l.11, `getEventMultiplier` l.18, `grantBPXP` l.25.
- BP XP sources: ActionJobs l.98 (15), ActionFight l.202 (120), ActionDungeon l.525 (150), ActionReroll l.160 (25/roll), ActionDaily l.59/149, ActionTrain l.164 (75).
- Event multiplier read in: ActionJobs l.86, ActionTrain (Haki XP l.43-71, job pay l.153). Not read by fishing, offline, dungeon Bounty.
- `SS/Actions/ActionMisc.lua`: `claimBattlePass*` l.156-213, `BuyBattlePassPremium` l.213, `SkipTier` ~l.236 only prompts the Robux purchase and DOES check MaxTier; the tier is added in `MarketplaceHandler` ~l.129-132 (clamped with `math.min(..., maxTier)`). The unclamped Skip Tier is the gem version: `ActionGemShop` ~l.87-89 `BattlePassTier + 1`. `SS/Actions/ActionEvents.lua` `ClaimEventReward` l.11. `ActionMisc.claimEventReward` (lowercase, ~l.123, grants l.136-140) is a second event-claim path; `ActionMisc.RedeemCode` (~l.35, rerolls grants l.61-64) grants promo-code rerolls.

## Upgrades and prices
- `RS/Data/Progression.lua` `Progression.Upgrades` (l.21; `BaseCost`, `GrowthRate`).
- `SS/Actions/ActionUpgrades.lua` `BuyUpgrade` (l.8; cost `floor(BaseCost*GrowthRate^lvl)` l.50 and l.58, spend l.52).
- Bonuses: `BuildCalculator._applyUpgradeBonuses` (l.274), `getUpgradeLevel` l.71, `setUpgradeLevel` l.78.
- Client copy: `CL/UpgradesView.lua` `costOf` (l.51).

## Gear shop
- `SS/BuildCalculator.lua` `generateShopSlots` (~l.795; `SHOP_RARITY_PRICE` ~l.44, used ~l.819), `getArcRarityGate` l.770.
- `SS/Actions/ActionShop.lua`: `BuyShopItem` l.9 (spend l.20), `RefreshShop` l.31 (`REFRESH_COST`, spend l.50). Timer: `ServerTick.refreshShop` l.354 and ServerMain 300 s.
- Data: `RS/Data/Pools.lua` `Pools.Equipment` (l.286). Client copy: `CL/ShopView.lua` l.32-36 (`50000 * 1.42^cleared`).

## Rebirth and the Rebirth Shop
- `RS/Data/Progression.lua` `RebirthRules` (l.94: `NeedBeli` 200M, `NeedBounty` 1M, doubling per rebirth; `ArcGates` l.99; `Multipliers` l.111; `CurrentBonuses` l.119 / `NextBonuses` l.125).
- `SS/Actions/ActionRebirth.lua` `Rebirth` (l.10): gate check l.20-32, saved fields l.65, credits l.101-103, shop fortune l.108, rerolls +5 per type l.140, restore l.147, toast l.180. Training wipe: `ActionRebirth` clears the whole state (~l.113 `for k in pairs(state) do state[k] = nil end`, then defaults) and restores only what was saved in `kept` (~l.41-61) and the `saved*` locals (~l.63-86): rollables, gear, crew, skills, DeepestFloor, rerolls, pity, gamepasses, flags, currency, Paradise, Battle Pass, daily, shop, RebirthShop, 25% (or 100% with KeepT1Upgrades) of T1 upgrades. Training, Haki, Story, Jobs, Fishing, Beli, Bounty are NOT restored, so they reset. Records-based points, 20 rolls, x1.3, keep-training: not found (to build).
- `SS/BuildCalculator._applyRebirthAndFinal` (l.416): `effectiveRebirths` halves after 10 (l.424), additive XP/Beli/Bounty/HP per rebirth (l.426-432). Rebirth Shop effects block l.469-500 (`_JobSpeedMult` l.498, `_CrewSpeedMult` l.500).
- `SS/Actions/ActionRebirthShop.lua` `BuyRebirthShopItem` (l.36; prices in code: `ONE_TIME_ITEMS` l.8, `STACKABLE_ITEMS` l.24). State: `RS/Data/DefaultState.lua` l.211. Prices are not in a data file.
- Client: `CL/RebirthView.lua` (l.111 gates, l.116 cost), `CL/Pages/PageRebirth.lua` (l.511), `PageHome` l.87/262, `PageHub` l.85/700, `CL/RebirthCinematic.lua`.

## Paradise Rebirth
- `RS/Data/Progression.lua` `ParadiseRebirthRules` (l.139: needs all 12 arcs of `NeedAllArcs` (boss cleared, incl. Great Prison / Navy HQ) + 50M Bounty; +15% ATK/HP).
- `SS/Actions/ActionRebirth.lua` `ParadiseRebirth` (l.190). Bonus applied in `BuildCalculator` ~l.503-506 (`_applyRebirthAndFinal`).
- New World gate: client only (`CL/Pages/PageStory.lua` l.272-273). Server gate in ActionFight/ActionDungeon: not found.

## Gacha (rolls, luck, pity)
- `RS/Data/Pools.lua`: `RarityRates` (l.10), `LuckLevels` (l.24; thresholds 40/80/130/200), Bloodlines l.35, Styles l.108, Fruits l.170, Weapons l.234.
- `SS/BuildCalculator.lua`: `getLuckLevel` (l.698), `rollWithLuck` (l.717), `rollFromPool` (l.762).
- `SS/Actions/ActionReroll.lua`: `VALID_MULTI_COUNTS` l.10, `Reroll` l.62 (pity l.79-83, `HARD_PITY` 50/200/500 l.88, sub-rolls l.97, hard pity l.113-135, BP XP l.160), stash fns l.206-322.
- Client copy of odds: `CL/RerollsView.lua` ~l.53 `adjustedRates` (rarity rates after luck). Per-item odds shown at purchase: not found.

## Power assembly (BuildCalculator)
- `SS/BuildCalculator.lua` `applyBuildBonuses` (l.545), helpers in order: training l.221, Haki l.230, build items l.247, upgrades l.274, crew l.352, equipment l.393 (CritBonus/SpeedBonus/AntiDodge ignored), rebirth+final l.416, skill synergies l.515.
- Passives and skills: `getActivePassives` l.102, `canUseSkill` l.123.

## Enemies (StoryArcs, dungeon scaling)
- Story: authored HP/DMG per stage in `RS/Data/StoryArcs.lua`; no runtime scaling (ActionFight comment "Arc scaling REMOVED" ~l.132). `Economy.stageThreat`: not found (Economy.lua does not exist yet).
- Dungeon: `ActionDungeon.ARC_SCALING` l.14, `InitDungeonFight` l.270-313. Client mirror: `CL/DungeonView.lua`.
- Fight setup `ActionFight.InitFight` l.23 (arc index passed to resolver).

## Caps (CombatResolver)
- `RS/Shared/GameConstants.lua`: `CRIT_MULT` 1.75, `CRIT_CAP` 0.65, `DODGE_CAP` 0.55, `DEFENSE_CAP` 0.75, `DOT_RATE`.
- `src/ServerStorage/CombatResolver.lua`: `resolve` l.229, `initSession` l.246, `processTurn` l.391; defense cap ~l.660/736/819-820, crit cap ~l.662-663, dodge cap ~l.825-840 (all `GameConstants.*_CAP`). Client: only `CL/DungeonView.lua` ~l.86 reads `DEFENSE_CAP` (its own mirror). Pages show uncapped stats; a shared `capStat`: not found.

## Tutorial
- Server: `SS/Actions/ActionMisc.lua` `CompleteTutorial` (l.75; +150K Beli, +5 rerolls each), `ResetTutorial` l.98. Flags `IntroSeen` / `TutorialComplete`: `RS/Data/DefaultState.lua` l.238/243.
- Client: `CL/Tutorial.lua` (236 lines), `CL/IntroSplash.lua`, `StateWatcher`, `PageHome`, `PageHub`.

## Analytics
- `SS/AnalyticsService.lua`: `logEvent` l.122, `onPlayerJoin` l.216, `logStageClear` l.289, `logRebirth` l.323, `logBeliEarned` l.345, `logReroll` l.366, `logDungeonRunEnd` l.517. Wired in ServerMain (require l.34, `services.Analytics` l.105, `onPlayerJoin` l.173, `onPlayerLeave` l.261). Actually CALLED by game code: only `logStageClear` (`ActionFight` ~l.182), `logRebirth` (`ActionRebirth` ~l.117) and `logReroll` (`ActionReroll` ~l.192). `logBeliEarned`, `logDungeonRunEnd`, `logCombatEnd`, `logJobComplete`, `logShopPurchase`, `logReturnGift`, `logDailyStreak` etc. are defined but have no caller.
- Roblox built-in funnel / economy / progression events: not found.

## MarketplaceHandler and gem shop
- `SS/MarketplaceHandler.lua`: `init` l.14 (`ProcessReceipt` l.49; product grants l.62-116; BP premium purchase ~l.125-149 incl. `grantReward` l.137-143), `checkGamepasses` l.163. Data: `RS/Data/Monetization.lua`.
- `SS/Actions/ActionGemShop.lua` `BuyWithGems` (l.36; spend l.64/77, grants l.84/92). Gems still buy game passes (spec section 10).
- Client: `CL/RobuxView.lua` (l.21 copy of gem-shop tables), `CL/Pages/PageRobux.lua`.

## Client pages that copy server formulas
- `CL/TickLoop.lua` l.72, l.95 (Physical and Haki XP curves; Haki disagrees with the server: client next-level XP `20000*L^1.75` ~l.95, server `20000*L*(L+1)` in `ActionTrain` ~l.49/65/77; the client rate also leaves out the server's event multiplier).
- `CL/LiveUpdaters.lua` l.1018, l.1032 (Haki XP to next).
- `CL/JobsView.lua` l.19 (`ARC_PAY = 1.42`), `CL/ShopView.lua` l.32-36, `CL/UpgradesView.lua` l.51, `CL/FishingView.lua` ~l.20-27/140, `CL/DailyView.lua` l.2/17, `CL/CrewView.lua` l.3, `CL/DungeonView.lua` l.3/~336, `CL/RerollsView.lua` ~l.53, `CL/RobuxView.lua` l.21/132, `CL/RebirthView.lua` l.111-116, `CL/Pages/PageRebirth.lua` l.511, `PageHome` l.87/262, `PageHub` l.85/700.

## Simulator files that must follow when game code changes
- `tools/sim/ledger.lua` `LABEL_OF` (l.58): action type to income/spend label; new or renamed actions and Rewards sources must be added or the ledger fails.
- `tools/sim/behavior.lua` (1451 lines): player decisions per action; update when an action changes its arguments or availability (skip, rebirth rule).
- `tools/sim/progression.lua` (651 lines): runner, login/logout, per-day loop; update with ServerTick or login changes.
- `tools/sim/stubs.lua` (245 lines): fake services and player; update when a module gains a new `services` dependency or require.
- Also check: `tools/sim/model.lua` and `designs/week.json` (paper model), `tools/sim/replay.lua` and the golden pin (`tools/tests/golden/replay.txt`, checked by `tools/tests/replay_golden.lua`).
