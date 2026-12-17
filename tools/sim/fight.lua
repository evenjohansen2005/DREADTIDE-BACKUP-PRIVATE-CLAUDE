-- The real fight, as the game runs it (phase 3). A fighter is built from a fresh DataIndex.CreateState(), never from a save,
-- set up exactly as ActionFight.InitFight sets it up (lines ~81-118), and resolved by CombatResolver with the resolver's own
-- skill pick (processTurn(session, nil, ...), as in tools/sim/combat.lua and the AUTO button). Plain Luau: no file IO, no
-- @lune modules, so the Studio bundler can inline it (P3.8). Fight randomness is the game's Rng; pass opts.seed to seed it.
--
-- Fight.stages()              the 93 stages in story order: {g, arcIndex, stageId, name, isBoss, role, data}; data is the
--                             StoryArcs table itself and is never written
-- Fight.role(stageData)       "normal" | "boss" | "mechanic" | "special"
-- Fight.newState(spec)        a fresh state with the build, gear, crew, levels, rebirths and shop of spec (docs: the P3 plan,
--                             "Spec"); unknown names error with the category and the name. Its Stats can be stale for skill
--                             synergies (bonuses run before Skills.Equipped is written), so read stats from prepare's ps.
-- Fight.candidates(state)     {[skillName] = true}: one pass over PD.Skills with canUseSkillDef; equals canUseSkill per name
-- Fight.loadout(state)        the skills the resolver's pick actually uses, best first, at most UnlockedSlots
-- Fight.prepare(state, g)     InitFight's setup of state.Stats for stage g -> Fighter
-- Fight.run(fighter, opts)    one fight -> {status, won, rounds, hpLeftFrac}; status Won | Lost | CutsceneEnd | Capped
--                             opts = {seed, damageMult = 1, enemyScale = 1, jitter = {hp, damage}, stage, maxRounds = 200}
-- Fight.batch(spec, g, seeds, opts) -> {n, wins, capped, roundsWinSum, roundsLossSum, hpLeftWinSum, skills}
--                             opts = {damageMult, enemyScale, stage, maxRounds, dither = 0, ditherBase = 7000000}
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local PD = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local Rng = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Rng"))
local BC = require(game:GetService("ServerScriptService"):WaitForChild("Server"):WaitForChild("BuildCalculator"))
local CR = require(game:GetService("ServerStorage"):WaitForChild("CombatResolver"))

local Fight = {}

-- the definition the resolver uses for a skill name: the first one in PD.Skills (Utils.deepFind)
local FIRST_DEF = {}
for _, sd in ipairs(PD.Skills) do
	if FIRST_DEF[sd.Name] == nil then FIRST_DEF[sd.Name] = sd end
end

local function find(pool, name)
	for _, item in ipairs(pool) do
		if item.Name == name then return item end
	end
	return nil
end

-- ── stages and roles ─────────────────────────────────────────────────────────────────────────────────────────────────────

-- fields that make a boss a "mechanic" boss
local MECHANIC_FIELDS = {"Phases", "RegenPct", "RegenFlat", "ExecutionTimer", "GasField", "BirdCage", "LogiaResistance",
	"ShadowStealPenalty", "EnergySteriods", "DyingBlaze", "ScalingAntiDodge", "PlayerMissChance"}

function Fight.role(stage)
	if stage.NoWinRounds ~= nil then return "special" end
	if not stage.IsBoss then return "normal" end
	for _, field in ipairs(MECHANIC_FIELDS) do
		if stage[field] ~= nil then return "mechanic" end
	end
	return "boss"
end

local stageList
function Fight.stages()
	if not stageList then
		stageList = {}
		for arcIndex, arc in ipairs(PD.StoryArcs) do
			for _, s in ipairs(arc.Stages) do
				table.insert(stageList, {g = #stageList + 1, arcIndex = arcIndex, stageId = s.Id, name = s.Name,
					isBoss = s.IsBoss == true, role = Fight.role(s), data = s})
			end
		end
	end
	return stageList
end

-- ── the loadout ──────────────────────────────────────────────────────────────────────────────────────────────────────────

function Fight.candidates(state)
	local set = {Punch = true} -- always usable
	for _, sd in ipairs(PD.Skills) do
		if BC.canUseSkillDef(state, sd) then set[sd.Name] = true end
	end
	return set
end

