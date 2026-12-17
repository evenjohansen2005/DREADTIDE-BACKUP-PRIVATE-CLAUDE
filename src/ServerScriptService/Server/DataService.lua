-- DataService.lua
-- Owns the PlayerDS DataStore, in-memory state cache (playerStates),
-- save/load, deep-copy, merge-defaults, dev-state, and migration logic.

local DataStoreService = game:GetService("DataStoreService")

local DataService = {}

-- ════════════════════════════════════════════════════════════
-- DATASTORE
-- ════════════════════════════════════════════════════════════
local PlayerDS = DataStoreService:GetDataStore("PirateOdyssey_v1")

-- ════════════════════════════════════════════════════════════
-- DATA MIGRATIONS
-- ════════════════════════════════════════════════════════════
local CURRENT_SAVE_VERSION = 1

-- Each migration takes saved data and transforms it to the next version.
-- Migrations run sequentially: v0→v1, v1→v2, etc.
local MIGRATIONS = {
	-- Version 0 → 1: Add SaveVersion field, ensure new fields exist
	[0] = function(data)
		-- Ensure ClaimedEvents exists (for event system)
		data.ClaimedEvents = data.ClaimedEvents or {}
		-- Ensure BattlePass fields exist
		data.BattlePassXP = data.BattlePassXP or 0
		data.BattlePassTier = data.BattlePassTier or 0
		-- Fix Roblox DataStore number-key → string-key serialization bug
		local function fixNumberKeys(t)
			if not t or type(t) ~= "table" then return t end
			local fixed = {}
			for k, v in pairs(t) do
				local numKey = tonumber(k)
				fixed[numKey or k] = v
			end
			return fixed
		end
		data.BattlePassClaimed = fixNumberKeys(data.BattlePassClaimed or {})
		data.BattlePassFreeClaimed = fixNumberKeys(data.BattlePassFreeClaimed or {})
		data.BattlePassPremClaimed = fixNumberKeys(data.BattlePassPremClaimed or {})
		data.BattlePassPremium = data.BattlePassPremium or false
		data.HardPity = data.HardPity or {}
		-- Ensure FirstPurchaseBonus exists
		data.FirstPurchaseBonus = data.FirstPurchaseBonus or false
		-- Ensure Shop.LastManualRefresh exists
		if data.Shop then
			data.Shop.LastManualRefresh = data.Shop.LastManualRefresh or 0
		end
		data.SaveVersion = 1
		return data
	end,
}

local function runMigrations(data)
	local version = data.SaveVersion or 0
	while version < CURRENT_SAVE_VERSION do
		local migrateFn = MIGRATIONS[version]
		if migrateFn then
			data = migrateFn(data)
			version = data.SaveVersion or (version + 1)
		else
			-- No migration defined, just bump version
			version = version + 1
			data.SaveVersion = version
		end
	end
	return data
end

-- ════════════════════════════════════════════════════════════
-- IN-MEMORY STATE CACHE
-- ════════════════════════════════════════════════════════════
local playerStates = {}   -- [userId] = state table

function DataService.getState(userId)
	return playerStates[userId]
end

function DataService.setState(userId, state)
	playerStates[userId] = state
end

function DataService.clearState(userId)
	playerStates[userId] = nil
end

function DataService.getAllStates()
	return playerStates
end

-- ════════════════════════════════════════════════════════════
-- UTILITY: DEEP COPY / MERGE DEFAULTS
-- ════════════════════════════════════════════════════════════
local function deepCopy(t)
	if type(t) ~= "table" then return t end
	local c = {}
	for k, v in pairs(t) do c[k] = deepCopy(v) end
	return c
end
DataService.deepCopy = deepCopy

local function mergeDefaults(default, saved)
	for k, v in pairs(default) do
		if saved[k] == nil then
			saved[k] = deepCopy(v)
		elseif type(v) == "table" and type(saved[k]) == "table" then
			mergeDefaults(v, saved[k])
		end
	end
end
DataService.mergeDefaults = mergeDefaults

-- ════════════════════════════════════════════════════════════
-- DEV MODE  <- set to false before publishing!
-- When true, every fresh session loads a rich test state so
-- you can immediately test crew missions, mythical rolls, shop, etc.
-- ════════════════════════════════════════════════════════════
local DEV_MODE = false

