-- The stand-in fight model (phase 3). P3.2: the power features, each computed with the code's own formula (CombatResolver
-- line numbers are approximate). Plain Luau: no file IO, no @lune modules, so the Studio bundler can inline it (P3.8).
-- Nothing is written into the fighter or the stage, but features is not pure: unless opts.closedForm, it runs dummy fights
-- that reseed the game's Rng, and it fills a module cache (bounded by CACHE_MAX). Interface rule: call Rng.seed after
-- features and before any fight you mean to reproduce (Fight.run with opts.seed does).
--
-- FightModel.rotation(skillDefs, cdr, horizon = 20) -> R, picked, Rm
--     R = the mean turn damage % / 100 of the resolver's own pick over `horizon` turns; picked = {[name] = turns}, with every
--     equipped skill present (0 when it never fires) and "Punch" counted when nothing is ready; Rm = the part of R from
--     _MultiHit turns, whose path (~725-747) skips the single-hit bonuses
-- FightModel.features(fighter, stage?, opts?) -> Feat = {x, lnK, lnS, opener, edps, ehp, hpE, dpsE, regen, hazard, heal,
--     barrier, enemyActs, R, picked, statusMult, incomingMult}; stage defaults to fighter.stage.data;
--     opts = {enemyScale = f, damageMult = m, closedForm = false, precision = "scan"}; precision "scan" (ratio SE <= 3%)
--     for rung scans and relative comparisons, "cell" (SE <= 1%) for every fit and holdout cell actually evaluated
-- P3.3, the fit (the plan's "Rung ladder" and "Model" definitions):
-- FightModel.rungSpec(r, parts) -> Spec; FIT_SUPPORT; jitterSpec(spec, rng | factors) -> spec, factors;
--     rebirthHybridSpec(r, delta, parts) -> Spec; sampleBuilds(genSeed, count) -> {{build, gear, crew, stratum}} (STRATA)
-- FightModel.BIN_HI; selectCells(xByRung, hi) -> {{r, bin}}; designCells(role, builds) -> {{g, b, r, bin, feat, items}}
-- FightModel.fitLogistic(rows, lambda = 0.01) -> {a = {[g]}, coef = {x, lnK, opener}, se, droppedColumns, constants = {[col] =
--     the value of each dropped column}, iterations, converged}
-- FightModel.fitTurns(rows) -> {slope, intercept = {[g]}, meanIntercept}
-- P3.4, validation and the phase-4 interface (the plan's "Holdout metrics", "Bounds" and "Model and prediction"):
-- FightModel.BOUNDS; pickRung(pByRung, t) -> r; holdoutMetrics(cells, fitCoverage) -> {flaggedStages, flaggedItems, roles}
-- FightModel.SOURCE_FILES; sourceHash(texts) -> 8 hex digits; fromJson(tbl, currentHash) -> Model
-- FightModel.predictPrepared(model, fighter) -> Pred; predict(model, state, g) -> Pred. Both reseed the global Rng (features
--     run dummy fights): draw a phase-4 outcome from the player's own Random, never from the global Rng after them.
--
-- Two layers (P3.2 fix round 1 ruling):
--   1. Closed forms (edps, ehp, dpsE, regen, hazard, heal, barrier): the code's own formulas, the documented decomposition.
--   2. statusMult and incomingMult, measured with the resolver itself on a dummy fight (FightModel.MEASURE): realized player
--      damage per round / edps, and realized net player HP loss per round / the closed-form enemy damage that lands. x, lnK
--      and lnS use edps·statusMult and incoming·incomingMult. opts.closedForm = true sets both to 1 (the decomposition alone).
--   The measurement reseeds the game's Rng (from 9,000,000), so seed every fight after calling features (Fight.run does).
--
-- Passives in the closed forms: SunGodPassive, PhoenixRegen, SolarVitality, OceanShield, DesertDrain (sustain),
-- ConquerorPresence (enemyActs), AbsoluteHeat (regen), LightningSpeed (opener), PerfectCut, RocksEraPower, MagmaSuperiority,
-- ThunderCycle (edps), RocksEraPower, SandArmor, Unyielding (ehp); the Observation Lv 15+ counter is in edps.
-- Measured by the two multipliers, not in the closed forms: ConditionBonus, every status the build's own skills apply (Tempo,
--   Focused, Guarded, Exposed, Break, Slow, Weakened, DoTs, Stun, skill Barrier/Regeneration/Reflect/heals/self-damage), Last
--   Stand and the Haki-skill overrides, AncientClarity, BleedResonance, CelestialAuthority, FrozenTouch,
--   ImpactEcho, PredatorStrike, ShadowGrowth, TremorAura, UndyingFlame, VeteranInstinct, Conqueror's opening stun (Lv 10+)
--   and round aura (Lv 15+), Observation's stun resist (Lv 20), the dodge-streak penalty, the enemy's move Effect and
--   WeakenedChance, ShadowStealPenalty, the ThunderCycle placement of forced crits, integer and 1-damage floors.
-- Still in neither (the per-stage intercepts and the holdout's stage and item flags carry them):
--   - HP thresholds: the dummy enemy never drops below half, and the player is held at half its HP (see MEASURE);
--     so SurvivorInstinct and Sun God's 1-HP save never fire;
--   - round-dependent boss mechanics: the 30%-HP enrage, round escalation, the round-20 enrage, Phases, EnergySteriods,
--     DyingBlaze, and the low-HP move pick;
--   - move fields MultiHit, DefensePenetration and HPRestore (phase patterns only today);
--   - NoWinRounds;
--   - enemy AntiDodge and ScalingAntiDodge, which the resolver never reads (defect notes 1 and 11).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local GC = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local PD = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local Rng = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Rng"))
local CR = require(game:GetService("ServerStorage"):WaitForChild("CombatResolver"))
local BC = require(game:GetService("ServerScriptService"):WaitForChild("Server"):WaitForChild("BuildCalculator"))
local Fight = require("../.././fight")

local FightModel = {}

-- The status measurement: fights of `rounds` rounds, fight k seeded with Rng.seed(seedBase + k) (the plan's seed table),
-- run in blocks of `block` from `minSeeds` until the standard error of both ratios is at most the tier's `targetSE`, or
-- `maxSeeds`. Every input shares this seed family on purpose (common random numbers): most of the noise is then common to
-- the builds at a stage, which the per-stage intercepts absorb and relative comparisons cancel. Per-input seed blocks (fix
-- round 4 probe, hashed starts) removed the shared early-stop offset but tripled the build-to-build |dx| noise at p90.
-- The seed sequence is fixed, so the stopping point and the result are a pure function of the inputs. The enemy is a copy
-- of the stage with HP = dummyHP and the fields in STRIP removed. The player keeps its real stats and MaxHP and is set to
-- `hold` x its session max HP before every round, so it never dies.
-- shortcut: the player is held at half its HP, not 1e12 as ruled, because skill Barrier/HealPercent/Regeneration/self-damage
-- scale with ps.MaxHP and heals cap at it (~143-152, ~478, ~601), which would wreck a 1e12 pool; conditions on the player's
-- HP (selfAbove70, selfBelow30/40, Last Stand, the enemy's low-HP pick) are therefore read at 50%, and a round that takes more
-- than half the HP is cut off at 0, which undercounts incoming only for builds that die within about 2 rounds. Upgrade when
-- the holdout flags such short fights.
-- shortcut: HP-threshold conditions (targetBelowHalf, targetBelow40) never fire against the dummy, so PredatorStrike (enemy
-- above 70%) is always on. Upgrade when the holdout flags finisher items.
-- targetSE per precision tier (fix round 4 ruling): "scan" 0.03 for rung scans and relative comparisons (at 0.01 every
-- call would cost about 150 ms, 2.4 h for P3.3), "cell" 0.01 for the fit and holdout cells actually evaluated
-- seedBase: one shared seed family for every input, unhashed (fix round 4 ruling): the noise common to the builds at a stage
-- is absorbed by the per-stage intercepts, at the cost of a shared -0.46% incomingMult offset; hashed blocks tripled the
-- build-to-build |dx| p90 (0.008 -> 0.028)
FightModel.MEASURE = {seedBase = 9000000, minSeeds = 16, block = 8, maxSeeds = 256, targetSE = {scan = 0.03, cell = 0.01},
	rounds = 20, dummyHP = 1e12, hold = 0.5}
-- the cache is cleared when it would pass this many entries (each clear is counted in cacheStats)
FightModel.CACHE_MAX = 20000
-- every playerStats field CombatResolver reads (a test greps the resolver for playerStats.<field> against this list); the
-- measured player is built from these alone, so two fighters that differ elsewhere (Beli, Bounty, Arc, ...) share an entry
FightModel.KEY_FIELDS = {"AntiDodge", "AntiDodgeBonus", "CombatRegenPct", "CooldownReduction", "CritBonus", "CritChance",
	"Damage", "Defense", "DodgeChance", "HakiArmament", "HakiConqueror", "HakiObservation", "MaxHP", "Speed", "_ActivePassives",
	"_ConquerorAuraChance", "_ConsecutiveLosses", "_CritDamageMult", "_FruitPassiveMult", "_RebirthCount", "_SkillDMGMult",
	"_VeteranInstinct", "_VitalityShieldPct"}

-- dummy enemy fields removed: in the closed forms (regen, hazards), round-dependent (IsBoss gates the boss escalation and
-- enrages, EnergySteriods) or not a fight (NoWinRounds)
local STRIP = {"RegenPct", "RegenFlat", "ExecutionTimer", "GasField", "BirdCage", "EnergySteriods", "NoWinRounds", "IsBoss"}
-- dummy player passives removed: their effect is in the closed-form heal and barrier
local CLOSED_SUSTAIN = {SunGodPassive = true, PhoenixRegen = true, SolarVitality = true, DesertDrain = true, OceanShield = true}
-- The cache key (exact on the measurement's inputs, fix rounds 2 and 4): the precision tier, the measured player (the
-- KEY_FIELDS of the prepared ps, Damage x m and the loss count included, closed-form sustain removed), the skill names in
-- order, the whole dummy enemy (the stage's content at Damage x f, which covers the stage id and any override stage),
-- MEASURE and the two closed forms the SE is scaled by. The ratios depend on levels through the enemy's on-hit effects, the
-- caps and the HP state (the fix-round-2 probe: spreads up to 23.5% and 230% across levels of one build), so no coarser key.

-- a deterministic text for a value (tables with sorted keys)
local function ser(v)
	if type(v) == "number" then return string.format("%.17g", v) end
	if type(v) ~= "table" then return tostring(v) end
	local keys = {}
	for k in pairs(v) do table.insert(keys, k) end
	table.sort(keys, function(a, b) return tostring(a) < tostring(b) end)
	local parts = {}
	for _, k in ipairs(keys) do table.insert(parts, tostring(k) .. "=" .. ser(v[k])) end
	return "{" .. table.concat(parts, ",") .. "}"
end

local measured, entries = {}, 0 -- key -> {dealt, lost}: realized player damage and net HP loss per round
local stats = {hits = 0, misses = 0, seeds = 0, clears = 0}
-- cache hits, misses, the dummy fights the misses ran, and the times the cache was cleared at CACHE_MAX
function FightModel.cacheStats() return stats.hits, stats.misses, stats.seeds, stats.clears end

-- realized damage dealt and net HP lost per round on the dummy fight (cached by its full input); edps and landing are the
-- closed forms the two ratios divide by
local function realized(names, ps, enemy, edps, landing, precision)
	local M = FightModel.MEASURE
	local targetSE = M.targetSE[precision]
	if not targetSE then error("FightModel.features: unknown precision " .. tostring(precision), 3) end
	local dummyPs = {}
	for _, field in ipairs(FightModel.KEY_FIELDS) do dummyPs[field] = ps[field] end
	dummyPs.CombatRegenPct, dummyPs._VitalityShieldPct, dummyPs._ActivePassives = 0, 0, {}
	for name in pairs(ps._ActivePassives or {}) do
		if not CLOSED_SUSTAIN[name] then dummyPs._ActivePassives[name] = true end
	end
	local key = precision .. ser(names) .. ser(dummyPs) .. ser(enemy) .. ser(M) .. ser(edps) .. ser(landing)
	local hit = measured[key]
	if hit then
		stats.hits += 1
		return hit[1], hit[2]
	end
	stats.misses += 1
	local nPattern = #(enemy.Pattern or {})
	local d, d2, l, l2, k = 0, 0, 0, 0, 0
	-- the standard error of a per-fight mean, relative to its closed form (0 when there is none to compare with)
	local function se(s, s2, scale)
		if scale <= 0 then return 0 end
		return math.sqrt(math.max(0, s2 / k - (s / k) ^ 2) / (k - 1)) / scale
	end
	repeat
		for _ = 1, M.block do
			k += 1
			Rng.seed(M.seedBase + k)
			local session = CR.initSession(table.clone(dummyPs), names, table.clone(enemy), PD.Skills)
			-- fights start at different pattern moves, so a cycle that does not divide `rounds` averages out over the seeds
			if nPattern > 0 then session.PatternIndex = (k - 1) % nPattern + 1 end
			local held = M.hold * session.PlayerMaxHP
			local dealt, lost = 0, 0
			for _ = 1, M.rounds do
				session.PlayerHP = held
				local before = session.EnemyHP
				CR.processTurn(session, nil, PD.Skills)
				dealt += before - session.EnemyHP
				lost += held - session.PlayerHP
				session.Status = "Ongoing"
			end
			dealt, lost = dealt / M.rounds, lost / M.rounds
			d, d2, l, l2 = d + dealt, d2 + dealt * dealt, l + lost, l2 + lost * lost
		end
	until k >= M.maxSeeds or (k >= M.minSeeds and se(d, d2, edps) <= targetSE and se(l, l2, landing) <= targetSE)
	stats.seeds += k
	if entries >= FightModel.CACHE_MAX then
		measured, entries = {}, 0
		stats.clears += 1
	end
	measured[key], entries = {d / k, l / k}, entries + 1
	return d / k, l / k
end

-- the damage % of one turn with skill sd (~616-635), and whether it takes the multi-hit path
local function turnPct(sd)
	for _, e in ipairs(sd.Effects or {}) do
		if e.Type == "_MultiHit" then return e.Hits * e.DamagePerHit, true end
	end
	if sd.DamagePercent <= 0 then return 0, false end -- ~630: a 0% skill without _MultiHit deals nothing
	for _, e in ipairs(sd.Effects or {}) do
		if e.Type == "_ScalingFinisher" then return e.BasePct, false end
	end
	return sd.DamagePercent, false
end

-- processTurn's order (~407-410, ~541-556): tick cooldowns by 1 + CDR, fire the ready skill with the highest DamagePercent
-- (the first in equipped order on ties; 0% skills count as 0 against bestEff = -1), else Punch, then set its cooldown.
-- shortcut: conditions and statuses are ignored, so a ConditionBonus skill counts at its base % and a _ScalingFinisher at
-- BasePct; upgrade when the holdout flags the items whose skills carry them.
function FightModel.rotation(skillDefs, cdr, horizon)
	horizon = horizon or 20
	local tick, cooldowns, picked, sum, multiSum = 1 + (cdr or 0), {}, {}, 0, 0
	for _, sd in ipairs(skillDefs) do
		cooldowns[sd.Name], picked[sd.Name] = 0, 0
	end
	for _ = 1, horizon do
		for name, cd in pairs(cooldowns) do
			if cd > 0 then cooldowns[name] = math.max(0, cd - tick) end
		end
		local best, bestEff = nil, -1
		for _, sd in ipairs(skillDefs) do
			if cooldowns[sd.Name] <= 0 and sd.DamagePercent > bestEff then best, bestEff = sd, sd.DamagePercent end
		end
		if best then
			cooldowns[best.Name] = best.Cooldown or 0
			picked[best.Name] += 1
			local pct, multi = turnPct(best)
			sum += pct
			if multi then multiSum += pct end
		else
			picked.Punch = (picked.Punch or 0) + 1
			sum += 100
		end
	end
	return sum / (100 * horizon), picked, multiSum / (100 * horizon)
end

local function has(ps, passive) return if (ps._ActivePassives or {})[passive] then 1 else 0 end

function FightModel.features(fighter, stage, opts)
	stage, opts = stage or fighter.stage.data, opts or {}
	local ps = fighter.ps
	local f, m = opts.enemyScale or 1, opts.damageMult or 1
	local maxHP, fpm = ps.MaxHP or 0, ps._FruitPassiveMult or 1
	local R, picked, Rm = FightModel.rotation(fighter.skillDefs, math.floor(ps.CooldownReduction or 0))

	-- the player's damage per turn; PerfectCut works on both hit paths, RocksEraPower, MagmaSuperiority and ThunderCycle on
	-- single hits only (the multi-hit path, ~725-747, skips them)
	local S = if (ps._SkillDMGMult or 1) > 1 then ps._SkillDMGMult else 1 -- ~637
	local c = math.min(GC.CRIT_CAP, ((ps.CritChance or 0) + (ps.CritBonus or 0)) / 100) -- ~662
	local critMult = (ps._CritDamageMult or GC.CRIT_MULT) + 0.5 * has(ps, "PerfectCut") -- ~740, ~756
	local C = 1 + c * (critMult - 1)
	-- Ruling: ThunderCycle forces every 4th single hit to crit (~751-754); its mean is a crit chance of c + (1 - c) / 4,
	-- whichever skill lands the 4th hit
	local cSingle = if has(ps, "ThunderCycle") == 1 then c + (1 - c) / 4 else c
	local CSingle = 1 + cSingle * (critMult - 1)
	local rocks = 1 + 0.03 * (ps._RebirthCount or 0) * has(ps, "RocksEraPower") -- ~348-354 (HP), ~649 (DMG)
	local a = ps.HakiArmament or 0 -- ~667-673
	local A = if a > 0 then (1.05 + 0.05 * math.floor(a / 5)) * (if a >= 5 then 1 + 0.5 * math.min(0.10 * math.floor(a / 5), 0.25) else 1) else 1
	local q = ps.HakiConqueror or 0 -- ~367-369
	local DD = if q > 0 then math.min(0.05 + 0.05 * math.floor(q / 5), 0.30) else 0
	local d = stage.Defense or 0 -- ~660
	local DR = math.min(GC.DEFENSE_CAP, d / (d + 100))
	local dSingle = d * (if has(ps, "MagmaSuperiority") == 1 then math.max(0.10, 1 - 0.15 * fpm) else 1) -- ~655-659
	local DRSingle = math.min(GC.DEFENSE_CAP, dSingle / (dSingle + 100))
	local L = if a >= 15 then 0 else stage.LogiaResistance or 0 -- ~699-702
	local miss = stage.PlayerMissChance or 0 -- ~558
	local perPct = (ps.Damage or 0) * m * S * A * (1 + DD) * (1 - L) * (1 - miss)
	local edpsSingle = perPct * (R - Rm) * CSingle * rocks * (1 - DRSingle)
	local edpsHits = edpsSingle + perPct * Rm * C * (1 - DR)

	-- the player's effective HP: linear defense (~819, defect note 2) with SandArmor's +8 (~818), Unyielding's x0.95 on enemy
	-- hits (~814), the dodge chain as coded (~825-840), and RocksEraPower's raised max HP (~348-354), which crew regen cuts
	-- back to the base MaxHP from round 1 (~458-461 caps at playerStats.MaxHP)
	local sessionMaxHP = maxHP * rocks
	local poolHP = if (ps.CombatRegenPct or 0) > 0 then maxHP else sessionMaxHP
	local playerDef = (ps.Defense or 0) + 8 * has(ps, "SandArmor")
	local defPct = math.min(GC.DEFENSE_CAP, math.max(0, playerDef / 100))
	local unyielding = 1 - 0.05 * has(ps, "Unyielding")
	local d0 = math.min(GC.DODGE_CAP, (ps.DodgeChance or 0) / 100)
	local adb = math.min((ps.AntiDodgeBonus or 0) / 100, 0.30)
	local net = math.max(0, math.min(GC.DODGE_CAP, d0 - math.max(0, (ps.AntiDodge or 0) / 100 - adb))) -- the player's own AntiDodge (defect note 1)
	local sE, sP = stage.Speed or 10, ps.Speed or 10
	if sE > sP then net = math.max(0, net - math.min(0.005 * (sE - sP), 0.15)) end
	local total = math.min(GC.DODGE_CAP, net + math.min(0.02 * (ps.HakiObservation or 0), 0.40))
	local pattern = stage.Pattern or {}
	local noDodge, multSum = 0, 0
	for _, move in ipairs(pattern) do
		if move.NoDodge then noDodge += 1 end
		multSum += move.DamageMult or 1
	end
	local n = #pattern
	local dodgeEff = total * (1 - (if n > 0 then noDodge / n else 0))
	local taken = (1 - dodgeEff) * (1 - defPct) * unyielding -- the share of an enemy hit that lands
	local ehp = poolHP / taken

	-- the enemy: the consecutive-loss cut (~357), the turns it acts (~436-447), its pattern's mean move (~794-802)
	local lossCount = fighter.lossCount or 0
	local red = if lossCount >= 5 then math.min(0.05 * math.floor(lossCount / 5), 0.15) else 0
	local hpE = stage.HP * f * (1 - red)
	local enemyActs = (1 - (ps._ConquerorAuraChance or 0)) * (1 - 0.15 * has(ps, "ConquerorPresence"))
	local meanMult = if n > 0 then pattern[1].DamageMult or 1 else 1
	local dpsE = stage.Damage * f * (1 - red) * meanMult * enemyActs

	-- the Observation Lv 15+ counter (~848-853): floor(Damage x 1.3, or 1.5 at Lv 20) on every dodge of a hit the enemy
	-- throws, outside DR, Logia, Armament, DD and crit
	local obs = ps.HakiObservation or 0
	local counter = (ps.Damage or 0) * m * (if obs >= 20 then 1.5 elseif obs >= 15 then 1.3 else 0) * dodgeEff * enemyActs
	local edps = edpsHits + counter

	-- regen (~491) and hazards (~483, ~1006, ~1015), from the stage's top-level fields; hazards ignore dodge and defense, and
	-- the gas and the cage take a share of the session's (RocksEraPower-raised) max HP
	-- AbsoluteHeat halves the regen of a Burning enemy (~492)
	-- shortcut: Burn is taken as up every round (the only carrier, Magma Fist, has 3 Burn skills; a late Magma Fist build's
	-- dummy uptime is 95%); upgrade by measuring the dummy's Burn uptime if a Burn-free AbsoluteHeat build matters
	local regen = ((stage.RegenPct or 0) * hpE + (stage.RegenFlat or 0)) * (1 - 0.5 * has(ps, "AbsoluteHeat"))
	local gas, cage = stage.GasField, stage.BirdCage
	local hazard = (stage.ExecutionTimer or 0) + (gas and gas.DmgPctPerRound or 0) * sessionMaxHP
		+ (if cage then (cage.DmgPct or 0.05) * sessionMaxHP / (cage.EveryNTurns or 5) else 0)

	-- the player's sustain: crew regen on the base MaxHP (~458-462), passive heals on the session's max HP (~416-428), the
	-- starting barrier on the base MaxHP (~323-337, before RocksEraPower raises it)
	-- Ruling: DesertDrain heals 10%·fpm of each single hit dealt (~765-769), so its mean is 10%·fpm of edpsSingle; the HP cap
	-- is ignored, as for every heal
	local heal = maxHP * (ps.CombatRegenPct or 0) + 0.10 * fpm * edpsSingle * has(ps, "DesertDrain")
		+ sessionMaxHP * (0.03 * fpm * has(ps, "SunGodPassive") + 0.05 * fpm * has(ps, "PhoenixRegen") + 0.02 * has(ps, "SolarVitality"))
	local barrier = maxHP * ((ps._VitalityShieldPct or 0) + 0.10 * has(ps, "OceanShield"))

	-- the measured layer: the dummy fight's realized damage and net HP loss per round over their closed forms. A fighter
	-- without MaxHP or Damage cannot fight, so it keeps the closed forms.
	local statusMult, incomingMult = 1, 1
	if not opts.closedForm and maxHP > 0 and (ps.Damage or 0) > 0 then
		local dummyPs = table.clone(ps)
		dummyPs.Damage, dummyPs._ConsecutiveLosses = ps.Damage * m, lossCount
		local dummy = table.clone(stage)
		for _, field in ipairs(STRIP) do dummy[field] = nil end
		dummy.HP, dummy.Damage, dummy.Name = FightModel.MEASURE.dummyHP, stage.Damage * f, stage.Name or "Dummy" -- the log needs a Name
		-- shortcut: a stage without a pattern rolls Damage x U(0.8, 1.2) (~794); the dummy hits for Damage x 1 instead, the same
		-- mean without the noise, so integer floors differ by under 1 per hit. Upgrade if the floors ever matter.
		if not dummy.Pattern or #dummy.Pattern == 0 then dummy.Pattern = {{Name = "Attack", DamageMult = 1}} end
		local names = {}
		for i, sd in ipairs(fighter.skillDefs) do names[i] = sd.Name end
		local dealt, lost = realized(names, dummyPs, dummy, edps, dpsE * taken, opts.precision or "scan")
		-- a build that deals nothing to the dummy (the starting kit at g69) would give K = inf; floor it like incomingMult
		if edps > 0 then statusMult = math.max(dealt / edps, 0.01) end
		-- a build that heals more than it takes nets a negative loss; floor it like incoming′, at 1% of the closed form
		if dpsE * taken > 0 then incomingMult = math.max(lost / (dpsE * taken), 0.01) end
	end

	-- turns to kill each way; regen >= edps and heal >= incoming count as 100x longer fights
	local edpsEff = edps * statusMult
	local K = hpE / math.max(edpsEff - regen, 0.01 * edpsEff)
	local incoming = dpsE * taken * incomingMult + hazard
	local incomingNet = math.max(incoming - heal, 0.01 * incoming)
	local Sv = (poolHP + barrier) / incomingNet
	local lnK, lnS = math.log(K), math.log(Sv)
	local opener = if (ps.Speed or 100) >= (stage.Speed or 100) or has(ps, "LightningSpeed") == 1 then 1 else 0 -- ~259-260
	return {x = lnS - lnK, lnK = lnK, lnS = lnS, opener = opener, edps = edps, ehp = ehp, hpE = hpE, dpsE = dpsE, regen = regen,
		hazard = hazard, heal = heal, barrier = barrier, enemyActs = enemyActs, R = R, picked = picked,
		statusMult = statusMult, incomingMult = incomingMult}
end

-- ── the fit (P3.3): the rung ladder, the build sampler, the support, the cell design, the logistic and turns fits ────────

-- The rung ladder (the plan's table): every level reaches its cap by r = 50. Every key is always present (0 / false below
-- its start), so jitterSpec, rebirthHybridSpec and FIT_SUPPORT see one shape. parts = {build, gear, crew} (sampleBuilds).
function FightModel.rungSpec(r, parts)
	parts = parts or {}
	local function from(start, cap) return math.min(cap, math.max(0, r - start)) end
	local p8 = math.min(40, math.floor(4 * r / 5)) -- 0.8 r, in integers
	local rebirths = math.min(12, math.floor(r / 4))
	local stack = math.min(20, math.floor(5 * rebirths / 3))
	return {
		build = parts.build, gear = parts.gear, crew = parts.crew,
		physical = 1 + r,
		upgrades = {
			["Combat Manual"] = math.min(40, r), ["Iron Will"] = math.min(40, r),
			["Precision Training"] = p8, ["Defense Training"] = p8, ["Evasion Steps"] = p8, ["Sprint Practice"] = p8,
			["Battle Hardening"] = from(10, 40), ["Endurance Training"] = from(10, 40),
			["Skill Amplifier"] = from(10, 40), ["Devil Fruit Mastery"] = from(10, 40),
			["Open Waters Mastery"] = math.min(50, 2 * math.max(0, r - 25)), ["Haki Reinforcement"] = math.min(50, 2 * math.max(0, r - 25)),
			["Critical Mastery"] = from(30, 10), ["Conqueror's Aura"] = from(30, 10), ["Rebirth Boost"] = from(30, 10),
			["Vitality Shield"] = from(30, 15),
			["Skill Scroll I"] = if r >= 4 then 1 else 0, ["Skill Scroll II"] = if r >= 14 then 1 else 0,
			["Skill Scroll III"] = if r >= 28 then 1 else 0,
		},
		haki = {Armament = from(9, 25), Observation = from(19, 20), Conqueror = from(24, 25)},
		rebirths = rebirths, paradise = r >= 35,
		shop = {EternalStrength = math.min(20, 2 * rebirths), EternalVitality = math.min(20, 2 * rebirths), CriticalEye = stack,
			DodgeMastery = stack, DefenseWall = stack, SpeedDemon = stack, AntiDodgeMastery = stack, VeteranInstinct = rebirths >= 3},
	}
end

-- rungSpec(50)'s combat fields (every cap) plus crew = 4
FightModel.FIT_SUPPORT = FightModel.rungSpec(50)
FightModel.FIT_SUPPORT.crew = 4

-- rungSpec(r) with rebirths, paradise and the shop of rung min(50, r + delta): the post-rebirth holdout family
function FightModel.rebirthHybridSpec(r, delta, parts)
	local spec, late = FightModel.rungSpec(r, parts), FightModel.rungSpec(math.min(50, r + delta), parts)
	spec.rebirths, spec.paradise, spec.shop = late.rebirths, late.paradise, late.shop
	return spec
end

local function sortedKeys(t)
	local keys = {}
	for k in pairs(t) do table.insert(keys, k) end
	table.sort(keys)
	return keys
end

-- Holdout jitter: every numeric ladder level x U(0.5, 1.5), rounded, clamped to [0 (physical 1), FIT_SUPPORT]; booleans and
-- items unchanged. One factor per FIT_SUPPORT field, drawn in sorted order. Returns spec, factors; pass that factors table in
-- place of rng to reuse a build's factors on its other rungs (the shim's Random has no Clone).
function FightModel.jitterSpec(spec, rng)
	local sup = FightModel.FIT_SUPPORT
	local factors = rng
	if typeof(rng) == "Random" then
		factors = {}
		for _, key in ipairs({"physical", "rebirths"}) do factors[key] = 0.5 + rng:NextNumber() end
		for _, group in ipairs({"haki", "shop", "upgrades"}) do
			for _, name in ipairs(sortedKeys(sup[group])) do
				if type(sup[group][name]) == "number" then factors[group .. "." .. name] = 0.5 + rng:NextNumber() end
			end
		end
	end
	local function jit(key, v, lowest, cap) return math.clamp(math.floor(v * factors[key] + 0.5), lowest, cap) end
	local out = table.clone(spec)
	out.physical = jit("physical", spec.physical or 1, 1, sup.physical)
	out.rebirths = jit("rebirths", spec.rebirths or 0, 0, sup.rebirths)
	for _, group in ipairs({"haki", "shop", "upgrades"}) do
		out[group] = table.clone(spec[group] or {})
		for name, v in pairs(out[group]) do
			if type(v) == "number" then out[group][name] = jit(group .. "." .. name, v, 0, sup[group][name]) end
		end
	end
	return out, factors
end

-- the sampler's pools: rolled items by category and rarity; gear by slot
local GEAR_SLOTS = {"Hat", "Armor", "Boots", "Accessory"}
local BUILD_CATS = {"Bloodline", "Fruit", "Style", "Weapon"}
local RARITIES = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"}
local STARTER_RARITIES = {"Common", "Uncommon"}
local POOL_NAMES, BY_RARITY, GEAR_NAMES, CREW_NAMES = {}, {}, {}, {}
for cat, pool in pairs({Bloodline = PD.Bloodlines, Fruit = PD.Fruits, Style = PD.Styles, Weapon = PD.Weapons}) do
	POOL_NAMES[cat], BY_RARITY[cat] = {}, {}
	for _, rarity in ipairs(RARITIES) do BY_RARITY[cat][rarity] = {} end
	for _, item in ipairs(pool) do
		table.insert(POOL_NAMES[cat], item.Name)
		table.insert(BY_RARITY[cat][item.Rarity], item.Name)
	end
end
for _, slot in ipairs(GEAR_SLOTS) do GEAR_NAMES[slot] = {} end
for _, item in ipairs(PD.Equipment) do table.insert(GEAR_NAMES[item.Slot], item.Name) end
for _, member in ipairs(PD.Crew) do table.insert(CREW_NAMES, member.Name) end

-- The strata (fix rounds 1-2, controller rulings). Uniform pool draws alone made about half of all rolled items Epic+, so
-- rung-0 builds sat far above the early stages; base-rate draws stripped the Mythical/Secret items that carry every modelled
-- passive. So:
--   main:    each category uniform over its pool (the original draw); gear slots filled with p = 0.75; crew count 0..4
--   starter: 3/8 of every call's builds (spread evenly: build i when floor(3i/8) > floor(3(i-1)/8)); rolled items Common or
--            Uncommon by today's base rates (PD.RarityRates); gear slots filled with p = 0.25; crew count 0..1. It carries the
--            early coverage alone.
--   the kit: the first starter build of each call is the game's own starting kit (CreateState's Build.Active, no gear, no
--            crew), once: rolled Common/Uncommon items never go below x 0.92 at g1, the kit reaches x 0.25.
-- Both: Fruit and Weapon are "None" with p = 1 / (pool size + 1); gear items uniform in their slot. A rolled build that
-- repeats an earlier build of the call (the kit included) is drawn again, so a role's builds have no exact duplicates.
-- Call sampleBuilds once per role (and once per role for the holdout): the split and the single kit are per call. Seeds per
-- role (P3.4 ruling; roleIndex normal 0, boss 1, mechanic 2): fit 11 + 1000 roleIndex, holdout 22 + 1000 roleIndex.
FightModel.STRATA = {
	main = {rarities = nil, gearP = 0.75, maxCrew = 4}, -- rarities nil: uniform over the pool
	starter = {rarities = STARTER_RARITIES, gearP = 0.25, maxCrew = 1},
}
function FightModel.stratum(i) return if math.floor(3 * i / 8) > math.floor(3 * (i - 1) / 8) then "starter" else "main" end

-- the sampler's duplicate key: build, gear and crew, with the crew sorted (crew order is functionally irrelevant)
function FightModel.buildKey(parts)
	local crew = table.clone(parts.crew or {})
	table.sort(crew)
	return ser({build = parts.build, gear = parts.gear, crew = crew})
end

-- the build seeds, one sampleBuilds call per role (P3.4 ruling): Random.new(SEEDS[kind] + roleStride x roleIndex)
FightModel.SEEDS = {fit = 11, holdout = 22, roleStride = 1000}
FightModel.ROLE_INDEX = {normal = 0, boss = 1, mechanic = 2}
function FightModel.roleSeed(kind, roleIndex)
	local base = if kind == "fit" or kind == "holdout" then FightModel.SEEDS[kind] else error("FightModel.roleSeed: unknown kind " .. tostring(kind), 2)
	return base + FightModel.SEEDS.roleStride * roleIndex
end

-- count builds from Random.new(genSeed), each {build, gear, crew, stratum, kit?}. Draw order per build: per category (None?,
-- [rarity,] item), then per slot (filled?, item), then the crew count and members; again on a duplicate.
function FightModel.sampleBuilds(genSeed, count)
	local rng = Random.new(genSeed)
	local function index(n) return math.floor(n * rng:NextNumber()) + 1 end
	local function draw(st)
		local build, gear, crew = {}, {}, {}
		for _, cat in ipairs(BUILD_CATS) do
			if (cat == "Fruit" or cat == "Weapon") and rng:NextNumber() < 1 / (#POOL_NAMES[cat] + 1) then
				build[cat] = "None"
			elseif not st.rarities then
				build[cat] = POOL_NAMES[cat][index(#POOL_NAMES[cat])]
			else
				local total, weights = 0, {}
				for k, rarity in ipairs(st.rarities) do
					local names = BY_RARITY[cat][rarity]
					local w = if #names > 0 then PD.RarityRates[rarity] else 0
					weights[k], total = w, total + w
				end
				local u, pick = total * rng:NextNumber(), #st.rarities
				for k, w in ipairs(weights) do
					if u < w then
						pick = k
						break
					end
					u -= w
				end
				local names = BY_RARITY[cat][st.rarities[pick]]
				build[cat] = names[index(#names)]
			end
		end
		for _, slot in ipairs(GEAR_SLOTS) do
			if rng:NextNumber() < st.gearP then gear[slot] = GEAR_NAMES[slot][index(#GEAR_NAMES[slot])] end
		end
		local left = table.clone(CREW_NAMES)
		for _ = 1, index(st.maxCrew + 1) - 1 do table.insert(crew, table.remove(left, index(#left))) end
		return {build = build, gear = gear, crew = crew}
	end
	local builds, seen, kitDone = {}, {}, false
	for i = 1, count do
		local stratum = FightModel.stratum(i)
		local parts
		if stratum == "starter" and not kitDone then
			parts, kitDone = {build = table.clone(PD.CreateState().Build.Active), gear = {}, crew = {}, kit = true}, true
		else
			repeat parts = draw(FightModel.STRATA[stratum]) until not seen[FightModel.buildKey(parts)]
		end
		seen[FightModel.buildKey(parts)] = true
		parts.stratum = stratum
		builds[i] = parts
	end
	return builds
end

-- x-bins of width 0.25 from -1.5 up to BIN_HI[role]
FightModel.BIN_HI = {normal = 1.5, boss = 3.0, mechanic = 3.0}

-- {{r, bin}} in bin order: for each bin [-1.5 + 0.25k, -1.25 + 0.25k) below hi, the smallest r whose x falls in it
function FightModel.selectCells(xByRung, hi)
	local nBins = math.floor((hi + 1.5) / 0.25 + 0.5)
	local best = {}
	for r, x in pairs(xByRung) do
		if x >= -1.5 and x < hi then
			local bin = math.min(nBins - 1, math.floor((x + 1.5) / 0.25)) -- min: float rounding just below hi
			if best[bin] == nil or r < best[bin] then best[bin] = r end
		end
	end
	local cells = {}
	for bin = 0, nBins - 1 do
		if best[bin] then table.insert(cells, {r = best[bin], bin = bin}) end
	end
	return cells
end

-- the build's rolled items, gear and crew as {{name, kind = "rolled"|"gear"|"crew"}}, the items holdoutMetrics expects
function FightModel.itemList(parts)
	local items = {}
	for _, cat in ipairs(BUILD_CATS) do
		local name = (parts.build or {})[cat]
		if name and name ~= "None" then table.insert(items, {name = name, kind = "rolled"}) end
	end
	for _, slot in ipairs(GEAR_SLOTS) do
		if (parts.gear or {})[slot] then table.insert(items, {name = parts.gear[slot], kind = "gear"}) end
	end
	for _, name in ipairs(parts.crew or {}) do table.insert(items, {name = name, kind = "crew"}) end
	return items
end

-- the cell's rolled items, gear and crew names
local function itemNames(parts)
	local names = {}
	for i, item in ipairs(FightModel.itemList(parts)) do names[i] = item.name end
	return names
end

-- The fit's cells for one role: per build, one fighter per rung r = 0..50 prepared at the role's first stage (a fresh
-- state's lossCount is 0, so the stage does not change the fighter); x at the "scan" tier for every stage of the role;
-- selectCells per (build, stage); each chosen cell's Feat at the "cell" tier. Order: build, stage (story order), bin.
-- onlyG = {[g] = true} restricts the stages (smoke runs). Cell = {g, b, r, bin, feat, items}. Features reseed the game's Rng: seed every fight run after this.
function FightModel.designCells(role, builds, onlyG)
	local hi = FightModel.BIN_HI[role] or error("FightModel.designCells: no bins for role " .. tostring(role), 2)
	local stages = {}
	for _, s in ipairs(Fight.stages()) do
		if s.role == role and (not onlyG or onlyG[s.g]) then table.insert(stages, s) end
	end
	local cells = {}
	for b, parts in ipairs(builds) do
		local fighters, xs = {}, {}
		for i in ipairs(stages) do xs[i] = {} end
		for r = 0, 50 do
			fighters[r] = Fight.prepare(Fight.newState(FightModel.rungSpec(r, parts)), stages[1].g)
			for i, s in ipairs(stages) do xs[i][r] = FightModel.features(fighters[r], s.data, {precision = "scan"}).x end
		end
		local items = itemNames(parts)
		for i, s in ipairs(stages) do
			for _, c in ipairs(FightModel.selectCells(xs[i], hi)) do
				table.insert(cells, {g = s.g, b = b, r = c.r, bin = c.bin, items = items,
					feat = FightModel.features(fighters[c.r], s.data, {precision = "cell"})})
			end
		end
	end
	return cells
end

-- the inverse of a symmetric positive definite matrix (Gauss-Jordan with partial pivoting)
local function invert(M)
	local n = #M
	local A, I = {}, {}
	for i = 1, n do
		A[i], I[i] = table.clone(M[i]), table.create(n, 0)
		I[i][i] = 1
	end
	for col = 1, n do
		local piv = col
		for row = col + 1, n do
			if math.abs(A[row][col]) > math.abs(A[piv][col]) then piv = row end
		end
		A[col], A[piv], I[col], I[piv] = A[piv], A[col], I[piv], I[col]
		local d = A[col][col]
		for j = 1, n do
			A[col][j] /= d
			I[col][j] /= d
		end
		for row = 1, n do
			local f = A[row][col]
			if row ~= col and f ~= 0 then
				for j = 1, n do
					A[row][j] -= f * A[col][j]
					I[row][j] -= f * I[col][j]
				end
			end
		end
	end
	return I
end

-- log sigma(eta), without overflow
local function logSigmoid(eta)
	return if eta >= 0 then -math.log(1 + math.exp(-eta)) else eta - math.log(1 + math.exp(eta))
end

-- The win model: logit P(win) = a_g + b x + c lnK + d opener, by Newton's method on the binomial log-likelihood with an L2
-- penalty 0.5 lambda sum(theta^2) on every parameter (finite under separation). A step that lowers the penalized
-- likelihood is halved (at most 30 times), so a far start cannot overshoot. Stops when the Newton step's max |dtheta| < 1e-8 or after 50
-- iterations (converged = false; a NaN step never converges). rows = {{g, x, lnK, opener, wins, n}}; g keys are strings.
-- se = sqrt(diag(H^-1)). A column constant over the rows is dropped: coef 0, se nil, listed in droppedColumns.
function FightModel.fitLogistic(rows, lambda)
	lambda = lambda or 0.01
	local groups, gIndex = {}, {}
	for _, row in ipairs(rows) do
		local g = tostring(row.g)
		if not gIndex[g] then
			table.insert(groups, g)
			gIndex[g] = #groups
		end
	end
	local G = #groups
	local P = G + 3
	-- a shared column constant over every row is collinear with the intercepts, so its coefficient is arbitrary: it is
	-- dropped (held at 0, se nil) and named in droppedColumns (fix round 1; P3.4 treats a value unseen in a role as off-support)
	local COLS, keep, droppedColumns, constants = {"x", "lnK", "opener"}, {}, {}, {}
	for k, col in ipairs(COLS) do
		local lo, hi = math.huge, -math.huge
		for _, row in ipairs(rows) do lo, hi = math.min(lo, row[col]), math.max(hi, row[col]) end
		keep[k] = not (lo == hi)
		if not keep[k] then
			table.insert(droppedColumns, col)
			constants[col] = lo
		end
	end
	-- each row's design vector has 4 non-zeros: its group's intercept, x, lnK and opener (0 when dropped)
	local idx, val = {}, {}
	for i, row in ipairs(rows) do
		idx[i] = {gIndex[tostring(row.g)], G + 1, G + 2, G + 3}
		val[i] = {1, if keep[1] then row.x else 0, if keep[2] then row.lnK else 0, if keep[3] then row.opener else 0}
	end
	local function eta(th, i)
		local s = 0
		for k = 1, 4 do s += th[idx[i][k]] * val[i][k] end
		return s
	end
	local function objective(th)
		local s = 0
		for i, row in ipairs(rows) do
			local e = eta(th, i)
			s += row.wins * logSigmoid(e) + (row.n - row.wins) * logSigmoid(-e)
		end
		for j = 1, P do s -= 0.5 * lambda * th[j] * th[j] end
		return s
	end
	local theta, Hinv, iterations, converged = table.create(P, 0), nil, 0, false
	local obj = objective(theta)
	for iter = 1, 50 do
		iterations = iter
		local grad, H = table.create(P, 0), {}
		for j = 1, P do
			H[j] = table.create(P, 0)
			H[j][j] = lambda
			grad[j] = -lambda * theta[j]
		end
		for i, row in ipairs(rows) do
			local prob = 1 / (1 + math.exp(-eta(theta, i)))
			local res, wt = row.wins - row.n * prob, row.n * prob * (1 - prob)
			for k = 1, 4 do
				local a, va = idx[i][k], val[i][k]
				grad[a] += res * va
				for l = 1, 4 do H[a][idx[i][l]] += wt * va * val[i][l] end
			end
		end
		Hinv = invert(H)
		local step = table.create(P, 0)
		for j = 1, P do
			for k = 1, P do step[j] += Hinv[j][k] * grad[k] end
		end
		local t, new, newObj = 1, nil, nil
		for _ = 0, 30 do
			new = table.create(P, 0)
			for j = 1, P do new[j] = theta[j] + t * step[j] end
			newObj = objective(new)
			if newObj >= obj - 1e-9 * (1 + math.abs(obj)) then break end
			t /= 2
		end
		-- the stop rule reads the full Newton step (a step halved to nothing is not convergence); NaN never converges
		local maxDelta = 0
		for j = 1, P do
			local dj = math.abs(step[j])
			if dj ~= dj then
				maxDelta = math.huge
				break
			elseif dj > maxDelta then
				maxDelta = dj
			end
		end
		theta, obj = new, newObj
		if maxDelta < 1e-8 then
			converged = true
			break
		end
	end
	if converged then
		for j = 1, P do assert(theta[j] == theta[j] and math.abs(theta[j]) < math.huge, "FightModel.fitLogistic: converged to a non-finite parameter") end
	end
	local a, seA = {}, {}
	for j, g in ipairs(groups) do a[g], seA[g] = theta[j], math.sqrt(Hinv[j][j]) end
	local coef, se = {}, {a = seA}
	for k, col in ipairs(COLS) do
		coef[col] = theta[G + k]
		se[col] = if keep[k] then math.sqrt(Hinv[G + k][G + k]) else nil
	end
	return {a = a, coef = coef, se = se, droppedColumns = droppedColumns, constants = constants, iterations = iterations, converged = converged}
end

-- The turns model: y = intercept_g + slope z by weighted least squares with per-stage intercepts. The slope is the
-- within-stage weighted regression; intercept_g = ybar_g - slope zbar_g. rows = {{g, z, y, w}}; g keys are strings.
function FightModel.fitTurns(rows)
	local sw, sz, sy = {}, {}, {}
	for _, row in ipairs(rows) do
		local g = tostring(row.g)
		sw[g], sz[g], sy[g] = (sw[g] or 0) + row.w, (sz[g] or 0) + row.w * row.z, (sy[g] or 0) + row.w * row.y
	end
	local num, den = 0, 0
	for _, row in ipairs(rows) do
		local g = tostring(row.g)
		local dz = row.z - sz[g] / sw[g]
		num += row.w * dz * (row.y - sy[g] / sw[g])
		den += row.w * dz * dz
	end
	local slope = if den > 0 then num / den else 0 -- no within-stage spread: no slope to fit
	local intercept, sumW, sumWI = {}, 0, 0
	for g, w in pairs(sw) do
		intercept[g] = (sy[g] - slope * sz[g]) / w
		sumW, sumWI = sumW + w, sumWI + sy[g] - slope * sz[g]
	end
	-- the role's weighted mean intercept, which a stage without data takes (the plan's turns rule)
	return {slope = slope, intercept = intercept, meanIntercept = if sumW > 0 then sumWI / sumW else 0}
end

-- ── validation, flags and the phase-4 interface (P3.4) ──────────────────────────────────────────────────────────────────

-- the plan's bounds, written before any fit and never loosened; the post-rebirth family's own maeUnflagged meets maeUnflagged
FightModel.BOUNDS = {
	normal = {maeUnflagged = 0.04, maeSaturated = 0.02, flaggedShare = 0.15, calibration = 0.08, turnsMAE = 0.15},
	boss = {maeUnflagged = 0.05, maeSaturated = 0.02, flaggedShare = 0.20, calibration = 0.08, turnsMAE = 0.15},
	mechanic = {maeUnflagged = 0.06, maeSaturated = 0.02, flaggedShare = 0.30, calibration = 0.10, turnsMAE = 0.20},
}
-- the item test's alpha by kind: crew sits in about 10x more cells than a rolled item, so its alpha is 10x smaller
local ITEM_ALPHA = {rolled = 0.01, gear = 0.01, crew = 0.001}

-- the rung whose predicted p̂ is closest to t; ties go to the smaller r (selects on the prediction, never on the outcome)
-- every rung is scanned, never bisected: p̂ is not monotone in r (a Skill Scroll rung can equip a self-damaging skill, x -3.5)
function FightModel.pickRung(pByRung, t)
	local best, bestD = nil, math.huge
	for r, p in pairs(pByRung) do
		local d = math.abs(p - t)
		if d < bestD or (d == bestD and r < best) then best, bestD = r, d end
	end
	return best
end

-- P(X >= k) for X ~ Binomial(n, p), summed in log space so long tails do not underflow
local function binomialTail(k, n, p)
	if k <= 0 or p >= 1 then return 1 end
	if p <= 0 or k > n then return 0 end
	local lt, step, sum = n * math.log(1 - p), math.log(p / (1 - p)), 0
	for i = 0, n do
		if i >= k then sum += math.exp(lt) end
		lt += math.log((n - i) / (i + 1)) + step
	end
	return math.min(1, sum)
end

-- the largest |mean p̂ - mean w| over 10 equal p̂-bins on [0.05, 0.95] holding at least 10 cells; 5 bins when fewer than 5 of
-- the 10 qualify; nil when no bin qualifies
local function calibration(rows)
	for _, nb in ipairs({10, 5}) do
		local sumErr, count, qualify, worst = {}, {}, 0, 0
		for _, r in ipairs(rows) do
			local k = math.clamp(math.floor((r.c.pHat - 0.05) / 0.9 * nb), 0, nb - 1)
			sumErr[k], count[k] = (sumErr[k] or 0) + r.err, (count[k] or 0) + 1
		end
		for k = 0, nb - 1 do
			if (count[k] or 0) >= 10 then
				qualify += 1
				worst = math.max(worst, math.abs(sumErr[k] / count[k]))
			end
		end
		if qualify >= 5 or nb == 5 then return if qualify > 0 then worst else nil end
	end
	return nil
end

local function mean(sum, n) return if n > 0 then sum / n else nil end

-- The holdout metrics (the plan's "Holdout metrics"). cells = {{g, role, family = "main"|"rebirth", b (the build index),
-- items = {{name, kind = "rolled"|"gear"|"crew"}}, pHat, turnsWinPred, wins, n, roundsWinMean}}; fitCoverage = {[g] = {bins
-- (the x-bins the stage's fit cells fill), wins, losses (its fit fights)}}, string or number g keys, every fitted stage of
-- the roles in cells. Returns {flaggedStages = {[g] = "holdout"|"no_coverage"}, flaggedItems = {[name] = {cells, bad, p0,
-- pValue}}, roles = {[role] = {maeAll, maeUnflagged, maeSaturated, maeRebirthFamily, flaggedShare, calibration, turnsMAE,
-- verdict, usable}}}. A metric over no cells is nil and is not scored, except maeUnflagged: without it the verdict is FAIL.
-- Rulings where the plan is silent: p0's role rates use the same A transition cells as the item test (flagged stages out);
-- calibration and turnsMAE use every B cell of the role (the plan excludes flags only from maeUnflagged and maeSaturated).
function FightModel.holdoutMetrics(cells, fitCoverage)
	-- the A/B split: ordered by (g, family with "main" first, build index); odd positions are A (flags), even are B (error)
	local order = {}
	for i, c in ipairs(cells) do order[i] = {c = c, i = i} end
	table.sort(order, function(u, v)
		local a, b = u.c, v.c
		if tonumber(a.g) ~= tonumber(b.g) then return tonumber(a.g) < tonumber(b.g) end
		if a.family ~= b.family then return a.family == "main" end
		if (a.b or 0) ~= (b.b or 0) then return (a.b or 0) < (b.b or 0) end
		return u.i < v.i
	end)
	local rows, stageA = {}, {}
	for pos, o in ipairs(order) do
		local c = o.c
		local err = c.pHat - c.wins / c.n
		local se = math.sqrt(math.max(c.pHat * (1 - c.pHat), 1 / c.n) / c.n)
		local r = {c = c, g = tostring(c.g), a = pos % 2 == 1, err = err, bad = math.abs(err) > 0.10 + 2 * se,
			transition = c.pHat >= 0.05 and c.pHat <= 0.95}
		rows[pos] = r
		local s = stageA[r.g] or {n = 0, bad = 0, err = 0}
		stageA[r.g] = s
		if r.a and r.transition then
			s.n, s.bad, s.err = s.n + 1, s.bad + (if r.bad then 1 else 0), s.err + err
		end
	end

	-- stage flags: no_coverage from the fit cells, else holdout from the A transition cells
	local coverage, flaggedStages = {}, {}
	for g, cov in pairs(fitCoverage or {}) do
		coverage[tostring(g)] = cov
		stageA[tostring(g)] = stageA[tostring(g)] or {n = 0, bad = 0, err = 0}
	end
	for g, s in pairs(stageA) do
		local cov = coverage[g]
		if not cov or (cov.bins or 0) < 4 or (cov.wins or 0) == 0 or (cov.losses or 0) == 0 then
			flaggedStages[g] = "no_coverage"
		elseif s.n > 0 and (s.bad / s.n >= 0.25 or math.abs(s.err / s.n) > 0.08) then
			flaggedStages[g] = "holdout"
		end
	end

	-- item flags: A transition cells at unflagged stages, pooled over roles; p0 = the mean of each cell's role bad rate
	local roleA, items = {}, {}
	for _, r in ipairs(rows) do
		if r.a and r.transition and not flaggedStages[r.g] then
			local ra = roleA[r.c.role] or {n = 0, bad = 0}
			roleA[r.c.role], ra.n, ra.bad = ra, ra.n + 1, ra.bad + (if r.bad then 1 else 0)
		end
	end
	for _, r in ipairs(rows) do
		if r.a and r.transition and not flaggedStages[r.g] then
			local ra = roleA[r.c.role]
			for _, item in ipairs(r.c.items or {}) do
				local e = items[item.name] or {kind = item.kind, cells = 0, bad = 0, p0 = 0}
				items[item.name], e.cells, e.bad, e.p0 = e, e.cells + 1, e.bad + (if r.bad then 1 else 0), e.p0 + ra.bad / ra.n
			end
		end
	end
	local flaggedItems = {}
	for name, e in pairs(items) do
		local p0 = e.p0 / e.cells
		local alpha = ITEM_ALPHA[e.kind] or error("FightModel.holdoutMetrics: unknown item kind " .. tostring(e.kind), 2)
		if e.cells >= 8 and e.bad >= 3 then
			local pValue = binomialTail(e.bad, e.cells, p0)
			if pValue < alpha then flaggedItems[name] = {cells = e.cells, bad = e.bad, p0 = p0, pValue = pValue} end
		end
	end

	-- the role metrics, on B
	local byRole = {}
	for _, r in ipairs(rows) do
		if not r.a then
			byRole[r.c.role] = byRole[r.c.role] or {}
			table.insert(byRole[r.c.role], r)
		end
	end
	local roles = {}
	for role, list in pairs(byRole) do
		local s = {all = 0, nAll = 0, unf = 0, nUnf = 0, fam = 0, nFam = 0, sat = 0, nSat = 0, turns = 0, nTurns = 0}
		local transition = {}
		for _, r in ipairs(list) do
			local excluded = flaggedStages[r.g] ~= nil
			for _, item in ipairs(r.c.items or {}) do
				if flaggedItems[item.name] then excluded = true end
			end
			local e = math.abs(r.err)
			if r.transition then
				table.insert(transition, r)
				s.all, s.nAll = s.all + e, s.nAll + 1
				if not excluded then
					s.unf, s.nUnf = s.unf + e, s.nUnf + 1
					if r.c.family == "rebirth" then s.fam, s.nFam = s.fam + e, s.nFam + 1 end
				end
			elseif not excluded then
				s.sat, s.nSat = s.sat + e, s.nSat + 1
			end
			if r.c.wins >= 30 then
				s.turns, s.nTurns = s.turns + math.abs(r.c.turnsWinPred - r.c.roundsWinMean) / r.c.roundsWinMean, s.nTurns + 1
			end
		end
		local m = {maeAll = mean(s.all, s.nAll), maeUnflagged = mean(s.unf, s.nUnf), maeSaturated = mean(s.sat, s.nSat),
			maeRebirthFamily = mean(s.fam, s.nFam), flaggedShare = mean(s.nAll - s.nUnf, s.nAll), calibration = calibration(transition),
			turnsMAE = mean(s.turns, s.nTurns)}
		local bound = FightModel.BOUNDS[role]
		local pass = bound ~= nil and m.maeUnflagged ~= nil
		if pass then
			for _, check in ipairs({{m.maeUnflagged, bound.maeUnflagged}, {m.maeSaturated, bound.maeSaturated},
				{m.flaggedShare, bound.flaggedShare}, {m.calibration, bound.calibration}, {m.turnsMAE, bound.turnsMAE},
				{m.maeRebirthFamily, bound.maeUnflagged}}) do
				if check[1] ~= nil and check[1] > check[2] then pass = false end
			end
		end
		m.verdict = if pass then "PASS" else "FAIL"
		m.usable = pass
		roles[role] = m
	end
	return {flaggedStages = flaggedStages, flaggedItems = flaggedItems, roles = roles}
end

-- the sources a model depends on (repo-relative); a model fitted on other texts is stale
FightModel.SOURCE_FILES = {
	"src/ServerStorage/CombatResolver.lua",
	"src/ServerScriptService/Server/BuildCalculator.lua",
	"src/ServerScriptService/Server/Actions/ActionFight.lua",
	"src/ReplicatedStorage/Shared/GameConstants.lua",
	"src/ReplicatedStorage/Shared/Utils.lua",
	"src/ReplicatedStorage/Shared/Rng.lua",
	"src/ReplicatedStorage/Data/DataIndex.lua",
	"src/ReplicatedStorage/Data/StoryArcs.lua",
	"src/ReplicatedStorage/Data/Pools.lua",
	"src/ReplicatedStorage/Data/Skills.lua",
	"src/ReplicatedStorage/Data/Progression.lua",
	"src/ReplicatedStorage/Data/Crew.lua",
	"src/ReplicatedStorage/Data/DefaultState.lua",
	"tools/sim/fight.lua",
	"tools/sim/fightmodel.lua",
}

-- FNV-1a 32 over the texts (CRLF normalized to LF) joined with "\0", as 8 lowercase hex digits. The multiply is exact:
-- h x 16777619 = h x 2^24 + h x 403, each part reduced mod 2^32 (the full product can pass 2^53)
function FightModel.sourceHash(texts)
	local normalized = {}
	for i, text in ipairs(texts) do normalized[i] = (string.gsub(text, "\r\n", "\n")) end
	local s, h = table.concat(normalized, "\0"), 2166136261
	for i = 1, #s do
		h = bit32.bxor(h, string.byte(s, i))
		h = (bit32.lshift(h, 24) + h * 403) % 4294967296
	end
	return string.format("%08x", h)
end

-- a Model from its decoded JSON; stale when it was fitted on other sources
function FightModel.fromJson(tbl, currentHash)
	for _, field in ipairs({"support", "roles"}) do
		if type(tbl[field]) ~= "table" then error("FightModel.fromJson: the model has no '" .. field .. "' table", 2) end
	end
	local model = table.clone(tbl)
	model.stale = tbl.sourceHash ~= currentHash
	return model
end

-- the plain mean of a {[g] = value} map (a stage without fit data takes the role's mean intercept)
local function meanValue(map)
	local sum, n = 0, 0
	for _, v in pairs(map) do sum, n = sum + v, n + 1 end
	return if n > 0 then sum / n else 0
end

-- the first support field the state exceeds ("physical", "rebirths", "crew", "haki.<name>", "shop.<name>",
-- "upgrades.<name>"), or nil; booleans are always supported
local function unseenField(state, support)
	local function over(v, cap) return type(cap) == "number" and (v or 0) > cap end
	if over(state.Training.PhysicalLevel, support.physical) then return "physical" end
	if over(state.Stats.Rebirths, support.rebirths) then return "rebirths" end
	local crew = 0
	for _, name in pairs(state.Crew.Equipped or {}) do
		if type(name) == "string" then crew += 1 end
	end
	if over(crew, support.crew) then return "crew" end
	local levels = {
		haki = function(name) return state.Haki[name] end,
		shop = function(name) return state.RebirthShop[name] end,
		upgrades = function(name) return BC.getUpgradeLevel(state, name) end,
	}
	for _, group in ipairs({"haki", "shop", "upgrades"}) do
		for _, name in ipairs(sortedKeys(support[group] or {})) do
			local v = levels[group](name)
			if type(v) == "number" and over(v, support[group][name]) then return group .. "." .. name end
		end
	end
	return nil
end

-- the first flagged active item, gear or crew member in sorted order, or nil
local function flaggedActiveItem(state, flaggedItems)
	local hits = {}
	local function check(name)
		if type(name) == "string" and flaggedItems[name] then table.insert(hits, name) end
	end
	for _, name in pairs(state.Build.Active) do check(name) end
	for _, name in pairs(state.Equipment.Equipped or {}) do check(name) end
	for _, name in pairs(state.Crew.Equipped or {}) do check(name) end
	table.sort(hits)
	return hits[1]
end

-- the confidence checks, in the plan's order plus two rulings (P3.4 decision 4): "stage_no_fit" after "stage_flagged" (a stage
-- without a fit intercept predicts from the role's mean intercept) and "unseen_value:<column>" after "unseen_system" (a value
-- of a column the role's fit dropped as constant that differs from the value it saw)
-- (fix round 1) and "nonfinite_features" after "special_stage": x, lnK, lnS or eta is not finite
local function unconfident(model, fighter, R, feat, pWin, noFit, nonfinite)
	if model.stale then return "source_changed" end
	if fighter.role == "special" then return "special_stage" end
	if nonfinite then return "nonfinite_features" end
	if not R.usable then return "role_failed_bound" end
	if (model.flaggedStages or {})[tostring(fighter.g)] then return "stage_flagged" end
	if noFit then return "stage_no_fit" end
	local item = flaggedActiveItem(fighter.state, model.flaggedItems or {})
	if item then return "item_flagged:" .. item end
	local field = unseenField(fighter.state, model.support)
	if field then return "unseen_system:" .. field end
	for _, col in ipairs(R.droppedColumns or {}) do
		if feat[col] ~= (R.constants or {})[col] then return "unseen_value:" .. col end
	end
	if (feat.x < R.xRange.lo or feat.x > R.xRange.hi) and pWin > 0.005 and pWin < 0.995 then return "outside_fit_range" end
	return nil
end

-- The phase-4 prediction for a prepared fighter -> Pred = {pWin, turns, turnsWin, turnsLoss, confident, reason?, role, x}.
-- x is measured at the "cell" tier, the tier the model is fitted on. A special stage predicts pWin 0.5 over NoWinRounds.
-- Reseeds the global Rng (features run dummy fights): draw the outcome from the player's own Random.
function FightModel.predictPrepared(model, fighter)
	local feat = FightModel.features(fighter, nil, {precision = "cell"})
	local role, g = fighter.role, tostring(fighter.g)
	local pred = {role = role, x = feat.x}
	local R, noFit, nonfinite = model.roles[role], false, false
	local function finite(v) return v == v and math.abs(v) ~= math.huge end
	-- exp of a turns line, clamped to [1, 200]; NaN (0 x inf) counts as the cap
	local function turnsOf(e)
		local t = math.exp(e)
		return if t ~= t then 200 else math.clamp(t, 1, 200)
	end
	if role == "special" then
		local rounds = fighter.stage.data.NoWinRounds
		pred.pWin, pred.turns, pred.turnsWin, pred.turnsLoss = 0.5, rounds, rounds, rounds
		R = R or {}
	else
		if not R then error("FightModel.predictPrepared: the model has no role " .. tostring(role), 2) end
		local a = R.intercept[g]
		noFit = a == nil
		a = a or meanValue(R.intercept)
		local eta = a + R.coef.x * feat.x + R.coef.lnK * feat.lnK + R.coef.opener * feat.opener
		nonfinite = not (finite(feat.x) and finite(feat.lnK) and finite(feat.lnS) and finite(eta))
		pred.pWin = 1 / (1 + math.exp(-eta))
		-- NaN eta (inf - inf or 0 x inf): a fighter that cannot kill (lnK = +inf) loses; otherwise no information
		if pred.pWin ~= pred.pWin then pred.pWin = if feat.lnK == math.huge then 0 else 0.5 end
		local tw, tl = R.turns.win, R.turns.loss
		pred.turnsWin = turnsOf((tw.intercept[g] or tw.meanIntercept or meanValue(tw.intercept)) + tw.slope * feat.lnK)
		pred.turnsLoss = turnsOf((tl.intercept[g] or tl.meanIntercept or meanValue(tl.intercept)) + tl.slope * feat.lnS)
		pred.turns = pred.pWin * pred.turnsWin + (1 - pred.pWin) * pred.turnsLoss
	end
	pred.reason = unconfident(model, fighter, R, feat, pred.pWin, noFit, nonfinite)
	pred.confident = pred.reason == nil
	return pred
end

-- predictPrepared on Fight.prepare(state, g), which (like InitFight) runs applyBuildBonuses on state
function FightModel.predict(model, state, g)
	return FightModel.predictPrepared(model, Fight.prepare(state, g))
end

return FightModel
