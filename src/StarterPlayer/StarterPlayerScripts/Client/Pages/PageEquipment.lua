-- PageEquipment.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Gear page: rebuilds only when the loadout, vault size or filter changes; drawing lives in GearView.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local GearView = require(script.Parent.Parent:WaitForChild("GearView"))

local clearChildren = Utils.clearChildren

local _lastEquipSig = ""

local PageEquipment = {}

function PageEquipment.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.Equipment

	-- Signature check
	local newEquipSig = tostring(State.Equipment.Equipped.Hat)
		.. "|" .. tostring(State.Equipment.Equipped.Armor)
		.. "|" .. tostring(State.Equipment.Equipped.Boots)
		.. "|" .. tostring(State.Equipment.Equipped.Accessory)
		.. "|" .. tostring(#State.Inventory.EquipmentOwned)
		.. "|" .. tostring(refs._equipFilter or "All")
	if newEquipSig == _lastEquipSig and page and #page:GetChildren() > 0 then return false end
	_lastEquipSig = newEquipSig

	clearChildren(page)
	-- redesigned page (board Equipment.dc.html)
	return GearView.build(ctx, page)
end

return PageEquipment
