-- ActionShop.lua
-- Handles: BuyShopItem, RefreshShop

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local ActionShop = {}

-- ── BUY SHOP ITEM ───────────────────────────────────────
function ActionShop.BuyShopItem(state, action, player, services)
	local RE_Toast = services.RE_Toast

	state.Shop = state.Shop or {Slots={}, RefreshTime=0}
	local slotIdx = action.SlotIndex
	local slot    = state.Shop.Slots[slotIdx]
	if not slot then RE_Toast:FireClient(player, {Text="Invalid slot.", Color="RED"}); return end
	if slot.Sold then RE_Toast:FireClient(player, {Text="Already sold!", Color="RED"}); return end
	if (state.Stats.Beli or 0) < slot.Price then
		RE_Toast:FireClient(player, {Text="Not enough Beli! Need "..slot.Price, Color="RED"}); return
	end
	Rewards.spend(state, "Beli", slot.Price, "gear_shop")
	slot.Sold = true
	state.Inventory = state.Inventory or {}
	state.Inventory.EquipmentOwned = state.Inventory.EquipmentOwned or {}
	local _shopAlready = false
	for _, n in ipairs(state.Inventory.EquipmentOwned) do if n == slot.Name then _shopAlready = true; break end end
	if not _shopAlready then table.insert(state.Inventory.EquipmentOwned, slot.Name) end
	RE_Toast:FireClient(player, {Text="Purchased: "..slot.Name, Color="GOLD"})
end

-- ── REFRESH SHOP ─────────────────────────────────────────
function ActionShop.RefreshShop(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	-- Scale refresh cost by arc progression (stays ~2-3 job cycles)
	local _arcsCleared = 0
	if state.Story and state.Story.Progress then
		for _, p in pairs(state.Story.Progress) do if p.BossCleared then _arcsCleared = _arcsCleared + 1 end end
	end
	local REFRESH_COST = math.floor(50000 * (1.42 ^ _arcsCleared))
	state.Shop = state.Shop or {Slots={}, RefreshTime=0}
	local lastRefresh = state.Shop.LastManualRefresh or 0
	if (Clock.now() - lastRefresh) < 30 then
		RE_Toast:FireClient(player, {Text="Shop refresh on cooldown! Wait " .. (30 - (Clock.now() - lastRefresh)) .. "s", Color="RED"}); return
	end
	if (state.Stats.Beli or 0) < REFRESH_COST then
		RE_Toast:FireClient(player, {Text="Need " .. REFRESH_COST .. " Beli to refresh!", Color="RED"}); return
	end
	Rewards.spend(state, "Beli", REFRESH_COST, "gear_shop_refresh")
	state.Shop.Slots = BuildCalculator.generateShopSlots(state, PrototypeData)
	state.Shop.RefreshTime = Clock.now() + 300
	state.Shop.LastManualRefresh = Clock.now()
	RE_Toast:FireClient(player, {Text="Shop refreshed!", Color="GOLD"})
end

return ActionShop