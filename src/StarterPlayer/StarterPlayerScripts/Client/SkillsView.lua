-- SkillsView.lua: the Skills page (redesign board Skills.dc.html): the fight loadout on top, the skill library below.
-- Slots, ownership and synergy mirror the server: ActionSkills.EquipSkill, BuildCalculator (UnlockedSlots, canUseSkillDef,
-- _applySkillSynergies). Skill tags and numbers come straight from Data/Skills.lua.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local GameHelpers = require(script.Parent:WaitForChild("GameHelpers"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local SkillsView = {}

local PURPLE_T = rgb("C99BFF")
local TAG = {BASIC = rgb("A8B4C8"), PRESSURE = rgb("2CC9D3"), BURST = rgb("FFC93F"), FINISHER = rgb("FF7A3A"), UTILITY = rgb("6FA8FF")}
local RARITY_WEIGHT = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7}
local FILTERS = {"All", "Style", "Fruit", "Weapon", "Haki"}
local MAX_SLOTS = 6 -- BuildCalculator caps UnlockedSlots at 6

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, RichText = opts.rich or false, AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 8,
		TextTruncate = opts.wrap and Enum.TextTruncate.None or Enum.TextTruncate.AtEnd, LayoutOrder = opts.order or 0}, parent)
end

-- rarity of the item a skill comes from (sorting only)
local function sourceRarity(skill)
	local pool = skill.SourceType and PrototypeData[skill.SourceType .. "s"]
	for _, item in ipairs(pool or {}) do
		if item.Name == skill.SourceName then return item.Rarity end
	end
	return "Common"
end

local function effectText(skill)
	local e = skill.EffectText or ""
	if e == "" or e == "No extra effect." then return "No extra effect" end
	return (e:gsub("(%d+)T([%.%s,]?)", "%1 turns%2"):gsub("%.$", ""))
end

local function cdText(skill) return (skill.Cooldown or 0) > 0 and ("CD " .. skill.Cooldown) or "No cooldown" end

local function sourceText(skill)
	if skill.SourceType == "Basic" then return "Basic" end
	if skill.SourceType == "Haki" then return skill.SourceName .. " Haki" end
	return skill.SourceName or skill.SourceType
end

local function flash(frame)
	local f = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.2, Size = UDim2.fromScale(1, 1), ZIndex = frame.ZIndex + 20}, frame)
	Kit.corner(f, 10)
	TweenService:Create(f, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {BackgroundTransparency = 1}):Play()
	task.delay(0.3, function() f:Destroy() end)
end

