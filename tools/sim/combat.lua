-- Combat simulator: runs the real CombatResolver N times for one build against one stage.
-- Edit CONFIG, then: bash tools/run.sh execute_luau sim/combat.lua Server   (during a playtest: fresh module code)
--                or: bash tools/run.sh execute_luau sim/combat.lua         (Edit: Studio caches modules until restart)
-- Player setup mirrors ActionFight.InitFight.
local CONFIG = {
	arc = 1, stage = 1,                -- arc index (1-18) and stage Id
	build = {Bloodline = "Civilian", Fruit = "None", Style = "Brawler", Weapon = "None"},
	physicalLevel = 1,
	haki = {Armament = 0, Observation = 0, Conqueror = 0},
	upgrades = {},                     -- e.g. {["Combat Manual"] = 10, ["Iron Will"] = 10}
	equipment = {},                    -- e.g. {Hat = "Battered Cap"}
	rebirths = 0,
	skills = {"Jab", "Brace"},         -- equipped skills (up to 6)
	policy = "auto",                   -- "auto" = resolver picks; or a list cycled each turn, e.g. {"Brace","Jab","Jab"}
	runs = 1000,
	maxRounds = 300,
}

local RS, SSS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerScriptService"), game:GetService("ServerStorage")
local PD = require(RS.Data.DataIndex)
local BC = require(SSS.Server.BuildCalculator)
local CR = require(SS.CombatResolver)

local function makeStats()
	local state = PD.CreateState()
	for k, v in pairs(CONFIG.build) do state.Build.Active[k] = v end
	state.Training.PhysicalLevel = CONFIG.physicalLevel
	for k, v in pairs(CONFIG.haki) do state.Haki[k] = v end
	state.Upgrades.T1 = {}
	for name, lvl in pairs(CONFIG.upgrades) do state.Upgrades.T1[name] = lvl end
	for slot, item in pairs(CONFIG.equipment) do state.Equipment.Equipped[slot] = item end
	state.Stats.Rebirths = CONFIG.rebirths
	BC.applyBuildBonuses(state, PD)
	local ps = state.Stats
	ps.HakiArmament, ps.HakiObservation, ps.HakiConqueror = state.Haki.Armament or 0, state.Haki.Observation or 0, state.Haki.Conqueror or 0
	ps.CritBonus, ps.AntiDodgeBonus = ps.CritBonus or 0, ps.AntiDodgeBonus or 0
	ps._ConsecutiveLosses, ps._RebirthCount = 0, CONFIG.rebirths
	ps._ActivePassives = {}
	for _, skillName in ipairs(CONFIG.skills) do
		for _, sd in ipairs(PD.Skills) do
			if sd.Name == skillName and sd.SourceName then
				for _, pool in ipairs({PD.Bloodlines, PD.Fruits, PD.Styles, PD.Weapons}) do
					for _, item in ipairs(pool) do
						if item.Name == sd.SourceName and item.Passive then ps._ActivePassives[item.Passive.Type] = true end
					end
				end
				break
			end
		end
	end
	ps._SkillDMGMult = (state.Skills and state.Skills._DMGMult) or 1.0
	ps._CritDamageMult = ps._CritDamageMult or 1.75
	ps._VitalityShieldPct = ps._VitalityShield or 0
	ps._ConquerorAuraChance = ps._ConquerorAura or 0
	ps._FruitPassiveMult = (state.Build and state.Build._FruitPassiveMult) or 1.0
	return ps
end

local arc = PD.StoryArcs[CONFIG.arc]
local stage
for _, s in ipairs(arc.Stages) do if s.Id == CONFIG.stage then stage = s end end
assert(stage, "no stage " .. CONFIG.stage .. " in arc " .. CONFIG.arc)

local wins, roundsSum, minR, maxR, hpLeftSum, ongoing = 0, 0, math.huge, 0, 0, 0
for _ = 1, CONFIG.runs do
	local enemy = {}
	for k, v in pairs(stage) do enemy[k] = v end
	enemy._ArcIndex = CONFIG.arc
	local session = CR.initSession(makeStats(), CONFIG.skills, enemy, PD.Skills)
	local t = 0
	while session.Status == "Ongoing" and session.Round < CONFIG.maxRounds do
		t += 1
		local pick = nil
		if type(CONFIG.policy) == "table" then pick = CONFIG.policy[(t - 1) % #CONFIG.policy + 1] end
		CR.processTurn(session, pick, PD.Skills)
	end
	if session.Status == "Won" or session.Status == "CutsceneEnd" then
		wins += 1
		hpLeftSum += math.max(0, session.PlayerHP) / session.PlayerMaxHP
	elseif session.Status == "Ongoing" then
		ongoing += 1
	end
	roundsSum += session.Round
	minR, maxR = math.min(minR, session.Round), math.max(maxR, session.Round)
end

local ps = makeStats()
return string.format(
	"%s | %s (arc %d stage %d): HP %d DMG %d SPD %d%s\nyou: DMG %d HP %d SPD %d crit %d%% dodge %d%% def %d%%\n" ..
	"win %.1f%% | rounds avg %.1f (min %d, max %d)%s | HP left on win %.0f%%",
	arc.Arc, stage.Name, CONFIG.arc, CONFIG.stage, stage.HP, stage.Damage, stage.Speed or 0, stage.IsBoss and " BOSS" or "",
	ps.Damage, ps.MaxHP, ps.Speed, ps.CritChance or 0, ps.DodgeChance or 0, ps.Defense or 0,
	wins / CONFIG.runs * 100, roundsSum / CONFIG.runs, minR, maxR,
	ongoing > 0 and string.format(" | %d hit the %d-round cap", ongoing, CONFIG.maxRounds) or "",
	wins > 0 and hpLeftSum / wins * 100 or 0)
