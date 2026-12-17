-- ActionRebirth.lua
-- Handles: Rebirth, ParadiseRebirth
local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))

local Players = game:GetService("Players")

local ActionRebirth = {}

-- ── REBIRTH ───────────────────────────────────────────────
function ActionRebirth.Rebirth(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local DataService = services.DataService
	local LeaderboardService = services.LeaderboardService
	local RE_Toast = services.RE_Toast

	local rules = PrototypeData.RebirthRules
	-- Escalating arc gate: each rebirth requires a further arc
	local rebirthCount = state.Stats.Rebirths or 0
	local arcGates = rules.ArcGates or {
		"Fishman Fortress", "Execution Port", "Frozen Kingdom", "Desert Kingdom",
		"Sky Island", "Shipwright City", "Ghost Ship", "Grove Archipelago",
		"Great Prison / Navy HQ",
	}
	local requiredArc = arcGates[math.min(rebirthCount + 1, #arcGates)]
	local prog = state.Story.Progress[requiredArc]
	-- Escalating costs: Base * 2^rebirthCount
	local beliCost = rules.NeedBeli * math.pow(2, rebirthCount)
	local bountyCost = rules.NeedBounty * math.pow(2, rebirthCount)
	if not (prog and prog.BossCleared
		and state.Stats.Beli   >= beliCost
		and state.Stats.Bounty >= bountyCost) then
		RE_Toast:FireClient(player, {Text = "Requirements not met!", Color = "RED"}); return
	end
	-- Snapshot persistent items before rebirth wipe
	local savedRebirths    = (state.Stats and state.Stats.Rebirths or 0) + 1
	local savedGamepasses  = state.Gamepasses and {}
	if savedGamepasses then for k,v in pairs(state.Gamepasses) do savedGamepasses[k] = v end end
	local savedRerolls     = {}
	for k,v in pairs(state.Rerolls or {}) do savedRerolls[k] = v end
	local kept = {
		Bloodline     = state.Build.Active.Bloodline,
		Fruit         = state.Build.Active.Fruit,
		Style         = state.Build.Active.Style,
		Weapon        = state.Build.Active.Weapon,
		Stored        = DataService.deepCopy(state.Build.Stored or {}),
		Stored2       = DataService.deepCopy(state.Build.Stored2 or {}),
		Bloodlines    = DataService.deepCopy(state.Inventory.BloodlinesOwned),
		Fruits        = DataService.deepCopy(state.Inventory.FruitsOwned),
		Styles        = DataService.deepCopy(state.Inventory.StylesOwned),
		Weapons       = DataService.deepCopy(state.Inventory.WeaponsOwned),
		Equipment     = DataService.deepCopy(state.Inventory.EquipmentOwned or {}),
		CrewOwned     = DataService.deepCopy(state.Inventory.CrewOwned or {}),
		EquipSlots    = DataService.deepCopy((state.Equipment and state.Equipment.Equipped) or {}),
		Skills        = DataService.deepCopy((state.Skills and state.Skills.Equipped) or {}),
		SkillSlots    = state.Skills and state.Skills.UnlockedSlots or 3,
		CrewEquipped  = DataService.deepCopy((state.Crew and state.Crew.Equipped) or {false, false, false, false}),
		CrewSlots     = state.Crew and state.Crew.UnlockedSlots or 1,
		CrewRobux     = state.Crew and state.Crew.HasRobuxFourthSlot or false,
		DeepestFloor  = DataService.deepCopy((state.Dungeon and state.Dungeon.DeepestFloor) or {}),
	}
	-- Save persistent meta-state that must survive rebirth
	local savedSettings       = DataService.deepCopy(state.Settings)
	local savedAchievements   = DataService.deepCopy(state.Achievements or {})
	local savedTotalBeli      = state.TotalBeliEarned or 0
	local savedTotalWins      = state.TotalWins or 0
	local savedTotalRolls     = state.TotalRolls or 0
	local savedJobsCompleted  = state.JobsCompleted or 0
	local savedFishCaught     = state.FishCaught or 0
	local savedPity           = DataService.deepCopy(state.Pity or {})
	local savedHardPity       = DataService.deepCopy(state.HardPity or {})
	local savedFlags          = DataService.deepCopy(state.Flags or {})
	local savedCurrency       = DataService.deepCopy(state.Currency or {})
	local savedParadise       = state.ParadiseRebirth
	local savedBestStage      = state.Story and state.Story.BestStageEver or 0
	local savedFirstPurchase  = state.FirstPurchaseBonus
	local savedReceipts       = state.ProcessedReceipts
	local savedBattlePassXP   = state.BattlePassXP or 0
	local savedBattlePassTier = state.BattlePassTier or 0
	local savedBPClaimed      = DataService.deepCopy(state.BattlePassClaimed or {})
	local savedBPFree         = DataService.deepCopy(state.BattlePassFreeClaimed or {})
	local savedBPPrem         = DataService.deepCopy(state.BattlePassPremClaimed or {})
	local savedBPPremium      = state.BattlePassPremium
	local savedDaily          = DataService.deepCopy(state.Daily or {})
	local savedClaimedEvents  = DataService.deepCopy(state.ClaimedEvents or {})
	local savedShop           = DataService.deepCopy(state.Shop or {})
	local savedRebirthShop    = DataService.deepCopy(state.RebirthShop or {})

	-- T1 upgrade retention: 25% (or 100% if KeepT1Upgrades perk purchased)
	local keepT1Pct = savedRebirthShop.KeepT1Upgrades and 1.0 or 0.25
	local savedT1Upgrades = {}
	for _, upg in ipairs(PrototypeData.Upgrades) do
		if (upg.UnlockTier or 1) == 1 then
			local retained = math.floor(BuildCalculator.getUpgradeLevel(state, upg.Name) * keepT1Pct)
			if retained > 0 then
				savedT1Upgrades[upg.Name] = retained
			end
		end
	end

	-- Grant rebirth credits (linear: rebirth N gives N*10, plus upgrade bonus)
	local creditBoost = state.Stats and state.Stats._RebirthCreditBoost or 0
	local creditsEarned = savedRebirths * 10 + creditBoost
	Rewards.grant({Currency = savedCurrency}, "RebirthCredits", creditsEarned, "rebirth") -- savedCurrency is the detached table restored after the wipe

	-- RerollFortune perk: +1 of each reroll type on rebirth
	if savedRebirthShop.RerollFortune then
		for k, _ in pairs(savedRerolls) do
			Rewards.grant({Rerolls = savedRerolls}, "Rerolls."..k, 1, "rebirth_fortune")
		end
	end
	-- Wipe state IN-PLACE (must keep same table reference — ActionRouter holds it)
	local defaults = PrototypeData.CreateState()
	for k in pairs(state) do state[k] = nil end
	for k, v in pairs(defaults) do state[k] = v end
	-- Restore rebirth count + rollables
	state.Stats.Rebirths             = savedRebirths
	if services.Analytics then pcall(services.Analytics.logRebirth, player, state, savedRebirths) end
	state.Build.Active.Bloodline     = kept.Bloodline
	state.Build.Active.Fruit         = kept.Fruit
	state.Build.Active.Style         = kept.Style
	state.Build.Active.Weapon        = kept.Weapon
	state.Inventory.BloodlinesOwned  = kept.Bloodlines
	state.Inventory.FruitsOwned      = kept.Fruits
	state.Inventory.StylesOwned      = kept.Styles
	state.Inventory.WeaponsOwned     = kept.Weapons
	state.Inventory.EquipmentOwned   = kept.Equipment
	state.Build.Stored               = kept.Stored
	state.Build.Stored2              = kept.Stored2
	state.Equipment.Equipped         = kept.EquipSlots
	state.Skills.Equipped            = kept.Skills
	state.Skills.UnlockedSlots       = kept.SkillSlots
	state.Inventory.CrewOwned        = kept.CrewOwned
	state.Crew.Equipped              = kept.CrewEquipped
	state.Crew.UnlockedSlots         = kept.CrewSlots
	state.Crew.HasRobuxFourthSlot    = kept.CrewRobux
	state.Dungeon.DeepestFloor       = kept.DeepestFloor
	-- Restore rerolls (+1 of every type as rebirth bonus)
	state.Rerolls = savedRerolls
	for k,_ in pairs(state.Rerolls) do
		Rewards.grant(state, "Rerolls."..k, 5, "rebirth")
	end
	-- Restore gamepasses
	if savedGamepasses then state.Gamepasses = savedGamepasses end
	-- Restore persistent meta-state
	state.Settings              = savedSettings
	state.Achievements          = savedAchievements
	state.TotalBeliEarned       = savedTotalBeli
	state.TotalWins             = savedTotalWins
	state.TotalRolls            = savedTotalRolls
	state.JobsCompleted         = savedJobsCompleted
	state.FishCaught            = savedFishCaught
	state.Pity                  = savedPity
	state.HardPity              = savedHardPity
	state.Flags                 = savedFlags
	state.Currency              = savedCurrency
	state.ParadiseRebirth       = savedParadise
	state.Story.BestStageEver   = savedBestStage
	state.FirstPurchaseBonus    = savedFirstPurchase
	state.ProcessedReceipts     = savedReceipts
	state.BattlePassXP          = savedBattlePassXP
	state.BattlePassTier        = savedBattlePassTier
	state.BattlePassClaimed     = savedBPClaimed
	state.BattlePassFreeClaimed = savedBPFree
	state.BattlePassPremClaimed = savedBPPrem
	state.BattlePassPremium     = savedBPPremium
	state.Daily                 = savedDaily
	state.ClaimedEvents         = savedClaimedEvents
	state.Shop                  = savedShop
	state.RebirthShop           = savedRebirthShop
	-- Restore retained T1 upgrades
	if next(savedT1Upgrades) then
		state.Upgrades = state.Upgrades or {}
		state.Upgrades.T1 = state.Upgrades.T1 or {}
		for upgName, lvl in pairs(savedT1Upgrades) do
			state.Upgrades.T1[upgName] = lvl
		end
	end
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	-- Update leaderboard AFTER rebuild so it captures new rebirth count
	LeaderboardService.update(state, player.UserId, player.DisplayName)
	RE_Toast:FireClient(player, {Text = "Rebirth " .. savedRebirths .. "! +" .. creditsEarned .. " credits. Progress reset. Multipliers increased.", Color = "GOLD"})
	-- Server-wide announcement for first rebirth
	if savedRebirths == 1 then
		for _, p in ipairs(Players:GetPlayers()) do
			RE_Toast:FireClient(p, {Text = player.DisplayName .. " completed their first Rebirth!", Color = "GOLD"})
		end
	end
end

-- ── PARADISE REBIRTH (one-time prestige gate to New World) ────
function ActionRebirth.ParadiseRebirth(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	if state.ParadiseRebirth then
		RE_Toast:FireClient(player, {Text = "Already ascended to the New World!", Color = "AMBER"}); return
	end
	local pr = PrototypeData.ParadiseRebirthRules
	-- Check boss cleared
	local bossProg = state.Story.Progress[pr.NeedBossArc]
	if not (bossProg and bossProg.BossCleared) then
		RE_Toast:FireClient(player, {Text = "Defeat The Magma Admiral (Arc 12 boss) first!", Color = "RED"}); return
	end
	-- Check all 12 arcs cleared
	for _, arcName in ipairs(pr.NeedAllArcs) do
		local p = state.Story.Progress[arcName]
		if not (p and p.BossCleared) then
			RE_Toast:FireClient(player, {Text = "Clear all 12 arcs first! Missing: " .. arcName, Color = "RED"}); return
		end
	end
	-- Check bounty gate
	if (state.Stats.Bounty or 0) < pr.NeedBounty then
		RE_Toast:FireClient(player, {Text = "Need 50M Bounty to ascend!", Color = "RED"}); return
	end
	state.ParadiseRebirth = true
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	RE_Toast:FireClient(player, {Text = "PARADISE REBIRTH! The New World unlocks. +15% ATK, +15% HP forever.", Color = "GOLD"})
end

return ActionRebirth