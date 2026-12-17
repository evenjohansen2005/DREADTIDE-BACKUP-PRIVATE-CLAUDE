-- MarketplaceHandler.lua
-- Owns MarketplaceService.ProcessReceipt callback,
-- gamepass purchase handlers, and product purchase handlers.

local Rewards = require(script.Parent:WaitForChild("Rewards"))
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))

local MarketplaceHandler = {}

-- Call once from ServerMain to wire up marketplace callbacks.
-- services must contain: PrototypeData, DataService, BuildCalculator, RE_Toast, RE_StateUpdate
function MarketplaceHandler.init(services)
	local PrototypeData = services.PrototypeData
	local DataService = services.DataService
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast
	local RE_StateUpdate = services.RE_StateUpdate

	-- ════════════════════════════════════════════════════════════
	-- GAMEPASS PURCHASE FINISHED
	-- ════════════════════════════════════════════════════════════
	MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player, passId, purchased)
		if not purchased then return end
		local state = DataService.getState(player.UserId)
		if not state then return end
		state.Gamepasses = state.Gamepasses or {}
		for passName, pid in pairs(PrototypeData.GamepassIds or {}) do
			if pid == passId then
				if passName == "Auto Fish"            then state.Gamepasses.AutoFish            = true end
				if passName == "+1 Crew Slot"         then state.Gamepasses.ExtraCrewSlot = true; state.Crew = state.Crew or {}; state.Crew.HasRobuxFourthSlot = true end
				if passName == "2x Beli"              then state.Gamepasses.DoubleBeli           = true end
				if passName == "Fast Bloodline Timer" then state.Gamepasses.FastBloodlineTimer   = true end
				if passName == "Extra Stash Slot"     then state.Gamepasses.ExtraStashSlot       = true end
				if passName == "VIP"                  then state.Gamepasses.VIP                  = true end
				if passName == "VIP+"                 then state.Gamepasses.VIPPlus              = true end
				break
			end
		end
		BuildCalculator.applyBuildBonuses(state, PrototypeData)
		DataService.setState(player.UserId, state)
		RE_StateUpdate:FireClient(player, state)
	end)

	-- ════════════════════════════════════════════════════════════
	-- DEVELOPER PRODUCT RECEIPTS
	-- ════════════════════════════════════════════════════════════
	MarketplaceService.ProcessReceipt = function(receiptInfo)
		local player = Players:GetPlayerByUserId(receiptInfo.PlayerId)
		if not player then return Enum.ProductPurchaseDecision.NotProcessedYet end
		local state = DataService.getState(receiptInfo.PlayerId)
		if not state then return Enum.ProductPurchaseDecision.NotProcessedYet end
		-- Roblox retries a receipt until we answer PurchaseGranted; remembering each purchase stops a retry granting twice
		-- shortcut: one entry per product purchase, never trimmed; trim old entries if saves ever approach the DataStore size limit
		state.ProcessedReceipts = state.ProcessedReceipts or {}
		if state.ProcessedReceipts[receiptInfo.PurchaseId] then
			return DataService.save(player, state) and Enum.ProductPurchaseDecision.PurchaseGranted or Enum.ProductPurchaseDecision.NotProcessedYet
		end
		local productId = receiptInfo.ProductId
		local productName = nil
		for name, pid in pairs(PrototypeData.ProductIds or {}) do
			if pid == productId then productName = name; break end
		end
		if not productName then return Enum.ProductPurchaseDecision.PurchaseGranted end
		state.Gamepasses = state.Gamepasses or {}
		state.Rerolls    = state.Rerolls or {}

		-- First-Purchase Bonus: grant bonus rewards on first-ever Robux spend
		if not state.FirstPurchaseBonus then
			state.FirstPurchaseBonus = true
			-- Bonus: 5 of each reroll + 50,000 Beli
			state.Rerolls = state.Rerolls or {}
			for _, cat in ipairs({"Bloodline","Fruit","Style","Weapon"}) do
				Rewards.grant(state, "Rerolls."..cat, 5, "robux")
			end
			Rewards.grant(state, "Beli", 50000, "robux_product")
			RE_Toast:FireClient(player, {Text="FIRST PURCHASE BONUS! +5 All Rerolls +50,000 Beli!", Color="MYTHICAL"})
		end

		if     productName == "Small Beli Pack"     then
			Rewards.grant(state, "Beli", 50000000, "robux_product")
			RE_Toast:FireClient(player, {Text = "Received 50,000,000 Beli!", Color = "GOLD"})
		elseif productName == "Bloodline Reroll x1" then
			Rewards.grant(state, "Rerolls.Bloodline", 5, "robux")
			RE_Toast:FireClient(player, {Text = "+5 Bloodline Rerolls!", Color = "GREEN"})
		elseif productName == "Style Reroll x1"     then
			Rewards.grant(state, "Rerolls.Style", 5, "robux")
			RE_Toast:FireClient(player, {Text = "+5 Style Rerolls!", Color = "GREEN"})
		elseif productName == "Weapon Reroll x1"    then
			Rewards.grant(state, "Rerolls.Weapon", 5, "robux")
			RE_Toast:FireClient(player, {Text = "+5 Weapon Rerolls!", Color = "GREEN"})
		elseif productName == "Fruit Reroll x1"     then
			Rewards.grant(state, "Rerolls.Fruit", 5, "robux")
			RE_Toast:FireClient(player, {Text = "+5 Fruit Rerolls!", Color = "GREEN"})
		elseif productName == "Small Donation"      then
			RE_Toast:FireClient(player, {Text = "Thank you for your support!", Color = "BLUE"})
		elseif productName == "Medium Donation"     then
			RE_Toast:FireClient(player, {Text = "You're a legend! Thank you!", Color = "LEGENDARY"})
		elseif productName == "Starter Bundle"      then
			Rewards.grant(state, "Rerolls.Bloodline", 5, "robux")
			Rewards.grant(state, "Beli", 5000, "robux_product")
			state.Gamepasses.AutoFish = true
			BuildCalculator.applyBuildBonuses(state, PrototypeData)
			RE_Toast:FireClient(player, {Text = "Starter Bundle unlocked!", Color = "GOLD"})
		elseif productName == "Captain's Bundle"   then
			for _, cat in ipairs({"Bloodline","Fruit","Style","Weapon"}) do
				Rewards.grant(state, "Rerolls."..cat, 10, "robux")
			end
			state.Gamepasses.DoubleBeli = true; state.Gamepasses.ExtraCrewSlot = true
			state.Crew = state.Crew or {}; state.Crew.HasRobuxFourthSlot = true
			BuildCalculator.applyBuildBonuses(state, PrototypeData)
			RE_Toast:FireClient(player, {Text = "Captain's Bundle unlocked!", Color = "LEGENDARY"})
		elseif productName == "Open Waters Bundle"   then
			for _, cat in ipairs({"Bloodline","Fruit","Style","Weapon"}) do
				Rewards.grant(state, "Rerolls."..cat, 25, "robux")
			end
			state.Gamepasses.AutoFish = true; state.Gamepasses.ExtraCrewSlot = true
			state.Gamepasses.DoubleBeli = true; state.Gamepasses.FastBloodlineTimer = true
			state.Gamepasses.ExtraStashSlot = true; state.Gamepasses.VIP = true
			state.Gamepasses.VIPPlus = true
			state.Crew = state.Crew or {}; state.Crew.HasRobuxFourthSlot = true
			BuildCalculator.applyBuildBonuses(state, PrototypeData)
			RE_Toast:FireClient(player, {Text = "Open Waters Bundle! You are a legend!", Color = "MYTHICAL"})
		elseif productName == "BattlePassPremium" then
			state.BattlePassPremium = true
			RE_Toast:FireClient(player, {Text = "Premium Battle Pass Unlocked! All premium rewards available.", Color = "MYTHICAL"})
		elseif productName == "SkipTier" then
			local bp = PrototypeData.BattlePass
			local maxTier = bp and bp.MaxTier or 30
			local newTier = math.min((state.BattlePassTier or 0) + 1, maxTier)
			state.BattlePassTier = newTier
			-- Auto-claim the skipped tier's rewards
			local tierData = bp and bp.Tiers and bp.Tiers[newTier]
			if tierData then
				state.BattlePassClaimed = state.BattlePassClaimed or {}
				local function grantReward(rw)
					if not rw then return end
					if rw.Beli then Rewards.grant(state, "Beli", rw.Beli, "battle_pass") end
					if rw.BloodlineRerolls then Rewards.grant(state, "Rerolls.Bloodline", rw.BloodlineRerolls, "robux") end
					if rw.StyleRerolls then Rewards.grant(state, "Rerolls.Style", rw.StyleRerolls, "robux") end
					if rw.FruitRerolls then Rewards.grant(state, "Rerolls.Fruit", rw.FruitRerolls, "robux") end
					if rw.WeaponRerolls then Rewards.grant(state, "Rerolls.Weapon", rw.WeaponRerolls, "robux") end
				end
				grantReward(tierData[2]) -- free reward
				if state.BattlePassPremium and tierData[3] then
					grantReward(tierData[3]) -- premium reward
				end
				state.BattlePassClaimed[newTier] = Clock.now()
			end
			RE_Toast:FireClient(player, {Text = "Tier skipped! Tier " .. newTier .. " rewards claimed.", Color = "GOLD"})
		end
		state.ProcessedReceipts[receiptInfo.PurchaseId] = true
		DataService.setState(receiptInfo.PlayerId, state)
		RE_StateUpdate:FireClient(player, state)
		-- Confirm only once the grant is on disk; if the save fails Roblox retries, and the record above prevents a double grant
		if not DataService.save(player, state) then return Enum.ProductPurchaseDecision.NotProcessedYet end
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
end

