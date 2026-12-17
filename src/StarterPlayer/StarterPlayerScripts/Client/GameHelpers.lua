-- GameHelpers.lua (ModuleScript — StarterPlayerScripts/Client)
-- Game helper functions extracted from UIBuilder.lua lines 441-549.
-- getOwnedSkills, getSkillData, getFightThreat, getSkillSourceColor, getArcProg, getStageState.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local THEME = Theme.THEME

local GameHelpers = {}

function GameHelpers.getOwnedSkills(State)
	local results = {}
	-- For Awakened variants (e.g. "Gravity Fruit: Awakened"), strip the suffix
	-- so base-fruit skills (SourceName="Gravity Fruit") are also unlocked
	local _fruit = State.Build.Active.Fruit
	local _fruitBase = _fruit and _fruit:gsub(": Awakened$", "") or nil
	local _bl    = State.Build.Active.Bloodline
	local _blBase = _bl and _bl:gsub(": Awakened$", "") or nil
	for _, skill in ipairs(PrototypeData.Skills) do
		local _src = skill.SourceType
		local _srcName = skill.SourceName
		if _src == "Basic"
			or (_src == "Style" and State.Build.Active.Style == _srcName)
			or (_src == "Weapon" and State.Build.Active.Weapon == _srcName)
			or (_src == "Fruit" and (_fruit == _srcName or (_fruitBase ~= _fruit and _fruitBase == _srcName)))
		then
			table.insert(results, skill)
		elseif _src == "Haki" then
			local _haki = State.Haki
			if (_srcName == "Observation" and _haki and _haki.ObservationUnlocked)
				or (_srcName == "Armament" and _haki and _haki.ArmamentUnlocked)
				or (_srcName == "Conqueror" and _haki and _haki.ConquerorUnlocked)
			then
				table.insert(results, skill)
			end
		end
	end
	return results
end

function GameHelpers.getSkillData(skillName)
	if not skillName then
		return nil
	end
	for _, skill in ipairs(PrototypeData.Skills) do
		if skill.Name == skillName then
			return skill
		end
	end
	return nil
end

function GameHelpers.getFightThreat(stageData, State)
	if not stageData then
		return "No Target", THEME.MUTED
	end
	local score = 0
	if stageData.Damage >= State.Stats.MaxHP * 0.22 then
		score += 2
	elseif stageData.Damage >= State.Stats.MaxHP * 0.14 then
		score += 1
	end
	if stageData.Speed >= State.Stats.Speed + 20 then
		score += 2
	elseif stageData.Speed >= State.Stats.Speed + 5 then
		score += 1
	end
	if stageData.RecommendedDamage > State.Stats.Damage then
		score += 1
	end
	if stageData.RecommendedHP > State.Stats.MaxHP then
		score += 1
	end
	if score >= 5 then
		return "DEADLY", THEME.RED
	elseif score >= 3 then
		return "HARD", THEME.AMBER
	elseif score >= 1 then
		return "FAIR", THEME.BLUE
	end
	return "EASY", THEME.GREEN
end

function GameHelpers.getSkillSourceColor(skill)
	if not skill then
		return THEME.MUTED
	end
	if skill.SourceType == "Fruit" then
		return THEME.RED
	elseif skill.SourceType == "Style" then
		return THEME.BLUE
	elseif skill.SourceType == "Weapon" then
		return THEME.AMBER
	elseif skill.SourceType == "Haki" then
		return THEME.PURPLE
	end
	return THEME.TEAL
end

function GameHelpers.getArcProg(State, arcName)
	return (State.Story and State.Story.Progress and State.Story.Progress[arcName])
		or {HighestStageCleared = 0, BossCleared = false}
end

function GameHelpers.getStageState(State, arcName, stageId)
	local progress = State.Story and State.Story.Progress and State.Story.Progress[arcName]
	if not progress then return "Locked" end
	local currentArc = State.Story.CurrentArc
	local currentStage = State.Story.CurrentStage
	if arcName ~= currentArc then
		if progress.HighestStageCleared >= stageId then
			return "Cleared"
		end
		return "Locked"
	end
	if progress.HighestStageCleared >= stageId then
		return "Cleared"
	elseif stageId == currentStage then
		return "Current"
	elseif stageId == progress.HighestStageCleared + 1 then
		return "Open"
	else
		return "Locked"
	end
end

-- Training title helper (UIBuilder line ~2911)
function GameHelpers.getTrainingTitle(State)
	local lv = State.Training and State.Training.PhysicalLevel or 1
	if lv >= 100 then return "Grand Master" end
	if lv >= 75 then return "Master" end
	if lv >= 50 then return "Expert" end
	if lv >= 30 then return "Veteran" end
	if lv >= 20 then return "Adept" end
	if lv >= 10 then return "Apprentice" end
	if lv >= 5 then return "Novice" end
	return "Rookie"
end

-- Job unlock helper: mirrors server logic in ActionJobs.lua
-- Jobs use Locked (bool) + UnlockArc (story arc name) to gate access.
function GameHelpers.isJobUnlocked(State, jobData)
	if not jobData then return false end
	if not jobData.Locked then return true end
	-- Locked job: check if the required story arc boss has been cleared
	if jobData.UnlockArc then
		local prog = State.Story and State.Story.Progress and State.Story.Progress[jobData.UnlockArc]
		if prog and prog.BossCleared == true then
			return true
		end
	end
	return false
end

-- Wanted tier helper (UIBuilder line ~1291)
function GameHelpers.getWantedTier(bounty)
	if bounty >= 10000000 then return "Emperor", THEME.RED end
	if bounty >= 1000000 then return "Warlord", THEME.PURPLE end
	if bounty >= 100000 then return "Supernova", THEME.GOLD end
	if bounty >= 10000 then return "Notorious", THEME.AMBER end
	if bounty >= 1000 then return "Wanted", THEME.BLUE end
	return "Unknown", THEME.MUTED
end

-- Rarity from pool helper (UIBuilder line ~1316)
function GameHelpers.getRarityFromPool(pool, name)
	if not pool or not name then return "Common" end
	for _, item in ipairs(pool) do
		if item.Name == name then
			return item.Rarity or "Common"
		end
	end
	return "Common"
end

return GameHelpers