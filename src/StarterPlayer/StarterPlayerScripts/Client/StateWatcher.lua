-- StateWatcher.lua (ModuleScript -- StarterPlayerScripts/Client)
-- Server networking handlers extracted from UIBuilder.lua lines 9665-10908.
-- RE_StateUpdate, RE_Toast, RE_CombatLog, RE_ArcCleared, RE_HakiUnlock,
-- RE_LeaderboardData, plus initial LoadData call.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local MarketplaceService = game:GetService("MarketplaceService")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))
local Animations = require(script.Parent:WaitForChild("Animations"))
local BuildReveal = require(script.Parent:WaitForChild("BuildReveal"))
local RollReveal = require(script.Parent:WaitForChild("RollReveal"))
local RebirthCinematic = require(script.Parent:WaitForChild("RebirthCinematic"))
local Navigation = require(script.Parent:WaitForChild("Navigation"))
local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
local PageTips = require(script.Parent:WaitForChild("PageTips"))
local IntroSplash = require(script.Parent:WaitForChild("IntroSplash"))
local GameHelpers = require(script.Parent:WaitForChild("GameHelpers"))

local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint
local fmt = Utils.fmt
local create = Utils.create
local makeFrame = UIComponents.makeFrame
local makeLabel = UIComponents.makeLabel
local IS_PHONE = GameConstants.IS_PHONE
local rSize = GameConstants.rSize
local makeButton = UIComponents.makeButton
local makeCard = UIComponents.makeCard
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local addDropShadow = UIComponents.addDropShadow

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local StateWatcher = {}

