-- PageEvents.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Events page extracted from UIBuilder.lua lines 9289-9454.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))

local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint
local fmt = Utils.fmt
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
local makePrimaryButton = UIComponents.makePrimaryButton
local ICON = Theme.ICON

local PageEvents = {}
local _lastEventsSig = ""

function PageEvents.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.Events

	-- Signature-based rebuild skipping
	local newSig = tostring(State.ClaimedEvents or "")
		.. "|" .. tostring(State.Flags and State.Flags.UnlockTier or 0)
	if newSig == _lastEventsSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastEventsSig = newSig

	local savedScroll = page.CanvasPosition
	freezeCanvas(page)
	clearChildren(page)
	Navigation.buildPageHeader(page, "EVENTS", "Limited-time events and rewards", ctx.getCurrentPage())

	local ACCENT = THEME.AMBER
	local COL_TOP = 80
	local yOffset = COL_TOP

	-- Color-name to THEME mapping
	local EVENT_COLORS = {
		GOLD = THEME.GOLD,
		PURPLE = THEME.PURPLE,
		RED = THEME.RED,
		BLUE = THEME.BLUE,
		GREEN = THEME.GREEN,
		AMBER = THEME.AMBER,
		TEAL = THEME.TEAL,
		PINK = THEME.PINK,
		TAN = THEME.TAN,
	}

	-- Derive event color from reward type (thematic mapping)
	-- Beli=GOLD, XP=BLUE, Drops=PURPLE, Combat=RED, fallback to ev.Color
	local function getThematicEventColor(ev)
		if ev.Multipliers then
			if ev.Multipliers.Beli then return THEME.GOLD end
			if ev.Multipliers.XP or ev.Multipliers.EXP then return THEME.BLUE end
			if ev.Multipliers.Drop or ev.Multipliers.Drops then return THEME.PURPLE end
			if ev.Multipliers.Damage or ev.Multipliers.DMG then return THEME.RED end
		end
		return EVENT_COLORS[ev.Color or ""] or ACCENT
	end

	local allEvents = PrototypeData.Events or {}
	local claimedEvents = State.ClaimedEvents or {}
	local now = os.time()
	local activeCount = 0

	for evId, ev in pairs(allEvents) do
		local isActive = now >= (ev.StartTime or 0) and now <= (ev.EndTime or 0)
		local hasEnded = now > (ev.EndTime or 0)
		local evColor = getThematicEventColor(ev)

		if isActive then
			activeCount += 1

			-- Glowing active-event card: 180px (+40px)
			local card = makeHeroCard(page, evColor, 8)
			card.Position = UDim2.new(0, 0, 0, yOffset)
			card.Size = UDim2.new(1, 0, 0, 180)
			addStroke(card, tint(evColor, THEME.WHITE, 0.38), 1.5)

			-- Glow effect
			local glow = makeFrame(card, evColor)
			glow.Size = UDim2.fromScale(1, 1)
			glow.BackgroundTransparency = 0.82
			glow.ZIndex = 0
			addCorner(glow, 8)

			-- Left accent edge
			local edge = makeFrame(card, evColor)
			edge.Position = UDim2.new(0, 0, 0, 8)
			edge.Size = UDim2.new(0, 4, 1, -16)
			edge.BackgroundTransparency = 0
			addCorner(edge, 999)

			-- Event name (+4px text)
			local nameLabel = makeLabel(card, ev.Name or "Event", 24, evColor, FONT.DISPLAY)
			nameLabel.Position = UDim2.new(0, 16, 0, 14)
			nameLabel.Size = UDim2.new(IS_PHONE and 1 or 0.65, -16, 0, 28)

			-- Description (+3px text)
			local descLabel = makeLabel(card, ev.Desc or "", 16, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Left, Enum.TextYAlignment.Top, true)
			descLabel.Position = UDim2.new(0, 16, 0, 48)
			descLabel.Size = UDim2.new(IS_PHONE and 1 or 0.65, -16, 0, 40)

			-- Time remaining — urgent color when < 1 hour
			local remaining = math.max(0, (ev.EndTime or 0) - now)
			local hours = math.floor(remaining / 3600)
			local mins = math.floor((remaining % 3600) / 60)
			local isUrgent = remaining < 3600
			local timeStr = hours > 0 and (hours .. "h " .. mins .. "m left") or (mins .. "m left")
			if isUrgent then timeStr = ICON.Streak .. " " .. timeStr .. " !" end
			local timerColor = isUrgent and THEME.RED or THEME.AMBER

			-- Timer pill for prominence (+3px text)
			local timerPill = makeCard(card, tint(THEME.CARD_ALT, timerColor, 0.32), 999)
			timerPill.Position = UDim2.new(0, 16, 0, 96)
			timerPill.Size = UDim2.new(0, isUrgent and 150 or 130, 0, 26)
			addStroke(timerPill, tint(timerColor, THEME.BORDER, 0.40), 1)
			local timeLabel = makeLabel(timerPill, timeStr, 15, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
			timeLabel.Size = UDim2.new(1, 0, 1, 0)

			-- Multiplier info with colored pills per stat
			local extraMulRows = 0
			if ev.Multipliers then
				local mulX = 16
				local mulY = 130
				for stat, mult in pairs(ev.Multipliers) do
					if IS_PHONE and mulX + 108 > 340 then
						mulX = 16
						mulY = mulY + 28
						extraMulRows = extraMulRows + 1
					end
					local mulColor = THEME.GOLD
					if stat == "Beli" then mulColor = THEME.AMBER
					elseif stat == "XP" or stat == "EXP" then mulColor = THEME.BLUE
					elseif stat == "Drop" or stat == "Drops" then mulColor = THEME.PURPLE
					elseif stat == "Damage" or stat == "DMG" then mulColor = THEME.RED end
					local mulPill = makeCard(card, tint(THEME.CARD_ALT, mulColor, 0.30), 6)
					mulPill.Position = UDim2.new(0, mulX, 0, mulY)
					mulPill.Size = UDim2.new(0, 100, 0, 22)
					local mulLbl = makeLabel(mulPill, stat .. " x" .. mult, 14, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
					mulLbl.Size = UDim2.new(1, 0, 1, 0)
					mulX = mulX + 108
				end
			end

			-- Phone: expand card height for extra pill rows + bottom claim area
			local phoneExtraH = 0
			if IS_PHONE then
				phoneExtraH = extraMulRows * 30 + 60 -- 60px for claim area below desc
				card.Size = UDim2.new(1, 0, 0, 180 + phoneExtraH)
			end

			-- Claim Reward button (right side on PC, bottom on phone)
			local alreadyClaimed = claimedEvents[evId] ~= nil
			if alreadyClaimed then
				local claimedPill = makeCard(card, tint(THEME.CARD_ALT, THEME.GREEN, 0.32), 999)
				if IS_PHONE then
					claimedPill.Position = UDim2.new(0, 16, 0, 160 + extraMulRows * 30)
					claimedPill.Size = UDim2.new(1, -32, 0, 38)
				else
					claimedPill.AnchorPoint = Vector2.new(1, 0.5)
					claimedPill.Position = UDim2.new(1, -14, 0.5, 0)
					claimedPill.Size = UDim2.new(0, 110, 0, 38)
				end
				local claimedLabel = makeLabel(claimedPill, "CLAIMED " .. ICON.Check, 15, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
				claimedLabel.Size = UDim2.new(1, 0, 1, 0)
			else
				-- Reward preview with rarity-tinted pill
				local rwText = Navigation.fmtReward(ev.Reward)
				local rwRarity = ev.Reward and type(ev.Reward) == "table" and ev.Reward.Rarity or nil
				local rwColor = rwRarity and THEME.RARITY[rwRarity] or evColor
				local rwPill = makeCard(card, tint(THEME.CARD_ALT, rwColor, 0.30), 8)
				if IS_PHONE then
					rwPill.Position = UDim2.new(0, 16, 0, 160 + extraMulRows * 30)
					rwPill.Size = UDim2.new(0.45, 0, 0, 26)
				else
					rwPill.AnchorPoint = Vector2.new(1, 0)
					rwPill.Position = UDim2.new(1, -14, 0, 14)
					rwPill.Size = UDim2.new(0.30, 0, 0, 26)
				end
				addStroke(rwPill, tint(rwColor, THEME.BORDER, 0.35), 1)
				local rwLabel = makeLabel(rwPill, rwText, 14, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
				rwLabel.Size = UDim2.new(1, -8, 1, 0)
				rwLabel.Position = UDim2.new(0, 4, 0, 0)

				-- Claim button: 48px tall (+6px)
				local claimBtn = makePrimaryButton(card, "Claim Reward", evColor)
				if IS_PHONE then
					claimBtn.Position = UDim2.new(0, 16, 0, 192 + extraMulRows * 30)
					claimBtn.Size = UDim2.new(1, -32, 0, 44)
				else
					claimBtn.AnchorPoint = Vector2.new(1, 0.5)
					claimBtn.Position = UDim2.new(1, -14, 0.5, 14)
					claimBtn.Size = UDim2.new(0, 140, 0, 48)
				end
				claimBtn.TextSize = 16
				addCorner(claimBtn, 10)
				addStroke(claimBtn, tint(evColor, THEME.WHITE, 0.38), 1)
				local capturedEvId = evId
				local capturedCard = card
				claimBtn.MouseButton1Click:Connect(function()
					-- Claim celebration: UIScale pop + WHITE flash
					if capturedCard and capturedCard.Parent then
						local origBg = capturedCard.BackgroundColor3
						TweenService:Create(capturedCard, TweenInfo.new(0.06), {BackgroundColor3 = THEME.WHITE}):Play()
						task.delay(0.08, function()
							if capturedCard and capturedCard.Parent then
								TweenService:Create(capturedCard, TweenInfo.new(0.12), {BackgroundColor3 = origBg}):Play()
							end
						end)
						local scaleObj = Instance.new("UIScale", capturedCard)
						TweenService:Create(scaleObj, TweenInfo.new(0.2, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1.03}):Play()
						task.delay(0.25, function() if scaleObj and scaleObj.Parent then scaleObj:Destroy() end end)
					end
					refs.FireAction({Type = "claimEventReward", EventId = capturedEvId})
				end)
			end

			yOffset += 188 + phoneExtraH -- 180 + 8px gap (+8px), plus phone extra

		else
			-- Inactive event (upcoming or ended) — visually dimmed: 80px (+22px)
			local inactiveColor = hasEnded and THEME.MUTED or THEME.SOFT
			local card = makeCard(page, tint(THEME.CARD, THEME.MUTED, 0.18), 8)
			card.Position = UDim2.new(0, 0, 0, yOffset)
			card.Size = UDim2.new(1, 0, 0, 80)
			addStroke(card, tint(THEME.MUTED, THEME.BORDER, 0.40), 1)

			-- Dimmed overlay for ended events
			if hasEnded then
				local dimOverlay = makeFrame(card, THEME.BG)
				dimOverlay.Size = UDim2.fromScale(1, 1)
				dimOverlay.BackgroundTransparency = 0.65
				dimOverlay.ZIndex = 0
				addCorner(dimOverlay, 8)
			end

			-- Left accent edge (dimmed)
			local edge = makeFrame(card, hasEnded and THEME.MUTED or THEME.SOFT)
			edge.Position = UDim2.new(0, 0, 0, 8)
			edge.Size = UDim2.new(0, 3, 1, -16)
			edge.BackgroundTransparency = hasEnded and 0.65 or 0.35
			addCorner(edge, 999)

			-- Name text +3px
			local nameLabel = makeLabel(card, ev.Name or "Event", 17, hasEnded and THEME.MUTED or THEME.SOFT, FONT.DISPLAY)
			nameLabel.Position = UDim2.new(0, 14, 0, 12)
			nameLabel.Size = UDim2.new(0.55, -14, 0, 22)

			-- Status pill
			local statusText = hasEnded and "ENDED" or "COMING SOON"
			local statusColor = hasEnded and THEME.MUTED or THEME.AMBER
			local statusPill = makeCard(card, tint(THEME.CARD_ALT, statusColor, hasEnded and 0.12 or 0.24), 999)
			statusPill.Position = UDim2.new(0, 14, 0, 42)
			statusPill.Size = UDim2.new(0, hasEnded and 72 or 110, 0, 22)
			local statusLabel = makeLabel(statusPill, statusText, 14, statusColor, FONT.DISPLAY, Enum.TextXAlignment.Center)
			statusLabel.Size = UDim2.new(1, 0, 1, 0)

			-- Upcoming start time
			if not hasEnded and ev.StartTime then
				local untilStart = math.max(0, (ev.StartTime or 0) - now)
				local uHrs = math.floor(untilStart / 3600)
				local uMin = math.floor((untilStart % 3600) / 60)
				local startStr = uHrs > 0 and ("Starts in " .. uHrs .. "h " .. uMin .. "m") or ("Starts in " .. uMin .. "m")
				local startLabel = makeLabel(card, startStr, 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Right)
				startLabel.AnchorPoint = Vector2.new(1, 0.5)
				startLabel.Position = UDim2.new(1, -14, 0.5, 0)
				startLabel.Size = UDim2.new(0.3, 0, 0, 18)
			end

			yOffset += 88 -- 80 + 8px gap (+8px)
		end
	end

	-- Empty state — bigger text and icon
	if activeCount == 0 then
		local emptyLabel = makeLabel(page, "No active events right now. Check back soon!", 18, THEME.MUTED, FONT.BODY, Enum.TextXAlignment.Center, Enum.TextYAlignment.Center, true)
		emptyLabel.Position = UDim2.new(0.1, 0, 0, yOffset + 40)
		emptyLabel.Size = UDim2.new(0.8, 0, 0, 80)
	end

	-- Bottom spacer for scroll padding
	local spacer = Instance.new("Frame")
	spacer.BackgroundTransparency = 1
	spacer.Position = UDim2.new(0, 0, 0, yOffset + 20)
	spacer.Size = UDim2.new(1, 0, 0, 20)
	spacer.Parent = page

	unfreezeCanvas(page)
	return true
end

return PageEvents
