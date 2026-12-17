-- Navigation.lua (ModuleScript — StarterPlayerScripts/Client)
-- Navigation helpers extracted from UIBuilder.lua lines 1156-1343, 9236-9284.
-- refreshHeader, setNavActive, buildPageHeader, updateNavBadges, fmtReward.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Animations = require(script.Parent:WaitForChild("Animations"))


local THEME = Theme.THEME
local FONT = Theme.FONT
local PAGE_ACCENT = Theme.PAGE_ACCENT
local tint = Theme.tint
local vividTint = Theme.vividTint
local fmt = Utils.fmt
local fmtTime = Utils.fmtTime
local clearChildren = Utils.clearChildren
local makeFrame = UIComponents.makeFrame
local makeLabel = UIComponents.makeLabel
local addCorner = UIComponents.addCorner

local Navigation = {}

-- ── Beli counter lerp state (Task 1) ────────────────────────
local _displayedBeli = 0
local _targetBeli = 0
local _beliInitialized = false
local _beliFlashTween = nil

-- ── Bounty counter lerp state (FIX 3) ──────────────────────
local _displayedBounty = 0
local _targetBounty = 0
local _bountyInitialized = false
local _bountyFlashTween = nil

-- Gain/spend animation tracking
local _lastTargetBeli = 0
local _lastTargetBounty = 0
local _beliPulseTween = nil
local _bountyPulseTween = nil
local _beliBgFlashTween = nil
local _bountyBgFlashTween = nil

-- Cached flyout source point (created lazily, bottom-center of screen)
local _flyoutSource = nil

-- Cached SignalsWrap label references (created once, updated in-place)
local _headerCache = {}

-- Secondary pages (accessed via Hub system cards, not primary nav)
local SECONDARY_PAGES = {
	Loadout=true, Equipment=true, Shop=true, Skills=true, Dungeon=true,
	Jobs=true, Rebirth=true,
	Fishing=true, Crew=true,
	Daily=true, BattlePass=true,
	Robux=true, Leaderboard=true, Story=true,
}

-- ── Page exit tween tracking (Task 2 race fix) ──────────────
local _exitTweens = {}

-- ── Last page tracker (Whoosh SFX guard) ─────────────────────
local _lastPage = nil

-- More-button badge dot ref (set by UIMain during nav build)
local _moreBadge = nil

-- ── Badge pulse tracking: remember previous badge visibility for pulse-on-increase ──
local _prevBadgeVisible = {}

-- Pulse a badge frame (quick scale 1 -> 1.2 -> 1 tween)
local function _pulseBadge(badge)
	if not (badge and badge.Parent) then return end
	local origSize = badge.Size
	local bigW = math.floor(origSize.X.Offset * 1.3)
	local bigH = math.floor(origSize.Y.Offset * 1.3)
	TweenService:Create(badge, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Size = UDim2.new(origSize.X.Scale, bigW, origSize.Y.Scale, bigH)}):Play()
	task.delay(0.26, function()
		if badge and badge.Parent then
			TweenService:Create(badge, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = origSize}):Play()
		end
	end)
end

-- Pulse a header card on gain (scale pop + bg flash)
local function _pulseHeaderCard(cardKey, refs, gainSize)
	local card = refs.HeaderCards and refs.HeaderCards[cardKey]
	local scale = refs.HeaderCardScales and refs.HeaderCardScales[cardKey]
	local origBg = refs.HeaderCardOrigBg and refs.HeaderCardOrigBg[cardKey]
	if not (card and card.Parent and scale and origBg) then return end

	-- Scale pulse: larger pop for bigger gains
	local _popScale = gainSize == "large" and 1.10 or 1.06
	local _popDur = gainSize == "large" and 0.14 or 0.12

	TweenService:Create(scale,
		TweenInfo.new(_popDur, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
		{Scale = _popScale}):Play()
	task.delay(_popDur + 0.01, function()
		if scale and scale.Parent then
			TweenService:Create(scale,
				TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Scale = 1.0}):Play()
		end
	end)

	-- Background brightness flash
	local _flashLerp = gainSize == "large" and 0.25 or 0.15
	card.BackgroundColor3 = origBg:Lerp(THEME.WHITE, _flashLerp)
	task.delay(0.09, function()
		if card and card.Parent then
			TweenService:Create(card,
				TweenInfo.new(0.40, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = origBg}):Play()
		end
	end)
end

-- Dip a header card on spend (scale squeeze + brief red tint)
local function _dipHeaderCard(cardKey, refs)
	local card = refs.HeaderCards and refs.HeaderCards[cardKey]
	local scale = refs.HeaderCardScales and refs.HeaderCardScales[cardKey]
	local origBg = refs.HeaderCardOrigBg and refs.HeaderCardOrigBg[cardKey]
	if not (card and card.Parent and scale and origBg) then return end

	TweenService:Create(scale,
		TweenInfo.new(0.08, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{Scale = 0.96}):Play()
	task.delay(0.09, function()
		if scale and scale.Parent then
			TweenService:Create(scale,
				TweenInfo.new(0.20, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Scale = 1.0}):Play()
		end
	end)

	-- Brief red tint
	card.BackgroundColor3 = origBg:Lerp(THEME.RED, 0.20)
	task.delay(0.09, function()
		if card and card.Parent then
			TweenService:Create(card,
				TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = origBg}):Play()
		end
	end)
end

