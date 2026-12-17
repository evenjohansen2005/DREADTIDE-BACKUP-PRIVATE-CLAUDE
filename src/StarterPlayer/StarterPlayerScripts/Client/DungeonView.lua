-- DungeonView.lua: the Dungeon page lobby (redesign board Dungeon.dc.html): dungeon list, depth track, next floor card.
-- Floor fights run on the shared fight screen (PageFight + CombatView); this page enters, continues, toggles auto and retreats.
-- Every number mirrors ActionDungeon on the server (enemy and arc scaling, milestones, rewards, drop chance, rarity shift).

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt

local DungeonView = {}

local RARITIES = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"}
local RARITY = {Common = rgb("B4BCC8"), Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"), Legendary = rgb("FFC040"),
	Mythical = rgb("FF5C82")}
local EMBER, EMBER_T, ORANGE_T = rgb("FF6A3A"), rgb("FF8A6A"), rgb("FFB060")
local CARD_TOP, CARD_BOTTOM = rgb("281820"), rgb("140C12")
-- same table as ActionDungeon.ARC_SCALING (key = story arc number of the dungeon's arc)
local ARC_SCALING = {
	[1] = {hp = 0.20, dmg = 0.40}, [2] = {hp = 0.22, dmg = 0.30}, [3] = {hp = 0.30, dmg = 0.30}, [4] = {hp = 0.35, dmg = 0.30},
	[5] = {hp = 0.40, dmg = 0.30}, [6] = {hp = 0.40, dmg = 0.30}, [7] = {hp = 0.45, dmg = 0.35}, [8] = {hp = 0.45, dmg = 0.35},
	[9] = {hp = 0.50, dmg = 0.40}, [10] = {hp = 0.55, dmg = 0.45}, [11] = {hp = 0.55, dmg = 0.45}, [13] = {hp = 0.60, dmg = 0.50},
	[14] = {hp = 0.60, dmg = 0.50}, [15] = {hp = 0.65, dmg = 0.55}, [16] = {hp = 0.65, dmg = 0.55}, [17] = {hp = 0.70, dmg = 0.60},
	[18] = {hp = 0.70, dmg = 0.60},
}
local TRACK_TOP, TRACK_BOTTOM = 110, 428 -- depth track: floor 0 at the bottom, floor 100 at the top
local lastEnter = 0

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, RichText = opts.rich or false, AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 8,
		TextTruncate = opts.wrap and Enum.TextTruncate.None or Enum.TextTruncate.AtEnd, LayoutOrder = opts.order or 0}, parent)
end

