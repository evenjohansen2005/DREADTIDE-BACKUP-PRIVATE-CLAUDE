-- BattlePassView.lua: the Battle Pass page (redesign board BattlePass.dc.html): season banner, free/premium track of all tiers, XP sources.
-- Tiers come from LiveContent.BattlePass; claims mirror ActionMisc (BattlePassClaimed[tier]: bit 1 = free, bit 2 = premium, legacy timestamps = both).

local TweenService = game:GetService("TweenService")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local DailyView = require(script.Parent:WaitForChild("DailyView"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local txt, short = DailyView.txt, DailyView.short

local BattlePassView = {}

local COL, GAP = 128, 10 -- tier column width and gap in the track
local BOX_H = 122
local KINDS = {{"BloodlineRerolls", "Bloodline"}, {"StyleRerolls", "Style"}, {"FruitRerolls", "Fruit"}, {"WeaponRerolls", "Weapon"}}
local _skipPrice -- Robux price of the SkipTier product, fetched once

local function comma(n)
	local s = tostring(math.floor(n))
	repeat local k; s, k = s:gsub("^(%d+)(%d%d%d)", "%1,%2") until k == 0
	return s
end

-- BattlePassClaimed[t]: 0/nil none, 1 free, 2 premium, 3 both, >3 legacy timestamp = both
local function claimState(claimed, t)
	return math.min(claimed[t] or claimed[tostring(t)] or 0, 3)
end

-- reward table -> short text and icon, e.g. "1M + all 2", "750K Beli", "2 Style + 1 Bloodline"
local function describe(rw, n)
	rw = rw or {}
	local first, same, parts = rw[KINDS[1][1]] or 0, true, {}
	for _, k in ipairs(KINDS) do
		if (rw[k[1]] or 0) ~= first then same = false end
		if (rw[k[1]] or 0) > 0 then table.insert(parts, rw[k[1]] .. " " .. k[2]) end
	end
	local rolls = (same and first > 0) and ("all " .. first) or table.concat(parts, " + ")
	local beli = rw.Beli and rw.Beli > 0 and short(rw.Beli) or nil
	if beli and rolls ~= "" then return beli .. " + " .. rolls, n % 5 == 0 and Assets.Icon.Crate or Assets.Icon.Daily end
	if beli then return beli .. " Beli", Assets.Icon.Beli end
	return rolls, Assets.Icon.Dice
end

-- small padlock drawn from frames (board svg)
local function lock(parent, z)
	local l = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -6, 0, 6), Size = UDim2.fromOffset(14, 16), ZIndex = z}, parent)
	local shackle = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(3, 0), Size = UDim2.fromOffset(8, 10), ZIndex = z}, l)
	Kit.corner(shackle, "full")
	new("UIStroke", {Color = C.GOLD, Thickness = 2}, shackle)
	local body = new("Frame", {BackgroundColor3 = C.GOLD, Position = UDim2.fromOffset(1, 7), Size = UDim2.fromOffset(12, 9), ZIndex = z + 1}, l)
	Kit.corner(body, 2)
end

local function breathe(stroke, glowColor)
	stroke.Color = glowColor
	TweenService:Create(stroke, TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {Transparency = 0.6}):Play()
end

