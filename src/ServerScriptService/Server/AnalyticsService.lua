-- AnalyticsService.lua (ModuleScript -- ServerScriptService/Server)
-- Centralized analytics for Pirate Odyssey Incremental.
-- Wraps Roblox AnalyticsService:LogCustomEvent with batching, A/B test
-- bucketing, and structured event helpers for every game system.
--
-- Usage from any action handler:
--   services.Analytics.logEvent(player, "stage_clear", {arcName="East Blue Dawn", stageId=3})
--   services.Analytics.getBucket(player, "first_roll_rarity")

local Players          = game:GetService("Players")
local RunService       = game:GetService("RunService")

-- AnalyticsService may not exist in Studio test mode; graceful fallback.
local ok, RobloxAnalytics = pcall(function()
	return game:GetService("AnalyticsService")
end)
if not ok then RobloxAnalytics = nil end

local AnalyticsService = {}

-- ════════════════════════════════════════════════════════════
-- CONFIGURATION
-- ════════════════════════════════════════════════════════════
local HEARTBEAT_INTERVAL = 300       -- session heartbeat every 5 minutes
local MAX_EVENTS_PER_MIN = 100       -- stay under Roblox's 120/min limit
local BATCH_FLUSH_INTERVAL = 5       -- flush event queue every 5 seconds

-- ════════════════════════════════════════════════════════════
-- A/B TEST DEFINITIONS
-- Each test: {name, enabled, bucketCount, variants}
-- Bucket assignment: (UserId % bucketCount) maps to variant index
-- ════════════════════════════════════════════════════════════
local AB_TESTS = {
	-- Example: first_roll_rarity test
	-- Variant A (control): current behavior (Rare on first-ever, Uncommon on subsequent)
	-- Variant B (treatment): Rare on ALL first-category rolls
	{
		name = "first_roll_rarity",
		enabled = false,
		bucketCount = 2,
		variants = {"control", "rare_all_first"},
	},
	-- Example: return_gift_amount test
	{
		name = "return_gift_amount",
		enabled = false,
		bucketCount = 2,
		variants = {"control", "double_gift"},
	},
	-- Example: shop_refresh_cost test
	{
		name = "shop_refresh_cost",
		enabled = false,
		bucketCount = 3,
		variants = {"50k", "25k", "free"},
	},
}

-- ════════════════════════════════════════════════════════════
-- INTERNAL STATE
-- ════════════════════════════════════════════════════════════
local _sessionData = {}       -- [userId] = {joinTime, actionsCount, beliEarned, bountyEarned, lastHeartbeat}
local _eventQueue = {}        -- batched events waiting to flush
local _eventCountThisMin = 0  -- rate limiter
local _lastMinReset = 0       -- timestamp of last rate-limit window reset

-- ════════════════════════════════════════════════════════════
-- A/B TEST BUCKETING
-- Deterministic: same player always gets same bucket.
-- ════════════════════════════════════════════════════════════

--- Get the variant string for a player in a given test.
--- Returns nil if the test does not exist or is disabled.
function AnalyticsService.getBucket(player, testName)
	for _, test in ipairs(AB_TESTS) do
		if test.name == testName then
			if not test.enabled then return nil end
			local bucketIndex = (player.UserId % test.bucketCount) + 1
			return test.variants[bucketIndex]
		end
	end
	return nil
end

--- Get all active test assignments for a player (for attaching to events).
local function _getActiveTests(player)
	local assignments = {}
	for _, test in ipairs(AB_TESTS) do
		if test.enabled then
			local bucketIndex = (player.UserId % test.bucketCount) + 1
			assignments[test.name] = test.variants[bucketIndex]
		end
	end
	return assignments
end

-- ════════════════════════════════════════════════════════════
-- CORE EVENT LOGGING
-- ════════════════════════════════════════════════════════════

--- Flatten a data table to only string/number/bool values (Roblox requirement).
--- Nested tables are flattened with underscore-joined keys.
local function _flattenData(data, prefix)
	local flat = {}
	for k, v in pairs(data) do
		local key = prefix and (prefix .. "_" .. tostring(k)) or tostring(k)
		if type(v) == "table" then
			for fk, fv in pairs(_flattenData(v, key)) do
				flat[fk] = fv
			end
		elseif type(v) == "string" or type(v) == "number" or type(v) == "boolean" then
			flat[key] = v
		end
	end
	return flat
end

