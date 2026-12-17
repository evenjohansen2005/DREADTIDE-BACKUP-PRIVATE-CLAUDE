-- Baseline checks (phase 4, P4.8): today's facts with their code lines, the analytic predictions (written before any player is
-- simulated), the acceptance harnesses (fight 1, Battle Pass AFK, early fishing) and the rows where the paper model must agree
-- with the simulator. Plain Luau: no @lune, no file IO; requires only literal relative paths and the game's data modules.
--
--   Baseline.TODAY                      today's constants, each with its code line (the test re-reads the data where it can)
--   Baseline.vetRates(mult?) -> {[rarity] = p}   BuildCalculator.rollWithLuck's adjusted rates at luck x mult (default 3)
--   Baseline.fishChain                  = Behavior.fishEV (the chain exists once)
--   Baseline.fishTableRatio() -> ratio  the no-streak catch-table EV per 5 s cast against Odd Jobs' 10 s cycle
--   Baseline.predictions(K) -> Pred     see the function
--   Baseline.fightOne(env, n, seedBase?) -> {n, losses, lossShare, roundsMean, hpLeftMean}
--   Baseline.bpAfk(env) -> {onlineHours, wallHours, rejoins}
--   Baseline.fishEarly(env, seeds, reactionSec) -> {ratios, median, reactionSec, refused, traces}   refused: casts the server
--                                       refused (cooldown), counted as casts
--   Baseline.acceptance(pred, measured) -> {Row}   measured = {fightOne, fishEarly = {result per reactionSec}, bpAfk,
--                                                   luck = Metrics.luck(traces), modelRows = Baseline.modelRows(...)}
--   Baseline.modelRows(K, traces, pred) -> {Row}
--   Row = {id, criterion, predicted, measured, band, status, kind?, flag?}; status PASS | FAIL | BY-CONSTRUCTION | INFO | INSUFFICIENT
--                                       (INSUFFICIENT: too little data to decide; acceptance counts it neither PASS nor bad)
--
-- Choices (the plan leaves them open):
--   * fightOne and fishEarly end their players without a logout: nothing is saved, so the same seeds can run again in one
--     runtime (the in-memory DataStore would otherwise hold their saves). bpAfk logs out normally (it runs once).
--   * fishEarly's median is the middle of the sorted ratios (the mean of the two middle ones for an even count).
--   * Types for the model rows: the profile's typeName, except the spender, whose own row uses the VIP offline cap.
--   * The offline row takes each login's cap from the trace (offline[].capSec, the pass the save held at that login), so a
--     player who bought VIP with gems is checked against the VIP cap; the type's cap is the fallback.
--   * A row without enough data is INSUFFICIENT: a hard-pity counter the survival reaches with no veteran roll at it, weak power
--     (3 SE > 10% of the chain mean), no login after a gap, no complete 7-day cycle.
local Model = require("../.././model")
local Progression = require("../.././progression")
local Behavior = require("../.././behavior")
local Ledger = require("../.././ledger")
local Stubs = require("../.././stubs")

local PD = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("DataIndex"))
local CONST = Progression.CONST

local Baseline = {}

Baseline.TODAY = {
	hardPity = {Legendary = 50, Mythical = 200, Secret = 500}, -- ActionReroll.lua:87 HARD_PITY
	xpPerTier = 12000, maxTier = 30,                           -- LiveContent.lua:104-105 BattlePass.MaxTier / XPPerTier
	autoJobBPXP = 75,                                          -- ActionTrain.lua:163 grantBPXP(state, 75, ...) per auto-job
	bpPremiumMult = 1.25,                                      -- EventService.lua:30-31 Premium holders: floor(amount x 1.25)
	oddJobs = {reward = 1000, duration = 10},                  -- Progression.lua:71 Jobs "Odd Jobs"
}
local TODAY = Baseline.TODAY

