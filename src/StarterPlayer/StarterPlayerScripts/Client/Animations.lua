-- Animations.lua (ModuleScript -- StarterPlayerScripts/Client)
-- Screen animation functions extracted from UIBuilder.lua lines 8143-8501.
-- showKillFlash, showBossEntrance, showPhase2Banner, showEquipDropFlyIn,
-- showScreenVignette.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))

local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint
local fmt = Utils.fmt
local makeFrame = UIComponents.makeFrame
local addCorner = UIComponents.addCorner

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local Animations = {}

local _seenBosses = {}

function Animations.showKillFlash(isBoss)
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then return end
	local _old = gui:FindFirstChild("KillFlash")
	if _old then _old:Destroy() end
	local flashColor = isBoss and THEME.GOLD or THEME.RED
	local flash = Instance.new("Frame")
	flash.Name = "KillFlash"
	flash.Size = UDim2.fromScale(1, 1)
	flash.BackgroundColor3 = flashColor
	flash.BackgroundTransparency = isBoss and 0.03 or 0.06
	flash.ZIndex = 80
	flash.Parent = gui
	TweenService:Create(flash, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 1}):Play()
	task.delay(0.34, function() if flash and flash.Parent then flash:Destroy() end end)
end

function Animations.showBossEntrance(bossName, arcName, bossIntro, onComplete)
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then
		if onComplete then onComplete() end
		return
	end
	local _old = gui:FindFirstChild("BossEntranceOverlay")
	if _old then _old:Destroy() end

	-- Track repeat encounters for faster skip
	local isRepeat = _seenBosses[bossName] or false
	_seenBosses[bossName] = true

	local overlay = Instance.new("Frame")
	overlay.Name = "BossEntranceOverlay"
	overlay.Size = UDim2.fromScale(1, 1)
	overlay.BackgroundColor3 = THEME.BG
	overlay.BackgroundTransparency = 1
	overlay.ZIndex = 90
	overlay.Active = true
	overlay.Parent = gui
	local redStroke = Instance.new("UIStroke")
	redStroke.Color = THEME.RED
	redStroke.Thickness = 3
	redStroke.Transparency = 1
	redStroke.Parent = overlay
	local arcLbl = Instance.new("TextLabel")
	arcLbl.AnchorPoint = Vector2.new(0.5, 0.5)
	arcLbl.Position = UDim2.new(0.5, 0, 0.38, 0)
	arcLbl.Size = UDim2.new(0.85, 0, 0, 28)
	arcLbl.BackgroundTransparency = 1
	arcLbl.TextColor3 = THEME.AMBER
	arcLbl.TextTransparency = 1
	arcLbl.Font = FONT.DISPLAY
	arcLbl.TextSize = 18
	arcLbl.Text = (arcName ~= "" and arcName:upper() .. "  \226\128\148  " or "") .. "BOSS ENCOUNTER"
	arcLbl.TextXAlignment = Enum.TextXAlignment.Center
	arcLbl.ZIndex = 91
	arcLbl.Parent = overlay
	local nameLbl = Instance.new("TextLabel")
	nameLbl.AnchorPoint = Vector2.new(0.5, 0.5)
	nameLbl.Position = UDim2.new(0.5, 0, 0.50, 0)
	nameLbl.Size = UDim2.new(0.90, 0, 0, 82)
	nameLbl.BackgroundTransparency = 1
	nameLbl.TextColor3 = THEME.RED
	nameLbl.TextTransparency = 1
	nameLbl.Font = FONT.DISPLAY
	nameLbl.TextSize = 58
	nameLbl.Text = bossName:upper()
	nameLbl.TextXAlignment = Enum.TextXAlignment.Center
	nameLbl.ZIndex = 91
	nameLbl.Parent = overlay

	-- Tap-to-skip state
	local _skipReady = false
	local _skipped = false
	task.delay(isRepeat and 0.3 or 1.0, function()
		_skipReady = true
	end)
	overlay.InputBegan:Connect(function(input)
		if not _skipReady or _skipped then return end
		if input.UserInputType == Enum.UserInputType.MouseButton1
			or input.UserInputType == Enum.UserInputType.Touch then
			_skipped = true
			local tOut = TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			TweenService:Create(overlay,   tOut, {BackgroundTransparency = 1}):Play()
			TweenService:Create(arcLbl,    tOut, {TextTransparency = 1}):Play()
			TweenService:Create(nameLbl,   tOut, {TextTransparency = 1}):Play()
			TweenService:Create(redStroke, tOut, {Transparency = 1}):Play()
			task.delay(0.25, function()
				if overlay and overlay.Parent then overlay:Destroy() end
				if bossIntro and bossIntro ~= "" then
					Animations._showBossIntroText(bossIntro, onComplete)
				elseif onComplete then
					onComplete()
				end
			end)
		end
	end)

	-- Animate in
	TweenService:Create(overlay, TweenInfo.new(0.20), {BackgroundTransparency = 0.48}):Play()
	TweenService:Create(redStroke, TweenInfo.new(0.24), {Transparency = 0.20}):Play()
	TweenService:Create(arcLbl, TweenInfo.new(0.28, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{TextTransparency = 0.10}):Play()
	task.delay(0.14, function()
		if not overlay.Parent then return end
		TweenService:Create(nameLbl, TweenInfo.new(0.42, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{TextTransparency = 0}):Play()
	end)

	-- Auto-fade after delay (reduced for repeat encounters, skipped if player tapped)
	task.delay(isRepeat and 0.8 or 2.0, function()
		if _skipped then return end
		if not overlay.Parent then return end
		local tOut = TweenInfo.new(0.42, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		TweenService:Create(overlay,   tOut, {BackgroundTransparency = 1}):Play()
		TweenService:Create(arcLbl,    tOut, {TextTransparency = 1}):Play()
		TweenService:Create(nameLbl,   tOut, {TextTransparency = 1}):Play()
		TweenService:Create(redStroke, tOut, {Transparency = 1}):Play()
		task.delay(0.48, function()
			if overlay and overlay.Parent then overlay:Destroy() end
			-- After name entrance fades out, show boss intro text if provided
			if bossIntro and bossIntro ~= "" then
				Animations._showBossIntroText(bossIntro, onComplete)
			elseif onComplete then
				onComplete()
			end
		end)
	end)
end

function Animations._showBossIntroText(bossIntro, onComplete)
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then
		if onComplete then onComplete() end
		return
	end
	local _old = gui:FindFirstChild("BossIntroOverlay")
	if _old then _old:Destroy() end

	-- Dark overlay
	local overlay = Instance.new("Frame")
	overlay.Name = "BossIntroOverlay"
	overlay.Size = UDim2.fromScale(1, 1)
	overlay.BackgroundColor3 = THEME.BG
	overlay.BackgroundTransparency = 1
	overlay.ZIndex = 92
	overlay.Parent = gui

	-- Card container -- centered, max 80% width
	local card = Instance.new("Frame")
	card.Name = "IntroCard"
	card.AnchorPoint = Vector2.new(0.5, 0.5)
	card.Position = UDim2.new(0.5, 0, 0.5, 0)
	card.Size = UDim2.new(0.80, 0, 0, 0)
	card.AutomaticSize = Enum.AutomaticSize.Y
	card.BackgroundColor3 = THEME.CARD
	card.BackgroundTransparency = 1
	card.ZIndex = 93
	card.Parent = overlay
	Instance.new("UICorner", card).CornerRadius = UDim.new(0, 10)
	local cardStroke = Instance.new("UIStroke", card)
	cardStroke.Color = THEME.GOLD
	cardStroke.Thickness = 2
	cardStroke.Transparency = 1
	local cardPadding = Instance.new("UIPadding", card)
	cardPadding.PaddingTop = UDim.new(0, 18)
	cardPadding.PaddingBottom = UDim.new(0, 18)
	cardPadding.PaddingLeft = UDim.new(0, 20)
	cardPadding.PaddingRight = UDim.new(0, 20)
	local cardLayout = Instance.new("UIListLayout", card)
	cardLayout.SortOrder = Enum.SortOrder.LayoutOrder
	cardLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	cardLayout.Padding = UDim.new(0, 12)

	-- Gold accent line at top
	local accentLine = Instance.new("Frame", card)
	accentLine.Size = UDim2.new(0.40, 0, 0, 2)
	accentLine.BackgroundColor3 = THEME.GOLD
	accentLine.BackgroundTransparency = 1
	accentLine.BorderSizePixel = 0
	accentLine.LayoutOrder = 1
	accentLine.ZIndex = 94

	-- Boss intro text
	local introTxtSize = 14
	local introLbl = Instance.new("TextLabel", card)
	introLbl.Size = UDim2.new(1, 0, 0, 0)
	introLbl.AutomaticSize = Enum.AutomaticSize.Y
	introLbl.BackgroundTransparency = 1
	introLbl.TextColor3 = THEME.WHITE
	introLbl.TextTransparency = 1
	introLbl.Font = FONT.BODY
	introLbl.TextSize = introTxtSize
	introLbl.Text = bossIntro
	introLbl.TextWrapped = true
	introLbl.TextXAlignment = Enum.TextXAlignment.Center
	introLbl.TextYAlignment = Enum.TextYAlignment.Center
	introLbl.LineHeight = 1.3
	introLbl.LayoutOrder = 2
	introLbl.ZIndex = 94

	-- "Click to continue" prompt
	local tapLbl = Instance.new("TextLabel", card)
	tapLbl.Size = UDim2.new(1, 0, 0, 18)
	tapLbl.BackgroundTransparency = 1
	tapLbl.TextColor3 = THEME.MUTED
	tapLbl.TextTransparency = 1
	tapLbl.Font = FONT.BODY
	tapLbl.TextSize = 14
	tapLbl.Text = "Click to continue"
	tapLbl.TextXAlignment = Enum.TextXAlignment.Center
	tapLbl.LayoutOrder = 3
	tapLbl.ZIndex = 94

	-- Fade in overlay + card contents
	TweenService:Create(overlay, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 0.40}):Play()
	TweenService:Create(card, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 0.05}):Play()
	TweenService:Create(cardStroke, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Transparency = 0.20}):Play()
	TweenService:Create(accentLine, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 0.15}):Play()
	TweenService:Create(introLbl, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{TextTransparency = 0}):Play()
	TweenService:Create(tapLbl, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{TextTransparency = 0.40}):Play()

	-- Wait for player tap to dismiss
	local dismissed = false
	local inputConn
	local touchConn

	local function dismiss()
		if dismissed then return end
		dismissed = true
		if inputConn then inputConn:Disconnect() end
		if touchConn then touchConn:Disconnect() end

		-- Fade out
		local fadeOut = TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		TweenService:Create(overlay, fadeOut, {BackgroundTransparency = 1}):Play()
		TweenService:Create(card, fadeOut, {BackgroundTransparency = 1}):Play()
		TweenService:Create(cardStroke, fadeOut, {Transparency = 1}):Play()
		TweenService:Create(accentLine, fadeOut, {BackgroundTransparency = 1}):Play()
		TweenService:Create(introLbl, fadeOut, {TextTransparency = 1}):Play()
		TweenService:Create(tapLbl, fadeOut, {TextTransparency = 1}):Play()
		task.delay(0.28, function()
			if overlay and overlay.Parent then overlay:Destroy() end
			if onComplete then onComplete() end
		end)
	end

	-- Listen for mouse click or keyboard press
	inputConn = UserInputService.InputBegan:Connect(function(input, gameProcessed)
		if input.UserInputType == Enum.UserInputType.MouseButton1
			or input.UserInputType == Enum.UserInputType.Touch
			or input.UserInputType == Enum.UserInputType.Keyboard then
			dismiss()
		end
	end)

	-- Also allow tapping the overlay itself (mobile safety net)
	touchConn = overlay.InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.Touch
			or input.UserInputType == Enum.UserInputType.MouseButton1 then
			dismiss()
		end
	end)
