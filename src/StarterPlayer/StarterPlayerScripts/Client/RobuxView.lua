-- RobuxView.lua: the premium shop, ROBUX and GEMS tabs (redesign board Store.dc.html).
-- Robux buys prompt MarketplaceService with the ids in Monetization.lua (grants live in MarketplaceHandler);
-- gem buys fire BuyWithGems (prices copied from ActionGemShop, which stays authoritative).

local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt
local player = Players.LocalPlayer

local RobuxView = {}

-- display copy of ActionGemShop's tables
local GEM_PASS_PRICES = {["Auto Fish"] = 78, ["Extra Stash Slot"] = 100, ["2x Beli"] = 198, ["Fast Bloodline Timer"] = 198, ["+1 Crew Slot"] = 398,
	["VIP"] = 598, ["VIP+"] = 1198}
local GEM_PROD_PRICES = {["Bloodline Reroll x1"] = 50, ["Fruit Reroll x1"] = 50, ["Style Reroll x1"] = 50, ["Weapon Reroll x1"] = 50, ["Skip Tier"] = 50,
	["Small Beli Pack"] = 100}
local PASS_KEY = {["Auto Fish"] = "AutoFish", ["+1 Crew Slot"] = "ExtraCrewSlot", ["2x Beli"] = "DoubleBeli", ["Fast Bloodline Timer"] = "FastBloodlineTimer",
	["Extra Stash Slot"] = "ExtraStashSlot", ["VIP"] = "VIP", ["VIP+"] = "VIPPlus"}
-- what each pass really does on the server (Monetization descs promise VIP XP that nothing grants)
local PASS_INFO = {
	["Auto Fish"] = {"Casts for you whenever the rod is ready", Assets.Icon.Rod},
	["2x Beli"] = {"Double Beli from everything", Assets.Icon.Beli},
	["+1 Crew Slot"] = {"Bring a 4th crew member", Assets.Art.Crew, true},
	["Fast Bloodline Timer"] = {"Free Bloodline roll every 15 min, not 30", Assets.Icon.Timer},
	["Extra Stash Slot"] = {"Keep a second item safe", Assets.Icon.Crate},
	["VIP"] = {"Offline earnings up to 8h (free: 4h)", Assets.Icon.Premium},
	["VIP+"] = {"Offline earnings up to 12h (free: 4h)", Assets.Icon.Premium},
}
local PROD_ICON = {["Small Beli Pack"] = Assets.Icon.Beli, ["Fruit Reroll x1"] = Assets.Icon.FlameFruit, ["Skip Tier"] = Assets.Icon.Pass}

-- Robux prices live on Roblox; fetched once per id
local priceCache = {}
local function robuxPrice(id, infoType, onPrice)
	local p = priceCache[id]
	if p then onPrice(p); return end
	if p == false then return end
	task.spawn(function()
		local ok, info = pcall(function() return MarketplaceService:GetProductInfo(id, infoType) end)
		priceCache[id] = ok and info and info.PriceInRobux or false
		if priceCache[id] then onPrice(priceCache[id]) end
	end)
end

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, RichText = opts.rich or false, AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 8,
		TextTruncate = opts.wrap and Enum.TextTruncate.None or Enum.TextTruncate.AtEnd, LineHeight = opts.lh or 1}, parent)
end

local function iconImg(parent, id, size, pos, round, z)
	local img = Kit.image(parent, id, size, {pos = pos, anchor = Vector2.new(0, 0.5), z = z or 8})
	if round then -- the crew art is a scene; crop its top into a coin like the board
		img.ScaleType = Enum.ScaleType.Crop
		img.BackgroundColor3 = rgb("1E3256")
		img.BackgroundTransparency = 0
		Kit.corner(img, "full")
	end
	return img
end

-- small price button: green R$ (robux), sea gems, dark when not affordable, OWNED chip when bought
local function priceButton(parent, kind, size, pos, anchor, z)
	local style = kind == "robux" and "green" or kind == "gems" and "sea" or "dark"
	local b, f = Kit.button(parent, style, size, {radius = 9, depth = 3, border = 2, pos = pos, anchor = anchor, z = z})
	local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = z + 3}, f)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
		VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, row)
	local ink = kind == "robux" and rgb("06240F") or kind == "gems" and rgb("06262C") or rgb("8A98B0")
	return b, row, ink
