-- DailyView.lua: the Daily page (redesign board Daily.dc.html): 7-day streak, today's 5 challenges, playtime rewards.
-- Rewards mirror ActionDaily.lua: Beli = best unlocked job reward x day multiplier x Beli boost; pass XP from EventService.grantBPXP.
-- Also owns the DAILY / BATTLE PASS tab strip that BattlePassView reuses.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local DailyView = {}

local STREAK_COOLDOWN = 82800 -- 23h, same as ActionDaily
local STREAK_BREAK = 172800 -- 48h late: first time it waits, second time it resets
local KINDS = {"Bloodline", "Fruit", "Style", "Weapon"}
local DIFF = {{"EASY", rgb("46D278")}, {"MEDIUM", rgb("FFC93F")}, {"MEDIUM", rgb("FFC93F")}, {"HARD", rgb("FF6A6E")}, {"HARD", rgb("FF6A6E")}}
-- task key -> page the GO button opens
local GO_PAGE = {JobsDone = "Jobs", StoryFights = "Fight", FishCasts = "Fishing", RollsUsed = "Rerolls", TrainMinutes = "Train",
	DungeonFloors = "Dungeon", CrewMissionsSent = "Crew"}
local MUTED_T = rgb("6E82A6")

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
		TextWrapped = opts.wrap or false, AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 8, LayoutOrder = opts.order or 0,
		TextTruncate = opts.wrap and Enum.TextTruncate.None or Enum.TextTruncate.AtEnd, Name = opts.name or "Label"}, parent)
end
DailyView.txt = txt

-- 1500000 -> "1.5M", 20000 -> "20K"
local function short(n)
	for _, u in ipairs({{1e12, "T"}, {1e9, "B"}, {1e6, "M"}, {1e3, "K"}}) do
		if n >= u[1] then
			local v = math.floor(n / u[1] * 10 + 0.5) / 10
			return (v == math.floor(v) and tostring(math.floor(v)) or tostring(v)) .. u[2]
		end
	end
	return tostring(math.floor(n))
end
DailyView.short = short

-- {Bloodline=2, Fruit=2, Style=2, Weapon=2} -> "+2 all" (or "+2 of every reroll" when long)
local function rerollText(r, long)
	r = r or {}
	local n, same = r.Bloodline or 0, true
	for _, k in ipairs(KINDS) do if (r[k] or 0) ~= n then same = false end end
	if same and n > 0 then return long and ("+" .. n .. " of every reroll") or ("+" .. n .. " all") end
	local parts, ones = {}, true
	for _, k in ipairs(KINDS) do
		if (r[k] or 0) > 0 then table.insert(parts, k); if r[k] ~= 1 then ones = false end end
	end
	if ones then return table.concat(parts, " + ") .. " reroll" end
	parts = {}
	for _, k in ipairs(KINDS) do if (r[k] or 0) > 0 then table.insert(parts, r[k] .. " " .. k) end end
	return table.concat(parts, " + ")
end

-- same as BuildCalculator.getBestUnlockedJob (server-only module)
local function bestJobReward(State)
	local best
	for _, job in ipairs(PrototypeData.Jobs or {}) do
		local unlocked = not job.Locked
		if job.Locked and job.UnlockArc then
			local p = State.Story and State.Story.Progress and State.Story.Progress[job.UnlockArc]
			unlocked = p ~= nil and p.BossCleared == true
		end
		if unlocked and (not best or job.Reward > best) then best = job.Reward end
	end
	return best or 1000
end

local function passXP(State, amount)
	return State.BattlePassPremium and math.floor(amount * 1.25) or amount
end

local function streakInfo(State)
	local daily = State.Daily or {}
	local last = daily.StreakClaimedTime or 0
	local since = os.time() - last
	local canClaim = since >= STREAK_COOLDOWN
	local streakDay = daily.StreakDay or 0
	local today = streakDay % 7 + 1
	-- the server resets on a second late claim in a row
	local broken = canClaim and last > 0 and since > STREAK_BREAK and daily.StreakMissed == true
	if broken then today = 1 end
	return {canClaim = canClaim, today = today, streakDay = streakDay, wait = math.max(0, STREAK_COOLDOWN - since),
		late = canClaim and last > 0 and since > STREAK_BREAK, broken = broken}
end

