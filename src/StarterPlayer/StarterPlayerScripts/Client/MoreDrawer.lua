-- MoreDrawer.lua: the More sheet above the nav (redesign board More.dc.html).
-- Four columns of page tiles with hotkeys and badges; Achievements/Events are "coming soon" silhouettes.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Chrome = require(script.Parent:WaitForChild("Chrome"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local I = Assets.Icon
local IS_PHONE = GameConstants.IS_PHONE

local MoreDrawer = {}

-- Hotkeys match the InputBegan handler in UIMain
local GROUPS = {
	{"REWARDS", {
		{page = "Daily", name = "Daily", sub = "Streak and challenges", key = "6", icon = I.Daily, badge = "daily"},
		{page = "BattlePass", name = "Battle Pass", sub = "Season tiers", key = "7", icon = I.Pass, badge = "pass"},
	}},
	{"YOUR BUILD", {
		{page = "Upgrades", name = "Upgrades", sub = "Spend Beli on power", key = "8", icon = I.Upgrade},
		{page = "Equipment", name = "Gear", sub = "Hats, coats, boots", key = "9", icon = I.Hat},
		{page = "Skills", name = "Skills", sub = "Your fight loadout", key = "0", icon = I.Scroll},
		{page = "Crew", name = "Crew", sub = "Recruits and missions", key = "Q", icon = Assets.Art.Crew, photo = true},
	}},
	{"ACTIVITIES", {
		{page = "Dungeon", name = "Dungeon", sub = "Endless floors", key = "E", icon = I.Key},
		{page = "Shop", name = "Gear Shop", sub = "Restocks every 5 min", key = "G", icon = I.Crate},
		{page = "Fishing", name = "Fishing", sub = "Catch Beli and fruit", key = "F", icon = I.Fish},
		{page = "Rebirth", name = "Rebirth", sub = "Start over, stronger", key = "B", icon = I.Rebirth},
	}},
	{"OTHER", {
		{page = "Leaderboard", name = "Rankings", sub = "Top 50 pirates", key = "L", icon = I.Trophy},
		{page = "Robux", name = "Shop", sub = "Passes and bundles", key = "X", icon = I.Premium},
		{name = "Achievements", sub = "Coming soon", icon = I.Trophy, soon = true},
		{name = "Events", sub = "Coming soon", icon = I.Daily, soon = true},
	}},
}

-- Claimable Daily tasks and Battle Pass tiers (same rules as PageHome's reminders); also drive the dot on the More tab
function MoreDrawer.counts(State)
	local daily, pass = 0, 0
	local dp = (State.Daily and State.Daily.TaskProgress) or {}
	local dc = (State.Daily and State.Daily.TaskClaimed) or {}
	for i, t in ipairs(PrototypeData.getDailyTasks(math.floor(os.time() / 86400))) do
		if (dp[t.Key] or 0) >= t.Need and not dc[tostring(i)] and not dc[i] then daily += 1 end
	end
	local claimed, prem = State.BattlePassClaimed or {}, State.BattlePassPremium == true
	for t = 1, State.BattlePassTier or 0 do
		-- claimed value: bit 1 = free track, 2 = premium track
		local v = math.min(claimed[t] or claimed[tostring(t)] or 0, 3)
		if v % 2 < 1 or (prem and v < 2) then pass += 1 end
	end
	return {daily = daily, pass = pass}
end

-- Roblox has no dashed stroke: alternate the stroke's transparency in bands (top and bottom edges read as dashes)
local function dashed(stroke)
	local keys = {NumberSequenceKeypoint.new(0, 0)}
	for i = 1, 18 do table.insert(keys, NumberSequenceKeypoint.new(i / 19, i % 2 == 1 and 1 or 0)) end
	table.insert(keys, NumberSequenceKeypoint.new(1, 0))
	new("UIGradient", {Transparency = NumberSequence.new(keys)}, stroke)
end

local function badgeChip(parent, gold)
	local f = new("Frame", {BackgroundColor3 = gold and C.GOLD or C.RED, AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -8, 1, -8),
		Size = UDim2.fromOffset(20, 20), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 8, Visible = false, Name = "Badge"}, parent)
	Kit.corner(f, "full")
	Kit.stroke(f, C.DEEP, 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 5), PaddingRight = UDim.new(0, 5)}, f)
	local l = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(0, 10, 1, 0), AutomaticSize = Enum.AutomaticSize.X, Text = "",
		Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = gold and C.PAPER_INK or Color3.new(1, 1, 1), ZIndex = 9}, f)
	return f, l
