-- Measured power (phase 3, P3.5): an item's power is the plain damage multiplier m that gives the reference build the win
-- rate the item gives (§4), found by bisection over real CombatResolver fights (tools/sim/fight.lua). Item and reference
-- share every fight seed (CRN) and a per-fight enemy dither (HP and Damage × e^δ, δ ~ U(−dither, dither), Random.new(
-- ditherBase + j)), which smooths the integer-turn steps of short or deterministic fights. Plain Luau: no file IO, no @lune
-- modules (P3.8 bundles it). Features (FightModel.features) reseed the global Rng; every fight here is seeded by Fight.batch.
--
-- ItemPower.CONTEXTS          {early, mid, late} reference Specs (Civilian, Brawler, Fruit and Weapon "None", no gear/crew)
-- ItemPower.ENEMIES           {[context] = {normal = g, boss = g}}
-- ItemPower.refStage(g)       a shallow copy of stage g with Speed = 1: the player always opens and takes no dodge penalty,
--                             so m is speed-free (an item's speed is reported as its own column, P3.6)
-- ItemPower.bisect(evalFn, target, lnLo, lnHi, tol = 0.02, maxSteps, widen?) -> {lnValue, lnLo, lnHi, wLo, wHi, steps, evals,
--     converged, widened, reason?}; evalFn increasing; invariant wLo < target <= wHi; lnValue interpolates target linearly
--     inside the final bracket (nil when reason "outside": m and N are then nil too); widen = {lo, hi, maxSteps?} is tried
--     once when the target lies outside the first bracket; reason "outside" | "maxSteps"
-- ItemPower.findBand(evalW, lnStart, halfWidth, band = {0.35, 0.65}, maxSteps = 8, bounds?) -> {lnf, w, inBand}; W
--     decreasing; the window lnStart ± halfWidth, clamped to bounds = {lo, hi} when given
-- ItemPower.measureCell(itemSpec, refSpec, g, opts) -> Cell; ItemPower.plainCopy(stage); ItemPower.measureBoss(g, opts) -> BossCell
-- P3.6: ItemPower.LADDER / GEAR_LADDER, catalog(), entrySpec(entry, ctx), measureItem(entry, opts), autoBlindFrom / autoBlind,
--     aggregate(records, seLn), violations(items, seLn), ladderTable(items), repeatability(pairs). A record is an Entry plus
--     cells = {Cell + .context} and autoBlind = {[ctx] = {blind, allBlind}}. Aggregation uses converged cells only: an item
--     with non-converged cells gets the flag "nonconverged" and Item.nonconverged = their count (m is nil with none left).
local PD = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("DataIndex"))
local Fight = require("../.././fight")
local FightModel = require("../.././fightmodel")

local ItemPower = {}

local REF_BUILD = {Bloodline = "Civilian", Fruit = "None", Style = "Brawler", Weapon = "None"}
ItemPower.CONTEXTS = {
	early = {build = REF_BUILD, gear = {}, crew = {}, physical = 5,
		upgrades = {["Combat Manual"] = 10, ["Iron Will"] = 10, ["Skill Scroll I"] = 1}},
	mid = {build = REF_BUILD, gear = {}, crew = {}, physical = 20, haki = {Armament = 8, Observation = 5, Conqueror = 0},
		upgrades = {["Combat Manual"] = 25, ["Iron Will"] = 25, ["Defense Training"] = 10, ["Precision Training"] = 10,
			["Skill Scroll I"] = 1, ["Battle Hardening"] = 15, ["Endurance Training"] = 15, ["Skill Scroll II"] = 1},
		rebirths = 2},
	late = {build = REF_BUILD, gear = {}, crew = {}, physical = 35, haki = {Armament = 16, Observation = 12, Conqueror = 8},
		upgrades = {["Combat Manual"] = 40, ["Iron Will"] = 40, ["Defense Training"] = 20, ["Precision Training"] = 20,
			["Skill Scroll I"] = 1, ["Battle Hardening"] = 30, ["Endurance Training"] = 30, ["Skill Amplifier"] = 10,
			["Skill Scroll II"] = 1, ["Open Waters Mastery"] = 10, ["Haki Reinforcement"] = 10, ["Skill Scroll III"] = 1},
		rebirths = 5, paradise = true, shop = {EternalStrength = 5, EternalVitality = 5}},
}
ItemPower.ENEMIES = {early = {normal = 3, boss = 22}, mid = {normal = 18, boss = 22}, late = {normal = 69, boss = 22}}

