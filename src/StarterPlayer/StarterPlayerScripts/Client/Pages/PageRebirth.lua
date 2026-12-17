-- PageRebirth.lua (ModuleScript -- StarterPlayerScripts/Client/Pages)
-- Rebirth page: MONUMENTAL progression moment. Cosmic portal, rebirth sequence, shop tab.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))
local Animations = require(script.Parent.Parent:WaitForChild("Animations"))
local SFX = require(script.Parent.Parent:WaitForChild("SFX"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local SPACING = Theme.SPACING
local TYPE_SCALE = Theme.TYPE_SCALE
local PAGE_ACCENT = Theme.PAGE_ACCENT
local tint = Theme.tint
local vividTint = Theme.vividTint
local fmt = Utils.fmt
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
local makeHeroCard = UIComponents.makeHeroCard
local makeProgressBar = UIComponents.makeProgressBar
local addCardGlow = UIComponents.addCardGlow
local addDropShadow = UIComponents.addDropShadow
local addBarEdgeGlow = UIComponents.addBarEdgeGlow
local applyRarityShimmer = UIComponents.applyRarityShimmer

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local _RebirthCinematic
pcall(function() _RebirthCinematic = require(script.Parent.Parent:WaitForChild("RebirthCinematic")) end)

local RebirthView = require(script.Parent.Parent:WaitForChild("RebirthView"))

local PageRebirth = {}
local _lastRebirthSig = ""

-- Sequence state (module-level for cleanup)
local _sequenceActive = false
local _sequenceTweens = {}
local _sequenceElements = {}
local _rebirthCooldown = false

-- ════════════════════════════════════════════════════════════════
-- REBIRTH SEQUENCE (~3s cinematic on the page itself)
-- ════════════════════════════════════════════════════════════════
local function playRebirthSequence(page, ctx, callback)
	if _sequenceActive then return end
	_sequenceActive = true
	_sequenceTweens = {}
	_sequenceElements = {}

	local function tw(obj, info, props)
		if not _sequenceActive then return end
		local t = TweenService:Create(obj, info, props)
		table.insert(_sequenceTweens, t)
		t:Play()
		return t
	end

	local function el(obj)
		table.insert(_sequenceElements, obj)
		return obj
	end

	local pageAbsSize = page.AbsoluteSize
	local cx = math.floor(pageAbsSize.X * 0.5)
	local cy = math.floor(pageAbsSize.Y * 0.45)

	-- ── GATHERING (0-500ms) ──
	-- Dim all page children
	for _, child in ipairs(page:GetChildren()) do
		if child:IsA("GuiObject") and not child:GetAttribute("Persistent") and child.Name ~= "SequenceLayer" then
			tw(child, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundTransparency = math.min(child.BackgroundTransparency + 0.40, 0.95)})
		end
	end

	-- White-hot glow at button center
	local sphere = el(create("Frame", {
		Name = "RebirthSphere",
		Size = UDim2.fromOffset(20, 20),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(cx, cy),
		BackgroundColor3 = THEME.WHITE,
		BackgroundTransparency = 0.15,
		BorderSizePixel = 0,
		ZIndex = 60,
		Parent = page,
	}))
	addCorner(sphere, 999)

	-- Concentric rings
	for i = 1, 3 do
		task.delay(i * 0.08, function()
			if not _sequenceActive then return end
			local ring = el(create("Frame", {
				Size = UDim2.fromOffset(10, 10),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromOffset(cx, cy),
				BackgroundColor3 = THEME.PINK,
				BackgroundTransparency = 0.30,
				BorderSizePixel = 0,
				ZIndex = 59,
				Parent = page,
			}))
			addCorner(ring, 999)
			tw(ring, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.fromOffset(80 + i * 40, 80 + i * 40), BackgroundTransparency = 1})
		end)
	end

	-- Bezier arcs from UI positions converging on center
	local arcCount = IS_PHONE and 3 or 7
	for i = 1, arcCount do
		local startX = math.random(20, math.floor(pageAbsSize.X - 20))
		local startY = math.random(20, math.floor(pageAbsSize.Y - 20))
		Animations.bezierArc(page,
			Vector2.new(startX, startY),
			Vector2.new(cx, cy),
			60, 3, THEME.PINK, 5, 0.04, 0.5)
	end

	-- Subtle screen shake
	task.delay(0.3, function()
		if not _sequenceActive then return end
		Animations.proceduralShake(page, 1.5, 8, 0.2)
	end)

	task.delay(0.4, function()
		if not _sequenceActive then return end
		SFX.play("Whoosh")
	end)

	-- ── CRESCENDO (500-1000ms) ──
	task.delay(0.5, function()
		if not _sequenceActive then return end

		-- Sphere grows
		tw(sphere, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Size = UDim2.fromOffset(100, 100), BackgroundTransparency = 0.05})

		-- Triple pulse rhythm
		for pi = 0, 2 do
			task.delay(pi * 0.12, function()
				if not _sequenceActive then return end
				local pulse = el(create("Frame", {
					Size = UDim2.fromOffset(100 + pi * 20, 100 + pi * 20),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.fromOffset(cx, cy),
					BackgroundColor3 = THEME.PINK,
					BackgroundTransparency = 0.50,
					BorderSizePixel = 0, ZIndex = 58,
					Parent = page,
				}))
				addCorner(pulse, 999)
				tw(pulse, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{Size = UDim2.fromOffset(150 + pi * 30, 150 + pi * 30), BackgroundTransparency = 1})
			end)
		end

		-- Edge bezier arcs
		local edgeCount = IS_PHONE and 4 or 8
		for i = 1, edgeCount do
			local angle = (i / edgeCount) * math.pi * 2
			local ex = math.floor(cx + math.cos(angle) * math.max(pageAbsSize.X, pageAbsSize.Y) * 0.6)
			local ey = math.floor(cy + math.sin(angle) * math.max(pageAbsSize.X, pageAbsSize.Y) * 0.6)
			Animations.bezierArc(page,
				Vector2.new(ex, ey), Vector2.new(cx, cy),
				100, 4, THEME.PURPLE, 4, 0.03, 0.45)
		end

		-- Warm overlay
		local warmOverlay = el(create("Frame", {
			Name = "WarmOverlay",
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = tint(THEME.PINK, THEME.GOLD, 0.30),
			BackgroundTransparency = 1,
			BorderSizePixel = 0, ZIndex = 55,
			Parent = page,
		}))
		tw(warmOverlay, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{BackgroundTransparency = 0.80})

		-- Speed lines streaming inward
		local lineCount = IS_PHONE and 4 or 8
		for i = 1, lineCount do
			task.delay(i * 0.04, function()
				if not _sequenceActive then return end
				local angle = (i / lineCount) * math.pi * 2
				local startDist = math.max(pageAbsSize.X, pageAbsSize.Y) * 0.5
				local sx = math.floor(cx + math.cos(angle) * startDist)
				local sy = math.floor(cy + math.sin(angle) * startDist)
				local line = el(create("Frame", {
					Size = UDim2.fromOffset(3, 40),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.fromOffset(sx, sy),
					Rotation = math.deg(angle) + 90,
					BackgroundColor3 = THEME.WHITE,
					BackgroundTransparency = 0.30,
					BorderSizePixel = 0, ZIndex = 57,
					Parent = page,
				}))
				addCorner(line, 999)
				tw(line, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{Position = UDim2.fromOffset(cx, cy), BackgroundTransparency = 1, Size = UDim2.fromOffset(2, 20)})
			end)
		end

		-- Vertical energy pillar
		local pillar = el(create("Frame", {
			Size = UDim2.new(0, 6, 0, 0),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(cx, cy),
			BackgroundColor3 = THEME.PINK,
			BackgroundTransparency = 0.25,
			BorderSizePixel = 0, ZIndex = 56,
			Parent = page,
		}))
		addCorner(pillar, 999)
		tw(pillar, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Size = UDim2.new(0, 6, 1, 40)})

		-- Screen shake
		Animations.proceduralShake(page, 3, 6, 0.4)
	end)

	task.delay(0.9, function()
		if not _sequenceActive then return end
		SFX.play("Critical")
	end)

	-- ── BURST (1000-1300ms) ──
	task.delay(1.0, function()
		if not _sequenceActive then return end

		-- Sphere explodes
		tw(sphere, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Size = UDim2.fromOffset(math.floor(pageAbsSize.X * 3), math.floor(pageAbsSize.Y * 3)), BackgroundTransparency = 0.85})

		-- Full white-gold flash
		local flash = el(create("Frame", {
			Name = "RebirthFlash",
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = tint(THEME.WHITE, THEME.GOLD, 0.15),
			BackgroundTransparency = 0.08,
			BorderSizePixel = 0, ZIndex = 65,
			Parent = page,
		}))

		-- Screen shake peaks
		Animations.proceduralShake(page, IS_PHONE and 6 or 10, 4, 0.3)

		-- Burst particles
		local burstCount = IS_PHONE and 14 or 24
		Animations.burstParticles(page, {
			Count = burstCount,
			Origin = UDim2.fromOffset(cx, cy),
			Color = THEME.PINK,
			ColorAlt = THEME.GOLD,
			MinSize = 6, MaxSize = 18,
			MinDist = 80, MaxDist = 300,
			Duration = 0.8,
			ZIndex = 62,
		})

		-- Radial energy rays
		local rayCount = IS_PHONE and 8 or 12
		for i = 1, rayCount do
			local angle = (i / rayCount) * math.pi * 2
			local rayLen = math.random(120, 250)
			local ray = el(create("Frame", {
				Size = UDim2.fromOffset(3, 0),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.fromOffset(cx, cy),
				Rotation = math.deg(angle) - 90,
				BackgroundColor3 = tint(THEME.PINK, THEME.WHITE, 0.40),
				BackgroundTransparency = 0.20,
				BorderSizePixel = 0, ZIndex = 61,
				Parent = page,
			}))
			addCorner(ray, 999)
			tw(ray, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.fromOffset(3, rayLen), BackgroundTransparency = 1})
		end

		-- Pillar widens and fades
		-- Wide flash pillar (energy column widens and fades)
		local widePillar = el(create("Frame", {
			Size = UDim2.new(0, 40, 1, 0),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(cx, cy),
			BackgroundColor3 = THEME.PINK,
			BackgroundTransparency = 0.50,
			BorderSizePixel = 0, ZIndex = 56,
			Parent = page,
		}))
		addCorner(widePillar, 999)
		tw(widePillar, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Size = UDim2.new(0, 120, 1, 0), BackgroundTransparency = 1})
	end)

	task.delay(1.2, function()
		if not _sequenceActive then return end
		SFX.play("Fanfare")
	end)

	-- ── REBIRTH (1300-2000ms) ──
	task.delay(1.3, function()
		if not _sequenceActive then return end

		-- Flash fades
		local flash = page:FindFirstChild("RebirthFlash")
		if flash then
			tw(flash, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundTransparency = 1})
		end

		-- "REBIRTH COMPLETE" text materializes
		local completeLabel = el(create("TextLabel", {
			Text = "REBIRTH COMPLETE",
			TextSize = IS_PHONE and 28 or 36,
			Font = FONT.DISPLAY,
			TextColor3 = THEME.GOLD,
			TextStrokeColor3 = tint(THEME.GOLD, THEME.BG, 0.50),
			TextStrokeTransparency = 0.15,
			TextTransparency = 1,
			TextXAlignment = Enum.TextXAlignment.Center,
			BackgroundTransparency = 1,
			Size = UDim2.new(0.9, 0, 0, 50),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0.38, 0),
			ZIndex = 70,
			Parent = page,
		}))
		local completeScale = Instance.new("UIScale")
		completeScale.Scale = 0.6
		completeScale.Parent = completeLabel
		tw(completeLabel, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{TextTransparency = 0})
		tw(completeScale, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{Scale = 1.0})

		-- New rebirth count
		local rebirths = (ctx.State.Stats and ctx.State.Stats.Rebirths) or 1
		local countLabel = el(create("TextLabel", {
			Text = "Rebirth " .. tostring(rebirths),
			TextSize = IS_PHONE and 20 or 24,
			Font = FONT.DISPLAY,
			TextColor3 = THEME.PINK,
			TextStrokeColor3 = tint(THEME.PINK, THEME.BG, 0.50),
			TextStrokeTransparency = 0.20,
			TextTransparency = 1,
			TextXAlignment = Enum.TextXAlignment.Center,
			BackgroundTransparency = 1,
			Size = UDim2.new(0.8, 0, 0, 30),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0.46, 0),
			ZIndex = 70,
			Parent = page,
		}))
		task.delay(0.15, function()
			if not _sequenceActive then return end
			tw(countLabel, TweenInfo.new(0.4, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
				{TextTransparency = 0})
		end)

		-- Multiplier lines cascade
		local rules = PrototypeData.RebirthRules
		local mults = rules.Multipliers
		local multLines = {
			{label = "XP", rate = mults.XPPerRebirth, color = THEME.RED},
			{label = "Beli", rate = mults.BeliPerRebirth, color = THEME.GOLD},
			{label = "DMG", rate = mults.DMGPerRebirth, color = THEME.PINK},
		}
		for mi, ml in ipairs(multLines) do
			task.delay(0.3 + mi * 0.08, function()
				if not _sequenceActive then return end
				local multVal = string.format("%.2fx %s", 1 + ml.rate * rebirths, ml.label)
				local mLabel = el(create("TextLabel", {
					Text = multVal,
					TextSize = IS_PHONE and 16 or 18,
					Font = FONT.DISPLAY,
					TextColor3 = ml.color,
					TextStrokeColor3 = THEME.BG,
					TextStrokeTransparency = 0.20,
					TextTransparency = 1,
					TextXAlignment = Enum.TextXAlignment.Center,
					BackgroundTransparency = 1,
					Size = UDim2.new(0.6, 0, 0, 24),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.new(0.5, 0, 0.52 + mi * 0.04, 0),
					ZIndex = 70,
					Parent = page,
				}))
				tw(mLabel, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{TextTransparency = 0})
			end)
		end
	end)

	-- ── SETTLING (2000-3000ms) ──
	task.delay(2.0, function()
		if not _sequenceActive then return end

		-- Fade warm overlay
		local warmOvl = page:FindFirstChild("WarmOverlay")
		if warmOvl then
			tw(warmOvl, TweenInfo.new(0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundTransparency = 1})
		end

		-- Fade all sequence text labels
		for _, elem in ipairs(_sequenceElements) do
			if elem and elem.Parent and elem:IsA("TextLabel") then
				tw(elem, TweenInfo.new(0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{TextTransparency = 1, TextStrokeTransparency = 1})
			end
		end
	end)

	-- At 3000ms: cleanup and callback
	task.delay(3.0, function()
		-- Cancel remaining tweens
		for _, t in ipairs(_sequenceTweens) do
			pcall(function() t:Cancel() end)
		end
		-- Destroy sequence elements
		for _, elem in ipairs(_sequenceElements) do
			if elem and elem.Parent then elem:Destroy() end
		end
		_sequenceTweens = {}
		_sequenceElements = {}
		_sequenceActive = false

		if callback then callback() end
	end)
end

local function startRebirth(ctx, page, info)
	if _rebirthCooldown or _sequenceActive then return end
	_rebirthCooldown = true
	SFX.play("Click")
	local refs = ctx.refs
	local function doRebirth()
		if refs.FireAction then refs.FireAction({Type = "Rebirth"}) end
		playRebirthSequence(page, ctx, function()
			if _RebirthCinematic then
				_RebirthCinematic.show(playerGui, info.rebirths + 1, IS_PHONE, function()
					_rebirthCooldown = false
					if refs.RefreshCurrent then refs.RefreshCurrent() end
				end)
			else
				_rebirthCooldown = false
				if refs.RefreshCurrent then refs.RefreshCurrent() end
			end
		end)
	end
	if ctx.UIState and ctx.UIState.ConfirmRebirth and refs.ShowModal then
		_rebirthCooldown = false -- the modal's own buttons guard double clicks
		refs.ShowModal("Confirm Rebirth",
			"This is the point of no return.\n\nYou keep: rollable items, gear, rerolls, gems, credits, Battle Pass\nYou reset: Beli, Bounty, story, training, upgrades\n\nYou get: +"
				.. info.credits .. " credits, +" .. info.rerolls .. " of every reroll",
			"Confirm Rebirth", function()
				if _rebirthCooldown or _sequenceActive then return end
				_rebirthCooldown = true
				doRebirth()
			end)
	else
		doRebirth()
	end
end

-- ════════════════════════════════════════════════════════════════
-- MAIN REFRESH
-- ════════════════════════════════════════════════════════════════
function PageRebirth.refresh(ctx)
	local State = ctx.State
	local UIState = ctx.UIState
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Rebirth

	-- Kill active sequence on refresh
	if _sequenceActive then
		for _, _tw in ipairs(_sequenceTweens) do pcall(function() _tw:Cancel() end) end
		for _, elem in ipairs(_sequenceElements) do if elem and elem.Parent then elem:Destroy() end end
		_sequenceTweens, _sequenceElements = {}, {}
		_sequenceActive = false
	end

	-- ── Signature-based rebuild skipping ──
	local rules = PrototypeData.RebirthRules
	local _sigRebirths = State.Stats and State.Stats.Rebirths or 0
	local _sigBeliCost = rules.NeedBeli * math.pow(2, _sigRebirths)
	local _sigBountyCost = rules.NeedBounty * math.pow(2, _sigRebirths)
	-- Bucketed progress (only changes at 10% increments, caps at 10 when met to stop rebuilds)
	local _sigBeliBucket = math.min(10, math.floor((State.Stats and State.Stats.Beli or 0) / math.max(1, _sigBeliCost) * 10))
	local _sigBountyBucket = math.min(10, math.floor((State.Stats and State.Stats.Bounty or 0) / math.max(1, _sigBountyCost) * 10))
	local _sigBeliMet = _sigBeliBucket >= 10
	local _sigBountyMet = _sigBountyBucket >= 10
	local subPage = _live._rebirthSubPage or "rebirth"
	local _sigKeepT1 = State.RebirthShop and State.RebirthShop.KeepT1Upgrades and "1" or "0"
	local newSig = tostring(_sigBeliBucket)
		.. "|" .. tostring(_sigBountyBucket)
		.. "|" .. tostring(_sigRebirths)
		.. "|" .. tostring(State.ParadiseRebirth == true)
		.. "|" .. tostring(State.Story and State.Story.CurrentArc or "")
		.. "|" .. tostring(State.Story and State.Story.CurrentStage or "")
		.. "|" .. subPage
		.. "|" .. tostring(State.Currency and State.Currency.RebirthCredits or 0)
		.. "|" .. tostring(State.Flags and State.Flags.UnlockTier or 0)
		.. "|" .. tostring(State.BattlePassTier or 0)
		.. "|" .. tostring(State.Daily and State.Daily.StreakClaimedTime or 0)
		.. "|" .. _sigKeepT1
	if newSig == _lastRebirthSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastRebirthSig = newSig

	clearChildren(page)
	page.ScrollingEnabled = false
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasSize = UDim2.new()
	page.CanvasPosition = Vector2.zero
	-- redesigned page (boards Rebirth.dc.html + RebirthShop.dc.html)
	return RebirthView.build(ctx, page, {subPage = subPage, onRebirth = function(info) startRebirth(ctx, page, info) end})
end

return PageRebirth