-- claimable counts for the tab badges: streak + challenges + playtime, and Battle Pass tiers
function DailyView.counts(State)
	local daily = State.Daily or {}
	local n = streakInfo(State).canClaim and 1 or 0
	local prog, done = daily.TaskProgress or {}, daily.TaskClaimed or {}
	for i, t in ipairs(PrototypeData.getDailyTasks(math.floor(os.time() / 86400))) do
		if (prog[t.Key] or 0) >= t.Need and not done[tostring(i)] and not done[i] then n += 1 end
	end
	local tiers = daily.ClaimedTiers or {}
	for i, tier in ipairs(PrototypeData.PlaytimeTiers or {}) do
		if (daily.PlaytimeSeconds or 0) >= tier.Seconds and not tiers[i] and not tiers[tostring(i)] then n += 1 end
	end
	local pass = 0
	local claimed, prem = State.BattlePassClaimed or {}, State.BattlePassPremium == true
	for t = 1, State.BattlePassTier or 0 do
		local v = math.min(claimed[t] or claimed[tostring(t)] or 0, 3)
		if v % 2 < 1 or (prem and v < 2) then pass += 1 end
	end
	return n, pass
end

local function badge(parent, n, z)
	local b = new("Frame", {BackgroundColor3 = C.RED, Size = UDim2.fromOffset(0, 18), AutomaticSize = Enum.AutomaticSize.X, LayoutOrder = 2, ZIndex = z}, parent)
	Kit.corner(b, "full")
	new("UIPadding", {PaddingLeft = UDim.new(0, 7), PaddingRight = UDim.new(0, 7)}, b)
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 18), AutomaticSize = Enum.AutomaticSize.X, Text = tostring(n),
		Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = Color3.new(1, 1, 1), ZIndex = z + 1}, b)
end

-- DAILY / BATTLE PASS tabs at the board's (40, 78)
function DailyView.tabs(ctx, cv, active)
	local refs = ctx.refs
	local dailyN, passN = DailyView.counts(ctx.State)
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 14), Size = UDim2.fromOffset(400, 44), ZIndex = 5, Name = "Tabs"}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, head)
	for i, t in ipairs({{"Daily", "DAILY", "green", rgb("06240F"), 84, dailyN}, {"BattlePass", "BATTLE PASS", "gold", rgb("3A2205"), 128, passN}}) do
		local on = active == t[1]
		local w = t[5] + (t[6] > 0 and 30 or 0)
		local b, f = Kit.button(head, on and t[3] or "dark", UDim2.fromOffset(w, 40), {radius = 10, depth = 4, z = 6})
		b.LayoutOrder = i
		local row = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10}, f)
		new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, row)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(0, 40), AutomaticSize = Enum.AutomaticSize.X, Text = t[2], Font = Kit.FONT_BOLD,
			TextSize = 14, TextColor3 = on and t[4] or C.TEXT, LayoutOrder = 1, ZIndex = 10}, row)
		if t[6] > 0 then badge(row, t[6], 11) end
		if not on then
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				if refs.NavNavigate then refs.NavNavigate(t[1]) end
			end)
		end
	end
end

-- flat greyed button (waiting / claimed)
local function flatBtn(parent, text, size, pos, anchor)
	local f = new("Frame", {BackgroundColor3 = rgb("1A2A46"), Size = size, Position = pos, AnchorPoint = anchor or Vector2.zero, ZIndex = 8}, parent)
	Kit.corner(f, 9); Kit.stroke(f, rgb("060B16"), 2)
	txt(f, text, UDim2.new(), UDim2.fromScale(1, 1), 12, MUTED_T, {xa = Enum.TextXAlignment.Center, z = 9})
	return f
end

local function bar(parent, frac, color)
	local b = new("Frame", {BackgroundColor3 = rgb("0A1222"), Size = UDim2.new(1, 0, 0, 10), ZIndex = 8, ClipsDescendants = true}, parent)
	Kit.corner(b, "full"); Kit.stroke(b, C.DEEP, 2)
	local fill = new("Frame", {BackgroundColor3 = color, Size = UDim2.fromScale(math.clamp(frac, 0, 1), 1), ZIndex = 9, BorderSizePixel = 0}, b)
	Kit.corner(fill, "full")
	return b
end

local function claimFx(target)
	local sc = new("UIScale", {}, target)
	TweenService:Create(sc, TweenInfo.new(0.2, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1.04}):Play()
	task.delay(0.25, function() if sc.Parent then TweenService:Create(sc, TweenInfo.new(0.15), {Scale = 1}):Play() end end)
end

