-- TrainView.lua: the Training page (redesign board Train.dc.html). Four tracks: Physical and three Haki.
-- Numbers mirror the server: ActionTrain (XP curve, unlock levels) and BuildCalculator (_applyTrainingBonuses / _applyHakiBonuses).
-- The active track's bar, XP text and ETA are kept live by LiveUpdaters through _live.train* refs.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt

local TrainView = {}

local HAKI_RATE = 1000 -- XP/s before the Haki XP multiplier (ActionTrain)
local TRACKS = {
	{key = "Physical", name = "PHYSICAL", icon = "Train", glow = "FFC440", lv = C.GOLD, bar = {"9BF2B6", "25A85A"}, btn = "green",
		per = {{2, " Damage"}, {15, " HP"}}},
	{key = "Armament", name = "ARMAMENT", icon = "Armament", glow = "AF5AFF", lv = rgb("C99BFF"), bar = {"D2A8FF", "8A3AE0"}, btn = "purple", unlock = 10,
		per = {{3, " Damage"}, {0.5, "% Crit"}}},
	{key = "Observation", name = "OBSERVATION", icon = "Observation", glow = "28C8D2", lv = C.SEA_T, bar = {"9DF0F5", "1497A6"}, btn = "sea", unlock = 20,
		per = {{1, "% Dodge"}, {1, "% Anti-dodge"}}},
	{key = "Conqueror", name = "CONQUEROR", icon = "Conqueror", glow = "E83A40", lv = C.RED_T, bar = {"FF8A8E", "B81E26"}, btn = "red", unlock = 25,
		per = {{5, " Damage"}, {25, " HP"}}, note = "The rarest Haki."},
}

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextWrapped = opts.wrap or false,
		TextYAlignment = opts.ya or Enum.TextYAlignment.Center, AutomaticSize = opts.auto or Enum.AutomaticSize.None, LayoutOrder = opts.order or 0,
		ZIndex = opts.z or 8}, parent)
end

local function num(v) return (v == math.floor(v)) and tostring(v) or tostring(math.floor(v * 10 + 0.5) / 10) end

local function chip(parent, text, color, border, bg, order)
	local c = txt(parent, text, UDim2.new(), UDim2.fromOffset(0, 28), 13, color, {auto = Enum.AutomaticSize.X, order = order, z = 6})
	c.BackgroundColor3 = bg; c.BackgroundTransparency = 0.2
	Kit.corner(c, "full"); Kit.stroke(c, border, 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, c)
end

