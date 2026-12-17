-- UIComponents.lua (ModuleScript -- StarterPlayerScripts/Client)
-- UI factory functions extracted from UIBuilder.lua lines 239-440.
-- makeFrame, makeCard, makeLabel, makeButton, setButtonPalette, setScrollCanvasFromList,
-- refreshMusicState, makeProgressBar, addCorner, addStroke.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local SFX = require(script.Parent:WaitForChild("SFX"))

local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local SPACING = Theme.SPACING
local tint = Theme.tint
local create = Utils.create
local IS_PHONE = GameConstants.IS_PHONE

local UIComponents = {}

local _Animations = nil
function UIComponents.setAnimations(animModule)
	_Animations = animModule
end

function UIComponents.addCorner(parent, radius)
	return create("UICorner", {CornerRadius = UDim.new(0, radius or 8), Parent = parent})
end

function UIComponents.addStroke(parent, color, thickness)
	local t = thickness or 2
	if t <= 1 then t = 1.5 end
	return create("UIStroke", {
		Color = color or THEME.BORDER,
		Thickness = t,
		Parent = parent,
	})
end

-- -- Drop shadow: dark frame behind element for depth --
function UIComponents.addDropShadow(parent, radius, offset, transp)
	local _off = offset or 3
	local shadow = create("Frame", {
		Name = "DropShadow",
		BackgroundColor3 = THEME.BG,
		BackgroundTransparency = transp or 0.55,
		Size = UDim2.new(1, _off * 2, 1, _off * 2),
		Position = UDim2.new(0, _off, 0, _off),
		AnchorPoint = Vector2.new(0, 0),
		ZIndex = parent.ZIndex - 1,
		Parent = parent,
	})
	UIComponents.addCorner(shadow, (radius or 8) + 2)
	return shadow
end

-- -- Inner accent glow: bright accent bleed at top of card --
function UIComponents.addCardGlow(parent, accent, height)
	local _h = height or 24
	local glow = create("Frame", {
		Name = "CardGlow",
		BackgroundColor3 = accent or THEME.GOLD,
		BackgroundTransparency = 0.80,
		Size = UDim2.new(1, 0, 0, _h),
		Position = UDim2.new(0, 0, 0, 0),
		ZIndex = parent.ZIndex + 1,
		Parent = parent,
	})
	UIComponents.addCorner(glow, 8)
	create("UIGradient", {
		Rotation = 180,
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.50),
			NumberSequenceKeypoint.new(0.40, 0.85),
			NumberSequenceKeypoint.new(1, 1),
		}),
		Parent = glow,
	})
	return glow
end

-- -- Edge glow on progress bar fill --
function UIComponents.addBarEdgeGlow(fill, accent)
	local edge = create("Frame", {
		Name = "EdgeGlow",
		BackgroundColor3 = (accent or THEME.GOLD):Lerp(THEME.WHITE, 0.50),
		BackgroundTransparency = 0.30,
		Size = UDim2.new(0, 4, 1, 2),
		Position = UDim2.new(1, -2, 0, -1),
		AnchorPoint = Vector2.new(1, 0),
		ZIndex = fill.ZIndex + 2,
		Parent = fill,
	})
	UIComponents.addCorner(edge, 999)
	-- Breathing glow
	TweenService:Create(edge, TweenInfo.new(1.2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
		{BackgroundTransparency = 0.65}):Play()
	return edge
end

function UIComponents.makeFrame(parent, color)
	return create("Frame", {
		BackgroundColor3 = color or THEME.PANEL,
		BorderSizePixel = 0,
		Parent = parent,
	})
end

function UIComponents.makeCard(parent, color, radius, highlighted)
	local baseColor = color or THEME.PANEL
	local f = UIComponents.makeFrame(parent, baseColor)
	-- redesign card (Kit.card): rounder, near-black outline, lit from the top, a little see-through for the photo behind
	UIComponents.addCorner(f, math.max(radius or 12, 12))
	local stroke, strokeBaseColor
	if highlighted then
		-- Active/highlighted variant: thick accent stroke for visual emphasis
		strokeBaseColor = tint(highlighted, THEME.WHITE, 0.28)
		stroke = UIComponents.addStroke(f, strokeBaseColor, 2.5)
	else
		strokeBaseColor = Color3.fromRGB(4, 7, 15)
		stroke = UIComponents.addStroke(f, strokeBaseColor, 2)
	end
	create("UIGradient", {
		Rotation = 90,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, baseColor:Lerp(THEME.WHITE, 0.08)),
			ColorSequenceKeypoint.new(1, baseColor:Lerp(THEME.BG, 0.4)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.1),
			NumberSequenceKeypoint.new(1, 0.06),
		}),
		Parent = f,
	})
	-- Hover (PC) / Touch press (Phone): brighten border only (no scale -- avoids
	-- entire sections wobbling when makeCard is used as a container)
	local hoverTI = TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
	if IS_PHONE then
		f.InputBegan:Connect(function(inp)
			if inp.UserInputType == Enum.UserInputType.Touch then
				if stroke and stroke.Parent then
					TweenService:Create(stroke, hoverTI,
						{Color = strokeBaseColor:Lerp(THEME.WHITE, 0.30)}):Play()
				end
			end
		end)
		f.InputEnded:Connect(function(inp)
			if inp.UserInputType == Enum.UserInputType.Touch then
				if stroke and stroke.Parent then
					TweenService:Create(stroke, hoverTI, {Color = strokeBaseColor}):Play()
				end
			end
		end)
	else
		f.MouseEnter:Connect(function()
			if stroke and stroke.Parent then
				TweenService:Create(stroke, hoverTI,
					{Color = strokeBaseColor:Lerp(THEME.WHITE, 0.30)}):Play()
			end
		end)
		f.MouseLeave:Connect(function()
			if stroke and stroke.Parent then
				TweenService:Create(stroke, hoverTI, {Color = strokeBaseColor}):Play()
			end
		end)
	end
	return f
end

