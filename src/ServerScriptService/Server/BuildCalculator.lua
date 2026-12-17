-- BuildCalculator.lua
-- Owns all pure stat-calculation functions: applyBuildBonuses, getXPPerSecond,
-- getLuckLevel, rollWithLuck, rollFromPool, generateShopSlots, rollFishCatch,
-- pool helpers and rarity constants.

local Rewards = require(script.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))
local Economy = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Economy"))
local BuildCalculator = {}

-- ════════════════════════════════════════════════════════════
-- RARITY CONSTANTS
-- ════════════════════════════════════════════════════════════
local RARITY_ORDER = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"}
local RARITY_RANK  = {Common=1, Uncommon=2, Rare=3, Epic=4, Legendary=5, Mythical=6, Secret=7}

BuildCalculator.RARITY_ORDER = RARITY_ORDER
BuildCalculator.RARITY_RANK  = RARITY_RANK

-- ════════════════════════════════════════════════════════════
-- AWAKENING TIERS  (exponential power from arc progression)
-- Applied as final multiplier to Damage and MaxHP in applyBuildBonuses.
-- Values are ABSOLUTE (not cumulative). Clearing Arc 8 = ×60, not ×2×5×12×25×60.
-- ════════════════════════════════════════════════════════════
-- Awakening multiplier REMOVED — all power comes from upgrades, rolls, training, rebirth

-- ════════════════════════════════════════════════════════════
-- POOL ACCESSORS
-- ════════════════════════════════════════════════════════════
local POOLS = {
	Bloodline = function(PD) return PD.Bloodlines end,
	Fruit     = function(PD) return PD.Fruits     end,
	Style     = function(PD) return PD.Styles     end,
	Weapon    = function(PD) return PD.Weapons    end,
}
BuildCalculator.POOLS = POOLS

local OWNED_KEYS = {Bloodline="BloodlinesOwned", Fruit="FruitsOwned", Style="StylesOwned", Weapon="WeaponsOwned"}
BuildCalculator.OWNED_KEYS = OWNED_KEYS

-- ════════════════════════════════════════════════════════════
-- SHOP CONSTANTS
-- ════════════════════════════════════════════════════════════
local SHOP_RARITY_PRICE = {Common=5000, Uncommon=15000, Rare=40000, Epic=120000, Legendary=400000, Mythical=1200000, Secret=5000000}
BuildCalculator.SHOP_RARITY_PRICE = SHOP_RARITY_PRICE

-- ════════════════════════════════════════════════════════════
-- MILESTONE REWARDS
-- ════════════════════════════════════════════════════════════
local MILESTONE_REWARDS = {
	["Sea Restaurant"]          = {Cat="Fruit",     MinRarity="Rare",      Msg="Rookie Seas Complete! Milestone drop:"},
	["Frozen Kingdom"]          = {Cat="Bloodline", MinRarity="Epic",      Msg="The Great Sea Milestone! Drop:"},
	["Shipwright City"]         = {Cat="Bloodline", MinRarity="Legendary", Msg="Shipwright City Complete! Milestone drop:"},
	["Great Prison / Navy HQ"]  = {Cat="Fruit",     MinRarity="Mythical",  Msg="The Great Sea Arc Complete! Milestone drop:"},
}
BuildCalculator.MILESTONE_REWARDS = MILESTONE_REWARDS

-- ════════════════════════════════════════════════════════════
-- HELPER: find item in a pool by name
-- ════════════════════════════════════════════════════════════
local function findInPool(pool, name)
	for _, item in ipairs(pool) do
		if item.Name == name then return item end
	end
	return nil
end
BuildCalculator.findInPool = findInPool

-- Upgrade levels live under one key per tier ("T1"/"T2"/"T3"). Older saves can have the same
-- upgrade split across category keys, so reads add them up and writes merge them into one key.
function BuildCalculator.getUpgradeLevel(state, upgName)
	local lvl = 0
	for _, catData in pairs(state.Upgrades or {}) do
		if type(catData) == "table" and type(catData[upgName]) == "number" then lvl += catData[upgName] end
	end
	return lvl
end
function BuildCalculator.setUpgradeLevel(state, upg, lvl)
	state.Upgrades = state.Upgrades or {}
	for _, catData in pairs(state.Upgrades) do
		if type(catData) == "table" then catData[upg.Name] = nil end
	end
	local cat = "T" .. tostring(upg.UnlockTier or 1)
	state.Upgrades[cat] = state.Upgrades[cat] or {}
	state.Upgrades[cat][upg.Name] = lvl
end