local TIER_RANK = {Legendary = 5, Mythical = 6, Secret = 7} -- BuildCalculator.RARITY_RANK
local CATEGORIES = {"Bloodline", "Fruit", "Style", "Weapon"}
local CAP_KEY = {[14400] = "free", [28800] = "vip", [43200] = "vipPlus"} -- ServerTick.onLogin's caps in seconds

-- ── analytic ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
-- BuildCalculator.rollWithLuck (~712-730): Rare/Epic/Legendary x mult, Uncommon x (1 + (mult-1)/2), Mythical x (1 + (mult-1)/4),
-- Secret fixed, Common = max(1, 100 - rest), renormalised
function Baseline.vetRates(mult)
	mult = mult or 3
	local a = table.clone(PD.RarityRates)
	for _, r in {"Rare", "Epic", "Legendary"} do a[r] *= mult end
	a.Uncommon *= 1 + (mult - 1) * 0.5
	a.Mythical *= 1 + (mult - 1) * 0.25
	local nonCommon = a.Uncommon + a.Rare + a.Epic + a.Legendary + a.Mythical + a.Secret
	a.Common = math.max(1, 100 - nonCommon)
	local sum = a.Common + nonCommon
	local p = {}
	for k, v in a do p[k] = v / sum end
	return p
end

Baseline.fishChain = Behavior.fishEV

function Baseline.fishTableRatio()
	local castSec, job = 5, TODAY.oddJobs
	-- fishEV's no-streak rate is per 2 SYNC job; back to the table EV per cast (71,003.7 Beli)
	local tableEV = Baseline.fishChain(1, castSec).noStreakRatio * castSec * 1000 / (2 * CONST.SYNC)
	return tableEV / castSec / (job.reward / (2 * CONST.SYNC))
end

-- Pred: everything the baseline is checked against, before any player runs
function Baseline.predictions(K)
	local jobCycle = 2 * CONST.SYNC -- a 10 s job is collected on every second sync
	local bpSec = TODAY.maxTier * TODAY.xpPerTier / TODAY.autoJobBPXP * jobCycle
	local session = math.ceil(CONST.AFK / CONST.SYNC) * CONST.SYNC -- online seconds from a login to its AFK rejoin
	local vet, H = Baseline.vetRates(), TODAY.hardPity
	local chainS = Model.tierChain(K, vet.Secret, H.Secret, 0, false)
	local chainM = Model.tierChain(K, vet.Mythical, H.Mythical, 1 / chainS.mean, false)
	local chainL = Model.tierChain(K, vet.Legendary, H.Legendary, 1 / chainM.mean, false)
	local vetChains = {}
	for tier, chain in {Legendary = chainL, Mythical = chainM, Secret = chainS} do
		local w = Model.waitStats(chain, 1)
		vetChains[tier] = {mean = w.mean, p10 = w.p10, p50 = w.p50, p90 = w.p90}
	end
	local streak = 0 -- per category per day over one cycle (Progression.DailyRewards)
	for _, day in PD.DailyRewards do
		for _, c in CATEGORIES do streak += (day.Rerolls and day.Rerolls[c] or 0) / #CATEGORIES end
	end
	streak /= #PD.DailyRewards
	local types = {}
	for _, name in {"active", "regular", "idler", "casual", "spender"} do
		local sch = Model.schedule(K, if name == "spender" then "regular" else name)
		local cap = if name == "spender" then "vip" else "free"
		types[name] = {onlineH = sch.onlineH, gapH = sch.gapH, gaps = sch.gaps, offlineCap = cap,
			offlineJobHoursPerGap = Model.offlinePay(K, sch.gapH, cap),
			offlineBeliCapJobHours = TODAY.oddJobs.duration, -- Odd Jobs' Duration: the Beli cap is Duration / _BeliMult job-hours (the rows use each login's own job)
			streakRollsPerCategoryPerDay = streak, incomeHours = sch.incomeHours, crewHours = sch.crewHours, rolls = sch.rolls}
	end
	return {
		fight1LossShare = 0.788, -- phase 1's anchor: 212 of 1,000 wins with seed 1
		fishTableEV = Baseline.fishChain(1, 5).noStreakRatio * 5 * 1000 / (2 * CONST.SYNC),
		fishTableRatio = Baseline.fishTableRatio(),
		fishRealized = Baseline.fishChain(360, 5.5).ratio,
		fishRealizedAt = {["5.0"] = Baseline.fishChain(360, 5.0).ratio, ["6.0"] = Baseline.fishChain(360, 6.0).ratio},
		bpAfkOnlineHours = bpSec / 3600,
		-- INFO variant: Premium, floor(75 x 1.25) = 93 XP per job; the XP carries over tiers, so ceil(360,000 / 93) jobs
		bpAfkPremiumOnlineHours = math.ceil(TODAY.maxTier * TODAY.xpPerTier / math.floor(TODAY.autoJobBPXP * TODAY.bpPremiumMult)) * jobCycle / 3600,
		bpAfkWallHours = (bpSec + math.floor(bpSec / session) * CONST.REJOIN_GAP) / 3600,
		vet = {L = vet.Legendary, M = vet.Mythical, S = vet.Secret},
		vetChains = vetChains,
		types = types,
	}
