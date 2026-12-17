-- PageFishing.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Fishing page: rebuilds when the rod, luck, cooldown, auto-fish or pay scaling change; drawing lives in FishingView.
-- Casts, streaks and the catch celebration update in place through LiveUpdaters.updateFishLive.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local FishingView = require(script.Parent.Parent:WaitForChild("FishingView"))

local clearChildren = Utils.clearChildren

local _lastFishSig = ""

local PageFishing = {}

function PageFishing.refresh(ctx)
	local State = ctx.State
	local page = ctx.refs.Pages.Fishing
	if not page then return end

	-- Signature check (volatile fields left out so a catch never rebuilds mid-celebration)
	local fishing = State.Fishing or {}
	local arcs = 0
	for _, p in pairs((State.Story and State.Story.Progress) or {}) do if p.BossCleared then arcs += 1 end end
	local newFishSig = tostring(fishing.AutoFishOwned or false)
		.. "|" .. tostring(fishing.RodName or "")
		.. "|" .. tostring(fishing.LuckBonus or 0)
		.. "|" .. tostring(State.Gamepasses and State.Gamepasses.AutoFish or false)
		.. "|" .. tostring(fishing._Cooldown or 5)
		.. "|" .. arcs
		.. "|" .. tostring(State.Economy and State.Economy._FishMult or 1)
	if newFishSig == _lastFishSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastFishSig = newFishSig

	clearChildren(page)
	-- redesigned page (board Fishing.dc.html)
	return FishingView.build(ctx, page)
end

return PageFishing