-- Shake a header currency card horizontally (insufficient funds feedback)
function Navigation.shakeHeaderCurrency(currencyType, refs)
	local card = refs.HeaderCards and refs.HeaderCards[currencyType]
	local origBg = refs.HeaderCardOrigBg and refs.HeaderCardOrigBg[currencyType]
	if not (card and card.Parent) then return end

	local _origPos = card.Position
	local _xOff = _origPos.X

	-- Red flash on card bg
	if origBg then
		card.BackgroundColor3 = origBg:Lerp(THEME.RED, 0.35)
		task.delay(0.06, function()
			if card and card.Parent then
				TweenService:Create(card,
					TweenInfo.new(0.40, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundColor3 = origBg}):Play()
			end
		end)
	end

	-- Red flash on text
	local lbl = refs.HeaderValues and refs.HeaderValues[currencyType]
	if lbl and lbl.Parent then
		local _origColor = lbl.TextColor3
		lbl.TextColor3 = THEME.RED
		task.delay(0.06, function()
			if lbl and lbl.Parent then
				TweenService:Create(lbl,
					TweenInfo.new(0.50, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{TextColor3 = _origColor}):Play()
			end
		end)
	end

	-- Horizontal shake: 3 tweens chained
	TweenService:Create(card, TweenInfo.new(0.05, Enum.EasingStyle.Sine, Enum.EasingDirection.Out),
		{Position = UDim2.new(_xOff.Scale, _xOff.Offset + 5, _origPos.Y.Scale, _origPos.Y.Offset)}):Play()
	task.delay(0.05, function()
		if not (card and card.Parent) then return end
		TweenService:Create(card, TweenInfo.new(0.10, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut),
			{Position = UDim2.new(_xOff.Scale, _xOff.Offset - 5, _origPos.Y.Scale, _origPos.Y.Offset)}):Play()
	end)
	task.delay(0.15, function()
		if not (card and card.Parent) then return end
		TweenService:Create(card, TweenInfo.new(0.10, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut),
			{Position = UDim2.new(_xOff.Scale, _xOff.Offset + 3, _origPos.Y.Scale, _origPos.Y.Offset)}):Play()
	end)
	task.delay(0.25, function()
		if not (card and card.Parent) then return end
		TweenService:Create(card, TweenInfo.new(0.08, Enum.EasingStyle.Sine, Enum.EasingDirection.Out),
			{Position = _origPos}):Play()
	end)

	SFX.play("Error")
end

function Navigation.refreshHeader(State, refs, UIState)
	if not refs or not refs.HeaderValues then return end
	-- Task 1: set target Beli for lerp (actual text update happens in tickBeli)
	_targetBeli = State.Stats and State.Stats.Beli or 0
	if not _beliInitialized then
		_displayedBeli = _targetBeli
		_beliInitialized = true
		-- Set text immediately on first call
		local beliLabel = refs.HeaderValues.Beli
		if beliLabel and beliLabel.Parent then
			beliLabel.Text = fmt(math.floor(_displayedBeli))
		end
	end
	-- Flash text color when Beli increases (flash white-ish, settle back to THEME.GOLD)
	if _targetBeli > _displayedBeli and _beliInitialized then
		local beliLabel = refs.HeaderValues.Beli
		if beliLabel and beliLabel.Parent then
			beliLabel.TextColor3 = tint(THEME.GOLD, THEME.WHITE, 0.45)
			if _beliFlashTween then _beliFlashTween:Cancel() end
			_beliFlashTween = TweenService:Create(beliLabel,
				TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{TextColor3 = THEME.GOLD})
			_beliFlashTween:Play()
		end
	end
	-- Gain/spend card animations
	if _beliInitialized and _lastTargetBeli > 0 then
		local _beliDelta = _targetBeli - _lastTargetBeli
		if _beliDelta > 0 then
			-- Determine gain size
			local _pct = _lastTargetBeli > 0 and (_beliDelta / _lastTargetBeli) or 1
			local _gainSize = _pct > 0.50 and "large" or "medium"
			if _beliDelta < 100 or _pct < 0.05 then _gainSize = "small" end
			if _gainSize ~= "small" then
				_pulseHeaderCard("Beli", refs, _gainSize)
				-- Currency flyout particles toward Beli header card
				local _beliCard = refs.HeaderCards and refs.HeaderCards.Beli
				if _beliCard then
					if not _flyoutSource then
						local pGui = game.Players.LocalPlayer:FindFirstChild("PlayerGui")
						if pGui then
							_flyoutSource = Instance.new("Frame")
							_flyoutSource.Name = "FlyoutSource"
							_flyoutSource.Size = UDim2.fromOffset(1, 1)
							_flyoutSource.Position = UDim2.fromScale(0.5, 0.85)
							_flyoutSource.BackgroundTransparency = 1
							_flyoutSource.Parent = pGui:FindFirstChildWhichIsA("ScreenGui") or pGui
						end
					end
					if _flyoutSource then
						local _flyOpts = _gainSize == "large"
							and {count = 10, color = THEME.GOLD, duration = 0.55}
							or {count = 5, color = THEME.GOLD, duration = 0.45}
						Animations.currencyFlyout(_flyoutSource, _beliCard, _flyOpts)
					end
				end
			end
		elseif _beliDelta < 0 then
			_dipHeaderCard("Beli", refs)
		end
	end
	_lastTargetBeli = _targetBeli
	if not (refs.HeaderValues and refs.HeaderValues.Bounty) then return end
	-- FIX 3: Bounty lerp — set target instead of directly setting text
	local _newBounty = State.Stats.Bounty or 0
	_targetBounty = _newBounty
	if not _bountyInitialized then
		_displayedBounty = _targetBounty
		_bountyInitialized = true
		refs.HeaderValues.Bounty.Text = fmt(math.floor(_displayedBounty))
	end
	-- Flash text color when Bounty changes (flash bright, settle to THEME.SOFT)
	if _targetBounty ~= _displayedBounty and _bountyInitialized then
		local bountyLabel = refs.HeaderValues.Bounty
		if bountyLabel and bountyLabel.Parent then
			bountyLabel.TextColor3 = tint(THEME.RED, THEME.WHITE, 0.50)
			if _bountyFlashTween then _bountyFlashTween:Cancel() end
			_bountyFlashTween = TweenService:Create(bountyLabel,
				TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{TextColor3 = THEME.RED:Lerp(THEME.WHITE, 0.20)})
			_bountyFlashTween:Play()
		end
	end
	if _bountyInitialized and _lastTargetBounty > 0 then
		local _bountyDelta = _targetBounty - _lastTargetBounty
		if _bountyDelta > 0 then
			local _pct = _lastTargetBounty > 0 and (_bountyDelta / _lastTargetBounty) or 1
			local _gainSize = _pct > 0.50 and "large" or "medium"
			if _bountyDelta < 100 or _pct < 0.05 then _gainSize = "small" end
			if _gainSize ~= "small" then
				_pulseHeaderCard("Bounty", refs, _gainSize)
			end
		elseif _bountyDelta < 0 then
			_dipHeaderCard("Bounty", refs)
		end
	end
	_lastTargetBounty = _targetBounty
	UIComponents.refreshMusicState(refs, UIState)

	-- Urgency coloring for bloodline timer
	local _blRemaining = (State.Timers and State.Timers.BloodlineRemaining) or 0
	local _blReady = _blRemaining <= 0
	local _blUrgent = _blRemaining > 0 and _blRemaining <= 300  -- <5 min
	local _timerColor = _blReady and THEME.GREEN or _blUrgent and THEME.RED or THEME.PURPLE:Lerp(THEME.WHITE, 0.25)

	-- ── Bloodline timer pill — clean "15:30" or "READY" (no "Roll:" prefix) ──
	-- Uses refs.BloodlineTimerLabel created in UIMain header revamp
	local _timerLbl = refs.BloodlineTimerLabel
	if _timerLbl and _timerLbl.Parent then
		local _timerText = _blReady and "READY" or fmtTime(_blRemaining)
		_timerLbl.Text = _timerText
		_timerLbl.TextColor3 = _timerColor
		-- Update pill stroke color to match timer urgency
		local _pill = refs.BloodlineTimerPill
		if _pill then
			local _pillStroke = _pill:FindFirstChildOfClass("UIStroke")
			if _pillStroke then
				_pillStroke.Color = tint(THEME.BORDER, _timerColor, 0.30)
			end
		end
	end

	-- ── Beli income rate ──────────────────────────────────────────────────
	local _beliSec = refs.HeaderValues.BeliSec
	if _beliSec and _beliSec.Parent then
		local _jobRate = (State.Economy and State.Economy._BeliPerSecond) or 0
		_beliSec.Text = _jobRate > 0 and ("Beli  \xc2\xb7  +" .. fmt(math.floor(_jobRate)) .. "/s") or "Beli"
	end

	-- ── Bounty tier label ────────────────────────────────────────────────
	local _bountyTierLbl = refs.HeaderValues.BountyTier
	if _bountyTierLbl and _bountyTierLbl.Parent then
		local _b = (State.Stats and State.Stats.Bounty) or 0
		local _tierName = _b >= 1e9 and "Emperor" or _b >= 1e8 and "Warlord"
			or _b >= 1e7 and "Supernova" or _b >= 1e6 and "Captain"
			or _b >= 1e5 and "Pirate" or "Rookie"
		_bountyTierLbl.Text = refs.ChromeV2 and _tierName:upper() or ("Bounty  \xc2\xb7  " .. _tierName)
	end

	-- Gems (redesign header pill)
	local _gemLbl = refs.HeaderValues.Gems
	if _gemLbl and _gemLbl.Parent then
		_gemLbl.Text = fmt((State.Currency and State.Currency.Gems) or 0)
	end

end

function Navigation.invalidateHeaderCache()
	_headerCache = {}
end

-- Task 1 + FIX 3: Called every frame from TickLoop to lerp Beli and Bounty counters
-- Uses delta-time-aware counting: speed ramps with gap size (min 200/s)
function Navigation.tickBeli(refs, dt)
	dt = dt or 0.016
	-- Lerp Beli
	if _beliInitialized and _displayedBeli ~= _targetBeli then
		local gap = _targetBeli - _displayedBeli
		local speed = math.max(math.abs(gap) * 4.0, 200)
		local step = speed * dt
		if math.abs(gap) <= step then
			_displayedBeli = _targetBeli
		else
			_displayedBeli = _displayedBeli + (gap > 0 and step or -step)
		end
		local beliLabel = refs.HeaderValues and refs.HeaderValues.Beli
		if beliLabel and beliLabel.Parent then
			beliLabel.Text = fmt(math.floor(_displayedBeli))
		end
	end
	-- Lerp Bounty
	if _bountyInitialized and _displayedBounty ~= _targetBounty then
		local gap = _targetBounty - _displayedBounty
		local speed = math.max(math.abs(gap) * 4.0, 200)
		local step = speed * dt
		if math.abs(gap) <= step then
			_displayedBounty = _targetBounty
		else
			_displayedBounty = _displayedBounty + (gap > 0 and step or -step)
		end
		local bountyLabel = refs.HeaderValues and refs.HeaderValues.Bounty
		if bountyLabel and bountyLabel.Parent then
			bountyLabel.Text = fmt(math.floor(_displayedBounty))
		end
	end
end

function Navigation.setNavActive(CURRENT_PAGE, refs)
	-- Anti-flash guard: skip nav re-animation when page hasn't changed
	local _pageChanged = (CURRENT_PAGE ~= _lastPage)

	-- Whoosh SFX on actual page change
	if _pageChanged then
		if _lastPage ~= nil then
			SFX.play("Whoosh")
		end
		-- Clean up combat vignette when leaving Fight page
		if _lastPage == "Fight" and CURRENT_PAGE ~= "Fight" then
			local pGui = game.Players.LocalPlayer:FindFirstChild("PlayerGui")
			local gui = pGui and pGui:FindFirstChild("PirateOdysseyUI")
			if gui then
				local _v = gui:FindFirstChild("CombatVignette")
				if _v then _v:Destroy() end
			end
		end
		_lastPage = CURRENT_PAGE
	end

	-- Redesign chrome: tabs, backdrop art and page transitions only (no per-page tinting of the bars)
	if refs.ChromeSetActive then
		refs.ChromeSetActive(CURRENT_PAGE)
		if _pageChanged then Navigation._swapPages(CURRENT_PAGE, refs) end
		return
	end

	-- Header accent updates — always run (cheap property sets, no visible flash)
	if refs.HeaderStroke then
		local _accent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		refs.HeaderStroke.Color = tint(_accent, THEME.WHITE, 0.35)
		refs.HeaderStroke.Thickness = 2
	end
	if refs.HeaderDivider then
		local _accent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		refs.HeaderDivider.BackgroundColor3 = _accent
	end
	if refs.HeaderAccent then
		local _accent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		refs.HeaderAccent.BackgroundColor3 = _accent
	end
	if refs.NavAccentLine then
		local _accent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		refs.NavAccentLine.BackgroundColor3 = _accent
	end
	if refs.NavRow then
		local _accent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		refs.NavRow.BackgroundColor3 = vividTint(THEME.PANEL, _accent, 0.12)
	end

	-- Skip nav button re-animation + page transitions if page hasn't changed
	if not _pageChanged then return end

	-- Nav button active/inactive tweens (only on page change)
	for name, btn in pairs(refs.NavButtons) do
		if name == "_more" then continue end
		local _isFight = (name == "Fight")
		if name == CURRENT_PAGE then
			local accent = PAGE_ACCENT[name] or THEME.GOLD
			local activeBg = vividTint(THEME.PANEL, accent, 0.25)
			btn:SetAttribute("LockVisuals", true)
			-- Item 1: Bouncier bg transition with Back easing
			TweenService:Create(btn, TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
				{BackgroundColor3 = activeBg}):Play()
			-- Top stripe: 2-phase "snap then settle" animation
			local _navTS = refs.NavTopStripes and refs.NavTopStripes[name]
			local _navNL = refs.NavNameLabels and refs.NavNameLabels[name]
			if _navTS then
				local _stripeColor = _isFight and THEME.RED:Lerp(THEME.WHITE, 0.30) or accent:Lerp(THEME.WHITE, 0.25)
				local _stripeH = _isFight and 4 or 3
				_navTS.BackgroundColor3 = _stripeColor
				_navTS.BackgroundTransparency = 0
				_navTS.Size = UDim2.new(0, 0, 0, 0)
				-- Phase 1 — overshoot to 80%
				TweenService:Create(_navTS, TweenInfo.new(0.18, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{Size = UDim2.new(0.80, 0, 0, _stripeH)}):Play()
				-- Phase 2 — settle back to 70%
				task.delay(0.18, function()
					if _navTS and _navTS.Parent then
						TweenService:Create(_navTS, TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
							{Size = UDim2.new(0.70, 0, 0, _stripeH)}):Play()
					end
				end)
			end
			-- Bottom stripe: matching 2-phase animation
			local _navBS = refs.NavBottomStripes and refs.NavBottomStripes[name]
			if _navBS then
				local _stripeColor = _isFight and THEME.RED:Lerp(THEME.WHITE, 0.30) or accent:Lerp(THEME.WHITE, 0.25)
				local _stripeH = _isFight and 4 or 3
				_navBS.BackgroundColor3 = _stripeColor
				_navBS.BackgroundTransparency = 0
				_navBS.Size = UDim2.new(0, 0, 0, 0)
				-- Phase 1 — overshoot to 80%
				TweenService:Create(_navBS, TweenInfo.new(0.18, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{Size = UDim2.new(0.80, 0, 0, _stripeH)}):Play()
				-- Phase 2 — settle back to 70%
				task.delay(0.18, function()
					if _navBS and _navBS.Parent then
						TweenService:Create(_navBS, TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
							{Size = UDim2.new(0.70, 0, 0, _stripeH)}):Play()
					end
				end)
			end
			-- Active label: page accent color, DISPLAY font + scale punch
			if _navNL then
				TweenService:Create(_navNL, TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{TextColor3 = accent, TextStrokeTransparency = 0.35}):Play()
				_navNL.Font = FONT.DISPLAY
				_navNL.TextSize = 18
				-- Item 3: Label scale punch
				refs._navLabelScale = refs._navLabelScale or {}
				if not refs._navLabelScale[name] then
					local _ls = Instance.new("UIScale")
					_ls.Scale = 1.0
					_ls.Parent = _navNL
					refs._navLabelScale[name] = _ls
				end
				local _ls = refs._navLabelScale[name]
				TweenService:Create(_ls, TweenInfo.new(0.10, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{Scale = 1.12}):Play()
				task.delay(0.10, function()
					if _ls and _ls.Parent then
						TweenService:Create(_ls, TweenInfo.new(0.14, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
							{Scale = 1.0}):Play()
					end
				end)
			end
			-- Glow frame: flash then settle to breathing glow
			local _glow = refs.NavGlows and refs.NavGlows[name]
			if _glow then
				_glow.BackgroundTransparency = 0.50
				TweenService:Create(_glow, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundTransparency = 0.78}):Play()
				-- Breathing pulse: subtle oscillation on active tab
				task.delay(0.26, function()
					if _glow and _glow.Parent then
						TweenService:Create(_glow, TweenInfo.new(2.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
							{BackgroundTransparency = 0.90}):Play()
					end
				end)
			end
			-- Item 5: Nav accent line flash
			if refs.NavAccentLine then
				refs.NavAccentLine.BackgroundTransparency = 0
				TweenService:Create(refs.NavAccentLine, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundTransparency = 0.08}):Play()
			end
		else
			btn:SetAttribute("LockVisuals", false)
			-- Item 6: Slightly slower fade out for smoother feel
			TweenService:Create(btn, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundColor3 = THEME.PANEL}):Play()
			-- Inactive: retract stripe, dim label
			local _navTS = refs.NavTopStripes and refs.NavTopStripes[name]
			local _navNL = refs.NavNameLabels and refs.NavNameLabels[name]
			-- Item 8: Stripe retracts visibly instead of vanishing
			if _navTS then
				TweenService:Create(_navTS, TweenInfo.new(0.10, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{Size = UDim2.new(0, 0, 0, 0)}):Play()
				task.delay(0.10, function()
					if _navTS and _navTS.Parent then
						_navTS.BackgroundTransparency = 1
					end
				end)
			end
			-- Bottom stripe: retract matching top
			local _navBS = refs.NavBottomStripes and refs.NavBottomStripes[name]
			if _navBS then
				TweenService:Create(_navBS, TweenInfo.new(0.10, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{Size = UDim2.new(0, 0, 0, 0)}):Play()
				task.delay(0.10, function()
					if _navBS and _navBS.Parent then
						_navBS.BackgroundTransparency = 1
					end
				end)
			end
			if _navNL then
				TweenService:Create(_navNL, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{TextColor3 = THEME.SUB, TextStrokeTransparency = 0.70}):Play()
				_navNL.Font = FONT.HEADING
				_navNL.TextSize = 16
				-- Item 7: Return label scale to 1.0
				if refs._navLabelScale and refs._navLabelScale[name] then
					TweenService:Create(refs._navLabelScale[name], TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{Scale = 1.0}):Play()
				end
			end
			-- Glow frame: fade out
			local _glow = refs.NavGlows and refs.NavGlows[name]
			if _glow then
				TweenService:Create(_glow, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundTransparency = 1}):Play()
			end
		end
	end
	if refs.PageAccent then
		local _newAccent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		refs.PageAccent.Size = UDim2.new(0, 0, 0, 3)
		refs.PageAccent.BackgroundColor3 = _newAccent
		TweenService:Create(refs.PageAccent, TweenInfo.new(0.20, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{Size = UDim2.new(1, 0, 0, 3)}):Play()
	end
	if refs.PageBleed then
		local _bleedAccent = PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
		local _bleedRot = ({Home=90,Fight=90,Rerolls=270,Train=0,Story=90,
			Fishing=270,Daily=90,Dungeon=90,Jobs=90,Skills=90,Equipment=90,
			Crew=90,Upgrades=0,Shop=90,Robux=90,Leaderboard=90,Settings=90,Rebirth=270,
			BattlePass=90,Loadout=90})[CURRENT_PAGE] or 90
		refs.PageBleed.Grad.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, tint(THEME.BG, _bleedAccent, 0.35)),
			ColorSequenceKeypoint.new(0.35, tint(THEME.BG, _bleedAccent, 0.15)),
			ColorSequenceKeypoint.new(0.65, THEME.BG),
			ColorSequenceKeypoint.new(1, THEME.BG),
		})
		refs.PageBleed.Grad.Rotation = _bleedRot
	end
	-- Page visibility transitions (only on page change)
	for name, page in pairs(refs.Pages) do
		if name == CURRENT_PAGE then
			if _exitTweens[name] then
				_exitTweens[name]:Cancel()
				_exitTweens[name] = nil
			end
			if not page.Visible then
				page.Position = UDim2.new(0.05, 0, 0, 0)
				page.BackgroundTransparency = 0.4
				page.Visible = true
				TweenService:Create(page, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{Position = UDim2.new(0, 0, 0, 0), BackgroundTransparency = 0}):Play()
			else
				page.Position = UDim2.new(0, 0, 0, 0)
			end
		else
			if page.Visible then
				if _exitTweens[name] then
					_exitTweens[name]:Cancel()
				end
				local exitTween = TweenService:Create(page,
					TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{Position = UDim2.new(-0.05, 0, 0, 0), BackgroundTransparency = 0.5})
				_exitTweens[name] = exitTween
				exitTween:Play()
				exitTween.Completed:Once(function()
					if _exitTweens[name] == exitTween then
						page.Visible = false
						page.Position = UDim2.new(0, 0, 0, 0)
						page.BackgroundTransparency = 0
						_exitTweens[name] = nil
					end
				end)
			else
				page.Visible = false
				page.Position = UDim2.new(0, 0, 0, 0)
			end
		end
	end
end

-- Page swap for the redesign: slide in/out by position only; pages stay see-through over the backdrop
function Navigation._swapPages(CURRENT_PAGE, refs)
	for name, page in pairs(refs.Pages) do
		if _exitTweens[name] then _exitTweens[name]:Cancel(); _exitTweens[name] = nil end
		if name == CURRENT_PAGE then
			page.Position = UDim2.new(0.03, 0, 0, 0)
			page.Visible = true
			TweenService:Create(page, TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Position = UDim2.new(0, 0, 0, 0)}):Play()
		else
			page.Visible = false
			page.Position = UDim2.new(0, 0, 0, 0)
		end
	end
end

function Navigation.buildPageHeader(page, titleText, subText, CURRENT_PAGE, skipPageBg, accentOverride)
	local accentClr = accentOverride or PAGE_ACCENT[CURRENT_PAGE] or THEME.GOLD
	if not skipPageBg then
		-- Page-wide accent wash: now more visible (was 0.055/0.88 — nearly invisible)
		local _pageBg = makeFrame(page, tint(THEME.BG, accentClr, 0.12))
		_pageBg.Size = UDim2.fromScale(1, 1)
		_pageBg.Position = UDim2.fromScale(0, 0)
		_pageBg.BackgroundTransparency = 0.40
		_pageBg.ZIndex = 0
		do
			local _bg = Instance.new("UIGradient")
			_bg.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, tint(accentClr, THEME.BG, 0.55)),
				ColorSequenceKeypoint.new(1, THEME.BG),
			})
			_bg.Rotation = 90
			_bg.Parent = _pageBg
		end
		-- Header wash: stronger accent presence (was 0.18/0.72)
		local headerWash = makeFrame(page, tint(THEME.CARD_ALT, accentClr, 0.30))
		headerWash.Position = UDim2.new(0, 0, 0, 0)
		headerWash.Size = UDim2.new(1, 0, 0, subText and subText ~= "" and 88 or 72)
		headerWash.BackgroundTransparency = 0.50
		addCorner(headerWash, 14)
		local _hwGrad = Instance.new("UIGradient")
		_hwGrad.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, tint(accentClr, THEME.CARD_ALT, 0.45)),
			ColorSequenceKeypoint.new(1, THEME.CARD),
		})
		_hwGrad.Rotation = 0
		_hwGrad.Parent = headerWash
	end
	-- Accent bar: thicker for stronger page identity
	local accentBar = makeFrame(page, accentClr)
	accentBar.Position = UDim2.new(0, 0, 0, 4)
	accentBar.Size = UDim2.new(0, 5, 0, subText and subText ~= "" and 78 or 62)
	accentBar.BackgroundTransparency = 0
	addCorner(accentBar, 999)
	if subText and subText ~= "" then
		local title = makeLabel(page, titleText, 40, THEME.WHITE, FONT.TITLE)
		title.Position = UDim2.new(0, 12, 0, 2)
		title.Size = UDim2.new(1, -12, 0, 44)
		title.TextStrokeColor3 = accentClr
		title.TextStrokeTransparency = 0.35
		local sub = makeLabel(page, subText, 18, THEME.SOFT, FONT.BODY)
		sub.Position = UDim2.new(0, 12, 0, 48)
		sub.Size = UDim2.new(1, -12, 0, 26)
	else
		local title = makeLabel(page, titleText, 44, THEME.WHITE, FONT.TITLE)
		title.Position = UDim2.new(0, 12, 0, 4)
		title.Size = UDim2.new(1, -12, 0, 50)
		title.TextStrokeColor3 = accentClr
		title.TextStrokeTransparency = 0.35
	end
	if not skipPageBg then
		-- Bottom accent wash (footer)
		local bottomWash = Instance.new("Frame")
		bottomWash.Name = "BottomWash"
		bottomWash.AnchorPoint = Vector2.new(0, 1)
		bottomWash.Position = UDim2.new(0, 0, 1, 0)
		bottomWash.Size = UDim2.new(1, 0, 0, 40)
		bottomWash.BackgroundColor3 = tint(THEME.BG, accentClr, 0.08)
		bottomWash.BackgroundTransparency = 0.35
		bottomWash.BorderSizePixel = 0
		bottomWash.ZIndex = 0
		bottomWash.Parent = page
		local bottomGrad = Instance.new("UIGradient", bottomWash)
		bottomGrad.Rotation = 270  -- fades upward
		bottomGrad.Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0),
			NumberSequenceKeypoint.new(1, 1),
		})
	end