local function makeDevState(PrototypeData)
	local s = PrototypeData.CreateState()
	-- Economy
	s.Stats.Beli        = 5000000
	s.Stats.Bounty      = 1000000
	s.Stats.Rebirths    = 2
	-- Story: unlocked through Fishman Fortress so all rarities drop
	s.Story.CurrentArc   = "Fishman Fortress"
	s.Story.CurrentStage = 1
	s.Story.Progress = {
		["East Blue Dawn"]          = {HighestStageCleared = 6, BossCleared = true},
		["Clown Harbor"]            = {HighestStageCleared = 4, BossCleared = true},
		["Quiet Shore"]             = {HighestStageCleared = 3, BossCleared = true},
		["Sea Restaurant"]          = {HighestStageCleared = 3, BossCleared = true},
		["Fishman Fortress"]        = {HighestStageCleared = 6, BossCleared = true},
		["Execution Port"]          = {HighestStageCleared = 4, BossCleared = true},
		["Frozen Kingdom"]          = {HighestStageCleared = 0, BossCleared = false},
		["Desert Kingdom"]          = {HighestStageCleared = 0, BossCleared = false},
		["Sky Island"]              = {HighestStageCleared = 0, BossCleared = false},
		["Shipwright City"]         = {HighestStageCleared = 0, BossCleared = false},
		["Ghost Ship"]              = {HighestStageCleared = 0, BossCleared = false},
		["Grove Archipelago"]       = {HighestStageCleared = 0, BossCleared = false},
		["Great Prison / Navy HQ"]  = {HighestStageCleared = 0, BossCleared = false},
	}
	-- Rerolls: plenty to test every category including mythical
	s.Rerolls = {Bloodline = 20, Fruit = 20, Style = 20, Weapon = 20}
	-- Pity: set to 95 so first roll is at 5x Luck
	s.Pity    = {Bloodline = 95, Fruit = 95, Style = 95, Weapon = 95}
	-- Crew: all four owned and slotted
	s.Inventory.CrewOwned = {"Navigator", "Swordsman", "Cook", "Sniper"}
	s.Crew.UnlockedSlots  = 3
	s.Crew.Equipped       = {[1]="Navigator", [2]="Swordsman", [3]="Cook", [4]=false}
	s.Crew.Missions       = {}
	-- Training: mid-level so Haki is unlocked
	s.Training.PhysicalLevel    = 25
	s.Training.PhysicalXP       = 0
	s.Training.PhysicalXPToNext = 12500000
	s.Training.HakiUnlocked     = {Armament=true, Observation=true, Conqueror=false}
	s.Haki = {
		Armament=50, ArmamentXP=0, ArmamentXPToNext=51000000,
		Observation=50, ObservationXP=0, ObservationXPToNext=51000000,
		Conqueror=0, ConquerorXP=0, ConquerorXPToNext=20000,
		ArmamentUnlocked=true, ObservationUnlocked=true, ConquerorUnlocked=false,
		TrainingType="Physical",
	}
	-- Some equipment
	s.Inventory.EquipmentOwned = {"Iron Mace", "Morgan's Coat", "Marine Boots"}
	-- Dungeon: fresh state with auto-salvage defaults
	s.Dungeon = {ActiveRun = nil, DeepestFloor = {}, AutoSalvage = {Common = false, Uncommon = false, Rare = false, Epic = false, Legendary = false, Mythical = false}}
	return s
end

