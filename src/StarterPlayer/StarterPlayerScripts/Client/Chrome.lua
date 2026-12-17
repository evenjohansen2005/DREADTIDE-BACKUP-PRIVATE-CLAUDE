-- Chrome.lua: the app frame from the redesign (boards Header.dc.html, Nav.dc.html):
-- full-screen page art (backdrop), a see-through header of pills, and the opaque bottom nav with 3D icons.
-- Keeps the refs older code reads (HeaderValues, HeaderCards, NavButtons, NavBadges, ...) so pages keep working.

local Players = game:GetService("Players")
local GuiService = game:GetService("GuiService")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local IS_PHONE = GameConstants.IS_PHONE

local Chrome = {}

-- How many design pixels the screen height represents (1280x720 reference; phones get bigger UI)
Chrome.DESIGN_H = IS_PHONE and 600 or 720
Chrome.HEADER_H = 64
Chrome.NAV_H = 80

local NAV_TABS = {
	{page = "Home", label = "HOME", key = "1", icon = Assets.Icon.Home},
	{page = "Fight", label = "FIGHT", key = "2", icon = Assets.Icon.Fight, accent = "fight"},
	{page = "Jobs", label = "JOBS", key = "3", icon = Assets.Icon.Jobs},
	{page = "Rerolls", label = "REROLLS", key = "4", icon = Assets.Icon.Dice},
	{page = "Train", label = "TRAIN", key = "5", icon = Assets.Icon.Train},
}

-- Per-page backdrops: art + scrims (mockup: img object-fit cover + gradient overlays). Pages not listed draw their own art.
Chrome.BACKDROPS = {
	-- image = "island": the current arc's island photo (Chrome.setIsland), the old ship-bow art until one exists
	Home = {image = "island", imagePos = Vector2.new(0.5, 0.6), scrims = {
		{rot = 0, color = rgb("080C18"), points = {{0, 0.22}, {0.34, 0.45}, {0.62, 0.95}, {1, 0.8}}},
		{rot = 270, color = rgb("060A14"), points = {{0, 0.04}, {0.19, 0.25}, {0.42, 1}, {1, 1}}},
	}},
	-- Sea Chart: the selected arc's island under a flat .78 navy scrim (combat draws its own background on top)
	Fight = {image = "sea", scrims = {{rot = 0, color = rgb("060A14"), points = {{0, 0.22}, {1, 0.22}}}}},
	-- Every other page: its photo full-screen with the scrim from its redesign board (rot 0 = left->right, 90 = top->bottom;
	-- points are transparency). The old pages' own background images and washes are hidden by UIComponents.skinPage.
	Jobs = {image = "rbxassetid://98307725096657", scrims = {{rot = 0, color = rgb("060A14"), points = {{0, 0.85}, {0.36, 0.55}, {0.56, 0.1}, {1, 0.1}}}}},
	Fishing = {image = "rbxassetid://116087795440293", scrims = {{rot = 0, color = rgb("060A14"), points = {{0, 0.8}, {0.45, 0.65}, {0.62, 0.1}, {1, 0.1}}}}},
	Train = {image = "rbxassetid://87028312075110", scrims = {{rot = 90, color = rgb("060A14"), points = {{0, 0.7}, {0.4, 0.45}, {1, 0.12}}}}},
	Upgrades = {image = "rbxassetid://118787261991607", scrims = {{rot = 90, color = rgb("060A14"), points = {{0, 0.7}, {0.38, 0.3}, {1, 0.1}}}}},
	Daily = {image = "rbxassetid://103850252200774", scrims = {{rot = 90, color = rgb("060A14"), points = {{0, 0.7}, {0.36, 0.28}, {1, 0.08}}}}},
	Crew = {image = "rbxassetid://115825343152840", scrims = {{rot = 90, color = rgb("060A14"), points = {{0, 0.6}, {0.3, 0.8}, {0.58, 0.3}, {0.7, 0.07}, {1, 0.07}}}}},
	Leaderboard = {image = "rbxassetid://133211779943449", scrims = {{rot = 90, color = rgb("060A14"), points = {{0, 0.75}, {0.42, 0.35}, {1, 0.08}}}}},
	Rebirth = {image = "rbxassetid://126202927478279", scrims = {{rot = 0, color = rgb("080816"), points = {{0, 0.95}, {0.4, 0.45}, {0.58, 0.1}, {1, 0.1}}}}},
	Rerolls = {image = Assets.Shrine.Fruit, scrims = {
		{rot = 0, color = rgb("060A14"), points = {{0, 0.15}, {0.24, 0.65}, {0.36, 1}, {0.64, 1}, {0.76, 0.65}, {1, 0.15}}},
		{rot = 90, color = rgb("060A14"), points = {{0, 0.35}, {0.22, 1}, {0.72, 1}, {1, 0.3}}},
	}},
	-- round 2 photos pending: the old art, under the board scrims
	Dungeon = {image = "rbxassetid://113015564449396", scrims = {{rot = 0, color = rgb("0A060A"), points = {{0, 0.1}, {0.3, 0.45}, {0.62, 0.45}, {0.78, 0.08}, {1, 0.08}}}}},
	Skills = {image = "rbxassetid://139143851880299", scrims = {{rot = 90, color = rgb("0A0818"), points = {{0, 0.4}, {0.35, 0.12}, {1, 0.06}}}}},
	Equipment = {image = "rbxassetid://140355977418248", scrims = {{rot = 0, color = rgb("060C14"), points = {{0, 0.45}, {0.5, 0.4}, {0.58, 0.08}, {1, 0.08}}}}},
	Shop = {image = "rbxassetid://137207129713381", imagePos = Vector2.new(0.5, 0.6), scrims = {{rot = 90, color = rgb("0A0806"), points = {{0, 0.45}, {0.32, 0.15}, {1, 0.07}}}}},
	Robux = {image = "rbxassetid://123109977474868", scrims = {{rot = 90, color = rgb("0A0A14"), points = {{0, 0.45}, {0.4, 0.15}, {1, 0.06}}}}},
	BattlePass = {image = "island", scrims = {{rot = 90, color = rgb("0A0C1C"), points = {{0, 0.65}, {0.3, 0.4}, {0.48, 0.06}, {1, 0.06}}}}},
	Settings = {image = "island", scrims = {{rot = 0, color = rgb("060A14"), points = {{0, 0.2}, {1, 0.2}}}}},
}

