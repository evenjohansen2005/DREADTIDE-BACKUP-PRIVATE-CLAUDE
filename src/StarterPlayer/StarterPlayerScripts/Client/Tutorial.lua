-- Tutorial.lua (ModuleScript — StarterPlayerScripts/Client)
-- Tutorial system: 4-step onboarding with nav locking, nav pulse, idle nudges, and PageTips integration.
-- getTutorialStep, isNavUnlocked, refreshNavLock, refresh.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))

local THEME = Theme.THEME
local tint = Theme.tint

local Tutorial = {}

local TOTAL_STEPS = 4

local COBY_TARGETS = {[1] = "Fight", [2] = "Upgrades", [3] = "Jobs", [4] = "Rerolls"}
local NUDGE_TARGETS = {[1] = "Fight", [2] = "Upgrades", [3] = "Jobs", [4] = "Rerolls"}

-- Returns 1-4 = active step, 5 = tutorial complete/skipped, nil = intro not seen
function Tutorial.getTutorialStep(State, _live)
	if not _live.introSeen then return nil end
	local flags = State.Flags or {}
	if flags.TutorialComplete then return 5 end
	if not flags.FirstFightWon then return 1 end
	if not flags.FirstUpgradeDone then return 2 end
	if not flags.FirstJobDone then return 3 end
	if not flags.FirstRollDone then return 4 end
	return 5
end

function Tutorial.isNavUnlocked(pName, State, _live)
	local step = Tutorial.getTutorialStep(State, _live)
	if not step or step > TOTAL_STEPS then return true end
	if pName == "Home" then return true end
	if pName == "Fight" then return true end
	if step >= 2 and pName == "Upgrades" then return true end
	if step >= 3 and pName == "Jobs" then return true end
	if pName == "_more" then return true end
	if step >= 4 and pName == "Rerolls" then return true end
	return false
end

-- Reactive messages based on outcome of the just-completed step
local function getReactiveMessage(step, _live)
	if step == 1 then
		local rounds = _live.lastFightRounds
		if rounds then
			if rounds <= 2 then
				return "Domination! You're a natural!"
			else
				return "Tough one! Training will make the next fight easier."
			end
		end
	elseif step == 2 then
		return "Stronger already! Upgrades are permanent power."
	elseif step == 3 then
		return "Beli flowing in! Now for something special..."
	elseif step == 4 then
		local rarity = _live.lastRollRarity
		if rarity then
			if rarity == "Common" or rarity == "Uncommon" then
				return "A humble start. But legends are forged, not born!"
			elseif rarity == "Rare" then
				return "A rare find! The seas will notice you."
			elseif rarity == "Epic" or rarity == "Legendary" or rarity == "Mythical" then
				return "INCREDIBLE! That power is extraordinary!"
			end
		end
	end
	return nil
end

-- Lazy require for PageTips (avoids circular dependency)
local _PageTips
local function getPageTips()
	if _PageTips then return _PageTips end
	local ok, mod = pcall(function()
		return require(script.Parent:WaitForChild("PageTips", 1))
	end)
	if ok and mod then
		_PageTips = mod
	end
	return _PageTips
end

function Tutorial.refreshNavLock(State, _live, refs)
	local step = Tutorial.getTutorialStep(State, _live)
	if not step then return end
	local done = (step > TOTAL_STEPS)
	if done then
		-- Clean up any remaining lock dots when tutorial is complete
		for _, pName in ipairs({"Home","Fight","Rerolls","Upgrades"}) do
			local nlbl = refs.NavNameLabels and refs.NavNameLabels[pName]
			if nlbl and nlbl.Parent then
				local lockDot = nlbl.Parent:FindFirstChild("_lockDot")
				if lockDot then lockDot:Destroy() end
			end
		end
		return
	end
	for _, pName in ipairs({"Home","Fight","Rerolls","Upgrades"}) do
		local btn = refs.NavButtons and refs.NavButtons[pName]
		if not (btn and btn.Parent) then continue end
		if btn:GetAttribute("LockVisuals") then continue end
		local unlocked = Tutorial.isNavUnlocked(pName, State, _live)
		if not unlocked then
			btn.BackgroundColor3 = tint(THEME.BG, THEME.MUTED, 0.02)
			local nlbl = refs.NavNameLabels and refs.NavNameLabels[pName]
			if nlbl then
				nlbl.TextColor3 = tint(THEME.MUTED, THEME.BG, 0.55)
				-- Add lock indicator dot
				local lockDot = nlbl.Parent:FindFirstChild("_lockDot")
				if not lockDot then
					lockDot = Instance.new("Frame")
					lockDot.Name = "_lockDot"
					lockDot.Size = UDim2.new(0, 6, 0, 6)
					lockDot.AnchorPoint = Vector2.new(0.5, 0.5)
					lockDot.Position = UDim2.new(0.5, 0, 0, -2)
					lockDot.BackgroundColor3 = tint(THEME.MUTED, THEME.BG, 0.30)
					lockDot.BackgroundTransparency = 0.40
					lockDot.Parent = nlbl.Parent
					local UICorner = Instance.new("UICorner")
					UICorner.CornerRadius = UDim.new(1, 0)
					UICorner.Parent = lockDot
				end
			end
		else
			-- Clean up lock dot when button becomes unlocked
			local nlbl = refs.NavNameLabels and refs.NavNameLabels[pName]
			if nlbl and nlbl.Parent then
				local lockDot = nlbl.Parent:FindFirstChild("_lockDot")
				if lockDot then lockDot:Destroy() end
			end
		end
	end
	local mBtn = refs.NavButtons and refs.NavButtons["_more"]
	if mBtn and mBtn.Parent then
		mBtn.Visible = true
	end
