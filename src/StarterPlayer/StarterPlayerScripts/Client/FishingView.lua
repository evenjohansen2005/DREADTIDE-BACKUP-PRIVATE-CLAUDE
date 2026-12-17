-- FishingView.lua: the Fishing page (redesign board Fishing.dc.html). Left: last catch, streak and CAST; right: the catch table.
-- Odds and pay mirror the server: BuildCalculator.rollFishCatch (weights + luck, Beli × FishMult × 2 per boss beaten) and
-- grantFishCatch (streak +5% Beli per catch, max x2; an Old Boot costs 3). Cooldown bar, status, streak and the catch
-- celebration run in LiveUpdaters.updateFishLive through _live refs; the catch hero restyles itself from those updates.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local FishingView = {}

local RARITY = {Common = rgb("B4BCC8"), Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"), Legendary = rgb("FFC040"), Mythical = rgb("FF5C82")}
-- name, rarity, base Beli (before FishMult and boss scaling), art + tint (stand-ins until the fish renders are uploaded)
local CATCHES = {
	{"Old Boot", "Common", 0, "Boots", "AA9682"},
	{"Small Fish", "Uncommon", 10000, "Fish"},
	{"Reef Fish", "Rare", 50000, "Fish", "78B4FF"},
	{"Big Fish", "Epic", 200000, "Fish", "C896FF"},
	{"Golden Fish", "Legendary", 1000000, "Fish", "FFD25A"},
	{"Supply Crate", "Mythical", 0, "Crate"},
	{"Treasure Chest", "Mythical", 500000, "Jobs"},
	{"Devil Fruit", "Mythical", 0, "FlameFruit"},
}
local BY_NAME = {}
for _, c in ipairs(CATCHES) do BY_NAME[c[1]] = c end

local function short(n)
	local s = Utils.fmt(math.floor(n))
	s = s:gsub("(%.%d-)0+([KMBTQ])$", "%1%2"):gsub("%.([KMBTQ])$", "%1")
	return s
end

local function num(v) return tostring(math.floor(v * 100 + 0.5) / 100) end

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, AnchorPoint = opts.anchor or Vector2.zero, AutomaticSize = opts.auto or Enum.AutomaticSize.None,
		LayoutOrder = opts.order or 0, ZIndex = opts.z or 8}, parent)
end

local function proxy(parent, onText)
	local p = new("TextLabel", {BackgroundTransparency = 1, TextTransparency = 1, Size = UDim2.fromOffset(1, 1), Text = "", Visible = false, Name = "LiveProxy"}, parent)
	p:GetPropertyChangedSignal("Text"):Connect(function() onText(p.Text) end)
	return p
end

local function hlist(parent, pad, z)
	local f = new("Frame", {BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 0), ZIndex = z or 8}, parent)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, pad or 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder}, f)
	return f
end

local function art(c) return Assets.Fish[c[1]] or Assets.Icon[c[4]] end
local function tint(c) return (c[5] and not Assets.Fish[c[1]]) and rgb(c[5]) or Color3.new(1, 1, 1) end

local function weights(luck)
	return {120, 380, 180 + luck * 2, 90 + luck, 25 + math.floor(luck * 0.5), 6, 3 + math.floor(luck * 0.25), 3 + math.floor(luck * 0.15)}
end

local function pct(w, total)
	local p = w / total * 100
	return (p < 1 and string.format("%.2f", p) or string.format("%.1f", p)) .. "%"
end

local function payText(c, mult)
	if c[1] == "Old Boot" then return "nothing, streak −3"
	elseif c[1] == "Supply Crate" then return "Style or Weapon reroll"
	elseif c[1] == "Devil Fruit" then return "Fruit reroll"
	elseif c[1] == "Treasure Chest" then return short(c[3] * mult) .. " + reroll + gear chance" end
	return short(c[3] * mult)
end

-- what the hero line under the catch says
local function rewardLine(name, beli)
	if name == "Old Boot" then return "STREAK −3"
	elseif name == "Devil Fruit" then return "+1 FRUIT REROLL"
	elseif name == "Supply Crate" then return "+1 STYLE OR WEAPON REROLL"
	elseif name == "Treasure Chest" then return "+" .. short(beli) .. " BELI + REROLL" end
	return "+" .. short(beli) .. " BELI"
end

local function chip(parent, cap, value, order)
	local c = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.2, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 28),
		LayoutOrder = order, ZIndex = 6}, parent)
	Kit.corner(c, "full"); Kit.stroke(c, rgb("2C4570"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, c)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, c)
	txt(c, cap, UDim2.new(), UDim2.fromOffset(0, 28), 12, C.SUB, {auto = Enum.AutomaticSize.X, order = 1, z = 7})
	return txt(c, value, UDim2.new(), UDim2.fromOffset(0, 28), 14, C.TEXT, {auto = Enum.AutomaticSize.X, order = 2, z = 7})