end

-- ── harnesses ────────────────────────────────────────────────────────────────────────────────────────────────────────────
-- ends a harness player without a save (see Choices); raises on any trace error
local function discard(p, what)
	local tr = p:finish()
	if p.online then
		if p.env.opts.registerPlayers then Stubs.unregisterPlayer(p.player) end
		p.env.services.DataService.clearState(p.userId)
	end
	Stubs.reset()
	if #tr.errors > 0 then error(what .. ": " .. tr.errors[1], 3) end
	return tr
end

function Baseline.fightOne(env, n, seedBase)
	seedBase = seedBase or 30000000
	local losses, rounds, hp = 0, 0, 0
	for j = 1, n do
		local seed = seedBase + j
		local p = Progression.newPlayer(env, -seed, seed)
		p:login(0)
		Behavior.storyFight(p)
		local ff = p.trace.firstFight or error("fightOne " .. seed .. ": the first fight gave no result", 2)
		if not ff.won then losses += 1 end
		rounds += ff.rounds
		hp += ff.hpLeftFrac
		discard(p, "fightOne " .. seed)
	end
	return {n = n, losses = losses, lossShare = losses / n, roundsMean = rounds / n, hpLeftMean = hp / n}
end

-- The harness and its prediction share CONST.SYNC (the job is collected on every second sync), so agreement here checks the
-- XP arithmetic and the rejoin loop, not the live cadence; whether SYNC matches the live client is the parity task's job (P4.10).
function Baseline.bpAfk(env)
	if not (env.opts.registerPlayers and env.opts.saveRoundTrip) then
		error("bpAfk: the auto-job's BP XP needs a registered player and AFK rejoins need saveRoundTrip", 2)
	end
	local seed = 30500000
	local p = Progression.newPlayer(env, -seed, seed)
	p:login(0)
	local ok, err = p:act(CONST.actionGapSec, {Type = "StartJob", JobName = "Odd Jobs"})
	if not ok then error("bpAfk: StartJob failed: " .. tostring(err), 2) end
	while (p.state.BattlePassTier or 0) < TODAY.maxTier do
		if p.t > 3 * 86400 then error("bpAfk: no tier 30 after 3 days", 2) end
		p:advanceTo(p.t + 1) -- 1 s resolution
	end
	local res = {onlineHours = p.onlineSec / 3600, wallHours = p.t / 3600, rejoins = p.trace.counts.rejoins}
	p:logout(p.t)
	local tr = p:finish()
	Stubs.reset()
	if #tr.errors > 0 then error("bpAfk: " .. tr.errors[1], 2) end
	return res
end

local function median(list)
	local s = table.clone(list)
	table.sort(s)
	local n = #s
	if n == 0 then return nil end
	return if n % 2 == 1 then s[(n + 1) / 2] else (s[n / 2] + s[n / 2 + 1]) / 2
end