local function commas(n)
	n = math.floor(n)
	if n >= 1e6 then return fmt(n) end
	local s = tostring(n)
	return (s:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", ""))
end

local function pct(f)
	local s = string.format("%.2f", f * 100):gsub("0+$", ""):gsub("%.$", "")
	return s .. "%"
end

-- ActionDungeon getMilestone
local function milestoneAt(f)
	for _, m in ipairs(PrototypeData.DungeonMilestones or {}) do
		if m.Floor == f then return m end
	end
	if f > 100 and f % 25 == 0 then return {Floor = f, HPMult = 3.0, DMGMult = 2.0, Label = "Mini-Boss", BeliMult = 3} end
	return nil
end

local function nextMilestone(f)
	for _, m in ipairs(PrototypeData.DungeonMilestones or {}) do
		if m.Floor > f then return m end
	end
	return milestoneAt(math.max(125, (math.floor(f / 25) + 1) * 25))
end

local function milestoneText(m)
	local kind = m.Label:sub(1, 1) .. m.Label:sub(2):lower()
	return kind .. " · x" .. m.BeliMult .. " Beli" .. (m.MinRarity and (" · " .. m.MinRarity .. "+") or "")
end

-- ActionDungeon.InitDungeonFight stats for floor f
local function enemyAt(d, arcIdx, f)
	local hp = math.floor((d.BaseHP or 200) * 0.75 * (1 + 0.12 * f))
	local dmg = math.floor((d.BaseDMG or 20) * 1.8 * (1 + 0.18 * f))
	local sc = arcIdx and ARC_SCALING[arcIdx]
	if sc then hp, dmg = math.floor(hp * sc.hp), math.floor(dmg * sc.dmg) end
	local m = milestoneAt(f)
	if m then hp, dmg = math.floor(hp * m.HPMult), math.floor(dmg * m.DMGMult) end
	local def = math.min(math.floor(f * 0.4), 55)
	return hp, dmg, math.min(GameConstants.DEFENSE_CAP, def / (def + 100)), m
end

-- ActionDungeon rollDungeonDrop weights after the depth shift (the rolled rarity; a pool without that rarity falls back lower)
local function rarityOdds(dIdx, f)
	local w = {}
	for k, v in pairs((PrototypeData.DungeonRarityWeights or {})[dIdx] or {}) do w[k] = v end
	local s = math.min(math.floor(f / 10), 10)
	w.Common = math.max((w.Common or 0) - s * 2, 0)
	w.Uncommon = math.max((w.Uncommon or 0) - s * 2, 0)
	w.Epic = (w.Epic or 0) + s * 2
	w.Legendary = (w.Legendary or 0) + s
	w.Mythical = (w.Mythical or 0) + s
	local total = 0
	for _, v in pairs(w) do total += v end
	return w, total
end

local function chipLabel(parent, text, color, bg, border, order)
	local l = txt(parent, text, UDim2.new(), UDim2.fromOffset(0, 22), 12, color, {order = order, z = 8})
	l.AutomaticSize = Enum.AutomaticSize.X
	l.TextTruncate = Enum.TextTruncate.None
	l.BackgroundColor3 = bg; l.BackgroundTransparency = 0
	Kit.corner(l, 6)
	if border then Kit.stroke(l, border, 2) end
	new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, l)
	return l
end

local function buildList(ctx, cv, list, sel, info, opts)
	local _live, run = ctx._live, info.run
	Kit.title(cv, "DUNGEONS", 38, EMBER_T, {size2 = UDim2.fromOffset(250, 42), pos = UDim2.fromOffset(32, 14), z = 6})
	txt(cv, "Endless floors. Keep every drop.", UDim2.fromOffset(32, 58), UDim2.fromOffset(250, 18), 13, C.SOFT, {font = Kit.FONT_SEMI, z = 6})
	local col = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(32, 86), Size = UDim2.fromOffset(250, 480), ZIndex = 5}, cv)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, col)
	for i, d in ipairs(list) do
		local soon = not info.arcIdx[d.Arc]
		local open = not soon and info.unlocked(d)
		local on = i == sel
		local row = new("TextButton", {AutoButtonColor = false, Text = "", BackgroundColor3 = on and EMBER or rgb("0A060A"), BackgroundTransparency = on and 0.84 or 0.4,
			Size = UDim2.new(1, 0, 0, 52), LayoutOrder = i, ZIndex = 6}, col)
		Kit.corner(row, 10)
		Kit.stroke(row, on and EMBER or (open and rgb("6A2A1A") or rgb("2A1A22")), 2)
		local badge = new("TextLabel", {BackgroundColor3 = open and EMBER or rgb("1A0A0E"), Position = UDim2.new(0, 10, 0.5, -16), Size = UDim2.fromOffset(32, 32),
			Text = "D" .. i, Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = open and rgb("1A0606") or rgb("8A6A70"), ZIndex = 7}, row)
		Kit.corner(badge, 8)
		local best = info.deepest[d.Id] or 0
		local sub
		if run and run.DungeonId == d.Id then sub = "In a run · floor " .. (run.Floor or 0)
		elseif soon then sub = "Coming with the " .. d.Arc .. " arc"
		elseif not open then sub = "Beat " .. (d.UnlockBoss or "the arc boss")
		elseif best > 0 then sub = "Best: floor " .. best
		else sub = "Not entered yet" end
		local name = txt(row, d.Name, UDim2.fromOffset(52, 8), UDim2.new(1, -60, 0, 18), 14, C.TEXT, {z = 7})
		local subL = txt(row, sub, UDim2.fromOffset(52, 27), UDim2.new(1, -60, 0, 16), 12, C.SUB, {z = 7})
		if not open then
			-- board: locked rows at 80% opacity, "coming soon" at 50%
			local fadeBy = soon and 0.5 or 0.2
			name.TextTransparency, subL.TextTransparency, badge.TextTransparency = fadeBy, fadeBy, fadeBy
			badge.BackgroundTransparency = fadeBy
		end
		-- the run's dungeon stays selected until the run ends
		if not soon and not run then
			row.MouseButton1Click:Connect(function()
				if _live._selectedDungeon == d.Id then return end
				SFX.play("Click")
				_live._selectedDungeon = d.Id
				if opts.refresh then opts.refresh() end
			end)
		end
	end
