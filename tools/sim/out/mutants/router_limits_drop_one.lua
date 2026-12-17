-- Simulator stubs: run the real server action handlers without a real player, network or DataStore.
-- Used by tools/tests/*.lua and tools/sim/*.lua. In Studio (Server datamodel during a playtest, so modules are fresh)
-- a test does `local Stubs = require("../../../sim/stubs")`, which tools/run.sh inlines; Lune resolves the same path natively.
--
-- Stubs.services()            the table ServerMain builds (ServerMain.server.lua "BUILD SERVICES TABLE"), with
--                             real game modules (PrototypeData, CombatResolver, Utils, GameConstants, EventService,
--                             BuildCalculator, AchievementChecker), an in-memory DataService, no-op LeaderboardService
--                             and Analytics, and RE_* recorders whose :FireClient / :FireAllClients append to Stubs.events
-- Stubs.player(userId)        {UserId, Name, DisplayName}. Pick an id no real player in the server has: handlers that
--                             look the player up in the real Players service (e.g. TrainingSync's Battle Pass XP for
--                             auto-jobs) then find nobody, the same in every run and in Lune.
-- Stubs.events                {{remote = "RE_Toast", payload = <as fired, a live reference>, t = Clock.now(),
--                               target = <the player passed to :FireClient; nil for :FireAllClients>}, ...}
-- Stubs.registerPlayer(player), Stubs.unregisterPlayer(player)
--                             Lune only (they error with "<name> needs the Lune runtime" in Studio): make the Players service
--                             find `player` (GetPlayerByUserId, GetPlayers), as ProcessReceipt and TrainingSync's Battle Pass
--                             XP look players up. Stubs.player stays unregistered, so tests and the replay find nobody.
-- Stubs.dispatch(state, action, player, services, hooks?) -> ok, err
--                             ActionRouter.handle without rate limiting and real remotes: handler in pcall (on error:
--                             "Server error" toast + state push), then unless state._handledUpdate (cleared here, as the
--                             router does) AchievementChecker.check, DataService.setState, RE_StateUpdate push.
--                             hooks.afterHandler(state), when given, runs once after a successful handler, before the
--                             _handledUpdate return and the achievement block. Without hooks nothing changes.
-- Stubs.routerLimits() -> {minInterval, cooldowns = {[actionType] = seconds}}
--                             parsed from ActionRouter.lua's text (ACTION_MIN_INTERVAL, ACTION_COOLDOWNS); errors with the
--                             name that is missing, or when the entries parsed differ in number from the block's `=` signs (a misparse)
-- Stubs.newGate(limits) -> gate   ActionRouter's rate limits in a caller-given time t (no tick()):
--                             gate:allow(userId, actionType, t) -> true | false, "min_interval" | "cooldown"; gate:reset(userId)
--                             is cleanupPlayer. A refusal by the global limit updates nothing; a per-action refusal still takes
--                             the global slot; no previous action counts as allowed (the router's `or 0` default only works
--                             because live tick() is about 1.7e9).
-- Stubs.actionModules()       {ActionReroll = <module>, ...}; Stubs.handlers() action Type -> handler, registered in
--                             ServerMain's order (a later module wins a duplicate name, as with ActionRouter.registerAll)
-- Stubs.virtualClock(t0)      Clock.set to a pure read of a virtual time; returns {now(), advance(s), set(t)}
-- Stubs.reset()               empties Stubs.events;  Stubs.restore(): Clock.reset() + Rng.reset() (call after every run)
-- Stubs.modules               {Clock, Rng}

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local ServerStorage = game:GetService("ServerStorage")

local Server = ServerScriptService:WaitForChild("Server")
local Shared = ReplicatedStorage:WaitForChild("Shared")
local Clock = require(Shared:WaitForChild("Clock"))
local Rng = require(Shared:WaitForChild("Rng"))

local ActionRouterText = require("../../../../src/ServerScriptService/Server/ActionRouter.lua?raw")
local Players = game:GetService("Players")

local Stubs = {}
Stubs.events = {}
Stubs.modules = {Clock = Clock, Rng = Rng}

local function record(remote, payload, target)
	table.insert(Stubs.events, {remote = remote, payload = payload, t = Clock.now(), target = target})
end

local function recorder(remote)
	return {
		Name = remote,
		FireClient = function(_, player, payload) record(remote, payload, player) end,
		FireAllClients = function(_, payload) record(remote, payload, nil) end,
	}
end

-- Same as DataService.deepCopy (handlers use services.DataService.deepCopy); the real module is not required here
-- because loading it opens the live DataStore.
local function deepCopy(t)
	if type(t) ~= "table" then return t end
	local c = {}
	for k, v in pairs(t) do c[k] = deepCopy(v) end
	return c
end

local function noop() end

function Stubs.services()
	local store = {}
	local DataService = {
		getState = function(userId) return store[userId] end,
		setState = function(userId, state) store[userId] = state end,
		clearState = function(userId) store[userId] = nil end,
		getAllStates = function() return store end,
		deepCopy = deepCopy,
		save = function() return true end,
		isDevMode = function() return false end,
	}
	return {
		PrototypeData      = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex")),
		CombatResolver     = require(ServerStorage:WaitForChild("CombatResolver")),
		Utils              = require(Shared:WaitForChild("Utils")),
		GameConstants      = require(Shared:WaitForChild("GameConstants")),
		DataService        = DataService,
		LeaderboardService = {update = noop, fetch = function() return nil end},
		EventService       = require(Server:WaitForChild("EventService")),
		BuildCalculator    = require(Server:WaitForChild("BuildCalculator")),
		AchievementChecker = require(Server:WaitForChild("AchievementChecker")),
		RE_Toast           = recorder("RE_Toast"),
		RE_StateUpdate     = recorder("RE_StateUpdate"),
		RE_CombatLog       = recorder("RE_CombatLog"),
		RE_ArcCleared      = recorder("RE_ArcCleared"),
		RE_HakiUnlock      = recorder("RE_HakiUnlock"),
		RE_LeaderboardData = recorder("RE_LeaderboardData"),
		RE_Announce        = recorder("RE_Announce"),
		Analytics          = setmetatable({}, {__index = function() return noop end}), -- every log* call is a no-op
	}
end

function Stubs.player(userId)
	return {UserId = userId, Name = "SimPlayer" .. tostring(userId), DisplayName = "SimPlayer" .. tostring(userId)}
end

-- Lune only: rbx.luau's Players service has _SimRegister, Studio's real one has no such member
local function needLune(name)
	local ok, has = pcall(function() return Players._SimRegister ~= nil end)
	if not (ok and has) then error(name .. " needs the Lune runtime", 3) end
end
function Stubs.registerPlayer(player)
	needLune("registerPlayer")
	Players:_SimRegister(player)
end
function Stubs.unregisterPlayer(player)
	needLune("unregisterPlayer")
	Players:_SimUnregister(player)
end

-- ActionRouter's limits, read from its source so they cannot drift from it
function Stubs.routerLimits(text) -- text: ActionRouter.lua's source; only the misparse test passes another
	text = text or ActionRouterText
	local interval = string.match(text, "local ACTION_MIN_INTERVAL%s*=%s*([%d%.]+)")
	if not interval then error("routerLimits: ACTION_MIN_INTERVAL not found in ActionRouter.lua") end
	local block = string.match(text, "local ACTION_COOLDOWNS%s*=%s*(%b{})")
	if not block then error("routerLimits: ACTION_COOLDOWNS not found in ActionRouter.lua") end
	local cooldowns, parsed = {}, 0
	for name, seconds in string.gmatch(block, "([%w_]+)%s*=%s*([%d%.]+)") do if name ~= "ClaimEventReward" then cooldowns[name] = tonumber(seconds) end end
	for _ in cooldowns do parsed += 1 end
	local _, assigns = string.gsub(block, "=", "")
	if parsed ~= assigns then error("routerLimits: parsed " .. parsed .. " cooldown entries but the block has " .. assigns .. " assignments") end
	return {minInterval = tonumber(interval), cooldowns = cooldowns}
end

-- ActionRouter.handle's two rate limits as a pure function of t (see the header)
function Stubs.newGate(limits)
	local lastAny, lastBy = {}, {} -- [userId] = time of the last action; [userId][actionType] = time of the last accepted one
	local gate = {}
	function gate:allow(userId, actionType, t)
		local last = lastAny[userId]
		if last ~= nil and t - last < limits.minInterval then return false, "min_interval" end
		lastAny[userId] = t
		local cooldown = limits.cooldowns[actionType]
		if cooldown then
			local by = lastBy[userId]
			if not by then
				by = {}
				lastBy[userId] = by
			end
			if by[actionType] ~= nil and t - by[actionType] < cooldown then return false, "cooldown" end
			by[actionType] = t
		end
		return true
	end
	function gate:reset(userId)
		lastAny[userId], lastBy[userId] = nil, nil
	end
	return gate
end

-- ServerMain registers the action modules in this order
local ACTION_MODULES = {"ActionReroll", "ActionFight", "ActionTrain", "ActionEquip", "ActionSkills", "ActionCrew",
	"ActionUpgrades", "ActionJobs", "ActionFishing", "ActionRebirth", "ActionDaily", "ActionShop", "ActionDungeon",
	"ActionMisc", "ActionEvents", "ActionGemShop", "ActionRebirthShop"}

local modulesCache, handlersCache
function Stubs.actionModules()
	if not modulesCache then
		modulesCache = {}
		local folder = Server:WaitForChild("Actions")
		for _, name in ipairs(ACTION_MODULES) do modulesCache[name] = require(folder:WaitForChild(name)) end
	end
	return modulesCache
end

function Stubs.handlers()
	if not handlersCache then
		handlersCache = {}
		local mods = Stubs.actionModules()
		for _, name in ipairs(ACTION_MODULES) do
			for actionType, handler in pairs(mods[name]) do
				if type(handler) == "function" then handlersCache[actionType] = handler end
			end
		end
	end
	return handlersCache
end

-- Mirrors ActionRouter.handle after its rate limits; returns ok, err (err = handler error or unknown action).
function Stubs.dispatch(state, action, player, services, hooks)
	local t = action and action.Type
	if not t or type(t) ~= "string" then return false, "action has no Type" end
	local handler = Stubs.handlers()[t]
	if not handler then return false, "unknown action type " .. t end
	local ok, err = pcall(function()
		handler(state, action, player, services)
	end)
	if not ok then
		pcall(function()
			services.RE_Toast:FireClient(player, {Text = "Server error: " .. tostring(err):sub(1, 80), Color = "RED"})
		end)
		services.RE_StateUpdate:FireClient(player, state)
		return false, err
	end
	if hooks and hooks.afterHandler then hooks.afterHandler(state) end
	if state._handledUpdate then
		state._handledUpdate = nil
		return true, nil
	end
	-- the router only warns on an achievement error and still pushes the state
	pcall(function()
		services.AchievementChecker.check(state, player, services.PrototypeData, services.RE_Toast)
	end)
	services.DataService.setState(player.UserId, state)
	services.RE_StateUpdate:FireClient(player, state)
	return true, nil
end

-- Clock.set needs a pure read: several handlers call Clock.now() twice in one action. Advance explicitly between actions.
function Stubs.virtualClock(t0)
	local clock = {t = t0}
	function clock.now() return clock.t end
	function clock.advance(s) clock.t += s end
	function clock.set(t) clock.t = t end
	Clock.set(function() return clock.t end)
	return clock
end

function Stubs.reset()
	table.clear(Stubs.events)
end

function Stubs.restore()
	Clock.reset()
	Rng.reset()
end

return Stubs
