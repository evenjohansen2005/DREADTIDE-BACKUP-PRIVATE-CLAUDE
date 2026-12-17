-- PageHome.lua (ModuleScript -- StarterPlayerScripts/Client/Pages)
-- THE VOYAGE: Chapter hero + power identity row + mission advisory + rebirth node + status rails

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
local SFX = require(script.Parent.Parent:WaitForChild("SFX"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))

local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local ICON = Theme.ICON
local SPACING = Theme.SPACING
local TYPE_SCALE = Theme.TYPE_SCALE
local PAGE_ACCENT = Theme.PAGE_ACCENT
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
local makeHeroCard = UIComponents.makeHeroCard
local makeElevatedCard = UIComponents.makeElevatedCard
local makeIconCircle = UIComponents.makeIconCircle
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local addDropShadow = UIComponents.addDropShadow
local makeProgressBar = UIComponents.makeProgressBar

local player = Players.LocalPlayer

local _lastHomeSig = ""

local _Animations
pcall(function() _Animations = require(script.Parent.Parent:WaitForChild("Animations")) end)

local PageHome = {}

function PageHome.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Home

	-- Signature check: skip full rebuild if nothing relevant changed
	local _sigDailyDone = 0
	local _sigDayNum = math.floor(os.time() / 86400)
	local _sigTasks = PrototypeData.getDailyTasks(_sigDayNum)
	if State.Daily and State.Daily.TaskProgress then
		for _, _tt in ipairs(_sigTasks) do
			if (State.Daily.TaskProgress[_tt.Key] or 0) >= _tt.Need then _sigDailyDone += 1 end
		end
	end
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
	local _sigBountyTier = "low"
	local _rawBounty = (State.Stats and State.Stats.Bounty) or 0
	if _rawBounty >= 10000000 then _sigBountyTier = "emperor"
	elseif _rawBounty >= 1000000 then _sigBountyTier = "warlord"
	elseif _rawBounty >= 100000 then _sigBountyTier = "supernova"
	elseif _rawBounty >= 10000 then _sigBountyTier = "notorious"
	elseif _rawBounty >= 1000 then _sigBountyTier = "wanted" end
	local _sigTrainBucket = math.floor(((State.Training and State.Training.PhysicalLevel) or 0) / 5)
	local _sigJobReady = (State.Jobs and State.Jobs.Active) and (((State.Timers and State.Timers.JobRemaining) or 0) <= 0)
	local newHomeSig = tostring(State.Story and State.Story.CurrentArc)
		.. "|" .. tostring(State.Story and State.Story.CurrentStage)
		.. "|" .. _sigBountyTier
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
		.. "|" .. tostring(_sigJobReady)
		.. "|" .. _sigTrainBucket
		.. "|" .. tostring(State.BattlePassTier)
		.. "|" .. tostring(State.BattlePassPremium)
		.. "|" .. tostring(_sigBlReady)
		.. "|" .. _sigDailyDone .. "|" .. _sigDailyClm
		.. "|" .. _sigBpClmSum
		.. "|" .. _sigCrewMissions
		.. "|" .. tostring(State.Daily and State.Daily.StreakClaimedTime or 0)
		.. "|" .. tostring(State.Daily and State.Daily.DayStartTime or 0)
	if newHomeSig == _lastHomeSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastHomeSig = newHomeSig

	_live.homeScrollY = page.CanvasPosition.Y
	freezeCanvas(page)
	clearChildren(page)
	page.ScrollBarThickness = 0

	-- -- Data: arc and stage --
	State.Story = State.Story or {CurrentArc = "East Blue Dawn", CurrentStage = 1, Progress = {}}
	local currentArcData
	local arcIndex = 1
	for i, arc in ipairs(PrototypeData.StoryArcs) do
		if arc.Arc == State.Story.CurrentArc then
			currentArcData = arc
			arcIndex = i
			break
		end
	end
	local stageIndex = State.Story.CurrentStage
	local stageData = currentArcData and currentArcData.Stages[stageIndex] or nil
	local totalStages = currentArcData and #currentArcData.Stages or 1
	local targetName = stageData and stageData.Name or "Unknown Target"
	local isBoss = stageData and stageData.IsBoss
	local threatText, _ = GameHelpers.getFightThreat(stageData, State)

	local bountyGoal = PrototypeData.RebirthRules.NeedBounty
	local bountyPct = math.min((State.Stats.Bounty or 0) / bountyGoal, 1.0)
	local bountyMet = bountyPct >= 1.0

	local tierName, tierColor = GameHelpers.getWantedTier(State.Stats.Bounty or 0)
	if _live.lastWantedTier and _live.lastWantedTier ~= tierName then
		if refs.MakeToast then refs.MakeToast("RANK UP!  You are now a " .. tierName, tierColor, 4.5, 520, 58) end
	end
	_live.lastWantedTier = tierName

	local nextTierName = "Emperor"
	local bounty = State.Stats.Bounty or 0
	if bounty < 1000 then nextTierName = "Wanted"
	elseif bounty < 10000 then nextTierName = "Notorious"
	elseif bounty < 100000 then nextTierName = "Supernova"
	elseif bounty < 1000000 then nextTierName = "Warlord"
	elseif bounty < 10000000 then nextTierName = "Emperor"
	else nextTierName = "MAX" end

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

	-- The server turns a finished timer into a roll at once, so check for the roll itself, not a timer at 0
	local _blReady = ((State.Rerolls and State.Rerolls.Bloodline) or 0) > 0

	local _fDmgOk = State.Stats.Damage >= (stageData and stageData.RecommendedDamage or 9999)
	local _fHpOk = State.Stats.MaxHP >= (stageData and stageData.RecommendedHP or 9999)
	local _fReady = _fDmgOk and _fHpOk
	local _fClose = (_fDmgOk or _fHpOk) and not _fReady
	local _fColor = _fReady and THEME.GREEN or _fClose and THEME.AMBER or THEME.RED

	local _tType = (State.Haki and State.Haki.TrainingType) or "Physical"
	local _tLevel = _tType == "Physical" and ((State.Training and State.Training.PhysicalLevel) or 0)
		or ((State.Haki and State.Haki[_tType]) or 0)
	local _tXPRate = _tType == "Physical" and ((State.Training and State.Training.XPPerSecond) or 0) or 1000
	local _tAccent = ({Physical=THEME.BLUE, Armament=THEME.AMBER, Observation=THEME.PURPLE, Conqueror=THEME.RED})[_tType] or THEME.BLUE
	local _tShort = ({Physical="Physical", Armament="Armament", Observation="Observe.", Conqueror="Conqueror"})[_tType] or "Physical"

	local _rebirths = State.Stats.Rebirths or 0
	local _streak = (State.Combat and State.Combat.WinStreak) or 0

	local tutStep = Tutorial.getTutorialStep(State, _live)
	local tutActive = tutStep and tutStep >= 1 and tutStep <= 4
	local _tutTasks = {
		[1] = {task = "Win your first fight", nav = "Fight", btn = "FIGHT  " .. ICON.Arrow},
		[2] = {task = "Buy an Upgrade", nav = "Upgrades", btn = "UPGRADE  " .. ICON.Arrow},
		[3] = {task = "Start a Job", nav = "Jobs", btn = "START JOB  " .. ICON.Arrow},
		[4] = {task = "Roll your Bloodline", nav = "Rerolls", btn = "ROLL NOW  " .. ICON.Arrow},
	}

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

	local _dailyTaskClaimable = false
	for _ti, _tt in ipairs(_tasks) do
		local _claimKey = tostring(_ti)
		if (_dp[_tt.Key] or 0) >= _tt.Need and not _dc[_claimKey] and not _dc[_ti] then
			_dailyTaskClaimable = true; break
		end
	end

	local _crewMissionReady = false
	if State.Crew and State.Crew.Missions then
		for _, _cm in pairs(State.Crew.Missions) do
			if _cm.EndTime and os.clock() >= _cm.EndTime then
				_crewMissionReady = true; break
			end
		end
	end

	local _firstFight = not State.Flags.FirstFightWon

	-- Arc accent from arc.Color field
	local ARC_ACCENT = {
		Tan = THEME.TAN, Amber = THEME.AMBER, Green = THEME.GREEN, Blue = THEME.BLUE,
		Teal = THEME.TEAL, White = THEME.SOFT, Gold = THEME.GOLD, Yellow = THEME.GOLD,
		Purple = THEME.PURPLE, Orange = THEME.ORANGE, Red = THEME.RED, Cyan = THEME.CYAN,
		Pink = THEME.PINK,
	}
	local arcAccent = ARC_ACCENT[(currentArcData and currentArcData.Color) or ""] or THEME.GOLD

	-- Rebirth readiness (bounty + beli + boss cleared OR post-first rebirth)
	local _rebBeliNeed = (PrototypeData.RebirthRules.NeedBeli or 200000000) * math.pow(2, _rebirths)
	local _rebBeliOk = (State.Stats.Beli or 0) >= _rebBeliNeed
	local _arcProg = State.Story.Progress and State.Story.Progress[State.Story.CurrentArc]
	local _bossCleared = _arcProg and (_arcProg[tostring(totalStages)] or _arcProg[totalStages])
	local _rebirthReady = bountyMet and _rebBeliOk and (_bossCleared or _rebirths > 0)

	-- Hero tagline / button (voyage-focused)
	local heroTagline, heroGoal, heroBtn, heroNav
	if tutActive and _tutTasks[tutStep] then
		local tDef = _tutTasks[tutStep]
		heroTagline = "Coby is guiding your first steps"
		heroGoal = "STEP " .. tutStep .. " / 4  " .. ICON.Divider .. "  " .. tDef.task
		heroBtn = tDef.btn
		heroNav = tDef.nav
	elseif _firstFight then
		heroTagline = "Your adventure begins at a quiet port"
		heroGoal = "NEXT  " .. ICON.Divider .. "  Fight your first enemy"
		heroBtn = "SET SAIL  " .. ICON.Arrow
		heroNav = "Fight"
	elseif isBoss then
		local shortName = targetName
		if #shortName > 16 then shortName = shortName:sub(1, 14) .. ".." end
		local taglineName = targetName
		if taglineName:sub(1, 4):lower() == "the " then taglineName = taglineName:sub(5) end
		heroTagline = "The " .. taglineName .. " awaits"
		heroGoal = "NEXT  " .. ICON.Divider .. "  Final stage " .. stageIndex .. " of " .. totalStages
		heroBtn = "FIGHT BOSS  " .. ICON.Arrow
		heroNav = "Fight"
	elseif stageData and stageIndex == 1 then
		heroTagline = "A new coast appears on the horizon"
		heroGoal = "NEXT  " .. ICON.Divider .. "  Stage 1 of " .. totalStages
		heroBtn = "SET SAIL  " .. ICON.Arrow
		heroNav = "Fight"
	elseif stageData then
		heroTagline = "Press on through " .. (State.Story.CurrentArc or "the mist")
		heroGoal = "NEXT  " .. ICON.Divider .. "  Stage " .. stageIndex .. " of " .. totalStages .. "  " .. ICON.Divider .. "  " .. targetName
		heroBtn = "ADVANCE  " .. ICON.Arrow
		heroNav = "Fight"
	else
		heroTagline = "Chart a new course"
		heroGoal = ""
		heroBtn = "TRAIN  " .. ICON.Arrow
		heroNav = "Train"
	end

	-- Opportunities list (up to 3 non-hero rewards/milestones)
	local opps = {}
	if not tutActive then
		if _rebirthReady then
			table.insert(opps, {kind="MILESTONE", accent=THEME.PINK, title="Ready to Ascend  " .. ICON.Divider .. "  Rebirth #" .. (_rebirths + 1), cta="ASCEND", nav="Rebirth"})
		end
		if _bpUnclaimedTier then
			table.insert(opps, {kind="REWARD", accent=THEME.CYAN, title="Battle Pass  " .. ICON.Divider .. "  Tier " .. _bpUnclaimedTier .. " ready", cta="CLAIM", nav="BattlePass"})
		end
		if _allDailyDone and not _dailyClaimed then
			table.insert(opps, {kind="REWARD", accent=THEME.GREEN, title="All daily tasks done  " .. ICON.Divider .. "  rewards ready", cta="CLAIM", nav="Daily"})
		elseif _dailyTaskClaimable then
			table.insert(opps, {kind="REWARD", accent=THEME.GREEN, title="Daily task reward ready", cta="CLAIM", nav="Daily"})
		end
		if _blReady then
			table.insert(opps, {kind="REWARD", accent=THEME.PURPLE, title="Bloodline roll ready", cta="ROLL", nav="Rerolls"})
		end
		if _crewMissionReady then
			table.insert(opps, {kind="REWARD", accent=THEME.TEAL, title="A crew member has returned", cta="COLLECT", nav="Crew"})
		end
		if bountyPct >= 0.90 and not bountyMet and not _rebirthReady then
			table.insert(opps, {kind="MILESTONE", accent=THEME.AMBER, title="Approaching rebirth gate", cta="FIGHT", nav="Fight"})
		end

		while #opps > 3 do table.remove(opps) end

		if #opps == 0 then
			table.insert(opps, {kind="NUDGE", accent=THEME.MUTED, title="All quiet on the horizon.", cta=nil, nav=nil})
		end
	end

	PageHome._build(ctx, {
		arcIndex = arcIndex, arcData = currentArcData, stageIndex = stageIndex, totalStages = totalStages, isBoss = isBoss,
		tutActive = tutActive, tutStep = tutStep, tutTasks = _tutTasks, heroBtn = heroBtn, heroNav = heroNav, heroGoal = heroGoal,
		opps = opps, blReady = _blReady, jobName = _jobName, tType = _tType, tLevel = _tLevel, tierName = tierName,
	})

	unfreezeCanvas(page)
	return true
