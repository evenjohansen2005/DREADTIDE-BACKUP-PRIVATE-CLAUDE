-- PageAchievements.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Achievements page extracted from UIBuilder.lua lines 7163-7300.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint
local clearChildren = Utils.clearChildren
local freezeCanvas = Utils.freezeCanvas
local unfreezeCanvas = Utils.unfreezeCanvas
local makeFrame = UIComponents.makeFrame
local makeCard = UIComponents.makeCard
local makeLabel = UIComponents.makeLabel
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local makeHeroCard = UIComponents.makeHeroCard
local makeSectionBreak = UIComponents.makeSectionBreak
local ICON = Theme.ICON

-- Module-level mutable state for signature-based rebuild skipping
local _lastAchievementsSig = ""

local PageAchievements = {}

function PageAchievements.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	_live._celebratedAchievements = _live._celebratedAchievements or {}
	local page = refs.Pages.Achievements

	-- Signature check: skip full rebuild if nothing relevant changed
	local newAchievementsSig = tostring(State.Achievements)
	if newAchievementsSig == _lastAchievementsSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastAchievementsSig = newAchievementsSig

	_live.achieveScrollY = page.CanvasPosition.Y
	freezeCanvas(page)
	clearChildren(page)
	Navigation.buildPageHeader(page, "ACHIEVEMENTS", "", ctx.getCurrentPage())

	local COL_TOP = 60
	local ACCENT = THEME.GOLD

	-- Achievement data from shared module
	local allAchievements = PrototypeData.Achievements or {}
	local completed = State.Achievements or {}

	-- Count completions
	local totalCount = #allAchievements
	local doneCount = 0
	for _, ach in ipairs(allAchievements) do
		if completed[ach.Id] then doneCount += 1 end
	end

	-- Progress counter pill
	local progressPill = makeHeroCard(page, ACCENT, 999)
	progressPill.Position = UDim2.new(1, -180, 0, 10)
	progressPill.Size = UDim2.new(0, 170, 0, 36)
	addStroke(progressPill, tint(ACCENT, THEME.BORDER, 0.55), 1.5)
	local progressLabel = makeLabel(progressPill, tostring(doneCount) .. " / " .. tostring(totalCount) .. " Complete", 14, ACCENT, FONT.DISPLAY, Enum.TextXAlignment.Center)
	progressLabel.Size = UDim2.new(1, 0, 1, 0)

	-- Group achievements by category
	local CATEGORIES = {"Combat", "Progression", "Collection", "Economy"}
	local CAT_COLORS = {
		Combat = THEME.RED,
		Progression = THEME.BLUE,
		Collection = THEME.PURPLE,
		Economy = THEME.AMBER,
	}
	local grouped = {}
	for _, cat in ipairs(CATEGORIES) do grouped[cat] = {} end
	for _, ach in ipairs(allAchievements) do
		local cat = ach.Category or "Combat"
		if not grouped[cat] then grouped[cat] = {} end
		table.insert(grouped[cat], ach)
	end

	-- Category filter tabs (compact row)
	local _activeFilter = nil -- nil = show all
	local filterRow = makeFrame(page, THEME.BG)
	filterRow.Position = UDim2.new(0, 0, 0, COL_TOP)
	filterRow.Size = UDim2.new(1, 0, 0, 30)
	filterRow.BackgroundTransparency = 1
	local filterLayout = Instance.new("UIListLayout")
	filterLayout.FillDirection = Enum.FillDirection.Horizontal
	filterLayout.Padding = UDim.new(0, 4)
	filterLayout.SortOrder = Enum.SortOrder.LayoutOrder
	filterLayout.Parent = filterRow

	-- "All" tab
	local allTab = makeCard(filterRow, tint(THEME.TAB_ACTIVE, ACCENT, 0.22), 8)
	allTab.Size = UDim2.new(0, 48, 0, 26)
	addStroke(allTab, tint(ACCENT, THEME.WHITE, 0.18), 1.5)
	local allTabLbl = makeLabel(allTab, "All", 14, ACCENT, FONT.DISPLAY, Enum.TextXAlignment.Center)
	allTabLbl.Size = UDim2.new(1, 0, 1, 0)

	-- Per-category tabs
	for ci, cat in ipairs(CATEGORIES) do
		local catColor = CAT_COLORS[cat] or THEME.MUTED
		local catCount = grouped[cat] and #grouped[cat] or 0
		local tab = makeCard(filterRow, tint(THEME.TAB_IDLE, catColor, 0.18), 8)
		tab.Size = UDim2.new(0, 80, 0, 26)
		addStroke(tab, tint(catColor, THEME.BORDER, 0.40), 1)
		local tabLbl = makeLabel(tab, cat .. " (" .. catCount .. ")", 14, catColor, FONT.HEADING, Enum.TextXAlignment.Center)
		tabLbl.Size = UDim2.new(1, 0, 1, 0)
	end

	local yOffset = COL_TOP + 38

	for _, cat in ipairs(CATEGORIES) do
		local items = grouped[cat]
		if not items or #items == 0 then continue end

		local catColor = CAT_COLORS[cat] or THEME.MUTED

		-- Category section header (+4px)
		local catEdge = makeFrame(page, catColor)
		catEdge.Position = UDim2.new(0, 0, 0, yOffset + 2)
		catEdge.Size = UDim2.new(0, 3, 0, 28)
		catEdge.BackgroundTransparency = 0
		addCorner(catEdge, 999)

		local catLabel = makeLabel(page, cat:upper(), 24, catColor, FONT.DISPLAY)
		catLabel.Position = UDim2.new(0, 12, 0, yOffset + 2)
		catLabel.Size = UDim2.new(1, -24, 0, 28)

		yOffset += 36

		-- Achievement cards: 96px (+16px)
		for _, ach in ipairs(items) do
			local isDone = completed[ach.Id] ~= nil
			local cardAccent = isDone and THEME.GREEN or THEME.MUTED

			local card = makeCard(page, tint(THEME.CARD_ALT, cardAccent, isDone and 0.28 or 0.18), 8)
			card.Position = UDim2.new(0, 0, 0, yOffset)
			card.Size = UDim2.new(1, 0, 0, 96)
			-- Clear complete vs incomplete border: GREEN for done, subtle BORDER for incomplete
			addStroke(card, isDone and tint(THEME.GREEN, THEME.WHITE, 0.18) or tint(THEME.MUTED, THEME.BORDER, 0.60), isDone and 2 or 1)

			-- Completion celebration for newly completed achievements
			if isDone and not _live._celebratedAchievements[ach.Id] then
				_live._celebratedAchievements[ach.Id] = true
				-- WHITE flash
				local origBg = card.BackgroundColor3
				TweenService:Create(card, TweenInfo.new(0.08), {BackgroundColor3 = THEME.WHITE}):Play()
				task.delay(0.10, function()
					if card and card.Parent then
						TweenService:Create(card, TweenInfo.new(0.12), {BackgroundColor3 = origBg}):Play()
					end
				end)
				-- UIScale pop
				local scaleObj = Instance.new("UIScale", card)
				TweenService:Create(scaleObj, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Scale = 1.02}):Play()
				task.delay(0.2, function() if scaleObj and scaleObj.Parent then scaleObj:Destroy() end end)
			end

			-- Left accent edge
			local achEdge = makeFrame(card, cardAccent)
			achEdge.Position = UDim2.new(0, 0, 0, 8)
			achEdge.Size = UDim2.new(0, 3, 1, -16)
			achEdge.BackgroundTransparency = isDone and 0 or 0.6
			addCorner(achEdge, 999)

			-- Icon (+2px)
			local iconLabel = makeLabel(card, ach.Icon or "?", 24, isDone and ACCENT or THEME.MUTED, FONT.DISPLAY, Enum.TextXAlignment.Center)
			iconLabel.Position = UDim2.new(0, 10, 0, 12)
			iconLabel.Size = UDim2.new(0, 44, 0, 44)

			-- Name (+2px)
			local nameLabel = makeLabel(card, ach.Name or "Achievement", 18, isDone and THEME.WHITE or THEME.SOFT, FONT.DISPLAY)
			nameLabel.Position = UDim2.new(0, 62, 0, 12)
			nameLabel.Size = UDim2.new(0.55, -62, 0, 22)

			-- Description (+2px)
			local descLabel = makeLabel(card, ach.Desc or "", 15, isDone and THEME.SOFT or THEME.MUTED, FONT.BODY, Enum.TextXAlignment.Left, Enum.TextYAlignment.Top, true)
			descLabel.Position = UDim2.new(0, 62, 0, 36)
			descLabel.Size = UDim2.new(0.55, -62, 0, 20)

			-- Progress bar: 12px tall (was 14px in code, spec says 8->12)
			local achProgress = State.AchievementProgress and State.AchievementProgress[ach.Id]
			local achMax = ach.Goal or ach.MaxProgress
			if not isDone and achProgress and achMax and achMax > 0 then
				local frac = math.clamp(achProgress / achMax, 0, 1)
				local barAccent = catColor
				local barBg = makeFrame(card, tint(THEME.PANEL, barAccent, 0.22))
				barBg.Position = UDim2.new(0, 62, 0, 58)
				barBg.Size = UDim2.new(0.55, -62, 0, 12)
				barBg.BackgroundTransparency = 0
				addCorner(barBg, 6)
				addStroke(barBg, tint(barAccent, THEME.BORDER, 0.40), 1)
				local barFill = makeFrame(barBg, barAccent)
				barFill.Position = UDim2.new(0, 0, 0, 0)
				barFill.Size = UDim2.new(frac, 0, 1, 0)
				barFill.BackgroundTransparency = 0
				addCorner(barFill, 6)
				local barLabel = makeLabel(barBg, tostring(achProgress) .. " / " .. tostring(achMax), 14, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
				barLabel.Size = UDim2.new(1, 0, 1, 0)
			end

			-- Reward text with rarity color (+2px)
			local rewardText = ach.Reward or "\xe2\x80\x94"
			local rewardColor = isDone and ACCENT or THEME.MUTED
			-- Color rewards by rarity if available
			if ach.RewardRarity and THEME.RARITY[ach.RewardRarity] then
				rewardColor = THEME.RARITY[ach.RewardRarity]
			end
			local rewardLabel = makeLabel(card, "Reward: " .. rewardText, 14, rewardColor, FONT.DISPLAY)
			rewardLabel.Position = UDim2.new(0, 62, 0, 72)
			rewardLabel.Size = UDim2.new(0.55, -62, 0, 18)

			-- Right side: completion state
			if isDone then
				local checkPill = makeCard(card, tint(THEME.CARD_ALT, THEME.GREEN, 0.35), 999)
				checkPill.AnchorPoint = Vector2.new(1, 0.5)
				checkPill.Position = UDim2.new(1, -14, 0.5, -8)
				checkPill.Size = UDim2.new(0, 36, 0, 36)
				addStroke(checkPill, tint(THEME.GREEN, THEME.WHITE, 0.20), 1.5)
				local checkMark = makeLabel(checkPill, ICON.Check, 20, THEME.GREEN, FONT.DISPLAY, Enum.TextXAlignment.Center)
				checkMark.Size = UDim2.new(1, 0, 1, 0)

				-- Completion date
				local stamp = completed[ach.Id]
				local dateStr = ""
				if type(stamp) == "number" and stamp > 0 then
					dateStr = os.date("%m/%d/%Y", stamp)
				end
				local dateLabel = makeLabel(card, dateStr, 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Right)
				dateLabel.AnchorPoint = Vector2.new(1, 0.5)
				dateLabel.Position = UDim2.new(1, -14, 0.5, 18)
				dateLabel.Size = UDim2.new(0, 100, 0, 16)
			else
				local lockPill = makeCard(card, tint(THEME.CARD_ALT, THEME.MUTED, 0.18), 999)
				lockPill.AnchorPoint = Vector2.new(1, 0.5)
				lockPill.Position = UDim2.new(1, -14, 0.5, 0)
				lockPill.Size = UDim2.new(0, 76, 0, 34)
				addStroke(lockPill, tint(THEME.MUTED, THEME.BORDER, 0.55), 1.5)
				local lockLabel = makeLabel(lockPill, ICON.Lock .. " LOCKED", 14, THEME.SUB, FONT.DISPLAY, Enum.TextXAlignment.Center)
				lockLabel.Size = UDim2.new(1, 0, 1, 0)
			end

			yOffset += 102 -- 96 + 6px gap (+2px)
		end

		-- Spacer between categories (+2px)
		yOffset += 10
	end

	-- Bottom scroll spacer
	local bottomSpacer = makeFrame(page, THEME.BG)
	bottomSpacer.Position = UDim2.new(0, 0, 0, yOffset)
	bottomSpacer.Size = UDim2.new(1, 0, 0, 20)
	bottomSpacer.BackgroundTransparency = 1

	unfreezeCanvas(page)
	return true
end

return PageAchievements
