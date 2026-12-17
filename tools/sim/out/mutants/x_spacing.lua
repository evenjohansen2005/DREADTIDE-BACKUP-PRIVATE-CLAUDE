-- model.lua: the paper model of the economy overhaul (phase 2): a closed-form, expected-value model of the spec
-- (docs/superpowers/specs/2026-10-25-economy-design.md, v5; "§n" below is its section n) driven by one knob table.
-- Plan: docs/superpowers/plans/2026-10-25-economy-phase2.md. Context: docs/superpowers/agent-context.md.
--
-- PURE: no Roblox objects, no Lune APIs, no require, no clock, no random numbers. The inputs are a knob table and the
-- StoryArcs data table, which the caller passes in. It runs unchanged under Lune (tools/sim/lune/run.luau) and in Studio.
-- Power is kept in log space: the model stores ln m, m = the per-axis multiplier (§4); it exponentiates only to display.
--
-- This file so far: Model.knobs, Model.setKnob, Model.stages (P2.1); income, prices and rewards (P2.2); gacha wait chains and
-- the best-rarity distribution (P2.3); player schedules, income-hours, roll supply and the day's lump payments (P2.4); the
-- power components: training lines, build and gear ladders, legacy, the Rebirth Shop (P2.5); the target timeline: a time for every
-- stage, the rebirth schedule and the replay lock (P2.6). The rest arrives in P2.7 onwards.
-- Where the spec is silent and the code is the authority (what a rebirth keeps, the Rebirth Shop), the line cites the file.
-- Every choice the spec leaves open is marked "-- Ruling:" with its one-line reason.

local Model = {}