end

-- ======================================================================
-- Redesign build (docs/redesign/boards/Main.dc.html). Design pixels: 1280 wide reference, page = 720 - header - nav tall.
-- ======================================================================
local Kit = require(script.Parent.Parent:WaitForChild("Kit"))
local Chrome = require(script.Parent.Parent:WaitForChild("Chrome"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local TextService = game:GetService("TextService")
local new, rgb, KC = Kit.new, Kit.rgb, Kit.C

local function textHeight(str, size, font, width)
	return TextService:GetTextSize(str, size, font, Vector2.new(width, 2000)).Y
end

local function regionOf(arcIndex)
	if arcIndex <= 6 then return "EAST BLUE" elseif arcIndex <= 12 then return "GRAND LINE" end
	return "NEW WORLD"
end

local function commas(v)
	local s = tostring(math.floor(v))
	return (s:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", ""))
end

-- Reminder card (mockup: .card 76 tall, icon tile, title/sub, action button or timer)
local function reminderCard(parent, def, order, nav)
	local holder = Kit.card(parent, UDim2.fromOffset(100, 76), {z = 3, name = "Reminder"})
	holder.LayoutOrder = order
	local face = holder.Face
	local tile = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(54, 54), Position = UDim2.fromOffset(10, 11), ZIndex = 5}, face)
	Kit.corner(tile, 12)
	Kit.vgradient(tile, rgb(def.tile[1]), rgb(def.tile[2]))
	Kit.stroke(tile, KC.DEEP, 2)
	Kit.image(tile, def.icon, UDim2.fromOffset(def.iconSize or 48, def.iconSize or 48), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = 6})
	local rightW = def.btn and 96 or (def.timer and 70 or 10)
	local _, titleLbl = Kit.text(face, def.title, {size = 16, font = Kit.FONT_BOLD, pos = UDim2.fromOffset(76, def.bar and 16 or 15), size2 = UDim2.new(1, -(76 + rightW), 0, 20), z = 5})
	titleLbl.TextTruncate = Enum.TextTruncate.AtEnd
	if def.bar then
		local track = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(76, 44), Size = UDim2.new(1, -(76 + rightW + 4), 0, 10), ZIndex = 5}, face)
		Kit.corner(track, "full"); Kit.stroke(track, KC.DEEP, 2)
		local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(math.clamp(def.bar, 0.02, 1), 1), ZIndex = 6}, track)
		Kit.corner(fill, "full"); Kit.vgradient(fill, rgb("FFC067"), rgb("E8861A"))
	else
		Kit.text(face, def.sub or "", {size = 14, font = Kit.FONT_SEMI, color = KC.SUB, pos = UDim2.fromOffset(76, 37), size2 = UDim2.new(1, -(76 + rightW), 0, 20), z = 5})
	end
	if def.btn then
		local b = Kit.button(face, def.btnStyle or "gold", UDim2.fromOffset(78, 36), {anchor = Vector2.new(1, 0.5), pos = UDim2.new(1, -12, 0.5, -2),
			radius = 8, depth = 3, border = 2, z = 6})
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = def.btn, Font = Kit.FONT_BOLD, TextSize = 14,
			TextColor3 = Kit.BUTTON[def.btnStyle or "gold"][5], ZIndex = 9}, b.Face)
		b.MouseButton1Click:Connect(function() SFX.play("Click"); nav(def.nav) end)
	elseif def.timer then
		Kit.title(face, def.timer, 17, rgb("FFC067"), {anchor = Vector2.new(1, 0.5), pos = UDim2.new(1, -14, 0.5, 0), size2 = UDim2.fromOffset(64, 24),
			xa = Enum.TextXAlignment.Right, z = 6})
	end
	-- whole card also navigates
	local hit = new("TextButton", {BackgroundTransparency = 1, Text = "", Size = UDim2.new(1, -rightW, 1, 0), ZIndex = 7}, face)
	hit.MouseButton1Click:Connect(function() SFX.play("Click"); nav(def.nav) end)
	return holder
