-- TickLoop.lua (ModuleScript — StarterPlayerScripts/Client)
-- Heartbeat/RunService loop extracted from UIBuilder.lua lines 10910-10991.
-- Drives local XP/timer visuals every frame.
-- Also calls live updater functions from LiveUpdaters module (lines 7640-7730).

local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent:WaitForChild("Navigation"))
local LiveUpdaters = require(script.Parent:WaitForChild("LiveUpdaters"))
local LeaderboardView = require(script.Parent:WaitForChild("LeaderboardView"))
local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
local SFX = require(script.Parent:WaitForChild("SFX"))

local THEME = Theme.THEME
local fmt = Utils.fmt

local TickLoop = {}

function TickLoop.init(ctx)
	local State = ctx.State
	local UIState = ctx.UIState
	local refs = ctx.refs
	local _live = ctx._live
	local _connect = ctx._connect
	local CURRENT_PAGE = ctx.getCurrentPage
	local PAGE_FUNS = refs.PAGE_FUNS

	-- RE_Action reference (set by StateWatcher)
	local RE_Action = refs._RE_Action

	-- ── AFK AUTO-REJOIN ───────────────────────────────────────
	-- Track last input to detect idle. At 18 min idle, request server
	-- rejoin before Roblox's hard 20-min kick.
	local AFK_THRESHOLD = 1080  -- 18 minutes in seconds
	_live._lastInputTime = os.clock()
	_live._afkRejoinFired = false

	local function resetIdleTimer()
		_live._lastInputTime = os.clock()
	end
	UserInputService.InputBegan:Connect(resetIdleTimer)
	UserInputService.InputChanged:Connect(resetIdleTimer)
	UserInputService.TouchTap:Connect(resetIdleTimer)

	-- ── TICK LOOP ─────────────────────────────────────────────
	-- Drives local XP / timer visuals every frame.
	-- Every 5s, syncs to server (server is authoritative).
	local lastTick  = os.clock()
	local syncAccum = 0
	local uiAccum   = 0
	local fastAccum = 0

	_connect(RunService.Heartbeat, function()
		local now = os.clock()
		local dt  = math.min(now - lastTick, 0.5)
		lastTick  = now

		-- Task 1: Lerp Beli counter every frame for smooth count-up (delta-time aware)
		Navigation.tickBeli(refs, dt)

		-- Local training XP tick (visual — server confirms every 5s)
		local _tr = State.Training
		if _tr and (_tr.XPPerSecond or 0) > 0 then
			_tr.PhysicalXP = (_tr.PhysicalXP or 0) + _tr.XPPerSecond * dt
			if _tr.PhysicalXP >= (_tr.PhysicalXPToNext or 20000) then
				_tr.PhysicalXP    -= _tr.PhysicalXPToNext
				_tr.PhysicalLevel  = (_tr.PhysicalLevel or 1) + 1
				_tr.PhysicalXPToNext = math.floor(20000 * (_tr.PhysicalLevel ^ 1.75))
				SFX.play("Critical")
				if refs.MakeToast then
					refs.MakeToast("Physical Level " .. _tr.PhysicalLevel .. "!", THEME.BLUE, 2.5)
				end
			end
		end

		-- Haki XP client-side prediction (smooth bar/label updates between 5s server syncs)
		local _hakiSt = State.Haki or {}
		local _hakiType = _hakiSt.TrainingType
		if _hakiType and _hakiType ~= "Physical" and _hakiType ~= "" then
			local _hxpKey = _hakiType .. "XP"
			local _hnextKey = _hakiType .. "XPToNext"
			local _hlvlKey = _hakiType
			local _hMult = (State.Training and State.Training._HakiXPMult) or 1
			local _hRate = 1000 * _hMult
			if _hRate > 0 and _hakiSt[_hxpKey] ~= nil then
				_hakiSt[_hxpKey] = (_hakiSt[_hxpKey] or 0) + _hRate * dt
				local _hNext = _hakiSt[_hnextKey] or 20000
				if _hakiSt[_hxpKey] >= _hNext then
					_hakiSt[_hxpKey] = _hakiSt[_hxpKey] - _hNext
					_hakiSt[_hlvlKey] = (_hakiSt[_hlvlKey] or 0) + 1
					_hakiSt[_hnextKey] = math.floor(20000 * ((_hakiSt[_hlvlKey] or 1) ^ 1.75))
					SFX.play("Critical")
					if refs.MakeToast then
						refs.MakeToast(_hakiType .. " Haki Level " .. (_hakiSt[_hlvlKey] or 1) .. "!", THEME.AMBER, 2.5)
					end
				end
			end
		end

		-- Bloodline timer countdown (compute from reference — no drift)
		State.Timers = State.Timers or {}
		if _live._bloodlineSyncRemaining and _live._bloodlineSyncClock then
			local blElapsed = os.clock() - _live._bloodlineSyncClock
			State.Timers.BloodlineRemaining = math.max(0, _live._bloodlineSyncRemaining - blElapsed)
			if State.Timers.BloodlineRemaining <= 0 then
				local resetTime = (State.Gamepasses and State.Gamepasses.FastBloodlineTimer) and 900 or 1800
				_live._bloodlineSyncRemaining = resetTime
				_live._bloodlineSyncClock = os.clock()
				State.Timers.BloodlineRemaining = resetTime
				State.Rerolls = State.Rerolls or {}
				State.Rerolls.Bloodline = (State.Rerolls.Bloodline or 0) + 1
				if refs.MakeToast then
					refs.MakeToast("Free Bloodline Reroll ready!", THEME.GOLD, 3)
				end
			end
		elseif (State.Timers.BloodlineRemaining or 0) > 0 then
			-- Fallback before first server sync: initialize reference from state
			_live._bloodlineSyncRemaining = State.Timers.BloodlineRemaining
			_live._bloodlineSyncClock = os.clock()
		end

		-- Sync training + bloodline timer to server every 5s (always, so server updates XPPerSecond)
		syncAccum += dt
		if syncAccum >= 5 then
			-- Skip sync during dungeon combat to avoid rate-limit collision with
			-- dungeon actions (auto-advance, skill fire, next floor) in ActionRouter
			local _inDungeonCombat = State.Combat and State.Combat.IsDungeon
			if RE_Action and not _inDungeonCombat then
				local elapsed = syncAccum
				syncAccum = 0
				RE_Action:FireServer({Type = "TrainingSync", DeltaTime = elapsed})
			else
				syncAccum = 0
			end
			-- AFK auto-rejoin: if idle for 18 min, request server teleport before Roblox's 20-min kick
			if not _live._afkRejoinFired and (os.clock() - (_live._lastInputTime or 0)) >= AFK_THRESHOLD then
				_live._afkRejoinFired = true
				if RE_Action then
					RE_Action:FireServer({Type = "AFKRejoin"})
				end
			end
		end

		-- Smooth bar updates every 0.1s (jobs countdown, fishing bar)
		fastAccum += dt
		if fastAccum >= 0.1 then
			fastAccum = 0
			if CURRENT_PAGE() == "Jobs"    then LiveUpdaters.updateJobLive(State, _live, refs)  end
			if CURRENT_PAGE() == "Fishing" then LiveUpdaters.updateFishLive(State, _live) end
			if CURRENT_PAGE() == "Train" then
				LiveUpdaters.updateTrainLive(State, _live)
				LiveUpdaters.updateTrainLabels(State, _live)
			end
		end
		-- Update live elements and active page every 0.5s
		uiAccum += dt
		if uiAccum >= 0.5 then
			uiAccum = 0
			-- Always update header (Beli/Bounty display)
			Navigation.refreshHeader(State, refs, UIState)
			-- Crew page: update mission timer text in-place (no full rebuild)
			if CURRENT_PAGE() == "Crew" then
				LiveUpdaters.updateCrewTimers(State, _live)
			end
			if CURRENT_PAGE() == "Leaderboard" then
				LeaderboardView.updateLive(State, _live, refs)
			end
			-- Daily page: update countdown timer text in-place (no full rebuild)
			if CURRENT_PAGE() == "Daily" then
				LiveUpdaters.updateDailyTimers(State, _live)
			end
		end
	end)
end

return TickLoop