-- The resolver fires the highest-DamagePercent ready skill, so it never uses a second 0-cooldown skill, a 0-damage utility
-- skill or a _MultiHit skill (DamagePercent 0). Equip the best 0-cooldown skill first (the filler), then the other
-- cooldown skills by damage.
function Fight.loadout(state)
	local list = {}
	for name in pairs(Fight.candidates(state)) do
		local sd = FIRST_DEF[name]
		table.insert(list, {name = name, pct = sd.DamagePercent or 0, cooldown = sd.Cooldown or 0})
	end
	table.sort(list, function(a, b)
		if a.pct ~= b.pct then return a.pct > b.pct end
		return a.name < b.name
	end)
	local slots, picked = state.Skills.UnlockedSlots or 3, {}
	for _, c in ipairs(list) do
		if c.cooldown == 0 then
			table.insert(picked, c.name)
			c.filler = true
			break
		end
	end
	for _, c in ipairs(list) do
		if #picked >= slots then break end
		if not c.filler and c.pct > 0 and c.cooldown > 0 then table.insert(picked, c.name) end
	end
	return picked
end

-- ── the state builder ────────────────────────────────────────────────────────────────────────────────────────────────────

local BUILD_POOLS = {Bloodline = PD.Bloodlines, Fruit = PD.Fruits, Style = PD.Styles, Weapon = PD.Weapons}

local function unknown(category, name)
	error(string.format("Fight.newState: unknown %s '%s'", category, tostring(name)), 0)
end

