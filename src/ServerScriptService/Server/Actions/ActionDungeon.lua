-- ActionDungeon.lua
-- Handles: InitDungeon, InitDungeonFight, RetreatDungeon, ToggleAutoFight, UpdateAutoSalvage
-- onDungeonFightEnd (local) runs when dungeon combat ends (win/loss)

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))
local ActionDungeon = {}

-- Forward-declared and kept off ActionDungeon: the router exposes every module function to clients
local onDungeonFightEnd

-- ── ARC SCALING (shared with ActionFight) ────────────────
-- Reduces enemy HP/DMG per arc for balanced progression.
local ARC_SCALING = {
	[1]  = {hp = 0.20, dmg = 0.40},
	[2]  = {hp = 0.22, dmg = 0.30},
	[3]  = {hp = 0.30, dmg = 0.30},
	[4]  = {hp = 0.35, dmg = 0.30},
	[5]  = {hp = 0.40, dmg = 0.30},
	[6]  = {hp = 0.40, dmg = 0.30},
	[7]  = {hp = 0.45, dmg = 0.35},
	[8]  = {hp = 0.45, dmg = 0.35},
	[9]  = {hp = 0.50, dmg = 0.40},
	[10] = {hp = 0.55, dmg = 0.45},
	[11] = {hp = 0.55, dmg = 0.45},
	[13] = {hp = 0.60, dmg = 0.50},
	[14] = {hp = 0.60, dmg = 0.50},
	[15] = {hp = 0.65, dmg = 0.55},
	[16] = {hp = 0.65, dmg = 0.55},
	[17] = {hp = 0.70, dmg = 0.60},
	[18] = {hp = 0.70, dmg = 0.60},
}

-- ══════════════════════════════════════════════════════════
-- HELPERS
-- ══════════════════════════════════════════════════════════

local RARITY_ORDER = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"}
local RARITY_RANK = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6}
local REROLL_CATEGORIES = {"Bloodline", "Fruit", "Style", "Weapon"}

local function findDungeonById(id, PrototypeData)
	for i, d in ipairs(PrototypeData.Dungeons) do
		if d.Id == id then return d, i end
	end
	return nil, nil
end

local function getMilestone(floor, PrototypeData)
	for _, m in ipairs(PrototypeData.DungeonMilestones) do
		if floor == m.Floor then return m end
	end
	-- After floor 100, every 25 floors
	if floor > 100 and floor % 25 == 0 then
		return {Floor = floor, HPMult = 3.0, DMGMult = 2.0, Label = "Mini-Boss", BeliMult = 3, MinRarity = nil}
	end
	return nil
end