function TrainView.build(ctx, page)
	local State, refs, _live = ctx.State, ctx.refs, ctx._live
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "TrainCanvas")
	local tr, haki = State.Training or {}, State.Haki or {}
	local active = haki.TrainingType or "Physical"
	local phys = tr.PhysicalLevel or 1
	_live.trainXPBarFill, _live.trainXPLabel, _live.trainEtaLbl = nil, nil, nil

	-- header
	Kit.title(cv, "TRAINING", 44, C.GOLD, {size2 = UDim2.fromOffset(400, 48), pos = UDim2.fromOffset(48, 8), z = 6})
	txt(cv, "Train one track at a time. It keeps going while you play anything else.", UDim2.fromOffset(48, 56), UDim2.fromOffset(600, 20), 15, C.SOFT)
	local chips = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -48, 0, 44), Size = UDim2.fromOffset(0, 28),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	local xpMult = active == "Physical" and (tr._XPMult or 1) or (tr._HakiXPMult or 1)
	if xpMult > 1.001 then chip(chips, (active == "Physical" and "XP" or "Haki XP") .. " ×" .. num(xpMult) .. " from boosts", C.GREEN_T, rgb("1F6E3C"), rgb("123020"), 1) end
	chip(chips, "Offline: 25% speed (Physical)", C.SOFT, rgb("2C4570"), rgb("090F1E"), 2)

	-- four track cards
	for i, t in ipairs(TRACKS) do
		local open = not t.unlock or haki[t.key .. "Unlocked"] == true
		local on = open and active == t.key
		local lvl = t.key == "Physical" and phys or (haki[t.key] or 0)
		local xp = t.key == "Physical" and (tr.PhysicalXP or 0) or (haki[t.key .. "XP"] or 0)
		local need = t.key == "Physical" and (tr.PhysicalXPToNext or 1) or (haki[t.key .. "XPToNext"] or 20000)
		local rate = t.key == "Physical" and (tr.XPPerSecond or 0) or HAKI_RATE * (tr._HakiXPMult or 1)

		local holder, face = Kit.card(cv, UDim2.new(0.25, -(96 + 48) / 4, 0, 470), {pos = UDim2.new((i - 1) * 0.25, 48 - (i - 1) * 36 + (i - 1) * 16, 0, 90),
			z = 4, radius = 16, border = on and rgb("46D278") or C.DEEP, borderWidth = on and 3 or 2})
		local _ = holder
		-- art
		local glow = new("Frame", {BackgroundColor3 = rgb(t.glow), BackgroundTransparency = open and 0.55 or 0.8, AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 90), Size = UDim2.fromOffset(200, 140), ZIndex = 5, BorderSizePixel = 0}, face)
		Kit.corner(glow, "full")
		Kit.fade(glow, 0, {{0, 1}, {0.5, 0}, {1, 1}})
		local art = Kit.image(face, Assets.Icon[t.icon], UDim2.fromOffset(120, 120), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0, 84), z = 6,
			color = open and Color3.new(1, 1, 1) or Color3.fromRGB(50, 56, 70)})
		if on then Kit.bob(art, 5, 0.8) end
		if on then
			local b = txt(face, "TRAINING NOW", UDim2.fromOffset(10, 10), UDim2.fromOffset(0, 20), 11, rgb("06240F"), {auto = Enum.AutomaticSize.X, z = 7})
			b.BackgroundColor3 = rgb("4CD67E"); b.BackgroundTransparency = 0
			Kit.corner(b, 6); Kit.stroke(b, rgb("0A3A1C"), 2)
			new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, b)
		end
		if not open then txt(face, "🔒", UDim2.new(0.5, -20, 0, 64), UDim2.fromOffset(40, 40), 32, C.SOFT, {xa = Enum.TextXAlignment.Center, z = 7}) end

		-- name + level
		Kit.title(face, t.name, 26, open and Color3.new(1, 1, 1) or rgb("8A98B0"), {size2 = UDim2.new(1, -110, 0, 30), pos = UDim2.fromOffset(16, 154), z = 7})
		Kit.title(face, open and ("LV " .. lvl) or "LOCKED", open and 24 or 18, open and t.lv or rgb("8A98B0"),
			{size2 = UDim2.fromOffset(100, 30), pos = UDim2.new(1, -116, 0, 154), xa = Enum.TextXAlignment.Right, z = 7})

		-- progress bar (XP, or Physical level towards the unlock)
		local frac = open and (xp / math.max(1, need)) or (phys / t.unlock)
		local barF = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(16, 192), Size = UDim2.new(1, -32, 0, 14), ZIndex = 7, ClipsDescendants = true}, face)
		Kit.corner(barF, "full"); Kit.stroke(barF, C.DEEP, 2)
		local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(math.clamp(frac, 0, 1), 1), BorderSizePixel = 0, ZIndex = 8}, barF)
		Kit.corner(fill, "full")
		if open then Kit.vgradient(fill, rgb(t.bar[1]), rgb(t.bar[2])) else Kit.vgradient(fill, rgb("FFE07A"), rgb("E89A1C")) end

		local function row(y, l, r, lc, rc)
			local a = txt(face, l, UDim2.fromOffset(16, y), UDim2.new(0.6, -16, 0, 20), 14, lc or C.SOFT, {z = 7})
			local b = txt(face, r, UDim2.new(0.4, 0, 0, y), UDim2.new(0.6, -16, 0, 20), 14, rc or C.TEXT, {xa = Enum.TextXAlignment.Right, z = 7})
			return a, b
		end
		if open then
			local xpL = row(214, fmt(math.floor(xp)) .. " / " .. fmt(math.floor(need)) .. " XP", on and ("+" .. fmt(math.floor(rate)) .. "/s") or "paused", nil,
				on and C.GREEN_T or C.SUB)
			if on then
				_live.trainXPBarFill, _live.trainXPBarType, _live.trainXPLabel = fill, t.key, xpL
				local eta = txt(face, "", UDim2.fromOffset(16, 240), UDim2.new(1, -32, 0, 20), 14, Color3.new(1, 1, 1), {z = 7})
				_live.trainEtaLbl = eta
				local left = math.max(0, need - xp)
				eta.Text = rate > 0 and (Utils.fmtEta(left / rate) .. " to next level") or "Paused"
			elseif t.unlock then
				row(240, "Haki", "unlocked at Physical " .. t.unlock, nil, t.lv)
			else
				row(240, "Next level", math.floor(frac * 100) .. "% there")
			end
		else
			row(214, "Physical " .. phys .. " / " .. t.unlock, (t.unlock - phys) .. " level" .. ((t.unlock - phys) == 1 and "" or "s"), nil, C.GOLD_T)
		end
		local sep = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.92, BorderSizePixel = 0, Position = UDim2.fromOffset(16, 270),
			Size = UDim2.new(1, -32, 0, 2), ZIndex = 7}, face)
		local _s = sep
		txt(face, "EVERY LEVEL", UDim2.fromOffset(16, 280), UDim2.fromOffset(200, 16), 12, C.SUB, {z = 7})
		row(298, "+" .. num(t.per[1][1]) .. t.per[1][2], "+" .. num(t.per[2][1]) .. t.per[2][2], C.TEXT, C.TEXT)
		if open then
			local n = t.key == "Physical" and (lvl - 1) or lvl
			txt(face, "YOU HAVE", UDim2.fromOffset(16, 326), UDim2.fromOffset(200, 16), 12, C.SUB, {z = 7})
			row(344, "+" .. num(t.per[1][1] * n) .. t.per[1][2], "+" .. num(t.per[2][1] * n) .. t.per[2][2], C.GOLD_T, t.key == "Physical" and C.GREEN_T or t.lv)
		else
			txt(face, (t.note and (t.note .. " ") or "") .. "Unlocks when Physical reaches " .. t.unlock .. ".", UDim2.fromOffset(16, 328), UDim2.new(1, -32, 0, 44), 14,
				C.SUB, {wrap = true, ya = Enum.TextYAlignment.Top, z = 7})
		end

		-- button
		local bpos, bsize = UDim2.new(0, 16, 1, -64), UDim2.new(1, -32, 0, 48)
		if not open then
			local d = txt(face, "PHYSICAL " .. t.unlock, bpos, bsize, 16, rgb("6E82A6"), {xa = Enum.TextXAlignment.Center, z = 7})
			d.BackgroundColor3 = rgb("1A2A46"); d.BackgroundTransparency = 0
			Kit.corner(d, 10); Kit.stroke(d, rgb("060B16"), 3)
		else
			local b, f, ink = Kit.button(face, on and "green" or t.btn, bsize, {radius = 10, depth = 4, pos = bpos, z = 7})
			txt(f, on and "TRAINING" or "TRAIN THIS", UDim2.new(), UDim2.fromScale(1, 1), 16, ink, {xa = Enum.TextXAlignment.Center, z = 10})
			if not on then
				b.MouseButton1Click:Connect(function()
					SFX.play("Click")
					haki.TrainingType = t.key -- show the switch now; the server confirms
					if refs.FireAction then refs.FireAction({Type = "SwitchTraining", TrainingType = t.key}) end
					if refs.RefreshCurrent then refs.RefreshCurrent() end
				end)
			end
		end
	end
	return true
end

return TrainView