-- Redesign pass: old pages draw their own background photo + washes inside the page; Chrome now draws the photo
-- full-screen behind every page, so hide those layers after each refresh (UIMain wraps PAGE_FUNS with this).
local WASH_NAMES = {PageWash = true, VignetteTop = true, VignetteBottom = true, BottomWash = true}
function UIComponents.skinPage(page)
	if not page then return end
	page.BackgroundTransparency = 1
	for _, ch in ipairs(page:GetChildren()) do
		if ch:IsA("ImageLabel") and ch.Name:match("BG$") and ch.Name ~= "CombatBG" then
			ch.Visible = false
		elseif ch:IsA("Frame") and (WASH_NAMES[ch.Name] or (ch.Name == "Frame" and ch.ZIndex <= 1 and ch.Size == UDim2.fromScale(1, 1)
			and not ch:FindFirstChildWhichIsA("GuiObject"))) then
			ch.Visible = false
		end
	end
end

function UIComponents.makeLabel(parent, text, size, color, font, xAlign, yAlign, wrapped, truncate)
	local _s = size or 14
	local _strokeTransp = 1
	if _s >= 32 then _strokeTransp = 0.20
	elseif _s >= 24 then _strokeTransp = 0.30
	elseif _s >= 18 then _strokeTransp = 0.45
	elseif _s >= 16 then _strokeTransp = 0.55
	end
	return create("TextLabel", {
		BackgroundTransparency = 1,
		Text = text or "",
		TextSize = _s,
		TextColor3 = color or THEME.WHITE,
		Font = font or FONT.BODY,
		TextXAlignment = xAlign or Enum.TextXAlignment.Left,
		TextYAlignment = yAlign or Enum.TextYAlignment.Center,
		TextWrapped = wrapped or false,
		TextTruncate = truncate or Enum.TextTruncate.None,
		TextStrokeColor3 = THEME.BG,
		TextStrokeTransparency = _strokeTransp,
		BorderSizePixel = 0,
		Parent = parent,
	})
end

function UIComponents.makeButton(parent, text, bg, fg)
	local baseColor = bg or THEME.CARD
	local textColor = fg or Theme.accentTextColor(baseColor) -- dark ink on bright buttons (gold/green), white on dark
	local b = create("TextButton", {
		AutoButtonColor = false,
		BackgroundColor3 = baseColor,
		BackgroundTransparency = 0,
		TextColor3 = textColor,
		TextStrokeColor3 = THEME.BG,
		TextStrokeTransparency = 1,
		TextTransparency = 0,
		Text = text or "",
		TextSize = 16,
		Font = FONT.HEADING,
		BorderSizePixel = 0,
		Parent = parent,
	})
	UIComponents.addCorner(b, 10)
	-- redesign button (Kit.button): dark outline and a stronger top-lit shade for the chunky 3D read
	UIComponents.addStroke(b, Color3.fromRGB(6, 11, 22), 2.5)
	-- A UIGradient tints the button's own text too, so it stays near-white (a light top-to-bottom shade) and opaque
	create("UIGradient", {
		Rotation = 90,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.new(1, 1, 1)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(200, 200, 200)),
		}),
		Parent = b,
	})
	local _hoverTween = nil
	local _hovering = false
	if IS_PHONE then
		b.InputBegan:Connect(function(inp)
			if inp.UserInputType == Enum.UserInputType.Touch then
				if b:GetAttribute("LockVisuals") then return end
				_hovering = true
				b:SetAttribute("HoverBG", b.BackgroundColor3)
				b:SetAttribute("HoverFG", b.TextColor3)
				local hoverColor = b.BackgroundColor3:Lerp(THEME.WHITE, 0.15)
				if _hoverTween then _hoverTween:Cancel() end
				_hoverTween = TweenService:Create(b, TweenInfo.new(0.06), {BackgroundColor3 = hoverColor})
				_hoverTween:Play()
			end
		end)
		b.InputEnded:Connect(function(inp)
			if inp.UserInputType == Enum.UserInputType.Touch then
				if b:GetAttribute("LockVisuals") then return end
				_hovering = false
				local baseBg = b:GetAttribute("HoverBG")
				local restoreBg = typeof(baseBg) == "Color3" and baseBg or baseColor
				if _hoverTween then _hoverTween:Cancel() end
				_hoverTween = TweenService:Create(b, TweenInfo.new(0.15), {BackgroundColor3 = restoreBg})
				_hoverTween:Play()
			end
		end)
	else
		b.MouseEnter:Connect(function()
			_hovering = true
			if b:GetAttribute("LockVisuals") then return end
			b:SetAttribute("HoverBG", b.BackgroundColor3)
			b:SetAttribute("HoverFG", b.TextColor3)
			local hoverColor = b.BackgroundColor3:Lerp(THEME.WHITE, 0.18)
			if _hoverTween then _hoverTween:Cancel() end
			_hoverTween = TweenService:Create(b,
				TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = hoverColor})
			_hoverTween:Play()
		end)
		b.MouseLeave:Connect(function()
			_hovering = false
			if b:GetAttribute("LockVisuals") then return end
			local baseBg = b:GetAttribute("HoverBG")
			local baseFg = b:GetAttribute("HoverFG")
			b.TextColor3 = typeof(baseFg) == "Color3" and baseFg or textColor
			local restoreBg = typeof(baseBg) == "Color3" and baseBg or baseColor
			if _hoverTween then _hoverTween:Cancel() end
			_hoverTween = TweenService:Create(b,
				TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = restoreBg})
			_hoverTween:Play()
		end)
	end
	b:SetAttribute("BaseBG", baseColor)
	b:SetAttribute("BaseFG", textColor)
	b:SetAttribute("LockVisuals", false)
	-- Press animation: color darken + scale shrink on down, smooth restore on up
	local _pressScale = Instance.new("UIScale")
	_pressScale.Parent = b
	b.InputBegan:Connect(function(inp)
		if b:GetAttribute("LockVisuals") then return end
		if inp.UserInputType == Enum.UserInputType.MouseButton1
			or inp.UserInputType == Enum.UserInputType.Touch then
			SFX.play("Click")
			local pressColor = b.BackgroundColor3:Lerp(THEME.BG, 0.22)
			TweenService:Create(b, TweenInfo.new(0.04, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				BackgroundColor3 = pressColor,
			}):Play()
			TweenService:Create(_pressScale, TweenInfo.new(0.04, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				Scale = 0.94,
			}):Play()
		end
	end)
	b.InputEnded:Connect(function(inp)
		if b:GetAttribute("LockVisuals") then return end
		if inp.UserInputType == Enum.UserInputType.MouseButton1
			or inp.UserInputType == Enum.UserInputType.Touch then
			local baseBg = b:GetAttribute("BaseBG")
			if typeof(baseBg) ~= "Color3" then baseBg = baseColor end
			local restoreClr = _hovering and baseBg:Lerp(THEME.WHITE, 0.18) or baseBg
			TweenService:Create(b,
				TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = restoreClr}):Play()
			TweenService:Create(_pressScale, TweenInfo.new(0.18, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
				Scale = 1.0,
			}):Play()
		end
	end)
	return b
