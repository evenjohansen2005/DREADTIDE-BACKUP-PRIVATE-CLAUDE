-- CombatView.lua: the story-fight screen (redesign board Fight.dc.html).
-- Full-screen over the header and nav. Built once per fight and updated in place, so hit animations
-- survive the two refreshes StateWatcher does per turn.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Chrome = require(script.Parent:WaitForChild("Chrome"))
local CombatFX = require(script.Parent:WaitForChild("CombatFX"))
local GameHelpers = require(script.Parent:WaitForChild("GameHelpers"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local player = Players.LocalPlayer

local CombatView = {}
local ui -- the live screen, or nil

local function commas(n)
	local s = tostring(math.floor(tonumber(n) or 0))
	return (s:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", ""))
end

local function tween(inst, t, props, style, dir)
	local tw = TweenService:Create(inst, TweenInfo.new(t, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out), props)
	tw:Play()
	return tw
end

-- skill role bands (mockup: BASIC / SETUP / PAYOFF / DEFENSE)
local BANDS = {
	BASIC = {"BASIC", rgb("A8B4C8"), rgb("2E3F5C"), rgb("18233A")},
	PRESSURE = {"SETUP", rgb("2CC9D3"), rgb("1E4E5A"), rgb("11283A")},
	BURST = {"PAYOFF", rgb("FFC93F"), rgb("5A3A12"), rgb("2E1C08")},
	FINISHER = {"FINISHER", rgb("FF8A8E"), rgb("5A1A20"), rgb("2E0A0E")},
	UTILITY = {"DEFENSE", rgb("6FA8FF"), rgb("2A3A6A"), rgb("141E3E")},
}

-- status chips: abbreviation + gradient (top, bottom)
local STATUS = {
	Guarded = {"GRD", rgb("6FA8FF"), rgb("2A56B8")}, Focused = {"FOC", rgb("FFD45C"), rgb("C28A12")},
	Tempo = {"TMP", rgb("7FE3EA"), rgb("1497A6")}, Regeneration = {"RGN", rgb("7BEA9F"), rgb("2DB463")},
	Barrier = {"BAR", rgb("9DC4FF"), rgb("3A5AB8")}, DodgeUp = {"DDG", rgb("C9D6EC"), rgb("5A6A8C")},
	DebuffImmune = {"IMM", rgb("EEF2F8"), rgb("8A98B0")}, Reflect = {"RFL", rgb("B983FF"), rgb("5A2AB8")},
	Exposed = {"EXP", rgb("B983FF"), rgb("5A2AB8")}, Break = {"BRK", rgb("FF9A9E"), rgb("B81E26")},
	Weakened = {"WKN", rgb("A8B8D2"), rgb("4A5A70")}, Slow = {"SLW", rgb("6FA8FF"), rgb("2A56B8")},
	Burn = {"BRN", rgb("FF8A3A"), rgb("C2261A")}, Bleed = {"BLD", rgb("FF5A60"), rgb("8E1E16")},
	Poison = {"PSN", rgb("5AD46A"), rgb("1E7A2E")}, Stun = {"STN", rgb("FFE34A"), rgb("C2A01A")},
}
local DOT_WORD = {Poison = "Poisoned", Burn = "Burning", Bleed = "Bleeding"}

-- conditions used by skill ConditionBonus (Skills.lua header)
local TARGET_COND = {targetSlowed = "Slow", targetWeakened = "Weakened", targetExposed = "Exposed", targetBroken = "Break",
	targetBurned = "Burn", targetBleeding = "Bleed", targetPoisoned = "Poison"}
local SELF_COND = {selfGuarded = "Guarded", selfFocused = "Focused", selfTempo = "Tempo", selfRegeneration = "Regeneration",
	selfBarriered = "Barrier", selfDodgeUp = "DodgeUp"}
local COND_TEXT = {targetSlowed = "target is Slowed", targetWeakened = "target is Weakened", targetExposed = "target is Exposed",
	targetBroken = "target is Broken", targetBurned = "target is Burning", targetBleeding = "target is Bleeding", targetPoisoned = "target is Poisoned",
	targetBelow40 = "target under 40%", targetBelowHalf = "target under half", selfAbove70 = "you are above 70%", selfBelow30 = "you are under 30%",
	selfBelow40 = "you are under 40%", openerWon = "you struck first"}

local function hasType(list, t)
	for _, e in ipairs(list or {}) do if e.Type == t then return true end end
	return false
end

local function condMet(c, sess)
	local eh, ph = (sess.EnemyHP or 0) / math.max(1, sess.EnemyMaxHP or 1), (sess.PlayerHP or 0) / math.max(1, sess.PlayerMaxHP or 1)
	if TARGET_COND[c] then return hasType(sess.EnemyDebuffs, TARGET_COND[c]) end
	if SELF_COND[c] then return hasType(sess.PlayerBuffs, SELF_COND[c]) end
	if c == "targetBelow40" then return eh < 0.4 elseif c == "targetBelowHalf" then return eh < 0.5
	elseif c == "selfAbove70" then return ph > 0.7 elseif c == "selfBelow30" then return ph < 0.3
	elseif c == "selfBelow40" then return ph < 0.4 elseif c == "openerWon" then return sess.OpenerWon == true end
	return false
end

-- which stand-in figure a non-boss enemy uses
local function gruntImage(name)
	local n = (name or ""):lower()
	local function has(...) for _, w in ipairs({...}) do if n:find(w, 1, true) then return true end end return false end
	if has("sword", "blade", "lancer") then return Assets.Grunt.Sword end
	if has("sumo", "bison", "martial", "fishman", "blugori", "mace", "shield", "iron", "brute", "zombie") then return Assets.Grunt.Brute end
	if has("agent", "hunter", "sniper", "gunner", "syndicate") then return Assets.Grunt.Gunner end
	if has("marine", "navy", "guard", "soldier", "beret", "sergeant", "lieutenant", "officer", "admiral", "warden", "commander") then return Assets.Grunt.Marine end
	return Assets.Grunt.Pirate
end

-- ---------------------------------------------------------------- pieces

local function pill(parent, props)
	local f = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.18, Size = UDim2.fromOffset(0, 34),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = props.z or 5}, parent)
	for k, v in pairs(props) do if k ~= "z" then f[k] = v end end
	Kit.corner(f, "full"); Kit.stroke(f, C.DEEP, 2)
	return f
end

-- HP bar: dark track, gradient fill, ghost trail that catches up after a beat, centred "cur / max"
local function hpBar(parent, width, top, mid, bottom, ghostColor, z, ghostT)
	local track = new("Frame", {BackgroundColor3 = rgb("2A0E12"), Size = UDim2.new(width, 0, 0, 26), ZIndex = z, ClipsDescendants = true}, parent)
	Kit.corner(track, 8); Kit.stroke(track, C.DEEP, 3)
	local ghost = new("Frame", {BackgroundColor3 = ghostColor, BackgroundTransparency = ghostT or 0, Size = UDim2.fromScale(1, 1), ZIndex = z + 1, BorderSizePixel = 0}, track)
	Kit.corner(ghost, 6)
	local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(1, 1), ZIndex = z + 2, BorderSizePixel = 0}, track)
	Kit.corner(fill, 6)
	Kit.vgradient(fill, top, bottom, mid, 0.45)
	local _, text = Kit.title(track, "", 16, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = z + 4})
	local bar = {track = track, pct = nil}
	function bar.set(cur, max, animate)
		local p = math.clamp(cur / math.max(1, max), 0, 1)
		text.Text = commas(cur) .. " / " .. commas(max)
		if not animate or bar.pct == nil then
			fill.Size, ghost.Size = UDim2.fromScale(p, 1), UDim2.fromScale(p, 1)
		else
			tween(fill, 0.25, {Size = UDim2.fromScale(p, 1)})
			if p < bar.pct then
				task.delay(0.45, function() if ghost.Parent then tween(ghost, 0.5, {Size = UDim2.fromScale(p, 1)}) end end)
			else
				ghost.Size = UDim2.fromScale(p, 1)
			end
		end
		bar.pct = p
	end
	return bar
