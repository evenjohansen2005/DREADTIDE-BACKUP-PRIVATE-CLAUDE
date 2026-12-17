-- PageStory.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Story page extracted from UIBuilder.lua lines 5578-5887.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))
local GameHelpers = require(script.Parent.Parent:WaitForChild("GameHelpers"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local SPACING = Theme.SPACING
local TYPE_SCALE = Theme.TYPE_SCALE
local tint = Theme.tint
local fmt = Utils.fmt
local create = Utils.create
local cleanText = Utils.cleanText
local clearChildren = Utils.clearChildren
local freezeCanvas = Utils.freezeCanvas
local unfreezeCanvas = Utils.unfreezeCanvas
local makeFrame = UIComponents.makeFrame
local makeCard = UIComponents.makeCard
local makeLabel = UIComponents.makeLabel
local makeButton = UIComponents.makeButton
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local setScrollCanvasFromList = UIComponents.setScrollCanvasFromList
local makePrimaryButton = UIComponents.makePrimaryButton
local ICON = Theme.ICON

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

-- Module-level mutable state for signature-based rebuild skipping
local _lastStorySig = ""

local PageStory = {}

function PageStory.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Story

	-- Signature check: skip full rebuild if nothing relevant changed
	local storyProgress = State.Story and State.Story.Progress
	local progressSig = ""
	if storyProgress then
		for arcName, arcProg in pairs(storyProgress) do
			progressSig = progressSig .. "|" .. tostring(arcName) .. "=" .. tostring(arcProg and arcProg.BossCleared) .. tostring(arcProg and arcProg.Stage)
		end
	end
	local newStorySig = tostring(State.Story and State.Story.CurrentArc)
		.. "|" .. tostring(State.Story and State.Story.CurrentStage)
		.. progressSig
	if newStorySig == _lastStorySig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastStorySig = newStorySig

	-- Initialize arc expansion state (persists across refreshes within session)
	if not _live.expandedArcs then
		_live.expandedArcs = {}
		-- On first load, set current arc expanded, all others collapsed
		local currentArc = State.Story and State.Story.CurrentArc
		if currentArc then
			_live.expandedArcs[currentArc] = true
		end
	end
	_live.storyInnerScrollY = (_live.storyInnerScroll and _live.storyInnerScroll.Parent) and _live.storyInnerScroll.CanvasPosition or Vector2.new(0, 0)
	_live.storyScrollY = page.CanvasPosition.Y
	freezeCanvas(page)
	clearChildren(page)
	-- A6: First-visit story context crawl (shown once)
	-- StoryContextSeen: check server-persisted flag first (so it only shows once ever)
	local _scsServerSeen = State.UIFlags and State.UIFlags.StoryContextSeen
	if not _live.storyContextSeen and not _scsServerSeen then
		_live.storyContextSeen = true
		-- Tell server to persist the flag so it won't show on next login
		if refs.FireAction then refs.FireAction({Type="SetUIFlag", Flag="StoryContextSeen"}) end
		task.delay(0.15, function()
			local _sg = playerGui:FindFirstChild("PirateOdysseyUI")
			if not _sg then return end
			local _sc = Instance.new("Frame", _sg)
			_sc.Name = "StoryContextCrawl"
			_sc.Size = UDim2.fromScale(1, 1)
			_sc.BackgroundColor3 = THEME.BG
			_sc.BackgroundTransparency = 1
			_sc.ZIndex = 70
			local _sp = Instance.new("Frame", _sc)
			_sp.AnchorPoint = Vector2.new(0.5, 0.5)
			_sp.Position = UDim2.new(0.5, 0, 0.5, 0)
			_sp.Size = UDim2.new(0.66, 0, 0, 0)
			_sp.BackgroundColor3 = tint(THEME.CARD, THEME.TAN, 0.22)
			_sp.ZIndex = 71
			Instance.new("UICorner", _sp).CornerRadius = UDim.new(0, 16)
			addStroke(_sp, tint(THEME.TAN, THEME.BORDER, 0.55), 1.5)
			local _sk = Instance.new("TextLabel", _sp)
			_sk.Text = "STORY MODE"
			_sk.Font = FONT.DISPLAY; _sk.TextSize = TYPE_SCALE.small
			_sk.TextColor3 = THEME.TAN; _sk.BackgroundTransparency = 1
			_sk.Position = UDim2.new(0, 20, 0, 18); _sk.Size = UDim2.new(1, -40, 0, 16)
			_sk.TextXAlignment = Enum.TextXAlignment.Left; _sk.ZIndex = 72
			local _stx = Instance.new("TextLabel", _sp)
			_stx.Text = "Conquer each arc by defeating the boss at the end. Clearing an arc opens the next sea. Choose your battles \xe2\x80\x94 bosses drop rare equipment."
			_stx.Font = FONT.BODY; _stx.TextSize = 15
			_stx.TextColor3 = THEME.WHITE; _stx.BackgroundTransparency = 1
			_stx.Position = UDim2.new(0, 20, 0, 44); _stx.Size = UDim2.new(1, -40, 0, 90)
			_stx.TextXAlignment = Enum.TextXAlignment.Left
			_stx.TextYAlignment = Enum.TextYAlignment.Top
			_stx.TextWrapped = true; _stx.ZIndex = 72
			TweenService:Create(_sc, TweenInfo.new(0.30), {BackgroundTransparency = 0.58}):Play()
			TweenService:Create(_sp, TweenInfo.new(0.38, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
				{Size = UDim2.new(0.66, 0, 0, 158)}):Play()
			task.delay(4.2, function()
				if not (_sc and _sc.Parent) then return end
				TweenService:Create(_sc, TweenInfo.new(0.28), {BackgroundTransparency = 1}):Play()
				TweenService:Create(_sp, TweenInfo.new(0.22, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{Size = UDim2.new(0.66, 0, 0, 0)}):Play()
				task.delay(0.30, function()
					if _sc and _sc.Parent then _sc:Destroy() end
				end)
			end)
		end)
	end
	Navigation.buildPageHeader(page, "GRAND LINE VOYAGE", "Conquer each arc. Defeat the boss. Advance the route.", ctx.getCurrentPage())

	-- ── VOYAGE ROUTE STRIP (simplified: max 6-8 segment indicators) ──
	local routeStrip = create("Frame", {
		BackgroundColor3 = tint(THEME.BG, THEME.BLUE, 0.12),
		BorderSizePixel = 0,
		Parent = page,
		Position = UDim2.new(0, 0, 0, 88),
		Size = UDim2.new(1, 0, 0, 72),
	})
	addCorner(routeStrip, 8)
	addStroke(routeStrip, tint(THEME.BLUE, THEME.BORDER, 0.60), 1.5)
	local _rtGrad = Instance.new("UIGradient")
	_rtGrad.Color = ColorSequence.new({
		ColorSequenceKeypoint.new(0, tint(THEME.BG, THEME.BLUE, 0.28)),
		ColorSequenceKeypoint.new(0.5, tint(THEME.BG, THEME.TEAL, 0.18)),
		ColorSequenceKeypoint.new(1, tint(THEME.BG, THEME.BLUE, 0.28)),
	})
	_rtGrad.Rotation = 90; _rtGrad.Parent = routeStrip

	-- Build segment data: group arcs into sea regions
	local _SEA_REGIONS = {
		{label = "EAST BLUE", color = THEME.BLUE, startIdx = 1, endIdx = 6},
		{label = "GRAND LINE", color = THEME.AMBER, startIdx = 7, endIdx = 12},
		{label = "NEW WORLD", color = THEME.RED, startIdx = 13, endIdx = #PrototypeData.StoryArcs},
	}

	local _routePad = SPACING.lg
	local _totalRegions = #_SEA_REGIONS
	local _segIdx = 0
	for _, region in ipairs(_SEA_REGIONS) do
		-- Determine region status
		local regionCleared = true
		local regionCurrent = false
		local regionLocked = true
		for ai = region.startIdx, math.min(region.endIdx, #PrototypeData.StoryArcs) do
			local arcData = PrototypeData.StoryArcs[ai]
			local arcProg = State.Story and State.Story.Progress and State.Story.Progress[arcData.Arc]
			if arcProg then regionLocked = false end
			if arcData.Arc == (State.Story and State.Story.CurrentArc) then
				regionCurrent = true
				regionLocked = false
			end
			if not (arcProg and arcProg.BossCleared) then regionCleared = false end
		end

		_segIdx += 1
		local segColor = regionCleared and region.color
			or regionCurrent and tint(THEME.TEAL, THEME.WHITE, 0.15)
			or regionLocked and tint(THEME.BG, THEME.BLUE, 0.12)
			or tint(THEME.BLUE, THEME.BORDER, 0.36)

		local seg = makeCard(routeStrip, segColor, 6)
		seg.Position = UDim2.new((_segIdx - 1) / _totalRegions, _routePad, 0.5, -14)
		seg.Size = UDim2.new(1 / _totalRegions, -_routePad * 2, 0, 28)

		if regionCleared then
			addStroke(seg, region.color, 1)
		elseif regionCurrent then
			addStroke(seg, THEME.TEAL, 2)
			-- Pulsing highlight for current segment
			local _pulse = TweenService:Create(seg, TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {BackgroundTransparency = 0.3})
			_pulse:Play()
		else
			addStroke(seg, tint(THEME.BLUE, THEME.BORDER, 0.40), 1)
		end

		-- Region label
		local segLbl = makeLabel(seg, region.label, TYPE_SCALE.caption,
			regionCleared and THEME.WHITE
				or regionCurrent and THEME.WHITE
				or regionLocked and THEME.MUTED
				or THEME.SUB,
			FONT.DISPLAY, Enum.TextXAlignment.Center)
		segLbl.Size = UDim2.fromScale(1, 1)

		-- Arc count indicator
		local arcCount = math.min(region.endIdx, #PrototypeData.StoryArcs) - region.startIdx + 1
		local clearedCount = 0
		for ai = region.startIdx, math.min(region.endIdx, #PrototypeData.StoryArcs) do
			local arcData = PrototypeData.StoryArcs[ai]
			local arcProg = State.Story and State.Story.Progress and State.Story.Progress[arcData.Arc]
			if arcProg and arcProg.BossCleared then clearedCount += 1 end
		end
		if regionCleared then
			local countLbl = makeLabel(seg, ICON.Check, TYPE_SCALE.caption, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Right)
			countLbl.Position = UDim2.new(0, 0, 0, 0)
			countLbl.Size = UDim2.new(1, -SPACING.sm, 1, 0)
		elseif not regionLocked then
			local countLbl = makeLabel(seg, clearedCount .. "/" .. arcCount, TYPE_SCALE.caption, THEME.SUB, FONT.BODY, Enum.TextXAlignment.Right)
			countLbl.Position = UDim2.new(0, 0, 0, 0)
			countLbl.Size = UDim2.new(1, -SPACING.sm, 1, 0)
		end
	end

	-- ── "Jump to Current" button (right-aligned, below route strip) ──
	local _jumpBtnY = 168
	local jumpBtn = makeCard(page, tint(THEME.CARD, THEME.GOLD, 0.18), 999)
	jumpBtn.AnchorPoint = Vector2.new(1, 0)
	jumpBtn.Position = UDim2.new(1, 0, 0, _jumpBtnY - 36)
	jumpBtn.Size = UDim2.new(0, 160, 0, 28)
	addStroke(jumpBtn, tint(THEME.GOLD, THEME.BORDER, 0.45), 1)
	local jumpLbl = makeLabel(jumpBtn, "\xe2\x96\xb6 CURRENT ARC", TYPE_SCALE.body, THEME.GOLD, FONT.HEADING, Enum.TextXAlignment.Center)
	jumpLbl.Size = UDim2.new(1, 0, 1, 0)
	local jumpHit = Instance.new("TextButton", jumpBtn)
	jumpHit.Text = ""
	jumpHit.Size = UDim2.fromScale(1, 1)
	jumpHit.BackgroundTransparency = 1
	jumpHit.ZIndex = jumpBtn.ZIndex + 5

	-- ── Main story scroll (shifted below route strip + jump button) ──
	local _scrollTopY = _jumpBtnY
	local scroll = create("ScrollingFrame", {
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		Parent = page,
		Position = UDim2.new(0, 0, 0, _scrollTopY),
		Size = UDim2.new(1, 0, 1, -_scrollTopY),
		ScrollBarThickness = 7,
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
	})
	scroll.ScrollBarImageColor3 = THEME.TAN
	local layout = create("UIListLayout", {
		FillDirection = Enum.FillDirection.Vertical,
		Padding = UDim.new(0, SPACING.sm + 4),
		SortOrder = Enum.SortOrder.LayoutOrder,
		Parent = scroll,
	})
	setScrollCanvasFromList(scroll, layout, SPACING.md)
	_live.storyInnerScroll = scroll
	local _prevArcName = nil
	local _newWorldArcs = {["Undersea Kingdom"]=true,["Hazard Island"]=true,["String Kingdom"]=true,["Sweet Kingdom"]=true,["Samurai Country"]=true}
	local _arcIndex = 0
	local _currentArcSection = nil -- track the section frame for jump-to-current

	for _, arc in ipairs(PrototypeData.StoryArcs) do
		_arcIndex += 1
		local accent = arc.Arc == "East Blue Dawn" and THEME.TAN or THEME.AMBER
		-- Determine if this entire arc is locked (no progress record)
		local arcProgress = State.Story and State.Story.Progress and State.Story.Progress[arc.Arc]
		local arcIsLocked = (not arcProgress) and (arc.Arc ~= (State.Story and State.Story.CurrentArc))
		-- New World arcs (Arcs 13-17) are additionally gated behind Paradise Rebirth
		local paradiseGated = _newWorldArcs[arc.Arc] and not (State.ParadiseRebirth == true)
		if paradiseGated then arcIsLocked = true end
		local isCurrent = arc.Arc == (State.Story and State.Story.CurrentArc)
		local isCleared = arcProgress and arcProgress.BossCleared
		-- Arc progression color: completed=GREEN, current=GOLD, locked=SUB(MUTED)
		local arcTitleColor = isCleared and THEME.GREEN or (isCurrent and THEME.GOLD or (arcIsLocked and THEME.MUTED or accent))

		-- Determine if this arc should be expanded
		local isExpanded = _live.expandedArcs[arc.Arc] == true
		-- Locked arcs are never expanded (nothing to show)
		if arcIsLocked then isExpanded = false end

		-- ── COLLAPSED LOCKED ARC (single 36px muted row) ──
		if arcIsLocked then
			local lockedRow = makeCard(scroll, tint(THEME.CARD, THEME.MUTED, 0.14), 6)
			lockedRow.Size = UDim2.new(1, 0, 0, 36)
			lockedRow.LayoutOrder = _arcIndex
			addStroke(lockedRow, tint(THEME.BORDER, accent, 0.15), 1)

			-- Lock icon + arc name
			local lockLbl = makeLabel(lockedRow, ICON.Lock .. " " .. arc.Arc .. " \xe2\x80\x94 Locked", TYPE_SCALE.body, THEME.SOFT, FONT.HEADING, Enum.TextXAlignment.Left)
			lockLbl.Position = UDim2.new(0, SPACING.md, 0, 0)
			lockLbl.Size = UDim2.new(1, -SPACING.xl, 1, 0)

			_prevArcName = arc.Arc
			continue
		end

		-- ── COLLAPSED CLEARED ARC (single 48px row) ──
		if isCleared and not isExpanded then
			local collapsedRow = makeCard(scroll, tint(THEME.CARD, accent, 0.30), 8)
			collapsedRow.Size = UDim2.new(1, 0, 0, 48)
			collapsedRow.LayoutOrder = _arcIndex
			addStroke(collapsedRow, tint(THEME.BORDER, accent, 0.15), 1)

			-- Colored dot (8px, GREEN for cleared)
			local dot = makeFrame(collapsedRow, THEME.GREEN)
			dot.AnchorPoint = Vector2.new(0, 0.5)
			dot.Position = UDim2.new(0, SPACING.md, 0.5, 0)
			dot.Size = UDim2.new(0, 8, 0, 8)
			addCorner(dot, 999)

			-- Arc name
			local clrLbl = makeLabel(collapsedRow, arc.Arc, TYPE_SCALE.title4, THEME.GREEN, FONT.HEADING, Enum.TextXAlignment.Left)
			clrLbl.Position = UDim2.new(0, SPACING.md + 16, 0, 0)
			clrLbl.Size = UDim2.new(0.55, 0, 1, 0)

			-- Stage count: "X/Y stages" right-aligned
			local totalStages = #arc.Stages
			local stageCntLbl = makeLabel(collapsedRow, totalStages .. "/" .. totalStages .. " stages", TYPE_SCALE.body, THEME.SUB, FONT.BODY, Enum.TextXAlignment.Right)
			stageCntLbl.AnchorPoint = Vector2.new(1, 0.5)
			stageCntLbl.Position = UDim2.new(1, -SPACING.lg - 36, 0.5, 0)
			stageCntLbl.Size = UDim2.new(0, 100, 0, 18)

			-- Expand chevron (28px x 28px)
			local chevronBtn = Instance.new("TextButton", collapsedRow)
			chevronBtn.Text = "\xe2\x96\xbe"
			chevronBtn.Font = FONT.BODY
			chevronBtn.TextSize = TYPE_SCALE.body
			chevronBtn.TextColor3 = THEME.SUB
			chevronBtn.BackgroundTransparency = 1
			chevronBtn.AnchorPoint = Vector2.new(1, 0.5)
			chevronBtn.Position = UDim2.new(1, -SPACING.sm, 0.5, 0)
			chevronBtn.Size = UDim2.new(0, 28, 0, 28)
			chevronBtn.ZIndex = collapsedRow.ZIndex + 5
			local capturedArcName = arc.Arc
			chevronBtn.MouseButton1Click:Connect(function()
				_live.expandedArcs[capturedArcName] = true
				refs.RefreshCurrent()
			end)

			-- Full row click to expand
			local expandHit = Instance.new("TextButton", collapsedRow)
			expandHit.Text = ""
			expandHit.Size = UDim2.fromScale(1, 1)
			expandHit.BackgroundTransparency = 1
			expandHit.ZIndex = collapsedRow.ZIndex + 3
			expandHit.MouseButton1Click:Connect(function()
				_live.expandedArcs[capturedArcName] = true
				refs.RefreshCurrent()
			end)

			_prevArcName = arc.Arc
			continue
		end

		-- ── COLLAPSED NON-CLEARED, NON-CURRENT ARC ──
		-- (Arcs that aren't locked, aren't cleared, and aren't current — but are collapsed)
		if not isExpanded and not isCurrent then
			local collapsedRow = makeCard(scroll, tint(THEME.CARD, accent, 0.30), 8)
			collapsedRow.Size = UDim2.new(1, 0, 0, 48)
			collapsedRow.LayoutOrder = _arcIndex
			addStroke(collapsedRow, tint(THEME.BORDER, accent, 0.15), 1)

			-- Colored dot (8px, accent)
			local dot = makeFrame(collapsedRow, accent)
			dot.AnchorPoint = Vector2.new(0, 0.5)
			dot.Position = UDim2.new(0, SPACING.md, 0.5, 0)
			dot.Size = UDim2.new(0, 8, 0, 8)
			addCorner(dot, 999)

			-- Arc name
			local arcLbl = makeLabel(collapsedRow, arc.Arc, TYPE_SCALE.title4, arcTitleColor, FONT.HEADING, Enum.TextXAlignment.Left)
			arcLbl.Position = UDim2.new(0, SPACING.md + 16, 0, 0)
			arcLbl.Size = UDim2.new(0.55, 0, 1, 0)

			-- Stage count
			local clearedStages = 0
			local totalStages = #arc.Stages
			for _, stg in ipairs(arc.Stages) do
				local st = GameHelpers.getStageState(State, arc.Arc, stg.Id)
				if st == "Cleared" then clearedStages += 1 end
			end
			local stageCntLbl = makeLabel(collapsedRow, clearedStages .. "/" .. totalStages .. " stages", TYPE_SCALE.body, THEME.SUB, FONT.BODY, Enum.TextXAlignment.Right)
			stageCntLbl.AnchorPoint = Vector2.new(1, 0.5)
			stageCntLbl.Position = UDim2.new(1, -SPACING.lg - 36, 0.5, 0)
			stageCntLbl.Size = UDim2.new(0, 100, 0, 18)

			-- Expand chevron
			local chevronBtn = Instance.new("TextButton", collapsedRow)
			chevronBtn.Text = "\xe2\x96\xbe"
			chevronBtn.Font = FONT.BODY
			chevronBtn.TextSize = TYPE_SCALE.body
			chevronBtn.TextColor3 = THEME.SUB
			chevronBtn.BackgroundTransparency = 1
			chevronBtn.AnchorPoint = Vector2.new(1, 0.5)
			chevronBtn.Position = UDim2.new(1, -SPACING.sm, 0.5, 0)
			chevronBtn.Size = UDim2.new(0, 28, 0, 28)
			chevronBtn.ZIndex = collapsedRow.ZIndex + 5
			local capturedArcName = arc.Arc
			chevronBtn.MouseButton1Click:Connect(function()
				_live.expandedArcs[capturedArcName] = true
				refs.RefreshCurrent()
			end)

			-- Full row click to expand
			local expandHit = Instance.new("TextButton", collapsedRow)
			expandHit.Text = ""
			expandHit.Size = UDim2.fromScale(1, 1)
			expandHit.BackgroundTransparency = 1
			expandHit.ZIndex = collapsedRow.ZIndex + 3
			expandHit.MouseButton1Click:Connect(function()
				_live.expandedArcs[capturedArcName] = true
				refs.RefreshCurrent()
			end)

			_prevArcName = arc.Arc
			continue
		end

		-- ── EXPANDED ARC SECTION ──
		local hasArcIntro = (not arcIsLocked) and arc.ArcIntro and arc.ArcIntro ~= ""

		-- Compute section height: 80px header + optional intro + stage rows (80-100px each)
		local sectionHeight = (hasArcIntro and 132 or 92) + SPACING.sm
		for _, _sh in ipairs(arc.Stages) do
			sectionHeight += 120 + SPACING.sm + 4
		end

		local section = makeCard(scroll, tint(THEME.CARD, isCurrent and THEME.TEAL or accent, isCurrent and 0.22 or 0.16), 8)
		section.LayoutOrder = _arcIndex
		if isCurrent then
			addStroke(section, tint(THEME.GOLD, THEME.WHITE, 0.18), 2)
			_currentArcSection = section
		elseif isCleared then
			addStroke(section, tint(THEME.GREEN, THEME.BORDER, 0.40), 1.5)
		end
		section.Size = UDim2.new(1, 0, 0, sectionHeight)
		local arcWash = makeFrame(section, tint(THEME.CARD_ALT, accent, 0.30))
		arcWash.Position = UDim2.new(0, 0, 0, 0)
		arcWash.Size = UDim2.new(1, 0, 0, 72)
		arcWash.BackgroundTransparency = 0.40
		addCorner(arcWash, 8)
		-- Prominent stage number
		local arcNumLabel = makeLabel(section, "ARC " .. tostring(_arcIndex), TYPE_SCALE.small, arcTitleColor, FONT.DISPLAY)
		arcNumLabel.Position = UDim2.new(0, SPACING.lg, 0, SPACING.xs)
		arcNumLabel.Size = UDim2.new(0.3, 0, 0, 14)
		local h = makeLabel(section, arc.Arc, TYPE_SCALE.title2, arcTitleColor, FONT.DISPLAY)
		h.Position = UDim2.new(0, SPACING.lg, 0, 18)
		h.Size = UDim2.new(1, -190, 0, 30)

		-- Collapse chevron button (28px x 28px, right side of header)
		local collapseChevron = Instance.new("TextButton", section)
		collapseChevron.Text = "\xe2\x96\xb4"
		collapseChevron.Font = FONT.BODY
		collapseChevron.TextSize = TYPE_SCALE.body
		collapseChevron.TextColor3 = THEME.SUB
		collapseChevron.BackgroundTransparency = 1
		collapseChevron.AnchorPoint = Vector2.new(1, 0)
		collapseChevron.Position = UDim2.new(1, -SPACING.sm, 0, SPACING.sm)
		collapseChevron.Size = UDim2.new(0, 28, 0, 28)
		collapseChevron.ZIndex = section.ZIndex + 10
		local capturedArcCollapse = arc.Arc
		collapseChevron.MouseButton1Click:Connect(function()
			_live.expandedArcs[capturedArcCollapse] = nil
			refs.RefreshCurrent()
		end)

		-- CURRENT ARC prominent indicator
		if isCurrent then
			local currentPill = makeCard(section, tint(THEME.CARD_ALT, THEME.TEAL, 0.48), 999)
			currentPill.AnchorPoint = Vector2.new(1, 0)
			currentPill.Position = UDim2.new(1, -SPACING.lg - 36, 0, 18)
			currentPill.Size = UDim2.new(0, 130, 0, 26)
			addStroke(currentPill, THEME.TEAL, 2)
			local curLbl = makeLabel(currentPill, ICON.Story .. "  CURRENT ARC", TYPE_SCALE.small, THEME.TEAL, FONT.DISPLAY, Enum.TextXAlignment.Center)
			curLbl.Size = UDim2.new(1, 0, 1, 0)
		end
		-- ALL CLEAR badge for cleared arcs
		if isCleared then
			local allClearPill = makeCard(section, tint(THEME.CARD_ALT, THEME.GOLD, 0.38), 999)
			allClearPill.AnchorPoint = Vector2.new(1, 0)
			allClearPill.Position = UDim2.new(1, -SPACING.lg - 36, 0, 18)
			allClearPill.Size = UDim2.new(0, 112, 0, 26)
			addStroke(allClearPill, tint(THEME.GOLD, THEME.BORDER, 0.55), 1.5)
			local acLbl = makeLabel(allClearPill, ICON.Check .. "  ALL CLEAR", TYPE_SCALE.small, THEME.GOLD, FONT.DISPLAY, Enum.TextXAlignment.Center)
			acLbl.Size = UDim2.new(1, 0, 1, 0)
		end
		-- Arc lore intro (One Piece flavor text, shown only when arc is unlocked)
		if hasArcIntro then
			-- Styled quote card with colored left border
			local _quoteCard = makeCard(section, tint(THEME.CARD_ALT, accent, 0.30), 8)
			_quoteCard.Position = UDim2.new(0, SPACING.md, 0, 72)
			_quoteCard.Size = UDim2.new(1, -SPACING.xl, 0, 44)
			local _quoteBorder = makeFrame(_quoteCard, accent)
			_quoteBorder.Position = UDim2.new(0, 0, 0, SPACING.sm)
			_quoteBorder.Size = UDim2.new(0, 3, 1, -SPACING.lg)
			_quoteBorder.BackgroundTransparency = 0.20
			addCorner(_quoteBorder, 999)
			local _quoteItalic = makeLabel(_quoteCard, "\xe2\x80\x9c" .. arc.ArcIntro .. "\xe2\x80\x9d", TYPE_SCALE.small, THEME.WHITE, FONT.BODY, Enum.TextXAlignment.Left, Enum.TextYAlignment.Top, true)
			_quoteItalic.Position = UDim2.new(0, SPACING.md, 0, SPACING.xs)
			_quoteItalic.Size = UDim2.new(1, -SPACING.lg, 1, -SPACING.sm)
		end
		local y = hasArcIntro and 120 or 76
		_prevArcName = arc.Arc

		local _stageNum = 0
		for _, stage in ipairs(arc.Stages) do
			_stageNum += 1
			local stateText = GameHelpers.getStageState(State, arc.Arc, stage.Id)
			local stateColor = THEME.BLUE
			if stateText == "Locked" then stateColor = THEME.RED
			elseif stateText == "Current" then stateColor = THEME.GOLD
			elseif stateText == "Cleared" then stateColor = THEME.GREEN end
			local bg = stage.IsBoss and tint(THEME.CARD_ALT, THEME.RED, 0.28) or tint(THEME.CARD_ALT, accent, 0.30)
			local _rowH = 120
			local row = makeCard(section, bg, 8)
			row.Position = UDim2.new(0, SPACING.md, 0, y)
			row.Size = UDim2.new(1, -SPACING.xl, 0, _rowH)
			-- Boss rows get thicker RED edge, normal stages get accent edge
			local edgeColor = stage.IsBoss and THEME.RED or accent
			local edgeThickness = stage.IsBoss and 5 or 4
			local bossEdge = makeFrame(row, edgeColor)
			bossEdge.Position = UDim2.new(0, 0, 0, SPACING.sm)
			bossEdge.Size = UDim2.new(0, edgeThickness, 1, -SPACING.lg)
			bossEdge.BackgroundTransparency = 0.0
			addCorner(bossEdge, 999)
			-- Boss stages use RED + bold, normal stages use WHITE
			local nameColor = stage.IsBoss and THEME.RED or THEME.WHITE
			-- Stage name with number prefix
			local stagePrefix = stage.IsBoss and (ICON.Boss .. "  ") or (tostring(_stageNum) .. ". ")
			local n = makeLabel(row, stagePrefix .. stage.Name, TYPE_SCALE.title4 + 3, nameColor, FONT.DISPLAY)
			n.Position = UDim2.new(0, SPACING.lg, 0, SPACING.sm)
			n.Size = UDim2.new(0.48, 0, 0, 20)
			-- State pill
			local statePill = makeCard(row, tint(THEME.CARD_ALT, stateColor, 0.30), 999)
			statePill.AnchorPoint = Vector2.new(1, 0)
			statePill.Position = UDim2.new(1, -SPACING.md, 0, SPACING.sm)
			statePill.Size = UDim2.new(0, 90, 0, 22)
			local stLbl = makeLabel(statePill, stateText, TYPE_SCALE.small, stateColor, FONT.DISPLAY, Enum.TextXAlignment.Center)
			stLbl.Size = UDim2.new(1, 0, 1, 0)
			-- HP/DMG/SPD stats line
			local stats = makeLabel(row, "HP " .. fmt(stage.HP) .. "   DMG " .. fmt(stage.Damage) .. "   SPD " .. fmt(stage.Speed), TYPE_SCALE.small, THEME.SOFT, FONT.BODY)
			stats.Position = UDim2.new(0, SPACING.lg, 0, 38)
			stats.Size = UDim2.new(0.52, 0, 0, 16)
			-- Recommended stats
			local rec = makeLabel(row, "Rec. DMG " .. fmt(stage.RecommendedDamage) .. "+   HP " .. fmt(stage.RecommendedHP) .. "+", TYPE_SCALE.small, THEME.GOLD, FONT.HEADING)
			rec.Position = UDim2.new(0.52, 0, 0, 38)
			rec.Size = UDim2.new(0.48, -SPACING.lg, 0, 16)
			-- Rewards: single consolidated line
			local function fmtReward(s)
				return cleanText(s):gsub("(%d+)(%s*Beli)", function(rn, rest) return fmt(tonumber(rn)) .. rest end)
					:gsub("(%d+)(%s*Bounty)", function(rn, rest) return fmt(tonumber(rn)) .. rest end)
			end
			local rewardText
			if stage.IsBoss then
				rewardText = "First: " .. fmtReward(stage.FirstClear) .. "  |  Drops: " .. (stage.Drops or "None")
			else
				rewardText = "First: " .. fmtReward(stage.FirstClear) .. "  |  Repeat: " .. fmtReward(stage.Repeat)
			end
			local rewardLbl = makeLabel(row, rewardText, TYPE_SCALE.caption + 2, stage.IsBoss and THEME.RED or THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Left, Enum.TextYAlignment.Top, true)
			rewardLbl.Position = UDim2.new(0, SPACING.lg, 0, 60)
			rewardLbl.Size = UDim2.new(0.58, 0, 0, 20)
			-- Fight button for non-locked stages
			if stateText ~= "Locked" then
				local stgIsCleared = stateText == "Cleared"
				local btnLabel  = stgIsCleared and ICON.Rerolls .. "  Fight Again" or ICON.Fight .. "  Fight Now!"
				local btnClr    = stgIsCleared and tint(THEME.CARD_ALT, accent, 0.48) or tint(THEME.CARD_ALT, THEME.RED, 0.55)
				local fightBtn  = stgIsCleared and makeButton(row, btnLabel, btnClr, THEME.WHITE) or makePrimaryButton(row, btnLabel, THEME.RED)
				fightBtn.AnchorPoint = Vector2.new(1, 1)
				fightBtn.Position    = UDim2.new(1, -SPACING.md, 1, -SPACING.sm)
				fightBtn.Size        = UDim2.new(0, 148, 0, 48)
				fightBtn.TextSize    = TYPE_SCALE.body
				local capturedArc    = arc.Arc
				local capturedStage  = stage.Id
				fightBtn.MouseButton1Click:Connect(function()
					-- Navigate to Fight page; fight is initiated from the Fight button there
					ctx.setFightArc(capturedArc)
					ctx.setFightStage(capturedStage)
					ctx.setCurrentPage("Fight")
					refs.RefreshCurrent()
				end)
			end
			y += _rowH + SPACING.sm + 4
		end
	end
	-- Bottom scroll spacer
	local bottomSpacer = makeFrame(scroll, THEME.BG)
	bottomSpacer.Size = UDim2.new(1, 0, 0, 20)
	bottomSpacer.BackgroundTransparency = 1
	bottomSpacer.LayoutOrder = 9999

	-- ── "Jump to Current" button handler ──
	local capturedCurrentSection = _currentArcSection
	local capturedScroll = scroll
	local currentArcName = State.Story and State.Story.CurrentArc
	jumpHit.MouseButton1Click:Connect(function()
		-- Expand the current arc if collapsed
		if currentArcName and not _live.expandedArcs[currentArcName] then
			_live.expandedArcs[currentArcName] = true
			refs.RefreshCurrent()
			return
		end
		-- Scroll to current arc section
		if capturedCurrentSection and capturedCurrentSection.Parent and capturedScroll and capturedScroll.Parent then
			local sectionPos = capturedCurrentSection.AbsolutePosition.Y
			local scrollPos = capturedScroll.AbsolutePosition.Y
			local offset = sectionPos - scrollPos + capturedScroll.CanvasPosition.Y
			capturedScroll.CanvasPosition = Vector2.new(0, math.max(0, offset - SPACING.sm))
		end
	end)

	-- Restore saved scroll position (no auto-scroll — use "Jump to Current" button instead)
	unfreezeCanvas(page)
	task.defer(function()
		if _live.storyInnerScrollY and _live.storyInnerScroll and _live.storyInnerScroll.Parent then
			local innerMaxY = math.max(0, _live.storyInnerScroll.AbsoluteCanvasSize.Y - _live.storyInnerScroll.AbsoluteSize.Y)
			local innerY = _live.storyInnerScrollY and _live.storyInnerScrollY.Y or 0
			_live.storyInnerScroll.CanvasPosition = Vector2.new(0, math.min(innerY, innerMaxY))
		end
	end)
	return true
end

return PageStory
