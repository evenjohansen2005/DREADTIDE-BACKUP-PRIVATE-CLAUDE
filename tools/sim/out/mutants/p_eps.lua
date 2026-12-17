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
-- stage, the rebirth schedule and the replay lock (P2.6); applyRebirth, the anchor trajectory with its replay fixed point, the
-- threats and the solved training rate k (P2.7); wall margins, training-only clearability and Determination (P2.8); forward
-- predictions per type, the MVT rebirth rule and the replay ratio (P2.9). The rest arrives in P2.10 onwards.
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
		typeName = typeName, -- the trajectory re-derives the schedule after a FishAutoCast buy (P2.7)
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
--                     (tau[s] - tau[s-1] is longer than stay[s] by any replay window the stage spans)
--   day[s]            the day tau[s] falls on (day N = the end of day N); role[s] = "normal" | "boss" | "special"
--   anchors           {{stage, u, kind = "point" | "upper"}}, after any move out of a lock
--   rebirthU[k]       the scheduled rebirths in online hours, shifted when one falls inside the previous replay
--   replayWindows[k]  {from, to} the replay after rebirth k (zero length without replayH); paradiseU the Paradise point
--   flags             {{id, stage?, text}}; wallMaxH(band) the band's wall in online hours
--   normalStayByBand  {[band] = minutes}: the longest normal-stage stay in each band, for P2.11's normal_stage_grind flag.
--                     Ruling: the longest, because the flag looks for the worst grind; a band spans segments (band 1: 1.1 and 1 min)
-- Flags: rebirth_inside_replay, paradise_moved, anchor_moved, anchor_bound_in_lock, anchor_skipped, segment_tighter_than_walls,
-- segment_too_short, anchor_missed, wall_over_max.
function Model.timeline(K, typeName, stages, replayH)
	local sched, tl, tg = Model.schedule(K, typeName), K.timeline, K.targets
	for _, name in {"wallFill", "minStageMin"} do
		local v = tl[name]
		if type(v) ~= "number" or not (v > 0 and v < math.huge) then error("timeline: timeline." .. name .. " must be a finite number > 0, got " .. tostring(v), 2) end
	end
	if replayH ~= nil then -- every entry, not only the scheduled rebirths: a bad value must never pass silently
		if type(replayH) ~= "table" then error("timeline: replayH must be a table of online hours, got a " .. type(replayH), 2) end
		for k, v in replayH do
			if type(v) ~= "number" or not (v >= 0 and v < math.huge) then error("timeline: replayH[" .. tostring(k) .. "] must be a finite number >= 0, got " .. tostring(v), 2) end
		end
	end
	local onlineH, sessionH, minStage = sched.onlineH, sched.sessionH, tl.minStageMin / 60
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
		local u = t1 + (k - 1) * (tP - t1) / prestige
		if u < windowEnd - TIMELINE_EPS then -- scheduled inside the previous replay: it waits for the replay to end
			flag("rebirth_inside_replay", nil, string.format("rebirth %d moved from %s to %s, the end of the replay after rebirth %d", k, dayText(u), dayText(windowEnd), k - 1))
			u = windowEnd
		end
		local replay = if replayH and replayH[k] then replayH[k] else 0
		rebirthU[k] = u
		windowEnd = u + replay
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
	-- name: what a flag calls the anchor; the arc-13 target sits on the last Paradise arc, so another paradiseLastArc re-anchors it
	local arc13Name = if K.paradiseLastArc == 13 then "the arc-13 target" else string.format("the arc-13 target, re-anchored to arc %d by paradiseLastArc = %d", K.paradiseLastArc, K.paradiseLastArc)
	local anchors = {
		{stage = firstBoss, u = tl.firstBossMin / 60, kind = "point", name = "the first-boss target"},
		{stage = arc3Last, u = (bound.onlineH or 0) + (bound.sessions or 0) * sessionH + (bound.days or 0) * onlineH, kind = "upper", name = "the arc-3 bound"},
		{stage = lastParadise, u = arc13 * onlineH, kind = "point", name = arc13Name},
		{stage = #stages, u = final * onlineH, kind = "point", name = "the final-arc target"},
	}
	-- A point anchor strictly inside a lock moves to the lock's end. An upper bound inside a lock stays where it is and is flagged
	-- anchor_bound_in_lock, because moving it later would silently loosen the bound (anchor_missed then reports a miss).
	-- Ruling: a New World anchor before Paradise moves to Paradise, because no New World stage can fall before Paradise (§2).
	for _, a in anchors do
		local u0, rules = a.u, {}
		for _, lock in locks do
			if lock.from + TIMELINE_EPS < a.u and a.u < lock.to - TIMELINE_EPS then
				if a.kind == "upper" then
					flag("anchor_bound_in_lock", a.stage, string.format("the bound of stage %d at %s lies inside the replay %s-%s; it is not moved", a.stage, dayText(a.u), dayText(lock.from), dayText(lock.to)))
				else
					a.u = lock.to
					table.insert(rules, "the replay lock")
				end
			end
		end
		if tl.newWorldLock and stages[a.stage].newWorld and a.u < paradiseU - TIMELINE_EPS then
			a.u = paradiseU
			table.insert(rules, "the New World lock")
		end
		if a.u ~= u0 then
			flag("anchor_moved", a.stage, string.format("the anchor of stage %d moved from %s to %s by %s", a.stage, dayText(u0), dayText(a.u), table.concat(rules, " and ")))
		end
	end

	-- Stays, one segment per anchor, measured in frontier time. Wanted stays: a boss wallFill x its band's wall. The New World lock
	-- starts the first New World stage at the Paradise point.
	-- Ruling: a special stage always stays minStage (one scripted fight), in every branch: it is never scaled with the bosses.
	-- Ruling: an anchor whose stage an earlier anchor already placed (paradiseLastArc = 18 makes stage 93 both the arc-13 and the
	-- final stage) is skipped with the flag anchor_skipped, not raised as an error, so a scenario sweep keeps running and says so.
	local tau, stay, role, day = {[0] = 0}, {}, {}, {}
	local prevStage, prevName = 0, nil
	for _, a in anchors do
		local first, last = prevStage + 1, a.stage
		if first > last then
			flag("anchor_skipped", a.stage, string.format("%s (stage %d, %s) is dropped: %s already placed stage %d at %s",
				a.name, a.stage, dayText(a.u), prevName, prevStage, dayText(tau[prevStage])))
			continue
		end
		prevName = a.name
		local start = tau[prevStage]
		if tl.newWorldLock and stages[first].newWorld then start = math.max(start, paradiseU) end
		local want, wantBoss, normals, specials = {}, 0, 0, 0
		for s = first, last do
			local st = stages[s]
			if st.special then
				specials += 1
			elseif st.isBoss then
				want[s] = tl.wallFill * wallMaxH(st.band)
				wantBoss += want[s]
			else
				normals += 1
			end
		end
		if normals == 0 then error("timeline: stages " .. first .. "-" .. last .. " have no normal stage to take up the time", 2) end
		local f0 = frontier(start)
		local fixedH = (normals + specials) * minStage -- the floor: every normal and special stage at minStage
		local normalStay, scale, tooShort = minStage, 1, false
		if a.kind == "point" then
			local D = frontier(a.u) - f0 -- frontier time between the segment's start and its anchor
			if D >= wantBoss + fixedH then
				normalStay = (D - wantBoss - specials * minStage) / normals -- the bosses keep their stays; the normals share the rest equally
			elseif D > fixedH then
				-- Ruling: the walls do not fit, so the normals take minStage and the bosses share the rest in proportion.
				scale = (D - fixedH) / wantBoss
				flag("segment_tighter_than_walls", last, string.format("stages %d-%d: bosses stay %.0f%% of their wanted time to reach %s", first, last, 100 * scale, dayText(a.u)))
			else
				-- Ruling: even minStage for every stage does not fit, so every stage takes minStage and the anchor is overshot.
				tooShort = true
				flag("segment_too_short", last, string.format("stages %d-%d cannot fit before %s even at %g min each", first, last, dayText(a.u), tl.minStageMin))
			end
		end
		local f = f0
		for s = first, last do
			stay[s] = if stages[s].special then minStage elseif want[s] == nil then normalStay elseif tooShort then minStage else want[s] * scale
			f += stay[s]
			tau[s] = clock(f)
		end
		if a.kind == "point" and not tooShort then tau[last] = a.u end -- exact, also when the anchor sits on a lock's end
		if a.kind == "upper" and tau[last] > a.u + TIMELINE_EPS then
			flag("anchor_missed", last, string.format("stage %d is cleared on %s, after its bound of %s", last, dayText(tau[last]), dayText(a.u)))
		end
		prevStage = last
	end

	local normalStayByBand = {}
	for s, st in stages do
		role[s] = if st.special then "special" elseif st.isBoss then "boss" else "normal"
		day[s] = math.max(1, math.ceil(tau[s] / onlineH - TIMELINE_EPS))
		if stay[s] > wallMaxH(st.band) + TIMELINE_EPS then
			flag("wall_over_max", s, string.format("stage %d stays %.3g h, over its band's wall of %.3g h", s, stay[s], wallMaxH(st.band)))
		end
		if role[s] == "normal" then normalStayByBand[st.band] = math.max(normalStayByBand[st.band] or 0, stay[s] * 60) end
	end
	return {tau = tau, stay = stay, day = day, role = role, anchors = anchors, rebirthU = rebirthU, replayWindows = windows,
		paradiseU = paradiseU, flags = flags, wallMaxH = wallMaxH, normalStayByBand = normalStayByBand}
end

-- Rebirth, the anchor trajectory, threats, the replay fixed point, solved k (P2.7) -------------------------------------------
-- One rebirth implementation (applyRebirth) serves the anchor trajectory, the predictions, the MVT and the replay ratio, so they
-- cannot drift apart. Shop effects reach income and power only through shopEffects: active income = incomeMult x (jobMult x job
-- + the casts), AFK and offline pay x jobMult, crew pay x crewMult, story and streak pay x incomeMult (rewardMinutes are
-- PRE-multiplier). Unwired items give 1 there, so nothing the shop calls unwired is ever applied.

-- The highest training tier open: every tier at base (Ruling in the knobs). With training.tierUnlocks, the tiers whose
-- tierUnlockArc is at most the arcs cleared in the CURRENT run (ServerTick counts this run's BossCleared), so a rebirth closes
-- T2/T3 again until they are re-cleared.
local function openTiersFor(K, arcsThisRun)
	local top = 0
	for _, tier in K.training.lineTier do top = math.max(top, tier) end
	if not K.training.tierUnlocks then return top end
	local open = 0
	for tier = 1, top do
		if (K.training.tierUnlockArc[tier] or math.huge) > arcsThisRun then break end
		open = tier
	end
	return open
end

local function copyTraining(tr)
	local lines = {}
	for i, line in tr.lines do lines[i] = {axis = line.axis, tier = line.tier, level = line.level} end
	return {lines = lines, minutes = tr.minutes}
end

local function copyState(st)
	local c = table.clone(st)
	c.tr, c.N, c.owned, c.clearedThisRun = copyTraining(st.tr), table.clone(st.N), table.clone(st.owned), table.clone(st.clearedThisRun)
	return c
end

-- The player's state. N = cumulative rolls per category (dry counters carry across rebirths, so N never restarts); held = Beli
-- held, in income-minutes (the rebirth saving, AFK income not yet invested, anything nothing can absorb); earned and invested =
-- all-time income-minutes; current = the highest stage cleared without a gap in this run; frontier = the highest stage ever cleared.
function Model.newState(K)
	return {tr = Model.newTraining(K), N = perCategory(K, 0), rebirths = 0, paradise = false, credits = 0, owned = {},
		held = 0, earned = 0, invested = 0, current = 0, frontier = 0, clearedThisRun = {}}
end

-- ln m from the rolls alone: the build after N[category] rolls plus gear at the mean N (Model.gearLog's Ruling).
local function rollLog(K, gacha, N)
	local sum, n = 0, 0
	for category in K.firstRoll do
		sum += N[category]
		n += 1
	end
	return Model.buildLog(K, gacha, N) + Model.gearLog(K, gacha, sum / n)
end

-- {lnm, lnTrain, lnBuild, lnGear, lnLegacy, lnShop} per axis; lnShop = 0.5 (dmgLog + hpLog) of the owned shop.
function Model.powerLog(K, gacha, st)
	local e, sum, n = Model.shopEffects(K, st.owned), 0, 0
	for category in K.firstRoll do
		sum += st.N[category]
		n += 1
	end
	local p = {lnTrain = Model.trainingLogOf(K, st.tr), lnBuild = Model.buildLog(K, gacha, st.N), lnGear = Model.gearLog(K, gacha, sum / n),
		lnLegacy = Model.legacyLog(K, st.rebirths, st.paradise), lnShop = 0.5 * (e.dmgLog + e.hpLog)}
	p.lnm = p.lnTrain + p.lnBuild + p.lnGear + p.lnLegacy + p.lnShop
	return p
end

-- The shopBuy context for a rebirth taken from st, the state just BEFORE the rebirth (it also carries gacha, which applyRebirth
-- needs to value the rolls). typeName gives the income shares.
-- Ruling: alpha = the LOCAL training slope d lnTrain / d ln T at st's training, by a 1% forward difference on the minutes invested
-- so far, because an income item pays off as the next run re-invests up to about that level (the long-run alpha over-values
-- income items early: 1.53 against a true 0.54 at T = 10 min, P2.5 review); the kept state right after the reset (a few minutes)
-- would undervalue them.
-- Ruling: shares = the type's no-shop daily income split from its schedule: job = active job pay + AFK pay + offline pay (the
-- job rate), fish = the casts of active play, crew = crew missions; the streak is the rest. Story first clears are left out:
-- they vary along the story and only BeliMastery touches them.
-- Ruling: rollValue = ln m from one more roll in every category at the roll count just after this rebirth's rolls (build + gear).
-- Ruling: remainingRebirths = the scheduled rebirths after this one (prestige - rebirths after it); rebirths 6-7 are not scheduled.
-- keptT1Gain = the extra kept log-power at the next rebirth (the plan's definition): lnTrain of whole T1 lines (KeepT1Upgrades)
-- minus lnTrain of the rule's floor(keepT1Frac x level), at this run's T1 levels. Not times the remaining rebirths: kept levels
-- do not accumulate across runs, each run re-buys up to about the same level.
function Model.rebirthContext(K, gacha, st, typeName)
	local sched, top = Model.schedule(K, typeName), openTiersFor(K, math.huge)
	local now, alpha = Model.trainingLogOf(K, st.tr), 0
	if st.tr.minutes > 0 then
		local probe = copyTraining(st.tr)
		Model.spend(K, probe, 0.01 * st.tr.minutes, top)
		alpha = (Model.trainingLogOf(K, probe) - now) / math.log(1.01)
	end
	local job = sched.activeH + sched.afkH * K.sources.afkPay + sched.gaps * Model.offlinePay(K, sched.gapH)
	local fish, total = sched.activeH * (sched.activeMult - 1), sched.totalIncomeHours
	local e = Model.shopEffects(K, st.owned)
	local N, plus = {}, {}
	for category in K.firstRoll do
		N[category] = st.N[category] + e.rollsPerRebirth
		plus[category] = N[category] + 1
	end
	return {alpha = alpha, shares = {job = job / total, fish = fish / total, crew = sched.crewHours / total},
		rollValue = rollLog(K, gacha, plus) - rollLog(K, gacha, N), remainingRebirths = math.max(0, K.rebirth.prestige - (st.rebirths + 1)),
		keptT1Gain = Model.trainingLogOf(K, Model.keptT1(K, st.tr, 1)) - Model.trainingLogOf(K, Model.keptT1(K, st.tr, K.rebirth.keepT1Frac)), gacha = gacha}
end

-- The only rebirth implementation (ActionRebirth.lua). Returns a NEW state (st is unchanged, so a caller can branch) and
-- value = {legacy, shop, keptT1, rolls} in per-axis ln m, plus credits (paid), spent, bought = {[item] = levels added} and
-- incomeMult (the shop's after the buy). shop is the immediate lnShop change: income items (BeliMastery) pay later, through
-- training, so they show 0 here. ctx = Model.rebirthContext(...) (alpha, shares, rollValue, remainingRebirths, keptT1Gain, gacha).
-- The re-paid first clears of the replay are added by the caller as they accrue.
function Model.applyRebirth(K, st, ctx)
	if type(ctx) ~= "table" or type(ctx.gacha) ~= "table" then error("applyRebirth: ctx must come from Model.rebirthContext (it needs ctx.gacha)", 2) end
	local rb = K.rebirth
	local keep = rb.keepTraining
	if keep ~= false and not (type(keep) == "number" and keep >= 0 and keep <= 1) then
		error("applyRebirth: rebirth.keepTraining must be false or a number in [0, 1], got " .. tostring(keep), 2)
	end
	local pre = Model.shopEffects(K, st.owned) -- ActionRebirth reads the shop as it was before the rebirth: steps 3-4 use it
	local new = copyState(st)
	new.rebirths = st.rebirths + 1                                         -- 1
	local paid = rb.creditsPer * new.rebirths + rb.creditBoost
	new.credits = st.credits + paid                                        -- 2: 10 x N + Rebirth Credit Boost
	if keep then                                                           -- 3: the scenario keeps a fraction of the invested minutes (0 keeps nothing)
		new.tr = Model.newTraining(K)
		Model.spend(K, new.tr, keep * st.tr.minutes, openTiersFor(K, 0))
	else                                                                   -- 3: the game keeps floor(frac x level) of each T1 line
		new.tr = Model.keptT1(K, st.tr, pre.keepT1Frac)
	end
	for category in K.firstRoll do new.N[category] = st.N[category] + pre.rollsPerRebirth end -- 4: +5 (+1 RerollFortune)
	local owned, left = Model.shopBuy(K, new.credits, st.owned, ctx)                          -- 5
	local post = Model.shopEffects(K, owned)
	for category in K.firstRoll do new.N[category] += post.gemRolls - pre.gemRolls end -- GemPack once, on the purchase delta
	local bought = {}
	for name, level in owned do
		if level ~= (st.owned[name] or 0) then bought[name] = level - (st.owned[name] or 0) end
	end
	new.owned, new.credits = owned, left
	new.held, new.current, new.clearedThisRun = 0, 0, {}                   -- 6: all held Beli is lost; the story restarts
	-- 7: legacy steps only while rebirths <= prestige: Model.legacyLog caps it, so rebirths 6-7 give credits only
	return new, {
		legacy = Model.legacyLog(K, new.rebirths, new.paradise) - Model.legacyLog(K, st.rebirths, st.paradise),
		shop = 0.5 * (post.dmgLog + post.hpLog - pre.dmgLog - pre.hpLog),
		keptT1 = Model.trainingLogOf(K, new.tr),
		rolls = rollLog(K, ctx.gacha, new.N) - rollLog(K, ctx.gacha, st.N),
		credits = paid, spent = st.credits + paid - left, bought = bought, incomeMult = post.incomeMult,
	}
end

-- The first Delta with lnAt(Delta) >= threatLog: steps of dt from Delta = dt (Delta = 0 is checked first and returns 0), then
-- bisects inside the crossing step to 1e-9 h; math.huge when it is not reached by maxDelta. The one solver for replays, walls
-- (P2.8) and the replay ratio (P2.9).
function Model.clearTime(lnAt, threatLog, maxDelta, dt)
	if lnAt(0) >= threatLog then return 0 end
	local lo, i = 0, 1
	while lo < maxDelta do
		local hi = math.min(i * dt, maxDelta)
		if lnAt(hi) >= threatLog then
			while hi - lo > 1e-9 do
				local mid = 0.5 * (lo + hi)
				if lnAt(mid) >= threatLog then hi = mid else lo = mid end
			end
			return hi
		end
		lo, i = hi, i + 1
	end
	return math.huge
end

local SAMPLE_FIELDS = {"lnm", "lnTrain", "lnBuild", "lnGear", "lnLegacy", "lnShop", "earned", "invested"}

-- ladderAt(key, n) = E[ln ladder(best)] after n rolls, key = a roll category or "gear" (K.gear.slots slots). It is linear between
-- whole n (bestFrom interpolates), so it is memoised at whole n: equal to Model.buildLog / gearLog up to rounding, about 15x
-- fewer chain reads. The anchor trajectory and the forward runs (P2.9) share it.
local function ladderMemo(K, gacha)
	local logsB, logsG, memo = ladderLogs(K, Model.ladderLog), ladderLogs(K, Model.gearLadderLog), {}
	local function ladderWhole(key, m, i)
		local v = m[i]
		if v == nil then
			v = if key == "gear" then K.gear.slots * expectedLog(logsG, bestFrom(gacha, 1, i)) else expectedLog(logsB, Model.bestAtLeast(K, gacha, key, i))
			m[i] = v
		end
		return v
	end
	return function(key, n)
		local m = memo[key]
		if not m then m = {}; memo[key] = m end
		local lo = math.floor(n)
		local a = ladderWhole(key, m, lo)
		return if n > lo then a + (n - lo) * (ladderWhole(key, m, lo + 1) - a) else a
	end
end

-- The income-minutes one minute of active play and one AFK minute earn, under shop effects eff and schedule sched (FishAutoCast
-- changes its activeMult), and what a dayEvents lump pays. The trajectory and the walls (P2.8) both earn through these.
local function playRates(K, eff, sched)
	return eff.incomeMult * (eff.jobMult + sched.activeMult - 1), eff.incomeMult * K.sources.afkPay * eff.jobMult
end
local function lumpPay(eff, e)
	return e.incomeMin * eff.incomeMult * (if e.kind == "offline" then eff.jobMult elseif e.kind == "crew" then eff.crewMult else 1)
end

-- The regular player's minute-by-minute trajectory along a timeline (the anchor). Steps of du online hours (1 min; 1/du must be
-- a whole number).
-- Ruling: events at the same u run in this order: first clears due then, the rebirth or Paradise, then the session-start lumps
-- (offline, crew, streak). A stage at a window's start belongs before the window (the timeline's tie rule), a rebirth at u ends
-- the day before, and lumps open the session that starts at u. Income accrues continuously
-- between events; every income-minute goes into held and is invested through spend as soon as the player is active (or owns
-- AutoUpgrade), except what the rebirth saving keeps.
-- AFK minutes earn but never invest without AutoUpgrade: that income is held and invested at the next active minute (the
-- regular has no AFK minutes, so the anchor does not depend on it; P2.9 reuses the rule for the other types).
-- The rebirth saving: before each scheduled rebirth, held is kept at max(0, rebirthMin - R), R = the income still due before the
-- rebirth from active play, lumps and frontier first clears (all known in advance), so held = rebirthMin exactly at the rebirth
-- and is lost there. Re-paid replay rewards are not known in advance; any of them that lands in the saving window is invested.
-- First clears pay via rewardMinutes: a new frontier stage at tau(s); on a replay (replayFirstClear) each old stage s at the first
-- time point after the rebirth with lnm >= threats[s], in order (a special stage right after its predecessor).
-- Ruling: a replay re-clear takes no fight time; with no threats (pass 0) the replay re-clears every old stage at once and pays nothing.
-- samples = {{u, lnm, lnTrain, lnBuild, lnGear, lnLegacy, lnShop, earned, invested, N, run, current, tiers (the open tier),
-- tr (a copy of the training state; on the samples themselves, not on interpolated lookups)}}.
-- Traj = {du, samples, at(u, run?), before(u), rebirthValue = {[k] = value}, rebirthAt = {[k] = {u, F, before, after}},
-- clears = {{u, s, run, replay, minutes, pre}}, firstClear = {[s] = clear}, uEnd}. samples are in time order: one per time
-- point, plus one just before the events of an event time; at(u) is right-continuous (after everything at u), before(u) is the
-- left limit; both interpolate inside a run. rebirthAt[k].F = F(t_k-), the frontier power (running max of lnm) before rebirth k;
-- before/after are copies of the state around applyRebirth.
function Model.anchorTrajectory(K, gacha, stages, tl, sched, threats, opts)
	local du = opts and opts.du or 1 / 60
	local steps = math.floor(1 / du + 0.5)
	if math.abs(steps * du - 1) > 1e-9 then error("anchorTrajectory: 1/du must be a whole number of steps per hour, got du = " .. tostring(du), 2) end
	local typeName = sched.typeName
	local rb = K.rebirth
	local uEnd = tl.tau[#stages]

	-- every event and time point, sorted by (u, order)
	local evs, seq = {}, 0
	local function push(u, order, kind, arg)
		seq += 1
		table.insert(evs, {u = u, order = order, kind = kind, arg = arg, seq = seq})
	end
	for s = 1, #stages do push(tl.tau[s], 1, "clear", s) end
	for k, u in tl.rebirthU do push(u, 2, "rebirth", k) end
	push(tl.paradiseU, 3, "paradise")
	for day = 1, math.ceil(uEnd / sched.onlineH) do
		for _, e in Model.dayEvents(K, sched, day) do
			if e.u <= uEnd then push(e.u, 4, "lump", e) end
		end
	end
	for i = 0, math.ceil(uEnd * steps - 1e-9) do push(i / steps, 5, "tick") end
	table.sort(evs, function(x, y)
		if x.u ~= y.u then return x.u < y.u end
		if x.order ~= y.order then return x.order < y.order end
		return x.seq < y.seq
	end)

	local st = Model.newState(K)
	local nCat = 0
	for _ in K.firstRoll do nCat += 1 end
	local fsRate, fsEnd = K.firstSessionRolls.count / nCat / K.firstSessionRolls.minutes, K.firstSessionRolls.minutes / 60
	local ladderAt = ladderMemo(K, gacha)

	-- per-run constants, refreshed at a rebirth
	local eff, cur, activeIncome, afkIncome, activeRolls, afkRolls, tiers, arcsThisRun, lnLegacy, lnShop
	local function refresh()
		eff = Model.shopEffects(K, st.owned)
		cur = Model.schedule(K, typeName, st.owned) -- FishAutoCast changes activeMult
		activeIncome, afkIncome = playRates(K, eff, cur)
		local r = cur.rolls
		activeRolls = if cur.activeH > 0 then (r.challenges + r.playtime + r.battlePass + r.activeDrops + r.gems) / (cur.activeH * 60) else 0
		afkRolls = if cur.afkH > 0 then r.afkTrickle / (cur.afkH * 60) else 0
		lnLegacy, lnShop = Model.legacyLog(K, st.rebirths, st.paradise), 0.5 * (eff.dmgLog + eff.hpLog)
	end
	arcsThisRun = 0
	tiers = openTiersFor(K, 0)
	refresh()

	local function power()
		local sum, build = 0, 0
		for category in K.firstRoll do
			sum += st.N[category]
			build += ladderAt(category, st.N[category])
		end
		local p = {lnTrain = Model.trainingLogOf(K, st.tr), lnBuild = build, lnGear = ladderAt("gear", sum / nCat), lnLegacy = lnLegacy, lnShop = lnShop}
		p.lnm = p.lnTrain + p.lnBuild + p.lnGear + p.lnLegacy + p.lnShop
		return p
	end
	local function lumpIncome(e)
		return lumpPay(eff, e)
	end
	local function clearMinutes(s)
		return Model.rewardMinutes(K, if stages[s].isBoss then "bossFirst" else "storyFirst", stages[s].arc)
	end
	local function contIncome(x0, x1) -- income from continuous play over [x0, x1), one kind of minute (time points split them)
		return (x1 - x0) * 60 * (if cur.isActive(0.5 * (x0 + x1)) then activeIncome else afkIncome)
	end

	-- distinct time points and their events
	local times, groups = {}, {}
	for _, ev in evs do
		if #times == 0 or times[#times] ~= ev.u then
			table.insert(times, ev.u)
			table.insert(groups, {})
		end
		table.insert(groups[#groups], ev)
	end
	local rebirthIndex = {}
	for j, group in groups do
		for _, ev in group do
			if ev.kind == "rebirth" then rebirthIndex[ev.arg] = j end
		end
	end
	-- the saving plan of the run: Rpost[j] = income due after time point j (all its events done) up to the next rebirth
	local Rpost, planK = nil, nil
	local function detIncome(ev)
		if ev.kind == "clear" then return clearMinutes(ev.arg) * eff.incomeMult end
		if ev.kind == "lump" then return lumpIncome(ev.arg) end
		return 0
	end
	local function plan()
		planK = st.rebirths + 1
		local jk = rebirthIndex[planK]
		if not jk then Rpost = nil; return end
		Rpost = {[jk] = 0}
		local rpre = 0
		for _, ev in groups[jk] do
			if ev.kind == "rebirth" then break end
			rpre += detIncome(ev) -- first clears at the rebirth's own time come before it
		end
		for j = jk - 1, 1, -1 do
			Rpost[j] = rpre + contIncome(times[j], times[j + 1])
			local r = Rpost[j]
			for _, ev in groups[j] do r += detIncome(ev) end
			rpre = r
			if times[j] < (if st.rebirths > 0 then tl.rebirthU[st.rebirths] else 0) then break end
		end
	end
	plan()

	local samples, clears, firstClear, rebirthAt, rebirthValue = {}, {}, {}, {}, {}
	local F = -math.huge
	local Rnow = math.huge -- income still due before the next rebirth, at this moment
	local function invest()
		local H = if Rpost then math.max(0, K.prices.rebirthMin - Rnow) else 0
		local amount = st.held - H
		if amount <= 0 then return end
		local left = Model.spend(K, st.tr, amount, tiers)
		st.held -= amount - left
		st.invested += amount - left
	end
	local function pay(minutes)
		st.earned += minutes
		st.held += minutes
	end
	local function sample(u)
		local p = power()
		if p.lnm > F then F = p.lnm end
		p.u, p.earned, p.invested, p.N, p.run, p.current, p.tiers = u, st.earned, st.invested, table.clone(st.N), st.rebirths, st.current, tiers
		p.tr = copyTraining(st.tr) -- the walls (P2.8) grow training from a stage's arrival state
		table.insert(samples, p)
	end
	local function markCleared(s)
		st.clearedThisRun[s] = true
		if s == #stages or stages[s + 1].arc ~= stages[s].arc then
			arcsThisRun += 1
			tiers = openTiersFor(K, arcsThisRun)
		end
		while st.clearedThisRun[st.current + 1] do st.current += 1 end
	end
	local function replay(u, canInvest)
		while st.current < st.frontier do
			local s = st.current + 1
			if not threats then
				markCleared(s)
			elseif stages[s].special or threats[s] <= power().lnm then
				local minutes = if rb.replayFirstClear then clearMinutes(s) else 0
				pay(minutes * eff.incomeMult)
				markCleared(s)
				table.insert(clears, {u = u, s = s, run = st.rebirths, replay = true, minutes = minutes})
				if canInvest then invest() end
			else
				break
			end
		end
	end

	local t, lastActive = 0, true
	for j, x in times do
		-- continuous play from t to x
		if x > t then
			local minutes, active = (x - t) * 60, cur.isActive(0.5 * (t + x))
			pay(minutes * (if active then activeIncome else afkIncome))
			local rolls = minutes * (if active then activeRolls else afkRolls) + math.max(0, math.min(x, fsEnd) - t) * 60 * fsRate
			for category in K.firstRoll do st.N[category] += rolls end
			lastActive = active
		end
		t = x
		local canInvest = eff.autoUpgrade or lastActive or cur.isActive(x)
		Rnow = if Rpost and Rpost[j] then Rpost[j] else math.huge
		if Rpost and Rpost[j] then
			for _, ev in groups[j] do
				if planK and j == rebirthIndex[planK] and ev.kind == "rebirth" then break end
				Rnow += detIncome(ev)
			end
		end
		if canInvest then invest() end
		local discrete = #groups[j] > 1 or groups[j][1].kind ~= "tick" or (st.current < st.frontier)
		if discrete then sample(x) end -- the left limit at x
		for _, ev in groups[j] do
			if ev.kind == "clear" and ev.arg > st.frontier then
				local s = ev.arg
				local pre = power().lnm
				if pre > F then F = pre end
				local minutes = clearMinutes(s)
				Rnow -= detIncome(ev)
				pay(minutes * eff.incomeMult)
				st.frontier = s
				markCleared(s)
				local rec = {u = x, s = s, run = st.rebirths, replay = false, minutes = minutes, pre = pre}
				table.insert(clears, rec)
				firstClear[s] = rec
				if canInvest then invest() end
			elseif ev.kind == "rebirth" then
				local k = ev.arg
				local pBefore = power().lnm
				if pBefore > F then F = pBefore end
				local before = copyState(st)
				local value
				st, value = Model.applyRebirth(K, st, Model.rebirthContext(K, gacha, before, typeName))
				arcsThisRun = 0
				tiers = openTiersFor(K, 0)
				refresh()
				plan()
				Rnow = if Rpost and Rpost[j] then Rpost[j] else math.huge
				local after = false
				for _, later in groups[j] do
					if after and Rpost then Rnow += detIncome(later) end
					if later == ev then after = true end
				end
				rebirthAt[k] = {u = x, F = F, before = before, after = copyState(st)}
				rebirthValue[k] = value
			elseif ev.kind == "paradise" then
				st.paradise = true
				lnLegacy = Model.legacyLog(K, st.rebirths, st.paradise)
			elseif ev.kind == "lump" then
				local e = ev.arg
				Rnow -= detIncome(ev)
				pay(lumpIncome(e))
				for category in K.firstRoll do st.N[category] += e.rolls[category] or 0 end
				if canInvest then invest() end
			end
		end
		replay(x, canInvest)
		sample(x)
	end

	-- lookups: the last sample at or before u (of run `run` when given), interpolated toward the next sample of the same run
	local function interp(a, b, u)
		if not b or b.run ~= a.run or b.u <= a.u then return a end
		local f = (u - a.u) / (b.u - a.u)
		if f <= 0 then return a end
		local r = {u = u, run = a.run, current = a.current, tiers = a.tiers, N = {}}
		for _, name in SAMPLE_FIELDS do r[name] = a[name] + f * (b[name] - a[name]) end
		for category, n in a.N do r.N[category] = n + f * (b.N[category] - n) end
		return r
	end
	local function lastIndex(u, strict) -- the last i with samples[i].u <= u (< u when strict), 0 if none
		local lo, hi = 0, #samples
		while lo < hi do
			local mid = (lo + hi + 1) // 2
			local su = samples[mid].u
			if (if strict then su < u else su <= u) then lo = mid else hi = mid - 1 end
		end
		return lo
	end
	local traj = {du = du, samples = samples, clears = clears, firstClear = firstClear, rebirthAt = rebirthAt, rebirthValue = rebirthValue, uEnd = uEnd}
	function traj.at(u, run)
		local i = math.max(1, lastIndex(u, false))
		if run then
			while i > 1 and samples[i].run > run do i -= 1 end
		end
		local b = samples[i + 1]
		return if b and b.u > u and (not run or b.run == run) then interp(samples[i], b, u) else samples[i]
	end
	function traj.before(u)
		local i = lastIndex(u, true)
		if i == 0 then return samples[1] end
		return interp(samples[i], samples[i + 1], u)
	end
	return traj
end

-- threatLog(s) = F(tau(s)-), the regular's frontier power (the running max of lnm) just before stage s's own first-clear reward:
-- the largest lnm over the samples before tau(s), and the left limit at tau(s) (§4 anchoring). Special stages get none.
function Model.threats(K, stages, tl, traj)
	local out, samples, i, best = {}, traj.samples, 1, -math.huge
	for s, st in stages do
		local tau = tl.tau[s]
		while i <= #samples and samples[i].u < tau do
			if samples[i].lnm > best then best = samples[i].lnm end
			i += 1
		end
		if not st.special then out[s] = math.max(best, traj.before(tau).lnm) end
	end
	return out
end

-- h <- (h + step(h)) / 2, elementwise for a table h (a number works too), until max |delta h| < tolH or maxPasses. Damped,
-- because a stage near a window edge can make the plain iteration flip between two states (a 2-cycle); averaging removes it.
-- Returns {h, passes, converged, last = {h, delta, maxDelta}}.
function Model.dampedFixedPoint(step, h0, tolH, maxPasses)
	local h, last = if type(h0) == "table" then table.clone(h0) else h0, nil
	for pass = 1, maxPasses do
		local s, new, delta, maxDelta = step(h), nil, nil, 0
		if type(h) == "table" then
			new, delta = {}, {}
			for k, v in h do
				new[k] = 0.5 * (v + s[k])
				delta[k] = new[k] - v
				maxDelta = math.max(maxDelta, math.abs(delta[k]))
			end
		else
			new = 0.5 * (h + s)
			delta = new - h
			maxDelta = math.abs(delta)
		end
		h, last = new, {h = new, delta = delta, maxDelta = maxDelta}
		if maxDelta < tolH then return {h = h, passes = pass, converged = true, last = last} end
	end
	return {h = h, passes = maxPasses, converged = false, last = last}
end

-- The replay after each rebirth k of a trajectory: h[k] = clearTime of the run after rebirth k against F(t_k-), the frontier
-- power before it. Replay lengths are quantised to the time points (1-min ticks and session starts), because replay clears
-- happen only there. A run that never regains F(t_k-) before the next rebirth (or the end) gives h[k] = that whole run and is
-- listed in notRegained. Returns h, notRegained.
function Model.replayLengths(traj, ks)
	local h, notRegained = {}, {}
	for k in ks do
		local r = traj.rebirthAt[k]
		local runEnd = if traj.rebirthAt[k + 1] then traj.rebirthAt[k + 1].u else traj.uEnd
		local d = Model.clearTime(function(x) return traj.at(r.u + x, k).lnm end, r.F, runEnd - r.u, traj.du)
		if d == math.huge then
			d = runEnd - r.u
			table.insert(notRegained, k)
		end
		h[k] = d
	end
	return h, notRegained
end

-- The anchor: a damped fixed point on the replay lengths replayH = {[k] = online hours} of the regular player.
-- Pass 0: the timeline without replayH, its trajectory (replays pay nothing) and the threats. Each pass then rebuilds the
-- timeline with replayH, runs the trajectory with the previous pass's threats (so replays re-pay first clears) and takes new
-- threats; replayH'[k] = Model.replayLengths. It stops when every replayH moves by less than 1 min (in online hours), or after
-- 12 damped passes with the flag anchor_not_converged (the last pass's replayH and delta in its text).
-- h0 = the starting replayH (solveK warm-starts with the previous answer). Without it the iteration starts from one UNDAMPED pass,
-- h0 = step(0): from 0 the 1/2 damping halves the gap at most once a pass, so a 3.4 h replay needs about 8 passes before the
-- step even settles (P2.7 review). opts.du is passed to the trajectory. Returns {tl, traj, threats, passes (every step
-- evaluated, the undamped one included), converged, replayH (the h the returned timeline was built with), fixedPoint}.
-- replay_not_regained flags each k of Model.replayLengths' notRegained in the last pass.
function Model.anchorTimeline(K, gacha, stages, h0, opts)
	local typeName = "regular"
	local sched = Model.schedule(K, typeName)
	local tl = Model.timeline(K, typeName, stages)
	local traj = Model.anchorTrajectory(K, gacha, stages, tl, sched, nil, opts)
	local cur = {tl = tl, traj = traj, threats = Model.threats(K, stages, tl, traj), replayH = nil, notRegained = {}}
	local function step(h)
		local tlN = Model.timeline(K, typeName, stages, h)
		local trajN = Model.anchorTrajectory(K, gacha, stages, tlN, sched, cur.threats, opts)
		local out, notRegained = Model.replayLengths(trajN, h)
		cur = {tl = tlN, traj = trajN, threats = Model.threats(K, stages, tlN, trajN), replayH = h, notRegained = notRegained}
		return out
	end
	local start, undamped = h0, 0
	if not start then
		local zeros = {}
		for k = 1, #tl.rebirthU do zeros[k] = 0 end
		start, undamped = step(zeros), 1
	end
	local fp = Model.dampedFixedPoint(step, start, 1 / 60, 12)
	local function list(t)
		local parts = {}
		for k, v in t do parts[k] = string.format("%.4g", v) end
		return table.concat(parts, ", ")
	end
	for _, k in cur.notRegained do
		table.insert(cur.tl.flags, {id = "replay_not_regained", text = string.format("the run after rebirth %d never regains F(t_k-) before the next rebirth", k)})
	end
	if not fp.converged then
		table.insert(cur.tl.flags, {id = "anchor_not_converged", text = string.format("after %d passes replayH = {%s} h, last change {%s} h",
			undamped + fp.passes, list(fp.last.h), list(fp.last.delta))})
	end
	return {tl = cur.tl, traj = cur.traj, threats = cur.threats, passes = undamped + fp.passes, converged = fp.converged, replayH = cur.replayH, fixedPoint = fp}
end

-- Solve the training rate k so that the converged anchor's training multiplier at tau(93) is K.training.finalMult (x2000, §14).
-- Sets K.training.k and returns k plus the evaluated {k, lnTrain} pairs.
-- Ruling: lnTrain is read at tau(93) AFTER its clear (at(), with the final boss's 15 min invested), because §14's split is the
-- regular's training once the final arc is cleared.
-- Ruling: k is re-solved in each scenario, because the x2000 split is the design intent, not k itself.
-- Ruling: the bracket (0, 1) is narrowed as in bisection, but each new point is the false-position point in ln(1 + k) (the
-- Illinois variant, which halves the stale end's value so it converges superlinearly, never leaving the bracket): lnTrain is
-- nearly linear in ln(1 + k) (levels x ln(1 + k)), so this needs about 3 anchors where plain bisection needs about 17. It stops
-- when exp(lnTrain) is within 5e-4 of finalMult (half the 1e-3 the plan checks). Every evaluated pair must be monotone in k, or it errors: a bracketing search
-- is meaningless on a non-monotone function.
function Model.solveK(K, gacha, stages)
	local target, pairs, warm = math.log(K.training.finalMult), {}, nil
	local function eval(k)
		Model.setKnob(K, "training.k", k)
		local a = Model.anchorTimeline(K, gacha, stages, warm)
		warm = a.fixedPoint.h
		local v = a.traj.at(a.tl.tau[#stages]).lnTrain
		table.insert(pairs, {k = k, lnTrain = v})
		local sorted = table.clone(pairs)
		table.sort(sorted, function(x, y) return x.k < y.k end)
		for i = 2, #sorted do
			if sorted[i].lnTrain < sorted[i - 1].lnTrain then
				local parts = {}
				for _, p in sorted do table.insert(parts, string.format("(%.6g, %.6g)", p.k, p.lnTrain)) end
				error("solveK: lnTrain(τ93) not monotone in k: " .. table.concat(parts, " "), 0)
			end
		end
		return v - target
	end
	-- x = ln(1 + k); f(x = 0) = -target (no training), never evaluated
	local xlo, flo, xhi = 0, -target, math.log(2)
	local fhi = eval(1)
	if fhi < 0 then error(string.format("solveK: even k = 1 gives lnTrain(tau93) = %.6g < ln %g", fhi + target, K.training.finalMult), 2) end
	local side = 0
	for _ = 1, 60 do
		local x = xlo - flo * (xhi - xlo) / (fhi - flo)
		if not (x > xlo and x < xhi) then x = 0.5 * (xlo + xhi) end -- rounding put it on an end: bisect
		local f = eval(math.exp(x) - 1)
		if math.abs(math.exp(f) - 1) <= 5e-4 then return K.training.k, pairs end
		if f < 0 then
			xlo, flo = x, f
			if side == -1 then fhi *= 0.5 end
			side = -1
		else
			xhi, fhi = x, f
			if side == 1 then flo *= 0.5 end
			side = 1
		end
	end
	error("solveK: no k within 60 steps", 2)
end

-- Anchored walls: margins, clearability, Determination (P2.8) ---------------------------------------------------------------
-- A stage's wall runs from its arrival (tau(s-1), the stage before it cleared) to its own target clear tau(s). Its margin is
-- M = threat / arrival power, so the threat is the arrival power x M, and M = exp(r x wall) for the stage's role (§4).
-- Ruling: no extra per-role factor until phase 3's fight model turns required power into enemy stats.

-- §4: a wall of margin M at log-power growth r per hour lasts ln M / r; 0 when M <= 1, math.huge when r <= 0 and M > 1.
function Model.wallTime(M, r)
	if M <= 1 then return 0 end
	if r <= 0 then return math.huge end
	return math.log(M) / r
end

-- §4: the margin a wall of t hours at growth r per hour sets.
function Model.wallMargin(r, t)
	return math.exp(r * t)
end

-- §4 training-only rule: training alone clears the wall within 2x its target when rTrain >= ln M / (2 wallH).
function Model.trainCheck(rTrain, M, wallH)
	return rTrain >= math.log(M) / (2 * wallH)
end

-- §14 Determination after stuckH hours on a wall of target targetH: 0 up to the target, then perQuarter + perLoss x
-- lossesPerQuarter (one loss a quarter: +12%) for every completed quarter of the target beyond it, capped at cap (+50%).
-- The 1e-9 keeps float noise on a whole quarter from losing it. Keep it: walls can clear exactly on a step (stages 43 and 49 at
-- base clear their P90 Determination wall at exactly 2.000x, +48% after 4 quarters), so P2.10's "<= 2x" row must use <=.
function Model.determination(K, stuckH, targetH)
	if stuckH <= targetH then return 0 end
	local d = K.determination
	local q = math.floor((stuckH - targetH) / (targetH / 4) + 1e-9)
	return math.min(d.cap, q * (d.perQuarter + d.perLoss * d.lossesPerQuarter))
end

-- Ruling: a wall not cleared within WALL_HORIZON x its target counts as never (math.huge), because the checks stop at 2x and
-- the search needs an end.
local WALL_HORIZON = 10

-- Income-minutes earned from online time u0 to u0 + d (d <= horizon) by a player of schedule sched stuck on one stage: play at
-- playRates plus the dayEvents lumps in (u0, u0 + d), under shop effects eff. No first clears, because the player is stuck. A lump
-- at u0 + d itself is left out, as the threat F(tau(s)-) leaves out the lumps at tau(s).
-- Anchor only (the regular, no AFK): AFK income is counted as invested at once, which a type without AutoUpgrade cannot do.
local function stuckIncome(K, sched, eff, u0, horizon)
	local activeRate, afkRate = playRates(K, eff, sched)
	local a, len = sched.activeH / sched.gaps, sched.sessionH
	local function activeTo(x) -- active online hours in [0, x]: each session plays its active hours first
		local n = math.floor(x / len)
		return n * a + math.min(x - n * len, a)
	end
	local lumps = {} -- in order of u
	for day = math.floor(u0 / sched.onlineH) + 1, math.floor((u0 + horizon) / sched.onlineH) + 1 do
		for _, e in Model.dayEvents(K, sched, day) do
			if e.u > u0 then table.insert(lumps, {u = e.u, min = lumpPay(eff, e)}) end
		end
	end
	local active0 = activeTo(u0)
	return function(d)
		local active = activeTo(u0 + d) - active0
		local sum = 60 * (active * activeRate + (d - active) * afkRate)
		for _, e in lumps do
			if e.u >= u0 + d then break end
			sum += e.min
		end
		return sum
	end
end

-- The walls of the converged anchor (Model.anchorTimeline's tl, traj, threats): {[s] = A} for every non-special stage. A special
-- stage has no threat, so it has no wall; the stage after it arrives at the special's own clear time.
--   threatLog, arrivalLog   F(tau(s)-) (Model.threats) and F(u0), the frontier power once every event at the arrival u0 is done
--                           (u0 = tau(s-1), or the end of a replay lock after it)
--   M, r, wallH             M = exp(threatLog - arrivalLog), wallH = tau(s) - u0 (or the lock start, for a stage pinned to a
--                           lock end), r = ln M / wallH
--   rTrain, trainCheck      [lnTrain(arrival training + the wall's income) - lnTrain(arrival)] / wallH; Model.trainCheck
--   trainOnlyWallH          clearTime of arrivalLog + the training grown by the income since arrival, the rest frozen at arrival
--   trainOnlyWallP90H       the same from the p90-unlucky arrival: the p10 build (buildLogQuantile, q = 0.1) in place of E[ln]
--   detWallH, detWallP90H   bosses only (determination.bossesOnly): the same two plus 0.5 ln(1 + determination(K, d, wallH)),
--                           a bonus on the power product (§2/§4)
-- Ruling: a stuck player postpones the rebirth, so a wall never crosses one: build, gear, legacy and shop stay as at arrival and
-- every income-minute since arrival goes into the arrival training at its open tiers. Beli held at arrival (a rebirth saving)
-- stays held: only income since arrival counts.
-- Ruling (controller, P2.8): a wall never includes a locked replay. When a lock lies in [tau(s-1), tau(s)] (a lock starting at
-- tau(s-1) counts: that stage was cleared just before the rebirth), the stage arrives at the lock's end, back at the frontier:
-- arrivalLog = F there and wallH = tau(s) - the lock's end. During a replay the player re-clears old stages, not stuck at s.
-- The lock's end comes from the fixed point's replayH (1-min tolerance), so the arrival is the later of the lock's end and the
-- first sample of that run that has re-cleared up to s-1 and regained the frontier power F(t_k-).
-- Ruling (controller, provisional, for the owner): the scripted first-session rolls (§14, firstSessionRolls) are guaranteed, not
-- luck, so the frozen player of the training-only, P90 and Determination walls keeps receiving them on schedule (build and gear at
-- the mean N, as in the trajectory); no other roll arrives.
-- A.arrivalU = the arrival time u0.
function Model.anchor(K, gacha, stages, tl, traj, threats)
	local samples, out, i, F = traj.samples, {}, 1, -math.huge
	local locks = {}
	if K.timeline.replayLock then
		for k, w in tl.replayWindows or {} do
			if w.to > w.from then table.insert(locks, {from = w.from, to = w.to, k = k}) end
		end
	end
	local nCat = 0
	for _ in K.firstRoll do nCat += 1 end
	local fsRate, fsEnd = K.firstSessionRolls.count / nCat / K.firstSessionRolls.minutes, K.firstSessionRolls.minutes / 60
	local function gearAt(N)
		local sum = 0
		for _, n in N do sum += n end
		return Model.gearLog(K, gacha, sum / nCat)
	end
	for s, st in stages do
		local u0, u1, locked = tl.tau[s - 1], tl.tau[s], false
		for _, w in locks do
			if w.from >= tl.tau[s - 1] and w.to <= tl.tau[s] then
				locked = true
				-- a stage pinned to a lock's end (an anchor moved by the lock) stayed at the frontier before it: its wall ends there
				if w.to < tl.tau[s] then
					local back = tl.tau[s] -- the first sample of run k back at the frontier (none before tau(s): wallH 0, an error below)
					for j = i, #samples do
						local x = samples[j]
						if x.u >= tl.tau[s] then break end
						if x.run == w.k and x.current >= s - 1 and x.lnm >= traj.rebirthAt[w.k].F then back = x.u; break end
					end
					u0 = math.max(u0, w.to, back)
				else
					u1 = w.from
				end
			end
		end
		while i <= #samples and samples[i].u <= u0 do
			if samples[i].lnm > F then F = samples[i].lnm end
			i += 1
		end
		if not st.special then
			-- the last sample at or before u0, with its training state: at a time point (every tau) it is that point's last sample.
			-- shortcut: a lock's end need not be a time point; when it is the arrival, the state there (already back at the frontier)
			-- can be up to one step (1 min) early and its income since then is not counted; upgrade by adding the lock ends as
			-- trajectory time points if that matters.
			local arr = samples[i - 1]
			if not (u1 - u0 > 0) then error(string.format("anchor: stage %d has a wall of %.9g h (arrival %.9g h, end %.9g h)", s, u1 - u0, u0, u1), 2) end
			-- shortcut: a rebirth at tau(s-1) with no replay would make arr the state after it; no stage ties one at base or in the
			-- six scenarios (it takes a float coincidence), so this errors instead; if one does, arrive with rebirthAt[k].before
			local prev = traj.firstClear[s - 1]
			if not locked and prev and prev.run ~= arr.run then error(string.format("anchor: stage %d arrives at rebirth %d's own time %.9g h", s, arr.run, u0), 2) end
			local owned = if arr.run > 0 then traj.rebirthAt[arr.run].after.owned else {}
			local wallH, threatLog, horizon = u1 - u0, threats[s], WALL_HORIZON * (u1 - u0)
			local income = stuckIncome(K, Model.schedule(K, "regular", owned), Model.shopEffects(K, owned), u0, horizon) -- the anchor's player
			local lnTrain0 = Model.trainingLogOf(K, arr.tr)
			local function grown(d)
				local tr = copyTraining(arr.tr)
				Model.spend(K, tr, income(d), arr.tiers)
				return Model.trainingLogOf(K, tr) - lnTrain0
			end
			-- the scripted first-session rolls since arrival: the log-power they add over arrival, at E[ln] or (p10) the build's p10
			local fsRolls = function(d) return 60 * fsRate * math.max(0, math.min(u0 + d, fsEnd) - u0) end
			local roll0 = Model.buildLog(K, gacha, arr.N) + gearAt(arr.N)
			local roll0p10 = Model.buildLogQuantile(K, gacha, arr.N, 0.1) + gearAt(arr.N)
			local function rolled(d, p10)
				local add = fsRolls(d)
				if add == 0 then return 0 end
				local N = {}
				for c, n in arr.N do N[c] = n + add end
				return if p10 then Model.buildLogQuantile(K, gacha, N, 0.1) + gearAt(N) - roll0p10 else Model.buildLog(K, gacha, N) + gearAt(N) - roll0
			end
			-- lnAt never falls as d grows (income, scripted rolls and Determination only rise), so the step only sets the cost
			local function wall(from, p10, det)
				return Model.clearTime(function(d)
					return from + grown(d) + rolled(d, p10) + (if det then 0.5 * math.log(1 + Model.determination(K, d, wallH)) else 0)
				end, threatLog, horizon, wallH / 20)
			end
			local lnM, rTrain = threatLog - F, grown(wallH) / wallH
			local p90 = F - arr.lnBuild + Model.buildLogQuantile(K, gacha, arr.N, 0.1)
			local a = {threatLog = threatLog, arrivalLog = F, arrivalU = u0, M = math.exp(lnM), r = lnM / wallH, wallH = wallH, rTrain = rTrain,
				trainCheck = Model.trainCheck(rTrain, math.exp(lnM), wallH), trainOnlyWallH = wall(F, false), trainOnlyWallP90H = wall(p90, true)}
			if st.isBoss or not K.determination.bossesOnly then
				a.detWallH, a.detWallP90H = wall(F, false, true), wall(p90, true, true)
			end
			out[s] = a
		end
	end
	return out
end

-- Forward predictions per type, MVT rebirth timing, the replay ratio (P2.9) ------------------------------------------------
-- Every type plays its own schedule against the threats anchored on the regular player (§4). The forward rule:
--   steps of du online hours (1 min) through active minutes; an AFK stretch is one step, because it never clears a stage and
--   (without AutoUpgrade) never invests, so nothing inside it depends on the minute (with AutoUpgrade the stretch's income is
--   invested at its end: spend is path-free, and power only rises inside it). Every step also ends at a session edge, a lump
--   and a stop time. A time point x runs (with the order exception below): the lumps due at x; investing (active, the step before
--   it was active, or AutoUpgrade); then, in an active minute only, the clears (each takes minStageMin; the next stage must be
--   unlocked: s <= 68, Paradise or no newWorldLock; and special or threat <= lnm), the rebirth when due, and the replay clears.
-- Ruling: at a point with lumps right after an active minute a session ends, so the order is the anchor's: the clears due then, the
-- rebirth, then the lumps (they open the next session, so a rebirth there keeps them). After an AFK minute the lumps are login
-- credits: they come first, then the player buys and fights. (Either way no stage falls before its tau: the anchor's threat
-- F(tau(s)-) is its power just before tau(s), which every earlier lump already raised.)
-- Ruling: a rebirth and Paradise are player actions, so they happen in active minutes only (a due time inside AFK waits).
-- Ruling: rebirth k's gate is checked on this run's progress (current), because ActionRebirth checks Story.Progress[gate arc]
-- .BossCleared, which a rebirth resets.
-- The rebirth saving is the anchor's: held is kept at max(0, rebirthMin - R), R = the play and lump income still due before the
-- rebirth's due time, so held reaches rebirthMin there; past it (a gate not yet reached) held stays at rebirthMin and is lost at
-- the rebirth, which also waits for held >= rebirthMin. R also counts the first clears still needed to reach the gate (certain to
-- pay before the rebirth, like the anchor's planned frontier clears); any other first-clear reward is invested.

-- "the same instant": float noise on an hour count (ulps at 1,000 h are ~1e-13); well below BEFORE_END (1e-9), so the day-1 streak
-- claimed just before a session's end stays a point of its own instead of merging into the next session's start
local FWD_EPS = 1e-9

-- Note: u = d x onlineH is labelled day d (the end of day d), yet a rebirth there keeps day d+1's first-session lumps (the anchor's
-- order: a rebirth at a session start ends the day before, and those lumps open the new run).
local function dayOf(u, onlineH)
	return math.max(1, math.ceil(u / onlineH - TIMELINE_EPS))
end

-- The context of a type's forward runs: the knobs (opts.schedule merged into K.types[typeName] and opts.supply replacing
-- K.supply, on a shallow copy, so K is untouched), the regular's threats, the schedule, the rebirth plan (due times from the type's
-- own timeline or opts.rebirthDays; gates from the regular's frontier at its k-th rebirth or opts.gates) and the spender package
-- opts.package = {incomeMult (all income), extraRollsPerDay (per category, spread over the active minutes)}.
local function forwardCtx(K, gacha, stages, anchor, typeName, opts)
	opts = opts or {}
	if not K.types[typeName] then error("predict: unknown player type " .. tostring(typeName), 3) end
	local Kp = K
	if opts.schedule or opts.supply then
		Kp = table.clone(K)
		if opts.schedule then
			Kp.types = table.clone(K.types)
			local t = table.clone(K.types[typeName])
			for key, v in opts.schedule do t[key] = v end
			Kp.types[typeName] = t
		end
		if opts.supply then Kp.supply = opts.supply end
	end
	local sched, rb = Model.schedule(Kp, typeName), Kp.rebirth
	local tl = if opts.rebirthDays then nil else Model.timeline(Kp, typeName, stages)
	local rebirthU, gates = {}, {}
	for k = 1, rb.prestige do
		rebirthU[k] = if tl then tl.rebirthU[k] else (opts.rebirthDays[k] or error("predict: opts.rebirthDays has no day for rebirth " .. k, 3)) * sched.onlineH
		local at = anchor.traj.rebirthAt[k]
		gates[k] = if opts.gates then opts.gates[k] elseif at then at.before.frontier else nil
	end
	local lastParadise, lastArc3, arcsUpTo, arcs, rewardsTo = 0, 0, {[0] = 0}, 0, {[0] = 0}
	for s, x in stages do
		if not x.newWorld then lastParadise = s end
		if x.arc == 3 then lastArc3 = s end
		if s == #stages or stages[s + 1].arc ~= x.arc then arcs += 1 end
		arcsUpTo[s] = arcs -- arcs cleared this run once `current` is s (the tier unlocks count them, as ServerTick does)
		rewardsTo[s] = rewardsTo[s - 1] + Model.rewardMinutes(Kp, if x.isBoss then "bossFirst" else "storyFirst", x.arc) -- first-clear minutes of stages 1..s
	end
	local pkg = opts.package or {}
	return {
		K = Kp, gacha = gacha, stages = stages, threats = anchor.threats, typeName = typeName, sched = sched, onlineH = sched.onlineH,
		rebirthU = rebirthU, gates = gates, finalU = targetDays(Kp.targets.final[typeName]) * sched.onlineH,
		lastParadise = lastParadise, lastArc3 = lastArc3, arcsUpTo = arcsUpTo, rewardsTo = rewardsTo,
		pkgIncome = pkg.incomeMult or 1, pkgRolls = pkg.extraRollsPerDay or 0, ladderAt = ladderMemo(Kp, gacha), days = {},
		active = sched.isActive, -- the minute starting at u is active (the step from u plays it)
	}
end

local function freshStart(ctx)
	return {st = Model.newState(ctx.K), u = 0, F = -math.huge, nextClear = 0}
end

-- One forward run from init = {st, u, F, nextClear, lumpsDone?}: everything at init.u is already done (st is copied, never changed),
-- except the lumps at init.u when lumpsDone == false (a state taken at a rebirth before them). It runs to
-- run.uEnd, or until run.stopWhen(st, lnm) holds after a time point. run = {du, uEnd, rebirthU = {[k] = due u}, gates = {[k] =
-- stage}, maxRebirths (no rebirth past it), stops? (ascending u: each ends a step; with run.snaps, snaps[i] = the state there),
-- snapClears? = {[s] = true} (clearSnaps[s] = the state right after stage s's first clear), stopWhen?}. A stop's snap = {runF and
-- earned after the point, init = the state at the moment a rebirth there would happen (before the lumps after an active minute)}.
-- Returns {samples, firstClear = {[s] = u}, clearsByRun = {[run] = {[s] = first u}}, rebirths = {{k, u, frontier, current, F,
-- value, after = state}}, paradiseU, heldMaxH, runF = the running max of lnm since the last rebirth (or init), replayMin = first-
-- clear minutes re-paid on replayed stages, snaps, clearSnaps, u, st}. Two samples per time point: pre = after the play up to it,
-- before its events; then after them. Sample = {u, lnm, F (all-time running max), run, current, frontier, invested, held, earned, pre}.
local function forward(ctx, init, run)
	local K, stages, threats, sched = ctx.K, ctx.stages, ctx.threats, ctx.sched
	local rb = K.rebirth
	local st, F, nextClear = copyState(init.st), init.F, init.nextClear
	local u0, du, uEnd, stops = init.u, run.du, run.uEnd, run.stops
	local perHour = math.floor(1 / du + 0.5)
	local minStage = K.timeline.minStageMin / 60
	local sessionH, a = sched.sessionH, sched.activeH / sched.gaps
	local nCat = 0
	for _ in K.firstRoll do nCat += 1 end
	local fsRate, fsEnd = K.firstSessionRolls.count / nCat / K.firstSessionRolls.minutes, K.firstSessionRolls.minutes / 60

	-- per-run constants, refreshed at a rebirth
	local eff, aRate, fRate, aRolls, fRolls, incomeMult, lnLegacy, lnShop
	local function refresh()
		eff = Model.shopEffects(K, st.owned)
		local cur = Model.schedule(K, ctx.typeName, st.owned) -- FishAutoCast changes activeMult
		aRate, fRate = playRates(K, eff, cur)
		aRate, fRate, incomeMult = aRate * ctx.pkgIncome, fRate * ctx.pkgIncome, eff.incomeMult * ctx.pkgIncome
		local r = cur.rolls
		aRolls = if cur.activeH > 0 then (r.challenges + r.playtime + r.battlePass + r.activeDrops + r.gems + ctx.pkgRolls) / (cur.activeH * 60) else 0
		fRolls = if cur.afkH > 0 then r.afkTrickle / (cur.afkH * 60) else 0
		lnLegacy, lnShop = Model.legacyLog(K, st.rebirths, st.paradise), 0.5 * (eff.dmgLog + eff.hpLog)
	end
	refresh()
	local function power() -- Model.powerLog's lnm, through the shared roll memo
		local sum, build = 0, 0
		for category in K.firstRoll do
			sum += st.N[category]
			build += ctx.ladderAt(category, st.N[category])
		end
		return Model.trainingLogOf(K, st.tr) + build + ctx.ladderAt("gear", sum / nCat) + lnLegacy + lnShop
	end

	-- the lumps after u0 (from u0 on when they are pending), in order of u, loaded a day at a time (day d's lie in [(d-1) onlineH, d onlineH))
	local lumps, li, loadedDay = {}, 1, math.floor(u0 / ctx.onlineH)
	local lumpsFrom = if init.lumpsDone == false then u0 - FWD_EPS else u0 + FWD_EPS
	local function lumpAt(i)
		while i > #lumps do
			loadedDay += 1
			local evs = ctx.days[loadedDay]
			if not evs then
				evs = Model.dayEvents(K, sched, loadedDay)
				ctx.days[loadedDay] = evs
			end
			for _, e in evs do
				if e.u > lumpsFrom then table.insert(lumps, e) end
			end
		end
		return lumps[i]
	end
	local function activeTo(x) -- active online hours in [0, x]: each session plays its active hours first
		local n = math.floor(x / sessionH)
		return n * a + math.min(x - n * sessionH, a)
	end

	local heldMax, replayMin, runF = 0, 0, -math.huge
	local function pay(minutes)
		st.earned += minutes
		st.held += minutes
	end
	local function dueU()
		local k = st.rebirths + 1
		return if k <= run.maxRebirths then run.rebirthU[k] else nil
	end
	-- the held Beli the rebirth saving keeps at x (after x's lumps). R also counts the first clears still needed to reach the gate:
	-- they are certain to pay before the rebirth, as the anchor's frontier clears are (the anchor plans those too).
	local function saving(x)
		local T = dueU()
		if not T then return 0 end
		local cost, gate = K.prices.rebirthMin, run.gates[st.rebirths + 1]
		local need = 0
		if gate and gate > st.current then
			local from = if rb.replayFirstClear then st.current else math.max(st.current, math.min(st.frontier, gate))
			need = (ctx.rewardsTo[gate] - ctx.rewardsTo[from]) * incomeMult
		end
		if T <= x + FWD_EPS then return math.max(0, cost - need) end
		local act = activeTo(T) - activeTo(x)
		local R, i = 60 * (act * aRate + (T - x - act) * fRate) + need, li
		local edge = if ctx.active(T - 1e-6) then T - FWD_EPS else T + FWD_EPS -- lumps at T come after a rebirth that ends an active session
		while R < cost do -- the lumps in (x, edge]
			local e = lumpAt(i)
			if e.u > edge then break end
			R += lumpPay(eff, e) * ctx.pkgIncome
			i += 1
		end
		return math.max(0, cost - R)
	end
	-- Beli held beyond the saving: after investing (only maxed lines leave any) or while it cannot be invested (AFK)
	local function invest(x, can)
		local H = saving(x)
		if can then
			local amount = st.held - H
			if amount > 0 then
				local left = Model.spend(K, st.tr, amount, openTiersFor(K, ctx.arcsUpTo[st.current]))
				st.held -= amount - left
				st.invested += amount - left
			end
		end
		heldMax = math.max(heldMax, st.held - H)
	end
	local samples = {}
	local function sample(x, pre)
		local lnm = power()
		if lnm > F then F = lnm end
		if lnm > runF then runF = lnm end
		if not run.noSamples then
			table.insert(samples, {u = x, lnm = lnm, F = F, run = st.rebirths, current = st.current, frontier = st.frontier,
				invested = st.invested, held = st.held, earned = st.earned, pre = pre})
		end
		return lnm
	end

	local firstClear, clearsByRun, clearSnaps, paradiseU = {}, {}, {}, nil
	local function tryParadise(x)
		if not st.paradise and st.rebirths >= rb.prestige and st.current >= ctx.lastParadise then
			st.paradise = true
			lnLegacy = Model.legacyLog(K, st.rebirths, true)
			local byRun = clearsByRun[st.rebirths]
			paradiseU = paradiseU or (byRun and byRun[ctx.lastParadise]) or x -- stamped at stage 68's clear in this run
		end
	end
	local function clears(x, xEnd) -- fights in [x, xEnd), each minStage long, from the first moment the last one allows
		local c = math.max(x, nextClear)
		while c < xEnd - FWD_EPS do
			tryParadise(x)
			local s = st.current + 1
			if s > #stages or (s > ctx.lastParadise and K.timeline.newWorldLock and not st.paradise) then break end
			-- 1e-9: on the anchor's own path power equals the threat F(tau(s)-) only up to float rounding (sums in another order)
			if not (stages[s].special or threats[s] <= power() + 1e-9) then break end
			local new = s > st.frontier
			local minutes = if new or rb.replayFirstClear then Model.rewardMinutes(K, if stages[s].isBoss then "bossFirst" else "storyFirst", stages[s].arc) else 0
			pay(minutes * incomeMult)
			if not new then replayMin += minutes end
			st.current, st.clearedThisRun[s] = s, true
			local byRun = clearsByRun[st.rebirths]
			if not byRun then
				byRun = {}
				clearsByRun[st.rebirths] = byRun
			end
			byRun[s] = byRun[s] or c
			if new then st.frontier, firstClear[s] = s, c end
			invest(x, true)
			if new and run.snapClears and run.snapClears[s] then
				clearSnaps[s] = {st = copyState(st), u = c, F = math.max(F, power()), nextClear = c + minStage}
			end
			c += minStage
		end
		nextClear = c
		tryParadise(x)
	end
	local rebirths = {}
	local function tryRebirth(x, beforeLumps)
		local T, k = dueU(), st.rebirths + 1
		if not T or x < T - FWD_EPS then return false end
		if run.gates[k] and st.current < run.gates[k] then return false end
		if st.held < K.prices.rebirthMin - 1e-6 then return false end
		local lnm = power()
		if lnm > F then F = lnm end
		local before, value = copyState(st), nil
		st, value = Model.applyRebirth(K, st, Model.rebirthContext(K, ctx.gacha, before, ctx.typeName))
		refresh()
		runF = -math.huge
		table.insert(rebirths, {k = k, u = x, frontier = before.frontier, current = before.current, F = F, value = value,
			after = {st = copyState(st), u = x, F = F, nextClear = nextClear, lumpsDone = not beforeLumps}})
		return true
	end

	local si = 1
	while stops and stops[si] and stops[si] <= u0 + FWD_EPS do si += 1 end
	-- the next time point: grid, session edge, lump, stop, a rebirth's due time, end. The grid only in active minutes where a clear
	-- can still come: with the next stage locked (none left, or the New World before Paradise) and no rebirth due, nothing inside
	-- the stretch depends on the minute (spend is path-free and power only rises), as in an AFK stretch.
	local function nextPoint(x, act)
		local nx, T, s = uEnd, dueU(), st.current + 1
		local locked = s > #stages or (s > ctx.lastParadise and K.timeline.newWorldLock and not st.paradise
			and not (st.rebirths >= rb.prestige and st.current >= ctx.lastParadise))
		if act and not (locked and not (T and T <= x + FWD_EPS)) then nx = math.min(nx, (math.floor(x * perHour + 1e-7) + 1) / perHour) end
		if T and T > x + FWD_EPS then nx = math.min(nx, T) end
		local n = math.floor(x / sessionH + FWD_EPS)
		local aEnd = n * sessionH + a
		local l = li
		while lumpAt(l).u <= x + FWD_EPS do l += 1 end -- x's own lumps may still be queued
		nx = math.min(nx, if x < aEnd - FWD_EPS then aEnd else (n + 1) * sessionH, lumpAt(l).u)
		local j = si
		while stops and stops[j] and stops[j] <= x + FWD_EPS do j += 1 end
		if stops and stops[j] then nx = math.min(nx, stops[j]) end
		return nx
	end
	local lastActive = ctx.active(u0)
	local function point(x)
		local act = ctx.active(x)
		local nx = nextPoint(x, act)
		-- after an active minute, lumps at x open the next session: the clears due at x and a rebirth come first (the anchor's order)
		local early, reborn, init = lastActive and lumpAt(li).u <= x + FWD_EPS, false, nil
		if early then
			invest(x, true)
			if act then clears(x, nx) end
			if run.snaps and stops[si] and stops[si] <= x + FWD_EPS then init = {st = copyState(st), u = x, F = F, nextClear = nextClear, lumpsDone = false} end
			reborn = tryRebirth(x, true)
		end
		while lumpAt(li).u <= x + FWD_EPS do
			local e = lumpAt(li)
			pay(lumpPay(eff, e) * ctx.pkgIncome)
			for category in K.firstRoll do st.N[category] += e.rolls[category] or 0 end
			li += 1
		end
		invest(x, eff.autoUpgrade or lastActive or act)
		if act then
			clears(x, nx)
			if not reborn and tryRebirth(x, false) then clears(x, nx) end
		end
		local lnm = sample(x, false)
		while stops and stops[si] and stops[si] <= x + FWD_EPS do
			if run.snaps then
				run.snapOut[si] = {runF = runF, earned = st.earned, init = init or {st = copyState(st), u = x, F = F, nextClear = nextClear}}
			end
			si += 1
		end
		return nx, act, lnm
	end

	-- An active stretch to the next point that is not a grid step is one step when nothing can happen inside it: the next stage is not
	-- yet clearable and no due rebirth waits only on held Beli, and a dry run of the stretch (its income invested as the saving
	-- allows, its rolls added) still ends below that stage's threat. Exact, because spend is path-free and power only rises inside a
	-- stretch; a stretch whose dry run crosses is stepped by the minute.
	local noJumpUntil = -math.huge
	local function stretchEnd(x, nx)
		if x < noJumpUntil - FWD_EPS then return nx end
		local xs, s, T = nextPoint(x, false), st.current + 1, dueU()
		if not (xs > nx + FWD_EPS) or s > #stages or stages[s].special then return nx end
		if T and T <= x + FWD_EPS and not (run.gates[st.rebirths + 1] and st.current < run.gates[st.rebirths + 1]) then return nx end
		if not (threats[s] > power() + 1e-9) then return nx end
		local trial, minutes = copyTraining(st.tr), (xs - x) * 60
		local amount = st.held + minutes * aRate - saving(xs)
		if amount > 0 then Model.spend(K, trial, amount, openTiersFor(K, ctx.arcsUpTo[st.current])) end
		local add, sum, build = minutes * aRolls + (math.min(xs, fsEnd) - math.min(x, fsEnd)) * 60 * fsRate, 0, 0
		for category in K.firstRoll do
			sum += st.N[category] + add
			build += ctx.ladderAt(category, st.N[category] + add)
		end
		if Model.trainingLogOf(K, trial) + build + ctx.ladderAt("gear", sum / nCat) + lnLegacy + lnShop + 1e-9 < threats[s] then return xs end
		noJumpUntil = xs
		return nx
	end

	local x = u0
	local nx, act, lnm = point(x)
	while x < uEnd - FWD_EPS and not (run.stopWhen and run.stopWhen(st, lnm)) do
		if act then nx = stretchEnd(x, nx) end
		if not (nx > x) then error(string.format("forward: no progress at u = %.17g h", x), 2) end
		local minutes = (nx - x) * 60
		pay(minutes * (if act then aRate else fRate))
		local rolls = minutes * (if act then aRolls else fRolls) + (math.min(nx, fsEnd) - math.min(x, fsEnd)) * 60 * fsRate
		for category in K.firstRoll do st.N[category] += rolls end
		if not (act or eff.autoUpgrade) then heldMax = math.max(heldMax, st.held - saving(nx)) end -- the AFK stock before it is invested
		lastActive, x = act, nx
		sample(x, true)
		nx, act, lnm = point(x)
	end
	return {samples = samples, firstClear = firstClear, clearsByRun = clearsByRun, rebirths = rebirths, paradiseU = paradiseU,
		heldMaxH = heldMax / 60, runF = runF, replayMin = replayMin, snaps = run.snapOut, clearSnaps = clearSnaps, u = x, st = st}
end

-- §4's marginal value rule, the pure core. lnF0(u) = the frontier with no rebirth, lnFR(uR, u) = the frontier at u after a rebirth
-- at uR. At a grid point u (c = u - runStart, a cycle as long as the run so far): r_now = lnF0(u + 1) - lnF0(u), r_cycle =
-- [lnFR(u, u + c) - lnF0(u)] / c. A grid point is a hit when r_cycle >= r_now there AND at every grid point in [u, u + holdH]
-- (holdH, default 0, in the grid's hours). Returns {verdict = "at", u, rNow, rCycle} at the earliest hit; "immediately" when that is
-- grid[1]; "never" when there is none. Each point is evaluated at most once (lnFR is the costly call).
-- Ruling (controller, P2.9 review): rebirthWorthIt holds for one day of play (holdH = onlineH), because r_now's 1-hour difference
-- flickers with session lumps and the earliest single-point hit picked transients (the active's k = 1 at its first affordable point).
function Model.mvt(lnF0, lnFR, grid, runStart, holdH)
	holdH = holdH or 0
	local memo = {}
	local function eval(i)
		local m = memo[i]
		if not m then
			local u = grid[i]
			local c = u - runStart
			if not (c > 0) then error(string.format("mvt: grid point %.9g is not after runStart %.9g", u, runStart), 3) end
			local f0 = lnF0(u)
			local rNow, rCycle = lnF0(u + 1) - f0, (lnFR(u, u + c) - f0) / c
			m = {hit = rCycle >= rNow, rNow = rNow, rCycle = rCycle}
			memo[i] = m
		end
		return m
	end
	for i, u in grid do
		local m = eval(i)
		if m.hit then
			local holds, j = true, i + 1
			while holds and grid[j] and grid[j] <= u + holdH + 1e-9 do
				holds = eval(j).hit
				j += 1
			end
			if holds then return {verdict = if i == 1 then "immediately" else "at", u = u, rNow = m.rNow, rCycle = m.rCycle} end
		end
	end
	return {verdict = "never"}
end

-- shortcut: F_R branches start from the no-rebirth state, so the 360-minute saving is not deducted before the rebirth: the wipe loses
-- those minutes anyway, and only the kept floor(25%) T1 levels see them; deduct it if KeepT1Upgrades scenarios lean on the MVT.
-- The MVT's runs step 1 min like the predictions: 15-min steps moved verdicts (a spurious active k = 3 at day 6 against day 13),
-- and F0 and F_R must step alike (mixing them moved the idler's k = 3).
local MVT_GRID = 0.25

-- The MVT for rebirth k from the run that starts at `start` (a forward state: fresh, or the state right after rebirth k-1).
-- Ruling: the frontier here is the run's own (the running max of lnm since the run started; the branch's since its rebirth), because
-- with the all-time frontier F0 is flat through every replay and the rule would fire inside each one.
-- Ruling: grid points are the 0.25-h points after runStart that are active minutes (a rebirth is an action) and where the run has
-- earned rebirthMin since it started (the cost is affordable), up to 3 x the type's final target; gates are ignored (plan).
local function worthFrom(ctx, start, k)
	local K = ctx.K
	local runStart, uMax = start.u, 3 * ctx.finalU
	local stops = {}
	for i = 1, math.floor((uMax + 1 - runStart) / MVT_GRID + FWD_EPS) do stops[i] = runStart + i * MVT_GRID end
	local snaps = {}
	if #stops > 0 then
		forward(ctx, start, {du = 1 / 60, uEnd = stops[#stops], rebirthU = {}, gates = {}, maxRebirths = start.st.rebirths, stops = stops, snaps = true, snapOut = snaps, noSamples = true})
	end
	local function index(u) return math.floor((u - runStart) / MVT_GRID + 0.5) end
	local grid = {}
	for i, u in stops do
		if u <= uMax + FWD_EPS and ctx.active(u) and snaps[i].init.st.earned - start.st.earned >= K.prices.rebirthMin - 1e-9 then table.insert(grid, u) end
	end
	local branches = {}
	local function lnF0(u) return snaps[index(u)].runF end
	local function lnFR(uR, u)
		local s = snaps[index(uR)].init
		local new, value = Model.applyRebirth(K, s.st, Model.rebirthContext(K, ctx.gacha, s.st, ctx.typeName))
		local r = forward(ctx, {st = new, u = uR, F = s.F, nextClear = s.nextClear, lumpsDone = s.lumpsDone},
			{du = 1 / 60, uEnd = u, rebirthU = {}, gates = {}, maxRebirths = new.rebirths, noSamples = true})
		branches[uR] = {value = value, replayMin = r.replayMin}
		return r.runF
	end
	local w = Model.mvt(lnF0, lnFR, grid, runStart, ctx.onlineH)
	w.k, w.runStart = k, runStart
	if w.u then
		local s, b = snaps[index(w.u)].init, branches[w.u]
		w.day, w.stage = dayOf(w.u, ctx.onlineH), s.st.current
		w.arc = if s.st.current > 0 then ctx.stages[s.st.current].arc else 0
		if b then w.value, w.replayRewardMin = b.value, b.replayMin end
	end
	return w
end

-- One type's journey against the regular's threats (the forward rule above): rebirths 1..prestige at the type's own due times
-- once this run has reached the gate; Paradise as soon as rebirths >= prestige and stage 68 is cleared in this run; then rebirths
-- prestige+1 .. prestige+extraRebirths (credits only) one at a time, each only when worthFrom gives a time before both the final
-- target and the type's own final clear, at that time, in one more pass (at most two extra passes at base). A pass stops once the
-- final stage is cleared and every planned rebirth is done, or at 3 x the final target.
-- Pred = {firstClear = {[s] = u}, clearsByRun, milestones = {arc3, arc13, paradise, final = {u, day, dayF = u / onlineH}} (absent:
-- not reached), rebirths = {{k, u, day, frontier, current, F, value, after}}, extra = {[k] = the MVT verdict}, samples,
-- beliHeldMaxH (hours of income held beyond the rebirth saving: with every line maxed, or AFK), flags = {{id =
-- "post_game_rebirth", k, text}} (a rebirth after the final clear), onlineH, uEnd}.
-- opts = {schedule?, supply?, package?, rebirthDays?, gates?} (forwardCtx), noRebirth? (the reference run: no rebirth at all, so
-- no Paradise and the New World stays locked; it shows what the scheduled rebirths cost in arc-13 days).
function Model.predict(K, gacha, stages, anchor, typeName, opts)
	local ctx = forwardCtx(K, gacha, stages, anchor, typeName, opts)
	local rb, onlineH = ctx.K.rebirth, ctx.onlineH
	local noRebirth = opts and opts.noRebirth
	local rebirthU, maxRebirths = table.clone(ctx.rebirthU), if noRebirth then 0 else rb.prestige
	local function pass()
		return forward(ctx, freshStart(ctx), {du = 1 / 60, uEnd = 3 * ctx.finalU, rebirthU = rebirthU, gates = ctx.gates, maxRebirths = maxRebirths,
			stopWhen = function(st) return st.frontier >= #stages and st.rebirths >= maxRebirths end})
	end
	local r, extra = pass(), {}
	for k = rb.prestige + 1, if noRebirth then 0 else rb.prestige + rb.extraRebirths do
		local start = if k == 1 then freshStart(ctx) elseif r.rebirths[k - 1] then r.rebirths[k - 1].after else nil
		if not start then break end
		local w = worthFrom(ctx, start, k)
		extra[k] = w
		-- a credits-only rebirth is taken before the final target and before the type's own final clear, never as a post-game rebirth
		if not (w.u and w.u < math.min(ctx.finalU, r.firstClear[#stages] or math.huge)) then break end
		rebirthU[k], maxRebirths = w.u, k
		r = pass()
	end
	local function mark(u)
		return if u then {u = u, day = dayOf(u, onlineH), dayF = u / onlineH} else nil
	end
	local flags, finalU = {}, r.firstClear[#stages]
	for _, x in r.rebirths do
		x.day = dayOf(x.u, onlineH)
		if finalU and x.u > finalU then
			table.insert(flags, {id = "post_game_rebirth", k = x.k, text = string.format("rebirth %d at %.4g h comes after the final clear at %.4g h", x.k, x.u, finalU)})
		end
	end
	return {typeName = typeName, onlineH = onlineH, firstClear = r.firstClear, clearsByRun = r.clearsByRun,
		milestones = {arc3 = mark(r.firstClear[ctx.lastArc3]), arc13 = mark(r.firstClear[ctx.lastParadise]), paradise = mark(r.paradiseU), final = mark(finalU)},
		rebirths = r.rebirths, extra = extra, flags = flags, samples = r.samples, beliHeldMaxH = r.heldMaxH, uEnd = r.u}
end

-- Is rebirth k worth it, and when: §4's rule through Model.mvt, with lnF0 and lnFR built by forward runs through applyRebirth (so
-- credits, the shop buy, kept T1 levels, the rolls and the re-paid first clears are all in F_R). k = 1..prestige+1 runs from the
-- state right after the type's rebirth k-1 (its scheduled rebirths); a later k is the prediction's own extra verdict. Legacy
-- applies only up to the prestige (applyRebirth). Returns {verdict = "at" | "immediately" | "never", u?, day?, arc?, stage?, rNow?,
-- rCycle?, value? (applyRebirth's at u), replayRewardMin? (first-clear minutes the branch's replay re-pays), k, runStart?, reason?}.
function Model.rebirthWorthIt(K, gacha, stages, anchor, typeName, k, opts)
	if not (type(k) == "number" and k >= 1 and k % 1 == 0) then error("rebirthWorthIt: k must be a whole number >= 1, got " .. tostring(k), 2) end
	local ctx = forwardCtx(K, gacha, stages, anchor, typeName, opts)
	if k > ctx.K.rebirth.prestige + 1 then
		return Model.predict(K, gacha, stages, anchor, typeName, opts).extra[k]
			or {verdict = "never", k = k, reason = string.format("rebirth %d is not taken, so no run leads to rebirth %d", k - 1, k)}
	end
	local start = freshStart(ctx)
	if k > 1 then
		local r = forward(ctx, start, {du = 1 / 60, uEnd = 3 * ctx.finalU, rebirthU = ctx.rebirthU, gates = ctx.gates, maxRebirths = k - 1,
			stopWhen = function(st) return st.rebirths >= k - 1 end})
		start = r.rebirths[k - 1] and r.rebirths[k - 1].after
		if not start then return {verdict = "never", k = k, reason = string.format("rebirth %d never happens before 3 x the final target", k - 1)} end
	end
	return worthFrom(ctx, start, k)
end

-- §7's replay ratio: the time after a rebirth until lnAfter (power, as a function of the time since the rebirth) reaches threatLog,
-- over the time the previous run took to get there.
function Model.replayRatio(lnAfter, threatLog, runLength, maxDelta, dt)
	return Model.clearTime(lnAfter, threatLog, maxDelta, dt) / runLength
end

-- lnm of one run of a forward result as a function of u: the last sample at or before u, interpolated toward the next one.
local function runPath(samples, run)
	local list = {}
	for _, x in samples do
		if x.run == run then table.insert(list, x) end
	end
	return function(u)
		local lo, hi = 0, #list
		while lo < hi do
			local mid = (lo + hi + 1) // 2
			if list[mid].u <= u then lo = mid else hi = mid - 1 end
		end
		if lo == 0 then return -math.huge end
		local x, y = list[lo], list[lo + 1]
		if not y or y.u <= x.u then return x.lnm end
		return x.lnm + (u - x.u) / (y.u - x.u) * (y.lnm - x.lnm)
	end
end

-- The replay ratios of a type (opts.pred reuses a prediction; the other opts go to Model.predict).
-- byRebirth[k] = §7's ratio (the rows use it): from rebirth k until power reaches the threat of the previous run's best stage
-- (current at the rebirth; threats are nondecreasing, so every stage before it is clearable then), over the time the previous run
-- took to first clear that stage. byRebirthF[k] = the same to regain F(t_k-), P2.7's replayH. byRebirthCleared[k] = the forward
-- run's actual re-clear of that stage (each replayed stage takes minStageMin, active minutes only); math.huge = not regained.
-- curve = {{stage, arc, ratio}}: a single rebirth right after each boss of arcs 2-13 on the type's no-rebirth run; crossArc = the
-- first arc whose ratio is <= checks.replayRatioMax (§7, 0.25). A special stage's threat is the stage's before it.
function Model.replayRatios(K, gacha, stages, anchor, typeName, opts)
	opts = opts or {}
	local pred = opts.pred or Model.predict(K, gacha, stages, anchor, typeName, opts)
	local threats, dt = anchor.threats, 1 / 60
	local function threatOf(s)
		while s > 0 and threats[s] == nil do s -= 1 end
		return threats[s]
	end
	local byRebirth, byRebirthF, byRebirthCleared = {}, {}, {}
	for i, r in pred.rebirths do
		local prevStart = if i == 1 then 0 else pred.rebirths[i - 1].u
		local reach = (pred.clearsByRun[r.k - 1] or {})[r.current]
		local maxDelta = (if pred.rebirths[i + 1] then pred.rebirths[i + 1].u else pred.uEnd) - r.u
		if reach and reach > prevStart and maxDelta > 0 then
			local runLength, path = reach - prevStart, runPath(pred.samples, r.k)
			local function lnAfter(d) return path(r.u + d) end
			byRebirth[r.k] = Model.replayRatio(lnAfter, threatOf(r.current), runLength, maxDelta, dt)
			byRebirthF[r.k] = Model.replayRatio(lnAfter, r.F, runLength, maxDelta, dt)
			local again = (pred.clearsByRun[r.k] or {})[r.current]
			byRebirthCleared[r.k] = if again then (again - r.u) / runLength else math.huge
		end
	end
	local ctx = forwardCtx(K, gacha, stages, anchor, typeName, opts)
	local bosses = {}
	for s, x in stages do
		if x.isBoss and x.arc >= 2 and x.arc <= ctx.K.paradiseLastArc then bosses[s] = true end
	end
	local first = forward(ctx, freshStart(ctx), {du = dt, uEnd = 3 * ctx.finalU, rebirthU = {}, gates = {}, maxRebirths = 0, snapClears = bosses,
		stopWhen = function(st) return st.current >= ctx.lastParadise end})
	local curve, crossArc = {}, nil
	for s, x in stages do
		local snap = first.clearSnaps[s]
		if bosses[s] and snap then
			local new = Model.applyRebirth(ctx.K, snap.st, Model.rebirthContext(ctx.K, gacha, snap.st, ctx.typeName))
			local thr, maxDelta = threatOf(s), 2 * snap.u
			local br = forward(ctx, {st = new, u = snap.u, F = snap.F, nextClear = snap.nextClear}, {du = dt, uEnd = snap.u + maxDelta,
				rebirthU = {}, gates = {}, maxRebirths = new.rebirths, stopWhen = function(_, lnm) return lnm >= thr end})
			local path = runPath(br.samples, new.rebirths)
			local ratio = Model.replayRatio(function(d) return path(snap.u + d) end, thr, snap.u, maxDelta, dt)
			table.insert(curve, {stage = s, arc = x.arc, ratio = ratio})
			if not crossArc and ratio <= ctx.K.checks.replayRatioMax then crossArc = x.arc end
		end
	end
	return {byRebirth = byRebirth, byRebirthF = byRebirthF, byRebirthCleared = byRebirthCleared, curve = curve, crossArc = crossArc}
end

return Model