end

function Navigation.updateNavBadges(refs, State, _live, CURRENT_PAGE)
	if not refs.NavBadges then return end
	-- Jobs badge: now a primary nav tab
	local _jobBadge = refs.NavBadges["Jobs"]
	if _jobBadge and _jobBadge.Parent then
		local _jobDone = false
		if State.Jobs and State.Jobs.Active and State.Jobs.StartTime and State.Jobs.Duration then
			local _syncOs = _live.jobbarSyncOsTime or os.time()
			local _syncTk = _live.jobbarSyncTick   or os.clock()
			local _elapsed = math.max(0, (_syncOs - State.Jobs.StartTime) + (os.clock() - _syncTk))
			_jobDone = _elapsed >= State.Jobs.Duration
		end
		local _wasJobVis = _prevBadgeVisible["Jobs"]
		_jobBadge.Visible = _jobDone and CURRENT_PAGE ~= "Jobs"
		-- Pulse badge when it becomes newly visible
		if _jobDone and CURRENT_PAGE ~= "Jobs" and not _wasJobVis then _pulseBadge(_jobBadge) end
		_prevBadgeVisible["Jobs"] = (_jobDone and CURRENT_PAGE ~= "Jobs")
	end
	-- Daily badge now shows on the merged "Rewards" drawer button
	local _dailyBadge = refs.NavBadges["Rewards"] or refs.NavBadges["Daily"]
	if _dailyBadge and _dailyBadge.Parent then
		local _claimedAt = State.Daily and State.Daily.StreakClaimedTime or 0
		local _dailyShow = (os.time() - _claimedAt) >= 72000
		local _dKey = _dailyBadge == refs.NavBadges["Rewards"] and "Rewards" or "Daily"
		local _wasDailyVis = _prevBadgeVisible[_dKey]
		_dailyBadge.Visible = _dailyShow
		if _dailyShow and not _wasDailyVis then _pulseBadge(_dailyBadge) end
		_prevBadgeVisible[_dKey] = _dailyShow
	end
	local _rerollBadge = refs.NavBadges["Rerolls"]
	if _rerollBadge and _rerollBadge.Parent then
		local _hasRolls = (State.Rerolls.Bloodline or 0) > 0
			or (State.Rerolls.Fruit   or 0) > 0
			or (State.Rerolls.Style   or 0) > 0
			or (State.Rerolls.Weapon  or 0) > 0
		local _rerollShow = _hasRolls and CURRENT_PAGE ~= "Rerolls"
		local _wasRerollVis = _prevBadgeVisible["Rerolls"]
		_rerollBadge.Visible = _rerollShow
		if _rerollShow and not _wasRerollVis then _pulseBadge(_rerollBadge) end
		_prevBadgeVisible["Rerolls"] = _rerollShow
	end

	-- More button badge: show if any drawer page has actionable content
	if refs._updateDrawerBadge then refs._updateDrawerBadge() end
