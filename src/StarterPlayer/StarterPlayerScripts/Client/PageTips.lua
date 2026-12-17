-- PageTips.lua (ModuleScript — StarterPlayerScripts/Client)
-- Unified page tip banner system: tutorial-mode tips (guided steps 1-4) and info-mode tips (first-visit page descriptions).
-- Parented to pageHolder, ZIndex 15. Only ONE tip banner visible at a time.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local SPACING = Theme.SPACING
local tint = Theme.tint
local create = Utils.create
local addCorner = UIComponents.addCorner
local IS_PHONE = GameConstants.IS_PHONE
local rSize = GameConstants.rSize

local PageTips = {}

-- ══════════════════════════════════════════════
-- MODULE STATE
-- ══════════════════════════════════════════════
local _currentTip = nil   -- Frame instance
local _currentMode = nil  -- "tutorial" | "info"
local _currentPage = nil  -- string

-- Stored references from last onNavigate (so updateTutorial can work without params)
local _storedPageHolder = nil
local _storedRefs = nil
local _storedState = nil
local _storedLive = nil
local _autoDismissThread = nil

local TOTAL_STEPS = 4
local TUTORIAL_H = 88
local INFO_H = 68
local OFFSCREEN_Y = -90

-- ══════════════════════════════════════════════
-- TUTORIAL MESSAGES
-- ══════════════════════════════════════════════
local TUTORIAL_ON_TARGET = {
	[1] = "Step 1/4 \xe2\x80\x94 Pick a stage and win your first fight!",
	[2] = "Step 2/4 \xe2\x80\x94 Buy your first upgrade to get permanently stronger!",
	[3] = "Step 3/4 \xe2\x80\x94 Pick a job and let the Beli flow!",
	[4] = "Step 4/4 \xe2\x80\x94 Roll for a Bloodline and see what fate has in store!",
}
local TUTORIAL_OFF_TARGET = {
	[1] = "Step 1/4 \xe2\x80\x94 Head to the Fight tab and win your first battle!",
	[2] = "Step 2/4 \xe2\x80\x94 Open Upgrades and buy your first power boost!",
	[3] = "Step 3/4 \xe2\x80\x94 Go to Jobs and start earning Beli!",
	[4] = "Step 4/4 \xe2\x80\x94 Open Rerolls and discover your destiny!",
}
local TUTORIAL_TARGETS = {[1] = "Fight", [2] = "Upgrades", [3] = "Jobs", [4] = "Rerolls"}

-- ══════════════════════════════════════════════
-- PAGE INFO TEXT
-- ══════════════════════════════════════════════
local PAGE_TIP_TEXT = {
	Home = "Your command center. Check your power level, active loops, and daily missions.",
	Fight = "Battle through story arcs to earn Bounty and Beli. Pick a stage and fight!",
	Train = "Training earns XP every second, even when you leave this page. Pick a type and grow!",
	Jobs = "Jobs earn Beli every 10 seconds automatically. Pick the highest-paying job you can!",
	Rerolls = "Roll for Bloodlines, Fruits, Styles, and Weapons. Pity guarantees rarer results over time!",
	Equipment = "Equip gear to your Hat, Armor, Boots, and Accessory slots. Higher rarity = bigger boosts.",
	Skills = "Equip up to 4 active skills. They trigger automatically in fights. Swap to match your build!",
	Upgrades = "Spend Beli on permanent multipliers that survive Rebirth. Prioritize XP and Beli boosts early!",
	Fishing = "Cast your line to catch fish, treasure, and Devil Fruits. Costs nothing and resets quickly!",
	Crew = "Recruit and equip crew members for stat multipliers. Send them on missions for rewards!",
	Dungeon = "High-risk endurance battles. Your crew fights until defeated. Longer runs = better loot!",
	Rebirth = "Reset your level for a permanent power multiplier. Each Rebirth makes you stronger!",
	Shop = "Buy equipment with Beli. Higher-tier stock unlocks as you progress through story arcs.",
	Daily = "Complete daily tasks for Beli and rerolls. Keep your login streak going for bigger rewards!",
	BattlePass = "Earn Battle Pass XP from everything you do. Claim free-track rewards as you level up!",
	Leaderboard = "See how you rank against other pirates. Rankings update for Bounty, Power, and Rebirths.",
	Robux = "Support the game with gamepasses and products. VIP doubles offline earnings!",
	Story = "Track your voyage through the Grand Line. Each arc unlocks new enemies, gear, and features.",
}