-- one reward box; state: "claimed" | "ready" | "locked"
local function rewardBox(parent, y, n, rw, premium, state, hasPremium, onClaim)
	local text, icon = describe(rw, n)
	local big = n % 10 == 0
	local box = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.3,
		Position = UDim2.fromOffset(0, y), Size = UDim2.new(1, 0, 0, BOX_H), ZIndex = 7, Active = state == "ready", Name = premium and "Premium" or "Free"}, parent)
	Kit.corner(box, 12)
	local st = Kit.stroke(box, rgb("22324F"), 2)
	if premium then
		box.BackgroundColor3, box.BackgroundTransparency = Color3.new(1, 1, 1), 0
		new("UIGradient", {Rotation = 90, Color = ColorSequence.new(rgb("FFC440"), rgb("3C280A")),
			Transparency = NumberSequence.new(0.82, 0.3)}, box)
		st.Color = big and C.GOLD or rgb("6A4A10")
	elseif state == "ready" then
		box.BackgroundColor3, box.BackgroundTransparency, st.Color = C.GREEN, 0.85, rgb("0A3A1C")
	elseif state == "claimed" then
		st.Color = rgb("1F6E3C")
	elseif big then
		box.BackgroundColor3, box.BackgroundTransparency, st.Color = rgb("AF5AFF"), 0.86, rgb("6A2AB8")
	end
	if state == "ready" then breathe(st, premium and C.GOLD or C.GREEN) end

	local col = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 8}, box)
	new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, col)
	new("UIListLayout", {HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center,
		Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, col)
	local dim = state == "claimed" or (premium and not hasPremium)
	local img = Kit.image(col, icon, UDim2.fromOffset(50, 46), {z = 9, transparency = state == "claimed" and 0.5 or 0})
	img.LayoutOrder = 1
	local t = txt(col, text, UDim2.new(), UDim2.new(1, 0, 0, 30), 12, dim and C.SUB or C.TEXT, {xa = Enum.TextXAlignment.Center, wrap = true, order = 2, z = 9})
	t.LineHeight = 0.95
	if state == "claimed" then
		txt(col, "CLAIMED", UDim2.new(), UDim2.new(1, 0, 0, 14), 10, C.GREEN_T, {xa = Enum.TextXAlignment.Center, order = 3, z = 9})
	elseif state == "ready" then
		local chip = new("TextLabel", {BackgroundColor3 = premium and C.GOLD or rgb("4CD67E"), Size = UDim2.fromOffset(0, 16), AutomaticSize = Enum.AutomaticSize.X,
			Text = "CLAIM", Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = premium and rgb("3A2205") or rgb("06240F"), LayoutOrder = 3, ZIndex = 9}, col)
		Kit.corner(chip, 5)
		new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, chip)
		box.MouseButton1Click:Connect(onClaim)
	end
	if premium and not hasPremium then lock(box, 10) end
	return box
end

