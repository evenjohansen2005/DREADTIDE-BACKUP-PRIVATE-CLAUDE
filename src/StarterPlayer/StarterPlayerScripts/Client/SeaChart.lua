-- SeaChart.lua: the Fight tab's pre-fight screen (redesign board SeaChart.dc.html).
-- Left: a parchment chart per sea with the route, island pins and your ship. Right: the selected island's panel.

local TweenService = game:GetService("TweenService")
local TextService = game:GetService("TextService")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Chrome = require(script.Parent:WaitForChild("Chrome"))
local GameHelpers = require(script.Parent:WaitForChild("GameHelpers"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local SeaChart = {}

local SEAS = {"East Blue", "Grand Line", "New World"}
local SEA_SUB = {"Weakest of the four seas", "The pirates' graveyard", "Where the Emperors rule"}
-- Arc island centres in chart pixels (880x552); must match ISLANDS in tools/art/sea-chart.py
local ISLANDS = {
	{{112, 402}, {250, 286}, {168, 140}, {396, 214}, {528, 380}, {676, 236}},
	{{100, 300}, {230, 140}, {372, 300}, {500, 140}, {566, 404}, {690, 262}},
	{{100, 180}, {220, 400}, {340, 200}, {500, 330}, {610, 140}, {700, 390}},
}
local EXIT = {790, 166} -- the route leaves every chart at Reverse Mountain
local MAP_W, MAP_H = 880, 552
local INK, ROUTE = rgb("3A2614"), rgb("9A2A1E")
local THREAT = { -- chip fill, text
	EASY = {rgb("4CD67E"), rgb("06240F")}, FAIR = {rgb("2CC9D3"), rgb("06262C")},
	HARD = {rgb("FFC93F"), rgb("3A2205")}, DEADLY = {rgb("E83A40"), Color3.new(1, 1, 1)},
}

local function commas(n)
	local s = tostring(math.floor(tonumber(n) or 0))
	return (s:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", ""))
end

local function seaOf(arcIdx) return math.min(3, math.ceil(arcIdx / 6)) end

local function spaced(str) return (str:gsub("(.)", "%1 "):gsub(" $", "")) end

-- two bars meeting at a point: ">" (dir 1) or "<" (dir -1)
local function chevron(parent, dir, color, z)
	for _, r in ipairs({45, -45}) do
		local b = new("Frame", {BackgroundColor3 = color, BorderSizePixel = 0, AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0.5, r > 0 and -2.5 or 2.5), Size = UDim2.fromOffset(9, 2.6), Rotation = r * dir, ZIndex = z}, parent)
		Kit.corner(b, "full")
	end
end

local function lockGlyph(parent, color, z)
	local g = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(10, 13), ZIndex = z}, parent)
	local shackle = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 0),
		Size = UDim2.fromOffset(7, 9), ZIndex = z}, g)
	Kit.corner(shackle, 4)
	new("UIStroke", {Color = color, Thickness = 1.8}, shackle)
	local body = new("Frame", {BackgroundColor3 = color, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.fromScale(0.5, 1),
		Size = UDim2.fromOffset(10, 7), ZIndex = z + 1}, g)
	Kit.corner(body, 2)
	return g
end

-- Quadratic bezier route through points, alternating the bend side so it reads as sailing between islands
local function routePoints(pts)
	local out = {}
	for i = 1, #pts - 1 do
		local a, b = pts[i], pts[i + 1]
		local mx, my = (a[1] + b[1]) / 2, (a[2] + b[2]) / 2
		local dx, dy = b[1] - a[1], b[2] - a[2]
		local len = math.sqrt(dx * dx + dy * dy)
		local side = (i % 2 == 0) and 1 or -1
		local cx, cy = mx - dy / len * len * 0.22 * side, my + dx / len * len * 0.22 * side
		local steps = math.max(4, math.floor(len / 10))
		for s = (i == 1 and 0 or 1), steps do
			local t = s / steps
			local u = 1 - t
			table.insert(out, {u * u * a[1] + 2 * u * t * cx + t * t * b[1], u * u * a[2] + 2 * u * t * cy + t * t * b[2]})
		end
	end
	return out
end

