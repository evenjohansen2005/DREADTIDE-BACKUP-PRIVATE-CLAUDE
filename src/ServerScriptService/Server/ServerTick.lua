-- ServerTick (ModuleScript -- ServerScriptService/Server)
-- ServerMain's per-player economy work as plain functions, so a simulator can run "the server" for any span of time.
-- Moved out of ServerMain.server.lua unchanged in meaning; ServerMain calls these, tools/sim/replay.lua calls the same.
--
--   ServerTick.onLogin(state, awaySeconds, ctx) -> payload
--       Everything RF_LoadData does to a freshly loaded save after the gamepass check: return gift, offline earnings,
--       old-save repairs, build bonuses, XP/s and the first shop. Returns state._offlinePayload, the table the client's
--       WelcomeBack card reads from the state RF_LoadData sends (nil when the save has no offline earnings).
--       Known defect, fixed in phase 5: the return can carry a stale _offlinePayload / _returnGift from an earlier session (they are never cleared nor stripped on save), so callers must not tally offline income from the return value.
--       awaySeconds: seconds since the save's last logout (ServerTick.awaySeconds), nil for a save that never logged out;
--       offline earnings pay for min(awaySeconds, 4 h / VIP 8 h / VIP+ 12 h). The return gift measures its own absence
--       from Daily.LastLoginTime, as it always has.
--   ServerTick.awaySeconds(state, now) -> number?
--   ServerTick.step(state, dt, ctx)
--       The Heartbeat's per-second work for one save: UTC day reset, playtime + gem tick, auto-fish, auto-upgrade.
--       ServerMain calls step(state, 1, ctx) once per second for every loaded save. dt is added to the playtime and the
--       gem tick; the day reset, the gem grant, the auto-fish cast and the auto-upgrade purchase happen at most once per
--       call, so call it once per simulated second for the live behaviour.
--   ServerTick.refreshShop(state, ctx)
--       The free shop refresh ServerMain runs for every loaded save every 300 s.
--
-- ctx = {player = the save's Player, or nil once they have left the server; services = ServerMain's services table;
--        now = Clock.now()}. Time comes only from ctx.now and the client only through services.RE_*:FireClient, so the
-- module needs no Roblox service of its own (it also runs under tools/sim stubs).

local Rewards = require(script.Parent:WaitForChild("Rewards"))
local ServerTick = {}

function ServerTick.awaySeconds(state, now)
	local lastLogout = state.LastLogoutTime or 0
	if lastLogout > 0 then
		return now - lastLogout
	end
	return nil
end

