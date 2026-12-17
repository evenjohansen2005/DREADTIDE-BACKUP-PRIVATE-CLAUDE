-- UIMain.lua (LocalScript -- StarterPlayerScripts/Client)
-- Main UI orchestrator extracted from UIBuilder.lua.
-- Boots the GUI skeleton, connects networking, runs tick loop.
-- Delegates page rendering to Split/StarterPlayerScripts/Client/Pages/*.

if not game:IsLoaded() then game.Loaded:Wait() end

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local MarketplaceService = game:GetService("MarketplaceService")
local UserInputService = game:GetService("UserInputService")


local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local SFX = require(script.Parent:WaitForChild("SFX"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))
local GameHelpers = require(script.Parent:WaitForChild("GameHelpers"))
local Animations = require(script.Parent:WaitForChild("Animations"))
local BuildReveal = require(script.Parent:WaitForChild("BuildReveal"))
local IntroSplash = require(script.Parent:WaitForChild("IntroSplash"))
local RollReveal = require(script.Parent:WaitForChild("RollReveal"))
local Chrome = require(script.Parent:WaitForChild("Chrome"))
local Navigation = require(script.Parent:WaitForChild("Navigation"))
local Tutorial = require(script.Parent:WaitForChild("Tutorial"))
local PageTips = require(script.Parent:WaitForChild("PageTips"))
local LiveUpdaters = require(script.Parent:WaitForChild("LiveUpdaters"))
local StateWatcher = require(script.Parent:WaitForChild("StateWatcher"))
local TickLoop = require(script.Parent:WaitForChild("TickLoop"))

-- Lazy page loader: modules compiled on first navigation, not at startup.
-- Cuts initial load from ~26K lines to ~10K, preventing script timeout on live Roblox.
local _pagesFolder = script.Parent:WaitForChild("Pages")
local _pageCache = {}
local function _requirePage(name)
	if not _pageCache[name] then
		_pageCache[name] = require(_pagesFolder:WaitForChild("Page" .. name))
	end
	return _pageCache[name]
end
-- Pre-load Home (default landing page) so first render is instant
local PageHome = _requirePage("Home")


local THEME = Theme.THEME
local FONT = Theme.FONT
local ICON = Theme.ICON
local tint = Theme.tint
local vividTint = Theme.vividTint
local boldTint = Theme.boldTint
local fmt = Utils.fmt
local fmtTime = Utils.fmtTime
local create = Utils.create
local clearChildren = Utils.clearChildren

local IS_PHONE = GameConstants.IS_PHONE
local rSize = GameConstants.rSize

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

-- Destroy old GUI if present
local old = playerGui:FindFirstChild("PirateOdysseyUI")
if old then old:Destroy() end

-- State
local State = PrototypeData.CreateState()

local UIState = {
	MusicEnabled = true,
	ConfirmRebirth = true,
	RerollConfirmThreshold = "Epic",
	_musicTrackIdx = 1,
}

-- Shared mutable page state
local CURRENT_PAGE = "Home"
local CURRENT_REROLL_CATEGORY = "Bloodline"
local CURRENT_UPGRADE_TIER = 1
local CURRENT_TRAIN_SUBTAB = "Train"
local CURRENT_FIGHT_ARC = nil
local CURRENT_FIGHT_STAGE = nil
local SELECTED_DUNGEON_ID = nil
local _combatAnimating = false
local _fishingCD = false
local _lastTrainUnlockSig = ""
local _lastJobSig = ""
-- Sub-tab state for merged pages (nav restructure)
local CURRENT_LOADOUT_SUBTAB = "Equipment"  -- "Equipment" | "Shop"
local CURRENT_REWARDS_SUBTAB = "Daily"      -- "Daily" | "BattlePass"

local SFX_ENABLED = true

-- Wire Animations into UIComponents so it can call burstParticles etc.
if UIComponents.setAnimations then
	UIComponents.setAnimations(Animations)
end

local refs = {
	HeaderValues = {},
	NavButtons = {},
	NavMarkers = {},
	NavBadges = {},
	NavTopStripes = {},
	NavNameLabels = {},
	Pages = {},
	PageAccent = nil,
	SignalsWrap = nil,
	SettingsButton = nil,
	Modal = {},
	Music = {},
}

local _live = {}
local _connections = {}

local function _connect(signal, fn)
	local conn = signal:Connect(fn)
	table.insert(_connections, conn)
	return conn
end

-- ====================================================================
-- buildScreen -- creates the full ScreenGui skeleton, header, nav, pages, toast
-- Extracted from UIBuilder.lua buildScreen() (lines 720-1152), adapted for
-- the split architecture's module references.
-- ====================================================================
local PAGE_ACCENT = Theme.PAGE_ACCENT
local MUSIC_TRACKS = GameConstants.MUSIC_TRACKS
local makeFrame = UIComponents.makeFrame
local makeLabel = UIComponents.makeLabel
local makeButton = UIComponents.makeButton
local makeCard = UIComponents.makeCard
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke

local NAV_ORDER = {
	"Home","Fight","Dungeon","Train","Jobs","Upgrades","Skills","Equipment",
	"Shop","Rerolls","Crew","Fishing","Rebirth","Robux","Leaderboard",
	"Daily","Settings","BattlePass",
}

local function buildScreen()
	game:GetService("GuiService").AutoSelectGuiEnabled = false
	local gui = create("ScreenGui", {
		Name = "PirateOdysseyUI",
		ResetOnSpawn = false,
		-- Cover the whole screen (no Roblox sky strip). The header grows by the
		-- CoreGui inset below, so the menu/chat buttons sit in its top strip.
		IgnoreGuiInset = true,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
		Parent = playerGui,
	})
	UIComponents.protectButtonText(gui)
	local root = makeFrame(gui, THEME.BG)
	root.Size = UDim2.fromScale(1, 1)
	refs.ShakeRoot = root
	local musicSound = create("Sound", {
		Name = "AmbientMusic",
		Parent = gui,
		Looped = false,
		Volume = 0,
		SoundId = MUSIC_TRACKS[1] or "",
	})
	refs.Music.Sound = musicSound
	SFX.init(gui)

	-- Track cycling: when a song ends, switch to the next one
	musicSound.Ended:Connect(function()
		if not UIState.MusicEnabled then return end
		UIState._musicTrackIdx = (UIState._musicTrackIdx % #MUSIC_TRACKS) + 1
		musicSound.SoundId = MUSIC_TRACKS[UIState._musicTrackIdx] or MUSIC_TRACKS[1]
		task.wait(0.5)
		if UIState.MusicEnabled then musicSound:Play() end
	end)
	-- Intro flow handled by StateWatcher -- do not set introSeen here.
	refs.SkipIntro = function() _live.introSeen = true end
	-- -- Layout skeleton ----------------------------
	-- Safe area top inset (notch / status bar on phones)
	local _topInset = 0
	-- Roblox topbar buttons are avoided with horizontal header padding (see fitTopbar)
	-- Safe area bottom inset (gesture bar / home indicator on modern phones)
	-- Roblox ScreenGui with IgnoreGuiInset=true extends behind system chrome.
	-- On phones with gesture bars (iPhone X+, modern Android), the bottom
	-- 34px is reserved for the system home indicator / swipe zone.
	-- We pad the nav bar above it so taps always register reliably.
	local _bottomInset = 0
	-- ====================================================================
	-- CHROME (redesign): full-screen page art, see-through header, bottom nav. See Chrome.lua / docs/redesign/boards.
	-- ====================================================================
	Chrome.buildBackdrop(root)
	Chrome.buildHeader(root, refs, {
		openSettings = function() SFX.play("Click"); if refs.ShowSettingsModal then refs.ShowSettingsModal() end end,
		openShop = function() SFX.play("Click"); if refs.Navigate then refs.Navigate("Robux") end end,
	})
	local _headerH, _navH = Chrome.heights(root)
	-- Legacy chrome refs that pages still recolor per page: kept, hidden, so those calls stay harmless
	local _legacy = makeFrame(root, THEME.BG)
	_legacy.Name = "LegacyChrome"
	_legacy.Visible = false
	refs.HeaderStroke = Instance.new("UIStroke", _legacy)
	refs.HeaderAccent = makeFrame(_legacy, THEME.GOLD)
	refs.HeaderGrad = Instance.new("UIGradient", refs.HeaderAccent)
	refs.HeaderDivider = makeFrame(_legacy, THEME.GOLD)
	local _navTotalH = _navH + _bottomInset  -- total bottom reservation incl. safe area
	-- Page holder sits between header and nav; pages are see-through so the backdrop art shows
	local pageHolder = makeFrame(root, THEME.BG)
	pageHolder.BackgroundTransparency = 1
	pageHolder.Position = UDim2.new(0, 0, 0, _headerH)
	pageHolder.Size = UDim2.new(1, 0, 1, -(_headerH + _navTotalH))
	refs.pageHolder = pageHolder
	local function _fitPageHolder()
		_headerH, _navH = Chrome.heights(root)
		_navTotalH = _navH + _bottomInset
		pageHolder.Position = UDim2.new(0, 0, 0, _headerH)
		pageHolder.Size = UDim2.new(1, 0, 1, -(_headerH + _navTotalH))
	end
	_connect(root:GetPropertyChangedSignal("AbsoluteSize"), _fitPageHolder)
	local _bleedFrame = makeFrame(_legacy, THEME.BG)
	refs.PageBleed = {Frame = _bleedFrame, Grad = Instance.new("UIGradient", _bleedFrame)}
	refs.NavAccentLine = makeFrame(_legacy, THEME.GOLD)
	refs.NavStroke = Instance.new("UIStroke", _legacy)
	refs.PageAccent = makeFrame(_legacy, THEME.GOLD)
	for _, pageName in ipairs(NAV_ORDER) do
		local page = create("ScrollingFrame", {
			Name = pageName .. "Page",
			BackgroundTransparency = 1,
			BackgroundColor3 = THEME.BG,
			ScrollingDirection = Enum.ScrollingDirection.Y,
			BorderSizePixel = 0,
			Parent = pageHolder,
			Position = UDim2.new(0, 0, 0, 0),
			Size = UDim2.new(1, 0, 1, 0),
			Visible = false,
			ScrollBarThickness = 6,
			CanvasSize = UDim2.new(0, 0, 0, 0),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
		})
		page.ScrollBarImageColor3 = PAGE_ACCENT[pageName] or THEME.GOLD
		refs.Pages[pageName] = page
	end
	-- Primary tabs + drawer nav
	local PRIMARY_NAV   = {"Home", "Fight", "Jobs", "Rerolls", "Train"}

	-- Toast notification system (defined before _navNavigate so makeToast is in scope)
	local toastLayer = create("Frame", {
		BackgroundTransparency = 1,
		Active = false,
		Parent = root,
		Position = UDim2.new(0, 0, 0, _headerH + 14),
		Size = UDim2.new(1, 0, 1, -(_navTotalH + _headerH + 14)),
		ZIndex = 50,
	})
	toastLayer.Interactable = false
	local _activeToasts = {}   -- [{frame, h}]
	local _toastQueue = {}
	local _MAX_VISIBLE_TOASTS = IS_PHONE and 2 or 3
	-- Smoothly reposition all active toasts so they never overlap
	local function _repositionToasts()
		local y = 18
		for _, t in ipairs(_activeToasts) do
			TweenService:Create(t.frame, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				Position = UDim2.new(0.5, 0, 0, y),
			}):Play()
			y = y + t.h + 10
		end
	end
	local function _showToast(text, color, dur, w, h)
		-- Dark bg with subtle color tint -- WHITE text always readable
		local toastBg = color:Lerp(THEME.BG, 0.72)
		local toast = makeCard(toastLayer, toastBg, 8)
		toast.AnchorPoint = Vector2.new(0.5, 0)
		toast.Position = UDim2.new(0.5, 0, 0, -(h + 18))
		toast.Size = UDim2.new(0, w, 0, h)
		toast.ZIndex = 51
		addStroke(toast, tint(color, THEME.WHITE, 0.25), 1.5)
		-- Left accent edge (colored pill)
		local toastEdge = makeFrame(toast, color)
		toastEdge.Position = UDim2.new(0, 0, 0, 4)
		toastEdge.Size = UDim2.new(0, 4, 1, -8)
		toastEdge.BackgroundTransparency = 0.0
		addCorner(toastEdge, 999)
		toastEdge.ZIndex = 52
		-- Always WHITE text -- dark bg guarantees contrast
		local toastLabel = makeLabel(toast, text, 15, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
		toastLabel.Position = UDim2.new(0, 14, 0, 0)
		toastLabel.Size = UDim2.new(1, -28, 1, 0)
		toastLabel.ZIndex = 52
		toastLabel.TextStrokeColor3 = THEME.BG
		toastLabel.TextStrokeTransparency = 0.35
		-- Track this toast
		local entry = {frame = toast, h = h}
		table.insert(_activeToasts, entry)
		_repositionToasts()
		task.delay(dur, function()
			-- Slide out upward
			TweenService:Create(toast, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				Position = UDim2.new(0.5, 0, 0, -(h + 18)),
			}):Play()
			task.delay(0.20, function()
				toast:Destroy()
				-- Remove from active list and reposition remaining
				for i, t in ipairs(_activeToasts) do
					if t == entry then table.remove(_activeToasts, i); break end
				end
				_repositionToasts()
				-- Process queued toasts
				if #_toastQueue > 0 and #_activeToasts < _MAX_VISIBLE_TOASTS then
					task.delay(0.10, function()
						if #_toastQueue > 0 and #_activeToasts < _MAX_VISIBLE_TOASTS then
							local nxt = table.remove(_toastQueue, 1)
							_showToast(nxt.text, nxt.color, nxt.dur, nxt.w, nxt.h)
						end
					end)
				end
			end)
		end)
	end
	local function makeToast(text, color, duration, width, height)
		-- Accept string color names (e.g. "MUTED", "BLUE") or Color3 values
		if type(color) == "string" then color = THEME[color] or THEME.GOLD end
		color    = color    or THEME.GOLD
		duration = duration or 3.5
		local _defaultW = IS_PHONE and math.min(440, math.floor(root.AbsoluteSize.X - 32)) or 440
		local w  = width    or _defaultW
		if IS_PHONE then w = math.min(w, math.floor(root.AbsoluteSize.X - 32)) end
		local h  = height   or 46
		if #_activeToasts >= _MAX_VISIBLE_TOASTS then
			table.insert(_toastQueue, {text = text, color = color, dur = duration, w = w, h = h})
			return
		end
		_showToast(text, color, duration, w, h)
	end
	refs.MakeToast = makeToast

	local function _navNavigate(pName)
		-- Tutorial nav gate: block navigation to locked pages
		if not Tutorial.isNavUnlocked(pName, State, _live) then
			local step = Tutorial.getTutorialStep(State, _live)
			local _th = {[1]="Win your first fight!",[2]="Start training first!",[3]="Start a Job first!",[4]="Roll your Bloodline first!"}
			makeToast("Locked  --  " .. (_th[step] or "Finish the tutorial!"), "MUTED", 2.5)
			return
		end
		SFX.play("Transition")
		if CURRENT_PAGE == "Train" and pName ~= "Train" and not _live.trainBgToastShown then
			_live.trainBgToastShown = true
			makeToast("Training continues in the background!", "BLUE", 3.5)
		end
		CURRENT_PAGE = pName
		if pName == "Train"   then _live.tutVisitedTrain   = true end
		if pName == "Jobs"    then _live.tutVisitedJobs     = true end
		if pName == "Fishing" then _live.tutVisitedFishing  = true end
		if pName == "Fight"   then CURRENT_FIGHT_ARC = nil; CURRENT_FIGHT_STAGE = nil end
		if refs.RefreshCurrent then refs.RefreshCurrent() else refs.RefreshAll() end
		-- Page tip banner: show tutorial or info tip on navigation
		task.delay(0.3, function()
			if CURRENT_PAGE == pName then
				PageTips.onNavigate(pName, pageHolder, _live, State, PAGE_ACCENT[pName], refs)
			end
		end)
		-- Per-page entrance animations are handled by each Page*.refresh() via
		-- UIComponents.playEntranceAnimation. No global stagger needed here
		-- (it collided with per-page animations, capturing transparent states
		-- as targets and tweening elements back to invisible on first load).
	end
	refs.Navigate = _navNavigate  -- expose for header buttons created before _navNavigate
	refs.ShakeCurrency = function(currencyType)
		Navigation.shakeHeaderCurrency(currencyType, refs)
	end
	-- Bottom nav (Chrome): primary tabs + More
	local navRow, moreBtn = Chrome.buildNav(root, refs, function(pageName)
		SFX.play("Click")
		_navNavigate(pageName)
	end)
	refs.NavRowReal = navRow

	-- More sheet (MoreDrawer.lua, redesign board More.dc.html)
	local MoreDrawer = require(script.Parent:WaitForChild("MoreDrawer"))
	MoreDrawer.build(root, refs, moreBtn, {
		navigate = function(page) _navNavigate(page) end,
		sfx = SFX,
		getState = function() return State end,
		currentPage = function() return CURRENT_PAGE end,
	})
	refs.OpenDrawer = MoreDrawer.open
	refs.CloseDrawer = MoreDrawer.close

	-- -- Nav bar defensive checks ----------------------------------------
	if #navRow:GetChildren() < 3 then
		warn("[UIMain] Nav bar has fewer than expected children -- possible render failure")
	end
	navRow.Visible = true
	navRow.ZIndex = 5
	navRow.ClipsDescendants = false
	navRow.BackgroundTransparency = 0
	refs.NavRow = navRow
	-- Modal system: minimal implementation so pages that call ShowModal don't crash.
	-- Creates a centered confirmation dialog with title, body, confirm, and cancel.
	-- Darker scrim (0.25 transparency = 0.75 opacity) to really focus attention on modal
	local modalOverlay = create("TextButton", {
		Name = "ModalOverlay",
		Text = "",
		AutoButtonColor = false,
		BackgroundColor3 = THEME.BG,
		BackgroundTransparency = 0.25,
		Size = UDim2.fromScale(1, 1),
		ZIndex = 90,
		Visible = false,
		Parent = gui,
	})
	local _modalW = rSize(420, math.min(420, math.floor(root.AbsoluteSize.X - 32)))
	local _modalH = IS_PHONE and math.min(220, math.floor(root.AbsoluteSize.Y - 60)) or 220
	local modalCard = makeCard(modalOverlay, tint(THEME.CARD, THEME.WHITE, 0.06), 16)
	modalCard.AnchorPoint = Vector2.new(0.5, 0.5)
	modalCard.Position = UDim2.new(0.5, 0, 0.5, 0)
	modalCard.Size = UDim2.new(0, _modalW, 0, _modalH)
	modalCard.ZIndex = 91
	local modalTitle = makeLabel(modalCard, "", 20, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
	modalTitle.Position = UDim2.new(0, 16, 0, 14)
	modalTitle.Size = UDim2.new(1, -32, 0, 24)
	modalTitle.ZIndex = 92
	local modalBody = makeLabel(modalCard, "", 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Center, Enum.TextYAlignment.Top, true)
	modalBody.Position = UDim2.new(0, 16, 0, 44)
	modalBody.Size = UDim2.new(1, -32, 0, _modalH - 120)
	modalBody.ZIndex = 92
	local modalConfirmBtn = makeButton(modalCard, "Confirm", tint(THEME.GREEN, THEME.BG, 0.25), THEME.WHITE)
	modalConfirmBtn.Position = UDim2.new(0.5, -110, 1, -52)
	modalConfirmBtn.Size = UDim2.new(0, 100, 0, 40)
	modalConfirmBtn.ZIndex = 92
	local modalCancelBtn = makeButton(modalCard, "Cancel", THEME.CARD_ALT, THEME.SOFT)
	modalCancelBtn.Position = UDim2.new(0.5, 10, 1, -52)
	modalCancelBtn.Size = UDim2.new(0, 100, 0, 40)
	modalCancelBtn.ZIndex = 92
	refs.Modal = {Overlay = modalOverlay, Card = modalCard, Title = modalTitle, Body = modalBody, Confirm = modalConfirmBtn, Cancel = modalCancelBtn}
	-- Tap-outside-to-dismiss on modal overlay
	modalOverlay.MouseButton1Click:Connect(function()
		if refs.HideModal then refs.HideModal() end
	end)

	refs.HideModal = function()
		TweenService:Create(modalOverlay, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {BackgroundTransparency = 1}):Play()
		local shrink = TweenService:Create(refs.Modal.Card, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {Size = UDim2.new(0, _modalW * 0.9, 0, _modalH * 0.9)})
		shrink:Play()
		shrink.Completed:Connect(function()
			modalOverlay.Visible = false
		end)
	end
	refs.ShowModal = function(title, body, confirmText, onConfirm, cancelText)
		modalTitle.Text = title or "Confirm"
		modalBody.Text = body or ""
		modalConfirmBtn.Text = confirmText or "Confirm"
		modalCancelBtn.Text = cancelText or "Cancel"
		modalOverlay.Visible = true
		modalOverlay.BackgroundTransparency = 1
		refs.Modal.Card.Size = UDim2.new(0, _modalW * 0.9, 0, _modalH * 0.9)
		-- Snappy modal open (0.20s) with darker scrim (0.25 transparency = 75% opacity)
		TweenService:Create(modalOverlay, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {BackgroundTransparency = 0.25}):Play()
		TweenService:Create(refs.Modal.Card, TweenInfo.new(0.20, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Size = UDim2.new(0, _modalW, 0, _modalH)}):Play()
		-- Disconnect old connections
		for _, conn in ipairs(refs.Modal._conns or {}) do conn:Disconnect() end
		refs.Modal._conns = {}
		table.insert(refs.Modal._conns, modalConfirmBtn.MouseButton1Click:Connect(function()
			refs.HideModal()
			if onConfirm then onConfirm() end
		end))
		table.insert(refs.Modal._conns, modalCancelBtn.MouseButton1Click:Connect(function()
			refs.HideModal()
		end))
	end

	-- Expose nav helper for keyboard shortcuts (defined after buildScreen)
	refs.NavNavigate = _navNavigate
end
buildScreen()
UIComponents.refreshMusicState(refs, UIState)

-- ====================================================================
-- Keyboard shortcuts: 1-5 primary nav, M = More drawer, R = Rerolls, Esc = close chain
-- ====================================================================
UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if gameProcessed then return end
	if input.UserInputType ~= Enum.UserInputType.Keyboard then return end
	local key = input.KeyCode
	-- the fight screen takes the number keys (skills) and blocks nav hotkeys under it
	if refs.CombatKeys and refs.CombatKeys(key) then return end
	-- 1-5: primary nav tabs (Home, Fight, Jobs, Rerolls, Train)
	if key == Enum.KeyCode.One then
		refs.NavNavigate("Home")
	elseif key == Enum.KeyCode.Two then
		refs.NavNavigate("Fight")
	elseif key == Enum.KeyCode.Three then
		refs.NavNavigate("Jobs")
	elseif key == Enum.KeyCode.Four then
		refs.NavNavigate("Rerolls")
	elseif key == Enum.KeyCode.Five then
		refs.NavNavigate("Train")
	-- 6-0: drawer pages
	elseif key == Enum.KeyCode.Six then
		refs.NavNavigate("Daily")
	elseif key == Enum.KeyCode.Seven then
		refs.NavNavigate("BattlePass")
	elseif key == Enum.KeyCode.Eight then
		refs.NavNavigate("Upgrades")
	elseif key == Enum.KeyCode.Nine then
		refs.NavNavigate("Equipment")
	elseif key == Enum.KeyCode.Zero then
		refs.NavNavigate("Skills")
	-- Letters: more drawer pages
	elseif key == Enum.KeyCode.Q then
		refs.NavNavigate("Crew")
	elseif key == Enum.KeyCode.E then
		refs.NavNavigate("Dungeon")
	elseif key == Enum.KeyCode.F then
		refs.NavNavigate("Fishing")
	elseif key == Enum.KeyCode.G then
		refs.NavNavigate("Shop")
	elseif key == Enum.KeyCode.B then
		refs.NavNavigate("Rebirth")
	elseif key == Enum.KeyCode.L then
		refs.NavNavigate("Leaderboard")
	elseif key == Enum.KeyCode.X then
		refs.NavNavigate("Robux")
	-- M: toggle More drawer
	elseif key == Enum.KeyCode.M then
		if refs.OpenDrawer then refs.OpenDrawer() end
	-- R: go to Rerolls (shortcut)
	elseif key == Enum.KeyCode.R then
		if CURRENT_PAGE ~= "Rerolls" then refs.NavNavigate("Rerolls") elseif refs.RollNow then refs.RollNow() end
	-- Escape: close chain (settings -> modal -> drawer)
	elseif key == Enum.KeyCode.Escape then
		if refs._settingsOverlay and refs._settingsOverlay.Parent then
			local overlay = refs._settingsOverlay
			TweenService:Create(overlay, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
				{BackgroundTransparency = 1}):Play()
			task.delay(0.17, function()
				if overlay and overlay.Parent then overlay:Destroy() end
			end)
		elseif refs.Modal and refs.Modal.Overlay and refs.Modal.Overlay.Visible then
			if refs.HideModal then refs.HideModal() end
		elseif refs.CloseDrawer then
			refs.CloseDrawer()
		end
	end
end)

-- Context object passed to page modules
local ctx = {
	State = State,
	UIState = UIState,
	refs = refs,
	_live = _live,
	THEME = THEME,
	PAGE_ACCENT = Theme.PAGE_ACCENT,
	PrototypeData = PrototypeData,
	TweenService = TweenService,
	-- Current page state accessors
	getCurrentPage = function() return CURRENT_PAGE end,
	setCurrentPage = function(p) CURRENT_PAGE = p end,
	getRerollCategory = function() return CURRENT_REROLL_CATEGORY end,
	setRerollCategory = function(c) CURRENT_REROLL_CATEGORY = c end,
	getUpgradeTier = function() return CURRENT_UPGRADE_TIER end,
	setUpgradeTier = function(t) CURRENT_UPGRADE_TIER = t end,
	getTrainSubtab = function() return CURRENT_TRAIN_SUBTAB end,
	setTrainSubtab = function(t) CURRENT_TRAIN_SUBTAB = t end,
	getFightArc = function() return CURRENT_FIGHT_ARC end,
	setFightArc = function(a) CURRENT_FIGHT_ARC = a end,
	getFightStage = function() return CURRENT_FIGHT_STAGE end,
	setFightStage = function(s) CURRENT_FIGHT_STAGE = s end,
	getDungeonId = function() return SELECTED_DUNGEON_ID end,
	setDungeonId = function(d) SELECTED_DUNGEON_ID = d end,
	getCombatAnimating = function() return _combatAnimating end,
	setCombatAnimating = function(v) _combatAnimating = v end,
	getFishingCD = function() return _fishingCD end,
	setFishingCD = function(v) _fishingCD = v end,
	-- Merged page sub-tab accessors (nav restructure)
	getLoadoutSubtab = function() return CURRENT_LOADOUT_SUBTAB end,
	setLoadoutSubtab = function(t) CURRENT_LOADOUT_SUBTAB = t end,
	getRewardsSubtab = function() return CURRENT_REWARDS_SUBTAB end,
	setRewardsSubtab = function(t) CURRENT_REWARDS_SUBTAB = t end,
	-- Shared module functions
	UIComponents = UIComponents,
	GameHelpers = GameHelpers,
	Navigation = Navigation,
	Utils = Utils,
	Theme = Theme,
	SFX = SFX,
	-- Connection helper (tracked for cleanup)
	_connect = _connect,
}
-- ====================================================================
-- Sub-tab strip builder (reusable for Loadout and Rewards merged pages)
-- Creates a horizontal pill-button strip at the top of a merged page.
-- ====================================================================
local function buildSubTabStrip(page, subtabs, activeTab, accentMap, labelMap, onSelect)
	local stripCard = makeCard(page, tint(THEME.PANEL, THEME.BORDER, 0.08), 10)
	stripCard.Name = "SubTabStrip"
	stripCard.Position = UDim2.new(0, 0, 0, 64)
	stripCard.Size = UDim2.new(1, 0, 0, 38)
	addStroke(stripCard, tint(THEME.BORDER, THEME.WHITE, 0.06), 1)

	local tabW = math.floor((1 / #subtabs) * 100) / 100
	for i, tabName in ipairs(subtabs) do
		local isActive = (tabName == activeTab)
		local tabAccent = accentMap[tabName] or THEME.GOLD
		local tabLabel = labelMap and labelMap[tabName] or tabName
		local icon = Theme.ICON[tabName] or ""

		local pill = makeButton(stripCard,
			(icon ~= "" and (icon .. " ") or "") .. tabLabel,
			isActive and tint(THEME.CARD_ALT, tabAccent, 0.38) or tint(THEME.CARD, THEME.MUTED, 0.08),
			isActive and tabAccent or THEME.MUTED
		)
		pill.Name = "SubTab_" .. tabName
		pill.Position = UDim2.new((i - 1) * tabW, 4, 0, 4)
		pill.Size = UDim2.new(tabW, -8, 1, -8)
		pill.TextSize = 14
		pill.Font = isActive and FONT.DISPLAY or FONT.HEADING
		addCorner(pill, 8)
		if isActive then
			addStroke(pill, tint(tabAccent, THEME.WHITE, 0.25), 1)
		end

		pill.MouseButton1Click:Connect(function()
			onSelect(tabName)
		end)
	end
	return stripCard
end

-- ====================================================================
-- Sub-tab strip injection: renders the page normally, shifts content down,
-- then injects a sub-tab strip at the top. Clicking a sub-tab navigates
-- to that page via _navNavigate (defined in buildScreen).
-- ====================================================================
local _SUBTAB_H = 44  -- strip height (38) + gap (6)

-- Loadout sub-tab group: Equipment + Shop (merged gear browsing)
local LOADOUT_SUBTABS = {"Equipment", "Shop"}
local LOADOUT_ACCENT  = { Equipment = THEME.TEAL, Shop = THEME.AMBER }

-- Rewards sub-tab group: Daily + BattlePass
local REWARDS_SUBTABS = {"Daily", "BattlePass"}
local REWARDS_ACCENT  = { Daily = THEME.GREEN, BattlePass = THEME.GOLD }
local REWARDS_LABELS  = { BattlePass = "Battle Pass" }

local function injectSubTabStrip(page, subtabs, activeTab, accentMap, labelMap, setSubtab)
	-- Shift all existing page children down to make room for the strip
	for _, child in ipairs(page:GetChildren()) do
		if child:IsA("GuiObject") and child.Name ~= "SubTabStrip" then
			local pos = child.Position
			-- Only shift elements that are absolutely positioned below the header (Y >= 64)
			if pos.Y.Offset >= 64 then
				child.Position = UDim2.new(pos.X.Scale, pos.X.Offset, pos.Y.Scale, pos.Y.Offset + _SUBTAB_H)
			end
		end
	end
	-- Build the sub-tab strip at the header boundary
	buildSubTabStrip(page, subtabs, activeTab, accentMap, labelMap, function(tabName)
		setSubtab(tabName)
		refs.NavNavigate(tabName)
	end)
end

local function refreshEquipmentWithStrip()
	local rebuilt = _requirePage("Equipment").refresh(ctx)
	if rebuilt and not refs.Pages.Equipment:FindFirstChild("SubTabStrip") and not refs.Pages.Equipment:FindFirstChild("GearCanvas") then
		injectSubTabStrip(refs.Pages.Equipment, LOADOUT_SUBTABS, "Equipment", LOADOUT_ACCENT, nil, function(t) CURRENT_LOADOUT_SUBTAB = t end)
	end
end

-- Shop, Daily, BattlePass build their own internal sub-tab strips -- no UIMain injection needed
local function refreshShopWithStrip()
	_requirePage("Shop").refresh(ctx)
end

local function refreshDailyWithStrip()
	_requirePage("Daily").refresh(ctx)
end

local function refreshBattlePassWithStrip()
	_requirePage("BattlePass").refresh(ctx)
end

-- ====================================================================
-- Settings modal overlay (gear icon trigger -- not a full page)
-- ====================================================================
local function showSettingsModal()
	if refs._settingsOverlay and refs._settingsOverlay.Parent then
		refs._settingsOverlay:Destroy()
	end

	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then return end

	-- dim backdrop; SettingsView centres its own dialog (a TextButton, so clicks on it don't reach this)
	local overlay = create("TextButton", {
		Name = "SettingsOverlay",
		Text = "",
		AutoButtonColor = false,
		BackgroundColor3 = Color3.fromRGB(4, 8, 16),
		BackgroundTransparency = 0.25,
		Size = UDim2.fromScale(1, 1),
		ZIndex = 80,
		Parent = gui,
	})
	refs._settingsOverlay = overlay
	local host = create("Frame", {Name = "SettingsHost", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 81, Parent = overlay})

	local function closeSettings()
		if overlay and overlay.Parent then
			TweenService:Create(overlay, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
				{BackgroundTransparency = 1}):Play()
			task.delay(0.17, function()
				if overlay and overlay.Parent then overlay:Destroy() end
			end)
		end
	end
	overlay.MouseButton1Click:Connect(closeSettings)

	-- Render PageSettings into the host via sub-context
	local subRefs = {}
	setmetatable(subRefs, { __index = refs })
	subRefs.Pages = {}
	setmetatable(subRefs.Pages, { __index = refs.Pages })
	subRefs.Pages.Settings = host
	subRefs.CloseSettings = closeSettings
	subRefs.SettingsDesignH = 720

	local subCtx = {}
	setmetatable(subCtx, { __index = ctx })
	subCtx.refs = subRefs
	subCtx.getCurrentPage = function() return "Settings" end

	_requirePage("Settings").refresh(subCtx)

	-- Entry animation
	overlay.BackgroundTransparency = 1
	TweenService:Create(overlay, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{BackgroundTransparency = 0.25}):Play()
end
refs.ShowSettingsModal = showSettingsModal

-- PAGE_FUNS registry: maps page name to refresh function
local PAGE_FUNS = {
	Home         = function() (PageHome or _requirePage("Home")).refresh(ctx) end,
	Fight        = function() _requirePage("Fight").refresh(ctx) end,
	Train        = function() _requirePage("Train").refresh(ctx) end,
	Jobs         = function() _requirePage("Jobs").refresh(ctx) end,
	Upgrades     = function() _requirePage("Upgrades").refresh(ctx) end,
	Skills       = function() _requirePage("Skills").refresh(ctx) end,
	Equipment    = function() refreshEquipmentWithStrip() end,
	Rerolls      = function() _requirePage("Rerolls").refresh(ctx) end,
	Crew         = function() _requirePage("Crew").refresh(ctx) end,
	Fishing      = function() _requirePage("Fishing").refresh(ctx) end,
	Rebirth      = function() _requirePage("Rebirth").refresh(ctx) end,
	Robux        = function() _requirePage("Robux").refresh(ctx) end,
	Leaderboard  = function() _requirePage("Leaderboard").refresh(ctx) end,
	Daily        = function() refreshDailyWithStrip() end,
	Settings     = function() _requirePage("Settings").refresh(ctx) end,
	Dungeon      = function() _requirePage("Dungeon").refresh(ctx) end,
	Shop         = function() refreshShopWithStrip() end,
	BattlePass   = function() refreshBattlePassWithStrip() end,
}
-- every page refresh ends with the redesign skin (photo backdrop shows through; old washes hidden)
for _name, _fn in pairs(PAGE_FUNS) do
	PAGE_FUNS[_name] = function(...)
		_fn(...)
		UIComponents.skinPage(refs.Pages[_name])
	end
end
refs.PAGE_FUNS = PAGE_FUNS

-- Drawer status updater: update badge dot on More button when actionable items are available
local function _updateDrawerBadge()
	if not refs.NavBadges or not refs.NavBadges["More"] then return end
	local n = require(script.Parent:WaitForChild("MoreDrawer")).counts(ctx.State)
	refs.NavBadges["More"].Visible = n.daily > 0 or n.pass > 0
end
refs._updateDrawerBadge = _updateDrawerBadge

local function refreshAll()
	Navigation.refreshHeader(State, refs, UIState)
	Navigation.setNavActive(CURRENT_PAGE, refs)
	local _cpFn = PAGE_FUNS[CURRENT_PAGE]
	if _cpFn then _cpFn() end
	Navigation.updateNavBadges(refs, State, _live, CURRENT_PAGE)
end
refs.RefreshAll = refreshAll
refs.FireAction = function() end
refs.FireLeaderboardRequest = function() end

local function refreshCurrentPage(noFade)
	Navigation.refreshHeader(State, refs, UIState)
	Navigation.setNavActive(CURRENT_PAGE, refs)
	local fn = PAGE_FUNS[CURRENT_PAGE]
	if not fn then return end
	if noFade then fn(); return end
	local _pg = refs.Pages[CURRENT_PAGE]
	if _pg then
		task.delay(0.08, function()
			local fn2 = PAGE_FUNS[CURRENT_PAGE]
			if fn2 then fn2() end
		end)
	else
		fn()
	end
	-- (drawer status removed)
end
refs.RefreshCurrent = refreshCurrentPage

-- Initialize networking: remote event handlers, LoadData, state transitions
StateWatcher.init(ctx)
TickLoop.init(ctx)

-- Debug: reset tutorial on every join for testing (disable before launch)
if GameConstants.DEBUG_RESET_TUTORIAL then
	task.defer(function()
		refs.FireAction({Type = "ResetTutorial"})
	end)
end

return {
	State = State,
	UIState = UIState,
	refs = refs,
	_live = _live,
	ctx = ctx,
	refreshAll = refreshAll,
	refreshCurrentPage = refreshCurrentPage,
	PAGE_FUNS = PAGE_FUNS,
}