end

local function buildDepth(ctx, cv, d, sel, info)
	local State, refs, run = ctx.State, ctx.refs, info.run
	local open = info.unlocked(d)
	local best = info.deepest[d.Id] or 0
	local sec = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(310, 20), Size = UDim2.fromOffset(560, 548), ZIndex = 5}, cv)
	txt(sec, ("D%d · UNLOCKED BY %s"):format(sel, (d.UnlockBoss or "the arc boss"):upper()), UDim2.new(), UDim2.fromOffset(560, 16), 12, rgb("FF9E8A"), {z = 6})
	Kit.title(sec, d.Name:upper(), 40, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(560, 44), pos = UDim2.fromOffset(0, 18), z = 6})

	-- depth track, filled to your best floor
	local function yOf(f) return TRACK_BOTTOM - math.min(f, 100) / 100 * (TRACK_BOTTOM - TRACK_TOP) end
	local track = new("Frame", {BackgroundColor3 = rgb("1A0A0E"), Position = UDim2.fromOffset(60, TRACK_TOP), Size = UDim2.fromOffset(10, TRACK_BOTTOM - TRACK_TOP), ZIndex = 6}, sec)
	Kit.corner(track, "full"); Kit.stroke(track, C.DEEP, 2)
	if best > 0 then
		local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), AnchorPoint = Vector2.new(0, 1), Position = UDim2.fromScale(0, 1),
			Size = UDim2.fromScale(1, math.min(best, 100) / 100), BorderSizePixel = 0, ZIndex = 7}, track)
		Kit.corner(fill, "full"); Kit.vgradient(fill, ORANGE_T, EMBER)
	end
	local nextM = nextMilestone(best)
	for _, m in ipairs(PrototypeData.DungeonMilestones or {}) do
		local done = best >= m.Floor
		local isNext = nextM and nextM.Floor == m.Floor
		local row = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(54, yOf(m.Floor) - 11), Size = UDim2.fromOffset(290, 22), ZIndex = 8}, sec)
		local dot = new("Frame", {BackgroundColor3 = done and C.GREEN or (isNext and ORANGE_T or rgb("3A2A30")), Size = UDim2.fromOffset(22, 22), ZIndex = 8}, row)
		Kit.corner(dot, "full"); Kit.stroke(dot, C.DEEP, 3)
		Kit.title(row, "F" .. m.Floor, 20, done and C.GREEN_T or (isNext and ORANGE_T or C.SOFT), {size2 = UDim2.fromOffset(52, 22), pos = UDim2.fromOffset(32, 0), z = 8})
		txt(row, milestoneText(m), UDim2.fromOffset(92, 0), UDim2.fromOffset(190, 22), 13, C.SOFT, {font = Kit.FONT_SEMI, z = 8})
	end
	-- where you are now, left of the track
	if run and (run.Floor or 0) > 0 then
		local now = chipLabel(sec, "F" .. run.Floor, C.INK, Color3.new(1, 1, 1), C.DEEP)
		now.AnchorPoint = Vector2.new(1, 0.5)
		now.Position = UDim2.fromOffset(50, yOf(run.Floor))
	end
	local tags = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(54, TRACK_BOTTOM + 12), Size = UDim2.fromOffset(500, 22), ZIndex = 8}, sec)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, tags)
	chipLabel(tags, best > 0 and ("YOUR BEST · FLOOR " .. best) or "NO RECORD YET", C.INK, ORANGE_T, nil, 1)
	if run then chipLabel(tags, "THIS RUN · FLOOR " .. (run.Floor or 0), C.INK, Color3.new(1, 1, 1), nil, 2) end

	if run then
		-- what this run has earned so far
		local _, rp = Kit.card(sec, UDim2.fromOffset(220, 318), {pos = UDim2.fromOffset(340, TRACK_TOP), z = 6, radius = 14, top = CARD_TOP, bottom = CARD_BOTTOM})
		txt(rp, "THIS RUN", UDim2.fromOffset(12, 10), UDim2.fromOffset(196, 16), 12, C.SUB, {z = 9})
		local function kv(y, k, v, vc)
			txt(rp, k, UDim2.fromOffset(12, y), UDim2.fromOffset(100, 20), 14, C.SOFT, {z = 9})
			txt(rp, v, UDim2.new(1, -112, 0, y), UDim2.fromOffset(100, 20), 14, vc or C.TEXT, {xa = Enum.TextXAlignment.Right, z = 9})
		end
		kv(30, "Floors cleared", tostring(run.Floor or 0))
		kv(52, "Beli", "+" .. fmt(run.AccumulatedBeli or 0), C.GOLD_T)
		kv(74, "Bounty", "+" .. fmt(run.AccumulatedBounty or 0), ORANGE_T)
		local drops = run.AccumulatedDrops or {}
		txt(rp, "GEAR FOUND · " .. #drops, UDim2.fromOffset(12, 102), UDim2.fromOffset(196, 16), 12, C.SUB, {z = 9})
		local box = new("ScrollingFrame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 120), Size = UDim2.new(1, -24, 0, 104), CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 3, ScrollBarImageColor3 = rgb("6A2A1A"), BorderSizePixel = 0, ZIndex = 9}, rp)
		new("UIListLayout", {Padding = UDim.new(0, 2), SortOrder = Enum.SortOrder.LayoutOrder}, box)
		if #drops == 0 then
			txt(box, "Nothing yet. Push deeper.", UDim2.new(), UDim2.new(1, 0, 0, 18), 13, C.SUB, {font = Kit.FONT_SEMI, z = 9})
		end
		for i, name in ipairs(drops) do
			local item
			for _, it in ipairs(PrototypeData.Equipment or {}) do if it.Name == name then item = it break end end
			txt(box, name, UDim2.new(), UDim2.new(1, -6, 0, 18), 13, item and RARITY[item.Rarity] or C.TEXT, {order = i, z = 9})
		end
		local rr = {}
		for _, cat in ipairs({"Bloodline", "Fruit", "Style", "Weapon"}) do
			local n = (run.AccumulatedRerolls or {})[cat] or 0
			if n > 0 then table.insert(rr, "+" .. n .. " " .. cat) end
		end
		txt(rp, "REROLLS", UDim2.fromOffset(12, 230), UDim2.fromOffset(196, 16), 12, C.SUB, {z = 9})
		txt(rp, #rr > 0 and table.concat(rr, "  ") or "None yet", UDim2.fromOffset(12, 246), UDim2.new(1, -24, 0, 18), 13, #rr > 0 and rgb("D2A8FF") or C.SUB, {z = 9})
		txt(rp, "Beli and Bounty are banked every floor. Gear and rerolls join you when the run ends.", UDim2.fromOffset(12, 268), UDim2.new(1, -24, 0, 42), 12,
			rgb("8A98B0"), {wrap = true, font = Kit.FONT_SEMI, ya = Enum.TextYAlignment.Top, z = 9})
	else
		local rays = Kit.image(sec, Assets.Fx.Rays, UDim2.fromOffset(230, 230), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromOffset(470, 180), z = 6,
			color = rgb("FF7828"), transparency = open and 0.35 or 0.75})
		TweenService:Create(rays, TweenInfo.new(24, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Rotation = 360}):Play()
		local key = Kit.image(sec, Assets.Icon.Key, UDim2.fromOffset(120, 120), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromOffset(470, 180), z = 7,
			color = open and Color3.new(1, 1, 1) or Color3.fromRGB(70, 60, 64)})
		key.Rotation = 18
		if open then
			Kit.bob(key, 6, 1.6)
			TweenService:Create(rays, TweenInfo.new(1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {ImageTransparency = 0.6}):Play()
		end
	end

	-- actions
	local row = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 470), Size = UDim2.fromOffset(560, 64), ZIndex = 6}, sec)
	local white = Color3.new(1, 1, 1)
	local function bigButton(style, word, sub, ink, subColor, onClick)
		local b, f = Kit.button(row, style, UDim2.fromOffset(240, 64), {z = 7})
		local hold = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10}, f)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder}, hold)
		local t = Kit.title(hold, word, 28, white, {size2 = UDim2.fromOffset(0, 34), auto = Enum.AutomaticSize.X, z = 10, strokeColor = ink, stroke = 1.5, shadow = 3})
		t.LayoutOrder = 1
		if sub then
			local s = txt(hold, sub, UDim2.new(), UDim2.fromOffset(0, 34), 13, subColor, {order = 2, z = 10})
			s.AutomaticSize = Enum.AutomaticSize.X
			s.TextTruncate = Enum.TextTruncate.None
		end
		b.MouseButton1Click:Connect(onClick)
		return b
	end
	if not run then
		if open then
			bigButton("red", "ENTER", "from floor 1", rgb("3E0609"), rgb("FFE0E0"), function()
				local now = os.clock()
				if now - lastEnter < 0.5 then return end
				lastEnter = now
				SFX.play("Click")
				if refs.FireAction then refs.FireAction({Type = "InitDungeon", DungeonId = d.Id}) end
			end)
		else
			local lk = txt(row, "LOCKED", UDim2.new(), UDim2.fromOffset(240, 64), 22, rgb("8A6A70"), {xa = Enum.TextXAlignment.Center, font = Kit.FONT_TITLE, z = 7})
			lk.BackgroundColor3 = rgb("1A0A0E"); lk.BackgroundTransparency = 0
			Kit.corner(lk, 12); Kit.stroke(lk, rgb("060B16"), 3)
		end
		local notes = open and "Full heal every floor\nKeep all loot if you fall" or ("Beat " .. (d.UnlockBoss or "the boss") .. "\nin " .. d.Arc .. " to open it")
		txt(row, notes, UDim2.fromOffset(254, 0), UDim2.fromOffset(300, 64), 12, rgb("DCE4F0"), {wrap = true, z = 7})
		return
	end

	local inOtherFight = State.Combat and State.Combat.Active and not State.Combat.IsDungeon
	if inOtherFight then
		-- the server ignores InitDungeonFight while another fight is open, so send the player to finish it
		bigButton("gold", "FINISH", "your fight", rgb("4A2C04"), rgb("4A2C04"), function()
			SFX.play("Click")
			if refs.NavNavigate then refs.NavNavigate("Fight") end
		end)
	else
		bigButton("red", "FIGHT", "floor " .. ((run.Floor or 0) + 1), rgb("3E0609"), rgb("FFE0E0"), function()
			SFX.play("Click")
			if refs.FireAction then refs.FireAction({Type = "InitDungeonFight"}) end
		end)
	end
	local auto = run.AutoFight == true
	local ab, af = Kit.button(row, auto and "green" or "dark", UDim2.fromOffset(150, 48), {radius = 10, depth = 4, pos = UDim2.fromOffset(252, 8), z = 7})
	txt(af, auto and "AUTO-FIGHT ON" or "AUTO-FIGHT OFF", UDim2.new(), UDim2.fromScale(1, 1), 14, auto and rgb("06240F") or C.SOFT, {xa = Enum.TextXAlignment.Center, z = 10})
	ab.MouseButton1Click:Connect(function()
		SFX.play("Click")
		if refs.FireAction then refs.FireAction({Type = "ToggleAutoFight"}) end
	end)
	local rb, rf = Kit.button(row, "dark", UDim2.fromOffset(120, 48), {radius = 10, depth = 4, pos = UDim2.fromOffset(414, 8), z = 7})
	txt(rf, "RETREAT", UDim2.new(), UDim2.fromScale(1, 1), 14, C.RED_T, {xa = Enum.TextXAlignment.Center, z = 10})
	rb.MouseButton1Click:Connect(function()
		SFX.play("Click")
		local fire = function() if refs.FireAction then refs.FireAction({Type = "RetreatDungeon"}) end end
		if refs.ShowModal then refs.ShowModal("Retreat?", "You keep all accumulated loot and Beli.", "Retreat", fire) else fire() end
	end)