local function screenScale(gui)
	local h = gui.AbsoluteSize.Y
	return h > 0 and (h / Chrome.DESIGN_H) or 1
end

-- ---------------------------------------------------------------- backdrop
function Chrome.buildBackdrop(root)
	local holder = new("Frame", {Name = "Backdrop", BackgroundColor3 = rgb("0C1424"), Size = UDim2.fromScale(1, 1), ZIndex = 0, BorderSizePixel = 0}, root)
	local img = new("ImageLabel", {Name = "Art", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ScaleType = Enum.ScaleType.Crop,
		ZIndex = 0, Visible = false}, holder)
	local scrimHolder = new("Frame", {Name = "Scrims", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 0}, holder)
	Chrome._backdrop = {holder = holder, img = img, scrims = scrimHolder}
	return holder
end

function Chrome.setBackdrop(pageName)
	local b = Chrome._backdrop
	if not b then return end
	local def = Chrome.BACKDROPS[pageName]
	for _, ch in ipairs(b.scrims:GetChildren()) do ch:Destroy() end
	if not def then
		b.img.Visible = false
		return
	end
	Chrome._page = pageName
	b.img.Image = def.image == "island" and Chrome.islandImage() or def.image == "sea" and Chrome.seaImage() or def.image
	b.img.Visible = true
	for _, s in ipairs(def.scrims or {}) do
		local f = new("Frame", {BackgroundColor3 = s.color, Size = UDim2.fromScale(1, 1), BorderSizePixel = 0, ZIndex = 0}, b.scrims)
		Kit.fade(f, s.rot, s.points)
	end
end

