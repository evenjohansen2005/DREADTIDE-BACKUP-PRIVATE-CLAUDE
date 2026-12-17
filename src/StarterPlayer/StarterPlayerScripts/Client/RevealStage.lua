-- RevealStage.lua: the gacha reveal visuals (redesign board Reveal.dc.html), shared by RollReveal and BuildReveal.
--   play() -> full-screen cinematic: black beat, build-up (altar, rays, sparks, orb), flash, reveal stage
--   pop()  -> the small card that pops over the Rerolls page for Common / Uncommon
-- Every tween, loop and connection belongs to a session so a skip / close / new roll cleans it all up.

local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local TextService = game:GetService("TextService")
local ContentProvider = game:GetService("ContentProvider")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new
local WHITE = Color3.new(1, 1, 1)
local BLACK = Color3.new(0, 0, 0)
local INK2 = rgb("0B0406")
local LINEAR, QUAD, BACK, SINE = Enum.EasingStyle.Linear, Enum.EasingStyle.Quad, Enum.EasingStyle.Back, Enum.EasingStyle.Sine
local IN, OUT, INOUT = Enum.EasingDirection.In, Enum.EasingDirection.Out, Enum.EasingDirection.InOut

local R = {}

-- per rarity (board spec): colour, deep shadow colour, black beat + build-up seconds, rising sparks
R.SPEC = {
	Common = {c = rgb("B4BCC8"), deep = rgb("2A3040"), mode = "pop"},
	Uncommon = {c = rgb("5AD77A"), deep = rgb("0E3A1C"), mode = "pop"},
	Rare = {c = rgb("5AA6FF"), deep = rgb("0E3A7A"), mode = "normal", black = 0.35, build = 0.9, sparks = 10},
	Epic = {c = rgb("C08AFF"), deep = rgb("3E1478"), mode = "normal", black = 0.35, build = 1.4, sparks = 16},
	Legendary = {c = rgb("FFC040"), deep = rgb("7A4A04"), mode = "normal", black = 0.35, build = 2.0, sparks = 24, big = true, rings = 1},
	Mythical = {c = rgb("FF5C82"), deep = rgb("7A0A26"), mode = "void", black = 0.6, build = 2.8, sparks = 32, big = true, rings = 3, flash = rgb("FF3C6E")},
	Secret = {c = WHITE, deep = rgb("3A2A5A"), mode = "cosmic", black = 1.4, build = 3.6, sparks = 44, big = true, rings = 3, glow = rgb("FFF1A0")},
}
R.PRISM = {rgb("FF6A8A"), rgb("FFD45C"), rgb("7BEA9F"), rgb("5AC8FF"), rgb("C08AFF")}
R.CAT_LABEL = {Fruit = "DEVIL FRUIT", Style = "FIGHTING STYLE", Weapon = "WEAPON", Bloodline = "BLOODLINE"}
-- rune-circle altars per roll type (old Rerolls art; the watermark corner falls outside the circle mask)
R.ALTAR = {
	Fruit = "rbxassetid://129097807242757", Style = "rbxassetid://82405281479778",
	Weapon = "rbxassetid://110133337947007", Bloodline = "rbxassetid://112419290199436",
}
-- the game's red Haki lightning frames (Mythical build-up)
R.HAKI = {
	"rbxassetid://111250806515086", "rbxassetid://138936576011835", "rbxassetid://86314607831569", "rbxassetid://71131600333394",
	"rbxassetid://109049274237802", "rbxassetid://72231291354648", "rbxassetid://118048376101177",
}
local PITY = {Legendary = 50, Mythical = 200, Secret = 500}

-- warm the cache so the first Mythical / Secret doesn't flash blank frames
task.spawn(function()
	local ids = {Assets.Reveal.Mythical, Assets.Reveal.Secret, Assets.Fx.Rays}
	for _, id in ipairs(R.HAKI) do table.insert(ids, id) end
	for _, id in pairs(R.ALTAR) do table.insert(ids, id) end
	pcall(function() ContentProvider:PreloadAsync(ids) end)
end)

-- ======================================================================
-- DATA HELPERS
-- ======================================================================

local POOLS = {Fruit = "Fruits", Style = "Styles", Weapon = "Weapons", Bloodline = "Bloodlines"}

function R.findItem(cat, name)
	if not name then return nil end
	for _, it in ipairs(PrototypeData[POOLS[cat] or ""] or {}) do
		if it.Name == name then return it end
	end
	return nil
end

-- same mapping as RerollsView: fruit renders by name, a category icon otherwise
function R.itemImage(cat, item)
	if cat == "Fruit" and item and item.Name then
		local key = item.Name:gsub(": Awakened", ""):gsub(" Fruit", ""):gsub(" ", "")
		return Assets.Fruit[key] or Assets.Icon.FlameFruit
	end
	return ({Style = Assets.Icon.Scroll, Weapon = Assets.Icon.Fight, Bloodline = Assets.Icon.Trophy})[cat] or Assets.Icon.Dice
end

function R.skillsFor(cat, item)
	local out = {}
	if not item then return out end
	for _, s in ipairs(PrototypeData.Skills or {}) do
		if s.SourceType == cat and s.SourceName == item.Name then table.insert(out, s.Name) end
	end
	return out
end

function R.oddsLine(rarity)
	local rate = PrototypeData.RarityRates and PrototypeData.RarityRates[rarity]
	local s = rate and (string.format("%g", rate) .. "% chance") or ""
	if PITY[rarity] then s = s .. " · pity at " .. PITY[rarity] end
	return s
end

-- stat rows straight from item Bonuses: {key, label, multiplier, suffix}
R.STATS = {
	{"DMGMult", "Damage", 100, "%"}, {"HPMult", "HP", 100, "%"}, {"CritBonus", "Crit", 1, "%"}, {"DodgeBonus", "Dodge", 1, "%"},
	{"DefenseBonus", "Defense", 1, "%"}, {"AntiDodgeBonus", "Anti-Dodge", 1, ""}, {"SpeedBonus", "Speed", 1, ""},
}
function R.statValue(item, key)
	return (item and item.Bonuses and item.Bonuses[key]) or 0