end

-- Progressive page unlock: hides drawer buttons below player's UnlockTier
-- Called from StateWatcher on every state update.
-- Bottom nav (4-step tutorial): Home (always), Fight (step 1+), Train (step 2+), Jobs (step 3+), Rerolls (step 4+)
local TIER_UNLOCKS = {
	-- Tier 0: Home (always visible in primary nav)
	-- Tier 1: + Fight (primary nav)
	-- Tier 2: + Train (primary nav)
	-- Tier 3: + Jobs (primary nav)
	-- Tier 4: + Rerolls (primary nav), Fishing, Daily, BattlePass
	-- Tier 5: + Loadout (merged: Equipment+Skills), Upgrades
	-- Tier 6: + Shop, Leaderboard
	-- Tier 7: + Crew, Dungeon
	-- Tier 8: + Rebirth, Robux
	Jobs = 3,
	Fishing = 4, Rewards = 4,
	Loadout = 5, Upgrades = 5,
	Shop = 6, Leaderboard = 6,
	Crew = 7, Dungeon = 7,
	Rebirth = 8, Robux = 8,
}
function Navigation.updateUnlockVisibility(refs, State)
	-- All drawer items always visible — no tier gating on the More drawer.
	-- Players should always see every page that exists.
end

function Navigation.fmtReward(rw)
	if not rw then return "\226\128\148" end
	local parts = {}
	if rw.Beli then table.insert(parts, fmt(rw.Beli) .. " Beli") end
	if rw.BloodlineRerolls then table.insert(parts, rw.BloodlineRerolls .. " BL Reroll" .. (rw.BloodlineRerolls > 1 and "s" or "")) end
	if rw.StyleRerolls then table.insert(parts, rw.StyleRerolls .. " Style Reroll" .. (rw.StyleRerolls > 1 and "s" or "")) end
	if rw.FruitRerolls then table.insert(parts, rw.FruitRerolls .. " Fruit Reroll" .. (rw.FruitRerolls > 1 and "s" or "")) end
	if rw.WeaponRerolls then table.insert(parts, rw.WeaponRerolls .. " Wpn Reroll" .. (rw.WeaponRerolls > 1 and "s" or "")) end
	if rw.Title then table.insert(parts, 'Title: "' .. rw.Title .. '"') end
	return #parts > 0 and table.concat(parts, ", ") or "\226\128\148"