end

function Tutorial.refresh(State, _live, refs)
	-- Fire deferred CompleteTutorial if roll animation just finished
	if _live.tutCompletePending and not _live.rollRevealActive then
		_live.tutCompletePending = false
		if refs and refs.FireAction then
			refs.FireAction({Type = "CompleteTutorial"})
		end
	end

	local step = Tutorial.getTutorialStep(State, _live)
	if not step then return end

	-- Tutorial complete — clean up and auto-fire CompleteTutorial if not yet flagged
	if step > TOTAL_STEPS then
		if not (State.Flags and State.Flags.TutorialComplete) then
			if _live.rollRevealActive then
				_live.tutCompletePending = true
			elseif refs and refs.FireAction then
				refs.FireAction({Type = "CompleteTutorial"})
			end
		end
		if _live.tutNavPulseTween then
			_live.tutNavPulseTween:Cancel()
			_live.tutNavPulseTween = nil
		end
		if _live.tutPulseBtn and _live.tutPulseBtn.Parent then
			_live.tutPulseBtn.BackgroundColor3 = tint(THEME.TAB_IDLE, THEME.WHITE, 0.14)
		end
		return
	end

	-- Detect step transition
	local prevStep = _live.tutLastStep
	if prevStep and prevStep ~= step and prevStep < step then
		local reactiveMsg = getReactiveMessage(prevStep, _live)
		local PageTips = getPageTips()
		if PageTips then
			if reactiveMsg and PageTips.showReactiveMessage then
				-- Show reactive message first, then updateTutorial fires after 2.5s
				PageTips.showReactiveMessage(reactiveMsg)
			elseif PageTips.updateTutorial then
				-- No reactive message — directly update banner to new step
				PageTips.updateTutorial(step)
			end
		end
		_live.tutStepStartTime = os.clock()
		_live.tutNudgeFired = _live.tutNudgeFired or {}
		_live.tutNudgeFired[step] = false
	elseif not _live.tutLastStep then
		-- First time seeing any step
		_live.tutStepStartTime = os.clock()
		_live.tutNudgeFired = _live.tutNudgeFired or {}
	end
	_live.tutLastStep = step

	-- Idle nudge (toast after 15s inactivity)
	if _live.tutStepStartTime then
		local elapsed = os.clock() - _live.tutStepStartTime
		_live.tutNudgeFired = _live.tutNudgeFired or {}
		if elapsed > 15 and not _live.tutNudgeFired[step] then
			_live.tutNudgeFired[step] = true
			local targetName = NUDGE_TARGETS[step] or "next step"
			if refs.MakeToast then
				refs.MakeToast("Psst... the " .. targetName .. " tab is calling!", THEME.GOLD)
			end
		end
	end

	-- Nav pulse on target button
	if _live.tutLastPulseStep ~= step then
		_live.tutLastPulseStep = step
		-- Cancel previous nav pulse tween
		if _live.tutNavPulseTween then
			_live.tutNavPulseTween:Cancel()
			_live.tutNavPulseTween = nil
		end
		-- Reset previous pulse button color
		if _live.tutPulseBtn and _live.tutPulseBtn.Parent then
			_live.tutPulseBtn.BackgroundColor3 = tint(THEME.TAB_IDLE, THEME.WHITE, 0.14)
		end
		local target = COBY_TARGETS[step]
		if target and refs.NavButtons and refs.NavButtons[target] then
			local _pulseBtn = refs.NavButtons[target]
			_pulseBtn.BackgroundColor3 = tint(THEME.TAB_IDLE, THEME.WHITE, 0.14)
			local navPulseTween = TweenService:Create(_pulseBtn,
				TweenInfo.new(0.55, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{BackgroundColor3 = tint(THEME.GOLD, THEME.WHITE, 0.08)})
			navPulseTween:Play()
			_live.tutNavPulseTween = navPulseTween
			_live.tutPulseBtn = _pulseBtn
		end
	end
end

return Tutorial