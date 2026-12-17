-- LeaderboardView.lua: the Rankings page (redesign board Leaderboard.dc.html).
-- One board at a time (Bounty / Rebirths / Arcs cleared): wanted posters for the top 3, ranks 4-50 in a list, your own rank pinned.
-- Data is _live.leaderboardData from RE_LeaderboardData (LeaderboardService.fetch: top 50 per board).

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local fmt = Utils.fmt
local player = Players.LocalPlayer

local LeaderboardView = {}

local TABS = {
	{key = "Bounty", label = "TOP BOUNTY", data = "Bounty", unit = "BOUNTY", format = function(v) return fmt(v) end},
	{key = "Rebirths", label = "REBIRTHS", data = "Rebirths", unit = "REBIRTHS", format = function(v) return tostring(v) end},
	{key = "Arcs", label = "ARCS CLEARED", data = "Stages", unit = "ARCS", format = function(v) return tostring(v) end},
}
-- rank tiers: 1 Pirate King, 2-3 Emperor, 4-10 Warlord, 11-25 Supernova, 26-50 Rookie
local function tierOf(n)
	if n <= 1 then return "PIRATE KING", C.GOLD end
	if n <= 3 then return "EMPEROR", C.RED_T end
	if n <= 10 then return "WARLORD", rgb("C08AFF") end
	if n <= 25 then return "SUPERNOVA", rgb("5AC8FF") end
	return "ROOKIE", rgb("B4BCC8")
end
local INK, PAPER = C.PAPER_INK, C.PARCHMENT

-- rbxthumb URLs are fetched and cached by the engine: no yielding GetUserThumbnailAsync, no pcall
local function thumb(img, uid, px)
	uid = tonumber(uid)
	if not uid then return end
	img.Image = "rbxthumb://type=AvatarHeadShot&id=" .. uid .. "&w=" .. px .. "&h=" .. px
end

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, AnchorPoint = opts.anchor or Vector2.zero,
		ZIndex = opts.z or 8, TextTruncate = Enum.TextTruncate.AtEnd}, parent)
end

local function isMe(e)
	return e and (tostring(e.UserId) == tostring(player.UserId) or e.Name == player.Name or e.Name == player.DisplayName)
end

-- arcs fully cleared, same count LeaderboardService writes
local function myArcs(State)
	local n = 0
	for arcKey, p in pairs((State.Story and State.Story.Progress) or {}) do
		local cleared = p.HighestStageCleared or 0
		for _, a in ipairs(PrototypeData.StoryArcs or {}) do
			if a.Arc == arcKey and a.Stages and cleared > 0 and cleared >= #a.Stages then n += 1; break end
		end
	end
	return n
end

local function myValueFor(State, ti)
	return ({(State.Stats and State.Stats.Bounty) or 0, (State.Stats and State.Stats.Rebirths) or 0, myArcs(State)})[ti]
end

