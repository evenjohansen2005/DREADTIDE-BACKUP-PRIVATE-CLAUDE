-- Per-player engine (phase 4, P4.4): one simulated player on the REAL server code at the live cadence. Actions go through
-- Stubs.dispatch behind ActionRouter's rate limits in virtual time; ServerMain's Heartbeat (ServerTick.step every second),
-- its server-wide shop timer, the client's TrainingSync grid and its AFK rejoin run as background events; login and logout
-- mirror RF_LoadData and PlayerRemoving with the real DataService round trip. The ledger (./ledger) books every balance change.
-- Plain Luau: no @lune, no file IO. Lune-only features (Players registry, Marketplace shim, quiet warn) are reached only when
-- the env options ask for them, so Studio (P4.10) runs it with every option off.
--
--   Progression.CONST                 the cadence table of the phase-4 plan (Shared definitions)
--   Progression.newEnv(opts) -> env   opts = {saveRoundTrip, registerPlayers, marketplace, quietWarn}, each true unless false,
--                                     and opts.knobs (default Model.knobs()): env.K and env.gacha = Model.gacha(env.K) feed the
--                                     schedules, the bands and the behaviour.
--                                     env = {services, DataService (real, only with saveRoundTrip), MarketplaceHandler?,
--                                     limits (router, seconds), opts}. MarketplaceHandler.init runs once per env: it replaces
--                                     ProcessReceipt, so only the newest marketplace env of a runtime gets receipts.
--                                     Studio guard: saveRoundTrip and marketplace need the Lune shims (shared.rbx), so
--                                     newEnv errors without them rather than reach the live DataStore or MarketplaceService.
--   Progression.newPlayer(env, userId, seed, fixture?) -> P    Rng.seed(seed); the Clock reads T0 + floor(P.t). The first
--                                     login must load a fresh CreateState() (an old save for a reused uid errors); a test's
--                                     fixture(state) edits it before the ledger starts (test fixtures only).
--   P:login(t)  P:logout(t)  P:advanceTo(t)  P:act(t, action) -> ok, err  P:purchase(t, kind, name) -> ok  P:finish() -> trace
--   P.t, P.online, P.state, P.ledger, P.trace, P.onlineSec, P.activeSec, P.segment ("active" | "afk", set by the behaviour),
--   P.lastSyncT (time of the last TrainingSync sent), P.income24 (Progression.newIncome24; online Beli income plus the offline
--   pay booked at login, shares: job = job + jobSwitch + offline, fish = fishing + autoFish, crew), P.incomeBeli (the same
--   income, summed over the whole run), trace.counts.rejoinGapSec (offline seconds inside AFK rejoin gaps)
--
-- P4.6 (sessions, profiles, whole players):
--   Progression.PROFILE_KEYS          the 12 profile keys in seed-table order (k = 1 .. 12)
--   Progression.profile(key)          a fresh copy of players/<name>.lua; "minmaxer:<strategy>" merges that strategy's
--                                     overrides and sets .strategy; .key = key
--   Progression.sessions(K, profile, day, dayOffsetSec) -> {{login, activeEnd, logout}}  seconds since T0, Model.schedule
--   Progression.missErrors(before, after, expected) -> {strings}   misses that grew and are not expected (finish() uses it)
--   Progression.runPlayer(env, profileKey, index, opts?) -> trace, P   one player from a fresh save to its horizon; opts =
--                                     {days (default the profile's horizonDays), userId (test fixtures only: the in-memory
--                                     DataStore keeps every save of a run, so a test that runs a key and index twice gives
--                                     each run its own uid; default the seed table's uid), effEvery (default
--                                     Progression.EFF_EVERY = 7: the efficiency sample runs on days 1, 1 + effEvery, ...), effMaxIndex (default all: the
--                                     sample runs only for index <= it)}. Raises on any trace error, a
--                                     ledger mismatch, or online seconds other than schedule - rejoin gaps + overrun.
--
-- Choices (the plan leaves them open):
--   * Gate time is integer milliseconds (round(t * 1000)), limits too, so an action at exactly last + limit is allowed, as the
--     router's arithmetic intends (floats would refuse 2.15 - 2.0 < 0.15).
--   * Three background streams (Heartbeat, shop, sync grid) plus the rejoin's pending login; the earliest runs next, ties in
--     the order Heartbeat, shop, sync, then the player's action (act advances first). No heap: there are never more than four.
--   * Heartbeats at integer seconds > the login time; shop refreshes at 300k > the login time; sync ticks at login + k * SYNC.
--   * Every act() call is a live input (resets the idle timer), refused or not; background syncs are not.
--   * Ledger day = whole days since the first login + 1, re-tagged with P.segment on every record while online. Offline pay is
--     booked under segment "offline".
--   * A logout inside an AFK rejoin's 10 s gap only cancels the pending login (the player left at the teleport); a login
--     inside it replaces the pending one.
--   * The AFKRejoin remote's own extra DataService.save before the teleport is not repeated: PlayerRemoving saves the same.
--   * shortcut: an auto-fight DungeonTakeTurn is not a live input but still resets the idle timer. Harmless while
--     dungeonMaxMin (15) < the 18-min AFK threshold; upgrade if a run can exceed 18 min.
--   * shortcut: network latency 0 (the client's actionPending wait is not modelled).
--   * shortcut: Heartbeat every 1.000 s; live fires on the first frame past 1.0 s (mean about 1.008 s), so playtime and gems
--     run up to 1.7% fast.
local Stubs = require("./stubs")
local Ledger = require("./ledger")
local Model = require("./model")

local Server = game:GetService("ServerScriptService"):WaitForChild("Server")
local ServerTick = require(Server:WaitForChild("ServerTick"))
local Clock, Rng = Stubs.modules.Clock, Stubs.modules.Rng

local Progression = {}

local CONST = {
	T0 = 1799020800,            -- 2027-01-04 00:00:00 UTC, outside every LiveContent event window
	HEARTBEAT = 1,              -- ServerMain economy gate os.clock() - last >= 1.0
	SYNC = 5 + 1 / 120,         -- TickLoop syncAccum >= 5 on 60 Hz frames
	SHOP = 300,                 -- ServerMain shopTimer >= 300, server-wide, phase 0 at T0
	AFK = 1080,                 -- TickLoop AFK_THRESHOLD
	REJOIN_GAP = 10,            -- logout to login on an AFK rejoin (same-server teleport)
	castReactionSec = 0.5, fightGapSec = 2.0, dungeonFloorGapSec = 2.0,
	-- live fights run in CombatView (PageFight ~915-925 routes every fight in progress there; PageFight's own timelines are dead):
	-- story: a resolved round locks input until 0.65 + 0.7 s (CombatView ~661, ~685, ~706), then a 0.5 s click; round 0 has no
	-- lock, so the first turn is the click alone. Dungeon auto-fight: task.delay(round > 0 and 1.5 or 0.6), skip in the same
	-- callback (CombatView ~727-738).
	storyFirstTurnSec = 0.5, storyTurnSec = 1.8, dungeonFirstTurnSec = 0.6, dungeonTurnSec = 1.5, skipTurnSec = 1.5,
	actionGapSec = 0.3, resendSec = 0.15, fishBlockSec = 60, retryMinSec = 60, retryMaxSec = 600,
	dungeonMaxMin = 15, noNewActivitySec = 60,
}
Progression.CONST = CONST
-- the efficiency sample's default spacing in days (runPlayer opts.effEvery): it costs about one FightModel scan per open upgrade line
-- and better gear-shop item, which grows with the run; Metrics.efficiency reads only the rows that have a sample
Progression.EFF_EVERY = 7
local T0, SYNC = CONST.T0, CONST.SYNC

local function ms(t) return math.floor(t * 1000 + 0.5) end

-- ── income24: Beli income per online hour over the last 24 full online hours ──────────────────────────────────────────
local Ring = {}
Ring.__index = Ring
local SHARES = {job = {"job", "jobSwitch", "offline"}, fish = {"fishing", "autoFish"}, crew = {"crew"}}

function Progression.newIncome24()
	return setmetatable({cur = {}, full = {}, n = 0, on = 0}, Ring)
end
function Ring:add(source, beli)
	self.cur[source] = (self.cur[source] or 0) + beli
end
function Ring:online(dt)
	self.on += dt
	while self.on >= (self.n + 1) * 3600 do
		self.full[self.n % 24 + 1] = self.cur
		self.n += 1
		self.cur = {}
	end
end
-- the window's buckets: the last min(24, n) full hours, or the current partial hour before the first full one
function Ring:_window()
	if self.n == 0 then return {self.cur}, self.on / 3600 end
	return self.full, math.min(24, self.n)
end
function Ring:perHour()
	local buckets, hours = self:_window()
	if hours == 0 then return 0 end
	local total = 0
	for _, b in buckets do for _, v in b do total += v end end
	return total / hours
end
function Ring:shares()
	local buckets = self:_window()
	local total, by = 0, {}
	for _, b in buckets do
		for source, v in b do
			total += v
			by[source] = (by[source] or 0) + v
		end
	end
	local sh = {}
	for name, sources in SHARES do
		local x = 0
		for _, source in sources do x += by[source] or 0 end
		sh[name] = if total > 0 then x / total else 0
	end
	return sh
end

-- ── env ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
function Progression.newEnv(opts)
	opts = opts or {}
	local o = {}
	for _, k in {"saveRoundTrip", "registerPlayers", "marketplace", "quietWarn"} do o[k] = opts[k] ~= false end
	-- live safety: in Studio the real DataService and MarketplaceService are live, so these options need the Lune shims
	if (o.saveRoundTrip or o.marketplace) and not shared.rbx then
		error("newEnv: saveRoundTrip and marketplace need the Lune runtime (shared.rbx); pass false for both outside Lune", 2)
	end
	local env = {opts = o, services = Stubs.services(), limits = Stubs.routerLimits()}
	local cd = {}
	for name, sec in env.limits.cooldowns do cd[name] = ms(sec) end
	env.gateLimits = {minInterval = ms(env.limits.minInterval), cooldowns = cd}
	if o.saveRoundTrip then env.DataService = require(Server:WaitForChild("DataService")) end
	if o.marketplace then
		env.MarketplaceHandler = require(Server:WaitForChild("MarketplaceHandler"))
		env.MarketplaceHandler.init(env.services)
	end
	if o.quietWarn and shared.rbx then shared.rbx.quietWarn(true) end
	-- arc -> stage id -> stage, for the fight labels
	-- the knobs (Model.knobs() unless opts.knobs: a design file, progression_run --knobs) feed the schedules, the bands and the behaviour
	env.K = opts.knobs or Model.knobs()
	env.gacha = Model.gacha(env.K)
	env.stages, env.arcIndex, env.bands = {}, {}, env.K.bands
	for _, arc in env.services.PrototypeData.StoryArcs do
		local byId = {}
		for _, s in arc.Stages do byId[s.Id] = s end
		env.stages[arc.Arc] = byId
		env.arcCount = (env.arcCount or 0) + 1
		env.arcIndex[arc.Arc] = env.arcCount
	end
	return env
end

-- ── player ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
local P = {}
P.__index = P

local function newTrace(userId, seed)
	return {
		v = 1, userId = userId, seed = seed, firsts = {}, segments = {}, arcs = {}, rebirths = {}, stages = {}, fights = {},
		good = {}, sessions = {}, rolls = {}, days = {}, logouts = {}, activity = {}, offline = {},
		fishing = {byName = {}, manualByName = {}, arc0 = {casts = 0, beli = 0, sec = 0}},
		maxima = {beli = 0, bounty = 0, price = 0},
		counts = {actions = 0, rejected = 0, rateLimited = 0, resent = 0, syncs = 0, syncsDropped = 0, syncsSkippedDungeon = 0,
			rejoins = 0, rejoinGapSec = 0, overrunSec = 0},
		errors = {},
	}
end

function Progression.newPlayer(env, userId, seed, fixture)
	local self = setmetatable({fixture = fixture,
		env = env, userId = userId, player = Stubs.player(userId), gate = Stubs.newGate(env.gateLimits),
		t = nil, online = false, segment = "active", onlineSec = 0, activeSec = 0, income24 = Progression.newIncome24(),
		incomeBeli = 0, trace = newTrace(userId, seed), ledger = nil, state = nil, lastSyncT = nil,
	}, P)
	self.ctx = {player = nil, services = env.services, now = 0}
	self.hooks = {afterHandler = function(s) self._mid = self.ledger:snap(s) end}
	self.missesAtStart = {}
	if shared.rbx then for k, n in shared.rbx.misses do self.missesAtStart[k] = n end end
	Rng.seed(seed)
	Clock.set(function() return T0 + math.floor(self.t or 0) end)
	return self
end

function P:tm() return {t = self.t, on = self.onlineSec, act = self.activeSec} end

function P:_day() return math.floor((self.t - self.firstLoginT) / 86400) + 1 end

-- the arc band (K.bands) of the frontier arc, for the ledger's rows (the §7 side-source target is per band)
function P:_band()
	local env = self.env
	local arc = env.arcIndex[self.state.Story.CurrentArc] or 1
	for b, def in env.bands do
		if arc <= def.arcs[2] then return b end
	end
	return #env.bands
end

-- books one wrapped change; positive Beli parts while online feed income24
function P:_record(label, before, state, mid, ctx, band)
	if self.online then self.ledger:tag(self:_day(), self.segment, band or self:_band()) end -- the behaviour moves P.segment mid-session; band: the frontier's before the call (_dispatch)
	local parts = self.ledger:record(label, before, self.ledger:snap(state), state, mid, ctx)
	if self.online then
		for _, part in parts do
			if part[2] == "Beli" and part[3] > 0 then
				self.income24:add(part[1], part[3])
				self.incomeBeli += part[3]
			end
		end
	end
	return parts
end

function P:_verify(what)
	local ok, field = self.ledger:verify(self.state)
	if not ok then error("ledger: " .. field .. " changed outside any recorded call (before " .. what .. ")", 3) end
end

function P:_moveTo(t)
	local dt = t - self.t
	if dt > 0 and self.online then
		self.onlineSec += dt
		if self.segment == "active" then self.activeSec += dt end
		self.income24:online(dt)
	end
	self.t = t
end

local function deepEq(a, b)
	if type(a) ~= "table" or type(b) ~= "table" then return a == b end
	for k, v in a do if not deepEq(v, b[k]) then return false end end
	for k in b do if a[k] == nil then return false end end
	return true
end

-- RF_LoadData for this player at time t (P.t is already t); rejoin: the login that ends an AFK rejoin's gap
function P:_login(t, rejoin)
	if self.online then error("login: player " .. self.userId .. " is already online", 3) end
	local env, services = self.env, self.env.services
	local PD, BC = services.PrototypeData, services.BuildCalculator
	-- 1. load: a fresh CreateState() for a new player
	local state
	if env.opts.saveRoundTrip then
		state = env.DataService.load(self.player, PD)
		if not state then error("login: DataService.load failed") end
	else
		-- shortcut: this path skips DataService.save's strip (Combat, Dungeon.ActiveRun, _gemAccum survive a relog); the
		-- baseline always runs with saveRoundTrip on, so upgrade only if a run ever needs saveRoundTrip off with relogs
		state = self.memState or PD.CreateState()
	end
	if not self.ledger then
		if not deepEq(state, PD.CreateState()) then
			error("login: the first login of player " .. self.userId .. " did not load a fresh CreateState() (uid reused?)", 3)
		end
		if self.fixture then self.fixture(state) end
		self.firstLoginT = t
		self.ledger = Ledger.new(state)
	else
		self.ledger:record("saveRoundTrip", self.logoutSnap, self.ledger:snap(state), state)
	end
	self.state = state
	self.ledger:tag(self:_day(), "offline", self:_band())
	-- 2-3. setState, the gamepass check, build bonuses
	services.DataService.setState(self.userId, state)
	if env.opts.marketplace then
		env.MarketplaceHandler.checkGamepasses(self.player, state, PD, BC)
	else
		state.Gamepasses = state.Gamepasses or {}
	end
	BC.applyBuildBonuses(state, PD)
	self:_verify("onLogin")
	-- 4. return gift, offline pay, repairs, first shop
	local ctx = self.ctx
	ctx.player, ctx.now = self.player, Clock.now()
	local away = ServerTick.awaySeconds(state, ctx.now)
	local before = self.ledger:snap(state)
	local ok, err = pcall(ServerTick.onLogin, state, away, ctx)
	if not ok then table.insert(self.trace.errors, "onLogin: " .. tostring(err)) end
	local parts = self:_record("login", before, state)
	self.ledger:tag(self:_day(), self.segment, self:_band())
	-- Ruling (2026-10-25): offline pay counts in income24 as job income (shares job), booked at the login that pays it
	for _, part in parts do
		if part[1] == "offline" and part[2] == "Beli" and part[3] > 0 then
			self.income24:add("offline", part[3])
			self.incomeBeli += part[3]
		end
	end
	Stubs.reset()
	-- 5. register, restart the client, trace the offline pay
	if env.opts.registerPlayers then Stubs.registerPlayer(self.player) end
	self.online = true
	self.syncT0, self.syncK, self.lastInput = t, 1, t
	self.nextHb = math.floor(t) + 1
	self.nextShop = (math.floor(t / CONST.SHOP) + 1) * CONST.SHOP
	if away ~= nil then
		local beli = 0
		for _, part in parts do if part[1] == "offline" and part[2] == "Beli" then beli += part[3] end end
		local job = BC.getBestUnlockedJob(state, PD)
		local gp = state.Gamepasses or {}
		local cap = if gp.VIPPlus then 43200 elseif gp.VIP then 28800 else 14400
		local mult = (state.Economy and state.Economy._BeliMult) or 1
		local rate = if job then job.Reward / (job.Duration or 10) else 0
		-- ServerTick.onLogin's two caps: the time cap, then at most 3600 job cycles of Beli (ServerTick ~118-120)
		local secs = math.min(math.max(0, away), cap)
		local beliCap = job ~= nil and secs >= 60 and math.floor(rate * mult * 0.25 * secs) > job.Reward * 3600
		table.insert(self.trace.offline, {tm = self:tm(), awaySec = away, beli = beli, jobRate = rate, beliMult = mult,
			capped = away > cap or beliCap, rejoin = rejoin == true, paidSec = secs, beliCapped = beliCap == true, capSec = cap,
			jobDuration = job and (job.Duration or 10)})
	end
end

-- PlayerRemoving at time P.t
function P:_logout()
	if not self.online then error("logout: player " .. self.userId .. " is not online", 3) end
	local env, state = self.env, self.state
	self:_verify("logout")
	local before = self.ledger:snap(state)
	state.LastLogoutTime = Clock.now()
	if env.opts.saveRoundTrip then
		if not env.DataService.save(self.player, state) then error("logout: DataService.save failed") end
	else
		self.memState = state
	end
	self:_record("logout", before, state)
	self.logoutSnap = self.ledger:snap(state)
	env.services.DataService.clearState(self.userId)
	self.gate:reset(self.userId)
	if env.opts.registerPlayers then Stubs.unregisterPlayer(self.player) end
	self.online = false
	self.ctx.player = nil
	Stubs.reset()
end

function P:login(t)
	if self.t == nil then self.t = t else self:advanceTo(t) end
	if self.pendingLogin then self.trace.counts.rejoinGapSec += t - self.rejoinOutT end
	self.pendingLogin = nil
	self:_login(t)
end

function P:logout(t)
	self:advanceTo(t)
	if not self.online and self.pendingLogin then -- inside a rejoin gap: LastLogoutTime is already the rejoin time
		self.trace.counts.rejoinGapSec += self.t - self.rejoinOutT
		self.pendingLogin = nil
		return
	end
	self:_logout()
end

-- one wrapped dispatch: ledger before / mid / after, events read then cleared; post(ctx), when given, fills ctx after the
-- handler and before the record. Returns ok, err.
function P:_dispatch(action, label, ctx, post)
	local state, services = self.state, self.env.services
	self:_verify(action.Type)
	local before = self.ledger:snap(state)
	-- the band of the frontier before the call (a reward is booked where it was earned); a local, so a throwing handler leaves nothing stale
	local band = self:_band()
	self._mid = nil
	local ok, err = Stubs.dispatch(state, action, self.player, services, self.hooks)
	if post then post(ctx) end
	self:_record(label, before, state, self._mid, ctx, band)
	-- a RED toast counts as rejected (it is also the dungeon defeat toast, so the call still returns true)
	for _, e in Stubs.events do
		if e.remote == "RE_Toast" and type(e.payload) == "table" and e.payload.Color == "RED" then
			self.trace.counts.rejected += 1
			break
		end
	end
	Stubs.reset()
	if not ok then table.insert(self.trace.errors, action.Type .. ": " .. tostring(err)) end
	return ok, err
end

local function jobPay(state)
	local jobs = state.Jobs
	if not (jobs and jobs.Active) then return 0 end
	local arcs = 0
	for _, prog in state.Story.Progress do if prog.BossCleared then arcs += 1 end end
	return math.floor((jobs.Reward or 0) * ((state.Economy and state.Economy._BeliMult) or 1) * 1.42 ^ arcs)
end

function P:_heartbeat()
	local state, ctx = self.state, self.ctx
	local before = self.ledger:snap(state)
	ctx.now = Clock.now()
	local ok, err = pcall(ServerTick.step, state, CONST.HEARTBEAT, ctx)
	if not ok then table.insert(self.trace.errors, "step: " .. tostring(err)) end
	if not self.ledger:verify(state) then self:_record("step", before, state) end -- an unchanged step books nothing
	if (state.FishCaught or 0) > before.fishCaught then -- an auto-fish catch (ServerTick's AutoFish block)
		local byName, name = self.trace.fishing.byName, state.Fishing.LastCatch
		byName[name] = (byName[name] or 0) + 1
	end
	if #Stubs.events > 0 then Stubs.reset() end
end

function P:_shop()
	local state, ctx = self.state, self.ctx
	local before = self.ledger:snap(state)
	ctx.now = Clock.now()
	local ok, err = pcall(ServerTick.refreshShop, state, ctx)
	if not ok then table.insert(self.trace.errors, "refreshShop: " .. tostring(err)) end
	self:_record("refreshShop", before, state)
	Stubs.reset()
end

-- a TickLoop sync tick at time s (= P.t): TrainingSync unless IsDungeon, then the AFK check
function P:_syncTick(s)
	local state, c = self.state, self.trace.counts
	if state.Combat and state.Combat.IsDungeon then
		c.syncsSkippedDungeon += 1
	elseif not self.gate:allow(self.userId, "TrainingSync", ms(s)) then
		c.syncsDropped += 1
	else
		c.syncs += 1
		self.lastSyncT = s
		self:_dispatch({Type = "TrainingSync", DeltaTime = SYNC}, "sync", {jobPay = jobPay(state)})
	end
	if s - self.lastInput >= CONST.AFK then
		c.rejoins += 1
		self:_logout()
		self.pendingLogin, self.rejoinOutT = s + CONST.REJOIN_GAP, s
	end
end

function P:advanceTo(t)
	if self.t == nil then error("advanceTo: the player has never logged in", 2) end
	if t < self.t then error(string.format("advanceTo: time goes back (%.3f < %.3f)", t, self.t), 2) end
	while true do
		if self.online then
			local hb, shop, sync = self.nextHb, self.nextShop, self.syncT0 + self.syncK * SYNC
			local nt = math.min(hb, shop, sync)
			if nt > t then break end
			self:_moveTo(nt)
			if hb == nt then
				self:_heartbeat()
				self.nextHb = hb + 1
			elseif shop == nt then
				self:_shop()
				self.nextShop = shop + CONST.SHOP
			else
				self.syncK += 1
				self:_syncTick(nt)
			end
		elseif self.pendingLogin and self.pendingLogin <= t then
			local lt = self.pendingLogin
			self.pendingLogin = nil
			self:_moveTo(lt)
			self.trace.counts.rejoinGapSec += lt - self.rejoinOutT
			self:_login(lt, true)
		else
			break
		end
	end
	self:_moveTo(t)
end

-- TakeTurn's ledger label, from state.Combat before the call (ActionFight pays first clear when HighestStageCleared < StageId)
function P:_fightLabel()
	local c = self.state.Combat
	if not (c and c.Active and c.ArcName and c.StageId) or c.IsDungeon then error("TakeTurn: no active story fight to label", 3) end
	local stage = self.env.stages[c.ArcName] and self.env.stages[c.ArcName][c.StageId]
	if not stage then error("TakeTurn: unknown stage " .. tostring(c.ArcName) .. " " .. tostring(c.StageId), 3) end
	local prog = self.state.Story.Progress[c.ArcName]
	local cleared = prog ~= nil and (prog.HighestStageCleared or 0) >= c.StageId
	if cleared or not c.PaysFirst then return "fight:repeat" end -- PaysFirst: server-decided (best-ever record), the client Repeat flag is ignored
	return if stage.IsBoss then "fight:boss" else "fight:first"
end

function P:act(t, action)
	self:advanceTo(t)
	if not self.online then return false, "offline" end
	self.lastInput = t
	if not self.gate:allow(self.userId, action.Type, ms(t)) then
		self.trace.counts.rateLimited += 1
		return false, "rate_limited"
	end
	local label = if action.Type == "TakeTurn" then self:_fightLabel() else Ledger.LABEL_OF[action.Type]
	if not label then error("act: no ledger label for action " .. tostring(action.Type), 2) end
	self.trace.counts.actions += 1
	if label ~= "crewFee" then return self:_dispatch(action, label) end
	-- the exact rule's fact: did a new Crew.Missions entry appear (ActionCrew takes the fee before the already-deployed check)
	local state = self.state
	local function mission() return state.Crew and state.Crew.Missions and state.Crew.Missions[action.CrewName] end
	local old = mission()
	return self:_dispatch(action, label, {}, function(ctx)
		local new = mission()
		ctx.newMission = new ~= nil and new ~= old
	end)
end

-- a Robux grant through the real MarketplaceHandler callbacks (label robux). kind: "product" | "gamepass"
function P:purchase(t, kind, name)
	self:advanceTo(t)
	if not self.online then error("purchase: player is offline", 2) end
	if not self.env.opts.marketplace then error("purchase: the env has marketplace off", 2) end
	local PD = self.env.services.PrototypeData
	local market = game:GetService("MarketplaceService")
	self:_verify("purchase")
	local before = self.ledger:snap(self.state)
	local granted
	if kind == "product" then
		local id = PD.ProductIds[name] or error("purchase: unknown product " .. tostring(name), 2)
		self.purchases = (self.purchases or 0) + 1
		local decision = market.ProcessReceipt({PlayerId = self.userId, ProductId = id,
			PurchaseId = self.userId .. "-" .. self.purchases})
		granted = decision == Enum.ProductPurchaseDecision.PurchaseGranted
	elseif kind == "gamepass" then
		local id = PD.GamepassIds[name] or error("purchase: unknown game pass " .. tostring(name), 2)
		market:_SimSetOwned(self.userId, id, true)
		market.PromptGamePassPurchaseFinished:_SimFire(self.player, id, true)
		granted = true
	else
		error("purchase: kind must be product or gamepass", 2)
	end
	self:_record("robux", before, self.state)
	Stubs.reset()
	return granted
end

-- the trace with the engine's parts filled: ledger summary and check, maxima, unexpected shim misses since newPlayer
function P:finish()
	local tr = self.trace
	tr.ledger = self.ledger:summary()
	local ok, msg = self.ledger:check(self.state)
	if not ok then table.insert(tr.errors, "ledger: " .. msg) end
	tr.maxima.beli, tr.maxima.bounty = self.ledger.maxSeen.Beli, self.ledger.maxSeen.Bounty
	if shared.rbx then -- Studio has no shim, so nothing to count
		for _, e in Progression.missErrors(self.missesAtStart, shared.rbx.misses, shared.rbx.expected) do table.insert(tr.errors, e) end
	end
	return tr
end

-- one "unexpected shim miss: <key>" per miss count that grew since `before` and is not in `expected`, sorted
function Progression.missErrors(before, after, expected)
	local errs = {}
	for k, n in after do
		if expected[k] == nil and n > (before[k] or 0) then table.insert(errs, "unexpected shim miss: " .. k) end
	end
	table.sort(errs)
	return errs
end

-- ── profiles and sessions (P4.6) ─────────────────────────────────────────────────────────────────────────────────────────
local PROFILES = {
	active = require("./players/active"), regular = require("./players/regular"), idler = require("./players/idler"),
	idlerRolls = require("./players/idlerRolls"), idlerAuto = require("./players/idlerAuto"), casual = require("./players/casual"),
	spender = require("./players/spender"), minmaxer = require("./players/minmaxer"),
}
Progression.PROFILE_KEYS = {"active", "regular", "idler", "casual", "spender", "minmaxer:fishOnly", "minmaxer:dungeonFirst",
	"minmaxer:instantRebirth", "minmaxer:neverRoll", "minmaxer:repeatFarm", "idlerRolls", "idlerAuto"}
local KEY_INDEX = {}
for k, key in Progression.PROFILE_KEYS do KEY_INDEX[key] = k end

local function copy(t)
	if type(t) ~= "table" then return t end
	local c = {}
	for k, v in t do c[k] = copy(v) end
	return c
end

function Progression.profile(key)
	local base, strategy = string.match(key, "^([^:]+):(.+)$")
	local src = PROFILES[base or key] or error("profile: unknown profile " .. tostring(key), 2)
	local prof = copy(src)
	if strategy then
		local over = src.strategies and src.strategies[strategy] or error("profile: unknown strategy " .. tostring(key), 2)
		prof.strategies, prof.strategy = nil, strategy
		for k, v in over do prof[k] = copy(v) end
	end
	prof.key = key
	return prof
end

function Progression.sessions(K, profile, day, dayOffsetSec)
	local sch = Model.schedule(K, profile.typeName)
	local list = {}
	for j = 1, sch.gaps do
		local login = (day - 1) * 86400 + dayOffsetSec + (j - 1) * (sch.sessionH + sch.gapH) * 3600
		list[j] = {login = login, activeEnd = login + sch.activeH / sch.gaps * 3600, logout = login + sch.sessionH * 3600}
	end
	return list
end

-- ── runPlayer (P4.6) ─────────────────────────────────────────────────────────────────────────────────────────────────────
function Progression.runPlayer(env, profileKey, index, opts)
	opts = opts or {}
	if opts.fixture ~= nil then error("runPlayer: baseline players start from a fresh save (no fixture)", 2) end
	local Behavior = require("./behavior") -- here, not at the top: behavior requires this module
	local k = KEY_INDEX[profileKey] or error("runPlayer: unknown profile key " .. tostring(profileKey), 2)
	local profile = Progression.profile(profileKey)
	local seed, behaviorSeed = 10000000 + 100000 * k + index, 20000000 + 100000 * k + index
	local p = Progression.newPlayer(env, opts.userId or -seed, seed)
	p.profile = profile
	p.effEvery, p.effMaxIndex = opts.effEvery or Progression.EFF_EVERY, opts.effMaxIndex or math.huge -- the daily efficiency sample (daySnapshot)
	local rand = Random.new(behaviorSeed)
	local dayOffset = rand:NextNumber() * 86400
	local days = opts.days or profile.horizonDays
	local tr = p.trace
	tr.userId = nil -- not in the Trace schema; it is -seed (or the test's opts.userId)
	tr.key, tr.profile, tr.strategy, tr.index, tr.behaviorSeed = profileKey, copy(profile), profile.strategy, index, behaviorSeed
	tr.dayOffsetSec, tr.horizonDays = dayOffset, days
	local K = env.K
	local scheduled = 0
	for d = 1, days do
		local list = Progression.sessions(K, profile, d, dayOffset)
		for j, s in list do
			local nextLogin = if list[j + 1] then list[j + 1].login else Progression.sessions(K, profile, d + 1, dayOffset)[1].login
			p:login(s.login)
			p.sessionDungeons, p.gains = 0, p.gains or 0
			local start, gains0 = p:tm(), p.gains
			p.segment = "active"
			p.segmentRow = {start = p:tm(), heldBeli = p.state.Stats.Beli, incomePerH = p.income24:perHour()}
			table.insert(tr.segments, p.segmentRow)
			Behavior.activeLoop(p, profile, s.activeEnd, nextLogin - s.activeEnd)
			p.segment = "afk"
			p:advanceTo(math.max(p.t, s.logout))
			tr.counts.overrunSec += p.t - s.logout
			Behavior.markFirsts(p)
			if j == 1 then Behavior.daySnapshot(p, d) end -- the day's first logout (the state is the one it saves)
			p:logout(p.t)
			table.insert(tr.sessions, {start = start, stop = p:tm(), gains = p.gains - gains0})
			scheduled += s.logout - s.login
		end
	end
	local trace = p:finish()
	Stubs.reset()
	local where = "runPlayer " .. profileKey .. " " .. index .. ": "
	if #trace.errors > 0 then error(where .. trace.errors[1], 2) end
	local want = scheduled - trace.counts.rejoinGapSec + trace.counts.overrunSec
	-- float sums of many event steps: 1e-6 s per scheduled online hour
	if math.abs(p.onlineSec - want) > 1e-6 * math.max(1, scheduled / 3600) then
		error(string.format("%sonline %.6f s, schedule - rejoin gaps + overrun = %.6f s", where, p.onlineSec, want), 2)
	end
	return trace, p
end

return Progression