-- A skill is usable when its style/weapon/fruit is the active one (awakened fruits use the base fruit's skills)
-- or its Haki is unlocked. Checked per definition: a few skill names are shared by two items.
function BuildCalculator.canUseSkillDef(state, sd)
	local active = (state.Build and state.Build.Active) or {}
	local st, src = sd.SourceType, sd.SourceName
	if st == "Basic" then return true end
	if st == "Style" then return active.Style == src end
	if st == "Weapon" then return active.Weapon == src end
	if st == "Fruit" then return active.Fruit == src or (active.Fruit and (active.Fruit:gsub(": Awakened$", ""))) == src end
	if st == "Haki" then return (state.Haki or {})[src .. "Unlocked"] == true end
	return false
end
-- Passives in play for a fight: the active bloodline's always; an active fruit/style/weapon's while one of its
-- usable skills is equipped. The passive comes from the active item, so awakened fruits work through base skills.
function BuildCalculator.getActivePassives(state, PrototypeData)
	local passiveOf = {}
	for _, pool in ipairs({PrototypeData.Bloodlines, PrototypeData.Fruits, PrototypeData.Styles, PrototypeData.Weapons}) do
		for _, item in ipairs(pool) do if item.Passive then passiveOf[item.Name] = item.Passive.Type end end
	end
	local act = (state.Build and state.Build.Active) or {}
	local result = {}
	if act.Bloodline and passiveOf[act.Bloodline] then result[passiveOf[act.Bloodline]] = true end
	for i = 1, (state.Skills and state.Skills.UnlockedSlots or 3) do
		local name = state.Skills and state.Skills.Equipped and state.Skills.Equipped[i]
		if name then
			for _, sd in ipairs(PrototypeData.Skills) do
				local item = act[sd.SourceType]
				if sd.Name == name and item and passiveOf[item] and BuildCalculator.canUseSkillDef(state, sd) then
					result[passiveOf[item]] = true
				end
			end
		end
	end
	return result
end
function BuildCalculator.canUseSkill(state, skillName, PrototypeData)
	for _, sd in ipairs(PrototypeData.Skills) do
		if sd.Name == skillName and BuildCalculator.canUseSkillDef(state, sd) then return true end
	end
	return false
end

-- ════════════════════════════════════════════════════════════
-- SHARED FISHING HELPER
-- Builds the fish loot table, rolls a catch, and returns it.
-- treasureChestWeight: base 3 (~0.37% per cast, ~5-6 rerolls/hour).
-- devilFruitWeight: base 3 (~0.37% per cast, ~5-6 rerolls/hour).
-- ════════════════════════════════════════════════════════════
function BuildCalculator.rollFishCatch(state, treasureChestWeight, devilFruitWeight)
	local luckBonus = (state.Fishing and state.Fishing.LuckBonus) or 0
	local clearedArcs = 0
	if state.Story and state.Story.Progress then
		for _, p in pairs(state.Story.Progress) do
			if p.BossCleared then clearedArcs += 1 end
		end
	end
	local arcScale = 2.0 ^ clearedArcs
	local fishMult = (state.Economy and state.Economy._FishMult) or 1.0
	local fishTable = {
		{Name = "Old Boot",       Beli = 0,                                                  Weight = 120},
		{Name = "Small Fish",     Beli = math.floor(10000   * fishMult * arcScale),             Weight = 380},
		{Name = "Reef Fish",      Beli = math.floor(50000   * fishMult * arcScale),             Weight = 180 + luckBonus * 2},
		{Name = "Big Fish",       Beli = math.floor(200000  * fishMult * arcScale),             Weight = 90  + luckBonus},
		{Name = "Golden Fish",    Beli = math.floor(1000000 * fishMult * arcScale),             Weight = 25  + math.floor(luckBonus * 0.5)},
		{Name = "Supply Crate",   Beli = 0, IsSupplyCrate=true, Weight = 6},
		{Name = "Treasure Chest", Beli = math.floor(500000  * fishMult * arcScale), IsChest=true, Weight = treasureChestWeight + math.floor(luckBonus * 0.25)},
		{Name = "Devil Fruit",    Beli = 0,                                                  Weight = devilFruitWeight + math.floor(luckBonus * 0.15)},
	}
	local total = 0
	for _, f in ipairs(fishTable) do total += f.Weight end
	local roll = Rng.next() * total
	local cumul, caught = 0, nil
	for _, f in ipairs(fishTable) do
		cumul += f.Weight
		if roll <= cumul then caught = f; break end
	end
	return caught or fishTable[2]
end

-- Applies one catch to the save; manual casts and auto-fish both use this so they can't drift apart.
-- Returns the name of a rare equipment drop, if any.
function BuildCalculator.grantFishCatch(state, caught)
	state.Fishing = state.Fishing or {}
	state.Rerolls = state.Rerolls or {}
	state.Fishing.LastCatch = caught.Name
	state.Fishing.LastCatchBeli = caught.Beli or 0
	state.FishCaught = (state.FishCaught or 0) + 1
	state.Daily = state.Daily or {}
	state.Daily.TaskProgress = state.Daily.TaskProgress or {StoryFights=0, JobsDone=0, FishCasts=0, TrainMinutes=0, DungeonFloors=0}
	state.Daily.TaskProgress.FishCasts = (state.Daily.TaskProgress.FishCasts or 0) + 1
	-- Streak: an Old Boot costs 3, anything else adds 1; +5% Beli per streak, max x2 (streak 20)
	if caught.Name == "Old Boot" then
		state.Fishing.Streak = math.max(0, (state.Fishing.Streak or 0) - 3)
	else
		state.Fishing.Streak = (state.Fishing.Streak or 0) + 1
	end
	local streakBonus = 1 + math.min(state.Fishing.Streak * 0.05, 1.0)
	local function addBeli(amount)
		local finalBeli = math.floor(amount * streakBonus)
		Rewards.grant(state, "Beli", finalBeli, "fishing")
		state.TotalBeliEarned = (state.TotalBeliEarned or 0) + finalBeli
		state.Fishing.LastCatchBeli = finalBeli
	end
	if caught.Name == "Devil Fruit" then
		Rewards.grant(state, "Rerolls.Fruit", 1, "fishing")
	elseif caught.IsSupplyCrate then
		local rerollType = Rng.next() < 0.5 and "Style" or "Weapon"
		Rewards.grant(state, "Rerolls."..rerollType, 1, "fishing")
	elseif caught.IsChest then
		addBeli(caught.Beli)
		local rerollTypes = {"Bloodline", "Style", "Weapon", "Fruit"}
		local pick = rerollTypes[Rng.int(1, #rerollTypes)]
		Rewards.grant(state, "Rerolls."..pick, 1, "fishing")
		if Rng.next() < 0.05 then
			local fishingEquip = {"Deep Sea Rod", "Captain's Compass", "Sea King Scale Armor", "Angler's Trophy"}
			local equipDrop = fishingEquip[Rng.int(1, #fishingEquip)]
			state.Inventory.EquipmentOwned = state.Inventory.EquipmentOwned or {}
			if not table.find(state.Inventory.EquipmentOwned, equipDrop) then
				table.insert(state.Inventory.EquipmentOwned, equipDrop)
				return equipDrop
			end
		end
	elseif (caught.Beli or 0) > 0 then
		addBeli(caught.Beli)
	end
	return nil
end

-- ════════════════════════════════════════════════════════════
-- STAT CALCULATION — HELPER FUNCTIONS
-- ════════════════════════════════════════════════════════════

-- (1) Physical Training level bonuses
local function _applyTrainingBonuses(state, s)
	-- Rookie I-V (lvl 1-5): +2 flat DMG, +15 HP per rank (per level above 1)
	-- Simple prototype: scale by level
	local lvl = state.Training.PhysicalLevel or 1
	s.Damage += (lvl - 1) * 2
	s.MaxHP  += (lvl - 1) * 15
end

-- (1b) Haki level bonuses
local function _applyHakiBonuses(state, s)
	local haki = state.Haki or {}
	-- Armament: +3 DMG, +0.5% Crit per level
	local armLvl = haki.Armament or 0
	s.Damage += armLvl * 3
	s.CritChance += armLvl * 0.5
	-- Observation: +1% Dodge, +1% Anti-Dodge per level
	local obsLvl = haki.Observation or 0
	s.DodgeChance += obsLvl * 1
	s.AntiDodge = (s.AntiDodge or 0) + obsLvl * 1
	-- Conqueror: +5 DMG, +25 HP per level
	local conLvl = haki.Conqueror or 0
	s.Damage += conLvl * 5
	s.MaxHP += conLvl * 25
end

-- (2) Build sources: Bloodline/Style/Fruit/Weapon bonuses
local function _applyBuildItemBonuses(state, s, PrototypeData, findInPool)
	local dmgBonus = 0
	local hpBonus  = 0
	local buildSources = {
		{pool = PrototypeData.Bloodlines, name = state.Build.Active.Bloodline},
		{pool = PrototypeData.Styles,     name = state.Build.Active.Style},
		{pool = PrototypeData.Fruits,     name = state.Build.Active.Fruit},
		{pool = PrototypeData.Weapons,    name = state.Build.Active.Weapon},
	}
	for _, src in ipairs(buildSources) do
		local item = findInPool(src.pool, src.name)
		if item and item.Bonuses then
			local b = item.Bonuses
			if b.DMGMult      then dmgBonus          += b.DMGMult        end
			if b.HPMult       then hpBonus            += b.HPMult         end
			if b.CritBonus    then s.CritChance       += b.CritBonus      end
			if b.DodgeBonus   then s.DodgeChance      += b.DodgeBonus     end
			if b.AntiDodgeBonus then s.AntiDodge      += b.AntiDodgeBonus end
			if b.SpeedBonus   then s.Speed            += b.SpeedBonus     end
			if b.DefenseBonus then s.Defense          += b.DefenseBonus   end
			if b.HPFlat       then s.MaxHP            += b.HPFlat         end
		end
	end
	return dmgBonus, hpBonus
end

-- (3) All upgrade calculations
local function _applyUpgradeBonuses(state, s, PrototypeData)
	local dmgBonus        = 0
	local upgXPMult       = 0
	local upgBeliMult     = 0
	local upgFishBeli     = 0
	local upgBountyMult   = 0
	local upgFishLuck     = 0
	local upgFishCooldown = 0
	local upgHPMult       = 0
	local upgHakiXPMult   = 0
	local upgSkillDMG     = 0
	local upgFruitPassive = 0
	local upgEquipLuck    = 0
	local upgCrewStamina  = 0
	local upgRebirthBoost = 0
	local upgConquerorAura = 0
	local upgCritDamageMult = 0
	local upgVitalityShield = 0
	local upgRebirthCreditBoost = 0
	-- Collect all upgrade levels from state into flat name->level map
	local allUpgLevels = {}
	for _, catData in pairs(state.Upgrades) do
		if type(catData) == "table" then
			for name, lvl in pairs(catData) do
				if type(lvl) == "number" then
					allUpgLevels[name] = (allUpgLevels[name] or 0) + lvl
				end
			end
		end
	end
	-- Apply upgrades from flat PrototypeData.Upgrades array
	local function applyStatEff(stat, value, level)
		local total = value * level
		if     stat == "DMGMult"        then dmgBonus        += total
		elseif stat == "HPMult"         then upgHPMult       += total
		elseif stat == "CritChance"     then s.CritChance   += total
		elseif stat == "DodgeChance"    then s.DodgeChance  += total
		elseif stat == "AntiDodge"      then s.AntiDodge    += total
		elseif stat == "Speed"          then s.Speed        += total
		elseif stat == "XPMult"         then upgXPMult      += total
		elseif stat == "HakiXPMult"     then upgHakiXPMult  += total
		elseif stat == "BeliMult"       then upgBeliMult    += total
		elseif stat == "FishBeli"       then upgFishBeli    += total
		elseif stat == "BountyMult"     then upgBountyMult  += total
		elseif stat == "FishLuck"       then upgFishLuck    += total
		elseif stat == "FishCooldown"   then upgFishCooldown += total
		elseif stat == "SkillDMG"       then upgSkillDMG    += total
		elseif stat == "FruitPassive"   then upgFruitPassive += total
		elseif stat == "EquipLuck"      then upgEquipLuck   += total
		elseif stat == "CrewStamina"    then upgCrewStamina += total
		elseif stat == "RebirthBoost"   then upgRebirthBoost += total
		elseif stat == "Defense"        then s.Defense     += total
		elseif stat == "ConquerorAura"  then upgConquerorAura += total
		elseif stat == "CritDamageMult" then upgCritDamageMult += total
		elseif stat == "VitalityShield" then upgVitalityShield += total
		elseif stat == "RebirthCreditBoost" then upgRebirthCreditBoost += total
		elseif stat == "SkillSlot"      then
			state.Skills.UnlockedSlots = math.min(6, (state.Skills.UnlockedSlots or 3) + level)
		elseif stat == "CrewSlot"       then
			state.Crew.UnlockedSlots = math.min(4, 1 + level)
		end
	end
	for _, upg in ipairs(PrototypeData.Upgrades or {}) do
		local level = allUpgLevels[upg.Name] or 0
		if level > 0 then
			local eff = upg.EffectPerLevel
			applyStatEff(eff.Stat, eff.Value, level)
			if eff.Stat2 and eff.Value2 then
				applyStatEff(eff.Stat2, eff.Value2, level)
			end
		end
	end
	return dmgBonus, upgXPMult, upgBeliMult, upgFishBeli, upgBountyMult,
		upgFishLuck, upgFishCooldown, upgHPMult, upgHakiXPMult, upgSkillDMG,
		upgFruitPassive, upgEquipLuck, upgCrewStamina, upgRebirthBoost, upgConquerorAura, upgCritDamageMult, upgVitalityShield, upgRebirthCreditBoost
end

-- (4) Crew passive bonuses
local function _applyCrewBonuses(state, s, PrototypeData, findInPool)
	local dmgBonus = 0
	local hpBonus  = 0
	local upgBeliMult   = 0
	local upgFishBeli   = 0
	local upgXPMult     = 0
	local upgHakiXPMult = 0
	local crewRegenPct = 0
	local crewExtraSkillSlots = 0
	local crewCooldownReduction = 0
	for _, crewName in pairs(state.Crew.Equipped) do
		if crewName then
			local member = findInPool(PrototypeData.Crew, crewName)
			if member and member.Bonuses then
				local b = member.Bonuses
				if b.CritBonus           then s.CritChance           += b.CritBonus           end
				if b.AntiDodgeBonus      then s.AntiDodge             += b.AntiDodgeBonus      end
				if b.DefenseBonus        then s.Defense               += b.DefenseBonus         end
				if b.HPMult              then hpBonus                 += b.HPMult               end
				if b.DMGMult             then dmgBonus                += b.DMGMult              end
				if b.BeliMult            then upgBeliMult             += b.BeliMult             end
				if b.FishBeli            then upgFishBeli             += b.FishBeli             end
				if b.XPMult              then upgXPMult               += b.XPMult               end
				if b.CombatHPRegenPct    then crewRegenPct            += b.CombatHPRegenPct    end
				if b.ExtraSkillSlot      then crewExtraSkillSlots     += b.ExtraSkillSlot       end
				if b.HakiArmamentXPMult  then upgHakiXPMult           += b.HakiArmamentXPMult  end
				if b.CooldownReduction   then crewCooldownReduction   += b.CooldownReduction    end
			end
		end
	end
	-- Store crew-derived combat stats in Stats for CombatResolver snapshot
	s.CombatRegenPct = crewRegenPct
	s.CooldownReduction = crewCooldownReduction
	-- Robin's extra skill slot stacks with upgrades (cap at 6 total)
	if crewExtraSkillSlots > 0 then
		state.Skills.UnlockedSlots = math.min(6, (state.Skills.UnlockedSlots or 3) + crewExtraSkillSlots)
	end
	return dmgBonus, hpBonus, upgBeliMult, upgFishBeli, upgXPMult, upgHakiXPMult
end

-- (5) Equipment stat bonuses
local function _applyEquipmentBonuses(state, s, PrototypeData, findInPool)
	local dmgBonus = 0
	local hpBonus  = 0
	for _, itemName in pairs(state.Equipment.Equipped or {}) do
		if itemName then
			local item = findInPool(PrototypeData.Equipment, itemName)
			if item then
				-- New equipment uses HPMult and DMGMult only (legacy flat fields kept for compat)
				local dmgFlat = (item.Bonuses and item.Bonuses.DMGFlat) or item.DMGFlat or 0
				local hpFlat  = (item.Bonuses and item.Bonuses.HPFlat)  or item.HPFlat  or 0
				local dmgMult = (item.Bonuses and item.Bonuses.DMGMult) or item.DMGMult or 0
				local hpMult  = (item.Bonuses and item.Bonuses.HPMult)  or item.HPMult  or 0
				s.Damage = (s.Damage or 10)  + dmgFlat
				s.MaxHP  = (s.MaxHP  or 500) + hpFlat
				dmgBonus = dmgBonus + dmgMult
				hpBonus  = hpBonus  + hpMult
			end
		end
	end
	return dmgBonus, hpBonus
end

-- (6) Rebirth multipliers, stored multipliers, Paradise Rebirth, multiplicative pools, UnlockTier
local function _applyRebirthAndFinal(state, s, PrototypeData, dmgBonus, hpBonus,
	upgXPMult, upgBeliMult, upgFishBeli, upgBountyMult, upgFishLuck, upgFishCooldown,
	upgHPMult, upgHakiXPMult, upgSkillDMG, upgFruitPassive, upgEquipLuck,
	upgCrewStamina, upgRebirthBoost, upgConquerorAura, upgCritDamageMult, upgVitalityShield, upgRebirthCreditBoost)

	-- ── Rebirth multipliers (additive per rebirth count) ──────
	local rebirths = state.Stats.Rebirths or 0
	-- Diminishing returns: full multipliers for first 10 rebirths, halved after
	local effectiveRebirths = math.min(rebirths, 10) + math.max(0, rebirths - 10) * 0.5
	if rebirths > 0 then
		local rm = PrototypeData.RebirthRules.Multipliers
		if rm then
			local boost = 1.0 + upgRebirthBoost
			upgXPMult     += (rm.XPPerRebirth     or 0) * effectiveRebirths * boost
			upgBeliMult   += (rm.BeliPerRebirth   or 0) * effectiveRebirths * boost
			upgBountyMult += (rm.BountyPerRebirth or 0) * effectiveRebirths * boost
			hpBonus       += (rm.HPPerRebirth     or 0) * effectiveRebirths * boost
			dmgBonus      += (rm.DMGPerRebirth    or 0) * effectiveRebirths * boost
		end
	end

	-- ── Store all multipliers ──────────────────────────────────
	state.Training._XPMult     = 1.0 + upgXPMult
	state.Training.XPPerSecond = 1.0 * (1.0 + upgXPMult)
	state.Training._HakiXPMult = 1.0 + upgHakiXPMult
	state.Economy              = state.Economy or {}
	state.Economy._BeliMult    = 1.0 + upgBeliMult
	if state.Gamepasses and state.Gamepasses.DoubleBeli then
		state.Economy._BeliMult = state.Economy._BeliMult * 2
	end
	if state.Gamepasses and state.Gamepasses.ExtraCrewSlot then
		if not state.Crew.MaxSlots or state.Crew.MaxSlots < 4 then
			state.Crew.MaxSlots = 4
		end
	end
	state.Economy._FishMult      = 1.0 + upgFishBeli
	state.Economy._BountyMult    = 1.0 + upgBountyMult
	state.Economy._EquipLuck     = upgEquipLuck
	state.Fishing.LuckBonus      = upgFishLuck
	state.Fishing._Cooldown      = math.max(3, 5 - upgFishCooldown)
	state.Skills._DMGMult        = 1.0 + upgSkillDMG
	state.Build._FruitPassiveMult = 1.0 + upgFruitPassive
	state.Crew._StaminaMult      = math.max(0.1, 1.0 - upgCrewStamina)
	state.Stats._RebirthBoost    = upgRebirthBoost
	state.Dungeon                = state.Dungeon or {}
	-- New T3 stats
	state.Stats._ConquerorAura   = upgConquerorAura
	state.Stats._CritDamageMult  = 1.75 + upgCritDamageMult -- base 1.75x crit multiplier
	state.Stats._VitalityShield  = upgVitalityShield
	state.Stats._RebirthCreditBoost = upgRebirthCreditBoost
	hpBonus = hpBonus + upgHPMult

	-- ── Rebirth Shop bonuses ──────────────────────────────────
	local rs = state.RebirthShop or {}
	-- Stackable boosts
	dmgBonus      += (rs.EternalStrength  or 0) * 0.05
	hpBonus       += (rs.EternalVitality  or 0) * 0.05
	upgBeliMult   += (rs.BeliMastery      or 0) * 0.05
	upgXPMult     += (rs.XPMastery        or 0) * 0.05
	s.CritChance  = (s.CritChance  or 0) + (rs.CriticalEye      or 0) * 1
	s.DodgeChance = (s.DodgeChance or 0) + (rs.DodgeMastery     or 0) * 1
	s.AntiDodge   = (s.AntiDodge   or 0) + (rs.AntiDodgeMastery or 0) * 2
	s.Speed       = (s.Speed       or 0) + (rs.SpeedDemon        or 0) * 3
	s.Defense     = (s.Defense     or 0) + (rs.DefenseWall       or 0) * 2
	-- One-time perks (stat-affecting ones)
	if rs.BountyHunter then upgBountyMult += 0.15 end
	if rs.LuckyFisher then upgFishLuck += 3 end
	if rs.HakiProdigy then upgHakiXPMult += 0.25 end
	if rs.FishAutoCast then upgFishCooldown += 1 end
	-- Update stored multipliers that changed
	state.Economy._BeliMult    = 1.0 + upgBeliMult
	if state.Gamepasses and state.Gamepasses.DoubleBeli then
		state.Economy._BeliMult = state.Economy._BeliMult * 2
	end
	state.Training._XPMult     = 1.0 + upgXPMult
	state.Training.XPPerSecond = 1.0 * (1.0 + upgXPMult)
	state.Training._HakiXPMult = 1.0 + upgHakiXPMult
	state.Economy._BountyMult  = 1.0 + upgBountyMult
	state.Fishing.LuckBonus    = upgFishLuck
	state.Fishing._Cooldown    = math.max(3, 5 - upgFishCooldown)
	-- Job efficiency perks (stored for job handler to read)
	state.RebirthShop = rs
	state.RebirthShop._JobSpeedMult = rs.JobEfficiency2 and 0.75 or (rs.JobEfficiency1 and 0.90 or 1.0)
	-- Crew mission speed perk
	state.RebirthShop._CrewSpeedMult = rs.CrewMaster and 0.75 or 1.0

	-- ── Paradise Rebirth: permanent +15% ATK and +15% HP ───────
	if state.ParadiseRebirth then
		local pr = PrototypeData.ParadiseRebirthRules
		dmgBonus = dmgBonus + (pr and pr.ATKBonus or 0.15)
		hpBonus  = hpBonus  + (pr and pr.HPBonus  or 0.15)
	end

	-- ── Apply multiplicative pools ─────────────────────────────
	s.Damage = math.floor(s.Damage * (1 + dmgBonus))
	s.MaxHP  = math.floor(s.MaxHP  * (1 + hpBonus))
end

-- skill name -> SourceType, built once per Skills table; a name shared by two items keeps its first definition
local sourceTypeOf, sourceTypeSkills
local function skillSourceTypes(skills)
	if sourceTypeSkills ~= skills then
		sourceTypeOf, sourceTypeSkills = {}, skills
		for _, skillDef in ipairs(skills) do
			if skillDef.SourceType and sourceTypeOf[skillDef.Name] == nil then sourceTypeOf[skillDef.Name] = skillDef.SourceType end
		end
	end
	return sourceTypeOf
end

-- Skill Synergies: bonus for matching source types
local function _applySkillSynergies(state, PrototypeData)
	local sourceOf = skillSourceTypes(PrototypeData.Skills or {})
	local sourceCounts = {}
	for slot = 1, 6 do
		local skillName = state.Skills.Equipped[slot]
		local sourceType = skillName and sourceOf[skillName]
		if sourceType then sourceCounts[sourceType] = (sourceCounts[sourceType] or 0) + 1 end
	end
	-- 3+ of same source type = +10% skill damage, 4+ = +20%
	local synergyBonus = 0
	for _, count in pairs(sourceCounts) do
		if count >= 4 then
			synergyBonus = math.max(synergyBonus, 0.20)
		elseif count >= 3 then
			synergyBonus = math.max(synergyBonus, 0.10)
		end
	end
	if synergyBonus > 0 then
		state.Skills._DMGMult = (state.Skills._DMGMult or 1.0) + synergyBonus
	end
end

-- ════════════════════════════════════════════════════════════
-- STAT CALCULATION — MAIN ENTRY POINT
-- ════════════════════════════════════════════════════════════
function BuildCalculator.applyBuildBonuses(state, PrototypeData)
	local base = PrototypeData.DefaultState.Stats
	local s    = state.Stats

	-- Reset to base stats
	s.Damage      = base.Damage
	s.MaxHP       = base.MaxHP
	s.CritChance  = base.CritChance or 0
	s.DodgeChance = base.DodgeChance or 0
	s.AntiDodge   = base.AntiDodge or 0
	s.Speed       = base.Speed or 100
	s.Defense     = base.Defense or 0

	-- Additive bonus pools (applied multiplicatively to base at end)
	local dmgBonus = 0
	local hpBonus  = 0

	-- Reset skill slots to base 3 (Skill Scrolls will add from here)
	state.Skills = state.Skills or {UnlockedSlots = 3, Equipped = {}}
	state.Skills.UnlockedSlots = 3

	-- ── Physical Training ──────────────────────────────────────
	_applyTrainingBonuses(state, s)

	-- ── Haki Bonuses ──────────────────────────────────────────
	_applyHakiBonuses(state, s)

	-- ── Build Bonuses (Bloodline / Style / Fruit / Weapon) ────
	local buildDmg, buildHp = _applyBuildItemBonuses(state, s, PrototypeData, findInPool)
	dmgBonus += buildDmg
	hpBonus  += buildHp

	-- ── Upgrades (multi-level, each level applies EffectPerLevel) ──
	local upgDmg, upgXPMult, upgBeliMult, upgFishBeli, upgBountyMult,
		upgFishLuck, upgFishCooldown, upgHPMult, upgHakiXPMult, upgSkillDMG,
		upgFruitPassive, upgEquipLuck, upgCrewStamina, upgRebirthBoost, upgConquerorAura, upgCritDamageMult, upgVitalityShield, upgRebirthCreditBoost
		= _applyUpgradeBonuses(state, s, PrototypeData)
	dmgBonus += upgDmg

	-- ── Ensure Crew.Equipped is always a dense 4-element array ──
	state.Crew = state.Crew or {UnlockedSlots = 1, HasRobuxFourthSlot = false, Equipped = {false, false, false, false}, Missions = {}}
	local _ceq = state.Crew.Equipped
	for _ci = 1, 4 do
		if _ceq[_ci] == nil then _ceq[_ci] = false end
	end

	-- ── Crew bonuses ──────────────────────────────────────────
	local crewDmg, crewHp, crewBeliMult, crewFishBeli, crewXPMult, crewHakiXPMult
		= _applyCrewBonuses(state, s, PrototypeData, findInPool)
	dmgBonus     += crewDmg
	hpBonus      += crewHp
	upgBeliMult  += crewBeliMult
	upgFishBeli  += crewFishBeli
	upgXPMult    += crewXPMult
	upgHakiXPMult += crewHakiXPMult

	-- ── Equipment ─────────────────────────────────────────────
	local equipDmg, equipHp = _applyEquipmentBonuses(state, s, PrototypeData, findInPool)
	dmgBonus += equipDmg
	hpBonus  += equipHp

	-- ── Rebirth, multiplier storage, Paradise Rebirth, final stats ──
	_applyRebirthAndFinal(state, s, PrototypeData, dmgBonus, hpBonus,
		upgXPMult, upgBeliMult, upgFishBeli, upgBountyMult, upgFishLuck, upgFishCooldown,
		upgHPMult, upgHakiXPMult, upgSkillDMG, upgFruitPassive, upgEquipLuck,
		upgCrewStamina, upgRebirthBoost, upgConquerorAura, upgCritDamageMult, upgVitalityShield, upgRebirthCreditBoost)

	-- Awakening multiplier REMOVED — player power is purely from upgrades/rolls/training/rebirth

	-- ── Honest caps: the pages show these stored values, so they are capped the way fights cap them ──
	-- (crit and dodge are stored in percent points; Defense is a rating, and its reduction def/(def+100) reaches the cap at this rating)
	local caps = Economy.K.caps
	s.CritChance  = math.min(s.CritChance, math.floor(caps.crit * 100 + 0.5))
	s.DodgeChance = math.min(s.DodgeChance, math.floor(caps.dodge * 100 + 0.5))
	s.Defense     = math.min(s.Defense, 100 * caps.defense / (1 - caps.defense))

	-- ── Skill Synergies (after multiplier storage, before UnlockTier) ──
	_applySkillSynergies(state, PrototypeData)

	-- ── Progressive UnlockTier (anti-information-cliff) ───────
	-- Automatically calculated from player progression milestones.
	-- | Tier | Trigger                    | Pages Unlocked                           |
	-- |  0   | Start                      | Home, Rerolls                            |
	-- |  1   | First roll done            | + Fight                                  |
	-- |  2   | First fight won            | + Train                                  |
	-- |  3   | Visited Training           | + Jobs                                   |
	-- |  4   | Started first job          | + More (Fishing, Daily, Settings)         |
	-- |  5   | Tutorial complete          | + Equipment, Story, Achievements          |
	-- |  6   | Arc 1 boss beaten          | + Upgrades, Skills, Shop                  |
	-- |  7   | Arc 3 boss beaten          | + Crew, Dungeon, Leaderboard              |
	-- |  8   | Arc 6 boss beaten          | + Rebirth, Events, BattlePass             |
	state.Flags = state.Flags or {}
	local flags = state.Flags
	local arcsCleared = 0
	if state.Story and state.Story.Progress then
		for _, p in pairs(state.Story.Progress) do
			if p.BossCleared then arcsCleared += 1 end
		end
	end
	local tier = 0
	if flags.FirstRollDone                                then tier = 1 end
	if tier >= 1 and flags.FirstFightWon                  then tier = 2 end
	if tier >= 2                                          then tier = 3 end  -- auto after fight
	if tier >= 3 and state.Jobs and state.Jobs.Active     then tier = 4 end
	if tier >= 4 and (flags.TutorialComplete or flags.IntroSeen) then tier = 5 end
	if tier >= 5 and arcsCleared >= 1                     then tier = 6 end
	if tier >= 6 and arcsCleared >= 3                     then tier = 7 end
	if tier >= 7 and arcsCleared >= 6                     then tier = 8 end
	-- Players who have rebirthed already earned all tiers — never regress after rebirth wipes progress.
	-- Rebirth requires tier 8, so any rebirthed player must have reached it. Hardcode 8 as floor
	-- (not max with saved UnlockTier, which may already be corrupted from before this guard existed).
	if (state.Stats and state.Stats.Rebirths or 0) > 0 then
		tier = 8
	end
	flags.UnlockTier = tier
end

-- ════════════════════════════════════════════════════════════
-- BEST UNLOCKED JOB  (used by offline earnings)
-- Returns the highest-reward job the player has unlocked, or nil.
-- ════════════════════════════════════════════════════════════
function BuildCalculator.getBestUnlockedJob(state, PrototypeData)
	local best = nil
	for _, job in ipairs(PrototypeData.Jobs or {}) do
		local unlocked = not job.Locked
		if job.Locked and job.UnlockArc then
			local prog = state.Story and state.Story.Progress and state.Story.Progress[job.UnlockArc]
			unlocked = prog ~= nil and prog.BossCleared == true
		end
		if unlocked then
			if not best or job.Reward > best.Reward then
				best = job
			end
		end
	end
	return best
end

-- ════════════════════════════════════════════════════════════
-- XP PER SECOND
-- ════════════════════════════════════════════════════════════
function BuildCalculator.getXPPerSecond(state)
	local tType = (state.Haki and state.Haki.TrainingType) or "Physical"
	if tType ~= "Physical" then return 0.0 end
	local mult = state.Training._XPMult or 1.0
	return 1000.0 * mult * BuildCalculator.getMissionXPBoost(state)
end

-- Cook's mission reward: a training multiplier until _MissionXPBoostUntil (set in ActionCrew)
function BuildCalculator.getMissionXPBoost(state)
	local t = state.Training
	if t and t._MissionXPBoost and (t._MissionXPBoostUntil or 0) > Clock.now() then return t._MissionXPBoost end
	return 1
end

-- ════════════════════════════════════════════════════════════
-- WEIGHTED POOL ROLL  (Luck-Multiplier pity)
-- ════════════════════════════════════════════════════════════

-- Returns the current luck multiplier and label for the given pity counter.
function BuildCalculator.getLuckLevel(pityCount, PrototypeData)
	local levels = PrototypeData.LuckLevels or {}
	local mult, label, nextThresh = 1, nil, nil
	for i = #levels, 1, -1 do
		if pityCount >= levels[i].Threshold then
			mult  = levels[i].Multiplier
			label = levels[i].Label
			-- next threshold (if any)
			if levels[i + 1] then nextThresh = levels[i + 1].Threshold end
			break
		end
	end
	-- nextThresh when no level reached yet = first threshold
	if mult == 1 and levels[1] then nextThresh = levels[1].Threshold end
	return mult, label, nextThresh
end

-- Rolls one item from pool, applying luck multiplier to Rare/Epic/Legendary rates.
-- Mythical and Secret rates are NEVER multiplied.
function BuildCalculator.rollWithLuck(pool, pityCount, PrototypeData)
	pityCount = pityCount or 0
	local base   = PrototypeData.RarityRates
	local mult   = BuildCalculator.getLuckLevel(pityCount, PrototypeData)

	-- Build adjusted rates: boost Rare/Epic/Legendary (full), Uncommon/Mythical (half), Secret fixed
	local adjusted = {}
	for k, v in pairs(base) do adjusted[k] = v end

	for _, rar in ipairs({"Rare", "Epic", "Legendary"}) do
		adjusted[rar] = (adjusted[rar] or 0) * mult
	end
	adjusted.Uncommon = (adjusted.Uncommon or 0) * (1 + (mult - 1) * 0.5)
	adjusted.Mythical = (adjusted.Mythical or 0.5) * (1 + (mult - 1) * 0.25) -- slight boost
	-- Secret is NEVER boosted
	local secretRate = adjusted.Secret or 0.15
	local nonCommon = (adjusted.Uncommon or 0) + (adjusted.Rare or 0) + (adjusted.Epic or 0) + (adjusted.Legendary or 0) + (adjusted.Mythical or 0.5) + secretRate
	adjusted.Common = math.max(1, 100 - nonCommon)
	-- Normalize to exactly 100%
	local rateSum = adjusted.Common + nonCommon
	for k, v in pairs(adjusted) do
		adjusted[k] = v / rateSum * 100
	end

	local roll  = Rng.next() * 100
	local cumul = 0
	local selectedRarity = "Common"
	for _, rar in ipairs(RARITY_ORDER) do
		cumul = cumul + (adjusted[rar] or 0)
		if roll <= cumul then selectedRarity = rar; break end
	end

	local candidates = {}
	for _, item in ipairs(pool) do
		if item.Rarity == selectedRarity then table.insert(candidates, item) end
	end
	if #candidates == 0 then
		for _, item in ipairs(pool) do
			if item.Rarity == "Common" then table.insert(candidates, item) end
		end
	end
	return candidates[Rng.int(1, #candidates)]
end

-- Keep rollFromPool as alias used elsewhere (boss drops etc.)
function BuildCalculator.rollFromPool(pool, pityCount, PrototypeData)
	return BuildCalculator.rollWithLuck(pool, pityCount or 0, PrototypeData)
end

-- ════════════════════════════════════════════════════════════
-- SHOP  (Equipment Store)
-- ════════════════════════════════════════════════════════════

function BuildCalculator.getArcRarityGate(arcName)
	-- Returns the max rarity available to a player at this arc
	local gates = {
		["East Blue Dawn"]         = "Uncommon",
		["Clown Harbor"]           = "Rare",
		["Quiet Shore"]            = "Epic",
		["Sea Restaurant"]         = "Epic",
		["Fishman Fortress"]       = "Legendary",
		["Execution Port"]         = "Legendary",
		["Frozen Kingdom"]         = "Legendary",
		["Desert Kingdom"]         = "Mythical",
		["Sky Island"]             = "Mythical",
		["Shipwright City"]        = "Mythical",
		["Ghost Ship"]             = "Mythical",
		["Grove Archipelago"]      = "Mythical",
		["Great Prison / Navy HQ"] = "Mythical",
		["Undersea Kingdom"]       = "Mythical",
		["Hazard Island"]          = "Mythical",
		["String Kingdom"]         = "Mythical",
		["Sweet Kingdom"]          = "Mythical",
		["Samurai Country"]        = "Mythical",
	}
	return gates[arcName] or "Mythical"
end

function BuildCalculator.generateShopSlots(state, PrototypeData)
	local arcName = (state.Story and state.Story.CurrentArc) or "East Blue Dawn"
	local maxRarityKey = BuildCalculator.getArcRarityGate(arcName)
	local maxRank = RARITY_RANK[maxRarityKey] or 2
	-- Filter equipment pool to arc-allowed rarities
	local pool = {}
	for _, item in ipairs(PrototypeData.Equipment or {}) do
		if item.Source == "Store" and (RARITY_RANK[item.Rarity] or 1) <= maxRank then
			table.insert(pool, item)
		end
	end
	if #pool == 0 then return {} end
	-- Pick 6 unique items
	local slots = {}
	local used  = {}
	for i = 1, 6 do
		if #pool == 0 then break end
		local idx  = Rng.int(1, #pool)
		local item = pool[idx]
		table.remove(pool, idx)
		table.insert(slots, {
			Name   = item.Name,
			Rarity = item.Rarity,
			Type   = item.Slot or "Unknown",
			Price  = SHOP_RARITY_PRICE[item.Rarity] or 5000,
			Sold   = false,
		})
	end
	return slots
end

return BuildCalculator