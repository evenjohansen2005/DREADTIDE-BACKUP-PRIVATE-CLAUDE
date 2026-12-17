-- JobsView.lua: the Jobs page (redesign board Jobs.dc.html). Left: the job you're working, right: every job.
-- Pay mirrors the server auto-cycle (ActionTrain.TrainingSync): Reward × Beli boosts × 1.42 per boss beaten.
-- The ring, timer and lifetime total are kept live by LiveUpdaters.updateJobLive through _live.job* refs.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local GameHelpers = require(script.Parent:WaitForChild("GameHelpers"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local JobsView = {}

local ARC_PAY = 1.42 -- per boss beaten (ActionTrain auto-cycle)
local OFFLINE_RATE = 0.25 -- ServerMain offline earnings

-- Utils.fmt without trailing zeros: 20.0K -> 20K, 2.50B -> 2.5B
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

-- Invisible label for a LiveUpdaters ref whose text we restyle ourselves
local function proxy(parent, onText)
	local p = new("TextLabel", {BackgroundTransparency = 1, TextTransparency = 1, Size = UDim2.fromOffset(1, 1), Text = "", Visible = false, Name = "LiveProxy"}, parent)
	p:GetPropertyChangedSignal("Text"):Connect(function() onText(p.Text) end)
	return p
end

local function hlist(parent, pad, z)
	local f = new("Frame", {BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 0), ZIndex = z or 8}, parent)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, pad or 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, f)
	return f
end

local function lockIcon(parent, pos)
	local f = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(14, 16), Position = pos, AnchorPoint = Vector2.new(1, 0.5), ZIndex = 9}, parent)
	local shackle = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(8, 10), Position = UDim2.fromOffset(3, 0), ZIndex = 9}, f)
	Kit.corner(shackle, "full"); Kit.stroke(shackle, rgb("6E82A6"), 2)
	local body = new("Frame", {BackgroundColor3 = rgb("6E82A6"), Size = UDim2.fromOffset(12, 9), Position = UDim2.fromOffset(1, 7), ZIndex = 10, BorderSizePixel = 0}, f)
	Kit.corner(body, 2)
	return f
end

-- Progress ring: each half clips a full ring whose stroke gradient is half opaque; rotating the gradient sweeps the arc
local function ring(parent, color)
	local halves = {}
	for i, side in ipairs({"L", "R"}) do
		local clip = new("Frame", {BackgroundTransparency = 1, ClipsDescendants = true, Size = UDim2.fromScale(0.5, 1),
			Position = UDim2.fromScale(i == 1 and 0 or 0.5, 0), ZIndex = 7, Name = "Half" .. side}, parent)
		local c = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromScale(172 / 120, 172 / 240),
			Position = UDim2.fromScale(i == 1 and 1 or 0, 0.5), ZIndex = 7}, clip)
		Kit.corner(c, "full")
		local st = Kit.stroke(c, color, 20)
		halves[side] = new("UIGradient", {Transparency = NumberSequence.new({NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.5, 0),
			NumberSequenceKeypoint.new(0.501, 1), NumberSequenceKeypoint.new(1, 1)})}, st)
	end
	return function(p)
		p = math.clamp(p, 0, 1)
		halves.R.Rotation = math.min(p, 0.5) * 360
		halves.L.Rotation = 180 + math.clamp(p - 0.5, 0, 0.5) * 360
	end
end

local function coinLoop(img, dx, delay)
	local start = img.Position
	task.spawn(function()
		task.wait(delay)
		while img.Parent do
			img.Position, img.ImageTransparency, img.Size = start, 1, UDim2.fromOffset(20, 20)
			TweenService:Create(img, TweenInfo.new(1.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Position = start + UDim2.fromOffset(dx, -120), Size = UDim2.fromOffset(32, 32)}):Play()
			TweenService:Create(img, TweenInfo.new(0.3), {ImageTransparency = 0}):Play()
			task.wait(0.32)
			if not img.Parent then break end
			TweenService:Create(img, TweenInfo.new(1.28, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {ImageTransparency = 1}):Play()
			task.wait(1.3)
		end
	end)
end

local function tile(parent, value, sub, order)
	local t = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.2, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 52),
		LayoutOrder = order, ZIndex = 8}, parent)
	Kit.corner(t, 10); Kit.stroke(t, rgb("22324F"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14)}, t)
	new("UIListLayout", {HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, t)
	local vh, v = Kit.title(t, value, 20, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(0, 24), auto = Enum.AutomaticSize.X, xa = Enum.TextXAlignment.Center, z = 9})
	vh.LayoutOrder = 1
	txt(t, sub, UDim2.new(), UDim2.fromOffset(0, 16), 12, C.SUB, {auto = Enum.AutomaticSize.X, order = 2, z = 9, xa = Enum.TextXAlignment.Center})
	return t, v
