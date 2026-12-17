-- ActionReroll.lua
-- Handles: Reroll, SwapStash, ClearStash, SwapStash2, StoreStash2, ClearStash2
local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))

local Players = game:GetService("Players")
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))

local ActionReroll = {}

local VALID_MULTI_COUNTS = {[1]=true, [3]=true, [5]=true, [10]=true}

-- ── AUTO-EQUIP BEST SKILLS ───────────────────────────────
-- Phase 1: Remove orphan skills (source item no longer active)
-- Phase 2: Collect all valid skills for current build
-- Phase 3: Fill empty slots with best available (highest DamagePercent first)
local function autoEquipBestSkills(state, PrototypeData, BuildCalculator)
	local skills = state.Skills or {}
	skills.Equipped = skills.Equipped or {}

	-- Phase 1: Cleanup orphans — any equipped skill whose source isn't currently active
	for slot = 1, 6 do
		local skillName = skills.Equipped[slot]
		if skillName and not BuildCalculator.canUseSkill(state, skillName, PrototypeData) then
			skills.Equipped[slot] = nil
		end
	end

	-- Phase 2: Collect all valid skills for current build
	local available = {}
	for _, skill in ipairs(PrototypeData.Skills) do
		if BuildCalculator.canUseSkillDef(state, skill) then table.insert(available, skill) end
	end

	-- Filter out already-equipped skills
	local equipped = {}
	for slot = 1, 6 do
		if skills.Equipped[slot] then equipped[skills.Equipped[slot]] = true end
	end
	local candidates = {}
	for _, skill in ipairs(available) do
		if not equipped[skill.Name] then
			table.insert(candidates, skill)
		end
	end

	-- Phase 3: Sort by DamagePercent descending (best damage first, utility last)
	table.sort(candidates, function(a, b)
		return (a.DamagePercent or 0) > (b.DamagePercent or 0)
	end)

	-- Fill empty slots
	local maxSlots = skills.UnlockedSlots or 3
	local ci = 1
	for slot = 1, maxSlots do
		if not skills.Equipped[slot] and ci <= #candidates then
			skills.Equipped[slot] = candidates[ci].Name
			ci += 1
		end
	end
end