-- ══════════════════════════════════════════════
-- ANIMATION HELPERS
-- ══════════════════════════════════════════════
local function animateIn(frame)
	frame.Position = UDim2.new(0, SPACING.sm, 0, OFFSCREEN_Y)
	TweenService:Create(frame,
		TweenInfo.new(0.2, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{Position = UDim2.new(0, SPACING.sm, 0, SPACING.xs)}
	):Play()
end

local function animateOut(frame, callback)
	local tween = TweenService:Create(frame,
		TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
		{Position = UDim2.new(0, SPACING.sm, 0, OFFSCREEN_Y)}
	)
	tween.Completed:Connect(function()
		if frame and frame.Parent then
			frame:Destroy()
		end
		if callback then callback() end
	end)
	tween:Play()
end

local function scheduleAutoDismiss(delaySec)
	if _autoDismissThread then task.cancel(_autoDismissThread) end
	_autoDismissThread = task.delay(delaySec or 4, function()
		_autoDismissThread = nil
		if _currentTip and _currentTip.Parent then
			local tip = _currentTip
			local mode = _currentMode
			local page = _currentPage
			_currentTip = nil
			_currentMode = nil
			-- Info tips: also persist dismissal so they don't reappear
			if mode == "info" and page and _storedLive then
				_storedLive.pageTipsSeen = _storedLive.pageTipsSeen or {}
				_storedLive.pageTipsSeen[page] = true
				if _storedRefs and _storedRefs.FireAction then
					_storedRefs.FireAction({Type = "DismissTip", Page = page})
				end
			end
			animateOut(tip)
		end
	end)
end

local function fadeTextTransition(label, newText)
	local fadeOut = TweenService:Create(label,
		TweenInfo.new(0.1, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
		{TextTransparency = 1}
	)
	fadeOut.Completed:Connect(function()
		if label and label.Parent then
			label.Text = newText
			TweenService:Create(label,
				TweenInfo.new(0.1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{TextTransparency = 0}
			):Play()
		end
	end)
	fadeOut:Play()
end

-- ══════════════════════════════════════════════
-- DOT COLOR HELPER
-- ══════════════════════════════════════════════
local function dotColor(i, step)
	if i < step then return THEME.GREEN end   -- completed
	if i == step then return THEME.TEAL end   -- current/active
	return THEME.MUTED                         -- pending
end

-- ══════════════════════════════════════════════
-- BUILD TUTORIAL BANNER
-- ══════════════════════════════════════════════
local function buildTutorialBanner(text, step, pageHolder, refs)
	local accent = THEME.TEAL
	local textSize = rSize(26, 18)

	local frame = create("Frame", {
		Name = "PageTipBanner",
		Size = UDim2.new(1, -SPACING.lg, 0, TUTORIAL_H),
		Position = UDim2.new(0, SPACING.sm, 0, OFFSCREEN_Y),
		AnchorPoint = Vector2.new(0, 0),
		BackgroundColor3 = tint(THEME.PANEL, accent, 0.18),
		BorderSizePixel = 0,
		ZIndex = 15,
		ClipsDescendants = true,
		Parent = pageHolder,
	})
	addCorner(frame, 8)
	create("UIStroke", {
		Color = tint(THEME.BORDER, accent, 0.35),
		Thickness = 1,
		Parent = frame,
	})

	-- Left accent bar
	local accentBar = create("Frame", {
		Name = "AccentBar",
		Size = UDim2.new(0, SPACING.sm, 0, TUTORIAL_H - SPACING.xl),
		Position = UDim2.new(0, SPACING.sm, 0.5, 0),
		AnchorPoint = Vector2.new(0, 0.5),
		BackgroundColor3 = accent,
		BorderSizePixel = 0,
		ZIndex = 16,
		Parent = frame,
	})
	addCorner(accentBar, 999)

	-- Main text label - height grows so wrapped tutorial text fits
	local mainLabel = create("TextLabel", {
		Name = "TipText",
		Size = UDim2.new(1, -(SPACING.xl + SPACING.lg + 80), 1, -SPACING.xl),
		Position = UDim2.new(0, SPACING.xl, 0, SPACING.md),
		BackgroundTransparency = 1,
		Text = text,
		Font = FONT.DISPLAY,
		TextSize = textSize,
		TextColor3 = THEME.TEXT,
		TextXAlignment = Enum.TextXAlignment.Left,
		TextYAlignment = Enum.TextYAlignment.Center,
		TextWrapped = true,
		TextTruncate = Enum.TextTruncate.AtEnd,
		ZIndex = 16,
		Parent = frame,
	})

	-- Progress dots container
	local dotsFrame = create("Frame", {
		Name = "ProgressDots",
		Size = UDim2.new(0, TOTAL_STEPS * SPACING.sm + (TOTAL_STEPS - 1) * SPACING.xs, 0, SPACING.sm),
		Position = UDim2.new(1, -(SPACING.md + TOTAL_STEPS * SPACING.sm + (TOTAL_STEPS - 1) * SPACING.xs), 0, SPACING.md),
		BackgroundTransparency = 1,
		ZIndex = 16,
		Parent = frame,
	})
	create("UIListLayout", {
		FillDirection = Enum.FillDirection.Horizontal,
		HorizontalAlignment = Enum.HorizontalAlignment.Left,
		VerticalAlignment = Enum.VerticalAlignment.Center,
		Padding = UDim.new(0, SPACING.xs),
		Parent = dotsFrame,
	})
	for i = 1, TOTAL_STEPS do
		local dot = create("Frame", {
			Name = "Dot" .. i,
			Size = UDim2.new(0, SPACING.sm, 0, SPACING.sm),
			BackgroundColor3 = dotColor(i, step),
			BorderSizePixel = 0,
			ZIndex = 17,
			Parent = dotsFrame,
		})
		addCorner(dot, 999)
	end

	return frame
end

-- ══════════════════════════════════════════════
-- BUILD INFO BANNER
-- ══════════════════════════════════════════════
local function buildInfoBanner(pageName, text, pageHolder, accentColor, live)
	local accent = accentColor or THEME.GOLD
	local textSize = rSize(18, 15)

	local frame = create("Frame", {
		Name = "PageTipBanner",
		Size = UDim2.new(1, -SPACING.lg, 0, INFO_H),
		Position = UDim2.new(0, SPACING.sm, 0, OFFSCREEN_Y),
		AnchorPoint = Vector2.new(0, 0),
		BackgroundColor3 = tint(THEME.PANEL, accent, 0.14),
		BorderSizePixel = 0,
		ZIndex = 15,
		ClipsDescendants = true,
		Parent = pageHolder,
	})
	addCorner(frame, 8)
	create("UIStroke", {
		Color = tint(THEME.BORDER, accent, 0.30),
		Thickness = 1,
		Parent = frame,
	})

	-- Left accent bar
	local accentBar = create("Frame", {
		Name = "AccentBar",
		Size = UDim2.new(0, SPACING.sm, 0, INFO_H - SPACING.lg),
		Position = UDim2.new(0, SPACING.sm, 0.5, 0),
		AnchorPoint = Vector2.new(0, 0.5),
		BackgroundColor3 = accent,
		BorderSizePixel = 0,
		ZIndex = 16,
		Parent = frame,
	})
	addCorner(accentBar, 999)

	-- Main text label
	create("TextLabel", {
		Name = "TipText",
		Size = UDim2.new(1, -(SPACING.xl + SPACING.lg + 28 + SPACING.sm), 0, INFO_H - SPACING.lg),
		Position = UDim2.new(0, SPACING.xl, 0.5, 0),
		AnchorPoint = Vector2.new(0, 0.5),
		BackgroundTransparency = 1,
		Text = text,
		Font = FONT.HEADING,
		TextSize = textSize,
		TextColor3 = THEME.SOFT,
		TextXAlignment = Enum.TextXAlignment.Left,
		TextYAlignment = Enum.TextYAlignment.Center,
		TextWrapped = true,
		ZIndex = 16,
		Parent = frame,
	})

	-- X dismiss button
	local xBtn = create("TextButton", {
		Name = "DismissBtn",
		Size = UDim2.new(0, 28, 0, 28),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -SPACING.sm, 0.5, 0),
		BackgroundColor3 = tint(THEME.BG, THEME.MUTED, 0.08),
		BorderSizePixel = 0,
		Text = "x",
		Font = FONT.BODY,
		TextSize = 14,
		TextColor3 = THEME.MUTED,
		ZIndex = 16,
		Parent = frame,
	})
	addCorner(xBtn, 999)
	xBtn.Activated:Connect(function()
		PageTips.dismiss(pageName, live)
	end)

	-- Tap on card body also dismisses
	local bodyBtn = create("TextButton", {
		Name = "BodyTap",
		Size = UDim2.new(1, -28 - SPACING.sm, 1, 0),
		Position = UDim2.new(0, 0, 0, 0),
		BackgroundTransparency = 1,
		Text = "",
		ZIndex = 16,
		Parent = frame,
	})
	bodyBtn.Activated:Connect(function()
		PageTips.dismiss(pageName, live)
	end)

	return frame
end

-- ══════════════════════════════════════════════
-- UPDATE PROGRESS DOTS
-- ══════════════════════════════════════════════
local function updateProgressDots(frame, step)
	local dotsFrame = frame:FindFirstChild("ProgressDots")
	if not dotsFrame then return end
	for i = 1, TOTAL_STEPS do
		local dot = dotsFrame:FindFirstChild("Dot" .. i)
		if dot then
			dot.BackgroundColor3 = dotColor(i, step)
		end
	end
end

-- ══════════════════════════════════════════════
-- PUBLIC API
-- ══════════════════════════════════════════════

function PageTips.onNavigate(pageName, pageHolder, live, State, accentColor, refs)
	-- Lazy require to avoid circular dependency
	local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
	local step = Tutorial.getTutorialStep(State, live)

	-- Destroy existing tip
	if _autoDismissThread then task.cancel(_autoDismissThread); _autoDismissThread = nil end
	if _currentTip and _currentTip.Parent then
		_currentTip:Destroy()
		_currentTip = nil
		_currentMode = nil
	end

	_currentPage = pageName
	accentColor = accentColor or THEME.GOLD

	-- Store references for updateTutorial / showReactiveMessage
	_storedPageHolder = pageHolder
	_storedRefs = refs
	_storedState = State
	_storedLive = live

	-- nil step = intro not seen yet, show nothing
	if not step then return end

	if step <= TOTAL_STEPS then
		-- Tutorial mode — build immediately (caller handles delay)
		local onTarget = (TUTORIAL_TARGETS[step] == pageName)
		local text = onTarget and TUTORIAL_ON_TARGET[step] or TUTORIAL_OFF_TARGET[step]
		local frame = buildTutorialBanner(text, step, pageHolder, refs)
		_currentTip = frame
		_currentMode = "tutorial"
		animateIn(frame)
		scheduleAutoDismiss()
	else
		-- Info mode (tutorial done) — check persistent State first, then session cache
		local tipsSeen = (State.Flags and State.Flags.TipsSeen) or {}
		live.pageTipsSeen = live.pageTipsSeen or {}
		if tipsSeen[pageName] or live.pageTipsSeen[pageName] then return end
		if not PAGE_TIP_TEXT[pageName] then return end
		-- Mark as seen IMMEDIATELY so navigating away and back won't re-show
		live.pageTipsSeen[pageName] = true
		-- Persist to server so tip won't reappear on rejoin either
		if refs and refs.FireAction then
			refs.FireAction({Type = "DismissTip", Page = pageName})
		end
		local frame = buildInfoBanner(pageName, PAGE_TIP_TEXT[pageName], pageHolder, accentColor, live)
		_currentTip = frame
		_currentMode = "info"
		animateIn(frame)
		scheduleAutoDismiss(7)
	end
end

function PageTips.updateTutorial(step)
	if not _storedPageHolder then return end
	if step > TOTAL_STEPS then
		PageTips.destroy()
		return
	end

	local onTarget = (TUTORIAL_TARGETS[step] == _currentPage)
	local text = onTarget and TUTORIAL_ON_TARGET[step] or TUTORIAL_OFF_TARGET[step]

	if _currentTip and _currentTip.Parent and _currentMode == "tutorial" then
		-- Update existing tutorial banner with fade transition
		local tipText = _currentTip:FindFirstChild("TipText")
		if tipText then
			fadeTextTransition(tipText, text)
		end
		updateProgressDots(_currentTip, step)
	else
		-- No banner or wrong mode — create fresh
		if _currentTip and _currentTip.Parent then
			_currentTip:Destroy()
		end
		local frame = buildTutorialBanner(text, step, _storedPageHolder, _storedRefs)
		_currentTip = frame
		_currentMode = "tutorial"
		animateIn(frame)
	end
	scheduleAutoDismiss()
end

function PageTips.dismiss(pageName, live)
	if _autoDismissThread then task.cancel(_autoDismissThread); _autoDismissThread = nil end
	live.pageTipsSeen = live.pageTipsSeen or {}
	live.pageTipsSeen[pageName] = true
	-- Persist to server so tip doesn't reappear on rejoin
	if _storedRefs and _storedRefs.FireAction then
		_storedRefs.FireAction({Type = "DismissTip", Page = pageName})
	end

	if _currentTip and _currentTip.Parent then
		local tip = _currentTip
		_currentTip = nil
		_currentMode = nil
		animateOut(tip)
	end
end

function PageTips.markTutorialPagesSeen(live)
	live.pageTipsSeen = live.pageTipsSeen or {}
	live.pageTipsSeen.Fight = true
	live.pageTipsSeen.Train = true
	live.pageTipsSeen.Jobs = true
	live.pageTipsSeen.Rerolls = true
end

function PageTips.showReactiveMessage(msg)
	if not (_currentTip and _currentTip.Parent and _currentMode == "tutorial") then
		-- No banner visible — try to create one if we have stored refs
		if _storedPageHolder and _storedState and _storedLive then
			local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
			local currentStep = Tutorial.getTutorialStep(_storedState, _storedLive)
			if currentStep and currentStep <= TOTAL_STEPS then
				PageTips.updateTutorial(currentStep)
			end
		end
		-- Still no banner? Give up silently
		if not (_currentTip and _currentTip.Parent and _currentMode == "tutorial") then return end
	end
	local tipText = _currentTip:FindFirstChild("TipText")
	if not tipText then return end
	-- Update dots immediately to new step
	if _storedState and _storedLive then
		local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
		local newStep = Tutorial.getTutorialStep(_storedState, _storedLive)
		if newStep then
			updateProgressDots(_currentTip, newStep)
		end
	end
	fadeTextTransition(tipText, msg)
	scheduleAutoDismiss()
	-- After reactive message, update banner to show new step text
	task.delay(2.5, function()
		if _currentMode == "tutorial" and _storedState and _storedLive then
			local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
			local currentStep = Tutorial.getTutorialStep(_storedState, _storedLive)
			if currentStep then
				PageTips.updateTutorial(currentStep)
			end
		end
	end)
end

function PageTips.destroy()
	if _autoDismissThread then task.cancel(_autoDismissThread); _autoDismissThread = nil end
	if _currentTip and _currentTip.Parent then
		_currentTip:Destroy()
	end
	_currentTip = nil
	_currentMode = nil
end

return PageTips