end

local function buildTable(cv, fishing, mult, _live)
	local _, face = Kit.card(cv, UDim2.fromOffset(470, 548), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 20), z = 4, radius = 16})
	txt(face, "WHAT'S BITING", UDim2.fromOffset(16, 12), UDim2.fromOffset(200, 18), 12, C.SUB)
	txt(face, "Beli × " .. short(mult) .. " for your progress", UDim2.new(1, -266, 0, 12), UDim2.fromOffset(250, 18), 12, C.SUB, {xa = Enum.TextXAlignment.Right})
	local list = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 38), Size = UDim2.new(1, -28, 1, -52), ZIndex = 6}, face)
	new("UIListLayout", {Padding = UDim.new(0, 5), SortOrder = Enum.SortOrder.LayoutOrder}, list)
	local w = weights(fishing.LuckBonus or 0)
	local total = 0
	for _, x in ipairs(w) do total += x end
	local marks = {}
	_live._ladderCardMap = {}
	for i, c in ipairs(CATCHES) do
		local row = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Size = UDim2.new(1, 0, 0, 56), LayoutOrder = i, ZIndex = 7}, list)
		Kit.corner(row, 10); Kit.stroke(row, rgb("22324F"), 2)
		-- last-catch highlight lives on its own frame: LiveUpdaters flashes the row's stroke and tweens it back
		local mark = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 8, Visible = false, Name = "LastCatch"}, row)
		Kit.corner(mark, 10); Kit.stroke(mark, rgb("C88A1A"), 2)
		marks[c[1]] = mark
		_live._ladderCardMap[c[1]] = row
		Kit.image(row, art(c), UDim2.fromOffset(46, 46), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 10, 0.5, 0), z = 8, color = tint(c)})
		txt(row, c[1], UDim2.fromOffset(68, 9), UDim2.new(0.5, -60, 0, 20), 15, C.TEXT, {font = Kit.FONT_BOLD})
		txt(row, c[2], UDim2.fromOffset(68, 29), UDim2.new(0.5, -60, 0, 16), 12, RARITY[c[2]])
		txt(row, payText(c, mult), UDim2.new(0.5, 0, 0, 9), UDim2.new(0.5, -12, 0, 20), 14, C.GOLD_T, {xa = Enum.TextXAlignment.Right})
		txt(row, pct(w[i], total), UDim2.new(0.5, 0, 0, 29), UDim2.new(0.5, -12, 0, 16), 12, C.SUB, {xa = Enum.TextXAlignment.Right})
	end
	return function(name)
		for n, m in pairs(marks) do m.Visible = n == name end
	end
end