local function rollDungeonDrop(dungeonIndex, floor, dungeonPool, PrototypeData)
	-- Get base weights for this dungeon tier
	local baseWeights = PrototypeData.DungeonRarityWeights[dungeonIndex]
	if not baseWeights then return nil, nil end

	local weights = {}
	for k, v in pairs(baseWeights) do weights[k] = v end

	-- Floor depth modifier: every 10 floors, shift from Common/Uncommon to Epic/Legendary/Mythical
	local shifts = math.min(math.floor(floor / 10), 10) -- cap at floor 100
	weights.Common = math.max((weights.Common or 0) - shifts * 2, 0)
	weights.Uncommon = math.max((weights.Uncommon or 0) - shifts * 2, 0)
	weights.Epic = (weights.Epic or 0) + shifts * 2
	weights.Legendary = (weights.Legendary or 0) + shifts * 1
	weights.Mythical = (weights.Mythical or 0) + shifts * 1

	-- Roll rarity
	local total = 0
	for _, w in pairs(weights) do total = total + w end
	if total <= 0 then return nil, nil end

	local roll = Rng.next() * total
	local cumulative = 0
	local rolledRarity = "Common"
	for _, rarity in ipairs(RARITY_ORDER) do
		cumulative = cumulative + (weights[rarity] or 0)
		if roll <= cumulative then
			rolledRarity = rarity
			break
		end
	end

	-- Find items at that rarity in the dungeon pool
	local candidates = {}
	for _, itemName in ipairs(dungeonPool) do
		for _, eq in ipairs(PrototypeData.Equipment) do
			if eq.Name == itemName and eq.Rarity == rolledRarity then
				table.insert(candidates, eq.Name)
				break
			end
		end
	end

	-- Fallback to next lower rarity if no items at rolled rarity
	if #candidates == 0 then
		local startIdx = 1
		for i, r in ipairs(RARITY_ORDER) do
			if r == rolledRarity then startIdx = i; break end
		end
		-- Search downward from rolledRarity-1 to Common
		for i = startIdx - 1, 1, -1 do
			for _, itemName in ipairs(dungeonPool) do
				for _, eq in ipairs(PrototypeData.Equipment) do
					if eq.Name == itemName and eq.Rarity == RARITY_ORDER[i] then
						table.insert(candidates, eq.Name)
					end
				end
			end
			if #candidates > 0 then
				rolledRarity = RARITY_ORDER[i]
				break
			end
		end
	end

	if #candidates == 0 then return nil, nil end
	return candidates[Rng.int(1, #candidates)], rolledRarity
end

local function isItemOwned(itemName, state)
	if not state.Inventory or not state.Inventory.EquipmentOwned then return false end
	for _, n in ipairs(state.Inventory.EquipmentOwned) do
		if n == itemName then return true end
	end
	return false
end

local function isItemInAccumulated(itemName, drops)
	if not drops then return false end
	for _, n in ipairs(drops) do
		if n == itemName then return true end
	end
	return false
end

local function formatNumber(n)
	local s = tostring(math.floor(n))
	local pos = #s % 3
	if pos == 0 then pos = 3 end
	local result = s:sub(1, pos)
	for i = pos + 1, #s, 3 do
		result = result .. "," .. s:sub(i, i + 2)
	end
	return result
end

-- ══════════════════════════════════════════════════════════
-- APPLY ACCUMULATED REWARDS (shared by loss, retreat, and any run end)
-- ══════════════════════════════════════════════════════════

local function applyRunRewards(state, run, player, services)
	local RE_Toast = services.RE_Toast

	-- Beli/Bounty already applied per-floor (survives disconnect)
	local finalBeli = run.AccumulatedBeli or 0

	-- Apply accumulated drops (dedup against EquipmentOwned)
	if run.AccumulatedDrops and #run.AccumulatedDrops > 0 then
		state.Inventory = state.Inventory or {}
		state.Inventory.EquipmentOwned = state.Inventory.EquipmentOwned or {}
		for _, dropName in ipairs(run.AccumulatedDrops) do
			local already = false
			for _, n in ipairs(state.Inventory.EquipmentOwned) do
				if n == dropName then already = true; break end
			end
			if not already then
				table.insert(state.Inventory.EquipmentOwned, dropName)
			end
		end
	end

	-- Apply accumulated rerolls
	if run.AccumulatedRerolls then
		state.Rerolls = state.Rerolls or {}
		for cat, count in pairs(run.AccumulatedRerolls) do
			Rewards.grant(state, "Rerolls."..cat, count, "dungeon")
		end
	end

	-- Update deepest floor record
	local dungeonId = run.DungeonId
	local floor = run.Floor or 0
	state.Dungeon.DeepestFloor = state.Dungeon.DeepestFloor or {}
	if type(state.Dungeon.DeepestFloor) == "number" then
		-- Migration from old number format to per-dungeon table
		state.Dungeon.DeepestFloor = {}
	end
	state.Dungeon.DeepestFloor[dungeonId] = math.max(state.Dungeon.DeepestFloor[dungeonId] or 0, floor)

	-- Build summary toast
	local parts = {}
	if floor > 0 then table.insert(parts, "Floor " .. floor) end
	if finalBeli > 0 then table.insert(parts, "+" .. formatNumber(finalBeli) .. " Beli") end
	if (run.AccumulatedBounty or 0) > 0 then table.insert(parts, "+" .. formatNumber(run.AccumulatedBounty) .. " Bounty") end
	if run.AccumulatedDrops and #run.AccumulatedDrops > 0 then
		table.insert(parts, #run.AccumulatedDrops .. " item(s)")
	end

	return table.concat(parts, "  |  "), finalBeli
end

-- ══════════════════════════════════════════════════════════
-- INIT DUNGEON
-- ══════════════════════════════════════════════════════════

function ActionDungeon.InitDungeon(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local dungeonId = action.DungeonId
	if type(dungeonId) ~= "string" then return end

	-- Find dungeon definition
	local dungeon = findDungeonById(dungeonId, PrototypeData)
	if not dungeon then return end

	-- Validate no active combat session
	if state.Combat and state.Combat.Active then
		RE_Toast:FireClient(player, {Text = "Finish your fight first!", Color = "RED"})
		return
	end

	-- Ensure Dungeon state exists
	if not state.Dungeon then state.Dungeon = {ActiveRun = nil, DeepestFloor = {}, AutoSalvage = {}} end

	-- Validate no active run already exists
	if state.Dungeon.ActiveRun then
		RE_Toast:FireClient(player, {Text = "You already have an active dungeon run!", Color = "RED"})
		return
	end

	-- Validate player has unlocked this dungeon (arc boss cleared)
	local prog = state.Story and state.Story.Progress and state.Story.Progress[dungeon.Arc]
	if not (prog and prog.BossCleared) then
		RE_Toast:FireClient(player, {Text = "Clear " .. dungeon.Arc .. " boss first.", Color = "RED"})
		return
	end

	-- Apply build bonuses before entering
	BuildCalculator.applyBuildBonuses(state, PrototypeData)

	-- Create active run
	state.Dungeon.ActiveRun = {
		DungeonId          = dungeonId,
		Floor              = 0,
		AccumulatedBeli    = 0,
		AccumulatedBounty  = 0,
		AccumulatedDrops   = {},
		AccumulatedRerolls = {},
		AutoFight          = false,
	}

	RE_Toast:FireClient(player, {Text = "Entering " .. dungeon.Name .. "...", Color = "GOLD"})
end

-- ══════════════════════════════════════════════════════════
-- INIT DUNGEON FIGHT
-- ══════════════════════════════════════════════════════════

function ActionDungeon.InitDungeonFight(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local CombatResolver = services.CombatResolver
	local RE_StateUpdate = services.RE_StateUpdate
	local RE_Toast = services.RE_Toast

	-- Validate active run
	if not (state.Dungeon and state.Dungeon.ActiveRun) then return end

	-- Validate no active combat
	if state.Combat and state.Combat.Active then return end

	local run = state.Dungeon.ActiveRun

	-- Get dungeon definition
	local dungeon, dungeonIndex = findDungeonById(run.DungeonId, PrototypeData)
	if not dungeon then return end

	-- Advance floor
	run.Floor = (run.Floor or 0) + 1
	local floor = run.Floor

	-- Dungeon scaling: HP ramps steadily, DMG hits hard, speed catches player by floor ~10
	local hp = math.floor((dungeon.BaseHP or 200) * 0.75 * (1 + 0.12 * floor))
	local dmg = math.floor((dungeon.BaseDMG or 20) * 1.8 * (1 + 0.18 * floor))
	local speed = math.floor((dungeon.BaseSpeed or 85) * (1 + 0.02 * floor))
	local def = math.min(math.floor(floor * 0.4), 55)

	-- Arc scaling: reduce dungeon enemy stats using the dungeon's source arc
	local _dungeonArcIndex = nil
	for _di, _darc in ipairs(PrototypeData.StoryArcs) do
		if _darc.Arc == dungeon.Arc then _dungeonArcIndex = _di; break end
	end
	local _dScale = _dungeonArcIndex and ARC_SCALING[_dungeonArcIndex]
	if _dScale then
		hp  = math.floor(hp  * _dScale.hp)
		dmg = math.floor(dmg * _dScale.dmg)
	end

	-- Check milestone
	local milestone = getMilestone(floor, PrototypeData)
	if milestone then
		hp = math.floor(hp * milestone.HPMult)
		dmg = math.floor(dmg * milestone.DMGMult)
	end

	-- Pick random enemy name
	local pool = dungeon.EnemyPool or {}
	local enemyName = (#pool > 0) and pool[Rng.int(1, #pool)] or (dungeon.Name .. " Enemy")
	if milestone then
		enemyName = "Elite " .. enemyName
	end

	-- Build player stats for combat (same pattern as ActionFight.InitFight)
	local playerStats = {}
	for k, v in pairs(state.Stats) do playerStats[k] = v end
	playerStats.HakiArmament    = (state.Haki and state.Haki.Armament)    or 0
	playerStats.HakiObservation = (state.Haki and state.Haki.Observation) or 0
	playerStats.HakiConqueror   = (state.Haki and state.Haki.Conqueror)   or 0
	playerStats.CritBonus       = state.Stats.CritBonus      or 0
	playerStats.AntiDodgeBonus  = state.Stats.AntiDodgeBonus or 0
	playerStats.Speed           = state.Stats.Speed           or 10

	-- Collect active passives from equipped skills
	playerStats._ActivePassives = services.BuildCalculator.getActivePassives(state, PrototypeData)
	playerStats._RebirthCount = (state.Stats and state.Stats.Rebirths) or 0
	-- Forward upgrade-derived combat stats
	playerStats._SkillDMGMult = (state.Skills and state.Skills._DMGMult) or 1.0
	playerStats._CritDamageMult = (state.Stats and state.Stats._CritDamageMult) or 1.75
	playerStats._VitalityShieldPct = (state.Stats and state.Stats._VitalityShield) or 0
	playerStats._ConquerorAuraChance = (state.Stats and state.Stats._ConquerorAura) or 0
	playerStats._FruitPassiveMult = (state.Build and state.Build._FruitPassiveMult) or 1.0
	-- Forward rebirth shop perk flags
	playerStats._VeteranInstinct = (state.RebirthShop and state.RebirthShop.VeteranInstinct) or false

	-- Collect equipped skills
	local equippedSkills = {}
	for i = 1, (state.Skills.UnlockedSlots or 3) do
		local sn = state.Skills.Equipped and state.Skills.Equipped[i]
		if sn and services.BuildCalculator.canUseSkill(state, sn, PrototypeData) then
			table.insert(equippedSkills, sn)
		end
	end

	-- Build enemy table
	local enemy = {
		Name    = enemyName,
		HP      = hp,
		Damage  = dmg,
		Speed   = speed,
		Defense = def,
		IsBoss  = milestone ~= nil,
	}

	-- Init combat session
	local session = CombatResolver.initSession(playerStats, equippedSkills, enemy, PrototypeData.Skills)

	-- Store combat state (matches ActionFight pattern)
	state.Combat = {
		Active       = true,
		IsDungeon    = true,
		DungeonFloor = floor,
		IsMilestone  = milestone ~= nil,
		MilestoneLabel = milestone and milestone.Label or nil,
		Session      = session,
	}

	-- Toast
	if milestone then
		RE_Toast:FireClient(player, {Text = "Floor " .. floor .. " -- " .. milestone.Label .. "!", Color = "LEGENDARY"})
	else
		RE_Toast:FireClient(player, {Text = "Floor " .. floor, Color = "GOLD"})
	end

	services.DataService.setState(player.UserId, state)
	RE_StateUpdate:FireClient(player, state)
	state._handledUpdate = true
end

-- ══════════════════════════════════════════════════════════
-- DUNGEON TAKE TURN (uses same combat session pattern as ActionFight.TakeTurn)
-- ══════════════════════════════════════════════════════════

function ActionDungeon.DungeonTakeTurn(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local CombatResolver = services.CombatResolver
	local EventService = services.EventService
	local RE_Toast = services.RE_Toast
	local RE_StateUpdate = services.RE_StateUpdate

	if not (state.Combat and state.Combat.Active and state.Combat.IsDungeon) then return end
	local session = state.Combat.Session
	if not session or session.Status ~= "Ongoing" then return end

	-- Handle skill choice (pass "__skip__" through to CombatResolver)
	local chosenSkill = action.SkillName

	-- Validate equipped skill (skip validation for "__skip__" sentinel)
	if chosenSkill and chosenSkill ~= "__skip__" then
		local skillEquipped = false
		for i = 1, (state.Skills.UnlockedSlots or 3) do
			if state.Skills.Equipped[i] == chosenSkill then skillEquipped = true; break end
		end
		if not skillEquipped then return end
	end

	CombatResolver.processTurn(session, chosenSkill, PrototypeData.Skills)

	-- Handle terminal results
	if session.Status == "Won" then
		onDungeonFightEnd(state, true, player, services)
	elseif session.Status == "Lost" then
		onDungeonFightEnd(state, false, player, services)
	end

	-- Always sync state
	services.DataService.setState(player.UserId, state)
	RE_StateUpdate:FireClient(player, state)
	state._handledUpdate = true
end

-- ══════════════════════════════════════════════════════════
-- ON DUNGEON FIGHT END (called when combat resolves to win or loss)
-- ══════════════════════════════════════════════════════════

onDungeonFightEnd = function(state, won, player, services)
	local PrototypeData = services.PrototypeData
	local EventService = services.EventService
	local RE_Toast = services.RE_Toast

	local run = state.Dungeon and state.Dungeon.ActiveRun
	if not run then return end

	local floor = run.Floor or 1
	local dungeon, dungeonIndex = findDungeonById(run.DungeonId, PrototypeData)
	if not dungeon then return end

	local milestone = getMilestone(floor, PrototypeData)

	if won then
		-- ── BELI REWARD ──
		local milestoneMult = (milestone and milestone.BeliMult) or 1
		local beliMult = (state.Economy and state.Economy._BeliMult) or 1
		local floorBeli = math.floor((dungeon.BaseBeli or 1000) * (1 + 0.15 * floor) * milestoneMult * beliMult)
		run.AccumulatedBeli = (run.AccumulatedBeli or 0) + floorBeli

		-- ── BOUNTY REWARD ──
		local floorBounty = math.floor((dungeon.BaseBounty or 500) * (1 + 0.20 * floor) * milestoneMult)
		run.AccumulatedBounty = (run.AccumulatedBounty or 0) + floorBounty

		-- ── EQUIPMENT DROP ──
		local dropped = false
		local dropItem, dropRarity

		if milestone then
			-- Milestone: guaranteed drop (skip chance roll)
			dropItem, dropRarity = rollDungeonDrop(dungeonIndex, floor, dungeon.Pool, PrototypeData)

			-- Floor 100 milestone: guaranteed Rare+ (reroll if Common/Uncommon)
			if dropItem and milestone.MinRarity then
				local minRank = RARITY_RANK[milestone.MinRarity] or 3
				local attempts = 0
				while dropRarity and (RARITY_RANK[dropRarity] or 0) < minRank and attempts < 20 do
					dropItem, dropRarity = rollDungeonDrop(dungeonIndex, floor, dungeon.Pool, PrototypeData)
					attempts = attempts + 1
				end
			end

			dropped = dropItem ~= nil
		else
			-- Normal floor: chance-based drop
			local dropChance = math.min(0.03 + 0.0005 * floor, 0.10)
			if Rng.next() < dropChance then
				dropItem, dropRarity = rollDungeonDrop(dungeonIndex, floor, dungeon.Pool, PrototypeData)
				dropped = dropItem ~= nil
			end
		end

		if dropped and dropItem then
			-- Check auto-salvage
			state.Dungeon.AutoSalvage = state.Dungeon.AutoSalvage or {}
			local autoSalvaged = state.Dungeon.AutoSalvage[dropRarity] == true

			if autoSalvaged then
				-- Skip: auto-salvaged
			elseif isItemOwned(dropItem, state) or isItemInAccumulated(dropItem, run.AccumulatedDrops) then
				-- Skip: already owned or already in accumulated
			else
				run.AccumulatedDrops = run.AccumulatedDrops or {}
				table.insert(run.AccumulatedDrops, dropItem)
				RE_Toast:FireClient(player, {Text = "Drop: " .. dropItem .. " (" .. dropRarity .. ")!", Color = "LEGENDARY"})
			end
		end

		-- ── REROLL REWARD (milestone only) ──
		if milestone then
			run.AccumulatedRerolls = run.AccumulatedRerolls or {}
			local cat = REROLL_CATEGORIES[Rng.int(1, #REROLL_CATEGORIES)]
			run.AccumulatedRerolls[cat] = (run.AccumulatedRerolls[cat] or 0) + 1
			RE_Toast:FireClient(player, {Text = "Milestone reward: +1 " .. cat .. " Reroll!", Color = "AMBER"})
		end

		-- ── UPDATE DEEPEST FLOOR ──
		state.Dungeon.DeepestFloor = state.Dungeon.DeepestFloor or {}
		if type(state.Dungeon.DeepestFloor) == "number" then
			state.Dungeon.DeepestFloor = {}
		end
		state.Dungeon.DeepestFloor[run.DungeonId] = math.max(state.Dungeon.DeepestFloor[run.DungeonId] or 0, floor)

		-- ── DAILY TASK TRACKING ──
		state.Daily = state.Daily or {}
		state.Daily.TaskProgress = state.Daily.TaskProgress or {StoryFights = 0, JobsDone = 0, FishCasts = 0, TrainMinutes = 0, DungeonFloors = 0}
		state.Daily.TaskProgress.DungeonFloors = (state.Daily.TaskProgress.DungeonFloors or 0) + 1

		-- ── BATTLE PASS XP ──
		EventService.grantBPXP(state, 150, player, PrototypeData, RE_Toast)

		-- ── APPLY BELI/BOUNTY IMMEDIATELY (survives disconnect) ──
		Rewards.grant(state, "Beli", floorBeli, "dungeon")
		state.TotalBeliEarned = (state.TotalBeliEarned or 0) + floorBeli
		Rewards.grant(state, "Bounty", floorBounty, "dungeon")

		-- ── FLOOR CLEARED TOAST ──
		RE_Toast:FireClient(player, {Text = "Floor " .. floor .. " cleared!  +" .. formatNumber(floorBeli) .. " Beli  +" .. formatNumber(floorBounty) .. " Bounty", Color = "GOLD"})

		-- Set combat inactive but PRESERVE IsDungeon/Session/DungeonFloor —
		-- client needs these to render the post-fight dungeon UI (Next Floor / Retreat buttons)
		state.Combat.Active = false
	else
		-- ── LOSS: end the run, apply accumulated drops/rerolls ──
		local summary = applyRunRewards(state, run, player, services)
		RE_Toast:FireClient(player, {Text = "Defeated on Floor " .. floor .. "!  " .. summary, Color = "RED"})

		-- Preserve IsDungeon/Session for client defeat UI, but clear the run
		state.Dungeon.ActiveRun = nil
		state.Combat.Active = false
	end
end

-- ══════════════════════════════════════════════════════════
-- RETREAT DUNGEON (voluntary exit, keep accumulated loot)
-- ══════════════════════════════════════════════════════════

function ActionDungeon.RetreatDungeon(state, action, player, services)
	local RE_Toast = services.RE_Toast
	local RE_StateUpdate = services.RE_StateUpdate

	if not (state.Dungeon and state.Dungeon.ActiveRun) then
		-- Edge case: defeat exit after rewards already granted, just clear combat
		if state.Combat then
			state.Combat = {Active = false}
		end
		services.DataService.setState(player.UserId, state)
		RE_StateUpdate:FireClient(player, state)
		state._handledUpdate = true
		return
	end

	local run = state.Dungeon.ActiveRun
	local floor = run.Floor or 0

	-- Apply accumulated rewards
	local summary = applyRunRewards(state, run, player, services)

	-- Clear run and combat
	state.Dungeon.ActiveRun = nil
	if state.Combat then
		state.Combat = {Active = false}
	end

	if floor > 0 then
		RE_Toast:FireClient(player, {Text = "Retreated at Floor " .. floor .. ". Loot collected!  " .. summary, Color = "AMBER"})
	else
		RE_Toast:FireClient(player, {Text = "Left the dungeon.", Color = "AMBER"})
	end

	services.DataService.setState(player.UserId, state)
	RE_StateUpdate:FireClient(player, state)
	state._handledUpdate = true
end

-- ══════════════════════════════════════════════════════════
-- TOGGLE AUTO-FIGHT
-- ══════════════════════════════════════════════════════════

function ActionDungeon.ToggleAutoFight(state, action, player, services)
	local RE_Toast = services.RE_Toast

	if not (state.Dungeon and state.Dungeon.ActiveRun) then return end

	state.Dungeon.ActiveRun.AutoFight = not state.Dungeon.ActiveRun.AutoFight

	local label = state.Dungeon.ActiveRun.AutoFight and "ON" or "OFF"
	RE_Toast:FireClient(player, {Text = "Auto-Fight " .. label, Color = "GOLD"})
end

-- ══════════════════════════════════════════════════════════
-- UPDATE AUTO-SALVAGE
-- ══════════════════════════════════════════════════════════

function ActionDungeon.UpdateAutoSalvage(state, action, player, services)
	local RE_Toast = services.RE_Toast

	local rarity = action.Rarity
	if type(rarity) ~= "string" then return end

	-- Validate rarity is valid
	if not RARITY_RANK[rarity] then return end

	-- Ensure state exists
	state.Dungeon = state.Dungeon or {ActiveRun = nil, DeepestFloor = {}, AutoSalvage = {}}
	state.Dungeon.AutoSalvage = state.Dungeon.AutoSalvage or {}

	state.Dungeon.AutoSalvage[rarity] = action.Enabled == true

	local label = action.Enabled and "ON" or "OFF"
	RE_Toast:FireClient(player, {Text = "Auto-Salvage " .. rarity .. ": " .. label, Color = "GOLD"})
end

-- ══════════════════════════════════════════════════════════
-- LEGACY ALIASES (deprecated actions that may still be fired by old clients)
-- ══════════════════════════════════════════════════════════

-- FleeDungeon -> RetreatDungeon (backward compat)
function ActionDungeon.FleeDungeon(state, action, player, services)
	return ActionDungeon.RetreatDungeon(state, action, player, services)
end

-- PickDungeonBuff: no-op (removed in infinite floor redesign)
function ActionDungeon.PickDungeonBuff(state, action, player, services)
end

-- DungeonRest: no-op (removed; full heal each floor now)
function ActionDungeon.DungeonRest(state, action, player, services)
end

return ActionDungeon