end
function UIComponents.setButtonPalette(button, bgColor, fgColor, strokeColor, strokeThickness, strokeTransparency)
	if not button then
		return
	end
	button.BackgroundColor3 = bgColor
	button.TextColor3 = fgColor
	-- Keep attributes in sync so hover/press restore the correct colors
	button:SetAttribute("BaseBG", bgColor)
	button:SetAttribute("BaseFG", fgColor)
	local gradient = button:FindFirstChildOfClass("UIGradient")
	if gradient then
		gradient.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, bgColor:Lerp(THEME.WHITE, 0.18)),
			ColorSequenceKeypoint.new(0.5, bgColor),
			ColorSequenceKeypoint.new(1, bgColor:Lerp(THEME.BG, 0.18)),
		})
	end
	local stroke = button:FindFirstChildOfClass("UIStroke")
	if stroke then
		stroke.Color = strokeColor or THEME.BORDER
		stroke.Thickness = strokeThickness or 1
		stroke.Transparency = strokeTransparency or 0
	end
end

-- Flash a button green (success) or red (failure) for inline feedback, then restore
function UIComponents.flashButton(button, color, duration)
	if not (button and button.Parent) then return end
	local origBG = button:GetAttribute("BaseBG") or button.BackgroundColor3
	local origFG = button:GetAttribute("BaseFG") or button.TextColor3
	button.BackgroundColor3 = color
	button.TextColor3 = Theme.accentTextColor(color)
	button:SetAttribute("LockVisuals", true)
	task.delay(duration or 0.3, function()
		if button and button.Parent then
			button:SetAttribute("LockVisuals", false)
			button:SetAttribute("BaseBG", origBG)
			button:SetAttribute("BaseFG", origFG)
			TweenService:Create(button, TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = origBG}):Play()
			button.TextColor3 = origFG
		end
	end)
end

function UIComponents.setScrollCanvasFromList(scroll, layout, extraPadding)
	local function update()
		scroll.CanvasSize = UDim2.new(0, 0, 0, layout.AbsoluteContentSize.Y + (extraPadding or 0))
	end
	layout:GetPropertyChangedSignal("AbsoluteContentSize"):Connect(update)
	update()
end

function UIComponents.refreshMusicState(refs, UIState)
	local sound = refs.Music.Sound
	if sound then
		local _tid = GameConstants.MUSIC_TRACKS[UIState._musicTrackIdx or 1] or GameConstants.MUSIC_TRACKS[1] or ""
		if _tid == "" then return end
		if sound.SoundId ~= _tid then sound.SoundId = _tid end
		sound.Volume = UIState.MusicEnabled and 0.45 or 0
		if UIState.MusicEnabled and not sound.IsPlaying then
			sound:Play()
		elseif not UIState.MusicEnabled and sound.IsPlaying then
			sound:Stop()
		end
	end
end

-- -- Hero card: high-prominence focal element with vivid gradient + thick accent stroke --
-- Dramatic gradient: bright accent at top, significantly darker at bottom for text readability
-- Inner accent glow for depth, thick colored stroke for presence
function UIComponents.makeHeroCard(parent, accent, radius)
	local baseColor = tint(THEME.CARD, accent, 0.22)
	local darkBottom = Theme.heroBottomTint(baseColor, 0.55)
	local f = UIComponents.makeFrame(parent, baseColor)
	UIComponents.addCorner(f, radius or 8)
	create("UIStroke", {
		Color = tint(accent, THEME.WHITE, 0.30),
		Thickness = 3,
		Transparency = 0.02,
		Parent = f,
	})
	create("UIGradient", {
		Rotation = 160,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, baseColor:Lerp(accent, 0.48)),
			ColorSequenceKeypoint.new(0.20, baseColor:Lerp(accent, 0.22)),
			ColorSequenceKeypoint.new(0.55, baseColor),
			ColorSequenceKeypoint.new(1, darkBottom),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.04),
			NumberSequenceKeypoint.new(0.25, 0.22),
			NumberSequenceKeypoint.new(0.60, 0.35),
			NumberSequenceKeypoint.new(1, 0.0),
		}),
		Parent = f,
	})
	-- Inner accent glow at top for depth
	UIComponents.addCardGlow(f, accent, 20)
	-- Drop shadow for depth separation from background
	UIComponents.addDropShadow(f, radius or 8, 4, 0.45)
	-- Breathing stroke animation (spec 7.1 / 2.8) -- slow, subtle pulse
	local heroStroke = f:FindFirstChildOfClass("UIStroke")
	if heroStroke then
		TweenService:Create(heroStroke,
			TweenInfo.new(3.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{Transparency = 0.35}
		):Play()
	end
	-- Shimmer sweep overlay (spec 2.8) -- slow sweep, not distracting
	local shim = UIComponents.makeFrame(f, THEME.WHITE)
	shim.Size = UDim2.fromScale(1, 1)
	shim.BackgroundTransparency = 0.92
	shim.ZIndex = f.ZIndex + 2
	shim.ClipsDescendants = true
	UIComponents.addCorner(shim, radius or 8)
	local shimGrad = create("UIGradient", {
		Rotation = 25,
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 1),
			NumberSequenceKeypoint.new(0.42, 1),
			NumberSequenceKeypoint.new(0.50, 0.40),
			NumberSequenceKeypoint.new(0.58, 1),
			NumberSequenceKeypoint.new(1, 1),
		}),
		Parent = shim,
	})
	shimGrad.Offset = Vector2.new(-0.6, 0)
	TweenService:Create(shimGrad,
		TweenInfo.new(10.0, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1),
		{Offset = Vector2.new(1.6, 0)}
	):Play()
	return f
end