local function ledgerSum(tr, match, currency)
	local sum = 0
	for _, row in tr.ledger.rows do
		if row.currency == currency and match(row.source) then sum += row.amount end
	end
	return sum
end

-- seeds: the number of players (fishing harness j = 1..seeds)
function Baseline.fishEarly(env, seeds, reactionSec)
	local ratios, traces, refused = {}, {}, 0
	for j = 1, seeds do
		local seed = 30600000 + j
		local p = Progression.newPlayer(env, -seed, seed)
		p:login(0)
		local ok, err = p:act(CONST.actionGapSec, {Type = "StartJob", JobName = "Odd Jobs"})
		if not ok then error("fishEarly: StartJob failed: " .. tostring(err), 2) end
		local casts, t = 0, p.t + CONST.actionGapSec
		while casts < 360 do
			local caught = p.state.FishCaught or 0
			local _, e = p:act(t, {Type = "GoFishing"})
			if e == "rate_limited" then
				p.trace.counts.resent += 1
				t += CONST.resendSec
			else
				casts += 1
				if (p.state.FishCaught or 0) == caught then refused += 1 end
				t += ((p.state.Fishing and p.state.Fishing._Cooldown) or 5) + reactionSec
			end
		end
		p:advanceTo(t) -- the window ends one cast interval after the last cast
		local tr = discard(p, "fishEarly " .. seed)
		local fish = ledgerSum(tr, function(s) return s == "fishing" end, "Beli")
		local job = ledgerSum(tr, function(s) return s == "job" end, "Beli")
		table.insert(ratios, fish / job)
		traces[j] = tr
	end
	return {ratios = ratios, median = median(ratios), reactionSec = reactionSec, refused = refused, traces = traces}
end

-- ── acceptance ───────────────────────────────────────────────────────────────────────────────────────────────────────────
local function banded(row, value, band)
	row.measured, row.band = value, band
	row.status = if value ~= nil and value >= band[1] and value <= band[2] then "PASS" else "FAIL"
	return row
end