-- wanted poster for ranks 1-3
local function poster(parent, rank, e, tab, x, y, w, h, rot)
	local holder = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(x, y), Size = UDim2.fromOffset(w, h + 40), ZIndex = 5}, parent)
	local p = new("Frame", {BackgroundColor3 = PAPER, Size = UDim2.fromOffset(w, h), Rotation = rot, ZIndex = 6}, holder)
	Kit.stroke(p, rgb("3A2A18"), 2)
	local edge = new("Frame", {BackgroundColor3 = rgb("6E4614"), BackgroundTransparency = 0.6, Size = UDim2.fromScale(1, 1), ZIndex = 6, BorderSizePixel = 0}, p)
	Kit.fade(edge, 0, {{0, 0.2}, {0.12, 1}, {0.88, 1}, {1, 0.2}}) -- burnt edges (inset shadow on the board)
	local big = rank == 1
	txt(p, "WANTED", UDim2.fromOffset(0, 8), UDim2.new(1, 0, 0, big and 30 or 26), big and 30 or 26, INK, {font = Kit.FONT_TITLE, xa = Enum.TextXAlignment.Center, z = 8})
	local photoH = big and 120 or 104
	local photo = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Position = UDim2.fromOffset(8, big and 44 or 40), Size = UDim2.new(1, -16, 0, photoH), ZIndex = 7,
		ClipsDescendants = true}, p)
	Kit.vgradient(photo, rgb("CBB384"), rgb("B39563"))
	Kit.stroke(photo, INK, 2)
	if e then
		local img = new("ImageLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.fromScale(0.5, 1), Size = UDim2.fromOffset(photoH, photoH),
			ImageColor3 = rgb("F2E2C0"), ZIndex = 8}, photo)
		thumb(img, e.UserId, 150)
		if Players:GetPlayerByUserId(tonumber(e.UserId) or 0) then -- online now
			local dot = new("Frame", {BackgroundColor3 = C.GREEN, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -6, 0, 6), Size = UDim2.fromOffset(12, 12), ZIndex = 9}, photo)
			Kit.corner(dot, "full"); Kit.stroke(dot, INK, 2)
		end
	else
		txt(photo, "?", UDim2.new(), UDim2.fromScale(1, 1), 48, rgb("6E5536"), {font = Kit.FONT_TITLE, xa = Enum.TextXAlignment.Center, z = 8})
	end
	local ny = (big and 44 or 40) + photoH + 6
	txt(p, e and e.Name or "Unclaimed", UDim2.fromOffset(6, ny), UDim2.new(1, -12, 0, 16), 13, isMe(e) and rgb("8A3A0A") or INK, {xa = Enum.TextXAlignment.Center, z = 8})
	txt(p, e and tab.format(e.Value) or "—", UDim2.fromOffset(6, ny + 18), UDim2.new(1, -12, 0, 24), big and 20 or 18, INK,
		{font = Kit.FONT_TITLE, xa = Enum.TextXAlignment.Center, z = 8})
	local tier, col = tierOf(rank)
	Kit.title(holder, big and tier or (tier .. " · #" .. rank), big and 18 or 16, col, {size2 = UDim2.new(1, 40, 0, 22), anchor = Vector2.new(0.5, 0),
		pos = UDim2.new(0.5, 0, 0, h + 10), xa = Enum.TextXAlignment.Center, z = 8})
	return holder, p
end