function StateWatcher.init(ctx)
	local State = ctx.State
	local UIState = ctx.UIState
	local refs = ctx.refs
	local _live = ctx._live
	local _connect = ctx._connect
	local CURRENT_PAGE = ctx.getCurrentPage
	local PAGE_FUNS = refs.PAGE_FUNS

	local Remotes = ReplicatedStorage:WaitForChild("Remotes", 30)
	if not Remotes then
		warn("[PirateOdyssey] Remotes folder not found --- UI cannot initialize.")
		return
	end

	local RF_LoadData    = Remotes:WaitForChild("LoadData", 15)
	local RE_Action      = Remotes:WaitForChild("Action", 15)
	local RE_StateUpdate = Remotes:WaitForChild("StateUpdate", 15)
	local RE_Toast       = Remotes:WaitForChild("Toast", 15)
	local RE_CombatLog   = Remotes:WaitForChild("CombatLog", 15)
	if not RF_LoadData or not RE_Action or not RE_StateUpdate then
		warn("[PirateOdyssey] Critical Remotes missing --- UI cannot initialize.")
		return
	end

	-- Guard: skip state updates until initial LoadData completes
	local _stateLoaded = false

	-- Debounce for non-combat page refresh (prevents rapid rebuilds)
	local _lastRefreshTime = 0
	local _lastStateSig = ""
	local _lastForceRefresh = 0
	local _FORCE_REFRESH_INTERVAL = 300.0 -- seconds: safety-net forced rebuild (signature handles real changes)

	-- Lightweight state signature: captures frequently-changing fields across all pages.
	-- If none of these change, the page rebuild is skipped (prevents outline flicker,
	-- TextBox focus loss, scrollbar reset, and upgrade purchase glitches).
	local function _quickStateSig(St)
		local s = St.Stats or {}
		local c = St.Combat or {}
		local cs = c.Session or {}
		local t = St.Training or {}
		local h = St.Haki or {}
		local eq = St.Equipment and St.Equipment.Equipped or {}
		local f = St.Flags or {}
		local story = St.Story or {}
		local prog = St.Progression or {}
		local upgSum = 0
		for _, v in pairs(St.Upgrades or {}) do
			if type(v) == "number" then upgSum = upgSum + v end
		end
		-- Combat cooldown sum: ensures page rebuilds after skip turn / skill use
		local cdSum = 0
		local cds = cs.Cooldowns or {}
		for _, v in pairs(cds) do if type(v) == "number" then cdSum = cdSum + v end end
		-- BP claim sum: ensures page rebuilds after claiming BP tiers
		local bpClaimSum = 0
		if St.BattlePassClaimed then for _, v in pairs(St.BattlePassClaimed) do bpClaimSum = bpClaimSum + (type(v) == "number" and v or 1) end end
		local crew = St.Crew or {}
		local crewEq = crew.Equipped or {}
		return table.concat({
			s.Beli or 0, s.Level or 0, s.Bounty or 0, s.XP or 0,
			s.Damage or 0, s.MaxHP or 0, s.Rebirths or 0,
			c.Active and 1 or 0, cs.PlayerHP or 0, cs.EnemyHP or 0,
			cs.Round or 0, cs.Status or "",
			t.XP or 0, t.PhysicalLevel or 0,
			h.TrainingType or "", h.ArmamentXP or 0, h.ObservationXP or 0,
			h.ArmamentLevel or 0, h.ObservationLevel or 0,
			eq.Hat or "", eq.Armor or "", eq.Boots or "", eq.Accessory or "",
			f.UnlockTier or 0,
			story.CurrentArc or "", story.CurrentStage or 0,
			prog.DailyStreak or 0, St.BattlePassXP or 0, St.BattlePassTier or 0,
			bpClaimSum,
			upgSum,
			St.Jobs and St.Jobs.Active or "",
			St.Fishing and St.Fishing.Active and "1" or "0",
			tostring(St.Skills and St.Skills.Equipped),
			St.Dungeon and St.Dungeon.ActiveRun and St.Dungeon.ActiveRun.Floor or 0,
			St.Dungeon and St.Dungeon.ActiveRun and St.Dungeon.ActiveRun.DungeonId or "",
			cdSum, #(cs.Log or {}),
			crewEq[1] or crewEq["1"] or "", crewEq[2] or crewEq["2"] or "",
			crewEq[3] or crewEq["3"] or "", crewEq[4] or crewEq["4"] or "",
			crew.UnlockedSlots or 0, crew.HasRobuxFourthSlot and 1 or 0,
		}, "|")
	end

	local TOAST_COLORS = {
		RED    = THEME.RED,    GREEN = THEME.GREEN, GOLD  = THEME.GOLD,
		BLUE   = THEME.BLUE,   TEAL  = THEME.TEAL,  PURPLE= THEME.PURPLE,
		AMBER  = THEME.AMBER,  PINK  = THEME.PINK,  MUTED = THEME.MUTED,
		MYTHICAL  = THEME.RARITY.Mythical,
		LEGENDARY = THEME.RARITY.Legendary,
	}

	-- Fire an action to the server
	refs.FireAction = function(actionTable)
		if _live.actionPending then return end  -- block spam until server responds
		_live.actionPending = true
		task.delay(5, function()
			if _live.actionPending then
				_live.actionPending = false
			end
		end)
		RE_Action:FireServer(actionTable)
	end
	-- Fire leaderboard request directly (bypasses actionPending gate --- read-only, no state change)
	refs.FireLeaderboardRequest = function()
		RE_Action:FireServer({Type = "RequestLeaderboard"})
	end

	-- Expose RE_Action for TickLoop sync
	refs._RE_Action = RE_Action

	-- Server pushes a state update (after any action) --- only refresh the visible page
	_connect(RE_StateUpdate.OnClientEvent, function(newState)
		_live.actionPending = false  -- server responded; unblock actions
		if not _stateLoaded then return end  -- skip until LoadData completes
		-- Pre-update captures (for detecting state transitions)
		local _prevPhysLvl = State.Training and State.Training.PhysicalLevel or 0
		local _prevStatDmg  = State.Stats and State.Stats.Damage or 0
		local _prevStatHP   = State.Stats and State.Stats.MaxHP  or 0
		local _prevBeli     = State.Stats and State.Stats.Beli or 0
		local _prevBounty   = State.Stats and State.Stats.Bounty or 0
		local _prevRebirths = State.Stats and State.Stats.Rebirths or 0
		local _prevCombatStatus = State.Combat and State.Combat.Session and State.Combat.Session.Status
		-- HP bar flash: capture enemy HP before state overwrites it
		local _prevEnemyHP = State.Combat and State.Combat.Active == true
			and State.Combat.Session and State.Combat.Session.EnemyHP or nil
		local _prevCombatBoss   = State.Combat and State.Combat.Session and State.Combat.Session.IsBoss
		local _prevEnemyMaxHP   = State.Combat and State.Combat.Active == true and State.Combat.Session and State.Combat.Session.EnemyMaxHP or 0
		local _prevCombatRound  = State.Combat and State.Combat.Session and State.Combat.Session.Round
		local _prevBuildSig = State.Build and State.Build.Active and (
			(State.Build.Active.Fruit or "") .. "|" ..
			(State.Build.Active.Style or "") .. "|" ..
			(State.Build.Active.Bloodline or "")
		) or ""
		-- Pre-update capture: achievement count (for Achieve SFX)
		local _prevAchCount = 0
		if State.Achievements then
			for _ in pairs(State.Achievements) do _prevAchCount += 1 end
		end
		-- Pre-update capture: FTUE flags (for first-fight and tutorial graduation)
		local _prevFirstFightWon = State.Flags and State.Flags.FirstFightWon
		local _prevTutorialComplete = State.Flags and State.Flags.TutorialComplete
		-- Pre-update capture: bloodline timer (for detecting completion transition)
		local _prevBloodlineRemaining = State.Timers and State.Timers.BloodlineRemaining or 0
		-- Pre-update capture: training XP predictions (restored after merge to prevent bar jumps)
		local _localPhysXP = State.Training and State.Training.PhysicalXP
		local _localPhysLevel = State.Training and State.Training.PhysicalLevel
		local _localHakiXP, _localHakiLevel, _localHakiType
		if State.Haki then
			_localHakiType = State.Haki.TrainingType
			if _localHakiType and _localHakiType ~= "Physical" and _localHakiType ~= "" then
				_localHakiXP = State.Haki[_localHakiType .. "XP"]
				_localHakiLevel = State.Haki[_localHakiType]
			end
		end
		-- Pre-update capture: equipped items (bypass debounce on equip/unequip)
		local _prevEquipSig = ""
		if State.Equipment and State.Equipment.Equipped then
			local peq = State.Equipment.Equipped
			_prevEquipSig = (peq.Hat or "") .. "|" .. (peq.Armor or "") .. "|" .. (peq.Boots or "") .. "|" .. (peq.Accessory or "")
		end
		local _prevSkillsSig = tostring(State.Skills and State.Skills.Equipped)

		-- Rebirth: full state replacement (shallow merge can't reliably clear nested tables)
		-- Only trigger on actual rebirth (prev > 0 and count increased), NOT on first load
		local _newRebirths = newState.Stats and newState.Stats.Rebirths or 0
		local _isRebirth = _prevRebirths > 0 and _newRebirths > _prevRebirths
		if _isRebirth then
			for k in pairs(State) do State[k] = nil end
			for k, v in pairs(newState) do State[k] = v end
		else
			-- Deep-merge sub-tables instead of shallow replace to preserve local predictions
			for k, v in pairs(newState) do
				if type(v) == "table" and type(State[k]) == "table" then
					for sk, sv in pairs(v) do State[k][sk] = sv end
				else
					State[k] = v
				end
			end
		end
		-- Fix: pairs() skips nil values, so server clearing fields doesn't propagate.
		-- Explicitly nil out fields the server may have cleared.
		if newState.Dungeon and State.Dungeon then
			if newState.Dungeon.ActiveRun == nil then State.Dungeon.ActiveRun = nil end
		end
		-- Capture dungeon flag BEFORE combat table replacement (needed for overlay skip later)
		local _prevIsDungeon = State.Combat and State.Combat.IsDungeon
		-- Fix: When server replaces state.Combat entirely (InitFight/InitDungeonFight/Flee/Retreat),
		-- nil fields don't propagate through pairs(). Replace Combat table wholesale on transitions.
		if newState.Combat and State.Combat then
			if newState.Combat.Active == false then
				-- Combat ended (flee/retreat/loss/victory): replace entirely to clear stale Session/IsDungeon/etc.
				State.Combat = newState.Combat
			elseif newState.Combat.IsDungeon then
				-- Dungeon combat: clear stale story fight fields
				State.Combat.ArcName = newState.Combat.ArcName
				State.Combat.StageId = newState.Combat.StageId
				State.Combat.WinStreak = newState.Combat.WinStreak
				State.Combat.IsRepeat = newState.Combat.IsRepeat
				State.Combat.LastResult = newState.Combat.LastResult
				State.Combat.EnemyName = newState.Combat.EnemyName
			elseif newState.Combat.Active then
				-- Story combat: clear stale dungeon fields
				State.Combat.IsDungeon = newState.Combat.IsDungeon
				State.Combat.DungeonFloor = newState.Combat.DungeonFloor
				State.Combat.IsMilestone = newState.Combat.IsMilestone
				State.Combat.MilestoneLabel = newState.Combat.MilestoneLabel
			end
		end

		-- Fix Roblox RemoteEvent number-key -> string-key serialization for BP tables
		local function _fixNumKeys(t)
			if not t or type(t) ~= "table" then return t end
			local fixed = {}
			for k, v in pairs(t) do fixed[tonumber(k) or k] = v end
			return fixed
		end
		if State.BattlePassFreeClaimed then State.BattlePassFreeClaimed = _fixNumKeys(State.BattlePassFreeClaimed) end
		if State.BattlePassPremClaimed then State.BattlePassPremClaimed = _fixNumKeys(State.BattlePassPremClaimed) end
		if State.BattlePassClaimed then State.BattlePassClaimed = _fixNumKeys(State.BattlePassClaimed) end
		if State.Crew and State.Crew.Equipped then State.Crew.Equipped = _fixNumKeys(State.Crew.Equipped) end
		if State.Skills and State.Skills.Equipped then State.Skills.Equipped = _fixNumKeys(State.Skills.Equipped) end

		-- Bloodline timer: only re-anchor if server value differs from prediction by >2s
		if newState.Timers and newState.Timers.BloodlineRemaining then
			local currentPrediction = _live._bloodlineSyncRemaining
				and math.max(0, _live._bloodlineSyncRemaining - (os.clock() - (_live._bloodlineSyncClock or 0)))
				or nil
			if not currentPrediction or math.abs(newState.Timers.BloodlineRemaining - currentPrediction) > 2 then
				_live._bloodlineSyncClock = os.clock()
				_live._bloodlineSyncRemaining = newState.Timers.BloodlineRemaining
			end
		end

		-- Reset job bar sync timestamps only when StartTime actually changed (new job started)
		if newState.Jobs and newState.Jobs.StartTime
			and newState.Jobs.StartTime ~= (_live._lastJobStartTime or 0) then
			_live.jobbarSyncOsTime = os.time()
			_live.jobbarSyncTick = os.clock()
			_live._lastJobStartTime = newState.Jobs.StartTime
		end

		-- When a new cast is detected, hold bar at 100% briefly before resetting
		-- Fish name -> rarity for celebration hold duration
		local _CATCH_HOLD = {Common=0.7, Uncommon=0.8, Rare=1.0, Epic=1.2, Legendary=1.4, Mythical=1.8}
		local _FISH_RARITY_SW = {
			["Old Boot"] = "Common", ["Small Fish"] = "Uncommon",
			["Reef Fish"] = "Rare", ["Big Fish"] = "Epic",
			["Golden Fish"] = "Legendary", ["Treasure Chest"] = "Mythical",
			["Devil Fruit"] = "Mythical",
		}
		if newState.Fishing and newState.Fishing.LastCastTime
			and newState.Fishing.LastCastTime ~= (_live._lastFishCastTime or 0) then
			_live._lastFishCastTime = newState.Fishing.LastCastTime
			_live._fishCastClock = os.clock()
			local _catchName = newState.Fishing.LastCatch or ""
			local _catchRar = _FISH_RARITY_SW[_catchName] or "Common"
			_live._fishCatchShowUntil = os.clock() + (_CATCH_HOLD[_catchRar] or 1.0)
			_live._fishPrevStreak = _live._fishStreak or 0
			-- Read server-authoritative streak (set by ActionFishing)
			_live._fishStreak = newState.Fishing.Streak or 0
			_live._fishBestStreak = math.max(_live._fishBestStreak or 0, _live._fishStreak or 0)
		end

		-- Restore client-predicted bloodline timer so page refreshes see smooth value
		if _live._bloodlineSyncRemaining and _live._bloodlineSyncClock then
			State.Timers = State.Timers or {}
			State.Timers.BloodlineRemaining = math.max(0,
				_live._bloodlineSyncRemaining - (os.clock() - _live._bloodlineSyncClock))
		end

		-- Restore client-predicted training XP if level didn't change (prevents bar jumps)
		if _localPhysXP and State.Training and State.Training.PhysicalLevel == _localPhysLevel then
			State.Training.PhysicalXP = _localPhysXP
		end
		if _localHakiXP and _localHakiType and State.Haki then
			if State.Haki[_localHakiType] == _localHakiLevel then
				State.Haki[_localHakiType .. "XP"] = _localHakiXP
			end
		end

		-- Suppress all milestone notifications while intro is still showing
		local _introActive = not _live.introSeen
		-- Sync settings from server state
		if newState.Settings then
			if newState.Settings.ConfirmRebirth ~= nil then
				UIState.ConfirmRebirth = newState.Settings.ConfirmRebirth
			end
			if newState.Settings.RerollConfirmThreshold ~= nil then
				UIState.RerollConfirmThreshold = newState.Settings.RerollConfirmThreshold
			end
			if newState.Settings.SFXEnabled ~= nil then
				ctx.SFX.setEnabled(newState.Settings.SFXEnabled)
			end
		end
		-- Handle flee-combat tombstone: server sends {Active=false} to signal combat ended
		-- For dungeon fights, keep State.Combat so Fight page can show post-win/loss UI
		if newState.Combat and newState.Combat.Active == false then
			if ctx.setCombatAnimating then ctx.setCombatAnimating(false) end
			if not (State.Combat and State.Combat.IsDungeon) then
				State.Combat = nil
			end
		end
		-- After dungeon combat ends, route back to Dungeon page ONLY on retreat/loss (ActiveRun cleared)
		-- Floor wins stay on Fight page to show Next Floor / auto-advance
		if CURRENT_PAGE() == "Fight" and not (State.Combat and State.Combat.Active)
			and State.Dungeon and not State.Dungeon.ActiveRun then
			if _live._lastDungeonId then
				_live._lastDungeonId = nil -- clear so normal fights don't redirect here
				if refs.NavNavigate then refs.NavNavigate("Dungeon") end
			end
		end
		-- Physical level-up: toast notification (top-center slide-in)
		local _newPhysLvl = State.Training and State.Training.PhysicalLevel or 0
		if not _introActive and _newPhysLvl > _prevPhysLvl then
			local _newDmg = State.Stats and State.Stats.Damage or 0
			local _newHP  = State.Stats and State.Stats.MaxHP  or 0
			local _dmgDelta = _newDmg - _prevStatDmg
			local _hpDelta  = _newHP  - _prevStatHP
			-- Remove any existing level-up toast
			local _oldPR = playerGui:FindFirstChild("LevelUpToast")
			if _oldPR then _oldPR:Destroy() end
			-- Container: 420x72 (capped to screen width on phone), starts off-screen above
			local _toastW = IS_PHONE and math.min(420, math.floor(workspace.CurrentCamera.ViewportSize.X - 32)) or 420
			local _toast = Instance.new("Frame")
			_toast.Name = "LevelUpToast"
			_toast.AnchorPoint = Vector2.new(0.5, 0)
			_toast.Position = UDim2.new(0.5, 0, 0, -80)
			_toast.Size = UDim2.new(0, _toastW, 0, IS_PHONE and 56 or 72)
			_toast.BackgroundColor3 = tint(THEME.PANEL, THEME.BLUE, 0.15)
			_toast.BorderSizePixel = 0
			_toast.ZIndex = 50
			_toast.Parent = playerGui
			addCorner(_toast, 8)
			local _toastStroke = addStroke(_toast, tint(THEME.BLUE, THEME.WHITE, 0.25), 1.5)
			if _toastStroke then _toastStroke.Transparency = 0.15 end
			-- Left accent bar
			local _accentBar = Instance.new("Frame", _toast)
			_accentBar.AnchorPoint = Vector2.new(0, 0)
			_accentBar.Position = UDim2.new(0, 0, 0, 0)
			_accentBar.Size = UDim2.new(0, 4, 1, 0)
			_accentBar.BackgroundColor3 = THEME.BLUE
			_accentBar.BorderSizePixel = 0
			_accentBar.ZIndex = 51
			addCorner(_accentBar, 999)
			-- Title: "LEVEL UP"
			local _titleLbl = Instance.new("TextLabel", _toast)
			_titleLbl.Text = "LEVEL UP"
			_titleLbl.Font = FONT.DISPLAY
			_titleLbl.TextSize = 18
			_titleLbl.TextColor3 = THEME.BLUE
			_titleLbl.BackgroundTransparency = 1
			_titleLbl.Position = UDim2.new(0, 16, 0, 8)
			_titleLbl.Size = UDim2.new(0, 100, 0, 22)
			_titleLbl.TextXAlignment = Enum.TextXAlignment.Left
			_titleLbl.ZIndex = 51
			-- Level text: "Physical Lv.X"
			local _lvlLbl = Instance.new("TextLabel", _toast)
			_lvlLbl.Text = "Physical Lv." .. _newPhysLvl
			_lvlLbl.Font = FONT.HEADING
			_lvlLbl.TextSize = 14
			_lvlLbl.TextColor3 = THEME.WHITE
			_lvlLbl.BackgroundTransparency = 1
			_lvlLbl.Position = UDim2.new(0, 120, 0, 10)
			_lvlLbl.Size = UDim2.new(0, 160, 0, 18)
			_lvlLbl.TextXAlignment = Enum.TextXAlignment.Left
			_lvlLbl.ZIndex = 51
			-- Stat pills row at Y=38
			local _pillX = 16
			local _pills = {}
			if _dmgDelta > 0 then
				table.insert(_pills, {"+" .. fmt(_dmgDelta) .. " DMG", THEME.RED})
			end
			if _hpDelta > 0 then
				table.insert(_pills, {"+" .. fmt(_hpDelta) .. " HP", THEME.GREEN})
			end
			for _, _pd in ipairs(_pills) do
				local _pillFrame = Instance.new("Frame", _toast)
				_pillFrame.Position = UDim2.new(0, _pillX, 0, 38)
				_pillFrame.BackgroundColor3 = tint(THEME.PANEL, _pd[2], 0.20)
				_pillFrame.BorderSizePixel = 0
				_pillFrame.ZIndex = 51
				addCorner(_pillFrame, 4)
				local _pillLbl = Instance.new("TextLabel", _pillFrame)
				_pillLbl.Text = _pd[1]
				_pillLbl.Font = FONT.HEADING
				_pillLbl.TextSize = 14
				_pillLbl.TextColor3 = _pd[2]
				_pillLbl.BackgroundTransparency = 1
				_pillLbl.Size = UDim2.new(1, 0, 1, 0)
				_pillLbl.ZIndex = 52
				_pillLbl.TextXAlignment = Enum.TextXAlignment.Center
				-- Auto-width: measure text and add 16px horizontal padding
				local _textWidth = game:GetService("TextService"):GetTextSize(
					_pd[1], 14, FONT.HEADING, Vector2.new(300, 24)
				).X
				_pillFrame.Size = UDim2.new(0, _textWidth + 16, 0, 24)
				_pillX = _pillX + _textWidth + 16 + 6
			end
			-- SFX
			ctx.SFX.play("Critical")			-- Entrance: slide down from Y=-80 to Y=12 (0.25s Back.Out)
			TweenService:Create(_toast, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
				Position = UDim2.new(0.5, 0, 0, 12)
			}):Play()
			-- Gold particle burst on arrival (8 particles)
			task.delay(0.25, function()
				if not _toast or not _toast.Parent then return end
				for _i = 1, 8 do
					local _particle = Instance.new("Frame", _toast)
					_particle.AnchorPoint = Vector2.new(0.5, 0.5)
					local _sz = math.random(4, 8)
					_particle.Size = UDim2.new(0, _sz, 0, _sz)
					_particle.Position = UDim2.new(0.5, 0, 0.5, 0)
					_particle.BackgroundColor3 = THEME.GOLD
					_particle.BorderSizePixel = 0
					_particle.ZIndex = 53
					addCorner(_particle, 999)
					-- Random burst direction
					local _angle = math.rad(math.random(0, 360))
					local _dist = math.random(40, 80)
					local _targetX = math.cos(_angle) * _dist
					local _targetY = math.sin(_angle) * _dist
					TweenService:Create(_particle, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						Position = UDim2.new(0.5, _targetX, 0.5, _targetY),
						BackgroundTransparency = 1,
					}):Play()
					task.delay(0.5, function()
						if _particle and _particle.Parent then _particle:Destroy() end
					end)
				end
			end)
			-- Hold 2.5s, then exit: slide up from Y=12 to Y=-80 (0.2s Quad.In)
			task.delay(2.75, function()
				if not _toast or not _toast.Parent then return end
				TweenService:Create(_toast, TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
					Position = UDim2.new(0.5, 0, 0, -80)
				}):Play()
				task.delay(0.22, function()
					if _toast and _toast.Parent then _toast:Destroy() end
				end)
			end)
		end
		-- Enemy HP bar flash when player attack lands (HP decreased but not 0)
		do
			local _newEHP = State.Combat and State.Combat.Active == true
				and State.Combat.Session and State.Combat.Session.EnemyHP or nil
			if _prevEnemyHP and _newEHP and _newEHP < _prevEnemyHP
				and _live.enemyHPBarFill and _live.enemyHPBarFill.Parent then
				local _origC = _live.enemyHPBarColor or THEME.RED
				TweenService:Create(_live.enemyHPBarFill, TweenInfo.new(0.07),
					{BackgroundColor3 = Color3.fromRGB(255, 90, 90)}):Play()
				task.delay(0.08, function()
					if _live.enemyHPBarFill and _live.enemyHPBarFill.Parent then
						TweenService:Create(_live.enemyHPBarFill, TweenInfo.new(0.20),
							{BackgroundColor3 = _origC}):Play()
					end
				end)
			end
		end
		-- Boss "PHASE 2" banner when boss drops below 50% HP
		do
			local _newEHP2  = State.Combat and State.Combat.Active == true and State.Combat.Session and State.Combat.Session.EnemyHP or nil
			local _newEMax2 = (State.Combat and State.Combat.Active == true and State.Combat.Session and State.Combat.Session.EnemyMaxHP) or 1
			if not (State.Combat and State.Combat.Active) then
				_live.bossPhase2Shown = false
			elseif _prevCombatBoss and _prevEnemyHP and _newEHP2 and _prevEnemyMaxHP > 0 then
				local _prevFrac2 = _prevEnemyHP / _prevEnemyMaxHP
				local _newFrac2  = _newEHP2 / _newEMax2
				if _prevFrac2 >= 0.50 and _newFrac2 < 0.50 and not _live.bossPhase2Shown then
					_live.bossPhase2Shown = true
					Animations.showPhase2Banner()
				end
			end
		end
		-- Kill flash: bright screen burst when enemy is defeated
		local _newCombatStatus = State.Combat and State.Combat.Session and State.Combat.Session.Status
		if _newCombatStatus == "Won" and _prevCombatStatus ~= nil and _prevCombatStatus ~= "Won" then
			if ctx.setCombatAnimating then ctx.setCombatAnimating(false) end
			Animations.showKillFlash(_prevCombatBoss)
			-- Victory reward toast: show Beli and Bounty gains after kill flash
			if not _introActive and refs.MakeToast then
				local _beliGain = (State.Stats and State.Stats.Beli or 0) - _prevBeli
				local _bountyGain = (State.Stats and State.Stats.Bounty or 0) - _prevBounty
				task.delay(0.5, function()
					if _beliGain > 0 and refs.MakeToast then
						refs.MakeToast("+" .. fmt(_beliGain) .. " Beli", THEME.GOLD, 2.5)
					end
					if _bountyGain > 0 and refs.MakeToast then
						refs.MakeToast("+" .. fmt(_bountyGain) .. " Bounty", THEME.AMBER, 2.5)
					end
				end)
			end
		end
		-- Player HP bar flash when enemy attack lands
		do
			local _pHPSess = State.Combat and State.Combat.Active == true and State.Combat.Session or nil
			local _newPHP = _pHPSess and _pHPSess.PlayerHP
			if _live.lastPlayerHP ~= nil and _newPHP ~= nil and _newPHP < _live.lastPlayerHP then
				if _live.playerHPBarFill and _live.playerHPBarFill.Parent then
					local _origPC = _live.playerHPBarColor or THEME.RED
					TweenService:Create(_live.playerHPBarFill, TweenInfo.new(0.07),
						{BackgroundColor3 = Color3.fromRGB(255, 60, 60)}):Play()
					task.delay(0.08, function()
						if _live.playerHPBarFill and _live.playerHPBarFill.Parent then
							TweenService:Create(_live.playerHPBarFill, TweenInfo.new(0.25),
								{BackgroundColor3 = _origPC}):Play()
						end
					end)
				end
			end
			_live.lastPlayerHP = _newPHP
		end
		-- Screen vignette: updates HP fraction, creates/destroys frame
		do
			local _vSess = State.Combat and State.Combat.Active == true and State.Combat.Session or nil
			local _vHpFrac = _vSess and (_vSess.PlayerMaxHP or 0) > 0
				and (_vSess.PlayerHP / _vSess.PlayerMaxHP) or nil
			Animations.showScreenVignette(_vHpFrac, _live)
		end
		-- C6: Skill unlock slide-in notification

		-- (Old SkillUnlockNotif panel removed --- toast system handles skill unlock notifications)
		-- B1: Floating damage numbers --- removed from StateWatcher; PageFight handles all card-relative floaters
		-- B2: Screen shake only when a new combat round resolves (not on every state push)
		local _newCombatRound = State.Combat and State.Combat.Session and State.Combat.Session.Round
		if State.Combat and State.Combat.Active and _newCombatRound and _newCombatRound ~= _prevCombatRound then
			if ctx.setCombatAnimating then ctx.setCombatAnimating(false) end
		end
		if State.Combat and State.Combat.Active and refs.ShakeRoot and refs.ShakeRoot.Parent
			and _newCombatRound and _newCombatRound ~= _prevCombatRound then
			local _sr = refs.ShakeRoot
			-- Boss fights get a larger shake
			local _isBossFight = false
			do
				local _cs = State.Combat and State.Combat.Session
				if _cs and _cs.StageId and _cs.Arc then
					for _, _arc in ipairs(PrototypeData.StoryArcs) do
						if _arc.Arc == _cs.Arc then
							for _, _stg in ipairs(_arc.Stages) do
								if _stg.Id == _cs.StageId and _stg.IsBoss then _isBossFight = true end
							end
						end
					end
				end
			end
			local _shakeAmt = _isBossFight and 10 or 4
			local _shakeDur = _isBossFight and 0.08 or 0.06
			local _sTI = TweenInfo.new(_shakeDur, Enum.EasingStyle.Sine)
			TweenService:Create(_sr, _sTI, {Position = UDim2.new(0, _shakeAmt, 0, 0)}):Play()
			task.delay(_shakeDur, function()
				TweenService:Create(_sr, _sTI, {Position = UDim2.new(0, -_shakeAmt, 0, 0)}):Play()
			end)
			task.delay(_shakeDur * 2, function()
				TweenService:Create(_sr, _sTI, {Position = UDim2.new(0, 0, 0, 0)}):Play()
			end)
			-- Red edge vignette flash when player HP decreases
			local _gui = playerGui:FindFirstChild("PirateOdysseyUI")
			local _prevHP = _live._prevPlayerHP or (State.Stats and State.Stats.MaxHP or 100)
			local _curHP  = State.Combat and State.Combat.Session and State.Combat.Session.PlayerHP or _prevHP
			_live._prevPlayerHP = _curHP
			if _gui and _curHP < _prevHP then
				local _vig = _gui:FindFirstChild("HitVignette")
				if not _vig then
					_vig = Instance.new("Frame")
					_vig.Name = "HitVignette"
					_vig.Size = UDim2.fromScale(1, 1)
					_vig.BackgroundTransparency = 1
					_vig.ZIndex = 50
					local _vs = Instance.new("UIStroke", _vig)
					_vs.Color = Color3.fromRGB(220, 30, 30)
					_vs.Thickness = 0
					_vs.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
					_vig.Parent = _gui
				end
				local _vs2 = _vig:FindFirstChildOfClass("UIStroke")
				if _vs2 then
					TweenService:Create(_vs2, TweenInfo.new(0.10), {Thickness = _isBossFight and 28 or 18}):Play()
					task.delay(0.12, function()
						if _vs2 and _vs2.Parent then TweenService:Create(_vs2, TweenInfo.new(0.55), {Thickness = 0}):Play() end
					end)
				end
			end
		end
		-- Training level-up flash
		do
			local _prevLvl = _live._prevTrainingLevels or {}
			local _curTr   = State.Training or {}
			for _, _tc in ipairs({"Physical", "Haki", "Technique"}) do
				local _oldLv = _prevLvl[_tc] or 0
				local _newLv = (_curTr[_tc] and _curTr[_tc].Level) or 0
				if not _introActive and _newLv > _oldLv and _oldLv > 0 then
					local _isMilestone = (_newLv % 5 == 0)
					ctx.SFX.play(_isMilestone and "Critical" or "Click")
					local _gui3 = playerGui:FindFirstChild("PirateOdysseyUI")
					if _gui3 then
						task.spawn(function()
							-- Compact 60px banner slides in from top
							local _lvBanner = Instance.new("Frame", _gui3)
							_lvBanner.Size = UDim2.new(1, -40, 0, 60)
							_lvBanner.AnchorPoint = Vector2.new(0.5, 0)
							_lvBanner.Position = UDim2.new(0.5, 0, 0, -70)
							_lvBanner.BackgroundColor3 = tint(THEME.BG, THEME.BLUE, 0.22)
							_lvBanner.BackgroundTransparency = 0.05
							_lvBanner.ZIndex = 180
							addCorner(_lvBanner, 12)
							addStroke(_lvBanner, THEME.BLUE, 2)
							local _lvGrad = Instance.new("UIGradient", _lvBanner)
							_lvGrad.Color = ColorSequence.new({
								ColorSequenceKeypoint.new(0, tint(THEME.BLUE, THEME.BG, 0.40)),
								ColorSequenceKeypoint.new(1, THEME.BG),
							})
							_lvGrad.Rotation = 0
							local _lvTxt = Instance.new("TextLabel", _lvBanner)
							_lvTxt.Size = UDim2.new(1, -16, 1, 0)
							_lvTxt.Position = UDim2.new(0, 8, 0, 0)
							_lvTxt.BackgroundTransparency = 1
							_lvTxt.Text = (_isMilestone and "MILESTONE!  " or "") .. _tc:upper() .. "  LV " .. _newLv
							_lvTxt.Font = FONT.DISPLAY
							_lvTxt.TextSize = _isMilestone and 22 or 20
							_lvTxt.TextColor3 = _isMilestone and THEME.GOLD or THEME.BLUE
							_lvTxt.TextXAlignment = Enum.TextXAlignment.Center
							_lvTxt.ZIndex = 181
							-- Slide in
							TweenService:Create(_lvBanner,
								TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
								{Position = UDim2.new(0.5, 0, 0, IS_PHONE and 8 or 64)}):Play()
							-- Hold 1.2s then slide out
							task.delay(1.45, function()
								if _lvBanner and _lvBanner.Parent then
									TweenService:Create(_lvBanner,
										TweenInfo.new(0.22, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
										{Position = UDim2.new(0.5, 0, 0, -70)}):Play()
									task.delay(0.24, function()
										if _lvBanner and _lvBanner.Parent then _lvBanner:Destroy() end
									end)
								end
							end)
						end)
					end
				end
				_prevLvl[_tc] = _newLv
			end
			_live._prevTrainingLevels = _prevLvl
		end
		-- Skill unlock notification
		do
			local _prev = _live._prevBuildActive or {}
			local _cur  = State.Build and State.Build.Active or {}
			for _, _cat in ipairs({"Fruit", "Style", "Weapon"}) do
				if _cur[_cat] and _cur[_cat] ~= _prev[_cat] then
					local _skillCount = 0
					for _, _sk in ipairs(PrototypeData.Skills or {}) do
						if _sk.SourceName == _cur[_cat] then _skillCount += 1 end
					end
					if not _introActive and not _live.rollRevealActive and _skillCount > 0 and refs.MakeToast then
						refs.MakeToast(_skillCount .. " skill" .. (_skillCount > 1 and "s" or "") .. " unlocked from " .. _cur[_cat] .. "!", THEME.TEAL, 3.2)
					end
				end
			end
			_live._prevBuildActive = {Bloodline=_cur.Bloodline, Fruit=_cur.Fruit, Style=_cur.Style, Weapon=_cur.Weapon}
		end
		-- Achievement unlock ceremony
		if not _introActive and State.Achievements then
			local _newAchCount = 0
			for _ in pairs(State.Achievements) do _newAchCount += 1 end
			if _newAchCount > _prevAchCount and _prevAchCount > 0 then
				ctx.SFX.play("Fanfare")
				local _achGui = playerGui:FindFirstChild("PirateOdysseyUI")
				if _achGui then
					task.spawn(function()
						-- 50px gold banner expanding from center
						local _achBanner = Instance.new("Frame", _achGui)
						_achBanner.Size = UDim2.new(0, 0, 0, 50)
						_achBanner.AnchorPoint = Vector2.new(0.5, 0.5)
						_achBanner.Position = UDim2.new(0.5, 0, 0.18, 0)
						_achBanner.BackgroundColor3 = tint(THEME.BG, THEME.GOLD, 0.20)
						_achBanner.BackgroundTransparency = 0.05
						_achBanner.ZIndex = 180
						_achBanner.ClipsDescendants = true
						addCorner(_achBanner, 10)
						addStroke(_achBanner, THEME.GOLD, 2)
						local _achTxt = Instance.new("TextLabel", _achBanner)
						_achTxt.Size = UDim2.new(1, -16, 1, 0)
						_achTxt.Position = UDim2.new(0, 8, 0, 0)
						_achTxt.BackgroundTransparency = 1
						_achTxt.Text = "ACHIEVEMENT UNLOCKED"
						_achTxt.Font = FONT.DISPLAY
						_achTxt.TextSize = 18
						_achTxt.TextColor3 = THEME.GOLD
						_achTxt.TextXAlignment = Enum.TextXAlignment.Center
						_achTxt.ZIndex = 181
						-- Expand from center
						TweenService:Create(_achBanner,
							TweenInfo.new(0.30, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
							{Size = UDim2.new(0, 320, 0, 50)}):Play()
						-- Gold particle burst
						Animations.burstParticles(_achGui, {
							Count = 10, Origin = UDim2.new(0.5, 0, 0.18, 0),
							Color = THEME.GOLD, ColorAlt = THEME.AMBER,
							MinSize = 5, MaxSize = 12, MinDist = 40, MaxDist = 140,
							Duration = 0.8, ZIndex = 182,
						})
						-- Auto-dismiss after 2s
						task.delay(2.0, function()
							if _achBanner and _achBanner.Parent then
								TweenService:Create(_achBanner,
									TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
									{Size = UDim2.new(0, 0, 0, 50), BackgroundTransparency = 1}):Play()
								task.delay(0.27, function()
									if _achBanner and _achBanner.Parent then _achBanner:Destroy() end
								end)
							end
						end)
					end)
				end
			end
		end
		Navigation.refreshHeader(State, refs, UIState)
		-- Staged combat rendering: show enemy damage with 0.85s delay
		if State.Combat and State.Combat.Active and State.Combat.Session then
			_live._combatWasActive = true
			local fn = PAGE_FUNS[CURRENT_PAGE()]
			if fn then fn() end  -- immediate refresh (shows player action result)
			task.delay(0.85, function()
				ctx.setCombatAnimating(false)
				local fn2 = PAGE_FUNS[CURRENT_PAGE()]
				if fn2 then fn2() end  -- re-render after delay (shows enemy action)
			end)
		else
			ctx.setCombatAnimating(false)
			local _wasActive = _live._combatWasActive
			_live._combatWasActive = false
			if _wasActive and not _prevIsDungeon then
				local _lastRes = State.Combat and State.Combat.LastResult
				local _gui4 = playerGui:FindFirstChild("PirateOdysseyUI")
				local _bountyGained = math.max(0, (State.Stats and State.Stats.Bounty or 0) - (_live.lastBountyVal or 0))
				local _enemyName = (State.Combat and State.Combat.EnemyName) or "Enemy"
				local _isBoss = State.Combat and State.Combat.IsBoss
				if _gui4 and _lastRes == "Win" then
					task.spawn(function()
						-- Dark film cut slides in from left (0.15s)
						local _vov = Instance.new("Frame", _gui4)
						_vov.Name = "VictoryOverlay"
						_vov.Size = UDim2.fromScale(1, 1)
						_vov.Position = UDim2.new(-1, 0, 0, 0)
						_vov.BackgroundColor3 = Color3.fromRGB(4, 12, 6)
						_vov.BackgroundTransparency = 0
						_vov.ZIndex = 200
						TweenService:Create(_vov, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
							{Position = UDim2.new(0, 0, 0, 0)}):Play()
						task.wait(0.18)
						-- Green left-edge accent bar
						local _vBar = Instance.new("Frame", _vov)
						_vBar.Size = UDim2.new(0, 6, 1, 0)
						_vBar.BackgroundColor3 = THEME.GREEN
						_vBar.ZIndex = 201
						-- Boss header if applicable
						if _isBoss then
							local _arcHdr = Instance.new("TextLabel", _vov)
							_arcHdr.Text = "ARC COMPLETE"
							_arcHdr.Font = FONT.DISPLAY
							_arcHdr.TextSize = 16
							_arcHdr.TextColor3 = THEME.GREEN
							_arcHdr.BackgroundTransparency = 1
							_arcHdr.AnchorPoint = Vector2.new(0.5, 0)
							_arcHdr.Position = UDim2.new(0.5, 0, 0, 28)
							_arcHdr.Size = UDim2.new(0.9, 0, 0, 22)
							_arcHdr.TextXAlignment = Enum.TextXAlignment.Center
							_arcHdr.ZIndex = 201
						end
						-- "VICTORY" slides down from above
						local _vtxt = Instance.new("TextLabel", _vov)
						_vtxt.Text = "VICTORY"
						_vtxt.Font = FONT.DISPLAY
						_vtxt.TextSize = 72
						_vtxt.TextColor3 = THEME.GOLD
						_vtxt.BackgroundTransparency = 1
						_vtxt.AnchorPoint = Vector2.new(0.5, 0.5)
						_vtxt.Position = UDim2.new(0.5, 0, 0.22, -60)
						_vtxt.Size = UDim2.new(0.95, 0, 0, 80)
						_vtxt.TextXAlignment = Enum.TextXAlignment.Center
						_vtxt.TextTransparency = 1
						_vtxt.ZIndex = 202
						TweenService:Create(_vtxt, TweenInfo.new(0.30, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
							Position = UDim2.new(0.5, 0, 0.22, 0),
							TextTransparency = 0,
						}):Play()
						task.wait(0.34)
						-- Enemy name crossed out
						local _eName = Instance.new("TextLabel", _vov)
						_eName.Text = _enemyName .. "  ---  Defeated"
						_eName.Font = FONT.BODY
						_eName.TextSize = 17
						_eName.TextColor3 = THEME.SOFT
						_eName.BackgroundTransparency = 1
						_eName.AnchorPoint = Vector2.new(0.5, 0)
						_eName.Position = UDim2.new(0.5, 0, 0.33, 0)
						_eName.Size = UDim2.new(0.85, 0, 0, 24)
						_eName.TextXAlignment = Enum.TextXAlignment.Center
						_eName.TextTransparency = 0.25
						_eName.ZIndex = 201
						task.wait(0.22)
						-- Bounty count-up (1.5s animation)
						if _bountyGained >= 50 then
							local _bHdr = Instance.new("TextLabel", _vov)
							_bHdr.Text = "BOUNTY EARNED"
							_bHdr.Font = FONT.DISPLAY
							_bHdr.TextSize = 14
							_bHdr.TextColor3 = THEME.MUTED
							_bHdr.BackgroundTransparency = 1
							_bHdr.AnchorPoint = Vector2.new(0.5, 0)
							_bHdr.Position = UDim2.new(0.5, 0, 0.44, 0)
							_bHdr.Size = UDim2.new(0.7, 0, 0, 18)
							_bHdr.TextXAlignment = Enum.TextXAlignment.Center
							_bHdr.ZIndex = 201
							local _bNum = Instance.new("TextLabel", _vov)
							_bNum.Text = "+0 BOUNTY"
							_bNum.Font = FONT.DISPLAY
							_bNum.TextSize = 44
							_bNum.TextColor3 = THEME.GOLD
							_bNum.BackgroundTransparency = 1
							_bNum.AnchorPoint = Vector2.new(0.5, 0)
							_bNum.Position = UDim2.new(0.5, 0, 0.50, 0)
							_bNum.Size = UDim2.new(0.9, 0, 0, 56)
							_bNum.TextXAlignment = Enum.TextXAlignment.Center
							_bNum.ZIndex = 202
							-- Count-up over 1.5 seconds
							local _steps = 24
							for _si = 1, _steps do
								local _sCap = _si
								task.delay((_sCap / _steps) * 1.5, function()
									if _bNum and _bNum.Parent then
										_bNum.Text = "+" .. fmt(math.floor(_bountyGained * (_sCap / _steps))) .. " BOUNTY"
									end
								end)
							end
						end
						-- Two buttons appear after 3 seconds
						task.wait(3.2)
						if not (_vov and _vov.Parent) then return end
						-- Grand Line Gazette: newspaper card slides up for boss kills
						if _isBoss then
							task.spawn(function()
								task.wait(0.30)
								if not (_vov and _vov.Parent) then return end
								local _gaz = Instance.new("Frame", _gui4)
								_gaz.Name = "GrandLineGazette"
								_gaz.Size = UDim2.new(0, 310, 0, 144)
								_gaz.AnchorPoint = Vector2.new(0.5, 1)								_gaz.Position = UDim2.new(0.5, 0, 1, -8)
								_gaz.BackgroundColor3 = Color3.fromRGB(240, 228, 196)
								_gaz.BackgroundTransparency = 0
								_gaz.ZIndex = 250
								addCorner(_gaz, 8)
								addStroke(_gaz, Color3.fromRGB(80, 58, 26), 1.5)
								-- Masthead
								local _mast = Instance.new("TextLabel", _gaz)
								_mast.Text = "THE GRAND LINE GAZETTE"
								_mast.Font = FONT.DISPLAY
								_mast.TextSize = 14
								_mast.TextColor3 = Color3.fromRGB(60, 42, 20)
								_mast.BackgroundTransparency = 1
								_mast.AnchorPoint = Vector2.new(0.5, 0)
								_mast.Position = UDim2.new(0.5, 0, 0, 7)
								_mast.Size = UDim2.new(0.95, 0, 0, 14)
								_mast.TextXAlignment = Enum.TextXAlignment.Center
								_mast.ZIndex = 251
								-- Divider line
								local _gdiv = makeFrame(_gaz, Color3.fromRGB(80, 58, 26))
								_gdiv.Position = UDim2.new(0, 12, 0, 23)
								_gdiv.Size = UDim2.new(1, -24, 0, 1)
								-- Headline
								local _ghl = Instance.new("TextLabel", _gaz)
								_ghl.Text = "Local Pirate Defeats " .. _enemyName
								_ghl.Font = FONT.DISPLAY
								_ghl.TextSize = 18
								_ghl.TextColor3 = Color3.fromRGB(18, 12, 4)
								_ghl.BackgroundTransparency = 1
								_ghl.AnchorPoint = Vector2.new(0.5, 0)
								_ghl.Position = UDim2.new(0.5, 0, 0, 30)
								_ghl.Size = UDim2.new(0.92, 0, 0, 50)
								_ghl.TextWrapped = true
								_ghl.TextXAlignment = Enum.TextXAlignment.Center
								_ghl.ZIndex = 251
								-- Sub-headline
								local _gsub = Instance.new("TextLabel", _gaz)
								_gsub.Text = "World Government Growing Concerned  ---  Bounty Raised"
								_gsub.Font = FONT.BODY
								_gsub.TextSize = 14
								_gsub.TextColor3 = Color3.fromRGB(80, 58, 26)
								_gsub.BackgroundTransparency = 1
								_gsub.AnchorPoint = Vector2.new(0.5, 0)
								_gsub.Position = UDim2.new(0.5, 0, 0, 84)
								_gsub.Size = UDim2.new(0.92, 0, 0, 26)
								_gsub.TextWrapped = true
								_gsub.TextXAlignment = Enum.TextXAlignment.Center
								_gsub.ZIndex = 251
								-- BREAKING stamp
								local _gbrk = Instance.new("TextLabel", _gaz)
								_gbrk.Text = "BREAKING"
								_gbrk.Font = FONT.DISPLAY
								_gbrk.TextSize = 14
								_gbrk.TextColor3 = Color3.fromRGB(175, 35, 35)
								_gbrk.BackgroundTransparency = 1
								_gbrk.AnchorPoint = Vector2.new(0.5, 1)
								_gbrk.Position = UDim2.new(0.5, 0, 1, -9)
								_gbrk.Size = UDim2.new(0.92, 0, 0, 20)
								_gbrk.TextXAlignment = Enum.TextXAlignment.Center
								_gbrk.Rotation = -3
								_gbrk.ZIndex = 252
								Instance.new("UIStroke", _gbrk).Color = Color3.fromRGB(175, 35, 35)
								-- Slide up from bottom edge
								TweenService:Create(_gaz, TweenInfo.new(0.40, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
									{Position = UDim2.new(0.5, 0, 0.78, 0)}):Play()
								-- Dismiss on tap
								local _gTap = Instance.new("TextButton", _gaz)
								_gTap.Size = UDim2.fromScale(1, 1); _gTap.BackgroundTransparency = 1
								_gTap.Text = ""; _gTap.ZIndex = 253
								_gTap.MouseButton1Click:Connect(function()
									if _gaz and _gaz.Parent then _gaz:Destroy() end
								end)
								-- Auto-dismiss after 3.5s
								task.delay(3.5, function()
									if not (_gaz and _gaz.Parent) then return end
									TweenService:Create(_gaz, TweenInfo.new(0.28),
										{Position = UDim2.new(0.5, 0, 1, 12)}):Play()
									task.delay(0.30, function()
										if _gaz and _gaz.Parent then _gaz:Destroy() end
									end)
								end)
							end)
						end
						local _btnRow = Instance.new("Frame", _vov)
						_btnRow.Size = UDim2.new(0.80, 0, 0, 52)
						_btnRow.AnchorPoint = Vector2.new(0.5, 0)
						_btnRow.Position = UDim2.new(0.5, 0, 0.74, 0)
						_btnRow.BackgroundTransparency = 1
						_btnRow.ZIndex = 202
						create("UIListLayout", {
							FillDirection = Enum.FillDirection.Horizontal,
							HorizontalAlignment = Enum.HorizontalAlignment.Center,
							Padding = UDim.new(0, 12),
							Parent = _btnRow,
						})
						local _nextBtn = makeButton(_btnRow, "NEXT STAGE  ->", THEME.GREEN, THEME.BG)
						_nextBtn.Size = UDim2.new(0, 200, 1, 0)
						_nextBtn.TextSize = 16
						_nextBtn.Font = FONT.DISPLAY
						_nextBtn.MouseButton1Click:Connect(function()
							_vov:Destroy()
							ctx.setCurrentPage("Fight")
							if refs.RefreshCurrent then refs.RefreshCurrent(true) end
						end)
						local _retBtn = makeButton(_btnRow, "RETURN", tint(THEME.CARD_ALT, THEME.WHITE, 0.08), THEME.SOFT)
						_retBtn.Size = UDim2.new(0, 110, 1, 0)
						_retBtn.TextSize = 15
						_retBtn.MouseButton1Click:Connect(function()
							_vov:Destroy()
							ctx.setCurrentPage("Home")
							if refs.RefreshCurrent then refs.RefreshCurrent(true) end
						end)
						-- Auto-dismiss after 8 seconds if no button pressed
						task.delay(8.0, function()
							if _vov and _vov.Parent then
								TweenService:Create(_vov, TweenInfo.new(0.4), {BackgroundTransparency = 1}):Play()
								task.delay(0.42, function() if _vov and _vov.Parent then _vov:Destroy() end end)
							end
						end)
					end)
				elseif _gui4 and _lastRes == "Lose" then
					task.spawn(function()
						-- Dark frame
						local _dov = Instance.new("Frame", _gui4)
						_dov.Name = "DefeatOverlay"
						_dov.Size = UDim2.fromScale(1, 1)
						_dov.Position = UDim2.new(1, 0, 0, 0)
						_dov.BackgroundColor3 = Color3.fromRGB(16, 4, 4)
						_dov.BackgroundTransparency = 0
						_dov.ZIndex = 200
						TweenService:Create(_dov, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
							{Position = UDim2.new(0, 0, 0, 0)}):Play()
						task.wait(0.22)
						-- Red left-edge bar
						local _dBar = Instance.new("Frame", _dov)
						_dBar.Size = UDim2.new(0, 6, 1, 0)
						_dBar.BackgroundColor3 = THEME.RED
						_dBar.ZIndex = 201
						-- "FALLEN" -- not DEFEATED
						local _dtxt = Instance.new("TextLabel", _dov)
						_dtxt.Text = "FALLEN"
						_dtxt.Font = FONT.DISPLAY
						_dtxt.TextSize = 72
						_dtxt.TextColor3 = THEME.RED
						_dtxt.BackgroundTransparency = 1
						_dtxt.AnchorPoint = Vector2.new(0.5, 0.5)
						_dtxt.Position = UDim2.new(0.5, 0, 0.20, -50)
						_dtxt.Size = UDim2.new(0.95, 0, 0, 80)
						_dtxt.TextXAlignment = Enum.TextXAlignment.Center
						_dtxt.TextTransparency = 1
						_dtxt.ZIndex = 202
						TweenService:Create(_dtxt, TweenInfo.new(0.28, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
							Position = UDim2.new(0.5, 0, 0.20, 0),
							TextTransparency = 0,
						}):Play()
						task.wait(0.32)
						-- Enemy damage taken progress bar
						local _dmgPct = State.Combat and State.Combat.LastEnemyDamagePct or 0
						local _barBg = Instance.new("Frame", _dov)
						_barBg.Size = UDim2.new(0.72, 0, 0, 16)
						_barBg.AnchorPoint = Vector2.new(0.5, 0)
						_barBg.Position = UDim2.new(0.5, 0, 0.34, 0)
						_barBg.BackgroundColor3 = tint(THEME.BG, THEME.RED, 0.12)
						_barBg.ZIndex = 201
						Instance.new("UICorner", _barBg).CornerRadius = UDim.new(0, 999)
						local _barFill = Instance.new("Frame", _barBg)
						_barFill.Size = UDim2.new(0, 0, 1, 0)
						_barFill.BackgroundColor3 = THEME.RED
						_barFill.ZIndex = 202
						Instance.new("UICorner", _barFill).CornerRadius = UDim.new(0, 999)
						TweenService:Create(_barFill, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
							Size = UDim2.new(math.min(_dmgPct, 1), 0, 1, 0),
						}):Play()
						local _pctLbl = Instance.new("TextLabel", _dov)
						_pctLbl.Text = string.format("You dealt %d%% of the enemy's HP  ---  this close.", math.floor((_dmgPct or 0) * 100))
						_pctLbl.Font = FONT.BODY
						_pctLbl.TextSize = 14
						_pctLbl.TextColor3 = THEME.SOFT
						_pctLbl.BackgroundTransparency = 1
						_pctLbl.AnchorPoint = Vector2.new(0.5, 0)
						_pctLbl.Position = UDim2.new(0.5, 0, 0.40, 0)
						_pctLbl.Size = UDim2.new(0.86, 0, 0, 22)
						_pctLbl.TextXAlignment = Enum.TextXAlignment.Center
						_pctLbl.TextTransparency = 0.15
						_pctLbl.ZIndex = 201
						-- Improvement hint
						local _hintLbl = Instance.new("TextLabel", _dov)
						_hintLbl.Text = "Train harder and try again. Every loss reveals the path forward."
						_hintLbl.Font = FONT.BODY
						_hintLbl.TextSize = 15
						_hintLbl.TextColor3 = THEME.AMBER
						_hintLbl.BackgroundTransparency = 1
						_hintLbl.AnchorPoint = Vector2.new(0.5, 0)
						_hintLbl.Position = UDim2.new(0.5, 0, 0.50, 0)
						_hintLbl.Size = UDim2.new(0.82, 0, 0, 44)
						_hintLbl.TextXAlignment = Enum.TextXAlignment.Center
						_hintLbl.TextWrapped = true
						_hintLbl.ZIndex = 201
						task.wait(2.0)
						if not (_dov and _dov.Parent) then return end
						-- Buttons: REMATCH (primary) + TRAIN NOW (secondary)
						local _dBtnRow = Instance.new("Frame", _dov)
						_dBtnRow.Size = UDim2.new(0.80, 0, 0, 52)
						_dBtnRow.AnchorPoint = Vector2.new(0.5, 0)
						_dBtnRow.Position = UDim2.new(0.5, 0, 0.70, 0)
						_dBtnRow.BackgroundTransparency = 1
						_dBtnRow.ZIndex = 202
						create("UIListLayout", {
							FillDirection = Enum.FillDirection.Horizontal,
							HorizontalAlignment = Enum.HorizontalAlignment.Center,
							Padding = UDim.new(0, 12),
							Parent = _dBtnRow,
						})
						local _rematchBtn = makeButton(_dBtnRow, "REMATCH", THEME.RED, THEME.WHITE)
						_rematchBtn.Size = UDim2.new(0, 180, 1, 0)
						_rematchBtn.TextSize = 17
						_rematchBtn.Font = FONT.DISPLAY
						_rematchBtn.MouseButton1Click:Connect(function()
							_dov:Destroy()
							ctx.setCurrentPage("Fight")
							if refs.RefreshCurrent then refs.RefreshCurrent(true) end
						end)
						local _trainBtn = makeButton(_dBtnRow, "TRAIN NOW  ->", tint(THEME.CARD_ALT, THEME.BLUE, 0.22), THEME.BLUE)
						_trainBtn.Size = UDim2.new(0, 148, 1, 0)
						_trainBtn.TextSize = 15
						_trainBtn.MouseButton1Click:Connect(function()
							_dov:Destroy()
							ctx.setCurrentPage("Train")
							if refs.RefreshCurrent then refs.RefreshCurrent(true) end
						end)
						task.delay(10.0, function()
							if _dov and _dov.Parent then
								TweenService:Create(_dov, TweenInfo.new(0.4), {BackgroundTransparency = 1}):Play()
								task.delay(0.42, function() if _dov and _dov.Parent then _dov:Destroy() end end)
							end
						end)
					end)
				end
			end
			-- Detect loadout changes that need instant refresh (equip/unequip)
			local _loadoutChanged = false
			if State.Equipment and State.Equipment.Equipped then
				local neq = State.Equipment.Equipped
				local newEqSig = (neq.Hat or "") .. "|" .. (neq.Armor or "") .. "|" .. (neq.Boots or "") .. "|" .. (neq.Accessory or "")
				if newEqSig ~= _prevEquipSig then
					_loadoutChanged = true
				end
			end
			if tostring(State.Skills and State.Skills.Equipped) ~= _prevSkillsSig then
				_loadoutChanged = true
			end

			-- Debounce non-combat page refresh to avoid rapid rebuilds
			-- Guard 1: Never rebuild while a TextBox is focused (protects promo code typing, etc.)
			-- Guard 2: Skip rebuild if State hasn't meaningfully changed (prevents outline flicker,
			--          scrollbar reset, upgrade purchase glitch from redundant clearChildren calls)
			-- Guard 3: Force rebuild every 300s as safety-net for unlisted state fields
			-- Guard 4: Bypass debounce when loadout changed (equip/unequip needs instant feedback)
			local _focusedTB = UserInputService:GetFocusedTextBox()
			if _focusedTB then
				-- Skip page rebuild entirely while typing --- only header updates
			elseif _wasActive then
				-- Combat just ended --- always rebuild immediately
				_lastStateSig = ""
				_lastRefreshTime = os.clock()
				_lastForceRefresh = os.clock()
				if not _live.pendingRollAnim and not _live.rollRevealActive then
					local fn = PAGE_FUNS[CURRENT_PAGE()]
					if fn then fn() end
				end
			elseif _loadoutChanged or os.clock() - _lastRefreshTime >= 0.3 then
				local newSig = _quickStateSig(State)
				local forceRefresh = os.clock() - _lastForceRefresh >= _FORCE_REFRESH_INTERVAL
				if newSig ~= _lastStateSig or forceRefresh then
					_lastStateSig = newSig
					_lastRefreshTime = os.clock()
					if forceRefresh then _lastForceRefresh = os.clock() end
					if not _live.pendingRollAnim and not _live.rollRevealActive then
						local fn = PAGE_FUNS[CURRENT_PAGE()]
						if fn then fn() end
					end
				end
			end
		end
		-- Tutorial: track page visits for Equipment/Loadout and Story
		local _curPage = CURRENT_PAGE()
		if _curPage == "Equipment" or _curPage == "Loadout" then
			_live.tutVisitedEquip = true
		end
		if _curPage == "Story" then
			_live.tutVisitedStory = true
		end
		-- Tutorial: react immediately to flag changes (roll done, fight won, etc.)
		if _live.introSeen then
			Tutorial.refresh(State, _live, refs)
			Tutorial.refreshNavLock(State, _live, refs)
		end
		-- First-fight celebration: overlay when FirstFightWon transitions false->true
		do
			local _newFFW = State.Flags and State.Flags.FirstFightWon
			if not _introActive and _newFFW and not _prevFirstFightWon then
				ctx.SFX.play("Critical")
				local _ffGui = playerGui:FindFirstChild("PirateOdysseyUI")
				if _ffGui then
					task.spawn(function()
						local _ffOv = Instance.new("Frame", _ffGui)
						_ffOv.Size = UDim2.fromScale(1, 1)
						_ffOv.BackgroundColor3 = Color3.fromRGB(4, 12, 6)
						_ffOv.BackgroundTransparency = 1
						_ffOv.ZIndex = 190
						TweenService:Create(_ffOv, TweenInfo.new(0.25), {BackgroundTransparency = 0.15}):Play()
						task.wait(0.28)
						local _ffTitle = Instance.new("TextLabel", _ffOv)
						_ffTitle.Text = "FIRST VICTORY!"
						_ffTitle.Font = FONT.DISPLAY
						_ffTitle.TextSize = 42
						_ffTitle.TextColor3 = THEME.GOLD
						_ffTitle.BackgroundTransparency = 1
						_ffTitle.AnchorPoint = Vector2.new(0.5, 0.5)
						_ffTitle.Position = UDim2.new(0.5, 0, 0.38, 0)
						_ffTitle.Size = UDim2.new(0.95, 0, 0, 56)
						_ffTitle.TextXAlignment = Enum.TextXAlignment.Center
						_ffTitle.TextTransparency = 1
						_ffTitle.ZIndex = 191
						TweenService:Create(_ffTitle,
							TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
							{TextTransparency = 0}):Play()
						local _ffSub = Instance.new("TextLabel", _ffOv)
						_ffSub.Text = "Your journey across the seas has begun."
						_ffSub.Font = FONT.BODY
						_ffSub.TextSize = 16
						_ffSub.TextColor3 = THEME.SOFT
						_ffSub.BackgroundTransparency = 1
						_ffSub.AnchorPoint = Vector2.new(0.5, 0.5)
						_ffSub.Position = UDim2.new(0.5, 0, 0.50, 0)
						_ffSub.Size = UDim2.new(0.8, 0, 0, 24)
						_ffSub.TextXAlignment = Enum.TextXAlignment.Center
						_ffSub.TextTransparency = 1
						_ffSub.ZIndex = 191
						TweenService:Create(_ffSub, TweenInfo.new(0.30), {TextTransparency = 0.15}):Play()
						-- Gold particle burst
						Animations.burstParticles(_ffOv, {
							Count = 16, Origin = UDim2.new(0.5, 0, 0.42, 0),
							Color = THEME.GOLD, ColorAlt = THEME.AMBER,
							MinSize = 5, MaxSize = 14, MinDist = 60, MaxDist = 200,
							Duration = 0.9, ZIndex = 192,
						})
						-- Auto-dismiss after 3s
						task.delay(3.0, function()
							if _ffOv and _ffOv.Parent then
								TweenService:Create(_ffOv, TweenInfo.new(0.35), {BackgroundTransparency = 1}):Play()
								TweenService:Create(_ffTitle, TweenInfo.new(0.30), {TextTransparency = 1}):Play()
								TweenService:Create(_ffSub, TweenInfo.new(0.30), {TextTransparency = 1}):Play()
								task.delay(0.37, function()
									if _ffOv and _ffOv.Parent then _ffOv:Destroy() end
								end)
							end
						end)
					end)
				end
			end
		end
		-- Tutorial graduation overlay: when TutorialComplete transitions false->true
		local function _fireGraduationOverlay()
			PageTips.markTutorialPagesSeen(_live)
			PageTips.destroy()
			ctx.SFX.play("Fanfare")
			local _tgGui = playerGui:FindFirstChild("PirateOdysseyUI")
			if not _tgGui then return end
			task.spawn(function()
				local _tgOv = Instance.new("Frame", _tgGui)
				_tgOv.Size = UDim2.fromScale(1, 1)
				_tgOv.BackgroundColor3 = THEME.BG
				_tgOv.BackgroundTransparency = 1
				_tgOv.ZIndex = 190
				local _tgBtn = Instance.new("TextButton", _tgOv)
				_tgBtn.Size = UDim2.fromScale(1, 1)
				_tgBtn.BackgroundTransparency = 1
				_tgBtn.Text = ""
				_tgBtn.ZIndex = 199
				_tgBtn.MouseButton1Click:Connect(function()
					if _tgOv and _tgOv.Parent then _tgOv:Destroy() end
				end)
				TweenService:Create(_tgOv, TweenInfo.new(0.30), {BackgroundTransparency = 0.12}):Play()
				task.wait(0.32)
				local _tgTitle = Instance.new("TextLabel", _tgOv)
				_tgTitle.Text = "TUTORIAL COMPLETE"
				_tgTitle.Font = FONT.DISPLAY
				_tgTitle.TextSize = rSize(36, 28)
				_tgTitle.TextColor3 = THEME.GOLD
				_tgTitle.BackgroundTransparency = 1
				_tgTitle.AnchorPoint = Vector2.new(0.5, 0)
				_tgTitle.Position = UDim2.new(0.5, 0, 0.24, 0)
				_tgTitle.Size = UDim2.new(0.9, 0, 0, 44)
				_tgTitle.TextXAlignment = Enum.TextXAlignment.Center
				_tgTitle.TextTransparency = 1
				_tgTitle.ZIndex = 191
				TweenService:Create(_tgTitle,
					TweenInfo.new(0.30, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{TextTransparency = 0}):Play()
				task.wait(0.20)
				local _tgSub = Instance.new("TextLabel", _tgOv)
				_tgSub.Text = "Captain " .. player.Name .. ", the seas are yours!"
				_tgSub.Font = FONT.BODY
				_tgSub.TextSize = rSize(20, 16)
				_tgSub.TextColor3 = THEME.SOFT
				_tgSub.BackgroundTransparency = 1
				_tgSub.AnchorPoint = Vector2.new(0.5, 0)
				_tgSub.Position = UDim2.new(0.5, 0, 0.32, 0)
				_tgSub.Size = UDim2.new(0.85, 0, 0, 28)
				_tgSub.TextXAlignment = Enum.TextXAlignment.Center
				_tgSub.TextTransparency = 1
				_tgSub.ZIndex = 191
				TweenService:Create(_tgSub, TweenInfo.new(0.22), {TextTransparency = 0.10}):Play()
				local _rewards = {
					{"+150,000 Beli", THEME.GOLD},
					{"+5 Bloodline Rerolls", THEME.PURPLE},
					{"+5 Fruit Rerolls", THEME.GREEN},
					{"+5 Style Rerolls", THEME.TEAL},
					{"+5 Weapon Rerolls", THEME.RED},
				}
				for _ri, _rw in ipairs(_rewards) do
					task.delay(0.15 * _ri, function()
						if not (_tgOv and _tgOv.Parent) then return end
						local _rwLbl = Instance.new("TextLabel", _tgOv)
						_rwLbl.Text = _rw[1]
						_rwLbl.Font = FONT.DISPLAY
						_rwLbl.TextSize = rSize(22, 18)
						_rwLbl.TextColor3 = _rw[2]
						_rwLbl.BackgroundTransparency = 1
						_rwLbl.AnchorPoint = Vector2.new(0.5, 0)
						_rwLbl.Position = UDim2.new(0.5, 0, 0.40 + (_ri - 1) * 0.06, 0)
						_rwLbl.Size = UDim2.new(0.8, 0, 0, 28)
						_rwLbl.TextXAlignment = Enum.TextXAlignment.Center
						_rwLbl.TextTransparency = 1
						_rwLbl.ZIndex = 191
						TweenService:Create(_rwLbl,
							TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
							{TextTransparency = 0}):Play()
					end)
				end
				task.delay(0.15 * #_rewards + 0.3, function()
					if not (_tgOv and _tgOv.Parent) then return end
					local _encLbl = Instance.new("TextLabel", _tgOv)
					_encLbl.Text = "Keep fighting, keep exploring, keep growing!"
					_encLbl.Font = FONT.HEADING
					_encLbl.TextSize = rSize(18, 15)
					_encLbl.TextColor3 = THEME.SUB
					_encLbl.BackgroundTransparency = 1
					_encLbl.AnchorPoint = Vector2.new(0.5, 0)					_encLbl.Position = UDim2.new(0.5, 0, 0.40 + #_rewards * 0.06 + 0.02, 0)
					_encLbl.Size = UDim2.new(0.85, 0, 0, 24)
					_encLbl.TextXAlignment = Enum.TextXAlignment.Center
					_encLbl.TextTransparency = 1
					_encLbl.ZIndex = 191
					TweenService:Create(_encLbl,
						TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{TextTransparency = 0}):Play()
				end)
				task.delay(6.0, function()
					if _tgOv and _tgOv.Parent then
						TweenService:Create(_tgOv, TweenInfo.new(0.40), {BackgroundTransparency = 1}):Play()
						task.delay(0.42, function()
							if _tgOv and _tgOv.Parent then _tgOv:Destroy() end
						end)
					end
				end)
			end)
		end
		do
			local _newTC = State.Flags and State.Flags.TutorialComplete
			if not _introActive and _newTC and not _prevTutorialComplete then
				if _live.rollRevealActive then
					_live.tutGradPending = true
				else
					_fireGraduationOverlay()
				end
			end
			-- Deferred graduation: fire when roll animation finishes
			if _live.tutGradPending and not _live.rollRevealActive then
				_live.tutGradPending = false
				_fireGraduationOverlay()
			end
		end
		-- Nav badges: update on every state push
		Navigation.updateNavBadges(refs, State, _live, CURRENT_PAGE())
		if Navigation.updateUnlockVisibility then Navigation.updateUnlockVisibility(refs, State) end
		-- Bounty float: "+X BOUNTY" gold label rises from header on bounty gain
		local _newBounty = State.Stats and State.Stats.Bounty or 0
		if not _introActive and _live.lastBountyVal ~= nil and _newBounty > _live.lastBountyVal and (_newBounty - _live.lastBountyVal) >= 100 then
			local _bGained = _newBounty - _live.lastBountyVal
			local _bGui = playerGui:FindFirstChild("PirateOdysseyUI")
			if _bGui then
				local _bFlt = Instance.new("TextLabel")
				_bFlt.Text = "+" .. fmt(_bGained) .. " BOUNTY"
				_bFlt.TextSize = 17
				_bFlt.Font = FONT.DISPLAY
				_bFlt.TextColor3 = THEME.GOLD
				_bFlt.BackgroundTransparency = 1
				_bFlt.TextStrokeTransparency = 0.25
				_bFlt.TextStrokeColor3 = Color3.fromRGB(0, 0, 0)
				_bFlt.AnchorPoint = Vector2.new(0.5, 1)
				_bFlt.Position = UDim2.new(0.5, 0, 0, 58)
				_bFlt.Size = UDim2.new(0, 220, 0, 24)
				_bFlt.ZIndex = 55
				_bFlt.Parent = _bGui
				TweenService:Create(_bFlt, TweenInfo.new(1.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
					Position = UDim2.new(0.5, 0, 0, 6),
					TextTransparency = 1,
				}):Play()
				task.delay(1.6, function() if _bFlt and _bFlt.Parent then _bFlt:Destroy() end end)
			end
		end
		-- Bounty milestone: gold toast + particle burst at major thresholds
		local _bMilestones = {1000, 10000, 50000, 100000, 1000000}
		if _live.lastBountyVal ~= nil and not _introActive then
			for _, _ms in ipairs(_bMilestones) do
				if _live.lastBountyVal < _ms and _newBounty >= _ms then
					-- Bounty milestone: gold toast + particle burst
					if refs.MakeToast then
						refs.MakeToast("BOUNTY MILESTONE: " .. fmt(_ms) .. "!", "GOLD", 4.0, 500, 56)
					end
					ctx.SFX.play("Fanfare")
					local _bmGui = playerGui:FindFirstChild("PirateOdysseyUI")
					if _bmGui then
						Animations.burstParticles(_bmGui, {
							Count = 20, Origin = UDim2.new(0.5, 0, 0.3, 0),
							Color = THEME.GOLD, ColorAlt = THEME.AMBER,
							MinSize = 6, MaxSize = 18, MinDist = 80, MaxDist = 280,
							Duration = 1.2, ZIndex = 55,
						})
					end
					break
				end
			end
		end
		-- Rebirth cinematic: detect when rebirthCount increases
		do
			local _newRebirths = State.Stats and State.Stats.Rebirths or 0
			if not _introActive and _newRebirths > _prevRebirths and not (State.Combat and State.Combat.Active) then
				RebirthCinematic.show(playerGui, _newRebirths, false, nil)
			end
		end
		-- Bloodline timer completion: toast + SFX when timer transitions from >0 to 0
		do
			local _newBR = State.Timers and State.Timers.BloodlineRemaining or 0
			if not _introActive and _prevBloodlineRemaining > 0 and _newBR <= 0 and not _live._bloodlineToastFired then
				_live._bloodlineToastFired = true
				if refs.MakeToast then
					refs.MakeToast("Bloodline timer ready! Roll now for a new destiny!", THEME.PURPLE, 4.0, 500, 54)
				end
				ctx.SFX.play("Fanfare")
			elseif _newBR > 0 then
				_live._bloodlineToastFired = nil  -- reset flag when timer restarts
			end
		end
		-- G3: Jobs Beli float -- show when job auto-collects (with coin burst)
		if CURRENT_PAGE() == "Jobs" and State.Jobs and State.Jobs.Active and not (State.Combat and State.Combat.Active) then
			local _g3B = State.Stats and State.Stats.Beli or 0
			local _g3Old = _live.lastJobBeli
			_live.lastJobBeli = _g3B
			if _g3Old and _g3B > _g3Old + 49 then
				ctx.SFX.play("Click")
				local _g3G = playerGui:FindFirstChild("PirateOdysseyUI")
				if _g3G then
					-- Coin burst particles from Beli header position
					Animations.burstParticles(_g3G, {
						Count = 7, Origin = UDim2.new(0.35, 0, 0, 52),
						Color = THEME.GOLD, ColorAlt = THEME.AMBER,
						MinSize = 4, MaxSize = 10, MinDist = 30, MaxDist = 100,
						Duration = 0.55, ZIndex = 56, YBias = -0.4,
					})
					-- Float text with Back easing for bounce
					local _g3L = Instance.new("TextLabel", _g3G)
					_g3L.Text = "+" .. fmt(_g3B - _g3Old) .. " Beli"
					_g3L.TextSize = 24
					_g3L.Font = FONT.DISPLAY
					_g3L.TextColor3 = THEME.AMBER
					_g3L.BackgroundTransparency = 1
					_g3L.TextStrokeTransparency = 0.25
					_g3L.TextStrokeColor3 = Color3.fromRGB(0, 0, 0)
					_g3L.AnchorPoint = Vector2.new(0.5, 1)
					_g3L.Position = UDim2.new(0.35, 0, 0, 72)
					_g3L.Size = UDim2.new(0, 190, 0, 30)
					_g3L.ZIndex = 55
					TweenService:Create(_g3L, TweenInfo.new(1.4, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
						{Position = UDim2.new(0.35, 0, 0, 18), TextTransparency = 1}):Play()
					-- Header Beli scale pulse
					local _beliLbl = refs.HeaderValues and refs.HeaderValues.Beli
					if _beliLbl and _beliLbl.Parent then
						local _origSize = _beliLbl.TextSize
						_beliLbl.TextSize = _origSize + 4
						TweenService:Create(_beliLbl,
							TweenInfo.new(0.20, Enum.EasingStyle.Elastic, Enum.EasingDirection.Out),
							{TextSize = _origSize}):Play()
					end
					task.delay(1.5, function()
						if _g3L and _g3L.Parent then _g3L:Destroy() end
					end)
				end
			end
		elseif not (State.Jobs and State.Jobs.Active) then
			_live.lastJobBeli = nil
		end
		_live.lastBountyVal = _newBounty
	end)

	-- Server fires a toast
	_connect(RE_Toast.OnClientEvent, function(data)
		-- Roll reveal: intercept rarity-colored toasts when a reroll is pending
		if _live.pendingRollAnim then
			local _RARITY_REVEAL = {
				MUTED     = {"Common",    THEME.RARITY.Common},
				GREEN     = {"Uncommon",  THEME.RARITY.Uncommon},
				BLUE      = {"Rare",      THEME.RARITY.Rare},
				PURPLE    = {"Epic",      THEME.RARITY.Epic},
				LEGENDARY = {"Legendary", THEME.RARITY.Legendary},
				MYTHICAL  = {"Mythical",  THEME.RARITY.Mythical},
				SECRET    = {"Secret",    THEME.RARITY.Secret},
			}
			local _revData = _RARITY_REVEAL[data.Color]
			if _revData then
				local _revRarity, _revColor = _revData[1], _revData[2]
				_live.lastRollRarity = _revRarity
				local _revItem = data.Text:match("^(.-)  %(") or data.Text
				_live.pendingRollAnim = nil
				_live.rollRevealActive = true
				RollReveal.show(_revRarity, _revColor, _revItem, _live, refs, ctx.getRerollCategory(), UIState, ctx.State)
				return
			elseif data.Color == "RED" then
				_live.pendingRollAnim = nil
			end
		end
		-- Suppress ALL toasts while roll animation is active
		if _live.pendingRollAnim or _live.rollRevealActive then return end
		-- Equipment drop fly-in: amber toast that mentions a drop
		if data.Color == "AMBER" and data.Text and data.Text:find("[Dd]rop") then
			Animations.showEquipDropFlyIn(data.Text)
		end
		if refs.MakeToast then
			local toastColor = TOAST_COLORS[data.Color] or THEME.GOLD
			local toastDur, toastW, toastH
			if data.Color == "MYTHICAL" then
				toastDur, toastW, toastH = 5.5, 560, 66
				refs.MakeToast(data.Text, toastColor, toastDur, toastW, toastH)
				return
			elseif data.Color == "LEGENDARY" then
				toastDur, toastW, toastH = 4.0, 500, 58
			elseif data.Color == "PURPLE" then
				toastDur, toastW, toastH = 3.0, 460, 50
			elseif data.Color == "MUTED" then
				toastDur, toastW, toastH = 1.8, 380, 40
			else
				toastDur, toastW, toastH = 2.5, 440, 46
			end
			refs.MakeToast(data.Text, toastColor, toastDur, toastW, toastH)
		end
	end)

	-- -- Server-wide announcement banner --
	local RE_Announce = Remotes:WaitForChild("Announce", 15)
	local _announceBanner = nil
	if RE_Announce then _connect(RE_Announce.OnClientEvent, function(data)
		if not data or not data.Text then return end
		local gui = playerGui:FindFirstChild("PirateOdysseyUI")
		if not gui then return end
		-- Destroy previous banner
		if _announceBanner and _announceBanner.Parent then _announceBanner:Destroy() end
		local bannerColor = TOAST_COLORS[data.Color] or THEME.GOLD
		local banner = Instance.new("Frame")
		banner.Name = "AnnounceBanner"
		banner.Size = UDim2.new(1, 0, 0, 36)
		banner.AnchorPoint = Vector2.new(0, 0)
		banner.Position = UDim2.new(0, 0, 0, -36)
		banner.BackgroundColor3 = bannerColor:Lerp(THEME.BG, 0.25)
		banner.BackgroundTransparency = 0.05
		banner.BorderSizePixel = 0
		banner.ZIndex = 45
		banner.Parent = gui
		local bannerStroke = Instance.new("UIStroke")
		bannerStroke.Color = bannerColor
		bannerStroke.Thickness = 1
		bannerStroke.Transparency = 0.40
		bannerStroke.Parent = banner
		local bannerGrad = Instance.new("UIGradient")
		bannerGrad.Rotation = 0
		bannerGrad.Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.60),
			NumberSequenceKeypoint.new(0.15, 0),
			NumberSequenceKeypoint.new(0.85, 0),
			NumberSequenceKeypoint.new(1, 0.60),
		})
		bannerGrad.Parent = banner
		local bannerLbl = Instance.new("TextLabel")
		bannerLbl.Text = "!  " .. data.Text .. "  !"
		bannerLbl.Font = FONT.DISPLAY
		bannerLbl.TextSize = 16
		bannerLbl.TextColor3 = THEME.WHITE
		bannerLbl.TextStrokeColor3 = THEME.BG
		bannerLbl.TextStrokeTransparency = 0.40
		bannerLbl.BackgroundTransparency = 1
		bannerLbl.Size = UDim2.fromScale(1, 1)
		bannerLbl.ZIndex = 46
		bannerLbl.Parent = banner
		_announceBanner = banner
		-- Slide in below header (64px from top)
		TweenService:Create(banner, TweenInfo.new(0.30, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
			Position = UDim2.new(0, 0, 0, 62),
		}):Play()
		-- Auto-dismiss after 4s
		task.delay(4.0, function()
			if banner and banner.Parent then
				TweenService:Create(banner, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
					Position = UDim2.new(0, 0, 0, -36),
				}):Play()
				task.delay(0.30, function()
					if banner and banner.Parent then banner:Destroy() end
				end)
			end
		end)
	end) end

	-- Arc cleared cinematic frame
	local RE_ArcCleared = Remotes:WaitForChild("ArcCleared", 15)
	if RE_ArcCleared then _connect(RE_ArcCleared.OnClientEvent, function(data)
		ctx.SFX.play("Critical")
		local gui = playerGui:FindFirstChild("PirateOdysseyUI")
		if not gui then return end
		-- Screen shake for arc completion
		if refs.ShakeRoot then
			local _sTI = TweenInfo.new(0.08, Enum.EasingStyle.Sine)
			TweenService:Create(refs.ShakeRoot, _sTI, {Position = UDim2.new(0, 10, 0, -6)}):Play()
			task.delay(0.08, function()
				TweenService:Create(refs.ShakeRoot, _sTI, {Position = UDim2.new(0, -8, 0, 5)}):Play()
			end)
			task.delay(0.16, function()
				TweenService:Create(refs.ShakeRoot, _sTI, {Position = UDim2.new(0, 4, 0, -2)}):Play()
			end)
			task.delay(0.24, function()
				TweenService:Create(refs.ShakeRoot, _sTI, {Position = UDim2.new(0, 0, 0, 0)}):Play()
			end)
		end
		-- Particle burst at center
		Animations.burstParticles(gui, {
			Count = 14, Origin = UDim2.new(0.5, 0, 0.40, 0),
			Color = THEME.GOLD, ColorAlt = THEME.TEAL,
			MinSize = 6, MaxSize = 16, MinDist = 60, MaxDist = 220,
			Duration = 1.0, ZIndex = 62,
		})
		local overlay = Instance.new("Frame")
		overlay.Name = "ArcClearOverlay"
		overlay.Size = UDim2.fromScale(1, 1)
		overlay.Position = UDim2.fromScale(0, 0)
		overlay.BackgroundColor3 = Color3.fromRGB(0, 0, 0)
		overlay.BackgroundTransparency = 1
		overlay.ZIndex = 60
		overlay.Parent = gui
		-- Gold shimmer border
		local border = Instance.new("UIStroke")
		border.Color = THEME.GOLD
		border.Thickness = 3
		border.Transparency = 1
		border.Parent = overlay
		-- Confetti star particles (6 labels scattered)
		local starPositions = {{0.15,0.22},{0.82,0.18},{0.05,0.65},{0.92,0.70},{0.45,0.12},{0.60,0.85}}
		local starLabels = {}
		for _, pos in ipairs(starPositions) do
			local star = Instance.new("TextLabel")
			star.Size = UDim2.new(0, 40, 0, 40)
			star.Position = UDim2.new(pos[1], 0, pos[2], 0)
			star.BackgroundTransparency = 1
			star.TextColor3 = THEME.GOLD
			star.TextTransparency = 1
			star.Font = FONT.DISPLAY
			star.TextSize = 28
			star.Text = "*"
			star.ZIndex = 61
			star.Parent = overlay
			table.insert(starLabels, star)
		end
		-- "BOSS DEFEATED" sub-header
		local subLabel = Instance.new("TextLabel")
		subLabel.AnchorPoint = Vector2.new(0.5, 0)
		subLabel.Size = UDim2.new(0.9, 0, 0, 36)
		subLabel.Position = UDim2.new(0.5, 0, 0.28, 0)
		subLabel.BackgroundTransparency = 1
		subLabel.TextColor3 = THEME.SOFT
		subLabel.TextTransparency = 1
		subLabel.Font = FONT.BODY
		subLabel.TextSize = 20
		subLabel.Text = data.BossName and (data.BossName:upper() .. "  DEFEATED") or "BOSS DEFEATED"
		subLabel.TextXAlignment = Enum.TextXAlignment.Center
		subLabel.ZIndex = 61
		subLabel.Parent = overlay
		-- Arc cleared main title
		local arcLabel = Instance.new("TextLabel")
		arcLabel.AnchorPoint = Vector2.new(0.5, 0)
		arcLabel.Size = UDim2.new(0.9, 0, 0, 80)
		arcLabel.Position = UDim2.new(0.5, 0, 0.36, 0)
		arcLabel.BackgroundTransparency = 1
		arcLabel.TextColor3 = THEME.GOLD
		arcLabel.TextTransparency = 1
		arcLabel.Font = FONT.DISPLAY
		arcLabel.TextSize = 52
		local arcName = data.ArcName or "UNKNOWN"
		arcLabel.Text = arcName:upper() .. " CLEARED"
		arcLabel.TextXAlignment = Enum.TextXAlignment.Center
		arcLabel.ZIndex = 61
		arcLabel.Parent = overlay
		-- "NEXT DESTINATION" reveal (fades in 1.5s after arc cleared)
		local nextLabel = Instance.new("TextLabel")
		nextLabel.AnchorPoint = Vector2.new(0.5, 0)
		nextLabel.Size = UDim2.new(0.7, 0, 0, 32)
		nextLabel.Position = UDim2.new(0.5, 0, 0.60, 0)
		nextLabel.BackgroundTransparency = 1
		nextLabel.TextColor3 = THEME.TEAL
		nextLabel.TextTransparency = 1
		nextLabel.Font = FONT.DISPLAY
		nextLabel.TextSize = 22
		nextLabel.Text = data.NextArc and ("NEXT DESTINATION:  " .. data.NextArc:upper()) or "NEW WATERS AWAIT"
		nextLabel.TextXAlignment = Enum.TextXAlignment.Center
		nextLabel.ZIndex = 61
		nextLabel.Parent = overlay
		-- Reward note
		local rewardNote = Instance.new("TextLabel")
		rewardNote.AnchorPoint = Vector2.new(0.5, 0)
		rewardNote.Size = UDim2.new(0.7, 0, 0, 26)
		rewardNote.Position = UDim2.new(0.5, 0, 0.70, 0)
		rewardNote.BackgroundTransparency = 1
		rewardNote.TextColor3 = THEME.AMBER
		rewardNote.TextTransparency = 1
		rewardNote.Font = FONT.DISPLAY
		rewardNote.TextSize = 16
		rewardNote.Text = "Beli + Rerolls awarded!"
		rewardNote.TextXAlignment = Enum.TextXAlignment.Center
		rewardNote.ZIndex = 61
		rewardNote.Parent = overlay
		-- Animate in
		local tweenIn = TweenInfo.new(0.45, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
		TweenService:Create(overlay,  tweenIn, {BackgroundTransparency = 0.08}):Play()
		TweenService:Create(border,   tweenIn, {Transparency = 0.4}):Play()
		TweenService:Create(subLabel, tweenIn, {TextTransparency = 0}):Play()
		TweenService:Create(arcLabel, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {TextTransparency = 0}):Play()
		for _, star in ipairs(starLabels) do
			TweenService:Create(star, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {TextTransparency = 0}):Play()
		end
		task.delay(1.6, function()
			if not overlay.Parent then return end
			TweenService:Create(nextLabel, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {TextTransparency = 0}):Play()
			TweenService:Create(rewardNote, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {TextTransparency = 0.2}):Play()
		end)
		-- Fade out after 5s
		task.delay(5.0, function()
			if not overlay.Parent then return end
			local tweenOut = TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			TweenService:Create(overlay,   tweenOut, {BackgroundTransparency = 1}):Play()
			TweenService:Create(subLabel,  tweenOut, {TextTransparency = 1}):Play()
			TweenService:Create(nextLabel, tweenOut, {TextTransparency = 1}):Play()
			TweenService:Create(rewardNote,tweenOut, {TextTransparency = 1}):Play()
			for _, star in ipairs(starLabels) do
				TweenService:Create(star, tweenOut, {TextTransparency = 1}):Play()
			end
			local t = TweenService:Create(arcLabel, tweenOut, {TextTransparency = 1})
			t:Play()
			t.Completed:Connect(function() pcall(function() overlay:Destroy() end) end)
		end)
	end) end

	-- Haki unlock dramatic sequence
	local RE_HakiUnlock = Remotes:WaitForChild("HakiUnlock", 15)
	if RE_HakiUnlock then _connect(RE_HakiUnlock.OnClientEvent, function(data)
		local gui = playerGui:FindFirstChild("PirateOdysseyUI")
		if not gui then return end
		local hakiAccent = data.HakiType == "Armament" and Color3.fromRGB(60, 60, 70)
			or data.HakiType == "Observation" and THEME.BLUE
			or THEME.PURPLE -- Conqueror
		local hakiNames = {Armament="ARMAMENT HAKI", Observation="OBSERVATION HAKI", Conqueror="CONQUEROR'S HAKI"}
		local hakiName  = hakiNames[data.HakiType] or "HAKI"
		-- Full screen overlay
		local overlay = Instance.new("Frame")
		overlay.Name = "HakiUnlockOverlay"
		overlay.Size = UDim2.fromScale(1, 1)
		overlay.Position = UDim2.fromScale(0, 0)
		overlay.BackgroundColor3 = Color3.fromRGB(0, 0, 0)
		overlay.BackgroundTransparency = 1
		overlay.ZIndex = 70
		overlay.Parent = gui
		-- Aura border in haki colour
		local aurastroke = Instance.new("UIStroke")
		aurastroke.Color = hakiAccent
		aurastroke.Thickness = 4
		aurastroke.Transparency = 1
		aurastroke.Parent = overlay
		-- "awakening" whisper text
		local awaken = Instance.new("TextLabel")
		awaken.AnchorPoint = Vector2.new(0.5, 0.5)
		awaken.Size = UDim2.new(0.85, 0, 0, 34)
		awaken.Position = UDim2.new(0.5, 0, 0.34, 0)
		awaken.BackgroundTransparency = 1
		awaken.TextColor3 = THEME.SOFT		awaken.TextTransparency = 1
		awaken.Font = FONT.BODY
		awaken.TextSize = 20
		awaken.Text = "You feel something awakening inside you..."
		awaken.TextXAlignment = Enum.TextXAlignment.Center
		awaken.ZIndex = 71
		awaken.Parent = overlay
		-- Main Haki name -- slams in with Back easing
		local hakiLabel = Instance.new("TextLabel")
		hakiLabel.AnchorPoint = Vector2.new(0.5, 0.5)
		hakiLabel.Size = UDim2.new(0.9, 0, 0, 90)
		hakiLabel.Position = UDim2.new(0.5, 0, 0.52, 0)
		hakiLabel.BackgroundTransparency = 1
		hakiLabel.TextColor3 = THEME.AMBER
		hakiLabel.TextTransparency = 1
		hakiLabel.Font = FONT.DISPLAY
		hakiLabel.TextSize = 54
		hakiLabel.Text = hakiName .. "\nUNLOCKED!"
		hakiLabel.TextXAlignment = Enum.TextXAlignment.Center
		hakiLabel.ZIndex = 71
		hakiLabel.Parent = overlay
		-- Animate in: overlay dims, awaken whisper appears, then haki title slams
		local tweenSlow = TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
		TweenService:Create(overlay,    tweenSlow, {BackgroundTransparency = 0.18}):Play()
		TweenService:Create(aurastroke, tweenSlow, {Transparency = 0.3}):Play()
		TweenService:Create(awaken,     tweenSlow, {TextTransparency = 0}):Play()
		task.delay(0.65, function()
			if not overlay.Parent then return end
			TweenService:Create(hakiLabel, TweenInfo.new(0.42, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {TextTransparency = 0}):Play()
		end)
		-- Fade out after 3.5s
		task.delay(3.5, function()
			if not overlay.Parent then return end
			local tweenOut = TweenInfo.new(0.55, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			TweenService:Create(overlay,   tweenOut, {BackgroundTransparency = 1}):Play()
			TweenService:Create(awaken,    tweenOut, {TextTransparency = 1}):Play()
			local t = TweenService:Create(hakiLabel, tweenOut, {TextTransparency = 1})
			t:Play()
			t.Completed:Connect(function() pcall(function() overlay:Destroy() end) end)
		end)
	end) end

	-- Leaderboard data from server -- cache and refresh if on Leaderboard page
	local RE_LeaderboardData = Remotes:WaitForChild("LeaderboardData", 15)
	if RE_LeaderboardData then _connect(RE_LeaderboardData.OnClientEvent, function(data)
		_live.leaderboardData = data
		-- countdown on the local clock: (NextRefreshAt - ServerNow) needs no clock agreement; a stale/loading answer retries in 5 s
		local left = (data.NextRefreshAt or 0) - (data.ServerNow or 0)
		_live.lbExpiresClock = os.clock() + (left > 0 and left or 5)
		if CURRENT_PAGE() == "Leaderboard" then
			local fn = PAGE_FUNS["Leaderboard"]
			if fn then fn() end
		end
	end) end

	-- Server sends combat result -- populate the battle log
	_connect(RE_CombatLog.OnClientEvent, function(result)
		local scroll = refs.FightLogScroll
		local list   = refs.FightLogList
		if not scroll or not list then return end
		-- Clear old log lines
		for _, child in ipairs(scroll:GetChildren()) do
			if child:IsA("TextLabel") then child:Destroy() end
		end
		-- Write new lines with actor coloring and round dividers
		-- Log entries may be strings or tables {Round, Actor, Text} -- normalize first
		for _, entry in ipairs(result.Log) do
			local line = type(entry) == "table" and (entry.Text or "") or tostring(entry)
			local isHeader = line:find("^Round")
			local color = isHeader and THEME.GOLD
				or (line:find("Victory") and THEME.GREEN)
				or (line:find("Defeated") and THEME.RED)
				or (line:find("*CRIT") and THEME.AMBER)
				or (line:find("DODGE") and THEME.PURPLE)
				or (line:find("!") and THEME.AMBER)
				or (line:find("heals") and THEME.GREEN)
				or (line:find("Barrier absorbed") and THEME.BLUE)
				or (line:find("You:") and THEME.BLUE)
				or (line:find("Enemy") and Color3.fromRGB(220, 100, 80))
				or THEME.SOFT
			if isHeader then
				local divRow = makeFrame(scroll, tint(THEME.GOLD, THEME.BORDER, 0.55))
				divRow.Size = UDim2.new(1, 0, 0, 1)
				divRow.BackgroundTransparency = 0.45
			end
			local row = makeLabel(scroll, line, isHeader and 13 or 12, color,
				isHeader and FONT.DISPLAY or FONT.BODY,
				Enum.TextXAlignment.Left, Enum.TextYAlignment.Top, true)
			row.Size = UDim2.new(1, 0, 0, isHeader and 20 or 18)
		end
		-- Scroll to bottom
		scroll.CanvasSize = UDim2.new(0, 0, 0, list.AbsoluteContentSize.Y + 8)
		scroll.CanvasPosition = Vector2.new(0, math.max(0, scroll.CanvasSize.Y.Offset - scroll.AbsoluteSize.Y))
		-- Track last fight round count for tutorial reactive messages
		_live.lastFightRounds = result.Rounds
		-- Show result toast
		if refs.MakeToast then
			if result.Won then
				refs.MakeToast("Victory in " .. result.Rounds .. " rounds!", THEME.GREEN, 3)
			else
				refs.MakeToast("Defeated after " .. result.Rounds .. " rounds.", THEME.RED, 3)
			end
		end
	end)

	-- Show intro IMMEDIATELY (covers raw UI while data loads in parallel)
	local _dataReady = false
	local _introReady = false
	local _loadedServerState = nil
	local _loadOk, _loadErr

	IntroSplash.show(playerGui, false, function()
		_introReady = true
	end, function() return _dataReady end) -- holdUntilReady: blocks skip until data loaded

	-- Load data in parallel while intro plays
	task.spawn(function()
		_loadOk, _loadErr = pcall(function()
			_loadedServerState = RF_LoadData:InvokeServer()
		end)
		_dataReady = true
	end)

	-- Wait for data (intro covers the wait visually)
	while not _dataReady do task.wait() end

	if not _loadOk or not _loadedServerState then
		warn("[PirateOdyssey] LoadData failed: " .. tostring(_loadErr))
		if refs.MakeToast then
			refs.MakeToast("Failed to load data --- rejoining...", "RED", 5)
		end
		task.delay(3, function()
			pcall(function() game:GetService("TeleportService"):Teleport(game.PlaceId) end)
		end)
		return
	end

	-- Apply server state
	for k, v in pairs(_loadedServerState) do State[k] = v end
	local function _fixLoadKeys(t)
		if not t or type(t) ~= "table" then return t end
		local fixed = {}
		for k2, v2 in pairs(t) do fixed[tonumber(k2) or k2] = v2 end
		return fixed
	end
	if State.Crew and State.Crew.Equipped then State.Crew.Equipped = _fixLoadKeys(State.Crew.Equipped) end
	if State.Skills and State.Skills.Equipped then State.Skills.Equipped = _fixLoadKeys(State.Skills.Equipped) end
	if State.BattlePassFreeClaimed then State.BattlePassFreeClaimed = _fixLoadKeys(State.BattlePassFreeClaimed) end
	if State.BattlePassPremClaimed then State.BattlePassPremClaimed = _fixLoadKeys(State.BattlePassPremClaimed) end
	if State.BattlePassClaimed then State.BattlePassClaimed = _fixLoadKeys(State.BattlePassClaimed) end
	_stateLoaded = true
	refs.RefreshAll()
	if Navigation.updateUnlockVisibility then Navigation.updateUnlockVisibility(refs, State) end
	UIState.MusicEnabled = true
	UIComponents.refreshMusicState(refs, UIState)

	-- Wait for intro to finish (if data loaded faster than the 3s animation)
	while not _introReady do task.wait() end

	-- Post-intro: branch on new vs returning player
	local _isNewPlayer = not (_loadedServerState.Flags and _loadedServerState.Flags.IntroSeen)
	if _isNewPlayer then
		BuildReveal.show(refs, State)
		_live.introSeen = true
		task.defer(function()
			Tutorial.refresh(State, _live, refs)
			Tutorial.refreshNavLock(State, _live, refs)
			-- Show initial tutorial/info banner on Home (onNavigate is only called on manual nav)
			if refs.pageHolder then
				PageTips.onNavigate(CURRENT_PAGE(), refs.pageHolder, _live, State, Theme.PAGE_ACCENT[CURRENT_PAGE()], refs)
			end
		end)
	else
		_live.introSeen = true
		task.defer(function()
			Tutorial.refresh(State, _live, refs)
			Tutorial.refreshNavLock(State, _live, refs)
			-- Show initial tutorial/info banner on Home
			if refs.pageHolder then
				PageTips.onNavigate(CURRENT_PAGE(), refs.pageHolder, _live, State, Theme.PAGE_ACCENT[CURRENT_PAGE()], refs)
			end
		end)
		-- Daily login popup
		do
			local _daily = State.Daily or {}
			local _lastClaimTime = _daily.StreakClaimedTime or 0
			local _secSinceClaim = os.time() - _lastClaimTime
			if _secSinceClaim >= 82800 then -- 23 hours
				task.delay(3, function()
					if refs.MakeToast then
						refs.MakeToast("Daily reward ready! Visit Rewards to claim!", THEME.GOLD, 5.0, 480, 54)
					end
					ctx.SFX.play("Fanfare")
				end)
			end
		end
		-- "Welcome back" moment for offline earnings (WelcomeBack.lua, redesign board WelcomeBack.dc.html)
		if _loadedServerState._offlinePayload then
			local _op = _loadedServerState._offlinePayload
			task.delay(1.5, function()
				local _owGui = playerGui:FindFirstChild("PirateOdysseyUI")
				if not _owGui then return end
				require(script.Parent:WaitForChild("WelcomeBack")).show(_owGui, _op, _loadedServerState, ctx.SFX)
			end)
		end
	end
end

return StateWatcher