-- -- Primary CTA button: large, vivid, stands out from regular buttons --
-- Stronger visual weight: larger text, bolder stroke, more dramatic gradient
-- A UIGradient also tints and fades its parent's text. On text buttons that's never wanted (it caused washed-out
-- labels across the game), so their gradients keep only a light-to-dark shade, never below 88% brightness.
-- Gradients on TextLabels are left alone: those are deliberate text effects.
local function neutralizeButtonGradient(grad)
	local btn = grad.Parent
	if not (btn and btn:IsA("TextButton") and btn.Text ~= "") then return end
	local kps, maxLum = grad.Color.Keypoints, 0
	for _, k in ipairs(kps) do maxLum = math.max(maxLum, Theme.colorLuma(k.Value)) end
	local out = {}
	for _, k in ipairs(kps) do
		local shade = math.clamp(Theme.colorLuma(k.Value) / math.max(maxLum, 0.01), 0.88, 1)
		table.insert(out, ColorSequenceKeypoint.new(k.Time, Color3.new(shade, shade, shade)))
	end
	grad.Color = ColorSequence.new(out)
	grad.Transparency = NumberSequence.new(0)
end
function UIComponents.protectButtonText(root)
	for _, d in ipairs(root:GetDescendants()) do
		if d:IsA("UIGradient") then neutralizeButtonGradient(d) end
	end
	root.DescendantAdded:Connect(function(d)
		if d:IsA("UIGradient") then task.defer(neutralizeButtonGradient, d) end -- after the creator finishes setting it up
	end)
end

function UIComponents.makePrimaryButton(parent, text, accent)
	local textClr = Theme.accentTextColor(accent)
	local b = UIComponents.makeButton(parent, text, accent, textClr)
	local oldStroke = b:FindFirstChildOfClass("UIStroke")
	if oldStroke then
		oldStroke.Color = accent:Lerp(Color3.new(0, 0, 0), 0.7)
		oldStroke.Thickness = 3
		oldStroke.Transparency = 0.0
	end
	local oldGrad = b:FindFirstChildOfClass("UIGradient")
	if oldGrad then
		-- Lit from above with a neutral shade only: a colored or transparent gradient also tints and fades the label
		oldGrad.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.new(1, 1, 1)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(225, 225, 225)),
		})
	end
	-- Fix: don't add duplicate UICorner (makeButton already added one at 12px)
	local existingCorner = b:FindFirstChildOfClass("UICorner")
	if existingCorner then existingCorner.CornerRadius = UDim.new(0, 12) end
	b.TextSize = 20
	b.Font = FONT.DISPLAY
	-- Bold text stroke for stronger readability against vivid backgrounds
	b.TextStrokeColor3 = accent:Lerp(THEME.BG, 0.50)
	b.TextStrokeTransparency = 0.25
	-- Drop shadow for depth
	UIComponents.addDropShadow(b, 8, 2, 0.55)
	-- Burst particles on primary button tap
	b.Activated:Connect(function()
		if _Animations and _Animations.burstParticles then
			task.spawn(_Animations.burstParticles, b, {Count = 6, Color = accent, MinSize = 4, MaxSize = 10, MinDist = 30, MaxDist = 80, Duration = 0.5})
		end
	end)
	return b
end

-- -- Icon circle: round badge with centered symbol -- shape variety vs rectangles --
function UIComponents.makeIconCircle(parent, text, color, size)
	local s = size or 48
	local f = UIComponents.makeFrame(parent, tint(THEME.CARD_ALT, color, 0.30))
	f.Size = UDim2.new(0, s, 0, s)
	UIComponents.addCorner(f, 999)
	create("UIStroke", {
		Color = tint(color, THEME.WHITE, 0.16),
		Thickness = 1.5,
		Transparency = 0.12,
		Parent = f,
	})
	local gradBase = tint(THEME.CARD_ALT, color, 0.30)
	create("UIGradient", {
		Rotation = 140,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, gradBase:Lerp(THEME.WHITE, 0.10)),
			ColorSequenceKeypoint.new(1, gradBase:Lerp(THEME.BG, 0.12)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.50),
			NumberSequenceKeypoint.new(1, 0.88),
		}),
		Parent = f,
	})
	local lbl = UIComponents.makeLabel(f, text, math.floor(s * 0.42), color, FONT.DISPLAY,
		Enum.TextXAlignment.Center, Enum.TextYAlignment.Center)
	lbl.Size = UDim2.fromScale(1, 1)
	return f, lbl
end

-- -- Section break: thin accent divider with optional label -- visual hierarchy --
function UIComponents.makeSectionBreak(parent, accent, text)
	local f = create("Frame", {
		BackgroundTransparency = 1,
		Parent = parent,
		Size = UDim2.new(1, 0, 0, 28),
	})
	local line = UIComponents.makeFrame(f, tint(THEME.BORDER, accent or THEME.GOLD, 0.30))
	line.AnchorPoint = Vector2.new(0, 0.5)
	line.Position = UDim2.new(0, 0, 0.5, 0)
	line.Size = UDim2.new(1, 0, 0, 3)
	line.BackgroundTransparency = 0.20
	if text and text ~= "" then
		local lbl = UIComponents.makeLabel(f, text, 14, accent or THEME.GOLD, FONT.HEADING)
		lbl.Position = UDim2.new(0, 0, 0, 4)
		lbl.Size = UDim2.new(1, 0, 0, 16)
	end
	return f
end

-- -- Skeleton loader: gray pulsing placeholder cards for loading states --
function UIComponents.makeSkeleton(parent, height, count)
	local container = create("Frame", {
		BackgroundTransparency = 1,
		Size = UDim2.new(1, 0, 0, ((height or 60) + SPACING.sm) * (count or 3)),
		Parent = parent,
	})
	local layout = create("UIListLayout", {
		FillDirection = Enum.FillDirection.Vertical,
		Padding = UDim.new(0, SPACING.sm),
		Parent = container,
	})
	for i = 1, (count or 3) do
		local bar = UIComponents.makeFrame(container, tint(THEME.CARD, THEME.SHELL, 0.30))
		bar.Size = UDim2.new(1, 0, 0, height or 60)
		UIComponents.addCorner(bar, 8)
		-- Pulsing transparency animation (staggered per card)
		bar.BackgroundTransparency = 0.40
		TweenService:Create(bar,
			TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true, i * 0.12),
			{BackgroundTransparency = 0.25}):Play()
	end
	return container
