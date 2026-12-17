# 8. Income and daily rewards: jobs, fishing, the 5-second sync, daily streak, playtime, challenges

Read in full (NOW): `Actions/ActionTrain.lua` (194), `Actions/ActionJobs.lua` (101), `Actions/ActionFishing.lua` (37), `Actions/ActionDaily.lua` (152), `EventService.lua` (50), `Progression.lua` (daily tables), the fishing functions of `BuildCalculator.lua`. Offline pay and the return gift are in `12-server.md` section 12.3.
"B" below = the number of arcs whose boss is cleared this run (0-18).

## 8.1 The 5-second heartbeat of an online player: `TrainingSync`
The client sends `{Type="TrainingSync", DeltaTime}` about every 5 s. The server trusts at most (seconds since the last sync + 1). In this one action:
1. Daily task progress `TrainMinutes += dt/60`.
2. **Training XP** to whichever track is selected (`Haki.TrainingType`): see `07-power-progression.md` section 7.5.
3. **Haki unlocks** by Physical level: 10 Armament (toast "Armament Haki unlocked!"), 20 Observation ("Observation Haki unlocked!"), 25 Conqueror ("Conqueror's Haki unlocked!"); each fires the `HakiUnlock` cinematic.
4. **The free Bloodline roll timer**: `Timers.BloodlineRemaining` counts down by dt; at 0 the player gets +1 Bloodline roll and the timer restarts at 1,800 s (900 s with the gamepass "Fast Bloodline Timer"). It only runs while syncs arrive (online).
5. **Passive Bounty**: `floor(dt x 2 x _BountyMult)`, at most 50,000 a day ("to prevent AFK rebirth exploit").
6. **The job pays by itself**: if the active job's duration has passed, pay `floor(Reward x _BeliMult x 1.42^B x event multiplier "beli_boost")`, count `JobsCompleted`, daily task `JobsDone +1`, Battle Pass XP 75, and restart the job. At most one payout per sync (so a 10 s job pays about every other sync at best).
`SwitchTraining {TrainingType}`: Physical, Armament, Observation or Conqueror; a locked Haki answers "<X> Haki not unlocked yet."; sets `Flags.FirstTrainDone`; toast "Training switched to <type>".

## 8.2 Jobs (`ActionJobs`)
One job at a time. The list and rewards: `07-power-progression.md` 7.3. A job is unlocked when its `UnlockArc` boss is cleared ("Job locked! Defeat the required boss first.").
- `StartJob {JobName}`: if another job was active and finished, pays it `floor(Reward x _BeliMult)` (no arc scaling; toast "<Job> complete! +N Beli"); starts the new job (toast "Started: <Job>"); sets the tutorial flag `FirstJobDone`.
- `CancelJob`: clears the job (fields set to `false`, toast "Cancelled: <Job>"; "No active job to cancel.").
- `ClaimJob` (the manual Claim button): only when finished ("Not done yet! (Ns left)"); pays `floor(Reward x _BeliMult x event)` **without the 1.42^B**; clears the job; daily task +1; Battle Pass XP 15; toast "Job done! +N Beli".
Three different payout formulas exist for the same job (auto, manual, on switch): a known flaw.

## 8.3 Fishing (`GoFishing`, `BuildCalculator.rollFishCatch` / `grantFishCatch`)
Cooldown `Fishing._Cooldown` = max(3, 5 - reductions) seconds ("Wait Ns before casting again."). Catch table (weight; Beli before the streak):
| Catch | Weight | Beli |
|---|---|---|
| Old Boot | 120 | 0 |
| Small Fish | 380 | 10,000 x FishMult x 2^B |
| Reef Fish | 180 + 2 x luck | 50,000 x FishMult x 2^B |
| Big Fish | 90 + luck | 200,000 x FishMult x 2^B |
| Golden Fish | 25 + floor(0.5 x luck) | 1,000,000 x FishMult x 2^B |
| Supply Crate | 6 | none: +1 Style or Weapon roll (50/50) |
| Treasure Chest | 3 + floor(0.25 x luck) | 500,000 x FishMult x 2^B, +1 roll of a random type, 5% chance of one of four gear pieces (Deep Sea Rod, Captain's Compass, Sea King Scale Armor, Angler's Trophy) if not owned (toast "Rare catch! <item>") |
| Devil Fruit | 3 + floor(0.15 x luck) | none: +1 Fruit roll |
Streak: an Old Boot takes 3 off the streak, anything else adds 1; Beli is multiplied by 1 + min(streak x 0.05, 1.0) (up to x2 at streak 20). Each cast: `FishCaught +1`, daily task `FishCasts +1`, `LastCatch`, `LastCatchBeli`.
Auto-fish (gamepass "Auto Fish") casts from the server tick with the same two functions; `ToggleAutoFish {Enabled}` switches it.
Fishing luck comes from the upgrade Fisherman's Eye (+1 a level, 10 levels) and the perk Lucky Fisher (+3).

