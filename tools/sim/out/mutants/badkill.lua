-- model.lua: the paper model of the economy overhaul (phase 2): a closed-form, expected-value model of the spec
-- (docs/superpowers/specs/2026-10-25-economy-design.md, v5; "§n" below is its section n) driven by one knob table.
-- Plan: docs/superpowers/plans/2026-10-25-economy-phase2.md. Context: docs/superpowers/agent-context.md.
--
-- PURE: no Roblox objects, no Lune APIs, no require, no clock, no random numbers. The inputs are a knob table and the
-- StoryArcs data table, which the caller passes in. It runs unchanged under Lune (tools/sim/lune/run.luau) and in Studio.
-- Power is kept in log space: the model stores ln m, m = the per-axis multiplier (§4); it exponentiates only to display.
--
-- This file so far: Model.knobs, Model.setKnob, Model.stages (P2.1); income, prices and rewards (P2.2). The rest arrives in P2.3 onwards.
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
			jackpot10x = 1 / 300, jackpot50x = 1 / 3000,               -- §14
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
	return c1 * (r ^ n) / (r - 1)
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

return Model