local function header(ctx, cv, equipped)
	local State = ctx.State
	local act = (State.Build and State.Build.Active) or {}
	local src = {}
	if act.Style then table.insert(src, "your " .. act.Style .. " style") end
	if act.Fruit then table.insert(src, act.Fruit) end
	if act.Weapon then table.insert(src, act.Weapon) end
	local haki = {}
	for _, h in ipairs({"Armament", "Observation", "Conqueror"}) do
		if State.Haki and State.Haki[h .. "Unlocked"] then table.insert(haki, h) end
	end
	if #haki > 0 then table.insert(src, table.concat(haki, "/") .. " Haki") end
	local from = #src == 0 and "Roll a style, fruit or weapon for more skills."
		or ("From " .. (#src == 1 and src[1] or (table.concat(src, ", ", 1, #src - 1) .. " and " .. src[#src])) .. ".")

	Kit.image(cv, Assets.Icon.Scroll, UDim2.fromOffset(58, 58), {pos = UDim2.fromOffset(40, 10), z = 6})
	Kit.title(cv, "SKILLS", 40, PURPLE_T, {size2 = UDim2.fromOffset(300, 42), pos = UDim2.fromOffset(112, 8), z = 6})
	txt(cv, from .. " Three skills from one source give +10% skill damage, four give +20%.", UDim2.fromOffset(112, 50), UDim2.new(1, -560, 0, 34), 14, C.SOFT,
		{font = Kit.FONT_SEMI, wrap = true, ya = Enum.TextYAlignment.Top, z = 6})

	-- synergy, counted like BuildCalculator._applySkillSynergies (every equipped slot, first matching definition)
	local counts = {}
	for s = 1, MAX_SLOTS do
		local sd = equipped[s] and GameHelpers.getSkillData(equipped[s])
		if sd and sd.SourceType then counts[sd.SourceType] = (counts[sd.SourceType] or 0) + 1 end
	end
	local bestSrc, bestN = nil, 0
	for st, n in pairs(counts) do
		if n > bestN then bestSrc, bestN = st, n end
	end
	local bonus = bestN >= 4 and 20 or (bestN >= 3 and 10 or 0)
	local chip = txt(cv, bonus > 0 and ("SYNERGY: %d %s skills · +%d%% skill damage"):format(bestN, bestSrc:upper(), bonus) or "NO SYNERGY · 3 from one source = +10%",
		UDim2.new(1, -40, 0, 26), UDim2.fromOffset(0, 28), 13, bonus > 0 and C.GREEN_T or C.SUB, {anchor = Vector2.new(1, 0), z = 6})
	chip.AutomaticSize = Enum.AutomaticSize.X
	chip.TextTruncate = Enum.TextTruncate.None
	chip.BackgroundColor3 = bonus > 0 and rgb("46D278") or rgb("090F1E")
	chip.BackgroundTransparency = bonus > 0 and 0.88 or 0.3
	Kit.corner(chip, "full"); Kit.stroke(chip, bonus > 0 and rgb("1F6E3C") or rgb("2C4570"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, chip)
end

local function loadout(ctx, cv, equipped, totalSlots, usable)
	local refs = ctx.refs
	local filled = 0
	for si = 1, totalSlots do if equipped[si] then filled += 1 end end
	txt(cv, ("YOUR LOADOUT · USED IN EVERY FIGHT · %d/%d FILLED"):format(filled, totalSlots), UDim2.fromOffset(40, 84), UDim2.fromOffset(600, 16), 12, C.SUB, {z = 6})
	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 106), Size = UDim2.new(1, -80, 0, 162), ZIndex = 5}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(1 / MAX_SLOTS, -10, 0, 156), CellPadding = UDim2.fromOffset(12, 0), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	for si = 1, MAX_SLOTS do
		local skill = si <= totalSlots and equipped[si] and GameHelpers.getSkillData(equipped[si]) or nil
		local locked = si > totalSlots
		local cell = new("Frame", {BackgroundTransparency = 1, LayoutOrder = si, ZIndex = 6}, grid)
		local drop = new("Frame", {BackgroundColor3 = C.DEEP, BackgroundTransparency = locked and 0.5 or 0, Position = UDim2.fromOffset(0, 5), Size = UDim2.fromScale(1, 1), ZIndex = 6}, cell)
		Kit.corner(drop, 14)
		local face = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = locked and 0.5 or 0.04, Size = UDim2.fromScale(1, 1), ZIndex = 7}, cell)
		Kit.corner(face, 14)
		Kit.vgradient(face, locked and rgb("1A1834") or rgb("2E2A5C"), locked and rgb("0E0C22") or rgb("16143A"))
		Kit.stroke(face, C.DEEP, 3)
		-- role band (top corners round, bottom square)
		local bandColor = skill and (TAG[skill.Tag] or TAG.BASIC) or rgb("2A2A54")
		local band = new("Frame", {BackgroundColor3 = bandColor, Size = UDim2.new(1, 0, 0, 24), ZIndex = 8, BorderSizePixel = 0}, face)
		Kit.corner(band, 12)
		new("Frame", {BackgroundColor3 = bandColor, Position = UDim2.fromOffset(0, 12), Size = UDim2.new(1, 0, 0, 12), ZIndex = 8, BorderSizePixel = 0}, band)
		local bandInk = skill and C.INK or C.SOFT
		txt(band, skill and skill.Tag or (locked and "LOCKED" or "EMPTY"), UDim2.fromOffset(10, 0), UDim2.new(1, -70, 1, 0), 11, bandInk, {z = 9})
		local slotL = txt(band, "SLOT " .. si, UDim2.new(1, -70, 0, 0), UDim2.new(0, 60, 1, 0), 11, bandInk, {xa = Enum.TextXAlignment.Right, z = 9})
		slotL.TextTransparency = 0.25

		if skill then
			txt(face, skill.Name, UDim2.fromOffset(12, 32), UDim2.new(1, -44, 0, 22), 18, C.TEXT, {z = 9})
			txt(face, sourceText(skill), UDim2.fromOffset(12, 54), UDim2.new(1, -24, 0, 16), 12, C.SUB, {z = 9})
			local fx = effectText(skill)
			if not usable[skill.Name] then fx = "Not from your current build, so fights skip it." end
			txt(face, fx, UDim2.fromOffset(12, 72), UDim2.new(1, -24, 0, 50), 13, usable[skill.Name] and rgb("DCE4F0") or C.RED_T,
				{wrap = true, ya = Enum.TextYAlignment.Top, font = Kit.FONT_SEMI, z = 9})
			txt(face, (skill.DamagePercent or 0) .. "%", UDim2.new(0, 12, 1, -28), UDim2.new(0.5, -12, 0, 18), 14, C.GOLD_T, {z = 9})
			txt(face, cdText(skill), UDim2.new(0.5, 0, 1, -28), UDim2.new(0.5, -12, 0, 18), 14, C.SUB, {xa = Enum.TextXAlignment.Right, z = 9})
			-- clear the slot
			local x = new("TextButton", {AutoButtonColor = false, BackgroundColor3 = rgb("1A1834"), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -8, 0, 32),
				Size = UDim2.fromOffset(22, 22), Text = "×", Font = Kit.FONT_BOLD, TextSize = 16, TextColor3 = C.RED_T, ZIndex = 10}, face)
			Kit.corner(x, 6); Kit.stroke(x, C.DEEP, 2)
			local slot = si
			x.MouseButton1Click:Connect(function()
				flash(face)
				SFX.play("Equip")
				if refs.FireAction then refs.FireAction({Type = "EquipSkill", Slot = slot, SkillName = nil}) end
			end)
		elseif locked then
			txt(face, "🔒", UDim2.new(0.5, -20, 0, 34), UDim2.fromOffset(40, 40), 30, C.SOFT, {xa = Enum.TextXAlignment.Center, z = 9})
			txt(face, "Unlock with a Skill Scroll upgrade, or put the Archaeologist in your crew.", UDim2.fromOffset(12, 80), UDim2.new(1, -24, 0, 62), 12, C.SUB,
				{wrap = true, xa = Enum.TextXAlignment.Center, ya = Enum.TextYAlignment.Top, font = Kit.FONT_SEMI, z = 9})
		else
			txt(face, "Empty", UDim2.fromOffset(12, 40), UDim2.new(1, -24, 0, 24), 18, C.SUB, {xa = Enum.TextXAlignment.Center, z = 9})
			txt(face, "Equip a skill from the library below.", UDim2.fromOffset(12, 70), UDim2.new(1, -24, 0, 40), 13, C.SUB,
				{wrap = true, xa = Enum.TextXAlignment.Center, ya = Enum.TextYAlignment.Top, font = Kit.FONT_SEMI, z = 9})
		end
	end
