-- Economy.lua (ModuleScript, ReplicatedStorage/Shared)
-- The one place economic numbers live (spec section 8, component 1). Pure: no state writes, no os.time, no math.random.
-- Phase 5.1: knobs + pure functions. NOTHING in the game requires this module yet; later 5.x tasks wire it in.
-- Sources: tools/sim/designs/week.json (owner's one-week design) first, then spec section 14 ("s14"), then P5.0c.
-- PROVISIONAL = a ruling not confirmed by the owner. Stats here are in the units the spec uses (Beli, seconds, minutes).
-- Stubs (error when called) are filled by later tasks: stageThreat/floorThreat 5.3, jobRate/incomeMults 5.4a,
-- upgradeCost/bestUpgrade 5.5b, rollWeights/itemOdds 5.6.

local Economy = {}

Economy.K = {
	nominal = { I0 = 5, g = 2.6 }, -- s14: Beli/s at the start, growth per arc (nominal: only sets how big numbers look)

	rebirth = {
		mult = 1.3,            -- week.json rebirth.mult
		prestige = 3,          -- week.json rebirth.prestige: rebirths that multiply power; New World opens after this many
		paradiseMult = 1.15,   -- s14 / ParadiseRebirthRules.ATKBonus
		skipMargin = 2,        -- week.json rebirth.skipMargin: skip a replayed stage when power >= 2x its threat (PROVISIONAL figure)
		pointsPerNewStage = 4, -- week.json rebirth.creditsPerNewStage
		rerollsPerCategory = 5, -- today's ActionRebirth code (+5 per category; its comment says +1)
		-- Owner: rebirth N needs the arc BOSS of this global stage cleared (37 Desert Kingdom, 49 Shipwright City, 68 Great Prison).
		gates = { 37, 49, 68 },
		-- Owner: dungeon-depth points and the "new floors" gate apply only AFTER the final arc is beaten (knobs kept for then).
		gateNewFloors = 10,    -- PROVISIONAL
		floorsPerRecord = 5,   -- PROVISIONAL
		paradiseBountyReq = 50000000, -- PROVISIONAL: today's ParadiseRebirthRules.NeedBounty; the Paradise Rebirth keeps a Bounty requirement
	},

	offline = { -- week.json sources.offlineRate / offlineCapH (caps and VIP rates PROVISIONAL per STATE.md)
		free = { rate = 0.5, capH = 4 },
		vip = { rate = 0.6, capH = 8 },
		vipPlus = { rate = 0.75, capH = 12 },
	},
	afkPay = 1, -- week.json sources.afkPay: online-but-idle pays the full job rate

	timeOnlyCap = { gems = 30, bloodline = 2, bpXp = 12000 }, -- per UTC day; s14 (PROVISIONAL); 12000 BP XP = 1 tier

	sources = { -- seconds of current income (s14)
		fishCast = 4,
		stageFirst = 180, stageRepeat = 20,
		bossFirst = 900,
		floorBase = 60, floorGrowth = 0.05, -- floor f pays 60 * (1 + 0.05 * f)
		crew = { 720, 2400, 4320 },         -- 1 h / 3 h / 8 h missions
		dailyStreakPerDay = 600,            -- day N pays N * 600
	},

	prices = { -- minutes of current income (s14)
		upgradeL1 = 0.5, upgradeMax = 180,
		gear = { Common = 5, Uncommon = 10, Rare = 20, Epic = 40, Legendary = 90, Mythical = 180 },
		restockSec = 600,
		beliPack = 120,
	},

	-- s4 endpoints; middle steps PROVISIONAL (Common..Secret / Common..Mythical)
	rarityBudget = { 1.00, 1.08, 1.17, 1.30, 1.45, 1.62, 1.85 },
	gearBudget = { 1.00, 1.04, 1.08, 1.12, 1.18, 1.25 },

	caps = { crit = 0.65, critMult = 1.75, dodge = 0.55, defense = 0.75 },
	maxRounds = 40, -- PROVISIONAL

	gacha = { -- s14
		weights = { 44, 28, 17.5, 8, 2.0, 0.45, 0.05 }, -- Common..Secret
		hardPity = { Legendary = 50, Mythical = 260, Secret = 3000 },
		luckBase = 1, luckSlope = 2, -- luck = 1 + 2 * (dry / hardPity)^2
		gemsPerRoll = 10,
	},

	determination = { perLoss = 0.04, perQuarter = 0.08, cap = 0.50 }, -- s14
	start = { dmg = 25, hp = 250, crit = 0.05, speed = 100 }, -- s14
	onboarding = { -- s14 first session
		fight1Beli = 100, firstUpgradeCost = 60, firstUpgradeDmg = 0.20, firstFishBeli = 40, firstBossBeli = 1500,
		guaranteedMin = { Fruit = "Rare", Style = "Uncommon", Weapon = "Uncommon", Bloodline = "Uncommon" },
	},
	bands = { -- week.json: wall targets by arc range (a wall is "at most" this long)
		{ arcs = { 1, 3 }, wallMax = { min = 5 } },
		{ arcs = { 4, 9 }, wallMax = { min = 20 } },
		{ arcs = { 10, 13 }, wallMax = { sessions = 1 } },
		{ arcs = { 14, 18 }, wallMax = { days = 0.5 } },
	},
	rebirthShop = {}, -- filled in 5.5b
}

local K = Economy.K
local RARITY = { Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7 }

-- ── story index ──────────────────────────────────────────────────────────────────────────────────────────────────────────
-- global stage index = position across the arcs in file order (93 stages in 18 arcs); data is read lazily and cached
local arcs, offsets, total, arcByName
local function load()
	if arcs then return end
	local list = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs")).Arcs
	local off, n, byName = {}, 0, {}
	for a, arc in list do off[a] = n; n += #arc.Stages; byName[arc.Arc] = a end
	arcs, offsets, total, arcByName = list, off, n, byName
end

function Economy.stageIndex(arcIdx, stageId)
	load()
	local arc = arcs[arcIdx]
	if not arc then error("Economy.stageIndex: no arc " .. tostring(arcIdx), 2) end
	for pos, s in arc.Stages do
		if s.Id == stageId then return offsets[arcIdx] + pos end
	end
	error("Economy.stageIndex: no stage " .. tostring(stageId) .. " in arc " .. arcIdx, 2)
end

-- index (1..93) -> arc number, position in the arc (1-based), stage count of the arc
function Economy.arcOf(index)
	load()
	if index < 1 or index > total then error("Economy.arcOf: index out of range " .. tostring(index), 2) end
	for a = #arcs, 1, -1 do
		if index > offsets[a] then return a, index - offsets[a], #arcs[a].Stages end
	end
end

-- global index of the highest stage cleared THIS run (Story.Progress resets on rebirth); 0 on a fresh run
function Economy.arcProgress(state)
	load()
	local progress = state.Story and state.Story.Progress
	if not progress then return 0 end
	for a = #arcs, 1, -1 do
		local p = progress[arcs[a].Arc]
		if p and (p.HighestStageCleared or 0) > 0 then return offsets[a] + p.HighestStageCleared end
	end
	return 0
end

-- ── value curve ──────────────────────────────────────────────────────────────────────────────────────────────────────────
-- Beli/s at progress p (a global stage index): I0 * g^(arc-1), log-interpolated by stage inside the arc
function Economy.income(p)
	local a, pos, n = Economy.arcOf(math.max(p, 1))
	return K.nominal.I0 * K.nominal.g ^ (a - 1 + (pos - 1) / n)
end

-- 2 significant digits (half up), never below 10
function Economy.roundPrice(n)
	if n < 10 then return 10 end
	local scale = 10 ^ (math.floor(math.log10(n)) - 1)
	return math.floor(n / scale + 0.5) * scale
end

function Economy.price(minutes, p)
	return Economy.roundPrice(minutes * 60 * Economy.income(p))
end

-- ── power ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
function Economy.rarityBudget(r) return K.rarityBudget[RARITY[r] or r] or error("Economy.rarityBudget: unknown rarity " .. tostring(r), 2) end
function Economy.gearBudget(r) return K.gearBudget[RARITY[r] or r] or error("Economy.gearBudget: unknown rarity " .. tostring(r), 2) end

function Economy.capStat(name, v)
	local cap = K.caps[name]
	return if cap and v > cap then cap else v
end

function Economy.defenseReduction(def)
	return math.min(def / (def + 100), K.caps.defense)
end

-- s4: power = EDPS x EHP. stats = {dmg, hp, crit?, dodge?, def?, rotation?}; speed is a separate threshold check, not in the product
function Economy.power(stats)
	local crit = Economy.capStat("crit", stats.crit or K.start.crit)
	local dodge = Economy.capStat("dodge", stats.dodge or 0)
	local edps = stats.dmg * (stats.rotation or 1) * (1 + crit * (K.caps.critMult - 1))
	local ehp = stats.hp / (1 - dodge) / (1 - Economy.defenseReduction(stats.def or 0))
	return edps * ehp
end

-- ── rebirth, offline, daily caps, determination ─────────────────────────────────────────────────────────────────────────
function Economy.legacy(rebirths, paradise)
	return K.rebirth.mult ^ math.min(rebirths, K.rebirth.prestige) * (if paradise then K.rebirth.paradiseMult else 1)
end

-- tier: "free" | "vip" | "vipPlus"; rate = the job's Beli/s
function Economy.offlinePay(rate, awaySec, tier)
	local t = K.offline[tier or "free"] or error("Economy.offlinePay: unknown tier " .. tostring(tier), 2)
	return rate * t.rate * math.min(math.max(awaySec, 0), t.capH * 3600)
end

-- kind: "gems" | "bloodline" | "bpXp". Not wired yet; assumed state shape (PROVISIONAL, 5.4 decides):
-- state.TimeOnly = {Day = <UTC day number>, gems = used, bloodline = used, bpXp = used}; a stale Day means nothing used today.
function Economy.timeOnlyRemaining(state, kind, day)
	local cap = K.timeOnlyCap[kind] or error("Economy.timeOnlyRemaining: unknown kind " .. tostring(kind), 2)
	local t = state.TimeOnly
	local used = if t and t.Day == day then (t[kind] or 0) else 0
	return math.max(0, cap - used)
end

-- bonus (0..cap) on the power product after stuckSec on a wall of targetSec: 0 up to the target, then +8% per completed quarter
-- of the target beyond it and +4% per loss. The 1e-9 keeps float noise on a whole quarter from losing it (as Model.determination).
function Economy.determination(losses, stuckSec, targetSec)
	if stuckSec <= targetSec then return 0 end
	local d = K.determination
	local q = math.floor((stuckSec - targetSec) / (targetSec / 4) + 1e-9)
	return math.min(d.cap, q * d.perQuarter + losses * d.perLoss)
end

-- ── stubs (later tasks) ─────────────────────────────────────────────────────────────────────────────────────────────────
for name, task in { stageThreat = "5.3", floorThreat = "5.3", jobRate = "5.4a", incomeMults = "5.4a",
	upgradeCost = "5.5b", bestUpgrade = "5.5b", rollWeights = "5.6", itemOdds = "5.6" } do
	Economy[name] = function() error("Economy." .. name .. " is not built yet (task " .. task .. ")", 2) end
end

return Economy