function ItemPower.refStage(g)
	local s = table.clone((Fight.stages()[g] or error("ItemPower.refStage: no stage g = " .. tostring(g), 2)).data)
	s.Speed = s.Speed
	return s
end

-- ── the bisection and the coarse band search ─────────────────────────────────────────────────────────────────────────────

function ItemPower.bisect(evalFn, target, lnLo, lnHi, tol, maxSteps, widen)
	tol, maxSteps = tol or 0.02, maxSteps or 60
	local evals, steps, widened = 0, 0, false
	local function ev(v)
		evals += 1
		return evalFn(v)
	end
	local wLo, wHi = ev(lnLo), ev(lnHi)
	local function result(converged, reason)
		-- the linear crossing of target inside the final bracket (wHi > wLo by the invariant), so an exact tie at an end
		-- returns that end (no midpoint bias); nil when outside: filter on converged
		local lnValue = if reason == "outside" then nil else lnLo + (lnHi - lnLo) * (target - wLo) / (wHi - wLo)
		return {lnValue = lnValue, lnLo = lnLo, lnHi = lnHi, wLo = wLo, wHi = wHi, steps = steps,
			evals = evals, converged = converged, widened = widened, reason = reason}
	end
	if not (wLo < target and target <= wHi) and widen then
		widened, lnLo, lnHi = true, widen[1], widen[2]
		maxSteps = widen.maxSteps or maxSteps
		wLo, wHi = ev(lnLo), ev(lnHi)
	end
	-- outside even after widening: lnValue = nil; lnLo/lnHi show which bound the value lies beyond
	if not (wLo < target and target <= wHi) then return result(false, "outside") end
	while lnHi - lnLo > tol and steps < maxSteps do
		local mid = (lnLo + lnHi) / 2
		local w = ev(mid)
		steps += 1
		if w < target then lnLo, wLo = mid, w else lnHi, wHi = mid, w end
	end
	if lnHi - lnLo <= tol then return result(true) end
	return result(false, "maxSteps")
end

function ItemPower.findBand(evalW, lnStart, halfWidth, band, maxSteps, bounds)
	band, maxSteps = band or {0.35, 0.65}, maxSteps or 8
	local lo, hi = lnStart - halfWidth, lnStart + halfWidth
	if bounds then lo, hi = math.max(lo, bounds[1]), math.min(hi, bounds[2]) end
	local v = math.clamp(lnStart, lo, hi)
	local best
	for _ = 1, maxSteps do
		local w = evalW(v)
		if not best or math.abs(w - 0.5) < math.abs(best.w - 0.5) then best = {lnf = v, w = w, inBand = false} end
		if w >= band[1] and w <= band[2] then return {lnf = v, w = w, inBand = true} end
		if w > band[2] then lo = v else hi = v end -- too easy: a bigger value lowers W
		v = (lo + hi) / 2
	end
	return best
end

-- ── one cell: an item against the reference at refStage(g) ───────────────────────────────────────────────────────────────

local LN2 = math.log(2)
local CELL_DEFAULTS = {n = 300, n1 = 100, seedBase = 3000000, dither = 0.10, ditherBase = 7000000, halfWidth = math.log(8),
	tol = 0.02, maxSteps = 9, widen = {math.log(1 / 16), math.log(4096)}, maxStepsWide = 10}

local function withDefaults(opts, defaults)
	local o = table.clone(defaults)
	for k, v in opts or {} do o[k] = v end
	return o
end

local function seedList(base, n)
	local s = table.create(n)
	for j = 1, n do s[j] = base + j end
	return s