local function banner(ctx, cv, bp, tier, xp, maxTier, xpPer)
	local State, refs = ctx.State, ctx.refs
	local hasPremium = State.BattlePassPremium == true
	local sec = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 66), Size = UDim2.new(1, -80, 0, 150), ZIndex = 4, Name = "Season"}, cv)
	Kit.image(sec, Assets.Art.Ship, UDim2.fromOffset(130, 130), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 0, 0.5, 0), z = 5})

	local endTime = bp.SeasonEndTime or bp.EndTime
	local daysLeft = endTime and math.floor((endTime - os.time()) / 86400) or -1
	local cap = "SEASON " .. (bp.Season or 1) .. (daysLeft > 0 and (" · " .. daysLeft .. (daysLeft == 1 and " DAY LEFT" or " DAYS LEFT")) or "")
	txt(sec, cap, UDim2.fromOffset(150, 20), UDim2.fromOffset(400, 16), 12, rgb("FFE7A0"), {z = 6})
	Kit.title(sec, string.upper(bp.Name or "Battle Pass"), 56, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(600, 56), pos = UDim2.fromOffset(150, 38), z = 6})
	local row = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(150, 102), Size = UDim2.fromOffset(600, 28), ZIndex = 6}, sec)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 10),
		SortOrder = Enum.SortOrder.LayoutOrder}, row)
	local tl = Kit.title(row, "TIER " .. tier, 22, C.GOLD, {size2 = UDim2.fromOffset(0, 28), auto = Enum.AutomaticSize.X, z = 7})
	tl.LayoutOrder = 1
	local maxed = tier >= maxTier
	local b = new("Frame", {BackgroundColor3 = rgb("0A1222"), Size = UDim2.fromOffset(300, 14), LayoutOrder = 2, ZIndex = 7, ClipsDescendants = true}, row)
	Kit.corner(b, "full"); Kit.stroke(b, C.DEEP, 2)
	local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(maxed and 1 or math.clamp(xp / xpPer, 0, 1), 1), ZIndex = 8, BorderSizePixel = 0}, b)
	Kit.corner(fill, "full")
	Kit.vgradient(fill, rgb("FFE07A"), rgb("E89A1C"))
	txt(row, maxed and "Max tier reached" or (comma(xp) .. " / " .. comma(xpPer) .. " XP"), UDim2.new(), UDim2.fromOffset(0, 28), 13, rgb("DCE4F0"),
		{order = 3, z = 7}).AutomaticSize = Enum.AutomaticSize.X

	-- right: premium + skip
	local right = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, 0, 0.5, 0), Size = UDim2.fromOffset(330, 112), ZIndex = 5}, sec)
	if hasPremium then
		local p = new("Frame", {BackgroundColor3 = rgb("2A1E08"), BackgroundTransparency = 0.15, Size = UDim2.fromOffset(330, 60), ZIndex = 6}, right)
		Kit.corner(p, 12); Kit.stroke(p, C.GOLD, 3)
		Kit.image(p, Assets.Icon.Premium, UDim2.fromOffset(40, 40), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 18, 0.5, 0), z = 7})
		Kit.title(p, "PREMIUM ACTIVE", 22, C.GOLD, {size2 = UDim2.fromOffset(240, 26), pos = UDim2.fromOffset(68, 7), z = 7})
		txt(p, "Gold rewards unlocked · +25% pass XP", UDim2.fromOffset(68, 34), UDim2.fromOffset(250, 16), 12, rgb("FFE7A0"), {z = 7})
	else
		local btn, f = Kit.button(right, "gold", UDim2.fromOffset(330, 60), {z = 6})
		Kit.image(f, Assets.Icon.Premium, UDim2.fromOffset(40, 40), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 18, 0.5, 0), z = 10})
		Kit.title(f, "GO PREMIUM", 22, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(240, 26), pos = UDim2.fromOffset(68, 7), strokeColor = rgb("4A2C04"), z = 10})
		txt(f, "Every tier's gold reward · +25% pass XP", UDim2.fromOffset(68, 34), UDim2.fromOffset(250, 16), 12, rgb("3A2205"), {z = 10})
		-- light sweep (board @keyframes shine)
		local clip = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ClipsDescendants = true, ZIndex = 9}, f)
		Kit.corner(clip, 12)
		local shine = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.65, BorderSizePixel = 0, Rotation = 20,
			Position = UDim2.fromOffset(-120, -25), Size = UDim2.fromOffset(40, 110), ZIndex = 9}, clip)
		TweenService:Create(shine, TweenInfo.new(1.56, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, false, 1.04),
			{Position = UDim2.fromOffset(520, -25)}):Play()
		btn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			if refs.FireAction then refs.FireAction({Type = "BuyBattlePassPremium"}) end
		end)
	end
	if not maxed then
		local btn, f = Kit.button(right, "dark", UDim2.fromOffset(330, 38), {radius = 10, depth = 4, pos = UDim2.fromOffset(0, 70), z = 6})
		local r = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10}, f)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, r)
		txt(r, "SKIP A TIER", UDim2.new(), UDim2.fromOffset(0, 38), 13, C.TEXT, {order = 1, z = 10}).AutomaticSize = Enum.AutomaticSize.X
		-- SkipTier is a Robux product (ActionMisc.SkipTier prompts it); \u{E002} is Roblox's Robux glyph
		local price = txt(r, _skipPrice and ("\u{E002} " .. _skipPrice) or "", UDim2.new(), UDim2.fromOffset(0, 38), 13, C.GREEN_T, {order = 2, z = 10})
		price.AutomaticSize = Enum.AutomaticSize.X
		local id = PrototypeData.ProductIds and PrototypeData.ProductIds.SkipTier
		if not _skipPrice and id then
			task.spawn(function()
				local ok, info = pcall(MarketplaceService.GetProductInfo, MarketplaceService, id, Enum.InfoType.Product)
				if ok and info and info.PriceInRobux then
					_skipPrice = info.PriceInRobux
					if price.Parent then price.Text = "\u{E002} " .. _skipPrice end
				end
			end)
		end
		btn.MouseButton1Click:Connect(function()
			SFX.play("Click")
			if refs.FireAction then refs.FireAction({Type = "SkipTier"}) end
		end)
	end
end