end

-- ── Sub-tab strip: wrapper around UIComponents.makeSubTabStrip ──
-- Used by merged pages (Loadout = Equipment+Shop, Rewards = Daily+BattlePass)
-- tabs = list of {Id = "PageName", Label = "Display Name"} entries
-- activeName = Id of the currently active sub-tab
-- onSwitch = callback(tabId) to navigate to that sub-page
function Navigation.buildSubTabStrip(page, groupName, tabs, activeName, onSwitch)
	local accent = PAGE_ACCENT[groupName] or THEME.GOLD
	local strip = UIComponents.makeSubTabStrip(page, tabs, activeName, function(tabId)
		onSwitch(tabId)
	end, accent)
	return strip
end

-- ── Sub-tab group definitions ──
-- Centralized so page modules can query their group without hardcoding
Navigation.SUB_TAB_GROUPS = {
	Loadout = {
		{Id = "Equipment", Label = "Equipment"},
		{Id = "Shop", Label = "Shop"},
	},
	Rewards = {
		{Id = "Daily", Label = "Daily"},
		{Id = "BattlePass", Label = "Battle Pass"},
	},
}

-- ══════════════════════════════════════════════════════════════════════
-- ── Attention Pulse Beacons ──────────────────────────────────────────
-- Pulsing notification dots on nav buttons for unclaimed rewards / actions.
-- Usage:
--   Navigation.updateNavBeacon(refs, "Jobs", 3, THEME.GOLD)
--   Navigation.clearNavBeacon(refs, "Jobs")
-- ══════════════════════════════════════════════════════════════════════