end

local function buildActive(ctx, cv, info)
	local State, _live = ctx.State, ctx._live
	local jobs = State.Jobs or {}
	local active = info.active
	local sec = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(48, 96), Size = UDim2.fromOffset(500, 460), ZIndex = 5, Name = "Working"}, cv)

	-- ring + chest
	local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 0), Size = UDim2.fromOffset(240, 240), ZIndex = 6}, sec)
	local disc = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.15, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(172, 172), ZIndex = 6}, holder)
	Kit.corner(disc, "full"); Kit.stroke(disc, rgb("0A1222"), 20)
	-- the track is what LiveUpdaters pops and bursts particles from on each payout; its fill is a size proxy for the ring
	local track = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1),
		ZIndex = 7, Name = "RingTrack"}, holder)
	local setRing = ring(track, C.GOLD)
	local fill = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(0, 1), ZIndex = 7, Name = "RingFill"}, track)
	fill:GetPropertyChangedSignal("Size"):Connect(function() setRing(fill.Size.X.Scale) end)
	local chest = Kit.image(holder, Assets.Icon.Jobs, UDim2.fromOffset(140, 140), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0.5, -6), z = 8,
		color = active and Color3.new(1, 1, 1) or rgb("7A8496")})

	if active then
		local duration = jobs.Duration or 10
		local startTime = jobs.StartTime or os.time()
		local elapsed = math.max(0, math.max(0, (_live.jobbarSyncOsTime or os.time()) - startTime) + (os.clock() - (_live.jobbarSyncTick or os.clock())))
		local pct = math.min(1, elapsed / math.max(1, duration))
		local isDone = elapsed >= duration
		if not isDone then _live.jobCelebrated = false end
		fill.Size = UDim2.fromScale(pct, 1)
		setRing(pct)
		_live.jobBarFill = fill
		_live.jobbarSyncTick, _live.jobbarSyncOsTime = os.clock(), os.time()
		Kit.bob(chest, 4, 1.2)
		for i, c in ipairs({{100, 40, -30, 0}, {120, 50, 30, 0.5}}) do
			local coin = Kit.image(holder, Assets.Icon.Beli, UDim2.fromOffset(20, 20), {pos = UDim2.fromOffset(c[1], c[2]), z = 9, transparency = 1, name = "Coin" .. i})
			coinLoop(coin, c[3], c[4])
		end

		local capRow = hlist(sec, 10)
		capRow.AnchorPoint, capRow.Position, capRow.Size = Vector2.new(0.5, 0), UDim2.new(0.5, 0, 0, 250), UDim2.fromOffset(0, 18)
		txt(capRow, "WORKING NOW", UDim2.new(), UDim2.fromOffset(0, 18), 12, C.GREEN_T, {auto = Enum.AutomaticSize.X, order = 1})
		local timeLbl = txt(capRow, isDone and "Ready to collect!" or (math.ceil(duration - elapsed) .. "s remaining"), UDim2.new(), UDim2.fromOffset(0, 18), 12,
			isDone and C.GREEN_T or C.SOFT, {auto = Enum.AutomaticSize.X, order = 2})
		_live.jobTimeLbl = timeLbl
		_live._lastJobDisplaySec = nil

		Kit.title(sec, active:upper(), 38, Color3.new(1, 1, 1), {size2 = UDim2.new(1, 0, 0, 42), pos = UDim2.fromOffset(0, 268), xa = Enum.TextXAlignment.Center, z = 8})
		local payRow = hlist(sec, 8)
		payRow.AnchorPoint, payRow.Position, payRow.Size = Vector2.new(0.5, 0), UDim2.new(0.5, 0, 0, 314), UDim2.fromOffset(0, 36)
		Kit.image(payRow, Assets.Icon.Beli, UDim2.fromOffset(34, 34), {z = 8}).LayoutOrder = 1
		local ph = Kit.title(payRow, "+" .. short(info.pay), 30, C.GOLD_T, {size2 = UDim2.fromOffset(0, 34), auto = Enum.AutomaticSize.X, z = 8})
		ph.LayoutOrder = 2
		txt(payRow, "every " .. duration .. "s", UDim2.new(), UDim2.fromOffset(0, 34), 15, C.SOFT, {auto = Enum.AutomaticSize.X, order = 3})
		local why = short(jobs.Reward or 0) .. " base"
		if info.arcs > 0 then
			why ..= " × " .. string.format("%.2f", info.arcMult) .. " for the " .. info.arcs .. " boss" .. (info.arcs == 1 and "" or "es") .. " you beat"
		end
		if info.beliMult > 1.001 then why ..= " × " .. (math.floor(info.beliMult * 100 + 0.5) / 100) .. " Beli boosts" end
		txt(sec, why, UDim2.fromOffset(0, 354), UDim2.new(1, 0, 0, 18), 13, C.SUB, {xa = Enum.TextXAlignment.Center})
	else
		_live.jobCelebrated = false
		disc.BackgroundTransparency = 0.3
		txt(sec, "NOT WORKING", UDim2.fromOffset(0, 250), UDim2.new(1, 0, 0, 18), 12, C.SUB, {xa = Enum.TextXAlignment.Center})
		Kit.title(sec, "PICK A JOB", 38, Color3.new(1, 1, 1), {size2 = UDim2.new(1, 0, 0, 42), pos = UDim2.fromOffset(0, 268), xa = Enum.TextXAlignment.Center, z = 8})
		txt(sec, "Start one on the right. It pays Beli every 10 seconds, even while you fight, train or roll.", UDim2.fromOffset(40, 314),
			UDim2.new(1, -80, 0, 40), 15, C.SOFT, {xa = Enum.TextXAlignment.Center, wrap = true})
	end

	-- stat tiles
	local tiles = hlist(sec, 10)
	tiles.AnchorPoint, tiles.Position, tiles.Size = Vector2.new(0.5, 0), UDim2.new(0.5, 0, 0, 384), UDim2.fromOffset(0, 52)
	tile(tiles, active and short(info.pay * 60 / math.max(1, jobs.Duration or 10)) or "0", "per minute", 1)
	local gp = State.Gamepasses or {}
	tile(tiles, math.floor(OFFLINE_RATE * 100) .. "%", "of base pay offline, " .. (gp.VIPPlus and 12 or (gp.VIP and 8 or 4)) .. "h max", 2)
	local _, total = tile(tiles, short(State.TotalBeliEarned or 0), "Beli earned, all time", 3)
	-- LiveUpdaters writes the full number; show it short
	_live.jobStatsTotalVal = proxy(sec, function() total.Text = short(State.TotalBeliEarned or 0) end)