end
function R.fmtStat(v, mult, suffix)
	local n = math.floor(v * mult + 0.5)
	return (n >= 0 and "+" or "") .. n .. suffix
end
-- rough power score, only used to suggest a BEST PICK
function R.score(item)
	if not item then return 0 end
	local b = item.Bonuses or {}
	return (b.DMGMult or 0) + 0.6 * (b.HPMult or 0) + 0.01 * ((b.CritBonus or 0) + (b.DodgeBonus or 0) + (b.DefenseBonus or 0))
		+ 0.005 * ((b.AntiDodgeBonus or 0) + (b.SpeedBonus or 0))
end

function R.textSize(str, size, font, maxW)
	return TextService:GetTextSize(str, size, font, Vector2.new(maxW or 10000, 10000))
end

-- ======================================================================
-- SESSION: owns tweens, loops, connections; destroy() stops everything
-- ======================================================================

local Session = {}
Session.__index = Session

function R.session(root)
	return setmetatable({root = root, alive = true, closing = false, tweens = {}, conns = {}, cleanups = {}}, Session)
end

function Session:live()
	return self.alive and not self.closing
end

function Session:tween(inst, t, props, style, dir, rep, rev, delay)
	if not self.alive or not inst or not inst.Parent then return nil end
	local tw = TweenService:Create(inst, TweenInfo.new(t, style or QUAD, dir or OUT, rep or 0, rev or false, delay or 0), props)
	table.insert(self.tweens, tw)
	tw:Play()
	return tw
end

function Session:connect(signal, fn)
	local c = signal:Connect(fn)
	table.insert(self.conns, c)
	return c
end

function Session:delay(t, fn)
	task.delay(t, function() if self:live() then fn() end end)
end

function Session:onDestroy(fn)
	table.insert(self.cleanups, fn)
end

function Session:destroy()
	if not self.alive then return end
	self.alive = false
	for _, tw in ipairs(self.tweens) do tw:Cancel() end
	for _, c in ipairs(self.conns) do c:Disconnect() end
	for _, f in ipairs(self.cleanups) do pcall(f) end
	self.tweens, self.conns, self.cleanups = {}, {}, {}
	if self.root then self.root:Destroy() end
end

-- fade every visible thing under the root, then destroy
local function alphaProps(inst)
	if inst:IsA("TextLabel") or inst:IsA("TextButton") then return {"TextTransparency", "BackgroundTransparency"} end
	if inst:IsA("ImageLabel") or inst:IsA("ImageButton") then return {"ImageTransparency", "BackgroundTransparency"} end
	if inst:IsA("CanvasGroup") then return {"GroupTransparency"} end
	if inst:IsA("Frame") then return {"BackgroundTransparency"} end
	if inst:IsA("UIStroke") then return {"Transparency"} end
	return nil
end

function Session:close(dur)
	if not self.alive or self.closing then return end
	self.closing = true
	dur = dur or 0.2
	if self.root and dur > 0 then
		local info = TweenInfo.new(dur, QUAD, IN)
		for _, inst in ipairs(self.root:GetDescendants()) do
			local props = alphaProps(inst)
			if props then
				local goal = {}
				for _, p in ipairs(props) do goal[p] = 1 end
				local tw = TweenService:Create(inst, info, goal)
				table.insert(self.tweens, tw)
				tw:Play()
			end
		end
		local rp = alphaProps(self.root)
		if rp then TweenService:Create(self.root, info, {BackgroundTransparency = 1}):Play() end
		-- the root stops catching clicks while it fades
		for _, b in ipairs(self.root:GetDescendants()) do
			if b:IsA("GuiButton") then pcall(function() b.Interactable = false end) end
		end
		task.delay(dur + 0.02, function() self:destroy() end)
	else
		self:destroy()
	end
end

-- CSS "up"/"fadeIn": everything under holder starts invisible (and dy lower) and eases in after delay
function R.appear(S, holder, dur, delay, dy)
	local saved = {}
	for _, inst in ipairs(holder:GetDescendants()) do
		local props = alphaProps(inst)
		if props then
			local orig = {}
			for _, p in ipairs(props) do orig[p] = inst[p]; inst[p] = 1 end
			saved[inst] = orig
		end
	end
	local pos = holder.Position
	if dy and dy ~= 0 then holder.Position = pos + UDim2.fromOffset(0, dy) end
	S:delay(delay or 0, function()
		for inst, orig in pairs(saved) do S:tween(inst, dur, orig) end
		if dy and dy ~= 0 then S:tween(holder, dur, {Position = pos}) end
	end)
end

-- ======================================================================
-- VISUAL PRIMITIVES
-- ======================================================================

-- 1280x720 stage centred in a Kit.canvas, shrunk when the screen is narrower than 16:9
-- canvas = the Kit.canvas whose width decides the fit; parent defaults to it
function R.stage(canvas, z, parent)
	local stage = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(1280, 720), ZIndex = z or 5, Name = "Stage"}, parent or canvas)
	local sc = new("UIScale", {}, stage)
	local function fit() sc.Scale = math.min(1, canvas.Size.X.Offset / 1280) end
	fit()
	canvas:GetPropertyChangedSignal("Size"):Connect(fit)
	return stage
end

-- soft radial glow: stacked circles, the centre reaches `strength` opacity (CSS radial-gradient stand-in)
function R.glow(parent, pos, size, color, strength, z, layers)
	local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = pos, Size = UDim2.fromOffset(size, size),
		ZIndex = z or 1, Name = "Glow"}, parent)
	layers = layers or 6
	local per = 1 - (1 - (strength or 0.6)) ^ (1 / layers)
	for i = 1, layers do
		local f = new("Frame", {BackgroundColor3 = color, BackgroundTransparency = 1 - per, AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(i / layers, i / layers), BorderSizePixel = 0, ZIndex = z or 1}, holder)
		Kit.corner(f, "full")
	end
	return holder
end

