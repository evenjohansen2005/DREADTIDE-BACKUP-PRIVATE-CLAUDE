-- ServerTick (src/ServerScriptService/Server/ServerTick.lua): ServerMain's login payouts and per-second economy work,
-- called directly with stub services, a stub player and a virtual Clock.
-- Run: bash tools/run.sh execute_luau tests/servertick.lua Server      (during a playtest; Edit serves stale cached modules)
-- Uses fresh CreateState() tables and the stub DataService only; Clock and Rng are reset afterwards, also on error.
if not game:GetService("RunService"):IsRunning() then
	return "NOT RUN: needs a playtest (Server)"
end

local Stubs = require("../sim/stubs")
local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end

local DAY = 86400
local MIDNIGHT = 1798848000 -- 2027-01-02 00:00:00 UTC (outside every LiveContent event window)

local ok, err = pcall(function()
	local module = game:GetService("ServerScriptService"):WaitForChild("Server"):FindFirstChild("ServerTick")
	if not module then error("ServerScriptService.Server.ServerTick does not exist") end
	local ServerTick = require(module)

	Stubs.reset()
	Stubs.modules.Rng.seed(7)
	local clock = Stubs.virtualClock(MIDNIGHT - 4 * 3600)
	local services = Stubs.services()
	local player = Stubs.player(-4243)
	local PD, BC = services.PrototypeData, services.BuildCalculator
	local Clock = Stubs.modules.Clock
	local function ctx(p) return {player = p, services = services, now = Clock.now()} end

	-- a save that cleared arc 1 (best job Dock Work), with a known Beli multiplier, last online at `logout`
	local function savedState(logout, sessionSeconds)
		local s = PD.CreateState()
		s.Story.Progress["East Blue Dawn"].BossCleared = true
		s.Economy = {_BeliMult = 1.5}
		s.Gamepasses = {}
		s.LastLogoutTime = logout
		s.Daily.LastLoginTime = logout - sessionSeconds
		return s
	end
	local function offlineFormula(job, seconds) return math.floor(job.Reward / job.Duration * 1.5 * 0.25 * seconds) end

	-- away 1 h: Beli = best job Reward / Duration * _BeliMult * 25% * seconds away; the payload is what RF_LoadData sends
	do
		local now = Clock.now()
		local s = savedState(now - 3600, 600)
		local job = BC.getBestUnlockedJob(s, PD)
		local beli0 = s.Stats.Beli
		local payload = ServerTick.onLogin(s, ServerTick.awaySeconds(s, now), ctx(player))
		local want = offlineFormula(job, 3600)
		check('servertick_offline_matches_formula (' .. tostring(job and job.Name) .. ': ' .. tostring(payload and payload.beliEarned)
			.. ' vs ' .. want .. ')',
			job ~= nil and job.Name == "Dock Work" and type(payload) == "table" and payload == s._offlinePayload
			and payload.beliEarned == want and payload.secondsAway == 3600 and payload.realSecondsAway == 3600
			and payload.xpEarned > 0 and s.Stats.Beli - beli0 == want and s._returnGift == nil)
	end

	-- away 10 days: offline time is capped at 4 h for a free player (8 h VIP, 12 h VIP+); the card still shows 10 days
	do
		local now = Clock.now()
		local got, want = {}, {}
		for _, case in ipairs({{"free", nil, 4}, {"VIP", "VIP", 8}, {"VIP+", "VIPPlus", 12}}) do
			local s = savedState(now - 10 * DAY, 600)
			if case[2] then s.Gamepasses[case[2]] = true end
			local job = BC.getBestUnlockedJob(s, PD)
			local payload = ServerTick.onLogin(s, ServerTick.awaySeconds(s, now), ctx(player))
			table.insert(got, case[1] .. " " .. tostring(payload and payload.beliEarned) .. " / " .. tostring(payload and payload.secondsAway) .. " s")
			want[case[1]] = payload ~= nil and payload.beliEarned == offlineFormula(job, case[3] * 3600)
				and payload.secondsAway == case[3] * 3600 and payload.realSecondsAway == 10 * DAY
		end
		check('servertick_offline_cap (' .. table.concat(got, ", ") .. ')', want.free and want.VIP and want["VIP+"])
	end

	-- step(state, 5, ctx) adds 5 s of playtime (and 5 s to the gem tick); 60 s of 1 s steps grant exactly one gem;
	-- a save whose player has left the server (ctx.player nil) gets no playtime
	do
		local s = PD.CreateState()
		s.Daily.DayStartTime = math.floor(Clock.now() / DAY)
		s.Daily.PlaytimeSeconds = 100
		ServerTick.step(s, 5, ctx(player))
		local after5, accum5 = s.Daily.PlaytimeSeconds, s.Currency._gemAccum
		local gems0 = s.Currency.Gems
		for _ = 1, 55 do clock.advance(1); ServerTick.step(s, 1, ctx(player)) end
		local gems60 = s.Currency.Gems - gems0
		ServerTick.step(s, 1, ctx(nil))
		check('servertick_playtime_accumulates (' .. after5 .. ' s, gem tick ' .. tostring(accum5) .. ', ' .. gems60 .. ' gem after 60 s)',
			after5 == 105 and accum5 == 5 and gems60 == 1 and s.Currency._gemAccum == 0 and s.Daily.PlaytimeSeconds == 160)
	end

	-- login at 23:59:30 UTC after 2 days away, then 60 s of steps across midnight: the stale day resets once (first step,
	-- not once per missed day), midnight resets it once more, the return gift pays once, the streak is left alone
	do
		clock.set(MIDNIGHT - 30)
		local now = Clock.now()
		local s = savedState(now - 2 * DAY, 1800)
		s.Daily.DayStartTime = math.floor((now - 2 * DAY) / DAY)
		s.Daily.PlaytimeSeconds = 1234
		s.Daily.ClaimedTiers = {[1] = true}
		s.Daily.StreakDay, s.Daily.StreakClaimedTime = 3, now - 2 * DAY - 1000
		local beli0, rr0 = s.Stats.Beli, s.Rerolls.Weapon
		local wantGift = math.floor(20000 * 1.42 ^ 1) -- tier 1 (2-3 days away), one arc cleared
		local payload = ServerTick.onLogin(s, ServerTick.awaySeconds(s, now), ctx(player))
		local gift = s._returnGift
		local paid = s.Stats.Beli - beli0 - (payload and payload.beliEarned or 0)
		local resets, lastDay, beliAfterLogin = {}, s.Daily.DayStartTime, s.Stats.Beli
		for _ = 1, 60 do
			clock.advance(1)
			ServerTick.step(s, 1, ctx(player))
			if s.Daily.DayStartTime ~= lastDay then table.insert(resets, Clock.now() - MIDNIGHT); lastDay = s.Daily.DayStartTime end
		end
		local resetText = {}
		for _, t in ipairs(resets) do table.insert(resetText, (t >= 0 and "+" or "") .. t .. " s") end
		check('servertick_login_across_midnight (resets at ' .. table.concat(resetText, ", ") .. ' from midnight; gift '
			.. tostring(gift and gift.Beli) .. ' Beli x' .. tostring(s.Daily.ReturnGiftCount) .. ')',
			#resets == 2 and resets[1] == -29 and resets[2] == 0
			and s.Daily.DayStartTime == MIDNIGHT / DAY and s.Daily.PlaytimeSeconds == 31 and next(s.Daily.ClaimedTiers) == nil
			and gift ~= nil and gift.DaysAbsent == 2 and gift.Beli == wantGift and gift.Rerolls == 1 and paid == wantGift
			and s.Rerolls.Weapon == rr0 + 1 and s.Daily.ReturnGiftCount == 1 and s.Daily.LastLoginTime == now
			and payload ~= nil and payload.returnGift == gift and s.Stats.Beli == beliAfterLogin
			and s.Daily.StreakDay == 3 and s.Daily.StreakClaimedTime == now - 2 * DAY - 1000 and s.Daily.StreakMissed == nil)
	end
end)
Stubs.restore() -- Clock.reset() + Rng.reset(), also after an error
if not ok then fails += 1; table.insert(out, 'ERROR ' .. tostring(err)) end

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
