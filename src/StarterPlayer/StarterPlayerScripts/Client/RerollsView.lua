-- RerollsView.lua: the Rerolls page (redesign board Rerolls.dc.html).
-- Shrine photo per roll type (Chrome backdrop), your slots on the left, the item floating over the pedestal,
-- ROLL with multi-roll, luck / pity / drop rates on the right. RollReveal.lua plays the reveal after a roll.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Chrome = require(script.Parent:WaitForChild("Chrome"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local RerollsView = {}

local CATS = {
	{key = "Fruit", label = "DEVIL FRUIT", word = "fruit", shrine = "Fruit", ped = 386, glow = rgb("AF5AFF")},
	{key = "Style", label = "STYLE", word = "style", shrine = "Style", ped = 346, glow = rgb("FFAA50")},
	{key = "Weapon", label = "WEAPON", word = "weapon", shrine = "Weapon", ped = 340, glow = rgb("A0CDFF")},
	{key = "Bloodline", label = "BLOODLINE", word = "bloodline", shrine = "Bloodline", ped = 346, glow = rgb("FFC850")},
}
local RARITY = {
	Common = rgb("B4BCC8"), Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"),
	Legendary = rgb("FFC040"), Mythical = rgb("FF5C82"), Secret = Color3.new(1, 1, 1),
}
local RATE_ORDER = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"}
local HARD_PITY = {{"Legendary", 50}, {"Mythical", 200}, {"Secret", 500}}
local MULTI = {1, 3, 5, 10}

local function poolFor(cat)
	return ({Fruit = PrototypeData.Fruits, Style = PrototypeData.Styles, Weapon = PrototypeData.Weapons, Bloodline = PrototypeData.Bloodlines})[cat] or {}
end

local function find(pool, name)
	if not name then return nil end
	for _, it in ipairs(pool) do if it.Name == name then return it end end
	return nil
end

-- the picture for an item: fruit renders by name, a category icon otherwise
local function itemImage(cat, item)
	if cat == "Fruit" and item then
		local key = item.Name:gsub(": Awakened", ""):gsub(" Fruit", ""):gsub(" ", "")
		return Assets.Fruit[key] or Assets.Icon.FlameFruit
	end
	return ({Style = Assets.Icon.Scroll, Weapon = Assets.Icon.Fight, Bloodline = Assets.Icon.Trophy})[cat] or Assets.Icon.Dice
end

-- drop rates after luck (mirrors the server: Rare-Legendary x luck, Uncommon half, Mythical a quarter, rest renormalised)
local function adjustedRates(mult)
	local base = PrototypeData.RarityRates
	local adj = {}
	for k, v in pairs(base) do adj[k] = v end
	if mult <= 1 then return adj end
	for _, r in ipairs({"Rare", "Epic", "Legendary"}) do adj[r] = (adj[r] or 0) * mult end
	adj.Uncommon = (adj.Uncommon or 0) * (1 + (mult - 1) * 0.5)
	adj.Mythical = (adj.Mythical or 0.5) * (1 + (mult - 1) * 0.25)
	local secret = adj.Secret or 0.15
	local rest = adj.Uncommon + adj.Rare + adj.Epic + adj.Legendary + adj.Mythical + secret
	adj.Common = math.max(1, 100 - rest)
	local sum = adj.Common + rest
	for k, v in pairs(adj) do adj[k] = v / sum * 100 end
	return adj
end

local function fmtPct(v)
	if v >= 10 then return string.format("%.1f%%", v) end
	if v >= 1 then return string.format("%.2f%%", v):gsub("0%%$", "%%") end
	return string.format("%.2f%%", v)
end

local function card(parent, size, pos, z)
	local holder, face = Kit.card(parent, size, {pos = pos, z = z or 3, top = rgb("1E3050"), bottom = rgb("101B30"), transparency = 0.06})
	return holder, face
end

local function cap(parent, text, pos, color)
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = UDim2.fromOffset(240, 14), Text = text, Font = Kit.FONT_BOLD,
		TextSize = 12, TextColor3 = color or C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, parent)
end

local function bar(parent, pos, w, pct, top, bottom, z)
	local track = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = pos, Size = UDim2.fromOffset(w, 14), ZIndex = z, ClipsDescendants = true}, parent)
	Kit.corner(track, "full"); Kit.stroke(track, C.DEEP, 2)
	local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(math.clamp(pct, 0.02, 1), 1), ZIndex = z + 1, BorderSizePixel = 0}, track)
	Kit.corner(fill, "full"); Kit.vgradient(fill, top, bottom)
	return track