end

local function buildFloorCard(ctx, cv, d, sel, info)
	local State, refs, run = ctx.State, ctx.refs, info.run
	local nf = ((run and run.Floor) or 0) + 1
	local hp, dmg, dr, m = enemyAt(d, info.arcIdx[d.Arc], nf)
	local _, rc = Kit.card(cv, UDim2.fromOffset(360, 548), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -32, 0, 20), z = 4, radius = 16,
		top = CARD_TOP, bottom = CARD_BOTTOM, transparency = 0.06})
	local y = 14
	local function cap(text, gap)
		y += gap or 0
		txt(rc, text, UDim2.fromOffset(16, y), UDim2.new(1, -32, 0, 16), 12, C.SUB, {z = 8})
		y += 18
	end
	local function kv(k, v, vc)
		txt(rc, k, UDim2.fromOffset(16, y + 6), UDim2.new(0.5, -16, 0, 17), 14, C.SOFT, {z = 8})
		txt(rc, v, UDim2.new(0.5, 0, 0, y + 6), UDim2.new(0.5, -16, 0, 17), 14, vc or C.TEXT, {xa = Enum.TextXAlignment.Right, z = 8})
		new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.94, BorderSizePixel = 0, Position = UDim2.fromOffset(16, y + 28),
			Size = UDim2.new(1, -32, 0, 1), ZIndex = 8}, rc)
		y += 29
	end
	cap(m and ("FLOOR %d · %s"):format(nf, m.Label:upper()) or ("FLOOR " .. nf .. " ENEMY"))
	kv("HP", commas(hp))
	kv("Damage", commas(dmg), C.RED_T)
	kv("Defense", pct(math.floor(dr * 1000 + 0.5) / 1000) .. " blocked")

	local beliMult = (State.Economy and State.Economy._BeliMult) or 1
	local bm = m and m.BeliMult or 1
	cap("REWARD · FLOOR " .. nf, 14)
	kv("Beli", fmt(math.floor((d.BaseBeli or 1000) * (1 + 0.15 * nf) * bm * beliMult)), C.GOLD_T)
	kv("Bounty", fmt(math.floor((d.BaseBounty or 500) * (1 + 0.20 * nf) * bm)), ORANGE_T)
	kv("Gear drop chance", m and "Guaranteed + reroll" or pct(math.min(0.03 + 0.0005 * nf, 0.10)))

	cap("GEAR RARITY ROLL · FLOOR " .. nf, 14)
	local w, total = rarityOdds(sel, nf)
	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(16, y), Size = UDim2.new(1, -32, 0, 40), ZIndex = 8}, rc)
	new("UIGridLayout", {CellSize = UDim2.new(1 / 3, -4, 0, 18), CellPadding = UDim2.fromOffset(6, 4), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	for i, r in ipairs(RARITIES) do
		local p = total > 0 and (w[r] or 0) / total or 0
		txt(grid, ('%s <font color="#EEF2F8">%s</font>'):format(r, p >= 0.095 and tostring(math.floor(p * 100 + 0.5)) .. "%" or string.format("%.1f%%", p * 100)),
			UDim2.new(), UDim2.new(), 12, RARITY[r], {rich = true, order = i, z = 8})
	end
	y += 42

	-- auto-salvage toggles
	cap("AUTO-SALVAGE", 12)
	txt(rc, "Drops of these rarities are skipped", UDim2.fromOffset(16, y), UDim2.new(1, -32, 0, 16), 12, C.SUB, {font = Kit.FONT_SEMI, z = 8})
	y += 22
	local salvage = (State.Dungeon and State.Dungeon.AutoSalvage) or {}
	local chips = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(16, y), Size = UDim2.new(1, -32, 0, 66), ZIndex = 8}, rc)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Wraps = true, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	for i, r in ipairs(RARITIES) do
		local on = salvage[r] == true
		local b = new("TextButton", {AutoButtonColor = false, Text = r, Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = on and Color3.new(1, 1, 1) or RARITY[r],
			BackgroundColor3 = RARITY[r], BackgroundTransparency = on and 0.8 or 1, Size = UDim2.fromOffset(0, 30), AutomaticSize = Enum.AutomaticSize.X,
			LayoutOrder = i, ZIndex = 9}, chips)
		Kit.corner(b, "full"); Kit.stroke(b, on and RARITY[r] or rgb("2C4570"), 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10)}, b)
		b.MouseButton1Click:Connect(function()
			SFX.play("Click")
			if refs.FireAction then refs.FireAction({Type = "UpdateAutoSalvage", Rarity = r, Enabled = not on}) end
		end)
	end

	-- next milestone
	local nm = nextMilestone((run and run.Floor) or 0)
	if nm then
		local note = txt(rc, ("Next milestone: floor %d %s. %sx HP, %sx damage, a guaranteed %sgear roll, +1 reroll and x%d Beli."):format(nm.Floor, nm.Label:lower(),
			tostring(nm.HPMult), tostring(nm.DMGMult), nm.MinRarity and (nm.MinRarity .. "+ ") or "", nm.BeliMult),
			UDim2.new(0, 16, 1, -14), UDim2.new(1, -32, 0, 56), 13, rgb("FFD0B8"), {wrap = true, anchor = Vector2.new(0, 1), z = 8})
		note.BackgroundColor3 = rgb("FF783C"); note.BackgroundTransparency = 0.9
		Kit.corner(note, 10); Kit.stroke(note, rgb("6A2A1A"), 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10)}, note)
	end