end

local function statusChip(parent, kind, turns, stacks, isBuff, order)
	local def = STATUS[kind] or {kind:sub(1, 3):upper(), rgb("A8B8D2"), rgb("4A5A70")}
	local chip = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(36, 36), LayoutOrder = order, ZIndex = 6, Name = kind}, parent)
	Kit.corner(chip, 9)
	Kit.vgradient(chip, def[2], def[3])
	Kit.stroke(chip, isBuff and C.GREEN or C.RED, 2)
	Kit.title(chip, def[1], 13, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = 7, stroke = 1.5, shadow = 1})
	local function corner(text, pos, bg, color)
		local f = new("TextLabel", {BackgroundColor3 = bg, Position = pos, Size = UDim2.fromOffset(15, 15), AutomaticSize = Enum.AutomaticSize.X, Text = text,
			Font = Kit.FONT_BOLD, TextSize = 10, TextColor3 = color, ZIndex = 9}, chip)
		Kit.corner(f, "full"); Kit.stroke(f, C.DEEP, 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 3), PaddingRight = UDim.new(0, 3)}, f)
		return f
	end
	if turns and turns > 0 and turns < 900 then corner(tostring(turns), UDim2.new(1, -10, 1, -9), rgb("0A1222"), Color3.new(1, 1, 1)) end
	if stacks and stacks > 1 then corner("x" .. stacks, UDim2.fromOffset(-5, -6), C.GOLD, C.PAPER_INK) end
	return chip
end

-- merge same-type effects: max turns, stack count, summed damage per turn
local function merged(list)
	local out, byType = {}, {}
	for _, e in ipairs(list or {}) do
		local m = byType[e.Type]
		if not m then
			m = {Type = e.Type, Turns = 0, Stacks = 0, Dot = 0}
			byType[e.Type] = m
			table.insert(out, m)
		end
		m.Turns = math.max(m.Turns, e.Turns or 0)
		m.Stacks += 1
		m.Dot += e.DamagePerTurn or 0
	end
	return out
end

-- ---------------------------------------------------------------- build

