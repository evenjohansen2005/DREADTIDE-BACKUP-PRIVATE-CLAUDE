-- RebirthView.lua: the Rebirth page, REBIRTH and REBIRTH SHOP tabs (redesign boards Rebirth.dc.html, RebirthShop.dc.html).
-- Numbers come from Progression.RebirthRules and mirror ActionRebirth / ActionRebirthShop on the server.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt

local RebirthView = {}

local ORANGE_T, PURPLE_T = rgb("FFB060"), rgb("D2A8FF")
local OK_BORDER, BAD_BORDER = rgb("1F6E3C"), rgb("6A1A1E")

-- same list and prices as ActionRebirthShop.lua
local PERKS = {
	{"GemPack", "Gem Pack", "+150 gems", 50, "Gem"}, {"JobEfficiency1", "Job Efficiency I", "Jobs 10% faster", 50, "Jobs"},
	{"VeteranInstinct", "Veteran's Instinct", "Start fights Focused for 1 turn", 75, "Observation"}, {"LuckyFisher", "Lucky Fisher", "+3 fish luck", 75, "Fish"},
	{"BountyHunter", "Bounty Hunter", "+15% Bounty", 100, "Trophy"}, {"FishAutoCast", "Fish Auto-Cast", "1s faster casting", 100, "Rod"},
	{"JobEfficiency2", "Job Efficiency II", "Jobs 25% faster", 150, "Jobs", "JobEfficiency1", "Needs Job Efficiency I"},
	{"CrewMaster", "Crew Master", "Crew missions 25% faster", 200, "Map"}, {"KeepT1Upgrades", "Keep T1 Upgrades", "Keep all Foundation upgrades on rebirth", 250, "Upgrade"},
	{"RerollFortune", "Reroll Fortune", "+1 of every reroll each rebirth", 250, "Dice"}, {"HakiProdigy", "Haki Prodigy", "+25% Haki XP", 300, "Armament"},
	{"AutoUpgrade", "Auto-Upgrade", "Buys the cheapest upgrade for you every second", 400, "Cog"},
}
local BOOSTS = { -- key, name, effect, tag, tag colour, base cost, cost per level
	{"EternalStrength", "Eternal Strength", "+5% DMG", "DMG", rgb("FF6A6E"), 10, 15}, {"EternalVitality", "Eternal Vitality", "+5% HP", "HP", rgb("46D278"), 15, 15},
	{"BeliMastery", "Beli Mastery", "+5% Beli", "BELI", rgb("FFD45C"), 15, 10}, {"XPMastery", "XP Mastery", "+5% XP", "XP", rgb("7BEA9F"), 15, 10},
	{"CriticalEye", "Critical Eye", "+1% Crit", "CRIT", rgb("FFC93F"), 20, 15}, {"DodgeMastery", "Dodge Mastery", "+1% Dodge", "DODGE", rgb("5AC8FF"), 20, 15},
	{"AntiDodgeMastery", "Anti-Dodge Mastery", "+2 Anti-Dodge", "ANTI", rgb("2CC9D3"), 20, 15}, {"SpeedDemon", "Speed Demon", "+3 Speed", "SPD", rgb("B983FF"), 15, 10},
	{"DefenseWall", "Defense Wall", "+2% Defense", "DEF", rgb("9DB4D6"), 20, 15},
}
local BOOST_MAX = 20

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, RichText = opts.rich or false, AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 8,
		TextTruncate = opts.wrap and Enum.TextTruncate.None or Enum.TextTruncate.AtEnd}, parent)
end

local function box(parent, size, pos, border, bg, bgT)
	local f = new("Frame", {BackgroundColor3 = bg or rgb("090F1E"), BackgroundTransparency = bgT or 0.4, Size = size, Position = pos or UDim2.new(), ZIndex = 7}, parent)
	Kit.corner(f, 10); Kit.stroke(f, border or rgb("22324F"), 2)
	return f
end