end

local function buildList(ctx, cv, info)
	local State, refs = ctx.State, ctx.refs
	local _, face = Kit.card(cv, UDim2.fromOffset(620, 548), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 20), z = 4, radius = 16})
	txt(face, "ALL JOBS · ONE AT A TIME", UDim2.fromOffset(16, 12), UDim2.fromOffset(300, 18), 12, C.SUB)
	txt(face, "Beat bosses to unlock better pay", UDim2.new(1, -316, 0, 12), UDim2.fromOffset(300, 18), 12, C.SUB, {xa = Enum.TextXAlignment.Right})
	local list = new("ScrollingFrame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 38), Size = UDim2.new(1, -28, 1, -52), CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 4, ScrollBarImageColor3 = rgb("2C4570"), BorderSizePixel = 0, ZIndex = 8}, face)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, list)
	new("UIPadding", {PaddingRight = UDim.new(0, 8)}, list)

	local activeReward
	for _, j in ipairs(PrototypeData.Jobs) do if j.Name == info.active then activeReward = j.Reward end end
	local focus, nextShown = nil, false
	for i, job in ipairs(PrototypeData.Jobs) do
		local open = GameHelpers.isJobUnlocked(State, job)
		local isActive = job.Name == info.active
		local isNext = not open and not nextShown
		if isNext then nextShown = true end
		if isActive or (isNext and not focus) then focus = focus or i end

		local border, bg, bgT = rgb("22324F"), rgb("090F1E"), 0.4
		if isActive then border, bg, bgT = rgb("1F6E3C"), rgb("46D278"), 0.88
		elseif isNext then border, bg, bgT = rgb("C88A1A"), rgb("FFC440"), 0.92
		elseif not open then border, bg, bgT = rgb("1A2740"), rgb("090F1E"), 0.55 end
		local row = new("Frame", {BackgroundColor3 = bg, BackgroundTransparency = bgT, Size = UDim2.new(1, 0, 0, 48), LayoutOrder = i, ZIndex = 9}, list)
		Kit.corner(row, 10); Kit.stroke(row, border, 2)

		local numF = new("Frame", {BackgroundColor3 = open and C.GOLD or rgb("16243E"), Size = UDim2.fromOffset(28, 28), Position = UDim2.new(0, 10, 0.5, -14), ZIndex = 10}, row)
		Kit.corner(numF, "full")
		txt(numF, tostring(i), UDim2.new(), UDim2.fromScale(1, 1), 13, open and rgb("3A2205") or rgb("6E82A6"), {xa = Enum.TextXAlignment.Center, z = 11})
		local dim = not open
		txt(row, job.Name, UDim2.fromOffset(50, 6), UDim2.new(1, -250, 0, 20), 15, dim and rgb("8A98B0") or C.TEXT, {z = 10})
		local sub
		if not open then sub = Utils.cleanText(job.Unlock)
		elseif isActive then sub = "Working now"
		elseif activeReward then sub = job.Reward < activeReward and "Pays less than your current job" or "Pays more than your current job"
		else sub = "Unlocked" end
		txt(row, sub, UDim2.fromOffset(50, 25), UDim2.new(1, -250, 0, 16), 12, C.SUB, {font = Kit.FONT_SEMI, z = 10})
		Kit.title(row, "+" .. short(job.Reward), 18, dim and rgb("6E82A6") or C.GOLD_T, {size2 = UDim2.fromOffset(90, 24), anchor = Vector2.new(1, 0.5),
			pos = UDim2.new(1, -146, 0.5, 0), xa = Enum.TextXAlignment.Right, z = 10})

		if isActive then
			local tag = txt(row, "ACTIVE", UDim2.new(1, -10, 0.5, 0), UDim2.fromOffset(0, 22), 12, rgb("06240F"), {anchor = Vector2.new(1, 0.5),
				auto = Enum.AutomaticSize.X, xa = Enum.TextXAlignment.Center, z = 10})
			tag.BackgroundColor3, tag.BackgroundTransparency = rgb("4CD67E"), 0
			Kit.corner(tag, 6)
			new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, tag)
			local b, f, ink = Kit.button(row, "dark", UDim2.fromOffset(58, 30), {radius = 8, depth = 3, border = 2, anchor = Vector2.new(1, 0.5),
				pos = UDim2.new(1, -80, 0.5, -2), z = 10})
			txt(f, "STOP", UDim2.new(), UDim2.fromScale(1, 1), 13, ink, {xa = Enum.TextXAlignment.Center, z = 13})
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				local fire = function() if refs.FireAction then refs.FireAction({Type = "CancelJob"}) end end
				if refs.ShowModal then refs.ShowModal("Cancel Job?", "You will lose the current job's progress.", "Cancel Job", fire) else fire() end
			end)
		elseif open then
			local b, f, ink = Kit.button(row, "gold", UDim2.fromOffset(88, 32), {radius = 8, depth = 3, border = 2, anchor = Vector2.new(1, 0.5),
				pos = UDim2.new(1, -10, 0.5, -2), z = 10})
			txt(f, info.active and "SWITCH" or "START", UDim2.new(), UDim2.fromScale(1, 1), 13, ink, {xa = Enum.TextXAlignment.Center, z = 13})
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				if refs.FireAction then refs.FireAction({Type = "StartJob", JobName = job.Name}) end
			end)
		else
			lockIcon(row, UDim2.new(1, -14, 0.5, 0))
			local hit = new("TextButton", {BackgroundTransparency = 1, Text = "", Size = UDim2.fromScale(1, 1), ZIndex = 12}, row)
			hit.MouseButton1Click:Connect(function() SFX.play("Error") end)
		end
	end
	-- keep the working (or next) job in view
	if focus and focus > 6 then
		task.defer(function() if list.Parent then list.CanvasPosition = Vector2.new(0, (focus - 5) * 54) end end)
	end