function ServerTick.onLogin(state, awaySeconds, ctx)
	local now = ctx.now
	local PrototypeData, BuildCalculator = ctx.services.PrototypeData, ctx.services.BuildCalculator
	-- ── RETURN GIFT (absent 2+ days, arc-scaled) ─────────────
	do
		local now2 = now
		state.Daily = state.Daily or {StreakDay=0, StreakClaimedTime=0, PlaytimeSeconds=0, ClaimedTiers={}, DayStartTime=0}
		local lastLogin = state.Daily.LastLoginTime or 0
		local absentSec = now2 - lastLogin
		-- Monthly cap: max 4 return gifts per 28-day window
		state.Daily.ReturnGiftCount    = state.Daily.ReturnGiftCount    or 0
		state.Daily.ReturnGiftWindowStart = state.Daily.ReturnGiftWindowStart or 0
		if now2 - state.Daily.ReturnGiftWindowStart >= 2419200 then -- 28 days
			state.Daily.ReturnGiftCount       = 0
			state.Daily.ReturnGiftWindowStart = now2
		end
		if lastLogin > 0 and absentSec >= 172800 and state.Daily.ReturnGiftCount < 4 then -- 48h+ and cap not hit
			local daysAbsent = math.floor(absentSec / 86400)
			-- Arc-scale return gift amounts
			local _arcsRG = 0
			if state.Story and state.Story.Progress then
				for _, p in pairs(state.Story.Progress) do if p.BossCleared then _arcsRG += 1 end end
			end
			local _arcScaleRG = 1.42 ^ _arcsRG
			local giftBeli, giftRerolls
			if daysAbsent >= 8 then
				giftBeli = math.floor(200000 * _arcScaleRG); giftRerolls = 3
			elseif daysAbsent >= 6 then
				giftBeli = math.floor(100000 * _arcScaleRG); giftRerolls = 2
			elseif daysAbsent >= 4 then
				giftBeli = math.floor(50000  * _arcScaleRG); giftRerolls = 1
			else
				giftBeli = math.floor(20000  * _arcScaleRG); giftRerolls = 1  -- Tier 1 now includes rerolls
			end
			state.Daily.ReturnGiftCount += 1
			state.Stats = state.Stats or {}
			Rewards.grant(state, "Beli", giftBeli, "return_gift")
			state.Rerolls = state.Rerolls or {}
			for _, k in ipairs({"Bloodline","Fruit","Style","Weapon"}) do
				Rewards.grant(state, "Rerolls."..k, giftRerolls, "return_gift")
			end
			-- Attach return gift data to _offlinePayload for client display
			state._returnGift = {DaysAbsent = daysAbsent, Beli = giftBeli, Rerolls = giftRerolls}
			-- shown by the client WelcomeBack card; no toast (it duplicated the card)
		end
		state.Daily.LastLoginTime = now2
	end
	-- ── OFFLINE EARNINGS (25% of online rates while away) ────
	-- Grants Beli and XP based on time since last logout.
	-- F2P: 4h cap, VIP: 8h, VIP+: 12h.
	do
		local OFFLINE_RATE = 0.25  -- 25% of online rate — tune this constant to adjust
		local F2P_CAP_SECONDS  = 4  * 3600  -- 14400s
		local VIP_CAP_SECONDS  = 8  * 3600  -- 28800s
		local VIPP_CAP_SECONDS = 12 * 3600  -- 43200s

		if awaySeconds ~= nil then -- nil: the save has never logged out (LastLogoutTime 0)
			local offlineSeconds = math.max(0, awaySeconds)
			local realSecondsAway = offlineSeconds -- before the cap; the card's "you were gone" line

			-- Determine cap based on gamepass ownership (VIP+ > VIP > F2P)
			local maxSeconds = F2P_CAP_SECONDS
			state.Gamepasses = state.Gamepasses or {}
			if state.Gamepasses.VIPPlus then
				maxSeconds = VIPP_CAP_SECONDS
			elseif state.Gamepasses.VIP then
				maxSeconds = VIP_CAP_SECONDS
			end
			offlineSeconds = math.min(offlineSeconds, maxSeconds)

			-- Only grant if player was away for at least 60 seconds
			if offlineSeconds >= 60 then
				-- ── Offline Beli ──────────────────────────────────
				-- Best unlocked job reward / duration = Beli per second online
				local bestJob = BuildCalculator.getBestUnlockedJob(state, PrototypeData)
				local offlineBeli = 0
				if bestJob then
					local beliPerSec = bestJob.Reward / (bestJob.Duration or 10)
					local beliMult = (state.Economy and state.Economy._BeliMult) or 1.0
					offlineBeli = math.floor(beliPerSec * beliMult * OFFLINE_RATE * offlineSeconds)
				end
				-- Cap offline Beli to prevent late-game inflation (max 3600 job cycles = 1 hour equivalent)
				local bestJobReward = bestJob and bestJob.Reward or 1000
				local maxOfflineBeli = bestJobReward * 3600
				offlineBeli = math.min(offlineBeli, maxOfflineBeli)

				-- ── Offline XP ────────────────────────────────────
				-- Uses same XP/sec as training system (Physical only)
				local xpPerSec = BuildCalculator.getXPPerSecond(state)
				local offlineXP = math.floor(xpPerSec * OFFLINE_RATE * offlineSeconds)

				-- ── Apply Beli ────────────────────────────────────
				if offlineBeli > 0 then
					Rewards.grant(state, "Beli", offlineBeli, "offline")
					state.TotalBeliEarned = (state.TotalBeliEarned or 0) + offlineBeli
				end

				-- ── Apply XP with level-up handling ───────────────
				if offlineXP > 0 then
					state.Training.PhysicalXP = (state.Training.PhysicalXP or 0) + offlineXP
					while state.Training.PhysicalXP >= state.Training.PhysicalXPToNext do
						state.Training.PhysicalXP      -= state.Training.PhysicalXPToNext
						state.Training.PhysicalLevel   += 1
						state.Training.PhysicalXPToNext = math.floor(20000 * (state.Training.PhysicalLevel ^ 1.75))
						BuildCalculator.applyBuildBonuses(state, PrototypeData)
					end
				end

				-- ── Attach offline payload for client overlay ────
				if offlineBeli > 0 or offlineXP > 0 then
					state._offlinePayload = {
						secondsAway = offlineSeconds,
						realSecondsAway = realSecondsAway,
						beliEarned  = offlineBeli,
						xpEarned    = offlineXP,
						returnGift  = state._returnGift,
					}
				end
			end
		end
	end
	-- Never resume mid-fight: stale session state would be incorrect
	if state.Combat and state.Combat.Active then
		state.Combat = {Active = false}
	end
	-- Ensure Haki defaults for old saves
	if not state.Haki then
		state.Haki = {
			Armament=0, Observation=0, Conqueror=0,
			ArmamentUnlocked=false, ObservationUnlocked=false, ConquerorUnlocked=false,
			TrainingType="Physical"
		}
	end
	-- Ensure Dungeon state exists for old saves
	if not state.Dungeon then
		state.Dungeon = {ActiveRun=nil}
	end
	-- Ensure Build.Stored2 exists for old saves
	if state.Build and not state.Build.Stored2 then
		state.Build.Stored2 = {Bloodline=nil, Fruit=nil, Style=nil, Weapon=nil}
	end
	-- Sync Haki unlocks from training data to new Haki table for old saves
	if state.Training and state.Training.HakiUnlocked then
		if state.Training.HakiUnlocked.Armament then state.Haki.ArmamentUnlocked = true end
		if state.Training.HakiUnlocked.Observation then state.Haki.ObservationUnlocked = true end
		if state.Training.HakiUnlocked.Conqueror then state.Haki.ConquerorUnlocked = true end
	end
	-- Initialize missing stat fields for old players
	state.Stats = state.Stats or {}
	if not state.Stats.Speed          then state.Stats.Speed          = 10 end
	if not state.Stats.CritBonus      then state.Stats.CritBonus      = 0  end
	if not state.Stats.AntiDodgeBonus then state.Stats.AntiDodgeBonus = 0  end
	if not state.Stats.Defense        then state.Stats.Defense        = 0  end
	-- ── REPAIR: Tutorial-skip missing flags ──────────────────
	do
		local flags = state.Flags or {}
		if (flags.TutorialComplete or flags.IntroSeen) and not flags.FirstRollDone then
			flags.FirstRollDone = true
		end
		if (flags.TutorialComplete or flags.IntroSeen) and not flags.FirstFightWon then
			flags.FirstFightWon = true
		end
		if (flags.TutorialComplete or flags.IntroSeen) and not flags.FirstUpgradeDone then
			flags.FirstUpgradeDone = true
		end
		if (flags.TutorialComplete or (flags.IntroSeen and (state.JobsCompleted or 0) > 0)) and not flags.FirstJobDone then
			flags.FirstJobDone = true
		end
	end
	-- ── REPAIR: Validate Story.CurrentArc exists in StoryArcs ──
	do
		local validArc = false
		local currentArc = state.Story and state.Story.CurrentArc
		if currentArc then
			for _, arc in ipairs(PrototypeData.StoryArcs) do
				if arc.Arc == currentArc then validArc = true; break end
			end
		end
		if not validArc then
			state.Story = state.Story or {}
			state.Story.CurrentArc = "East Blue Dawn"
			state.Story.CurrentStage = 1
		end
	end
	-- ── REPAIR: Fix stuck arc progression (boss beaten but arc not advanced) ──
	do
		state.Story = state.Story or {}
		state.Story.Progress = state.Story.Progress or {}
		local currentArc = state.Story.CurrentArc or "East Blue Dawn"
		for i, arc in ipairs(PrototypeData.StoryArcs) do
			if arc.Arc == currentArc then
				local prog = state.Story.Progress[currentArc]
				local stageCount = #arc.Stages
				local lastStage = arc.Stages[stageCount]
				-- If player has cleared all stages but BossCleared is missing, fix it
				if prog and (prog.HighestStageCleared or 0) >= stageCount and not prog.BossCleared and lastStage and lastStage.IsBoss then
					prog.BossCleared = true
				end
				-- If boss is cleared but CurrentArc wasn't advanced, advance it
				if prog and prog.BossCleared and PrototypeData.StoryArcs[i + 1] then
					local nextArc = PrototypeData.StoryArcs[i + 1].Arc
					if not state.Story.Progress[nextArc] then
						state.Story.Progress[nextArc] = {HighestStageCleared = 0, BossCleared = false}
					end
					state.Story.CurrentArc = nextArc
					state.Story.CurrentStage = 1
				end
				break
			end
		end
	end
	-- ── REPAIR: Ensure at least 1 skill equipped ──────────────
	do
		state.Skills = state.Skills or {UnlockedSlots = 3, Equipped = {}}
		state.Skills.Equipped = state.Skills.Equipped or {}
		local hasSkill = false
		for i = 1, (state.Skills.UnlockedSlots or 3) do
			if state.Skills.Equipped[i] then hasSkill = true; break end
		end
		if not hasSkill then
			state.Skills.Equipped[1] = "Jab"
		end
	end
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	state.Training.XPPerSecond = BuildCalculator.getXPPerSecond(state)
	-- Seed shop if empty on first load
	state.Shop = state.Shop or {Slots={}, RefreshTime=0}
	if #(state.Shop.Slots or {}) == 0 then
		state.Shop.Slots = BuildCalculator.generateShopSlots(state, PrototypeData)
		state.Shop.RefreshTime = now + 300
	end
	return state._offlinePayload
