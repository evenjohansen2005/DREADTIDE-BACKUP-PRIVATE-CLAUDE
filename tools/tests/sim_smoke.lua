-- Smoke test for tools/sim/stubs.lua: real action handlers run against stub services, a stub player and a virtual Clock.
-- Run: bash tools/run.sh execute_luau tests/sim_smoke.lua Server      (during a playtest; Edit serves stale cached modules)
-- Uses a fresh CreateState() and the stub DataService only: the live player's save and the real store are never touched.
-- require("../sim/stubs") is inlined by tools/run.sh (tools/bundle-lua.js) for Studio; Lune resolves it natively.
if not game:GetService("RunService"):IsRunning() then
	return "NOT RUN: needs a playtest (Server)"
end

local Stubs = require("../sim/stubs")
local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end

local function findEvent(remote, pred)
	for _, e in ipairs(Stubs.events) do
		if e.remote == remote and (not pred or pred(e.payload)) then return e end
	end
	return nil
end

local T0 = 1798840800 -- 2027-01-01 22:00:00 UTC (fixed, outside every LiveContent event window)

local ok, err = pcall(function()
	Stubs.reset()
	local Rng = Stubs.modules.Rng
	Rng.seed(1)
	local clock = Stubs.virtualClock(T0)
	local services = Stubs.services()
	local player = Stubs.player(-4242)
	local PD = services.PrototypeData
	local A = Stubs.actionModules()

	-- the services table has every field ServerMain builds
	local want = {"PrototypeData", "CombatResolver", "Utils", "GameConstants", "DataService", "LeaderboardService",
		"EventService", "BuildCalculator", "AchievementChecker", "Analytics", "RE_Toast", "RE_StateUpdate", "RE_CombatLog",
		"RE_ArcCleared", "RE_HakiUnlock", "RE_LeaderboardData", "RE_Announce"}
	local missing = {}
	for _, k in ipairs(want) do if services[k] == nil then table.insert(missing, k) end end
	check('services_has_all_fields' .. (#missing > 0 and (' (missing ' .. table.concat(missing, ', ') .. ')') or ''), #missing == 0)
	check('player_fields', player.UserId == -4242 and type(player.Name) == 'string' and type(player.DisplayName) == 'string')

	-- job + TrainingSync: Odd Jobs pays once its 10 s are up, measured on the virtual Clock (proves Clock routing)
	local state = PD.CreateState()
	A.ActionJobs.StartJob(state, {Type = "StartJob", JobName = "Odd Jobs"}, player, services)
	check('start_job_toast_recorded', findEvent("RE_Toast", function(p) return p.Text == "Started: Odd Jobs" end) ~= nil)
	check('start_job_uses_virtual_clock', state.Jobs.Active == "Odd Jobs" and state.Jobs.StartTime == T0)
	clock.advance(10)
	local beli0 = state.Stats.Beli
	-- the current formula (ActionTrain auto-cycle): floor(Reward * _BeliMult * 1.42^arcsCleared * beli_boost event multiplier)
	local arcs = 0
	for _, p in pairs(state.Story.Progress) do if p.BossCleared then arcs += 1 end end
	local beliMult = (state.Economy and state.Economy._BeliMult) or 1.0
	local expectedPay = math.floor(state.Jobs.Reward * beliMult * (1.42 ^ arcs)
		* services.EventService.getEventMultiplier("beli_boost", "Beli", PD))
	A.ActionTrain.TrainingSync(state, {Type = "TrainingSync", DeltaTime = 10}, player, services)
	check('training_sync_pays_job (' .. (state.Stats.Beli - beli0) .. ' vs ' .. expectedPay .. ')',
		expectedPay > 0 and state.Stats.Beli - beli0 == expectedPay)
	check('job_cycle_restarted_on_virtual_clock', state.Jobs.StartTime == T0 + 10 and state.JobsCompleted == 1)

	-- a story fight through Stubs.dispatch (router post-steps): InitFight arc 1 stage 1, TakeTurn until it ends
	local okInit, initErr = Stubs.dispatch(state, {Type = "InitFight", Arc = "East Blue Dawn", StageId = 1}, player, services)
	check('init_fight' .. (initErr and (' (' .. tostring(initErr) .. ')') or ''),
		okInit and state.Combat and state.Combat.Active == true and state.Combat.Session ~= nil)
	check('dispatch_pushes_state', services.DataService.getState(player.UserId) == state
		and findEvent("RE_StateUpdate", function(p) return p == state end) ~= nil)
	local turns, turnErr = 0, nil
	while state.Combat and state.Combat.Active and turns < 300 do
		clock.advance(1)
		local okTurn, e = Stubs.dispatch(state, {Type = "TakeTurn", SkillIndex = 1}, player, services)
		if not okTurn then turnErr = e; break end
		turns += 1
	end
	local status = state.Combat and state.Combat.Session and state.Combat.Session.Status
	check('fight_ended (' .. tostring(status) .. ' after ' .. turns .. ' turns' .. (turnErr and (', ' .. tostring(turnErr)) or '') .. ')',
		turnErr == nil and state.Combat.Active == false and (status == "Won" or status == "Lost" or status == "Draw"))
	check('handled_update_cleared', state._handledUpdate == nil)
	-- the server never fires RE_CombatLog; the combat log reaches the client inside the state push (Combat.Session.Log)
	check('combat_log_recorded', findEvent("RE_StateUpdate", function(p)
		return type(p) == 'table' and p.Combat and p.Combat.Session and type(p.Combat.Session.Log) == 'table' and #p.Combat.Session.Log > 0
	end) ~= nil)
	check('events_carry_virtual_time', Stubs.events[1] ~= nil and Stubs.events[1].t == T0 and Stubs.events[#Stubs.events].t >= T0 + 10)
end)
Stubs.restore() -- Clock.reset() + Rng.reset(), also after an error
if not ok then fails += 1; table.insert(out, 'ERROR ' .. tostring(err)) end

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