-- A fresh deep copy on every call: the table is built here, so no caller can alias another's knobs.
function Model.knobs()
	-- Rebirth Shop, copied from src/ServerScriptService/Server/Actions/ActionRebirthShop.lua (costs, maxima) with the effects of
	-- BuildCalculator's rebirth-shop block. Stacking items cost cost + level*step and go to level max; one-time items cost
	-- `cost`, step 0, max 1. effect/per = the model-unit effect per level (see the plan's Rebirth Shop table); "none" = not in
	-- the power product or folded elsewhere. wired = false: the code sets _JobSpeedMult/_CrewSpeedMult but nothing reads them.
	-- Ruling: the stat stacks become separate multipliers (1 + 0.05n); today they add into dmgBonus/hpBonus.
	local function stack(cost, step, effect, per)
		return {cost = cost, step = step, max = 20, effect = effect, per = per, wired = true}
	end
	local function once(cost, effect, per, wired)
		return {cost = cost, step = 0, max = 1, effect = effect, per = per, wired = wired ~= false}
	end
	local rebirthShop = {
		EternalStrength  = stack(10, 15, "damage", 0.05),   -- damage x (1 + 0.05n)
		EternalVitality  = stack(15, 15, "hp", 0.05),       -- HP x (1 + 0.05n)
		BeliMastery      = stack(15, 10, "income", 0.05),   -- all income x (1 + 0.05n). Ruling: all income, not only fights
		CriticalEye      = stack(20, 15, "crit", 0.01),     -- crit +1% per n (cap 65%)
		DodgeMastery     = stack(20, 15, "dodge", 0.01),    -- dodge +1% per n (cap 55%)
		DefenseWall      = stack(20, 15, "defense", 2),     -- defense +2 per n, EHP x (def+100)/100 (cap 75% reduction)
		XPMastery        = stack(15, 10, "none", 0),        -- XP is folded into the training lines
		AntiDodgeMastery = stack(20, 15, "none", 0),        -- anti-dodge is not in the power product (§4)
		SpeedDemon       = stack(15, 10, "none", 0),        -- speed is not in the power product (§4)
		GemPack          = once(50, "rolls", 3.75),         -- +150 gems = 15 rolls once = 3.75 per category
		JobEfficiency1   = once(50, "jobRate", 1 / 0.9, false),    -- job, AFK and offline income x 1/0.9 (jobs 10% faster)
		JobEfficiency2   = once(150, "jobRate", 1 / 0.75, false),  -- x 1/0.75; replaces JE1, not on top (BuildCalculator:497)
		CrewMaster       = once(200, "crewRate", 1 / 0.75, false), -- crew income x 1/0.75 (missions 25% faster)
		FishAutoCast     = once(100, "fishCooldown", 1),    -- fish cooldown -1 s (floor 3 s)
		KeepT1Upgrades   = once(250, "keepT1", 1),          -- rebirth.keepT1Frac = 1
		RerollFortune    = once(250, "rollsPerRebirth", 1), -- +1 roll per category per rebirth
		AutoUpgrade      = once(400, "autoUpgrade", 1),     -- buys while AFK (the idler)
		VeteranInstinct  = once(75, "none", 0),             -- not in the power product
		LuckyFisher      = once(75, "none", 0),             -- folded
		BountyHunter     = once(100, "none", 0),            -- Bounty gates are assumed met
		HakiProdigy      = once(300, "none", 0),            -- Haki XP is folded into the training lines
	}
	rebirthShop.JobEfficiency2.requires = "JobEfficiency1"  -- ActionRebirthShop.lua: Requires = "JobEfficiency1"

	-- Ruling: events, the friend boost and crew power bonuses are 0 in the paper model (events are timed and optional; the friend
	-- boost belongs to the speed budget, §2, phase 6; crew power bonuses are measured with item power in phase 3), so K has no knob for them.
	return {
		nominal  = {I0 = 5, g = 2.6},                                  -- §14 nominal scale; g is cosmetic (§3)
		player   = {damage = 25, hp = 250, critChance = 0.05, critMult = 1.75, critCap = 0.65, dodgeCap = 0.55, defCap = 0.75}, -- §14, §4
		ladder   = {Common = 1.00, Uncommon = 1.08, Rare = 1.17, Epic = 1.30, Legendary = 1.45, Mythical = 1.62, Secret = 1.85}, -- §4
		-- §4 Common 1.00 .. Mythical 1.25; 4 slots = Pools.Equipment Hat/Armor/Boots/Accessory.
		-- Ruling: gear rarities interpolate geometrically (Uncommon 1.0456 .. Mythical 1.25) because §4 gives only the two ends;
		-- a Secret gear item counts as Mythical because Pools.Equipment has no Secret items.
		gear     = {slots = 4, top = 1.25},
		weights  = {Common = 44, Uncommon = 28, Rare = 17.5, Epic = 8, Legendary = 2.0, Mythical = 0.45, Secret = 0.05}, -- §14 (sum 100)
		hardPity = {Legendary = 50, Mythical = 260, Secret = 3000},    -- §14
		luck     = {strength = 2, power = 2},                          -- §14: weight x (1 + 2 (dry/H)^2)
		firstRoll = {Fruit = "Rare", Style = "Uncommon", Weapon = "Uncommon", Bloodline = "Uncommon"}, -- §14 first-roll floors, from N >= 1
		firstSessionRolls = {count = 10, minutes = 10},                -- §14 "about 10 rolls in the first 10 minutes"
		sources  = {
			afkPay = 1,                                                -- §3 AFK earns 1x the job (owner-fixed)
			storyFirstMin = 3, storyRepeatSec = 20, bossFirstMin = 15, -- §14
			-- Ruling: play time per floor is one fight (1 min), because a dungeon floor is one fight.
			dungeonFloorMin = 1, dungeonDepthBonus = 0.05, dungeonFloorPlayMin = 1, -- §14: 1 min x (1 + 0.05 x floor)
			crew = {{hours = 1, min = 12}, {hours = 3, min = 40}, {hours = 8, min = 72}}, -- §14 missions: hours -> income-minutes paid
			fishCastSec = 4, fishCooldownSec = 5, fishCooldownFloorSec = 3, -- §14; 5 s base and 3 s floor = BuildCalculator ~454/494
			-- §14. The jackpots are INSIDE the 4 s fishCast mean (an average cast already includes them), never a source on top of it:
			-- these two only set how often a jackpot shows up (the jackpotEveryMin check).
			jackpot10x = 1 / 300, jackpot50x = 1 / 3000,
			offlineRate = 0.25, offlineCapH = {free = 4, vip = 8, vipPlus = 12}, -- §3, §14 (owner-fixed)
			streakMinPerDayN = 10, streakCycle = 7,                    -- §14 day N gives N x 10 min, N rolls per category
		},
		prices   = {
			-- Ruling: 40 levels, today's MaxLevel (Progression.lua). Level n costs c1 * r^(n-1) minutes, r = (180/0.5)^(1/39).
			upgradeL1Min = 0.5, upgradeMaxMin = 180, upgradeMaxLevel = 40, -- §14
			gearShopMin = {Common = 5, Uncommon = 10, Rare = 20, Epic = 40, Legendary = 90, Mythical = 180}, -- §14
			-- Ruling: rebirthMin = 360 income-minutes (§14 "about 6 h of income at the gate arc"): the next 360 income-minutes earned
			-- before a scheduled rebirth are saved instead of invested, then lost. Priced in current income, which is the gate-arc
			-- price because every type rebirths at its gate.
			restockMin = 10, rebirthMin = 360, robuxPackMin = 120,     -- §14; §3 (Robux pack about 2 h)
		},
		-- §14 split. Ruling: 3 lines per axis, identical in cost and effect (today's 3 damage/HP upgrade tiers; §4 treats Training as
		-- one power law; phase 3 measures the split). Line 1 of each axis is the T1 line (Combat Manual, Iron Will). Haki and
		-- Physical are folded into these lines. All lines are open at base; the scenario "tier unlocks" opens T2 at 6 arcs and T3 at 15.
		-- k = false until solved (P2.7): a sentinel, because a nil key would make setKnob("training.k") fail.
		training = {linesPerAxis = 3, k = false, finalMult = 2000,
			lineTier = {1, 2, 3}, tierUnlockArc = {0, 6, 15}, tierUnlocks = false}, -- Progression.lua tiers
		rebirth  = {
			mult = 1.30, prestige = 5, paradiseMult = 1.15,            -- §14, §2
			creditsPer = 10, creditBoost = 5, extraRebirths = 2,       -- ActionRebirth.lua ~99-102: 10 x N + RebirthCreditBoost; §6 each rebirth
			-- creditBoost 5: Rebirth Credit Boost is a one-time T2 upgrade reset with T2. Ruling: every rebirth happens past arc 6 (T2
			-- open) where its price is trivial, so every rebirthing player re-buys it. extraRebirths 2: rebirths 6-7 give credits only.
			rollsPer = 5, keepT1Frac = 0.25, t1LinesPerAxis = 1,       -- ActionRebirth.lua ~137-140 (+5 rerolls), ~87-96 (25% of T1, floored)
			replayFirstClear = true,                                   -- ActionFight.lua ~211: first-clear pays whenever HighestStageCleared < stageId
			keepTraining = false,                                      -- scenario only, not the game's rule
		},
		rebirthShop = rebirthShop,                                     -- ActionRebirthShop.lua
		-- Ruling: Determination is a bonus on the power product (§2/§4), so it adds 0.5 * ln(1 + det) to ln m per axis (a bonus on
		-- the product P = m^2 splits evenly over the two axes), and only at bosses. det = +12% per completed quarter of the target
		-- beyond the target (perQuarter 0.08 + one loss x perLoss 0.04), capped at +50% (§14).
		determination = {perLoss = 0.04, perQuarter = 0.08, cap = 0.50, lossesPerQuarter = 1, bossesOnly = true}, -- §14, §4
		-- Ruling: bosses get wallFill = 0.5 of their band's maximum wall, because §7's walls are "at most", so the median is half.
		-- Normal stages take at least 1 online minute (one fight). firstBossMin = 8 is §7. The scenario "wallFill 1" uses §2's wording.
		-- Ruling: replayLock keeps new-stage target times out of the replay windows after each rebirth, because the anchor follows the
		-- rebirthing regular player and a replay re-clears old stages instead of advancing the frontier (§2 Paradise in one run is a
		-- separate check). newWorldLock: no stage above arc 13 before Paradise (§2).
		timeline = {wallFill = 0.5, minStageMin = 1, firstBossMin = 8, newWorldLock = true, replayLock = true},
		-- §7 walls (owner-fixed): arcs 1-3 at most 5 min, 4-9 a session, 10-13 a day, 14-18 3 days.
		bands    = {{arcs = {1, 3}, wallMax = {min = 5}}, {arcs = {4, 9}, wallMax = {sessions = 1}},
			{arcs = {10, 13}, wallMax = {days = 1}}, {arcs = {14, 18}, wallMax = {days = 3}}},
		paradiseLastArc = 13,                                          -- §2 Paradise = arcs 1-13
		ownerFixed = {"sources.afkPay", "sources.offlineRate", "sources.offlineCapH", "bands"}, -- §2/§3, §3/§7, §2/§7

		-- Player types, base values only; P2.4's Model.schedule derives onlineH = activeH + afkH, sessionH = onlineH / gaps and
		-- gapH = (24 - onlineH) / gaps. Ruling: the schedules are chosen so that the income-hours match §5's paper estimates
		-- (active ~11, regular ~5.5, casual ~1.6): income-h/day = activeH x 1.8 + afkH x 1 + offline = 11.0, 5.6, 9.9, 1.6.
		-- gaps = sessions (offline gaps) per day. The idler is "online but idle" (§2). The spender is the regular plus a package (P2.10b).
		types    = {
			active  = {activeH = 5, afkH = 0, gaps = 2},
			regular = {activeH = 2, afkH = 0, gaps = 2},
			idler   = {activeH = 0.5, afkH = 8, gaps = 1},
			casual  = {activeH = 1 / 3, afkH = 0, gaps = 1},
		},

		-- Roll supply per category per day, as rules; the per-type totals (30.5 / 25.5 / 10.375 / 7.58) come from P2.4.
		-- Ruling: §14 gives only the regular player's numbers, so each source is scaled by the hours that produce it. Gems and
		-- playtime scale with active hours; AFK contributes only the capped trickle (§2: AFK gems, Bloodline rolls and BP XP share one
		-- daily cap, so idlers never out-roll active players). Playtime while AFK is not on §3's capped list, so the owner may rule
		-- otherwise; active-only is the conservative default. All four categories share one supply (§5 allows per-pool tables later).
		-- "full x min(1, h/fullH)": the source's §14 value at fullH hours.
		supply   = {
			streakRollsPerDayN = 1,                                    -- §14 day N gives N rolls per category (mean 4 over the 7-day cycle)
			challenges = {full = 11, fullActiveH = 2},                 -- §14
			playtime   = {full = 6, fullActiveH = 3},                  -- §14
			battlePass = {full = 2, fullActiveH = 2},                  -- §14
			activeDrops = {perActiveH = 1},                            -- §14 fishing + dungeons, 1 per active hour
			afkTrickle = {full = 1, fullAfkH = 4},                     -- §14 cap: min(1, afkH/4)
			gems       = {full = 2.5, fullActiveH = 2},                -- §14
		},

		-- Milestone targets (§7), per type, in days unless noted. Forms: {lo, hi} = a range (the anchor is its midpoint);
		-- {about} = "day N" or "about N", passing within +-checks.aboutTolerance (Ruling: the owner accepted these as rough first
		-- values); {max = {onlineH | sessions | days = n}} = an upper bound ("first hour", "first session", "day 1", "day 2");
		-- false = no target. Ruling: a month counts as 30 days, week w covers days 7w-6..7w.
		targets  = {
			arc3         = {active = {max = {onlineH = 1}}, regular = {max = {sessions = 1}}, idler = {max = {days = 1}}, casual = {max = {days = 2}}},
			firstRebirth = {active = {lo = 1, hi = 2}, regular = {lo = 3, hi = 5}, idler = {about = 5}, casual = {lo = 8, hi = 14}}, -- regular: arc 6-8
			arc13        = {active = {about = 4}, regular = {lo = 12, hi = 16}, idler = {about = 20}, casual = {lo = 36, hi = 56}},
			paradise     = {active = {about = 5}, regular = {lo = 18, hi = 20}, idler = {about = 28}, casual = false}, -- prestige 5 + Paradise
			final        = {active = {about = 7}, regular = {lo = 21, hi = 28}, idler = {about = 35}, casual = {about = 90}},
		},

		-- Other numeric checks; P2.10a's rows test against these.
		checks = {
			legendaryPerDay = {2, 5}, mythicalEveryDays = {5, 9}, secretPityMinDays = 90,   -- §7; "several months" >= 3 months: Ruling
			secretPer90DaysMax = 5, mythicalPityRatio = 1.5,                                 -- §2 "a few times in a lifetime": Ruling; §5
			spenderMythicalDays = {1, 2}, spenderSpeed = {2, 3}, spenderWallRatio = {0.35, 0.65}, -- §7; "about half": Ruling
			activeIdle = {1.5, 2}, beliHeldDays = 1, casualSessionMin = 20,                  -- §3, §7
			replayRatioMax = 0.25, replayCrossArc = {6, 8},                                  -- §7
			rhythmMedianMin = 3, rhythmP90Min = 10, rhythmArcs1to3Min = 1,                   -- §7
			gracefulMax = 2.5, maxValue = 1e15, minReward = 10,                              -- §7
			errorKnobStep = 0.10, errorMaxShift = 0.20, efficiencyMax = 3, buildSpread = {2, 3}, -- §7
			wallsDetMax = 2, trainOnlyMax = 2, jackpotEveryMin = 15,                         -- §7
			oneRunMaxFactor = 2,                                                             -- §2 Paradise in one run: Ruling (the 2x wall rule)
			finalBossHP = {40e6, 60e6}, bossTurns = {10, 20},                                -- §14
			climbSplit = {training = 2000, build = 6, legacy = 4.3, gear = 2, tolerance = 0.25}, -- §14
			aboutTolerance = 0.15,                                                           -- Ruling
		},

		-- Scenarios; P2.11 re-solves k, re-anchors and re-predicts for each: setKnob every path in `set`.
		scenarios = {
			{name = "KeepT1Upgrades owned", set = {["rebirth.keepT1Frac"] = 1}},
			{name = "JobEfficiency wired", set = {["rebirthShop.JobEfficiency1.wired"] = true, ["rebirthShop.JobEfficiency2.wired"] = true, ["rebirthShop.CrewMaster.wired"] = true}},
			{name = "no first-clear on replay", set = {["rebirth.replayFirstClear"] = false}},
			{name = "wallFill 1", set = {["timeline.wallFill"] = 1}},
			{name = "tier unlocks", set = {["training.tierUnlocks"] = true}},
			{name = "rebirth keeps training", set = {["rebirth.keepTraining"] = 1}}, -- not the game's rule
		},
	}
end

-- A numeric path segment addresses an array knob ("sources.crew.1.min") when the node has no string key of that name.
local function segKey(node, seg)
	if node[seg] == nil and string.match(seg, "^%d+$") then return tonumber(seg) end
	return seg
end

-- Set one knob by dot path ("rebirth.keepT1Frac", "rebirthShop.JobEfficiency1.wired", "sources.crew.1.min"). Errors, naming
-- the path, when a segment is unknown. Errors with "owner-fixed" when the path is one of K.ownerFixed, under one, or a PARENT
-- of one ("sources" would replace sources.afkPay), unless opts.owner is true (only the sensitivity analysis passes it).
-- The K.ownerFixed list itself is never settable, not even with opts.owner: emptying it would unlock every owner-fixed knob.
function Model.setKnob(K, path, value, opts)
	if type(path) ~= "string" or path == "" then error("setKnob: bad path " .. tostring(path), 2) end
	if path == "ownerFixed" or string.sub(path, 1, 11) == "ownerFixed." then
		error('setKnob: "' .. path .. '" is the owner-fixed list itself and cannot be changed', 2)
	end
	if not (opts and opts.owner) then
		for _, fixed in K.ownerFixed do
			local inside = path == fixed or string.sub(path, 1, #fixed + 1) == fixed .. "."
			if inside or string.sub(fixed, 1, #path + 1) == path .. "." then
				error('setKnob: "' .. path .. '" is owner-fixed (' .. (if inside then fixed else "it contains " .. fixed) .. ")", 2)
			end
		end
	end
	local segs = string.split(path, ".")
	local node = K
	for i = 1, #segs - 1 do
		node = node[segKey(node, segs[i])]
		if type(node) ~= "table" then error('setKnob: unknown knob "' .. path .. '" (no "' .. segs[i] .. '")', 2) end
	end
	local last = segKey(node, segs[#segs])
	if node[last] == nil then error('setKnob: unknown knob "' .. path .. '" (no "' .. segs[#segs] .. '")', 2) end
	node[last] = value
end

-- The story as a flat list in story order. storyArcs = the StoryArcs module table (its .Arcs array); K supplies the bands and
-- the Paradise edge. Stage = {index, arc, id, name, isBoss, special = "survival"?, band = 1..4, newWorld}.
-- Ruling: a stage is special when it has NoWinRounds. §4 lists survival/cutscene stages; bosses with special mechanics (Phases,
-- GasField, BirdCage, ...) keep an anchored threat and are measured in phase 3. Specials are found by data, so arc 13 stage 7
-- (also "The Light Admiral", a normal stage) is not caught by name.
function Model.stages(storyArcs, K)
	local list = {}
	for a, arc in storyArcs.Arcs do
		local band
		for b, def in K.bands do
			if a >= def.arcs[1] and a <= def.arcs[2] then band = b; break end
		end
		if not band then error("stages: arc " .. a .. " is in no band of K.bands", 2) end
		for _, s in arc.Stages do
			table.insert(list, {
				index = #list + 1, arc = a, id = s.Id, name = s.Name, isBoss = s.IsBoss == true,
				special = if (s.NoWinRounds or 0) > 0 then "survival" else nil,
				band = band, newWorld = a > K.paradiseLastArc,
			})
		end
	end
	return list
end

-- Value curve: income, prices, rewards (P2.2) ----------------------------------------------------------------------------
-- Prices and rewards are stored in income-minutes; Beli appears only here, through income(), so g stays cosmetic (§3).

-- Beli per second in arc `arc`: I0 * g^(arc-1), the nominal scale of §14.
-- Ruling: no in-arc interpolation, because the job is the income and only bosses change the job; this also keeps g exactly cosmetic.
function Model.income(K, arc)
	return K.nominal.I0 * K.nominal.g ^ (arc - 1)
end

-- Round to 2 significant digits, half up (§7: prices are rounded to 2 significant digits). n <= 0 comes back unchanged.
function Model.roundPrice(n)
	if n <= 0 then return n end
	local scale = 10 ^ (math.floor(math.log10(n)) - 1)
	return math.floor(n / scale + 0.5) * scale
end

-- A price of `minutes` income-minutes at arc `arc`, in Beli.
function Model.priceBeli(K, minutes, arc)
	return Model.roundPrice(minutes * 60 * Model.income(K, arc))
end

-- Upgrade level n costs c1 * r^(n-1) minutes: level 1 costs upgradeL1Min, level Lmax costs upgradeMaxMin (§14), so
-- r = (max/c1)^(1/(Lmax-1)). A one-level ladder has no growth.
function Model.upgradeShape(K)
	local p = K.prices
	local r = if p.upgradeMaxLevel > 1 then (p.upgradeMaxMin / p.upgradeL1Min) ^ (1 / (p.upgradeMaxLevel - 1)) else 1
	return {c1 = p.upgradeL1Min, r = r, Lmax = p.upgradeMaxLevel}
end

function Model.upgradeCost(K, level)
	local s = Model.upgradeShape(K)
	return s.c1 * s.r ^ (level - 1)
end

-- Minutes to buy levels 1..n of a line: c1 (r^n - 1) / (r - 1), or c1 n when r = 1.
function Model.costSum(c1, r, n)
	if r == 1 then return c1 * n end
	return c1 * (r ^ n - 1) / (r - 1)
end

-- The continuous inverse of costSum: how many levels `minutes` buys. ln(1 + minutes (r - 1) / c1) / ln r, or minutes / c1 when r = 1.
function Model.levelsFor(c1, r, minutes)
	if r == 1 then return minutes / c1 end
	return math.log(1 + minutes * (r - 1) / c1) / math.log(r)
end

-- The only function that turns a reward into income-minutes (§14 "Income sources"); the trajectory and the predictions call it.
-- kind: storyFirst, storyRepeat, bossFirst, fishCast, or one that takes `arg`: dungeonFloor (the floor), crew (the mission's
-- hours: 1, 3 or 8), streakDay (N, 1..7). `arc` is accepted so callers pass the same arguments everywhere, and ignored: minutes
-- do not depend on the arc (or on g). Fractional: Beli is kept fractional and rounded only for display (§3).
-- Returns PRE-multiplier minutes: shop income items (BeliMastery, wired JobEfficiency and CrewMaster) change the rate at which
-- minutes are earned, not these amounts. streakDay does not wrap: the caller maps the calendar day onto 1..streakCycle first.
function Model.rewardMinutes(K, kind, arc, arg)
	local s = K.sources
	if kind == "storyFirst" then return s.storyFirstMin end
	if kind == "storyRepeat" then return s.storyRepeatSec / 60 end
	if kind == "bossFirst" then return s.bossFirstMin end
	if kind == "fishCast" then return s.fishCastSec / 60 end
	if kind == "dungeonFloor" or kind == "streakDay" or kind == "crew" then
		if type(arg) ~= "number" then error("rewardMinutes: " .. kind .. " needs a number as its fourth argument", 2) end
		if kind == "dungeonFloor" then return s.dungeonFloorMin * (1 + s.dungeonDepthBonus * arg) end -- 1 min x (1 + 0.05 x floor)
		if kind == "streakDay" then return s.streakMinPerDayN * arg end                              -- day N gives N x 10 min
		for _, mission in s.crew do
			if mission.hours == arg then return mission.min end
		end
		error("rewardMinutes: no crew mission of " .. arg .. " hours", 2)
	end
	error("rewardMinutes: unknown kind " .. tostring(kind), 2)
end

-- The last arc of the story, read from the last band so there is one source for the arc count.
local function lastArc(K)
	return K.bands[#K.bands].arcs[2]
end

-- {[arc] = {upgrade = {[level] = {min, beli}}, gearShop = {[rarity] = {min, beli}}, restock, rebirth, robuxPack}}, arcs 1..18.
function Model.priceTable(K)
	local shape = Model.upgradeShape(K)
	local function priced(arc, minutes)
		return {min = minutes, beli = Model.priceBeli(K, minutes, arc)}
	end
	local result = {}
	for arc = 1, lastArc(K) do
		local row = {upgrade = {}, gearShop = {}}
		for level = 1, shape.Lmax do
			row.upgrade[level] = priced(arc, shape.c1 * shape.r ^ (level - 1))
		end
		for rarity, minutes in K.prices.gearShopMin do
			row.gearShop[rarity] = priced(arc, minutes)
		end
		row.restock = priced(arc, K.prices.restockMin)
		row.rebirth = priced(arc, K.prices.rebirthMin)
		row.robuxPack = priced(arc, K.prices.robuxPackMin)
		result[arc] = row
	end
	return result
end

-- Ruling: the dungeon floors listed in rewardTable are the milestone-like ones; any other floor is rewardMinutes(K, "dungeonFloor", arc, floor).
local TABLE_FLOORS = {1, 10, 25, 50, 100}

-- {[arc] = {storyFirst, storyRepeat, bossFirst, fishCast = {min, beli}, dungeonFloor = {[floor]}, crew = {[hours]}, streakDay = {[N]}}}.
-- Rewards are not rounded (Beli is fractional inside, §3).
function Model.rewardTable(K)
	local result = {}
	for arc = 1, lastArc(K) do
		local function paid(kind, arg)
			local minutes = Model.rewardMinutes(K, kind, arc, arg)
			return {min = minutes, beli = minutes * 60 * Model.income(K, arc)}
		end
		local row = {dungeonFloor = {}, crew = {}, streakDay = {}}
		for _, kind in {"storyFirst", "storyRepeat", "bossFirst", "fishCast"} do
			row[kind] = paid(kind)
		end
		for _, floor in TABLE_FLOORS do
			row.dungeonFloor[floor] = paid("dungeonFloor", floor)
		end
		for _, mission in K.sources.crew do
			row.crew[mission.hours] = paid("crew", mission.hours)
		end
		for day = 1, K.sources.streakCycle do
			row.streakDay[day] = paid("streakDay", day)
		end
		result[arc] = row
	end
	return result
end

-- Gacha: exact wait chains and the best-rarity distribution (P2.3) ---------------------------------------------------------
-- Ruling: renormalisation gives the top tiers exactly w x luck / 100 and scales the four lower tiers down together, so their
-- conditional shares (w / 97.5) never change; each tier's chance then depends only on its own counter and the chain is
-- one-dimensional (§5 says only "renormalised so the lower tiers shrink").
-- Ruling: each top tier has its own dry counter and hard pity; §5's "resets when Legendary+ lands" describes the Legendary
-- counter, because §14's luck uses each tier's hardPity and with one shared counter Mythical luck could never exceed x1.07.
-- Ruling: the pity roll is drawn normally and upgraded to the pity tier if it came out lower, so the H-th roll is certain and
-- higher tiers keep their natural chance on it.
-- Ruling: the Secret chain is exact; the Mythical and Legendary chains are exact in their own dry streak with the higher tiers
-- folded in at their exact long-run rate q. The independent review's joint Monte Carlo (3M rolls, exact reset and pity rules)
-- gave L+ 24.99 and M+ 128.28 against the folded 24.89 and 127.8: the fold error is about 0.5%. Phase 4 measures the joint process.
-- Ruling: "X a day" and "every N days" targets count exact-tier pulls (exactTierWait), pity targets count this-tier-or-better
-- (the chains), because the inventory shows exact tiers and the pity bar counts this-tier-or-better.
-- Ruling: the best item a category has ever rolled is kept (bestAtLeast). Today a roll replaces the active item and keeping
-- the old one needs a manual STORE (ActionReroll ~148-150); the owner's choose-the-slot flow (§12) makes keeping the best the norm.

-- Rarity order, lowest first (§14 weights). The tiers with a K.hardPity entry have a chain; the others are "lower".
local TIERS = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"}

-- §14 luck: a top tier's weight x (1 + strength (d/H)^power) after d dry rolls on its own counter.
function Model.luck(K, d, H)
	return 1 + K.luck.strength * (d / H) ^ K.luck.power
end

-- The wait for a tier or better, exact in its own dry counter d = 0..H-1: hazard h(d) = min(1, p lambda(d) + q), and 1 on the
-- H-th roll (pity). q is the higher tiers' folded rate (a constant hazard); luckOn = false gives lambda = 1.
-- S[n] = P(wait > n) for n = 0..H (S[H] = 0); pmf[n] = P(wait = n) for n = 1..H; mean = S[0] + ... + S[H-1].
function Model.tierChain(K, p, H, q, luckOn)
	local S, pmf, mean = {[0] = 1}, {}, 0
	for d = 0, H - 1 do
		local h = if d == H - 1 then 1 else math.min(1, p * (if luckOn then Model.luck(K, d, H) else 1) + q)
		mean += S[d]
		pmf[d + 1] = S[d] * h
		S[d + 1] = S[d] * (1 - h)
	end
	return {S = S, pmf = pmf, mean = mean}
end

-- The three this-tier-or-better chains (Secret exact, then Mythical with Secret folded in, then Legendary with Mythical+ folded
-- in), the fold's bracket (the higher tiers at luck x1 and at the full x(1 + strength), as a constant hazard: it leaves out
-- pity spikes, so it is a bracket, not a bound) and lowerShare[T] = the share of tiers T..Epic among the lower tiers.
function Model.gacha(K)
	local w, H = K.weights, K.hardPity
	local function chain(tier, q)
		return Model.tierChain(K, w[tier] / 100, H[tier], q, true)
	end
	local function bracket(tier, higherWeight)
		return {lo = chain(tier, (1 + K.luck.strength) * higherWeight / 100).mean, hi = chain(tier, higherWeight / 100).mean}
	end
	local secret = chain("Secret", 0)
	local mythical = chain("Mythical", 1 / secret.mean)
	local legendary = chain("Legendary", 1 / mythical.mean)
	local lowerShare, lowerSum, above = {}, 0, 0
	for _, tier in TIERS do
		if not H[tier] then lowerSum += w[tier] end
	end
	for i = #TIERS, 1, -1 do
		if not H[TIERS[i]] then
			above += w[TIERS[i]]
			lowerShare[TIERS[i]] = above / lowerSum
		end
	end
	return {
		Legendary = legendary, Mythical = mythical, Secret = secret,
		bracket = {Mythical = bracket("Mythical", w.Secret), Legendary = bracket("Legendary", w.Mythical + w.Secret)},
		lowerShare = lowerShare,
	}
end

local POVER_DAYS = {1, 2, 5, 7, 10, 14, 30, 60, 90, 120}

-- A chain in rolls and in days at rollsPerDay (per category). quantile(x) = min{n : 1 - S(n) >= x};
-- pOver[X] = P(wait > X days) = S(floor(X R)), 0 from H on. The 1e-9 keeps an exact product from losing a roll to rounding
-- (2.3 x 90 is 206.99999999999997 in floating point, and the day-90 mark is roll 207).
function Model.waitStats(chain, rollsPerDay)
	local S = chain.S
	local function quantile(x)
		for n = 0, #chain.pmf do
			if 1 - S[n] >= x then return n end
		end
	end
	local p10, p50, p90 = quantile(0.1), quantile(0.5), quantile(0.9)
	local pOver = {}
	for _, X in POVER_DAYS do
		pOver[X] = S[math.floor(X * rollsPerDay + 1e-9)] or 0
	end
	return {mean = chain.mean, p10 = p10, p50 = p50, p90 = p90, meanDays = chain.mean / rollsPerDay,
		p10Days = p10 / rollsPerDay, p50Days = p50 / rollsPerDay, p90Days = p90 / rollsPerDay, pOver = pOver}
end

-- The mean interval between pulls of exactly `tier`: 1 / (1/mean_T+ - 1/mean_next+); the top tier has no next.
function Model.exactTierWait(gacha, tier)
	local nextChain = gacha[TIERS[table.find(TIERS, tier) + 1]]
	return 1 / (1 / gacha[tier].mean - (if nextChain then 1 / nextChain.mean else 0))
end

-- {[tier] = P(best >= tier after N rolls)} in one category. Top tiers: 1 - S_T(N). Lower tiers: 1 - S_L(N) (1 - s'_T)^N, exact
-- under the renormalisation (given no Legendary+, each roll's lower tier has its fixed conditional share). Tiers up to the
-- category's first-roll floor are 1 from N >= 1; N = 0 is Common only (empty slots count as Common). Fractional N interpolates
-- linearly between floor(N) and ceil(N), never rounded. bestFrom takes the floor's index directly (1 = no floor, for gear).
local function bestFrom(gacha, floorAt, N)
	if not (N >= 0) then error("bestAtLeast: N must be >= 0, got " .. tostring(N), 3) end -- S[n] or 0 would read a negative N as certain
	local function atRolls(n)
		local result, sL = {}, gacha.Legendary.S[n] or 0
		for i, tier in TIERS do
			if n == 0 then
				result[tier] = if i == 1 then 1 else 0
			elseif i <= floorAt then
				result[tier] = 1
			elseif gacha[tier] then
				result[tier] = 1 - (gacha[tier].S[n] or 0)
			else
				result[tier] = 1 - sL * (1 - gacha.lowerShare[tier]) ^ n
			end
		end
		return result
	end
	local lo, hi = math.floor(N), math.ceil(N)
	local a = atRolls(lo)
	if hi > lo then
		local b, f = atRolls(hi), N - lo
		for tier, v in a do
			a[tier] = v + f * (b[tier] - v)
		end
	end
	return a
end

function Model.bestAtLeast(K, gacha, category, N)
	local floorAt = table.find(TIERS, K.firstRoll[category]) or error("bestAtLeast: no first-roll floor for " .. tostring(category), 2)
	return bestFrom(gacha, floorAt, N)
end

-- Player types: sessions, income-hours, roll supply (P2.4) -----------------------------------------------------------------
-- The clock is u, a player type's ONLINE hours. A day has `gaps` sessions of sessionH online hours (a session plays its active
-- minutes first, then its AFK minutes) and each session after the run's first is preceded by one offline gap.
-- Ruling: offline and crew pay for a gap are credited at the start of the session after it, the streak at the first session of each
-- day, and day 1 gets nothing before its first gap. Smoothing the same income over online time from u = 0 overstated the first
-- session about 2.4x (review must-fix 7); the daily totals are the same either way.
-- The shop reaches this section through FishAutoCast only. Income items (BeliMastery, wired JobEfficiency/CrewMaster) scale the
-- rate at which income-minutes are earned, so the trajectory applies them, not the hours counted here.

Model.TYPES = {"active", "regular", "idler", "casual"}

-- The day-1 streak is claimed at the end of the first session, "u = sessionH-": this far (in hours) before the end, so it sorts
-- strictly before the next session's lumps and a consumer that applies events in order of u credits it after the last minute played.
local BEFORE_END = 1e-9

-- A table with every roll category set to n (the categories are K.firstRoll's keys).
local function perCategory(K, n)
	local result = {}
	for category in K.firstRoll do
		result[category] = n
	end
	return result
end

-- Offline pay for one gap, in income-hours: min(gapH, cap) x offlineRate (§3). capKey: "free" (default), "vip" or "vipPlus".
function Model.offlinePay(K, gapH, capKey)
	local cap = K.sources.offlineCapH[capKey or "free"]
	if cap == nil then error("offlinePay: unknown cap " .. tostring(capKey), 2) end
	return math.min(gapH, cap) * K.sources.offlineRate
end

-- Crew income-minutes for one gap: the longest mission that fits in it (one crew slot; nothing runs while online), 0 when the gap
-- is shorter than the shortest mission. Ruling: 8 h from an 8 h gap, else 3 h from 3 h (the plan's rule), else 1 h from 1 h.
local function crewMinPerGap(K, gapH)
	local bestHours, minutes = 0, 0
	for _, mission in K.sources.crew do
		-- 1e-9: float noise on a computed mission length or gap must not drop a mission that fits exactly
		if mission.hours <= gapH + 1e-9 and mission.hours > bestHours then
			bestHours, minutes = mission.hours, Model.rewardMinutes(K, "crew", 1, mission.hours)
		end
	end
	return minutes
end

-- The streak day (1..streakCycle) a calendar day pays. The cycle wraps HERE, before rewardMinutes: day 8 pays day 1 again.
local function streakDay(K, day)
	return (day - 1) % K.sources.streakCycle + 1
end

-- The schedule of a player type: {activeH, afkH, onlineH, gaps, sessionH, gapH, activeMult, incomeHours, crewHours,
-- streakHoursAvg, totalIncomeHours, rolls, sessionStarts(day), isActive(u)}. `shop` = {[item] = level}; only FishAutoCast counts.
-- incomeHours is the §5 basis a day: activeH x activeMult + afkH x afkPay + the offline pay of every gap. crewHours and
-- streakHoursAvg are the extras beside it (the streak averaged over its cycle). rolls = per category per day, averaged.
function Model.schedule(K, typeName, shop)
	local t = K.types[typeName]
	if not t then error("schedule: unknown player type " .. tostring(typeName), 2) end
	local s, sup = K.sources, K.supply
	local activeH, afkH, gaps = t.activeH, t.afkH, t.gaps
	local onlineH = activeH + afkH
	if not (gaps >= 1 and gaps % 1 == 0 and onlineH > 0 and onlineH <= 24) then
		error("schedule: " .. typeName .. " needs a whole number of gaps >= 1 and 0 < onlineH <= 24 (gaps " .. tostring(gaps) .. ", onlineH " .. tostring(onlineH) .. ")", 2)
	end
	local sessionH, gapH = onlineH / gaps, (24 - onlineH) / gaps

	-- Ruling: a 4 s cast every 5 s is 1.8x the job (§3's 1.5-2x band); fights and dungeons replace casts at the same rate.
	-- FishAutoCast takes 1 s off the cooldown and the code floors it at 3 s (BuildCalculator), which gives 2.33, outside the band.
	local cooldown = Model.shopEffects(K, {FishAutoCast = shop and shop.FishAutoCast}).fishCooldown
	local activeMult = 1 + s.fishCastSec / cooldown

	local streakMinSum, streakRollSum = 0, 0
	for n = 1, s.streakCycle do
		streakMinSum += Model.rewardMinutes(K, "streakDay", 1, n)
		streakRollSum += n * sup.streakRollsPerDayN
	end
	local incomeHours = activeH * activeMult + afkH * s.afkPay + gaps * Model.offlinePay(K, gapH)
	local crewHours = gaps * crewMinPerGap(K, gapH) / 60
	local streakHoursAvg = streakMinSum / s.streakCycle / 60

	-- "full x min(1, h / fullH)": the source's §14 value at fullH hours (see K.supply). The total is summed in a fixed order.
	local rolls = {
		streak = streakRollSum / s.streakCycle,
		challenges = sup.challenges.full * math.min(1, activeH / sup.challenges.fullActiveH),
		playtime = sup.playtime.full * math.min(1, activeH / sup.playtime.fullActiveH),
		battlePass = sup.battlePass.full * math.min(1, activeH / sup.battlePass.fullActiveH),
		activeDrops = sup.activeDrops.perActiveH * activeH,
		afkTrickle = sup.afkTrickle.full * math.min(1, afkH / sup.afkTrickle.fullAfkH),
		gems = sup.gems.full * math.min(1, activeH / sup.gems.fullActiveH),
	}
	rolls.total = rolls.streak + rolls.challenges + rolls.playtime + rolls.battlePass + rolls.activeDrops + rolls.afkTrickle + rolls.gems

	local activePerSession = activeH / gaps
	return {
		activeH = activeH, afkH = afkH, onlineH = onlineH, gaps = gaps, sessionH = sessionH, gapH = gapH,
		activeMult = activeMult, incomeHours = incomeHours, crewHours = crewHours, streakHoursAvg = streakHoursAvg,
		totalIncomeHours = incomeHours + crewHours + streakHoursAvg, rolls = rolls,
		-- session j of day d starts at (d-1) onlineH + (j-1) sessionH
		sessionStarts = function(day)
			if not (day >= 1 and day % 1 == 0) then error("sessionStarts: day must be a whole number >= 1, got " .. tostring(day), 2) end
			local starts = {}
			for j = 1, gaps do
				starts[j] = (day - 1) * onlineH + (j - 1) * sessionH
			end
			return starts
		end,
		-- the first activeH / gaps hours of each session are active, the rest AFK (no AFK: always active, whatever rounding says).
		-- A session start can land a hair below a multiple of sessionH (8.55 % 0.45 = 0.4499999999999993): that is the next start.
		isActive = function(u)
			local pos = u % sessionH
			return afkH == 0 or pos < activePerSession or sessionH - pos < 1e-9
		end,
	}
end

-- The lump payments of a day, in order of u: {{u, incomeMin, rolls = {[category] = n}, kind}}, kind = "streak" | "offline" | "crew".
-- Offline and crew pay come at each session start after a gap, the streak at the first session of the day. Day 1 has none before
-- its first gap (its first session), and its streak is claimed at the end of that session. Active income and the rolls that
-- arrive over time (active drops, the AFK trickle, the first-session rolls) are not lumps, so they are not here.
function Model.dayEvents(K, sched, day)
	local events = {}
	local function add(u, kind, incomeMin, rolls)
		table.insert(events, {u = u, incomeMin = incomeMin, rolls = rolls, kind = kind})
	end
	local n = streakDay(K, day)
	local streakMin = Model.rewardMinutes(K, "streakDay", 1, n)
	local streakRolls = n * K.supply.streakRollsPerDayN
	local offlineMin = Model.offlinePay(K, sched.gapH) * 60
	local crewMin = crewMinPerGap(K, sched.gapH)
	for j, u in sched.sessionStarts(day) do
		if day == 1 and j == 1 then
			add(u + sched.sessionH - BEFORE_END, "streak", streakMin, perCategory(K, streakRolls))
		else
			if j == 1 then add(u, "streak", streakMin, perCategory(K, streakRolls)) end
			if offlineMin > 0 then add(u, "offline", offlineMin, perCategory(K, 0)) end
			-- Ruling: crew Tier-3 RerollReward (Crew.lua) is not in the roll supply: §14's supply list has no crew source.
			if crewMin > 0 then add(u, "crew", crewMin, perCategory(K, 0)) end
		end
	end
	return events
end

-- Power components: training, build, gear, legacy, Rebirth Shop (P2.5) ------------------------------------------------------
-- Every result is per-axis ln m (§4: damage and HP are both x m, P = m^2). A single-stat effect adds half its own ln to ln m,
-- so it moves ln P by exactly its ln.

-- ln(1 + k), the ln a training level multiplies its stat by. k = false until P2.7 solves it.
local function lnStep(K)
	if K.training.k == false then error("training.k not solved (P2.7 solves it; tests set it)", 3) end
	return math.log(1 + K.training.k)
end

-- One line's ln multiplier on its own stat: levels compound, each x (1 + k) (§4), so `level` levels give level x ln(1 + k).
function Model.lineLog(K, level)
	return level * lnStep(K)
end

-- The closed form for T minutes split evenly over the 2n lines from zero: every line at l = min(Lmax, levelsFor(T / 2n)),
-- and ln m = 0.5 x 2n x lineLog(l) = n x lineLog(l).
function Model.trainingLog(K, T)
	local s, n = Model.upgradeShape(K), K.training.linesPerAxis
	return n * Model.lineLog(K, math.min(s.Lmax, Model.levelsFor(s.c1, s.r, T / (2 * n))))
end

-- alpha = n ln(1 + k) / ln r: the power-law exponent of ln m in ln T once T is large (§4), per axis.
function Model.trainingExponent(K)
	return K.training.linesPerAxis * lnStep(K) / math.log(Model.upgradeShape(K).r)
end

-- A training state: one entry per line {axis = "damage" | "hp", tier, level} (continuous levels), line j of each axis in tier
-- K.training.lineTier[j] (tier 1 = the T1 line: Combat Manual, Iron Will), and minutes = what the levels cost.
function Model.newTraining(K)
	-- keptT1 and the rebirth read K.rebirth.t1LinesPerAxis as "how many lines per axis a rebirth keeps"; lineTier says which lines are T1.
	local t1Lines = 0
	for j = 1, K.training.linesPerAxis do
		if K.training.lineTier[j] == 1 then t1Lines += 1 end
	end
	if t1Lines ~= K.rebirth.t1LinesPerAxis then
		error("newTraining: training.lineTier has " .. t1Lines .. " T1 lines per axis but rebirth.t1LinesPerAxis is " .. tostring(K.rebirth.t1LinesPerAxis), 2)
	end
	local lines = {}
	for _, axis in {"damage", "hp"} do
		for j = 1, K.training.linesPerAxis do
			table.insert(lines, {axis = axis, tier = K.training.lineTier[j], level = 0})
		end
	end
	return {lines = lines, minutes = 0}
end

-- Water-fill `minutes` into tr (in place): raise the lowest open lines together, each capped at Lmax. This is §4's best-value
-- rule, because every line has the same k and cost curve. openTiers = the highest open tier (tiers open in order: T2 at 6
-- arcs, T3 at 15). Returns the minutes left over once every open line is at Lmax.
function Model.spend(K, tr, minutes, openTiers)
	local s = Model.upgradeShape(K)
	local open = {}
	for _, line in tr.lines do
		if line.tier <= openTiers and line.level < s.Lmax then table.insert(open, line) end
	end
	if minutes <= 0 or #open == 0 then return minutes end
	table.sort(open, function(a, b) return a.level < b.level end)
	local left, level, g = minutes, open[1].level, 1 -- open[1..g] are the lowest lines, all at `level`
	while true do
		while g < #open and open[g + 1].level <= level + 1e-12 do g += 1 end
		local nextLevel = if g < #open then open[g + 1].level else s.Lmax
		local cost = g * (Model.costSum(s.c1, s.r, nextLevel) - Model.costSum(s.c1, s.r, level))
		if cost >= left then
			level = math.min(nextLevel, Model.levelsFor(s.c1, s.r, Model.costSum(s.c1, s.r, level) + left / g))
			left = 0
			break
		end
		left -= cost
		level = nextLevel
		if g == #open then break end -- every open line is at Lmax
	end
	for i = 1, g do open[i].level = level end
	tr.minutes += minutes - left
	return left
end

-- 0.5 x the sum of every line's lineLog: a line is single-stat, so it adds half its ln to the per-axis ln m.
function Model.trainingLogOf(K, tr)
	local sum = 0
	for _, line in tr.lines do sum += Model.lineLog(K, line.level) end
	return 0.5 * sum
end

-- The training a rebirth leaves (ActionRebirth.lua ~87-96): each T1 line at floor(frac x level), the whole line when frac >= 1
-- (KeepT1Upgrades), every other line at 0. frac defaults to K.rebirth.keepT1Frac; the caller passes shopEffects' keepT1Frac
-- of the pre-rebirth shop. Returns a new state; minutes = the kept levels' cost, for reporting.
function Model.keptT1(K, tr, frac)
	local f, s = frac or K.rebirth.keepT1Frac, Model.upgradeShape(K)
	local kept = {lines = {}, minutes = 0}
	for i, line in tr.lines do
		local level = if line.tier ~= 1 then 0 elseif f >= 1 then line.level else math.floor(f * line.level)
		kept.lines[i] = {axis = line.axis, tier = line.tier, level = level}
		kept.minutes += Model.costSum(s.c1, s.r, level)
	end
	return kept
end

-- ln of a rolled slot's budget multiplier (§4 ladder).
function Model.ladderLog(K, tier)
	return math.log(K.ladder[tier] or error("ladderLog: unknown tier " .. tostring(tier), 2))
end

-- ln of a gear slot's multiplier: geometric from Common 1.00 to Mythical K.gear.top (Ruling in Model.knobs); Secret = Mythical.
local MYTHICAL = table.find(TIERS, "Mythical")
function Model.gearLadderLog(K, tier)
	local i = table.find(TIERS, tier) or error("gearLadderLog: unknown tier " .. tostring(tier), 2)
	return (math.min(i, MYTHICAL) - 1) / (MYTHICAL - 1) * math.log(K.gear.top)
end

-- {[i] = logOf(K, TIERS[i])}, computed once per call (buildLog runs at every step of P2.7's trajectory).
local function ladderLogs(K, logOf)
	local logs = {}
	for i, tier in TIERS do logs[i] = logOf(K, tier) end
	return logs
end

-- E[ln ladder(best)] = ln l_Common + sum over higher T of (ln l_T - ln l_T-1) x P(best >= T).
local function expectedLog(logs, best)
	local sum = logs[1]
	for i = 2, #TIERS do
		sum += (logs[i] - logs[i - 1]) * best[TIERS[i]]
	end
	return sum
end

-- Expected build log-power: the sum over the four categories of E[ln ladder(best)] after N[category] cumulative rolls.
-- N counts every roll since the start: dry counters (and so the chains) carry across rebirths, so N never restarts.
function Model.buildLog(K, gacha, N)
	local logs, sum = ladderLogs(K, Model.ladderLog), 0
	for category in K.firstRoll do
		sum += expectedLog(logs, Model.bestAtLeast(K, gacha, category, N[category]))
	end
	return sum
end

-- The exact q-quantile of the build's sum of ln ladder(best_c): the four categories' best-tier distributions convolved (7^4
-- combinations at most), sorted, and the first value whose cumulative probability reaches q (1e-12 absorbs summation noise).
-- q = 0.1 is the p90-unlucky arrival build of the p90 wall rows.
function Model.buildLogQuantile(K, gacha, N, q)
	local logs, dist = ladderLogs(K, Model.ladderLog), {{v = 0, p = 1}}
	for category in K.firstRoll do
		local best, nextDist = Model.bestAtLeast(K, gacha, category, N[category]), {}
		for i, tier in TIERS do
			local p = best[tier] - (if i < #TIERS then best[TIERS[i + 1]] else 0)
			if p > 0 then
				for _, d in dist do table.insert(nextDist, {v = d.v + logs[i], p = d.p * p}) end
			end
		end
		dist = nextDist
	end
	table.sort(dist, function(a, b) return a.v < b.v end)
	local cum = 0
	for _, d in dist do
		cum += d.p
		if cum >= q - 1e-12 then return d.v end
	end
	return dist[#dist].v
end

-- Expected gear log-power: K.gear.slots slots, each on the best-rarity curve at Ngear rolls with the gear ladder and no
-- first-roll floor. Ruling: Ngear = the mean of the four categories' N (the caller passes it), because §5 gives gear "the same
-- ladder and timing" as rolls; gear-shop spending is not deducted in phase 2.
function Model.gearLog(K, gacha, Ngear)
	return K.gear.slots * expectedLog(ladderLogs(K, Model.gearLadderLog), bestFrom(gacha, 1, Ngear))
end

-- Legacy: x mult per rebirth up to the prestige the New World needs, x paradiseMult once with Paradise (§2, §14); rebirths past
-- the prestige give credits only.
function Model.legacyLog(K, rebirths, paradise)
	local rb = K.rebirth
	return math.min(rebirths, rb.prestige) * math.log(rb.mult) + (if paradise then math.log(rb.paradiseMult) else 0)
end

-- What an owned Rebirth Shop set does, owned = {[item] = level}; only wired items count. Each item works through its knob
-- `effect` (Model.knobs), so none is dropped: an unknown effect is an error. Fields: dmgLog, hpLog = ln of the EDPS and EHP
-- factors over the base player (stat stacks are separate multipliers, Ruling in Model.knobs; crit, dodge and defense go through
-- §4's EDPS/EHP formulas with their caps, from §14's base crit 5% and dodge 0, defense 0); incomeMult (all income), jobMult (job,
-- AFK, offline), crewMult; fishCooldown (s); rollsPerRebirth and keepT1Frac (the rebirth's own values, raised by the perks);
-- autoUpgrade; gemRolls (rolls per category, once, when bought).
function Model.shopEffects(K, owned)
	local p, s, rb = K.player, K.sources, K.rebirth
	local e = {dmgLog = 0, hpLog = 0, incomeMult = 1, jobMult = 1, crewMult = 1, fishCooldown = 0, rollsPerRebirth = rb.rollsPer,
		keepT1Frac = rb.keepT1Frac, autoUpgrade = false, gemRolls = 0}
	local critAdd, dodge, defense, cooldownCut = 0, 0, 0, 0
	for name, item in K.rebirthShop do
		local n = if item.wired then owned[name] or 0 else 0
		if n > 0 then
			local effect, add = item.effect, item.per * n
			if effect == "damage" then e.dmgLog += math.log(1 + add)
			elseif effect == "hp" then e.hpLog += math.log(1 + add)
			elseif effect == "income" then e.incomeMult *= 1 + add
			elseif effect == "crit" then critAdd += add
			elseif effect == "dodge" then dodge += add
			elseif effect == "defense" then defense += add
			elseif effect == "jobRate" then e.jobMult = math.max(e.jobMult, item.per)    -- JE2 replaces JE1 (BuildCalculator:497)
			elseif effect == "crewRate" then e.crewMult = math.max(e.crewMult, item.per)
			elseif effect == "fishCooldown" then cooldownCut += add
			elseif effect == "rollsPerRebirth" then e.rollsPerRebirth += add
			elseif effect == "keepT1" then e.keepT1Frac = math.max(e.keepT1Frac, item.per)
			elseif effect == "autoUpgrade" then e.autoUpgrade = true
			elseif effect == "rolls" then e.gemRolls += add
			elseif effect ~= "none" then error("shopEffects: unknown effect " .. tostring(effect) .. " on " .. name, 2) end
		end
	end
	local critGain = p.critMult - 1
	e.dmgLog += math.log((1 + math.min(p.critCap, p.critChance + critAdd) * critGain) / (1 + p.critChance * critGain))
	e.hpLog -= math.log(1 - math.min(p.dodgeCap, dodge)) + math.log(1 - math.min(p.defCap, defense / (defense + 100)))
	e.fishCooldown = math.max(s.fishCooldownFloorSec, s.fishCooldownSec - cooldownCut)
	return e
end

-- Spend credits greedily: buy the affordable item with the largest gain in per-axis ln m per credit, again and again, never
-- one worth <= 0; ties break by name. Ruling: no saving up for expensive perks (§4's best-value rule; the scenario
-- "KeepT1Upgrades owned" shows the saving alternative). The gain is worth(after) - worth(before), where worth is
--   0.5 (dmgLog + hpLog)                             single-stat items: half their ln
-- + alpha ln(income)                                 income items: alpha ln(new income / old income)
-- + rollValue (gemRolls + remainingRebirths x rollsPerRebirth)   GemPack 3.75 rolls, RerollFortune +1 per remaining rebirth
-- + keptT1Gain once keepT1Frac rises above the rule's  KeepT1Upgrades
-- income = incomeMult x (job x jobMult + fish x baseCooldown / fishCooldown + crew x crewMult + the rest), with ctx.shares =
-- {job, fish, crew} the shares of job-rate (job, AFK, offline), fish (casts and the fights that replace them) and crew pay in
-- the income with no shop items; the rest (story, streak) only BeliMastery touches. Every share must be >= 0 and the three must
-- sum to <= 1, or the income could reach <= 0, ln would return NaN and every item would be refused without a word.
-- Ruling: AutoUpgrade is worth 0 here, because AFK minutes never clear stages and AFK income is invested at the next active
-- minute, before any fight. Returns owned' (a copy), credits left.
function Model.shopBuy(K, credits, owned, ctx)
	local sh, src = ctx.shares, K.sources
	local shareSum = 0
	for _, name in {"job", "fish", "crew"} do
		if type(sh[name]) ~= "number" or not (sh[name] >= 0) then error("shopBuy: ctx.shares." .. name .. " must be a number >= 0, got " .. tostring(sh[name]), 2) end
		shareSum += sh[name]
	end
	if shareSum > 1 + 1e-9 then error("shopBuy: ctx.shares job + fish + crew must be <= 1, got " .. shareSum, 2) end
	local baseCooldown = math.max(src.fishCooldownFloorSec, src.fishCooldownSec)
	local function worth(set)
		local e = Model.shopEffects(K, set)
		local income = e.incomeMult * (sh.job * e.jobMult + sh.fish * baseCooldown / e.fishCooldown + sh.crew * e.crewMult + (1 - sh.job - sh.fish - sh.crew))
		return 0.5 * (e.dmgLog + e.hpLog) + ctx.alpha * math.log(income) + ctx.rollValue * (e.gemRolls + ctx.remainingRebirths * e.rollsPerRebirth)
			+ (if e.keepT1Frac > K.rebirth.keepT1Frac then ctx.keptT1Gain else 0)
	end
	local names = {}
	for name in K.rebirthShop do table.insert(names, name) end
	table.sort(names) -- ties break by name: the first name with the best ratio wins
	local bought = table.clone(owned)
	while true do
		local now, best, bestCost, bestRatio = worth(bought), nil, 0, 0
		for _, name in names do
			local item, level = K.rebirthShop[name], bought[name] or 0
			local cost = item.cost + level * item.step
			if level < item.max and cost <= credits and (not item.requires or (bought[item.requires] or 0) > 0) then
				bought[name] = level + 1
				local value = worth(bought) - now
				bought[name] = if level > 0 then level else nil
				if value > 0 and value / cost > bestRatio then best, bestCost, bestRatio = name, cost, value / cost end
			end
		end
		if not best then return bought, credits end
		bought[best] = (bought[best] or 0) + 1
		credits -= bestCost
	end
end

-- Target timeline: a time for every stage, the rebirth schedule, the replay lock (P2.6) --------------------------------------
-- Turns the section 7 targets into a target first-clear time tau(s) per stage for one player type. Times are online hours (u);
-- "day N" is u = N x onlineH. The anchors are the targets (first boss, arc 3, arc 13, final arc); each segment between two anchors
-- is filled with stays: bosses wait wallFill x their band's wall, normal stages share the rest. Rebirths come at even spacing from
-- the first-rebirth target to the Paradise point. The player replays after each rebirth (replayH, from P2.7), and the replay is
-- LOCKED: the frontier does not advance, so no stage gets a target time inside a replay window.
-- Ruling: the anchor follows the rebirthing regular player with replays locked; "Paradise in one run" (section 2) is checked by
-- the paradise_one_run row, not used for anchoring.

local TIMELINE_EPS = 1e-9 -- float noise on an hour count

-- A target's day count as K.targets states it: the midpoint of a range, or "about N".
local function targetDays(target)
	return if target.about then target.about else (target.lo + target.hi) / 2
end

-- Model.timeline(K, typeName, stages, replayH?) -> TL. stages = Model.stages(StoryArcs, K); replayH = {[k] = online hours} is the
-- replay after rebirth k (absent in pass 0, P2.7 supplies it). TL:
--   tau[0..#stages]   the target first-clear time of each stage, tau[0] = 0; stay[s] the hours the frontier spends on stage s
--   day[s]            the day tau[s] falls on (day N = the end of day N); role[s] = "normal" | "boss" | "special"
--   anchors           {{stage, u, kind = "point" | "upper"}}, after any move out of a lock
--   rebirthU[k]       the scheduled rebirths in online hours, shifted when one falls inside the previous replay
--   replayWindows[k]  {from, to} the replay after rebirth k (zero length without replayH); paradiseU the Paradise point
--   flags             {{id, stage?, text}}; wallMaxH(band) the band's wall in online hours
-- Flags: rebirth_inside_replay, paradise_moved, anchor_moved, segment_tighter_than_walls, segment_too_short, anchor_missed, wall_over_max.
function Model.timeline(K, typeName, stages, replayH)
	local sched, tl, tg = Model.schedule(K, typeName), K.timeline, K.targets
	local onlineH, sessionH, minStage = sched.onlineH, sched.sessionH, K.timeline.minStageMin / 60
	local flags = {}
	local function flag(id, stage, text)
		table.insert(flags, {id = id, stage = stage, text = text})
	end
	local function dayText(u) return string.format("day %.2f", u / onlineH) end
	-- K.bands[band].wallMax is minutes, sessions or days: band 1 = 5/60 h, band 2 = sessionH, band 3 = onlineH, band 4 = 3 onlineH
	local function wallMaxH(band)
		local w = K.bands[band].wallMax
		return (w.min or 0) / 60 + (w.sessions or 0) * sessionH + (w.days or 0) * onlineH
	end

	-- Rebirth schedule. Ruling: the targets give only the first rebirth and prestige 5, so the rebirths are spaced evenly from
	-- the first one, and the last scheduled one is one interval before the Paradise point (nothing for prestige 0; only the first for 1).
	-- Ruling: a type with no Paradise target (the casual) puts it where the regular's Paradise sits between arc 13 and the final arc.
	local arc13, final = targetDays(tg.arc13[typeName]), targetDays(tg.final[typeName])
	local t1, tP = targetDays(tg.firstRebirth[typeName]) * onlineH, nil
	if tg.paradise[typeName] then
		tP = targetDays(tg.paradise[typeName]) * onlineH
	else
		local r13, rFinal = targetDays(tg.arc13.regular), targetDays(tg.final.regular)
		tP = (arc13 + (targetDays(tg.paradise.regular) - r13) / (rFinal - r13) * (final - arc13)) * onlineH
	end
	local prestige = K.rebirth.prestige
	local rebirthU, windows, windowEnd = {}, {}, -math.huge
	for k = 1, prestige do
		local u = t1 + (k - 1) * (tP - t1) / (prestige + 1)
		if u < windowEnd - TIMELINE_EPS then -- scheduled inside the previous replay: it waits for the replay to end
			flag("rebirth_inside_replay", nil, string.format("rebirth %d moved from %s to %s, the end of the replay after rebirth %d", k, dayText(u), dayText(windowEnd), k - 1))
			u = windowEnd
		end
		rebirthU[k] = u
		windowEnd = u + (if replayH and replayH[k] then replayH[k] else 0)
		windows[k] = {from = u, to = windowEnd}
	end
	local paradiseU = math.max(tP, windowEnd)
	if paradiseU > tP + TIMELINE_EPS then
		flag("paradise_moved", nil, string.format("Paradise moved from %s to %s, the end of the last replay", dayText(tP), dayText(paradiseU)))
	end

	-- Locks (clock intervals, in order). Frontier time is clock time minus the locked time before it. tl.replayLock = false leaves
	-- the windows reported but not locked.
	local locks = {}
	if tl.replayLock then
		for _, w in windows do
			if w.to > w.from then table.insert(locks, w) end
		end
	end
	local function frontier(t)
		local f = t
		for _, lock in locks do f -= math.max(0, math.min(t, lock.to) - lock.from) end
		return f
	end
	-- The clock time of frontier time f. Ruling: a frontier time that lands exactly on a lock's start is the START of the lock
	-- (a stage cleared just before the rebirth); anything later is after the lock. So no stage lands strictly inside a lock.
	local function clock(f)
		local t = f
		for _, lock in locks do
			if t > lock.from then t += lock.to - lock.from end
		end
		return t
	end

	-- Anchors (section 7): the first boss at firstBossMin for every type; arc 3 cleared as an upper bound; arc 13 and the final arc
	-- at the midpoint of their ranges. Days convert to online hours as day x onlineH; "a session" is sessionH.
	local firstBoss, arc3Last, lastParadise = nil, 0, 0
	for s, st in stages do
		if st.isBoss and not firstBoss then firstBoss = s end
		if st.arc == 3 then arc3Last = s end
		if not st.newWorld then lastParadise = s end
	end
	local bound = tg.arc3[typeName].max
	local anchors = {
		{stage = firstBoss, u = tl.firstBossMin / 60, kind = "point"},
		{stage = arc3Last, u = (bound.onlineH or 0) + (bound.sessions or 0) * sessionH + (bound.days or 0) * onlineH, kind = "upper"},
		{stage = lastParadise, u = arc13 * onlineH, kind = "point"},
		{stage = #stages, u = final * onlineH, kind = "point"},
	}
	-- An anchor strictly inside a lock moves to the lock's end; a New World anchor cannot come before Paradise.
	for _, a in anchors do
		local u0 = a.u
		for _, lock in locks do
			if lock.from + TIMELINE_EPS < a.u and a.u < lock.to - TIMELINE_EPS then a.u = lock.to end
		end
		if tl.newWorldLock and stages[a.stage].newWorld and a.u < paradiseU - TIMELINE_EPS then a.u = paradiseU end
		if a.u ~= u0 then
			flag("anchor_moved", a.stage, string.format("the anchor of stage %d moved from %s to %s, out of a lock", a.stage, dayText(u0), dayText(a.u)))
		end
	end

	-- Stays, one segment per anchor, measured in frontier time. Wanted stays: the special stage minStage; a boss wallFill x its
	-- band's wall. The New World lock starts the first New World stage at the Paradise point.
	local tau, stay, role, day = {[0] = 0}, {}, {}, {}
	local prevStage = 0
	for _, a in anchors do
		local first, last = prevStage + 1, a.stage
		local start = tau[prevStage]
		if tl.newWorldLock and stages[first].newWorld then start = math.max(start, paradiseU) end
		local want, wantSum, normals = {}, 0, 0
		for s = first, last do
			local st = stages[s]
			if st.special then
				want[s] = minStage
			elseif st.isBoss then
				want[s] = tl.wallFill * wallMaxH(st.band)
			else
				normals += 1
			end
			wantSum += want[s] or 0
		end
		if normals == 0 then error("timeline: stages " .. first .. "-" .. last .. " have no normal stage to take up the time", 2) end
		local f0 = frontier(start)
		local normalStay, scale, tooShort = minStage, 1, false
		if a.kind == "point" then
			local D = frontier(a.u) - f0 -- frontier time between the segment's start and its anchor
			if D >= wantSum + normals * minStage then
				normalStay = (D - wantSum) / normals -- the bosses keep their stays; the normals share the rest equally
			elseif D > normals * minStage then
				-- Ruling: the walls do not fit, so the normals take minStage and the bosses share the rest in proportion.
				scale = (D - normals * minStage) / wantSum
				flag("segment_tighter_than_walls", last, string.format("stages %d-%d: bosses stay %.0f%% of their wanted time to reach %s", first, last, 100 * scale, dayText(a.u)))
			else
				-- Ruling: even minStage for every stage does not fit, so every stage takes minStage and the anchor is overshot.
				tooShort = true
				flag("segment_too_short", last, string.format("stages %d-%d cannot fit before %s even at %g min each", first, last, dayText(a.u), tl.minStageMin))
			end
		end
		local f = f0
		for s = first, last do
			stay[s] = if want[s] == nil then normalStay elseif tooShort then minStage else want[s] * scale
			f += stay[s]
			tau[s] = clock(f)
		end
		if a.kind == "point" and not tooShort then tau[last] = a.u end -- exact, also when the anchor sits on a lock's end
		if a.kind == "upper" and tau[last] > a.u + TIMELINE_EPS then
			flag("anchor_missed", last, string.format("stage %d is cleared on %s, after its bound of %s", last, dayText(tau[last]), dayText(a.u)))
		end
		prevStage = last
	end

	for s, st in stages do
		role[s] = if st.special then "special" elseif st.isBoss then "boss" else "normal"
		day[s] = math.max(1, math.ceil(tau[s] / onlineH - TIMELINE_EPS))
		if stay[s] > wallMaxH(st.band) + TIMELINE_EPS then
			flag("wall_over_max", s, string.format("stage %d stays %.3g h, over its band's wall of %.3g h", s, stay[s], wallMaxH(st.band)))
		end
	end
	return {tau = tau, stay = stay, day = day, role = role, anchors = anchors, rebirthU = rebirthU, replayWindows = windows,
		paradiseU = paradiseU, flags = flags, wallMaxH = wallMaxH}
end

return Model
