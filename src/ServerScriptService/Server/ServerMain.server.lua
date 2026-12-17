-- ServerMain (Script -- ServerScriptService/Server)
-- New entry point that replaces the monolithic GameServer.lua.
-- Creates RemoteEvents/Functions, requires all server modules,
-- builds the services table, wires up events, and runs the Heartbeat loop.

local Players            = game:GetService("Players")
local ReplicatedStorage  = game:GetService("ReplicatedStorage")
local RunService         = game:GetService("RunService")
local ServerStorage      = game:GetService("ServerStorage")
local MarketplaceService = game:GetService("MarketplaceService")
local TeleportService    = game:GetService("TeleportService")

-- ════════════════════════════════════════════════════════════
-- SHARED MODULES (ReplicatedStorage)
-- ════════════════════════════════════════════════════════════
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local Utils         = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local Clock          = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Clock"))

-- ════════════════════════════════════════════════════════════
-- COMBAT RESOLVER (ServerStorage -- HIDDEN from clients)
-- ════════════════════════════════════════════════════════════
local CombatResolver = require(ServerStorage:WaitForChild("CombatResolver"))

-- ════════════════════════════════════════════════════════════
-- SERVER MODULES
-- ════════════════════════════════════════════════════════════
local DataService        = require(script.Parent:WaitForChild("DataService"))
local LeaderboardService = require(script.Parent:WaitForChild("LeaderboardService"))
local EventService       = require(script.Parent:WaitForChild("EventService"))
local BuildCalculator    = require(script.Parent:WaitForChild("BuildCalculator"))
local AchievementChecker = require(script.Parent:WaitForChild("AchievementChecker"))
local Analytics          = require(script.Parent:WaitForChild("AnalyticsService"))
local ActionRouter       = require(script.Parent:WaitForChild("ActionRouter"))
local MarketplaceHandler = require(script.Parent:WaitForChild("MarketplaceHandler"))
local ServerTick         = require(script.Parent:WaitForChild("ServerTick")) -- login payouts + per-second economy work

-- ════════════════════════════════════════════════════════════
-- ACTION MODULES
-- ════════════════════════════════════════════════════════════
local ActionsFolder = script.Parent:WaitForChild("Actions")
local ActionReroll  = require(ActionsFolder:WaitForChild("ActionReroll"))
local ActionFight   = require(ActionsFolder:WaitForChild("ActionFight"))
local ActionTrain   = require(ActionsFolder:WaitForChild("ActionTrain"))
local ActionEquip   = require(ActionsFolder:WaitForChild("ActionEquip"))
local ActionSkills  = require(ActionsFolder:WaitForChild("ActionSkills"))
local ActionCrew    = require(ActionsFolder:WaitForChild("ActionCrew"))
local ActionUpgrades = require(ActionsFolder:WaitForChild("ActionUpgrades"))
local ActionJobs    = require(ActionsFolder:WaitForChild("ActionJobs"))
local ActionFishing = require(ActionsFolder:WaitForChild("ActionFishing"))
local ActionRebirth = require(ActionsFolder:WaitForChild("ActionRebirth"))
local ActionDaily   = require(ActionsFolder:WaitForChild("ActionDaily"))
local ActionShop    = require(ActionsFolder:WaitForChild("ActionShop"))
local ActionDungeon = require(ActionsFolder:WaitForChild("ActionDungeon"))
local ActionMisc    = require(ActionsFolder:WaitForChild("ActionMisc"))
local ActionEvents  = require(ActionsFolder:WaitForChild("ActionEvents"))
local ActionGemShop = require(ActionsFolder:WaitForChild("ActionGemShop"))
local ActionRebirthShop = require(ActionsFolder:WaitForChild("ActionRebirthShop"))

-- ════════════════════════════════════════════════════════════
-- REMOTES  (created here so they exist before clients load)
-- ════════════════════════════════════════════════════════════
local Remotes = Instance.new("Folder")
Remotes.Name   = "Remotes"
Remotes.Parent = ReplicatedStorage

local function newEvent(name)
	local e = Instance.new("RemoteEvent"); e.Name = name; e.Parent = Remotes; return e
end
local function newFunc(name)
	local f = Instance.new("RemoteFunction"); f.Name = name; f.Parent = Remotes; return f
end

local RF_LoadData        = newFunc("LoadData")
local RE_Action          = newEvent("Action")
local RE_StateUpdate     = newEvent("StateUpdate")
local RE_Toast           = newEvent("Toast")
local RE_CombatLog       = newEvent("CombatLog")
local RE_ArcCleared      = newEvent("ArcCleared")
local RE_HakiUnlock      = newEvent("HakiUnlock")
local RE_LeaderboardData = newEvent("LeaderboardData")
local RE_Announce        = newEvent("Announce")