end

local function meanRounds(r) return (r.roundsWinSum + r.roundsLossSum) / r.n end

function ItemPower.measureCell(itemSpec, refSpec, g, opts)
	opts = withDefaults(opts, CELL_DEFAULTS)
	local stage = ItemPower.refStage(g)
	local seeds, seeds1 = seedList(opts.seedBase, opts.n), seedList(opts.seedBase, opts.n1)
	local fights = 0
	local function batch(spec, list, f, m)
		local r = Fight.batch(spec, g, list, {enemyScale = f, damageMult = m, stage = stage, dither = opts.dither, ditherBase = opts.ditherBase})
		fights += r.n
		return r
	end
	local itemFighter = Fight.prepare(Fight.newState(itemSpec), g)
	local refFighter = Fight.prepare(Fight.newState(refSpec), g)

	-- 1. the enemy scale that puts the item near W = 0.5, starting where the features put x = 0
	local x0 = FightModel.features(itemFighter, stage).x
	local band = ItemPower.findBand(function(lnf) return batch(itemSpec, seeds1, math.exp(lnf), 1).wins / opts.n1 end,
		x0 / 2, opts.halfWidth)
	local f = math.exp(band.lnf)

	-- 2. the item's win rate on the full seed list
	local item = batch(itemSpec, seeds, f, 1)
	local wItem, turnsItem = item.wins / item.n, meanRounds(item)

	-- 3. the reference's damage multiplier with the same seeds and dither, bracketed around the features' prediction
	local lnPred = FightModel.features(itemFighter, stage, {enemyScale = f}).x - FightModel.features(refFighter, stage, {enemyScale = f}).x
	local turnsAt = {}
	local function refW(lnm)
		local r = batch(refSpec, seeds, f, math.exp(lnm))
		turnsAt[lnm] = meanRounds(r)
		return r.wins / r.n
	end
	local b = ItemPower.bisect(refW, wItem, lnPred - LN2, lnPred + LN2, opts.tol, opts.maxSteps,
		{opts.widen[1], opts.widen[2], maxSteps = opts.maxStepsWide})
	local turnsRef = turnsAt[b.lnHi]
	return {f = f, inBand = band.inBand, wItem = wItem, m = b.lnValue and math.exp(b.lnValue), lnPred = lnPred, lnLo = b.lnLo, lnHi = b.lnHi,
		steps = b.steps, evals = b.evals, fights = fights, converged = b.converged, widened = b.widened,
		quantized = turnsItem < 5 or turnsRef < 5, reason = b.reason, turnsItem = turnsItem, turnsRef = turnsRef}
end

-- ── bosses: "effectively N × its stats" ──────────────────────────────────────────────────────────────────────────────────

