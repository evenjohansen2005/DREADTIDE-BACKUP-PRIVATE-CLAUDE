-- CrewView.lua: the Crew page (redesign board Crew.dc.html). Every crew member stands in a lineup in story order
-- (locked ones as silhouettes); the card below shows the selected one with equip and its three missions.
-- Mirrors ActionCrew: equip into an open slot (or swap one out), missions need the member equipped and cost Beli,
-- rewards are Beli × Beli boosts. Mission timers tick through LiveUpdaters.updateCrewTimers (_live.crewMissionTimers).

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local CrewView = {}

-- stand-in figures until the crew renders (docs/redesign/art/r_Crew*.png) are uploaded
local FIGURE = {
	Swordsman = "Sword", Navigator = "Pirate", Sniper = "Gunner", Cook = "Brute", ["Marine Captain"] = "Marine", Doctor = "Pirate",
	Archaeologist = "Pirate", Shipwright = "Brute", Surgeon = "Sword", ["Knight of the Sea"] = "Brute",
}
-- short passive for the lineup, from the same Bonuses BuildCalculator applies
local BONUS_TEXT = {
	{"DMGMult", "+%d%% DMG", 100}, {"BeliMult", "+%d%% Beli", 100}, {"XPMult", "+%d%% training XP", 100}, {"CritBonus", "+%d%% Crit", 1},
	{"AntiDodgeBonus", "+%d Anti-Dodge", 1}, {"HakiArmamentXPMult", "+%d%% Haki XP", 100}, {"CombatHPRegenPct", "+%d%% HP each round", 100},
	{"ExtraSkillSlot", "+%d skill slot", 1}, {"CooldownReduction", "Cooldowns tick %d faster", 1}, {"DefenseBonus", "+%d%% DEF", 1}, {"HPMult", "+%d%% HP", 100},
}
local TAG = {
	equipped = {"EQUIPPED", rgb("4CD67E"), rgb("06240F")}, owned = {"OWNED", C.GOLD, rgb("3A2205")}, away = {"AWAY", C.SEA_T, rgb("06262C")},
	next = {"NEXT BOSS", C.RED_T, rgb("3E0609")}, locked = {"LOCKED", rgb("22324F"), rgb("8A98B0")},
}

local function short(n)
	local s = Utils.fmt(math.floor(n))
	s = s:gsub("(%.%d-)0+([KMBTQ])$", "%1%2"):gsub("%.([KMBTQ])$", "%1")
	return s
end

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, AnchorPoint = opts.anchor or Vector2.zero, AutomaticSize = opts.auto or Enum.AutomaticSize.None,
		LayoutOrder = opts.order or 0, ZIndex = opts.z or 8, TextTruncate = opts.wrap and Enum.TextTruncate.None or Enum.TextTruncate.AtEnd}, parent)
end

local function getEquipped(equipped, slot)
	return equipped[slot] or equipped[tostring(slot)]
end

local function shortBonus(m)
	local parts = {}
	for _, b in ipairs(BONUS_TEXT) do
		local v = m.Bonuses and m.Bonuses[b[1]]
		if v then table.insert(parts, string.format(b[2], math.floor(v * b[3] + 0.5))) end
	end
	return table.concat(parts, ", ")
end

