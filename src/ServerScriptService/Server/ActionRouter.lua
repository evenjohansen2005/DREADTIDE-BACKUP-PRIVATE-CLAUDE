-- ActionRouter.lua
-- Dispatch-table replacement for the giant if-elseif chain.
-- Each action module registers its handlers; ActionRouter.handle
-- looks up the handler, runs it, then post-processes (achievements, state push).

local ActionRouter = {}

local handlers = {}

local _actionCooldowns = {}  -- [userId] = last action tick
local ACTION_MIN_INTERVAL = 0.15  -- 150ms minimum between actions

local ACTION_COOLDOWNS = {
	Reroll = 1.0,
	BuyUpgrade = 0.5,
	RefreshShop = 30.0,
	DeployCrewMission = 2.0,
	CollectCrewMission = 1.0,
	BuyShopItem = 0.5,
	ClaimEventReward = 1.0,
}
local _perActionCooldowns = {}  -- [userId] = {[actionType] = lastTick}

function ActionRouter.registerHandler(actionType, handler)
	handlers[actionType] = handler
end

-- Every function on an action module becomes a client-callable action. Keep internal helpers local.
function ActionRouter.registerAll(actionModule)
	for actionType, handler in pairs(actionModule) do
		if type(handler) == "function" then
			handlers[actionType] = handler
		end
	end
end

function ActionRouter.cleanupPlayer(player)
	_actionCooldowns[player.UserId] = nil
	_perActionCooldowns[player.UserId] = nil
end

function ActionRouter.handle(player, action, services)
	-- Rate limit: ignore if player fired another action too recently
	local _uid = player.UserId
	local _now = tick()
	local _lastT = _actionCooldowns[_uid] or 0
	if (_now - _lastT) < ACTION_MIN_INTERVAL then
		-- Fire current state so client's actionPending gets cleared
		local _rlState = services.DataService.getState(player.UserId)
		if _rlState then
			services.RE_StateUpdate:FireClient(player, _rlState)
		end
		return
	end
	_actionCooldowns[_uid] = _now

	local t = action and action.Type
	if not t or type(t) ~= "string" then return end

	local actionCD = ACTION_COOLDOWNS[t]
	if actionCD then
		_perActionCooldowns[_uid] = _perActionCooldowns[_uid] or {}
		local lastAction = _perActionCooldowns[_uid][t] or 0
		if (_now - lastAction) < actionCD then
			local _rlState2 = services.DataService.getState(_uid)
			if _rlState2 then services.RE_StateUpdate:FireClient(player, _rlState2) end
			return
		end
		_perActionCooldowns[_uid][t] = _now
	end

	local handler = handlers[t]
	if not handler then
		warn("[ActionRouter] Unknown action type: " .. tostring(t))
		return
	end

	local state = services.DataService.getState(player.UserId)
	if not state then return end

	local ok, err = pcall(function()
		handler(state, action, player, services)
	end)

	if not ok then
		warn("[ActionRouter] Error in " .. t .. ": " .. tostring(err))
		-- Tell the client what went wrong (visible RED toast)
		pcall(function()
			services.RE_Toast:FireClient(player, {Text = "Server error: " .. tostring(err):sub(1, 80), Color = "RED"})
		end)
		-- Fire current state so client's actionPending gets cleared even on error
		services.RE_StateUpdate:FireClient(player, state)
		return
	end

	-- Some handlers do their own state update and return early via a flag
	-- (e.g., TakeTurn, DungeonTakeTurn, FleeCombat, etc.)
	-- Those handlers set state._handledUpdate = true to skip the default push.
	if state._handledUpdate then
		state._handledUpdate = nil
		return
	end

	-- Post-action: check achievements, push state
	-- Wrap in pcall so achievement errors don't block the critical state push
	local _achOk, _achErr = pcall(function()
		services.AchievementChecker.check(state, player, services.PrototypeData, services.RE_Toast)
	end)
	if not _achOk then
		warn("[ActionRouter] Achievement check error: " .. tostring(_achErr))
	end

	-- Always push updated state to client after any action
	services.DataService.setState(player.UserId, state)
	services.RE_StateUpdate:FireClient(player, state)
end

return ActionRouter