end

-- -- Compact row: minimal list-item without full card overhead --
function UIComponents.makeCompactRow(parent, accent)
	local f = create("Frame", {
		BackgroundColor3 = tint(THEME.CARD, accent or THEME.BORDER, 0.06),
		BackgroundTransparency = 0.15,
		BorderSizePixel = 0,
		Parent = parent,
	})
	-- Bottom border only (not full card stroke)
	local bot = UIComponents.makeFrame(f, tint(THEME.BORDER, accent or THEME.BORDER, 0.22))
	bot.AnchorPoint = Vector2.new(0, 1)
	bot.Position = UDim2.new(0, 0, 1, 0)
	bot.Size = UDim2.new(1, 0, 0, 1)
	bot.BackgroundTransparency = 0.40
	-- Hover scale micro-interaction + border brighten
	local hoverScale = Instance.new("UIScale")
	hoverScale.Parent = f
	local botBase = bot.BackgroundColor3
	f.MouseEnter:Connect(function()
		TweenService:Create(hoverScale, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Scale = 1.03}):Play()
		TweenService:Create(bot, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			BackgroundColor3 = botBase:Lerp(THEME.WHITE, 0.20),
			BackgroundTransparency = 0.20,
		}):Play()
	end)
	f.MouseLeave:Connect(function()
		TweenService:Create(hoverScale, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Scale = 1.0}):Play()
		TweenService:Create(bot, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			BackgroundColor3 = botBase,
			BackgroundTransparency = 0.40,
		}):Play()
	end)
	return f
end
function UIComponents.makeProgressBar(parent, accent, progress)
	local track = UIComponents.makeCard(parent, tint(THEME.CARD_ALT, accent, 0.12), 999)
	create("UIStroke", {
		Color = accent,
		Thickness = 2,
		Transparency = 0.25,
		Parent = track,
	})
	local pVal = math.clamp(progress or 0, 0, 1)
	local fillColor = pVal >= 1.0 and accent:Lerp(THEME.WHITE, 0.15) or accent
	local fill = UIComponents.makeFrame(track, fillColor)
	fill.Size = UDim2.new(pVal, 0, 1, 0)
	fill.BackgroundTransparency = pVal >= 1.0 and 0.0 or 0.02
	UIComponents.addCorner(fill, 999)
	create("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, fillColor:Lerp(THEME.WHITE, 0.18)),
			ColorSequenceKeypoint.new(0.5, fillColor),
			ColorSequenceKeypoint.new(1, fillColor:Lerp(THEME.BG, 0.10)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0),
			NumberSequenceKeypoint.new(1, 0.12),
		}),
		Parent = fill,
	})
	-- Edge glow on fill bar (visible when bar has progress)
	if pVal > 0.02 and pVal < 1.0 then
		UIComponents.addBarEdgeGlow(fill, accent)
	end
	-- Bright accent stroke on fill bar when near or at completion (>80%) -- visual urgency cue
	if pVal > 0.80 then
		create("UIStroke", {
			Color = accent:Lerp(THEME.WHITE, 0.45),
			Thickness = 1.5,
			Transparency = 0.15,
			Parent = fill,
		})
	end
	-- Subtle glow/bloom on fill when near completion (>80%) -- draws eye to almost-done bars
	if pVal > 0.80 and pVal < 1.0 then
		local nearGlow = UIComponents.makeFrame(fill, accent:Lerp(THEME.WHITE, 0.35))
		nearGlow.Size = UDim2.fromScale(1, 1)
		nearGlow.BackgroundTransparency = 0.82
		nearGlow.ZIndex = fill.ZIndex + 1
		UIComponents.addCorner(nearGlow, 999)
		TweenService:Create(nearGlow, TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{BackgroundTransparency = 0.68}):Play()
	end
	-- Breathing glow overlay when bar is full
	if pVal >= 1.0 then
		local glow = UIComponents.makeFrame(fill, accent:Lerp(THEME.WHITE, 0.40))
		glow.Size = UDim2.fromScale(1, 1)
		glow.BackgroundTransparency = 0.75
		glow.ZIndex = fill.ZIndex + 1
		UIComponents.addCorner(glow, 999)
		TweenService:Create(glow, TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
			{BackgroundTransparency = 0.55}):Play()
	end
	return track, fill, fill
end

-- -- Elevated card: high-importance with stronger depth, glow, and thicker stroke --
function UIComponents.makeElevatedCard(parent, accent, radius)
	local vividTint = Theme.vividTint
	local baseColor = vividTint(THEME.CARD, accent, 0.22)
	local f = UIComponents.makeFrame(parent, baseColor)
	UIComponents.addCorner(f, radius or 8)
	-- Drop shadow
	UIComponents.addDropShadow(f, radius or 8, 3, 0.50)
	-- Thick accent stroke
	create("UIStroke", {
		Color = tint(accent, THEME.WHITE, 0.28),
		Thickness = 3,
		Transparency = 0.04,
		Parent = f,
	})
	-- Strong gradient with accent glow at top
	create("UIGradient", {
		Rotation = 140,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, baseColor:Lerp(accent, 0.45)),
			ColorSequenceKeypoint.new(0.25, baseColor:Lerp(accent, 0.12)),
			ColorSequenceKeypoint.new(0.55, baseColor),
			ColorSequenceKeypoint.new(1, baseColor:Lerp(THEME.BG, 0.32)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.06),
			NumberSequenceKeypoint.new(0.35, 0.25),
			NumberSequenceKeypoint.new(0.70, 0.42),
			NumberSequenceKeypoint.new(1, 0.55),
		}),
		Parent = f,
	})
	-- Inner accent glow
	UIComponents.addCardGlow(f, accent, 18)
	return f
end