function Fight.newState(spec)
	spec = spec or {}
	local state = PD.CreateState()
	for category, name in pairs(spec.build or {}) do
		local pool = BUILD_POOLS[category] or unknown("build category", category)
		local empty = name == "None" and (category == "Fruit" or category == "Weapon")
		if not empty and not find(pool, name) then unknown(category, name) end
		state.Build.Active[category] = name
	end
	for slot, name in pairs(spec.gear or {}) do
		local item = find(PD.Equipment, name) or unknown("Equipment", name)
		if item.Slot ~= slot then error(string.format("Fight.newState: Equipment '%s' is a %s item, not %s", name, item.Slot, tostring(slot)), 0) end
		state.Equipment.Equipped[slot] = name
	end
	local crew = spec.crew or {}
	if #crew > 4 then error("Fight.newState: more than 4 Crew", 0) end
	for i, name in ipairs(crew) do
		if not find(PD.Crew, name) then unknown("Crew", name) end
		for j = 1, i - 1 do
			if crew[j] == name then error(string.format("Fight.newState: Crew '%s' listed twice", name), 0) end
		end
		state.Crew.Equipped[i] = name
	end
	state.Crew.UnlockedSlots = math.max(state.Crew.UnlockedSlots, #crew)
	state.Training.PhysicalLevel = spec.physical or 1
	for name, level in pairs(spec.haki or {}) do
		if state.Haki[name .. "Unlocked"] == nil then unknown("Haki", name) end
		state.Haki[name] = level
		if level > 0 then state.Haki[name .. "Unlocked"] = true end
	end
	for name, level in pairs(spec.upgrades or {}) do
		BC.setUpgradeLevel(state, find(PD.Upgrades, name) or unknown("Upgrade", name), level)
	end
	state.Stats.Rebirths = spec.rebirths or 0
	state.ParadiseRebirth = spec.paradise or false
	for name, value in pairs(spec.shop or {}) do
		if state.RebirthShop[name] == nil then unknown("RebirthShop", name) end
		state.RebirthShop[name] = value
	end
	for _, name in ipairs(spec.skills or {}) do
		if not FIRST_DEF[name] then unknown("Skill", name) end
	end
	BC.applyBuildBonuses(state, PD) -- sets UnlockedSlots, which the loadout needs
	state.Skills.Equipped = if spec.skills then table.clone(spec.skills) else Fight.loadout(state)
	return state
end

-- ── prepare, run, batch ──────────────────────────────────────────────────────────────────────────────────────────────────

-- ActionFight.InitFight lines ~81-118: bonuses, the usable equipped skills, then the stats the resolver reads.
function Fight.prepare(state, g)
	local stage = Fight.stages()[g] or error("Fight.prepare: no stage g = " .. tostring(g), 0)
	BC.applyBuildBonuses(state, PD)
	local skills = {}
	for i = 1, (state.Skills.UnlockedSlots or 3) do
		local sn = state.Skills.Equipped[i]
		if sn and BC.canUseSkill(state, sn, PD) then table.insert(skills, sn) end
	end
	if #skills == 0 then error("Fight.prepare: no usable skill equipped", 0) end
	local ps = state.Stats
	ps.HakiArmament    = (state.Haki and state.Haki.Armament)    or 0
	ps.HakiObservation = (state.Haki and state.Haki.Observation) or 0
	ps.HakiConqueror   = (state.Haki and state.Haki.Conqueror)   or 0
	ps.CritBonus       = state.Stats.CritBonus      or 0
	ps.AntiDodgeBonus  = state.Stats.AntiDodgeBonus or 0
	ps.Speed           = state.Stats.Speed           or 10
	local lossKey = PD.StoryArcs[stage.arcIndex].Arc .. ":" .. tostring(stage.stageId)
	local lossCount = (state.Story and state.Story.ConsecutiveLosses and state.Story.ConsecutiveLosses[lossKey]) or 0
	ps._ConsecutiveLosses = lossCount
	ps._ActivePassives = BC.getActivePassives(state, PD)
	ps._RebirthCount = (state.Stats and state.Stats.Rebirths) or 0
	ps._SkillDMGMult = (state.Skills and state.Skills._DMGMult) or 1.0
	ps._CritDamageMult = (state.Stats and state.Stats._CritDamageMult) or 1.75
	ps._VitalityShieldPct = (state.Stats and state.Stats._VitalityShield) or 0
	ps._ConquerorAuraChance = (state.Stats and state.Stats._ConquerorAura) or 0
	ps._FruitPassiveMult = (state.Build and state.Build._FruitPassiveMult) or 1.0
	ps._VeteranInstinct = (state.RebirthShop and state.RebirthShop.VeteranInstinct) or false
	local skillDefs = {}
	for i, name in ipairs(skills) do skillDefs[i] = FIRST_DEF[name] end
	return {state = state, ps = ps, skills = skills, skillDefs = skillDefs, stage = stage, g = stage.g,
		arcIndex = stage.arcIndex, stageId = stage.stageId, role = stage.role, lossCount = lossCount}
end

-- The resolver writes into the enemy table it is given (loss cut, phase boosts, enrage), so every fight gets its own copy.
function Fight.run(fighter, opts)
	opts = opts or {}
	local ps = table.clone(fighter.ps)
	ps.Damage = ps.Damage * (opts.damageMult or 1)
	local f, jitter = opts.enemyScale or 1, opts.jitter
	local enemy = table.clone(opts.stage or fighter.stage.data)
	enemy.HP = enemy.HP * f * (jitter and jitter.hp or 1)
	enemy.Damage = enemy.Damage * f * (jitter and jitter.damage or 1)
	enemy._ArcIndex = fighter.arcIndex
	if opts.seed then Rng.seed(opts.seed) end
	local session = CR.initSession(ps, fighter.skills, enemy, PD.Skills)
	local maxRounds = opts.maxRounds or 200
	while session.Status == "Ongoing" and session.Round < maxRounds do
		CR.processTurn(session, nil, PD.Skills)
	end
	local status = if session.Status == "Ongoing" then "Capped" else session.Status
	return {status = status, won = status == "Won" or status == "CutsceneEnd", rounds = session.Round,
		hpLeftFrac = math.max(0, session.PlayerHP) / session.PlayerMaxHP}
end

-- A capped fight is a loss: it adds to roundsLossSum (at the cap) and is also counted in `capped`.
function Fight.batch(spec, g, seeds, opts)
	opts = opts or {}
	local skills = spec.skills or Fight.loadout(Fight.newState(spec))
	local fightSpec = table.clone(spec)
	fightSpec.skills = skills
	local dither, ditherBase = opts.dither or 0, opts.ditherBase or 7000000
	local runOpts = {damageMult = opts.damageMult, enemyScale = opts.enemyScale, stage = opts.stage, maxRounds = opts.maxRounds}
	local res = {n = 0, wins = 0, capped = 0, roundsWinSum = 0, roundsLossSum = 0, hpLeftWinSum = 0, skills = skills}
	for k, seed in ipairs(seeds) do
		runOpts.seed = seed
		if dither > 0 then
			local rng = Random.new(ditherBase + k)
			local d1 = dither * (2 * rng:NextNumber() - 1)
			local d2 = dither * (2 * rng:NextNumber() - 1)
			runOpts.jitter = {hp = math.exp(d1), damage = math.exp(d2)}
		end
		local r = Fight.run(Fight.prepare(Fight.newState(fightSpec), g), runOpts)
		res.n += 1
		if r.status == "Capped" then res.capped += 1 end
		if r.won then
			res.wins += 1
			res.roundsWinSum += r.rounds
			res.hpLeftWinSum += r.hpLeftFrac
		else
			res.roundsLossSum += r.rounds
		end
	end
	return res
end

return Fight
