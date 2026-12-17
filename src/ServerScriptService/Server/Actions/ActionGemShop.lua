-- ActionGemShop.lua
-- Handles: BuyWithGems

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local ActionGemShop = {}

-- Server-authoritative gem prices (client has a display copy)
local GEM_PASS_PRICES = {
	["Auto Fish"] = 78,
	["Extra Stash Slot"] = 100,
	["2x Beli"] = 198,
	["Fast Bloodline Timer"] = 198,
	["+1 Crew Slot"] = 398,
	["VIP"] = 598,
	["VIP+"] = 1198,
}

local GEM_PROD_PRICES = {
	["Bloodline Reroll x1"] = 50, ["Fruit Reroll x1"] = 50, ["Style Reroll x1"] = 50,
	["Weapon Reroll x1"] = 50,
	["Skip Tier"] = 50,
	["Small Beli Pack"] = 100,
}

-- Maps gamepass display names to State.Gamepasses keys
local PASS_STATE_KEYS = {
	["Auto Fish"] = "AutoFish",
	["+1 Crew Slot"] = "ExtraCrewSlot",
	["2x Beli"] = "DoubleBeli",
	["Fast Bloodline Timer"] = "FastBloodlineTimer",
	["Extra Stash Slot"] = "ExtraStashSlot",
	["VIP"] = "VIP",
	["VIP+"] = "VIPPlus",
}

function ActionGemShop.BuyWithGems(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local itemName = action.Item
	local category = action.Category
	if type(itemName) ~= "string" or type(category) ~= "string" then return end

	state.Currency = state.Currency or {Gems = 0}
	local gems = state.Currency.Gems or 0

	if category == "Gamepass" then
		local price = GEM_PASS_PRICES[itemName]
		if not price then RE_Toast:FireClient(player, {Text = "Unknown item!", Color = "RED"}); return end

		local stateKey = PASS_STATE_KEYS[itemName]
		if not stateKey then return end

		state.Gamepasses = state.Gamepasses or {}
		if state.Gamepasses[stateKey] then
			RE_Toast:FireClient(player, {Text = itemName .. " already owned!", Color = "MUTED"}); return
		end

		if gems < price then
			RE_Toast:FireClient(player, {Text = "Need " .. price .. " gems! You have " .. gems .. ".", Color = "RED"}); return
		end

		Rewards.spend(state, "Gems", price, "gem_shop")
		state.Gamepasses[stateKey] = true
		BuildCalculator.applyBuildBonuses(state, PrototypeData)
		RE_Toast:FireClient(player, {Text = itemName .. " unlocked with gems!", Color = "GREEN"})

	elseif category == "Product" then
		local price = GEM_PROD_PRICES[itemName]
		if not price then RE_Toast:FireClient(player, {Text = "Unknown item!", Color = "RED"}); return end

		if gems < price then
			RE_Toast:FireClient(player, {Text = "Need " .. price .. " gems! You have " .. gems .. ".", Color = "RED"}); return
		end

		Rewards.spend(state, "Gems", price, "gem_shop")

		-- Grant product effects (same as Robux purchase handlers)
		if itemName:match("Reroll x1") then
			local cat = itemName:match("^(%w+) Reroll")
			if cat then
				state.Rerolls = state.Rerolls or {}
				Rewards.grant(state, "Rerolls."..cat, 5, "gem_shop")
				RE_Toast:FireClient(player, {Text = "+5 " .. cat .. " Rerolls!", Color = "GREEN"})
			end
		elseif itemName == "Skip Tier" then
			state.BattlePassTier = (state.BattlePassTier or 0) + 1
			RE_Toast:FireClient(player, {Text = "Battle Pass tier skipped!", Color = "GREEN"})
		elseif itemName == "Small Beli Pack" then
			local amount = 50000000
			Rewards.grant(state, "Beli", amount, "gem_shop")
			state.TotalBeliEarned = (state.TotalBeliEarned or 0) + amount
			RE_Toast:FireClient(player, {Text = "+50M Beli!", Color = "GOLD"})
		else
			RE_Toast:FireClient(player, {Text = "Unknown product!", Color = "RED"}); return
		end
	else
		return
	end
end

return ActionGemShop