-- Beacon instance cache: { [buttonName] = { dot, ring, countLabel, dotScale, tweens={} } }
local _beaconCache = {}

-- Destroy all running tweens in a beacon entry
local function _cancelBeaconTweens(entry)
	if not entry or not entry.tweens then return end
	for _, tw in pairs(entry.tweens) do
		if tw and tw.Cancel then
			tw:Cancel()
		end
	end
	entry.tweens = {}
end

-- Build or retrieve beacon instances on a nav button
local function _ensureBeacon(refs, buttonName)
	-- Reuse if already built and still parented
	local cached = _beaconCache[buttonName]
	if cached and cached.dot and cached.dot.Parent then
		return cached
	end

	-- Find the nav button
	local btn = refs.NavButtons and refs.NavButtons[buttonName]
	if not btn then return nil end

	-- ── Dot (8px circle) ───────────────────────────────────────
	local dot = Instance.new("Frame")
	dot.Name = "BeaconDot"
	dot.Size = UDim2.fromOffset(10, 10)
	dot.AnchorPoint = Vector2.new(0.5, 0.5)
	dot.Position = UDim2.new(0.82, 0, 0, 10)
	dot.BackgroundColor3 = THEME.RED
	dot.BackgroundTransparency = 0
	dot.BorderSizePixel = 0
	dot.ZIndex = btn.ZIndex + 4
	dot.Visible = false
	dot.Parent = btn
	addCorner(dot, 999)

	-- Dot stroke
	local dotStroke = Instance.new("UIStroke")
	dotStroke.Color = THEME.WHITE
	dotStroke.Thickness = 1
	dotStroke.Transparency = 0.40
	dotStroke.Parent = dot

	-- Dot UIScale for breathing
	local dotScale = Instance.new("UIScale")
	dotScale.Scale = 1.0
	dotScale.Parent = dot

	-- ── Expanding ring ─────────────────────────────────────────
	local ring = Instance.new("Frame")
	ring.Name = "BeaconRing"
	ring.Size = UDim2.fromOffset(10, 10)
	ring.AnchorPoint = Vector2.new(0.5, 0.5)
	ring.Position = UDim2.new(0.82, 0, 0, 10)
	ring.BackgroundTransparency = 1
	ring.BorderSizePixel = 0
	ring.ZIndex = btn.ZIndex + 3
	ring.Visible = false
	ring.Parent = btn
	addCorner(ring, 999)

	local ringStroke = Instance.new("UIStroke")
	ringStroke.Color = THEME.RED
	ringStroke.Thickness = 1.5
	ringStroke.Transparency = 0
	ringStroke.Parent = ring

	local ringScale = Instance.new("UIScale")
	ringScale.Scale = 1.0
	ringScale.Parent = ring

	-- ── Count label ────────────────────────────────────────────
	local countLabel = makeLabel(dot, "", 10, THEME.WHITE, FONT.MONO, Enum.TextXAlignment.Center)
	countLabel.Size = UDim2.fromScale(1, 1)
	countLabel.Position = UDim2.fromScale(0, 0)
	countLabel.TextYAlignment = Enum.TextYAlignment.Center
	countLabel.ZIndex = dot.ZIndex + 1
	countLabel.Visible = false

	local entry = {
		dot = dot,
		dotStroke = dotStroke,
		dotScale = dotScale,
		ring = ring,
		ringStroke = ringStroke,
		ringScale = ringScale,
		countLabel = countLabel,
		tweens = {},
		currentColor = nil,
	}
	_beaconCache[buttonName] = entry
	return entry
