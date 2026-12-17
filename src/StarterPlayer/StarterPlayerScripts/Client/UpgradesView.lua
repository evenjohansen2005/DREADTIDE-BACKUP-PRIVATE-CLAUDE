-- UpgradesView.lua: the Upgrades page (redesign board Upgrades.dc.html).
-- Tier tabs, a 1x/5x/MAX buy switch and three columns (Combat, Training, Economy). Costs: BaseCost * GrowthRate^level.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TextService = game:GetService("TextService")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt

local UpgradesView = {}

local TIERS = {{"FOUNDATION", 0}, {"ADVANCEMENT", 6}, {"MASTERY", 15}} -- name, arcs needed
local COLS = {"Combat", "Training", "Economy"}
local CATEGORY = {
	["Pushup Routine"] = "Training", ["Training Manual"] = "Training", ["Haki Focus"] = "Training", ["Storage Notes"] = "Training",
	["Dock Ledger"] = "Economy", ["Quick Reel"] = "Economy", ["Bounty Poster Printer"] = "Economy", ["Skill Scroll I"] = "Economy",
	["Lucky Hook"] = "Economy", ["Fisherman's Eye"] = "Economy", ["Equipment Luck"] = "Economy", ["Crew Stamina"] = "Economy",
	["Beli Boost"] = "Economy", ["Rebirth Credit Boost"] = "Economy", ["Open Waters Atlas"] = "Economy", ["Bounty Hunter"] = "Economy",
	["Crew Permit"] = "Economy",
}
-- stat -> tag, colour, label, shown as percent
local STAT = {
	DMGMult = {"DMG", "FF6A6E", "DMG", true}, HPMult = {"HP", "46D278", "HP", true}, DodgeChance = {"DODGE", "5AC8FF", "Dodge"},
	CritChance = {"CRIT", "FFC93F", "Crit"}, Speed = {"SPD", "B983FF", "Speed"}, Defense = {"DEF", "9DB4D6", "Defense"},
	XPMult = {"XP", "7BEA9F", "XP", true}, HakiXPMult = {"HAKI", "C08AFF", "Haki XP", true}, BeliMult = {"BELI", "FFD45C", "Beli", true},
	FishBeli = {"FISH", "2CC9D3", "Fish Beli", true}, FishLuck = {"FISH", "2CC9D3", "Fish Luck"}, FishCooldown = {"FISH", "2CC9D3", "s faster cast"},
	BountyMult = {"BNTY", "FF8A8E", "Bounty", true}, SkillSlot = {"SLOT", "FFFFFF", "skill slot"}, CrewSlot = {"SLOT", "FFFFFF", "crew slot"},
	SkillDMG = {"SKILL", "FF9A5A", "Skill DMG", true}, FruitPassive = {"FRUIT", "FF7AB8", "Fruit passive", true}, EquipLuck = {"LUCK", "5AD77A", "Gear luck", true},
	CrewStamina = {"CREW", "7FE3EA", "Crew speed", true}, RebirthCreditBoost = {"RBTH", "D2A8FF", "credits per rebirth"},
	RebirthBoost = {"RBTH", "D2A8FF", "rebirth bonus", true}, ConquerorAura = {"STUN", "E85AFF", "stun chance", true},
	CritDamageMult = {"CRIT", "FFC93F", "Crit DMG", true}, VitalityShield = {"SHLD", "9DE0FF", "starting barrier", true},
}
local BUY_COOLDOWN = 0.3
local lastBuy = 0
local buyMode = 1 -- 1, 5 or "max"

local function level(State, name)
	local lvl = 0
	for _, cat in pairs(State.Upgrades or {}) do
		if type(cat) == "table" and type(cat[name]) == "number" then lvl += cat[name] end
	end
	return lvl
end

local function costOf(u, lvl) return math.floor((u.BaseCost or 0) * ((u.GrowthRate or 1.5) ^ lvl)) end