end

-- one slot card (equipped / stash). tag: {text, bg, color}; buttons: list of {text, style, onClick}
local function slotCard(parent, y, cat, item, tag, accent, buttons)
	local h = 112
	local holder, face = card(parent, UDim2.fromOffset(272, h), UDim2.fromOffset(0, y), 4)
	if accent then face:FindFirstChildOfClass("UIStroke").Color = accent end
	local box = new("Frame", {BackgroundColor3 = accent and accent:Lerp(rgb("0E2040"), 0.65) or rgb("16243E"), Position = UDim2.fromOffset(12, 18), Size = UDim2.fromOffset(76, 76), ZIndex = 7}, face)
	Kit.corner(box, 12); Kit.stroke(box, accent or rgb("2C4570"), 2)
	if item then Kit.image(box, itemImage(cat, item), UDim2.fromOffset(64, 64), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = 8}) end
	local t = new("TextLabel", {BackgroundColor3 = tag[2], Position = UDim2.fromOffset(100, 14), Size = UDim2.fromOffset(0, 16), AutomaticSize = Enum.AutomaticSize.X,
		Text = tag[1], Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = tag[3], ZIndex = 8}, face)
	Kit.corner(t, 4)
	new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, t)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(100, 34), Size = UDim2.fromOffset(164, 20), Text = item and item.Name or "Empty",
		Font = Kit.FONT_BOLD, TextSize = 17, TextColor3 = item and C.TEXT or C.SUB, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 8}, face)
	if item then
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(100, 55), Size = UDim2.fromOffset(164, 16), Text = item.Rarity:upper(), Font = Kit.FONT_BOLD,
			TextSize = 13, TextColor3 = RARITY[item.Rarity] or C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, face)
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(100, 72), Size = UDim2.fromOffset(164, 32), Text = item.EffectText or "", Font = Kit.FONT_SEMI,
			TextSize = 12, TextColor3 = C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextWrapped = true, ZIndex = 8}, face)
	end
	for i, b in ipairs(buttons or {}) do
		local btn, bface = Kit.button(face, b[2], UDim2.fromOffset(b[4] or 64, 26), {radius = 8, depth = 3, anchor = Vector2.new(1, 0),
			pos = UDim2.new(1, -10 - (i - 1) * ((b[4] or 64) + 6), 0, 10), z = 9, border = 2})
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = b[1], Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = b[2] == "gold" and C.PAPER_INK or C.TEXT, ZIndex = 12}, bface)
		btn.MouseButton1Click:Connect(b[3])
	end
	return holder
end