local function buildStreak(ctx, cv, opts, s, jobReward, beliMult)
	local State, refs, _live = ctx.State, ctx.refs, ctx._live or {}
	local _, card = Kit.card(cv, UDim2.new(1, -80, 0, 190), {pos = UDim2.fromOffset(40, 70), z = 4, radius = 16})
	-- left: title + rule
	txt(card, "DAILY STREAK", UDim2.fromOffset(18, 24), UDim2.fromOffset(210, 16), 12, C.SUB)
	Kit.title(card, "DAY " .. (s.canClaim and s.today or s.streakDay), 50, C.GOLD, {size2 = UDim2.fromOffset(210, 52), pos = UDim2.fromOffset(18, 44), z = 8})
	local rule = s.broken and "You missed a day twice in a row, so this claim starts over at day 1."
		or s.late and "Late, but your streak waited for you. Miss the next one too and it starts over."
		or "Miss a day and it waits for you, once. Miss the next one too and it starts over."
	txt(card, rule, UDim2.fromOffset(18, 102), UDim2.fromOffset(210, 54), 13, C.SOFT, {font = Kit.FONT_SEMI, wrap = true, ya = Enum.TextYAlignment.Top})

	-- 7 days
	local grid = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(246, 20), Size = UDim2.new(1, -246 - 186, 0, 150), ZIndex = 6}, card)
	new("UIGridLayout", {CellSize = UDim2.new(1 / 7, -7, 1, 0), CellPadding = UDim2.fromOffset(8, 0), SortOrder = Enum.SortOrder.LayoutOrder}, grid)
	local doneThrough = s.canClaim and (s.today - 1) or s.streakDay
	for d = 1, 7 do
		local rw = (PrototypeData.DailyRewards or {})[d] or {}
		local done, now, big = d <= doneThrough, s.canClaim and d == s.today, d == 7
		-- holder so the glow can sit behind the cell (children always draw over their parent)
		local holder = new("Frame", {BackgroundTransparency = 1, LayoutOrder = d, ZIndex = 7}, grid)
		local cell = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Size = UDim2.fromScale(1, 1), ZIndex = 7}, holder)
		Kit.corner(cell, 12)
		local st = Kit.stroke(cell, rgb("22324F"), 2)
		if now then
			cell.BackgroundColor3, cell.BackgroundTransparency, st.Color = rgb("FFC440"), 0, rgb("4A2C04")
			Kit.fade(cell, 90, {{0, 0.72}, {1, 0.94}})
			-- gold ring + breathing glow (board @keyframes pulse)
			local ring = new("Frame", {BackgroundTransparency = 1, Size = UDim2.new(1, 6, 1, 6), Position = UDim2.fromOffset(-3, -3), ZIndex = 8}, cell)
			Kit.corner(ring, 14)
			local rs = new("UIStroke", {Color = C.GOLD, Thickness = 3}, ring)
			local glow = new("Frame", {BackgroundColor3 = C.GOLD, BackgroundTransparency = 0.6, Size = UDim2.new(1, 20, 1, 20), Position = UDim2.fromOffset(-10, -10), ZIndex = 6}, holder)
			Kit.corner(glow, 20)
			local info = TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)
			TweenService:Create(glow, info, {BackgroundTransparency = 0.88}):Play()
			TweenService:Create(rs, info, {Transparency = 0.25}):Play()
		elseif done then
			cell.BackgroundColor3, cell.BackgroundTransparency, st.Color = C.GREEN, 0.92, rgb("1F6E3C")
		elseif big then
			cell.BackgroundColor3, cell.BackgroundTransparency, st.Color = rgb("AF5AFF"), 0.86, rgb("6A2AB8")
		end
		local col = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 8}, cell)
		new("UIListLayout", {HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, col)
		txt(col, "DAY " .. d, UDim2.new(), UDim2.new(1, 0, 0, 14), 11, C.SUB, {xa = Enum.TextXAlignment.Center, order = 1})
		local iconBox = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(64, 52), LayoutOrder = 2, ZIndex = 8}, col)
		local icon = Kit.image(iconBox, big and Assets.Icon.Crate or Assets.Icon.Daily, UDim2.fromOffset(big and 64 or 46, 52),
			{anchor = Vector2.new(0.5, 0), pos = UDim2.fromScale(0.5, 0), z = 9, transparency = done and 0.55 or 0})
		if now then Kit.bob(icon, 6, 0.8) end
		txt(col, rerollText(rw.Rerolls), UDim2.new(), UDim2.new(1, -4, 0, 16), 13, C.TEXT, {xa = Enum.TextXAlignment.Center, order = 3})
		txt(col, short(math.floor(jobReward * (rw.BeliJobMult or 1) * beliMult)) .. " Beli", UDim2.new(), UDim2.new(1, -4, 0, 15), 12, C.GOLD_T,
			{font = Kit.FONT_SEMI, xa = Enum.TextXAlignment.Center, order = 4})
		if done then
			local chk = new("Frame", {BackgroundColor3 = C.GREEN, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -4, 0, 4), Size = UDim2.fromOffset(22, 22), ZIndex = 10}, cell)
			Kit.corner(chk, "full"); Kit.stroke(chk, rgb("0A3A1C"), 2)
			txt(chk, "✓", UDim2.new(), UDim2.fromScale(1, 1), 14, rgb("06240F"), {xa = Enum.TextXAlignment.Center, z = 11})
		end
	end

	-- claim / wait
	local bx = UDim2.new(1, -18, 0.5, -3)
	if s.canClaim then
		local b, f = Kit.button(card, "gold", UDim2.fromOffset(150, 64), {anchor = Vector2.new(1, 0.5), pos = bx, z = 7})
		Kit.title(f, "CLAIM", 24, Color3.new(1, 1, 1), {size2 = UDim2.new(1, 0, 0, 28), pos = UDim2.fromOffset(0, 8), xa = Enum.TextXAlignment.Center,
			strokeColor = rgb("4A2C04"), z = 10})
		txt(f, "+" .. passXP(State, 100 + s.today * 25) .. " pass XP", UDim2.fromOffset(0, 38), UDim2.new(1, 0, 0, 16), 12, rgb("3A2205"),
			{xa = Enum.TextXAlignment.Center, z = 10})
		Kit.pulse(f, C.GOLD, 10)
		b.MouseButton1Click:Connect(function()
			SFX.play("Click")
			claimFx(card)
			if refs.FireAction then refs.FireAction({Type = "ClaimDailyStreak"}) end
			task.delay(0.5, function()
				opts.resetSig()
				if refs.RefreshCurrent then refs.RefreshCurrent() end
			end)
		end)
		_live.dailyStreakTimer = nil
	else
		local f = new("Frame", {BackgroundColor3 = rgb("1A2A46"), AnchorPoint = Vector2.new(1, 0.5), Position = bx, Size = UDim2.fromOffset(150, 64), ZIndex = 7}, card)
		Kit.corner(f, 12); Kit.stroke(f, rgb("060B16"), 3)
		Kit.title(f, "CLAIMED", 20, rgb("8A98B0"), {size2 = UDim2.new(1, 0, 0, 24), pos = UDim2.fromOffset(0, 10), xa = Enum.TextXAlignment.Center, z = 9})
		local h, m = math.floor(s.wait / 3600), math.floor((s.wait % 3600) / 60)
		-- LiveUpdaters.updateDailyTimers rewrites this every 0.5s
		_live.dailyStreakTimer = txt(f, "Next in " .. h .. "h " .. m .. "m", UDim2.fromOffset(0, 38), UDim2.new(1, 0, 0, 16), 12, C.SOFT,
			{xa = Enum.TextXAlignment.Center, z = 9})
		-- rebuild with a CLAIM button once the cooldown ends
		task.delay(s.wait + 1, function()
			if f.Parent and refs.RefreshCurrent then refs.RefreshCurrent() end
		end)
	end