-- A page that swaps its photo (Rerolls shows the shrine of the selected roll type)
function Chrome.setPageImage(pageName, image)
	local def = Chrome.BACKDROPS[pageName]
	if not def or def.image == image then return end
	def.image = image
	if Chrome._page == pageName and Chrome._backdrop then Chrome._backdrop.img.Image = image end
end

-- Island photos behind pages: "island" = the arc you are on (Home, Welcome back), "sea" = the arc picked on the Sea Chart
local _island, _sea
function Chrome.islandImage() return _island or Assets.Art.Home end
function Chrome.seaImage() return _sea or _island or Assets.Art.Home end
local function refresh(kind)
	if Chrome._backdrop and Chrome._page and (Chrome.BACKDROPS[Chrome._page] or {}).image == kind then
		Chrome._backdrop.img.Image = kind == "sea" and Chrome.seaImage() or Chrome.islandImage()
	end
end
function Chrome.setIsland(arcName) _island = Assets.Island[arcName]; refresh("island") end
function Chrome.setSeaIsland(arcName) _sea = Assets.Island[arcName]; refresh("sea") end

-- ---------------------------------------------------------------- header
-- Returns header frame and its real pixel height
function Chrome.buildHeader(root, refs, actions)
	local header = new("Frame", {Name = "Header", BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, Chrome.HEADER_H), ZIndex = 20}, root)
	local left = new("Frame", {Name = "Left", BackgroundTransparency = 1, Size = UDim2.fromOffset(600, Chrome.HEADER_H), ZIndex = 20}, header)
	local right = new("Frame", {Name = "Right", BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Size = UDim2.fromOffset(760, Chrome.HEADER_H), ZIndex = 20}, header)
	local ls, rs = new("UIScale", {}, left), new("UIScale", {}, right)

	-- Profile pill: headshot + name + rank line
	local profile = Kit.pill(left, UDim2.fromOffset(250, 48), {pos = UDim2.fromOffset(0, 8), z = 21, name = "Profile"})
	local headRing = new("Frame", {BackgroundColor3 = rgb("1E3256"), Size = UDim2.fromOffset(40, 40), Position = UDim2.fromOffset(4, 4), ZIndex = 22, ClipsDescendants = true}, profile)
	Kit.corner(headRing, "full")
	Kit.vgradient(headRing, rgb("3A5A8C"), rgb("1E3256"))
	new("UIStroke", {Color = C.GOLD, Thickness = 2}, headRing)
	local head = Kit.image(headRing, "", UDim2.fromScale(1, 1), {z = 23, scale = Enum.ScaleType.Crop})
	task.spawn(function()
		local ok, url = pcall(function()
			return Players:GetUserThumbnailAsync(Players.LocalPlayer.UserId, Enum.ThumbnailType.HeadShot, Enum.ThumbnailSize.Size150x150)
		end)
		if ok then head.Image = url end
	end)
	local nameText = Players.LocalPlayer.DisplayName
	local _, nameLbl = Kit.text(profile, nameText, {size = 16, font = Kit.FONT_BOLD, pos = UDim2.fromOffset(54, 6), size2 = UDim2.fromOffset(190, 20), z = 22})
	local sub = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(54, 26), Size = UDim2.fromOffset(190, 16), ZIndex = 22}, profile)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4), VerticalAlignment = Enum.VerticalAlignment.Center}, sub)
	local function subLabel(str, order)
		return new("TextLabel", {BackgroundTransparency = 1, Text = str, Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.RED_T,
			AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 16), LayoutOrder = order, ZIndex = 22}, sub)
	end
	local tierLbl = subLabel("ROOKIE", 1)
	subLabel("·", 2)
	local bountyLbl = subLabel("0", 3)
	-- size the pill to its content
	local function fitProfile()
		local w = math.max(nameLbl.TextBounds.X, sub.AbsoluteSize.X > 0 and (tierLbl.TextBounds.X + bountyLbl.TextBounds.X + 16) or 0)
		profile.Size = UDim2.fromOffset(54 + w + 18, 48)
	end
	nameLbl:GetPropertyChangedSignal("TextBounds"):Connect(fitProfile)
	bountyLbl:GetPropertyChangedSignal("TextBounds"):Connect(fitProfile)
	tierLbl:GetPropertyChangedSignal("TextBounds"):Connect(fitProfile)
	task.defer(fitProfile)

	-- Right group, laid out right to left
	local list = new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Right,
		VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 14), SortOrder = Enum.SortOrder.LayoutOrder}, right)

	-- Free roll timer pill
	local roll = Kit.pill(right, UDim2.fromOffset(170, 40), {z = 21, name = "FreeRoll"})
	roll.LayoutOrder = 1
	Kit.image(roll, Assets.Icon.Dice, UDim2.fromOffset(32, 32), {pos = UDim2.fromOffset(4, 4), z = 22})
	Kit.text(roll, "Free roll", {size = 13, font = Kit.FONT_BOLD, color = rgb("C9B2FF"), pos = UDim2.fromOffset(42, 0), size2 = UDim2.fromOffset(64, 40), z = 22})
	local _, timerLbl = Kit.title(roll, "READY", 18, Color3.new(1, 1, 1), {pos = UDim2.fromOffset(108, 0), size2 = UDim2.fromOffset(56, 40), z = 22})

	-- Currency pill: big icon overhanging the left edge, value in Luckiest Guy
	local function currency(order, icon, iconSize, iconPos, width, color, name)
		local p = Kit.pill(right, UDim2.fromOffset(width, 40), {z = 21, name = name})
		p.LayoutOrder = order
		Kit.image(p, icon, UDim2.fromOffset(iconSize, iconSize), {pos = iconPos, z = 23})
		local _, v = Kit.title(p, "0", 20, color, {pos = UDim2.fromOffset(40, 0), size2 = UDim2.new(1, -46, 1, 0), z = 22})
		return p, v
	end
	local beliPill, beliVal = currency(2, Assets.Icon.Beli, 52, UDim2.fromOffset(-14, -8), 150, C.GOLD_T, "Beli")
	local gemPill, gemVal = currency(3, Assets.Icon.Gem, 50, UDim2.fromOffset(-12, -7), 132, C.GEM_T, "Gems")
	-- green + opens the premium shop
	local plus = Kit.button(gemPill, "green", UDim2.fromOffset(28, 28), {anchor = Vector2.new(1, 0.5), pos = UDim2.new(1, -4, 0.5, -1), radius = 14, depth = 2, border = 2, z = 24, name = "Plus"})
	local plusLbl = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "+", Font = Kit.FONT_BOLD, TextSize = 20, TextColor3 = rgb("06240F"), ZIndex = 27}, plus.Face)
	plus.MouseButton1Click:Connect(function() if actions.openShop then actions.openShop() end end)

	-- Settings button
	local settings = Kit.button(right, "dark", UDim2.fromOffset(44, 44), {radius = 10, depth = 4, z = 21, name = "Settings"})
	settings.LayoutOrder = 4
	Kit.image(settings.Face, Assets.Icon.Cog, UDim2.fromOffset(30, 30), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = 25})
	settings.MouseButton1Click:Connect(function() if actions.openSettings then actions.openSettings() end end)

	-- Hidden label for the old "+N/s" Beli rate line (Navigation still writes it)
	local beliSec = new("TextLabel", {Visible = false, Text = ""}, header)

	-- Scale + keep clear of Roblox's own topbar buttons (TopbarInset is empty until the topbar loads)
	local function layout()
		local s = screenScale(root)
		ls.Scale, rs.Scale = s, s
		header.Size = UDim2.new(1, 0, 0, Chrome.HEADER_H * s)
		local inset = GuiService.TopbarInset
		local leftPad = inset.Width > 0 and inset.Min.X or 164 * s
		local rightPad = (inset.Width > 0 and math.max(0, root.AbsoluteSize.X - inset.Max.X) or 0) + 16 * s
		left.Position = UDim2.fromOffset(leftPad, 0)
		right.Position = UDim2.new(1, -rightPad, 0, 0)
	end
	layout()
	root:GetPropertyChangedSignal("AbsoluteSize"):Connect(layout)
	GuiService:GetPropertyChangedSignal("TopbarInset"):Connect(layout)

	refs.HeaderValues = {Beli = beliVal, Bounty = bountyLbl, BeliSec = beliSec, BountyTier = tierLbl, Gems = gemVal}
	refs.HeaderCards = {Beli = beliPill, Bounty = profile}
	refs.HeaderCardScales = {Beli = new("UIScale", {}, beliPill), Bounty = new("UIScale", {}, profile)}
	refs.HeaderCardOrigBg = {Beli = beliPill.BackgroundColor3, Bounty = profile.BackgroundColor3}
	refs.BloodlineTimerLabel = timerLbl
	refs.BloodlineTimerPill = roll
	refs.SignalsWrap = roll
	refs.SettingsButton = settings
	refs.RobuxButton = gemPill
	refs.ChromeV2 = true
	-- Roblox's player list covers page content; the redesign's "On this island" panel replaces it (owner, 2026-10-25)
	pcall(function() game:GetService("StarterGui"):SetCoreGuiEnabled(Enum.CoreGuiType.PlayerList, false) end)
	return header
