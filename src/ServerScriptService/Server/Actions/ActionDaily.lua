-- ActionDaily.lua
-- Handles: ClaimDailyStreak, ClaimPlaytimeReward, ClaimDailyTask

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local ActionDaily = {}

-- ── CLAIM DAILY STREAK ────────────────────────────────────────
function ActionDaily.ClaimDailyStreak(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local EventService = services.EventService
	local RE_Toast = services.RE_Toast

	state.Daily = state.Daily or {StreakDay=0, StreakClaimedTime=0, PlaytimeSeconds=0, ClaimedTiers={}, DayStartTime=0}
	local now = Clock.now()
	local lastClaim = state.Daily.StreakClaimedTime or 0
	local secSince = now - lastClaim
	if secSince < 82800 then -- 23h grace window
		RE_Toast:FireClient(player, {Text="Already claimed today! Come back in " .. math.floor((82800-secSince)/3600) .. "h.", Color="RED"}); return
	end
	-- Break streak if more than 48h have passed (1-day grace: first miss keeps streak)
	if lastClaim > 0 and secSince > 172800 then
		if state.Daily.StreakMissed then
			-- Already used grace once -- reset streak now
			state.Daily.StreakDay   = 0
			state.Daily.StreakMissed = nil
		else
			-- First missed day -- keep streak, mark grace used
			state.Daily.StreakMissed = true
		end
	elseif lastClaim > 0 then
		-- Claimed on time -- clear any pending grace flag
		state.Daily.StreakMissed = nil
	end
	state.Daily.StreakDay = ((state.Daily.StreakDay or 0) % 7) + 1
	state.Daily.StreakClaimedTime = now
	local day = state.Daily.StreakDay
	local BuildCalculator = services.BuildCalculator
	-- Data-driven reward from Progression.DailyRewards
	local dailyReward = PrototypeData.DailyRewards[day]
	if not dailyReward then return end
	-- Best unlocked job scales Beli reward
	local bestJob = BuildCalculator.getBestUnlockedJob(state, PrototypeData)
	local bestJobReward = bestJob and bestJob.Reward or 1000
	local beliMult = (state.Economy and state.Economy._BeliMult) or 1.0
	local beliGrant = math.floor(bestJobReward * (dailyReward.BeliJobMult or 1) * beliMult)
	-- Grant Beli
	Rewards.grant(state, "Beli", beliGrant, "daily")
	-- Grant rerolls from data
	state.Rerolls = state.Rerolls or {}
	local totalRerolls = 0
	if dailyReward.Rerolls then
		for k, v in pairs(dailyReward.Rerolls) do
			Rewards.grant(state, "Rerolls."..k, v, "daily")
			totalRerolls += v
		end
	end
	-- Battle Pass XP: daily streak claim (scales with streak day)
	EventService.grantBPXP(state, 100 + day * 25, player, PrototypeData, RE_Toast)
	local rerollLabel = totalRerolls > 0 and (" + Rerolls") or ""
	RE_Toast:FireClient(player, {Text="Day " .. day .. " streak! +" .. beliGrant .. " Beli" .. rerollLabel, Color="GOLD"})
end

-- ── CLAIM PLAYTIME REWARD ──────────────────────────────────
function ActionDaily.ClaimPlaytimeReward(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local tierIdx = action.Tier
	state.Daily = state.Daily or {StreakDay=0, StreakClaimedTime=0, PlaytimeSeconds=0, ClaimedTiers={}, DayStartTime=0}
	-- Data-driven tiers from Progression.PlaytimeTiers
	local tierData = PrototypeData.PlaytimeTiers
	if not tierData or not tierData[tierIdx] then RE_Toast:FireClient(player, {Text="Invalid tier.", Color="RED"}); return end
	local tier = tierData[tierIdx]
	local playtimeSeconds = state.Daily.PlaytimeSeconds or 0
	if playtimeSeconds < tier.Seconds then
		local needMin = math.ceil(tier.Seconds / 60)
		local haveMin = math.floor(playtimeSeconds / 60)
		RE_Toast:FireClient(player, {Text="Need " .. needMin .. " min played. You have " .. haveMin .. ".", Color="RED"}); return
	end
	state.Daily.ClaimedTiers = state.Daily.ClaimedTiers or {}
	if state.Daily.ClaimedTiers[tierIdx] then RE_Toast:FireClient(player, {Text="Already claimed!", Color="RED"}); return end
	state.Daily.ClaimedTiers[tierIdx] = true
	-- Best unlocked job scales Beli reward
	local bestJob = BuildCalculator.getBestUnlockedJob(state, PrototypeData)
	local bestJobReward = bestJob and bestJob.Reward or 1000
	local beliMult = (state.Economy and state.Economy._BeliMult) or 1.0
	local beliGrant = math.floor(bestJobReward * (tier.BeliJobMult or 1) * beliMult)
	-- Grant Beli
	if beliGrant > 0 then
		Rewards.grant(state, "Beli", beliGrant, "daily")
	end
	-- Grant rerolls from data
	state.Rerolls = state.Rerolls or {}
	if tier.Rerolls then
		for k, v in pairs(tier.Rerolls) do
			Rewards.grant(state, "Rerolls."..k, v, "daily")
		end
	end
	RE_Toast:FireClient(player, {Text="Playtime reward! +" .. beliGrant .. " Beli + Rerolls", Color="GOLD"})
end

-- ── CLAIM DAILY TASK ──────────────────────────────────────
function ActionDaily.ClaimDailyTask(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local EventService = services.EventService
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local daily = state.Daily or {}
	state.Daily = daily
	local prog = daily.TaskProgress or {}
	local claimed = daily.TaskClaimed or {}
	daily.TaskProgress = prog
	daily.TaskClaimed  = claimed

	-- Get today's tasks from the rotating pool
	local dayNumber = math.floor(Clock.now() / 86400)
	local todayTasks = PrototypeData.getDailyTasks(dayNumber)
	local taskIdx = action.TaskIdx
	if not taskIdx or not todayTasks[taskIdx] then
		RE_Toast:FireClient(player, {Text = "Invalid task.", Color = "RED"}); return
	end

	local claimKey = tostring(taskIdx)
	if claimed[claimKey] or claimed[taskIdx] then
		RE_Toast:FireClient(player, {Text = "Already claimed!", Color = "MUTED"}); return
	end

	local task = todayTasks[taskIdx]
	local progress = prog[task.Key] or 0
	if progress < task.Need then
		RE_Toast:FireClient(player, {Text = "Task not completed yet.", Color = "MUTED"}); return
	end

	claimed[claimKey] = true
	-- Grant reroll rewards
	state.Rerolls = state.Rerolls or {}
	local totalRerolls = 0
	if task.Rerolls then
		for k, v in pairs(task.Rerolls) do
			Rewards.grant(state, "Rerolls."..k, v, "daily")
			totalRerolls += v
		end
	end
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	-- Battle Pass XP: scaled by task difficulty
	EventService.grantBPXP(state, task.BPXP or 200, player, PrototypeData, RE_Toast)
	RE_Toast:FireClient(player, {Text = task.Label .. " — +" .. totalRerolls .. " Rerolls!", Color = "GOLD"})
end

return ActionDaily