function ActionReroll.Reroll(state, action, player, services)
	if type(action.Category) ~= "string" then return end
	local cat  = action.Category
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local poolFn = BuildCalculator.POOLS[cat]
	local pool = poolFn and poolFn(PrototypeData)
	if not pool then return end

	-- Multi-roll count (default 1, clamped to valid values)
	local count = (type(action.Count) == "number" and VALID_MULTI_COUNTS[action.Count]) and action.Count or 1

	if (state.Rerolls[cat] or 0) < count then
		RE_Toast:FireClient(player, {Text = "Need " .. count .. " " .. cat .. " rerolls! (have " .. (state.Rerolls[cat] or 0) .. ")", Color = "RED"}); return
	end
	-- Luck-multiplier pity (initialize for old saves)
	state.Pity = state.Pity or {Bloodline=0, Fruit=0, Style=0, Weapon=0}
	state.Pity[cat] = state.Pity[cat] or 0
	local pityCount = state.Pity[cat]
	local luckMult, luckLabel, nextThresh = BuildCalculator.getLuckLevel(pityCount, PrototypeData)
	local RARITY_RANK = BuildCalculator.RARITY_RANK
	local OWNED_KEYS = BuildCalculator.OWNED_KEYS

	-- Hard pity thresholds
	local HARD_PITY = {Legendary = 50, Mythical = 200, Secret = 500}
	state.HardPity = state.HardPity or {}
	state.HardPity[cat] = state.HardPity[cat] or {Legendary = 0, Mythical = 0, Secret = 0}

	-- Roll N times, keep the best result
	local bestResult = nil
	local bestRank = -1
	local subRollsBelowRare = 0
	for i = 1, count do
		local result = BuildCalculator.rollWithLuck(pool, pityCount + subRollsBelowRare, PrototypeData)
		-- First-roll guarantee (only on first sub-roll)
		state.Flags = state.Flags or {}
		state.Flags.FirstRoll = state.Flags.FirstRoll or {}
		if i == 1 and not state.Flags.FirstRoll[cat] then
			local _isFirstEver = not state.Flags.FirstRollDone
			local _targetRank  = _isFirstEver and RARITY_RANK["Rare"] or RARITY_RANK["Uncommon"]
			local _fr = 0
			while (RARITY_RANK[result.Rarity] or 0) < _targetRank and _fr < 30 do
				result = BuildCalculator.rollWithLuck(pool, _isFirstEver and 100 or pityCount, PrototypeData)
				_fr += 1
			end
			subRollsBelowRare = subRollsBelowRare + _fr
			state.Flags.FirstRoll[cat]  = true
			state.Flags.FirstRollDone   = true
		end
		-- Increment hard pity counters per sub-roll
		state.HardPity[cat].Legendary = (state.HardPity[cat].Legendary or 0) + 1
		state.HardPity[cat].Mythical = (state.HardPity[cat].Mythical or 0) + 1
		state.HardPity[cat].Secret = (state.HardPity[cat].Secret or 0) + 1
		-- Hard pity override: force rarity if threshold hit (check highest first)
		if state.HardPity[cat].Secret >= HARD_PITY.Secret then
			local _hp = {}
			for _, it in ipairs(pool) do if it.Rarity == "Secret" then _hp[#_hp+1] = it end end
			if #_hp > 0 then result = _hp[Rng.int(1, #_hp)] end
		elseif state.HardPity[cat].Mythical >= HARD_PITY.Mythical then
			local _hp = {}
			for _, it in ipairs(pool) do if it.Rarity == "Mythical" then _hp[#_hp+1] = it end end
			if #_hp > 0 then result = _hp[Rng.int(1, #_hp)] end
		elseif state.HardPity[cat].Legendary >= HARD_PITY.Legendary then
			local _hp = {}
			for _, it in ipairs(pool) do if it.Rarity == "Legendary" then _hp[#_hp+1] = it end end
			if #_hp > 0 then result = _hp[Rng.int(1, #_hp)] end
		end
		-- Reset hard pity counters for rolled rarity and above
		local rank = RARITY_RANK[result.Rarity] or 0
		if rank >= (RARITY_RANK.Legendary or 5) then state.HardPity[cat].Legendary = 0 end
		if rank >= (RARITY_RANK.Mythical or 6) then state.HardPity[cat].Mythical = 0 end
		if rank >= (RARITY_RANK.Secret or 7) then state.HardPity[cat].Secret = 0 end
		-- Track best
		if rank > bestRank then
			bestResult = result
			bestRank = rank
		end
		-- Track soft pity for sub-rolls
		if rank < (RARITY_RANK['Rare'] or 3) then
			subRollsBelowRare = subRollsBelowRare + 1
		end
	end
	local result = bestResult

	-- (Luck level and multi-roll info displayed on page, not as toasts)
	local oldName = state.Build.Active[cat]
	-- Stash is manual only — player uses STORE button to save items
	state.Build.Active[cat]  = result.Name
	Rewards.spend(state, "Rerolls."..cat, count, "reroll")
	-- Daily task tracking: rolls used
	state.Daily = state.Daily or {}
	state.Daily.TaskProgress = state.Daily.TaskProgress or {}
	state.Daily.TaskProgress.RollsUsed = (state.Daily.TaskProgress.RollsUsed or 0) + count
	-- Achievement tracking: total rolls
	state.TotalRolls = (state.TotalRolls or 0) + count
	-- Battle Pass XP: reroll (25 per roll spent)
	services.EventService.grantBPXP(state, 25 * count, player, PrototypeData, RE_Toast)
	-- Auto-unequip skills that belonged to the old source (Fruit/Style/Weapon only)
	if (cat == "Fruit" or cat == "Style" or cat == "Weapon") and oldName then
		local unequipped = {}
		for slot = 1, 6 do
			local skillName = state.Skills.Equipped[slot]
			if skillName then
				for _, skillDef in ipairs(PrototypeData.Skills) do
					if skillDef.Name == skillName and skillDef.SourceType == cat and skillDef.SourceName == oldName then
						state.Skills.Equipped[slot] = nil
						table.insert(unequipped, skillName)
						break
					end
				end
			end
		end
		-- (Unequipped skills shown on page rebuild, not as toast)
	end
	-- Luck meter: always increments, NEVER resets. Reaches higher tiers over time.
	state.Pity[cat] = pityCount + count
	local ownedKey = OWNED_KEYS[cat]
	if ownedKey and state.Inventory[ownedKey] then
		local found = false
		for _, n in ipairs(state.Inventory[ownedKey]) do if n == result.Name then found = true; break end end
		if not found then table.insert(state.Inventory[ownedKey], result.Name) end
	end
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	autoEquipBestSkills(state, PrototypeData, services.BuildCalculator)
	local rarityColors = {Common="MUTED", Uncommon="GREEN", Rare="BLUE", Epic="PURPLE", Legendary="LEGENDARY", Mythical="MYTHICAL", Secret="SECRET"}
	local colorKey = rarityColors[result.Rarity] or "BLUE"
	RE_Toast:FireClient(player, {Text = result.Name .. "  (" .. result.Rarity .. ")", Color = colorKey})
	if services.Analytics then
		pcall(services.Analytics.logReroll, player, cat, result.Name, result.Rarity, state.Rerolls[cat], state.Pity[cat], nil)
	end
	-- Server-wide announcement for Mythical / Secret rolls
	if result.Rarity == "Mythical" or result.Rarity == "Secret" then
		local RE_Announce = services.RE_Announce
		if RE_Announce then
			RE_Announce:FireAllClients({
				Text = player.DisplayName .. " rolled " .. result.Rarity .. " " .. result.Name .. "!",
				Color = result.Rarity == "Secret" and "SECRET" or "MYTHICAL",
			})
		end
	end
end

function ActionReroll.StoreStash(state, action, player, services)
	local cat = action.Category
	if type(cat) ~= "string" then return end
	local PrototypeData = services.PrototypeData
	local activeName = state.Build.Active[cat]
	if not activeName then return end
	-- Move active to stash (not copy)
	state.Build.Stored[cat] = activeName
	state.Build.Active[cat] = nil
	-- Unequip skills from the moved item
	if (cat == "Fruit" or cat == "Style" or cat == "Weapon") then
		for slot = 1, 6 do
			local skillName = state.Skills.Equipped[slot]
			if skillName then
				for _, skillDef in ipairs(PrototypeData.Skills) do
					if skillDef.Name == skillName and skillDef.SourceType == cat and skillDef.SourceName == activeName then
						state.Skills.Equipped[slot] = nil; break
					end
				end
			end
		end
	end
	services.BuildCalculator.applyBuildBonuses(state, PrototypeData)
end

function ActionReroll.SwapStash(state, action, player, services)
	local cat    = action.Category
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast
	local stored = state.Build.Stored[cat]
	if not stored then RE_Toast:FireClient(player, {Text = "Stash is empty!", Color = "RED"}); return end
	local _oldActiveSwap = state.Build.Active[cat]
	state.Build.Active[cat], state.Build.Stored[cat] = stored, state.Build.Active[cat]
	-- Unequip skills from old active item (now in stash)
	if (cat == "Fruit" or cat == "Style" or cat == "Weapon") and _oldActiveSwap then
		for slot = 1, 6 do
			local skillName = state.Skills.Equipped[slot]
			if skillName then
				for _, skillDef in ipairs(PrototypeData.Skills) do
					if skillDef.Name == skillName and skillDef.SourceType == cat and skillDef.SourceName == _oldActiveSwap then
						state.Skills.Equipped[slot] = nil; break
					end
				end
			end
		end
	end
	services.BuildCalculator.applyBuildBonuses(state, PrototypeData)
	autoEquipBestSkills(state, PrototypeData, services.BuildCalculator)
	RE_Toast:FireClient(player, {Text = cat .. " swapped!", Color = "GOLD"})
end

function ActionReroll.ClearStash(state, action, player, services)
	state.Build.Stored[action.Category] = nil
	services.RE_Toast:FireClient(player, {Text = "Stash cleared.", Color = "MUTED"})
end

function ActionReroll.SwapStash2(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast
	if not (state.Gamepasses and state.Gamepasses.ExtraStashSlot) then
		RE_Toast:FireClient(player, {Text = "Extra Stash Slot not owned.", Color = "RED"}); return
	end
	local cat = action.Category
	state.Build = state.Build or {}
	state.Build.Stored2 = state.Build.Stored2 or {}
	local stored2 = state.Build.Stored2[cat]
	if not stored2 then RE_Toast:FireClient(player, {Text = "Stash 2 is empty!", Color = "RED"}); return end
	local _oldActiveSwap2 = state.Build.Active[cat]
	state.Build.Active[cat], state.Build.Stored2[cat] = stored2, state.Build.Active[cat]
	if (cat == "Fruit" or cat == "Style" or cat == "Weapon") and _oldActiveSwap2 then
		for slot = 1, 6 do
			local skillName = state.Skills.Equipped[slot]
			if skillName then
				for _, skillDef in ipairs(PrototypeData.Skills) do
					if skillDef.Name == skillName and skillDef.SourceType == cat and skillDef.SourceName == _oldActiveSwap2 then
						state.Skills.Equipped[slot] = nil; break
					end
				end
			end
		end
	end
	services.BuildCalculator.applyBuildBonuses(state, PrototypeData)
	autoEquipBestSkills(state, PrototypeData, services.BuildCalculator)
	RE_Toast:FireClient(player, {Text = "Stash 2 swapped!", Color = "TEAL"})
end

function ActionReroll.StoreStash2(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast
	if not (state.Gamepasses and state.Gamepasses.ExtraStashSlot) then
		RE_Toast:FireClient(player, {Text = "Extra Stash Slot not owned.", Color = "RED"}); return
	end
	local cat = action.Category
	local activeName = state.Build.Active[cat]
	if not activeName then return end
	state.Build = state.Build or {}
	state.Build.Stored2 = state.Build.Stored2 or {}
	-- Move active to stash 2 (not copy)
	state.Build.Stored2[cat] = activeName
	state.Build.Active[cat] = nil
	-- Unequip skills from the moved item
	if (cat == "Fruit" or cat == "Style" or cat == "Weapon") then
		for slot = 1, 6 do
			local skillName = state.Skills.Equipped[slot]
			if skillName then
				for _, skillDef in ipairs(PrototypeData.Skills) do
					if skillDef.Name == skillName and skillDef.SourceType == cat and skillDef.SourceName == activeName then
						state.Skills.Equipped[slot] = nil; break
					end
				end
			end
		end
	end
	services.BuildCalculator.applyBuildBonuses(state, PrototypeData)
end

function ActionReroll.ClearStash2(state, action, player, services)
	state.Build = state.Build or {}
	state.Build.Stored2 = state.Build.Stored2 or {}
	state.Build.Stored2[action.Category] = nil
	services.RE_Toast:FireClient(player, {Text = "Stash 2 cleared.", Color = "MUTED"})
end

return ActionReroll