-- PageCrew.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Crew page: rebuilds when slots, roster or missions change; drawing lives in CrewView (mission timers via LiveUpdaters).

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local CrewView = require(script.Parent.Parent:WaitForChild("CrewView"))

local clearChildren = Utils.clearChildren

local _lastCrewSig = ""

local PageCrew = {}

-- Read Equipped[slot] handling both numeric and string keys (Roblox sparse table serialization)
local function getEquipped(equipped, slot)
	return equipped[slot] or equipped[tostring(slot)]
end

function PageCrew.refresh(ctx)
	local State = ctx.State
	local page = ctx.refs.Pages.Crew

	-- Signature check
	local missionCount = 0
	if State.Crew.Missions then
		for _ in pairs(State.Crew.Missions) do missionCount = missionCount + 1 end
	end
	local eq = State.Crew.Equipped or {}
	local newCrewSig = tostring(getEquipped(eq, 1) or "")
		.. "|" .. tostring(getEquipped(eq, 2) or "")
		.. "|" .. tostring(getEquipped(eq, 3) or "")
		.. "|" .. tostring(getEquipped(eq, 4) or "")
		.. "|" .. tostring(#State.Inventory.CrewOwned)
		.. "|" .. tostring(State.Crew.UnlockedSlots)
		.. "|" .. tostring(State.Crew.HasRobuxFourthSlot or false)
		.. "|" .. tostring(missionCount)
	if newCrewSig == _lastCrewSig and page and #page:GetChildren() > 0 then return false end
	_lastCrewSig = newCrewSig

	clearChildren(page)
	-- redesigned page (board Crew.dc.html)
	return CrewView.build(ctx, page)
end

return PageCrew