-- -- Rarity shimmer: diagonal gradient sweep for Epic+ items --
function UIComponents.applyRarityShimmer(frame, rarity, color)
	if not (frame and frame.Parent) then return end
	if not rarity or (rarity ~= "Rare" and rarity ~= "Epic" and rarity ~= "Legendary" and rarity ~= "Mythical" and rarity ~= "Secret") then return end
	if rarity == "Secret" then
		-- Prismatic: a rainbow sweep, faster than any other rarity
		local prism = UIComponents.makeFrame(frame, THEME.WHITE)
		prism.Name = "RarityShimmer"
		prism.Size = UDim2.fromScale(1, 1)
		prism.BackgroundTransparency = 0.82
		prism.ZIndex = frame.ZIndex + 1
		UIComponents.addCorner(prism, 8)
		local rainbow = create("UIGradient", {
			Rotation = 30,
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 70, 90)), ColorSequenceKeypoint.new(0.2, Color3.fromRGB(255, 190, 60)),
				ColorSequenceKeypoint.new(0.4, Color3.fromRGB(90, 230, 120)), ColorSequenceKeypoint.new(0.6, Color3.fromRGB(70, 170, 255)),
				ColorSequenceKeypoint.new(0.8, Color3.fromRGB(180, 90, 255)), ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 70, 90)),
			}),
			Offset = Vector2.new(-1, 0),
			Parent = prism,
		})
		TweenService:Create(rainbow, TweenInfo.new(3.0, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1, false), {Offset = Vector2.new(1, 0)}):Play()
		return
	end
	local shimmer = UIComponents.makeFrame(frame, color or THEME.GOLD)
	shimmer.Name = "RarityShimmer"
	shimmer.Size = UDim2.fromScale(1, 1)
	shimmer.BackgroundColor3 = color or THEME.GOLD
	shimmer.BackgroundTransparency = rarity == "Rare" and 0.92 or 0.95
	shimmer.ZIndex = frame.ZIndex + 1
	UIComponents.addCorner(shimmer, 8)
	local shimmerPeak = rarity == "Rare" and 0.65 or 0.50
	local grad = create("UIGradient", {
		Rotation = 45,
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 1),
			NumberSequenceKeypoint.new(0.45, 1),
			NumberSequenceKeypoint.new(0.50, shimmerPeak),
			NumberSequenceKeypoint.new(0.55, 1),
			NumberSequenceKeypoint.new(1, 1),
		}),
		Parent = shimmer,
	})
	local speed = rarity == "Mythical" and 4.5 or rarity == "Rare" and 8.0 or 6.5
	grad.Offset = Vector2.new(-0.5, 0)
	TweenService:Create(grad, TweenInfo.new(speed, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1, false),
		{Offset = Vector2.new(1.5, 0)}):Play()
	-- Mythical: thicker stroke with breathing transparency
	if rarity == "Mythical" then
		local parentStroke = frame:FindFirstChildOfClass("UIStroke")
		if parentStroke then
			parentStroke.Thickness = 3.0
			parentStroke.Color = tint(color or THEME.RARITY.Mythical, THEME.WHITE, 0.30)
			parentStroke.Transparency = 0
			TweenService:Create(parentStroke, TweenInfo.new(1.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{Transparency = 0.12}):Play()
		end
	end
end

-- -- Sub-tab strip: horizontal row of toggleable pill-tabs --
-- Reusable component for merged pages (Loadout, Rewards, etc.)
function UIComponents.makeSubTabStrip(parent, tabs, activeTab, onSelect, accent)
	local strip = create("Frame", {
		BackgroundTransparency = 1,
		Size = UDim2.new(1, 0, 0, 44),
		Parent = parent,
	})
	create("UIListLayout", {
		FillDirection = Enum.FillDirection.Horizontal,
		HorizontalAlignment = Enum.HorizontalAlignment.Center,
		Padding = UDim.new(0, 4),
		Parent = strip,
	})
	for _, tabInfo in ipairs(tabs) do
		local isActive = (tabInfo.Id == activeTab)
		local tabBtn = create("TextButton", {
			AutoButtonColor = false,
			Text = tabInfo.Label,
			TextSize = 16,
			Font = isActive and FONT.DISPLAY or FONT.HEADING,
			TextColor3 = isActive and THEME.WHITE or THEME.SOFT,
			BackgroundColor3 = isActive and tint(THEME.CARD_ALT, accent or THEME.GOLD, 0.22) or THEME.CARD,
			BackgroundTransparency = 0,
			Size = UDim2.new(0, math.max(80, #tabInfo.Label * 7 + 20), 1, -4),
			BorderSizePixel = 0,
			Parent = strip,
		})
		UIComponents.addCorner(tabBtn, 6)
		if isActive then
			UIComponents.addStroke(tabBtn, tint(accent or THEME.GOLD, THEME.WHITE, 0.2), 1.5)
		end
		tabBtn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			onSelect(tabInfo.Id)
		end)
	end
	return strip
end

-- -- Page background wash: atmospheric gradient replacing flat BG --
-- Two layers: (1) accent-tinted gradient wash, (2) top+bottom vignette
function UIComponents.applyPageWash(page, accent)	if not page then return end
	local _accent = accent or THEME.GOLD
	-- Layer 1: color wash frame
	local wash = create("Frame", {
		Name = "PageWash",
		BackgroundColor3 = tint(THEME.BG, _accent, 0.03),
		BackgroundTransparency = 0,
		Size = UDim2.fromScale(1, 1),
		ZIndex = 0,
		Parent = page,
	})
	create("UIGradient", {
		Rotation = 150,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, tint(THEME.BG, _accent, 0.08)),
			ColorSequenceKeypoint.new(0.35, tint(THEME.BG, _accent, 0.03)),
			ColorSequenceKeypoint.new(0.65, THEME.BG),
			ColorSequenceKeypoint.new(1, tint(THEME.BG, _accent, 0.05)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.0),
			NumberSequenceKeypoint.new(0.5, 0.20),
			NumberSequenceKeypoint.new(1, 0.0),
		}),
		Parent = wash,
	})
	-- Layer 2: top + bottom vignette
	local vigTop = create("Frame", {
		Name = "VignetteTop",
		BackgroundColor3 = THEME.BG,
		Size = UDim2.new(1, 0, 0, 100),
		Position = UDim2.new(0, 0, 0, 0),
		ZIndex = 1,
		BorderSizePixel = 0,
		Parent = page,
	})
	create("UIGradient", {
		Rotation = 180,
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.0),
			NumberSequenceKeypoint.new(1, 1.0),
		}),
		Parent = vigTop,
	})
	local vigBot = create("Frame", {
		Name = "VignetteBottom",
		BackgroundColor3 = THEME.BG,
		Size = UDim2.new(1, 0, 0, 80),
		Position = UDim2.new(0, 0, 1, -80),
		ZIndex = 1,
		BorderSizePixel = 0,
		Parent = page,
	})
	create("UIGradient", {
		Rotation = 0,
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.0),
			NumberSequenceKeypoint.new(1, 1.0),
		}),
		Parent = vigBot,
	})
	return wash
