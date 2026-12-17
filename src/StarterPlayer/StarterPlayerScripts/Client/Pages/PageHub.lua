-- PageHub.lua (ModuleScript -- StarterPlayerScripts/Client/Pages)
-- Hub page: Galaxy-themed landing with hero mission card + categorized system shortcut cards

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))
local GameHelpers = require(script.Parent.Parent:WaitForChild("GameHelpers"))
local Tutorial = require(script.Parent.Parent:WaitForChild("Tutorial"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local SFX = require(script.Parent.Parent:WaitForChild("SFX"))

local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local ICON = Theme.ICON
local SPACING = Theme.SPACING
local tint = Theme.tint
local vividTint = Theme.vividTint
local fmt = Utils.fmt
local fmtTime = Utils.fmtTime
local rarityColor = Utils.rarityColor
local create = Utils.create
local clearChildren = Utils.clearChildren
local freezeCanvas = Utils.freezeCanvas
local unfreezeCanvas = Utils.unfreezeCanvas

local makeFrame = UIComponents.makeFrame
local makeCard = UIComponents.makeCard
local makeLabel = UIComponents.makeLabel
local makeButton = UIComponents.makeButton
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local makeProgressBar = UIComponents.makeProgressBar
local makeElevatedCard = UIComponents.makeElevatedCard
local makeCompactRow = UIComponents.makeCompactRow
local makeHeroCard = UIComponents.makeHeroCard
local makeIconCircle = UIComponents.makeIconCircle

local player = Players.LocalPlayer

local makePrimaryButton = UIComponents.makePrimaryButton
local makeSectionBreak = UIComponents.makeSectionBreak
local addDropShadow = UIComponents.addDropShadow
local addCardGlow = UIComponents.addCardGlow
local applyRarityShimmer = UIComponents.applyRarityShimmer

local _lastHubSig = ""

local _Animations
pcall(function() _Animations = require(script.Parent.Parent:WaitForChild("Animations")) end)

local PageHub = {}

function PageHub.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Hub

	-- ── Signature check: skip full rebuild if nothing relevant changed ──
	-- NOTE: Volatile stats (Damage, MaxHP, TrainingLevel) are EXCLUDED from sig.
	-- They are updated in-place by LiveUpdaters.updateHubLive() every 0.5s.
	local _sigDailyClm = 0
	if State.Daily and State.Daily.TaskClaimed then
		for _ in pairs(State.Daily.TaskClaimed) do _sigDailyClm = _sigDailyClm + 1 end
	end
	local _sigBpClmSum = 0
	if State.BattlePassClaimed then
		for _, v in pairs(State.BattlePassClaimed) do _sigBpClmSum = _sigBpClmSum + (type(v) == "number" and v or 1) end
	end
	local _sigCrewMissions = 0
	if State.Crew and State.Crew.Missions then
		for _ in pairs(State.Crew.Missions) do _sigCrewMissions = _sigCrewMissions + 1 end
	end
	local _sigBeliThreshold = "low"
	if State.Stats and State.Stats.Beli then
		local _rb = State.Stats.Rebirths or 0
		local _rebCost = (PrototypeData.RebirthRules.NeedBeli or 200000000) * math.pow(2, _rb)
		if State.Stats.Beli >= _rebCost then _sigBeliThreshold = "met" end
	end
	local _sigBlReady = ((State.Timers and State.Timers.BloodlineRemaining) or 0) <= 0
	-- Daily done count: only changes when a task is actually completed (not on progress ticks)
	local _sigDailyDone = 0
	if State.Daily and State.Daily.TaskProgress then
		local _dayNum = math.floor(os.time() / 86400)
		local _tasks = PrototypeData.getDailyTasks(_dayNum)
		for _, _tt in ipairs(_tasks) do
			if (State.Daily.TaskProgress[_tt.Key] or 0) >= _tt.Need then _sigDailyDone = _sigDailyDone + 1 end
		end
	end
	local newHubSig = tostring(State.Story and State.Story.CurrentArc)
		.. "|" .. tostring(State.Story and State.Story.CurrentStage)
		.. "|" .. tostring(math.floor((State.Stats and State.Stats.Bounty or 0) / math.max(1, (PrototypeData.RebirthRules.NeedBounty or 1) * 0.1)))
		.. "|" .. _sigBeliThreshold
		.. "|" .. tostring(State.Stats and State.Stats.Rebirths)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Bloodline)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Fruit)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Style)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Weapon)
		.. "|" .. tostring(State.Flags and State.Flags.UnlockTier)
		.. "|" .. tostring(State.Flags and State.Flags.TutorialComplete)
		.. "|" .. tostring(State.Flags and State.Flags.FirstFightWon)
		.. "|" .. tostring(State.Jobs and State.Jobs.Active)
		.. "|" .. tostring(State.BattlePassTier)
		.. "|" .. tostring(State.BattlePassPremium)
		.. "|" .. tostring(_sigBlReady)
		.. "|" .. _sigDailyDone .. "|" .. _sigDailyClm
		.. "|" .. _sigBpClmSum
		.. "|" .. _sigCrewMissions
		.. "|" .. tostring(State.Daily and State.Daily.StreakClaimedTime or 0)
		.. "|" .. tostring(State.Daily and State.Daily.DayStartTime or 0)
		.. "|" .. tostring(math.floor((State.Combat and State.Combat.WinStreak or 0) / 5))
	if newHubSig == _lastHubSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastHubSig = newHubSig

	-- =========================================================================
	-- === PERSISTENT ANIMATION LAYER (survives page rebuilds) =================
	-- =========================================================================
	-- Detach animation layer before clearing so tweens keep running
	local _animLayer = page:FindFirstChild("HubAnimLayer")
	if _animLayer then _animLayer.Parent = nil end

	_live.hubScrollY = page.CanvasPosition.Y
	freezeCanvas(page)
	clearChildren(page)

	-- Re-attach or create animation layer (ONLY created once per session)
	if _animLayer then
		_animLayer.Parent = page
	else
		_animLayer = create("Frame", {
			Name = "HubAnimLayer",
			BackgroundTransparency = 1,
			Size = UDim2.fromScale(1, 1),
			ZIndex = 0,
			Parent = page,
		})

		-- Layer 1: Far gradient wash — warm gold center → cool purple edges
		local washLayer = create("Frame", {
			BackgroundColor3 = tint(THEME.BG, THEME.GOLD, 0.06),
			BackgroundTransparency = 0,
			Size = UDim2.fromScale(1, 1),
			ZIndex = -2,
			Parent = _animLayer,
		})
		create("UIGradient", {
			Rotation = 150,
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, tint(THEME.BG, THEME.GOLD, 0.12)),
				ColorSequenceKeypoint.new(0.40, tint(THEME.BG, THEME.GOLD, 0.04)),
				ColorSequenceKeypoint.new(0.70, THEME.BG),
				ColorSequenceKeypoint.new(1, tint(THEME.BG, THEME.PURPLE, 0.08)),
			}),
			Parent = washLayer,
		})

		-- Layer 2: Galaxy background image with slow zoom
		local bgImage = create("ImageLabel", {
			Image = "rbxassetid://87685950417519",
			BackgroundTransparency = 1,
			Size = UDim2.fromScale(1.1, 1.1),
			Position = UDim2.fromScale(0.5, 0.5),
			AnchorPoint = Vector2.new(0.5, 0.5),
			ScaleType = Enum.ScaleType.Crop,
			ImageTransparency = 0.22,
			ZIndex = -1,
			Parent = _animLayer,
		})
		TweenService:Create(bgImage,
			TweenInfo.new(20, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{ Size = UDim2.fromScale(1.15, 1.15) }
		):Play()

		-- Layer 3: Content zone darkening — dark at bottom so cards float
		local darkOverlay = create("Frame", {
			BackgroundColor3 = THEME.BG,
			BackgroundTransparency = 0.55,
			Size = UDim2.fromScale(1, 1),
			ZIndex = 0,
			Parent = _animLayer,
		})
		create("UIGradient", {
			Rotation = 180,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1.0),
				NumberSequenceKeypoint.new(0.35, 0.70),
				NumberSequenceKeypoint.new(0.70, 0.30),
				NumberSequenceKeypoint.new(1, 0.10),
			}),
			Parent = darkOverlay,
		})

		-- Layer 4: Twinkle stars + drifting particles
		if _Animations then
			_Animations.createTwinkleStars(_animLayer, {
				Count = IS_PHONE and 2 or 4,
				ZIndex = 1,
			})
			_Animations.createDriftingParticles(_animLayer, {
				Count = IS_PHONE and 4 or 8,
				ZIndex = 1,
			})
		end

		-- Layer 5: 4-edge vignette for depth framing
		local vigTop = create("Frame", {
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(1, 0, 0, 100),
			Position = UDim2.new(0, 0, 0, 0),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = _animLayer,
		})
		create("UIGradient", {
			Rotation = 180,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.25),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vigTop,
		})
		local vigBot = create("Frame", {
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(1, 0, 0, 80),
			Position = UDim2.new(0, 0, 1, -80),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = _animLayer,
		})
		create("UIGradient", {
			Rotation = 0,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.20),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vigBot,
		})
		local vigLeft = create("Frame", {
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(0, 50, 1, 0),
			Position = UDim2.new(0, 0, 0, 0),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = _animLayer,
		})
		create("UIGradient", {
			Rotation = 270,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.30),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vigLeft,
		})
		local vigRight = create("Frame", {
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(0, 50, 1, 0),
			Position = UDim2.new(1, -50, 0, 0),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = _animLayer,
		})
		create("UIGradient", {
			Rotation = 90,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.30),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vigRight,
		})
	end

	-- Shooting star: throttle to random 8-15s cooldown (not every rebuild)
	local now = os.clock()
	local _nextStarDelay = _live._hubNextStarDelay or (4 + math.random() * 6)
	if _Animations and (not _live._hubLastShootingStar or (now - _live._hubLastShootingStar) > _nextStarDelay) then
		_live._hubLastShootingStar = now
		_live._hubNextStarDelay = 4 + math.random() * 6
		local isLarge = math.random() < 0.20
		_Animations.createShootingStar(page, {
			Color = THEME.WHITE:Lerp(THEME.CYAN, 0.2),
			Duration = isLarge and 1.2 or 0.8,
			TailLength = isLarge and 120 or 60,
			Size = isLarge and 5 or 3,
			ZIndex = 3,
		})
	end

	-- ── Data: arc and stage ──
	State.Story = State.Story or {CurrentArc = "East Blue Dawn", CurrentStage = 1, Progress = {}}
	local currentArcData
	for _, arc in ipairs(PrototypeData.StoryArcs) do
		if arc.Arc == State.Story.CurrentArc then currentArcData = arc; break end
	end
	local stageIndex = State.Story.CurrentStage
	local stageData = currentArcData and currentArcData.Stages[stageIndex] or nil
	local targetName = stageData and stageData.Name or "Unknown Target"
	local isBoss = stageData and stageData.IsBoss
	local threatText, _ = GameHelpers.getFightThreat(stageData, State)

	local bountyGoal = PrototypeData.RebirthRules.NeedBounty
	local bountyPct = math.min((State.Stats.Bounty or 0) / bountyGoal, 1.0)
	local bountyMet = bountyPct >= 1.0

	local _dp = (State.Daily and State.Daily.TaskProgress) or {}
	local _dc = (State.Daily and State.Daily.TaskClaimed) or {}
	local _dayNum = math.floor(os.time() / 86400)
	local _tasks = PrototypeData.getDailyTasks(_dayNum)
	local _doneCt = 0
	for _, _tt in ipairs(_tasks) do
		if (_dp[_tt.Key] or 0) >= _tt.Need then _doneCt += 1 end
	end
	local _allDailyDone = _doneCt >= #_tasks
	local _dailyClaimed = false
	if State.Daily and State.Daily.StreakClaimedTime then
		local _dayStart = State.Daily.DayStartTime or 0
		_dailyClaimed = State.Daily.StreakClaimedTime >= _dayStart
	end

	local _jobName = State.Jobs and State.Jobs.Active
	local _jobRem = (State.Timers and State.Timers.JobRemaining) or 0
	local _jobReady = _jobName and (_jobRem <= 0)
	local _noJob = not _jobName

	local _blReady = ((State.Timers and State.Timers.BloodlineRemaining) or 0) <= 0

	local _fDmgOk = State.Stats.Damage >= (stageData and stageData.RecommendedDamage or 9999)
	local _fHpOk = State.Stats.MaxHP >= (stageData and stageData.RecommendedHP or 9999)
	local _fReady = _fDmgOk and _fHpOk

	local tutStep = Tutorial.getTutorialStep(State, _live)
	local tutActive = tutStep and tutStep >= 1 and tutStep <= 4
	local _tutTasks = {
		[1] = {task = "Win your first fight", nav = "Fight", btn = "FIGHT  " .. ICON.Arrow},
		[2] = {task = "Buy an Upgrade", nav = "Upgrades", btn = "UPGRADE  " .. ICON.Arrow},
		[3] = {task = "Start a Job", nav = "Jobs", btn = "START JOB  " .. ICON.Arrow},
		[4] = {task = "Roll your Bloodline", nav = "Rerolls", btn = "ROLL NOW  " .. ICON.Arrow},
	}

	-- Data: BP unclaimed tier
	local _bpUnclaimedTier = nil
	local _bpTier = State.BattlePassTier or 0
	local _bpClaimed = State.BattlePassClaimed or {}
	local _bpHasPrem = State.BattlePassPremium == true
	for _bpT = 1, _bpTier do
		local val = _bpClaimed[_bpT] or _bpClaimed[tostring(_bpT)] or 0
		if val > 3 then val = 3 end
		local freeOk = val % 2 >= 1
		local premOk = val >= 2
		if not freeOk or (_bpHasPrem and not premOk) then
			_bpUnclaimedTier = _bpT
			break
		end
	end

	-- Data: daily task claimable
	local _dailyTaskClaimable = false
	for _ti, _tt in ipairs(_tasks) do
		local _claimKey = tostring(_ti)
		if (_dp[_tt.Key] or 0) >= _tt.Need and not _dc[_claimKey] and not _dc[_ti] then
			_dailyTaskClaimable = true; break
		end
	end

	-- Data: crew mission ready
	local _crewMissionReady = false
	if State.Crew and State.Crew.Missions then
		for _, _cm in pairs(State.Crew.Missions) do
			if _cm.EndTime and os.clock() >= _cm.EndTime then
				_crewMissionReady = true; break
			end
		end
	end

	-- ── Mission priority logic (exact copy from PageHome) ──
	local missionTitle, missionBody, missionAccent, missionNav, missionBtn
	local _firstFight = not State.Flags.FirstFightWon

	if tutActive and _tutTasks[tutStep] then
		local tDef = _tutTasks[tutStep]
		missionTitle = "TUTORIAL: STEP " .. tutStep .. "/4"
		missionBody = tDef.task .. " -- Coby is guiding you through your first steps as a pirate."
		missionAccent = THEME.GOLD
		missionNav = tDef.nav
		missionBtn = tDef.btn
	elseif _firstFight then
		missionTitle = "FIGHT YOUR FIRST ENEMY"
		missionBody = "Begin your pirate journey! Head to East Blue Dawn and prove yourself in combat."
		missionAccent = THEME.GOLD
		missionNav = "Fight"
		missionBtn = "LET'S GO  " .. ICON.Arrow
	elseif _blReady then
		missionTitle = "FREE ROLL AVAILABLE"
		missionBody = "Your daily bloodline roll has regenerated. Head to Rerolls and test your luck."
		missionAccent = THEME.GOLD
		missionNav = "Rerolls"
		missionBtn = "ROLL NOW  " .. ICON.Arrow
	elseif _allDailyDone and not _dailyClaimed then
		missionTitle = "DAILY REWARD READY"
		missionBody = "All 5 daily challenges complete. Claim your rewards before the daily reset."
		missionAccent = THEME.GOLD
		missionNav = "Daily"
		missionBtn = "CLAIM REWARD  " .. ICON.Arrow
	elseif _bpUnclaimedTier then
		missionTitle = "BATTLE PASS REWARD"
		missionBody = "Tier " .. _bpUnclaimedTier .. " reward is ready to claim. Don't leave it sitting there."
		missionAccent = THEME.GOLD
		missionNav = "BattlePass"
		missionBtn = "CLAIM  " .. ICON.Arrow
	elseif _dailyTaskClaimable then
		missionTitle = "DAILY TASK COMPLETE"
		missionBody = "You've completed a daily challenge. Claim it for rerolls."
		missionAccent = THEME.GOLD
		missionNav = "Daily"
		missionBtn = "CLAIM TASK  " .. ICON.Arrow
	elseif _crewMissionReady then
		missionTitle = "CREW MISSION DONE"
		missionBody = "A crew member has returned from their mission. Collect the rewards."
		missionAccent = THEME.GOLD
		missionNav = "Crew"
		missionBtn = "COLLECT  " .. ICON.Arrow
	elseif bountyPct >= 0.90 and not bountyMet then
		missionTitle = "BOUNTY GATE NEAR"
		missionBody = "Need " .. fmt(math.max(0, bountyGoal - (State.Stats.Bounty or 0))) .. " more bounty to unlock Rebirth. Keep fighting."
		missionAccent = THEME.GOLD
		missionNav = "Fight"
		missionBtn = "PUSH THROUGH  " .. ICON.Arrow
	elseif isBoss then
		missionTitle = "BOSS FIGHT AVAILABLE"
		missionBody = "Arc boss " .. targetName .. " is unlocked -- rated " .. threatText .. ". Defeat it to advance the route."
		missionAccent = THEME.GOLD
		missionNav = "Fight"
		missionBtn = "TAKE THE BOUNTY  " .. ICON.Arrow
	elseif _noJob then
		missionTitle = "START A JOB"
		missionBody = "No job is running. Jobs earn Beli automatically while you play -- start one now."
		missionAccent = THEME.GOLD
		missionNav = "Jobs"
		missionBtn = "HIRE OUT  " .. ICON.Arrow
	elseif stageData then
		missionTitle = "ADVANCE THE ROUTE"
		missionBody = "Challenge " .. targetName .. " (" .. threatText .. ") to push your voyage forward."
		missionAccent = THEME.GOLD
		missionNav = "Fight"
		missionBtn = "FIGHT NOW  " .. ICON.Arrow
	else
		missionTitle = "KEEP GRINDING"
		missionBody = "Train your stats, fight enemies, fish for drops. Every action brings you closer to the top."
		missionAccent = THEME.GOLD
		missionNav = "Train"
		missionBtn = "TRAIN  " .. ICON.Arrow
	end

	-- ── Content frame ──
	local BODY_TOP = 8
	local contentFrame = create("Frame", {
		BackgroundTransparency = 1,
		Position = UDim2.new(0, 0, 0, BODY_TOP),
		Size = UDim2.new(1, 0, 1, -BODY_TOP),
		Parent = page,
	})
	create("UIPadding", {
		PaddingLeft = UDim.new(0, IS_PHONE and 6 or 12),
		PaddingRight = UDim.new(0, IS_PHONE and 6 or 12),
		Parent = contentFrame,
	})
	create("UIListLayout", {
		SortOrder = Enum.SortOrder.LayoutOrder,
		FillDirection = Enum.FillDirection.Vertical,
		HorizontalAlignment = Enum.HorizontalAlignment.Center,
		Padding = UDim.new(0, 8),
		Parent = contentFrame,
	})

	-- =========================================================================
	-- === B. HERO MISSION CARD (175px, LayoutOrder 1) =========================
	-- =========================================================================
	local heroCard = makeHeroCard(contentFrame, missionAccent, 8)
	heroCard.Size = UDim2.new(IS_PHONE and 1 or 0.94, 0, 0, IS_PHONE and 155 or 175)
	heroCard.LayoutOrder = 1
	heroCard.ClipsDescendants = true
	create("UIPadding", {
		PaddingTop = UDim.new(0, 14),
		PaddingBottom = UDim.new(0, 14),
		PaddingLeft = UDim.new(0, 16),
		PaddingRight = UDim.new(0, 16),
		Parent = heroCard,
	})
	-- Breathing stroke
	local _heroStroke = heroCard:FindFirstChildOfClass("UIStroke")
	if _heroStroke then
		TweenService:Create(_heroStroke,
			TweenInfo.new(2.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{ Transparency = 0.30 }
		):Play()
	end
	-- Shimmer sweep
	applyRarityShimmer(heroCard, "Legendary", missionAccent)
	-- Mission title
	local heroTitle = makeLabel(heroCard, missionTitle, 22, missionAccent, FONT.DISPLAY, Enum.TextXAlignment.Left)
	heroTitle.Position = UDim2.new(0, 0, 0, 0)
	heroTitle.Size = UDim2.new(1, 0, 0, 26)
	heroTitle.TextStrokeColor3 = THEME.BG
	heroTitle.TextStrokeTransparency = 0.15
	-- Mission body
	local heroBody = makeLabel(heroCard, missionBody, 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Left, nil, true)
	heroBody.Position = UDim2.new(0, 0, 0, 30)
	heroBody.Size = UDim2.new(1, 0, 0, 40)
	heroBody.TextStrokeColor3 = THEME.BG
	heroBody.TextStrokeTransparency = 0.40
	-- CTA button
	local heroCTA = makePrimaryButton(heroCard, missionBtn, missionAccent)
	heroCTA.Position = UDim2.new(0, 0, 0, IS_PHONE and 78 or 82)
	heroCTA.Size = UDim2.new(1, 0, 0, 42)
	heroCTA.MouseButton1Click:Connect(function()
		SFX.play("Click")
		if refs.Navigate then refs.Navigate(missionNav) end
	end)

	-- =========================================================================
	-- === C. SYSTEM CARDS SECTIONS ============================================
	-- =========================================================================

	-- Precompute live stat data for each system card
	local _tType = (State.Haki and State.Haki.TrainingType) or "Physical"
	local _tLevel = _tType == "Physical" and ((State.Training and State.Training.PhysicalLevel) or 0)
		or ((State.Haki and State.Haki[_tType]) or 0)
	local _tShort = ({Physical = "Physical", Armament = "Armament", Observation = "Observe.", Conqueror = "Conqueror"})[_tType] or "Physical"

	-- Equipment count (Hat/Armor/Boots/Accessory slots)
	local _equipCount = 0
	local _eq = State.Equipment and State.Equipment.Equipped
	if _eq then
		for _, slot in ipairs({"Hat", "Armor", "Boots", "Accessory"}) do
			if _eq[slot] and _eq[slot] ~= "" then _equipCount += 1 end
		end
	end

	-- Skills count
	local _skillCount = 0
	if State.Skills and State.Skills.Equipped then
		for i = 1, 6 do
			if State.Skills.Equipped[i] then _skillCount += 1 end
		end
	end

	-- Reroll count
	local _rerollTotal = 0
	if State.Rerolls then
		_rerollTotal = (State.Rerolls.Bloodline or 0) + (State.Rerolls.Fruit or 0) + (State.Rerolls.Style or 0) + (State.Rerolls.Weapon or 0)
	end

	-- Crew deployed count
	local _crewDeployed = 0
	if State.Crew and State.Crew.Missions then
		for _, _ in pairs(State.Crew.Missions) do _crewDeployed += 1 end
	end

	-- Dungeon highest floor
	local _dungeonHighest = 0
	local _dungeonLocked = (State.Flags and State.Flags.UnlockTier or 0) < 7
	if State.Dungeon and State.Dungeon.DeepestFloor then
		for _, floor in pairs(State.Dungeon.DeepestFloor) do
			if floor > _dungeonHighest then _dungeonHighest = floor end
		end
	end

	-- Daily tasks done
	local _dailyDoneCount = _doneCt

	-- Upgrade summary
	local _upgT1Lv, _upgT2Lv = 0, 0
	if State.Upgrades then
		if State.Upgrades["Tier1"] then
			for _, v in pairs(State.Upgrades["Tier1"]) do
				if type(v) == "number" then _upgT1Lv += v end
			end
		end
		if State.Upgrades["Tier2"] then
			for _, v in pairs(State.Upgrades["Tier2"]) do
				if type(v) == "number" then _upgT2Lv += v end
			end
		end
	end

	-- Fishing
	local _fishCaught = State.FishCaught or 0
	local _fishLocked = (State.Flags and State.Flags.UnlockTier or 0) < 3

	-- ── Card content strings ──

	-- Fight stat
	local fightStatText, fightStatColor
	if isBoss then
		fightStatText = "BOSS!"
		fightStatColor = THEME.GOLD
	elseif threatText == "Hard" or threatText == "Deadly" then
		fightStatText = threatText
		fightStatColor = THEME.RED
	else
		fightStatText = threatText or "Easy"
		fightStatColor = THEME.GREEN
	end

	-- Rerolls stat
	local rerollStatText, rerollStatColor
	if _blReady then
		rerollStatText = "Free roll!"
		rerollStatColor = THEME.GOLD
	elseif _rerollTotal > 0 then
		rerollStatText = _rerollTotal .. " rolls"
		rerollStatColor = THEME.SUB
	else
		rerollStatText = "Roll now"
		rerollStatColor = THEME.SUB
	end

	-- Upgrades: total combined level
	local upgStatText = (_upgT1Lv + _upgT2Lv) .. " levels"

	-- Train
	local trainStatText = (_tShort or "Phys") .. " Lv." .. (_tLevel or 1)

	-- Jobs
	local jobsStatText, jobsStatColor, jobsBadge
	if _noJob then
		jobsStatText = "Idle"
		jobsStatColor = THEME.SUB
		jobsBadge = false
	elseif _jobReady then
		jobsStatText = "Complete!"
		jobsStatColor = THEME.GOLD
		jobsBadge = true
	else
		jobsStatText = "Earning..."
		jobsStatColor = THEME.AMBER
		jobsBadge = false
	end

	-- Daily
	local _dailyRemaining = #_tasks - _dailyDoneCount
	local dailyStatText, dailyStatColor, dailyBadge
	if _dailyRemaining <= 0 then
		dailyStatText = "All done!"
		dailyStatColor = THEME.GOLD
		dailyBadge = true
	else
		dailyStatText = _dailyRemaining .. " left"
		dailyStatColor = THEME.GREEN
		dailyBadge = false
	end

	-- Equipment
	local equipStatText = _equipCount .. "/4 slots"

	-- Skills
	local skillsStatText = _skillCount .. "/6 skills"

	-- Dungeon
	local dungeonStatText = _dungeonLocked and "Locked" or ("Floor " .. _dungeonHighest)
	local dungeonStatColor = _dungeonLocked and THEME.MUTED or THEME.SUB

	-- Fishing
	local fishingStatText = _fishLocked and "Locked" or "Cast a line"
	local fishingStatColor = _fishLocked and THEME.MUTED or THEME.CYAN

	-- Crew
	local crewStatText, crewStatColor, crewBadge
	if _crewMissionReady then
		crewStatText = "Ready!"
		crewStatColor = THEME.GOLD
		crewBadge = true
	elseif _crewDeployed > 0 then
		crewStatText = _crewDeployed .. " out"
		crewStatColor = THEME.CYAN
		crewBadge = false
	else
		crewStatText = "Deploy crew"
		crewStatColor = THEME.SUB
		crewBadge = false
	end

	-- Battle Pass
	local bpStatText, bpStatColor, bpBadge
	bpStatText = "Tier " .. (_bpTier or 0)
	bpStatColor = THEME.GREEN
	bpBadge = _bpUnclaimedTier and true or false

	-- Rebirth
	local _rebirthCount = State.Stats.Rebirths or 0
	local _rebCostCheck = (PrototypeData.RebirthRules.NeedBeli or 200000000) * math.pow(2, _rebirthCount)
	local _canRebirth = bountyMet and (State.Stats.Beli or 0) >= _rebCostCheck
	local rebirthStatText, rebirthStatColor, rebirthBadge
	if _canRebirth then
		rebirthStatText = "READY!"
		rebirthStatColor = THEME.GOLD
		rebirthBadge = true
	else
		rebirthStatText = "\195\151" .. _rebirthCount .. " done"
		rebirthStatColor = THEME.PINK
		rebirthBadge = false
	end

	-- =========================================================================
	-- === CARD BUILDER FUNCTIONS (4 tiers) ====================================
	-- =========================================================================

	local _rainbowColors = ColorSequence.new({
		ColorSequenceKeypoint.new(0, THEME.RED),
		ColorSequenceKeypoint.new(0.14, THEME.ORANGE),
		ColorSequenceKeypoint.new(0.28, THEME.GOLD),
		ColorSequenceKeypoint.new(0.42, THEME.GREEN),
		ColorSequenceKeypoint.new(0.57, THEME.CYAN),
		ColorSequenceKeypoint.new(0.71, THEME.BLUE),
		ColorSequenceKeypoint.new(0.85, THEME.PURPLE),
		ColorSequenceKeypoint.new(1, THEME.RED),
	})

	--- Glow halo badge (Tier A/B)
	local function addGlowBadge(parent)
		-- Outer glow ring
		local glow = create("Frame", {
			BackgroundColor3 = THEME.GOLD,
			BackgroundTransparency = 0.72,
			Size = UDim2.new(0, 20, 0, 20),
			Position = UDim2.new(1, -19, 0, 1),
			Parent = parent,
		})
		addCorner(glow, 999)
		TweenService:Create(glow,
			TweenInfo.new(1.3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{ BackgroundTransparency = 0.90 }
		):Play()
		-- Inner dot
		local dot = create("Frame", {
			BackgroundColor3 = THEME.GOLD,
			Size = UDim2.new(0, 10, 0, 10),
			Position = UDim2.new(1, -14, 0, 6),
			Parent = parent,
		})
		addCorner(dot, 999)
		TweenService:Create(dot,
			TweenInfo.new(1.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{ BackgroundTransparency = 0.35 }
		):Play()
	end

	--- Simple badge (Tier C)
	local function addSimpleBadge(parent)
		local dot = create("Frame", {
			BackgroundColor3 = THEME.GOLD,
			Size = UDim2.new(0, 8, 0, 8),
			Position = UDim2.new(1, -12, 0, 8),
			Parent = parent,
		})
		addCorner(dot, 999)
		TweenService:Create(dot,
			TweenInfo.new(1.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{ BackgroundTransparency = 0.4 }
		):Play()
	end

	--- Add shimmer sweep overlay to a card
	local function addShimmer(parent, dur)
		local shim = create("Frame", {
			BackgroundColor3 = THEME.WHITE,
			BackgroundTransparency = 0.94,
			Size = UDim2.fromScale(1, 1),
			ZIndex = (parent.ZIndex or 1) + 1,
			ClipsDescendants = true,
			Parent = parent,
		})
		addCorner(shim, 8)
		local sg = create("UIGradient", {
			Rotation = 25,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.40, 1),
				NumberSequenceKeypoint.new(0.50, 0.30),
				NumberSequenceKeypoint.new(0.60, 1),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Offset = Vector2.new(-0.6, 0),
			Parent = shim,
		})
		TweenService:Create(sg,
			TweenInfo.new(dur or 3.5, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1, false),
			{ Offset = Vector2.new(1.6, 0) }
		):Play()
	end

	--- Add click overlay
	local function addClickOverlay(parent, navTarget)
		local btn = create("TextButton", {
			BackgroundTransparency = 1,
			Text = "",
			Size = UDim2.fromScale(1, 1),
			ZIndex = 5,
			Parent = parent,
		})
		btn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			if refs.Navigate then refs.Navigate(navTarget) end
		end)
	end

	--- Hover scale effect
	local function addHoverScale(parent)
		local hs = Instance.new("UIScale")
		hs.Parent = parent
		parent.MouseEnter:Connect(function()
			TweenService:Create(hs, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Scale = 1.02 }):Play()
		end)
		parent.MouseLeave:Connect(function()
			TweenService:Create(hs, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Scale = 1.0 }):Play()
		end)
	end

	--- TIER A: Featured elevated cards (Fight, Rerolls) — 80px, drop shadow, glow
	local function makeTierACard(parent, name, statText, statColor, navTarget, accent, order, hasBadge)
		local card = makeElevatedCard(parent, accent, 8)
		card.Size = IS_PHONE and UDim2.new(1, 0, 0, 80) or UDim2.new(0.5, -4, 0, 80)
		card.LayoutOrder = order
		card.ClipsDescendants = true
		-- Breathing stroke
		local _s = card:FindFirstChildOfClass("UIStroke")
		if _s then
			TweenService:Create(_s,
				TweenInfo.new(2.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{ Transparency = 0.30 }
			):Play()
		end
		-- Name — centered, larger, accent-colored
		local nameLabel = makeLabel(card, name, 18, accent, FONT.HEADING, Enum.TextXAlignment.Center)
		nameLabel.Position = UDim2.new(0, 0, 0, 14)
		nameLabel.Size = UDim2.new(1, 0, 0, 22)
		nameLabel.TextStrokeColor3 = THEME.BG
		nameLabel.TextStrokeTransparency = 0.30
		-- Stat — centered below name
		local statLabel = makeLabel(card, statText, 15, statColor, FONT.BODY, Enum.TextXAlignment.Center)
		statLabel.Position = UDim2.new(0, 0, 0, 40)
		statLabel.Size = UDim2.new(1, 0, 0, 20)
		if hasBadge then addGlowBadge(card) end
		addShimmer(card, 3.0)
		addClickOverlay(card, navTarget)
		addHoverScale(card)
		return card, statLabel
	end

	--- TIER B: Standard cards (Upgrades, Train, Jobs, Daily) — 72px, subtle shadow
	local function makeTierBCard(parent, name, statText, statColor, navTarget, accent, order, hasBadge)
		local card = makeCard(parent, tint(THEME.PANEL, accent, 0.12), 8)
		card.Size = IS_PHONE and UDim2.new(0.5, -4, 0, 72) or UDim2.new(0.25, -6, 0, 72)
		card.LayoutOrder = order
		card.ClipsDescendants = true
		addDropShadow(card, 8, 2, 0.62)
		-- Accent stroke
		local existStroke = card:FindFirstChildOfClass("UIStroke")
		if existStroke then
			existStroke.Color = tint(accent, THEME.WHITE, 0.18)
			existStroke.Thickness = 2
		end
		-- Name
		local nameLabel = makeLabel(card, name, 16, accent, FONT.HEADING, Enum.TextXAlignment.Center)
		nameLabel.Position = UDim2.new(0, 0, 0, 12)
		nameLabel.Size = UDim2.new(1, 0, 0, 20)
		nameLabel.TextStrokeColor3 = THEME.BG
		nameLabel.TextStrokeTransparency = 0.40
		-- Stat
		local statLabel = makeLabel(card, statText, 14, statColor, FONT.BODY, Enum.TextXAlignment.Center)
		statLabel.Position = UDim2.new(0, 0, 0, 34)
		statLabel.Size = UDim2.new(1, 0, 0, 18)
		if hasBadge then addGlowBadge(card) end
		addShimmer(card, 4.0 + math.random() * 1.0)
		addClickOverlay(card, navTarget)
		addHoverScale(card)
		return card, statLabel
	end

	--- TIER C: Compact row cards (Equipment, Skills, etc.) — 52px, horizontal layout
	local function makeTierCCard(parent, name, statText, statColor, navTarget, accent, order, hasBadge)
		local card = makeCompactRow(parent, accent)
		card.Size = IS_PHONE and UDim2.new(1, 0, 0, 52) or UDim2.new(0.5, -4, 0, 52)
		card.LayoutOrder = order
		card.ClipsDescendants = true
		-- Icon circle on left
		local icon = makeIconCircle(card, name:sub(1, 1), accent, 32)
		icon.Position = UDim2.new(0, 8, 0.5, -16)
		-- Name right of icon
		local nameLabel = makeLabel(card, name, 15, THEME.TEXT, FONT.HEADING, Enum.TextXAlignment.Left)
		nameLabel.Position = UDim2.new(0, 48, 0, 8)
		nameLabel.Size = UDim2.new(0.5, 0, 0, 18)
		nameLabel.TextStrokeColor3 = THEME.BG
		nameLabel.TextStrokeTransparency = 0.50
		-- Stat right-aligned
		local statLabel = makeLabel(card, statText, 13, statColor, FONT.BODY, Enum.TextXAlignment.Right)
		statLabel.Position = UDim2.new(0, 48, 0, 28)
		statLabel.Size = UDim2.new(1, -60, 0, 16)
		-- Arrow
		local arrow = makeLabel(card, ">", 14, THEME.MUTED, FONT.HEADING, Enum.TextXAlignment.Center)
		arrow.Position = UDim2.new(1, -20, 0.5, -8)
		arrow.Size = UDim2.new(0, 16, 0, 16)
		if hasBadge then addSimpleBadge(card) end
		addClickOverlay(card, navTarget)
		return card, statLabel
	end

	--- TIER D: Minimal text links (Story, Leaderboard) — 34px, no bg
	local function makeTierDLink(parent, name, statText, statColor, navTarget, order)
		local row = create("Frame", {
			BackgroundTransparency = 1,
			Size = UDim2.new(0.80, 0, 0, 34),
			LayoutOrder = order,
			Parent = parent,
		})
		local nameLabel = makeLabel(row, name, 14, THEME.SUB, FONT.HEADING, Enum.TextXAlignment.Left)
		nameLabel.Position = UDim2.new(0, 0, 0, 8)
		nameLabel.Size = UDim2.new(0.6, 0, 0, 18)
		local statLabel = makeLabel(row, statText, 14, statColor, FONT.BODY, Enum.TextXAlignment.Right)
		statLabel.Position = UDim2.new(0.6, 0, 0, 8)
		statLabel.Size = UDim2.new(0.4, -16, 0, 18)
		local arrowLbl = makeLabel(row, ">", 14, THEME.MUTED, FONT.HEADING, Enum.TextXAlignment.Center)
		arrowLbl.Position = UDim2.new(1, -16, 0, 8)
		arrowLbl.Size = UDim2.new(0, 16, 0, 18)
		-- Hover: text brightens
		local hoverBtn = create("TextButton", {
			BackgroundTransparency = 1,
			Text = "",
			Size = UDim2.fromScale(1, 1),
			ZIndex = 5,
			Parent = row,
		})
		hoverBtn.MouseEnter:Connect(function()
			TweenService:Create(nameLabel, TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { TextColor3 = THEME.TEXT }):Play()
		end)
		hoverBtn.MouseLeave:Connect(function()
			TweenService:Create(nameLabel, TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { TextColor3 = THEME.SUB }):Play()
		end)
		hoverBtn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			if refs.Navigate then refs.Navigate(navTarget) end
		end)
		return row
	end

	-- =========================================================================
	-- === LAYOUT: Tiered visual hierarchy =====================================
	-- =========================================================================

	-- ── THE HUB — 3-layer neon bloom title ──
	local hubHeader = create("Frame", {
		BackgroundTransparency = 1,
		Size = UDim2.new(1, 0, 0, 56),
		LayoutOrder = 0,
		Parent = contentFrame,
	})
	-- Layer 1: Outer bloom (diffuse red glow)
	local hubBloom = makeLabel(hubHeader, "THE HUB", 48, THEME.RED, FONT.DISPLAY, Enum.TextXAlignment.Center)
	hubBloom.Size = UDim2.fromScale(1, 1)
	hubBloom.TextTransparency = 0.72
	hubBloom.TextStrokeColor3 = THEME.RED
	hubBloom.TextStrokeTransparency = 0.50
	hubBloom.ZIndex = 1
	TweenService:Create(hubBloom,
		TweenInfo.new(2.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
		{ TextTransparency = 0.88 }
	):Play()
	-- Layer 2: Inner glow
	local hubGlow = makeLabel(hubHeader, "THE HUB", 44, THEME.RED, FONT.DISPLAY, Enum.TextXAlignment.Center)
	hubGlow.Size = UDim2.fromScale(1, 1)
	hubGlow.TextTransparency = 0.42
	hubGlow.TextStrokeColor3 = THEME.RED
	hubGlow.TextStrokeTransparency = 0.52
	hubGlow.ZIndex = 2
	TweenService:Create(hubGlow,
		TweenInfo.new(2.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
		{ TextTransparency = 0.62 }
	):Play()
	-- Layer 3: Main text
	local hubTitle = makeLabel(hubHeader, "THE HUB", 44, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
	hubTitle.Size = UDim2.fromScale(1, 1)
	hubTitle.TextStrokeColor3 = THEME.RED
	hubTitle.TextStrokeTransparency = 0.12
	hubTitle.ZIndex = 3
	create("UIGradient", {
		Rotation = 90,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, THEME.WHITE),
			ColorSequenceKeypoint.new(0.4, THEME.WHITE:Lerp(THEME.RED, 0.15)),
			ColorSequenceKeypoint.new(1, THEME.WHITE:Lerp(THEME.RED, 0.25)),
		}),
		Parent = hubTitle,
	})

	-- ── Section: COMBAT ──
	local combatBreak = makeSectionBreak(contentFrame, THEME.RED, "COMBAT")
	combatBreak.LayoutOrder = 2

	-- ── Tier A grid: FIGHT + REROLLS (2-col, 80px) ──
	local tierARow = create("Frame", {
		BackgroundTransparency = 1,
		Size = IS_PHONE and UDim2.new(1, 0, 0, 168) or UDim2.new(0.94, 0, 0, 80),
		LayoutOrder = 3,
		Parent = contentFrame,
	})
	create("UIGridLayout", {
		CellSize = IS_PHONE and UDim2.new(1, 0, 0, 80) or UDim2.new(0.5, -4, 0, 80),
		CellPadding = UDim2.new(0, 8, 0, 8),
		SortOrder = Enum.SortOrder.LayoutOrder,
		Parent = tierARow,
	})
	makeTierACard(tierARow, "FIGHT", fightStatText, fightStatColor, "Fight", THEME.RED, 1, false)

	-- REROLLS: Tier A with rainbow treatment
	local rerollCard = makeElevatedCard(tierARow, THEME.PURPLE, 8)
	rerollCard.Size = IS_PHONE and UDim2.new(1, 0, 0, 80) or UDim2.new(0.5, -4, 0, 80)
	rerollCard.LayoutOrder = 2
	rerollCard.ClipsDescendants = true
	-- Replace default stroke with rainbow
	local _oldRerollStroke = rerollCard:FindFirstChildOfClass("UIStroke")
	if _oldRerollStroke then _oldRerollStroke:Destroy() end
	local rerollStroke = create("UIStroke", {
		Color = THEME.WHITE,
		Thickness = 2.5,
		Transparency = 0.05,
		Parent = rerollCard,
	})
	local strokeGrad = create("UIGradient", {
		Color = _rainbowColors,
		Rotation = 0,
		Parent = rerollStroke,
	})
	TweenService:Create(strokeGrad,
		TweenInfo.new(3, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1, false),
		{ Rotation = 360 }
	):Play()
	-- Rainbow background wash
	local rainbowWash = create("Frame", {
		BackgroundColor3 = THEME.WHITE,
		BackgroundTransparency = 0.90,
		Size = UDim2.fromScale(1, 1),
		ZIndex = (rerollCard.ZIndex or 1) - 1,
		ClipsDescendants = true,
		Parent = rerollCard,
	})
	addCorner(rainbowWash, 8)
	local washRainbowGrad = create("UIGradient", {
		Color = _rainbowColors,
		Transparency = NumberSequence.new(0.82),
		Rotation = 0,
		Parent = rainbowWash,
	})
	TweenService:Create(washRainbowGrad,
		TweenInfo.new(5, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1, false),
		{ Rotation = 360 }
	):Play()
	-- Rainbow name text
	local rerollName = makeLabel(rerollCard, "REROLLS", 18, THEME.WHITE, FONT.HEADING, Enum.TextXAlignment.Center)
	rerollName.Position = UDim2.new(0, 0, 0, 14)
	rerollName.Size = UDim2.new(1, 0, 0, 22)
	rerollName.TextStrokeColor3 = THEME.BG
	rerollName.TextStrokeTransparency = 0.30
	local nameGrad = create("UIGradient", {
		Color = _rainbowColors,
		Parent = rerollName,
	})
	TweenService:Create(nameGrad,
		TweenInfo.new(2.5, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1, false),
		{ Offset = Vector2.new(1, 0) }
	):Play()
	-- Rerolls stat
	makeLabel(rerollCard, rerollStatText, 15, rerollStatColor, FONT.BODY, Enum.TextXAlignment.Center).Position = UDim2.new(0, 0, 0, 40)
	rerollCard:FindFirstChild("TextLabel", true) -- stat label sized by parent
	local _rStatLbl = makeLabel(rerollCard, "", 0, THEME.SUB, FONT.BODY)
	_rStatLbl:Destroy() -- cleanup unused ref
	-- Re-position stat label correctly
	for _, ch in ipairs(rerollCard:GetChildren()) do
		if ch:IsA("TextLabel") and ch.Text == rerollStatText and ch ~= rerollName then
			ch.Size = UDim2.new(1, 0, 0, 20)
			break
		end
	end
	addShimmer(rerollCard, 3.0)
	addClickOverlay(rerollCard, "Rerolls")
	addHoverScale(rerollCard)

	-- ── Section: PROGRESS ──
	local progressBreak = makeSectionBreak(contentFrame, THEME.CYAN, "PROGRESS")
	progressBreak.LayoutOrder = 4

	-- ── Tier B grid: UPGRADES + TRAIN + JOBS + DAILY (4-col PC, 2-col phone) ──
	local tierBRow = create("Frame", {
		BackgroundTransparency = 1,
		Size = IS_PHONE and UDim2.new(1, 0, 0, 152) or UDim2.new(0.96, 0, 0, 72),
		LayoutOrder = 5,
		Parent = contentFrame,
	})
	create("UIGridLayout", {
		CellSize = IS_PHONE and UDim2.new(0.5, -4, 0, 72) or UDim2.new(0.25, -6, 0, 72),
		CellPadding = UDim2.new(0, 8, 0, 8),
		SortOrder = Enum.SortOrder.LayoutOrder,
		Parent = tierBRow,
	})
	makeTierBCard(tierBRow, "UPGRADES", upgStatText, THEME.CYAN, "Upgrades", THEME.CYAN, 1, false)
	local _, trainStatLbl = makeTierBCard(tierBRow, "TRAIN", trainStatText, THEME.BLUE, "Train", THEME.BLUE, 2, false)
	_live.hubTrainLabel = trainStatLbl
	local _, jobsStatLbl = makeTierBCard(tierBRow, "JOBS", jobsStatText, jobsStatColor, "Jobs", THEME.AMBER, 3, jobsBadge)
	_live.hubJobsLabel = jobsStatLbl
	makeTierBCard(tierBRow, "DAILY", dailyStatText, dailyStatColor, "Daily", THEME.GREEN, 4, dailyBadge)

	-- ── Section: LOADOUT ──
	local loadoutBreak = makeSectionBreak(contentFrame, THEME.TEAL, "LOADOUT")
	loadoutBreak.LayoutOrder = 6

	-- ── Tier C grid: secondary systems (2-col) ──
	local tierCRow = create("Frame", {
		BackgroundTransparency = 1,
		Size = IS_PHONE and UDim2.new(1, 0, 0, 7 * 52 + 6 * 4) or UDim2.new(0.92, 0, 0, 4 * 52 + 3 * 4),
		LayoutOrder = 7,
		Parent = contentFrame,
	})
	create("UIGridLayout", {
		CellSize = IS_PHONE and UDim2.new(1, 0, 0, 52) or UDim2.new(0.5, -4, 0, 52),
		CellPadding = UDim2.new(0, 8, 0, 4),
		SortOrder = Enum.SortOrder.LayoutOrder,
		Parent = tierCRow,
	})
	makeTierCCard(tierCRow, "EQUIPMENT", equipStatText, THEME.TEAL, "Equipment", THEME.TEAL, 1, false)
	makeTierCCard(tierCRow, "SKILLS", skillsStatText, THEME.PURPLE, "Skills", THEME.PURPLE, 2, false)
	makeTierCCard(tierCRow, "DUNGEON", dungeonStatText, dungeonStatColor, "Dungeon", THEME.RED, 3, false)
	makeTierCCard(tierCRow, "FISHING", fishingStatText, fishingStatColor, "Fishing", THEME.TEAL, 4, false)
	makeTierCCard(tierCRow, "CREW", crewStatText, crewStatColor, "Crew", THEME.TEAL, 5, crewBadge)
	makeTierCCard(tierCRow, "BATTLE PASS", bpStatText, bpStatColor, "BattlePass", THEME.CYAN, 6, bpBadge)
	makeTierCCard(tierCRow, "REBIRTH", rebirthStatText, rebirthStatColor, "Rebirth", THEME.PINK, 7, rebirthBadge)

	-- ── Tier D: minimal text links ──
	local tierDContainer = create("Frame", {
		BackgroundTransparency = 1,
		Size = UDim2.new(0.80, 0, 0, 72),
		LayoutOrder = 8,
		Parent = contentFrame,
	})
	create("UIListLayout", {
		SortOrder = Enum.SortOrder.LayoutOrder,
		FillDirection = Enum.FillDirection.Vertical,
		Padding = UDim.new(0, 4),
		Parent = tierDContainer,
	})
	makeTierDLink(tierDContainer, "STORY", State.Story.CurrentArc or "East Blue", THEME.SUB, "Story", 1)
	makeTierDLink(tierDContainer, "LEADERBOARD", "Rankings", THEME.SUB, "Leaderboard", 2)

	-- =========================================================================
	-- === YOUR STATS panel (premium card treatment) ===========================
	-- =========================================================================
	local statsCard = makeHeroCard(contentFrame, THEME.GOLD, 8)
	statsCard.Size = UDim2.new(IS_PHONE and 1 or 0.92, 0, 0, IS_PHONE and 155 or 140)
	statsCard.LayoutOrder = 9

	local statsTitle = makeLabel(statsCard, "YOUR STATS", 18, THEME.GOLD, FONT.DISPLAY, Enum.TextXAlignment.Center)
	statsTitle.Position = UDim2.new(0, 0, 0, 10)
	statsTitle.Size = UDim2.new(1, 0, 0, 22)
	statsTitle.TextStrokeColor3 = THEME.BG
	statsTitle.TextStrokeTransparency = 0.20

	local statsGrid = create("Frame", {
		BackgroundTransparency = 1,
		Position = UDim2.new(0, 16, 0, 36),
		Size = UDim2.new(1, -32, 0, IS_PHONE and 110 or 90),
		Parent = statsCard,
	})
	create("UIGridLayout", {
		CellSize = IS_PHONE and UDim2.new(1, 0, 0, 28) or UDim2.new(0.5, -6, 0, 28),
		CellPadding = UDim2.new(0, 12, 0, 2),
		SortOrder = Enum.SortOrder.LayoutOrder,
		HorizontalAlignment = Enum.HorizontalAlignment.Center,
		Parent = statsGrid,
	})

	local statsData = {
		{"Damage", fmt(State.Stats.Damage or 0), THEME.RED, "hubStatDamageVal"},
		{"Max HP", fmt(State.Stats.MaxHP or 0), THEME.GREEN, "hubStatMaxHPVal"},
		{"Bounty", fmt(State.Stats.Bounty or 0), THEME.ORANGE, "hubStatBountyVal"},
		{"Beli", fmt(State.Stats.Beli or 0), THEME.GOLD, "hubStatBeliVal"},
		{"Rebirths", tostring(State.Stats.Rebirths or 0), THEME.PINK, "hubStatRebirthsVal"},
	}

	for idx, statInfo in ipairs(statsData) do
		local statRow = create("Frame", {
			BackgroundTransparency = 1,
			LayoutOrder = idx,
			Parent = statsGrid,
		})
		local statName = makeLabel(statRow, statInfo[1], 14, THEME.SUB, FONT.HEADING, Enum.TextXAlignment.Right)
		statName.Position = UDim2.new(0, 0, 0, 0)
		statName.Size = UDim2.new(0.47, 0, 1, 0)
		statName.TextStrokeColor3 = THEME.BG
		statName.TextStrokeTransparency = 0.50
		local statVal = makeLabel(statRow, "  " .. statInfo[2], 16, statInfo[3], FONT.MONO, Enum.TextXAlignment.Left)
		statVal.Position = UDim2.new(0.47, 0, 0, 0)
		statVal.Size = UDim2.new(0.53, 0, 1, 0)
		statVal.TextStrokeColor3 = THEME.BG
		statVal.TextStrokeTransparency = 0.35
		-- Store ref for live updater
		_live[statInfo[4]] = statVal
	end

	-- Bottom spacer
	create("Frame", {
		BackgroundTransparency = 1,
		Size = UDim2.new(1, 0, 0, 20),
		LayoutOrder = 99,
		Parent = contentFrame,
	})

	-- =========================================================================
	-- === ENTRANCE ANIMATION ==================================================
	-- =========================================================================
	local _animTargets = {}
	for _, child in ipairs(contentFrame:GetChildren()) do
		if child:IsA("Frame") and child.LayoutOrder and child.LayoutOrder >= 0 and child.LayoutOrder <= 99 then
			table.insert(_animTargets, child)
		end
	end
	table.sort(_animTargets, function(a, b) return a.LayoutOrder < b.LayoutOrder end)

	if not _live._hubAnimDone then
		for i, target in ipairs(_animTargets) do
			local origPos = target.Position
			target.Position = origPos + UDim2.new(0, 0, 0, 24)
			local origTransp = target.BackgroundTransparency
			target.BackgroundTransparency = math.min(1, origTransp + 0.15)
			task.delay((i - 1) * 0.04, function()
				if target and target.Parent then
					TweenService:Create(target, TweenInfo.new(0.32, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
						Position = origPos,
						BackgroundTransparency = origTransp,
					}):Play()
				end
			end)
		end
		_live._hubAnimDone = true
	end

	unfreezeCanvas(page)
	task.defer(function()
		if page and page.Parent then
			page.CanvasPosition = Vector2.new(0, _live.hubScrollY or 0)
		end
	end)
	return true
end

return PageHub