function RerollsView.build(ctx, page)
	local State, refs, _live, UIState = ctx.State, ctx.refs, ctx._live, ctx.UIState
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "RerollsCanvas")
	local CW = cv.Size.X.Offset
	local catKey = ctx.getRerollCategory()
	local cat
	for _, c in ipairs(CATS) do if c.key == catKey then cat = c end end
	cat = cat or CATS[1]
	Chrome.setPageImage("Rerolls", Assets.Shrine[cat.shrine])

	local pool = poolFor(cat.key)
	local active = find(pool, State.Build.Active[cat.key])
	local stored = find(pool, State.Build.Stored and State.Build.Stored[cat.key])
	local stored2 = find(pool, State.Build.Stored2 and State.Build.Stored2[cat.key])
	local hasStash2 = State.Gamepasses and State.Gamepasses.ExtraStashSlot
	local rolls = (State.Rerolls and State.Rerolls[cat.key]) or 0
	local function act(t) if refs.FireAction then refs.FireAction(t) end end

	-- tabs
	local tabs = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 10), Size = UDim2.fromOffset(0, 44),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 5}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, tabs)
	for i, c in ipairs(CATS) do
		local on = c == cat
		local n = (State.Rerolls and State.Rerolls[c.key]) or 0
		local w = 70 + #c.label * 9
		local btn, face = Kit.button(tabs, on and "red" or "dark", UDim2.fromOffset(w, 40), {radius = 10, depth = 4, z = 6, name = c.key})
		btn.LayoutOrder = i
		local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 9}, face)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, row)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = c.label, Font = Kit.FONT_BOLD,
			TextSize = 15, TextColor3 = C.TEXT, ZIndex = 10, LayoutOrder = 1}, row)
		local cnt = new("TextLabel", {BackgroundColor3 = (n >= 2 and not on) and C.GOLD or Color3.new(0, 0, 0), BackgroundTransparency = (n >= 2 and not on) and 0 or 0.65,
			Size = UDim2.fromOffset(0, 18), AutomaticSize = Enum.AutomaticSize.X, Text = tostring(n), Font = Kit.FONT_BOLD, TextSize = 12,
			TextColor3 = (n >= 2 and not on) and C.PAPER_INK or C.TEXT, ZIndex = 10, LayoutOrder = 2}, row)
		Kit.corner(cnt, "full")
		new("UIPadding", {PaddingLeft = UDim.new(0, 7), PaddingRight = UDim.new(0, 7)}, cnt)
		if not on then
			btn.MouseButton1Click:Connect(function()
				ctx.setRerollCategory(c.key)
				if refs.RefreshCurrent then refs.RefreshCurrent() end
			end)
		end
	end

	-- left: your slots
	local left = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(24, 64), Size = UDim2.fromOffset(272, 480), ZIndex = 4}, cv)
	cap(left, "YOUR " .. cat.label .. " SLOTS", UDim2.fromOffset(0, 0))
	slotCard(left, 22, cat.key, active, {"EQUIPPED", rgb("4CD67E"), rgb("06240F")}, active and RARITY[active.Rarity], nil)
	local stashButtons = stored and {
		{"EQUIP", "sea", function() act({Type = "SwapStash", Category = cat.key}) end, 64},
		{"CLEAR", "dark", function()
			if refs.ShowModal then refs.ShowModal("Clear stash?", stored.Name .. " leaves your stash for good.", "Clear", function() act({Type = "ClearStash", Category = cat.key}) end)
			else act({Type = "ClearStash", Category = cat.key}) end
		end, 60},
	} or {{"STORE", "gold", function() act({Type = "StoreStash", Category = cat.key}) end, 76}}
	slotCard(left, 144, cat.key, stored, {"STASH", rgb("2C4570"), C.SOFT}, stored and RARITY[stored.Rarity], stashButtons)
	if hasStash2 then
		local b2 = stored2 and {
			{"EQUIP", "sea", function() act({Type = "SwapStash2", Category = cat.key}) end, 64},
			{"CLEAR", "dark", function() act({Type = "ClearStash2", Category = cat.key}) end, 60},
		} or {{"STORE", "gold", function() act({Type = "StoreStash2", Category = cat.key}) end, 76}}
		slotCard(left, 266, cat.key, stored2, {"STASH 2", rgb("2C4570"), C.SOFT}, stored2 and RARITY[stored2.Rarity], b2)
	else
		local slot = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Position = UDim2.fromOffset(0, 266), Size = UDim2.fromOffset(272, 84), ZIndex = 4}, left)
		Kit.corner(slot, 14)
		local st = Kit.stroke(slot, rgb("46648F"), 2)
		local keys = {NumberSequenceKeypoint.new(0, 0)}
		for i = 1, 18 do table.insert(keys, NumberSequenceKeypoint.new(i / 19, i % 2 == 1 and 1 or 0)) end
		table.insert(keys, NumberSequenceKeypoint.new(1, 0))
		new("UIGradient", {Transparency = NumberSequence.new(keys)}, st)
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(16, 20), Size = UDim2.fromOffset(240, 20), Text = "Second stash slot", Font = Kit.FONT_BOLD,
			TextSize = 15, TextColor3 = C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, slot)
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(16, 44), Size = UDim2.fromOffset(240, 16), Text = "Extra Stash Slot game pass", Font = Kit.FONT_SEMI,
			TextSize = 13, TextColor3 = C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, slot)
	end

	-- centre: glow on the pedestal, the floating item, name, ROLL
	local centre = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 0), Size = UDim2.fromOffset(648, 576), ZIndex = 4}, cv)
	local glow = new("Frame", {BackgroundColor3 = cat.glow, BackgroundTransparency = 0.55, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0, cat.ped),
		Size = UDim2.fromOffset(300, 70), ZIndex = 4, BorderSizePixel = 0}, centre)
	Kit.corner(glow, "full")
	Kit.fade(glow, 0, {{0, 1}, {0.25, 0.6}, {0.5, 0.35}, {0.75, 0.6}, {1, 1}})
	TweenService:Create(glow, TweenInfo.new(1.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {BackgroundTransparency = 0.75}):Play()
	local itemHolder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 0, cat.ped - 18),
		Size = UDim2.fromOffset(220, 220), ZIndex = 6}, centre)
	Kit.image(itemHolder, itemImage(cat.key, active), UDim2.fromScale(1, 1), {pos = UDim2.fromOffset(0, 14), z = 6, color = Color3.new(0, 0, 0), transparency = 0.6})
	Kit.image(itemHolder, itemImage(cat.key, active), UDim2.fromScale(1, 1), {z = 7, name = "Item"})
	Kit.bob(itemHolder, 10, 1.5)
	Kit.title(centre, active and active.Name:upper() or "NOTHING YET", 30, Color3.new(1, 1, 1), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 388),
		size2 = UDim2.fromOffset(620, 34), xa = Enum.TextXAlignment.Center, z = 8})
	new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 424), Size = UDim2.fromOffset(620, 18),
		Text = active and ("CURRENTLY EQUIPPED · " .. active.Rarity:upper()) or "", Font = Kit.FONT_BOLD, TextSize = 14,
		TextColor3 = active and RARITY[active.Rarity] or C.SUB, ZIndex = 8}, centre)

	local row = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 454), Size = UDim2.fromOffset(0, 76),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6}, centre)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 14), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, row)
	_live.multiRollCount = _live.multiRollCount or 1
	local count = math.min(_live.multiRollCount, math.max(rolls, 1))
	if rolls > 0 then
		local roll, rface = Kit.button(row, "gold", UDim2.fromOffset(240, 66), {radius = 14, depth = 6, z = 7, name = "Roll"})
		roll.LayoutOrder = 1
		local inner = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10}, rface)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 12), SortOrder = Enum.SortOrder.LayoutOrder}, inner)
		local h, rollLbl = Kit.title(inner, "ROLL", 32, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(86, 36), xa = Enum.TextXAlignment.Center, strokeColor = rgb("4A2C04"), stroke = 2.5, shadow = 3, z = 11})
		h.LayoutOrder = 1
		local sub = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(96, 36), LayoutOrder = 2, ZIndex = 11}, inner)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 18), Text = count .. " " .. cat.word .. " reroll" .. (count > 1 and "s" or ""), Font = Kit.FONT_BOLD,
			TextSize = 13, TextColor3 = C.PAPER_INK, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 12}, sub)
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 18), Size = UDim2.new(1, 0, 0, 16), Text = rolls .. " left", Font = Kit.FONT_SEMI,
			TextSize = 12, TextColor3 = C.PAPER_INK, TextTransparency = 0.2, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 12}, sub)
		local k = Kit.key(inner, "R", {bg = Color3.new(1, 1, 1), bgT = 0.55, border = rgb("4A2C04"), color = C.PAPER_INK, z = 12})
		k.LayoutOrder = 3
		local busy = false
		local function doRoll()
			if busy then return end
			busy = true
			_live.pendingRollAnim = true
			rollLbl.Text = "..."
			task.delay(6, function()
				if _live.pendingRollAnim then _live.pendingRollAnim = nil end
				busy = false
				if rollLbl.Parent then rollLbl.Text = "ROLL" end
			end)
			act({Type = "Reroll", Category = cat.key, Count = count})
		end
		local function tryRoll()
			-- Settings: confirm before rolling away an item at or above this rarity
			local RANK = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7}
			local th = ({Never = 0, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6})[UIState.RerollConfirmThreshold or "Never"] or 0
			if th > 0 and active and (RANK[active.Rarity] or 0) >= th and refs.ShowModal then
				refs.ShowModal("Roll away your " .. active.Rarity .. "?", "Your " .. active.Name .. " is replaced unless you stash it first.", "Roll anyway", doRoll)
			else
				doRoll()
			end
		end
		roll.MouseButton1Click:Connect(tryRoll)
		refs.RollNow = tryRoll
		-- multi-roll picker
		local multi = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.1, Size = UDim2.fromOffset(0, 40), AutomaticSize = Enum.AutomaticSize.X,
			LayoutOrder = 2, ZIndex = 7}, row)
		Kit.corner(multi, 10); Kit.stroke(multi, C.DEEP, 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 3), PaddingRight = UDim.new(0, 3), PaddingTop = UDim.new(0, 3), PaddingBottom = UDim.new(0, 3)}, multi)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 3), SortOrder = Enum.SortOrder.LayoutOrder}, multi)
		for i, n in ipairs(MULTI) do
			local on, can = n == _live.multiRollCount, rolls >= n
			local b = new("TextButton", {AutoButtonColor = false, BackgroundColor3 = on and C.GOLD or rgb("1A2A46"), BackgroundTransparency = on and 0 or (can and 0 or 0.6),
				Size = UDim2.fromOffset(42, 34), Text = n .. "x", Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = on and C.PAPER_INK or (can and C.TEXT or C.SUB),
				LayoutOrder = i, ZIndex = 8}, multi)
			Kit.corner(b, 7)
			if can then
				b.MouseButton1Click:Connect(function()
					_live.multiRollCount = n
					if refs.RefreshCurrent then refs.RefreshCurrent() end
				end)
			end
		end
	else
		refs.RollNow = nil
		-- out of rerolls: buy one with Robux if the product exists
		local pid = PrototypeData.ProductIds and PrototypeData.ProductIds[cat.key .. " Reroll x1"]
		local buy, bface = Kit.button(row, "red", UDim2.fromOffset(260, 62), {radius = 14, depth = 6, z = 7})
		Kit.title(bface, pid and "GET A REROLL" or "NO REROLLS LEFT", 24, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = 11})
		if pid then buy.MouseButton1Click:Connect(function() pcall(function() MarketplaceService:PromptProductPurchase(Players.LocalPlayer, pid) end) end) end
	end

	-- right: luck, pity, drop rates
	local right = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -24, 0, 64), Size = UDim2.fromOffset(272, 480), ZIndex = 4}, cv)
	local pity = (State.Pity and State.Pity[cat.key]) or 0
	local levels = PrototypeData.LuckLevels or {}
	local mult, prevAt, nextLevel = 1, 0, levels[1]
	for i = #levels, 1, -1 do
		if pity >= levels[i].Threshold then
			mult, prevAt, nextLevel = levels[i].Multiplier, levels[i].Threshold, levels[i + 1]
			break
		end
	end
	local nextAt = nextLevel and nextLevel.Threshold
	local _, lface = card(right, UDim2.fromOffset(272, 168), UDim2.fromOffset(0, 0), 4)
	cap(lface, "LUCK", UDim2.fromOffset(12, 12))
	Kit.title(lface, "x" .. mult, 22, C.GREEN_T, {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -12, 0, 6), size2 = UDim2.fromOffset(90, 26), xa = Enum.TextXAlignment.Right, z = 8})
	bar(lface, UDim2.fromOffset(12, 38), 248, nextAt and (pity - prevAt) / math.max(1, nextAt - prevAt) or 1, rgb("9BF2B6"), rgb("25A85A"), 8)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 58), Size = UDim2.fromOffset(248, 16), Font = Kit.FONT_SEMI, TextSize = 13, TextColor3 = C.SOFT,
		Text = nextLevel and (pity .. " rolls · x" .. nextLevel.Multiplier .. " at " .. nextAt) or (pity .. " rolls · luck maxed"),
		TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, lface)
	new("Frame", {BackgroundColor3 = rgb("22324F"), Position = UDim2.fromOffset(12, 84), Size = UDim2.fromOffset(248, 2), ZIndex = 8, BorderSizePixel = 0}, lface)
	-- closest hard pity (Legendary 50 / Mythical 200 / Secret 500)
	local hp = (State.HardPity and State.HardPity[cat.key]) or {}
	local best
	for _, p in ipairs(HARD_PITY) do
		local cur = hp[p[1]] or 0
		if not best or (p[2] - cur) < best.left then best = {name = p[1], cur = cur, max = p[2], left = p[2] - cur} end
	end
	cap(lface, best.name:upper() .. " IN", UDim2.fromOffset(12, 96))
	Kit.title(lface, tostring(math.max(0, best.left)), 22, RARITY[best.name], {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -12, 0, 90), size2 = UDim2.fromOffset(90, 26),
		xa = Enum.TextXAlignment.Right, z = 8})
	bar(lface, UDim2.fromOffset(12, 122), 248, best.cur / best.max, rgb("FFE07A"), rgb("E89A1C"), 8)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 142), Size = UDim2.fromOffset(248, 16), Font = Kit.FONT_SEMI, TextSize = 13, TextColor3 = C.SOFT,
		Text = "Guaranteed at " .. best.max .. " rolls", TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, lface)

	local rates = adjustedRates(mult)
	local _, rface2 = card(right, UDim2.fromOffset(272, 238), UDim2.fromOffset(0, 180), 4)
	cap(rface2, mult > 1 and ("DROP RATES · LUCK x" .. mult) or "DROP RATES", UDim2.fromOffset(12, 12))
	for i, r in ipairs(RATE_ORDER) do
		local y = 34 + (i - 1) * 28
		local name = new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(12, y), Size = UDim2.fromOffset(150, 22), Text = r, Font = Kit.FONT_BOLD,
			TextSize = 14, TextColor3 = RARITY[r], TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, rface2)
		if r == "Secret" then
			-- prismatic text (CSS background-clip text)
			local g = new("UIGradient", {Color = ColorSequence.new({ColorSequenceKeypoint.new(0, rgb("FF6A8A")), ColorSequenceKeypoint.new(0.25, rgb("FFD45C")),
				ColorSequenceKeypoint.new(0.5, rgb("7BEA9F")), ColorSequenceKeypoint.new(0.75, rgb("5AC8FF")), ColorSequenceKeypoint.new(1, rgb("C08AFF"))})}, name)
			TweenService:Create(g, TweenInfo.new(3, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Offset = Vector2.new(1, 0)}):Play()
		end
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, y), Size = UDim2.fromOffset(100, 22),
			Text = fmtPct(rates[r] or 0), Font = Kit.FONT_BOLD, TextSize = 14, TextColor3 = C.TEXT, TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 8}, rface2)
	end
	return true
end

return RerollsView