-- total cost and how many levels fit in `beli` when buying up to `count`
local function multiCost(u, lvl, count, beli)
	local total, n = 0, 0
	for i = 0, math.min(count, (u.MaxLevel or 1) - lvl) - 1 do
		local c = costOf(u, lvl + i)
		if total + c > beli then break end
		total += c; n += 1
	end
	return total, n
end

local function amount(stat, v)
	local s = STAT[stat] or {stat, "FFFFFF", stat}
	if s[4] then return "+" .. (math.floor(v * 1000 + 0.5) / 10) .. "% " .. s[3] end
	if stat == "FishCooldown" then return "-" .. v .. s[3] end
	return "+" .. v .. " " .. s[3]
end

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		AutomaticSize = opts.auto or Enum.AutomaticSize.None, LayoutOrder = opts.order or 0, ZIndex = opts.z or 8}, parent)
end

function UpgradesView.build(ctx, page)
	local State, refs = ctx.State, ctx.refs
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "UpgradesCanvas")
	local beli = (State.Stats and State.Stats.Beli) or 0
	local arcs = 0
	for _, p in pairs((State.Story and State.Story.Progress) or {}) do if p.BossCleared then arcs += 1 end end
	local tier = ctx.getUpgradeTier() or 1
	if arcs < (TIERS[tier] or TIERS[1])[2] then tier = 1 end
	local function refresh() if refs.RefreshCurrent then refs.RefreshCurrent() end end

	-- rows for the selected tier, by column, plus the cheapest next level ("best")
	local byCol, best, tierMax, tierCount = {Combat = {}, Training = {}, Economy = {}}, nil, 0, 0
	for _, u in ipairs(PrototypeData.Upgrades or {}) do
		if (u.UnlockTier or 1) == tier then
			local lvl = level(State, u.Name)
			tierCount += 1
			if lvl >= (u.MaxLevel or 1) then tierMax += 1
			elseif not best or costOf(u, lvl) < best[2] then best = {u, costOf(u, lvl)} end
			table.insert(byCol[CATEGORY[u.Name] or "Combat"], {u = u, lvl = lvl})
		end
	end

	-- header: icon, title, tier tabs, buy switch
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 10), Size = UDim2.new(1, -80, 0, 56), ZIndex = 5}, cv)
	local left = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 5}, head)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, left)
	Kit.image(left, Assets.Icon.Upgrade, UDim2.fromOffset(54, 54), {z = 6}).LayoutOrder = 1
	local t = Kit.title(left, "UPGRADES", 40, C.GOLD, {size2 = UDim2.fromOffset(210, 46), z = 6})
	t.LayoutOrder = 2
	for i, tr in ipairs(TIERS) do
		local open, on = arcs >= tr[2], tier == i
		local label = tr[1] .. (on and ("  " .. tierMax .. "/" .. tierCount .. " max") or (not open and ("  · clear " .. tr[2] .. " arcs (" .. arcs .. "/" .. tr[2] .. ")") or ""))
		if open then
			local w = TextService:GetTextSize(label, 14, Kit.FONT_BOLD, Vector2.new(1000, 40)).X + 30
			local b, f = Kit.button(left, on and "gold" or "dark", UDim2.fromOffset(w, 40), {radius = 10, depth = 4, z = 6})
			b.LayoutOrder = 2 + i
			txt(f, label, UDim2.new(), UDim2.fromScale(1, 1), 14, on and rgb("3A2205") or C.TEXT, {xa = Enum.TextXAlignment.Center, z = 10})
			b.MouseButton1Click:Connect(function()
				if on then return end
				SFX.play("Click")
				ctx.setUpgradeTier(i)
				refresh()
			end)
		else
			local d = txt(left, "🔒 " .. label, UDim2.new(), UDim2.fromOffset(0, 40), 14, rgb("8A98B0"), {auto = Enum.AutomaticSize.X, order = 2 + i, z = 6})
			d.BackgroundTransparency = 0; d.BackgroundColor3 = rgb("16243E")
			Kit.corner(d, 10); Kit.stroke(d, rgb("060B16"), 3)
			new("UIPadding", {PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14)}, d)
		end
	end
	local sw = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, 0, 0.5, 0),
		Size = UDim2.fromOffset(160, 40), ZIndex = 6}, head)
	Kit.corner(sw, 10); Kit.stroke(sw, C.DEEP, 2)
	txt(head, "BUY", UDim2.new(1, -206, 0.5, -8), UDim2.fromOffset(40, 16), 12, C.SUB)
	for i, m in ipairs({1, 5, "max"}) do
		local on = buyMode == m
		local b = new("TextButton", {AutoButtonColor = false, BackgroundColor3 = C.GOLD, BackgroundTransparency = on and 0 or 1, Position = UDim2.fromOffset(4 + (i - 1) * 51, 4),
			Size = UDim2.fromOffset(49, 32), Text = m == "max" and "MAX" or (m .. "x"), Font = Kit.FONT_BOLD, TextSize = 13,
			TextColor3 = on and rgb("3A2205") or C.SOFT, ZIndex = 7}, sw)
		Kit.corner(b, 7)
		if on then Kit.stroke(b, rgb("4A2C04"), 2) end
		b.MouseButton1Click:Connect(function()
			if buyMode == m then return end
			buyMode = m
			SFX.play("Click")
			refresh()
		end)
	end

	-- three columns
	for ci, col in ipairs(COLS) do
		local list = byCol[col]
		local maxed = 0
		for _, r in ipairs(list) do if r.lvl >= (r.u.MaxLevel or 1) then maxed += 1 end end
		local x = UDim2.new((ci - 1) / 3, 40 - (ci - 1) * (80 + 28) / 3 + (ci - 1) * 14, 0, 76)
		local colF = new("Frame", {BackgroundTransparency = 1, Position = x, Size = UDim2.new(1 / 3, -(80 + 28) / 3, 1, -84), ZIndex = 5}, cv)
		Kit.title(colF, col:upper(), 20, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(200, 24), z = 6})
		txt(colF, #list > 0 and (maxed .. "/" .. #list .. " maxed") or "", UDim2.new(1, -150, 0, 4), UDim2.fromOffset(148, 18), 13, C.SUB, {xa = Enum.TextXAlignment.Right})
		local sc = new("ScrollingFrame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 30), Size = UDim2.new(1, 0, 1, -30), CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 3, ScrollBarImageColor3 = rgb("2C4570"), BorderSizePixel = 0, ZIndex = 6}, colF)
		new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, sc)
		new("UIPadding", {PaddingTop = UDim.new(0, 2), PaddingRight = UDim.new(0, 4)}, sc)
		if #list == 0 then txt(sc, "Nothing in this tier.", UDim2.new(), UDim2.new(1, 0, 0, 30), 13, C.SUB) end
		for ri, r in ipairs(list) do
			local u, lvl, mx = r.u, r.lvl, r.u.MaxLevel or 1
			local isMax, isBest = lvl >= mx, best and best[1] == u
			local eff = u.EffectPerLevel or {}
			local s = STAT[eff.Stat] or {"?", "FFFFFF", eff.Stat or "?"}
			local row = new("Frame", {BackgroundColor3 = isBest and rgb("FFC440") or rgb("090F1E"), BackgroundTransparency = isBest and 0.88 or 0.45,
				Size = UDim2.new(1, 0, 0, 58), LayoutOrder = ri, ZIndex = 7}, sc)
			Kit.corner(row, 10); Kit.stroke(row, isBest and rgb("C88A1A") or (isMax and rgb("1F6E3C") or rgb("22324F")), 2)
			local tag = new("TextLabel", {BackgroundColor3 = rgb(s[2]), Position = UDim2.new(0, 10, 0.5, -10), Size = UDim2.fromOffset(46, 20), Text = s[1],
				Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = C.INK, ZIndex = 8}, row)
			Kit.corner(tag, 6)
			local nameRow = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(66, 6), Size = UDim2.new(1, -170, 0, 18), ZIndex = 8}, row)
			new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), VerticalAlignment = Enum.VerticalAlignment.Bottom,
				SortOrder = Enum.SortOrder.LayoutOrder}, nameRow)
			local nm = txt(nameRow, u.Name, UDim2.new(), UDim2.fromOffset(0, 18), 15, C.TEXT, {auto = Enum.AutomaticSize.X, order = 1})
			nm.TextTruncate = Enum.TextTruncate.None
			txt(nameRow, "Lv " .. lvl .. "/" .. mx, UDim2.new(), UDim2.fromOffset(0, 16), 12, C.SUB, {auto = Enum.AutomaticSize.X, order = 2})
			local barF = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(66, 27), Size = UDim2.new(1, -170, 0, 6), ZIndex = 8, ClipsDescendants = true}, row)
			Kit.corner(barF, "full")
			local fill = new("Frame", {BackgroundColor3 = isMax and C.GREEN or rgb(s[2]), Size = UDim2.fromScale(lvl / mx, 1), BorderSizePixel = 0, ZIndex = 9}, barF)
			Kit.corner(fill, "full")
			local total = amount(eff.Stat, (eff.Value or 0) * lvl)
			if eff.Stat2 then total ..= ", " .. amount(eff.Stat2, (eff.Value2 or 0) * lvl) end
			local each = amount(eff.Stat, eff.Value or 0) .. (eff.Stat2 and (", " .. amount(eff.Stat2, eff.Value2 or 0)) or "")
			txt(row, isMax and ("Total " .. total) or (each .. " each · now " .. total), UDim2.fromOffset(66, 36), UDim2.new(1, -170, 0, 16), 12, C.SOFT, {font = Kit.FONT_SEMI})
			if isMax then
				txt(row, "MAXED", UDim2.new(1, -96, 0.5, -9), UDim2.fromOffset(86, 18), 12, C.GREEN_T, {xa = Enum.TextXAlignment.Center})
			else
				local want = buyMode == "max" and (mx - lvl) or buyMode
				local total2, n = multiCost(u, lvl, want, beli)
				local can = n > 0
				local b, f = Kit.button(row, can and "gold" or "dark", UDim2.fromOffset(92, 38), {radius = 9, depth = 3, border = 2, anchor = Vector2.new(1, 0.5),
					pos = UDim2.new(1, -8, 0.5, -1), z = 8})
				local inner = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 11}, f)
				new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
					VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 3), SortOrder = Enum.SortOrder.LayoutOrder}, inner)
				Kit.image(inner, Assets.Icon.Beli, UDim2.fromOffset(18, 18), {z = 11}).LayoutOrder = 1
				txt(inner, fmt(can and total2 or costOf(u, lvl)) .. ((can and n > 1) and (" ×" .. n) or ""), UDim2.new(), UDim2.fromOffset(0, 18), 13,
					can and rgb("3A2205") or rgb("6E82A6"), {auto = Enum.AutomaticSize.X, order = 2, z = 11}).TextTruncate = Enum.TextTruncate.None
				b.MouseButton1Click:Connect(function()
					if os.clock() - lastBuy < BUY_COOLDOWN then return end
					lastBuy = os.clock()
					if not can then SFX.play("Error"); return end
					SFX.play("Purchase")
					if refs.FireAction then
						refs.FireAction({Type = "BuyUpgrade", Category = "T" .. tier, UpgradeName = u.Name, Count = buyMode})
					end
				end)
			end
		end
	end
	return true
end

-- the page's signature check needs to know the switch
function UpgradesView.buyMode() return tostring(buyMode) end

return UpgradesView
