-- ActionCrew.lua
-- Handles: EquipCrew, UnequipCrew, DeployCrewMission, CollectCrewMission

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))
local ActionCrew = {}

-- ── EQUIP CREW ────────────────────────────────────────────
function ActionCrew.EquipCrew(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	if type(action.Slot) ~= "number" then return end
	local slot, crewName = action.Slot, action.CrewName
	if not (slot and slot >= 1 and slot <= 4) then return end
	if slot > (state.Crew.UnlockedSlots or 1) and not (slot == 4 and state.Crew.HasRobuxFourthSlot) then
		RE_Toast:FireClient(player, {Text = "Slot not unlocked!", Color = "RED"}); return
	end
	-- Check ownership (nil clears the slot, so only validate non-nil)
	if crewName then
		local owned = false
		for _, ownedCrew in ipairs(state.Inventory.CrewOwned or {}) do
			if ownedCrew == crewName then owned = true; break end
		end
		if not owned then return end
	end
	state.Crew.Equipped[slot] = crewName
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	RE_Toast:FireClient(player, {Text = crewName and ("Crew: " .. crewName) or "Slot cleared", Color = "TEAL"})
end

-- ── UNEQUIP CREW ──────────────────────────────────────────────
function ActionCrew.UnequipCrew(state, action, player, services)
	local BuildCalculator = services.BuildCalculator
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	if type(action.Slot) ~= "number" then return end
	local slot = action.Slot
	if not slot then return end
	state.Crew = state.Crew or {Equipped={false, false, false, false}}
	local who = state.Crew.Equipped[slot]
	if not who then RE_Toast:FireClient(player, {Text="Slot " .. slot .. " already empty.", Color="RED"}); return end
	-- Cannot unequip if on mission
	if state.Crew.Missions and state.Crew.Missions[who] then
		RE_Toast:FireClient(player, {Text=who .. " is on a mission!", Color="RED"}); return
	end
	state.Crew.Equipped[slot] = false
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	RE_Toast:FireClient(player, {Text=who .. " removed from crew.", Color="AMBER"})
end

-- ── DEPLOY CREW MISSION ────────────────────────────────────
function ActionCrew.DeployCrewMission(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	local crewName = action.CrewName
	local tier     = action.Tier
	if not crewName or not tier then return end
	-- Verify player owns this crew member
	local owned = state.Inventory and state.Inventory.CrewOwned or {}
	local hasIt = false
	for _, n in ipairs(owned) do if n == crewName then hasIt = true; break end end
	if not hasIt then RE_Toast:FireClient(player, {Text = "You don't have " .. crewName .. ".", Color = "RED"}); return end
	-- Verify crew is equipped in a slot
	local isEquipped = false
	if state.Crew and state.Crew.Equipped then
		for _, eq in pairs(state.Crew.Equipped) do
			if eq == crewName then isEquipped = true; break end
		end
	end
	if not isEquipped then RE_Toast:FireClient(player, {Text = crewName .. " must be equipped to deploy!", Color = "RED"}); return end
	-- Find mission definition
	local crewDef, missionDef
	for _, c in ipairs(PrototypeData.Crew) do
		if c.Name == crewName then
			crewDef = c
			if c.Missions then
				for _, m in ipairs(c.Missions) do if m.Tier == tier then missionDef = m; break end end
			end
			break
		end
	end
	if not missionDef then RE_Toast:FireClient(player, {Text = "Invalid mission.", Color = "RED"}); return end
	-- Cost check
	local missionCost = missionDef.Cost or 0
	if missionCost > 0 then
		if (state.Stats.Beli or 0) < missionCost then
			RE_Toast:FireClient(player, {Text = "Need " .. missionCost .. " Beli for this mission!", Color = "RED"}); return
		end
		Rewards.spend(state, "Beli", missionCost, "crew_mission")
	end
	-- Can't deploy if already on mission
	state.Crew = state.Crew or {}
	state.Crew.Missions = state.Crew.Missions or {}
	if state.Crew.Missions[crewName] then
		RE_Toast:FireClient(player, {Text = crewName .. " is already deployed.", Color = "RED"}); return
	end
	state.Crew.Missions[crewName] = {
		Tier      = tier,
		StartTime = Clock.now(),
		EndTime   = Clock.now() + missionDef.Duration,
	}
	-- Daily task tracking: crew missions sent
	state.Daily = state.Daily or {}
	state.Daily.TaskProgress = state.Daily.TaskProgress or {}
	state.Daily.TaskProgress.CrewMissionsSent = (state.Daily.TaskProgress.CrewMissionsSent or 0) + 1
	RE_Toast:FireClient(player, {Text = crewName .. " deployed — back in " .. math.floor(missionDef.Duration / 60) .. "m!", Color = "TEAL"})
end

-- ── COLLECT CREW MISSION ───────────────────────────────────
function ActionCrew.CollectCrewMission(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	local crewName = action.CrewName
	if not crewName then return end
	state.Crew = state.Crew or {}
	state.Crew.Missions = state.Crew.Missions or {}
	local mission = state.Crew.Missions[crewName]
	if not mission then RE_Toast:FireClient(player, {Text = "No active mission for " .. crewName .. ".", Color = "RED"}); return end
	if Clock.now() < mission.EndTime then
		local left = mission.EndTime - Clock.now()
		local m, s = math.floor(left/60), left%60
		RE_Toast:FireClient(player, {Text = crewName .. " not back yet — " .. m .. "m " .. s .. "s left.", Color = "RED"}); return
	end
	-- Find mission definition to calculate rewards
	local missionDef
	for _, c in ipairs(PrototypeData.Crew) do
		if c.Name == crewName and c.Missions then
			for _, m in ipairs(c.Missions) do if m.Tier == mission.Tier then missionDef = m; break end end
			break
		end
	end
	if not missionDef then state.Crew.Missions[crewName] = nil; return end
	-- Roll Beli reward
	local beli = Rng.int(missionDef.BeliMin, missionDef.BeliMax)
	local beliMult = (state.Economy and state.Economy._BeliMult) or 1
	beli = math.floor(beli * beliMult)
	Rewards.grant(state, "Beli", beli, "crew_mission")
	local notices = {crewName .. " returned! +" .. beli .. " Beli"}
	-- Roll equipment drop
	if missionDef.EquipChance and Rng.next() < missionDef.EquipChance then
		local pool = {}
		for _, eq in ipairs(PrototypeData.Equipment) do
			if eq.Source and (eq.Source:find("Dungeon") or eq.Source:find("Story")) then
				table.insert(pool, eq)
			end
		end
		if #pool > 0 then
			local drop = pool[Rng.int(1, #pool)]
			state.Inventory = state.Inventory or {}
			state.Inventory.EquipmentOwned = state.Inventory.EquipmentOwned or {}
			local _mAlready = false
			for _, n in ipairs(state.Inventory.EquipmentOwned) do if n == drop.Name then _mAlready = true; break end end
			if not _mAlready then
				table.insert(state.Inventory.EquipmentOwned, drop.Name)
				table.insert(notices, "Found: " .. drop.Name)
			end
		end
	end
	-- Roll reroll reward (Usopp / Nami long mission)
	if missionDef.RerollReward and (not missionDef.RerollChance or Rng.next() < (missionDef.RerollChance or 1)) then
		local cat = missionDef.RerollReward
		state.Rerolls = state.Rerolls or {}
		Rewards.grant(state, "Rerolls."..cat, 1, "crew")
		table.insert(notices, "+1 " .. cat .. " Reroll")
	end
	-- XP boost from Sanji (stored as timed flag -- client training tick reads it)
	if missionDef.XPBoost then
		state.Training = state.Training or {}
		state.Training._MissionXPBoost      = missionDef.XPBoost
		state.Training._MissionXPBoostUntil = Clock.now() + (missionDef.XPBoostDuration or 1800)
		table.insert(notices, "Training ×" .. missionDef.XPBoost .. " for " .. math.floor((missionDef.XPBoostDuration or 1800)/60) .. "m")
	end
	state.Crew.Missions[crewName] = nil
	RE_Toast:FireClient(player, {Text = table.concat(notices, "  •  "), Color = "GOLD"})
end

return ActionCrew