end

local function buildTasks(ctx, cv, opts)
	local State, refs = ctx.State, ctx.refs
	local daily = State.Daily or {}
	local prog, claimed = daily.TaskProgress or {}, daily.TaskClaimed or {}
	local _, card = Kit.card(cv, UDim2.new(1, -(80 + 424 + 16), 0, 288), {pos = UDim2.fromOffset(40, 276), z = 4, radius = 16})
	txt(card, "TODAY'S CHALLENGES", UDim2.fromOffset(14, 12), UDim2.fromOffset(300, 16), 12, C.SUB)
	txt(card, "Same 5 for everyone today", UDim2.new(1, -14, 0, 12), UDim2.fromOffset(300, 16), 12, C.SUB,
		{font = Kit.FONT_SEMI, anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Right})
	local list = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 36), Size = UDim2.new(1, -28, 1, -46), ZIndex = 6}, card)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, list)
	for i, t in ipairs(PrototypeData.getDailyTasks(math.floor(os.time() / 86400))) do
		local have = math.floor(prog[t.Key] or 0)
		local isDone = have >= t.Need
		local isClaimed = claimed[tostring(i)] ~= nil or claimed[i] ~= nil
		local diff = DIFF[i] or DIFF[1]
		local row = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Size = UDim2.new(1, 0, 0, 42), LayoutOrder = i, ZIndex = 7}, list)
		Kit.corner(row, 10); Kit.stroke(row, isDone and not isClaimed and rgb("1F6E3C") or rgb("22324F"), 2)
		local tag = new("TextLabel", {BackgroundColor3 = diff[2], AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 10, 0.5, 0), Size = UDim2.fromOffset(64, 20),
			Text = diff[1], Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = C.INK, ZIndex = 8, BackgroundTransparency = isClaimed and 0.5 or 0}, row)
		Kit.corner(tag, 6)
		txt(row, t.Label, UDim2.fromOffset(86, 0), UDim2.new(0, 200, 1, 0), 15, isClaimed and C.SUB or C.TEXT)
		local barHolder = new("Frame", {BackgroundTransparency = 1, Position = UDim2.new(0, 298, 0.5, -5), Size = UDim2.new(1, -298 - 290, 0, 10), ZIndex = 8}, row)
		bar(barHolder, have / t.Need, isDone and C.GREEN or diff[2])
		txt(row, math.min(have, t.Need) .. "/" .. t.Need, UDim2.new(1, -230, 0, 0), UDim2.new(0, 54, 1, 0), 13, C.SOFT,
			{xa = Enum.TextXAlignment.Right, anchor = Vector2.new(1, 0), font = Kit.FONT_SEMI})
		txt(row, rerollText(t.Rerolls) .. " · " .. passXP(State, t.BPXP or 200) .. " XP", UDim2.new(1, -222, 0, 0), UDim2.new(0, 120, 1, 0), 12, C.SUB,
			{font = Kit.FONT_SEMI})
		local bpos, banchor = UDim2.new(1, -8, 0.5, -1), Vector2.new(1, 0.5)
		if isClaimed then
			flatBtn(row, "DONE ✓", UDim2.fromOffset(86, 34), bpos, banchor)
		elseif isDone then
			local b, f = Kit.button(row, "green", UDim2.fromOffset(86, 34), {radius = 9, depth = 3, border = 2, anchor = banchor, pos = bpos, z = 8})
			txt(f, "CLAIM", UDim2.new(), UDim2.fromScale(1, 1), 13, rgb("06240F"), {xa = Enum.TextXAlignment.Center, z = 12})
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				claimFx(row)
				if refs.FireAction then refs.FireAction({Type = "ClaimDailyTask", TaskIdx = i}) end
				task.delay(0.5, function()
					opts.resetSig()
					if refs.RefreshCurrent then refs.RefreshCurrent() end
				end)
			end)
		elseif GO_PAGE[t.Key] and refs.NavNavigate then
			local b, f = Kit.button(row, "dark", UDim2.fromOffset(86, 34), {radius = 9, depth = 3, border = 2, anchor = banchor, pos = bpos, z = 8})
			txt(f, "GO", UDim2.new(), UDim2.fromScale(1, 1), 13, C.SOFT, {xa = Enum.TextXAlignment.Center, z = 12})
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				refs.NavNavigate(GO_PAGE[t.Key])
			end)
		else
			flatBtn(row, "GO", UDim2.fromOffset(86, 34), bpos, banchor)
		end
	end