-- diagonal manga speed lines scrolling forever (board: repeating-linear-gradient 135deg + @keyframes speed)
function R.speedLines(S, parent, color, alpha, z, secondsPerPeriod)
	local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(2400, 2400), Rotation = 45, ZIndex = z or 1, Name = "SpeedLines"}, parent)
	local strip = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromOffset(2480, 2400), ZIndex = z or 1}, holder)
	for i = 0, 30 do
		new("Frame", {BackgroundColor3 = color, BackgroundTransparency = 1 - alpha, BorderSizePixel = 0, Position = UDim2.fromOffset(i * 80 + 22, 0),
			Size = UDim2.fromOffset(4, 2400), ZIndex = z or 1}, strip)
		new("Frame", {BackgroundColor3 = WHITE, BackgroundTransparency = 1 - alpha * 0.35, BorderSizePixel = 0, Position = UDim2.fromOffset(i * 80 + 60, 0),
			Size = UDim2.fromOffset(1, 2400), ZIndex = z or 1}, strip)
	end
	S:tween(strip, secondsPerPeriod or 0.13, {Position = UDim2.fromOffset(-80, 0)}, LINEAR, INOUT, -1)
	return holder
end

-- spinning light shafts (Assets.Fx.Rays, tinted)
function R.rays(S, parent, pos, size, color, transparency, period, z)
	local img = new("ImageLabel", {BackgroundTransparency = 1, Image = Assets.Fx.Rays, ImageColor3 = color, ImageTransparency = transparency,
		AnchorPoint = Vector2.new(0.5, 0.5), Position = pos, Size = UDim2.fromOffset(size, size), ZIndex = z or 1, Name = "Rays"}, parent)
	S:tween(img, period, {Rotation = 360}, LINEAR, INOUT, -1)
	return img
end

local function prismGradient(parent, S, period)
	local keys = {}
	for i, c in ipairs(R.PRISM) do table.insert(keys, ColorSequenceKeypoint.new((i - 1) / #R.PRISM, c)) end
	table.insert(keys, ColorSequenceKeypoint.new(1, R.PRISM[1]))
	local g = new("UIGradient", {Color = ColorSequence.new(keys), Offset = Vector2.new(-1, 0)}, parent)
	if S then S:tween(g, period or 2.5, {Offset = Vector2.new(1, 0)}, LINEAR, INOUT, -1) end
	return g
end
R.prismGradient = prismGradient

-- dots rising from the bottom edge, looping (board: sparks + @keyframes rise)
function R.sparks(S, parent, n, colors, z)
	for i = 0, n - 1 do
		local size = 4 + (i * 7) % 8
		local col = colors[(i % #colors) + 1]
		local x = ((i * 37) % 100) / 100
		local d = new("Frame", {BackgroundColor3 = col, BorderSizePixel = 0, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(x, 0, 1, 20),
			Size = UDim2.fromOffset(size, size), ZIndex = z or 1}, parent)
		Kit.corner(d, "full")
		local halo = new("UIStroke", {Color = col, Thickness = size * 0.6, Transparency = 0.55}, d)
		local dur = 1 + ((i * 53) % 10) / 10
		local delay = ((i * 113) % 1000) / 1000 * 1.2
		S:tween(d, dur, {Position = UDim2.new(x, 0, 1, -520)}, LINEAR, INOUT, -1, false, delay)
		S:tween(d, dur, {BackgroundTransparency = 1}, QUAD, IN, -1, false, delay)
		S:tween(halo, dur, {Transparency = 1}, QUAD, IN, -1, false, delay)
	end
end

-- twinkling stars (Secret)
function R.stars(S, parent, z)
	for i = 0, 25 do
		local size = 2 + i % 3
		local d = new("Frame", {BackgroundColor3 = WHITE, BackgroundTransparency = 0.8, BorderSizePixel = 0, AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(((i * 53) % 100) / 100, ((i * 29) % 100) / 100), Size = UDim2.fromOffset(size, size), ZIndex = z or 1}, parent)
		Kit.corner(d, "full")
		S:tween(d, 0.5 + (i % 4) * 0.2, {BackgroundTransparency = 0}, SINE, INOUT, -1, true, (i % 7) * 0.2)
	end
end

-- expanding shockwave ring
function R.ring(S, parent, pos, from, to, color, thick, dur, z)
	local ring = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = pos, Size = UDim2.fromOffset(from, from),
		ZIndex = z or 1, Name = "Ring"}, parent)
	Kit.corner(ring, "full")
	local st = new("UIStroke", {Color = color, Thickness = thick, Transparency = 0}, ring)
	S:tween(ring, dur, {Size = UDim2.fromOffset(to, to)}, QUAD, OUT)
	S:tween(st, dur, {Transparency = 1, Thickness = 1}, QUAD, IN)
	S:delay(dur + 0.05, function() ring:Destroy() end)
end

-- random screen shake on a frame resting at 0,0; decays unless dur is math.huge. Returns stop().
function R.shake(S, frame, amp, dur)
	local t0 = os.clock()
	local conn
	local function stop()
		if conn then conn:Disconnect(); conn = nil end
		if frame.Parent then frame.Position = UDim2.new() end
	end
	conn = S:connect(RunService.RenderStepped, function()
		local t = os.clock() - t0
		if t >= dur then stop(); return end
		local a = dur == math.huge and amp or amp * (1 - t / dur)
		frame.Position = UDim2.fromOffset(math.random(-100, 100) / 100 * a, math.random(-100, 100) / 100 * a)
	end)
	return stop
end

-- Luckiest Guy title with a coloured drop copy (Kit.title draws the drop in the stroke colour)
function R.title(parent, str, size, color, deep, opts)
	opts = opts or {}
	opts.strokeColor = opts.strokeColor or INK2
	local holder, main = Kit.title(parent, str, size, color, opts)
	if deep then
		for _, l in ipairs(holder:GetChildren()) do
			if l:IsA("TextLabel") and l ~= main then
				l.TextColor3 = deep
				local st = l:FindFirstChildOfClass("UIStroke")
				if st then st.Color = deep end
			end
		end
	end
	return holder, main
end

-- 3D button sized to its label. opts: h, size, title (Luckiest Guy), key ("R"), z, pad
function R.button(parent, text, style, pos, opts)
	opts = opts or {}
	local h, fs, pad = opts.h or 44, opts.size or 15, opts.pad or 18
	local font = opts.title and Kit.FONT_TITLE or Kit.FONT_BOLD
	local tw = R.textSize(text, fs, font).X
	local keyW = opts.key and 28 or 0
	local w = math.ceil(tw + pad * 2 + keyW)
	local btn, face, textColor = Kit.button(parent, style, UDim2.fromOffset(w, h), {radius = 12, depth = opts.depth or (h >= 56 and 6 or 4),
		pos = pos, anchor = opts.anchor, z = opts.z or 6, name = opts.name})
	local border = (Kit.BUTTON[style] or Kit.BUTTON.gold)[4]
	if opts.title then
		Kit.title(face, text, fs, WHITE, {pos = UDim2.fromOffset(pad, 0), size2 = UDim2.new(1, -pad * 2 - keyW, 1, 0), xa = Enum.TextXAlignment.Center,
			strokeColor = border, stroke = fs >= 24 and 2.5 or 1.5, shadow = fs >= 24 and 3 or 2, z = 10})
	else
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(pad, 0), Size = UDim2.new(1, -pad * 2 - keyW, 1, 0), Text = text,
			Font = font, TextSize = fs, TextColor3 = style == "gold" and C.PAPER_INK or textColor, ZIndex = 10}, face)
	end
	if opts.key then
		Kit.key(face, opts.key, {anchor = Vector2.new(1, 0.5), pos = UDim2.new(1, -pad + 4, 0.5, 0), z = 11, bg = BLACK, bgT = 0.55,
			border = border, color = C.TEXT})
	end
	return btn, w