function LeaderboardView.build(ctx, page)
	local State, refs, _live = ctx.State, ctx.refs, ctx._live
	page.ScrollBarThickness = 0
	local cv = Kit.canvas(page, 576, "LeaderboardCanvas")
	local lbData = _live.leaderboardData
	local tabKey = _live.lbTab or "Bounty"
	local ti, tab = 1, TABS[1]
	for i, t in ipairs(TABS) do if t.key == tabKey then ti, tab = i, t end end
	local entries = lbData and not lbData.Loading and (lbData[tab.data] or {}) or nil

	-- title + tabs + season
	local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 8), Size = UDim2.fromOffset(800, 56), ZIndex = 5}, cv)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder}, head)
	Kit.image(head, Assets.Icon.Trophy, UDim2.fromOffset(52, 52), {z = 6}).LayoutOrder = 1
	Kit.title(head, "RANKINGS", 40, C.GOLD, {size2 = UDim2.fromOffset(196, 44), z = 6}).LayoutOrder = 2
	for i, t in ipairs(TABS) do
		local on = t.key == tab.key
		local b, f = Kit.button(head, on and "gold" or "dark", UDim2.fromOffset(#t.label * 9 + 32, 40), {radius = 10, depth = 4, z = 6})
		b.LayoutOrder = i + 2
		txt(f, t.label, UDim2.new(), UDim2.fromScale(1, 1), 14, on and rgb("3A2205") or C.TEXT, {xa = Enum.TextXAlignment.Center, z = 10})
		b.MouseButton1Click:Connect(function()
			if _live.lbTab ~= t.key then
				_live.lbTab = t.key
				if refs.RefreshCurrent then refs.RefreshCurrent() end
			end
		end)
	end
	local seasonN = (lbData and lbData.Season) or 1
	local season = PrototypeData.CurrentSeason
	local sl = txt(cv, "SEASON " .. seasonN .. ((season and season.Number == seasonN and season.Name) and (" · " .. string.upper(season.Name)) or ""),
		UDim2.new(1, -40, 0, 22), UDim2.fromOffset(0, 28), 13, C.SOFT, {anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Center})
	sl.AutomaticSize, sl.BackgroundColor3, sl.BackgroundTransparency = Enum.AutomaticSize.X, rgb("090F1E"), 0.15
	Kit.corner(sl, "full"); Kit.stroke(sl, rgb("2C4570"), 2)
	new("UIPadding", {PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12)}, sl)
	_live.lbRefreshLbl = txt(cv, "", UDim2.new(1, -40, 0, 54), UDim2.fromOffset(220, 16), 12, C.SOFT, {anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Right})
	LeaderboardView.updateLive(State, _live, refs)

	-- podium
	local pod = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(40, 76), Size = UDim2.fromOffset(560, 490), ZIndex = 4}, cv)
	poster(pod, 2, entries and entries[2], tab, 20, 80, 160, 220, -3)
	poster(pod, 3, entries and entries[3], tab, 380, 96, 160, 220, 3)
	local first = poster(pod, 1, entries and entries[1], tab, 190, 60, 180, 250, -1)
	local crown = Kit.image(pod, Assets.Icon.Premium, UDim2.fromOffset(70, 56), {anchor = Vector2.new(0.5, 1), pos = UDim2.fromOffset(280, 72), z = 9, name = "Crown"})
	crown.Rotation = -6
	Kit.bob(crown, 6, 1.2)
	local _ = first

	-- you
	local myRank, myValue
	for _, e in ipairs(entries or {}) do if isMe(e) then myRank, myValue = e.Rank, e.Value; break end end
	if not myValue then
		myValue = myValueFor(State, ti)
	end
	local you = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Position = UDim2.fromOffset(20, 394), Size = UDim2.fromOffset(520, 96), ZIndex = 6}, pod)
	Kit.corner(you, 14); Kit.stroke(you, rgb("C88A1A"), 2)
	Kit.vgradient(you, rgb("503810"), rgb("281C08"))
	local av = new("ImageLabel", {BackgroundColor3 = rgb("1E3256"), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 16, 0.5, 0), Size = UDim2.fromOffset(60, 60), ZIndex = 7}, you)
	Kit.corner(av, "full"); Kit.stroke(av, C.GOLD, 3)
	thumb(av, player.UserId, 150)
	local headline = "YOU · NOT ON THE BOARD YET"
	if myRank then headline = "YOU · #" .. myRank .. " · " .. (tierOf(myRank)) end
	if not lbData then headline = "YOU" end
	txt(you, headline, UDim2.fromOffset(90, 14), UDim2.new(1, -110, 0, 16), 12, rgb("FFE7A0"), {z = 7})
	local _, youVal = Kit.title(you, tab.format(myValue) .. " " .. tab.unit, 24, Color3.new(1, 1, 1), {size2 = UDim2.new(1, -110, 0, 28), pos = UDim2.fromOffset(90, 32), z = 7})
	_live.lbYouVal = not myRank and youVal or nil -- an unranked player's number follows live stats without a rebuild
	_live.lbYouTi = ti
	local sub = "The top 50 make the board."
	if myRank == 1 then
		sub = "You hold the top spot."
	elseif myRank and entries and entries[myRank - 1] then
		local gap = entries[myRank - 1].Value - myValue
		sub = "+" .. tab.format(math.max(0, gap)) .. " to pass #" .. (myRank - 1) .. (myValue >= entries[myRank - 1].Value * 0.85 and " · close!" or "")
	end
	-- session rank change, same map the old page kept
	local prev = _live._prevLbRanks and _live._prevLbRanks[ti]
	if prev and myRank and prev[player.Name] and prev[player.Name] ~= myRank then
		local d = prev[player.Name] - myRank
		sub = sub .. (d > 0 and ("  ▲" .. d) or ("  ▼" .. -d))
	end
	txt(you, sub, UDim2.fromOffset(90, 64), UDim2.new(1, -110, 0, 18), 13, rgb("FFE0B0"), {font = Kit.FONT_SEMI, z = 7})

	-- ranks 4-50
	local _, list = Kit.card(cv, UDim2.fromOffset(600, 490), {anchor = Vector2.new(1, 0), pos = UDim2.new(1, -40, 0, 76), z = 4, radius = 16})
	local scroll = new("ScrollingFrame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 12), Size = UDim2.new(1, -24, 1, -24), CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 4, ScrollBarImageColor3 = rgb("2C4570"), BorderSizePixel = 0, ZIndex = 8}, list)
	new("UIListLayout", {Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder}, scroll)
	new("UIPadding", {PaddingRight = UDim.new(0, 8)}, scroll)
	_live._lbScrollRefs = {[ti] = scroll}
	if not entries then
		txt(scroll, "Loading rankings...", UDim2.new(), UDim2.new(1, 0, 0, 60), 15, C.SUB, {xa = Enum.TextXAlignment.Center, z = 9})
	elseif #entries == 0 then
		txt(scroll, "No pirates on this board yet. Be the first.", UDim2.new(), UDim2.new(1, 0, 0, 60), 15, C.SUB, {xa = Enum.TextXAlignment.Center, z = 9})
	else
		local rankMap = {}
		for _, e in ipairs(entries) do rankMap[isMe(e) and player.Name or e.Name] = e.Rank end
		_live._prevLbRanks = _live._prevLbRanks or {}
		_live._prevLbRanks[ti] = rankMap
		for rank = 4, math.min(#entries + 4, 50) do
			local e = entries[rank]
			local me = isMe(e)
			local row = new("Frame", {BackgroundColor3 = me and rgb("3A2A0C") or rgb("090F1E"), BackgroundTransparency = me and 0.1 or 0.4, Size = UDim2.new(1, 0, 0, 46),
				LayoutOrder = rank, ZIndex = 9}, scroll)
			Kit.corner(row, 10); Kit.stroke(row, me and rgb("C88A1A") or rgb("22324F"), 2)
			Kit.title(row, "#" .. rank, 20, me and C.GOLD or C.SOFT, {size2 = UDim2.fromOffset(48, 26), pos = UDim2.fromOffset(12, 12), z = 10})
			local nameX = 64
			if e then
				local t = new("ImageLabel", {BackgroundColor3 = rgb("1E3256"), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 62, 0.5, 0), Size = UDim2.fromOffset(30, 30), ZIndex = 10}, row)
				Kit.corner(t, "full"); Kit.stroke(t, me and C.GOLD or rgb("2C4570"), 2)
				thumb(t, e.UserId, 48)
				if Players:GetPlayerByUserId(tonumber(e.UserId) or 0) then
					local dot = new("Frame", {BackgroundColor3 = C.GREEN, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, -2, 1, -2), Size = UDim2.fromOffset(9, 9), ZIndex = 11}, t)
					Kit.corner(dot, "full"); Kit.stroke(dot, C.INK, 1.5)
				end
				nameX = 102
			end
			txt(row, e and (e.Name .. (me and "  (you)" or "")) or "Unclaimed", UDim2.fromOffset(nameX, 0), UDim2.new(1, -nameX - 240, 1, 0), 15, e and C.TEXT or C.SUB,
				{font = e and Kit.FONT_BOLD or Kit.FONT_SEMI, z = 10})
			if e then
				local tier, col = tierOf(rank)
				local tg = new("TextLabel", {BackgroundColor3 = col, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -132, 0.5, 0), Size = UDim2.fromOffset(0, 20),
					AutomaticSize = Enum.AutomaticSize.X, Text = tier, Font = Kit.FONT_BOLD, TextSize = 11, TextColor3 = C.INK, ZIndex = 10}, row)
				Kit.corner(tg, 6)
				new("UIPadding", {PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8)}, tg)
				txt(row, tab.format(e.Value), UDim2.new(1, -12, 0, 0), UDim2.fromOffset(110, 46), 15, C.GOLD_T,
					{anchor = Vector2.new(1, 0), xa = Enum.TextXAlignment.Right, z = 10})
			end
		end
		if #entries < 50 then
			txt(scroll, (50 - #entries) .. " spots unclaimed. Make your mark, pirate!", UDim2.new(), UDim2.new(1, 0, 0, 40), 13, C.SUB,
				{xa = Enum.TextXAlignment.Center, z = 9}).LayoutOrder = 99
		end
	end
	-- restore the list position for this board
	task.defer(function()
		if scroll.Parent then scroll.CanvasPosition = Vector2.new(0, _live["lbScroll" .. ti] or 0) end
	end)
	return true
end

-- 0.5 s from TickLoop while the page is open: countdown text, one re-request at 0, the unranked "You" value. Never rebuilds.
function LeaderboardView.updateLive(State, _live, refs)
	local lbl = _live.lbRefreshLbl
	if lbl and lbl.Parent and _live.lbExpiresClock then
		local left = math.max(0, math.ceil(_live.lbExpiresClock - os.clock()))
		lbl.Text = string.format("Refreshes in %d:%02d", left // 60, left % 60)
		if left == 0 and _live.lbRequestedFor ~= _live.lbExpiresClock then
			_live.lbRequestedFor = _live.lbExpiresClock
			refs.FireLeaderboardRequest()
		end
	end
	local yv = _live.lbYouVal
	if yv and yv.Parent then
		local tab = TABS[_live.lbYouTi or 1]
		yv.Text = tab.format(myValueFor(State, _live.lbYouTi or 1)) .. " " .. tab.unit
	end
end

return LeaderboardView
