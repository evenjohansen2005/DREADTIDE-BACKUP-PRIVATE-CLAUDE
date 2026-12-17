-- PageSkills.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Skills page: rebuilds on loadout, slot, build or filter changes; drawing lives in SkillsView.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local SkillsView = require(script.Parent.Parent:WaitForChild("SkillsView"))

local clearChildren = Utils.clearChildren

local _lastSkillsSig = ""

local PageSkills = {}

function PageSkills.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Skills

	-- Signature check (use tostring per slot to handle nil gaps in sparse array)
	local _eqParts = {}
	for _i = 1, 6 do _eqParts[_i] = tostring(State.Skills.Equipped[_i] or "") end
	local _haki = State.Haki or {}
	local newSkillsSig = table.concat(_eqParts, ",")
		.. "|" .. tostring(State.Skills.UnlockedSlots)
		.. "|" .. tostring(State.Build.Active.Bloodline)
		.. "|" .. tostring(State.Build.Active.Fruit)
		.. "|" .. tostring(State.Build.Active.Style)
		.. "|" .. tostring(State.Build.Active.Weapon)
		.. "|" .. tostring(_haki.ArmamentUnlocked) .. tostring(_haki.ObservationUnlocked) .. tostring(_haki.ConquerorUnlocked)
		.. "|" .. tostring(_live.skillsFilter or "All")
	if newSkillsSig == _lastSkillsSig and page and #page:GetChildren() > 0 then return false end
	_lastSkillsSig = newSkillsSig

	-- keep the library's scroll position across rebuilds
	local innerY = (_live.skillsInnerScroll and _live.skillsInnerScroll.Parent) and _live.skillsInnerScroll.CanvasPosition.Y or 0
	clearChildren(page)
	page.ScrollingEnabled = false
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasSize = UDim2.new()
	page.CanvasPosition = Vector2.zero

	-- redesigned page (board Skills.dc.html)
	local ok = SkillsView.build(ctx, page, {refresh = function() PageSkills.refresh(ctx) end})
	task.defer(function()
		local scroll = _live.skillsInnerScroll
		if scroll and scroll.Parent then
			local maxY = math.max(0, scroll.AbsoluteCanvasSize.Y - scroll.AbsoluteSize.Y)
			scroll.CanvasPosition = Vector2.new(0, math.min(innerY, maxY))
		end
	end)
	return ok
end

return PageSkills