end

function Animations.showPhase2Banner()
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then return end
	local _old = gui:FindFirstChild("Phase2Banner")
	if _old then _old:Destroy() end
	local overlay = Instance.new("Frame")
	overlay.Name = "Phase2Banner"
	overlay.Size = UDim2.fromScale(1, 1)
	overlay.BackgroundColor3 = THEME.BG
	overlay.BackgroundTransparency = 1
	overlay.ZIndex = 88
	overlay.Parent = gui
	local _p2Stroke = Instance.new("UIStroke")
	_p2Stroke.Color = THEME.RED
	_p2Stroke.Thickness = 4
	_p2Stroke.Transparency = 1
	_p2Stroke.Parent = overlay
	local p2Lbl = Instance.new("TextLabel")
	p2Lbl.AnchorPoint = Vector2.new(0.5, 0.5)
	p2Lbl.Position = UDim2.new(0.5, 0, 0.44, 0)
	p2Lbl.Size = UDim2.new(0.72, 0, 0, 68)
	p2Lbl.BackgroundTransparency = 1
	p2Lbl.TextColor3 = THEME.RED
	p2Lbl.TextTransparency = 1
	p2Lbl.Font = FONT.DISPLAY
	p2Lbl.TextSize = 54
	p2Lbl.Text = "PHASE 2"
	p2Lbl.TextXAlignment = Enum.TextXAlignment.Center
	p2Lbl.ZIndex = 89
	p2Lbl.Parent = overlay
	local p2Sub = Instance.new("TextLabel")
	p2Sub.AnchorPoint = Vector2.new(0.5, 0.5)
	p2Sub.Position = UDim2.new(0.5, 0, 0.57, 0)
	p2Sub.Size = UDim2.new(0.65, 0, 0, 22)
	p2Sub.BackgroundTransparency = 1
	p2Sub.TextColor3 = THEME.ORANGE
	p2Sub.TextTransparency = 1
	p2Sub.Font = FONT.HEADING
	p2Sub.TextSize = 16
	p2Sub.Text = "The enemy isn't done yet."
	p2Sub.TextXAlignment = Enum.TextXAlignment.Center
	p2Sub.ZIndex = 89
	p2Sub.Parent = overlay
	-- Animate in
	TweenService:Create(overlay,   TweenInfo.new(0.18), {BackgroundTransparency = 0.58}):Play()
	TweenService:Create(_p2Stroke, TweenInfo.new(0.22), {Transparency = 0.12}):Play()
	TweenService:Create(p2Lbl, TweenInfo.new(0.28, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {TextTransparency = 0}):Play()
	task.delay(0.14, function()
		if not p2Sub.Parent then return end
		TweenService:Create(p2Sub, TweenInfo.new(0.22), {TextTransparency = 0.10}):Play()
	end)
	-- Hold 1.8s then fade out
	task.delay(1.8, function()
		if not overlay.Parent then return end
		local _tOut = TweenInfo.new(0.36, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		TweenService:Create(overlay,   _tOut, {BackgroundTransparency = 1}):Play()
		TweenService:Create(p2Lbl,     _tOut, {TextTransparency = 1}):Play()
		TweenService:Create(p2Sub,     _tOut, {TextTransparency = 1}):Play()
		TweenService:Create(_p2Stroke, _tOut, {Transparency = 1}):Play()
		task.delay(0.42, function()
			if overlay and overlay.Parent then overlay:Destroy() end
		end)
	end)
end

function Animations.showEquipDropFlyIn(itemText)
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then return end
	local _old = gui:FindFirstChild("EquipDropCard")
	if _old then _old:Destroy() end
	local card = Instance.new("Frame")
	card.Name = "EquipDropCard"
	card.Size = UDim2.new(0, 350, 0, 68)
	card.AnchorPoint = Vector2.new(1, 0)
	card.Position = UDim2.new(1, 370, 0, 88)
	card.BackgroundColor3 = tint(THEME.CARD_ALT, THEME.AMBER, 0.30)
	card.BackgroundTransparency = 0
	card.ZIndex = 50
	card.Parent = gui
	Instance.new("UICorner", card).CornerRadius = UDim.new(0, 14)
	local stroke = Instance.new("UIStroke", card)
	stroke.Color = THEME.AMBER
	stroke.Thickness = 1.5
	local edge = Instance.new("Frame", card)
	edge.Size = UDim2.new(0, 4, 1, -16)
	edge.Position = UDim2.new(0, 0, 0, 8)
	edge.BackgroundColor3 = THEME.AMBER
	edge.ZIndex = 51
	Instance.new("UICorner", edge).CornerRadius = UDim.new(1, 0)
	local kicker = Instance.new("TextLabel", card)
	kicker.Text = "\226\154\161  ITEM DROP!"
	kicker.Font = FONT.HEADING
	kicker.TextSize = 14
	kicker.TextColor3 = THEME.AMBER
	kicker.BackgroundTransparency = 1
	kicker.Position = UDim2.new(0, 16, 0, 8)
	kicker.Size = UDim2.new(1, -32, 0, 14)
	kicker.TextXAlignment = Enum.TextXAlignment.Left
	kicker.ZIndex = 51
	local nameText = itemText:match("^(.-)%s+%[") or itemText:match("^(.-)!") or itemText
	local nameLbl = Instance.new("TextLabel", card)
	nameLbl.Text = nameText
	nameLbl.Font = FONT.DISPLAY
	nameLbl.TextSize = 19
	nameLbl.TextColor3 = THEME.WHITE
	nameLbl.BackgroundTransparency = 1
	nameLbl.Position = UDim2.new(0, 16, 0, 26)
	nameLbl.Size = UDim2.new(1, -32, 0, 26)
	nameLbl.TextXAlignment = Enum.TextXAlignment.Left
	nameLbl.ZIndex = 51
	TweenService:Create(card, TweenInfo.new(0.28, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{Position = UDim2.new(1, -14, 0, 88)}):Play()
	task.delay(2.6, function()
		if card and card.Parent then
			TweenService:Create(card, TweenInfo.new(0.24, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
				{Position = UDim2.new(1, 370, 0, 88)}):Play()
			task.delay(0.28, function()
				if card and card.Parent then card:Destroy() end
			end)
		end
	end)
end

-- showBountyNewspaper removed (replaced by toast + particles in StateWatcher)

function Animations.showScreenVignette(hpFraction, _live)
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then return end
	if hpFraction == nil then
		-- Combat ended -- remove vignette
		_live.vignetteId = (_live.vignetteId or 0) + 1
		local _v = gui:FindFirstChild("CombatVignette")
		if _v then _v:Destroy() end
		return
	end
	local _v = gui:FindFirstChild("CombatVignette")
	if not _v then
		-- Container (transparent)
		_v = Instance.new("Frame")
		_v.Name = "CombatVignette"
		_v.Size = UDim2.fromScale(1, 1)
		_v.BackgroundTransparency = 1
		_v.ZIndex = 14
		_v.Parent = gui
		-- 4 gradient edge panels (top/bottom/left/right)
		local function makeVigEdge(pos, size, rot)
			local ef = Instance.new("Frame", _v)
			ef.Size = size; ef.Position = pos
			ef.BackgroundColor3 = THEME.RED
			ef.BackgroundTransparency = 1
			ef.BorderSizePixel = 0; ef.ZIndex = 14
			local g = Instance.new("UIGradient", ef)
			g.Rotation = rot
			g.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0),
				NumberSequenceKeypoint.new(0.65, 0.6),
				NumberSequenceKeypoint.new(1, 1),
			})
		end
		makeVigEdge(UDim2.new(0,0,0,0),    UDim2.new(1,0,0.08,0), 90)   -- top
		makeVigEdge(UDim2.new(0,0,0.92,0), UDim2.new(1,0,0.08,0), 270)  -- bottom
		makeVigEdge(UDim2.new(0,0,0,0),    UDim2.new(0.05,0,1,0), 0)    -- left
		makeVigEdge(UDim2.new(0.95,0,0,0), UDim2.new(0.05,0,1,0), 180)  -- right
	end
	_live.vignetteId = (_live.vignetteId or 0) + 1
	local _myVId = _live.vignetteId
	local function setVigTransp(t, dur)
		local ti = TweenInfo.new(dur or 0.35, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
		for _, ef in ipairs(_v:GetChildren()) do
			if ef:IsA("Frame") then
				TweenService:Create(ef, ti, {BackgroundTransparency = t}):Play()
			end
		end
	end
	if hpFraction < 0.25 then
		-- Low HP: subtle edge pulse, capped at 15 cycles (~27s) to prevent fatigue
		task.spawn(function()
			local cycles = 0
			while cycles < 15 and _myVId == _live.vignetteId and _v and _v.Parent do
				setVigTransp(0.60, 0.80)
				task.wait(0.90)
				if _myVId ~= _live.vignetteId then break end
				setVigTransp(0.88, 0.80)
				task.wait(0.90)
				cycles += 1
			end
		end)
	else
		setVigTransp(1, 0.30)
	end
end

function Animations.showStepComplete(parent)
	task.spawn(function()
		local container = Instance.new("Frame")
		container.Name = "StepCompleteOverlay"
		container.Size = UDim2.fromScale(1, 1)
		container.AnchorPoint = Vector2.new(0.5, 0.5)
		container.Position = UDim2.fromScale(0.5, 0.5)
		container.BackgroundColor3 = Color3.new(0, 0, 0)
		container.BackgroundTransparency = 0.5
		container.ZIndex = 10
		container.BorderSizePixel = 0
		container.Parent = parent

		local circle = Instance.new("Frame")
		circle.Size = UDim2.fromOffset(40, 40)
		circle.AnchorPoint = Vector2.new(0.5, 0.5)
		circle.Position = UDim2.fromScale(0.5, 0.5)
		circle.BackgroundColor3 = THEME.GREEN
		circle.BorderSizePixel = 0
		circle.ZIndex = 11
		circle.Parent = container
		Instance.new("UICorner", circle).CornerRadius = UDim.new(0, 999)

		local check = Instance.new("TextLabel")
		check.Text = "\226\156\147"
		check.TextColor3 = THEME.WHITE
		check.Font = FONT.HEADING
		check.TextSize = 22
		check.Size = UDim2.fromScale(1, 1)
		check.BackgroundTransparency = 1
		check.ZIndex = 12
		check.Parent = circle

		local scale = Instance.new("UIScale")
		scale.Scale = 0
		scale.Parent = circle

		-- Pop in
		TweenService:Create(scale,
			TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{Scale = 1.2}):Play()
		task.wait(0.25)

		-- Settle
		TweenService:Create(scale,
			TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Scale = 1.0}):Play()
		task.wait(0.15)

		-- Hold
		task.wait(0.3)

		-- Fade out
		TweenService:Create(container,
			TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{BackgroundTransparency = 1}):Play()
		TweenService:Create(circle,
			TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{BackgroundTransparency = 1}):Play()
		task.wait(0.2)

		if container and container.Parent then container:Destroy() end
	end)
end

-- Reusable particle utilities (Frame-based, works in ScreenGui)

-- Burst: emit N particles from a point, flying outward and fading
function Animations.burstParticles(parent, config)
	if not (parent and parent.Parent) then return end
	local c = config or {}
	local count = c.Count or 12
	local origin = c.Origin or UDim2.new(0.5, 0, 0.5, 0)
	local color1 = c.Color or THEME.GOLD
	local color2 = c.ColorAlt or color1:Lerp(Color3.new(1, 1, 1), 0.4)
	local minSz = c.MinSize or 6
	local maxSz = c.MaxSize or 16
	local minDist = c.MinDist or 60
	local maxDist = c.MaxDist or 200
	local dur = c.Duration or 0.8
	local easing = c.Easing or Enum.EasingStyle.Quad
	local yBias = c.YBias or 0
	local zIdx = c.ZIndex or 103

	for i = 1, count do
		task.delay((i - 1) * (dur / count / 3), function()
			if not (parent and parent.Parent) then return end
			local sz = math.random(minSz, maxSz)
			local p = Instance.new("Frame")
			p.Size = UDim2.new(0, sz, 0, sz)
			p.AnchorPoint = Vector2.new(0.5, 0.5)
			p.Position = origin
			p.BackgroundColor3 = (math.random() < 0.60) and color1 or color2
			p.BackgroundTransparency = 0.05
			p.BorderSizePixel = 0
			p.ZIndex = zIdx
			p.Parent = parent
			Instance.new("UICorner", p).CornerRadius = UDim.new(1, 0)
			local angle = (i / count) * math.pi * 2 + math.random() * 0.7
			local dist = math.random(minDist, maxDist)
			local yOff = (math.random() < 0.4) and yBias or 0
			TweenService:Create(p, TweenInfo.new(dur, easing, Enum.EasingDirection.Out), {
				Position = UDim2.new(
					origin.X.Scale, origin.X.Offset + math.floor(math.cos(angle) * dist),
					origin.Y.Scale, origin.Y.Offset + math.floor(math.sin(angle) * dist) + yOff
				),
				BackgroundTransparency = 1,
			}):Play()
			task.delay(dur + 0.05, function() if p and p.Parent then p:Destroy() end end)
		end)
	end
end

-- Ambient: slow-floating upward sparkle particles (loops while parent exists)
function Animations.ambientSparkle(parent, color)
	if not (parent and parent.Parent) then return end
	local sparkleColor = color or THEME.GOLD
	local zIdx = parent.ZIndex + 1
	local active = true
	parent:GetPropertyChangedSignal("Parent"):Connect(function()
		if not parent.Parent then active = false end
	end)
	task.spawn(function()
		while active and parent and parent.Parent do
			for i = 1, 4 do
				task.delay(i * 0.3, function()
					if not active or not (parent and parent.Parent) then return end
					local sz = math.random(3, 6)
					local p = Instance.new("Frame")
					p.Size = UDim2.new(0, sz, 0, sz)
					p.AnchorPoint = Vector2.new(0.5, 0.5)
					p.Position = UDim2.new(math.random() * 0.8 + 0.1, 0, 0.9, 0)
					p.BackgroundColor3 = sparkleColor
					p.BackgroundTransparency = 0.3
					p.BorderSizePixel = 0
					p.ZIndex = zIdx
					p.Parent = parent
					Instance.new("UICorner", p).CornerRadius = UDim.new(1, 0)
					TweenService:Create(p, TweenInfo.new(2.0 + math.random() * 1.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut), {
						Position = UDim2.new(p.Position.X.Scale + (math.random() - 0.5) * 0.2, 0, -0.1, 0),
						BackgroundTransparency = 1,
					}):Play()
					task.delay(3.0, function() if p and p.Parent then p:Destroy() end end)
				end)
			end
			task.wait(3.2)
		end
	end)
end

-- Floating wisps: N particles drift upward with infinite looping tweens
function Animations.createFloatingWisps(parent, config)
	if not (parent and parent.Parent) then return end
	local c = config or {}
	local count    = c.Count or 12
	local accent   = c.Color
	local rRange   = c.ColorR
	local gRange   = c.ColorG
	local bRange   = c.ColorB
	local minSz    = c.MinSize or 3
	local maxSz    = c.MaxSize or 6
	local zIdx     = c.ZIndex or 1
	local startY   = c.StartYRange or {30, 95}
	local driftPct = c.DriftDist or {15, 35}
	local durRange = c.DriftDur or {6, 12}
	local startT   = c.StartTransp or {50, 75}
	local endT     = c.EndTransp or {70, 90}

	-- Auto-derive RGB ranges from single accent color
	if accent and not rRange then
		local r = math.floor(accent.R * 255)
		local g = math.floor(accent.G * 255)
		local b = math.floor(accent.B * 255)
		rRange = {math.max(0, r - 30), math.min(255, r + 30)}
		gRange = {math.max(0, g - 30), math.min(255, g + 30)}
		bRange = {math.max(0, b - 30), math.min(255, b + 30)}
	end
	rRange = rRange or {180, 230}
	gRange = gRange or {190, 240}
	bRange = bRange or {200, 255}

	for _pi = 1, count do
		local sz = math.random(minSz, maxSz)
		local pX = math.random(5, 95) / 100
		local pStartY = math.random(startY[1], startY[2]) / 100
		local wisp = Instance.new("Frame")
		wisp.Size = UDim2.new(0, sz, 0, sz)
		wisp.Position = UDim2.new(pX, 0, pStartY, 0)
		wisp.BackgroundColor3 = Color3.fromRGB(
			math.random(rRange[1], rRange[2]),
			math.random(gRange[1], gRange[2]),
			math.random(bRange[1], bRange[2])
		)
		wisp.BackgroundTransparency = math.random(startT[1], startT[2]) / 100
		wisp.BorderSizePixel = 0
		wisp.ZIndex = zIdx
		wisp.Parent = parent
		Instance.new("UICorner", wisp).CornerRadius = UDim.new(1, 0)
		local driftDur = math.random(durRange[1] * 10, durRange[2] * 10) / 10
		local driftDist = math.random(driftPct[1], driftPct[2]) / 100
		TweenService:Create(wisp,
			TweenInfo.new(driftDur, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{
				Position = UDim2.new(pX + math.random(-5, 5) / 100, 0, pStartY - driftDist, 0),
				BackgroundTransparency = math.random(endT[1], endT[2]) / 100,
			}
		):Play()
	end
end

-- REUSABLE ANIMATION UTILITIES

-- Stagger children entrance: cards slide up + fade in, 0.03s apart
function Animations.staggerEntrance(parent, delay, duration)
	delay = delay or 0.03
	duration = duration or 0.25
	local children = {}
	for _, child in ipairs(parent:GetChildren()) do
		if child:IsA("GuiObject") and not child:IsA("UIListLayout") and not child:IsA("UIPadding") and not child:IsA("UIGridLayout") then
			table.insert(children, child)
		end
	end
	-- Sort by LayoutOrder or Position.Y
	table.sort(children, function(a, b)
		if a.LayoutOrder ~= b.LayoutOrder then return a.LayoutOrder < b.LayoutOrder end
		return a.Position.Y.Offset < b.Position.Y.Offset
	end)
	for i, child in ipairs(children) do
		local targetPos = child.Position
		local targetTransparency = child.BackgroundTransparency
		child.BackgroundTransparency = 1
		child.Position = targetPos + UDim2.new(0, 0, 0, 6)
		task.delay((i - 1) * delay, function()
			if child and child.Parent then
				TweenService:Create(child, TweenInfo.new(duration, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
					BackgroundTransparency = targetTransparency,
					Position = targetPos,
				}):Play()
				-- Also fade in text children
				-- Use 0.99 instead of 1: TweenService cannot tween TextTransparency
				-- from exactly 1->0 in deferred contexts (known Roblox bug)
				for _, textChild in ipairs(child:GetDescendants()) do
					if textChild:IsA("TextLabel") or textChild:IsA("TextButton") then
						local origTransp = textChild.TextTransparency
						textChild.TextTransparency = 0.99
						TweenService:Create(textChild, TweenInfo.new(duration, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
							TextTransparency = origTransp,
						}):Play()
					end
				end
			end
		end)
	end
end

-- Stat floater: "+5 ATK" rises from an element and fades (with pop-in)
function Animations.statFloater(parent, text, color, duration, size)
	if not (parent and parent.Parent) then return end
	duration = duration or 0.8
	color = color or THEME.GOLD
	size = size or 16
	local floater = Instance.new("TextLabel")
	floater.Text = text
	floater.TextSize = size
	floater.Font = FONT.DISPLAY
	floater.TextColor3 = color
	floater.TextStrokeColor3 = THEME.BG
	floater.TextStrokeTransparency = 0.20
	floater.BackgroundTransparency = 1
	floater.Size = UDim2.new(1, 0, 0, size + 6)
	floater.Position = UDim2.new(0, 0, 0, -8)
	floater.AnchorPoint = Vector2.new(0.5, 1)
	floater.ZIndex = 50
	floater.Parent = parent
	-- Pop-in: scale 0.6 -> 1.1 -> 1.0
	local popScale = Instance.new("UIScale", floater)
	popScale.Scale = 0.6
	TweenService:Create(popScale, TweenInfo.new(0.10, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{Scale = 1.1}):Play()
	task.delay(0.12, function()
		if popScale and popScale.Parent then
			TweenService:Create(popScale, TweenInfo.new(0.06), {Scale = 1.0}):Play()
		end
	end)
	-- Rise + fade
	TweenService:Create(floater, TweenInfo.new(duration, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
		Position = UDim2.new(0, 0, 0, -(size + 32)),
		TextTransparency = 1,
		TextStrokeTransparency = 1,
	}):Play()
	task.delay(duration + 0.1, function()
		if floater and floater.Parent then floater:Destroy() end
	end)
end

-- Inline toast: pill appears inside a card, shows text, fades out
function Animations.inlineToast(parent, text, color, duration)
	duration = duration or 1.5
	color = color or THEME.GOLD
	local pill = Instance.new("Frame")
	pill.BackgroundColor3 = color:Lerp(THEME.BG, 0.60)
	pill.Size = UDim2.new(0.4, 0, 0, 24)
	pill.Position = UDim2.new(0.10, 0, 0.50, -12)
	pill.AnchorPoint = Vector2.new(0, 0.5)
	pill.ZIndex = 20
	pill.Parent = parent
	local corner = Instance.new("UICorner", pill)
	corner.CornerRadius = UDim.new(0, 999)
	local stroke = Instance.new("UIStroke", pill)
	stroke.Color = color
	stroke.Thickness = 1
	local lbl = Instance.new("TextLabel")
	lbl.Text = text
	lbl.TextSize = 14
	lbl.Font = FONT.DISPLAY
	lbl.TextColor3 = color
	lbl.BackgroundTransparency = 1
	lbl.Size = UDim2.new(1, 0, 1, 0)
	lbl.TextXAlignment = Enum.TextXAlignment.Center
	lbl.ZIndex = 21
	lbl.Parent = pill
	-- Slide in
	local targetPos = pill.Position
	pill.Position = targetPos + UDim2.new(-0.05, 0, 0, 0)
	pill.BackgroundTransparency = 0.3
	TweenService:Create(pill, TweenInfo.new(0.2, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
		Position = targetPos,
		BackgroundTransparency = 0,
	}):Play()
	-- Fade out after duration
	task.delay(duration - 0.4, function()
		if pill and pill.Parent then
			TweenService:Create(pill, TweenInfo.new(0.4), {BackgroundTransparency = 1}):Play()
			TweenService:Create(lbl, TweenInfo.new(0.4), {TextTransparency = 1}):Play()
			TweenService:Create(stroke, TweenInfo.new(0.4), {Transparency = 1}):Play()
			task.delay(0.5, function() if pill and pill.Parent then pill:Destroy() end end)
		end
	end)
end

-- Glow pulse: border briefly glows bright then fades back
function Animations.glowPulse(element, color, duration)
	duration = duration or 0.5
	color = color or THEME.WHITE
	local stroke = element:FindFirstChildOfClass("UIStroke")
	if not stroke then return end
	local origColor = stroke.Color
	local origThickness = stroke.Thickness
	TweenService:Create(stroke, TweenInfo.new(0.1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
		Color = color,
		Thickness = origThickness + 2,
	}):Play()
	task.delay(0.12, function()
		if stroke and stroke.Parent then
			TweenService:Create(stroke, TweenInfo.new(duration - 0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				Color = origColor,
				Thickness = origThickness,
			}):Play()
		end
	end)
end

-- Number counter: animates a label from value A to value B
function Animations.countTo(label, fromVal, toVal, duration, formatFn)
	duration = duration or 0.5
	formatFn = formatFn or function(n) return tostring(math.floor(n)) end
	local startTime = os.clock()
	local conn
	conn = game:GetService("RunService").Heartbeat:Connect(function()
		if not label or not label.Parent then conn:Disconnect(); return end
		local elapsed = os.clock() - startTime
		local t = math.min(1, elapsed / duration)
		-- Ease out
		t = 1 - (1 - t) ^ 2
		local current = fromVal + (toVal - fromVal) * t
		label.Text = formatFn(current)
		if t >= 1 then conn:Disconnect() end
	end)
end

-- SHARED HEARTBEAT FRAME-LOOP (auto-connect/disconnect)
-- All per-frame animations (shake, spring, typewriter, bezier)
-- share a single Heartbeat connection for performance.

local _activeFrameAnims = {}
local _frameConn = nil

local function _ensureFrameLoop()
	if _frameConn then return end
	_frameConn = RunService.Heartbeat:Connect(function(dt)
		local i = 1
		while i <= #_activeFrameAnims do
			local anim = _activeFrameAnims[i]
			if anim.dead or not (anim.element and anim.element.Parent) then
				table.remove(_activeFrameAnims, i)
			else
				anim:step(dt)
				i += 1
			end
		end
		if #_activeFrameAnims == 0 then
			_frameConn:Disconnect()
			_frameConn = nil
		end
	end)
end

-- Cast Ripple: concentric expanding circles from center
function Animations.castRipple(parent, color, count, maxRadius)
	if not (parent and parent.Parent) then return end
	count = count or 3
	maxRadius = maxRadius or 140
	color = color or THEME.TEAL
	for i = 1, count do
		local delay = (i - 1) * 0.06
		local dur = 0.35 + (i - 1) * 0.05
		local startTransp = 0.25 + (i - 1) * 0.10
		local ringSize = maxRadius * (0.5 + (i / count) * 0.5)
		task.delay(delay, function()
			if not (parent and parent.Parent) then return end
			local ring = Instance.new("Frame")
			ring.Size = UDim2.fromOffset(4, 4)
			ring.AnchorPoint = Vector2.new(0.5, 0.5)
			ring.Position = UDim2.fromScale(0.5, 0.5)
			ring.BackgroundColor3 = color
			ring.BackgroundTransparency = startTransp
			ring.BorderSizePixel = 0
			ring.ZIndex = parent.ZIndex + 3
			ring.Parent = parent
			addCorner(ring, 999)
			TweenService:Create(ring,
				TweenInfo.new(dur, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.fromOffset(ringSize * 2, ringSize * 2), BackgroundTransparency = 1}
			):Play()
			task.delay(dur + 0.05, function()
				if ring and ring.Parent then ring:Destroy() end
			end)
		end)
	end
end

-- Procedural Shake: exponentially decaying random offsets
function Animations.proceduralShake(element, amplitude, decay, duration)
	if not (element and element.Parent) then return end
	amplitude = amplitude or 8
	decay = decay or 5
	duration = duration or 0.5
	local origPos = element.Position
	local elapsed = 0
	local handle = {
		dead = false,
		element = element,
		step = function(self, dt)
			elapsed += dt
			if elapsed >= duration then
				element.Position = origPos
				self.dead = true
				return
			end
			local factor = amplitude * math.exp(-decay * elapsed)
			if factor < 0.5 then
				element.Position = origPos
				self.dead = true
				return
			end
			local ox = (math.random() * 2 - 1) * factor
			local oy = (math.random() * 2 - 1) * factor
			element.Position = UDim2.new(origPos.X.Scale, origPos.X.Offset + ox, origPos.Y.Scale, origPos.Y.Offset + oy)
		end,
	}
	table.insert(_activeFrameAnims, handle)
	_ensureFrameLoop()
	return handle
end

-- Spring Bounce: spring physics on UIScale
function Animations.springBounce(element, displacement, stiffness, damping)
	if not (element and element.Parent) then return end
	displacement = displacement or 0.3
	stiffness = stiffness or 180
	damping = damping or 12
	-- Find or create UIScale
	local scale = element:FindFirstChildOfClass("UIScale")
	if not scale then
		scale = Instance.new("UIScale")
		scale.Parent = element
	end
	local current = 1.0 + displacement
	local velocity = 0
	scale.Scale = current
	local handle = {
		dead = false,
		element = element,
		step = function(self, dt)
			dt = math.min(dt, 0.05)
			local force = -stiffness * (current - 1.0)
			local dampForce = damping * velocity
			velocity += (force - dampForce) * dt
			current += velocity * dt
			if scale and scale.Parent then
				scale.Scale = current
			else
				self.dead = true
				return
			end
			if math.abs(current - 1.0) < 0.005 and math.abs(velocity) < 0.01 then
				scale.Scale = 1.0
				self.dead = true
			end
		end,
	}
	table.insert(_activeFrameAnims, handle)
	_ensureFrameLoop()
	return handle
end

-- Typewriter Text: character-by-character reveal
function Animations.typewriterText(label, text, charDelay, onComplete)
	if not (label and label.Parent) then return end
	charDelay = charDelay or 0.04
	label.Text = text
	label.MaxVisibleGraphemes = 0
	local totalChars = utf8.len(text) or #text
	local revealed = 0
	local handle = {
		dead = false,
		element = label,
		step = function(self, dt)
			revealed += dt / charDelay
			local graphemes = math.min(math.floor(revealed), totalChars)
			if label and label.Parent then
				label.MaxVisibleGraphemes = graphemes
			else
				self.dead = true
				return
			end
			if graphemes >= totalChars then
				label.MaxVisibleGraphemes = -1
				self.dead = true
				if onComplete then onComplete() end
			end
		end,
	}
	table.insert(_activeFrameAnims, handle)
	_ensureFrameLoop()
	return handle
end

-- Bezier Arc: particles following parabolic curves
function Animations.bezierArc(parent, startPos, endPos, arcHeight, count, color, size, stagger, duration)
	if not (parent and parent.Parent) then return end
	count = count or 5
	color = color or THEME.GOLD
	size = size or 7
	stagger = stagger or 0.06
	duration = duration or 0.6
	arcHeight = arcHeight or 80
	-- Bezier control point: midpoint raised by arcHeight
	local midX = (startPos.X + endPos.X) / 2
	local midY = math.min(startPos.Y, endPos.Y) - arcHeight
	local function quadBezier(t, p0, p1, p2)
		return (1 - t) ^ 2 * p0 + 2 * (1 - t) * t * p1 + t ^ 2 * p2
	end
	for i = 1, count do
		local delay = (i - 1) * stagger
		task.delay(delay, function()
			if not (parent and parent.Parent) then return end
			local dot = Instance.new("Frame")
			dot.Size = UDim2.fromOffset(size, size)
			dot.AnchorPoint = Vector2.new(0.5, 0.5)
			dot.Position = UDim2.fromOffset(startPos.X, startPos.Y)
			dot.BackgroundColor3 = i % 2 == 0 and color:Lerp(THEME.WHITE, 0.30) or color
			dot.BackgroundTransparency = 0.05
			dot.BorderSizePixel = 0
			dot.ZIndex = parent.ZIndex + 5
			dot.Parent = parent
			addCorner(dot, 999)
			local elapsed = 0
			local handle = {
				dead = false,
				element = dot,
				step = function(self, dt)
					elapsed += dt
					local t = math.min(1, elapsed / duration)
					local eased = 1 - (1 - t) ^ 2
					local x = quadBezier(eased, startPos.X, midX, endPos.X)
					local y = quadBezier(eased, startPos.Y, midY, endPos.Y)
					dot.Position = UDim2.fromOffset(x, y)
					dot.BackgroundTransparency = t * 0.8
					dot.Size = UDim2.fromOffset(size * (1 - t * 0.4), size * (1 - t * 0.4))
					if t >= 1 then
						self.dead = true
						task.delay(0.05, function() if dot and dot.Parent then dot:Destroy() end end)
					end
				end,
			}
			table.insert(_activeFrameAnims, handle)
			_ensureFrameLoop()
		end)
	end
end

-- Prismatic Shimmer: Heartbeat-driven rainbow color cycling
function Animations.prismaticShimmer(grad)
	if not (grad and grad.Parent) then return end
	local hue = 0
	local handle = {
		dead = false,
		element = grad,
		step = function(self, dt)
			hue = (hue + dt * 0.3) % 1
			if not (grad and grad.Parent) then
				self.dead = true
				return
			end
			local c1 = Color3.fromHSV(hue, 0.7, 1.0)
			local c2 = Color3.fromHSV((hue + 0.33) % 1, 0.7, 1.0)
			local c3 = Color3.fromHSV((hue + 0.66) % 1, 0.7, 1.0)
			grad.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, c1),
				ColorSequenceKeypoint.new(0.5, c2),
				ColorSequenceKeypoint.new(1, c3),
			})
		end,
	}
	table.insert(_activeFrameAnims, handle)
	_ensureFrameLoop()
	return handle
