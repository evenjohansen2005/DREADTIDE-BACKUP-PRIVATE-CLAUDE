-- PageJobs.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Jobs page: rebuilds when the job, unlocks or pay multipliers change; drawing lives in JobsView.
-- Jobs use 10-second Duration cycles that the server auto-collects; the countdown runs in LiveUpdaters.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local JobsView = require(script.Parent.Parent:WaitForChild("JobsView"))

local clearChildren = Utils.clearChildren

local _lastJobSig = ""

local PageJobs = {}

function PageJobs.refresh(ctx)
	local State = ctx.State
	local _live = ctx._live
	local page = ctx.refs.Pages.Jobs

	-- Signature check: structural only — StartTime/JobsCompleted handled by LiveUpdaters
	-- Treat false as nil (server uses false instead of nil to survive Roblox serialization)
	local _activeJob = State.Jobs and State.Jobs.Active
	if _activeJob == false then _activeJob = nil end
	local arcs = 0
	for _, p in pairs((State.Story and State.Story.Progress) or {}) do if p.BossCleared then arcs += 1 end end
	local newJobSig = tostring(_activeJob)
		.. "|" .. tostring(State.Flags and State.Flags.UnlockTier or 0)
		.. "|" .. arcs
		.. "|" .. tostring(State.Economy and State.Economy._BeliMult or 1)
	if newJobSig == _lastJobSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastJobSig = newJobSig

	-- Initialize float tracker on first load only
	if _live.lastBeli == nil then
		_live.lastBeli = State.Stats and State.Stats.Beli or 0
	end

	clearChildren(page)
	-- redesigned page (board Jobs.dc.html)
	return JobsView.build(ctx, page)
end

return PageJobs