end

-- ======================================================================
-- CINEMATIC REVEAL (Rare and up; BuildReveal uses it for every rarity)
-- ======================================================================

-- secret cracks from the centre (board svg paths, 1280x720 space)
local CRACKS = {
	{{640, 360}, {560, 240}, {520, 120}, {470, 0}}, {{640, 360}, {760, 260}, {880, 230}, {1040, 90}},
	{{640, 360}, {780, 430}, {900, 560}, {980, 720}}, {{640, 360}, {500, 420}, {360, 400}, {180, 520}},
	{{640, 360}, {620, 520}, {540, 640}, {520, 720}}, {{640, 360}, {840, 330}, {1100, 380}, {1280, 330}},
}

--[[ opts:
	gui, z, name             parent ScreenGui, ZIndex, overlay name
	rarity, cat, item        item = pool entry (or {Name, Rarity, EffectText})
	heading                  small caps line over the name ("NEW DEVIL FRUIT")
	buttons                  {{text, style, onClick, key, big}}
	onBackground()           click on empty space once revealed
	banner                   text for the Secret SERVER pill (nil = none)
	sfx                      {build=, reveal=, celebrate=}
	instant                  skip the black beat / build-up (BuildReveal low rarities)
	buildScale               multiplies black + build time
	skipAfter                seconds before a click may skip (BuildReveal: 1.5)
	onRevealed()             called once the reveal stage is up
Returns the session; S.phase is "black" | "build" | "reveal"; S.skip() jumps to the reveal. ]]
function R.play(opts)
	local spec = R.SPEC[opts.rarity] or R.SPEC.Rare
	local mode = spec.mode == "pop" and "normal" or spec.mode
	local cat, item = opts.cat, opts.item
	local secret, void = mode == "cosmic", mode == "void"
	local scale = opts.buildScale or 1
	local sfx = opts.sfx or {}
	local glowC = spec.glow or spec.c

	local root = new("Frame", {Name = opts.name or "RollRevealOverlay", BackgroundColor3 = BLACK, BackgroundTransparency = 0, BorderSizePixel = 0,
		Size = UDim2.fromScale(1, 1), ZIndex = opts.z or 100}, opts.gui)
	local S = R.session(root)
	S.phase = "black"
	local started = os.clock()
	-- full-screen click catcher under the content: skip, then close
	local catcher = new("TextButton", {Name = "Catcher", Text = "", AutoButtonColor = false, BackgroundTransparency = 1,
		Size = UDim2.fromScale(1, 1), ZIndex = 1}, root)
	local canvas = Kit.canvas(root, 720, "RevealCanvas")
	canvas.ZIndex = 2
	local bgL = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 1, Name = "Bg"}, canvas)
	local buildL = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 2, Name = "Build"}, canvas)
	local revealL = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 3, Name = "Reveal"}, canvas)
	local topL = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 4, Name = "Top"}, canvas)
	local center = UDim2.fromScale(0.5, 0.5)

	local seq, revealed, stopJitter, crackConn = 0, false, nil, nil
	local function at(t, fn)
		local my = seq
		S:delay(t, function() if seq == my then fn() end end)
	end

	-- -- BLACK BEAT (Secret: silence and a heartbeat)
	local black = new("Frame", {BackgroundColor3 = BLACK, BorderSizePixel = 0, Size = UDim2.fromScale(1, 1), ZIndex = 5, Name = "Black"}, topL)
	if secret and not opts.instant then
		local dot = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = center, Size = UDim2.fromOffset(14, 14), ZIndex = 6}, black)
		R.glow(dot, center, 90, WHITE, 0.5, 6, 5)
		local core = new("Frame", {BackgroundColor3 = WHITE, AnchorPoint = Vector2.new(0.5, 0.5), Position = center, Size = UDim2.fromScale(1, 1), ZIndex = 7}, dot)
		Kit.corner(core, "full")
		local hs = new("UIScale", {}, dot)
		task.spawn(function()
			while S:live() and black.Parent do
				for _, step in ipairs({{1.35, 0.12}, {1, 0.12}, {1.2, 0.12}, {1, 0.12}}) do
					S:tween(hs, step[2], {Scale = step[1]}, SINE, INOUT)
					task.wait(step[2])
				end
				task.wait(0.52)
			end
		end)
	end

	-- -- BUILD-UP
	local function startBuild()
		if revealed then return end
		S.phase = "build"
		local dur = spec.build * scale
		if black.Parent then black:Destroy() end
		if sfx.build then SFX.play(sfx.build) end
		local altar = new("ImageLabel", {BackgroundTransparency = 1, Image = Assets.Shrine[cat] or Assets.Shrine.Fruit, ScaleType = Enum.ScaleType.Crop,
			Size = UDim2.fromScale(1, 1), ImageTransparency = 0.95, ZIndex = 1}, buildL)
		S:tween(altar, dur, {ImageTransparency = 0.45}, QUAD, IN)
		if void then
			-- red Haki lightning flickers in
			local haki = new("ImageLabel", {BackgroundTransparency = 1, Image = R.HAKI[1], ScaleType = Enum.ScaleType.Crop, Size = UDim2.fromScale(1, 1),
				ImageTransparency = 0.95, ZIndex = 2}, buildL)
			S:tween(haki, dur, {ImageTransparency = 0}, QUAD, IN)
			task.spawn(function()
				local i = 1
				while S:live() and haki.Parent do
					i = i % #R.HAKI + 1
					haki.Image = R.HAKI[i]
					task.wait(0.07)
				end
			end)
		elseif secret then
			local cosmos = new("ImageLabel", {BackgroundTransparency = 1, Image = Assets.Reveal.Secret, ScaleType = Enum.ScaleType.Crop, Size = UDim2.fromScale(1, 1),
				ImageTransparency = 0.95, ZIndex = 2}, buildL)
			S:tween(cosmos, dur, {ImageTransparency = 0.1}, QUAD, IN)
			R.stars(S, buildL, 3)
			-- prismatic cracks spread from the centre after a 1s hold
			local cs = R.stage(canvas, 4, buildL)
			local segs = {}
			for _, path in ipairs(CRACKS) do
				local total = 0
				for k = 2, #path do total += (Vector2.new(path[k][1], path[k][2]) - Vector2.new(path[k - 1][1], path[k - 1][2])).Magnitude end
				local acc = 0
				for k = 2, #path do
					local a, b = Vector2.new(path[k - 1][1], path[k - 1][2]), Vector2.new(path[k][1], path[k][2])
					local len = (b - a).Magnitude
					local seg = new("Frame", {BackgroundColor3 = rgb("FF8AD8"), BorderSizePixel = 0, AnchorPoint = Vector2.new(0, 0.5),
						Position = UDim2.fromOffset(a.X, a.Y), Size = UDim2.fromOffset(0, 4), Rotation = math.deg(math.atan2(b.Y - a.Y, b.X - a.X)), ZIndex = 4}, cs)
					Kit.corner(seg, "full")
					table.insert(segs, seg)
					local drawT = math.max(0.4, dur - 1.2)
					local startAt = acc
					S:delay(1 + drawT * startAt / total, function() S:tween(seg, drawT * len / total, {Size = UDim2.fromOffset(len, 4)}, LINEAR) end)
					acc += len
				end
			end
			crackConn = S:connect(RunService.Heartbeat, function()
				local h = (os.clock() / 1.6) % 1
				for _, sg in ipairs(segs) do sg.BackgroundColor3 = Color3.fromHSV(h, 0.45, 1) end
			end)
		end
		local rays = R.rays(S, buildL, center, 1800, spec.c, 1, 7, 5)
		if secret then prismGradient(rays, S, 1.6) end
		S:tween(rays, dur, {ImageTransparency = 0.3}, QUAD, IN)
		R.sparks(S, buildL, spec.sparks or 12, secret and R.PRISM or {spec.c}, 6)
		-- the orb grows toward the flash
		local orb = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = center, Size = UDim2.fromOffset(200, 200), ZIndex = 7}, buildL)
		local grow = new("UIScale", {Scale = 0.2}, orb)
		local heart = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 7}, orb)
		R.glow(heart, center, 200, void and rgb("FF3C6E") or (secret and R.PRISM[2] or spec.c), 0.95, 7)
		R.glow(heart, center, void and 70 or 90, WHITE, 1, 8)
		if void then
			local hs = new("UIScale", {}, heart)
			S:tween(hs, 0.18, {Scale = 1.3}, SINE, INOUT, -1, true, 0)
		end
		S:tween(grow, dur * 0.85, {Scale = 1}, QUAD, IN)
		S:delay(dur * 0.85, function() S:tween(grow, dur * 0.15, {Scale = 1.08}, QUAD, OUT) end)
		if spec.big then stopJitter = R.shake(S, buildL, 3, math.huge) end
		-- SKIP
		local skip = new("TextButton", {Text = "SKIP", Font = Kit.FONT_BOLD, TextSize = 15, TextColor3 = WHITE, AutoButtonColor = false,
			BackgroundColor3 = BLACK, BackgroundTransparency = 0.5, AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -20, 1, -20),
			Size = UDim2.fromOffset(84, 44), ZIndex = 8, Name = "Skip"}, topL)
		Kit.corner(skip, 10)
		Kit.stroke(skip, WHITE, 2, 0.65)
		skip.Activated:Connect(function() S.skip() end)
	end

	-- -- REVEAL STAGE
	local function buildRevealStage()
		local bgBase = secret and rgb("05030E") or (void and rgb("050002") or rgb("05070E"))
		new("Frame", {BackgroundColor3 = bgBase, BorderSizePixel = 0, Size = UDim2.fromScale(1, 1), ZIndex = 1}, bgL)
		R.glow(bgL, UDim2.fromScale(0.32, 0.5), 1500, secret and rgb("5A4A8A") or (void and rgb("5A0A1E") or spec.c), secret and 0.8 or (void and 0.85 or 0.3), 2)
		if void or secret then
			local art = new("ImageLabel", {BackgroundTransparency = 1, Image = void and Assets.Reveal.Mythical or Assets.Reveal.Secret, ScaleType = Enum.ScaleType.Crop,
				AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.328, 0.486), Size = UDim2.fromScale(1.3, 1.3), ImageTransparency = 1, ZIndex = 3}, bgL)
			S:tween(art, 0.4, {ImageTransparency = secret and 0.1 or 0})
		end
		local shafts = R.rays(S, bgL, center, 1800, spec.c, 0.45, 18, 5)
		if secret then prismGradient(shafts, S, 2.5); R.stars(S, bgL, 6) end

		local st = R.stage(canvas, 2, revealL)
		local itemPos = Vector2.new(420, 350)
		-- altar disc behind the item, slowly turning
		R.glow(st, UDim2.fromOffset(itemPos.X, itemPos.Y), 640, glowC, 0.45, 1)
		if not (void or secret) then
			local shrine = new("ImageLabel", {BackgroundTransparency = 1, Image = Assets.Shrine[cat] or Assets.Shrine.Fruit, ScaleType = Enum.ScaleType.Crop,
				AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.328, 0.5), Size = UDim2.fromScale(1.3, 1.3), ImageTransparency = 1, ZIndex = 2}, bgL)
			S:tween(shrine, 0.4, {ImageTransparency = 0})
			local scrim = new("Frame", {BackgroundColor3 = BLACK, BorderSizePixel = 0, Size = UDim2.fromScale(1, 1), ZIndex = 3}, bgL)
			Kit.fade(scrim, 0, {{0, 1}, {0.45, 0.7}, {0.6, 0.35}, {1, 0.25}})
		end
		-- the item pops up out of the altar, then floats
		local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(itemPos.X, itemPos.Y + 40),
			Size = UDim2.fromOffset(300, 300), ZIndex = 4, Name = "Item"}, st)
		if spec.big then R.glow(holder, UDim2.fromScale(0.5, 0.5), 360, glowC, 0.55, 4) end
		local img = Kit.image(holder, R.itemImage(cat, item), UDim2.fromScale(1, 1), {z = 5, transparency = 1, name = "Image"})
		local isc = new("UIScale", {Scale = 0.5}, holder)
		S:tween(holder, 0.5, {Position = UDim2.fromOffset(itemPos.X, itemPos.Y)}, BACK, OUT)
		S:tween(isc, 0.5, {Scale = 1}, BACK, OUT)
		S:tween(img, 0.2, {ImageTransparency = 0})
		S:delay(0.5, function()
			S:tween(holder, 1.6, {Position = UDim2.fromOffset(itemPos.X, itemPos.Y - 8)}, SINE, INOUT, -1, true)
			S:tween(img, 2.4, {Rotation = 4}, SINE, INOUT, -1, true)
		end)
		img.Rotation = -4

		-- info column
		local x, y, W = 700, 170, 540
		local head = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(x, y), Size = UDim2.fromOffset(W, 20), ZIndex = 6}, st)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = opts.heading or "", Font = Kit.FONT_BOLD, TextSize = 16,
			TextColor3 = WHITE, TextTransparency = 0.15, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, head)
		R.appear(S, head, 0.3, 0.1, 24)
		y += 30

		local name = (item.Name or "???"):upper()
		local fs = 84
		local ts = R.textSize(name, fs, Kit.FONT_TITLE, W)
		while ts.Y > fs * 2.2 and fs > 44 do fs -= 8; ts = R.textSize(name, fs, Kit.FONT_TITLE, W) end
		local nh = math.ceil(ts.Y) + 6
		local nameH = R.title(st, name, fs, WHITE, spec.deep, {anchor = Vector2.new(0, 0.5), pos = UDim2.fromOffset(x, y + nh / 2),
			size2 = UDim2.fromOffset(W, nh), wrap = true, stroke = 3, shadow = 6, z = 7, lineHeight = 0.9})
		local nsc = new("UIScale", {}, nameH)
		if secret then
			-- letters settle in from wide and faint
			nsc.Scale = 1.3
			R.appear(S, nameH, 0.9, 0.05)
			S:delay(0.05, function() S:tween(nsc, 0.9, {Scale = 1}, Enum.EasingStyle.Quint, OUT) end)
		else
			-- slam: huge -> slight undershoot -> 1
			nsc.Scale = 2.4
			nameH.Visible = false
			S:delay(0.05, function()
				nameH.Visible = true
				S:tween(nsc, 0.21, {Scale = 0.94}, QUAD, IN)
				S:delay(0.21, function() S:tween(nsc, 0.17, {Scale = 1}, BACK, OUT) end)
			end)
		end
		y += nh + 16

		-- rarity stamp + odds
		local stampText = (opts.rarity or "Rare"):upper()
		local sw = math.ceil(R.textSize(stampText, 40, Kit.FONT_TITLE).X) + 40
		local stamp = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(x + sw / 2, y + 28),
			Size = UDim2.fromOffset(sw, 56), Rotation = -14, ZIndex = 8, Name = "Stamp"}, st)
		local sd = new("Frame", {BackgroundColor3 = INK2, Position = UDim2.fromOffset(0, 6), Size = UDim2.fromScale(1, 1), ZIndex = 8}, stamp)
		Kit.corner(sd, 10)
		local sf = new("Frame", {BackgroundColor3 = secret and WHITE or spec.c, Size = UDim2.fromScale(1, 1), ZIndex = 9}, stamp)
		Kit.corner(sf, 10)
		Kit.stroke(sf, INK2, 4)
		if secret then prismGradient(sf, S, 2.5) end
		Kit.title(sf, stampText, 40, WHITE, {pos = UDim2.fromOffset(0, 3), size2 = UDim2.fromScale(1, 1), xa = Enum.TextXAlignment.Center,
			stroke = 2, strokeColor = INK2, shadow = 3, z = 10})
		local ssc = new("UIScale", {Scale = 3}, stamp)
		stamp.Visible = false
		S:delay(0.3, function()
			stamp.Visible = true
			S:tween(ssc, 0.22, {Scale = 0.9}, QUAD, IN)
			S:delay(0.22, function() S:tween(ssc, 0.14, {Scale = 1}, BACK, OUT) end)
		end)
		local odds = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(x + sw + 20, y + 18), Size = UDim2.fromOffset(W - sw - 20, 20), ZIndex = 6}, st)
		new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = R.oddsLine(opts.rarity), Font = Kit.FONT_BOLD, TextSize = 15,
			TextColor3 = rgb("DCE4F0"), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, odds)
		R.appear(S, odds, 0.3, 0.5, 24)
		y += 56 + 36

		-- stats, passive, skill chips
		local info = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(x, y), Size = UDim2.fromOffset(W, 10), ZIndex = 6}, st)
		local iy = 0
		local stat = item.EffectText or ""
		if stat ~= "" then
			local h = math.ceil(R.textSize(stat, 20, Kit.FONT_BOLD, W).Y)
			new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromOffset(W, h), Text = stat, Font = Kit.FONT_BOLD, TextSize = 20, TextColor3 = WHITE,
				TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, info)
			iy += h + 6
		end
		if item.Passive and item.Passive.Desc then
			local txt = (item.Passive.Name and (item.Passive.Name .. ": ") or "") .. item.Passive.Desc
			local h = math.ceil(R.textSize(txt, 15, Kit.FONT_SEMI, W).Y)
			new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, iy), Size = UDim2.fromOffset(W, h), Text = txt, Font = Kit.FONT_SEMI,
				TextSize = 15, TextColor3 = glowC, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6}, info)
			iy += h + 6
		end
		local cx, cy = 0, iy + 2
		local skills = R.skillsFor(cat, item)
		for i, sk in ipairs(skills) do
			if i > 6 then break end
			local w = math.ceil(R.textSize(sk, 13, Kit.FONT_BOLD).X) + 24
			if cx > 0 and cx + w > W then cx = 0; cy += 30 end
			local chip = new("TextLabel", {BackgroundColor3 = BLACK, BackgroundTransparency = 0.55, Position = UDim2.fromOffset(cx, cy), Size = UDim2.fromOffset(w, 24),
				Text = sk, Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = WHITE, ZIndex = 6}, info)
			Kit.corner(chip, "full")
			Kit.stroke(chip, glowC, 2)
			cx += w + 6
		end
		if #skills > 0 then iy = cy + 24 end
		info.Size = UDim2.fromOffset(W, math.max(10, iy))
		R.appear(S, info, 0.35, 0.55, 24)
		y += iy + 20

		-- buttons
		if opts.buttons and #opts.buttons > 0 then
			local row = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(x, y), Size = UDim2.fromOffset(W, 66), ZIndex = 8, Name = "Buttons"}, st)
			local bx = 0
			for _, b in ipairs(opts.buttons) do
				local big = b.big
				local btn, w = R.button(row, b.text, b.style, UDim2.fromOffset(bx, big and 0 or 3), {h = big and 60 or 54, size = big and 26 or 16,
					title = big, pad = big and 26 or 18, key = b.key, z = 8, name = b.name})
				btn.Activated:Connect(function()
					if S:live() and S.phase == "reveal" and b.onClick then b.onClick() end
				end)
				bx += w + 12
			end
			R.appear(S, row, 0.35, 0.7, 24)
		end

		-- Secret: the server shout drops in
		if opts.banner then
			local msg = opts.banner
			local mw = math.ceil(R.textSize(msg, 15, Kit.FONT_BOLD).X)
			local tw = math.ceil(R.textSize("SERVER", 18, Kit.FONT_TITLE).X)
			local bw = tw + mw + 10 + 36
			local pill = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(640, -70),
				Size = UDim2.fromOffset(bw, 40), ZIndex = 9, Name = "ServerBanner"}, st)
			local pd = new("Frame", {BackgroundColor3 = INK2, Position = UDim2.fromOffset(0, 4), Size = UDim2.fromScale(1, 1), ZIndex = 9}, pill)
			Kit.corner(pd, "full")
			local pf = new("Frame", {BackgroundColor3 = WHITE, Size = UDim2.fromScale(1, 1), ZIndex = 10}, pill)
			Kit.corner(pf, "full")
			Kit.stroke(pf, INK2, 3)
			prismGradient(pf, S, 2.5)
			Kit.title(pf, "SERVER", 18, WHITE, {pos = UDim2.fromOffset(18, 0), size2 = UDim2.fromOffset(tw + 4, 40), stroke = 1.5, strokeColor = INK2, shadow = 2, z = 11})
			new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(18 + tw + 10, 0), Size = UDim2.fromOffset(mw + 4, 40), Text = msg,
				Font = Kit.FONT_BOLD, TextSize = 15, TextColor3 = INK2, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 11}, pf)
			S:delay(0.6, function() S:tween(pill, 0.4, {Position = UDim2.fromOffset(640, 18)}, BACK, OUT) end)
		end

		-- impact rings for the top rarities
		for i = 1, spec.rings or 0 do
			S:delay((i - 1) * 0.12, function()
				R.ring(S, st, UDim2.fromOffset(itemPos.X, itemPos.Y), 80, 900 + i * 200, secret and R.PRISM[i] or spec.c, 5, 0.6, 3)
			end)
		end
	end

	local function doReveal()
		if revealed or not S:live() then return end
		revealed = true
		seq += 1
		if stopJitter then stopJitter(); stopJitter = nil end
		if crackConn then crackConn:Disconnect(); crackConn = nil end
		buildL:ClearAllChildren()
		topL:ClearAllChildren()
		buildRevealStage()
		local flash = new("Frame", {BackgroundColor3 = spec.flash or WHITE, BorderSizePixel = 0, Size = UDim2.fromScale(1, 1), ZIndex = 9, Name = "Flash"}, topL)
		S:tween(flash, secret and 0.9 or 0.3, {BackgroundTransparency = 1})
		S:delay(secret and 0.95 or 0.35, function() flash:Destroy() end)
		if spec.big then R.shake(S, canvas, 8, 0.5) end
		if sfx.reveal then SFX.play(sfx.reveal) end
		if sfx.celebrate then S:delay(0.2, function() SFX.play(sfx.celebrate) end) end
		S.phase = "reveal"
		S.revealedAt = os.clock()
		if opts.onRevealed then opts.onRevealed() end
	end

	function S.skip()
		if revealed or not S:live() then return end
		if opts.skipAfter and os.clock() - started < opts.skipAfter then return end
		doReveal()
	end

	catcher.Activated:Connect(function()
		if not S:live() then return end
		if S.phase ~= "reveal" then
			S.skip()
		elseif os.clock() - (S.revealedAt or 0) > 0.5 and opts.onBackground then
			if opts.skipAfter and os.clock() - started < opts.skipAfter then return end
			opts.onBackground()
		end
	end)

	if opts.instant then
		black.BackgroundTransparency = 0
		at(0.05, doReveal)
	else
		at(spec.black * scale, startBuild)
		at((spec.black + spec.build) * scale, function()
			-- mockup: flash, then the stage 90ms later
			doReveal()
		end)
	end
	return S