end


-- UNIVERSAL FEEDBACK FUNCTIONS (used across all pages for consistent juice)

-- Track active affordability tweens to prevent stacking
local _affordTweens = {}

-- Number pop: scale + color flash + count-up when a displayed number changes
function Animations.numberPop(label, oldVal, newVal, color, formatFn)
	if not (label and label.Parent) then return end
	if oldVal == newVal then return end
	formatFn = formatFn or function(n) return tostring(math.floor(n)) end
	color = color or THEME.GOLD

	local origColor = label.TextColor3

	if newVal > oldVal then
		-- INCREASE: scale up + color flash + count up
		local scale = label:FindFirstChildOfClass("UIScale")
		local createdScale = false
		if not scale then
			scale = Instance.new("UIScale")
			scale.Parent = label
			createdScale = true
		end
		scale.Scale = 1.0
		TweenService:Create(scale, TweenInfo.new(0.12, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{Scale = 1.15}):Play()
		task.delay(0.14, function()
			if scale and scale.Parent then
				TweenService:Create(scale, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{Scale = 1.0}):Play()
				if createdScale then
					task.delay(0.20, function()
						if scale and scale.Parent then scale:Destroy() end
					end)
				end
			end
		end)
		-- Color flash: accent -> original
		label.TextColor3 = color
		task.delay(0.15, function()
			if label and label.Parent then
				TweenService:Create(label, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{TextColor3 = origColor}):Play()
			end
		end)
	else
		-- DECREASE: brief shake + red flash
		Animations.proceduralShake(label, 3, 8, 0.3)
		label.TextColor3 = THEME.RED
		task.delay(0.15, function()
			if label and label.Parent then
				TweenService:Create(label, TweenInfo.new(0.2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut),
					{TextColor3 = origColor}):Play()
			end
		end)
	end
	-- Count-up from old to new
	local changePct = math.abs(newVal - oldVal) / math.max(1, math.abs(newVal))
	local dur = changePct > 0.1 and 0.5 or 0.3
	Animations.countTo(label, oldVal, newVal, dur, formatFn)
end

-- Affordability glow: breathing border when player can afford something
function Animations.affordabilityGlow(card, canAfford, accentColor)
	if not (card and card.Parent) then return end
	accentColor = accentColor or THEME.GREEN
	local stroke = card:FindFirstChildOfClass("UIStroke")
	if not stroke then return end

	-- Cancel existing glow tween
	local prev = _affordTweens[card]
	if prev then
		prev:Cancel()
		_affordTweens[card] = nil
	end

	if canAfford then
		local origTransp = stroke.Transparency
		local tw = TweenService:Create(stroke,
			TweenInfo.new(1.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{Color = accentColor, Transparency = math.max(0, origTransp - 0.25)})
		tw:Play()
		_affordTweens[card] = tw
	end
end

-- Purchase celebration: tiered feedback for spending currency
function Animations.purchaseCelebration(card, tier, color)
	if not (card and card.Parent) then return end
	tier = tier or "small"
	color = color or THEME.GOLD

	if tier == "small" then
		-- Scale pop 1.04 + glow pulse
		local scale = Instance.new("UIScale", card)
		TweenService:Create(scale, TweenInfo.new(0.12, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{Scale = 1.04}):Play()
		task.delay(0.14, function()
			if scale and scale.Parent then
				TweenService:Create(scale, TweenInfo.new(0.10), {Scale = 1.0}):Play()
				task.delay(0.12, function() if scale and scale.Parent then scale:Destroy() end end)
			end
		end)
		Animations.glowPulse(card, color, 0.4)

	elseif tier == "medium" then
		-- Scale pop 1.06 + 8 particles + glow pulse
		local scale = Instance.new("UIScale", card)
		TweenService:Create(scale, TweenInfo.new(0.15, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{Scale = 1.06}):Play()
		task.delay(0.17, function()
			if scale and scale.Parent then
				TweenService:Create(scale, TweenInfo.new(0.12), {Scale = 1.0}):Play()
				task.delay(0.14, function() if scale and scale.Parent then scale:Destroy() end end)
			end
		end)
		Animations.burstParticles(card, {Count = 8, Color = color, MinSize = 3, MaxSize = 10, MinDist = 20, MaxDist = 60, Duration = 0.5})
		Animations.glowPulse(card, color, 0.5)

	elseif tier == "large" then
		-- Spring bounce + 2-wave particles + glow pulse
		Animations.springBounce(card, 0.12, 180, 12)
		Animations.burstParticles(card, {Count = 14, Color = color, MinSize = 4, MaxSize = 14, MinDist = 30, MaxDist = 90, Duration = 0.7})
		task.delay(0.15, function()
			if card and card.Parent then
				Animations.burstParticles(card, {Count = 8, Color = color:Lerp(Color3.new(1, 1, 1), 0.3), MinSize = 3, MaxSize = 10, MinDist = 25, MaxDist = 70, Duration = 0.5})
			end
		end)
		Animations.glowPulse(card, color, 0.6)
	end
end

-- AMBIENT ANIMATION EFFECTS

-- Ambient twinkle dots -- small glowing circles that flash in and out at random positions
function Animations.createTwinkleStars(parent, config)
	if not (parent and parent.Parent) then return end
	local c = config or {}
	local count = c.Count or (IS_PHONE and 3 or 5)
	local zIdx = c.ZIndex or 3

	local twinkleColors = {
		THEME.WHITE,
		THEME.WHITE:Lerp(THEME.CYAN, 0.15),
		THEME.WHITE:Lerp(THEME.GOLD, 0.12),
		THEME.WHITE:Lerp(THEME.PURPLE, 0.10),
	}

	for i = 1, count do
		local dot = Instance.new("Frame")
		dot.BorderSizePixel = 0
		dot.ZIndex = zIdx
		dot.AnchorPoint = Vector2.new(0.5, 0.5)
		dot.BackgroundTransparency = 1
		dot.Parent = parent
		Instance.new("UICorner", dot).CornerRadius = UDim.new(0, 999)

		local function twinkleCycle()
			if not (dot and dot.Parent) then return end

			local sz = math.random(3, 7)
			local color = twinkleColors[math.random(1, #twinkleColors)]

			dot.Size = UDim2.new(0, sz, 0, sz)
			dot.Position = UDim2.new(math.random(5, 95) / 100, 0, math.random(5, 95) / 100, 0)
			dot.BackgroundColor3 = color
			dot.BackgroundTransparency = 1

			-- Phase 1: Fade in (0.15s)
			local fadeIn = TweenService:Create(dot,
				TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{ BackgroundTransparency = 0.10 }
			)
			fadeIn:Play()

			fadeIn.Completed:Connect(function()
				if not (dot and dot.Parent) then return end

				-- Phase 2: Hold bright (0.2-0.5s)
				local holdDur = 0.2 + math.random() * 0.3
				local hold = TweenService:Create(dot,
					TweenInfo.new(holdDur, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut),
					{ BackgroundTransparency = 0.15 }
				)
				hold:Play()

				hold.Completed:Connect(function()
					if not (dot and dot.Parent) then return end

					-- Phase 3: Fade out (0.25s)
					local fadeOut = TweenService:Create(dot,
						TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
						{ BackgroundTransparency = 1.0 }
					)
					fadeOut:Play()

					fadeOut.Completed:Connect(function()
						if not (dot and dot.Parent) then return end

						-- Phase 4: Wait (3-8s) before next twinkle
						local waitDur = 3 + math.random() * 5
						local waitTween = TweenService:Create(dot,
							TweenInfo.new(waitDur, Enum.EasingStyle.Linear, Enum.EasingDirection.In),
							{ BackgroundTransparency = 1.0 }
						)
						waitTween:Play()
						waitTween.Completed:Connect(function()
							twinkleCycle()
						end)
					end)
				end)
			end)
		end

		-- Stagger start
		local staggerDur = math.random() * 4
		local stagger = TweenService:Create(dot,
			TweenInfo.new(staggerDur, Enum.EasingStyle.Linear, Enum.EasingDirection.In),
			{ BackgroundTransparency = 1.0 }
		)
		stagger:Play()
		stagger.Completed:Connect(function() twinkleCycle() end)
	end
end

-- Slow-moving cosmic dust particles that drift across the screen
function Animations.createDriftingParticles(parent, config)
	if not (parent and parent.Parent) then return end
	local c = config or {}
	local count = c.Count or (IS_PHONE and 6 or 10)
	local zIdx = c.ZIndex or 2

	for i = 1, count do
		local sz = math.random(2, 4)
		local particle = Instance.new("Frame")
		particle.Size = UDim2.new(0, sz, 0, sz)
		particle.AnchorPoint = Vector2.new(0.5, 0.5)
		particle.BackgroundColor3 = THEME.WHITE:Lerp(THEME.CYAN, math.random() * 0.15)
		particle.BackgroundTransparency = 0.45 + math.random() * 0.25  -- 0.45-0.70
		particle.BorderSizePixel = 0
		particle.ZIndex = zIdx
		particle.Parent = parent
		Instance.new("UICorner", particle).CornerRadius = UDim.new(0, 999)

		-- Start at random position on right portion of screen
		local startY = math.random(5, 95) / 100

		local function startDrift()
			if not (particle and particle.Parent) then return end

			-- Reset to right side at random Y
			local newY = math.random(5, 95) / 100
			particle.Position = UDim2.new(1.05, 0, newY, 0)  -- Just off right edge

			-- Drift from right to left over 25-45s
			local driftDur = 25 + math.random() * 20
			-- Slight diagonal: end Y shifts by +/-10%
			local endY = newY + (math.random() - 0.5) * 0.20

			local driftTween = TweenService:Create(particle,
				TweenInfo.new(driftDur, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut),
				{ Position = UDim2.new(-0.05, 0, endY, 0) }
			)
			driftTween:Play()

			-- Subtle transparency breathing during drift
			TweenService:Create(particle,
				TweenInfo.new(3 + math.random() * 2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{ BackgroundTransparency = particle.BackgroundTransparency + 0.20 }
			):Play()

			driftTween.Completed:Connect(function()
				startDrift()  -- Reset and drift again
			end)
		end

		-- Stagger: start each particle at a random point in its first drift
		particle.Position = UDim2.new(math.random(5, 100) / 100, 0, startY, 0)
		local initialDrift = 15 + math.random() * 15
		local initTween = TweenService:Create(particle,
			TweenInfo.new(initialDrift, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut),
			{ Position = UDim2.new(-0.05, 0, startY + (math.random() - 0.5) * 0.15, 0) }
		)
		initTween:Play()
		initTween.Completed:Connect(function() startDrift() end)
	end
end

-- Single shooting star that streaks across the screen and self-destructs
function Animations.createShootingStar(parent, config)
	if not (parent and parent.Parent) then return end
	local c = config or {}
	local color      = c.Color or THEME.WHITE
	local dur        = c.Duration or 0.8
	local tailLen    = c.TailLength or 60
	local sz         = c.Size or 3
	local zIdx       = c.ZIndex or 3
	local startPos   = c.StartPos
	local endPos     = c.EndPos

	-- Randomize positions if not provided
	if not startPos or not endPos then
		local goRight = math.random() > 0.5
		if goRight then
			startPos = startPos or UDim2.new(math.random(0, 30) / 100, 0, math.random(0, 20) / 100, 0)
			endPos = endPos or UDim2.new(math.random(70, 100) / 100, 0, math.random(40, 80) / 100, 0)
		else
			startPos = startPos or UDim2.new(math.random(70, 100) / 100, 0, math.random(0, 20) / 100, 0)
			endPos = endPos or UDim2.new(math.random(0, 30) / 100, 0, math.random(40, 80) / 100, 0)
		end
	end

	-- Compute rotation from start to end
	local absSize = parent.AbsoluteSize
	local dx = (endPos.X.Scale - startPos.X.Scale) * absSize.X + (endPos.X.Offset - startPos.X.Offset)
	local dy = (endPos.Y.Scale - startPos.Y.Scale) * absSize.Y + (endPos.Y.Offset - startPos.Y.Offset)
	local angle = math.deg(math.atan2(dy, dx))

	-- Streak frame
	local streak = Instance.new("Frame")
	streak.Size = UDim2.new(0, tailLen, 0, sz)
	streak.AnchorPoint = Vector2.new(1, 0.5)
	streak.Position = startPos
	streak.Rotation = angle
	streak.BackgroundColor3 = color
	streak.BackgroundTransparency = 0
	streak.BorderSizePixel = 0
	streak.ZIndex = zIdx
	streak.Parent = parent
	Instance.new("UICorner", streak).CornerRadius = UDim.new(0, 999)

	-- Gradient: leading edge opaque, trailing edge transparent
	local grad = Instance.new("UIGradient")
	grad.Transparency = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 1),
		NumberSequenceKeypoint.new(0.7, 0.3),
		NumberSequenceKeypoint.new(1, 0),
	})
	grad.Parent = streak

	-- Animate position and fade
	TweenService:Create(streak,
		TweenInfo.new(dur, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
		{ Position = endPos }
	):Play()
	TweenService:Create(streak,
		TweenInfo.new(dur, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
		{ BackgroundTransparency = 1 }
	):Play()

	-- Clean up after animation completes
	task.delay(dur + 0.05, function()
		if streak and streak.Parent then streak:Destroy() end
	end)
end

-- STATUS EFFECT VISUAL OVERLAYS (used by PageFight on buff/debuff cards)

-- Creates a visual overlay on a card for a status effect type.
-- Returns a handle with :stop() to cancel all tweens and destroy overlay elements.
function Animations.applyStatusOverlay(card, effectType, _config)
	if not (card and card.Parent) then return {stop = function() end} end

	local _tweens = {}
	local _elements = {}
	local _stopped = false

	local function _addTween(tw)
		if _stopped then return end
		table.insert(_tweens, tw)
		tw:Play()
	end

	local function _addElement(el)
		if _stopped then return end
		table.insert(_elements, el)
	end

	-- Helper: create small rising/falling dots
	local function _makeDot(dotColor, dotSize, startYFrac, dirUp)
		if _stopped then return end
		local dot = Instance.new("Frame")
		dot.Size = UDim2.fromOffset(dotSize, dotSize)
		dot.AnchorPoint = Vector2.new(0.5, 0.5)
		local startX = math.random(15, 85) / 100
		dot.Position = UDim2.new(startX, 0, startYFrac, 0)
		dot.BackgroundColor3 = dotColor
		dot.BackgroundTransparency = 0.25
		dot.BorderSizePixel = 0
		dot.ZIndex = card.ZIndex + 2
		dot.Parent = card
		addCorner(dot, 999)
		_addElement(dot)
		local endY = dirUp and (startYFrac - 0.25 - math.random() * 0.15) or (startYFrac + 0.25 + math.random() * 0.15)
		local dur = 1.8 + math.random() * 1.2
		local driftTw = TweenService:Create(dot,
			TweenInfo.new(dur, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, false),
			{
				Position = UDim2.new(startX + (math.random() - 0.5) * 0.08, 0, endY, 0),
				BackgroundTransparency = 1,
			})
		_addTween(driftTw)
		-- Restart dot at origin when it fades out
		driftTw.Completed:Connect(function()
			if not _stopped and dot and dot.Parent then
				dot.Position = UDim2.new(math.random(15, 85) / 100, 0, startYFrac, 0)
				dot.BackgroundTransparency = 0.25
				local reTw = TweenService:Create(dot,
					TweenInfo.new(dur, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, false),
					{
						Position = UDim2.new(startX + (math.random() - 0.5) * 0.08, 0, endY, 0),
						BackgroundTransparency = 1,
					})
				_addTween(reTw)
			end
		end)
	end

	if effectType == "Poison" then
		-- Green tint pulse on card background
		local origBG = card.BackgroundColor3
		_addTween(TweenService:Create(card,
			TweenInfo.new(1.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{BackgroundColor3 = origBG:Lerp(THEME.GREEN, 0.18)}))
		-- 3 small green dots drifting upward
		for _i = 1, 3 do
			task.delay(_i * 0.4, function()
				_makeDot(THEME.GREEN, 3, 0.90, true)
			end)
		end

	elseif effectType == "Burn" then
		-- Orange/red flicker on card background
		local origBG = card.BackgroundColor3
		local redTarget = origBG:Lerp(THEME.RED, 0.22)
		local amberTarget = origBG:Lerp(THEME.AMBER, 0.22)
		-- Fast alternating flicker using chained tweens
		local flickerAlive = true
		card.Destroying:Connect(function() flickerAlive = false end)
		local function _flickerCycle()
			if _stopped or not flickerAlive or not (card and card.Parent) then return end
			local tw1 = TweenService:Create(card,
				TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut),
				{BackgroundColor3 = redTarget})
			_addTween(tw1)
			tw1.Completed:Connect(function()
				if _stopped or not flickerAlive or not (card and card.Parent) then return end
				local tw2 = TweenService:Create(card,
					TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut),
					{BackgroundColor3 = amberTarget})
				_addTween(tw2)
				tw2.Completed:Connect(function()
					_flickerCycle()
				end)
			end)
		end
		_flickerCycle()
		-- 2-3 small orange dots rising
		for _i = 1, 3 do
			task.delay(_i * 0.3, function()
				_makeDot(THEME.AMBER, 3, 0.85, true)
			end)
		end

	elseif effectType == "Freeze" then
		-- Blue tint (stays)
		local origBG = card.BackgroundColor3
		_addTween(TweenService:Create(card,
			TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{BackgroundColor3 = origBG:Lerp(THEME.CYAN, 0.22)}))
		-- Card jitters (tiny Position offset, rapid 0.1s tweens)
		local origPos = card.Position
		_addTween(TweenService:Create(card,
			TweenInfo.new(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1, true),
			{Position = UDim2.new(origPos.X.Scale, origPos.X.Offset + 1, origPos.Y.Scale, origPos.Y.Offset - 1)}))

	elseif effectType == "Stun" then
		-- Small yellow circles orbiting above card
		for _i = 1, 3 do
			local orb = Instance.new("Frame")
			orb.Size = UDim2.fromOffset(6, 6)
			orb.AnchorPoint = Vector2.new(0.5, 0.5)
			orb.BackgroundColor3 = THEME.GOLD
			orb.BackgroundTransparency = 0.15
			orb.BorderSizePixel = 0
			orb.ZIndex = card.ZIndex + 3
			orb.Parent = card
			addCorner(orb, 999)
			_addElement(orb)
			-- Orbit using chained position tweens (circle approximation via 4 waypoints)
			local orbRadius = 18
			local orbCenterX = 0.5
			local orbCenterYOff = -8
			local phase = (_i - 1) * (math.pi * 2 / 3)
			local orbAlive = true
			card.Destroying:Connect(function() orbAlive = false end)
			local function _orbitStep(p)
				if _stopped or not orbAlive or not (orb and orb.Parent) then return end
				local angle = p * math.pi * 2 + phase
				local tx = orbCenterX
				local txOff = math.floor(math.cos(angle) * orbRadius)
				local tyOff = orbCenterYOff + math.floor(math.sin(angle) * orbRadius * 0.5)
				local tw = TweenService:Create(orb,
					TweenInfo.new(0.5, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut),
					{Position = UDim2.new(tx, txOff, 0, tyOff)})
				_addTween(tw)
				tw.Completed:Connect(function()
					_orbitStep((p + 0.25) % 1)
				end)
			end
			_orbitStep(_i * 0.25)
		end

	elseif effectType == "Bleed" then
		-- Red tint pulse (slower, 2s cycle)
		local origBG = card.BackgroundColor3
		_addTween(TweenService:Create(card,
			TweenInfo.new(2.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{BackgroundColor3 = origBG:Lerp(THEME.RED, 0.20)}))
		-- Small red dots falling from card top
		for _i = 1, 3 do
			task.delay(_i * 0.5, function()
				_makeDot(THEME.RED, 3, 0.10, false)
			end)
		end
	end

	local handle = {}
	handle.stop = function()
		_stopped = true
		for _, tw in ipairs(_tweens) do
			tw:Cancel()
		end
		for _, el in ipairs(_elements) do
			if el and el.Parent then el:Destroy() end
		end
		_tweens = {}
		_elements = {}
	end

	return handle
end

-- ATTACK LUNGE
-- Card lunges toward target direction then snaps back with a bounce.
-- direction: "left" (player attacking enemy) or "right" (enemy attacking player)
-- distance: pixels to lunge (default 18)
-- duration: total lunge+return time (default 0.25)
function Animations.attackLunge(card, direction, distance, duration)
	if not (card and card.Parent) then return end
	distance = distance or 18
	duration = duration or 0.25
	local origPos = card.Position
	local sign = direction == "left" and -1 or 1
	local lungePos = UDim2.new(origPos.X.Scale, origPos.X.Offset + sign * distance, origPos.Y.Scale, origPos.Y.Offset)
	local lungeTime = duration * 0.35
	local returnTime = duration * 0.65
	local lungeTw = TweenService:Create(card,
		TweenInfo.new(lungeTime, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Position = lungePos})
	lungeTw:Play()
	lungeTw.Completed:Connect(function()
		if not (card and card.Parent) then return end
		TweenService:Create(card,
			TweenInfo.new(returnTime, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{Position = origPos}):Play()
	end)
end

-- TURN INDICATOR
-- Brief text flash between turns: slams in, holds, fades out.
-- parent: combat overlay or page frame
-- text: "YOUR ATTACK" / "ENEMY STRIKES"
-- color: accent color
-- yScale: vertical position (0-1 scale, default 0.45)
-- duration: total visible time (default 0.6)
function Animations.turnIndicator(parent, text, color, yScale, duration)
	if not (parent and parent.Parent) then return end
	yScale = yScale or 0.45
	duration = duration or 0.6
	local lbl = Instance.new("TextLabel")
	lbl.Text = text
	lbl.TextSize = 20
	lbl.Font = FONT.DISPLAY
	lbl.TextColor3 = color
	lbl.TextStrokeColor3 = THEME.BG
	lbl.TextStrokeTransparency = 0.10
	lbl.BackgroundTransparency = 1
	lbl.TextTransparency = 1
	lbl.AnchorPoint = Vector2.new(0.5, 0.5)
	lbl.Position = UDim2.new(0.5, 0, yScale - 0.03, 0)
	lbl.Size = UDim2.new(0.6, 0, 0, 28)
	lbl.ZIndex = 55
	lbl.TextXAlignment = Enum.TextXAlignment.Center
	lbl.Parent = parent
	-- Slam in: scale up + fade in + slide to final position
	local slamTime = duration * 0.20
	local holdTime = duration * 0.50
	local fadeTime = duration * 0.30
	TweenService:Create(lbl, TweenInfo.new(slamTime, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{TextTransparency = 0, TextStrokeTransparency = 0.10, Position = UDim2.new(0.5, 0, yScale, 0)}):Play()
	task.delay(slamTime + holdTime, function()
		if lbl and lbl.Parent then
			TweenService:Create(lbl, TweenInfo.new(fadeTime, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
				{TextTransparency = 1, TextStrokeTransparency = 1}):Play()
		end
	end)
	task.delay(duration + 0.05, function()
		if lbl and lbl.Parent then lbl:Destroy() end
	end)
end

-- IMPACT FLASH: white/colored flash + expanding ring from impact point
-- Creates a satisfying hit impact visual centered on the given parent.
-- color: impact color (default THEME.WHITE)
-- flashTransp: starting transparency of flash (default 0.60)
-- ringColor: expanding ring color (default same as color)
-- duration: total effect time (default 0.35)
function Animations.impactFlash(parent, color, flashTransp, ringColor, duration)
	if not (parent and parent.Parent) then return end
	color = color or THEME.WHITE
	flashTransp = flashTransp or 0.60
	ringColor = ringColor or color
	duration = duration or 0.35

	-- Flash overlay (fills parent, fades out)
	local flash = Instance.new("Frame")
	flash.Size = UDim2.fromScale(1, 1)
	flash.BackgroundColor3 = color
	flash.BackgroundTransparency = flashTransp
	flash.BorderSizePixel = 0
	flash.ZIndex = parent.ZIndex + 15
	flash.Parent = parent
	addCorner(flash, 8)
	TweenService:Create(flash, TweenInfo.new(duration, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 1}):Play()
	task.delay(duration + 0.05, function()
		if flash and flash.Parent then flash:Destroy() end
	end)

	-- Expanding ring from center
	local ring = Instance.new("Frame")
	ring.Size = UDim2.fromOffset(8, 8)
	ring.AnchorPoint = Vector2.new(0.5, 0.5)
	ring.Position = UDim2.fromScale(0.5, 0.5)
	ring.BackgroundTransparency = 1
	ring.BorderSizePixel = 0
	ring.ZIndex = parent.ZIndex + 14
	ring.Parent = parent
	addCorner(ring, 999)
	local ringStroke = Instance.new("UIStroke")
	ringStroke.Color = ringColor
	ringStroke.Thickness = 3
	ringStroke.Transparency = 0.10
	ringStroke.Parent = ring
	TweenService:Create(ring, TweenInfo.new(duration * 0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Size = UDim2.fromOffset(200, 200)}):Play()
	TweenService:Create(ringStroke, TweenInfo.new(duration * 0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Transparency = 1, Thickness = 1}):Play()
	task.delay(duration, function()
		if ring and ring.Parent then ring:Destroy() end
	end)
end

-- KILL EFFECT: dramatic death animation for defeated enemy/player card
-- card: the combat card being "killed"
-- color: death particle color
-- rotation: final rotation angle (default random -15 to 15)
function Animations.killEffect(card, color, rotation)
	if not (card and card.Parent) then return end
	color = color or THEME.RED
	rotation = rotation or math.random(-15, 15)

	-- Phase 1: White flash freeze (0.1s -- impact moment)
	local whiteFlash = Instance.new("Frame")
	whiteFlash.Size = UDim2.fromScale(1, 1)
	whiteFlash.BackgroundColor3 = THEME.WHITE
	whiteFlash.BackgroundTransparency = 0.40
	whiteFlash.BorderSizePixel = 0
	whiteFlash.ZIndex = card.ZIndex + 12
	whiteFlash.Parent = card
	addCorner(whiteFlash, 8)
	TweenService:Create(whiteFlash, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 1}):Play()
	task.delay(0.30, function() if whiteFlash and whiteFlash.Parent then whiteFlash:Destroy() end end)

	-- Phase 2: Shrink + rotate + fade (0.5s)
	task.delay(0.08, function()
		if not (card and card.Parent) then return end
		TweenService:Create(card,
			TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
			{
				Size = UDim2.new(card.Size.X.Scale * 0.75, card.Size.X.Offset, 0, math.floor(card.Size.Y.Offset * 0.75)),
				Rotation = rotation,
				BackgroundTransparency = 1,
			}):Play()
	end)

	-- Phase 3: Burst particles from the card
	Animations.burstParticles(card, {
		Count = 24,
		Color = color,
		ColorAlt = color:Lerp(THEME.WHITE, 0.35),
		MinSize = 4, MaxSize = 14,
		MinDist = 40, MaxDist = 160,
		Duration = 0.7,
	})
	-- Second wave: smaller sparks
	task.delay(0.05, function()
		if card and card.Parent then
			Animations.burstParticles(card, {
				Count = 10,
				Color = THEME.WHITE:Lerp(color, 0.30),
				MinSize = 2, MaxSize = 8,
				MinDist = 20, MaxDist = 80,
				Duration = 0.5,
			})
		end
	end)
end

-- WEAPON-TYPE VFX (visual differentiation per fighting style)

-- SLASH ARC: diagonal line sweeps across target (blade/sword styles)
function Animations.slashArc(parent, color, count)
	if not (parent and parent.Parent) then return end
	color = color or THEME.WHITE
	count = count or 2
	for i = 1, count do
		task.delay((i - 1) * 0.06, function()
			if not (parent and parent.Parent) then return end
			local slash = Instance.new("Frame")
			slash.Size = UDim2.new(0, 3, 1.4, 0)
			slash.AnchorPoint = Vector2.new(0.5, 0.5)
			slash.BackgroundColor3 = color
			slash.BackgroundTransparency = 0.15
			slash.BorderSizePixel = 0
			slash.ZIndex = parent.ZIndex + 20
			-- Random start position and angle
			local xOff = math.random(20, 80) / 100
			slash.Position = UDim2.new(xOff, 0, 0.5, 0)
			slash.Rotation = -45 + math.random(-15, 15) + (i - 1) * 40
			slash.Parent = parent
			-- Gradient for trail effect (sharp leading edge, soft trailing)
			local slGrad = Instance.new("UIGradient", slash)
			slGrad.Rotation = 90
			slGrad.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.3, 0),
				NumberSequenceKeypoint.new(0.6, 0),
				NumberSequenceKeypoint.new(1, 1),
			})
			-- Sweep: scale thin->wide then fade
			TweenService:Create(slash, TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.new(0, 6, 1.4, 0), BackgroundTransparency = 0.05}):Play()
			task.delay(0.12, function()
				if slash and slash.Parent then
					TweenService:Create(slash, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
						{BackgroundTransparency = 1, Size = UDim2.new(0, 1, 1.4, 0)}):Play()
				end
			end)
			task.delay(0.35, function() if slash and slash.Parent then slash:Destroy() end end)
		end)
	end
end

-- IMPACT RING: concentric expanding circles with debris (fist styles)
function Animations.fistImpact(parent, color)
	if not (parent and parent.Parent) then return end
	color = color or THEME.AMBER
	-- Central impact point
	local impactX = 0.45 + math.random() * 0.10
	local impactY = 0.40 + math.random() * 0.15
	-- 3 concentric rings expanding outward
	for i = 1, 3 do
		task.delay((i - 1) * 0.04, function()
			if not (parent and parent.Parent) then return end
			local ring = Instance.new("Frame")
			ring.Size = UDim2.fromOffset(6, 6)
			ring.AnchorPoint = Vector2.new(0.5, 0.5)
			ring.Position = UDim2.new(impactX, 0, impactY, 0)
			ring.BackgroundTransparency = 1
			ring.BorderSizePixel = 0
			ring.ZIndex = parent.ZIndex + 18
			ring.Parent = parent
			addCorner(ring, 999)
			local stroke = Instance.new("UIStroke", ring)
			stroke.Color = i == 1 and color:Lerp(THEME.WHITE, 0.40) or color
			stroke.Thickness = 4 - i
			stroke.Transparency = 0.10
			local maxSz = 60 + i * 40
			TweenService:Create(ring, TweenInfo.new(0.25 + i * 0.05, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.fromOffset(maxSz, maxSz)}):Play()
			TweenService:Create(stroke, TweenInfo.new(0.25 + i * 0.05, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Transparency = 1, Thickness = 0.5}):Play()
			task.delay(0.35 + i * 0.05, function() if ring and ring.Parent then ring:Destroy() end end)
		end)
	end
	-- Small debris dots flying outward from impact
	for j = 1, 6 do
		task.delay(0.02 + j * 0.01, function()
			if not (parent and parent.Parent) then return end
			local sz = math.random(3, 7)
			local dot = Instance.new("Frame")
			dot.Size = UDim2.fromOffset(sz, sz)
			dot.AnchorPoint = Vector2.new(0.5, 0.5)
			dot.Position = UDim2.new(impactX, 0, impactY, 0)
			dot.BackgroundColor3 = j % 2 == 0 and color or color:Lerp(THEME.WHITE, 0.50)
			dot.BackgroundTransparency = 0.10
			dot.BorderSizePixel = 0
			dot.ZIndex = parent.ZIndex + 19
			dot.Parent = parent
			addCorner(dot, 999)
			local angle = (j / 6) * math.pi * 2 + math.random() * 0.5
			local dist = math.random(30, 80)
			TweenService:Create(dot, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				Position = UDim2.new(impactX, math.floor(math.cos(angle) * dist), impactY, math.floor(math.sin(angle) * dist)),
				BackgroundTransparency = 1,
			}):Play()
			task.delay(0.35, function() if dot and dot.Parent then dot:Destroy() end end)
		end)
	end
end

-- SPEED LINES: horizontal streaks across target (kick styles)
function Animations.speedLines(parent, color)
	if not (parent and parent.Parent) then return end
	color = color or THEME.AMBER
	for i = 1, 5 do
		task.delay((i - 1) * 0.02, function()
			if not (parent and parent.Parent) then return end
			local lineH = math.random(2, 4)
			local line = Instance.new("Frame")
			line.Size = UDim2.new(0, 0, 0, lineH)
			line.Position = UDim2.new(0, 0, math.random(15, 85) / 100, 0)
			line.BackgroundColor3 = i <= 2 and color:Lerp(THEME.WHITE, 0.50) or color
			line.BackgroundTransparency = 0.15
			line.BorderSizePixel = 0
			line.ZIndex = parent.ZIndex + 17
			line.Parent = parent
			-- Gradient: sharp left edge, soft right
			local lg = Instance.new("UIGradient", line)
			lg.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.8),
				NumberSequenceKeypoint.new(0.2, 0),
				NumberSequenceKeypoint.new(0.8, 0),
				NumberSequenceKeypoint.new(1, 1),
			})
			-- Streak across
			TweenService:Create(line, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.new(1, 0, 0, lineH)}):Play()
			task.delay(0.15, function()
				if line and line.Parent then
					TweenService:Create(line, TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
						{BackgroundTransparency = 1}):Play()
				end
			end)
			task.delay(0.30, function() if line and line.Parent then line:Destroy() end end)
		end)
	end