end

function PageHome._build(ctx, d)
	local State, refs = ctx.State, ctx.refs
	local page = refs.Pages.Home
	local nav = function(p) if p and refs.Navigate then refs.Navigate(p) end end
	local cv = Kit.canvas(page, Chrome.DESIGN_H - Chrome.HEADER_H - Chrome.NAV_H, "HomeCanvas")
	local arc = d.arcData or {}
	Chrome.setIsland(arc.Arc)
	local arcName = (arc.Arc or "East Blue Dawn"):upper()

	-- ---------------- hero: next island
	local hero = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(56, 40), Size = UDim2.fromOffset(560, 440), ZIndex = 2, Name = "Hero"}, cv)
	new("UIListLayout", {Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder}, hero)
	local chipRow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(560, 24), LayoutOrder = 1, ZIndex = 2}, hero)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), VerticalAlignment = Enum.VerticalAlignment.Center}, chipRow)
	local chip = new("TextLabel", {BackgroundColor3 = rgb("2CC9D3"), AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 22), ZIndex = 3,
		Text = d.tutActive and ("TUTORIAL · STEP " .. d.tutStep .. " / 4") or "NEXT ISLAND", Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = rgb("06262C")}, chipRow)
	Kit.corner(chip, 6); Kit.stroke(chip, rgb("06343C"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, chip)
	new("TextLabel", {BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 22), ZIndex = 3,
		Text = "ARC " .. d.arcIndex .. " OF " .. #PrototypeData.StoryArcs .. " · " .. regionOf(d.arcIndex), Font = Kit.FONT_BOLD, TextSize = 14, TextColor3 = KC.SUB}, chipRow)

	local titleH = textHeight(arcName, 76, Kit.FONT_TITLE, 560)
	local titleHolder = Kit.title(hero, arcName, 76, KC.GOLD, {size2 = UDim2.fromOffset(560, titleH + 6), wrap = true, stroke = 2.5, shadow = 5,
		ya = Enum.TextYAlignment.Top, lineHeight = 0.9, z = 3})
	titleHolder.LayoutOrder = 2
	titleHolder.Size = UDim2.fromOffset(560, math.floor(titleH * 0.9) + 10)

	local intro
	if d.tutActive then
		intro = d.tutTasks[d.tutStep] and d.tutTasks[d.tutStep].task or ""
	else
		intro = (arc.ArcIntro or ""):match("^(.-%.)%s") or arc.ArcIntro or ""
	end
	local introH = textHeight(intro, 18, Kit.FONT_SEMI, 470)
	local introHolder = Kit.text(hero, intro, {size = 18, font = Kit.FONT_SEMI, color = rgb("DCE4F0"), wrap = true, ya = Enum.TextYAlignment.Top,
		size2 = UDim2.fromOffset(470, introH + 4), z = 3})
	introHolder.LayoutOrder = 3

	-- stage track: cleared (green check), current (gold pulse), boss (skull), later (grey)
	local track = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(560, 64), LayoutOrder = 4, ZIndex = 3}, hero)
	local n = math.min(d.totalStages, 6)
	local stages = arc.Stages or {}
	for i = 1, n do
		local x = (i - 1) * 84
		local isBossNode = (i == n) and stages[i] and stages[i].IsBoss
		local cleared, current = i < d.stageIndex, i == d.stageIndex
		if i < n then
			local line = new("Frame", {BackgroundColor3 = cleared and KC.GREEN or rgb("22324F"), Position = UDim2.fromOffset(x + 54, 17), Size = UDim2.fromOffset(46, 6), ZIndex = 3}, track)
			Kit.stroke(line, cleared and rgb("0A3A1C") or KC.DEEP, 2)
		end
		local size = isBossNode and 44 or 38
		local node = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(size, size), AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(x + 42, 20), ZIndex = 4}, track)
		Kit.corner(node, "full")
		if isBossNode then
			Kit.vgradient(node, rgb("5A1A20"), rgb("2A0A0E")); Kit.stroke(node, KC.RED, 3)
			Kit.image(node, Assets.Icon.Skull, UDim2.fromOffset(26, 26), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = 5})
			if current then Kit.pulse(node, KC.RED, 10) end
		elseif cleared then
			Kit.vgradient(node, rgb("7BEA9F"), rgb("2DB463")); Kit.stroke(node, rgb("0A3A1C"), 3)
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "✓", Font = Kit.FONT_BOLD, TextSize = 22, TextColor3 = rgb("06240F"), ZIndex = 5}, node)
		elseif current then
			Kit.vgradient(node, rgb("FFE7A0"), rgb("F0A21E")); Kit.stroke(node, rgb("4A2C04"), 3)
			Kit.title(node, tostring(i), 18, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, size2 = UDim2.fromScale(1, 1), z = 5})
			Kit.pulse(node, KC.GOLD, 10)
		else
			Kit.vgradient(node, rgb("22324F"), rgb("16243E")); Kit.stroke(node, KC.DEEP, 3)
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = tostring(i), Font = Kit.FONT_BOLD, TextSize = 16, TextColor3 = rgb("6E82A6"), ZIndex = 5}, node)
		end
		local nm = isBossNode and "BOSS" or ((stages[i] and stages[i].Name) or ("Stage " .. i))
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(x, 44), Size = UDim2.fromOffset(84, 16), Text = nm, Font = Kit.FONT_BOLD, TextSize = 12,
			TextColor3 = isBossNode and KC.RED_T or (current and KC.GOLD_T or rgb("9FB0CC")), ZIndex = 4, TextTruncate = Enum.TextTruncate.AtEnd}, track)
	end

	-- buttons: primary (gold) + Sea Chart (sea)
	local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(560, 72), LayoutOrder = 5, ZIndex = 3}, hero)
	local label = (d.heroBtn or "SET SAIL"):gsub("%s*" .. (Theme.ICON.Arrow or "→") .. "%s*", "")
	local labelW = TextService:GetTextSize(label, 30, Kit.FONT_TITLE, Vector2.new(1000, 100)).X
	local main = Kit.button(row, "gold", UDim2.fromOffset(labelW + 68, 64), {pos = UDim2.fromOffset(0, 2), z = 4, name = "SetSail"})
	Kit.title(main.Face, label, 30, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, size2 = UDim2.fromScale(1, 1), strokeColor = rgb("4A2C04"), stroke = 2, shadow = 3, z = 8})
	main.MouseButton1Click:Connect(function() SFX.play("Click"); nav(d.heroNav) end)
	local sea = Kit.button(row, "sea", UDim2.fromOffset(176, 54), {pos = UDim2.fromOffset(labelW + 68 + 14, 7), depth = 5, z = 4, name = "SeaChart"})
	Kit.image(sea.Face, Assets.Icon.Map, UDim2.fromOffset(28, 28), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 16, 0.5, 0), z = 8})
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(52, 0), Size = UDim2.new(1, -60, 1, 0), Text = "SEA CHART", Font = Kit.FONT_BOLD,
		TextSize = 18, TextColor3 = rgb("06262C"), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, sea.Face)
	sea.MouseButton1Click:Connect(function() SFX.play("Click"); nav("Fight") end)

	-- ---------------- wanted poster (right)
	local posterHolder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -52, 0, 28), Size = UDim2.fromOffset(268, 404),
		Rotation = 2.5, ZIndex = 3, Name = "Poster"}, cv)
	new("Frame", {BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.65, Size = UDim2.fromScale(1, 1), Position = UDim2.fromOffset(0, 10), ZIndex = 3}, posterHolder)
	local paper = new("Frame", {BackgroundColor3 = KC.PARCHMENT, Size = UDim2.fromScale(1, 1), ZIndex = 4, ClipsDescendants = true}, posterHolder)
	Kit.stroke(paper, rgb("3A2A18"), 2)
	-- burnt edges: four inward fades (CSS inset box-shadow)
	for _, e in ipairs({{UDim2.new(1, 0, 0, 30), UDim2.new(), 90}, {UDim2.new(1, 0, 0, 30), UDim2.new(0, 0, 1, -30), 270},
		{UDim2.new(0, 30, 1, 0), UDim2.new(), 0}, {UDim2.new(0, 30, 1, 0), UDim2.new(1, -30, 0, 0), 180}}) do
		local f = new("Frame", {BackgroundColor3 = rgb("6E4614"), BorderSizePixel = 0, Size = e[1], Position = e[2], ZIndex = 5}, paper)
		Kit.fade(f, e[3], {{0, 0.45}, {1, 1}})
	end
	local pin = new("Frame", {BackgroundColor3 = KC.RED, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0, 0), Size = UDim2.fromOffset(18, 18), ZIndex = 9, Name = "Pin"}, posterHolder)
	Kit.corner(pin, "full"); Kit.stroke(pin, KC.INK, 2)
	local col = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, -32, 1, -28), Position = UDim2.fromOffset(16, 14), ZIndex = 6}, paper)
	new("UIListLayout", {Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder}, col)
	local function ink(str, size, font, order, h)
		return new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, h or size), Text = str, Font = font, TextSize = size,
			TextColor3 = KC.PAPER_INK, LayoutOrder = order, ZIndex = 7}, col)
	end
	ink("WANTED", 58, Kit.FONT_TITLE, 1, 52)
	local photo = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.new(1, 0, 0, 196), LayoutOrder = 2, ZIndex = 7, ClipsDescendants = true}, col)
	Kit.vgradient(photo, rgb("CBB384"), rgb("B39563")); Kit.stroke(photo, KC.PAPER_INK, 3)
	local avatar = Kit.image(photo, "", UDim2.new(1, 0, 1, 18), {z = 8, color = rgb("E6CFA0")})
	task.spawn(function()
		local ok, url = pcall(function()
			return Players:GetUserThumbnailAsync(player.UserId, Enum.ThumbnailType.AvatarThumbnail, Enum.ThumbnailSize.Size420x420)
		end)
		if ok and avatar.Parent then avatar.Image = url end
	end)
	ink("DEAD OR ALIVE", 13, Kit.FONT_BOLD, 3, 16)
	local nm = (player.DisplayName or player.Name):upper()
	ink(nm, #nm > 12 and 24 or 30, Kit.FONT_TITLE, 4, 30)
	local bountyRow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 34), LayoutOrder = 5, ZIndex = 7}, col)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
		VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6)}, bountyRow)
	Kit.image(bountyRow, Assets.Icon.Beli, UDim2.fromOffset(28, 28), {z = 8, color = rgb("8A6A3A")})
	new("TextLabel", {BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 34), Text = commas((State.Stats and State.Stats.Bounty) or 0) .. "-",
		Font = Kit.FONT_TITLE, TextSize = 30, TextColor3 = KC.PAPER_INK, ZIndex = 8}, bountyRow)
	local tier = (d.tierName or ""):upper()
	ink((tier == "" or tier == "UNKNOWN") and "MARINE" or tier, 12, Kit.FONT_BOLD, 6, 16).TextColor3 = rgb("5A4630")
	task.delay(0.6, function() if posterHolder.Parent then Kit.bob(posterHolder, 3, 2) end end)

	-- ---------------- reminders row
	local cards = {}
	local ICONS = {Rerolls = {Assets.Icon.Dice, {"B983FF", "5A2AB8"}}, Daily = {Assets.Icon.Daily, {"5AE08A", "1F8A48"}}, BattlePass = {Assets.Icon.Daily, {"FFE07A", "C88A1A"}},
		Crew = {Assets.Icon.Timer, {"FFB560", "C26A12"}}, Rebirth = {Assets.Icon.Beli, {"F07AC0", "A02A70"}}, Fight = {Assets.Icon.Fight, {"FF8A8E", "B81E26"}}}
	local divider = Theme.ICON.Divider or "—"
	for _, o in ipairs(d.opps or {}) do
		if o.cta and ICONS[o.nav] then
			local title = (o.title or ""):gsub("%s+" .. divider .. "%s+", " · ")
			local mainT, subT = title:match("^(.-) · (.+)$")
			table.insert(cards, {icon = ICONS[o.nav][1], tile = ICONS[o.nav][2], title = mainT or title, sub = subT or "Ready now", btn = o.cta, nav = o.nav,
				btnStyle = (o.cta == "CLAIM" or o.cta == "COLLECT") and "green" or "gold"})
		end
	end
	if #cards < 4 then
		if d.jobName then
			table.insert(cards, {icon = Assets.Icon.Jobs, tile = {"FFE07A", "C88A1A"}, title = d.jobName, sub = "Working · pays every 10s", nav = "Jobs"})
		else
			table.insert(cards, {icon = Assets.Icon.Jobs, tile = {"FFE07A", "C88A1A"}, title = "No job running", sub = "Start one for Beli", btn = "START", nav = "Jobs"})
		end
	end
	if #cards < 4 then
		local tr = State.Training or {}
		local pct = d.tType == "Physical" and ((tr.PhysicalXP or 0) / math.max(tr.PhysicalXPToNext or 1, 1)) or 0.5
		table.insert(cards, {icon = Assets.Icon.Train, tile = {"6FA8FF", "2A56B8"}, title = d.tType .. " Lv " .. (d.tLevel or 0), bar = pct, timer = math.floor(pct * 100) .. "%", nav = "Train"})
	end
	if #cards < 4 then
		table.insert(cards, {icon = Assets.Icon.Fish, tile = {"3FA9E8", "145A9C"}, title = "Fishing", sub = "Cast for Beli and fruit", btn = "CAST", btnStyle = "sea", nav = "Fishing"})
	end
	if #cards < 4 then
		table.insert(cards, {icon = Assets.Icon.Daily, tile = {"5AE08A", "1F8A48"}, title = "Daily rewards", sub = "Streak and challenges", btn = "OPEN", btnStyle = "green", nav = "Daily"})
	end
	local rowFrame = new("Frame", {BackgroundTransparency = 1, Position = UDim2.new(0, 56, 1, -92), Size = UDim2.new(1, -108, 0, 76), ZIndex = 3, Name = "Reminders"}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(0.25, -9, 0, 76), CellPadding = UDim2.fromOffset(12, 0), SortOrder = Enum.SortOrder.LayoutOrder}, rowFrame)
	for i = 1, math.min(4, #cards) do reminderCard(rowFrame, cards[i], i, nav) end

	-- ---------------- entrance: hero slides in, poster drops, cards pop in order
	local heroPos = hero.Position
	hero.Position = heroPos - UDim2.fromOffset(30, 0)
	TweenService:Create(hero, TweenInfo.new(0.4, Enum.EasingStyle.Quint, Enum.EasingDirection.Out), {Position = heroPos}):Play()
	local pPos = posterHolder.Position
	posterHolder.Position = pPos - UDim2.fromOffset(0, 40)
	TweenService:Create(posterHolder, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Position = pPos}):Play()
	for _, card in ipairs(rowFrame:GetChildren()) do
		if card:IsA("Frame") then
			local sc = new("UIScale", {Scale = 0.85}, card)
			task.delay(0.05 * card.LayoutOrder, function()
				TweenService:Create(sc, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play()
			end)
		end
	end
end

return PageHome
