-- GearView.lua: the Gear page, LOADOUT tab (redesign board Equipment.dc.html).
-- Your avatar with the four gear slots around it, total bonuses, and the vault list with slot filters.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local player = Players.LocalPlayer

local GearView = {}

local SLOTS = {"Hat", "Armor", "Boots", "Accessory"}
-- card spots around the avatar (board positions, section-relative)
local SPOT = {Hat = UDim2.fromOffset(0, 24), Armor = UDim2.fromOffset(0, 150), Boots = UDim2.fromOffset(0, 276), Accessory = UDim2.new(1, -220, 0, 150)}
local RARITY = {Common = rgb("B4BCC8"), Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"), Legendary = rgb("FFC040"),
	Mythical = rgb("FF5C82"), Secret = Color3.new(1, 1, 1)}
local BONUS = { -- key -> {label, is fraction}
	{"DMGMult", "DMG", true, rgb("FF8A8E"), rgb("6A1A1E")}, {"HPMult", "HP", true, C.GREEN_T, rgb("1F6E3C")},
	{"CritBonus", "Crit", false, C.GOLD_T, rgb("6A4A10")}, {"DodgeBonus", "Dodge", false, C.SEA_T, rgb("1E8E98")},
	{"DefenseBonus", "DEF", false, C.SOFT, rgb("2C4570")}, {"AntiDodgeBonus", "Anti-dodge", false, C.SOFT, rgb("2C4570")},
	{"SpeedBonus", "SPD", false, rgb("B983FF"), rgb("3E1478")},
}
local EQUIP_COOLDOWN = 0.5
local lastEquip = 0

local function itemData(name)
	if not name then return nil end
	for _, it in ipairs(PrototypeData.Equipment or {}) do if it.Name == name then return it end end
	return nil
end

-- live avatar clone in a ViewportFrame, facing the camera
local function avatar(parent, size, pos)
	local vp = new("ViewportFrame", {BackgroundTransparency = 1, Size = size, Position = pos, ZIndex = 5, Ambient = Color3.fromRGB(170, 170, 185),
		LightColor = Color3.fromRGB(255, 244, 230), LightDirection = Vector3.new(-0.6, -1, -0.5)}, parent)
	local ok = pcall(function()
		local char = player.Character
		char.Archivable = true
		local clone = char:Clone()
		for _, x in ipairs(clone:GetDescendants()) do
			if x:IsA("Script") or x:IsA("LocalScript") or x:IsA("Sound") or x:IsA("BillboardGui") or x:IsA("SurfaceGui") then x:Destroy() elseif x:IsA("BasePart") then x.Anchored = true end
		end
		local wm = new("WorldModel", {}, vp)
		clone.Parent = wm
		clone:PivotTo(CFrame.Angles(0, math.rad(200), 0))
		local cf, sz = clone:GetBoundingBox()
		local cam = new("Camera", {FieldOfView = 30}, vp)
		cam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(0, 0, (sz.Y / 2) / math.tan(math.rad(15)) * 1.08), cf.Position)
		vp.CurrentCamera = cam
	end)
	if not ok then vp:Destroy() end
	return vp
end

local function fmtBonus(key, v, frac)
	if frac then return "+" .. math.floor(v * 100 + 0.5) .. "%" end
	return "+" .. (math.floor(v * 10 + 0.5) / 10) .. (key == "SpeedBonus" and "" or "%")
end