local function build(ctx, d)
	local refs = ctx.refs
	local root = refs.ShakeRoot
	local overlay = new("Frame", {Name = "CombatView", BackgroundColor3 = rgb("0C1424"), Size = UDim2.fromScale(1, 1), ZIndex = 30, BorderSizePixel = 0,
		ClipsDescendants = true}, root)
	-- arena + the board's vertical scrim. Every fight is on the ship deck (owner's pick, 2026-10-25); its floor sits low,
	-- so it is scaled 130% from the bottom edge to bring the deck up under the fighters' feet.
	new("ImageLabel", {BackgroundTransparency = 1, Image = Assets.Arena.Deck, ScaleType = Enum.ScaleType.Crop, ZIndex = 30,
		AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.fromScale(0.5, 1), Size = UDim2.fromScale(1.3, 1.3)}, overlay)
	local scrim = new("Frame", {BackgroundColor3 = rgb("060A14"), Size = UDim2.fromScale(1, 1), ZIndex = 30, BorderSizePixel = 0}, overlay)
	Kit.fade(scrim, 90, {{0, 0.45}, {0.3, 0.85}, {0.62, 0.8}, {0.82, 0.05}, {1, 0.05}})
	local cv = Kit.canvas(overlay, Chrome.DESIGN_H, "CombatCanvas")
	cv.ZIndex = 31
	local W, H = cv.Size.X.Offset, Chrome.DESIGN_H
	local u = {overlay = overlay, cv = cv, W = W, H = H, refs = refs, ctx = ctx}

	-- top strip: where you are + flee (left edge clears Roblox's topbar buttons)
	local strip = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(164, 12), Size = UDim2.new(1, -180, 0, 40), ZIndex = 32}, cv)
	local chip = pill(strip, {Position = UDim2.fromOffset(0, 3), z = 33})
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, chip)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, chip)
	u.where = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Font = Kit.FONT_BOLD,
		TextSize = 12, TextColor3 = C.SUB, Text = "", ZIndex = 34, LayoutOrder = 1}, chip)
	u.bossTag = new("TextLabel", {BackgroundColor3 = rgb("C9262E"), Size = UDim2.fromOffset(0, 18), AutomaticSize = Enum.AutomaticSize.X, Font = Kit.FONT_BOLD,
		TextSize = 12, TextColor3 = Color3.new(1, 1, 1), Text = "BOSS", ZIndex = 34, LayoutOrder = 2}, chip)
	Kit.corner(u.bossTag, 6); Kit.stroke(u.bossTag, rgb("3E0609"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, u.bossTag)
	local flee, fleeFace = Kit.button(strip, "dark", UDim2.fromOffset(74, 32), {radius = 10, depth = 4, anchor = Vector2.new(1, 0), pos = UDim2.new(1, 0, 0, 3), z = 33})
	u.fleeLabel = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "FLEE", Font = Kit.FONT_BOLD, TextSize = 13,
		TextColor3 = C.RED_T, ZIndex = 38}, fleeFace)
	flee.MouseButton1Click:Connect(function()
		if u.isDungeon then
			local function go() if refs.FireAction then refs.FireAction({Type = "RetreatDungeon"}) end end
			if refs.ShowModal then refs.ShowModal("Retreat?", "You keep the loot you have and end this run.", "Retreat", go, "Keep fighting") else go() end
			return
		end
		local function go() if refs.FireAction then refs.FireAction({Type = "FleeCombat"}) end end
		if refs.ShowModal then refs.ShowModal("Flee?", "You leave this fight. Your win streak resets.", "Flee", go, "Keep fighting") else go() end
	end)
	local auto, autoFace = Kit.button(strip, "dark", UDim2.fromOffset(84, 32), {radius = 10, depth = 4, anchor = Vector2.new(1, 0), pos = UDim2.new(1, -86, 0, 3), z = 33})
	u.autoBtn, u.autoFace = auto, autoFace
	u.autoLabel = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "AUTO", Font = Kit.FONT_BOLD, TextSize = 13,
		TextColor3 = C.TEXT, ZIndex = 38}, autoFace)
	auto.MouseButton1Click:Connect(function() if refs.FireAction then refs.FireAction({Type = "ToggleAutoFight"}) end end)

	-- turn + who acts first
	local turnHolder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 58), Size = UDim2.fromOffset(420, 80), ZIndex = 32}, cv)
	local _, turnLbl = Kit.title(turnHolder, "TURN 1", 34, Color3.new(1, 1, 1), {size2 = UDim2.new(1, 0, 0, 36), xa = Enum.TextXAlignment.Center, z = 33})
	u.turn = turnLbl
	local order = pill(turnHolder, {AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 42), Size = UDim2.fromOffset(0, 32), z = 33})
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, order)
	new("UIPadding", {PaddingLeft = UDim.new(0, 4), PaddingRight = UDim.new(0, 10)}, order)
	local function face(img, border, bg, lo)
		local f = new("ImageLabel", {BackgroundColor3 = bg, Image = img, Size = UDim2.fromOffset(26, 26), ScaleType = Enum.ScaleType.Crop, ZIndex = 34, LayoutOrder = lo}, order)
		Kit.corner(f, "full"); Kit.stroke(f, border, 2)
		return f
	end
	u.firstFace = face("", rgb("46A0FF"), rgb("1E3256"), 1)
	local arrow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(14, 14), ZIndex = 34, LayoutOrder = 2}, order)
	for _, r in ipairs({35, -35}) do
		local b = new("Frame", {BackgroundColor3 = C.SUB, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, 0, 0.5, r > 0 and -2 or 2), Size = UDim2.fromOffset(7, 2.2),
			Rotation = r, ZIndex = 35, BorderSizePixel = 0}, arrow)
		Kit.corner(b, "full")
	end
	new("Frame", {BackgroundColor3 = C.SUB, AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.fromScale(0, 0.5), Size = UDim2.fromOffset(12, 2.2), ZIndex = 35, BorderSizePixel = 0}, arrow)
	u.secondFace = face("", rgb("E83A40"), rgb("3A0A10"), 3)
	u.orderText = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Font = Kit.FONT_BOLD, TextSize = 12,
		TextColor3 = C.SUB, Text = "", ZIndex = 34, LayoutOrder = 4}, order)
	task.spawn(function()
		local ok, img = pcall(function() return Players:GetUserThumbnailAsync(player.UserId, Enum.ThumbnailType.HeadShot, Enum.ThumbnailSize.Size100x100) end)
		if ok then u.headshot = img; if u.applyOrder then u.applyOrder() end end
	end)

	-- player nameplate
	local you = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(36, 64), Size = UDim2.fromOffset(360, 120), ZIndex = 32}, cv)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, you)
	local nameRow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 30), LayoutOrder = 1, ZIndex = 32}, you)
	local nameW = math.min(250, game:GetService("TextService"):GetTextSize(player.DisplayName:upper(), 26, Kit.FONT_TITLE, Vector2.new(1000, 40)).X + 6)
	local nh = Kit.title(nameRow, player.DisplayName:upper(), 26, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(nameW, 30), z = 33})
	for _, l in ipairs(nh:GetChildren()) do l.TextTruncate = Enum.TextTruncate.AtEnd end
	u.youSub = new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(nameW + 10, 8), Size = UDim2.new(1, -nameW - 10, 0, 18), Font = Kit.FONT_BOLD,
		TextSize = 13, TextColor3 = rgb("9DC4FF"), TextXAlignment = Enum.TextXAlignment.Left, Text = "", ZIndex = 33, TextTruncate = Enum.TextTruncate.AtEnd}, nameRow)
	u.youBar = hpBar(you, 1, rgb("8FF0AE"), rgb("3FCB72"), rgb("23A055"), rgb("F0D060"), 33)
	u.youBar.track.LayoutOrder = 2
	local yRow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 40), LayoutOrder = 3, ZIndex = 32}, you)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, yRow)
	new("UIPadding", {PaddingTop = UDim.new(0, 4), PaddingLeft = UDim.new(0, 2)}, yRow)
	u.youStatus = yRow

	-- enemy nameplate (right-aligned)
	local foe = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -36, 0, 64), Size = UDim2.fromOffset(420, 140), ZIndex = 32}, cv)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = Enum.HorizontalAlignment.Right}, foe)
	local fRow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 32), LayoutOrder = 1, ZIndex = 32}, foe)
	local fh, fname = Kit.title(fRow, "", 28, rgb("FF5A60"), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Right, z = 33})
	for _, l in ipairs(fh:GetChildren()) do l.TextScaled = true; new("UITextSizeConstraint", {MaxTextSize = 28}, l) end
	u.foeName, u.foeNameHolder = fname, fh
	u.phase = new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 10), Size = UDim2.fromOffset(110, 18), Font = Kit.FONT_BOLD, TextSize = 13,
		TextColor3 = rgb("FF9EA2"), TextXAlignment = Enum.TextXAlignment.Left, Text = "", ZIndex = 33}, fRow)
	u.foeBar = hpBar(foe, 1, rgb("FF9A9E"), rgb("EC4248"), rgb("B81E26"), Color3.new(1, 1, 1), 33, 0.45)
	u.foeBar.track.LayoutOrder = 2
	-- rage: rises when the enemy is enraged / damage-boosted
	local rage = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 18), LayoutOrder = 3, ZIndex = 32, Visible = false}, foe)
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(46, 18), Text = "RAGE", Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = rgb("FFB560"),
		TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 33}, rage)
	local rTrack = new("Frame", {BackgroundColor3 = rgb("1A0A06"), Position = UDim2.fromOffset(52, 3), Size = UDim2.new(1, -150, 0, 12), ZIndex = 33, ClipsDescendants = true}, rage)
	Kit.corner(rTrack, "full"); Kit.stroke(rTrack, C.DEEP, 2)
	local rFill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(0, 1), ZIndex = 34, BorderSizePixel = 0}, rTrack)
	Kit.corner(rFill, "full")
	-- moving stripes (CSS repeating-linear-gradient + background-position animation)
	local keys = {}
	-- ColorSequence: max 20 keys and must end at 1
	for i = 0, 8 do
		table.insert(keys, ColorSequenceKeypoint.new(i / 9, rgb("FF9628")))
		table.insert(keys, ColorSequenceKeypoint.new(i / 9 + 0.06, rgb("FF6A1A")))
	end
	table.insert(keys, ColorSequenceKeypoint.new(1, rgb("FF9628")))
	local stripes = new("UIGradient", {Color = ColorSequence.new(keys), Rotation = 25}, rFill)
	TweenService:Create(stripes, TweenInfo.new(0.8, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Offset = Vector2.new(0.1, 0)}):Play()
	local _, rPct = Kit.title(rage, "", 16, rgb("FFB560"), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, 0, 0, -2), size2 = UDim2.fromOffset(90, 20),
		xa = Enum.TextXAlignment.Right, z = 33, stroke = 1.5})
	u.rage, u.rageFill, u.ragePct = rage, rFill, rPct
	local fStat = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 40), LayoutOrder = 4, ZIndex = 32}, foe)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), VerticalAlignment = Enum.VerticalAlignment.Center,
		HorizontalAlignment = Enum.HorizontalAlignment.Right, SortOrder = Enum.SortOrder.LayoutOrder}, fStat)
	new("UIPadding", {PaddingTop = UDim.new(0, 4), PaddingRight = UDim.new(0, 6)}, fStat)
	u.foeStatus = fStat

	-- fighters: ground glows, your live avatar (ViewportFrame), the enemy figure
	local function glow(x, y, w, h, color)
		-- soft radial falloff: stacked ellipses, each faint (CSS radial-gradient)
		for _, s2 in ipairs({1, 0.78, 0.56, 0.36}) do
			local g = new("Frame", {BackgroundColor3 = color, BackgroundTransparency = 0.84, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(x, 0, 0, y),
				Size = UDim2.fromOffset(w * s2, h * s2), ZIndex = 32, BorderSizePixel = 0}, cv)
			Kit.corner(g, "full")
		end
	end
	glow(360 / 1280, 483, 260, 54, rgb("46A0FF"))
	glow(925 / 1280, 483, 330, 62, rgb("E83A40"))
	u.youPos = Vector2.new(W * 369 / 1280, 330)
	u.foePos = Vector2.new(W * 955 / 1280, 300)
	local youHolder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(369 / 1280, 0, 0, 488),
		Size = UDim2.fromOffset(240, 312), ZIndex = 33, Name = "You"}, cv)
	u.youHolder, u.youHome = youHolder, youHolder.Position
	-- the bob lives on an inner frame: tweening the holder (lunge, shake) would cancel it
	local youInner = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 33}, youHolder)
	local vp = new("ViewportFrame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 34, Ambient = Color3.fromRGB(170, 170, 185),
		LightColor = Color3.fromRGB(255, 244, 230), LightDirection = Vector3.new(-0.6, -1, -0.5)}, youInner)
	local okAvatar = pcall(function()
		local char = player.Character
		if not char then error("no character") end
		char.Archivable = true
		local clone = char:Clone()
		for _, x in ipairs(clone:GetDescendants()) do
			if x:IsA("Script") or x:IsA("LocalScript") or x:IsA("Sound") then x:Destroy()
			elseif x:IsA("BasePart") then x.Anchored = true end
		end
		local wm = new("WorldModel", {}, vp)
		clone.Parent = wm
		-- face toward the enemy (screen right) and the camera
		clone:PivotTo(CFrame.Angles(0, math.rad(-143), 0))
		local cf, size = clone:GetBoundingBox()
		local cam = new("Camera", {FieldOfView = 30}, vp)
		local dist = (size.Y / 2) / math.tan(math.rad(15)) * 1.08
		cam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(0, 0, dist), cf.Position)
		vp.CurrentCamera = cam
	end)
	if not okAvatar then
		vp:Destroy()
		local hs = new("ImageLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(160, 160), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.fromScale(0.5, 1), ZIndex = 34}, youInner)
		u.youFallback = hs
	end
	Kit.bob(youInner, 4, 1.2)

	local foeHolder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(955 / 1280, 0, 0, 500),
		Size = UDim2.fromOffset(340, 350), ZIndex = 33, Name = "Foe"}, cv)
	u.foeHolder, u.foeHome = foeHolder, foeHolder.Position
	local foeInner = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 33}, foeHolder)
	u.foeShadow = Kit.image(foeInner, "", UDim2.fromScale(1, 1), {pos = UDim2.fromOffset(0, 8), z = 33, color = Color3.new(0, 0, 0), transparency = 0.45})
	u.foeImg = Kit.image(foeInner, "", UDim2.fromScale(1, 1), {z = 34, name = "Figure"})
	Kit.bob(foeInner, 4, 1.5)

	-- enemy intent bubble (what it does next turn)
	local intentWrap = new("Frame", {BackgroundTransparency = 1, Position = UDim2.new(584 / 1280, 0, 0, 186), Size = UDim2.fromOffset(220, 0),
		AutomaticSize = Enum.AutomaticSize.Y, ZIndex = 36, Visible = false, Name = "Intent"}, cv)
	local intent = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(220, 0),
		AutomaticSize = Enum.AutomaticSize.Y, ZIndex = 36, Name = "Bubble"}, intentWrap)
	Kit.corner(intent, 12); Kit.vgradient(intent, rgb("3A0E14"), rgb("200608")); Kit.stroke(intent, C.RED, 3)
	new("UIPadding", {PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 10)}, intent)
	new("UIListLayout", {Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, intent)
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 13), Text = "NEXT TURN", Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = rgb("FF9EA2"),
		TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1, ZIndex = 37}, intent)
	u.intentName = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 20), Text = "", Font = Kit.FONT_BOLD, TextSize = 16, TextColor3 = C.TEXT,
		TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 2, ZIndex = 37, TextTruncate = Enum.TextTruncate.AtEnd}, intent)
	local chips = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 18), LayoutOrder = 3, ZIndex = 37}, intent)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	u.intentChips = chips
	-- tail pointing at the enemy
	new("Frame", {BackgroundColor3 = C.RED, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, -38, 1, 10), Size = UDim2.fromOffset(14, 14),
		Rotation = 45, ZIndex = 35, BorderSizePixel = 0}, intentWrap)
	u.intent = intentWrap
	TweenService:Create(intentWrap, TweenInfo.new(0.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {Position = intentWrap.Position - UDim2.fromOffset(0, 4)}):Play()

	-- effects layer + last action line
	u.fx = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 40, Name = "FX"}, cv)
	u.action = pill(cv, {AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 506), Size = UDim2.fromOffset(0, 28), z = 36, Visible = false})
	new("UIPadding", {PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14)}, u.action)
	u.actionText = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 24), AutomaticSize = Enum.AutomaticSize.X, RichText = true, Text = "",
		Font = Kit.FONT_SEMI, TextSize = 14, TextColor3 = rgb("DCE4F0"), ZIndex = 37}, u.action)

	-- skill bar
	u.skills = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -28), Size = UDim2.fromOffset(0, 156),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 36, Name = "Skills"}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 12), VerticalAlignment = Enum.VerticalAlignment.Bottom,
		SortOrder = Enum.SortOrder.LayoutOrder}, u.skills)

	-- keys 1-6 pick skills while the fight is up; everything else is swallowed so nav hotkeys don't fire under the overlay
	local NUM = {Enum.KeyCode.One, Enum.KeyCode.Two, Enum.KeyCode.Three, Enum.KeyCode.Four, Enum.KeyCode.Five, Enum.KeyCode.Six}
	refs.CombatKeys = function(key)
		if not (ui == u and overlay.Visible) then return false end
		if key == Enum.KeyCode.Escape then return false end
		for i, k in ipairs(NUM) do if key == k and u.useSkill then u.useSkill(i) end end
		return true
	end
	-- follow the Fight page: hide when the player switches tab
	u.conn = RunService.Heartbeat:Connect(function()
		local fp = refs.Pages and refs.Pages.Fight
		overlay.Visible = fp ~= nil and fp.Visible
	end)

	-- entrance: fighters slide in from the sides
	youHolder.Position = u.youHome - UDim2.fromOffset(120, 0)
	foeHolder.Position = u.foeHome + UDim2.fromOffset(120, 0)
	tween(youHolder, 0.45, {Position = u.youHome}, Enum.EasingStyle.Back)
	tween(foeHolder, 0.45, {Position = u.foeHome}, Enum.EasingStyle.Back)
	return u