end

function JobsView.build(ctx, page)
	local State, _live = ctx.State, ctx._live
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "JobsCanvas")
	_live.jobTimeLbl, _live.jobBarFill, _live.jobPctLbl, _live.jobCycleLbl = nil, nil, nil, nil
	_live.jobStatsTotalVal, _live.jobStatsCompletedVal, _live.jobStatsBeliVal = nil, nil, nil

	local active = State.Jobs and State.Jobs.Active
	if active == false then active = nil end -- server uses false to survive serialization
	local arcs = 0
	for _, p in pairs((State.Story and State.Story.Progress) or {}) do if p.BossCleared then arcs += 1 end end
	local beliMult = (State.Economy and State.Economy._BeliMult) or 1
	local arcMult = ARC_PAY ^ arcs
	local info = {active = active, arcs = arcs, arcMult = arcMult, beliMult = beliMult,
		pay = math.floor(((State.Jobs and State.Jobs.Reward) or 0) * beliMult * arcMult)}

	Kit.title(cv, "JOBS", 44, C.GOLD, {size2 = UDim2.fromOffset(400, 48), pos = UDim2.fromOffset(48, 14), z = 6})
	txt(cv, "Beli keeps coming in while you fight, train and roll.", UDim2.fromOffset(48, 62), UDim2.fromOffset(520, 20), 15, rgb("DCE4F0"))
	buildActive(ctx, cv, info)
	buildList(ctx, cv, info)
	return true
end

return JobsView