## 8.4 Daily streak (`ClaimDailyStreak`)
- One claim per 23 hours ("Already claimed today! Come back in Nh.").
- More than 48 h since the last claim: the first time the streak is kept (`StreakMissed = true`), the second time it resets to 0.
- Day = (day mod 7) + 1, so it cycles 1..7.
- Reward (`Progression.DailyRewards`): Beli = best unlocked job's reward x `BeliJobMult` x `_BeliMult`, and N rolls of every type on day N.
| Day | Beli = best job x | Rolls of each type |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 2 | 2 |
| 3 | 5 | 3 |
| 4 | 8 | 4 |
| 5 | 15 | 5 |
| 6 | 25 | 6 |
| 7 | 50 | 7 |
- Battle Pass XP 100 + 25 x day. Toast "Day N streak! +X Beli + Rerolls".

## 8.5 Playtime tiers (`ClaimPlaytimeReward {Tier}`), today's online seconds, reset at UTC midnight
| Tier | Online today | Beli = best job x | Rolls |
|---|---|---|---|
| 1 | 900 s (15 min) | 3 | 1 Bloodline, 1 Fruit |
| 2 | 2,700 s (45 min) | 8 | 1 of each type |
| 3 | 5,400 s (90 min) | 15 | 2 of each |
| 4 | 10,800 s (3 h) | 30 | 3 of each |
Texts: "Need N min played. You have M.", "Already claimed!", "Playtime reward! +X Beli + Rerolls". (Data comment: "Max 3 hours (old 14h tiers were dead content)".)

## 8.6 Daily challenges (`ClaimDailyTask {TaskIdx}`)
Five a day: 1 easy, 2 medium, 2 hard, picked by `Progression.getDailyTasks(dayNumber)` with `Random.new(dayNumber x 31337)`, so every player has the same five on the same UTC day. Progress counters live in `Daily.TaskProgress` and reset with the day.
| Difficulty | Task | Reward |
|---|---|---|
| Easy | Complete 3 Jobs / Win 2 Fights / Fish 5 Times / Use 2 Rerolls | 1 roll of each type, 150 Battle Pass XP |
| Medium | Complete 10 Jobs / Win 5 Fights / Fish 15 Times / Train 10 Minutes | 2 of each, 250 XP |
| Hard | Complete 25 Jobs / Win 10 Fights / Clear 2 Dungeon Floors / Send 2 Crew Missions | 3 of each, 400 XP |
Counters: `JobsDone`, `StoryFights`, `FishCasts`, `RollsUsed`, `TrainMinutes`, `DungeonFloors`, `CrewMissionsSent`. Texts: "Invalid task.", "Already claimed!", "Task not completed yet.", "<Label>: +N Rerolls!". `DailyInfo.Description`: "5 rotating challenges daily (1 easy, 2 medium, 2 hard). Complete them for Bloodline, Fruit, Style, and Weapon Rerolls."
A full day of challenges gives 1 + 2 + 2 + 3 + 3 = 11 rolls of every type.

## 8.7 Events and Battle Pass XP (`EventService`)
- An event is active between its `StartTime` and `EndTime`; `getEventMultiplier(eventId, stat)` returns its multiplier or 1. Used so far: "beli_boost" on job pay, "haki_boost" on Haki XP.
- `grantBPXP(amount)`: +25% with the premium pass; each `XPPerTier` raises `BattlePassTier` (toast "Battle Pass Tier N!") up to `MaxTier`; XP is zeroed at the top tier.
- Battle Pass XP sources seen so far: auto job 75, manual job claim 15, each roll 25, streak claim 100 + 25 x day, challenges 150 / 250 / 400. (Fights and others: added as read.)