end

local function ownedChip(parent, pos, anchor, z)
	local o = new("TextLabel", {BackgroundColor3 = rgb("163A2A"), Position = pos, AnchorPoint = anchor, Size = UDim2.fromOffset(84, 28), Text = "OWNED",
		Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.GREEN_T, ZIndex = z}, parent)
	Kit.corner(o, 8); Kit.stroke(o, rgb("1F6E3C"), 2)
	return o
end

local function rowLabel(row, text, color, ts, z)
	return new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X, Text = text,
		Font = Kit.FONT_BOLD, TextSize = ts or 13, TextColor3 = color, LayoutOrder = 2, ZIndex = z}, row)
end

function RobuxView.build(ctx, page)
	local State, refs, _live = ctx.State, ctx.refs, ctx._live
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "RobuxCanvas")
	local subPage = _live._robuxSubPage or "robux"
	local group = _live._robuxGroup or "passes"
	local gems = (State.Currency and State.Currency.Gems) or 0
	local passes = State.Gamepasses or {}
	local function refresh() if refs.RefreshCurrent then refs.RefreshCurrent() end end
	local function promptPass(id) if id then MarketplaceService:PromptGamePassPurchase(player, id) end end
	local function promptProduct(id) if id then MarketplaceService:PromptProductPurchase(player, id) end end
	local function gemBuy(name, label, price, category)
		if refs.ShowModal then
			refs.ShowModal("Buy " .. label .. "?", "This costs " .. price .. " gems.", "Buy", function()
				if refs.FireAction then refs.FireAction({Type = "BuyWithGems", Item = name, Category = category}) end
			end)
		end
	end

	-- title + ROBUX / GEMS
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 10), Size = UDim2.fromOffset(600, 48), ZIndex = 5}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, head)
	Kit.title(head, "SHOP", 40, C.GOLD, {size2 = UDim2.fromOffset(116, 44), z = 6}).LayoutOrder = 1
	for i, t in ipairs({{"robux", "ROBUX", "green", 100}, {"gems", "GEMS", "sea", 112}}) do
		local on = subPage == t[1]
		local b, f = Kit.button(head, on and t[3] or "dark", UDim2.fromOffset(t[4], 40), {radius = 10, depth = 4, z = 6})
		b.LayoutOrder = i + 1
		local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10}, f)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, row)
		if t[1] == "gems" then Kit.image(row, Assets.Icon.Gem, UDim2.fromOffset(22, 22), {z = 10}).LayoutOrder = 1 end
		rowLabel(row, t[2], on and (t[1] == "robux" and rgb("06240F") or rgb("06262C")) or C.TEXT, 14, 10)
		b.MouseButton1Click:Connect(function()
			if _live._robuxSubPage ~= t[1] then _live._robuxSubPage = t[1]; refresh() end
		end)
	end
	-- first-purchase bonus (MarketplaceHandler: developer products only, once)
	if subPage == "robux" and not State.FirstPurchaseBonus then
		local fp = txt(cv, "First bundle or item: +5 of every reroll + 50K Beli", UDim2.new(1, -40, 0, 20), UDim2.fromOffset(0, 28), 13, C.GOLD_T,
			{anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Center})
		fp.AutomaticSize = Enum.AutomaticSize.X
		fp.BackgroundColor3, fp.BackgroundTransparency = rgb("FFC440"), 0.88
		Kit.corner(fp, "full"); Kit.stroke(fp, rgb("6A4A10"), 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, fp)
	end

	if subPage == "robux" then
		-- featured: Captain's Bundle
		local feat = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Position = UDim2.fromOffset(40, 70), Size = UDim2.fromOffset(560, 246), ZIndex = 5,
			ClipsDescendants = true}, cv)
		Kit.corner(feat, 18); Kit.stroke(feat, C.GOLD, 3)
		new("UIGradient", {Color = ColorSequence.new(rgb("5A3A0E"), rgb("2A1806")), Rotation = 45}, feat)
		local rays = Kit.image(feat, Assets.Fx.Rays, UDim2.fromOffset(520, 520), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromOffset(448, 123), z = 5,
			color = rgb("FFD65A"), transparency = 0.75})
		TweenService:Create(rays, TweenInfo.new(40, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Rotation = 360}):Play()
		local tag = txt(feat, "BEST VALUE · SAVE 63%", UDim2.fromOffset(16, 14), UDim2.fromOffset(0, 20), 12, rgb("3A2205"), {z = 8})
		tag.AutomaticSize, tag.BackgroundColor3, tag.BackgroundTransparency = Enum.AutomaticSize.X, C.GOLD, 0
		Kit.corner(tag, 6)
		new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, tag)
		Kit.title(feat, "CAPTAIN'S BUNDLE", 40, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(440, 44), pos = UDim2.fromOffset(16, 40), z = 8})
		for i, line in ipairs({{Assets.Icon.Dice, "10 of every reroll"}, {Assets.Icon.Beli, "2x Beli forever"}, {Assets.Art.Crew, "4th crew slot", true}}) do
			iconImg(feat, line[1], UDim2.fromOffset(26, 26), UDim2.fromOffset(16, 104 + (i - 1) * 32), line[3], 8)
			txt(feat, line[2], UDim2.fromOffset(50, 94 + (i - 1) * 32), UDim2.fromOffset(240, 20), 15, C.TEXT, {z = 8})
		end
		local chest = Kit.image(feat, Assets.Icon.Crate, UDim2.fromOffset(170, 170), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -36, 0, 40), z = 7})
		Kit.bob(chest, 6, 1.5)
		local capId = PrototypeData.ProductIds and PrototypeData.ProductIds["Captain's Bundle"]
		local fb, frow, fink = priceButton(feat, "robux", UDim2.fromOffset(150, 46), UDim2.new(0, 16, 1, -16), Vector2.new(0, 1), 8)
		local fl = rowLabel(frow, "BUY", fink, 18, 11)
		if capId then
			robuxPrice(capId, Enum.InfoType.Product, function(p) if fl.Parent then fl.Text = "R$ " .. p end end)
			fb.MouseButton1Click:Connect(function() promptProduct(capId) end)
		end
		local shine = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.88, Size = UDim2.fromOffset(50, 360), Position = UDim2.fromOffset(-120, -60),
			Rotation = 20, BorderSizePixel = 0, ZIndex = 9}, feat)
		task.spawn(function()
			while shine.Parent do
				shine.Position = UDim2.fromOffset(-120, -60)
				TweenService:Create(shine, TweenInfo.new(1.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut), {Position = UDim2.fromOffset(700, -60)}):Play()
				task.wait(3.2)
			end
		end)

		-- the other two bundles (contents as granted by MarketplaceHandler)
		local others = {
			{"Starter Bundle", "STARTER BUNDLE", "5 Bloodline rerolls · 5K Beli · Auto Fish pass", "SAVE 37%", Assets.Icon.Rod, rgb("1E3050"), rgb("0E182C")},
			{"Open Waters Bundle", "OPEN WATERS BUNDLE", "25 of every reroll · all 7 game passes (not Battle Pass)", "SAVE 62%", Assets.Art.Ship, rgb("281C50"), rgb("140E2C")},
		}
		for i, o in ipairs(others) do
			local _, face = Kit.card(cv, UDim2.new(1, -656, 0, 117), {pos = UDim2.fromOffset(616, 70 + (i - 1) * 129), z = 5, top = o[6], bottom = o[7]})
			Kit.image(face, o[5], UDim2.fromOffset(76, 76), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 14, 0.5, 0), z = 8})
			Kit.title(face, o[2], 22, Color3.new(1, 1, 1), {size2 = UDim2.new(1, -240, 0, 26), pos = UDim2.fromOffset(102, 22), z = 8})
			txt(face, o[3], UDim2.fromOffset(102, 52), UDim2.new(1, -240, 0, 34), 13, C.SOFT, {font = Kit.FONT_SEMI, wrap = true, ya = Enum.TextYAlignment.Top, z = 8})
			txt(face, o[4], UDim2.fromOffset(102, 86), UDim2.fromOffset(120, 16), 12, C.GOLD_T, {z = 8})
			local id = PrototypeData.ProductIds and PrototypeData.ProductIds[o[1]]
			local b, row, ink = priceButton(face, "robux", UDim2.fromOffset(104, 36), UDim2.new(1, -14, 0.5, -2), Vector2.new(1, 0.5), 8)
			local l = rowLabel(row, "BUY", ink, 14, 11)
			if id then
				robuxPrice(id, Enum.InfoType.Product, function(p) if l.Parent then l.Text = "R$ " .. p end end)
				b.MouseButton1Click:Connect(function() promptProduct(id) end)
			end
		end
	else
		-- gems hero + where bundles went
		local _, hero = Kit.card(cv, UDim2.fromOffset(560, 246), {pos = UDim2.fromOffset(40, 70), z = 5, radius = 18, top = rgb("143A48"), bottom = rgb("0A1C26"),
			border = rgb("06343C"), borderWidth = 3})
		local rays = Kit.image(hero, Assets.Fx.Rays, UDim2.fromOffset(420, 420), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(1, -120, 0.5, 0), z = 6,
			color = C.SEA_T, transparency = 0.8})
		TweenService:Create(rays, TweenInfo.new(40, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Rotation = 360}):Play()
		local gem = Kit.image(hero, Assets.Icon.Gem, UDim2.fromOffset(160, 160), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(1, -120, 0.5, 0), z = 7})
		Kit.bob(gem, 6, 1.5)
		txt(hero, "YOUR GEMS", UDim2.fromOffset(18, 18), UDim2.fromOffset(200, 16), 12, C.SUB)
		Kit.title(hero, fmt(gems), 56, C.GEM_T, {size2 = UDim2.fromOffset(320, 60), pos = UDim2.fromOffset(18, 40), z = 8})
		txt(hero, "You earn 1 gem for every minute you play. Spend them on any game pass or item below, no Robux needed.",
			UDim2.fromOffset(18, 110), UDim2.fromOffset(320, 60), 14, C.SOFT, {wrap = true, font = Kit.FONT_SEMI, ya = Enum.TextYAlignment.Top})
		local _, side = Kit.card(cv, UDim2.new(1, -656, 0, 246), {pos = UDim2.fromOffset(616, 70), z = 5})
		Kit.title(side, "BUNDLES", 22, C.GOLD_T, {size2 = UDim2.new(1, -28, 0, 26), pos = UDim2.fromOffset(14, 16), z = 8})
		txt(side, "Bundles are Robux only. They hold the biggest savings: rerolls, passes and the 4th crew slot together.", UDim2.fromOffset(14, 50),
			UDim2.new(1, -28, 0, 60), 14, C.SOFT, {wrap = true, font = Kit.FONT_SEMI, ya = Enum.TextYAlignment.Top})
		local b, f = Kit.button(side, "gold", UDim2.new(1, -28, 0, 44), {radius = 10, depth = 4, anchor = Vector2.new(0, 1), pos = UDim2.new(0, 14, 1, -20), z = 8})
		txt(f, "SEE BUNDLES", UDim2.new(), UDim2.fromScale(1, 1), 15, rgb("3A2205"), {xa = Enum.TextXAlignment.Center, z = 11})
		b.MouseButton1Click:Connect(function() _live._robuxSubPage = "robux"; refresh() end)
	end

	-- lower section: GAME PASSES / ITEMS / SUPPORT
	local caps = {passes = "YOURS FOREVER", items = subPage == "robux" and "ONE-TIME BOOSTS" or "ONE-TIME BOOSTS · PAID IN GEMS", support = "KEEPS THE GAME SAILING"}
	local chips = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 326), Size = UDim2.fromOffset(0, 28), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	for i, g in ipairs({{"passes", "GAME PASSES"}, {"items", "ITEMS"}, {"support", "SUPPORT"}}) do
		local on = g[1] == group
		local b = new("TextButton", {AutoButtonColor = false, BackgroundColor3 = C.GOLD, BackgroundTransparency = on and 0.82 or 1, Size = UDim2.fromOffset(0, 28),
			AutomaticSize = Enum.AutomaticSize.X, Text = g[2], Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = on and Color3.new(1, 1, 1) or C.SOFT, LayoutOrder = i, ZIndex = 7}, chips)
		Kit.corner(b, "full"); Kit.stroke(b, on and C.GOLD or rgb("2C4570"), 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, b)
		b.MouseButton1Click:Connect(function()
			if _live._robuxGroup ~= g[1] then _live._robuxGroup = g[1]; refresh() end
		end)
	end
	local capL = txt(chips, caps[group], UDim2.new(), UDim2.fromOffset(0, 28), 12, C.SUB, {z = 7})
	capL.AutomaticSize, capL.LayoutOrder = Enum.AutomaticSize.X, 9
	new("UIPadding", {PaddingLeft = UDim.new(0, 8)}, capL)

	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 364), Size = UDim2.new(1, -80, 0, 204), ZIndex = 5}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(0.25, -8, 0, 96), CellPadding = UDim2.fromOffset(10, 10), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	local function tile(i, icon, round, name, fx)
		local cell = new("Frame", {BackgroundTransparency = 1, LayoutOrder = i, ZIndex = 6}, grid)
		local _, face = Kit.card(cell, UDim2.new(1, 0, 1, -4), {z = 6, radius = 12})
		iconImg(face, icon, UDim2.fromOffset(round and 48 or 56, round and 48 or 56), UDim2.new(0, round and 16 or 12, 0.5, 0), round, 9)
		txt(face, name, UDim2.fromOffset(76, 8), UDim2.new(1, -86, 0, 20), 15, C.TEXT, {z = 9})
		txt(face, fx, UDim2.fromOffset(76, 28), UDim2.new(1, -86, 0, 30), 12, C.SOFT, {font = Kit.FONT_SEMI, wrap = true, ya = Enum.TextYAlignment.Top, lh = 0.95, z = 9})
		return face
	end
	local function tileButton(face, kind, label, onClick)
		local b, row, ink = priceButton(face, kind, UDim2.fromOffset(84, 26), UDim2.fromOffset(76, 60), Vector2.zero, 9)
		if kind == "gems" or (kind == "dark" and subPage == "gems") then Kit.image(row, Assets.Icon.Gem, UDim2.fromOffset(18, 18), {z = 12}).LayoutOrder = 1 end
		local l = rowLabel(row, label, ink, 12, 12)
		if onClick then b.MouseButton1Click:Connect(onClick) end
		return l
	end

	if group == "passes" then
		local i = 0
		for _, pass in ipairs(PrototypeData.Gamepasses or {}) do
			local info = PASS_INFO[pass.Name] or {pass.Desc, Assets.Icon.Pass}
			local owned = passes[PASS_KEY[pass.Name]] == true
			if subPage == "gems" and not GEM_PASS_PRICES[pass.Name] then continue end
			i += 1
			local face = tile(i, info[2], info[3], pass.Name, info[1])
			if pass.Name == "VIP+" then face:FindFirstChild("Image").ImageColor3 = rgb("D2A8FF") end
			if owned then
				ownedChip(face, UDim2.fromOffset(76, 60), Vector2.zero, 9)
			elseif subPage == "robux" then
				local id = PrototypeData.GamepassIds and PrototypeData.GamepassIds[pass.Name]
				local l = tileButton(face, "robux", "BUY", function() promptPass(id) end)
				if id then robuxPrice(id, Enum.InfoType.GamePass, function(p) if l.Parent then l.Text = "R$ " .. p end end) end
			else
				local price = GEM_PASS_PRICES[pass.Name]
				tileButton(face, gems >= price and "gems" or "dark", tostring(price), function() gemBuy(pass.Name, pass.Name, price, "Gamepass") end)
			end
		end
		-- Battle Pass Premium is a pass too; same server action as the Battle Pass page
		if subPage == "robux" then
			local face = tile(i + 1, Assets.Icon.Pass, false, "Battle Pass Premium", "Gold reward track and +25% pass XP")
			if State.BattlePassPremium then
				ownedChip(face, UDim2.fromOffset(76, 60), Vector2.zero, 9)
			else
				local id = PrototypeData.GamepassIds and PrototypeData.GamepassIds["BattlePassPremium"]
				local l = tileButton(face, "robux", "BUY", function() if refs.FireAction then refs.FireAction({Type = "BuyBattlePassPremium"}) end end)
				if id then robuxPrice(id, Enum.InfoType.GamePass, function(p) if l.Parent then l.Text = "R$ " .. p end end) end
			end
		end
	elseif group == "items" then
		local i = 0
		for _, prod in ipairs(PrototypeData.Products or {}) do
			local id = PrototypeData.ProductIds and PrototypeData.ProductIds[prod.Name]
			-- Skip Tier has no product id under this name, so it was never buyable with Robux here
			if subPage == "robux" and not id then continue end
			if subPage == "gems" and not GEM_PROD_PRICES[prod.Name] then continue end
			i += 1
			local label = prod.DisplayName or prod.Name
			local face = tile(i, PROD_ICON[prod.Name] or Assets.Icon.Dice, false, label, prod.Desc)
			if subPage == "robux" then
				local l = tileButton(face, "robux", "BUY", function() promptProduct(id) end)
				robuxPrice(id, Enum.InfoType.Product, function(p) if l.Parent then l.Text = "R$ " .. p end end)
			else
				local price = GEM_PROD_PRICES[prod.Name]
				tileButton(face, gems >= price and "gems" or "dark", tostring(price), function() gemBuy(prod.Name, label, price, "Product") end)
			end
		end
	else
		for i, d in ipairs({{"Small Donation", "Small tip", "A thank-you to the crew"}, {"Medium Donation", "Big tip", "You're a legend"}}) do
			local face = tile(i, Assets.Icon.Premium, false, d[2], d[3] .. ". Grants nothing in game.")
			local id = PrototypeData.ProductIds and PrototypeData.ProductIds[d[1]]
			local l = tileButton(face, "robux", "TIP", function() promptProduct(id) end)
			if id then robuxPrice(id, Enum.InfoType.Product, function(p) if l.Parent then l.Text = "R$ " .. p end end) end
		end
		-- promo code + discord span the last two cells
		local cell = new("Frame", {BackgroundTransparency = 1, LayoutOrder = 3, ZIndex = 6}, grid)
		local _, face = Kit.card(cell, UDim2.new(1, 0, 1, -4), {z = 6, radius = 12})
		txt(face, "PROMO CODE", UDim2.fromOffset(12, 8), UDim2.new(1, -24, 0, 16), 12, C.SUB, {z = 9})
		local box = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(12, 30), Size = UDim2.new(1, -24, 0, 26), ZIndex = 9}, face)
		Kit.corner(box, 8); Kit.stroke(box, rgb("2C4570"), 2)
		local input = new("TextBox", {Name = "PromoCodeInput", BackgroundTransparency = 1, Position = UDim2.fromOffset(8, 0), Size = UDim2.new(1, -16, 1, 0),
			Text = _live.promoCodeText or "", PlaceholderText = "Enter code", PlaceholderColor3 = rgb("6A7A96"), Font = Kit.FONT_BOLD, TextSize = 14,
			TextColor3 = Color3.new(1, 1, 1), TextXAlignment = Enum.TextXAlignment.Left, ClearTextOnFocus = false, ZIndex = 10}, box)
		input:GetPropertyChangedSignal("Text"):Connect(function() _live.promoCodeText = input.Text end)
		local rb, rf = Kit.button(face, "gold", UDim2.new(1, -24, 0, 24), {radius = 8, depth = 2, border = 2, pos = UDim2.fromOffset(12, 62), z = 9})
		txt(rf, "REDEEM", UDim2.new(), UDim2.fromScale(1, 1), 12, rgb("3A2205"), {xa = Enum.TextXAlignment.Center, z = 12})
		rb.MouseButton1Click:Connect(function()
			if refs.FireAction then
				refs.FireAction({Type = "RedeemCode", Code = input.Text})
				input.Text = ""
				_live.promoCodeText = ""
			end
		end)
		local dcell = new("Frame", {BackgroundTransparency = 1, LayoutOrder = 4, ZIndex = 6}, grid)
		local d = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.new(1, 0, 1, -4), ZIndex = 7}, dcell)
		Kit.corner(d, 12); Kit.stroke(d, rgb("1E2470"), 3)
		Kit.vgradient(d, rgb("7A86FF"), rgb("4752C4"))
		txt(d, "JOIN THE DISCORD", UDim2.fromOffset(12, 16), UDim2.new(1, -24, 0, 20), 15, Color3.new(1, 1, 1), {z = 9})
		txt(d, "discord.gg/MfPBzW5tNu", UDim2.fromOffset(12, 40), UDim2.new(1, -24, 0, 18), 14, rgb("E4E8FF"), {z = 9})
		txt(d, "Updates and bug reports", UDim2.fromOffset(12, 60), UDim2.new(1, -24, 0, 16), 12, rgb("C8CEFF"), {font = Kit.FONT_SEMI, z = 9})
	end
	return true
end

return RobuxView