--- Queue an analytics event for batched sending.
--- @param player Player instance
--- @param eventName string -- event name (e.g., "stage_clear")
--- @param data table -- key-value pairs of event data
function AnalyticsService.logEvent(player, eventName, data)
	if not player or not eventName then return end
	data = data or {}

	-- Attach standard fields
	data.userId = player.UserId
	data.displayName = player.DisplayName

	-- Attach session context
	local sess = _sessionData[player.UserId]
	if sess then
		data.sessionMinutes = math.floor((os.time() - sess.joinTime) / 60)
	end

	-- Attach A/B test assignments
	local tests = _getActiveTests(player)
	for testName, variant in pairs(tests) do
		data["ab_" .. testName] = variant
	end

	-- Flatten nested tables
	local flatData = _flattenData(data)

	-- Trim to 20 keys max (Roblox limit)
	local trimmed = {}
	local count = 0
	for k, v in pairs(flatData) do
		if count >= 20 then break end
		trimmed[k] = v
		count += 1
	end

	table.insert(_eventQueue, {
		player = player,
		eventName = eventName,
		data = trimmed,
		timestamp = os.time(),
	})
end

--- Immediately send an event to Roblox AnalyticsService.
--- Called by the batch flusher. Never call directly from game code.
local function _sendToRoblox(player, eventName, data)
	if not RobloxAnalytics then return end

	-- Rate limit check
	local now = os.time()
	if now - _lastMinReset >= 60 then
		_eventCountThisMin = 0
		_lastMinReset = now
	end
	if _eventCountThisMin >= MAX_EVENTS_PER_MIN then return end
	_eventCountThisMin += 1

	pcall(function()
		-- Extract a numeric value for aggregation (default 1)
		local numericValue = data.value or data.amount or 1
		if type(numericValue) ~= "number" then numericValue = 1 end

		-- Remove non-custom fields before passing
		local customData = {}
		for k, v in pairs(data) do
			if k ~= "value" and k ~= "amount" then
				customData[k] = v
			end
		end

		RobloxAnalytics:LogCustomEvent(player, eventName, numericValue, customData)
	end)
end

--- Flush the event queue. Called on a timer.
local function _flushQueue()
	if #_eventQueue == 0 then return end

	local batch = _eventQueue
	_eventQueue = {}

	for _, event in ipairs(batch) do
		-- Verify player still exists
		local p = Players:GetPlayerByUserId(event.data.userId or 0)
		if p then
			_sendToRoblox(p, event.eventName, event.data)
		end
	end
end

-- ════════════════════════════════════════════════════════════
-- SESSION TRACKING
-- ════════════════════════════════════════════════════════════

--- Call when a player joins and state is loaded.
--- @param player Player
--- @param state table -- the player's loaded game state
function AnalyticsService.onPlayerJoin(player, state)
	local now = os.time()
	local lastLogin = (state.Daily and state.Daily.LastLoginTime) or 0
	local daysSince = lastLogin > 0 and math.floor((now - lastLogin) / 86400) or -1

	_sessionData[player.UserId] = {
		joinTime = now,
		actionsCount = 0,
		beliEarned = 0,
		bountyEarned = 0,
		lastHeartbeat = now,
	}

	AnalyticsService.logEvent(player, "session_start", {
		platform = "unknown", -- Roblox does not expose platform server-side reliably
		isReturning = lastLogin > 0,
		daysSinceLastLogin = daysSince,
		rebirths = (state.Stats and state.Stats.Rebirths) or 0,
		currentArc = (state.Story and state.Story.CurrentArc) or "East Blue Dawn",
		totalPlaytimeMinutes = math.floor(((state.Daily and state.Daily.PlaytimeSeconds) or 0) / 60),
	})
end

--- Call when a player leaves.
--- @param player Player
function AnalyticsService.onPlayerLeave(player)
	local sess = _sessionData[player.UserId]
	if not sess then return end

	local duration = os.time() - sess.joinTime

	AnalyticsService.logEvent(player, "session_end", {
		sessionDurationSec = duration,
		actionsPerformed = sess.actionsCount,
		beliEarned = sess.beliEarned,
		bountyEarned = sess.bountyEarned,
	})

	-- Flush immediately for leaving players (event queue may not tick again for them)
	_flushQueue()

	_sessionData[player.UserId] = nil
end

--- Increment action count for session tracking.
function AnalyticsService.trackAction(player)
	local sess = _sessionData[player.UserId]
	if sess then
		sess.actionsCount += 1
	end
end

--- Track Beli earned for session summary.
function AnalyticsService.trackBeliEarned(player, amount)
	local sess = _sessionData[player.UserId]
	if sess then
		sess.beliEarned += (amount or 0)
	end
end

--- Track Bounty earned for session summary.
function AnalyticsService.trackBountyEarned(player, amount)
	local sess = _sessionData[player.UserId]
	if sess then
		sess.bountyEarned += (amount or 0)
	end
end

-- ════════════════════════════════════════════════════════════
-- PROGRESSION EVENT HELPERS
-- ════════════════════════════════════════════════════════════

