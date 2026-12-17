-- ShopView.lua: the Gear page, SHOP tab (redesign board GearShop.dc.html).
-- Six slots rolled by BuildCalculator.generateShopSlots; buying and restocking go through ActionShop.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt

local ShopView = {}

local RARITY = {Common = rgb("B4BCC8"), Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"), Legendary = rgb("FFC040"),
	Mythical = rgb("FF5C82"), Secret = Color3.new(1, 1, 1)}
local RANK = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7}
-- same table as BuildCalculator.getArcRarityGate (server only)
local GATE = {
	["East Blue Dawn"] = "Uncommon", ["Clown Harbor"] = "Rare", ["Quiet Shore"] = "Epic", ["Sea Restaurant"] = "Epic",
	["Fishman Fortress"] = "Legendary", ["Execution Port"] = "Legendary", ["Frozen Kingdom"] = "Legendary",
}
local function gate(arc) return GATE[arc] or "Mythical" end

local function itemData(name)
	for _, it in ipairs(PrototypeData.Equipment or {}) do if it.Name == name then return it end end
	return nil
end

-- mirrors ActionShop.RefreshShop: 50K x 1.42 per arc boss cleared
local function restockCost(State)
	local cleared = 0
	for _, p in pairs((State.Story and State.Story.Progress) or {}) do if p.BossCleared then cleared += 1 end end
	return math.floor(50000 * (1.42 ^ cleared))
end

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, RichText = opts.rich or false,
		AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 8, TextTruncate = Enum.TextTruncate.AtEnd}, parent)
end

-- "Up to Epic at Sea Restaurant · Legendary from Fishman Fortress"
local function rarityNote(arc)
	local cur = gate(arc)
	local s = ('Up to <font color="#%s">%s</font> at %s'):format(RARITY[cur]:ToHex(), cur, arc)
	local seen = false
	for _, a in ipairs(PrototypeData.StoryArcs or {}) do
		if seen and RANK[gate(a.Arc)] > RANK[cur] then
			return s .. " · " .. gate(a.Arc) .. " from " .. a.Arc
		end
		if a.Arc == arc then seen = true end
	end
	return s
end