end

-- ELEMENTAL GLOW: colored energy flash (fruit/haki elemental attacks)
function Animations.elementalGlow(parent, color, element)
	if not (parent and parent.Parent) then return end
	color = color or THEME.PURPLE
	-- Full-card colored glow overlay
	local glow = Instance.new("Frame")
	glow.Size = UDim2.fromScale(1, 1)
	glow.BackgroundColor3 = color
	glow.BackgroundTransparency = 0.55
	glow.BorderSizePixel = 0
	glow.ZIndex = parent.ZIndex + 16
	glow.Parent = parent
	addCorner(glow, 8)
	-- Radial gradient from center
	local gg = Instance.new("UIGradient", glow)
	gg.Transparency = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 0),
		NumberSequenceKeypoint.new(0.5, 0.3),
		NumberSequenceKeypoint.new(1, 0.8),
	})
	TweenService:Create(glow, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 1}):Play()
	task.delay(0.30, function() if glow and glow.Parent then glow:Destroy() end end)
	-- Element-specific particles
	local particleColor = color:Lerp(THEME.WHITE, 0.30)
	local particleCount = 10
	local yBias = 0
	if element == "Fire" then
		yBias = -20 -- flames rise
	elseif element == "Ice" then
		particleColor = THEME.CYAN:Lerp(THEME.WHITE, 0.40)
	elseif element == "Lightning" then
		particleColor = THEME.GOLD:Lerp(THEME.WHITE, 0.50)
		particleCount = 14
	end
	Animations.burstParticles(parent, {
		Count = particleCount,
		Color = color,
		ColorAlt = particleColor,
		MinSize = 3, MaxSize = 10,
		MinDist = 20, MaxDist = 70,
		Duration = 0.5,
		YBias = yBias,
	})