end

-- ---------------------------------------------------------------- bottom nav
-- Returns navRow (full-width bar), moreBtn, moreLbl, moreStripe, moreBadge for the drawer code in UIMain.
function Chrome.buildNav(root, refs, onTab)
	local bar = new("Frame", {Name = "Nav", BackgroundColor3 = Color3.new(1, 1, 1), BorderSizePixel = 0, AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.fromScale(0, 1), Size = UDim2.new(1, 0, 0, Chrome.NAV_H), ZIndex = 20}, root)
	Kit.vgradient(bar, rgb("16243E"), rgb("0C1628"))
	new("Frame", {BackgroundColor3 = C.DEEP, BorderSizePixel = 0, Size = UDim2.new(1, 0, 0, 3), ZIndex = 21, Name = "TopBorder"}, bar)
	new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.9, BorderSizePixel = 0, Size = UDim2.new(1, 0, 0, 1),
		Position = UDim2.fromOffset(0, 3), ZIndex = 21}, bar)
	local group = new("Frame", {Name = "Tabs", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.fromScale(0.5, 1),
		Size = UDim2.fromOffset(6 * 124 + 5 * 4, Chrome.NAV_H), ZIndex = 21}, bar)
	local gs = new("UIScale", {}, group)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, group)

	refs.NavButtons, refs.NavBadges, refs.NavNameLabels = refs.NavButtons or {}, refs.NavBadges or {}, refs.NavNameLabels or {}
	local tabs = {}

	local function makeTab(order, def)
		local btn = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundTransparency = 1, Size = UDim2.fromOffset(124, Chrome.NAV_H),
			LayoutOrder = order, ZIndex = 22, Name = def.page or "More"}, group)
		-- active glow (gold or crimson fading down) and the 4px top bar
		local glow = new("Frame", {BackgroundColor3 = def.accent == "fight" and C.RED or C.GOLD, BackgroundTransparency = 0, Size = UDim2.fromScale(1, 1),
			BorderSizePixel = 0, ZIndex = 22, Visible = false}, btn)
		Kit.fade(glow, 90, {{0, 0.75}, {1, 1}})
		local topBar = new("Frame", {BackgroundColor3 = def.accent == "fight" and C.RED or C.GOLD, BorderSizePixel = 0, AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, -3), Size = UDim2.new(0, 0, 0, 4), ZIndex = 24, Visible = false}, btn)
		local icon
		if def.icon then
			icon = Kit.image(btn, def.icon, UDim2.fromOffset(40, 40), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 10), z = 23})
		else
			-- More: 2x2 tile glyph, bottom-right tile gold
			icon = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 13), Size = UDim2.fromOffset(34, 34), ZIndex = 23}, btn)
			for i = 0, 3 do
				local t = new("Frame", {BackgroundColor3 = i == 3 and C.GOLD or rgb("3A5A8C"), Position = UDim2.fromOffset(4 + (i % 2) * 15, 4 + math.floor(i / 2) * 15),
					Size = UDim2.fromOffset(11, 11), ZIndex = 24}, icon)
				Kit.corner(t, 3)
				new("UIStroke", {Color = C.INK, Thickness = 2}, t)
			end
		end
		local _, lbl = Kit.title(btn, def.label, 16, C.SOFT, {xa = Enum.TextXAlignment.Center, anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 52),
			size2 = UDim2.fromOffset(124, 20), z = 23})
		if def.key then Kit.key(btn, def.key, {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -10, 0, 8), z = 25}) end
		-- badge: red "!" (or gold dot on More)
		local badge = new("Frame", {BackgroundColor3 = def.page and C.RED or C.GOLD, Size = def.page and UDim2.fromOffset(20, 20) or UDim2.fromOffset(12, 12),
			Position = def.page and UDim2.fromOffset(28, 8) or UDim2.new(1, -42, 0, 10), ZIndex = 26, Visible = false, Name = "Badge"}, btn)
		Kit.corner(badge, "full")
		new("UIStroke", {Color = C.DEEP, Thickness = 2}, badge)
		if def.page then
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "!", Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = Color3.new(1, 1, 1), ZIndex = 27}, badge)
		end
		local iconScale = new("UIScale", {}, icon)
		btn.MouseEnter:Connect(function() TweenService:Create(iconScale, TweenInfo.new(0.12), {Scale = 1.08}):Play() end)
		btn.MouseLeave:Connect(function() TweenService:Create(iconScale, TweenInfo.new(0.12), {Scale = 1}):Play() end)
		tabs[def.page or "More"] = {btn = btn, glow = glow, bar = topBar, lbl = lbl, iconScale = iconScale, def = def}
		return btn, lbl, badge
	end

	for i, def in ipairs(NAV_TABS) do
		local btn, lbl, badge = makeTab(i, def)
		refs.NavButtons[def.page] = btn
		refs.NavNameLabels[def.page] = lbl
		refs.NavBadges[def.page] = badge
		btn.MouseButton1Click:Connect(function() onTab(def.page) end)
	end
	local moreBtn, moreLbl, moreBadge = makeTab(6, {label = "MORE"})
	refs.NavNameLabels.More = moreLbl
	refs.NavBadges.More = moreBadge
	local moreStripe = new("Frame", {Visible = false}, moreBtn)

	local function layout()
		local s = screenScale(root)
		gs.Scale = s
		bar.Size = UDim2.new(1, 0, 0, Chrome.NAV_H * s)
	end
	layout()
	root:GetPropertyChangedSignal("AbsoluteSize"):Connect(layout)

	-- Active tab: glow + top bar grows with a snap, label goes accent, icon pops
	local active
	local function highlight(pageName)
		local key = tabs[pageName] and pageName or nil
		if key == active then return end
		for name, t in pairs(tabs) do
			local on = name == key
			t.glow.Visible = on
			t.bar.Visible = on
			t.lbl.TextColor3 = on and (t.def.accent == "fight" and C.RED_T or C.GOLD_T) or C.SOFT
			if on then
				t.bar.Size = UDim2.new(0, 0, 0, 4)
				TweenService:Create(t.bar, TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Size = UDim2.new(1, 0, 0, 4)}):Play()
				t.iconScale.Scale = 0.8
				TweenService:Create(t.iconScale, TweenInfo.new(0.3, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play()
			end
		end
		active = key
	end
	refs.ChromeHighlight = highlight -- the More sheet lights the More tab without changing the page
	function refs.ChromeSetActive(pageName)
		Chrome.setBackdrop(pageName)
		highlight(pageName)
	end
	return bar, moreBtn, moreLbl, moreStripe, moreBadge
end

-- Real pixel heights of the header and nav at the current screen size
function Chrome.heights(root)
	local s = screenScale(root)
	return math.floor(Chrome.HEADER_H * s + 0.5), math.floor(Chrome.NAV_H * s + 0.5)
end

return Chrome
