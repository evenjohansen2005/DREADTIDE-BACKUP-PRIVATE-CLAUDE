-- LeaderboardService.lua
-- Owns the three OrderedDataStores (Bounty, Rebirths, Stages),
-- the player-names DataStore, the in-memory LB cache, and
-- all leaderboard read/write functions.

local DataStoreService = game:GetService("DataStoreService")

local LeaderboardService = {}

-- ════════════════════════════════════════════════════════════
-- LEADERBOARD DATASTORES
-- Suffix matches PrototypeData.CurrentSeason.Number.
-- When a new season launches: bump SEASON_NUMBER and all DS names.
-- ════════════════════════════════════════════════════════════
local SEASON_NUMBER  = 1
local ODS_Bounty     = DataStoreService:GetOrderedDataStore("LB_Bounty_S"   .. SEASON_NUMBER)
local ODS_Rebirths   = DataStoreService:GetOrderedDataStore("LB_Rebirths_S" .. SEASON_NUMBER)
local ODS_Stages     = DataStoreService:GetOrderedDataStore("LB_Stages_S"   .. SEASON_NUMBER)
local DS_PlayerNames = DataStoreService:GetDataStore("PlayerDisplayNames_v1")

-- One background loop refreshes the boards every REFRESH_SEC; requests only ever read the cache.
local REFRESH_SEC = 180
local DEFAULT_NAME = "Pirate"

-- Swappable by tests (the Lune shim's ordered store is a minimal stand-in).
local stores = {Bounty = ODS_Bounty, Rebirths = ODS_Rebirths, Stages = ODS_Stages, Names = DS_PlayerNames}
LeaderboardService._stores = stores

local _cache = nil        -- {Season, Bounty, Rebirths, Stages, NextRefreshAt}
local _refreshing = false -- the single in-flight guard
local _names = {}         -- [uid string] = display name (server lifetime)
local _noName = {}        -- [uid string] = true once the name store answered "nothing there"
local _lastWritten = {}   -- [uid string] = {Bounty=, Rebirths=, Stages=} last values written

-- Count completed arcs (arc fully cleared = HighestStageCleared >= #Stages)
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StoryArcs = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("StoryArcs")).Arcs

local function _countCompletedArcs(state)
	local total = 0
	if state.Story and state.Story.Progress then
		for arcKey, arcData in pairs(state.Story.Progress) do
			local cleared = arcData.HighestStageCleared or 0
			if cleared > 0 then
				for _, arcDef in ipairs(StoryArcs) do
					if arcDef.Arc == arcKey and arcDef.Stages and cleared >= #arcDef.Stages then
						total += 1
						break
					end
				end
			end
		end
	end
	return total
end
LeaderboardService._countCompletedArcs = _countCompletedArcs

-- Push one player's stats to the three OrderedDataStores, skipping values that have not changed.
-- Wrapped in pcall so a single DS outage never crashes the action handler.
function LeaderboardService.update(state, userId, displayName)
	local uid = tostring(userId)
	local vals = {
		Bounty   = math.max(0, math.floor(state.Stats and state.Stats.Bounty or 0)),
		Rebirths = math.max(0, state.Stats and state.Stats.Rebirths or 0),
		Stages   = math.max(0, _countCompletedArcs(state)),
	}
	local last = _lastWritten[uid] or {}
	_lastWritten[uid] = last
	for _, key in ipairs({"Bounty", "Rebirths", "Stages"}) do
		if last[key] ~= vals[key] then
			if pcall(function() stores[key]:SetAsync(uid, vals[key]) end) then last[key] = vals[key] end
		end
	end
	-- name only when it changed (best-effort); the board itself is not touched here
	if displayName and _names[uid] ~= displayName then
		_names[uid] = displayName
		pcall(function() stores.Names:SetAsync(uid, displayName) end)
	end
end

function LeaderboardService.onLeave(state, userId, displayName)
	LeaderboardService.update(state, userId, displayName)
	_lastWritten[tostring(userId)] = nil
end

-- Reads the three boards once; the only place that fetches. A second caller while one is running returns at once.
function LeaderboardService.refresh()
	if _refreshing then return end
	_refreshing = true
	local ok, err = pcall(function()
		local old = _cache or {}
		local result = {Season = SEASON_NUMBER}
		local missing, seen = {}, {}
		for _, key in ipairs({"Bounty", "Rebirths", "Stages"}) do
			result[key] = old[key] or {} -- a failed read keeps the previous board
			local ok1, pages = pcall(function() return stores[key]:GetSortedAsync(false, 50) end)
			local ok2, entries = false, nil
			if ok1 and pages then ok2, entries = pcall(function() return pages:GetCurrentPage() end) end
			if ok2 and entries then
				local rows = {}
				for rank, row in ipairs(entries) do
					local uid = tostring(row.key)
					rows[rank] = {Rank = rank, Name = _names[uid] or DEFAULT_NAME, Value = row.value, UserId = uid}
					if not _names[uid] and not _noName[uid] and not seen[uid] then seen[uid] = true; table.insert(missing, uid) end
				end
				result[key] = rows
			end
		end
		result.NextRefreshAt = os.time() + REFRESH_SEC
		_cache = result
		-- names arrive after the board is served; rows are shared, so they update in place
		for _, uid in ipairs(missing) do
			local ok3, stored = pcall(function() return stores.Names:GetAsync(uid) end)
			if ok3 then
				if stored and stored ~= "" then _names[uid] = stored else _noName[uid] = true end
			end
		end
		for _, key in ipairs({"Bounty", "Rebirths", "Stages"}) do
			for _, row in ipairs(result[key]) do row.Name = _names[row.UserId] or row.Name end
		end
	end)
	_refreshing = false
	if not ok then warn("[LeaderboardService] refresh failed:", err) end
end

-- Always immediate: the cached board plus NextRefreshAt/ServerNow. Before the first refresh finishes it is a Loading stub.
function LeaderboardService.get()
	if not _cache and not _refreshing then task.spawn(LeaderboardService.refresh) end
	local c = _cache
	if not c then
		return {Season = SEASON_NUMBER, Loading = true, NextRefreshAt = os.time() + 5, ServerNow = os.time()}
	end
	return {Season = c.Season, Bounty = c.Bounty, Rebirths = c.Rebirths, Stages = c.Stages,
		NextRefreshAt = c.NextRefreshAt, ServerNow = os.time()}
end
LeaderboardService.fetch = LeaderboardService.get -- old name, same non-blocking behaviour

-- Starts the two background loops. getOnline() -> list of {state, userId, name} for every connected player.
function LeaderboardService.start(getOnline)
	task.spawn(function()
		while true do
			LeaderboardService.refresh()
			task.wait(REFRESH_SEC)
		end
	end)
	task.spawn(function()
		task.wait(REFRESH_SEC / 2) -- offset from the read loop
		while true do
			local list = getOnline()
			local gap = math.min(2, REFRESH_SEC / math.max(1, #list)) -- staggered, so the writes never burst
			for _, p in ipairs(list) do
				pcall(LeaderboardService.update, p.state, p.userId, p.name)
				task.wait(gap)
			end
			task.wait(math.max(0, REFRESH_SEC - gap * #list))
		end
	end)
end

return LeaderboardService