-- ════════════════════════════════════════════════════════════
-- BUILD SERVICES TABLE  (passed to all handlers)
-- ════════════════════════════════════════════════════════════
local services = {
	PrototypeData      = PrototypeData,
	CombatResolver     = CombatResolver,
	Utils              = Utils,
	GameConstants      = GameConstants,
	DataService        = DataService,
	LeaderboardService = LeaderboardService,
	EventService       = EventService,
	BuildCalculator    = BuildCalculator,
	AchievementChecker = AchievementChecker,
	RE_Toast           = RE_Toast,
	RE_StateUpdate     = RE_StateUpdate,
	RE_CombatLog       = RE_CombatLog,
	RE_ArcCleared      = RE_ArcCleared,
	RE_HakiUnlock      = RE_HakiUnlock,
	RE_LeaderboardData = RE_LeaderboardData,
	RE_Announce        = RE_Announce,
	Analytics          = Analytics, -- Roblox custom events: sessions, fights, rolls, rebirths (calibrates the economy work)
}

-- ════════════════════════════════════════════════════════════
-- REGISTER ACTION HANDLERS
-- ════════════════════════════════════════════════════════════
ActionRouter.registerAll(ActionReroll)
ActionRouter.registerAll(ActionFight)
ActionRouter.registerAll(ActionTrain)
ActionRouter.registerAll(ActionEquip)
ActionRouter.registerAll(ActionSkills)
ActionRouter.registerAll(ActionCrew)
ActionRouter.registerAll(ActionUpgrades)
ActionRouter.registerAll(ActionJobs)
ActionRouter.registerAll(ActionFishing)
ActionRouter.registerAll(ActionRebirth)
ActionRouter.registerAll(ActionDaily)
ActionRouter.registerAll(ActionShop)
ActionRouter.registerAll(ActionDungeon)
ActionRouter.registerAll(ActionMisc)
ActionRouter.registerAll(ActionEvents)
ActionRouter.registerAll(ActionGemShop)
ActionRouter.registerAll(ActionRebirthShop)

-- ════════════════════════════════════════════════════════════
-- INIT MARKETPLACE HANDLERS
-- ════════════════════════════════════════════════════════════
MarketplaceHandler.init(services)

-- ════════════════════════════════════════════════════════════
-- REMOTE BINDINGS
-- ════════════════════════════════════════════════════════════
RF_LoadData.OnServerInvoke = function(player)
	-- Load once per session: a repeat call would reload from storage (rolling back progress) and re-grant offline earnings
	local existing = DataService.getState(player.UserId)
	if existing then return existing end
	local state = DataService.load(player, PrototypeData)
	if not state then
		player:Kick("We couldn't load your save right now. Your progress is safe, please rejoin in a minute.")
		return nil
	end
	DataService.setState(player.UserId, state)
	-- Check gamepasses on load (skip in DEV_MODE to avoid API calls)
	if not DataService.isDevMode() then
		MarketplaceHandler.checkGamepasses(player, state, PrototypeData, BuildCalculator)
		BuildCalculator.applyBuildBonuses(state, PrototypeData)
	end
	-- Return gift, offline earnings, old-save repairs, build bonuses, XP/s and the first shop (ServerTick.onLogin);
	-- the WelcomeBack payload it returns is also on the state, which reaches the client below
	local now = Clock.now()
	ServerTick.onLogin(state, ServerTick.awaySeconds(state, now), {player = player, services = services, now = now})
	-- Register this player's stats in leaderboard on join (best-effort)
	task.spawn(function() LeaderboardService.update(state, player.UserId, player.DisplayName) end)
	-- Leaderstats (shows in default Roblox Tab player list)
	if not player:FindFirstChild("leaderstats") then
		local ls = Instance.new("Folder")
		ls.Name = "leaderstats"
		ls.Parent = player
		local beli = Instance.new("StringValue"); beli.Name = "Beli"; beli.Parent = ls
		local bounty = Instance.new("StringValue"); bounty.Name = "Bounty"; bounty.Parent = ls
		local arc = Instance.new("StringValue"); arc.Name = "Arc"; arc.Parent = ls
		local rebirths = Instance.new("IntValue"); rebirths.Name = "Rebirths"; rebirths.Parent = ls
	end
	local ls = player:FindFirstChild("leaderstats")
	ls.Beli.Value = Utils.fmt(state.Stats.Beli or 0)
	ls.Bounty.Value = Utils.fmt(state.Stats.Bounty or 0)
	ls.Arc.Value = state.Stats.Arc or "East Blue Dawn"
	ls.Rebirths.Value = state.Stats.Rebirths or 0
	pcall(Analytics.onPlayerJoin, player, state)
	return state
end

RE_Action.OnServerEvent:Connect(function(player, action)
	if type(action) ~= "table" then return end
	-- AFK auto-rejoin: save data and teleport player back to same server
	if action.Type == "AFKRejoin" then
		local state = DataService.getState(player.UserId)
		if state then DataService.save(player, state) end
		pcall(function()
			TeleportService:TeleportToPlaceInstance(game.PlaceId, game.JobId, player)
		end)
		return
	end
	ActionRouter.handle(player, action, services)
end)