end

local function library(ctx, cv, equipped, totalSlots, owned, opts)
	local refs, _live = ctx.refs, ctx._live
	local filter = _live.skillsFilter or "All"
	local equippedSet, filledSlots = {}, {}
	for si = 1, MAX_SLOTS do
		if equipped[si] then
			equippedSet[equipped[si]] = si
			table.insert(filledSlots, si)
		end
	end

	local _, lib = Kit.card(cv, UDim2.new(1, -80, 0, 278), {pos = UDim2.fromOffset(40, 288), z = 4, radius = 16, top = rgb("241E48"), bottom = rgb("12102A"),
		transparency = 0.06})
	txt(lib, "SKILL LIBRARY", UDim2.fromOffset(14, 12), UDim2.fromOffset(110, 28), 12, C.SUB, {z = 8})
	local counts = {All = #owned}
	for _, s in ipairs(owned) do counts[s.SourceType] = (counts[s.SourceType] or 0) + 1 end
	local tabs = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(124, 12), Size = UDim2.fromOffset(600, 28), ZIndex = 8}, lib)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, tabs)
	for i, f in ipairs(FILTERS) do
		local on, n = f == filter, counts[f] or 0
		local b = new("TextButton", {AutoButtonColor = false, Text = f:upper() .. " " .. n, Font = Kit.FONT_BOLD, TextSize = 12,
			TextColor3 = on and Color3.new(1, 1, 1) or (n > 0 and C.SOFT or rgb("6E82A6")), BackgroundColor3 = PURPLE_T, BackgroundTransparency = on and 0.8 or 1,
			Size = UDim2.fromOffset(0, 28), AutomaticSize = Enum.AutomaticSize.X, LayoutOrder = i, ZIndex = 9}, tabs)
		Kit.corner(b, "full"); Kit.stroke(b, on and PURPLE_T or rgb("2C4570"), 2)
		new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, b)
		b.MouseButton1Click:Connect(function()
			if _live.skillsFilter == f then return end
			SFX.play("Click")
			_live.skillsFilter = f
			if opts.refresh then opts.refresh() end
		end)
	end

	local shown = {}
	for _, s in ipairs(owned) do
		if filter == "All" or s.SourceType == filter then table.insert(shown, s) end
	end
	local rarity = {}
	for _, s in ipairs(shown) do rarity[s.Name] = RARITY_WEIGHT[sourceRarity(s)] or 0 end
	table.sort(shown, function(a, b)
		local ea, eb = equippedSet[a.Name] and 1 or 0, equippedSet[b.Name] and 1 or 0
		if ea ~= eb then return ea > eb end
		if rarity[a.Name] ~= rarity[b.Name] then return rarity[a.Name] > rarity[b.Name] end
		return (a.DamagePercent or 0) > (b.DamagePercent or 0)
	end)

	local scroll = new("ScrollingFrame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 48), Size = UDim2.new(1, -28, 1, -58), CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 4, ScrollBarImageColor3 = rgb("4A3A8A"), BorderSizePixel = 0, ZIndex = 8}, lib)
	new("UIGridLayout", {CellSize = UDim2.new(0.5, -6, 0, 46), CellPadding = UDim2.fromOffset(12, 6), SortOrder = Enum.SortOrder.LayoutOrder}, scroll)
	new("UIPadding", {PaddingRight = UDim.new(0, 8), PaddingBottom = UDim.new(0, 4)}, scroll)
	_live.skillsInnerScroll = scroll
	if #shown == 0 then
		local e = txt(scroll, "No " .. filter .. " skills in your build right now.", UDim2.new(), UDim2.new(), 14, C.SUB, {font = Kit.FONT_SEMI, z = 9})
		e.TextXAlignment = Enum.TextXAlignment.Left
	end

	for i, skill in ipairs(shown) do
		local slotOf = equippedSet[skill.Name]
		local row = new("Frame", {BackgroundColor3 = rgb("090818"), BackgroundTransparency = 0.4, LayoutOrder = i, ZIndex = 9}, scroll)
		Kit.corner(row, 10); Kit.stroke(row, slotOf and rgb("1F6E3C") or rgb("2A2A54"), 2)
		local tag = txt(row, skill.Tag or "", UDim2.new(0, 10, 0.5, -10), UDim2.fromOffset(74, 20), 10, C.INK, {xa = Enum.TextXAlignment.Center, z = 10})
		tag.BackgroundColor3 = TAG[skill.Tag] or TAG.BASIC; tag.BackgroundTransparency = 0
		Kit.corner(tag, 6)
		txt(row, ('%s <font size="12" color="#A8B8D2">· %s · %d%% · %s</font>'):format(skill.Name, sourceText(skill), skill.DamagePercent or 0, cdText(skill)),
			UDim2.fromOffset(94, 5), UDim2.new(1, -194, 0, 18), 14, C.TEXT, {rich = true, z = 10})
		txt(row, effectText(skill), UDim2.fromOffset(94, 24), UDim2.new(1, -194, 0, 16), 12, C.SOFT, {font = Kit.FONT_SEMI, z = 10})
		if slotOf then
			txt(row, "EQUIPPED · S" .. slotOf, UDim2.new(1, -96, 0, 0), UDim2.new(0, 86, 1, 0), 11, C.GREEN_T, {xa = Enum.TextXAlignment.Right, z = 10})
		else
			-- same slot pick as before: first empty unlocked slot, else swap out the last filled one
			local target, swap = nil, false
			for s = 1, totalSlots do
				if not equipped[s] then target = s break end
			end
			if not target and #filledSlots > 0 then target, swap = filledSlots[#filledSlots], true end
			if target then
				local b, f = Kit.button(row, "purple", UDim2.fromOffset(76, 30), {radius = 8, depth = 2, border = 2, anchor = Vector2.new(1, 0.5), pos = UDim2.new(1, -10, 0.5, -1), z = 10})
				txt(f, swap and ("SWAP S" .. target) or "EQUIP", UDim2.new(), UDim2.fromScale(1, 1), 12, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, z = 13})
				local slot, name = target, skill.Name
				b.MouseButton1Click:Connect(function()
					flash(row)
					SFX.play("Equip")
					if refs.FireAction then refs.FireAction({Type = "EquipSkill", Slot = slot, SkillName = name}) end
				end)
			end
		end
	end
end

-- opts.refresh() rebuilds the page (PageSkills.refresh)
function SkillsView.build(ctx, page, opts)
	local State = ctx.State
	opts = opts or {}
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "SkillsCanvas")
	local equipped = (State.Skills and State.Skills.Equipped) or {}
	local totalSlots = math.min(MAX_SLOTS, (State.Skills and State.Skills.UnlockedSlots) or 3)
	local owned = GameHelpers.getOwnedSkills(State)
	local usable = {}
	for _, s in ipairs(owned) do usable[s.Name] = true end

	header(ctx, cv, equipped)
	loadout(ctx, cv, equipped, totalSlots, usable)
	library(ctx, cv, equipped, totalSlots, owned, opts)
	return true
end

return SkillsView