-- Check gamepasses on player load (call from ServerMain during RF_LoadData)
function MarketplaceHandler.checkGamepasses(player, state, PrototypeData, BuildCalculator)
	state.Gamepasses = state.Gamepasses or {}
	for passName, passId in pairs(PrototypeData.GamepassIds or {}) do
		local ok, owned = pcall(MarketplaceService.UserOwnsGamePassAsync, MarketplaceService, player.UserId, passId)
		if ok and owned then
			if passName == "Auto Fish"            then state.Gamepasses.AutoFish            = true end
			if passName == "+1 Crew Slot"         then state.Gamepasses.ExtraCrewSlot = true; state.Crew = state.Crew or {}; state.Crew.HasRobuxFourthSlot = true end
			if passName == "2x Beli"              then state.Gamepasses.DoubleBeli           = true end
			if passName == "Fast Bloodline Timer" then state.Gamepasses.FastBloodlineTimer   = true end
			if passName == "Extra Stash Slot"     then state.Gamepasses.ExtraStashSlot       = true end
			if passName == "VIP"                  then state.Gamepasses.VIP                  = true end
			if passName == "VIP+"                 then state.Gamepasses.VIPPlus              = true end
			if passName == "BattlePassPremium"    then state.BattlePassPremium               = true end
		end
	end
end

return MarketplaceHandler