end

local function buildPlaytime(ctx, cv, opts, jobReward, beliMult)
	local State, refs = ctx.State, ctx.refs
	local daily = State.Daily or {}
	local secs = daily.PlaytimeSeconds or 0
	local tiersClaimed = daily.ClaimedTiers or {}
	local _, card = Kit.card(cv, UDim2.fromOffset(424, 288), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 276), z = 4, radius = 16})
	txt(card, "PLAYTIME TODAY", UDim2.fromOffset(14, 14), UDim2.fromOffset(200, 16), 12, C.SUB)
	Kit.title(card, math.floor(secs / 60) .. " MIN", 18, C.SEA_T, {size2 = UDim2.fromOffset(160, 22), pos = UDim2.new(1, -14, 0, 11), anchor = Vector2.new(1, 0),
		xa = Enum.TextXAlignment.Right, z = 8})
	local list = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(14, 40), Size = UDim2.new(1, -28, 1, -50), ZIndex = 6}, card)
	new("UIListLayout", {Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, list)
	for i, tier in ipairs(PrototypeData.PlaytimeTiers or {}) do
		local isClaimed = tiersClaimed[i] ~= nil or tiersClaimed[tostring(i)] ~= nil
		local isDone = secs >= tier.Seconds
		local row = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Size = UDim2.new(1, 0, 0, 50), LayoutOrder = i, ZIndex = 7}, list)
		Kit.corner(row, 10); Kit.stroke(row, isDone and not isClaimed and rgb("1F6E3C") or rgb("22324F"), 2)
		Kit.image(row, Assets.Icon.Timer, UDim2.fromOffset(30, 30), {anchor = Vector2.new(0, 0.5), pos = UDim2.new(0, 10, 0.5, 0), z = 8,
			transparency = isClaimed and 0.5 or 0})
		local mins = math.floor(tier.Seconds / 60)
		local title = mins >= 120 and (math.floor(mins / 60 * 10 + 0.5) / 10 .. " hours") or (mins .. " minutes")
		txt(row, title, UDim2.fromOffset(50, 7), UDim2.new(1, -150, 0, 18), 15, isClaimed and C.SUB or C.TEXT)
		local beli = math.floor(jobReward * (tier.BeliJobMult or 1) * beliMult)
		txt(row, short(beli) .. " Beli · " .. rerollText(tier.Rerolls, true), UDim2.fromOffset(50, 26), UDim2.new(1, -150, 0, 16), 12, C.SUB, {font = Kit.FONT_SEMI})
		local bpos, banchor = UDim2.new(1, -10, 0.5, -1), Vector2.new(1, 0.5)
		if isClaimed then
			flatBtn(row, "CLAIMED", UDim2.fromOffset(86, 34), bpos, banchor)
		elseif isDone then
			local b, f = Kit.button(row, "green", UDim2.fromOffset(86, 34), {radius = 9, depth = 3, border = 2, anchor = banchor, pos = bpos, z = 8})
			txt(f, "CLAIM", UDim2.new(), UDim2.fromScale(1, 1), 13, rgb("06240F"), {xa = Enum.TextXAlignment.Center, z = 12})
			b.MouseButton1Click:Connect(function()
				SFX.play("Click")
				claimFx(row)
				if refs.FireAction then refs.FireAction({Type = "ClaimPlaytimeReward", Tier = i}) end
				task.delay(0.5, function()
					opts.resetSig()
					if refs.RefreshCurrent then refs.RefreshCurrent() end
				end)
			end)
		else
			local left = tier.Seconds - secs
			local wait = left >= 3600 and (math.floor(left / 3600) .. "h " .. math.floor((left % 3600) / 60) .. "m") or (math.ceil(left / 60) .. " min")
			flatBtn(row, wait, UDim2.fromOffset(86, 34), bpos, banchor)
		end
	end