local function hms(sec)
	sec = math.max(0, math.floor(sec))
	return string.format("%d:%02d:%02d", sec // 3600, (sec % 3600) // 60, sec % 60)
end

local function durText(d)
	return d >= 3600 and (math.floor(d / 3600) .. "h") or d >= 60 and (math.floor(d / 60) .. "m") or (d .. "s")
end

-- what a mission can bring back besides Beli (CollectCrewMission)
local function missionExtra(m)
	local parts = {}
	if (m.EquipChance or 0) > 0 then table.insert(parts, math.floor(m.EquipChance * 100 + 0.5) .. "% gear") end
	if m.RerollReward then
		table.insert(parts, (m.RerollChance and (math.floor(m.RerollChance * 100 + 0.5) .. "% ") or "") .. m.RerollReward .. " reroll")
	end
	if m.XPBoost then table.insert(parts, "training ×" .. m.XPBoost .. " for " .. durText(m.XPBoostDuration or 1800)) end
	if #parts == 1 and parts[1]:find("gear$") then parts[1] ..= " chance" end
	return table.concat(parts, " + ")
end

local function promptSlotPass()
	local passId = PrototypeData.GamepassIds and PrototypeData.GamepassIds["+1 Crew Slot"]
	if passId then MarketplaceService:PromptGamePassPurchase(Players.LocalPlayer, passId) end
end

-- story order: by the arc whose boss recruits them
local function lineup(State)
	local bossArc, firstOpen = {}, nil
	for i, a in ipairs(PrototypeData.StoryArcs or {}) do
		for _, s in ipairs(a.Stages or {}) do if s.IsBoss then bossArc[s.Name] = i end end
		local p = State.Story and State.Story.Progress and State.Story.Progress[a.Arc]
		if not firstOpen and not (p and p.BossCleared) then firstOpen = i end
	end
	local list = {}
	for i, m in ipairs(PrototypeData.Crew) do table.insert(list, {m = m, arc = bossArc[m.UnlockBoss] or (100 + i)}) end
	table.sort(list, function(a, b) return a.arc < b.arc end)
	return list, firstOpen
end

local function slotsPill(cv, State, crew)
	local eq = crew.Equipped or {}
	local open = math.min(4, (crew.UnlockedSlots or 1) + ((crew.HasRobuxFourthSlot and (crew.UnlockedSlots or 1) < 4) and 1 or 0))
	local pill = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.15, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -40, 0, 26),
		Size = UDim2.fromOffset(0, 38), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 6}, cv)
	Kit.corner(pill, "full"); Kit.stroke(pill, rgb("2C4570"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 14)}, pill)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, pill)
	txt(pill, "CREW SLOTS", UDim2.new(), UDim2.fromOffset(0, 20), 12, C.SUB, {auto = Enum.AutomaticSize.X, order = 0, z = 7})
	for i = 1, 4 do
		local unlocked = i <= (crew.UnlockedSlots or 1) or (i == 4 and crew.HasRobuxFourthSlot)
		local filled = unlocked and getEquipped(eq, i)
		local robux = i == 4 and not unlocked
		local sq = new(robux and "TextButton" or "Frame", {BackgroundColor3 = filled and rgb("46D278") or rgb("16243E"), Size = UDim2.fromOffset(22, 22), LayoutOrder = i, ZIndex = 7}, pill)
		if robux then sq.Text, sq.AutoButtonColor = "", false end
		Kit.corner(sq, 6)
		Kit.stroke(sq, filled and rgb("0A3A1C") or robux and C.GOLD or unlocked and rgb("46648F") or rgb("2A3A55"), 2)
		if robux then
			txt(sq, "R$", UDim2.new(), UDim2.fromScale(1, 1), 10, C.GOLD, {xa = Enum.TextXAlignment.Center, z = 8})
			sq.MouseButton1Click:Connect(function() SFX.play("Click"); promptSlotPass() end)
		end
	end
	txt(pill, open .. " / 4" .. (open < 4 and (" · more from Crew Permit" .. ((crew.HasRobuxFourthSlot or (crew.UnlockedSlots or 1) >= 4) and "" or " or the R$ slot")) or ""),
		UDim2.new(), UDim2.fromOffset(0, 20), 13, C.SOFT, {auto = Enum.AutomaticSize.X, order = 5, z = 7})
end