-- opts.resetSig() clears PageBattlePass's signature so a claim forces a rebuild
function BattlePassView.build(ctx, page, opts)
	local State, refs = ctx.State, ctx.refs
	local _live = ctx._live or {}
	page.ScrollBarThickness = 0
	page.CanvasSize = UDim2.new()
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasPosition = Vector2.zero
	local cv, scale = Kit.canvas(page, 576, "BattlePassCanvas")
	DailyView.tabs(ctx, cv, "BattlePass")

	local bp = PrototypeData.BattlePass or {}
	local maxTier = bp.MaxTier or 30
	local xpPer = bp.XPPerTier or 12000
	local tier = math.clamp(State.BattlePassTier or 0, 0, maxTier)
	local xp = math.max(State.BattlePassXP or 0, 0)
	local claimed = State.BattlePassClaimed or {}
	local hasPremium = State.BattlePassPremium == true
	local tiers = bp.Tiers or {}
	banner(ctx, cv, bp, tier, xp, maxTier, xpPer)

	local function afterClaim()
		task.delay(0.5, function()
			opts.resetSig()
			if refs.RefreshCurrent then refs.RefreshCurrent() elseif refs.RefreshAll then refs.RefreshAll() end
		end)
	end

	-- track: FREE row, tier numbers on the progress rail, PREMIUM row; scrolls sideways through every tier
	local sec = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 232), Size = UDim2.new(1, -80, 0, 300), ZIndex = 4, Name = "Track"}, cv)
	Kit.title(sec, "FREE", 18, rgb("DCE4F0"), {size2 = UDim2.fromOffset(92, 22), pos = UDim2.fromOffset(0, BOX_H / 2 - 11), z = 6})
	Kit.title(sec, "PREMIUM", 18, C.GOLD, {size2 = UDim2.fromOffset(92, 22), pos = UDim2.fromOffset(0, BOX_H + 42 + BOX_H / 2 - 11), z = 6})
	local total = maxTier * COL + (maxTier - 1) * GAP
	local scroll = new("ScrollingFrame", {BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(100, 0), Size = UDim2.new(1, -100, 1, 0),
		CanvasSize = UDim2.fromOffset(total, 0), ScrollingDirection = Enum.ScrollingDirection.X, ScrollBarThickness = 6, ScrollBarImageColor3 = C.GOLD,
		ScrollBarImageTransparency = 0.5, ElasticBehavior = Enum.ElasticBehavior.Always, ZIndex = 5, Name = "TierScroll"}, sec)

	-- rail behind the numbers, filled to the current tier plus this tier's XP
	local railY = BOX_H + 8 + 13 - 4
	local rail = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(0, railY), Size = UDim2.fromOffset(total, 8), ZIndex = 5, ClipsDescendants = true}, scroll)
	Kit.corner(rail, "full"); Kit.stroke(rail, C.DEEP, 2)
	local frac = tier >= maxTier and 0 or math.clamp(xp / xpPer, 0, 1)
	local fillW = tier == 0 and frac * COL / 2 or ((tier - 1) * (COL + GAP) + COL / 2 + frac * (COL + GAP))
	local rf = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(math.min(fillW, total), 8), ZIndex = 7, BorderSizePixel = 0}, rail)
	Kit.corner(rf, "full")
	new("UIGradient", {Color = ColorSequence.new(rgb("FFE07A"), rgb("F0A21E"))}, rf)

	for n = 1, maxTier do
		local td = tiers[n]
		local cs = claimState(claimed, n)
		local column = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset((n - 1) * (COL + GAP), 0), Size = UDim2.fromOffset(COL, 286), ZIndex = 6,
			Name = "Tier" .. n}, scroll)
		local earned = n <= tier
		local freeState = cs % 2 >= 1 and "claimed" or earned and "ready" or "locked"
		local free
		free = rewardBox(column, 0, n, td and td[2], false, freeState, hasPremium, function()
			SFX.play("Click")
			if refs.FireAction then refs.FireAction({Type = "claimBattlePassFree", Tier = n}) end
			if free then local s = new("UIScale", {}, free); TweenService:Create(s, TweenInfo.new(0.25, Enum.EasingStyle.Back), {Scale = 1.05}):Play() end
			afterClaim()
		end)
		local premState = cs >= 2 and "claimed" or (earned and hasPremium) and "ready" or "locked"
		local prem
		prem = rewardBox(column, BOX_H + 42, n, td and td[3], true, premState, hasPremium, function()
			SFX.play("Click")
			if refs.FireAction then refs.FireAction({Type = "claimBattlePassPremium", Tier = n}) end
			if prem then local s = new("UIScale", {}, prem); TweenService:Create(s, TweenInfo.new(0.25, Enum.EasingStyle.Back), {Scale = 1.05}):Play() end
			afterClaim()
		end)
		-- tier number on the rail
		local cur = n == tier
		local num = new("Frame", {BackgroundColor3 = rgb("0A1222"), BackgroundTransparency = cur and 0 or 1, AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.fromOffset(COL / 2, BOX_H + 8), Size = UDim2.fromOffset(0, 26), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 8}, column)
		Kit.corner(num, "full")
		if cur then Kit.stroke(num, C.GOLD, 2) end
		new("UIPadding", {PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10)}, num)
		Kit.title(num, tostring(n), 18, earned and C.GOLD or rgb("8A98B0"), {size2 = UDim2.fromOffset(0, 24), auto = Enum.AutomaticSize.X, z = 9})
	end

	-- vertical wheel scrolls the track sideways (kept from the old page)
	sec.InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseWheel then
			local maxX = math.max(0, total - scroll.AbsoluteWindowSize.X / scale.Scale)
			TweenService:Create(scroll, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{CanvasPosition = Vector2.new(math.clamp(scroll.CanvasPosition.X - input.Position.Z * 60, 0, maxX), 0)}):Play()
		end
	end)
	-- remember the scroll spot; first visit centres the current tier
	if _live.battlePassScrollX then
		scroll.CanvasPosition = Vector2.new(_live.battlePassScrollX, 0)
	else
		task.defer(function()
			if not scroll.Parent then return end
			local view = scroll.AbsoluteSize.X / math.max(scale.Scale, 0.01)
			scroll.CanvasPosition = Vector2.new(math.max(0, (math.max(tier, 1) - 1) * (COL + GAP) + COL / 2 - view / 2), 0)
		end)
	end
	scroll:GetPropertyChangedSignal("CanvasPosition"):Connect(function()
		_live.battlePassScrollX = scroll.CanvasPosition.X
	end)

	-- how to earn pass XP (amounts from the server's grantBPXP calls) + claim all
	local foot = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 540), Size = UDim2.new(1, -80, 0, 30), ZIndex = 5, Name = "XPSources"}, cv)
	local line = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, -180, 1, 0), ZIndex = 5}, foot)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 10),
		SortOrder = Enum.SortOrder.LayoutOrder}, line)
	local lo, hi = math.huge, 0
	for _, list in pairs(PrototypeData.DailyTaskPool or {}) do
		for _, t in ipairs(list) do lo, hi = math.min(lo, t.BPXP or 0), math.max(hi, t.BPXP or 0) end
	end
	local items = {hasPremium and "PASS XP +25%" or "PASS XP", "Daily task " .. lo .. "-" .. hi, "Streak 125-275", "Dungeon floor 150", "Fight win 120",
		"Auto job 75", "Job 15", "Reroll 25"}
	local order = 0
	for i, s in ipairs(items) do
		if i > 2 then
			order += 1
			txt(line, "·", UDim2.new(), UDim2.fromOffset(6, 30), 13, rgb("46648F"), {order = order, z = 6})
		end
		order += 1
		local l = txt(line, s, UDim2.new(), UDim2.fromOffset(0, 30), i == 1 and 12 or 13, i == 1 and C.SUB or C.SOFT,
			{order = order, z = 6, font = i == 1 and Kit.FONT_BOLD or Kit.FONT_SEMI})
		l.AutomaticSize = Enum.AutomaticSize.X
	end

	local payloads = {}
	for n = 1, tier do
		local cs = claimState(claimed, n)
		if cs % 2 < 1 then table.insert(payloads, {Type = "claimBattlePassFree", Tier = n}) end
		if hasPremium and cs < 2 then table.insert(payloads, {Type = "claimBattlePassPremium", Tier = n}) end
	end
	if #payloads > 0 then
		local btn, f = Kit.button(foot, "green", UDim2.fromOffset(150, 30), {radius = 8, depth = 2, border = 2, anchor = Vector2.new(1, 0), pos = UDim2.new(1, 0, 0, 0), z = 6})
		txt(f, "CLAIM ALL (" .. #payloads .. ")", UDim2.new(), UDim2.fromScale(1, 1), 13, rgb("06240F"), {xa = Enum.TextXAlignment.Center, z = 10})
		local busy = false
		btn.MouseButton1Click:Connect(function()
			if busy then return end
			busy = true
			SFX.play("Click")
			-- FireAction drops calls while one is pending, so send each claim after the previous answer
			task.spawn(function()
				for _, p in ipairs(payloads) do
					local t0 = os.clock()
					while _live.actionPending and os.clock() - t0 < 5 do task.wait(0.05) end
					if refs.FireAction then refs.FireAction(p) end
				end
				afterClaim()
			end)
		end)
	end
	return true
end

return BattlePassView