-- Draws a polyline as rotated bars. dash = {on, off} in chart px, or nil for solid. Returns bars + a setter for dash offset.
local function drawRoute(parent, pts, k, color, width, transparency, dash, z)
	-- cumulative length so dashes can be placed by distance
	local cum = {0}
	for i = 2, #pts do
		local dx, dy = pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]
		cum[i] = cum[i - 1] + math.sqrt(dx * dx + dy * dy)
	end
	local total = cum[#cum]
	local function at(d)
		for i = 2, #pts do
			if cum[i] >= d then
				local t = (d - cum[i - 1]) / math.max(1e-3, cum[i] - cum[i - 1])
				local a, b = pts[i - 1], pts[i]
				return a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, math.deg(math.atan2(b[2] - a[2], b[1] - a[1]))
			end
		end
		local a, b = pts[#pts - 1], pts[#pts]
		return b[1], b[2], math.deg(math.atan2(b[2] - a[2], b[1] - a[1]))
	end
	local on, off = dash and dash[1] or 12, dash and dash[2] or -2 -- solid: overlapping 12px bars
	local period = on + off
	local bars = {}
	for _ = 1, math.ceil(total / period) + 1 do
		local bar = new("Frame", {BackgroundColor3 = color, BackgroundTransparency = transparency, BorderSizePixel = 0,
			AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(on * k, width * k), ZIndex = z}, parent)
		Kit.corner(bar, "full")
		table.insert(bars, bar)
	end
	local function place(offset)
		for i, bar in ipairs(bars) do
			local d = (i - 1) * period + on / 2 + (offset % period) - period
			bar.Visible = d >= on / 2 - 1 and d <= total - on / 2 + 1
			if bar.Visible then
				local x, y, r = at(d)
				bar.Position = UDim2.fromScale(x / MAP_W, y / MAP_H)
				bar.Rotation = r
			end
		end
	end
	place(dash and 0 or period)
	return place, at, total
end

local function ribbon(parent, text, opts)
	local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(0, opts.top),
		Size = UDim2.fromOffset(0, opts.size + 6), AutomaticSize = Enum.AutomaticSize.X, ZIndex = opts.z}, parent)
	local shadow = new("Frame", {BackgroundColor3 = INK, BackgroundTransparency = 0.5, Position = UDim2.fromOffset(0, 2), Size = UDim2.fromScale(1, 1), ZIndex = opts.z}, holder)
	Kit.corner(shadow, 3)
	local l = new("TextLabel", {BackgroundColor3 = opts.bg, Size = UDim2.fromScale(0, 1), AutomaticSize = Enum.AutomaticSize.X, Text = text,
		Font = Enum.Font.Fondamento, TextSize = opts.size, TextColor3 = opts.color, ZIndex = opts.z + 1}, holder)
	Kit.corner(l, 3)
	Kit.stroke(l, opts.border, 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10)}, l)
	return holder
end