--- Log a stage clear event.
function AnalyticsService.logStageClear(player, state, arcName, stageId, isBoss, turnsUsed)
	AnalyticsService.logEvent(player, "stage_clear", {
		arcName = arcName,
		stageId = stageId,
		isBoss = isBoss,
		rebirths = (state.Stats and state.Stats.Rebirths) or 0,
		totalWins = state.TotalWins or 0,
		turnsUsed = turnsUsed or 0,
	})
end

--- Log a stage failure event.
function AnalyticsService.logStageFail(player, state, arcName, stageId, consecutiveLosses, playerHP, enemyHP, turnsUsed)
	AnalyticsService.logEvent(player, "stage_fail", {
		arcName = arcName,
		stageId = stageId,
		consecutiveLosses = consecutiveLosses or 0,
		playerHP = playerHP or 0,
		enemyHP = enemyHP or 0,
		turnsUsed = turnsUsed or 0,
	})
end

--- Log an arc clear event.
function AnalyticsService.logArcClear(player, state, arcName, bossName, nextArc)
	AnalyticsService.logEvent(player, "arc_clear", {
		arcName = arcName,
		bossName = bossName,
		nextArc = nextArc or "none",
		rebirths = (state.Stats and state.Stats.Rebirths) or 0,
	})
end

--- Log a rebirth event.
function AnalyticsService.logRebirth(player, state, rebirthNumber)
	AnalyticsService.logEvent(player, "rebirth", {
		rebirthNumber = rebirthNumber,
		totalBeli = (state.Stats and state.Stats.Beli) or 0,
		totalBounty = (state.Stats and state.Stats.Bounty) or 0,
		totalWins = state.TotalWins or 0,
	})
end

--- Log paradise rebirth.
function AnalyticsService.logParadiseRebirth(player, state)
	AnalyticsService.logEvent(player, "paradise_rebirth", {
		bounty = (state.Stats and state.Stats.Bounty) or 0,
		rebirths = (state.Stats and state.Stats.Rebirths) or 0,
	})
end

-- ════════════════════════════════════════════════════════════
-- ECONOMY EVENT HELPERS
-- ════════════════════════════════════════════════════════════

--- Log Beli earned from any source.
function AnalyticsService.logBeliEarned(player, amount, source, beliAfter, beliMult)
	AnalyticsService.trackBeliEarned(player, amount)
	AnalyticsService.logEvent(player, "beli_earned", {
		amount = amount,
		source = source,
		beliAfter = beliAfter or 0,
		beliMult = beliMult or 1,
	})
end

--- Log Beli spent on any purchase.
function AnalyticsService.logBeliSpent(player, amount, itemType, itemName, beliAfter)
	AnalyticsService.logEvent(player, "beli_spent", {
		amount = amount,
		itemType = itemType,
		itemName = itemName or "unknown",
		beliAfter = beliAfter or 0,
	})
end

--- Log a reroll used.
function AnalyticsService.logReroll(player, category, resultName, resultRarity, rerollsRemaining, pityCount, luckMult)
	AnalyticsService.logEvent(player, "reroll_used", {
		category = category,
		resultName = resultName,
		resultRarity = resultRarity,
		rerollsRemaining = rerollsRemaining or 0,
		pityCount = pityCount or 0,
		luckMult = luckMult or 1,
	})
end

--- Log a job completion.
function AnalyticsService.logJobComplete(player, jobName, beliEarned, jobsCompleted, beliMult)
	AnalyticsService.logEvent(player, "job_complete", {
		jobName = jobName,
		beliEarned = beliEarned,
		jobsCompleted = jobsCompleted or 0,
		beliMult = beliMult or 1,
	})
end

--- Log a shop purchase.
function AnalyticsService.logShopPurchase(player, itemName, price, beliAfter)
	AnalyticsService.logEvent(player, "shop_purchase", {
		itemName = itemName,
		price = price,
		beliAfter = beliAfter or 0,
	})
end

-- ════════════════════════════════════════════════════════════
-- COMBAT EVENT HELPERS
-- ════════════════════════════════════════════════════════════

--- Log combat start.
function AnalyticsService.logCombatStart(player, arcName, stageId, isRepeat, playerHP, playerATK, enemyHP, enemyATK)
	AnalyticsService.logEvent(player, "combat_start", {
		arcName = arcName,
		stageId = stageId,
		isRepeat = isRepeat,
		playerHP = playerHP or 0,
		playerATK = playerATK or 0,
		enemyHP = enemyHP or 0,
		enemyATK = enemyATK or 0,
	})
end