-- Leaderboards: one background refresh + one staggered score-write loop for everyone online
LeaderboardService.start(function()
	local list = {}
	for userId, st in pairs(DataService.getAllStates()) do
		local p = Players:GetPlayerByUserId(userId)
		if p then table.insert(list, {state = st, userId = userId, name = p.DisplayName}) end
	end
	return list
end)

-- Leaderboard data request handler
RE_LeaderboardData.OnServerEvent:Connect(function(player)
	local data = LeaderboardService.fetch()
	if data then
		RE_LeaderboardData:FireClient(player, data)
	end
end)

-- ════════════════════════════════════════════════════════════
-- AUTO-SAVE  (every 60 seconds)  +  HEARTBEAT LOOP
-- ════════════════════════════════════════════════════════════
local saveTimer = 0
local shopTimer = 0
local _lastEconomyTick = 0
local _lastLeaderstatsTick = 0
-- ServerTick's ctx for one loaded save: its player (nil once they have left the server), the services table, the time
local function tickCtx(userId)
	return {player = Players:GetPlayerByUserId(userId), services = services, now = Clock.now()}
end
RunService.Heartbeat:Connect(function(dt)
	saveTimer += dt
	shopTimer += dt
	if saveTimer >= 60 then
		saveTimer = 0
		for userId, state in pairs(DataService.getAllStates()) do
			local p = Players:GetPlayerByUserId(userId)
			if p then DataService.save(p, state) end
		end
	end
	local now = os.clock()
	-- Leaderstats sync: every 5 seconds, before the economy tick (as before, it shows Beli from before this second's
	-- auto-fish and auto-upgrade; the playtime part it used to follow touches none of these fields)
	if now - _lastLeaderstatsTick >= 5.0 then
		_lastLeaderstatsTick = now
		for userId, state in pairs(DataService.getAllStates()) do
			local p = Players:GetPlayerByUserId(userId)
			if p then
				local ls = p:FindFirstChild("leaderstats")
				if ls then
					ls.Beli.Value = Utils.fmt(state.Stats.Beli or 0)
					ls.Bounty.Value = Utils.fmt(state.Stats.Bounty or 0)
					ls.Arc.Value = state.Stats.Arc or "East Blue Dawn"
					ls.Rebirths.Value = state.Stats.Rebirths or 0
				end
			end
		end
	end
	-- Economy: once per second instead of every frame, for every loaded save (ServerTick.step): UTC day reset,
	-- playtime + gem tick, auto-fish, auto-upgrade
	if now - _lastEconomyTick >= 1.0 then
		_lastEconomyTick = now
		for userId, state in pairs(DataService.getAllStates()) do
			local ok, err = pcall(function() ServerTick.step(state, 1, tickCtx(userId)) end)
			if not ok then warn("[ServerTick] " .. tostring(userId) .. ": " .. tostring(err)) end
		end
	end
	-- Auto-refresh shop every 300 s (ServerTick.refreshShop)
	if shopTimer >= 300 then
		shopTimer = 0
		for userId, state in pairs(DataService.getAllStates()) do
			local ok, err = pcall(function() ServerTick.refreshShop(state, tickCtx(userId)) end)
			if not ok then warn("[ServerTick] " .. tostring(userId) .. ": " .. tostring(err)) end
		end
	end
end)

-- ════════════════════════════════════════════════════════════
-- PLAYER LEAVE / SHUTDOWN
-- ════════════════════════════════════════════════════════════
Players.PlayerRemoving:Connect(function(player)
	pcall(Analytics.onPlayerLeave, player)
	local state = DataService.getState(player.UserId)
	if state then
		task.spawn(function() pcall(LeaderboardService.onLeave, state, player.UserId, player.DisplayName) end)
		state.LastLogoutTime = Clock.now()
		-- Save synchronously — pcall to prevent errors from blocking cleanup
		local saveOk, saveErr = pcall(function()
			DataService.save(player, state)
		end)
		if not saveOk then warn("[ServerMain] PlayerRemoving save error:", saveErr) end
		-- Wait to ensure DataStore request flushes (critical for Studio testing)
		task.wait(1)
	end
	DataService.clearState(player.UserId)
	ActionRouter.cleanupPlayer(player)
end)

game:BindToClose(function()
	-- Save all remaining players (ones not yet saved by PlayerRemoving)
	for userId, state in pairs(DataService.getAllStates()) do
		local p = Players:GetPlayerByUserId(userId)
		if p then
			state.LastLogoutTime = Clock.now()
			task.spawn(function()
				pcall(function() DataService.save(p, state) end)
			end)
		end
	end
	task.wait(5)
end)