local function bar(parent, pos, size, frac, top, bottom)
	local b = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = pos, Size = size, ZIndex = 8, ClipsDescendants = true}, parent)
	Kit.corner(b, "full"); Kit.stroke(b, C.DEEP, 2)
	local fill = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(math.clamp(frac, 0, 1), 1), ZIndex = 9, BorderSizePixel = 0}, b)
	Kit.corner(fill, "full")
	Kit.vgradient(fill, top, bottom)
	return b
end

-- coin icon + amount, used on buttons and chips
local function costRow(parent, amount, color, z)
	local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = z}, parent)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
		VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 3), SortOrder = Enum.SortOrder.LayoutOrder}, row)
	local i = Kit.image(row, Assets.Icon.Credit, UDim2.fromOffset(18, 18), {z = z})
	i.LayoutOrder = 1
	local l = new("TextLabel", {BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 18), Text = tostring(amount),
		Font = Kit.FONT_BOLD, TextSize = 14, TextColor3 = color, LayoutOrder = 2, ZIndex = z}, row)
	return row, l
end

local function tabs(ctx, cv, subPage, credits)
	local refs, _live = ctx.refs, ctx._live
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 12), Size = UDim2.fromOffset(500, 44), ZIndex = 5}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, head)
	for i, t in ipairs({{"rebirth", "REBIRTH", "orange", 120}, {"shop", "REBIRTH SHOP", "purple", 196}}) do
		local on = subPage == t[1]
		local b, f = Kit.button(head, on and t[3] or "dark", UDim2.fromOffset(t[4], 40), {radius = 10, depth = 4, z = 6})
		b.LayoutOrder = i
		txt(f, t[2], UDim2.fromOffset(14, 0), UDim2.new(1, -14, 1, 0), 14, Color3.new(1, 1, 1), {z = 10})
		if t[1] == "shop" then
			local chip = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 0, 0), Size = UDim2.fromOffset(44, 40), ZIndex = 10}, f)
			costRow(chip, credits, PURPLE_T, 10)
		end
		b.MouseButton1Click:Connect(function()
			if _live._rebirthSubPage ~= t[1] then
				_live._rebirthSubPage = t[1]
				if refs.RefreshCurrent then refs.RefreshCurrent() end
			end
		end)
	end
end

local function arcBoss(arcName)
	for i, a in ipairs(PrototypeData.StoryArcs or {}) do
		if a.Arc == arcName then
			for _, s in ipairs(a.Stages or {}) do if s.IsBoss then return s.Name, i end end
			return nil, i
		end
	end
	return nil, 0
end

