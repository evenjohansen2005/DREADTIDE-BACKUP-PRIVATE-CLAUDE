-- IntroSplash.lua (ModuleScript — StarterPlayerScripts/Client)
-- First screen on join (board Intro.dc.html): painting with a slow push-in, rising embers, your ship sailing in,
-- the title slamming down, a loading bar while data loads, then SET SAIL. Covers the raw UI every session.

local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local Debris = game:GetService("Debris")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))

local new, rgb, KC = Kit.new, Kit.rgb, Kit.C

local IntroSplash = {}

-- The old intro painting (rbxassetid://119869179451535) has the name baked in, which doubles up with the animated title.
-- Home's nameless dusk-sea painting stands in until the round-2 intro photo exists (the Home page then continues the same shot).
local PAINTING = Assets.Art.Home
local EMBERS = 22
local SND_WHOOSH = "rbxassetid://137081214744553"
local SND_EXIT = "rbxassetid://80739006181926"
local TIPS = {
	"Tip: your best job keeps earning Beli while you're offline.",
	"Tip: rerolls change your Devil Fruit, Style, Weapon and Bloodline.",
	"Tip: rebirth trades this run for permanent upgrades.",
}

local function tw(inst, t, props, style, dir, rep, rev)
	local tween = TweenService:Create(inst, TweenInfo.new(t, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out, rep or 0, rev or false), props)
	tween:Play()
	return tween
end

-- Every visible transparency under root as {instance, property, value}, so whole groups fade in/out together
local function fadeables(root)
	local list = {}
	local function add(o)
		if o:IsA("TextLabel") or o:IsA("TextButton") then
			if o.TextTransparency < 1 then table.insert(list, {o, "TextTransparency", o.TextTransparency}) end
		elseif o:IsA("ImageLabel") then
			if o.ImageTransparency < 1 then table.insert(list, {o, "ImageTransparency", o.ImageTransparency}) end
		elseif o:IsA("UIStroke") then
			if o.Transparency < 1 then table.insert(list, {o, "Transparency", o.Transparency}) end
		end
		if o:IsA("GuiObject") and o.BackgroundTransparency < 1 then table.insert(list, {o, "BackgroundTransparency", o.BackgroundTransparency}) end
	end
	add(root)
	for _, d in ipairs(root:GetDescendants()) do add(d) end
	return list
end

local function reveal(root, t)
	for _, f in ipairs(fadeables(root)) do
		f[1][f[2]] = 1
		tw(f[1], t, {[f[2]] = f[3]})
	end
end

local function hide(root, t)
	for _, f in ipairs(fadeables(root)) do
		tw(f[1], t, {[f[2]] = 1}, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
	end
end

function IntroSplash.show(playerGui, _isPhone, callback, holdUntilReady)
	local closing = false
	local startTime = os.clock()
	local conns = {}

	local function isReady() return not holdUntilReady or holdUntilReady() end

	-- ══════════════════════════════════════════════
	-- LAYERS (painting and shade fill the real screen; everything else sits on a 720-high design canvas)
	-- ══════════════════════════════════════════════
	local gui = new("ScreenGui", {Name = "IntroSplash", ZIndexBehavior = Enum.ZIndexBehavior.Sibling, DisplayOrder = 210,
		IgnoreGuiInset = true, ResetOnSpawn = false}, playerGui)
	local root = new("Frame", {Name = "Root", Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(0, 0, 0), BorderSizePixel = 0}, gui)

	-- Layer 1: painting, slow push-in (CSS kenburns: scale 1.18 -> 1.04, 20px drift up, over 6s)
	local painting = new("ImageLabel", {Name = "Painting", Image = PAINTING, ScaleType = Enum.ScaleType.Crop, BackgroundTransparency = 1,
		AnchorPoint = Vector2.new(0.5, 0.55), Position = UDim2.new(0.5, 0, 0.55, 20), Size = UDim2.fromScale(1.18, 1.18),
		ImageTransparency = 1, ZIndex = 1}, root)
	tw(painting, 0.8, {ImageTransparency = 0})
	tw(painting, 6, {Size = UDim2.fromScale(1.04, 1.04), Position = UDim2.fromScale(0.5, 0.55)})

	local shade = new("Frame", {Name = "Shade", Size = UDim2.fromScale(1, 1), BackgroundColor3 = rgb("040610"), BorderSizePixel = 0, ZIndex = 2}, root)
	Kit.fade(shade, 90, {{0, 0.45}, {0.4, 0.9}, {1, 0.25}})

	-- Tap anywhere; sits under the canvas so the SET SAIL button still gets its own press feedback
	local skipBtn = new("TextButton", {Name = "SkipButton", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Text = "",
		AutoButtonColor = false, ZIndex = 3}, root)

	local cv = Kit.canvas(root, 720, "Canvas")
	cv.ZIndex = 4

	local flash = new("Frame", {Name = "Flash", Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 1,
		BorderSizePixel = 0, ZIndex = 5}, root)

	-- ══════════════════════════════════════════════
	-- Layer 2: embers rising (CSS @keyframes spark)
	-- ══════════════════════════════════════════════
	local embers = new("Frame", {Name = "Embers", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 1}, cv)
	for _ = 1, EMBERS do
		local glow = new("Frame", {BackgroundColor3 = rgb("FF9A30"), BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5),
			BorderSizePixel = 0, ZIndex = 1, Name = "Ember"}, embers)
		Kit.corner(glow, "full")
		local core = new("Frame", {BackgroundColor3 = rgb("FFC060"), BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5), BorderSizePixel = 0, ZIndex = 2}, glow)
		Kit.corner(core, "full")
		task.spawn(function()
			task.wait(math.random() * 3)
			while not closing do
				local s = 3 + 2 * math.random(0, 2)
				local life = 3 + math.random() * 3
				local x, y = math.random(), 720 - math.random(50, 190)
				glow.Size, core.Size = UDim2.fromOffset(s * 3, s * 3), UDim2.fromOffset(s, s)
				glow.Position = UDim2.new(x, 0, 0, y)
				tw(glow, life, {Position = UDim2.new(x, math.random(-30, 30), 0, y - math.random(200, 300))})
				tw(glow, life * 0.2, {BackgroundTransparency = 0.8}, Enum.EasingStyle.Sine)
				tw(core, life * 0.2, {BackgroundTransparency = 0}, Enum.EasingStyle.Sine)
				task.wait(life * 0.2)
				if closing then break end
				tw(glow, life * 0.8, {BackgroundTransparency = 1}, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
				tw(core, life * 0.8, {BackgroundTransparency = 1}, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
				task.wait(life * 0.8)
			end
		end)
	end

	-- Gold rays behind the title; hidden until the title lands
	local rays = Kit.image(cv, Assets.Fx.Rays, UDim2.fromOffset(480, 480), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0, 228),
		z = 2, color = rgb("FFB43C"), transparency = 1, name = "Rays"})

	-- ══════════════════════════════════════════════
	-- Layer 3: your ship sails in from the right and rests centre-left, bobbing
	-- ══════════════════════════════════════════════
	local ship = new("Frame", {Name = "Ship", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Size = UDim2.fromOffset(140, 163),
		Position = UDim2.new(1, 120, 0, 410), ZIndex = 3}, cv)
	local hull = Kit.image(ship, Assets.Art.Ship, UDim2.fromScale(1, 1), {z = 3, color = Color3.fromRGB(217, 217, 217), name = "Hull"})
	hull.Rotation = -2
	tw(hull, 1.2, {Position = UDim2.fromOffset(0, -8), Rotation = 2}, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)
	tw(ship, 6, {Position = UDim2.new(0.27, 0, 0, 410)}, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)

	-- ══════════════════════════════════════════════
	-- Layer 4: title (type-set stand-in for a logo image), slams in from 2.6x
	-- ══════════════════════════════════════════════
	local logo = new("Frame", {Name = "Logo", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0, 228),
		Size = UDim2.fromOffset(900, 216), ZIndex = 4, Visible = false}, cv)
	local logoScale = new("UIScale", {Scale = 2.6}, logo)
	local lines = {}
	-- TextSize caps at 100, so bigger lines render at 100 and scale up with a UIScale
	local function logoLine(str, size, y, h, top, mid, midAt, bottom, ink, stroke, shadow)
		local k = size > 100 and size / 100 or 1
		local holder, main = Kit.text(logo, str, {font = Kit.FONT_TITLE, size = size / k, color = Color3.new(1, 1, 1), stroke = stroke / k,
			strokeColor = ink, shadow = shadow / k, xa = Enum.TextXAlignment.Center, anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, y),
			size2 = UDim2.fromOffset(900 / k, h / k), z = 5, name = str})
		if k > 1 then new("UIScale", {Scale = k}, holder) end
		Kit.vgradient(main, top, bottom, mid, midAt) -- tints the fill only; the stroke and shadow copy stay ink
		table.insert(lines, main)
	end
	logoLine("PIRATE", 150, 0, 132, rgb("FFF3B0"), rgb("FFC93F"), 0.45, rgb("E8861A"), rgb("2A1406"), 3.5, 10)
	logoLine("INCREMENTAL", 96, 124, 92, rgb("FFFFFF"), rgb("BDEBFF"), 0.6, rgb("5AB8E8"), rgb("0A1A2E"), 3, 8)

	local function sound(id, volume)
		local s = new("Sound", {SoundId = id, Volume = volume}, gui)
		s:Play()
	end

	local function impact()
		flash.BackgroundTransparency = 0.75
		tw(flash, 0.35, {BackgroundTransparency = 1})
		rays.ImageTransparency = 0.3
		tw(rays, 0.7, {Size = UDim2.fromOffset(860, 860)}, Enum.EasingStyle.Quart)
		tw(rays, 1.2, {ImageTransparency = 0.72}, Enum.EasingStyle.Sine)
		tw(rays, 40, {Rotation = 360}, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1)
		task.spawn(function() -- short, decaying screen shake
			for i = 1, 7 do
				if closing then break end
				local a = 7 * (1 - i / 8)
				root.Position = UDim2.fromOffset((math.random() * 2 - 1) * a, (math.random() * 2 - 1) * a)
				task.wait(0.03)
			end
			root.Position = UDim2.new()
		end)
	end

	-- Light sweep masked to the letters (a white copy with a moving transparency band)
	local function shine(line)
		local s = new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = line.Text, Font = line.Font, TextSize = line.TextSize,
			TextColor3 = Color3.new(1, 1, 1), ZIndex = line.ZIndex + 1, Name = "Shine"}, line.Parent)
		local g = Kit.fade(s, 20, {{0, 1}, {0.4, 1}, {0.5, 0.3}, {0.6, 1}, {1, 1}})
		g.Offset = Vector2.new(-1, 0)
		tw(g, 1.0, {Offset = Vector2.new(1, 0)}, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
		Debris:AddItem(s, 1.1)
	end

	-- CSS @keyframes logo: 2.6x -> 0.94 (lands) -> 1.03 -> 1, starting at 0.9s
	task.delay(0.9, function()
		if closing then return end
		reveal(logo, 0.3)
		logo.Visible = true
		sound(SND_WHOOSH, 0.4)
		tw(logoScale, 0.38, {Scale = 0.94}, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		task.wait(0.38)
		if closing then return end
		impact()
		tw(logoScale, 0.14, {Scale = 1.03}, Enum.EasingStyle.Sine)
		task.wait(0.14)
		if closing then return end
		tw(logoScale, 0.18, {Scale = 1}, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
		task.wait(0.2)
		if closing then return end
		for _, line in ipairs(lines) do shine(line) end
	end)

	local tagline = Kit.title(cv, "SET SAIL. GROW STRONGER.", 26, rgb("FFE7A0"), {xa = Enum.TextXAlignment.Center, anchor = Vector2.new(0.5, 0),
		pos = UDim2.new(0.5, 0, 0, 490), size2 = UDim2.fromOffset(700, 32), z = 5, name = "Tagline"})
	tagline.Visible = false
	task.delay(1.5, function()
		if closing then return end
		reveal(tagline, 0.5)
		tagline.Visible = true
		tw(tagline, 0.5, {Position = UDim2.new(0.5, 0, 0, 470)})
	end)

	-- ══════════════════════════════════════════════
	-- TRANSITION OUT
	-- ══════════════════════════════════════════════
	local function transitionOut(fast)
		if closing then return end
		closing = true
		for _, c in ipairs(conns) do c:Disconnect() end

		local dur = fast and 0.25 or 0.50
		hide(root, dur)
		tw(painting, dur, {Size = UDim2.fromScale(1.12, 1.12)}, Enum.EasingStyle.Quad, Enum.EasingDirection.In) -- push through into the game

		-- in PlayerGui so it isn't cut off when the splash is destroyed
		local navSnd = new("Sound", {SoundId = SND_EXIT, Volume = 0.3}, playerGui)
		navSnd:Play()
		Debris:AddItem(navSnd, 3)

		task.delay(fast and 0.30 or 0.55, function()
			if gui.Parent then gui:Destroy() end
			if callback then callback() end
		end)
	end

	local function tryEnter()
		if os.clock() - startTime < 0.5 then return end -- ignore clicks in first 0.5s
		if not isReady() then return end
		transitionOut(true)
	end
	table.insert(conns, skipBtn.Activated:Connect(tryEnter))
	table.insert(conns, UserInputService.InputBegan:Connect(function(input, processed)
		if processed then return end
		if input.UserInputType == Enum.UserInputType.Keyboard or input.KeyCode == Enum.KeyCode.ButtonA or input.KeyCode == Enum.KeyCode.ButtonStart then
			tryEnter()
		end
	end))

	-- ══════════════════════════════════════════════
	-- LOADING BAR, then SET SAIL
	-- ══════════════════════════════════════════════
	local loading, fill
	local function showLoading()
		loading = new("Frame", {Name = "Loading", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 624),
			Size = UDim2.fromOffset(640, 48), ZIndex = 6}, cv)
		local track = new("Frame", {Name = "Track", BackgroundColor3 = rgb("040610"), BackgroundTransparency = 0.15, AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.fromScale(0.5, 0), Size = UDim2.fromOffset(460, 18), BorderSizePixel = 0, ZIndex = 6}, loading)
		Kit.corner(track, "full")
		Kit.stroke(track, KC.DEEP, 3)
		fill = new("Frame", {Name = "Fill", BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(0, 1), BorderSizePixel = 0, ZIndex = 7}, track)
		Kit.corner(fill, "full")
		Kit.vgradient(fill, rgb("FFE07A"), rgb("F0A21E"), rgb("FFC93F"))
		local sheen = new("Frame", {Name = "Sheen", BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(1, 1), BorderSizePixel = 0, ZIndex = 8}, fill)
		Kit.corner(sheen, "full")
		local sg = Kit.fade(sheen, 0, {{0, 1}, {0.4, 1}, {0.5, 0.55}, {0.6, 1}, {1, 1}})
		sg.Offset = Vector2.new(-1, 0)
		tw(sg, 1.1, {Offset = Vector2.new(1, 0)}, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1)
		new("TextLabel", {Name = "Tip", BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 28), Size = UDim2.new(1, 0, 0, 20),
			Text = TIPS[math.random(1, #TIPS)], Font = Kit.FONT_BOLD, TextSize = 15, TextColor3 = rgb("DCE4F0"), ZIndex = 6}, loading)
		reveal(loading, 0.3)
		tw(loading, 0.4, {Position = UDim2.new(0.5, 0, 0, 604)})
		-- real load time is unknown: ease towards 90% and finish when data arrives
		tw(fill, 2.6, {Size = UDim2.fromScale(0.9, 1)}, Enum.EasingStyle.Quart)
	end

	local function showPlay()
		local play = new("Frame", {Name = "Play", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 582),
			Size = UDim2.fromOffset(320, 104), ZIndex = 6}, cv)
		local pulseHolder = new("Frame", {Name = "Pulse", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromScale(0.5, 0),
			Size = UDim2.fromOffset(320, 76), ZIndex = 6}, play)
		local pulseScale = new("UIScale", {}, pulseHolder)
		local ring = new("Frame", {Name = "Ring", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 6}, pulseHolder)
		Kit.corner(ring, 16)
		local ringStroke = Kit.stroke(ring, rgb("FFC440"), 1, 1)
		local btn = Kit.button(pulseHolder, "gold", UDim2.fromScale(1, 1), {z = 7, depth = 7, radius = 16, name = "SetSail"})
		Kit.title(btn.Face, "SET SAIL", 38, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, size2 = UDim2.fromScale(1, 1),
			strokeColor = rgb("4A2C04"), stroke = 2, shadow = 3, z = 10})
		new("TextLabel", {Name = "Hint", BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 86), Size = UDim2.new(1, 0, 0, 16),
			Text = "Tap, click or press any key", Font = Kit.FONT_BOLD, TextSize = 13, TextColor3 = KC.SUB, ZIndex = 6}, play)
		table.insert(conns, btn.Activated:Connect(tryEnter))

		reveal(play, 0.3)
		tw(play, 0.45, {Position = UDim2.new(0.5, 0, 0, 562)}, Enum.EasingStyle.Back)
		-- pulse starts after the entrance so its tweens don't fight the fade-in
		task.delay(0.45, function()
			if closing then return end
			tw(pulseScale, 0.8, {Scale = 1.04}, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)
			ringStroke.Transparency = 0.4
			tw(ringStroke, 1.6, {Thickness = 16, Transparency = 1}, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, -1)
		end)
	end

	task.spawn(function()
		task.wait(0.4)
		if closing then return end
		if not isReady() then showLoading() end
		while not closing and not isReady() do task.wait(0.1) end
		if closing then return end
		if loading then
			tw(fill, 0.25, {Size = UDim2.fromScale(1, 1)})
			task.wait(0.3)
			if closing then return end
			hide(loading, 0.2)
			Debris:AddItem(loading, 0.25)
		end
		-- let the title and tagline land before the button
		local left = 1.8 - (os.clock() - startTime)
		if left > 0 then task.wait(left) end
		if closing then return end
		showPlay()
	end)

	-- Auto-transition: if holdUntilReady, wait until ready then auto-dismiss after 3s
	-- Otherwise auto-dismiss after 4s
	if holdUntilReady then
		task.spawn(function()
			while not closing and not holdUntilReady() do task.wait(0.1) end
			-- Data ready — give 3 seconds to look at the splash, then auto-enter
			task.wait(3.0)
			if not closing then transitionOut(false) end
		end)
	else
		task.delay(4.0, function()
			if closing then return end
			transitionOut(false)
		end)
	end
end

return IntroSplash