-- the fields that make a boss a mechanic boss (fight.lua's list), in a fixed order
local M_FIELDS = {"Phases", "RegenPct", "RegenFlat", "ExecutionTimer", "GasField", "BirdCage", "LogiaResistance",
	"ShadowStealPenalty", "EnergySteriods", "DyingBlaze", "ScalingAntiDodge", "PlayerMissChance"}
local PLAIN_MOVE = {Type = true, Name = true, DamageMult = true}

-- Phases = {} (truthy, empty): no ≤30% enrage (CombatResolver ~774) and no phase shift
function ItemPower.plainCopy(stage)
	local c = table.clone(stage)
	for _, field in M_FIELDS do c[field] = nil end
	c.ShadowReclaimTarget, c.NoWinRounds = nil, nil
	if stage.Phases ~= nil then c.Phases = {} end
	if stage.Pattern then
		c.Pattern = {}
		for i, mv in stage.Pattern do c.Pattern[i] = {Type = mv.Type, Name = mv.Name, DamageMult = mv.DamageMult} end
	end
	return c
end

local function hasMoveExtras(stage)
	for _, mv in stage.Pattern or {} do
		for k in mv do
			if not PLAIN_MOVE[k] then return true end
		end
	end
	return false
end

local BOSS_DEFAULTS = {n = 400, n1 = 100, seedBase = 5000000, dither = 0.10, ditherBase = 7000000, tol = 0.02, maxSteps = 9,
	mBounds = {math.log(1 / 64), math.log(4096)}, fBounds = {math.log(1 / 16), math.log(64)}}

function ItemPower.context(g) return if g <= 22 then "early" elseif g <= 68 then "mid" else "late" end

function ItemPower.measureBoss(g, opts)
	opts = withDefaults(opts, BOSS_DEFAULTS)
	local entry = Fight.stages()[g] or error("ItemPower.measureBoss: no stage g = " .. tostring(g), 2)
	local real, plain = entry.data, ItemPower.plainCopy(entry.data)
	local spec = ItemPower.CONTEXTS[ItemPower.context(g)]
	local seeds, seeds1 = seedList(opts.seedBase, opts.n), seedList(opts.seedBase, opts.n1)
	local fights = 0
	local function batch(stage, list, f, m)
		local r = Fight.batch(spec, g, list, {enemyScale = f, damageMult = m, stage = stage, dither = opts.dither, ditherBase = opts.ditherBase})
		fights += r.n
		return r
	end

	-- 1. the player's damage multiplier that puts the real boss near W = 0.5 (findBand wants a decreasing W: pass 1 − W)
	local x = FightModel.features(Fight.prepare(Fight.newState(spec), g), real).x
	local lnSpan = opts.mBounds[2] - opts.mBounds[1]
	local band = ItemPower.findBand(function(lnm) return 1 - batch(real, seeds1, 1, math.exp(lnm)).wins / opts.n1 end,
		-x, lnSpan, nil, nil, opts.mBounds)
	local m = math.exp(band.lnf)

	-- 2. the real boss at that m
	local r = batch(real, seeds, 1, m)
	local wReal, turnsReal = r.wins / r.n, meanRounds(r)

	-- 3. the plain boss's scale f with the same win rate: N = f. W_plain(f) is shared by every field below (memo).
	local plainW, plainTurns = {}, {}
	local function lossPlain(lnf)
		if plainW[lnf] == nil then
			local p = batch(plain, seeds, math.exp(lnf), m)
			plainW[lnf], plainTurns[lnf] = p.wins / p.n, meanRounds(p)
		end
		return 1 - plainW[lnf]
	end
	local function scaleFor(w)
		return ItemPower.bisect(lossPlain, 1 - w, opts.fBounds[1], opts.fBounds[2], opts.tol, opts.maxSteps)
	end
	local b = scaleFor(wReal)

	-- 4. per-field ablation: the plain copy with one mechanic restored, matched back to the plain scale
	local fields = {}
	local restore = {}
	for _, field in M_FIELDS do
		if real[field] ~= nil then table.insert(restore, field) end
	end
	if hasMoveExtras(real) then table.insert(restore, "moveExtras") end
	for _, field in restore do
		local s = table.clone(plain)
		if field == "moveExtras" then
			s.Pattern = real.Pattern
		else
			s[field] = real[field]
			if field == "ShadowStealPenalty" then s.ShadowReclaimTarget = real.ShadowReclaimTarget end
		end
		local wf = batch(s, seeds, 1, m)
		local bf = scaleFor(wf.wins / wf.n)
		fields[field] = {N = bf.lnValue and math.exp(bf.lnValue), converged = bf.converged, w = wf.wins / wf.n, reason = bf.reason}
	end

	return {g = g, name = entry.name, N = b.lnValue and math.exp(b.lnValue), lnLo = b.lnLo, lnHi = b.lnHi, converged = b.converged,
		reason = b.reason, inBand = band.inBand, m = m, wReal = wReal, turnsReal = turnsReal, turnsTarget = {10, 20},
		turnsInTarget = turnsReal >= 10 and turnsReal <= 20, turnsPlain = plainTurns[b.lnHi], fields = fields, fights = fights}
end

-- ── P3.6: the catalog, one item's six cells, auto-blind, aggregation, violations ───────────────────────────────────────────

local RARITIES = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"}
local RANK = {}
for i, r in RARITIES do RANK[r] = i end
ItemPower.LADDER = {Common = 1.00, Uncommon = 1.08, Rare = 1.17, Epic = 1.30, Legendary = 1.45, Mythical = 1.62, Secret = 1.85}
-- Common 1.00 to Mythical 1.25, geometric (phase 2); gear has no Secret item
ItemPower.GEAR_LADDER = {Common = 1.00, Uncommon = 1.0456, Rare = 1.0934, Epic = 1.1433, Legendary = 1.1954, Mythical = 1.25}
ItemPower.HAKI_BLIND = {"Armament Guard", "Observation Read"} -- DamagePercent 0: the loadout rule never equips them (Must 7)

local ROLLED = {{"Fruit", PD.Fruits}, {"Style", PD.Styles}, {"Weapon", PD.Weapons}, {"Bloodline", PD.Bloodlines}}
local IGNORED = {"CritBonus", "SpeedBonus", "AntiDodgeBonus", "DodgeBonus", "DefenseBonus"} -- _applyEquipmentBonuses reads DMG/HP only
local SHOP_STACKS = {"EternalStrength", "EternalVitality", "CriticalEye", "DodgeMastery", "DefenseWall", "SpeedDemon", "AntiDodgeMastery"}
local SHOP_PLUS, SPEED_DEMON_PER_LEVEL = 5, 3

function ItemPower.catalog()
	local list = {}
	local function add(e)
		e.statsOnly, e.ignoredStats = e.statsOnly or false, e.ignoredStats or {}
		e.key = e.category .. ":" .. e.name .. (e.suffix or "")
		e.speed, e.lightningSpeed = e.speed or 0, e.lightningSpeed or false
		table.insert(list, e)
	end
	local function rolled(category, item, statsOnly)
		add({category = category, name = item.Name, rarity = item.Rarity, statsOnly = statsOnly, suffix = if statsOnly then "#stats" else nil,
			speed = (item.Bonuses or {}).SpeedBonus, lightningSpeed = item.Passive ~= nil and item.Passive.Type == "LightningSpeed"})
	end
	for _, c in ROLLED do
		for _, item in c[2] do rolled(c[1], item, false) end
	end
	for _, item in PD.Equipment do
		local ignored = {}
		for _, f in IGNORED do
			if (item.Bonuses or {})[f] ~= nil then table.insert(ignored, f) end
		end
		add({category = "Gear", name = item.Name, rarity = item.Rarity, slot = item.Slot, ignoredStats = ignored,
			speed = (item.Bonuses or {}).SpeedBonus})
	end
	for _, member in PD.Crew do
		add({category = "Crew", name = member.Name, speed = (member.Bonuses or {}).SpeedBonus})
	end
	for _, stack in SHOP_STACKS do
		add({category = "Shop", name = stack, suffix = "+" .. SHOP_PLUS, levels = SHOP_PLUS,
			speed = if stack == "SpeedDemon" then SPEED_DEMON_PER_LEVEL * SHOP_PLUS else 0})
	end
	add({category = "Shop", name = "VeteranInstinct"})
	for _, c in ROLLED do
		if c[1] == "Fruit" or c[1] == "Weapon" then
			for _, item in c[2] do rolled(c[1], item, true) end
		end
	end
	return list
end

local function copySpec(spec)
	local c = table.clone(spec)
	for _, k in {"build", "gear", "crew", "haki", "upgrades", "shop"} do
		if spec[k] then c[k] = table.clone(spec[k]) end
	end
	return c
end

function ItemPower.entrySpec(entry, contextName)
	local base = ItemPower.CONTEXTS[contextName] or error("ItemPower.entrySpec: unknown context " .. tostring(contextName), 2)
	local spec = copySpec(base)
	local cat = entry.category
	if cat == "Gear" then
		spec.gear = spec.gear or {}
		spec.gear[entry.slot] = entry.name
	elseif cat == "Crew" then
		spec.crew = {entry.name}
	elseif cat == "Shop" then
		spec.shop = spec.shop or {}
		spec.shop[entry.name] = if entry.levels then (spec.shop[entry.name] or 0) + entry.levels else true
	else
		spec.build[cat] = entry.name
		-- the stats-only arm: the item is active, but only the reference loadout is equipped (no skill, no passive)
		if entry.statsOnly then spec.skills = Fight.loadout(Fight.newState(base)) end
	end
	return spec
end

-- the six cells of one item: each context's normal and boss reference enemy (opts.contexts / opts.kinds narrow that list, for
-- smoke runs). Returns the Entry plus cells and autoBlind.
function ItemPower.measureItem(entry, opts)
	local r = table.clone(entry)
	r.cells, r.autoBlind = {}, {}
	for _, ctx in (opts and opts.contexts) or {"early", "mid", "late"} do
		for _, kind in (opts and opts.kinds) or {"normal", "boss"} do
			local c = ItemPower.measureCell(ItemPower.entrySpec(entry, ctx), ItemPower.CONTEXTS[ctx], ItemPower.ENEMIES[ctx][kind], opts)
			c.context, c.kind = ctx, kind
			table.insert(r.cells, c)
		end
		r.autoBlind[ctx] = ItemPower.autoBlind(entry, ctx)
	end
	return r