function ShopView.build(ctx, page)
	local State, refs = ctx.State, ctx.refs
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "ShopCanvas")
	local shop = State.Shop or {Slots = {}, RefreshTime = 0}
	local beli = (State.Stats and State.Stats.Beli) or 0
	local arc = (State.Story and State.Story.CurrentArc) or "East Blue Dawn"
	local function act(t) if refs.FireAction then refs.FireAction(t) end end

	-- title + LOADOUT / SHOP
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 10), Size = UDim2.fromOffset(600, 48), ZIndex = 5}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, head)
	Kit.title(head, "GEAR", 40, C.SEA_T, {size2 = UDim2.fromOffset(120, 44), z = 6}).LayoutOrder = 1
	for i, tab in ipairs({{"LOADOUT", "dark"}, {"SHOP", "sea"}}) do
		local b, f = Kit.button(head, tab[2], UDim2.fromOffset(110, 38), {radius = 10, depth = 4, z = 6})
		b.LayoutOrder = i + 1
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = tab[1], Font = Kit.FONT_BOLD, TextSize = 14,
			TextColor3 = tab[2] == "sea" and rgb("06262C") or C.TEXT, ZIndex = 10}, f)
		if tab[1] == "LOADOUT" then
			b.MouseButton1Click:Connect(function() SFX.play("Click"); if refs.NavNavigate then refs.NavNavigate("Equipment") end end)
		end
	end
	txt(cv, rarityNote(arc), UDim2.new(1, -40, 0, 22), UDim2.fromOffset(620, 20), 13, C.SOFT, {anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Right, rich = true})

	-- stock bar: caption, live restock timer, paid restock
	txt(cv, "TODAY'S STOCK", UDim2.fromOffset(40, 82), UDim2.fromOffset(200, 16), 12, C.SUB)
	local cost = restockCost(State)
	local rb, rf = Kit.button(cv, beli >= cost and "gold" or "dark", UDim2.fromOffset(176, 36), {radius = 9, depth = 3, border = 2,
		anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 72), z = 6})
	local rrow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 9}, rf)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
		VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 5), SortOrder = Enum.SortOrder.LayoutOrder}, rrow)
	local rcol = beli >= cost and rgb("3A2205") or rgb("8A98B0")
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = "RESTOCK NOW", Font = Kit.FONT_BOLD,
		TextSize = 13, TextColor3 = rcol, LayoutOrder = 1, ZIndex = 9}, rrow)
	Kit.image(rrow, Assets.Icon.Beli, UDim2.fromOffset(20, 20), {z = 9}).LayoutOrder = 2
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = fmt(cost), Font = Kit.FONT_BOLD,
		TextSize = 13, TextColor3 = rcol, LayoutOrder = 3, ZIndex = 9}, rrow)
	rb.MouseButton1Click:Connect(function() act({Type = "RefreshShop"}) end)

	local timer = txt(cv, "", UDim2.new(1, -228, 0, 80), UDim2.fromOffset(300, 20), 13, C.SOFT, {anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Right, rich = true})
	local function tick()
		local left = math.max(0, (shop.RefreshTime or 0) - os.time())
		timer.Text = left > 0 and ('Free restock in <font color="#FFFFFF"><b>%d:%02d</b></font>'):format(left // 60, left % 60) or "Free restock any moment"
		timer.TextColor3 = (left > 0 and left <= 60) and C.GOLD_T or C.SOFT
	end
	tick()
	-- no LiveUpdaters hook for the shop, so the label ticks itself until the page is rebuilt
	task.spawn(function()
		while timer.Parent do
			task.wait(1)
			if timer.Parent then tick() end
		end
	end)

	-- six item cards, 3 per row
	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 120), Size = UDim2.new(1, -80, 0, 446), ZIndex = 5}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(1 / 3, -10, 0, 210), CellPadding = UDim2.fromOffset(14, 14), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	local slots = shop.Slots or {}
	for i = 1, 6 do
		local slot = slots[i]
		local col = slot and RARITY[slot.Rarity] or rgb("2C4570")
		local live = slot and not slot.Sold
		local cell = new("Frame", {BackgroundTransparency = 1, LayoutOrder = i, ZIndex = 6}, grid)
		local _, face = Kit.card(cell, UDim2.new(1, 0, 1, -6), {z = 6, radius = 16, top = rgb("1E283C"), bottom = rgb("0E1422"), border = col,
			transparency = live and 0.05 or 0.45})
		face.ClipsDescendants = true
		if not slot then
			Kit.title(face, "?", 48, C.SUB, {size2 = UDim2.new(1, 0, 0, 118), xa = Enum.TextXAlignment.Center, z = 9})
			txt(face, "Empty slot", UDim2.fromOffset(14, 140), UDim2.new(1, -28, 0, 20), 15, C.SUB, {z = 9})
			continue
		end
		local item = itemData(slot.Name)
		local glow = Kit.image(face, Assets.Fx.Rays, UDim2.fromOffset(220, 220), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0, 70), z = 7,
			color = col, transparency = live and 0.7 or 0.85})
		local _ = glow
		local icon = Kit.image(face, Assets.Icon[slot.Type] or Assets.Icon.Crate, UDim2.fromOffset(96, 96), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 12),
			z = 8, transparency = live and 0 or 0.45})
		if live then Kit.bob(icon, 6, 1.3 + (#slot.Name % 4) * 0.15) end
		local tag = new("TextLabel", {BackgroundColor3 = col, Position = UDim2.fromOffset(10, 10), Size = UDim2.fromOffset(0, 18), AutomaticSize = Enum.AutomaticSize.X,
			Text = string.upper(slot.Rarity or ""), Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = C.INK, ZIndex = 9}, face)
		Kit.corner(tag, 6)
		new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, tag)

		txt(face, slot.Name, UDim2.fromOffset(14, 130), UDim2.new(1, -140, 0, 22), 16, live and C.TEXT or C.SUB, {z = 9})
		txt(face, (slot.Type or "") .. " · " .. ((item and item.BonusText) or ""), UDim2.fromOffset(14, 154), UDim2.new(1, -140, 0, 18), 13, rgb("DCE4F0"), {z = 9})

		local price = slot.Price or 0
		local can = live and beli >= price
		local b, f = Kit.button(face, can and "gold" or "dark", UDim2.fromOffset(110, 40), {radius = 10, depth = 3, border = 2,
			anchor = Vector2.new(1, 0), pos = UDim2.new(1, -14, 0, 130), z = 9})
		local label = slot.Sold and "SOLD" or (can and fmt(price)) or ("NEED " .. fmt(price - beli))
		local brow = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 12}, f)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, brow)
		if can then Kit.image(brow, Assets.Icon.Beli, UDim2.fromOffset(22, 22), {z = 12}).LayoutOrder = 1 end
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 22), AutomaticSize = Enum.AutomaticSize.X, Text = label, Font = Kit.FONT_BOLD,
			TextSize = can and 15 or 13, TextColor3 = can and rgb("3A2205") or rgb("8A98B0"), LayoutOrder = 2, ZIndex = 12}, brow)
		if can then
			local slotIdx, name = i, slot.Name
			local function buy()
				act({Type = "BuyShopItem", SlotIndex = slotIdx})
				SFX.play("Coin")
			end
			b.MouseButton1Click:Connect(function()
				if refs.ShowModal then
					refs.ShowModal("Confirm Purchase", "Purchase " .. name .. " for " .. fmt(price) .. " Beli?", "Buy", buy)
				else
					buy()
				end
			end)
		elseif live then
			b.MouseButton1Click:Connect(function() SFX.play("Error") end)
		end
	end
	return true
end

return ShopView
