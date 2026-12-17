-- ChooseSlot.lua: "Where does it go?" after a roll (redesign board ChooseSlot.dc.html).
-- The server equips a rolled item straight away (ActionReroll.Reroll), so the choice here is where the NEW item lives:
-- keep it equipped (no action), or stash it with the existing stash actions (SwapStash/StoreStash, SwapStash2/StoreStash2).
-- Cards show each slot as it was before the roll; deltas compare the build you end up with against the old equipped item.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local R = require(script.Parent:WaitForChild("RevealStage"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local WHITE = Color3.new(1, 1, 1)
local RING_IDLE = rgb("2C4570")

local RARITY = {
	Common = rgb("B4BCC8"), Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"),
	Legendary = rgb("FFC040"), Mythical = rgb("FF5C82"), Secret = WHITE,
}

local ChooseSlot = {}

-- stat rows that change between two items (b - a), max 4
local function deltas(a, b)
	local out = {}
	for _, s in ipairs(R.STATS) do
		local d = R.statValue(b, s[1]) - R.statValue(a, s[1])
		if math.abs(d * s[3]) >= 0.5 then table.insert(out, {s[2], R.fmtStat(d, s[3], s[4]), d > 0}) end
		if #out >= 4 then break end
	end
	return out
end

local function cap(parent, text, pos, size, color, z)
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size or UDim2.fromOffset(214, 14), Text = text, Font = Kit.FONT_BOLD,
		TextSize = 12, TextColor3 = color or C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = z or 6}, parent)
end

local function lockIcon(parent, z)
	local box = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(34, 40), ZIndex = z}, parent)
	local shackle = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 0), Size = UDim2.fromOffset(22, 26), ZIndex = z}, box)
	Kit.corner(shackle, "full")
	Kit.stroke(shackle, rgb("6E82A6"), 4)
	local body = new("Frame", {BackgroundColor3 = rgb("6E82A6"), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, 0), Size = UDim2.fromOffset(34, 24), ZIndex = z + 1}, box)
	Kit.corner(body, 5)
	return box
end