end

-- ── auto-blind (static, Must 7) ──────────────────────────────────────────────────────────────────────────────────────────

function ItemPower.autoBlindFrom(ownSkills, loadout, picked)
	local equipped = {}
	for _, n in loadout do equipped[n] = true end
	local blind = {}
	for _, n in ownSkills do
		if not equipped[n] or (picked[n] or 0) == 0 then table.insert(blind, n) end
	end
	return {blind = blind, allBlind = #ownSkills > 0 and #blind == #ownSkills}
end

function ItemPower.autoBlind(entry, contextName)
	local own, seen = {}, {}
	if not entry.statsOnly then
		for _, sd in PD.Skills do
			if sd.SourceType == entry.category and sd.SourceName == entry.name and not seen[sd.Name] then
				seen[sd.Name] = true
				table.insert(own, sd.Name)
			end
		end
	end
	if #own == 0 then return {blind = {}, allBlind = false} end
	local fighter = Fight.prepare(Fight.newState(ItemPower.entrySpec(entry, contextName)), ItemPower.ENEMIES[contextName].normal)
	local _, picked = FightModel.rotation(fighter.skillDefs, math.floor(fighter.ps.CooldownReduction or 0))
	return ItemPower.autoBlindFrom(own, fighter.skills, picked)
end

-- ── aggregation ──────────────────────────────────────────────────────────────────────────────────────────────────────────

local function geoMean(xs)
	local sum, logSum = 0, 0
	for _, x in xs do
		sum += x
		logSum += math.log(x)
	end
	return math.exp(logSum / #xs)
end

local function median(xs)
	local s = table.clone(xs)
	table.sort(s)
	local n = #s
	return if n % 2 == 1 then s[(n + 1) / 2] else (s[n / 2] + s[n / 2 + 1]) / 2
end

-- the comparison group: violations and the rarity median compare within a gear slot; the budget pools all of Gear
local function groupOf(it) return if it.category == "Gear" then "Gear:" .. tostring(it.slot) else it.category end
local function comparable(it) return it.m ~= nil and it.rarity ~= nil and not it.statsOnly and RANK[it.rarity] ~= nil end

local LN_LENGTH, LN_BUDGET, LN_GEAR_BUDGET = math.log(1.25), math.log(1.08), math.log(1.0456)

-- seLn is the repeatability se (P3.6 runner); the flag thresholds here are fixed, so aggregate does not use it.
function ItemPower.aggregate(records, seLn)
	local items, byKey = {}, {}
	for _, r in records do
		local used, bad, byCtx, longCells = {}, 0, {}, 0
		local quantized = false
		for _, c in r.cells do
			if c.converged ~= false and c.m then
				table.insert(used, c)
				byCtx[c.context] = byCtx[c.context] or {}
				table.insert(byCtx[c.context], c.m)
				if c.turnsItem and c.turnsRef and math.abs(math.log(c.turnsItem / c.turnsRef)) > LN_LENGTH then longCells += 1 end
				if c.quantized or (c.turnsItem or math.huge) < 5 or (c.turnsRef or math.huge) < 5 then quantized = true end
			else
				bad += 1
			end
		end
		local it = {key = r.key or (r.category .. ":" .. r.name), category = r.category, slot = r.slot, name = r.name, rarity = r.rarity,
			statsOnly = r.statsOnly or false, cells = #used, nonconverged = bad, contextM = {}, autoBlindSkills = {},
			speed = r.speed or 0, lightningSpeed = r.lightningSpeed or false, flags = {}}
		local function flag(f) table.insert(it.flags, f) end
		if #used > 0 then
			local ms = {}
			for i, c in used do ms[i] = c.m end
			it.m = geoMean(ms)
		end
		for ctx, ms in byCtx do it.contextM[ctx] = geoMean(ms) end
		if bad > 0 then flag("nonconverged") end
		if #used > 0 and longCells * 2 >= #used then flag("different_length") end
		if quantized then flag("quantized") end
		if r.ignoredStats and #r.ignoredStats > 0 then flag("ignored_stats") end
		if r.autoBlind then
			local all, any = true, false
			for ctx, ab in r.autoBlind do
				any = true
				if #ab.blind > 0 then it.autoBlindSkills[ctx] = ab.blind end
				if not ab.allBlind then all = false end
			end
			if any and all then flag("auto_blind") end
		end
		table.insert(items, it)
		byKey[it.key] = it
	end

	local rarityBuckets, commons = {}, {} -- [group][rarity] = {m}; commons[Gear or category] = {m}
	for _, it in items do
		if comparable(it) then
			local g = groupOf(it)
			rarityBuckets[g] = rarityBuckets[g] or {}
			rarityBuckets[g][it.rarity] = rarityBuckets[g][it.rarity] or {}
			table.insert(rarityBuckets[g][it.rarity], it.m)
			if it.rarity == "Common" then
				commons[it.category] = commons[it.category] or {}
				table.insert(commons[it.category], it.m)
			end
		end
	end
	for _, it in items do
		if comparable(it) then
			local bucket = rarityBuckets[groupOf(it)][it.rarity]
			if #bucket >= 3 then
				it.vsRarityMedian = it.m / median(bucket)
				if it.vsRarityMedian > 1.25 then table.insert(it.flags, "high_outlier") end
				if it.vsRarityMedian < 0.80 then table.insert(it.flags, "low_outlier") end
			end
			local isGear = it.category == "Gear"
			local common = commons[it.category]
			local step = (if isGear then ItemPower.GEAR_LADDER else ItemPower.LADDER)[it.rarity]
			if common and step then
				it.vsBudget = it.m / (median(common) * step)
				local limit = if isGear then LN_GEAR_BUDGET else LN_BUDGET
				if math.abs(math.log(it.vsBudget)) > limit then
					table.insert(it.flags, if it.vsBudget > 1 then "over_budget" else "under_budget")
				end
			end
		end
		local stats = byKey[it.key .. "#stats"]
		if not it.statsOnly and it.m and stats and stats.m then it.skillShare = it.m / stats.m end
	end
	return items
end

-- ── rarity-order violations (§4) ─────────────────────────────────────────────────────────────────────────────────────────

local GROUP_ORDER = {"Fruit", "Style", "Weapon", "Bloodline", "Gear:Hat", "Gear:Armor", "Gear:Boots", "Gear:Accessory"}

local function groups(items)
	local by = {}
	for _, it in items do
		if comparable(it) then
			local g = groupOf(it)
			by[g] = by[g] or {}
			table.insert(by[g], it)
		end
	end
	return by
end

-- the violation also holds in at least 2 of the 3 contexts' geometric means
local function holdsInContexts(item, lower)
	local n = 0
	for _, ctx in {"early", "mid", "late"} do
		local a, b = item.contextM and item.contextM[ctx], lower.contextM and lower.contextM[ctx]
		if a and b and a < b then n += 1 end
	end
	return n >= 2
end

function ItemPower.violations(items, seLn)
	local by, list, summary = groups(items), {}, {}
	for _, g in GROUP_ORDER do
		local members = by[g] or {}
		for _, it in members do
			local maxLower
			for _, o in members do
				if RANK[o.rarity] < RANK[it.rarity] then
					if not maxLower or o.m > maxLower.m then maxLower = o end
				end
			end
			if maxLower and it.m < maxLower.m then
				local gap = math.log(maxLower.m / it.m)
				table.insert(list, {group = g, item = it.name, rarity = it.rarity, m = it.m,
					maxLower = {name = maxLower.name, rarity = maxLower.rarity, m = maxLower.m, cells = maxLower.cells, nonconverged = maxLower.nonconverged},
					cells = it.cells, nonconverged = it.nonconverged, gapLn = gap,
					significant = gap > 2 * math.sqrt(2) * seLn, robust = holdsInContexts(it, maxLower)})
			end
		end
		-- §4's rule per adjacent pair of the rarities the group has: the weakest higher item beats the strongest lower one
		local ext = {}
		for _, it in members do
			local e = ext[it.rarity] or {min = it, max = it}
			if it.m < e.min.m then e.min = it end
			if it.m > e.max.m then e.max = it end
			ext[it.rarity] = e
		end
		local prev
		for _, r in RARITIES do
			if ext[r] then
				if prev then
					table.insert(summary, {group = g, hi = r, lo = prev, minHi = {name = ext[r].min.name, m = ext[r].min.m},
						maxLo = {name = ext[prev].max.name, m = ext[prev].max.m}, holds = ext[r].min.m > ext[prev].max.m})
				end
				prev = r
			end
		end
	end
	table.sort(list, function(a, b)
		if a.group ~= b.group then return a.group < b.group end
		if RANK[a.rarity] ~= RANK[b.rarity] then return RANK[a.rarity] < RANK[b.rarity] end
		return a.item < b.item
	end)
	return {list = list, ruleSummary = summary}
end

-- per group and rarity: the median m against Common's and the ladder (Gear pooled over its four slots, as the budget does)
function ItemPower.ladderTable(items)
	local by = {}
	for _, it in items do
		if comparable(it) then
			by[it.category] = by[it.category] or {}
			by[it.category][it.rarity] = by[it.category][it.rarity] or {}
			table.insert(by[it.category][it.rarity], it.m)
		end
	end
	local rows = {}
	for _, g in {"Fruit", "Style", "Weapon", "Bloodline", "Gear"} do
		local common = by[g] and by[g].Common and median(by[g].Common)
		for _, r in RARITIES do
			local ms = by[g] and by[g][r]
			if ms then
				local med = median(ms)
				table.insert(rows, {group = g, rarity = r, count = #ms, median = med, ratioToCommon = common and med / common,
					ladder = (if g == "Gear" then ItemPower.GEAR_LADDER else ItemPower.LADDER)[r]})
			end
		end
	end
	return rows
end

-- pairs[i] = {ln m, ln m'} (one item, disjoint seeds): the sample SD of the differences; one measurement's se is that / √2
-- meanDiff = mean(ln m − ln m′): the SD centres it away, so a bias between the two measurements shows only here.
function ItemPower.repeatability(pairs)
	local n, sum, sq = #pairs, 0, 0
	if n < 2 then error("ItemPower.repeatability: needs at least 2 pairs, got " .. n, 2) end
	local d = {}
	for i, p in pairs do
		d[i] = p[1] - p[2]
		sum += d[i]
	end
	local mean = sum / n
	for _, x in d do sq += (x - mean) ^ 2 end
	local sd = math.sqrt(sq / (n - 1))
	return {sdLn = sd, seLn = sd / math.sqrt(2), meanDiff = mean, items = n}
end

return ItemPower