-- ════════════════════════════════════════════════════════════
-- SAVE DATA
-- ════════════════════════════════════════════════════════════
function DataService.save(player, state)
	-- Deep-copy state to create immutable snapshot (prevents race condition between auto-save and PlayerRemoving)
	local saved = deepCopy(state)
	saved.SaveVersion = CURRENT_SAVE_VERSION
	-- Strip active combat (log array wastes budget, cleared on load anyway)
	saved.Combat = nil
	-- Strip active dungeon run; preserve DeepestFloor and AutoSalvage
	if saved.Dungeon then
		saved.Dungeon.ActiveRun = nil
	end
	-- Strip gem accumulator (transient counter, not meaningful across sessions)
	if saved.Currency then
		saved.Currency._gemAccum = nil
	end
	-- Strip ALL computed/transient fields (recomputed by applyBuildBonuses on load)
	saved.Economy = nil
	local function stripCopy(src, keys)
		if not src then return nil end
		local t = {}
		for k, v in pairs(src) do t[k] = v end
		for _, k in ipairs(keys) do t[k] = nil end
		return t
	end
	saved.Training = stripCopy(state.Training, {"_XPMult", "_HakiXPMult", "XPPerSecond"})
	saved.Fishing  = stripCopy(state.Fishing,  {"LuckBonus", "_Cooldown"})
	saved.Skills   = stripCopy(state.Skills,   {"_DMGMult"})
	saved.Build    = stripCopy(state.Build,    {"_FruitPassiveMult"})
	saved.Crew     = stripCopy(state.Crew,     {"_StaminaMult"})
	saved.Stats    = stripCopy(state.Stats,    {"_RebirthBoost"})
	if saved.Dungeon then
		saved.Dungeon = stripCopy(saved.Dungeon, {"_Endurance"})
	end
	-- Debug: log what's being saved
	local _sfree, _sprem = 0, 0
	if saved.BattlePassFreeClaimed then for _ in pairs(saved.BattlePassFreeClaimed) do _sfree += 1 end end
	if saved.BattlePassPremClaimed then for _ in pairs(saved.BattlePassPremClaimed) do _sprem += 1 end end
	warn("[BP-SAVE] FreeClaimed=" .. _sfree .. " PremClaimed=" .. _sprem .. " for " .. player.Name)
	-- Debug: dump actual BattlePassFreeClaimed keys being saved
	if saved.BattlePassFreeClaimed then
		local keys = {}
		for k, _ in pairs(saved.BattlePassFreeClaimed) do table.insert(keys, tostring(k)) end
		warn("[BP-SAVE-KEYS] FreeClaimed keys: " .. table.concat(keys, ","))
	else
		warn("[BP-SAVE-KEYS] FreeClaimed is NIL!")
	end
	local ok, err = pcall(function()
		PlayerDS:SetAsync("player_" .. player.UserId, saved)
	end)
	if not ok then warn("[DataService] Save failed for", player.Name, ":", err) end
	return ok
end

-- ════════════════════════════════════════════════════════════
-- LOAD DATA
-- ════════════════════════════════════════════════════════════
function DataService.load(player, PrototypeData)
	if DEV_MODE then
		return makeDevState(PrototypeData)
	end
	local ok, data
	for attempt = 1, 3 do
		ok, data = pcall(function()
			return PlayerDS:GetAsync("player_" .. player.UserId)
		end)
		if ok then break end
		warn("[DataService] Load attempt", attempt, "failed for", player.Name, ":", data)
		if attempt < 3 then task.wait(attempt * 2) end
	end
	-- Never hand out a fresh save when the real one failed to load: saving it would overwrite the player's progress
	if not ok then return nil end
	if data then
		data = runMigrations(data)
		mergeDefaults(PrototypeData.DefaultState, data)
		-- Fix Roblox DataStore number-key → string-key on EVERY load (not just migration)
		local function fixNumKeys(t)
			if not t or type(t) ~= "table" then return t end
			local fixed = {}
			for k, v in pairs(t) do fixed[tonumber(k) or k] = v end
			return fixed
		end
		data.BattlePassClaimed = fixNumKeys(data.BattlePassClaimed)
		data.BattlePassFreeClaimed = fixNumKeys(data.BattlePassFreeClaimed)
		data.BattlePassPremClaimed = fixNumKeys(data.BattlePassPremClaimed)
		if data.Crew then data.Crew.Equipped = fixNumKeys(data.Crew.Equipped) end
		if data.Skills then data.Skills.Equipped = fixNumKeys(data.Skills.Equipped) end
		-- Pad Crew.Equipped to dense 4-element array (false = empty slot)
		if data.Crew and data.Crew.Equipped then
			for i = 1, 4 do
				if data.Crew.Equipped[i] == nil then data.Crew.Equipped[i] = false end
			end
		end
		-- Debug: log what's loaded
		local freeCount, premCount, legacyCount = 0, 0, 0
		if data.BattlePassFreeClaimed then for _ in pairs(data.BattlePassFreeClaimed) do freeCount += 1 end end
		if data.BattlePassPremClaimed then for _ in pairs(data.BattlePassPremClaimed) do premCount += 1 end end
		if data.BattlePassClaimed then for _ in pairs(data.BattlePassClaimed) do legacyCount += 1 end end
		warn("[BP-LOAD] FreeClaimed=" .. freeCount .. " PremClaimed=" .. premCount .. " Legacy=" .. legacyCount .. " Premium=" .. tostring(data.BattlePassPremium))
		return data
	end
	return PrototypeData.CreateState()
end

function DataService.isDevMode()
	return DEV_MODE
end

return DataService