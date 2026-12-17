-- Time-step equivalence: for every timed system, 3,600 one-second steps must equal one 3,600-second step (within 0.5%).
-- The systems are the ones ServerMain's Heartbeat (ServerTick.step) and the client's training sync (ActionTrain.TrainingSync,
-- dispatched through the stub router) run. Both runs start from the same fresh CreateState(), the same Rng seed and a virtual
-- Clock at T0 that advances before every call, so time only enters as ctx.now / Clock.now() and the dt argument.
-- This test RECORDS today's defects (spec section 10): a system that does its work "once per call" instead of "once per second
-- of dt" fails here, and tools/tests/known-failures.txt pins the failures until phase 5 fixes them.
-- Run: bash tools/run.sh execute_luau tests/timestep.lua Server      (during a playtest; Edit serves stale cached modules)
-- Touches only fresh CreateState() tables and the stub DataService; Clock and Rng are reset afterwards, also on error.
-- Last line (what tools/tests/known-failures.txt pins): "ALL PASSED", "<N> FAILED: <failed check names, sorted, comma-separated>",
-- or "ERROR: <message>" when the test itself crashed (a crash never looks like a known failure).
if not game:GetService("RunService"):IsRunning() then
	return "NOT RUN: needs a playtest (Server)"
end

local Stubs = require("../sim/stubs")
local out, failed, errors = {}, {}, {}
local function check(name, cond)
	if not cond then table.insert(failed, (string.match(name, "^[%w_]+"))) end
	table.insert(out, (cond and "PASS " or "FAIL ") .. name)
end
-- runs fn; a crash is kept (on one line) for the final ERROR line instead of counting as a failed check
local function protect(label, fn)
	local ok, err = pcall(fn)
	if not ok then table.insert(errors, label .. ": " .. string.gsub(tostring(err), "%s*\n%s*", " ")) end
end

local DAY, SPAN = 86400, 3600
local T0 = 1798833600 -- 2027-01-01 20:00:00 UTC: outside every LiveContent event window, and SPAN s later is still the same UTC day
local SEED = 12345

protect("setup", function()
	local module = game:GetService("ServerScriptService"):WaitForChild("Server"):FindFirstChild("ServerTick")
	if not module then error("ServerScriptService.Server.ServerTick does not exist") end
	local ServerTick = require(module)

	local clock = Stubs.virtualClock(T0)
	local services = Stubs.services()
	local player = Stubs.player(-4244) -- no real player has this id, so Players lookups in handlers find nobody
	local PD = services.PrototypeData

	-- the two ways time reaches a save; both are called with the clock already moved forward by dt
	local function heartbeat(s, dt)
		ServerTick.step(s, dt, {player = player, services = services, now = Stubs.modules.Clock.now()})
	end
	local function trainingSync(s, dt)
		assert(Stubs.dispatch(s, {Type = "TrainingSync", DeltaTime = dt}, player, services))
	end

	local function startJob(s) assert(Stubs.dispatch(s, {Type = "StartJob", JobName = "Odd Jobs"}, player, services)) end

	-- name, driver, setup of the fresh save, metric (a number that grows with the system's output)
	local SYSTEMS = {
		{"timestep_playtime", heartbeat, function() end, function(s) return s.Daily.PlaytimeSeconds end},
		-- XP is compared before any level-up (XPToNext set out of reach), so the metric is linear in the seconds credited
		{"timestep_physical_xp", trainingSync, function(s) s.Training.PhysicalXPToNext = 1e12 end,
			function(s) return s.Training.PhysicalXP end},
		{"timestep_haki_xp", trainingSync, function(s)
			s.Haki.ArmamentUnlocked, s.Haki.TrainingType, s.Haki.ArmamentXPToNext = true, "Armament", 1e12
		end, function(s) return s.Haki.ArmamentXP end},
		-- TotalBeliEarned, not Stats.Beli: the stub router also runs AchievementChecker, whose Beli rewards would add noise
		{"timestep_job_pay", trainingSync, startJob, function(s) return s.TotalBeliEarned or 0 end},
		{"timestep_bloodline_timer", trainingSync, function() end, function(s) return s.Rerolls.Bloodline end},
		{"timestep_gem_tick", heartbeat, function() end, function(s) return s.Currency.Gems end},
		{"timestep_auto_fish", heartbeat, function(s)
			s.Gamepasses = s.Gamepasses or {}
			s.Gamepasses.AutoFish = true
			s.Fishing.LastCastTime = T0 -- first cast one cooldown (5 s) later, in both runs
		end, function(s) return s.FishCaught or 0 end},
		-- RebirthShop.AutoUpgrade buys the cheapest affordable upgrade once per call. The Beli is fixed, so the hour is limited
		-- by money, not by upgrade max levels. Metric: levels bought (sum over every upgrade category).
		{"timestep_auto_upgrade", heartbeat, function(s)
			s.RebirthShop.AutoUpgrade = true
			s.Stats.Beli = 5e7
		end, function(s)
			local levels = 0
			for _, category in pairs(s.Upgrades) do for _, level in pairs(category) do levels += level end end
			return levels
		end},
		-- ActionTrain floors dt * 2 * Economy._BountyMult per call. applyBuildBonuses rewrites _BountyMult from the upgrades (1.0
		-- here) and TrainingSync calls it on every Physical level-up, so XPToNext is put out of reach to keep the 1.15 set here.
		-- Metric: Daily.PassiveBountyToday (only this source writes it; Stats.Bounty could pick up achievement rewards).
		{"timestep_passive_bounty", trainingSync, function(s)
			s.Economy = s.Economy or {} -- absent on a fresh save until applyBuildBonuses runs
			s.Economy._BountyMult = 1.15
			s.Training.PhysicalXPToNext = 1e12
		end, function(s) return s.Daily.PassiveBountyToday or 0 end},
	}

	-- what the system produced over SPAN seconds when driven as n calls of dt seconds each (n * dt == SPAN)
	local function run(system, n, dt)
		local _, drive, setup, metric = table.unpack(system)
		Stubs.reset()
		Stubs.modules.Rng.seed(SEED)
		clock.set(T0)
		local s = PD.CreateState()
		s.Daily.DayStartTime = math.floor(T0 / DAY)
		setup(s)
		if drive == trainingSync then drive(s, 0) end -- TrainingSync's first call only records _lastTrainSync
		local before = metric(s)
		for _ = 1, n do
			clock.advance(dt)
			drive(s, dt)
		end
		return metric(s) - before
	end

	local function num(x) return string.format("%.8g", x) end
	for _, system in ipairs(SYSTEMS) do
		protect(system[1], function()
			local perSecond = run(system, SPAN, 1)
			local oneStep = run(system, 1, SPAN)
			local same = perSecond > 0 and math.abs(perSecond - oneStep) <= 0.005 * math.max(perSecond, oneStep)
			check(system[1] .. ' (' .. SPAN .. ' x 1 s: ' .. num(perSecond) .. ', 1 x ' .. SPAN .. ' s: ' .. num(oneStep) .. ')', same)
		end)
	end
end)
Stubs.restore() -- Clock.reset() + Rng.reset(), also after an error

local verdict
if #errors > 0 then
	verdict = "ERROR: " .. table.concat(errors, "; ")
elseif #failed == 0 then
	verdict = "ALL PASSED"
else
	table.sort(failed)
	verdict = #failed .. " FAILED: " .. table.concat(failed, ",")
end
return table.concat(out, "\n") .. "\n" .. verdict