--- Log combat end.
function AnalyticsService.logCombatEnd(player, arcName, stageId, result, turnsUsed, playerHPRemaining, enemyHPRemaining)
	AnalyticsService.logEvent(player, "combat_end", {
		arcName = arcName,
		stageId = stageId,
		result = result,
		turnsUsed = turnsUsed or 0,
		playerHPLeft = playerHPRemaining or 0,
		enemyHPLeft = enemyHPRemaining or 0,
	})
end

-- ════════════════════════════════════════════════════════════
-- MONETIZATION EVENT HELPERS
-- ════════════════════════════════════════════════════════════

--- Log a Robux purchase (developer product).
function AnalyticsService.logRobuxPurchase(player, productName, productId, isFirstPurchase)
	AnalyticsService.logEvent(player, "robux_purchase", {
		productName = productName,
		productId = productId,
		isFirstPurchase = isFirstPurchase,
	})
end

--- Log a gamepass purchase.
function AnalyticsService.logGamepassPurchase(player, passName, passId, isFirstGamepass)
	AnalyticsService.logEvent(player, "gamepass_purchase", {
		passName = passName,
		passId = passId,
		isFirstGamepass = isFirstGamepass,
	})
end

-- ════════════════════════════════════════════════════════════
-- RETENTION EVENT HELPERS
-- ════════════════════════════════════════════════════════════

--- Log a return gift.
function AnalyticsService.logReturnGift(player, daysAbsent, giftBeli, giftRerolls, returnGiftCount)
	AnalyticsService.logEvent(player, "return_gift", {
		daysAbsent = daysAbsent,
		giftBeli = giftBeli,
		giftRerolls = giftRerolls,
		returnGiftCount = returnGiftCount or 0,
	})
end

--- Log a daily streak claim.
function AnalyticsService.logDailyStreak(player, streakDay, rewardTier)
	AnalyticsService.logEvent(player, "daily_streak", {
		streakDay = streakDay,
		rewardTier = rewardTier or 0,
	})
end

--- Log a battle pass tier-up.
function AnalyticsService.logBattlePassTier(player, tier, isPremium)
	AnalyticsService.logEvent(player, "battle_pass_tier", {
		tier = tier,
		isPremium = isPremium or false,
	})
end

-- ════════════════════════════════════════════════════════════
-- ERROR EVENT HELPERS
-- ════════════════════════════════════════════════════════════

--- Log an action error.
function AnalyticsService.logActionError(player, actionType, errorMessage)
	AnalyticsService.logEvent(player, "action_error", {
		actionType = actionType or "unknown",
		errorMsg = tostring(errorMessage):sub(1, 200), -- truncate long errors
	})
end

--- Log a DataStore error.
function AnalyticsService.logDataStoreError(player, operation, errorMessage)
	AnalyticsService.logEvent(player, "datastore_error", {
		operation = operation,
		errorMsg = tostring(errorMessage):sub(1, 200),
	})
end

--- Log a rate-limited action.
function AnalyticsService.logRateLimited(player, actionType, timeSinceLast)
	AnalyticsService.logEvent(player, "rate_limited", {
		actionType = actionType or "unknown",
		timeSinceLast = timeSinceLast or 0,
	})
end

--- Log an invalid/unknown action type.
function AnalyticsService.logInvalidAction(player, actionType)
	AnalyticsService.logEvent(player, "invalid_action", {
		actionType = tostring(actionType),
	})
end

-- ════════════════════════════════════════════════════════════
-- DUNGEON EVENT HELPER
-- ════════════════════════════════════════════════════════════

--- Log a dungeon run ending.
function AnalyticsService.logDungeonRunEnd(player, state, floorsCleared, deepestFloor, result)
	AnalyticsService.logEvent(player, "dungeon_run_end", {
		floorsCleared = floorsCleared or 0,
		deepestFloor = deepestFloor or 0,
		result = result or "unknown",
		rebirths = (state.Stats and state.Stats.Rebirths) or 0,
	})
end

-- ════════════════════════════════════════════════════════════
-- HEARTBEAT LOOP (session heartbeats + batch flush)
-- ════════════════════════════════════════════════════════════
local _flushTimer = 0

RunService.Heartbeat:Connect(function(dt)
	-- Batch flush timer
	_flushTimer += dt
	if _flushTimer >= BATCH_FLUSH_INTERVAL then
		_flushTimer = 0
		_flushQueue()
	end

	-- Session heartbeats (every 5 minutes per player)
	local now = os.time()
	for userId, sess in pairs(_sessionData) do
		if now - sess.lastHeartbeat >= HEARTBEAT_INTERVAL then
			sess.lastHeartbeat = now
			local p = Players:GetPlayerByUserId(userId)
			if p then
				AnalyticsService.logEvent(p, "session_heartbeat", {
					minutesThisSession = math.floor((now - sess.joinTime) / 60),
				})
			end
		end
	end
end)

return AnalyticsService