end

-- COMBO COUNTER (displayed during combat, escalates visually)

function Animations.showComboCounter(parent, comboCount, color)
	if not (parent and parent.Parent) then return end
	if comboCount < 2 then return end
	color = color or THEME.GOLD
	-- Remove old combo display
	local old = parent:FindFirstChild("ComboCounter")
	if old then old:Destroy() end
	-- Scale text/effects with combo count
	local textSize = math.clamp(24 + comboCount * 4, 28, 52)
	local textColor = comboCount >= 8 and THEME.GOLD or (comboCount >= 5 and THEME.AMBER or color)
	local lbl = Instance.new("TextLabel")
	lbl.Name = "ComboCounter"
	lbl.Text = comboCount .. "x COMBO"
	lbl.TextSize = textSize
	lbl.Font = FONT.DISPLAY
	lbl.TextColor3 = textColor
	lbl.TextStrokeColor3 = THEME.BG
	lbl.TextStrokeTransparency = 0.05
	lbl.BackgroundTransparency = 1
	lbl.TextTransparency = 1
	lbl.AnchorPoint = Vector2.new(0.5, 0.5)
	lbl.Position = UDim2.new(0.5, 0, 0.20, 0)
	lbl.Size = UDim2.new(0.6, 0, 0, textSize + 10)
	lbl.ZIndex = 58
	lbl.TextXAlignment = Enum.TextXAlignment.Center
	lbl.Parent = parent
	-- Slam in with scale
	local scale = Instance.new("UIScale", lbl)
	scale.Scale = 1.5
	TweenService:Create(lbl, TweenInfo.new(0.15, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{TextTransparency = 0}):Play()
	TweenService:Create(scale, TweenInfo.new(0.15, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{Scale = 1.0}):Play()
	-- High combo burst particles
	if comboCount >= 4 then
		Animations.burstParticles(parent, {
			Count = math.min(comboCount * 2, 16),
			Color = textColor,
			ColorAlt = textColor:Lerp(THEME.WHITE, 0.30),
			MinSize = 2, MaxSize = 8,
			MinDist = 15, MaxDist = 60,
			Duration = 0.5,
			Origin = UDim2.new(0.5, 0, 0.20, 0),
			ZIndex = 59,
		})
	end
	-- Fade out after hold
	task.delay(0.80, function()
		if lbl and lbl.Parent then
			TweenService:Create(lbl, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
				{TextTransparency = 1, TextStrokeTransparency = 1}):Play()
			task.delay(0.40, function() if lbl and lbl.Parent then lbl:Destroy() end end)
		end
	end)
end

-- STATUS EFFECT TEXT POP (shows "BLEED!", "BURN!" etc on application)

function Animations.statusEffectPop(parent, effectType, color)
	if not (parent and parent.Parent) then return end
	local STATUS_COLORS = {
		Bleed = THEME.RED,
		Burn = THEME.AMBER,
		Poison = THEME.GREEN,
		Freeze = THEME.CYAN,
		Stun = THEME.GOLD,
		Slow = THEME.BLUE,
		Exposed = THEME.AMBER,
		Weakened = THEME.PURPLE,
		Break = THEME.RED,
	}
	color = color or STATUS_COLORS[effectType] or THEME.AMBER
	local text = effectType:upper() .. "!"
	local xOff = 0.15 + math.random() * 0.20
	local yOff = 0.25 + math.random() * 0.20
	local lbl = Instance.new("TextLabel")
	lbl.Text = text
	lbl.TextSize = 22
	lbl.Font = FONT.DISPLAY
	lbl.TextColor3 = color
	lbl.TextStrokeColor3 = THEME.BG
	lbl.TextStrokeTransparency = 0
	lbl.BackgroundTransparency = 1
	lbl.TextTransparency = 1
	lbl.Position = UDim2.new(xOff, 0, yOff, 0)
	lbl.Size = UDim2.new(0, 140, 0, 28)
	lbl.ZIndex = 57
	lbl.Rotation = math.random(-8, 8)
	lbl.TextXAlignment = Enum.TextXAlignment.Center
	lbl.Parent = parent
	-- Pop in
	local sc = Instance.new("UIScale", lbl)
	sc.Scale = 0.5
	TweenService:Create(lbl, TweenInfo.new(0.12, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{TextTransparency = 0}):Play()
	TweenService:Create(sc, TweenInfo.new(0.12, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{Scale = 1.1}):Play()
	task.delay(0.14, function()
		if sc and sc.Parent then
			TweenService:Create(sc, TweenInfo.new(0.08), {Scale = 1.0}):Play()
		end
	end)
	-- Rise + fade
	task.delay(0.50, function()
		if lbl and lbl.Parent then
			local curPos = lbl.Position
			TweenService:Create(lbl, TweenInfo.new(0.50, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				Position = UDim2.new(curPos.X.Scale, curPos.X.Offset, curPos.Y.Scale - 0.06, curPos.Y.Offset),
				TextTransparency = 1,
				TextStrokeTransparency = 1,
			}):Play()
		end
	end)
	task.delay(1.05, function() if lbl and lbl.Parent then lbl:Destroy() end end)
end

--------------------------------------------------------------------------------
-- Currency Flyout Particle System
-- Spawns small golden circles that fly from source to target in a parabolic arc.
-- Usage: Animations.currencyFlyout(sourceFrame, targetFrame, {count, color, duration, onComplete})
--------------------------------------------------------------------------------

local _flyoutOverlay = nil :: ScreenGui?
local _flyoutPool = {} :: {Frame}
local _flyoutPoolSize = 10
local _flyoutPoolReady = false

local function ensureFlyoutPool()
	if _flyoutPoolReady then return end
	_flyoutPoolReady = true

	-- Create a ScreenGui overlay so particles can fly across any UI boundary
	local overlay = Instance.new("ScreenGui")
	overlay.Name = "CurrencyFlyoutOverlay"
	overlay.DisplayOrder = 100
	overlay.IgnoreGuiInset = true
	overlay.ResetOnSpawn = false
	overlay.Parent = playerGui
	_flyoutOverlay = overlay

	for i = 1, _flyoutPoolSize do
		local dot = Instance.new("Frame")
		dot.Name = "FlyoutDot" .. i
		dot.AnchorPoint = Vector2.new(0.5, 0.5)
		dot.Size = UDim2.fromOffset(7, 7)
		dot.BackgroundColor3 = THEME.GOLD
		dot.BackgroundTransparency = 1
		dot.Visible = false
		dot.ZIndex = 101
		dot.Parent = overlay
		addCorner(dot, 999)
		local glow = Instance.new("UIStroke")
		glow.Color = THEME.GOLD
		glow.Thickness = 1
		glow.Transparency = 1
		glow.Parent = dot
		_flyoutPool[i] = dot
	end
end

local _flyoutIdx = 0

local function acquireDot(color: Color3): Frame
	_flyoutIdx = (_flyoutIdx % _flyoutPoolSize) + 1
	local dot = _flyoutPool[_flyoutIdx]
	dot.BackgroundColor3 = color
	dot.BackgroundTransparency = 0
	dot.Visible = true
	dot.Size = UDim2.fromOffset(7, 7)
	-- Reset stroke
	local stroke = dot:FindFirstChildWhichIsA("UIStroke")
	if stroke then
		stroke.Color = color
		stroke.Transparency = 0.4
	end
	return dot
end

local function releaseDot(dot: Frame)
	dot.Visible = false
	dot.BackgroundTransparency = 1
	local stroke = dot:FindFirstChildWhichIsA("UIStroke")
	if stroke then
		stroke.Transparency = 1
	end
end

local function getAbsCenter(frame: GuiObject): Vector2
	local pos = frame.AbsolutePosition
	local sz = frame.AbsoluteSize
	return Vector2.new(pos.X + sz.X * 0.5, pos.Y + sz.Y * 0.5)
end

function Animations.currencyFlyout(sourceFrame: GuiObject, targetFrame: GuiObject, options: {count: number?, color: Color3?, duration: number?, onComplete: (() -> ())?}?)
	ensureFlyoutPool()
	if not _flyoutOverlay or not _flyoutOverlay.Parent then
		_flyoutPoolReady = false
		ensureFlyoutPool()
	end

	local opts = options or {}
	local count = opts.count or 8
	local color = opts.color or THEME.GOLD
	local duration = opts.duration or 0.5
	local onComplete = opts.onComplete

	local scatterDur = duration * 0.2     -- Phase 1: scatter outward
	local arcDur = duration * 0.8         -- Phase 2: arc to target
	local stagger = 0.04                  -- Stagger between each particle

	local srcCenter = getAbsCenter(sourceFrame)
	local landed = 0

	-- Pre-find or create a UIScale on target for micro-pulse
	local targetScale = targetFrame:FindFirstChildWhichIsA("UIScale")
	if not targetScale then
		targetScale = Instance.new("UIScale")
		targetScale.Scale = 1.0
		targetScale.Parent = targetFrame
	end

	for i = 1, count do
		task.delay((i - 1) * stagger, function()
			local dot = acquireDot(color)

			-- Random scatter offset (20-40px in random direction)
			local angle = math.random() * math.pi * 2
			local dist = 20 + math.random() * 20
			local scatterX = math.cos(angle) * dist
			local scatterY = math.sin(angle) * dist

			-- Start at source center
			dot.Position = UDim2.fromOffset(srcCenter.X, srcCenter.Y)

			-- Phase 1: scatter outward
			local scatterPos = UDim2.fromOffset(srcCenter.X + scatterX, srcCenter.Y + scatterY)
			local scatterTween = TweenService:Create(dot,
				TweenInfo.new(scatterDur, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Position = scatterPos})
			scatterTween:Play()

			-- Phase 2: arc to target (starts after scatter completes)
			task.delay(scatterDur, function()
				if not dot or not dot.Parent then return end

				-- Recompute target center in case UI moved
				local tgtCenter = getAbsCenter(targetFrame)
				local startPos = Vector2.new(srcCenter.X + scatterX, srcCenter.Y + scatterY)
				local midX = (startPos.X + tgtCenter.X) * 0.5
				local midY = math.min(startPos.Y, tgtCenter.Y) - 30  -- peak 30px above midline

				-- We use two sequential tweens to create a parabolic arc:
				-- First half: move to the arc peak
				local halfDur = arcDur * 0.5
				local peakPos = UDim2.fromOffset(midX, midY)
				local peakTween = TweenService:Create(dot,
					TweenInfo.new(halfDur, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{Position = peakPos})
				peakTween:Play()

				-- Second half: descend to target
				task.delay(halfDur, function()
					if not dot or not dot.Parent then return end
					local finalPos = UDim2.fromOffset(tgtCenter.X, tgtCenter.Y)
					local descendTween = TweenService:Create(dot,
						TweenInfo.new(halfDur, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
						{Position = finalPos, Size = UDim2.fromOffset(4, 4)})
					descendTween:Play()

					task.delay(halfDur, function()
						if dot and dot.Parent then
							releaseDot(dot)
						end

						-- Micro-pulse target on each particle landing
						if targetScale and targetScale.Parent then
							targetScale.Scale = 1.0
							TweenService:Create(targetScale,
								TweenInfo.new(0.05, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
								{Scale = 1.05}):Play()
							task.delay(0.05, function()
								if targetScale and targetScale.Parent then
									TweenService:Create(targetScale,
										TweenInfo.new(0.05, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
										{Scale = 1.0}):Play()
								end
							end)
						end

						-- Track landing count
						landed = landed + 1
						if landed >= count and onComplete then
							onComplete()
						end
					end)
				end)
			end)
		end)
	end
end

--------------------------------------------------------------------------------
-- Animated Number Count-Up
-- Smoothly animates a TextLabel's displayed number from current to target.
-- Uses a hidden NumberValue + TweenService so Roblox interpolates the value,
-- then formats it every frame via Changed event.
-- Usage: Animations.countUp(label, targetValue, {duration, formatFn, startFrom})
--------------------------------------------------------------------------------
function Animations.countUp(label, targetValue, options)
	if not label or not label.Parent then return end
	local opts = options or {}
	local _dur = opts.duration or 0.6
	local _format = opts.formatFn or function(v) return tostring(math.floor(v)) end

	-- Determine starting value
	local startVal = opts.startFrom
	if startVal == nil then
		-- Try to parse from current text (strip non-numeric chars)
		local cleaned = label.Text:gsub("[^%d%.%-]", "")
		startVal = tonumber(cleaned) or 0
	end

	-- Clean up any previous countUp NumberValue on this label
	local existing = label:FindFirstChild("_countUpVal")
	if existing then existing:Destroy() end

	local numVal = Instance.new("NumberValue")
	numVal.Name = "_countUpVal"
	numVal.Value = startVal
	numVal.Parent = label

	-- Update text on every value change
	local conn = numVal.Changed:Connect(function()
		if label and label.Parent then
			label.Text = _format(numVal.Value)
		end
	end)

	-- Set initial text
	label.Text = _format(startVal)

	-- Tween to target
	local tween = TweenService:Create(numVal,
		TweenInfo.new(_dur, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Value = targetValue})
	tween:Play()
	tween.Completed:Connect(function()
		conn:Disconnect()
		if numVal and numVal.Parent then numVal:Destroy() end
		-- Ensure final value is exact (no floating point drift)
		if label and label.Parent then
			label.Text = _format(targetValue)
		end
	end)
end

return Animations
