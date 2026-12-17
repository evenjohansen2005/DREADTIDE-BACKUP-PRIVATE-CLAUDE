-- ActionEquip.lua
-- Handles: EquipItem, UnequipItem

local ActionEquip = {}

-- ── EQUIP ITEM ────────────────────────────────────────────
function ActionEquip.EquipItem(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	if type(action.Item) ~= "string" and type(action.ItemName) ~= "string" then return end
	local item
	for _, eq in ipairs(PrototypeData.Equipment) do if eq.Name == action.ItemName then item = eq; break end end
	if not item then return end
	-- Check ownership
	local owned = false
	for _, ownedItem in ipairs(state.Inventory.EquipmentOwned or {}) do
		if ownedItem == item.Name then owned = true; break end
	end
	if not owned then return end
	state.Equipment.Equipped[item.Slot] = item.Name
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	RE_Toast:FireClient(player, {Text = "Equipped: " .. item.Name, Color = "TEAL"})
end

-- ── UNEQUIP ITEM ──────────────────────────────────────────────
function ActionEquip.UnequipItem(state, action, player, services)
	local BuildCalculator = services.BuildCalculator
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	if type(action.Item) ~= "string" and type(action.Slot) ~= "string" then return end
	local slot = action.Slot  -- "Hat", "Armor", "Boots", "Accessory"
	if not slot then return end
	state.Equipment = state.Equipment or {Equipped={}}
	local oldItem = state.Equipment.Equipped[slot]
	if not oldItem then RE_Toast:FireClient(player, {Text="Nothing equipped in " .. slot, Color="RED"}); return end
	state.Equipment.Equipped[slot] = nil
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	RE_Toast:FireClient(player, {Text=oldItem .. " unequipped.", Color="AMBER"})
end

return ActionEquip