function CrewView.build(ctx, page)
	local State, refs, _live = ctx.State, ctx.refs, ctx._live
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "CrewCanvas")
	local crew = State.Crew or {}
	local eq = crew.Equipped or {}
	local missions = crew.Missions or {}
	local ownedSet = {}
	for _, n in ipairs((State.Inventory and State.Inventory.CrewOwned) or {}) do ownedSet[n] = true end
	local slotOf = {}
	for i = 1, 4 do local n = getEquipped(eq, i); if n then slotOf[n] = i end end
	local list, firstOpen = lineup(State)
	_live.crewInnerScroll = nil
	_live.crewMissionTimers = {}
	local lineupTimers = {}

	local ownedCount = 0
	for _ in pairs(ownedSet) do ownedCount += 1 end
	Kit.title(cv, "CREW", 44, C.GOLD, {size2 = UDim2.fromOffset(300, 48), pos = UDim2.fromOffset(40, 12), z = 6})
	txt(cv, ownedCount >= #list and ("All " .. #list .. " recruited.") or (ownedCount .. " of " .. #list .. " recruited. Beat bosses to find the rest."),
		UDim2.fromOffset(40, 58), UDim2.fromOffset(600, 20), 15, rgb("DCE4F0"))
	slotsPill(cv, State, crew)

	-- default selection: last pick, else first equipped, else first owned, else first
	local selected = _live._crewSelected
	local valid = false
	for _, e in ipairs(list) do if e.m.Name == selected then valid = true end end
	if not valid then
		selected = nil
		for i = 1, 4 do selected = selected or getEquipped(eq, i) end
		for _, e in ipairs(list) do if not selected and ownedSet[e.m.Name] then selected = e.m.Name end end
		selected = selected or (list[1] and list[1].m.Name)
		_live._crewSelected = selected
	end

	-- the lineup
	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(30, 86), Size = UDim2.new(1, -60, 0, 300), ZIndex = 5}, cv)
	new("UIGridLayout", {CellSize = UDim2.new(0.1, -4, 1, 0), CellPadding = UDim2.fromOffset(4, 0), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	local highlights = {}
	local renderPanel
	for i, e in ipairs(list) do
		local m = e.m
		local owned = ownedSet[m.Name]
		local mission = missions[m.Name]
		local state = mission and "away" or slotOf[m.Name] and "equipped" or owned and "owned" or (e.arc == firstOpen and "next" or "locked")
		local cell = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundColor3 = rgb("FFC440"), BackgroundTransparency = 1, LayoutOrder = i, ZIndex = 6, Name = m.Name}, grid)
		Kit.corner(cell, 14)
		local ring = Kit.stroke(cell, C.GOLD, 3, 1)
		highlights[m.Name] = function(on)
			cell.BackgroundTransparency = on and 0.86 or 1
			ring.Transparency = on and 0 or 1
		end
		local fig = Kit.image(cell, Assets.Crew[m.Name] or Assets.Grunt[FIGURE[m.Name] or "Pirate"], UDim2.new(1, -4, 0, 206), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 4), z = 7,
			color = owned and Color3.new(1, 1, 1) or rgb("080C16"), transparency = owned and 0 or 0.15})
		if owned then Kit.bob(fig, 3, 2 + (#m.Name % 3) * 0.4) end
		local t = TAG[state]
		local tag = txt(cell, t[1], UDim2.new(0.5, 0, 0, 214), UDim2.fromOffset(0, 16), 10, t[3], {anchor = Vector2.new(0.5, 0), auto = Enum.AutomaticSize.X,
			xa = Enum.TextXAlignment.Center, z = 8})
		tag.BackgroundColor3, tag.BackgroundTransparency = t[2], 0
		Kit.corner(tag, 5)
		new("UIPadding", {PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6)}, tag)
		if mission then
			local function showAway()
				local left = (mission.EndTime or 0) - os.time()
				tag.Text = left > 0 and ("AWAY " .. hms(left)) or "BACK!"
				if left <= 0 then tag.BackgroundColor3, tag.TextColor3 = C.GOLD, rgb("3A2205") end
			end
			showAway()
			-- LiveUpdaters rewrites this every half second; we restyle it as the tag
			local p = new("TextLabel", {BackgroundTransparency = 1, TextTransparency = 1, Visible = false, Size = UDim2.fromOffset(1, 1), Text = "", Name = "LiveProxy"}, cell)
			p:GetPropertyChangedSignal("Text"):Connect(showAway)
			table.insert(lineupTimers, {timeLbl = p, startTime = mission.StartTime or 0, endTime = mission.EndTime or 0})
		end
		txt(cell, m.Name, UDim2.fromOffset(2, 233), UDim2.new(1, -4, 0, 34), 14, owned and Color3.new(1, 1, 1) or rgb("8A98B0"),
			{xa = Enum.TextXAlignment.Center, wrap = true, z = 8})
		txt(cell, owned and shortBonus(m) or (state == "next" and ("Beat " .. m.UnlockBoss) or m.UnlockBoss or ""), UDim2.fromOffset(2, 268), UDim2.new(1, -4, 0, 28), 11,
			C.SUB, {xa = Enum.TextXAlignment.Center, ya = Enum.TextYAlignment.Top, wrap = true, font = Kit.FONT_SEMI, z = 8})
		cell.MouseButton1Click:Connect(function()
			if _live._crewSelected == m.Name then return end
			SFX.play("Click")
			_live._crewSelected = m.Name
			renderPanel()
		end)
	end

	-- selected member
	local _, face = Kit.card(cv, UDim2.new(1, -80, 0, 160), {pos = UDim2.fromOffset(40, 406), z = 4, radius = 16})
	local body
	renderPanel = function()
		if body then body:Destroy() end
		local name = _live._crewSelected
		for n, f in pairs(highlights) do f(n == name) end
		local m = Utils.deepFind(PrototypeData.Crew, name)
		if not m then return end
		body = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 6, Name = "Selected"}, face)
		local timers = table.clone(lineupTimers)
		_live.crewMissionTimers = timers
		local owned = ownedSet[name]
		local slot = slotOf[name]
		local mission = missions[name]

		-- left column
		txt(body, owned and "SELECTED" or "NOT RECRUITED", UDim2.fromOffset(16, 12), UDim2.fromOffset(270, 16), 12, owned and C.SEA_T or C.SUB)
		Kit.title(body, name:upper(), 30, owned and Color3.new(1, 1, 1) or rgb("8A98B0"), {size2 = UDim2.fromOffset(270, 32), pos = UDim2.fromOffset(16, 30), z = 8})
		txt(body, m.EffectText or "", UDim2.fromOffset(16, 66), UDim2.fromOffset(270, 38), 14, C.GOLD_T, {wrap = true, ya = Enum.TextYAlignment.Top})
		local function note(text, x)
			txt(body, text, UDim2.fromOffset(x, 112), UDim2.fromOffset(286 - x, 38), 12, C.SUB, {wrap = true, font = Kit.FONT_SEMI})
		end
		local function smallBtn(style, label, w)
			local b, f, ink = Kit.button(body, style, UDim2.fromOffset(w, 38), {radius = 9, depth = 3, border = 2, pos = UDim2.fromOffset(16, 112), z = 8})
			txt(f, label, UDim2.new(), UDim2.fromScale(1, 1), 14, ink, {xa = Enum.TextXAlignment.Center, z = 11})
			return b
		end
		if not owned then
			note("Beat " .. (m.UnlockBoss or "the right boss") .. " in the story to recruit.", 16)
		elseif mission then
			local d = txt(body, "AWAY", UDim2.fromOffset(16, 112), UDim2.fromOffset(84, 38), 14, rgb("6E82A6"), {xa = Enum.TextXAlignment.Center})
			d.BackgroundColor3, d.BackgroundTransparency = rgb("1A2A46"), 0
			Kit.corner(d, 9); Kit.stroke(d, rgb("060B16"), 2)
			note("Slot " .. (slot or "?") .. ". The passive keeps working while away.", 110)
		elseif slot then
			local b = smallBtn("red", "REMOVE", 100)
			note("In slot " .. slot .. ".", 126)
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				if refs.FireAction then refs.FireAction({Type = "UnequipCrew", Slot = slot}) end
			end)
		else
			-- first open slot (as before); with none open, swap out the last member who isn't away
			local openSlot
			for si = 1, (crew.UnlockedSlots or 1) do
				if not getEquipped(eq, si) then openSlot = si; break end
			end
			if not openSlot and crew.HasRobuxFourthSlot and not getEquipped(eq, 4) then openSlot = 4 end
			local swapOut
			if not openSlot then
				for si = 4, 1, -1 do
					local who = getEquipped(eq, si)
					local usable = si <= (crew.UnlockedSlots or 1) or (si == 4 and crew.HasRobuxFourthSlot)
					if usable and who and not missions[who] then openSlot, swapOut = si, who; break end
				end
			end
			if openSlot then
				local b = smallBtn("green", "EQUIP", 90)
				note(swapOut and ("Swaps out the " .. swapOut) or ("Goes into slot " .. openSlot), 116)
				b.MouseButton1Click:Connect(function()
					SFX.play("Click")
					if refs.FireAction then refs.FireAction({Type = "EquipCrew", Slot = openSlot, CrewName = name}) end
				end)
			else
				note("Every slot's crew is away on a mission.", 16)
			end
		end

		-- right: missions
		local beliMult = (State.Economy and State.Economy._BeliMult) or 1
		local area = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(302, 14), Size = UDim2.new(1, -318, 1, -28), ZIndex = 6}, body)
		if mission then
			local def
			for _, md in ipairs(m.Missions or {}) do if md.Tier == mission.Tier then def = md end end
			local box = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.3, Size = UDim2.fromScale(1, 1), ZIndex = 7}, area)
			Kit.corner(box, 12); Kit.stroke(box, rgb("22324F"), 2)
			Kit.title(box, ((def and def.Label or "Crew") .. " mission"):upper(), 18, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(300, 24), pos = UDim2.fromOffset(14, 10), z = 8})
			local duration = (mission.EndTime or 0) - (mission.StartTime or 0)
			if duration <= 0 then duration = 3600 end
			local elapsed = os.time() - (mission.StartTime or 0)
			local pct = math.clamp(elapsed / duration, 0, 1)
			local done = pct >= 1
			local remaining = math.max(0, duration - elapsed)
			local timeLbl = txt(box, done and "DONE!" or (math.floor(remaining / 60) .. "m " .. (remaining % 60) .. "s"), UDim2.new(1, -414, 0, 12), UDim2.fromOffset(200, 20),
				14, done and C.GOLD or C.SOFT, {xa = Enum.TextXAlignment.Right})
			local bar = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(14, 44), Size = UDim2.new(1, -228, 0, 12), ZIndex = 8, ClipsDescendants = true}, box)
			Kit.corner(bar, "full"); Kit.stroke(bar, C.DEEP, 2)
			local fill = new("Frame", {BackgroundColor3 = done and C.GOLD or rgb("2CC9D3"), Size = UDim2.fromScale(pct, 1), ZIndex = 9, BorderSizePixel = 0}, bar)
			Kit.corner(fill, "full")
			if def then
				local extra = missionExtra(def)
				txt(box, short(def.BeliMin * beliMult) .. "–" .. short(def.BeliMax * beliMult) .. " Beli" .. (extra ~= "" and (" · " .. extra) or ""),
					UDim2.fromOffset(14, 66), UDim2.new(1, -228, 0, 20), 13, C.GOLD_T)
			end
			local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -14, 0.5, 0), Size = UDim2.fromOffset(180, 50), ZIndex = 8}, box)
			local shown
			local function showButton(isDone)
				if shown == isDone then return end
				shown = isDone
				holder:ClearAllChildren()
				local b, f, ink = Kit.button(holder, isDone and "gold" or "dark", UDim2.fromOffset(180, 44), {radius = 10, depth = 4, z = 9})
				Kit.title(f, isDone and "COLLECT" or "ON MISSION", 18, isDone and Color3.new(1, 1, 1) or ink, {size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center, z = 12})
				if isDone then
					Kit.pulse(f, C.GOLD, 8)
					b.MouseButton1Click:Connect(function()
						SFX.play("Click")
						if refs.FireAction then refs.FireAction({Type = "CollectCrewMission", CrewName = name}) end
					end)
				end
			end
			showButton(done)
			-- the page doesn't rebuild when a mission finishes; turn the button into COLLECT when the timer says so
			timeLbl:GetPropertyChangedSignal("Text"):Connect(function() showButton(timeLbl.Text == "DONE!") end)
			table.insert(timers, {timeLbl = timeLbl, barFill = fill, startTime = mission.StartTime or 0, endTime = mission.EndTime or 0})
		else
			new("UIGridLayout", {CellSize = UDim2.new(1 / 3, -7, 1, 0), CellPadding = UDim2.fromOffset(10, 0), SortOrder = Enum.SortOrder.LayoutOrder}, area)
			for i, md in ipairs(m.Missions or {}) do
				local card = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.3, LayoutOrder = i, ZIndex = 7}, area)
				Kit.corner(card, 12); Kit.stroke(card, rgb("22324F"), 2)
				Kit.title(card, md.Label:upper(), 18, owned and Color3.new(1, 1, 1) or rgb("8A98B0"), {size2 = UDim2.new(1, -70, 0, 22), pos = UDim2.fromOffset(12, 8), z = 8})
				txt(card, durText(md.Duration), UDim2.new(1, -62, 0, 9), UDim2.fromOffset(50, 20), 13, C.SEA_T, {xa = Enum.TextXAlignment.Right})
				txt(card, short(md.BeliMin * beliMult) .. "–" .. short(md.BeliMax * beliMult) .. " Beli", UDim2.fromOffset(12, 32), UDim2.new(1, -24, 0, 18), 13, C.GOLD_T)
				txt(card, missionExtra(md), UDim2.fromOffset(12, 50), UDim2.new(1, -24, 0, 30), 12, C.SOFT, {wrap = true, ya = Enum.TextYAlignment.Top, font = Kit.FONT_SEMI})
				if owned then
					local b, f, ink = Kit.button(card, "gold", UDim2.new(1, -24, 0, 32), {radius = 8, depth = 3, border = 2, anchor = Vector2.new(0, 1),
						pos = UDim2.new(0, 12, 1, -12), z = 8})
					local r = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 11}, f)
					new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
						VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, r)
					txt(r, "SEND ·", UDim2.new(), UDim2.fromOffset(0, 20), 13, ink, {auto = Enum.AutomaticSize.X, order = 1, z = 11})
					Kit.image(r, Assets.Icon.Beli, UDim2.fromOffset(18, 18), {z = 11}).LayoutOrder = 2
					txt(r, short(md.Cost or 0), UDim2.new(), UDim2.fromOffset(0, 20), 13, ink, {auto = Enum.AutomaticSize.X, order = 3, z = 11})
					b.MouseButton1Click:Connect(function()
						if not slot then
							SFX.play("Error")
							if refs.MakeToast then refs.MakeToast("Equip " .. name .. " first to deploy!", C.RED, 2.5) end
							return
						end
						SFX.play("Click")
						if refs.FireAction then refs.FireAction({Type = "DeployCrewMission", CrewName = name, Tier = md.Tier}) end
					end)
				end
			end
		end
	end
	renderPanel()
	return true
end

return CrewView