--[[ opts:
	gui, z, cat, item (new item), rarity
	replaced       the item the roll replaced (pool entry or nil if unknown/empty)
	getState()     latest server state (Build.Stored / Stored2, Gamepasses)
	act(t)         fires an action table
	onDone()       closed with a choice made
	onRollAgain()  ROLL AGAIN pressed
Returns the session; S.confirm() confirms the current pick (Enter key). ]]
function ChooseSlot.open(opts)
	local cat, item = opts.cat, opts.item
	local spec = R.SPEC[opts.rarity or item.Rarity] or R.SPEC.Rare
	local word = (R.CAT_LABEL[cat] or "ITEM"):lower()
	local A = opts.replaced
	local state = opts.getState and opts.getState()
	local build = state and state.Build or {}
	local stored = R.findItem(cat, build.Stored and build.Stored[cat])
	local stored2 = R.findItem(cat, build.Stored2 and build.Stored2[cat])
	local hasPass = state and state.Gamepasses and state.Gamepasses.ExtraStashSlot
	local newName = item.Name or "?"

	local function stashOption(tag, s, swapType, storeType, locked)
		local o = {tag = tag, shown = s, result = s, locked = locked, disabled = state == nil}
		if s then
			o.action = {Type = swapType, Category = cat}
			o.label = "STASH IT, EQUIP " .. s.Name:upper()
			o.note = newName .. " goes to your stash. " .. s.Name .. " is equipped again."
		else
			o.action = {Type = storeType, Category = cat}
			o.label = "PUT IT IN THE STASH"
			o.note = newName .. " goes to your stash. Nothing is equipped until your next roll."
		end
		return o
	end
	local options = {
		{tag = "EQUIPPED", shown = A, result = item, replaced = A ~= nil and A.Name ~= newName, label = "KEEP IT EQUIPPED",
			note = (A and A.Name ~= newName) and ("Equipped now. Your old " .. A.Name .. " is gone.") or "Equipped right away."},
		stashOption("STASH", stored, "SwapStash", "StoreStash", false),
		stashOption("STASH 2", stored2, "SwapStash2", "StoreStash2", not hasPass),
	}
	-- BEST PICK: the option that leaves the strongest item equipped (only if it clearly wins)
	local best, bestScore, tie = nil, -1, false
	for i, o in ipairs(options) do
		if not o.locked and not o.disabled then
			local sc = R.score(o.result)
			if sc > bestScore + 1e-6 then best, bestScore, tie = i, sc, false elseif math.abs(sc - bestScore) <= 1e-6 then tie = true end
		end
	end
	if tie then best = nil end

	local root = new("Frame", {Name = "ChooseSlotOverlay", BackgroundColor3 = rgb("05070E"), BackgroundTransparency = 0, BorderSizePixel = 0,
		Size = UDim2.fromScale(1, 1), ZIndex = opts.z or 101}, opts.gui)
	local S = R.session(root)
	-- sinks clicks so nothing under the overlay reacts
	new("TextButton", {Name = "Catcher", Text = "", AutoButtonColor = false, BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 1}, root)
	local canvas = Kit.canvas(root, 720, "ChooseCanvas")
	canvas.ZIndex = 2
	-- the reveal stays behind, dimmed
	local bg = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 1}, canvas)
	R.glow(bg, UDim2.fromScale(0.3, 0.5), 1400, spec.glow or spec.c, 0.5, 1)
	R.speedLines(S, bg, spec.c, 0.14, 2, 0.26)
	new("Frame", {BackgroundColor3 = rgb("05070E"), BackgroundTransparency = 0.4, BorderSizePixel = 0, Size = UDim2.fromScale(1, 1), ZIndex = 3}, bg)
	local st = R.stage(canvas, 2)

	-- title
	Kit.title(st, "WHERE DOES IT GO?", 44, WHITE, {anchor = Vector2.new(0.5, 0), pos = UDim2.fromOffset(640, 40), size2 = UDim2.fromOffset(1000, 50),
		xa = Enum.TextXAlignment.Center, stroke = 2.5, shadow = 3, z = 5})
	new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(640, 94), Size = UDim2.fromOffset(1000, 20),
		Text = "Your new " .. word .. " is already equipped. Stash it to keep it safe while you roll.", Font = Kit.FONT_SEMI, TextSize = 16,
		TextColor3 = C.SOFT, ZIndex = 5}, st)

	-- new item card
	local nc = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(64, 150), Size = UDim2.fromOffset(300, 430), ZIndex = 4, Name = "NewItem"}, st)
	R.glow(nc, UDim2.fromScale(0.5, 0.45), 560, spec.glow or spec.c, 0.45, 1)
	local ndrop = new("Frame", {BackgroundColor3 = C.DEEP, Position = UDim2.fromOffset(0, 8), Size = UDim2.fromScale(1, 1), ZIndex = 2}, nc)
	Kit.corner(ndrop, 18)
	local ring = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.new(1, 6, 1, 6), ZIndex = 3}, nc)
	Kit.corner(ring, 21)
	Kit.stroke(ring, spec.c, 3)
	local nf = new("Frame", {BackgroundColor3 = WHITE, Size = UDim2.fromScale(1, 1), ZIndex = 4, Name = "Face"}, nc)
	Kit.corner(nf, 18)
	Kit.vgradient(nf, Kit.C.INK:Lerp(spec.c, 0.35), Kit.C.INK:Lerp(spec.c, 0.12))
	Kit.stroke(nf, C.DEEP, 3)
	local tag = new("TextLabel", {BackgroundColor3 = C.GOLD, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 16), Size = UDim2.fromOffset(48, 18),
		Text = "NEW", Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.INK, ZIndex = 6}, nf)
	Kit.corner(tag, 6)
	Kit.stroke(tag, rgb("4A2C04"), 2)
	local nimg = Kit.image(nf, R.itemImage(cat, item), UDim2.fromOffset(180, 180), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 40), z = 6})
	S:tween(nimg, 1.5, {Position = UDim2.new(0.5, 0, 0, 34)}, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)
	local nm = newName:upper()
	local nfs = 34
	while nfs > 20 and R.textSize(nm, nfs, Kit.FONT_TITLE, 268).Y > nfs * 1.3 do nfs -= 2 end
	Kit.title(nf, nm, nfs, WHITE, {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 226), size2 = UDim2.fromOffset(268, 40), xa = Enum.TextXAlignment.Center, z = 6})
	Kit.title(nf, (opts.rarity or item.Rarity or ""):upper(), 20, spec.c:Lerp(WHITE, 0.3), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 268),
		size2 = UDim2.fromOffset(268, 24), xa = Enum.TextXAlignment.Center, stroke = 1.5, shadow = 2, z = 6})
	local div = new("Frame", {BackgroundColor3 = spec.c, BackgroundTransparency = 0.6, BorderSizePixel = 0, Position = UDim2.fromOffset(16, 302),
		Size = UDim2.new(1, -32, 0, 2), ZIndex = 6}, nf)
	div.Name = "Divider"
	local rows = {}
	for _, s in ipairs(R.STATS) do
		local v = R.statValue(item, s[1])
		if v ~= 0 then table.insert(rows, {s[2], R.fmtStat(v, s[3], s[4])}) end
	end
	local skills = R.skillsFor(cat, item)
	if #skills > 0 then table.insert(rows, {"Skills", tostring(#skills)}) end
	for i, r in ipairs(rows) do
		if i > 5 then break end
		local yy = 314 + (i - 1) * 22
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(16, yy), Size = UDim2.fromOffset(160, 20), Text = r[1], Font = Kit.FONT_BOLD,
			TextSize = 15, TextColor3 = C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, nf)
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -16, 0, yy), Size = UDim2.fromOffset(110, 20), Text = r[2],
			Font = Kit.FONT_BOLD, TextSize = 15, TextColor3 = WHITE, TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 6}, nf)
	end
	R.appear(S, nc, 0.35, 0, 16)

	-- arrow
	local arrow = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(382, 345), Size = UDim2.fromOffset(60, 40), ZIndex = 4, Name = "Arrow"}, st)
	local shaft = new("Frame", {BackgroundColor3 = C.GOLD, BorderSizePixel = 0, AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.fromOffset(4, 20), Size = UDim2.fromOffset(40, 7), ZIndex = 4}, arrow)
	Kit.corner(shaft, "full")
	for _, rot in ipairs({40, -40}) do
		local h = new("Frame", {BackgroundColor3 = C.GOLD, BorderSizePixel = 0, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.fromOffset(50, 20 + (rot > 0 and -6 or 6)),
			Size = UDim2.fromOffset(24, 7), Rotation = rot, ZIndex = 4}, arrow)
		Kit.corner(h, "full")
	end
	S:tween(arrow, 0.6, {Position = UDim2.fromOffset(390, 345)}, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)

	-- slot cards
	local sel = 1
	local cards = {}
	local confirmRow, refreshConfirm
	local function select(i)
		local o = options[i]
		if not o or o.locked or o.disabled then return end
		sel = i
		for j, c in ipairs(cards) do
			local on = j == sel
			c.ring.Color = on and C.GOLD or c.idle
			c.ring.Thickness = on and 4 or 2
			c.glow.Visible = on
			S:tween(c.holder, 0.15, {Position = UDim2.fromOffset(c.x, on and 144 or 150)})
		end
		refreshConfirm()
	end

	for i, o in ipairs(options) do
		local x = 460 + (i - 1) * 257
		local shown = o.shown
		local idle = shown and RARITY[shown.Rarity] or RING_IDLE
		local on = i == sel
		local holder = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundTransparency = 1, Position = UDim2.fromOffset(x, on and 144 or 150),
			Size = UDim2.fromOffset(242, 420), ZIndex = 4, Name = "Slot" .. i}, st)
		local glow = R.glow(holder, UDim2.fromScale(0.5, 0.5), 420, C.GOLD, 0.3, 1)
		glow.Visible = on
		local drop = new("Frame", {BackgroundColor3 = C.DEEP, Position = UDim2.fromOffset(0, 8), Size = UDim2.fromScale(1, 1), ZIndex = 2}, holder)
		Kit.corner(drop, 16)
		local rf = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, 6, 1, 6), ZIndex = 3}, holder)
		Kit.corner(rf, 19)
		local ringStroke = Kit.stroke(rf, on and C.GOLD or idle, on and 4 or 2)
		local face = new("Frame", {BackgroundColor3 = WHITE, BackgroundTransparency = 0.04, Size = UDim2.fromScale(1, 1), ZIndex = 4, Name = "Face"}, holder)
		Kit.corner(face, 16)
		Kit.vgradient(face, rgb("1E3050"), rgb("101B30"))
		Kit.stroke(face, C.DEEP, 3)
		local equippedTag = o.tag == "EQUIPPED"
		local tw = math.ceil(R.textSize(o.tag, 11, Kit.FONT_BOLD).X) + 16
		local t = new("TextLabel", {BackgroundColor3 = equippedTag and rgb("4CD67E") or RING_IDLE, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 14),
			Size = UDim2.fromOffset(tw, 16), Text = o.tag, Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = equippedTag and rgb("06240F") or C.SOFT, ZIndex = 6}, face)
		Kit.corner(t, 5)
		local box = new("Frame", {BackgroundColor3 = o.locked and rgb("090F1E") or idle:Lerp(rgb("0E2040"), 0.7), BackgroundTransparency = o.locked and 0.4 or 0,
			AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 40), Size = UDim2.fromOffset(110, 110), ZIndex = 6}, face)
		Kit.corner(box, 14)
		Kit.stroke(box, idle, 2)
		local name, rarity, stats
		if o.locked then
			lockIcon(box, 7)
			name, rarity, stats = "Second stash", "LOCKED", "Extra Stash Slot game pass"
		elseif shown then
			Kit.image(box, R.itemImage(cat, shown), UDim2.fromOffset(92, 92), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.fromScale(0.5, 0.5), z = 7,
				transparency = o.replaced and 0.35 or 0})
			name, rarity, stats = shown.Name, (shown.Rarity or ""):upper(), shown.EffectText or ""
		else
			name, rarity, stats = "Empty slot", "", o.disabled and "Couldn't read your stash" or ""
		end
		if o.replaced then
			local rp = new("TextLabel", {BackgroundColor3 = Kit.C.RED, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 1, 0), Size = UDim2.fromOffset(78, 18),
				Text = "REPLACED", Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = WHITE, Rotation = -6, ZIndex = 8}, box)
			Kit.corner(rp, 5)
			Kit.stroke(rp, rgb("3E0609"), 2)
		end
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 160), Size = UDim2.fromOffset(214, 22), Text = name,
			Font = Kit.FONT_BOLD, TextSize = 19, TextColor3 = (shown or o.locked) and WHITE or C.SUB, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 6}, face)
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 184), Size = UDim2.fromOffset(214, 16), Text = rarity,
			Font = Kit.FONT_BOLD, TextSize = 14, TextColor3 = o.locked and rgb("6E82A6") or idle, ZIndex = 6}, face)
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 202), Size = UDim2.fromOffset(214, 34), Text = stats,
			Font = Kit.FONT_SEMI, TextSize = 13, TextColor3 = C.SUB, TextWrapped = true, TextYAlignment = Enum.TextYAlignment.Top, ZIndex = 6}, face)
		if not o.locked and not o.disabled then
			new("Frame", {BackgroundColor3 = WHITE, BackgroundTransparency = 0.92, BorderSizePixel = 0, Position = UDim2.fromOffset(14, 242), Size = UDim2.new(1, -28, 0, 2), ZIndex = 6}, face)
			cap(face, "IF YOU PICK THIS", UDim2.fromOffset(14, 252))
			new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 268), Size = UDim2.fromOffset(214, 18),
				Text = "Equipped: " .. (o.result and o.result.Name or "nothing"), Font = Kit.FONT_SEMI, TextSize = 13, TextColor3 = o.result and C.SOFT or Kit.C.RED_T,
				TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 6}, face)
			local ds = deltas(A, o.result)
			if #ds == 0 then
				new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 290), Size = UDim2.fromOffset(214, 20), Text = "No stat change",
					Font = Kit.FONT_BOLD, TextSize = 14, TextColor3 = C.SUB, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, face)
			end
			for k, d in ipairs(ds) do
				local yy = 290 + (k - 1) * 22
				new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, yy), Size = UDim2.fromOffset(120, 20), Text = d[1], Font = Kit.FONT_SEMI,
					TextSize = 15, TextColor3 = C.SOFT, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, face)
				new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -14, 0, yy), Size = UDim2.fromOffset(90, 20), Text = d[2],
					Font = Kit.FONT_BOLD, TextSize = 15, TextColor3 = d[3] and Kit.C.GREEN_T or Kit.C.RED_T, TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 6}, face)
			end
		end
		if i == best then
			local bp = new("TextLabel", {BackgroundColor3 = rgb("4CD67E"), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.fromOffset(84, 20),
				Text = "BEST PICK", Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = rgb("06240F"), ZIndex = 6}, face)
			Kit.corner(bp, 6)
			Kit.stroke(bp, rgb("0A3A1C"), 2)
		end
		if o.locked or o.disabled then
			face.BackgroundTransparency = 0.4
			holder.AutoButtonColor = false
		else
			holder.Activated:Connect(function()
				if not S:live() then return end
				SFX.play("Click")
				select(i)
			end)
		end
		cards[i] = {holder = holder, ring = ringStroke, idle = idle, glow = glow, x = x}
		R.appear(S, holder, 0.3, 0.05 + i * 0.06, 16)
	end

	-- confirm row
	local done = false
	local function finish(fn)
		if done then return end
		done = true
		S:close(0.2)
		if fn then fn() end
	end
	function S.confirm()
		if done or not S:live() then return end
		local o = options[sel]
		if o.action then
			-- only move it if it's still the equipped item (the build may have changed underneath)
			local fresh = opts.getState and opts.getState()
			local active = fresh and fresh.Build and fresh.Build.Active and fresh.Build.Active[cat]
			if active == newName and opts.act then
				opts.act(o.action)
				SFX.play("Equip")
			end
		else
			SFX.play("Click")
		end
		finish(opts.onDone)
	end

	confirmRow = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(460, 600), Size = UDim2.fromOffset(756, 70), ZIndex = 6, Name = "Confirm"}, st)
	local again = R.button(confirmRow, "ROLL AGAIN", "dark", UDim2.new(1, 0, 0, 7), {anchor = Vector2.new(1, 0), h = 48, size = 14, pad = 16, key = "R", z = 6, name = "RollAgain"})
	again.Activated:Connect(function() if S:live() then finish(opts.onRollAgain) end end)
	local confirmBtn, noteLbl
	function refreshConfirm()
		if confirmBtn then confirmBtn:Destroy() end
		local o = options[sel]
		local fs = 24
		while fs > 16 and R.textSize(o.label, fs, Kit.FONT_TITLE).X > 380 do fs -= 2 end
		local w
		confirmBtn, w = R.button(confirmRow, o.label, "gold", UDim2.fromOffset(0, 0), {h = 62, size = fs, title = true, pad = 24, z = 6, name = "ConfirmBtn"})
		confirmBtn.Activated:Connect(function() S.confirm() end)
		if not noteLbl then
			noteLbl = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(260, 62), Font = Kit.FONT_SEMI, TextSize = 14, TextColor3 = C.SUB,
				TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, confirmRow)
		end
		noteLbl.Position = UDim2.fromOffset(w + 14, 0)
		noteLbl.Size = UDim2.fromOffset(math.max(140, 756 - w - 14 - 160), 62)
		noteLbl.Text = o.note or ""
	end
	refreshConfirm()
	R.appear(S, confirmRow, 0.3, 0.25, 16)
	S.select = select
	return S
end

return ChooseSlot
