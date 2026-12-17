-- Baseline metrics (phase 4, P4.7): simulated-player Traces in, the §7 rows out. Pure functions over a list of traces
-- (callers sort by key, then index); every per-key function returns {[key] = row}. Plain Luau: no @lune, no file IO.
-- Times are in days since the first login ((t - dayOffsetSec) / 86400) unless a name says Sec, Min or H. Quantiles are nearest-rank, sorted[ceil(q n)]; a milestone
-- some players never reach is +inf in the quantile, stated by the `never` flag next to it ("not reached" is a flag, never a
-- number to compare), with `reached` the share that got there.
--
-- Where a trace cannot give what the plan's definition asks for, the metric says so here (all are reported, none is silently bent):
--   * day rows are taken at the day's first logout, so day 1 of a two-session profile covers session 1 only: beliHeld uses
--     days >= 2, whose interval is a full 24 h ending at the row; announcements assigns each roll to the day row whose
--     cumulative active seconds cover its `act`, and drops rolls after the last row.
--   * walls: trace.stages holds first clears only, so a wall the player is still stuck on at the end is not in `bands`; it is in
--     `censored` (last first clear to the end of the run, a lower bound), never mixed with the completed walls.
--   * sideSources: Beli comes from ledger rows booked per arc band and per period; the seconds are per day (see the function).
--   * offline: the pay uses the job without the 1.42^arcs factor (§10), so the ratio against the online job is shown beside the
--     ratio against the formula's own job; the exact ratios use paidSec on the logins the Beli cap did not bind,
--     `effectiveP50` all real logins (`rejoin` rows are dropped).
--     The arc of a login is the frontier arc of the last day row before it.
--   * fishing: arc-0 job Beli is not in the trace, so the realized ratio divides by the first job's Reward / Duration.
--     The fishEarly harness (P4.8) is the authoritative measure of the early fishing ratio; this is a descriptive cross-check.
--   * efficiency, rhythm, fishing catch counts: see the functions.
local Model = require("../.././model")
local Ledger = require("../.././ledger")

local Metrics = {}
local DAY, HOUR = 86400, 3600
local MILESTONES = {"arc3", "firstRebirth", "arc13", "prestige5Paradise", "final"}
local CATEGORIES = {"Bloodline", "Fruit", "Style", "Weapon"}
local FREE_TYPES = {"active", "regular", "idler", "casual"}
local DOMINANT = 1.5
local UNTESTED = "phase 2's AutoUpgrade = 0 ruling is untested by the baseline"

-- ── helpers ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
local function sortedKeys(t)
	local keys = {}
	for k in t do table.insert(keys, k) end
	table.sort(keys)
	return keys
end

local function group(traces)
	local by = {}
	for _, t in traces do
		by[t.key] = by[t.key] or {}
		table.insert(by[t.key], t)
	end
	return by
end

local function perKey(traces, fn)
	local out = {}
	for key, list in group(traces) do out[key] = fn(list, key) end
	return out
end