end

-- -- Standalone vignette overlay with configurable edges --
function UIComponents.applyVignette(page, topH, bottomH, leftW, rightW, startTransp)
	if not page then return end
	local _st = startTransp or 0.40
	if topH and topH > 0 then
		local vt = create("Frame", {
			Name = "VigCustomTop",
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(1, 0, 0, topH),
			Position = UDim2.new(0, 0, 0, 0),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = page,
		})
		create("UIGradient", {
			Rotation = 180,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, _st),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vt,
		})
	end
	if bottomH and bottomH > 0 then
		local vb = create("Frame", {
			Name = "VigCustomBottom",
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(1, 0, 0, bottomH),
			Position = UDim2.new(0, 0, 1, -bottomH),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = page,
		})
		create("UIGradient", {
			Rotation = 0,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, _st),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vb,
		})
	end
	if leftW and leftW > 0 then
		local vl = create("Frame", {
			Name = "VigCustomLeft",
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(0, leftW, 1, 0),
			Position = UDim2.new(0, 0, 0, 0),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = page,
		})
		create("UIGradient", {
			Rotation = 270,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, _st),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vl,
		})
	end
	if rightW and rightW > 0 then
		local vr = create("Frame", {
			Name = "VigCustomRight",
			BackgroundColor3 = THEME.BG,
			Size = UDim2.new(0, rightW, 1, 0),
			Position = UDim2.new(1, -rightW, 0, 0),
			ZIndex = 2,
			BorderSizePixel = 0,
			Parent = page,
		})
		create("UIGradient", {
			Rotation = 90,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, _st),
				NumberSequenceKeypoint.new(1, 1.0),
			}),
			Parent = vr,
		})
	end