end

-- opts.resetSig() clears PageDaily's signature so a claim forces a rebuild
function DailyView.build(ctx, page, opts)
	local State, _live = ctx.State, ctx._live or {}
	page.ScrollBarThickness = 0
	page.CanvasSize = UDim2.new()
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasPosition = Vector2.zero
	local cv = Kit.canvas(page, 576, "DailyCanvas")
	DailyView.tabs(ctx, cv, "Daily")

	-- playtime and the challenge list roll over at UTC midnight (ServerMain / getDailyTasks)
	local now = os.time()
	local toReset = (math.floor(now / 86400) + 1) * 86400 - now
	-- LiveUpdaters.updateDailyTimers keeps this ticking
	_live.dailyResetLbl = txt(cv, string.format("Resets in %dh %02dm", math.floor(toReset / 3600), math.floor((toReset % 3600) / 60)),
		UDim2.new(1, -40, 0, 24), UDim2.fromOffset(300, 20), 13, C.SUB, {anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Right, z = 6})

	local jobReward = bestJobReward(State)
	local beliMult = (State.Economy and State.Economy._BeliMult) or 1
	buildStreak(ctx, cv, opts, streakInfo(State), jobReward, beliMult)
	buildTasks(ctx, cv, opts)
	buildPlaytime(ctx, cv, opts, jobReward, beliMult)
	return true
end

DailyView.canClaimStreak = function(State) return streakInfo(State).canClaim end

return DailyView