end

-- Start the perpetual animations on a beacon
local function _startBeaconAnimations(entry)
	_cancelBeaconTweens(entry)

	-- Dot breathing: UIScale 1.0 <-> 1.3, 2s Sine.InOut infinite reversing
	local breathTween = TweenService:Create(entry.dotScale,
		TweenInfo.new(2.0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
		{ Scale = 1.3 })
	breathTween:Play()
	entry.tweens.breath = breathTween

	-- Ring expand: scale 1.0 -> 2.0, 1.5s loop (non-reversing, repeats)
	local ringExpandTween = TweenService:Create(entry.ringScale,
		TweenInfo.new(1.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, -1, false),
		{ Scale = 2.0 })
	ringExpandTween:Play()
	entry.tweens.ringExpand = ringExpandTween

	-- Ring fade: transparency 0 -> 1, matching 1.5s loop
	local ringFadeTween = TweenService:Create(entry.ringStroke,
		TweenInfo.new(1.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, -1, false),
		{ Transparency = 1 })
	ringFadeTween:Play()
	entry.tweens.ringFade = ringFadeTween
end

--- Update (or create) a pulsing beacon on a nav button.
--- @param refs table — UI refs containing NavButtons
--- @param buttonName string — key in refs.NavButtons (e.g. "Jobs", "Rerolls")
--- @param count number — pending action count (0 hides, 1+ shows; >9 displays "9+")
--- @param color Color3 — THEME.RED / THEME.GOLD / THEME.GREEN
function Navigation.updateNavBeacon(refs, buttonName, count, color)
	if not count or count <= 0 then
		Navigation.clearNavBeacon(refs, buttonName)
		return
	end

	local entry = _ensureBeacon(refs, buttonName)
	if not entry then return end

	-- Update color if changed
	if entry.currentColor ~= color then
		entry.currentColor = color
		entry.dot.BackgroundColor3 = color
		entry.dotStroke.Color = color:Lerp(THEME.WHITE, 0.35)
		entry.ringStroke.Color = color
	end

	-- Update count display
	if count > 1 then
		local txt = count > 9 and "9+" or tostring(count)
		entry.countLabel.Text = txt
		entry.countLabel.Visible = true
		-- Expand dot to fit count text
		local dotW = count > 9 and 16 or 12
		entry.dot.Size = UDim2.fromOffset(dotW, 12)
		entry.ring.Size = UDim2.fromOffset(dotW, 12)
	else
		entry.countLabel.Visible = false
		entry.dot.Size = UDim2.fromOffset(10, 10)
		entry.ring.Size = UDim2.fromOffset(10, 10)
	end

	-- Show and start animations if not already visible
	if not entry.dot.Visible then
		entry.dot.Visible = true
		entry.ring.Visible = true
		entry.dotScale.Scale = 1.0
		entry.ringScale.Scale = 1.0
		entry.ringStroke.Transparency = 0
		_startBeaconAnimations(entry)
	end
end

--- Remove a beacon from a nav button.
--- @param refs table — UI refs containing NavButtons
--- @param buttonName string — key in refs.NavButtons
function Navigation.clearNavBeacon(_refs, buttonName)
	local entry = _beaconCache[buttonName]
	if not entry then return end

	_cancelBeaconTweens(entry)

	if entry.dot and entry.dot.Parent then
		entry.dot.Visible = false
	end
	if entry.ring and entry.ring.Parent then
		entry.ring.Visible = false
	end
	entry.currentColor = nil
end

--- Clear all beacons (e.g. on nav rebuild).
function Navigation.clearAllBeacons()
	for _, entry in pairs(_beaconCache) do
		_cancelBeaconTweens(entry)
		if entry.dot then
			entry.dot:Destroy()
		end
		if entry.ring then
			entry.ring:Destroy()
		end
	end
	_beaconCache = {}
end

return Navigation