local function buildRebirth(ctx, cv, opts)
	local State, refs = ctx.State, ctx.refs
	local rules = PrototypeData.RebirthRules
	local rebirths = (State.Stats and State.Stats.Rebirths) or 0
	local gates = rules.ArcGates or {"Fishman Fortress"}
	local arc = gates[math.min(rebirths + 1, #gates)]
	local prog = State.Story and State.Story.Progress and State.Story.Progress[arc]
	local bossMet = prog and prog.BossCleared or false
	local beli, bounty = (State.Stats and State.Stats.Beli) or 0, (State.Stats and State.Stats.Bounty) or 0
	local beliCost, bountyCost = rules.NeedBeli * 2 ^ rebirths, rules.NeedBounty * 2 ^ rebirths
	local beliMet, bountyMet = beli >= beliCost, bounty >= bountyCost
	local met = (bossMet and 1 or 0) + (beliMet and 1 or 0) + (bountyMet and 1 or 0)
	local rs = State.RebirthShop or {}
	local nextCredits = (rebirths + 1) * 10 + ((State.Stats and State.Stats._RebirthCreditBoost) or 0)
	local rerollBonus = 5 + (rs.RerollFortune and 1 or 0)

	-- hero
	local hero = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 72), Size = UDim2.fromOffset(400, 500), ZIndex = 5}, cv)
	local rays = Kit.image(hero, Assets.Fx.Rays, UDim2.fromOffset(380, 380), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromOffset(200, 150), z = 5,
		color = rgb("FF9628"), transparency = 0.35})
	TweenService:Create(rays, TweenInfo.new(30, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {Rotation = 360}):Play()
	local flame = Kit.image(hero, Assets.Icon.Rebirth, UDim2.fromOffset(230, 230), {anchor = Vector2.new(0.5, 0), pos = UDim2.fromOffset(200, 34), z = 6})
	Kit.bob(flame, 8, 1.2)
	Kit.title(hero, "REBIRTH " .. (rebirths + 1), 52, ORANGE_T, {size2 = UDim2.fromOffset(400, 56), pos = UDim2.fromOffset(0, 270), xa = Enum.TextXAlignment.Center, z = 7})
	txt(hero, "Start the voyage again, stronger for good. Your rolls and rerolls stay.", UDim2.fromOffset(30, 330), UDim2.fromOffset(340, 40), 14,
		rgb("DCE4F0"), {xa = Enum.TextXAlignment.Center, wrap = true})
	local chips = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(200, 380), Size = UDim2.fromOffset(0, 30),
		AutomaticSize = Enum.AutomaticSize.X, ZIndex = 7}, hero)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	for i, c in ipairs({{Assets.Icon.Credit, "+" .. nextCredits .. " credits", PURPLE_T, rgb("6A2AB8"), rgb("2A1648")},
		{Assets.Icon.Dice, "+" .. rerollBonus .. " of every reroll", Color3.new(1, 1, 1), rgb("2C4570"), rgb("090F1E")}}) do
		local chip = new("Frame", {BackgroundColor3 = c[5], BackgroundTransparency = 0.25, Size = UDim2.fromOffset(0, 30), AutomaticSize = Enum.AutomaticSize.X, LayoutOrder = i, ZIndex = 7}, chips)
		Kit.corner(chip, "full"); Kit.stroke(chip, c[4], 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 4), PaddingRight = UDim.new(0, 12)}, chip)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4), VerticalAlignment = Enum.VerticalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder}, chip)
		Kit.image(chip, c[1], UDim2.fromOffset(22, 22), {z = 8}).LayoutOrder = 1
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 30), AutomaticSize = Enum.AutomaticSize.X, Text = c[2], Font = Kit.FONT_BOLD,
			TextSize = 14, TextColor3 = c[3], LayoutOrder = 2, ZIndex = 8}, chip)
	end
	if met == 3 then
		local b, f = Kit.button(hero, "gold", UDim2.fromOffset(300, 60), {anchor = Vector2.new(0.5, 0), pos = UDim2.fromOffset(200, 426), z = 7})
		Kit.title(f, "REBIRTH NOW", 26, Color3.new(1, 1, 1), {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = 10})
		Kit.pulse(f, C.GOLD, 10)
		b.MouseButton1Click:Connect(function()
			if opts.onRebirth then opts.onRebirth({rebirths = rebirths, credits = nextCredits, rerolls = rerollBonus}) end
		end)
	else
		local d = new("Frame", {BackgroundColor3 = rgb("1A2A46"), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(200, 426), Size = UDim2.fromOffset(300, 60), ZIndex = 7}, hero)
		Kit.corner(d, 12); Kit.stroke(d, rgb("060B16"), 3)
		txt(d, met .. " / 3 REQUIREMENTS MET", UDim2.new(), UDim2.fromScale(1, 1), 18, rgb("8A98B0"), {xa = Enum.TextXAlignment.Center})
	end

	-- requirements
	local _, req = Kit.card(cv, UDim2.new(0.5, -270, 0, 300), {pos = UDim2.fromOffset(470, 72), z = 4, radius = 16})
	txt(req, "TO REBIRTH", UDim2.fromOffset(14, 12), UDim2.fromOffset(200, 16), 12, C.SUB)
	local function status(parent, done, y)
		txt(parent, done and "DONE" or "NEEDED", UDim2.new(1, -70, 0, y), UDim2.fromOffset(60, 20), 12, done and C.GREEN_T or C.RED_T, {xa = Enum.TextXAlignment.Right, z = 9})
	end
	local bossName, arcIdx = arcBoss(arc)
	local r1 = box(req, UDim2.new(1, -28, 0, 58), UDim2.fromOffset(14, 34), bossMet and OK_BORDER or BAD_BORDER, bossMet and rgb("163A2A") or nil)
	Kit.image(r1, Assets.Boss[arc] or Assets.Icon.Skull, UDim2.fromOffset(38, 38), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 10, 0.5, 0), z = 8})
	txt(r1, "Beat " .. (bossName or (arc .. " boss")), UDim2.fromOffset(56, 10), UDim2.new(1, -130, 0, 20), 15, C.TEXT, {z = 9})
	txt(r1, arc .. " · arc " .. arcIdx, UDim2.fromOffset(56, 30), UDim2.new(1, -130, 0, 18), 13, C.SUB, {font = Kit.FONT_SEMI, z = 9})
	status(r1, bossMet, 19)
	local function money(y, icon, have, need, label, done, top, bottom)
		local r = box(req, UDim2.new(1, -28, 0, 66), UDim2.fromOffset(14, y), done and OK_BORDER or BAD_BORDER, done and rgb("163A2A") or nil)
		Kit.image(r, icon, UDim2.fromOffset(30, 30), {pos = UDim2.fromOffset(10, 8), z = 8})
		txt(r, fmt(math.min(have, need)) .. " / " .. fmt(need) .. " " .. label, UDim2.fromOffset(50, 8), UDim2.new(1, -120, 0, 30), 15, C.TEXT, {z = 9})
		if done then status(r, true, 13) else
			txt(r, math.floor(have / need * 100) .. "%", UDim2.new(1, -70, 0, 13), UDim2.fromOffset(60, 20), 12, C.RED_T, {xa = Enum.TextXAlignment.Right, z = 9})
		end
		bar(r, UDim2.fromOffset(10, 46), UDim2.new(1, -20, 0, 10), have / need, top, bottom)
	end
	money(100, Assets.Icon.Beli, beli, beliCost, "Beli", beliMet, rgb("FFE07A"), rgb("E89A1C"))
	money(174, Assets.Icon.Trophy, bounty, bountyCost, "Bounty", bountyMet, rgb("FFC890"), rgb("E8561A"))
	txt(req, "Each rebirth doubles the Beli and Bounty needed.", UDim2.fromOffset(14, 248), UDim2.new(1, -28, 0, 36), 12, rgb("8A98B0"), {wrap = true, font = Kit.FONT_SEMI})

	-- what every rebirth gives, forever
	local _, pw = Kit.card(cv, UDim2.new(0.5, -270, 0, 300), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 72), z = 4, radius = 16})
	txt(pw, "FOREVER, EVERY REBIRTH", UDim2.fromOffset(14, 12), UDim2.fromOffset(300, 16), 12, C.SUB)
	local m = rules.Multipliers or {}
	local tiles = {{"Damage", m.DMGPerRebirth, C.RED_T}, {"Max HP", m.HPPerRebirth, C.GREEN_T}, {"Training XP", m.XPPerRebirth, C.SEA_T},
		{"Beli", m.BeliPerRebirth, C.GOLD_T}, {"Bounty", m.BountyPerRebirth, ORANGE_T}, {"Rebirth credits", nil, PURPLE_T}}
	for i, t in ipairs(tiles) do
		local col, row = (i - 1) % 2, math.floor((i - 1) / 2)
		local tile = box(pw, UDim2.new(0.5, -17, 0, 62), UDim2.new(col * 0.5, col == 0 and 14 or 3, 0, 36 + row * 70))
		txt(tile, t[1], UDim2.fromOffset(10, 6), UDim2.new(1, -20, 0, 16), 12, C.SUB, {z = 9})
		Kit.title(tile, t[2] and ("+" .. math.floor(t[2] * 100 + 0.5) .. "%") or ("+" .. nextCredits), 22, t[3], {size2 = UDim2.new(1, -20, 0, 28), pos = UDim2.fromOffset(10, 26), z = 9})
	end
	txt(pw, "After 10 rebirths, each one counts half.", UDim2.fromOffset(14, 252), UDim2.new(1, -28, 0, 30), 12, rgb("8A98B0"), {font = Kit.FONT_SEMI})

	-- keep / starts over / paradise
	local _, kc = Kit.card(cv, UDim2.new(1, -510, 0, 176), {pos = UDim2.fromOffset(470, 388), z = 4, radius = 16})
	local cols = {
		{"YOU KEEP", C.GREEN_T, "✓", {"Fruits, styles, weapons, bloodlines", "Rerolls, pity, gear, skills, crew", "Gems, credits, Battle Pass",
			rs.KeepT1Upgrades and "All Foundation upgrades" or "25% of Foundation upgrades"}},
		{"STARTS OVER", C.RED_T, "↺", {"Beli and Bounty", "Story progress (back to East Blue)", "Training and Haki levels", "Advancement and Mastery upgrades"}},
	}
	for ci, c in ipairs(cols) do
		local x = UDim2.new((ci - 1) / 3, 16, 0, 14)
		txt(kc, c[1], x, UDim2.new(1 / 3, -24, 0, 16), 12, c[2])
		for li, line in ipairs(c[4]) do
			txt(kc, ('<font color="#%s">%s</font>  %s'):format(c[2]:ToHex(), c[3], line), x + UDim2.fromOffset(0, 10 + li * 26), UDim2.new(1 / 3, -24, 0, 20), 14,
				rgb("DCE4F0"), {rich = true})
		end
	end
	local pr = PrototypeData.ParadiseRebirthRules or {}
	local prDone = State.ParadiseRebirth == true
	local allArcs = true
	for _, a in ipairs(pr.NeedAllArcs or {}) do
		local p = State.Story and State.Story.Progress and State.Story.Progress[a]
		if not (p and p.BossCleared) then allArcs = false end
	end
	local prReady = not prDone and allArcs and bounty >= (pr.NeedBounty or math.huge)
	local pc = new("Frame", {BackgroundColor3 = rgb("5A3CB4"), BackgroundTransparency = 0.88, Position = UDim2.new(2 / 3, 0, 0, 12), Size = UDim2.new(1 / 3, -14, 1, -24), ZIndex = 7}, kc)
	Kit.corner(pc, 12); Kit.stroke(pc, rgb("5A4AA0"), 2)
	Kit.title(pc, prDone and "ASCENDED" or "PARADISE REBIRTH", 18, PURPLE_T, {size2 = UDim2.new(1, -24, 0, 22), pos = UDim2.fromOffset(12, 10), z = 8})
	txt(pc, "One time, no reset: +15% damage and HP forever, and opens arcs 13 to 17.", UDim2.fromOffset(12, 36), UDim2.new(1, -24, 0, 54), 13, C.SOFT,
		{wrap = true, font = Kit.FONT_SEMI, ya = Enum.TextYAlignment.Top})
	if prReady then
		local b, f = Kit.button(pc, "purple", UDim2.new(1, -24, 0, 34), {radius = 8, depth = 3, anchor = Vector2.new(0, 1), pos = UDim2.new(0, 12, 1, -10), z = 8})
		txt(f, "ASCEND", UDim2.new(), UDim2.fromScale(1, 1), 14, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, z = 11})
		b.MouseButton1Click:Connect(function()
			local fire = function() if refs.FireAction then refs.FireAction({Type = "ParadiseRebirth"}) end end
			if refs.ShowModal then
				refs.ShowModal("Paradise Rebirth", "Permanent and one time only. You do NOT reset.\n\n+15% damage and +15% HP forever.\nOpens arcs 13 to 17.", "Ascend", fire)
			else fire() end
		end)
	else
		local boss = arcBoss(pr.NeedBossArc)
		txt(pc, prDone and "Arcs 13 to 17 are open." or ("Unlocks after " .. (boss or "arc 12") .. ", all 12 arcs and " .. fmt(pr.NeedBounty or 0) .. " Bounty"),
			UDim2.new(0, 12, 1, -40), UDim2.new(1, -24, 0, 32), 12, rgb("8A98B0"), {wrap = true})
	end