function GearView.build(ctx, page)
	local State, refs = ctx.State, ctx.refs
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "GearCanvas")
	local equipped = (State.Equipment and State.Equipment.Equipped) or {}
	local owned = (State.Inventory and State.Inventory.EquipmentOwned) or {}
	local filter = refs._equipFilter or "All"
	local function act(t) if refs.FireAction then refs.FireAction(t) end end

	-- title + LOADOUT / SHOP
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 10), Size = UDim2.fromOffset(600, 48), ZIndex = 5}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, head)
	local t = Kit.title(head, "GEAR", 40, C.SEA_T, {size2 = UDim2.fromOffset(120, 44), z = 6})
	t.LayoutOrder = 1
	for i, tab in ipairs({{"LOADOUT", "sea"}, {"SHOP", "dark"}}) do
		local b, f = Kit.button(head, tab[2], UDim2.fromOffset(110, 38), {radius = 10, depth = 4, z = 6})
		b.LayoutOrder = i + 1
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = tab[1], Font = Kit.FONT_BOLD, TextSize = 14,
			TextColor3 = tab[2] == "sea" and rgb("06262C") or C.TEXT, ZIndex = 10}, f)
		if tab[1] == "SHOP" then b.MouseButton1Click:Connect(function() if refs.NavNavigate then refs.NavNavigate("Shop") end end) end
	end

	-- loadout: avatar + slot cards + totals
	local sec = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 68), Size = UDim2.fromOffset(660, 500), ZIndex = 4}, cv)
	local glow = new("Frame", {BackgroundColor3 = rgb("28C8D2"), BackgroundTransparency = 0.6, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(330, 360),
		Size = UDim2.fromOffset(200, 50), ZIndex = 4, BorderSizePixel = 0}, sec)
	Kit.corner(glow, "full")
	Kit.fade(glow, 0, {{0, 1}, {0.3, 0.55}, {0.5, 0.4}, {0.7, 0.55}, {1, 1}})
	local ring = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(330, 40), Size = UDim2.fromOffset(280, 280), ZIndex = 4}, sec)
	Kit.corner(ring, "full")
	new("UIStroke", {Color = rgb("28C8D2"), Thickness = 2, Transparency = 0.6}, ring)
	local av = avatar(sec, UDim2.fromOffset(220, 330), UDim2.fromOffset(220, 30))
	if av.Parent then Kit.bob(av, 4, 1.5) end

	local totals = {}
	for _, slot in ipairs(SLOTS) do
		local item = itemData(equipped[slot])
		local col = item and RARITY[item.Rarity] or rgb("2C4570")
		local holder, face = Kit.card(sec, UDim2.fromOffset(220, 104), {pos = SPOT[slot], z = 6, top = rgb("142C40"), bottom = rgb("0A1624"), border = col})
		if item then
			for _, b in ipairs(BONUS) do totals[b[1]] = (totals[b[1]] or 0) + ((item.Bonuses or {})[b[1]] or 0) end
		end
		Kit.image(face, Assets.Icon[slot], UDim2.fromOffset(60, 60), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 10, 0.5, 0), z = 8,
			transparency = item and 0 or 0.6})
		local function lbl(text, y, size, color, font)
			new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(80, y), Size = UDim2.fromOffset(132, size + 4), Text = text, Font = font or Kit.FONT_BOLD,
				TextSize = size, TextColor3 = color, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 8}, face)
		end
		lbl(slot:upper(), 12, 11, C.SUB)
		lbl(item and item.Name or "Empty", 28, 15, item and C.TEXT or C.SUB)
		if item then
			lbl(item.Rarity:upper(), 50, 12, col)
			lbl(item.BonusText or "", 68, 12, rgb("DCE4F0"), Kit.FONT_SEMI)
			-- take it off
			local x = new("TextButton", {AutoButtonColor = false, BackgroundColor3 = rgb("1A2A46"), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -6, 0, 6),
				Size = UDim2.fromOffset(22, 22), Text = "×", Font = Kit.FONT_BOLD, TextSize = 16, TextColor3 = C.RED_T, ZIndex = 9}, face)
			Kit.corner(x, 6); Kit.stroke(x, C.DEEP, 2)
			x.MouseButton1Click:Connect(function() act({Type = "UnequipItem", Slot = slot}) end)
		end
		local _ = holder
	end
	local chips = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -6), Size = UDim2.fromOffset(0, 30),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6}, sec)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	for i, b in ipairs(BONUS) do
		local v = totals[b[1]] or 0
		if v > 0 then
			local c = new("TextLabel", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.15, Size = UDim2.fromOffset(0, 28), AutomaticSize = Enum.AutomaticSize.X,
				Text = fmtBonus(b[1], v, b[3]) .. " " .. b[2], Font = Kit.FONT_BOLD, TextSize = 14, TextColor3 = b[4], LayoutOrder = i, ZIndex = 7}, chips)
			Kit.corner(c, "full"); Kit.stroke(c, b[5], 2)
			new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, c)
		end
	end

	-- vault
	local _, vface = Kit.card(cv, UDim2.fromOffset(520, 540), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 20), z = 4})
	local items = {}
	for _, name in ipairs(owned) do
		local it = itemData(name)
		if it and (filter == "All" or it.Slot == filter) then table.insert(items, it) end
	end
	local RANK = {Secret = 7, Mythical = 6, Legendary = 5, Epic = 4, Rare = 3, Uncommon = 2, Common = 1}
	table.sort(items, function(a, b)
		local ea, eb = equipped[a.Slot] == a.Name, equipped[b.Slot] == b.Name
		if ea ~= eb then return ea end
		return (RANK[a.Rarity] or 0) > (RANK[b.Rarity] or 0)
	end)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 16), Size = UDim2.fromOffset(140, 16), Text = "VAULT · " .. #owned .. " ITEMS",
		Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8}, vface)
	local fl = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -14, 0, 10), Size = UDim2.fromOffset(0, 28),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 8}, vface)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, fl)
	for i, f in ipairs({"All", "Hat", "Armor", "Boots", "Accessory"}) do
		local on = f == filter
		local b = new("TextButton", {AutoButtonColor = false, BackgroundColor3 = rgb("7FE3EA"), BackgroundTransparency = on and 0.82 or 1, Size = UDim2.fromOffset(0, 28),
			AutomaticSize = Enum.AutomaticSize.X, Text = f:upper(), Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = on and Color3.new(1, 1, 1) or C.SOFT, LayoutOrder = i, ZIndex = 9}, fl)
		Kit.corner(b, "full"); Kit.stroke(b, on and rgb("7FE3EA") or rgb("2C4570"), 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10)}, b)
		b.MouseButton1Click:Connect(function()
			refs._equipFilter = f
			if refs.RefreshCurrent then refs.RefreshCurrent() end
		end)
	end
	local list = new("ScrollingFrame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 48), Size = UDim2.new(1, -28, 1, -62), CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 4, ScrollBarImageColor3 = rgb("2C4570"), BorderSizePixel = 0, ZIndex = 8}, vface)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, list)
	new("UIPadding", {PaddingRight = UDim.new(0, 8)}, list)
	if #items == 0 then
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 60), Text = "No gear here yet. Buy some in the shop or find it in fights, fishing and dungeons.",
			TextWrapped = true, Font = Kit.FONT_SEMI, TextSize = 14, TextColor3 = C.SUB, ZIndex = 9}, list)
	end
	for i, it in ipairs(items) do
		local on = equipped[it.Slot] == it.Name
		local row = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Size = UDim2.new(1, 0, 0, 62), LayoutOrder = i, ZIndex = 9}, list)
		Kit.corner(row, 10); Kit.stroke(row, on and rgb("1F6E3C") or rgb("22324F"), 2)
		Kit.image(row, Assets.Icon[it.Slot], UDim2.fromOffset(48, 48), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 8, 0.5, 0), z = 10})
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(66, 12), Size = UDim2.new(1, -290, 0, 18), Text = it.Name, Font = Kit.FONT_BOLD, TextSize = 15,
			TextColor3 = C.TEXT, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 10}, row)
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(66, 32), Size = UDim2.new(1, -290, 0, 16), RichText = true,
			Text = ('<font color="#%s"><b>%s</b></font> · %s · %s'):format((RARITY[it.Rarity] or C.SUB):ToHex(), it.Rarity, it.Slot, it.Source or "?"),
			Font = Kit.FONT_SEMI, TextSize = 12, TextColor3 = C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 10}, row)
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -86, 0.5, 0), Size = UDim2.fromOffset(130, 30),
			Text = it.BonusText or "", TextWrapped = true, Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = rgb("DCE4F0"), TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 10}, row)
		if on then
			new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -8, 0.5, 0), Size = UDim2.fromOffset(70, 20), Text = "EQUIPPED",
				Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = C.GREEN_T, ZIndex = 10}, row)
		else
			local b, f = Kit.button(row, "sea", UDim2.fromOffset(70, 32), {radius = 8, depth = 2, anchor = Vector2.new(1, 0.5), pos = UDim2.new(1, -8, 0.5, -1), z = 10, border = 2})
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "EQUIP", Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = rgb("06262C"), ZIndex = 13}, f)
			b.MouseButton1Click:Connect(function()
				if os.clock() - lastEquip < EQUIP_COOLDOWN then return end -- spamming equip used to drop gear
				lastEquip = os.clock()
				act({Type = "EquipItem", ItemName = it.Name})
			end)
		end
	end
	return true
end

return GearView