function Baseline.acceptance(pred, m)
	local rows = {}
	local fo = m.fightOne
	local r = banded({id = "fight1_loss_share", criterion = "about 3 in 4 new players lose fight 1", predicted = pred.fight1LossShare},
		fo.lossShare, {0.70, 0.85})
	if r.status == "FAIL" then
		r.flag = string.format("measured %.4f over n = %d (rounds %.2f, HP left %.3f): outside [0.70, 0.85]", fo.lossShare, fo.n,
			fo.roundsMean, fo.hpLeftMean)
	end
	table.insert(rows, r)

	local at = {}
	for _, res in m.fishEarly do at[res.reactionSec] = res end
	local mid = at[0.5] or {}
	r = banded({id = "fishing_vs_jobs_early", criterion = "fishing pays about 140x jobs early", predicted = pred.fishRealized,
		beside = {["0"] = at[0] and at[0].median, ["1.0"] = at[1] and at[1].median}}, mid.median, {93, 210})
	if r.status == "FAIL" then
		r.flag = if mid.median == nil then "no fishEarly result at 0.5 s (no seeds run)"
			elseif mid.median > 210
			then string.format("measured %.2f: the known fact understates fishing by about %.1fx: it is the catch-table EV (%.0fx) without the streak bonus",
				mid.median, mid.median / pred.fishTableRatio, pred.fishTableRatio)
			else string.format("measured %.2f: outside [93, 210]", mid.median)
	end
	table.insert(rows, r)

	r = banded({id = "fishing_table_ratio", criterion = "(companion) the catch-table EV ratio", predicted = pred.fishTableRatio},
		pred.fishTableRatio, {93, 210})
	r.status = "BY-CONSTRUCTION"
	table.insert(rows, r)

	local neverDrops, x3Day = true, {}
	for key, l in m.luck do
		neverDrops = neverDrops and l.neverDrops
		x3Day[key] = l.allLuckX3Day
	end
	r = {id = "luck_x3_veterans", criterion = "luck stuck at x3 for veterans", predicted = true, band = "neverDrops = true",
		measured = {neverDrops = neverDrops, allLuckX3Day = x3Day},
		status = if neverDrops then "BY-CONSTRUCTION" else "FAIL"}
	if not neverDrops then r.flag = "a luck value at x3 fell: Pity is never decremented (ActionReroll ~178), so this is a simulator defect" end
	table.insert(rows, r)

	r = banded({id = "bp_afk_online_hours", criterion = "Battle Pass finishable in about 13 h of AFK", predicted = pred.bpAfkOnlineHours,
		wallHours = m.bpAfk.wallHours}, m.bpAfk.onlineHours, {11.7, 14.3})
	if r.status == "FAIL" then r.flag = string.format("measured %.3f h online: outside [11.7, 14.3]", m.bpAfk.onlineHours) end
	table.insert(rows, r)
	table.insert(rows, {id = "bp_afk_premium_online_hours", status = "INFO", criterion = "(variant) the same AFK run with BP Premium (+25% BP XP, EventService.lua:30)",
		predicted = pred.bpAfkPremiumOnlineHours, measured = m.bpAfkPremium and m.bpAfkPremium.onlineHours})

	local bad, short, n = {}, {}, 0
	for _, row in m.modelRows do
		if row.status == "INSUFFICIENT" then
			table.insert(short, row.id)
		elseif row.status ~= "INFO" then
			n += 1
			if row.status ~= "PASS" then table.insert(bad, row.id) end
		end
	end
	table.sort(bad)
	table.sort(short)
	-- INSUFFICIENT rows are neither PASS nor bad; at least one decided row is needed
	r = {id = "model_agreement", criterion = "agrees with the paper model where it applies", predicted = "all PASS", band = "all PASS",
		measured = string.format("%d of %d PASS, %d INSUFFICIENT", n - #bad, n, #short), status = if #bad == 0 and n > 0 then "PASS" else "FAIL"}
	local notes = {}
	if n == 0 then table.insert(notes, "no decided model rows") end
	if #bad > 0 then table.insert(notes, "not PASS: " .. table.concat(bad, ", ")) end
	if #short > 0 then table.insert(notes, "INSUFFICIENT: " .. table.concat(short, ", ")) end
	if #notes > 0 then r.flag = table.concat(notes, "; ") end
	table.insert(rows, r)
	return rows
end

-- ── paper-model agreement ────────────────────────────────────────────────────────────────────────────────────────────────
local function typeOf(tr) return if tr.key == "spender" then "spender" else tr.profile.typeName end

-- the last day of the longest run of ledger periods from day 1 that ends on a whole 7-day cycle within the horizon (0 if none)
local function cycleEnd(h)
	local D, maxI = 0, 0
	for i, per in Ledger.PERIODS do
		if per[1] > h then break end
		local e = math.min(per[2], h)
		if e % 7 == 0 then D, maxI = e, i end
	end
	return D, maxI
end

local function pass(row, ok, flag)
	row.status = if ok then "PASS" else "FAIL"
	if not ok then row.flag = flag end
	return row
end

-- not enough data to decide (acceptance counts it neither as PASS nor as bad)
local function insufficient(row, flag)
	row.status, row.flag = "INSUFFICIENT", flag
	return row
end

function Baseline.modelRows(K, traces, pred)
	local byType, typeNames = {}, {}
	for _, tr in traces do
		local ty = typeOf(tr)
		if not byType[ty] then byType[ty] = {}; table.insert(typeNames, ty) end
		table.insert(byType[ty], tr)
	end
	table.sort(typeNames)
	local rows = {}
	for _, ty in typeNames do
		local list, tp = byType[ty], pred.types[ty] or error("modelRows: no prediction for type " .. ty, 2)

		-- online hours a day (BY-CONSTRUCTION)
		local worst, sum = 0, 0
		for _, tr in list do
			local on = 0
			for _, s in tr.sessions do on += s.stop.on - s.start.on end
			local h = (on + tr.counts.rejoinGapSec - tr.counts.overrunSec) / 3600 / tr.horizonDays
			sum += h
			worst = math.max(worst, math.abs(h - tp.onlineH))
		end
		table.insert(rows, pass({id = "model_online_hours." .. ty, kind = "BY-CONSTRUCTION", criterion = "online h/day + rejoin gaps - overrun = schedule.onlineH",
			predicted = tp.onlineH, measured = sum / #list, band = {tp.onlineH - 1e-6, tp.onlineH + 1e-6}, worstAbs = worst},
			worst <= 1e-6, string.format("worst |error| %.3g h/day", worst)))

		-- offline job-hours per login (EXACT). The Beli cap is Reward x 3600 Beli (ServerTick.onLogin ~118-120), in job-hours
		-- (Reward x 3600) / (Reward / Duration x mult x 3600) = Duration / mult, from the row's own job. Tolerance: the pay is floored,
		-- so the error is under 1 Beli = 1 / (jobRate x mult x 3600) job-hours (2.8e-6 for Odd Jobs at x1, the smallest rate);
		-- the bound is max(1e-5, that).
		local nLogins, capped, worstJH, sumJH, noJob, noJobPaid, worstTol = 0, 0, 0, 0, 0, 0, 1e-5
		local badRow
		for _, tr in list do
			for _, row in tr.offline do
				if not row.rejoin and row.awaySec >= 60 then
					if row.jobRate <= 0 then
						noJob += 1 -- no job to measure job-hours against: the login must pay nothing
						if row.beli ~= 0 then noJobPaid += 1 end
					else
						local capKey = CAP_KEY[row.capSec] or tp.offlineCap
						local gapH = row.awaySec / 3600
						local timePay = Model.offlinePay(K, gapH, capKey)
						local duration = row.jobDuration or error("modelRows: offline row without jobDuration", 2)
						local beliCap = duration / row.beliMult
						local expected = math.min(timePay, beliCap)
						local measured = row.beli / (row.jobRate * row.beliMult * 3600)
						local tol = math.max(1e-5, 1 / (row.jobRate * row.beliMult * 3600))
						nLogins += 1
						sumJH += measured
						if gapH > K.sources.offlineCapH[capKey] or beliCap < timePay then capped += 1 end
						local err = math.abs(measured - expected)
						if err - tol > worstJH - worstTol then worstJH, worstTol = err, tol end
						if err > tol and not badRow then badRow = string.format("gap %.4f h: %.7f vs %.7f job-hours", gapH, measured, expected) end
					end
				end
			end
		end
		local oRow = {id = "model_offline_job_hours." .. ty, kind = "EXACT",
			criterion = "offline Beli / (job Beli per s x _BeliMult x 3600) = min(Model.offlinePay, Duration / _BeliMult)",
			predicted = tp.offlineJobHoursPerGap, measured = if nLogins > 0 then sumJH / nLogins else nil, band = {-worstTol, worstTol},
			worstAbs = worstJH, logins = nLogins, capped = capped, noJobLogins = noJob}
		if nLogins > 0 and capped == nLogins then oRow.note = "every login was capped: the uncapped formula is untested here" end
		if noJobPaid > 0 then
			pass(oRow, false, noJobPaid .. " login(s) without a job paid offline Beli")
		elseif nLogins == 0 then
			insufficient(oRow, "no logins after a gap with a job" .. (if noJob > 0 then " (" .. noJob .. " without a job, paid 0)" else ""))
		else
			pass(oRow, badRow == nil, string.format("worst |error| %.4g job-hours: %s", worstJH, tostring(badRow)))
			if noJob > 0 and oRow.status == "PASS" then oRow.flag = noJob .. " login(s) without a job (paid 0, not in the job-hours)" end
		end
		table.insert(rows, oRow)


		-- streak rerolls per category per day over complete 7-day cycles (EXACT)
		local worstS, sumS, nS = 0, 0, 0
		for _, tr in list do
			local D, maxI = cycleEnd(tr.horizonDays)
			if D > 0 then
				local got = 0
				for _, row in tr.ledger.rows do
					if row.source == "streak" and row.period <= maxI and string.sub(row.currency, 1, 8) == "Rerolls." then got += row.amount end
				end
				local perDay = got / #CATEGORIES / D
				nS += 1
				sumS += perDay
				worstS = math.max(worstS, math.abs(perDay - tp.streakRollsPerCategoryPerDay))
			end
		end
		local sRow = {id = "model_streak_rolls." .. ty, kind = "EXACT", criterion = "streak rerolls per category per day = 4",
			predicted = tp.streakRollsPerCategoryPerDay, measured = if nS > 0 then sumS / nS else nil, band = {-1e-9, 1e-9}, worstAbs = worstS}
		table.insert(rows, if nS == 0 then insufficient(sRow, "no complete 7-day cycle")
			else pass(sRow, worstS <= 1e-9, string.format("worst |error| %.4g", worstS)))

		-- INFO: the model's targets against today (the model does not apply)
		local days, beli, crew, rollsBy = 0, 0, 0, {}
		for _, tr in list do
			days += tr.horizonDays
			for _, row in tr.ledger.rows do
				if row.amount > 0 then
					if row.currency == "Beli" then
						beli += row.amount
						if row.source == "crew" then crew += row.amount end
					elseif string.sub(row.currency, 1, 8) == "Rerolls." then
						rollsBy[row.source] = (rollsBy[row.source] or 0) + row.amount
					end
				end
			end
		end
		for source, v in rollsBy do rollsBy[source] = v / #CATEGORIES / days end
		table.insert(rows, {id = "info_income_hours." .. ty, kind = "INFO", status = "INFO", criterion = "§5 income-hours a day",
			predicted = tp.incomeHours, measured = nil,
			flag = "no fixed job unit today: jobs scale 1.42^arcs and fishing 2^arcs (Metrics.income has today's shares)"})
		table.insert(rows, {id = "info_roll_supply." .. ty, kind = "INFO", status = "INFO", criterion = "rolls per category per day by source",
			predicted = tp.rolls, measured = rollsBy})
		table.insert(rows, {id = "info_crew_pay." .. ty, kind = "INFO", status = "INFO", criterion = "crew pay (model: income-hours a day; today: share of Beli income)",
			predicted = tp.crewHours, measured = if beli > 0 then crew / beli else 0})
	end

	-- veteran gacha waits, pooled over every trace (STATISTICAL), over every roll at Pity >= 200 (luck x3).
	-- A life-table (Kaplan-Meier) survival curve on the tier's own hard-pity counter, which each roll record carries (hardPity
	-- before the roll; the counter resets on this tier or better, ActionReroll ~113-134, so it is the dry count of the chain):
	-- h(d) = hits / rolls at counter d, S(d + 1) = S(d)(1 - h(d)). Every veteran roll counts once, so the left-censored first wait
	-- and the unfinished last wait need no special case (Monte Carlo against the Secret chain: the mean of completed waits is
	-- -44% / -3% at 600 / 2,500 rolls per series, the first-hit renewal ratio +210% / +8%, this curve +2% / 0%).
	-- Mean = S(0) + ... + S(H - 1), SE by Greenwood's variance of a restricted mean. Median: the chain's p50 P must sit where the
	-- curve crosses 0.5 within Greenwood's 95% band, Var S(t) = S(t)^2 g(t) with g(t) = sum over d < t of k / (e (e - k)):
	-- S(P) <= 0.5 + 1.96 S(P) sqrt(g(P)) and S(P - 1) >= 0.5 - 1.96 S(P - 1) sqrt(g(P - 1)) (the completed-waits median
	-- interval it replaces covered the true p50 only 68-90% of the time on short series).
	local KEY = {Legendary = "L", Mythical = "M", Secret = "S"}
	for _, tier in {"Legendary", "Mythical", "Secret"} do
		local H = TODAY.hardPity[tier]
		local exposure, hitsAt, n, rolls = {}, {}, 0, 0
		for _, tr in traces do
			for cat, list in tr.rolls do
				for _, roll in list do
					-- the curve counts single rolls; a multi-roll would need its sub-rolls (ActionReroll ~110-115 steps hard pity per sub-roll)
					if roll.count ~= nil and roll.count ~= 1 then
						error("modelRows: a " .. cat .. " roll with Count " .. tostring(roll.count) .. ": the gacha waits assume Count = 1", 2)
					end
					if roll.pityBefore >= 200 then
						local d = roll.hardPity and roll.hardPity[KEY[tier]]
						if d == nil then error("modelRows: a " .. cat .. " roll without hardPity." .. KEY[tier], 2) end
						d = math.min(d, H - 1)
						rolls += 1
						exposure[d] = (exposure[d] or 0) + 1
						if roll.rank >= TIER_RANK[tier] then
							hitsAt[d] = (hitsAt[d] or 0) + 1
							n += 1
						end
					end
				end
			end
		end
		local ch = pred.vetChains[tier]
		local row = {id = "model_gacha_veteran." .. tier, kind = "STATISTICAL", criterion = "this-tier-or-better waits at luck x3 = the chain",
			predicted = {mean = ch.mean, p50 = ch.p50}, n = n, rolls = rolls,
			meanMethod = "life-table mean on the hard-pity counter over every veteran roll; SE Greenwood",
			medianMethod = "the chain p50 inside the life-table curve's Greenwood 95% band at 0.5"}
		-- the life table; a counter the survival reaches with no roll at it leaves the hazard unknown
		local S, g, mean, gap = {[0] = 1}, {[0] = 0}, 0, nil
		for d = 0, H - 1 do
			mean += S[d]
			local e, k = exposure[d] or 0, hitsAt[d] or 0
			if e == 0 and S[d] > 0 and not gap then gap = d end
			S[d + 1] = if e > 0 then S[d] * (1 - k / e) else S[d]
			g[d + 1] = g[d] + (if k > 0 and e > k then k / (e * (e - k)) else 0)
		end
		local var, area = 0, 0 -- area = S(d + 1) + ... + S(H - 1), built from the top
		for d = H - 1, 0, -1 do
			local e, k = exposure[d] or 0, hitsAt[d] or 0
			if area > 0 and e > k and k > 0 then var += area * area * k / (e * (e - k)) end
			area += S[d]
		end
		local se = math.sqrt(var)
		local P = ch.p50
		local function half(t) return 1.96 * S[t] * math.sqrt(g[t]) end -- the band's half-width at t (0 where S(t) = 0)
		row.measured = {mean = mean, se = se, S = {at = S[P], before = S[P - 1]}}
		row.band = {mean = 3 * se + 0.01 * ch.mean, median = {atMax = 0.5 + half(P), beforeMin = 0.5 - half(P - 1)}}
		if gap then
			table.insert(rows, insufficient(row, "no veteran roll at hard-pity counter " .. gap .. ": the hazard there is unknown"))
		elseif 3 * se > 0.1 * ch.mean then
			table.insert(rows, insufficient(row, string.format("weak power: 3 SE = %.3f > 10%% of the chain mean %.3f (n = %d)", 3 * se, ch.mean, n)))
		else
			local okMean = math.abs(mean - ch.mean) <= 3 * se + 0.01 * ch.mean
			local okMedian = S[P] <= 0.5 + half(P) and S[P - 1] >= 0.5 - half(P - 1)
			table.insert(rows, pass(row, okMean and okMedian, string.format(
				"mean %.3f vs %.3f (allowed %.3f); S(%d) = %.4f (max %.4f), S(%d) = %.4f (min %.4f)", mean, ch.mean,
				3 * se + 0.01 * ch.mean, P, S[P], 0.5 + half(P), P - 1, S[P - 1], 0.5 - half(P - 1))))
		end
	end
	return rows
end

return Baseline