-- d = {arc, arcIdx, arcData, stageKeys, stageNum, highestCleared, nextAvailableKey, onFight(stageData, stageNum, isRepeat)}
function SeaChart.build(ctx, d)
	local State, refs = ctx.State, ctx.refs
	local page = refs.Pages.Fight
	page.ScrollBarThickness = 0
	local PH = Chrome.DESIGN_H - Chrome.HEADER_H - Chrome.NAV_H
	local cv = Kit.canvas(page, PH, "SeaCanvas")
	Chrome.setSeaIsland(d.arc)
	local CW = cv.Size.X.Offset

	local arcs = PrototypeData.StoryArcs
	local playerArcIdx = 1
	for i, a in ipairs(arcs) do if a.Arc == State.Story.CurrentArc then playerArcIdx = i break end end
	local sea = seaOf(d.arcIdx)
	local playerSea = seaOf(playerArcIdx)
	local function selectArc(name)
		ctx.setFightArc(name)
		ctx.setFightStage(nil)
		if refs.RefreshCurrent then refs.RefreshCurrent() end
	end

	-- layout: chart keeps the parchment's aspect, panel is fixed width; centred as a group
	local PANEL_W, GAP = 398, 24
	local chartH = PH - 56 - 12
	local chartW = math.min(chartH * MAP_W / MAP_H, CW - PANEL_W - GAP * 3)
	chartH = chartW * MAP_H / MAP_W
	local left = math.max(GAP, math.floor((CW - chartW - GAP - PANEL_W) / 2))
	local k = chartW / MAP_W

	-- ---------------- mode switch + sea selector
	local tabs = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.1, Position = UDim2.fromOffset(left, 12),
		Size = UDim2.fromOffset(0, 36), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 3, Name = "Mode"}, cv)
	Kit.corner(tabs, 12); Kit.stroke(tabs, C.DEEP, 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 3), PaddingRight = UDim.new(0, 3), PaddingTop = UDim.new(0, 3), PaddingBottom = UDim.new(0, 3)}, tabs)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 3), SortOrder = Enum.SortOrder.LayoutOrder}, tabs)
	-- gradient on a frame, text as a child (a UIGradient on a TextLabel tints its text too)
	local story = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(96, 30), LayoutOrder = 1, ZIndex = 4}, tabs)
	Kit.corner(story, 9); Kit.vgradient(story, rgb("FF6E73"), rgb("C9262E")); Kit.stroke(story, rgb("3E0609"), 2)
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "STORY", Font = Kit.FONT_BOLD, TextSize = 14,
		TextColor3 = Color3.new(1, 1, 1), ZIndex = 5}, story)
	local dung = new("TextButton", {BackgroundTransparency = 1, Size = UDim2.fromOffset(110, 30), Text = "DUNGEON", Font = Kit.FONT_BOLD, TextSize = 14,
		TextColor3 = C.SUB, LayoutOrder = 2, ZIndex = 4, AutoButtonColor = false}, tabs)
	dung.MouseEnter:Connect(function() dung.TextColor3 = C.TEXT end)
	dung.MouseLeave:Connect(function() dung.TextColor3 = C.SUB end)
	dung.MouseButton1Click:Connect(function() if refs.NavNavigate then refs.NavNavigate("Dungeon") end end)

	local seaBar = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.fromOffset(left + chartW, 12),
		Size = UDim2.fromOffset(360, 34), ZIndex = 3}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Right,
		VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 12), SortOrder = Enum.SortOrder.LayoutOrder}, seaBar)
	local function seaButton(order, targetSea)
		local exists = targetSea >= 1 and targetSea <= 3
		local locked = exists and targetSea > playerSea
		local w = order == 1 and 36 or (locked and 118 or 110)
		local btn, face = Kit.button(seaBar, "dark", UDim2.fromOffset(exists and w or 36, 30), {radius = 10, depth = 3, z = 4})
		btn.LayoutOrder = order
		if not exists then
			face.BackgroundTransparency = 0.55
			chevron(face, order == 1 and -1 or 1, C.SUB, 6)
			btn.Active = false
			return
		end
		if order == 1 then
			chevron(face, -1, C.TEXT, 6)
		else
			local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 6}, face)
			new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
				VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, row)
			if locked then
				local lk = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(12, 14), ZIndex = 6, LayoutOrder = 1}, row)
				lockGlyph(lk, C.SUB, 6)
			end
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = SEAS[targetSea],
				Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = C.SUB, ZIndex = 6, LayoutOrder = 2}, row)
			if not locked then
				local ch = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(10, 14), ZIndex = 6, LayoutOrder = 3}, row)
				chevron(ch, 1, C.SUB, 6)
			end
		end
		if locked then btn.Active = false return end
		btn.MouseButton1Click:Connect(function()
			-- open the furthest unlocked arc of that sea
			local pick = math.min(targetSea * 6, playerArcIdx)
			if targetSea < sea then pick = targetSea * 6 end
			selectArc(arcs[math.min(pick, #arcs)].Arc)
		end)
	end
	seaButton(1, sea - 1)
	Kit.title(seaBar, SEAS[sea]:upper(), 22, C.TEXT, {size2 = UDim2.fromOffset(150, 30), xa = Enum.TextXAlignment.Center, z = 4}).LayoutOrder = 2
	seaButton(3, sea + 1)

	-- ---------------- the chart
	local frameHolder = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(left, 56), Size = UDim2.fromOffset(chartW, chartH), ZIndex = 2, Name = "Chart"}, cv)
	-- mockup frame: 3px dark, 3px wood, 3px dark rings + 10px drop
	local drop = new("Frame", {BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.6, Size = UDim2.new(1, 12, 1, 12), Position = UDim2.fromOffset(-6, 4), ZIndex = 2}, frameHolder)
	Kit.corner(drop, 10)
	local wood = new("Frame", {BackgroundColor3 = rgb("6B4A26"), Size = UDim2.new(1, 12, 1, 12), Position = UDim2.fromOffset(-6, -6), ZIndex = 2}, frameHolder)
	Kit.corner(wood, 10); Kit.stroke(wood, rgb("1A0F06"), 3)
	local chart = new("ImageLabel", {BackgroundColor3 = rgb("EFDDB2"), Image = Assets.Chart[SEAS[sea]], Size = UDim2.fromScale(1, 1), ZIndex = 3,
		ScaleType = Enum.ScaleType.Stretch, Name = "Map"}, frameHolder)
	Kit.corner(chart, 6); Kit.stroke(chart, rgb("1A0F06"), 3)
	local Z = 4

	-- map lettering
	local function letter(text, size, color, x, y, opts)
		opts = opts or {}
		local l = new("TextLabel", {BackgroundTransparency = 1, Text = text, Font = Enum.Font.Fondamento, TextSize = size * k, TextColor3 = color,
			TextTransparency = opts.t or 0, AnchorPoint = opts.anchor or Vector2.zero, Position = UDim2.fromScale(x, y), Size = UDim2.fromOffset(0, size * k),
			AutomaticSize = Enum.AutomaticSize.X, Rotation = opts.rot or 0, ZIndex = Z}, chart)
		return l
	end
	letter(spaced(SEAS[sea]:upper()), 30, INK, 0.04, 0.045, {t = 0.15})
	letter(SEA_SUB[sea], 14, INK, 0.042, 0.115, {t = 0.3})
	letter(spaced("REVERSE MOUNTAIN"), 13, rgb("F4E8CC"), 0.975, 0.5, {anchor = Vector2.new(0.5, 0.5), rot = 90})
	letter(spaced("THE RED LINE"), 20, rgb("F4E8CC"), 0.965, 0.8, {anchor = Vector2.new(0.5, 0.5), rot = 90})

	-- route: sailed solid up to your island, dashed ahead to Reverse Mountain
	local isl = ISLANDS[sea]
	local firstIdx = (sea - 1) * 6 + 1
	local here = math.clamp(playerArcIdx - firstIdx + 1, 1, 6)
	if sea < playerSea then here = 6 end
	local sailed, ahead = {}, {}
	for i = 1, here do table.insert(sailed, isl[i]) end
	for i = here, 6 do table.insert(ahead, isl[i]) end
	table.insert(ahead, EXIT)
	if #sailed >= 2 then drawRoute(chart, routePoints(sailed), k, ROUTE, 4, 0, nil, Z) end
	local placeDash, dashAt, dashLen = drawRoute(chart, routePoints(ahead), k, ROUTE, 3.5, 0.3, {10, 8}, Z)
	-- arrow head at the exit
	local ax, ay, ar = dashAt(dashLen)
	local arrow = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(ax / MAP_W, ay / MAP_H),
		Size = UDim2.fromOffset(14 * k, 14 * k), Rotation = ar, ZIndex = Z}, chart)
	chevron(arrow, 1, ROUTE, Z)
	local t0 = os.clock()
	local conn
	conn = RunService.Heartbeat:Connect(function()
		if not chart.Parent then conn:Disconnect() return end
		if page.Visible then placeDash((os.clock() - t0) * 20) end -- CSS: 24px per 1.2s
	end)

	-- island pins
	for i = 1, 6 do
		local ai = firstIdx + i - 1
		local a = arcs[ai]
		if a then
			local p = isl[i]
			local prog = GameHelpers.getArcProg(State, a.Arc)
			local cleared = prog and prog.BossCleared
			local unlocked = ai <= playerArcIdx
			local selected = ai == d.arcIdx
			local anchor = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromScale(p[1] / MAP_W, p[2] / MAP_H), Size = UDim2.fromOffset(0, 0), ZIndex = Z + 2, Name = a.Arc}, chart)
			local pinSize = selected and 46 or 30
			local pin = new("TextButton", {Text = "", AutoButtonColor = false, AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(pinSize, pinSize),
				BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = Z + 4, Name = "Pin"}, anchor)
			Kit.corner(pin, "full")
			if selected then
				Kit.vgradient(pin, rgb("FFE7A0"), rgb("E89A1C")).Rotation = 60
				Kit.stroke(pin, rgb("3A2205"), 3)
				Kit.image(pin, Assets.Icon.Home, UDim2.fromOffset(28, 28), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = Z + 5})
				-- expanding gold ring (CSS ring 1.6s)
				local ring = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(70, 70), ZIndex = Z + 3}, anchor)
				Kit.corner(ring, "full")
				local rs = new("UIStroke", {Color = C.GOLD, Thickness = 4}, ring)
				local sc = new("UIScale", {}, ring)
				task.spawn(function()
					while ring.Parent do
						sc.Scale, rs.Transparency = 0.6, 0
						TweenService:Create(sc, TweenInfo.new(1.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Scale = 1.6}):Play()
						TweenService:Create(rs, TweenInfo.new(1.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Transparency = 1}):Play()
						task.wait(1.6)
					end
				end)
			elseif cleared then
				-- wax seal
				Kit.vgradient(pin, rgb("E25A4E"), rgb("8E1E16")).Rotation = 60
				Kit.stroke(pin, rgb("3A0A06"), 2)
				new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "✓", Font = Kit.FONT_BOLD, TextSize = 18,
					TextColor3 = rgb("F4E8CC"), ZIndex = Z + 5}, pin)
			elseif unlocked then
				Kit.vgradient(pin, rgb("FFE7A0"), rgb("E89A1C")).Rotation = 60
				Kit.stroke(pin, rgb("3A2205"), 2)
			else
				pin.BackgroundColor3 = rgb("5A4A36")
				Kit.stroke(pin, rgb("2A1E14"), 2)
				lockGlyph(pin, rgb("E8DCC0"), Z + 5)
			end
			ribbon(anchor, a.Arc, {top = selected and 30 or 20, size = selected and 17 or 15, z = Z + 2,
				bg = selected and rgb("FFE7A0") or (unlocked and rgb("F4E8CC") or rgb("E4D6B6")),
				color = unlocked and INK or rgb("6E5A40"), border = selected and rgb("3A2205") or (unlocked and INK or rgb("6E5A40"))})
			-- pop in
			local ps = new("UIScale", {Scale = 0}, pin)
			task.delay(0.1 + i * 0.05, function()
				TweenService:Create(ps, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play()
			end)
			if unlocked and not selected then
				pin.MouseEnter:Connect(function() TweenService:Create(ps, TweenInfo.new(0.12), {Scale = 1.15}):Play() end)
				pin.MouseLeave:Connect(function() TweenService:Create(ps, TweenInfo.new(0.12), {Scale = 1}):Play() end)
				pin.MouseButton1Click:Connect(function() selectArc(a.Arc) end)
			end
		end
	end

	-- your ship, bobbing near your current island (only on the sea you are sailing)
	if sea == playerSea then
		local sp = isl[here]
		local ship = Kit.image(chart, Assets.Art.Ship, UDim2.fromOffset(74, 60), {anchor = Vector2.new(0.5, 0.5),
			pos = UDim2.fromScale((sp[1] - 60) / MAP_W, (sp[2] - 62) / MAP_H), z = Z + 6, name = "Ship"})
		local shadow = Kit.image(chart, Assets.Art.Ship, UDim2.fromOffset(74, 60), {anchor = Vector2.new(0.5, 0.5),
			pos = ship.Position + UDim2.fromOffset(0, 4), z = Z + 5, color = INK, transparency = 0.5})
		ship.Rotation, shadow.Rotation = -4, -4
		local info = TweenInfo.new(1.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)
		TweenService:Create(ship, info, {Rotation = 3, Position = ship.Position - UDim2.fromOffset(0, 4)}):Play()
		TweenService:Create(shadow, info, {Rotation = 3, Position = shadow.Position - UDim2.fromOffset(0, 4)}):Play()
	end

	-- ---------------- island panel
	local panelH = PH - 12 - 12
	local panel, pface = Kit.card(cv, UDim2.fromOffset(PANEL_W, panelH), {pos = UDim2.fromOffset(left + chartW + GAP, 12), z = 3, name = "Island",
		top = rgb("1E3050"), bottom = rgb("101B30"), transparency = 0.04})
	local body = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 4, Name = "Body"}, pface)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12), PaddingTop = UDim.new(0, 12), PaddingBottom = UDim.new(0, 12)}, body)
	new("UIListLayout", {Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder}, body)
	local innerW = PANEL_W - 24
	local arcData = d.arcData or {}

	-- header art: sea scene + the arc's boss on the right, dark fade for the text
	local head = new("CanvasGroup", {BackgroundColor3 = rgb("10305A"), Size = UDim2.new(1, 0, 0, 140), LayoutOrder = 1, ZIndex = 5}, body)
	Kit.corner(head, 10)
	-- the arc's island photo when it exists (centred on its landmark); otherwise the sea art plus the boss render
	local island = Assets.Island[d.arc]
	new("ImageLabel", {BackgroundTransparency = 1, Image = island or Assets.Art.Home, Size = UDim2.fromScale(1, 1), ScaleType = Enum.ScaleType.Crop, ZIndex = 5}, head)
	local bossImg = not island and Assets.Boss[d.arc]
	if bossImg then
		Kit.image(head, bossImg, UDim2.fromOffset(170, 150), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -6, 0, -6), z = 6, color = Color3.new(0, 0, 0), transparency = 0.5})
		Kit.image(head, bossImg, UDim2.fromOffset(170, 150), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -6, 0, -12), z = 7, name = "Boss"})
	end
	local fadeF = new("Frame", {BackgroundColor3 = rgb("080C18"), Size = UDim2.fromScale(1, 1), BorderSizePixel = 0, ZIndex = 8}, head)
	Kit.fade(fadeF, 0, {{0, 0.12}, {0.55, 0.65}, {0.75, 1}, {1, 1}})
	new("UIStroke", {Color = C.DEEP, Thickness = 2}, head)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 12, 1, -54), Size = UDim2.fromOffset(300, 14), ZIndex = 9,
		Text = "ARC " .. d.arcIdx .. " · " .. SEAS[sea]:upper(), Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.SEA_T, TextXAlignment = Enum.TextXAlignment.Left}, head)
	local th = Kit.title(head, d.arc:upper(), 34, C.GOLD, {pos = UDim2.new(0, 12, 1, -42), size2 = UDim2.fromOffset(innerW - 24, 36), z = 9})
	for _, l in ipairs(th:GetChildren()) do
		l.TextScaled = true
		new("UITextSizeConstraint", {MaxTextSize = 34}, l)
	end

	-- one-sentence island hook
	local intro = (arcData.ArcIntro or ""):match("^(.-%.)%s") or arcData.ArcIntro or ""
	local introH = TextService:GetTextSize(intro, 14, Kit.FONT_SEMI, Vector2.new(innerW, 400)).Y
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, introH + 2), Text = intro, TextWrapped = true, Font = Kit.FONT_SEMI,
		TextSize = 14, TextColor3 = C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 2, ZIndex = 5, LineHeight = 1.1}, body)

	-- stages
	local list = new("ScrollingFrame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 100), LayoutOrder = 3, ZIndex = 5, BorderSizePixel = 0,
		CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 3, ScrollBarImageColor3 = rgb("2C4570"), Name = "Stages"}, body)
	new("UIFlexItem", {FlexMode = Enum.UIFlexMode.Fill}, list)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, list)
	new("UIPadding", {PaddingLeft = UDim.new(0, 3), PaddingRight = UDim.new(0, 6), PaddingTop = UDim.new(0, 3), PaddingBottom = UDim.new(0, 3)}, list)
	local selectedRow
	for idx, sk in ipairs(d.stageKeys) do
		local sd = arcData.Stages[sk]
		local done = sk <= d.highestCleared
		local available = done or sk == d.nextAvailableKey
		local isSel = sk == d.stageNum
		local h = isSel and 52 or 44
		local row = new("TextButton", {Text = "", AutoButtonColor = false, Size = UDim2.new(1, 0, 0, h), LayoutOrder = idx, ZIndex = 6,
			BackgroundColor3 = isSel and C.RED or (done and C.GREEN or rgb("090F1E")),
			BackgroundTransparency = isSel and 0.84 or (done and 0.9 or 0.4), Name = "Stage" .. sk}, list)
		Kit.corner(row, 10)
		Kit.stroke(row, isSel and C.RED or (done and rgb("1F6E3C") or rgb("2C4570")), 2)
		if isSel then selectedRow = row end
		-- badge
		local badge = new("Frame", {AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 10, 0.5, 0), Size = UDim2.fromOffset(26, 26), ZIndex = 7,
			BackgroundColor3 = Color3.new(1, 1, 1)}, row)
		Kit.corner(badge, "full")
		if isSel then
			Kit.vgradient(badge, rgb("FF8A8E"), rgb("C9262E")); Kit.stroke(badge, rgb("3E0609"), 2)
			Kit.title(badge, tostring(idx), 14, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = 8})
		elseif done then
			Kit.vgradient(badge, rgb("7BEA9F"), rgb("2DB463")); Kit.stroke(badge, rgb("0A3A1C"), 2)
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "✓", Font = Kit.FONT_BOLD, TextSize = 15, TextColor3 = rgb("06240F"), ZIndex = 8}, badge)
		elseif sd.IsBoss then
			badge.BackgroundColor3 = rgb("2A0A0E"); Kit.stroke(badge, C.RED, 2)
			Kit.image(badge, Assets.Icon.Skull, UDim2.fromOffset(18, 18), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = 8})
		else
			badge.BackgroundColor3 = rgb("0A1222"); Kit.stroke(badge, rgb("2C4570"), 2)
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = tostring(idx), Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = C.SUB, ZIndex = 8}, badge)
		end
		-- name (+ stats line when selected)
		local nameY = isSel and -9 or 0
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 46, 0.5, nameY), Size = UDim2.new(1, -130, 0, 18),
			Text = sd.Name or ("Stage " .. idx), Font = isSel and Kit.FONT_BOLD or Kit.FONT_SEMI, TextSize = 15, TextTruncate = Enum.TextTruncate.AtEnd,
			TextColor3 = (available or isSel) and C.TEXT or C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 7}, row)
		if isSel then
			new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 46, 0.5, 10), Size = UDim2.new(1, -130, 0, 14),
				Text = commas(sd.HP) .. " HP · hits for " .. commas(sd.Damage), Font = Kit.FONT_SEMI, TextSize = 12, TextColor3 = C.SUB,
				TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 7}, row)
			local threat = GameHelpers.getFightThreat(sd, State)
			local tc = THREAT[threat] or THREAT.FAIR
			local chip = new("TextLabel", {AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -10, 0.5, 0), Size = UDim2.fromOffset(0, 20),
				AutomaticSize = Enum.AutomaticSize.X, BackgroundColor3 = tc[1], Text = threat, Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = tc[2], ZIndex = 7}, row)
			Kit.corner(chip, 6); Kit.stroke(chip, C.DEEP, 2)
			new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, chip)
		else
			local tag = done and "CLEARED" or (sd.IsBoss and "BOSS" or "")
			new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -10, 0.5, 0), Size = UDim2.fromOffset(80, 16),
				Text = tag, Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = done and C.GREEN_T or C.RED_T, TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 7}, row)
		end
		if available and not isSel then
			row.MouseEnter:Connect(function() TweenService:Create(row, TweenInfo.new(0.1), {BackgroundTransparency = 0.8}):Play() end)
			row.MouseLeave:Connect(function() TweenService:Create(row, TweenInfo.new(0.1), {BackgroundTransparency = done and 0.9 or 0.4}):Play() end)
			row.MouseButton1Click:Connect(function()
				ctx.setFightStage(sk)
				if refs.RefreshCurrent then refs.RefreshCurrent() end
			end)
		end
	end
	if selectedRow then
		task.defer(function()
			if list.Parent then list.CanvasPosition = Vector2.new(0, math.max(0, selectedRow.AbsolutePosition.Y - list.AbsolutePosition.Y - 60)) end
		end)
	end

	-- rewards for the selected stage
	local sel = arcData.Stages and arcData.Stages[d.stageNum]
	local isRepeat = d.stageNum <= d.highestCleared
	local rewardStr = sel and (isRepeat and sel.Repeat or sel.FirstClear) or nil
	if rewardStr and rewardStr ~= "" then
		local rw = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 4, ZIndex = 5}, body)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Wraps = true, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder}, rw)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 24), AutomaticSize = Enum.AutomaticSize.X, Text = isRepeat and "REPLAY" or "FIRST CLEAR",
			Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.SUB, ZIndex = 6}, rw)
		for i, item in ipairs(string.split(rewardStr, ",")) do
			item = item:match("^%s*(.-)%s*$")
			local num, kind = item:match("^(%d+)%s+(%a+)$")
			local fill, border, color, text = rgb("2CC9D3"), rgb("1E8E98"), C.SEA_T, item
			if kind == "Beli" then fill, border, color, text = C.GOLD, rgb("6A4A10"), C.GOLD_T, commas(num)
			elseif kind == "Bounty" then fill, border, color, text = C.RED, rgb("6A1A1E"), C.RED_T, commas(num) .. " bounty" end
			local chip = new("Frame", {BackgroundColor3 = fill, BackgroundTransparency = 0.88, Size = UDim2.fromOffset(0, 24), AutomaticSize = Enum.AutomaticSize.X,
				LayoutOrder = i + 1, ZIndex = 6}, rw)
			Kit.corner(chip, "full"); Kit.stroke(chip, border, 2)
			new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4), VerticalAlignment = Enum.VerticalAlignment.Center}, chip)
			new("UIPadding", {PaddingLeft = UDim.new(0, kind == "Beli" and 4 or 10), PaddingRight = UDim.new(0, 10)}, chip)
			if kind == "Beli" then Kit.image(chip, Assets.Icon.Beli, UDim2.fromOffset(18, 18), {z = 7}) end
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = text, Font = Kit.FONT_BOLD,
				TextSize = 14, TextColor3 = color, ZIndex = 7, LayoutOrder = 2}, chip)
		end
	end

	-- fight button (+ honest warning when under the recommended stats)
	if sel then
		local ready = (State.Stats.Damage or 0) >= (sel.RecommendedDamage or 0) and (State.Stats.MaxHP or 0) >= (sel.RecommendedHP or 0)
		if not ready then
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 14), Text = "Tough fight. Training first gives you better odds.",
				Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.GOLD_T, LayoutOrder = 5, ZIndex = 5}, body)
		end
		local holder = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 66), LayoutOrder = 6, ZIndex = 5, Name = "FightRow"}, body)
		local btn, face = Kit.button(holder, "red", UDim2.new(1, 0, 0, 60), {z = 6, name = "Fight"})
		local label = sel.IsBoss and not isRepeat and "FIGHT BOSS" or (isRepeat and "REPLAY" or "FIGHT")
		Kit.title(face, label, 28, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, strokeColor = rgb("3E0609"), stroke = 2, shadow = 3, z = 9})
		-- light sweep across the face while ready (CSS shimmer)
		if ready then
			local sweep = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.7, Size = UDim2.fromScale(1, 1), ZIndex = 8, BorderSizePixel = 0}, face)
			Kit.corner(sweep, 12)
			local g = Kit.fade(sweep, 25, {{0, 1}, {0.42, 1}, {0.5, 0.3}, {0.58, 1}, {1, 1}})
			g.Offset = Vector2.new(-1, 0)
			TweenService:Create(g, TweenInfo.new(2.2, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1, false, 0.8), {Offset = Vector2.new(1, 0)}):Play()
		end
		btn.MouseButton1Click:Connect(function() d.onFight(sel, d.stageNum, isRepeat) end)
	end

	-- entrance: chart rises, panel slides in from the right
	frameHolder.Position = UDim2.fromOffset(left, 80)
	TweenService:Create(frameHolder, TweenInfo.new(0.4, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Position = UDim2.fromOffset(left, 56)}):Play()
	panel.Position = UDim2.fromOffset(left + chartW + GAP + 40, 12)
	TweenService:Create(panel, TweenInfo.new(0.4, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Position = UDim2.fromOffset(left + chartW + GAP, 12)}):Play()
	return cv
end

return SeaChart
