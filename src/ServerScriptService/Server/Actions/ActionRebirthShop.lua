-- ActionRebirthShop.lua
-- Handles: BuyRebirthShopItem

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local ActionRebirthShop = {}

-- One-time perks: key → {Cost, Description (for toast)}
local ONE_TIME_ITEMS = {
	JobEfficiency1  = {Cost = 50,  Toast = "Jobs 10% faster!"},
	GemPack         = {Cost = 50,  Toast = "+150 gems!"},
	VeteranInstinct = {Cost = 75,  Toast = "Start combat Focused 1T!"},
	LuckyFisher     = {Cost = 75,  Toast = "+3 fish luck!"},
	BountyHunter    = {Cost = 100, Toast = "+15% Bounty gain!"},
	FishAutoCast    = {Cost = 100, Toast = "-1s auto-fish cooldown!"},
	JobEfficiency2  = {Cost = 150, Toast = "Jobs 25% faster!", Requires = "JobEfficiency1"},
	CrewMaster      = {Cost = 200, Toast = "Crew missions 25% faster!"},
	KeepT1Upgrades  = {Cost = 250, Toast = "T1 upgrades survive rebirth!"},
	RerollFortune   = {Cost = 250, Toast = "+1 each reroll type per rebirth!"},
	HakiProdigy     = {Cost = 300, Toast = "+25% Haki XP permanently!"},
	AutoUpgrade     = {Cost = 400, Toast = "Auto-upgrade unlocked!"},
}

-- Stackable boosts: key → {BaseCost, CostPerBuy, PerBuy (description), Max}
local STACKABLE_ITEMS = {
	EternalStrength  = {BaseCost = 10, CostPerBuy = 15, Max = 20, Toast = "+5% DMG"},
	EternalVitality  = {BaseCost = 15, CostPerBuy = 15, Max = 20, Toast = "+5% HP"},
	BeliMastery      = {BaseCost = 15, CostPerBuy = 10, Max = 20, Toast = "+5% Beli"},
	XPMastery        = {BaseCost = 15, CostPerBuy = 10, Max = 20, Toast = "+5% XP"},
	CriticalEye      = {BaseCost = 20, CostPerBuy = 15, Max = 20, Toast = "+1% Crit"},
	DodgeMastery     = {BaseCost = 20, CostPerBuy = 15, Max = 20, Toast = "+1% Dodge"},
	AntiDodgeMastery = {BaseCost = 20, CostPerBuy = 15, Max = 20, Toast = "+2 Anti-Dodge"},
	SpeedDemon       = {BaseCost = 15, CostPerBuy = 10, Max = 20, Toast = "+3 Speed"},
	DefenseWall      = {BaseCost = 20, CostPerBuy = 15, Max = 20, Toast = "+2% Defense"},
}

function ActionRebirthShop.BuyRebirthShopItem(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local itemKey = action.Item
	if type(itemKey) ~= "string" then return end

	state.Currency = state.Currency or {Gems = 0, RebirthCredits = 0}
	state.RebirthShop = state.RebirthShop or {}
	local credits = state.Currency.RebirthCredits or 0

	-- Try one-time purchase
	local oneTime = ONE_TIME_ITEMS[itemKey]
	if oneTime then
		if state.RebirthShop[itemKey] == true then
			RE_Toast:FireClient(player, {Text = "Already purchased!", Color = "MUTED"}); return
		end
		-- Check prerequisite
		if oneTime.Requires and not state.RebirthShop[oneTime.Requires] then
			RE_Toast:FireClient(player, {Text = "Requires " .. oneTime.Requires .. " first!", Color = "RED"}); return
		end
		if credits < oneTime.Cost then
			RE_Toast:FireClient(player, {Text = "Need " .. oneTime.Cost .. " credits! You have " .. credits .. ".", Color = "RED"}); return
		end

		Rewards.spend(state, "RebirthCredits", oneTime.Cost, "rebirth_shop") -- credits >= Cost checked above
		state.RebirthShop[itemKey] = true

		-- Apply immediate one-time effects
		if itemKey == "GemPack" then
			Rewards.grant(state, "Gems", 150, "rebirth_shop")
		end

		BuildCalculator.applyBuildBonuses(state, PrototypeData)
		RE_Toast:FireClient(player, {Text = oneTime.Toast, Color = "PURPLE"})
		return
	end

	-- Try stackable purchase
	local stackable = STACKABLE_ITEMS[itemKey]
	if stackable then
		local currentCount = state.RebirthShop[itemKey] or 0
		if currentCount >= stackable.Max then
			RE_Toast:FireClient(player, {Text = "Already maxed!", Color = "MUTED"}); return
		end
		local cost = stackable.BaseCost + currentCount * stackable.CostPerBuy
		if credits < cost then
			RE_Toast:FireClient(player, {Text = "Need " .. cost .. " credits! You have " .. credits .. ".", Color = "RED"}); return
		end

		Rewards.spend(state, "RebirthCredits", cost, "rebirth_shop") -- credits >= cost checked above
		state.RebirthShop[itemKey] = currentCount + 1

		BuildCalculator.applyBuildBonuses(state, PrototypeData)
		RE_Toast:FireClient(player, {Text = stackable.Toast .. " (" .. (currentCount + 1) .. "/" .. stackable.Max .. ")", Color = "PURPLE"})
		return
	end

	RE_Toast:FireClient(player, {Text = "Unknown item!", Color = "RED"})
end

return ActionRebirthShop