function FishingView.build(ctx, page)
	local State, refs, _live = ctx.State, ctx.refs, ctx._live
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "FishingCanvas")
	local fishing = State.Fishing or {}
	local cooldown = fishing._Cooldown or 5
	local arcs = 0
	for _, p in pairs((State.Story and State.Story.Progress) or {}) do if p.BossCleared then arcs += 1 end end
	local mult = ((State.Economy and State.Economy._FishMult) or 1) * 2 ^ arcs
	for _, k in ipairs({"castBtn", "heroCard", "fishBarFill", "fishStatusLbl", "comboCard", "streakNumLbl", "streakBonusLbl", "catchNameLbl", "catchBeliLbl",
		"totalCaughtVal", "bestStreakVal", "sessionCastsVal", "autoFishBtn", "autoFishStatusLbl", "_fishBarShimmer"}) do
		_live[k] = nil
	end

	-- header
	Kit.title(cv, "FISHING", 44, C.GOLD, {size2 = UDim2.fromOffset(240, 48), pos = UDim2.fromOffset(48, 14), z = 6})
	txt(cv, "Cast every " .. cooldown .. " seconds. Streaks pay up to double.", UDim2.fromOffset(48, 62), UDim2.fromOffset(520, 20), 15, Color3.new(1, 1, 1))
	local chips = hlist(cv, 8, 6)
	chips.Position, chips.Size = UDim2.fromOffset(270, 24), UDim2.fromOffset(0, 28)
	_live.totalCaughtVal = chip(chips, "CAUGHT", Utils.fmt(State.FishCaught or 0), 1)
	_live.bestStreakVal = chip(chips, "BEST STREAK", tostring(_live._fishBestStreak or 0), 2)
	if (fishing.LuckBonus or 0) > 0 then chip(chips, "LUCK", "+" .. fishing.LuckBonus, 3) end

	local setMark = buildTable(cv, fishing, mult, _live)

	-- last catch
	local hero = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(150, 104), Size = UDim2.fromOffset(420, 280), ZIndex = 5, Name = "Catch"}, cv)
	_live.heroCard = hero
	local rays = Kit.image(hero, Assets.Fx.Rays, UDim2.fromOffset(260, 260), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0, 110), z = 5, transparency = 0.45})
	TweenService:Create(rays, TweenInfo.new(10, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Rotation = 360}):Play()
	local img = Kit.image(hero, Assets.Icon.Rod, UDim2.fromOffset(160, 160), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 30), z = 6})
	local pop = new("UIScale", {}, img)
	local _, nameL = Kit.title(hero, "", 30, rgb("FFE07A"), {size2 = UDim2.new(1, 0, 0, 34), pos = UDim2.fromOffset(0, 198), xa = Enum.TextXAlignment.Center, z = 7})
	local _, rewardL = Kit.title(hero, "", 26, Color3.new(1, 1, 1), {size2 = UDim2.new(1, 0, 0, 30), pos = UDim2.fromOffset(0, 236), xa = Enum.TextXAlignment.Center, z = 7})
	local function showCatch(animate)
		local f = State.Fishing or {}
		local name = f.LastCatch
		local c = name and BY_NAME[name]
		setMark(c and name or nil)
		if not c then
			img.Image, img.ImageColor3 = Assets.Icon.Rod, Color3.new(1, 1, 1)
			rays.ImageColor3 = C.SEA_T
			nameL.Text, nameL.TextColor3 = "CAST YOUR LINE", Color3.new(1, 1, 1)
			rewardL.Text = ""
			return
		end
		local col = RARITY[c[2]]
		img.Image, img.ImageColor3 = art(c), tint(c)
		rays.ImageColor3 = col
		nameL.Text, nameL.TextColor3 = name:upper() .. "!", col:Lerp(Color3.new(1, 1, 1), 0.35)
		rewardL.Text = rewardLine(name, f.LastCatchBeli or 0)
		if animate then
			pop.Scale = 0.6
			TweenService:Create(pop, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play()
		end
	end
	showCatch(false)
	_live.catchNameLbl = proxy(hero, function() showCatch(false) end)
	_live.catchBeliLbl = proxy(hero, function() showCatch(false) end)

	-- streak pill
	local streak = _live._fishStreak or (fishing.Streak or 0)
	local pill = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.15, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(360, 406),
		Size = UDim2.fromOffset(0, 34), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6, Name = "Streak"}, cv)
	Kit.corner(pill, "full"); Kit.stroke(pill, rgb("22324F"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14)}, pill)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, pill)
	_live.comboCard = pill
	local orange = rgb("FFB060")
	local capRow = new("Frame", {BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 20), LayoutOrder = 1, ZIndex = 7}, pill)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 5), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, capRow)
	txt(capRow, "STREAK", UDim2.new(), UDim2.fromOffset(0, 20), 12, orange, {auto = Enum.AutomaticSize.X, order = 1, z = 7})
	_live.streakNumLbl = txt(capRow, streak == 0 and "—" or tostring(streak), UDim2.new(), UDim2.fromOffset(0, 20), 13, orange, {auto = Enum.AutomaticSize.X, order = 2, z = 7})
	local barT = new("Frame", {BackgroundColor3 = rgb("0A1222"), Size = UDim2.fromOffset(160, 10), LayoutOrder = 2, ZIndex = 7, ClipsDescendants = true}, pill)
	Kit.corner(barT, "full")
	local barF = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(0, 1), ZIndex = 8, BorderSizePixel = 0}, barT)
	Kit.corner(barF, "full")
	new("UIGradient", {Color = ColorSequence.new(orange, rgb("FF6A1A"))}, barF)
	local multH, multL = Kit.title(pill, "x1", 17, orange, {size2 = UDim2.fromOffset(0, 22), auto = Enum.AutomaticSize.X, z = 7})
	multH.LayoutOrder = 3
	local function showStreak()
		local s = _live._fishStreak or ((State.Fishing and State.Fishing.Streak) or 0)
		barF.Size = UDim2.fromScale(math.min(s, 20) / 20, 1)
		multL.Text = "x" .. num(1 + math.min(s * 0.05, 1))
	end
	showStreak()
	_live.streakBonusLbl = proxy(pill, showStreak)

	-- cast + auto-fish
	local row = hlist(cv, 12, 6)
	row.AnchorPoint, row.Position, row.Size = Vector2.new(0.5, 0), UDim2.fromOffset(360, 450), UDim2.fromOffset(0, 68)
	local castBtn, castFace = Kit.button(row, "sea", UDim2.fromOffset(240, 68), {radius = 14, z = 7, name = "Cast"})
	castBtn.LayoutOrder, castBtn.TextTransparency = 1, 1 -- LiveUpdaters writes its own label into Text; the face shows ours
	local castIn = hlist(castFace, 12, 10)
	castIn.AnchorPoint, castIn.Position, castIn.Size = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5), UDim2.fromOffset(0, 60)
	local bobber = Kit.image(castIn, Assets.Icon.Rod, UDim2.fromOffset(40, 40), {z = 11})
	bobber.LayoutOrder = 1
	local castT = Kit.title(castIn, "CAST", 32, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(0, 38), auto = Enum.AutomaticSize.X, z = 11,
		strokeColor = rgb("06343C"), stroke = 2.5, shadow = 3})
	castT.LayoutOrder = 2
	local dimmer = new("Frame", {BackgroundColor3 = rgb("06262C"), BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 12, Name = "Cooling"}, castFace)
	Kit.corner(dimmer, 14)
	-- LiveUpdaters flips AutoButtonColor with readiness; dim the face while the line is out
	castBtn:GetPropertyChangedSignal("AutoButtonColor"):Connect(function()
		TweenService:Create(dimmer, TweenInfo.new(0.15), {BackgroundTransparency = castBtn.AutoButtonColor and 1 or 0.55}):Play()
	end)
	_live.castBtn = castBtn
	castBtn.Activated:Connect(function()
		local fishReady = true
		if _live._fishCastClock then
			fishReady = (os.clock() - _live._fishCastClock) >= cooldown
		end
		if fishReady then
			SFX.play("Click")
			_live._fishCastClock = os.clock()
			_live._fishSessionCasts = (_live._fishSessionCasts or 0) + 1
			refs.FireAction({Type = "GoFishing"})
		else
			SFX.play("Error")
		end
	end)

	local owned = State.Gamepasses and State.Gamepasses.AutoFish
	local autoBtn, autoFace, ink = Kit.button(row, "dark", UDim2.fromOffset(122, 52), {radius = 12, depth = 4, z = 7, name = "AutoFish"})
	autoBtn.LayoutOrder = 2
	txt(autoFace, "AUTO-FISH", UDim2.fromOffset(14, 8), UDim2.new(1, -20, 0, 18), 14, ink, {z = 11})
	local autoSub = txt(autoFace, "Game pass", UDim2.fromOffset(14, 26), UDim2.new(1, -20, 0, 16), 11, C.GOLD, {z = 11})
	if owned then
		local function showAuto(on)
			autoSub.Text, autoSub.TextColor3 = on and "ON" or "OFF", on and C.GREEN_T or rgb("8A98B0")
		end
		local enabled = fishing.AutoFishEnabled ~= false
		_live.autoFishEnabled = enabled
		showAuto(enabled)
		local p = proxy(autoFace, function(t) showAuto(t == "ON") end)
		p.Text = enabled and "ON" or "OFF"
		_live.autoFishBtn = p
		autoBtn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			local newEnabled = not _live.autoFishEnabled
			refs.FireAction({Type = "ToggleAutoFish", Enabled = newEnabled})
			_live.autoFishEnabled = newEnabled
			if State.Fishing then State.Fishing.AutoFishEnabled = newEnabled end -- show it now; the server confirms
			p.Text = newEnabled and "ON" or "OFF"
		end)
	else
		autoBtn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			if refs.NavNavigate then refs.NavNavigate("Robux") end
		end)
	end

	-- cooldown bar + status
	local track = new("Frame", {BackgroundColor3 = rgb("0A1222"), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(360, 532), Size = UDim2.fromOffset(374, 10),
		ZIndex = 6, ClipsDescendants = true, Name = "CastCooldown"}, cv)
	Kit.corner(track, "full"); Kit.stroke(track, C.DEEP, 2)
	local fill = new("Frame", {BackgroundColor3 = rgb("2CC9D3"), Size = UDim2.fromScale(1, 1), ZIndex = 7, BorderSizePixel = 0}, track)
	Kit.corner(fill, "full")
	_live.fishBarFill = fill
	local status = txt(cv, "Ready to cast!", UDim2.fromOffset(360, 546), UDim2.fromOffset(374, 20), 14, C.SEA_T, {anchor = Vector2.new(0.5, 0),
		xa = Enum.TextXAlignment.Center, z = 6})
	_live.fishStatusLbl = status
	-- the celebration announces "<catch>!" here once per catch: pop the hero
	status:GetPropertyChangedSignal("Text"):Connect(function()
		local name = State.Fishing and State.Fishing.LastCatch
		if name and status.Text == name .. "!" then showCatch(true) end
	end)
	return true
end

return FishingView