end

local function context(State)
	local ds = State.Dungeon or {}
	local info = {run = ds.ActiveRun, deepest = type(ds.DeepestFloor) == "table" and ds.DeepestFloor or {}, arcIdx = {}}
	for i, a in ipairs(PrototypeData.StoryArcs or {}) do info.arcIdx[a.Arc] = i end
	info.unlocked = function(d)
		local p = State.Story and State.Story.Progress and State.Story.Progress[d.Arc]
		return p and p.BossCleared == true
	end
	return info
end

-- Picks the shown dungeon and stores it in _live._selectedDungeon: the run's dungeon during a run, else the picked one,
-- else the newest unlocked. PageDungeon calls this before its signature so the choice never forces an extra rebuild.
function DungeonView.select(ctx, info)
	info = info or context(ctx.State)
	local list = PrototypeData.Dungeons or {}
	local sel
	for i, d in ipairs(list) do
		if info.run and d.Id == info.run.DungeonId then sel = i end
	end
	if not sel then
		for i, d in ipairs(list) do if d.Id == ctx._live._selectedDungeon and info.arcIdx[d.Arc] then sel = i end end
	end
	if not sel then
		sel = 1
		for i, d in ipairs(list) do if info.arcIdx[d.Arc] and info.unlocked(d) then sel = i end end
	end
	ctx._live._selectedDungeon = list[sel] and list[sel].Id or nil
	return sel
end

-- opts.refresh() rebuilds the page (PageDungeon.refresh)
function DungeonView.build(ctx, page, opts)
	opts = opts or {}
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "DungeonCanvas")
	local list = PrototypeData.Dungeons or {}
	local info = context(ctx.State)
	local sel = DungeonView.select(ctx, info)
	local d = list[sel]
	if not d then return true end

	buildList(ctx, cv, list, sel, info, opts)
	buildDepth(ctx, cv, d, sel, info)
	buildFloorCard(ctx, cv, d, sel, info)
	return true
end

return DungeonView