end

-- ======================================================================
-- POP CARD (Common / Uncommon): over the Rerolls page, never blocks rolling
-- ======================================================================

-- opts: gui, z, rarity, cat, item, multi, life, onKeep(), onRollAgain()
function R.pop(opts)
	local spec = R.SPEC[opts.rarity] or R.SPEC.Common
	local item = opts.item
	-- not Active and no catcher: clicks fall through to the page except on the card's own buttons
	local root = new("Frame", {Name = "RollRevealPop", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = opts.z or 100}, opts.gui)
	local S = R.session(root)
	local canvas = Kit.canvas(root, 720, "PopCanvas")
	local st = R.stage(canvas)

	local W = 300
	local stat = item.EffectText or ""
	local statH = stat ~= "" and math.ceil(R.textSize(stat, 13, Kit.FONT_SEMI, W - 36).Y) or 0
	local H = 18 + 120 + 4 + 30 + 18 + (statH > 0 and statH + 4 or 0) + (opts.multi and opts.multi > 1 and 20 or 0) + 10 + 46 + 18
	local card = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(640, 360),
		Size = UDim2.fromOffset(W, H), ZIndex = 2, Name = "Card"}, st)
	R.glow(card, UDim2.fromScale(0.5, 0.5), 460, spec.c, 0.3, 1)
	local drop = new("Frame", {BackgroundColor3 = BLACK, BackgroundTransparency = 0.5, Position = UDim2.fromOffset(0, 8), Size = UDim2.fromScale(1, 1), ZIndex = 2}, card)
	Kit.corner(drop, 18)
	local face = new("Frame", {BackgroundColor3 = WHITE, BackgroundTransparency = 0.02, Size = UDim2.fromScale(1, 1), ZIndex = 3, Name = "Face"}, card)
	Kit.corner(face, 18)
	Kit.vgradient(face, rgb("1E283C"), rgb("0E1422"))
	Kit.stroke(face, spec.c, 3)

	local y = 18
	local img = Kit.image(face, R.itemImage(opts.cat, item), UDim2.fromOffset(120, 120), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, y), z = 4})
	S:tween(img, 1.2, {Position = UDim2.new(0.5, 0, 0, y - 5)}, SINE, INOUT, -1, true)
	y += 124
	Kit.title(face, (item.Name or "???"):upper(), 24, WHITE, {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, y), size2 = UDim2.fromOffset(W - 24, 30),
		xa = Enum.TextXAlignment.Center, stroke = 1.5, shadow = 2, z = 5})
	y += 30
	new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.fromOffset(W - 24, 16),
		Text = (opts.rarity or ""):upper(), Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = spec.c, ZIndex = 5}, face)
	y += 18
	if statH > 0 then
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.fromOffset(W - 36, statH),
			Text = stat, Font = Kit.FONT_SEMI, TextSize = 13, TextColor3 = C.SOFT, TextWrapped = true, ZIndex = 5}, face)
		y += statH + 4
	end
	if opts.multi and opts.multi > 1 then
		new("TextLabel", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.fromOffset(W - 36, 16),
			Text = "BEST OF " .. opts.multi, Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = C.SUB, ZIndex = 5}, face)
		y += 20
	end
	y += 10
	-- KEEP + ROLL AGAIN, centred
	local keepW = math.ceil(R.textSize("KEEP", 14, Kit.FONT_BOLD).X) + 28
	local againW = math.ceil(R.textSize("ROLL AGAIN", 14, Kit.FONT_BOLD).X) + 28 + 26
	local x0 = (W - keepW - againW - 8) / 2
	local keep = R.button(face, "KEEP", "gold", UDim2.fromOffset(x0, y), {h = 40, size = 14, pad = 14, z = 6, name = "Keep"})
	local again = R.button(face, "ROLL AGAIN", "dark", UDim2.fromOffset(x0 + keepW + 8, y), {h = 40, size = 14, pad = 14, key = "R", z = 6, name = "RollAgain"})
	keep.Activated:Connect(function() if S:live() and opts.onKeep then opts.onKeep() end end)
	again.Activated:Connect(function() if S:live() and opts.onRollAgain then opts.onRollAgain() end end)

	-- popCard: .5 -> 1.06 -> 1
	local sc = new("UIScale", {Scale = 0.5}, card)
	R.appear(S, card, 0.15, 0)
	S:tween(sc, 0.21, {Scale = 1.06}, QUAD, OUT)
	S:delay(0.21, function() S:tween(sc, 0.14, {Scale = 1}, QUAD, INOUT) end)

	-- fade after `life` seconds; hovering the card holds it
	local hovered, left = false, opts.life or 2.6
	S:connect(face.MouseEnter, function() hovered = true end)
	S:connect(face.MouseLeave, function() hovered = false end)
	task.spawn(function()
		while S:live() do
			local dt = task.wait(0.1)
			if not hovered then left -= dt end
			if left <= 0 then S:close(0.25); break end
		end
	end)
	return S
end

return R