end

-- ---------------------------------------------------------------- update

local function refreshStatuses(row, list, isBuffFn)
	for _, ch in ipairs(row:GetChildren()) do if ch:IsA("GuiObject") then ch:Destroy() end end
	for i, m in ipairs(list) do statusChip(row, m.Type, m.Turns, m.Stacks, isBuffFn(m), i) end
end

local function skillCard(u, i, name, sess, onUse)
	local sk = GameHelpers.getSkillData(name)
	if not sk then return end
	local band = BANDS[sk.Tag or "BASIC"] or BANDS.BASIC
	local cd = (sess.Cooldowns and sess.Cooldowns[name]) or 0
	local bonusOn, bonusWhy = false, nil
	if sk.ConditionBonus and sk.ConditionBonus.Any then
		for _, c in ipairs(sk.ConditionBonus.Any) do
			if condMet(c, sess) then bonusOn, bonusWhy = true, COND_TEXT[c] or c break end
		end
	end
	local btn = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundTransparency = 1, Size = UDim2.fromOffset(150, 156), LayoutOrder = i, ZIndex = 37, Name = name}, u.skills)
	local drop = new("Frame", {BackgroundColor3 = C.DEEP, Position = UDim2.fromOffset(0, 6), Size = UDim2.fromOffset(150, 150), ZIndex = 37}, btn)
	Kit.corner(drop, 14)
	local card = new("CanvasGroup", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(150, 150), ZIndex = 38, Name = "Card"}, btn)
	Kit.corner(card, 14)
	local bg = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(1, 1), ZIndex = 38, BorderSizePixel = 0}, card)
	Kit.vgradient(bg, band[3], band[4])
	local stroke = new("UIStroke", {Color = bonusOn and rgb("4A2C04") or C.DEEP, Thickness = 3}, card)
	-- role band
	local b = new("Frame", {BackgroundColor3 = band[2], Size = UDim2.new(1, 0, 0, 24), ZIndex = 39, BorderSizePixel = 0}, card)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(8, 0), Size = UDim2.new(1, -40, 1, 0), Text = band[1], Font = Kit.FONT_BOLD, TextSize = 11,
		TextColor3 = C.INK, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 40}, b)
	local key = new("TextLabel", {BackgroundColor3 = C.INK, BackgroundTransparency = 0.45, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -6, 0.5, 0),
		Size = UDim2.fromOffset(18, 16), Text = tostring(i), Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = Color3.new(1, 1, 1), ZIndex = 40}, b)
	Kit.corner(key, 6)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(10, 32), Size = UDim2.new(1, -20, 0, 20), Text = sk.Name, Font = Kit.FONT_BOLD, TextSize = 17,
		TextColor3 = C.TEXT, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 39}, card)
	local fxText = bonusOn and ("+" .. sk.ConditionBonus.BonusPct .. "% now: " .. bonusWhy) or (sk.EffectText ~= "No extra effect." and sk.EffectText)
		or (sk.Cooldown == 0 and "No cooldown." or "")
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(10, 54), Size = UDim2.new(1, -20, 0, 52), Text = fxText, Font = Kit.FONT_SEMI, TextSize = 13,
		TextColor3 = bonusOn and rgb("FFE7A0") or C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextWrapped = true,
		LineHeight = 1.1, ZIndex = 39}, card)
	-- footer: damage % (or the effect kind) + cooldown / READY
	local dmg = sk.DamagePercent or 0
	local foot = dmg > 0 and (dmg + (bonusOn and sk.ConditionBonus.BonusPct or 0)) .. "%" or ((sk.Effects and sk.Effects[1] and sk.Effects[1].Type or "BUFF"):upper())
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 1, -26), Size = UDim2.fromOffset(80, 18), Text = foot, Font = Kit.FONT_BOLD,
		TextSize = bonusOn and 16 or 14, TextColor3 = dmg > 0 and C.GOLD_T or rgb("9DC4FF"), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 39}, card)
	if bonusOn and cd == 0 then
		local ready = new("TextLabel", {BackgroundColor3 = rgb("4CD67E"), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 1, -26), Size = UDim2.fromOffset(0, 18),
			AutomaticSize = Enum.AutomaticSize.X, Text = "READY", Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = rgb("06240F"), ZIndex = 39}, card)
		Kit.corner(ready, 5)
		new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, ready)
	else
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 1, -26), Size = UDim2.fromOffset(60, 18),
			Text = (sk.Cooldown or 0) > 0 and ("CD " .. sk.Cooldown) or "", Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.SUB,
			TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 39}, card)
	end
	-- glow ring when the payoff is live (CSS glow keyframes)
	if bonusOn and cd == 0 then
		local halo = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(75, 75), Size = UDim2.fromOffset(150, 150), ZIndex = 37}, btn)
		Kit.corner(halo, 16)
		local hs = new("UIStroke", {Color = C.GOLD, Thickness = 3, Transparency = 0.1}, halo)
		TweenService:Create(hs, TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {Thickness = 7, Transparency = 0.6}):Play()
		local sweep = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.72, Position = UDim2.fromOffset(-60, -20), Size = UDim2.fromOffset(40, 200),
			Rotation = 20, ZIndex = 41, BorderSizePixel = 0}, card)
		TweenService:Create(sweep, TweenInfo.new(1.4, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, false, 0.8), {Position = UDim2.fromOffset(200, -20)}):Play()
	end
	-- cooldown: dark cover + ring + turns left
	if cd > 0 then
		local cover = new("Frame", {BackgroundColor3 = rgb("060A14"), BackgroundTransparency = 0.28, Position = UDim2.fromOffset(0, 24), Size = UDim2.new(1, 0, 1, -24), ZIndex = 42}, card)
		local ringF = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(48, 48), ZIndex = 43}, cover)
		Kit.corner(ringF, "full")
		new("UIStroke", {Color = rgb("2C4570"), Thickness = 6}, ringF)
		-- progress arc: the stroke's gradient hides the part still to wait
		local arc = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 44}, ringF)
		Kit.corner(arc, "full")
		local arcStroke = new("UIStroke", {Color = band[2], Thickness = 6}, arc)
		local done = math.clamp(1 - cd / math.max(1, sk.Cooldown or cd), 0.01, 0.98) -- keypoint times must stay ascending
		new("UIGradient", {Rotation = 90, Transparency = NumberSequence.new({NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(done, 0),
			NumberSequenceKeypoint.new(done + 0.01, 1), NumberSequenceKeypoint.new(1, 1)})}, arcStroke)
		Kit.title(cover, tostring(cd), 24, Color3.new(1, 1, 1), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), size2 = UDim2.fromOffset(48, 30),
			xa = Enum.TextXAlignment.Center, z = 45})
	end
	local sc = new("UIScale", {}, btn)
	btn.MouseEnter:Connect(function() if cd == 0 then tween(sc, 0.12, {Scale = 1.05}); stroke.Color = C.GOLD end end)
	btn.MouseLeave:Connect(function() tween(sc, 0.12, {Scale = 1}); stroke.Color = bonusOn and rgb("4A2C04") or C.DEEP end)
	btn.MouseButton1Click:Connect(function() onUse(i) end)
	return {name = name, cd = cd, btn = btn, scale = sc}
