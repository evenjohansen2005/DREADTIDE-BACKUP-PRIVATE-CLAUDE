-- ActionJobs.lua
-- Handles: StartJob, CancelJob, ClaimJob

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local ActionJobs = {}

-- ── START JOB ─────────────────────────────────────────────
function ActionJobs.StartJob(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	local job
	for _, j in ipairs(PrototypeData.Jobs) do if j.Name == action.JobName then job = j; break end end
	if not job then RE_Toast:FireClient(player, {Text = "Unknown job.", Color = "RED"}); return end
	-- Dynamic unlock: check story boss progress, NOT static job.Locked (which never changes at runtime)
	local jobUnlocked = not job.Locked
	if job.Locked and job.UnlockArc then
		local prog = state.Story and state.Story.Progress and state.Story.Progress[job.UnlockArc]
		jobUnlocked = prog ~= nil and prog.BossCleared == true
	end
	if not jobUnlocked then RE_Toast:FireClient(player, {Text = "Job locked! Defeat the required boss first.", Color = "RED"}); return end
	state.Jobs = state.Jobs or {}
	-- Partial/full pay before switching
	if state.Jobs.Active then
		local oldJob = nil
		for _, j in ipairs(PrototypeData.Jobs) do
			if j.Name == state.Jobs.Active then oldJob = j; break end
		end
		if oldJob and state.Jobs.StartTime then
			local elapsed = Clock.now() - (state.Jobs.StartTime or 0)
			if elapsed >= (oldJob.Duration or 999999) then
				local beli = tonumber(tostring(oldJob.Reward or 0)) or 0
				local beliMult = (state.Economy and state.Economy._BeliMult) or 1.0
				Rewards.grant(state, "Beli", math.floor(beli * beliMult), "job")
				state.TotalBeliEarned = (state.TotalBeliEarned or 0) + math.floor(beli * beliMult)
				RE_Toast:FireClient(player, {Text = oldJob.Name .. " complete! +" .. math.floor(beli * beliMult) .. " Beli", Color = "GREEN"})
			end
		end
	end
	-- Cancel any running job silently and start the new one
	state.Jobs.Active    = job.Name
	state.Jobs.StartTime = Clock.now()
	state.Jobs.Duration  = job.Duration  -- already in seconds in PrototypeData
	state.Jobs.Reward    = job.Reward
	-- Tutorial flag: mark first job done
	state.Flags = state.Flags or {}
	if not state.Flags.FirstJobDone then
		state.Flags.FirstJobDone = true
	end
	RE_Toast:FireClient(player, {Text = "Started: " .. job.Name, Color = "GOLD"})
end

-- ── CANCEL JOB ────────────────────────────────────────────
function ActionJobs.CancelJob(state, action, player, services)
	local RE_Toast = services.RE_Toast

	if not (state.Jobs and state.Jobs.Active) then
		RE_Toast:FireClient(player, {Text = "No active job to cancel.", Color = "MUTED"}); return
	end
	local jobName = state.Jobs.Active
	-- Use false (not nil) so Roblox serialization includes the key
	-- and the client's deep-merge clears the old value
	state.Jobs.Active    = false
	state.Jobs.StartTime = false
	state.Jobs.Duration  = false
	state.Jobs.Reward    = false
	RE_Toast:FireClient(player, {Text = "Cancelled: " .. jobName, Color = "AMBER"})
end

-- ── CLAIM JOB ─────────────────────────────────────────────
function ActionJobs.ClaimJob(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local EventService = services.EventService
	local RE_Toast = services.RE_Toast

	local jobs = state.Jobs
	if not jobs or not jobs.Active then RE_Toast:FireClient(player, {Text = "No active job.", Color = "RED"}); return end
	local elapsed = Clock.now() - (jobs.StartTime or 0)
	if elapsed < (jobs.Duration or 0) then
		local left = math.ceil((jobs.Duration or 0) - elapsed)
		RE_Toast:FireClient(player, {Text = "Not done yet! (" .. left .. "s left)", Color = "RED"}); return
	end
	local baseReward = jobs.Reward or 0
	local beliMult   = (state.Economy and state.Economy._BeliMult) or 1.0
	local finalPay   = math.floor(baseReward * beliMult * EventService.getEventMultiplier("beli_boost", "Beli", PrototypeData))
	Rewards.grant(state, "Beli", finalPay, "job")
	state.TotalBeliEarned = (state.TotalBeliEarned or 0) + finalPay
	state.Jobs.Active    = false
	state.Jobs.StartTime = false
	-- Daily task: job done
	state.Daily = state.Daily or {}
	state.Daily.TaskProgress = state.Daily.TaskProgress or {StoryFights=0, JobsDone=0, FishCasts=0}
	state.Daily.TaskProgress.JobsDone = (state.Daily.TaskProgress.JobsDone or 0) + 1
	-- Achievement tracking: jobs completed
	state.JobsCompleted = (state.JobsCompleted or 0) + 1
	-- Battle Pass XP: job complete
	EventService.grantBPXP(state, 15, player, PrototypeData, RE_Toast)
	RE_Toast:FireClient(player, {Text = "Job done! +" .. finalPay .. " Beli", Color = "GREEN"})
end

return ActionJobs