end

local function tile(parent, it, order, onPick)
	local h = it.soon and 64 or 92
	local holder, face
	if it.soon then
		holder = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.45, Size = UDim2.new(1, 0, 0, h),
			LayoutOrder = order, ZIndex = 4, Name = it.name}, parent)
		Kit.corner(holder, 14)
		dashed(Kit.stroke(holder, rgb("46648F"), 2))
		face = holder
	else
		holder = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, h),
			LayoutOrder = order, ZIndex = 4, Name = it.name}, parent)
		local _
		_, face = Kit.card(holder, UDim2.fromScale(1, 1), {top = rgb("283E64"), bottom = rgb("142038"), transparency = 0.05, z = 4})
	end
	local iconSize = it.soon and 42 or 58
	local iconPos = UDim2.new(0, 12, 0.5, 0)
	if it.soon then
		-- silhouette: black fill with a faint light rim (CSS brightness(0) + 1px white drop-shadow)
		Kit.image(face, it.icon, UDim2.fromOffset(iconSize + 2, iconSize + 2), {anchor = Vector2.new(0, 0.5), pos = iconPos - UDim2.fromOffset(1, 0),
			z = 6, color = Color3.new(1, 1, 1), transparency = 0.5})
		Kit.image(face, it.icon, UDim2.fromOffset(iconSize, iconSize), {anchor = Vector2.new(0, 0.5), pos = iconPos, z = 7,
			color = Color3.new(0, 0, 0)})
	elseif it.photo then
		local img = Kit.image(face, it.icon, UDim2.fromOffset(iconSize, iconSize), {anchor = Vector2.new(0, 0.5), pos = iconPos, z = 7, scale = Enum.ScaleType.Crop})
		img.BackgroundTransparency, img.BackgroundColor3 = 0, rgb("1E3256")
		Kit.corner(img, 12)
	else
		-- drop-shadow(0 3px 2px rgba(0,0,0,.5)): dark copy 3px lower
		Kit.image(face, it.icon, UDim2.fromOffset(iconSize, iconSize), {anchor = Vector2.new(0, 0.5), pos = iconPos + UDim2.fromOffset(0, 3), z = 6,
			color = Color3.new(0, 0, 0), transparency = 0.55})
		Kit.image(face, it.icon, UDim2.fromOffset(iconSize, iconSize), {anchor = Vector2.new(0, 0.5), pos = iconPos, z = 7})
	end
	local textX = 12 + iconSize + 10
	local rightPad = it.soon and 58 or 30
	Kit.title(face, it.name, 18, Color3.new(1, 1, 1), {pos = UDim2.new(0, textX, 0.5, -21), size2 = UDim2.new(1, -textX - rightPad, 0, 22), z = 7})
	Kit.text(face, it.sub, {size = 12, font = Kit.FONT_SEMI, color = C.SUB, pos = UDim2.new(0, textX, 0.5, 2), size2 = UDim2.new(1, -textX - 8, 0, 16), z = 7})
	if it.soon then
		local chip = new("Frame", {BackgroundColor3 = C.GOLD, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0),
			Size = UDim2.fromOffset(44, 18), ZIndex = 8}, face)
		Kit.corner(chip, 5)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "SOON", Font = Kit.FONT_BOLD, TextSize = 10,
			TextColor3 = C.INK, ZIndex = 9}, chip)
		return holder
	end
	if it.key and not IS_PHONE then Kit.key(face, it.key, {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -8, 0, 8), z = 8}) end
	local badge, badgeLbl
	if it.badge then badge, badgeLbl = badgeChip(face, it.badge == "pass") end

	local scale = new("UIScale", {}, holder)
	local stroke = face:FindFirstChildOfClass("UIStroke")
	holder.MouseEnter:Connect(function()
		TweenService:Create(scale, TweenInfo.new(0.12), {Scale = 1.03}):Play()
		TweenService:Create(stroke, TweenInfo.new(0.12), {Color = rgb("3A5A8C")}):Play()
	end)
	holder.MouseLeave:Connect(function()
		TweenService:Create(scale, TweenInfo.new(0.12), {Scale = 1}):Play()
		TweenService:Create(stroke, TweenInfo.new(0.12), {Color = C.DEEP}):Play()
	end)
	holder.MouseButton1Down:Connect(function() TweenService:Create(scale, TweenInfo.new(0.06), {Scale = 0.97}):Play() end)
	holder.MouseButton1Click:Connect(function() onPick(it.page) end)
	return holder, badge, badgeLbl