end

-- turn the new log lines into "what just happened"
local function readLog(sess, from)
	local r = {crit = false, dodged = false, heal = 0}
	local log = sess.Log or {}
	for i = from + 1, #log do
		local e = log[i]
		local line = type(e) == "table" and (e.Text or "") or tostring(e)
		local you = line:match("^%s*You:%s*(.-)%s*[→%[]")
		if you and you ~= "" then r.skill = you end
		local dmg = line:match("^%s*You:.-→%s*(%d+)")
		if dmg then r.dmg = tonumber(dmg) end
		if line:find("CRIT") then r.crit = true end
		if line:find("DODGE!") then r.dodged = true end
		local heal = line:match("You heal%s*(%d+)")
		if heal then r.heal += tonumber(heal) end
		if not line:find("^%s*You") then
			local mv = line:match("%[(.-)%]")
			if mv then r.enemyMove = mv:gsub(" x%d+$", "") end
		end
	end
	return r, #log
end

local function update(u, d)
	local sess, refs, ctx = d.sess, u.refs, u.ctx
	local stage = d.stageData or {}
	local enemyName = d.eName or stage.Name or "Enemy"
	u.isDungeon = d.isDungeon == true
	u.where.Text = u.isDungeon and ("DUNGEON · %s · FLOOR %d"):format((d.dungeonName or "DUNGEON"):upper(), d.floor or 1)
		or ("ARC %d · %s"):format(d.arcIdx or 1, (d.arcName or ""):upper())
	u.fleeLabel.Text = u.isDungeon and "RETREAT" or "FLEE"
	u.autoBtn.Visible = u.isDungeon
	u.autoLabel.Text = d.autoFight and "AUTO ON" or "AUTO"
	u.autoLabel.TextColor3 = d.autoFight and C.GREEN_T or C.TEXT
	u.bossTag.Visible = d.isBoss == true
	u.turn.Text = "TURN " .. ((sess.Round or 0) + 1)

	-- who acts first: Speed decides every round
	local pSpd = sess.PlayerStats and sess.PlayerStats.Speed or 0
	local eSpd = sess.EnemySpeed or (sess.EnemyData and sess.EnemyData.Speed) or 0
	local youFirst = pSpd >= eSpd
	local foeImage = (not d.isDungeon and d.isBoss and Assets.Boss[d.arcName]) or gruntImage(enemyName)
	u.applyOrder = function()
		u.firstFace.Image = youFirst and (u.headshot or "") or foeImage
		u.secondFace.Image = youFirst and foeImage or (u.headshot or "")
		u.firstFace:FindFirstChildOfClass("UIStroke").Color = youFirst and rgb("46A0FF") or C.RED
		u.secondFace:FindFirstChildOfClass("UIStroke").Color = youFirst and C.RED or rgb("46A0FF")
	end
	u.applyOrder()
	u.orderText.Text = (youFirst and "You act first" or "Enemy acts first") .. " · SPD " .. commas(pSpd) .. " vs " .. commas(eSpd)
	if u.youFallback and u.headshot then u.youFallback.Image = u.headshot end

	-- player
	local build = ctx.State.Build and ctx.State.Build.Active or {}
	local parts = {}
	if build.Fruit and build.Fruit ~= "None" then table.insert(parts, build.Fruit) end
	if build.Style and build.Style ~= "None" then table.insert(parts, build.Style) end
	u.youSub.Text = table.concat(parts, " · ")
	local pBuffs = merged(sess.PlayerBuffs)
	for _, m in ipairs(merged(sess.PlayerDebuffs)) do m.debuff = true; table.insert(pBuffs, m) end
	refreshStatuses(u.youStatus, pBuffs, function(m) return not m.debuff end)
	local dotTotal, dotWord = 0, nil
	for _, m in ipairs(pBuffs) do if m.debuff and m.Dot > 0 then dotTotal += m.Dot; dotWord = dotWord or DOT_WORD[m.Type] end end
	if dotTotal > 0 then
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = (dotWord or "Hurt") .. ": losing " .. commas(dotTotal) .. " HP a turn",
			Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = C.RED_T, LayoutOrder = 99, ZIndex = 33}, u.youStatus)
	end

	-- enemy
	u.foeName.Text = enemyName:upper()
	u.foeName.TextColor3 = d.isBoss and rgb("FF5A60") or C.TEXT
	local phases = sess.PhasesData
	if phases and #phases > 0 then
		local hit = 0
		for _ in pairs(sess.PhasesTriggered or {}) do hit += 1 end
		u.phase.Text = ("Phase %d of %d"):format(hit + 1, #phases + 1)
		u.foeNameHolder.Size, u.foeNameHolder.Position = UDim2.new(1, -116, 1, 0), UDim2.fromOffset(116, 0)
		if not u.phaseMarks then
			u.phaseMarks = true
			for _, ph in ipairs(phases) do
				if ph.HPThreshold then
					new("Frame", {BackgroundColor3 = C.DEEP, Position = UDim2.new(ph.HPThreshold, -1, 0, -3), Size = UDim2.new(0, 3, 1, 6), ZIndex = 37, BorderSizePixel = 0}, u.foeBar.track)
				end
			end
		end
	else
		u.phase.Text = ""
	end
	local boost = (sess.EnemyDamageBoost or 1) - 1
	u.rage.Visible = boost > 0.005 or sess.EnemyEnraged == true
	if u.rage.Visible then
		u.rageFill.Size = UDim2.fromScale(math.clamp(boost / 0.5, 0.08, 1), 1)
		u.ragePct.Text = "+" .. math.floor(boost * 100 + 0.5) .. "% DMG"
	end
	refreshStatuses(u.foeStatus, merged(sess.EnemyDebuffs), function() return false end)
	u.foeImg.Image, u.foeShadow.Image = foeImage, foeImage

	-- intent: the next move from the enemy's pattern
	local moveName = sess.NextEnemyMove
	u.intent.Visible = moveName ~= nil and sess.Status == "Ongoing"
	if moveName then
		u.intentName.Text = moveName
		local entry
		local function scan(p) for _, m in ipairs(p or {}) do if m.Name == moveName then entry = m end end end
		scan(sess.EnemyData and sess.EnemyData.Pattern)
		for _, ph in ipairs(phases or {}) do scan(ph.Pattern) end
		for _, ch in ipairs(u.intentChips:GetChildren()) do if ch:IsA("GuiObject") then ch:Destroy() end end
		local function ichip(text, bg, color, border)
			local c = new("TextLabel", {BackgroundColor3 = bg, Size = UDim2.fromOffset(0, 16), AutomaticSize = Enum.AutomaticSize.X, Text = text, Font = Kit.FONT_BOLD,
				TextSize = 11, TextColor3 = color, ZIndex = 38}, u.intentChips)
			Kit.corner(c, 5)
			if border then new("UIStroke", {Color = border, Thickness = 1}, c) end
			new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, c)
		end
		if entry then
			if entry.Type == "Heavy" then ichip("HEAVY", rgb("5A1A20"), Color3.new(1, 1, 1), C.RED) end
			if (entry.DamageMult or 1) ~= 1 then ichip("x" .. entry.DamageMult .. " DMG", C.GOLD, C.INK) end
			if entry.MultiHit then ichip(entry.MultiHit .. " HITS", rgb("2A3F64"), C.TEXT) end
			if entry.Effect and entry.Effect.Type then
				ichip((entry.Effect.Type:gsub("^Player", "")):upper(), rgb("7ADB6A"), C.INK)
			end
		end
		local nChips = 0
		for _, ch in ipairs(u.intentChips:GetChildren()) do if ch:IsA("GuiObject") then nChips += 1 end end
		u.intentChips.Visible = nChips > 0
	end

	-- skills (rebuilt each update: cooldowns and payoff conditions change every turn)
	for _, ch in ipairs(u.skills:GetChildren()) do if ch:IsA("GuiObject") then ch:Destroy() end end
	local cards = {}
	local turnType = u.isDungeon and "DungeonTakeTurn" or "TakeTurn"
	local function useSkill(i)
		local c = cards[i]
		if not c or c.cd > 0 or sess.Status ~= "Ongoing" or ctx.getCombatAnimating() then return end
		ctx.setCombatAnimating(true)
		local lock = {}
		u.lock = lock
		task.delay(3, function() if u.lock == lock then ctx.setCombatAnimating(false) end end)
		u.lastSkill = GameHelpers.getSkillData(c.name)
		tween(c.scale, 0.08, {Scale = 0.93})
		refs.FireAction({Type = turnType, SkillName = c.name})
	end
	u.useSkill = useSkill
	local anyReady = false
	for i, name in ipairs(sess.SkillNames or {}) do
		local c = skillCard(u, i, name, sess, useSkill)
		if c then cards[i] = c; if c.cd == 0 then anyReady = true end end
	end
	if not anyReady and #cards > 0 then
		local skip, sface = Kit.button(u.skills, "dark", UDim2.fromOffset(150, 60), {radius = 12, z = 38})
		skip.LayoutOrder = 99
		Kit.title(sface, "SKIP TURN", 20, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = 42})
		skip.MouseButton1Click:Connect(function() refs.FireAction({Type = turnType, SkillName = "__skip__"}) end)
	end

	-- the round that just resolved: animate it once, then settle the bars
	local round = sess.Round or 0
	local info, logLen = readLog(sess, u.logLen or 0)
	u.logLen = logLen
	local eHP, pHP = math.max(0, sess.EnemyHP or 0), math.max(0, sess.PlayerHP or 0)
	if u.round ~= nil and round > u.round then
		local dealt = math.max(0, (u.eHP or eHP) - eHP)
		local taken = math.max(0, (u.pHP or pHP) - pHP)
		local kind = CombatFX.kindFor(u.lastSkill)
		local k = CombatFX.KINDS[kind]
		ctx.setCombatAnimating(true)
		-- you attack
		if dealt > 0 or info.skill then
			if kind == "punch" or kind == "slash" then
				tween(u.youHolder, 0.18, {Position = u.youHome + UDim2.fromOffset(70, 0)}, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
				task.delay(0.24, function() tween(u.youHolder, 0.3, {Position = u.youHome}) end)
			end
			local tHit = CombatFX.hit(u.fx, kind, u.youPos + Vector2.new(60, -40), u.foePos, 41)
			task.delay(tHit, function()
				if not u.overlay.Parent then return end
				u.foeBar.set(eHP, sess.EnemyMaxHP or 1, true)
				if dealt > 0 then
					CombatFX.flash(u.foeImg, Color3.fromRGB(255, 120, 120))
					CombatFX.shake(u.foeHolder, (kind == "punch" or kind == "bolt" or info.crit) and 10 or 6, 0.35)
					local tag = info.crit and "CRIT!" or k.tag
					CombatFX.number(u.fx, u.foePos + Vector2.new(-20, -90), commas(dealt), Color3.new(1, 1, 1), tag, info.crit and rgb("FFE07A") or k.c, 45, true)
				end
			end)
		else
			u.foeBar.set(eHP, sess.EnemyMaxHP or 1, true)
		end
		-- enemy answers
		task.delay(0.65, function()
			if not u.overlay.Parent then return end
			if taken > 0 or info.dodged then
				tween(u.foeHolder, 0.16, {Position = u.foeHome - UDim2.fromOffset(60, 0)})
				task.delay(0.22, function() tween(u.foeHolder, 0.3, {Position = u.foeHome}) end)
				local tHit = CombatFX.hit(u.fx, "enemy", u.foePos - Vector2.new(60, 0), u.youPos, 41)
				task.delay(tHit, function()
					if not u.overlay.Parent then return end
					u.youBar.set(pHP, sess.PlayerMaxHP or 1, true)
					if info.dodged and taken == 0 then
						CombatFX.number(u.fx, u.youPos + Vector2.new(0, -110), "DODGE!", rgb("7FE3EA"), nil, nil, 45, false)
					elseif taken > 0 then
						CombatFX.shake(u.youHolder, 8, 0.3)
						CombatFX.number(u.fx, u.youPos + Vector2.new(0, -110), commas(taken), C.RED_T, nil, nil, 45, false)
						if taken >= (sess.PlayerMaxHP or 1) * 0.15 and refs.ShakeRoot then CombatFX.shake(refs.ShakeRoot, 6, 0.3) end
					end
				end)
			else
				u.youBar.set(pHP, sess.PlayerMaxHP or 1, true)
			end
			if info.heal > 0 then
				task.delay(0.4, function() CombatFX.number(u.fx, u.youPos + Vector2.new(-60, -60), "+" .. commas(info.heal), C.GREEN_T, nil, nil, 45, false) end)
			end
			task.delay(0.7, function() if u.overlay.Parent then ctx.setCombatAnimating(false) end end)
		end)
		-- last action line
		local bits = {}
		if info.skill then
			table.insert(bits, "<b>" .. info.skill .. "</b>" .. (dealt > 0 and (' hit for <font color="#FFE07A"><b>' .. commas(dealt) .. "</b></font>") or ""))
		end
		if info.crit then table.insert(bits, "CRIT") end
		if info.enemyMove then
			table.insert(bits, "<b>" .. info.enemyMove .. "</b>" .. (taken > 0 and (' hit you for <font color="#FF8A8E"><b>' .. commas(taken) .. "</b></font>") or " missed"))
		end
		u.actionText.Text = table.concat(bits, "  ·  ")
		u.action.Visible = #bits > 0
	elseif u.round == nil or round < u.round then
		-- first frame of a fight
		u.foeBar.set(eHP, sess.EnemyMaxHP or 1, false)
		u.youBar.set(pHP, sess.PlayerMaxHP or 1, false)
	end
	u.round, u.eHP, u.pHP = round, eHP, pHP

	-- dungeon auto-fight: once per turn, after the hit animations, the strongest ready skill (or a skip when all are cooling down)
	if d.autoFight and sess.Status == "Ongoing" and u.autoRound ~= round then
		u.autoRound = round
		task.delay(round > 0 and 1.5 or 0.6, function()
			if ui ~= u or u.round ~= round or not u.overlay.Parent then return end
			local best, bestPct
			for i, c in ipairs(cards) do
				local sk = GameHelpers.getSkillData(c.name)
				if c.cd == 0 and sk and (not best or (sk.DamagePercent or 0) > bestPct) then best, bestPct = i, sk.DamagePercent or 0 end
			end
			ctx.setCombatAnimating(false)
			if best then useSkill(best) elseif #cards > 0 then refs.FireAction({Type = turnType, SkillName = "__skip__"}) end
		end)
	end
end

-- ---------------------------------------------------------------- api

-- d = {sess, stageData, arcName, arcIdx, isBoss, eName, isDungeon, dungeonName, floor, autoFight}
function CombatView.render(ctx, d)
	-- a new fight (round went back to 0, or a different stage) starts a fresh screen
	local key = d.isDungeon and ("dungeon|" .. tostring(d.dungeonName) .. "|" .. tostring(d.floor)) or ((d.arcName or "") .. "|" .. tostring(d.stageId))
	if ui and (not ui.overlay.Parent or ui.key ~= key or (d.sess.Round or 0) < (ui.round or 0)) then
		CombatView.close(true)
	end
	if not ui then
		ui = build(ctx, d)
		ui.key = key
	end
	update(ui, d)
	return ui.overlay
end

-- instant: drop it now; otherwise fade out (the victory/defeat card takes over)
function CombatView.close(instant)
	local u = ui
	if not u then return end
	ui = nil
	if u.conn then u.conn:Disconnect() end
	if u.refs.CombatKeys then u.refs.CombatKeys = nil end
	if instant then u.overlay:Destroy() return end
	local cg = Instance.new("CanvasGroup")
	cg.BackgroundTransparency = 1
	cg.Size = UDim2.fromScale(1, 1)
	cg.ZIndex = u.overlay.ZIndex
	cg.Parent = u.overlay.Parent
	u.overlay.Parent = cg
	TweenService:Create(cg, TweenInfo.new(0.35), {GroupTransparency = 1}):Play()
	task.delay(0.4, function() cg:Destroy() end)
end

function CombatView.isOpen() return ui ~= nil end

return CombatView