-- nearest-rank quantile of the plain list `values` plus `censored` unreached players, which count as +inf
function Metrics.quantiles(values, qs, censored)
	local v = table.clone(values)
	table.sort(v)
	local n = #v + (censored or 0)
	local r = {reached = if n > 0 then #v / n else 0, never = {}}
	for _, q in qs do
		local x = v[math.max(1, math.floor(q * n))]
		if x == nil then
			x = math.huge
			r.never[q] = true
		end
		r[q] = x
	end
	return r
end

local function pq(values, censored)
	local r = Metrics.quantiles(values, {0.1, 0.5, 0.9}, censored)
	return {p10 = r[0.1], p50 = r[0.5], p90 = r[0.9], reached = r.reached,
		never = {p10 = r.never[0.1], p50 = r.never[0.5], p90 = r.never[0.9]}}
end

-- one nearest-rank quantile; nil for an empty list
local function nearest(values, q)
	if #values == 0 then return nil end
	return Metrics.quantiles(values, {q}, 0)[q]
end

local function mean(values)
	if #values == 0 then return nil end
	local s = 0
	for _, v in values do s += v end
	return s / #values
end

local function fightStages() return require("../.././fight").stages() end

local function bandOf(K, arc)
	for b, def in K.bands do
		if arc >= def.arcs[1] and arc <= def.arcs[2] then return b end
	end
	return #K.bands
end

-- days since the player's first login (trace times count from T0; the first login is dayOffsetSec after it)
local function loginDays(t, tm) return (tm.t - (t.dayOffsetSec or 0)) / DAY end
-- the ledger day of a time, as Progression counts it (whole days since the first login, which is dayOffsetSec)
local function dayOf(t, time) return math.floor((time - (t.dayOffsetSec or 0)) / DAY) + 1 end

-- the frontier arc at a time: the last day row whose logout is not later (1 before the first row)
local function arcAt(t, time)
	local arc = 1
	for i, lo in t.logouts do
		if lo.tm.t > time or not t.days[i] then break end
		arc = t.days[i].arc or arc
	end
	return arc
end

local function currencyGroup(currency) return if string.sub(currency, 1, 7) == "Rerolls" then "Rerolls" else currency end

-- ── milestones ───────────────────────────────────────────────────────────────────────────────────────────────────────────
local function milestoneTm(t, name)
	if name == "arc3" then return t.arcs["3"] end
	if name == "arc13" then return t.arcs["13"] end
	if name == "firstRebirth" then return t.firsts.firstRebirth end
	if name == "final" then return t.firsts.final end
	local fifth, paradise = t.rebirths[5], t.firsts.paradise -- prestige 5 + Paradise: the later of the two
	if not (fifth and paradise) then return nil end
	return if fifth.tm.t >= paradise.t then fifth.tm else paradise
end

local function milestoneStats(list)
	local out = {}
	for _, name in MILESTONES do
		local days, hours = {}, {}
		for _, t in list do
			local at = milestoneTm(t, name)
			if at then
				table.insert(days, loginDays(t, at))
				table.insert(hours, at.on / HOUR)
			end
		end
		out[name] = {days = pq(days, #list - #days), onlineH = pq(hours, #list - #hours)}
	end
	return out
end

function Metrics.milestones(traces) return perKey(traces, milestoneStats) end

-- ── walls, replay ratio ─────────────────────────────────────────────────────────────────────────────────────────────────
-- Per key and band: the longest stuck time (online hours) of each player over non-replay, non-special stages, then p50/p90
-- across the players with a stage in the band, against the band maximum of the type's own schedule.
function Metrics.walls(traces, K)
	K = K or Model.knobs()
	local stages = fightStages()
	return perKey(traces, function(list)
		local sch = Model.schedule(K, list[1].profile.typeName)
		local limit = {5 / 60, sch.sessionH, sch.onlineH, 3 * sch.onlineH}
		local longest, byStage, open = {{}, {}, {}, {}}, {}, {{}, {}, {}, {}}
		for _, t in list do
			local worst = {}
			for _, rec in t.stages do
				local st = stages[rec.g]
				if not rec.replay and st.role ~= "special" then
					local h = (rec.clear.on - rec.arrive.on) / HOUR
					local b = bandOf(K, st.arcIndex)
					worst[b] = math.max(worst[b] or 0, h)
					local s = byStage[rec.g] or {h = {}, attempts = {}, losses = {}}
					byStage[rec.g] = s
					table.insert(s.h, h)
					table.insert(s.attempts, rec.attempts)
					table.insert(s.losses, rec.losses)
				end
			end
			for b, h in worst do table.insert(longest[b], h) end
			-- the censored wall: from the last first clear to the end of the run (a player who finished has none)
			local lastClear, lastSession = t.stages[#t.stages], t.sessions[#t.sessions]
			if lastClear and not t.firsts.final then
				local h = ((if lastSession then lastSession.stop.on else lastClear.clear.on) - lastClear.clear.on) / HOUR
				table.insert(open[bandOf(K, stages[lastClear.g].arcIndex)], h)
			end
		end
		local bands, censored, top = {}, {}, {}
		for b = 1, 4 do
			if #longest[b] > 0 then
				local q = pq(longest[b], 0)
				bands[b] = {n = #longest[b], p50 = q.p50, p90 = q.p90, limitH = limit[b], overLimit = q.p90 > limit[b]}
			end
			if #open[b] > 0 then -- never mixed into bands: a lower bound on a wall the player had not left yet
				local q = pq(open[b], 0)
				censored[b] = {censored = true, n = #open[b], p50 = q.p50, p90 = q.p90, limitH = limit[b], overLimit = q.p90 > limit[b]}
			end
		end
		for g, s in byStage do
			table.insert(top, {g = g, arc = stages[g].arcIndex, n = #s.h, p50H = nearest(s.h, 0.5),
				attempts = nearest(s.attempts, 0.5), losses = nearest(s.losses, 0.5)})
		end
		table.sort(top, function(a, b)
			if a.p50H ~= b.p50H then return a.p50H > b.p50H end
			return a.g < b.g
		end)
		while #top > 10 do table.remove(top) end
		return {bands = bands, censored = censored, top = top}
	end)
end

-- §7 replay: per rebirth, the online time to regain the previous run's best stage over the previous run's online time to
-- reach it. A rebirth that never regains it counts as not reached. byArc groups by the arc of that best stage.
function Metrics.replayRatio(traces, K)
	local stages = fightStages()
	return perKey(traces, function(list)
		local ratios, censored, byArc = {}, 0, {}
		for _, t in list do
			local best = {} -- run -> the highest first-cleared stage and the online time it was cleared at
			for _, rec in t.stages do
				local b = best[rec.run]
				if not b or rec.g > b.g then best[rec.run] = {g = rec.g, on = rec.clear.on} end
			end
			for i, rebirth in t.rebirths do
				local prev = best[i - 1]
				if prev then
					local reach = prev.on - (if i == 1 then 0 else t.rebirths[i - 1].tm.on)
					local regained
					for _, rec in t.stages do
						if rec.run == i and rec.g == prev.g then regained = rec.clear.on - rebirth.tm.on end
					end
					if reach > 0 and regained then
						local ratio = regained / reach
						table.insert(ratios, ratio)
						local arc = stages[prev.g].arcIndex
						byArc[arc] = byArc[arc] or {}
						table.insert(byArc[arc], ratio)
					elseif reach > 0 then
						censored += 1
					end
				end
			end
		end
		local q = pq(ratios, censored)
		local arcs, first = {}, nil
		for _, arc in sortedKeys(byArc) do
			arcs[arc] = {n = #byArc[arc], p50 = nearest(byArc[arc], 0.5)}
			if not first and arcs[arc].p50 <= 0.25 then first = arc end
		end
		return {n = #ratios, censored = censored, p50 = q.p50, p90 = q.p90, never = q.never, byArc = arcs, firstArcLE025 = first}
	end)
end

-- ── income ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
local REPEATABLE = {job = true, jobSwitch = true, fishing = true, autoFish = true, crew = true, dungeon = true,
	fightRepeat = true, fightRepeatFlag = true}

-- periods[period][currency] = {total, shares[source]}: the share of each source in the positive rows (pooled over the key's
-- players; Rerolls.* are one currency). activeVsAfk: Beli per active second over Beli per AFK second (§3 "active 1.5-2x idle"),
-- once over every Beli source and once over the repeatable ones (first clears and one-off rewards left out).
function Metrics.income(traces)
	return perKey(traces, function(list)
		local acc = {}
		local beli = {active = {all = 0, repeatable = 0}, afk = {all = 0, repeatable = 0}}
		local activeSec, afkSec = 0, 0
		for _, t in list do
			for _, row in t.ledger.rows do
				if row.amount > 0 then
					local cur = currencyGroup(row.currency)
					acc[row.period] = acc[row.period] or {}
					acc[row.period][cur] = acc[row.period][cur] or {total = 0, sum = {}}
					local c = acc[row.period][cur]
					c.total += row.amount
					c.sum[row.source] = (c.sum[row.source] or 0) + row.amount
					local seg = beli[row.segment]
					if cur == "Beli" and seg then
						seg.all += row.amount
						if REPEATABLE[row.source] then seg.repeatable += row.amount end
					end
				end
			end
			for _, s in t.sessions do
				local active = s.stop.act - s.start.act
				activeSec += active
				afkSec += (s.stop.on - s.start.on) - active
			end
		end
		local periods = {}
		for period, byCur in acc do
			periods[period] = {}
			for cur, c in byCur do
				local shares = {}
				for source, v in c.sum do shares[source] = v / c.total end
				periods[period][cur] = {total = c.total, shares = shares}
			end
		end
		local function ratio(field)
			if activeSec <= 0 or afkSec < 1 or beli.afk[field] <= 0 then return nil end
			return (beli.active[field] / activeSec) / (beli.afk[field] / afkSec)
		end
		return {periods = periods, activeVsAfk = {activeSec = activeSec, afkSec = afkSec, ratio = ratio("all"),
			ratioRepeatable = ratio("repeatable")}}
	end)
end

local ACTIVITY_SOURCES = {
	fish = {fishing = true}, dungeon = {dungeon = true}, autoFish = {autoFish = true}, -- autoFish is its own line (over the fish seconds)
	fight = {fightFirst = true, fightRepeat = true, fightBoss = true, fightRepeatFlag = true},
}

-- §7 "no side source pays more than the job": active Beli per second of each activity's own time over job Beli per online
-- second; a ratio above 1 is a side source out-paying the job. fish is the manual casts only; autoFish (active-segment auto catches over
-- the same fish seconds) is its own line. Result {byBand = {[band] = row}, byPeriod = {[period] = row}}.
-- Beli comes from the ledger rows, which carry the frontier arc band of the moment they were booked (the engine sets it at
-- every tag) and the day period. Seconds are not in the ledger: activity and online seconds are per day, so a day counts for
-- the band of its day row (a day that crosses a band boundary puts its seconds in one band while its Beli splits).
-- byPeriod rows add the median frontier arc of the period's day rows.
function Metrics.sideSources(traces, K)
	K = K or Model.knobs()
	return perKey(traces, function(list)
		local views = {byBand = {}, byPeriod = {}}
		local function at(view, id)
			views[view][id] = views[view][id] or {sec = {fish = 0, dungeon = 0, fight = 0}, beli = {fish = 0, dungeon = 0, fight = 0, autoFish = 0},
				job = 0, online = 0, arcs = {}}
			return views[view][id]
		end
		for _, t in list do
			local dayBand, last = {}, 1
			for _, row in t.days do
				last = bandOf(K, row.arc)
				dayBand[row.d] = last
				table.insert(at("byPeriod", Ledger.period(row.d)).arcs, row.arc)
			end
			local function bandOfDay(d) return dayBand[d] or last end
			for d, a in t.activity do
				d = tonumber(d)
				for _, kind in {"fish", "dungeon", "fight"} do
					at("byPeriod", Ledger.period(d)).sec[kind] += a[kind] or 0
					at("byBand", bandOfDay(d)).sec[kind] += a[kind] or 0
				end
			end
			for _, s in t.sessions do
				local d, on = dayOf(t, s.start.t), s.stop.on - s.start.on
				at("byPeriod", Ledger.period(d)).online += on
				at("byBand", bandOfDay(d)).online += on
			end
			for _, row in t.ledger.rows do
				if row.currency == "Beli" and row.amount > 0 then
					for view, id in {byPeriod = row.period, byBand = row.band} do
						local p = at(view, id)
						if (row.source == "job" or row.source == "jobSwitch") and row.segment ~= "offline" then
							p.job += row.amount
						elseif row.segment == "active" then
							for kind, sources in ACTIVITY_SOURCES do
								if sources[row.source] then p.beli[kind] += row.amount end
							end
						end
					end
				end
			end
		end
		local out = {byBand = {}, byPeriod = {}}
		for view, rows in views do
			for id, p in rows do
				local row = {}
				if view == "byPeriod" then
					row.arc = nearest(p.arcs, 0.5)
					if row.arc then row.band = bandOf(K, row.arc) end
				end
				row.jobPerSec = if p.online > 0 then p.job / p.online else nil
				for kind in p.beli do
					local sec = p.sec[if kind == "autoFish" then "fish" else kind]
					if sec > 0 and row.jobPerSec and row.jobPerSec > 0 then row[kind] = (p.beli[kind] / sec) / row.jobPerSec end
				end
				out[view][id] = row
			end
		end
		return out
	end)
end

-- ── offline ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
-- §7 "offline exactly 25%": per login after a real gap (AFK rejoins dropped, gaps under the 60 s minimum dropped, jobs paying
-- nothing dropped). exact: logins the Beli cap did not bind; Beli per capped offline second (paidSec = away time after the time
-- cap) over the job's Beli per second, 0.25 against the formula's own job (formulaP50) and 0.25 / 1.42^(arc-1) against the
-- online job (p50), per frontier arc. effectiveP50: every login, per away second, so any cap lowers it. capped counts the time
-- or Beli cap, beliCapped the Beli cap alone (the exact ratio does not hold there).
function Metrics.offline(traces)
	return perKey(traces, function(list)
		local n, capped, beliCapped = 0, 0, 0
		local byArc = {} -- arc -> {online = {}, formula = {}, effective = {}}
		for _, t in list do
			for _, o in t.offline do
				if not o.rejoin and o.awaySec >= 60 and o.jobRate * o.beliMult > 0 then
					n += 1
					if o.capped then capped += 1 end
					if o.beliCapped then beliCapped += 1 end
					local arc = arcAt(t, o.tm.t)
					local a = byArc[arc] or {online = {}, formula = {}, effective = {}}
					byArc[arc] = a
					table.insert(a.effective, o.beli / (o.awaySec * o.jobRate * o.beliMult) / 1.42 ^ (arc - 1))
					if o.paidSec and not o.beliCapped then
						local pay = o.beli / (o.paidSec * o.jobRate * o.beliMult)
						table.insert(a.formula, pay)
						table.insert(a.online, pay / 1.42 ^ (arc - 1))
					end
				end
			end
		end
		local arcs = {}
		for arc, a in byArc do
			arcs[arc] = {n = #a.effective, exact = #a.online, p50 = nearest(a.online, 0.5), formulaP50 = nearest(a.formula, 0.5),
				effectiveP50 = nearest(a.effective, 0.5)}
		end
		return {n = n, capped = capped, cappedShare = if n > 0 then capped / n else nil, beliCapped = beliCapped,
			beliCappedShare = if n > 0 then beliCapped / n else nil, byArc = arcs}
	end)
end

-- ── rolls and luck ──────────────────────────────────────────────────────────────────────────────────────────────────────
-- Exact-tier rolls received per category per day by rank (Common 1 .. Secret 7), Legendary per day over all categories,
-- Mythical every N days per category (`never` when none), the Secret count. Days = the players' horizonDays.
function Metrics.rolls(traces)
	return perKey(traces, function(list)
		local days, counts, secret, legendary = 0, {}, 0, 0
		for _, c in CATEGORIES do counts[c] = {0, 0, 0, 0, 0, 0, 0} end
		for _, t in list do
			days += t.horizonDays
			for c, rolls in t.rolls do
				for _, r in rolls do
					counts[c][r.rank] += 1
					if r.rank == 5 then legendary += 1 elseif r.rank == 7 then secret += 1 end
				end
			end
		end
		local perDay, mythical = {}, {}
		for c, byRank in counts do
			perDay[c] = {}
			for rank, n in byRank do perDay[c][rank] = n / days end
			mythical[c] = {count = byRank[6], everyDays = if byRank[6] > 0 then days / byRank[6] else nil, never = byRank[6] == 0}
		end
		return {days = days, perDay = perDay, legendaryPerDay = legendary / days, mythical = mythical, secret = secret}
	end)
end

-- Per day: the share of player-categories at Pity >= 200 (luck x3) and of players with all four there; the day all four
-- categories first reach x3 (a quantile, the unreached counted); neverDrops = no luck value that was 3 or more ever fell.
function Metrics.luck(traces)
	return perKey(traces, function(list)
		local byDay, drops, reach, censored = {}, false, {}, 0
		for _, t in list do
			local prev
			for _, row in t.days do
				if row.pity then
					local b = byDay[row.d] or {cats = 0, x3 = 0, players = 0, all4 = 0}
					byDay[row.d] = b
					local n3 = 0
					for _, v in row.pity do
						b.cats += 1
						if v >= 200 then b.x3 += 1; n3 += 1 end
					end
					b.players += 1
					if n3 == #row.pity then b.all4 += 1 end
				end
				if row.luck then
					for j, v in prev or {} do
						if v >= 3 and row.luck[j] < v then drops = true end
					end
					prev = row.luck
				end
			end
			if t.firsts.allLuckX3 then table.insert(reach, loginDays(t, t.firsts.allLuckX3)) else censored += 1 end
		end
		local days = {}
		for d, b in byDay do days[d] = {share3 = b.x3 / b.cats, allFour = b.all4 / b.players, players = b.players} end
		return {days = days, allLuckX3Day = pq(reach, censored), neverDrops = not drops}
	end)
end

-- ── rhythm, session gain, hooks ──────────────────────────────────────────────────────────────────────────────────────────
-- Gaps between consecutive good moments inside one active segment (the moments' `act` is cumulative active seconds, the
-- segments' starts partition it), by the arc band of the later moment. Per player median, p90 and longest gap, then the median
-- across players: per band and pooled, side by side. worstBand = the band with the largest p90 (§7 judges the worst stretch).
function Metrics.rhythm(traces, K)
	K = K or Model.knobs()
	return perKey(traces, function(list)
		local acc = {pooled = {med = {}, p90 = {}, max = {}}}
		for b = 1, #K.bands do acc[b] = {med = {}, p90 = {}, max = {}} end
		for _, t in list do
			local function segOf(act)
				local idx = 0
				for i, s in t.segments do
					if s.start.act <= act then idx = i else break end
				end
				return idx
			end
			local gaps = {pooled = {}}
			for b = 1, #K.bands do gaps[b] = {} end
			for i = 2, #t.good do
				local prev, cur = t.good[i - 1], t.good[i]
				if segOf(cur.act) == segOf(prev.act) then
					local gap = cur.act - prev.act
					table.insert(gaps.pooled, gap)
					table.insert(gaps[bandOf(K, cur.arc)], gap)
				end
			end
			for name, g in gaps do
				if #g > 0 then
					table.insert(acc[name].med, nearest(g, 0.5))
					table.insert(acc[name].p90, nearest(g, 0.9))
					table.insert(acc[name].max, nearest(g, 1))
				end
			end
		end
		local function stats(a)
			if #a.med == 0 then return nil end
			local s = {n = #a.med, medianSec = nearest(a.med, 0.5), p90Sec = nearest(a.p90, 0.5), maxSec = nearest(a.max, 0.5)}
			s.medianMin, s.p90Min, s.maxMin = s.medianSec / 60, s.p90Sec / 60, s.maxSec / 60
			return s
		end
		local out = {pooled = stats(acc.pooled), bands = {}}
		local worst
		for b = 1, #K.bands do
			out.bands[b] = stats(acc[b])
			if out.bands[b] and (not worst or out.bands[b].p90Sec > out.bands[worst].p90Sec) then worst = b end
		end
		out.arc3, out.worstBand = out.bands[1], worst
		return out
	end)
end

-- §7: the share of sessions with at least one gain (stage clear, upgrade, roll)
function Metrics.sessionGain(traces)
	return perKey(traces, function(list)
		local n, gained = 0, 0
		for _, t in list do
			for _, s in t.sessions do
				n += 1
				if s.gains >= 1 then gained += 1 end
			end
		end
		return {sessions = n, share = if n > 0 then gained / n else nil}
	end)
end

function Metrics.hooks(traces)
	return perKey(traces, function(list)
		local n, h24, h4 = 0, 0, 0
		for _, t in list do
			for _, lo in t.logouts do
				n += 1
				if lo.hooks24 >= 2 then h24 += 1 end
				if lo.hooks4 >= 1 then h4 += 1 end
			end
		end
		return {logouts = n, share24 = if n > 0 then h24 / n else nil, share4 = if n > 0 then h4 / n else nil}
	end)
end

-- ── announcements ────────────────────────────────────────────────────────────────────────────────────────────────────────
-- Mythical and Secret results per player-day for the four free types, pooled equally (type, then player, then day, each
-- uniform). A server of size S is S player-days drawn that way; 1,000 draws give p10/p50/p90/mean announcements per server-day.
local function announcementDays(t)
	local bounds, counts, cum = {}, {}, 0
	for i, row in t.days do
		cum += row.activeSec
		bounds[i], counts[i] = cum, 0
	end
	for _, rolls in t.rolls do
		for _, r in rolls do
			if r.rank >= 6 then
				for i, b in bounds do
					if r.act < b then counts[i] += 1; break end
				end
			end
		end
	end
	return counts
end

function Metrics.announcements(traces, sizes, seed)
	sizes, seed = sizes or {8, 16, 30}, seed or 77
	local by = group(traces)
	local pools, rate = {}, 0
	for _, key in FREE_TYPES do
		local pool, perPlayer = {}, {}
		for _, t in by[key] or {} do
			local counts = announcementDays(t)
			if #counts > 0 then
				table.insert(pool, counts)
				table.insert(perPlayer, mean(counts))
			end
		end
		if #pool > 0 then table.insert(pools, pool); rate += mean(perPlayer) end
	end
	if #pools == 0 then return {pooledRate = 0, sizes = {}} end
	local out = {pooledRate = rate / #pools, sizes = {}}
	for _, S in sizes do
		local rng, values = Random.new(seed), {}
		for draw = 1, 1000 do
			local total = 0
			for _ = 1, S do
				local pool = pools[rng:NextInteger(1, #pools)]
				local counts = pool[rng:NextInteger(1, #pool)]
				total += counts[rng:NextInteger(1, #counts)]
			end
			values[draw] = total
		end
		local q = pq(values, 0)
		out.sizes[S] = {mean = mean(values), p10 = q.p10, p50 = q.p50, p90 = q.p90}
	end
	return out
end

-- ── efficiency, Beli held, number range ──────────────────────────────────────────────────────────────────────────────────
-- p50/p90 of best / worst efficiency over the day rows that have a sample with at least two options (n = 1 has no spread)
function Metrics.efficiency(traces)
	return perKey(traces, function(list)
		local ratios = {}
		for _, t in list do
			for _, row in t.days do
				local e = row.eff
				if e and e.n >= 2 and e.worst and e.worst > 0 then table.insert(ratios, e.best / e.worst) end
			end
		end
		local q = pq(ratios, 0)
		return {samples = #ratios, p50 = q.p50, p90 = q.p90}
	end)
end

-- Held Beli against the day's income (days >= 2: day 1 covers one session of a two-session profile). shareMaxedHeldOverDay:
-- of the days with every upgrade bought (maxedAll), the share holding at least a day's income; heldDaysP90: the p90 of held
-- Beli in days of income over those maxedAll player-days.
function Metrics.beliHeld(traces)
	return perKey(traces, function(list)
		local held, maxedHeld, maxed, over = {}, {}, 0, 0
		for _, t in list do
			for _, row in t.days do
				if row.d >= 2 and (row.incomeBeli or 0) > 0 then
					table.insert(held, row.beli / row.incomeBeli)
					if row.maxedAll then
						table.insert(maxedHeld, row.beli / row.incomeBeli)
						maxed += 1
						if row.beli >= row.incomeBeli then over += 1 end
					end
				end
			end
		end
		return {playerDays = #held, maxedDays = maxed, shareMaxedHeldOverDay = if maxed > 0 then over / maxed else nil,
			heldDaysP90 = nearest(maxedHeld, 0.9)}
	end)
end

-- §7: the maxima of Beli, Bounty and price over all traces against 1e15, and the first ledger day any trace passes 2^53
function Metrics.numberRange(traces)
	local out = {beli = 0, bounty = 0, price = 0, limit = 1e15}
	for _, t in traces do
		out.beli, out.bounty, out.price = math.max(out.beli, t.maxima.beli), math.max(out.bounty, t.maxima.bounty), math.max(out.price, t.maxima.price)
		local f = t.ledger.firstAbove2p53
		if f and (not out.firstDay2p53 or f.day < out.firstDay2p53.day) then
			out.firstDay2p53 = {day = f.day, key = t.key, index = t.index, currency = f.currency}
		end
	end
	out.over = {beli = out.beli > out.limit, bounty = out.bounty > out.limit, price = out.price > out.limit}
	return out
end

-- ── first minutes, fishing, fight length ─────────────────────────────────────────────────────────────────────────────────
local function firstRollRank(t) -- the rank of the earliest roll (by active time)
	local first
	for _, c in CATEGORIES do
		local r = t.rolls[c] and t.rolls[c][1]
		if r and (not first or r.act < first.act) then first = r end
	end
	return first and first.rank
end

function Metrics.firstMinutes(traces)
	return perKey(traces, function(list)
		local fought, lost, rounds, hp = 0, 0, {}, {}
		local minutes = {firstWin = {}, firstUpgrade = {}, firstRoll = {}, firstSkill = {}, firstBoss = {}}
		local rolled, rare = 0, 0
		for _, t in list do
			local f = t.firstFight
			if f then
				fought += 1
				if not f.won then lost += 1 end
				table.insert(rounds, f.rounds)
				table.insert(hp, f.hpLeftFrac)
			end
			for name, values in minutes do
				if t.firsts[name] then table.insert(values, t.firsts[name].on / 60) end
			end
			local rank = firstRollRank(t)
			if rank then
				rolled += 1
				if rank >= 3 then rare += 1 end
			end
		end
		local out = {n = #list, lossShare = if fought > 0 then lost / fought else nil, roundsMean = mean(rounds), hpLeftMean = mean(hp),
			roundsP50 = nearest(rounds, 0.5), hpLeftP50 = nearest(hp, 0.5), rareRollShare = if rolled > 0 then rare / rolled else nil}
		for name, values in minutes do out[name] = pq(values, #list - #values) end
		return out
	end)
end

local VALUABLE = {"Big Fish", "Golden Fish", "Treasure Chest"} -- casts worth 10x a Small Fish or more

-- arc0: p50 of the realized ratio (arc-0 fishing Beli per second over `jobBeliPerSec`, the first job's Reward / Duration, which the
-- caller passes in) for players with at least 12 arc-0 casts; descriptive: the fishEarly harness (P4.8) is the authoritative
-- measure. shares: every catch by name (manual and auto). valuablePer15Min: manual Big Fish, Golden Fish and Treasure Chest casts
-- per 15 active fishing minutes (trace.fishing.manualByName; an AutoFish owner waits, so its fish seconds dilute the rate).
function Metrics.fishing(traces, jobBeliPerSec)
	if type(jobBeliPerSec) ~= "number" or jobBeliPerSec <= 0 then
		error("Metrics.fishing: pass jobBeliPerSec, the first job's Reward / Duration", 2)
	end
	return perKey(traces, function(list)
		local ratios, byName, total, manual, fishSec = {}, {}, 0, {}, 0
		for _, t in list do
			local a = t.fishing.arc0
			if a.casts >= 12 and a.sec > 0 then table.insert(ratios, (a.beli / a.sec) / jobBeliPerSec) end
			for name, n in t.fishing.byName do
				byName[name] = (byName[name] or 0) + n
				total += n
			end
			for name, n in t.fishing.manualByName do manual[name] = (manual[name] or 0) + n end
			for _, day in t.activity do fishSec += day.fish end
		end
		local shares, valuable = {}, 0
		for name, n in byName do shares[name] = n / total end
		for _, name in VALUABLE do valuable += manual[name] or 0 end
		local arc0 = pq(ratios, 0)
		arc0.n = #ratios
		return {arc0 = arc0, shares = shares, valuablePer15Min = if fishSec > 0 then valuable / (fishSec / 900) else nil}
	end)
end

-- median rounds of won fights, [arc][role] with role normal, boss or mechanic: the median over players and stages of the
-- player's mean winning rounds at the stage
function Metrics.fightLength(traces)
	local stages = fightStages()
	return perKey(traces, function(list)
		local acc = {}
		for _, t in list do
			for g, f in t.fights do
				local st = stages[tonumber(g)]
				if f.wins > 0 and st.role ~= "special" then
					acc[st.arcIndex] = acc[st.arcIndex] or {}
					acc[st.arcIndex][st.role] = acc[st.arcIndex][st.role] or {}
					table.insert(acc[st.arcIndex][st.role], f.roundsWin / f.wins)
				end
			end
		end
		local out = {}
		for arc, byRole in acc do
			out[arc] = {}
			for role, values in byRole do out[arc][role] = nearest(values, 0.5) end
		end
		return out
	end)
end

-- ── compare, AutoUpgrade, batch check ───────────────────────────────────────────────────────────────────────────────────
-- Per milestone p50 of `other` against `base`: speedup = base / other (above 1: other is faster). A milestone one side never
-- reaches has no speedup, only the `never` flags. `dominant` lists the milestones with a speedup above 1.5 (§7 dominant
-- strategies) or that only `other` reaches.
function Metrics.compare(base, other)
	local mb, mo = milestoneStats(base), milestoneStats(other)
	local out = {milestones = {}, dominant = {}}
	for _, name in MILESTONES do
		local row = {}
		for _, unit in {"days", "onlineH"} do
			local b, o = mb[name][unit].p50, mo[name][unit].p50
			local e = {base = b, other = o}
			if b == math.huge or o == math.huge then
				e.never = {base = b == math.huge, other = o == math.huge}
			else
				e.speedup = b / o
			end
			row[unit] = e
		end
		out.milestones[name] = row
		local d = row.days
		if (d.speedup and d.speedup > DOMINANT) or (d.never and d.never.base and not d.never.other) then table.insert(out.dominant, name) end
	end
	return out
end

local function ownedByDay42(t) return t.firsts.autoUpgrade ~= nil and loginDays(t, t.firsts.autoUpgrade) <= 42 end

local function powerByDay(list) -- day -> p50 of 0.5 ln(Damage x MaxHP) at the first frontier fight of each active segment
	local acc, out = {}, {}
	for _, t in list do
		for _, s in t.segments do
			local f = s.firstFight
			if f and f.damage > 0 and f.maxHP > 0 then
				local d = dayOf(t, s.start.t)
				acc[d] = acc[d] or {}
				table.insert(acc[d], 0.5 * math.log(f.damage * f.maxHP))
			end
		end
	end
	for d, values in acc do out[d] = nearest(values, 0.5) end
	return out
end

local function lagMin(segment) return segment.heldBeli / segment.incomePerH * 60 end -- Beli held at an AFK -> active change, in income-minutes

-- The test of phase 2's AutoUpgrade = 0 ruling (idlerAuto against idler). Under 10% owners by day 42 it is the single line.
function Metrics.autoUpgrade(idler, auto)
	local owners, buyDays = 0, {}
	for _, t in auto do
		if ownedByDay42(t) then
			owners += 1
			table.insert(buyDays, loginDays(t, t.firsts.autoUpgrade))
		end
	end
	local share = if #auto > 0 then owners / #auto else 0
	if share < 0.10 then return {untested = true, line = UNTESTED, share = share} end
	local delays, censored, before, after = {}, 0, {}, {}
	for _, t in auto do
		if ownedByDay42(t) then
			local bought, k = t.firsts.autoUpgrade.t, 0
			for i, r in t.rebirths do
				if r.tm.t <= bought then k = i end
			end
			local nextR = t.rebirths[k + 1]
			if k >= 1 and nextR then
				local meanBefore = (t.rebirths[k].tm.t - (t.dayOffsetSec or 0)) / k
				if meanBefore > 0 then table.insert(delays, (nextR.tm.t - t.rebirths[k].tm.t) / meanBefore) end
			elseif k >= 1 then
				censored += 1
			end
			for _, s in t.segments do
				if s.incomePerH > 0 then table.insert(if s.start.t < bought then before else after, lagMin(s)) end
			end
		end
	end
	local idlerLag = {}
	for _, t in idler do
		for _, s in t.segments do
			if s.incomePerH > 0 then table.insert(idlerLag, lagMin(s)) end
		end
	end
	return {
		untested = false, share = share, owners = owners, buyDay = pq(buyDays, 0),
		compare = Metrics.compare(idler, auto),
		power = {idler = powerByDay(idler), idlerAuto = powerByDay(auto)},
		rebirthDelay = pq(delays, censored),
		-- descriptive only: it restates the mechanism (spent every second after, held until the first decision before)
		lagMin = {before = pq(before, 0), after = pq(after, 0), idler = pq(idlerLag, 0)},
	}
end

-- For each milestone that at least 10% of both batches reach: |p10 A - p10 B| / p10 B against tol (days). Per key.
function Metrics.batchCheck(tracesA, tracesB, tol)
	tol = tol or 0.05
	local ma, mb = Metrics.milestones(tracesA), Metrics.milestones(tracesB)
	local out = {ok = true, skipped = {}}
	for _, key in sortedKeys(ma) do
		for _, name in MILESTONES do
			local a, b = ma[key][name].days, mb[key] and mb[key][name].days
			if not b or a.reached < 0.10 or b.reached < 0.10 then
				table.insert(out.skipped, key .. "/" .. name)
			else
				local rel = math.abs(a.p10 - b.p10) / math.max(b.p10, 1e-12)
				if not out.worst or rel > out.worst.rel then out.worst = {key = key, milestone = name, rel = rel} end
				if rel > tol then out.ok = false end
			end
		end
	end
	return out
end

-- ── the report ──────────────────────────────────────────────────────────────────────────────────────────────────────────
-- jobBeliPerSec: the first job's Reward / Duration, for Metrics.fishing (no job data is read here)
function Metrics.all(traces, K, jobBeliPerSec)
	K = K or Model.knobs()
	local r = {
		milestones = Metrics.milestones(traces), walls = Metrics.walls(traces, K), replayRatio = Metrics.replayRatio(traces, K),
		income = Metrics.income(traces), sideSources = Metrics.sideSources(traces, K), offline = Metrics.offline(traces),
		rolls = Metrics.rolls(traces), luck = Metrics.luck(traces), rhythm = Metrics.rhythm(traces, K),
		sessionGain = Metrics.sessionGain(traces), hooks = Metrics.hooks(traces), announcements = Metrics.announcements(traces),
		efficiency = Metrics.efficiency(traces), beliHeld = Metrics.beliHeld(traces), numberRange = Metrics.numberRange(traces),
		firstMinutes = Metrics.firstMinutes(traces), fishing = Metrics.fishing(traces, jobBeliPerSec), fightLength = Metrics.fightLength(traces),
		compare = {}, findings = {},
	}
	local by = group(traces)
	local function cmp(base, other)
		if by[base] and by[other] then r.compare[other .. " vs " .. base] = Metrics.compare(by[base], by[other]) end
	end
	cmp("regular", "spender")
	for _, key in sortedKeys(by) do
		if string.sub(key, 1, 9) == "minmaxer:" then cmp("regular", key) end
	end
	cmp("idler", "idlerRolls")
	cmp("idler", "idlerAuto")
	if by.idler and by.idlerAuto then r.autoUpgrade = Metrics.autoUpgrade(by.idler, by.idlerAuto) end
	for _, t in traces do
		for _, f in t.ledger.findings do table.insert(r.findings, {key = t.key, index = t.index, finding = f}) end
	end
	return r
end

return Metrics