end

-- opts: navigate(page), sfx, getState(), currentPage()
function MoreDrawer.build(root, refs, moreBtn, opts)
	local isOpen = false
	-- scrim sits above pages but under the header (z 20) and nav (z 20), like the mockup
	local scrim = new("TextButton", {Name = "MoreScrim", Text = "", AutoButtonColor = false, BackgroundColor3 = rgb("040810"),
		BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 15, Visible = false}, root)
	local layer = new("Frame", {Name = "MoreLayer", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 16, Visible = false}, root)
	local canvas = Kit.canvas(layer, Chrome.DESIGN_H, "MoreCanvas")
	canvas.ZIndex = 16

	local sheetH = math.min(520, Chrome.DESIGN_H - Chrome.NAV_H - 12 - Chrome.HEADER_H - 8)
	local restPos = UDim2.new(0, 40, 1, -(Chrome.NAV_H + 12))
	local sheet = new("CanvasGroup", {Name = "Sheet", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 1), Position = restPos,
		Size = UDim2.new(1, -80, 0, sheetH + 10), ZIndex = 16}, canvas)
	local drop = new("Frame", {BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.6, Size = UDim2.new(1, 0, 0, sheetH),
		Position = UDim2.fromOffset(0, 10), ZIndex = 16}, sheet)
	Kit.corner(drop, 18)
	local face = new("Frame", {Name = "Face", BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.new(1, 0, 0, sheetH), ZIndex = 17}, sheet)
	Kit.corner(face, 18)
	Kit.vgradient(face, rgb("1A2A46"), rgb("0E1830"))
	Kit.stroke(face, C.DEEP, 3)
	new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.86, BorderSizePixel = 0, Size = UDim2.new(1, -36, 0, 1),
		Position = UDim2.fromOffset(18, 1), ZIndex = 18}, face)

	-- title row
	Kit.title(face, "MORE", 32, C.GOLD, {pos = UDim2.fromOffset(20, 16), size2 = UDim2.fromOffset(100, 40), z = 18})
	Kit.text(face, IS_PHONE and "Tap outside to close" or "Press M to open, Esc to close",
		{size = 13, font = Kit.FONT_SEMI, color = C.SUB, pos = UDim2.fromOffset(124, 22), size2 = UDim2.fromOffset(300, 24), z = 18})
	local closeBtn, closeFace = Kit.button(face, "dark", UDim2.fromOffset(40, 40), {radius = 10, depth = 3, anchor = Vector2.new(1, 0),
		pos = UDim2.new(1, -20, 0, 14), z = 18, name = "Close"})
	for _, rot in ipairs({45, -45}) do
		local bar = new("Frame", {BackgroundColor3 = C.TEXT, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
			Size = UDim2.fromOffset(17, 3), Rotation = rot, ZIndex = 22, BorderSizePixel = 0}, closeFace)
		Kit.corner(bar, "full")
	end

	-- 4 columns; scrolls when the screen is short (phones)
	local grid = new("ScrollingFrame", {Name = "Grid", BackgroundTransparency = 1, Position = UDim2.fromOffset(16, 68), Size = UDim2.new(1, -32, 1, -80),
		CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 0, ZIndex = 18, BorderSizePixel = 0,
		ScrollingDirection = Enum.ScrollingDirection.Y}, face)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 16), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	-- side padding leaves room for the 1.03 hover scale
	new("UIPadding", {PaddingTop = UDim.new(0, 2), PaddingBottom = UDim.new(0, 8), PaddingLeft = UDim.new(0, 4), PaddingRight = UDim.new(0, 4)}, grid)

	refs.DrawerButtons = refs.DrawerButtons or {}
	local badges, tiles = {}, {}
	local function pick(page)
		if opts.sfx then opts.sfx.play("Click") end
		MoreDrawer.close()
		opts.navigate(page)
	end
	for gi, g in ipairs(GROUPS) do
		local col = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(0.25, -12, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
			LayoutOrder = gi, ZIndex = 18, Name = g[1]}, grid)
		new("UIListLayout", {Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, col)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 16), Text = g[1], Font = Kit.FONT_BOLD, TextSize = 12,
			TextColor3 = C.SUB, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 0, ZIndex = 18}, col)
		for ii, it in ipairs(g[2]) do
			local t, b, bl = tile(col, it, ii, pick)
			table.insert(tiles, t)
			if b then badges[it.badge] = {b, bl} end
			if it.page then refs.DrawerButtons[it.page] = t end
		end
	end

	local function refreshBadges()
		local n = MoreDrawer.counts(opts.getState())
		for kind, pair in pairs(badges) do
			local v = n[kind] or 0
			pair[1].Visible = v > 0
			pair[2].Text = v > 9 and "9+" or tostring(v)
		end
	end

	local closing
	function MoreDrawer.open()
		if isOpen then MoreDrawer.close(); return end
		isOpen, closing = true, nil
		refreshBadges()
		if refs.ChromeHighlight then refs.ChromeHighlight("More") end
		scrim.Visible, layer.Visible = true, true
		scrim.BackgroundTransparency = 1
		TweenService:Create(scrim, TweenInfo.new(0.18), {BackgroundTransparency = 0.28}):Play()
		-- CSS up: translateY(40px) -> 0, cubic-bezier(.2,1.2,.4,1) 0.3s
		sheet.Position = restPos + UDim2.fromOffset(0, 40)
		sheet.GroupTransparency = 1
		TweenService:Create(sheet, TweenInfo.new(0.3, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Position = restPos, GroupTransparency = 0}):Play()
		for i, t in ipairs(tiles) do
			local s = t:FindFirstChildOfClass("UIScale") or new("UIScale", {}, t)
			s.Scale = 0.9
			task.delay(0.04 + i * 0.018, function()
				if isOpen then TweenService:Create(s, TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play() end
			end)
		end
	end
	function MoreDrawer.close()
		if not isOpen then return end
		isOpen = false
		local token = {}
		closing = token
		if refs.ChromeHighlight then refs.ChromeHighlight(opts.currentPage()) end
		TweenService:Create(scrim, TweenInfo.new(0.14), {BackgroundTransparency = 1}):Play()
		TweenService:Create(sheet, TweenInfo.new(0.14, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
			{Position = restPos + UDim2.fromOffset(0, 30), GroupTransparency = 1}):Play()
		task.delay(0.15, function()
			if closing == token then scrim.Visible, layer.Visible = false, false end
		end)
	end
	function MoreDrawer.isOpen() return isOpen end

	scrim.MouseButton1Click:Connect(MoreDrawer.close)
	closeBtn.MouseButton1Click:Connect(function()
		if opts.sfx then opts.sfx.play("Click") end
		MoreDrawer.close()
	end)
	moreBtn.MouseButton1Click:Connect(function()
		if opts.sfx then opts.sfx.play("Click") end
		MoreDrawer.open()
	end)
	-- a primary tab press while the sheet is open closes it
	for _, btn in pairs(refs.NavButtons) do btn.MouseButton1Click:Connect(MoreDrawer.close) end
	return MoreDrawer
end

return MoreDrawer