end
-- -- Cascading spring entrance animation --
-- targets: array of {frame, delay (optional override), style (optional)}
-- Each frame springs up from below with staggered timing.
-- Styles: "back" (default) = Back.Out, "bounce" = Elastic.Out, "slide" = Quad.Out
-- Hero elements: pass delay = -0.1 for a 0.1s head start, or use smaller delay values.
function UIComponents.playEntranceAnimation(targets)
	if not targets or #targets == 0 then return end

	local EASING_MAP = {
		back = Enum.EasingStyle.Back,
		bounce = Enum.EasingStyle.Elastic,
		slide = Enum.EasingStyle.Quad,
	}

	local OFFSET_DEFAULT = 30
	local OFFSET_HERO = 40
	local STAGGER = 0.05
	local MOVE_DURATION = 0.35
	local FADE_DURATION = 0.20

	for i, entry in ipairs(targets) do
		local frame = entry.frame
		if not frame or not frame.Parent then continue end

		local style = entry.style or "back"
		local easingStyle = EASING_MAP[style] or Enum.EasingStyle.Back
		local isHero = (style == "hero")
		if isHero then
			easingStyle = Enum.EasingStyle.Back
		end

		local offset = isHero and OFFSET_HERO or OFFSET_DEFAULT
		local staggerDelay = entry.delay or (STAGGER * (i - 1))
		if isHero then
			staggerDelay = entry.delay or math.max(0, STAGGER * (i - 1) - 0.1)
		end

		-- Capture original values before mutating
		local origPos = frame.Position
		local origBgTransp = frame.BackgroundTransparency

		-- Store original text transparency values for child TextLabels
		local childTextData = {}
		for _, child in ipairs(frame:GetDescendants()) do
			if child:IsA("TextLabel") or child:IsA("TextButton") then
				table.insert(childTextData, {
					obj = child,
					origTransp = child.TextTransparency,
					origStrokeTransp = child.TextStrokeTransparency,
				})
			elseif child:IsA("ImageLabel") or child:IsA("ImageButton") then
				table.insert(childTextData, {
					obj = child,
					origImgTransp = child.ImageTransparency,
				})
			end
		end

		-- Set initial state: shifted down + invisible
		frame.Position = UDim2.new(
			origPos.X.Scale, origPos.X.Offset,
			origPos.Y.Scale, origPos.Y.Offset + offset
		)
		frame.BackgroundTransparency = 1

		-- Hide children initially
		for _, data in ipairs(childTextData) do
			if data.obj:IsA("TextLabel") or data.obj:IsA("TextButton") then
				data.obj.TextTransparency = 1
				data.obj.TextStrokeTransparency = 1
			end
			if (data.obj:IsA("ImageLabel") or data.obj:IsA("ImageButton")) and data.origImgTransp ~= nil then
				data.obj.ImageTransparency = 1
			end
		end

		-- Schedule the entrance
		task.delay(staggerDelay, function()
			if not frame or not frame.Parent then return end

			-- Position tween (spring)
			local moveTI = TweenInfo.new(MOVE_DURATION, easingStyle, Enum.EasingDirection.Out)
			TweenService:Create(frame, moveTI, {
				Position = origPos,
			}):Play()

			-- Background fade-in
			local fadeTI = TweenInfo.new(FADE_DURATION, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
			TweenService:Create(frame, fadeTI, {
				BackgroundTransparency = origBgTransp,
			}):Play()

			-- Restore children visibility (direct assignment -- TweenService cannot
			-- tween TextTransparency 1->0 in deferred contexts)
			for _, data in ipairs(childTextData) do
				if not data.obj or not data.obj.Parent then continue end
				if data.obj:IsA("TextLabel") or data.obj:IsA("TextButton") then
					data.obj.TextTransparency = data.origTransp
					data.obj.TextStrokeTransparency = data.origStrokeTransp
				end
				if (data.obj:IsA("ImageLabel") or data.obj:IsA("ImageButton")) and data.origImgTransp ~= nil then
					data.obj.ImageTransparency = data.origImgTransp
				end
			end
		end)
	end
end
-- -- Hold-to-confirm button: fill sweep + text changes + completion pulse --
-- Used for dangerous/important actions (Rebirth, Reset, etc.)
-- Player must hold for holdDuration seconds; fill bar sweeps across button.
-- Early release drains fill. Completion fires onConfirm + scale pulse + SFX.
function UIComponents.makeHoldButton(parent, text, fillColor, holdDuration, onConfirm)
	local _fillColor = fillColor or THEME.RED
	local _holdDur = holdDuration or 1.5
	local _origText = text or "Hold"

	local baseBg = tint(THEME.CARD, _fillColor, 0.12)

	-- Outer button (TextButton for input capture)
	local btn = create("TextButton", {
		AutoButtonColor = false,
		BackgroundColor3 = baseBg,
		BackgroundTransparency = 0,
		Text = "",
		BorderSizePixel = 0,
		Parent = parent,
	})
	UIComponents.addCorner(btn, 8)
	UIComponents.addStroke(btn, tint(_fillColor, THEME.WHITE, 0.20), 2)

	-- Background gradient on main button body
	create("UIGradient", {
		Rotation = 90,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, baseBg:Lerp(THEME.WHITE, 0.14)),
			ColorSequenceKeypoint.new(0.5, baseBg),
			ColorSequenceKeypoint.new(1, baseBg:Lerp(THEME.BG, 0.20)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.15),
			NumberSequenceKeypoint.new(1, 0.45),
		}),
		Parent = btn,
	})

	-- ClipsDescendants container so fill doesn't overflow rounded corners
	local clipFrame = create("Frame", {
		Name = "ClipFrame",
		BackgroundTransparency = 1,
		Size = UDim2.fromScale(1, 1),
		ClipsDescendants = true,
		ZIndex = btn.ZIndex + 1,
		Parent = btn,
	})
	UIComponents.addCorner(clipFrame, 8)

	-- Fill frame: colored bar that sweeps left-to-right
	local fillFrame = create("Frame", {
		Name = "FillBar",
		BackgroundColor3 = _fillColor,
		BackgroundTransparency = 0.08,
		Size = UDim2.new(0, 0, 1, 0),
		Position = UDim2.new(0, 0, 0, 0),
		BorderSizePixel = 0,
		ZIndex = clipFrame.ZIndex + 1,
		Parent = clipFrame,
	})

	-- Fill gradient: left=accent, right=slightly lighter for depth
	create("UIGradient", {
		Rotation = 0,
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, _fillColor),
			ColorSequenceKeypoint.new(0.6, _fillColor:Lerp(THEME.WHITE, 0.12)),
			ColorSequenceKeypoint.new(1, _fillColor:Lerp(THEME.WHITE, 0.22)),
		}),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.05),
			NumberSequenceKeypoint.new(1, 0.15),
		}),
		Parent = fillFrame,
	})

	-- Label: centered text on top of everything
	local label = create("TextLabel", {
		Name = "HoldLabel",
		BackgroundTransparency = 1,
		Text = _origText,
		TextSize = 18,
		TextColor3 = THEME.WHITE,
		Font = FONT.DISPLAY,
		TextXAlignment = Enum.TextXAlignment.Center,
		TextYAlignment = Enum.TextYAlignment.Center,
		Size = UDim2.fromScale(1, 1),
		ZIndex = clipFrame.ZIndex + 3,
		TextStrokeColor3 = THEME.BG,
		TextStrokeTransparency = 0.20,
		BorderSizePixel = 0,
		Parent = btn,
	})

	-- Scale for completion pulse
	local btnScale = Instance.new("UIScale")
	btnScale.Parent = btn

	-- State
	local holding = false
	local completed = false
	local fillTween = nil
	local drainTween = nil
	local textChanged = false

	-- Reset fill + text to idle state
	local function resetFill()
		if fillTween then fillTween:Cancel() end
		drainTween = TweenService:Create(fillFrame,
			TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Size = UDim2.new(0, 0, 1, 0)})
		drainTween:Play()
		label.Text = _origText
		textChanged = false
	end

	-- Completion: fire callback, pulse, SFX
	local function onComplete()
		if completed then return end
		completed = true
		holding = false
		SFX.play("Success")

		-- Scale pulse: 1.0 -> 1.05 -> 1.0
		TweenService:Create(btnScale,
			TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Scale = 1.05}):Play()
		task.delay(0.12, function()
			if btnScale and btnScale.Parent then
				TweenService:Create(btnScale,
					TweenInfo.new(0.18, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{Scale = 1.0}):Play()
			end
		end)

		-- Flash fill bright then drain
		task.delay(0.25, function()
			if fillFrame and fillFrame.Parent then
				resetFill()
			end
			completed = false
		end)

		-- Fire callback
		if onConfirm then
			task.spawn(onConfirm)
		end
	end

	-- Begin hold
	local function beginHold()
		if completed then return end
		holding = true
		textChanged = false

		if drainTween then drainTween:Cancel() end
		if fillTween then fillTween:Cancel() end

		-- Start fill from current width
		fillTween = TweenService:Create(fillFrame,
			TweenInfo.new(_holdDur, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut),
			{Size = UDim2.new(1, 0, 1, 0)})
		fillTween:Play()

		-- Monitor fill progress for text changes + completion
		task.spawn(function()
			local startTime = os.clock()
			while holding and not completed do
				local elapsed = os.clock() - startTime
				local pct = math.clamp(elapsed / _holdDur, 0, 1)

				if pct >= 0.5 and not textChanged then
					textChanged = true
					if label and label.Parent then
						label.Text = "Hold..."
					end
				end

				if pct >= 1.0 then
					if label and label.Parent then
						label.Text = "Release!"
					end
					onComplete()
					return
				end

				task.wait()
			end
		end)
	end

	-- End hold (early release)
	local function endHold()
		if not holding then return end
		holding = false
		if not completed then
			resetFill()
		end
	end

	-- Input bindings: PC (MouseButton1) + Mobile (Touch)
	btn.InputBegan:Connect(function(inp)
		if inp.UserInputType == Enum.UserInputType.MouseButton1
			or inp.UserInputType == Enum.UserInputType.Touch then
			beginHold()
		end
	end)

	btn.InputEnded:Connect(function(inp)
		if inp.UserInputType == Enum.UserInputType.MouseButton1
			or inp.UserInputType == Enum.UserInputType.Touch then
			endHold()
		end
	end)

	return btn
end

return UIComponents
