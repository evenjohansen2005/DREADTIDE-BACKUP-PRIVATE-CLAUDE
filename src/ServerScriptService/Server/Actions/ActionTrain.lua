-- ActionTrain.lua
-- Handles: TrainingSync, SwitchTraining

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Players = game:GetService("Players")
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))

local ActionTrain = {}

-- ── TRAINING SYNC (client sends every 5s) ─────────────────
function ActionTrain.TrainingSync(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local EventService = services.EventService
	local RE_Toast = services.RE_Toast
	local RE_StateUpdate = services.RE_StateUpdate
	local RE_HakiUnlock = services.RE_HakiUnlock

	local now = Clock.now()
	local lastSync = state._lastTrainSync or now
	local elapsed = now - lastSync
	local dt = math.min(action.DeltaTime or 0, elapsed + 1) -- allow 1s grace
	state._lastTrainSync = now
	-- Daily task: accumulate training minutes
	state.Daily = state.Daily or {}
	state.Daily.TaskProgress = state.Daily.TaskProgress or {StoryFights=0, JobsDone=0, FishCasts=0, TrainMinutes=0, DungeonFloors=0}
	state.Daily.TaskProgress.TrainMinutes = (state.Daily.TaskProgress.TrainMinutes or 0) + (dt / 60)
	-- Check training type and route XP appropriately
	local tType = (state.Haki and state.Haki.TrainingType) or "Physical"
	local xpPerSec = BuildCalculator.getXPPerSecond(state)
	state.Training.XPPerSecond = xpPerSec
	if tType == "Physical" then
		if xpPerSec > 0 then
			state.Training.PhysicalXP = (state.Training.PhysicalXP or 0) + xpPerSec * dt
			while state.Training.PhysicalXP >= state.Training.PhysicalXPToNext do
				state.Training.PhysicalXP       -= state.Training.PhysicalXPToNext
				state.Training.PhysicalLevel    += 1
				state.Training.PhysicalXPToNext  = math.floor(20000 * (state.Training.PhysicalLevel ^ 1.75))
				BuildCalculator.applyBuildBonuses(state, PrototypeData)
			end
		end
	elseif tType == "Armament" and (state.Haki and state.Haki.ArmamentUnlocked) then
		local hakiXPRate = 1000.0 * ((state.Training and state.Training._HakiXPMult) or 1.0) * EventService.getEventMultiplier("haki_boost", "HakiXP", PrototypeData) * BuildCalculator.getMissionXPBoost(state)
		state.Haki.ArmamentXP = (state.Haki.ArmamentXP or 0) + hakiXPRate * dt
		while state.Haki.ArmamentXP >= (state.Haki.ArmamentXPToNext or 20000) do
			state.Haki.ArmamentXP      -= (state.Haki.ArmamentXPToNext or 20000)
			state.Haki.Armament         = (state.Haki.Armament or 0) + 1
			local al = state.Haki.Armament
			state.Haki.ArmamentXPToNext = 20000 * al * (al + 1)
			if al >= 5 and al < 10 then state.Haki.ArmamentTier = 2
			elseif al >= 10 and al < 15 then state.Haki.ArmamentTier = 3
			elseif al >= 15 and al < 20 then state.Haki.ArmamentTier = 4
			elseif al >= 20 then state.Haki.ArmamentTier = 5 end
			BuildCalculator.applyBuildBonuses(state, PrototypeData)
		end
		services.DataService.setState(player.UserId, state)
		RE_StateUpdate:FireClient(player, state)
	elseif tType == "Observation" and (state.Haki and state.Haki.ObservationUnlocked) then
		local hakiXPRate = 1000.0 * ((state.Training and state.Training._HakiXPMult) or 1.0) * EventService.getEventMultiplier("haki_boost", "HakiXP", PrototypeData) * BuildCalculator.getMissionXPBoost(state)
		state.Haki.ObservationXP = (state.Haki.ObservationXP or 0) + hakiXPRate * dt
		while state.Haki.ObservationXP >= (state.Haki.ObservationXPToNext or 20000) do
			state.Haki.ObservationXP      -= (state.Haki.ObservationXPToNext or 20000)
			state.Haki.Observation         = (state.Haki.Observation or 0) + 1
			local ob = state.Haki.Observation
			state.Haki.ObservationXPToNext = 20000 * ob * (ob + 1)
			BuildCalculator.applyBuildBonuses(state, PrototypeData)
		end
		services.DataService.setState(player.UserId, state)
		RE_StateUpdate:FireClient(player, state)
	elseif tType == "Conqueror" and (state.Haki and state.Haki.ConquerorUnlocked) then
		local hakiXPRate = 1000.0 * ((state.Training and state.Training._HakiXPMult) or 1.0) * EventService.getEventMultiplier("haki_boost", "HakiXP", PrototypeData) * BuildCalculator.getMissionXPBoost(state)
		state.Haki.ConquerorXP = (state.Haki.ConquerorXP or 0) + hakiXPRate * dt
		while state.Haki.ConquerorXP >= (state.Haki.ConquerorXPToNext or 20000) do
			state.Haki.ConquerorXP      -= (state.Haki.ConquerorXPToNext or 20000)
			state.Haki.Conqueror         = (state.Haki.Conqueror or 0) + 1
			local cq = state.Haki.Conqueror
			state.Haki.ConquerorXPToNext = 20000 * cq * (cq + 1)
			BuildCalculator.applyBuildBonuses(state, PrototypeData)
		end
		services.DataService.setState(player.UserId, state)
		RE_StateUpdate:FireClient(player, state)
	else
		-- Fallback to physical if type is invalid
		if xpPerSec > 0 then
			state.Training.PhysicalXP = (state.Training.PhysicalXP or 0) + xpPerSec * dt
			while state.Training.PhysicalXP >= state.Training.PhysicalXPToNext do
				state.Training.PhysicalXP       -= state.Training.PhysicalXPToNext
				state.Training.PhysicalLevel    += 1
				state.Training.PhysicalXPToNext  = math.floor(20000 * (state.Training.PhysicalLevel ^ 1.75))
				BuildCalculator.applyBuildBonuses(state, PrototypeData)
			end
		end
	end
	-- Haki unlocks based on Physical level
	local lvl = state.Training.PhysicalLevel or 1
	local haki = state.Training.HakiUnlocked
	if lvl >= 10 and not haki.Armament then
		haki.Armament = true
		if not state.Haki then state.Haki = {} end
		state.Haki.ArmamentUnlocked = true
		RE_HakiUnlock:FireClient(player, {HakiType = "Armament"})
		RE_Toast:FireClient(player, {Text = "Armament Haki unlocked!", Color = "AMBER"})
	end
	if lvl >= 20 and not haki.Observation then
		haki.Observation = true
		if not state.Haki then state.Haki = {} end
		state.Haki.ObservationUnlocked = true
		RE_HakiUnlock:FireClient(player, {HakiType = "Observation"})
		RE_Toast:FireClient(player, {Text = "Observation Haki unlocked!", Color = "PURPLE"})
	end
	if lvl >= 25 and not haki.Conqueror then
		haki.Conqueror = true
		if not state.Haki then state.Haki = {} end
		state.Haki.ConquerorUnlocked = true
		RE_HakiUnlock:FireClient(player, {HakiType = "Conqueror"})
		RE_Toast:FireClient(player, {Text = "Conqueror's Haki unlocked!", Color = "GOLD"})
	end
	-- Bloodline timer
	-- FastBloodlineTimer gamepass: timer starts at 900s instead of 1800s (set at reset)
	if (state.Timers.BloodlineRemaining or 0) > 0 then
		state.Timers.BloodlineRemaining = math.max(0, state.Timers.BloodlineRemaining - dt)
		if state.Timers.BloodlineRemaining <= 0 then
			Rewards.grant(state, "Rerolls.Bloodline", 1, "train")
			local resetTime = (state.Gamepasses and state.Gamepasses.FastBloodlineTimer) and 900 or 1800
			state.Timers.BloodlineRemaining = resetTime
		end
	end
	-- Passive bounty: accumulates over time (2/sec base, scaled by BountyMult)
	-- Hard cap: 50,000 passive Bounty per day to prevent AFK rebirth exploit
	local bountyMult = (state.Economy and state.Economy._BountyMult) or 1.0
	local passiveGain = math.floor(dt * 2.0 * bountyMult)
	state.Daily = state.Daily or {}
	local todayBounty = state.Daily.PassiveBountyToday or 0
	if todayBounty < 50000 then
		local capped = math.min(passiveGain, 50000 - todayBounty)
		Rewards.grant(state, "Bounty", capped, "passive_bounty")
		state.Daily.PassiveBountyToday = todayBounty + capped
	end
	-- Auto-cycle jobs: if active job is done, collect and restart
	if state.Jobs and state.Jobs.Active then
		local jobElapsed = Clock.now() - (state.Jobs.StartTime or 0)
		if jobElapsed >= (state.Jobs.Duration or 0) then
			local baseReward = state.Jobs.Reward or 0
			local beliMult   = (state.Economy and state.Economy._BeliMult) or 1.0
			-- Arc scaling: each arc cleared multiplies income by 1.42
			local arcsCleared = 0
			if state.Story and state.Story.Progress then
				for _, prog in pairs(state.Story.Progress) do
					if prog.BossCleared then arcsCleared += 1 end
				end
			end
			local arcScaleMult = 1.42 ^ arcsCleared
			local finalPay = math.floor(baseReward * beliMult * arcScaleMult * EventService.getEventMultiplier("beli_boost", "Beli", PrototypeData))
			Rewards.grant(state, "Beli", finalPay, "training_job")
			-- Track for achievements and economy
			state.TotalBeliEarned = (state.TotalBeliEarned or 0) + finalPay
			state.JobsCompleted = (state.JobsCompleted or 0) + 1
			-- Daily task progress
			state.Daily = state.Daily or {}
			state.Daily.TaskProgress = state.Daily.TaskProgress or {StoryFights=0, JobsDone=0, FishCasts=0, TrainMinutes=0, DungeonFloors=0}
			state.Daily.TaskProgress.JobsDone = (state.Daily.TaskProgress.JobsDone or 0) + 1
			-- Battle Pass XP: auto-job complete
			local p = Players:GetPlayerByUserId(player.UserId)
			if p then EventService.grantBPXP(state, 75, p, PrototypeData, RE_Toast) end
			state.Jobs.StartTime = Clock.now()  -- restart cycle
		end
	end
end

-- ── SWITCH TRAINING TYPE ───────────────────────────────────
function ActionTrain.SwitchTraining(state, action, player, services)
	local RE_Toast = services.RE_Toast
	local newType = action.TrainingType
	local validTypes = {Physical=true, Armament=true, Observation=true, Conqueror=true}
	if not validTypes[newType] then return end
	if newType == "Armament" and not (state.Haki and state.Haki.ArmamentUnlocked) then
		RE_Toast:FireClient(player, {Text = "Armament Haki not unlocked yet.", Color = "RED"}); return
	end
	if newType == "Observation" and not (state.Haki and state.Haki.ObservationUnlocked) then
		RE_Toast:FireClient(player, {Text = "Observation Haki not unlocked yet.", Color = "RED"}); return
	end
	if newType == "Conqueror" and not (state.Haki and state.Haki.ConquerorUnlocked) then
		RE_Toast:FireClient(player, {Text = "Conqueror's Haki not unlocked yet.", Color = "RED"}); return
	end
	if not state.Haki then state.Haki = {} end
	state.Haki.TrainingType = newType
	-- Tutorial flag: mark first training done
	state.Flags = state.Flags or {}
	if not state.Flags.FirstTrainDone then
		state.Flags.FirstTrainDone = true
	end
	RE_Toast:FireClient(player, {Text = "Training switched to " .. newType, Color = "TEAL"})
end

return ActionTrain