end

function ServerTick.step(state, dt, ctx)
	local player, now = ctx.player, ctx.now
	local PrototypeData, BuildCalculator = ctx.services.PrototypeData, ctx.services.BuildCalculator
	local RE_Toast, RE_StateUpdate = ctx.services.RE_Toast, ctx.services.RE_StateUpdate
	-- Daily playtime accumulator (track minutes played per player)
	state.Daily = state.Daily or {StreakDay=0, StreakClaimedTime=0, PlaytimeSeconds=0, ClaimedTiers={}, DayStartTime=0}
	-- Reset daily tiers if new day (UTC midnight)
	local dayKey = math.floor(now / 86400)
	if state.Daily.DayStartTime ~= dayKey then
		state.Daily.PlaytimeSeconds    = 0
		state.Daily.ClaimedTiers       = {}
		state.Daily.DayStartTime       = dayKey
		state.Daily.PassiveBountyToday = 0
		-- daily challenges rotate each UTC day and are claimed by slot, so both reset with the day
		state.Daily.TaskProgress       = {}
		state.Daily.TaskClaimed        = {}
	end
	if player then
		state.Daily.PlaytimeSeconds = (state.Daily.PlaytimeSeconds or 0) + dt
		-- Gem tick: 1 gem per 60 seconds of playtime
		state.Currency = state.Currency or {Gems = 0}
		state.Currency._gemAccum = (state.Currency._gemAccum or 0) + dt
		if state.Currency._gemAccum >= 60 then
			state.Currency._gemAccum = 0
			Rewards.grant(state, "Gems", 1, "playtime")
		end
	end
	-- Auto-fish: trigger when cooldown expires and pass is owned
	if state.Gamepasses and state.Gamepasses.AutoFish and (state.Fishing and state.Fishing.AutoFishEnabled ~= false) then
		local fishCD   = (state.Fishing and state.Fishing._Cooldown) or 5
		local lastCast = (state.Fishing and state.Fishing.LastCastTime) or 0
		if now - lastCast >= fishCD then
			if player then
				state.Fishing = state.Fishing or {}
				state.Fishing.LastCastTime = now
				local caught = BuildCalculator.rollFishCatch(state, 3, 3)
				local equipDrop = BuildCalculator.grantFishCatch(state, caught)
				if equipDrop then RE_Toast:FireClient(player, {Text = "Rare catch! " .. equipDrop, Color = "LEGENDARY"}) end
				RE_StateUpdate:FireClient(player, {
					Fishing = state.Fishing,
					Inventory = state.Inventory,
					Stats = { Beli = state.Stats.Beli },
					Rerolls = state.Rerolls,
					FishCaught = state.FishCaught,
				})
			end
		end
	end
	-- Auto-upgrade: buy cheapest affordable upgrade
	if state.RebirthShop and state.RebirthShop.AutoUpgrade then
		if player and state.Stats and (state.Stats.Beli or 0) > 0 then
			local arcsCleared = 0
			if state.Story and state.Story.Progress then
				for _, prog in pairs(state.Story.Progress) do
					if prog.BossCleared then arcsCleared += 1 end
				end
			end
			local bestUpg, bestCost = nil, math.huge
			for _, upg in ipairs(PrototypeData.Upgrades or {}) do
				local tier = upg.UnlockTier or 1
				if (tier == 1) or (tier == 2 and arcsCleared >= 6) or (tier == 3 and arcsCleared >= 15) then
					local lvl = BuildCalculator.getUpgradeLevel(state, upg.Name)
					if lvl < upg.MaxLevel then
						local cost = math.floor(upg.BaseCost * (upg.GrowthRate ^ lvl))
						if cost <= state.Stats.Beli and cost < bestCost then
							bestUpg, bestCost = upg, cost
						end
					end
				end
			end
			if bestUpg then
				Rewards.spend(state, "Beli", bestCost, "auto_upgrade")
				BuildCalculator.setUpgradeLevel(state, bestUpg, BuildCalculator.getUpgradeLevel(state, bestUpg.Name) + 1)
				BuildCalculator.applyBuildBonuses(state, PrototypeData)
				RE_StateUpdate:FireClient(player, {
					Stats = {Beli = state.Stats.Beli},
					Upgrades = state.Upgrades,
				})
			end
		end
	end
end

function ServerTick.refreshShop(state, ctx)
	if ctx.player then
		state.Shop = state.Shop or {Slots={}, RefreshTime=0}
		state.Shop.Slots = ctx.services.BuildCalculator.generateShopSlots(state, ctx.services.PrototypeData)
		state.Shop.RefreshTime = ctx.now + 300
		ctx.services.RE_StateUpdate:FireClient(ctx.player, state)
	end
end

return ServerTick