end

local function buildShop(ctx, cv, credits)
	local State, refs = ctx.State, ctx.refs
	local rs = State.RebirthShop or {}
	local function buy(name, cost, key)
		local fire = function() if refs.FireAction then refs.FireAction({Type = "BuyRebirthShopItem", Item = key}) end end
		if refs.ShowModal then refs.ShowModal("Buy " .. name .. "?", "Costs " .. cost .. " credits.", "Buy", fire) else fire() end
	end

	-- credits pill, top right
	local pill = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.15, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -40, 0, 12),
		Size = UDim2.fromOffset(0, 44), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6}, cv)
	Kit.corner(pill, "full"); Kit.stroke(pill, rgb("6A2AB8"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 16)}, pill)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, pill)
	Kit.image(pill, Assets.Icon.Credit, UDim2.fromOffset(36, 36), {z = 7}).LayoutOrder = 1
	local n = Kit.title(pill, tostring(credits), 22, PURPLE_T, {size2 = UDim2.fromOffset(0, 30), auto = Enum.AutomaticSize.X, z = 7})
	n.LayoutOrder = 2
	local nextC = (((State.Stats and State.Stats.Rebirths) or 0) + 1) * 10
	local sub = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 30), AutomaticSize = Enum.AutomaticSize.X, LayoutOrder = 3, ZIndex = 7,
		Text = "credits · next rebirth gives " .. nextC, Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = C.SUB}, pill)
	local _ = sub

	-- one-time perks, 4 per row
	txt(cv, "ONE-TIME PERKS", UDim2.fromOffset(40, 70), UDim2.fromOffset(300, 16), 12, C.SUB)
	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 92), Size = UDim2.new(1, -80, 0, 254), ZIndex = 5}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(0.25, -8, 0, 78), CellPadding = UDim2.fromOffset(10, 10), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	for i, p in ipairs(PERKS) do
		local key, name, fx, cost, icon, needs, needsText = table.unpack(p)
		local owned = rs[key] == true
		local locked = needs and not rs[needs]
		local can = not owned and not locked and credits >= cost
		local card = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.08, LayoutOrder = i, ZIndex = 6}, grid)
		Kit.corner(card, 12); Kit.stroke(card, owned and OK_BORDER or rgb("3A2A6A"), 2)
		Kit.vgradient(card, owned and rgb("1C3A30") or rgb("28204F"), owned and rgb("0E2018") or rgb("161030"))
		Kit.image(card, Assets.Icon[icon], UDim2.fromOffset(46, 46), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 10, 0.5, 0), z = 7})
		txt(card, name, UDim2.fromOffset(64, 10), UDim2.new(1, -150, 0, 18), 15, C.TEXT, {z = 7})
		txt(card, fx, UDim2.fromOffset(64, 28), UDim2.new(1, -150, 0, locked and 26 or 38), 12, C.SOFT, {wrap = true, font = Kit.FONT_SEMI, ya = Enum.TextYAlignment.Top, z = 7})
		if locked then txt(card, needsText, UDim2.fromOffset(64, 56), UDim2.new(1, -150, 0, 14), 11, ORANGE_T, {z = 7}) end
		if owned then
			txt(card, "OWNED", UDim2.new(1, -76, 0.5, -10), UDim2.fromOffset(66, 20), 13, C.GREEN_T, {xa = Enum.TextXAlignment.Center, z = 7})
		else
			local b, f = Kit.button(card, can and "purple" or "dark", UDim2.fromOffset(66, 36), {radius = 9, depth = 2, border = 2, anchor = Vector2.new(1, 0.5),
				pos = UDim2.new(1, -10, 0.5, -1), z = 7})
			costRow(f, cost, can and Color3.new(1, 1, 1) or rgb("8A98B0"), 10)
			if can then b.MouseButton1Click:Connect(function() buy(name, cost, key) end) end
		end
	end

	-- stacking boosts, 3 per row
	txt(cv, "STACKING BOOSTS · UP TO 20 EACH, EVERY LEVEL COSTS MORE", UDim2.fromOffset(40, 354), UDim2.fromOffset(600, 16), 12, C.SUB)
	local g2 = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 376), Size = UDim2.new(1, -80, 0, 182), ZIndex = 5}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(1 / 3, -7, 0, 54), CellPadding = UDim2.fromOffset(10, 10), SortOrder = Enum.SortOrder.LayoutOrder}, g2)
	for i, b in ipairs(BOOSTS) do
		local key, name, fx, tag, tagC, base, per = table.unpack(b)
		local lvl = rs[key] or 0
		local maxed = lvl >= BOOST_MAX
		local cost = base + lvl * per
		local can = not maxed and credits >= cost
		local row = new("Frame", {BackgroundColor3 = rgb("1E183C"), BackgroundTransparency = 0.15, LayoutOrder = i, ZIndex = 6}, g2)
		Kit.corner(row, 10); Kit.stroke(row, rgb("3A2A6A"), 2)
		local t = new("TextLabel", {BackgroundColor3 = tagC, Position = UDim2.new(0, 10, 0.5, -10), Size = UDim2.fromOffset(48, 20), Text = tag, Font = Kit.FONT_BOLD,
			TextSize = 11, TextColor3 = C.INK, ZIndex = 7}, row)
		Kit.corner(t, 6)
		txt(row, name .. " · " .. fx, UDim2.fromOffset(68, 8), UDim2.new(1, -200, 0, 18), 14, C.TEXT, {z = 7})
		txt(row, lvl .. "/" .. BOOST_MAX, UDim2.new(1, -128, 0, 8), UDim2.fromOffset(40, 18), 12, C.SUB, {xa = Enum.TextXAlignment.Right, z = 7})
		bar(row, UDim2.fromOffset(68, 32), UDim2.new(1, -156, 0, 8), lvl / BOOST_MAX, rgb("E2C2FF"), rgb("8A3AE0"))
		if maxed then
			txt(row, "MAX", UDim2.new(1, -74, 0.5, -10), UDim2.fromOffset(64, 20), 13, C.GREEN_T, {xa = Enum.TextXAlignment.Center, z = 7})
		else
			local btn, f = Kit.button(row, can and "purple" or "dark", UDim2.fromOffset(64, 34), {radius = 8, depth = 2, border = 2, anchor = Vector2.new(1, 0.5),
				pos = UDim2.new(1, -10, 0.5, -1), z = 7})
			costRow(f, cost, can and Color3.new(1, 1, 1) or rgb("8A98B0"), 10)
			if can then btn.MouseButton1Click:Connect(function() buy(name, cost, key) end) end
		end
	end
end

-- opts.subPage = "rebirth" | "shop"; opts.onRebirth(info) runs the confirm + cinematic in PageRebirth
function RebirthView.build(ctx, page, opts)
	local State = ctx.State
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "RebirthCanvas")
	local credits = (State.Currency and State.Currency.RebirthCredits) or 0
	tabs(ctx, cv, opts.subPage, credits)
	if opts.subPage == "shop" then buildShop(ctx, cv, credits) else buildRebirth(ctx, cv, opts) end
	return true
end

return RebirthView
