-- CombatFX.lua: hit effects for the combat screen (redesign board Effects.dc.html), built from plain frames.
-- Every effect plays on a layer frame in design pixels and cleans itself up.

local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))

local rgb, new = Kit.rgb, Kit.new

local CombatFX = {}

-- colour + damage tag per element (board values)
CombatFX.KINDS = {
	fire = {c = rgb("FF7A2A"), hot = rgb("FFF0A0"), tag = "BURN!"},
	ice = {c = rgb("8FE8FF"), hot = Color3.new(1, 1, 1), tag = "CHILLED"},
	bolt = {c = rgb("FFE34A"), hot = rgb("FFF8C0"), tag = "SHOCK!"},
	slash = {c = rgb("DCEBFF"), hot = Color3.new(1, 1, 1), tag = nil},
	punch = {c = rgb("FFC93F"), hot = rgb("FFE7A0"), tag = "SMASH!"},
	poison = {c = rgb("9BF27A"), hot = rgb("E0FFC0"), tag = "POISON"},
	enemy = {c = rgb("FF5A60"), hot = rgb("FFD0D0"), tag = nil},
}

-- Which effect a skill plays: element words in its name/source win, then weapons slash, the rest punch
function CombatFX.kindFor(skill)
	if not skill then return "punch" end
	local s = ((skill.SourceName or "") .. " " .. (skill.Name or "")):lower()
	local function has(...) for _, w in ipairs({...}) do if s:find(w, 1, true) then return true end end return false end
	if has("flame", "fire", "magma", "blaze", "inferno", "ember", "burn", "phoenix") then return "fire" end
	if has("ice", "frost", "snow", "freez", "glacier") then return "ice" end
	if has("thunder", "lightning", "bolt", "rumble", "storm", "volt") then return "bolt" end
	if has("poison", "venom", "toxic", "gas", "hydra") then return "poison" end
	if skill.SourceType == "Weapon" or has("sword", "blade", "slash", "cut", "katana", "sabre", "saber", "edge") then return "slash" end
	return "punch"
end

local function tween(inst, t, props, style, dir)
	local tw = TweenService:Create(inst, TweenInfo.new(t, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out), props)
	tw:Play()
	return tw
end

local function dot(layer, pos, size, color, z, transparency)
	local f = new("Frame", {BackgroundColor3 = color, BackgroundTransparency = transparency or 0, AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(pos.X, pos.Y), Size = UDim2.fromOffset(size, size), BorderSizePixel = 0, ZIndex = z}, layer)
	Kit.corner(f, "full")
	return f
end

-- soft glowing orb: hot core + two fading halos
local function orb(layer, pos, size, k, z)
	local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(pos.X, pos.Y),
		Size = UDim2.fromOffset(size, size), ZIndex = z}, layer)
	for i, s in ipairs({1.9, 1.35, 1, 0.55}) do
		local f = dot(holder, Vector2.new(size / 2, size / 2), size * s, i == 4 and k.hot or k.c, z + i, ({0.85, 0.6, 0.15, 0})[i])
		f.Name = "Ring" .. i
	end
	return holder
end

local function ring(layer, pos, k, z, size)
	local r = dot(layer, pos, size or 260, k.c, z, 1)
	local st = new("UIStroke", {Color = k.c, Thickness = 8, Transparency = 0}, r)
	local sc = new("UIScale", {Scale = 0.25}, r)
	tween(sc, 0.6, {Scale = 1.15})
	tween(st, 0.6, {Transparency = 1, Thickness = 2})
	Debris:AddItem(r, 0.7)
end

local function burst(layer, pos, k, z, size)
	local img = new("ImageLabel", {BackgroundTransparency = 1, Image = Assets.Fx.Rays, ImageColor3 = k.c, AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(pos.X, pos.Y), Size = UDim2.fromOffset(size or 240, size or 240), ZIndex = z, Rotation = math.random(0, 45)}, layer)
	local sc = new("UIScale", {Scale = 0.3}, img)
	tween(sc, 0.5, {Scale = 1.1}, Enum.EasingStyle.Back)
	tween(img, 0.8, {ImageTransparency = 1, Rotation = img.Rotation + 25})
	-- white flash core
	local core = dot(layer, pos, (size or 240) * 0.35, k.hot, z + 1, 0)
	tween(core, 0.35, {BackgroundTransparency = 1, Size = UDim2.fromOffset((size or 240) * 0.6, (size or 240) * 0.6)})
	Debris:AddItem(img, 0.85)
	Debris:AddItem(core, 0.4)
end

local function projectile(layer, from, to, k, z, dur, kind)
	local o
	if kind == "ice" then
		-- lance: long diamond pointing at the target
		o = new("Frame", {BackgroundColor3 = k.hot, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(from.X, from.Y),
			Size = UDim2.fromOffset(90, 18), BorderSizePixel = 0, ZIndex = z,
			Rotation = math.deg(math.atan2(to.Y - from.Y, to.X - from.X))}, layer)
		Kit.corner(o, "full")
		Kit.fade(o, 0, {{0, 1}, {0.5, 0.4}, {1, 0}})
		new("UIStroke", {Color = k.c, Thickness = 2}, o)
	else
		o = orb(layer, from, kind == "poison" and 52 or 60, k, z)
	end
	-- trail puffs
	task.spawn(function()
		local t0 = os.clock()
		while o.Parent and os.clock() - t0 < dur do
			local p = o.Position
			local puff = dot(layer, Vector2.new(p.X.Offset, p.Y.Offset), math.random(14, 26), k.c, z - 1, 0.4)
			tween(puff, 0.35, {BackgroundTransparency = 1, Size = UDim2.fromOffset(4, 4)})
			Debris:AddItem(puff, 0.4)
			task.wait(0.03)
		end
	end)
	tween(o, dur, {Position = UDim2.fromOffset(to.X, to.Y)}, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
	Debris:AddItem(o, dur + 0.02)
end

local function bolt(layer, to, k, z)
	-- jagged bolt from above the screen: 5 rotated bars
	local pts = {Vector2.new(to.X + 40, -40)}
	for i = 1, 4 do table.insert(pts, Vector2.new(to.X + math.random(-40, 40), -40 + (to.Y + 40) * i / 5)) end
	table.insert(pts, to)
	local bars = {}
	for i = 1, #pts - 1 do
		local a, b = pts[i], pts[i + 1]
		local d = b - a
		local bar = new("Frame", {BackgroundColor3 = k.hot, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset((a.X + b.X) / 2, (a.Y + b.Y) / 2),
			Size = UDim2.fromOffset(d.Magnitude + 6, 9), Rotation = math.deg(math.atan2(d.Y, d.X)), BorderSizePixel = 0, ZIndex = z}, layer)
		new("UIStroke", {Color = k.c, Thickness = 4}, bar)
		table.insert(bars, bar)
	end
	for _, bar in ipairs(bars) do
		tween(bar, 0.35, {BackgroundTransparency = 1})
		tween(bar:FindFirstChildOfClass("UIStroke"), 0.35, {Transparency = 1})
		Debris:AddItem(bar, 0.4)
	end
	-- sky flash
	local flash = new("Frame", {BackgroundColor3 = k.hot, BackgroundTransparency = 0.55, Size = UDim2.fromScale(1, 1), BorderSizePixel = 0, ZIndex = z - 2}, layer)
	tween(flash, 0.25, {BackgroundTransparency = 1})
	Debris:AddItem(flash, 0.3)
end

local function slashes(layer, to, k, z)
	for i, rot in ipairs({-32, 28}) do
		task.delay((i - 1) * 0.09, function()
			local s = new("Frame", {BackgroundColor3 = k.hot, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(to.X, to.Y),
				Size = UDim2.fromOffset(20, 8), Rotation = rot, BorderSizePixel = 0, ZIndex = z}, layer)
			Kit.corner(s, "full")
			Kit.fade(s, 0, {{0, 1}, {0.3, 0}, {0.7, 0}, {1, 1}})
			new("UIStroke", {Color = k.c, Thickness = 2, Transparency = 0.2}, s)
			tween(s, 0.16, {Size = UDim2.fromOffset(240, 10)}, Enum.EasingStyle.Quart)
			task.delay(0.18, function() if s.Parent then tween(s, 0.25, {BackgroundTransparency = 1, Size = UDim2.fromOffset(260, 2)}) end end)
			Debris:AddItem(s, 0.5)
		end)
	end
end

local function extras(layer, to, kind, k, z)
	if kind == "fire" then
		for i = 0, 6 do
			local f = new("Frame", {BackgroundColor3 = i % 2 == 0 and k.c or k.hot, AnchorPoint = Vector2.new(0.5, 1),
				Position = UDim2.fromOffset(to.X - 70 + i * 22, to.Y + 40 + (i % 2) * 14), Size = UDim2.fromOffset(20, 10), BorderSizePixel = 0, ZIndex = z}, layer)
			Kit.corner(f, "full")
			task.delay((i % 3) * 0.06, function()
				if not f.Parent then return end
				tween(f, 0.5, {Size = UDim2.fromOffset(18, 70), Position = f.Position - UDim2.fromOffset(0, 30)})
				task.delay(0.35, function() if f.Parent then tween(f, 0.4, {BackgroundTransparency = 1, Size = UDim2.fromOffset(6, 90)}) end end)
			end)
			Debris:AddItem(f, 1)
		end
	elseif kind == "ice" then
		for i = 0, 7 do
			local a = math.rad(i * 45)
			local shard = new("Frame", {BackgroundColor3 = k.hot, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(to.X, to.Y),
				Size = UDim2.fromOffset(12, 12), Rotation = 45, BorderSizePixel = 0, ZIndex = z}, layer)
			new("UIStroke", {Color = k.c, Thickness = 2}, shard)
			tween(shard, 0.55, {Position = UDim2.fromOffset(to.X + math.cos(a) * 110, to.Y + math.sin(a) * 110), Rotation = 45 + math.random(-90, 90),
				BackgroundTransparency = 1})
			tween(shard:FindFirstChildOfClass("UIStroke"), 0.55, {Transparency = 1})
			Debris:AddItem(shard, 0.6)
		end
	elseif kind == "poison" then
		for i = 0, 8 do
			local b = dot(layer, Vector2.new(to.X - 80 + (i * 37) % 160, to.Y + 40), 14 + (i % 3) * 8, k.c, z, 0.1)
			new("UIStroke", {Color = rgb("2A7A1A"), Thickness = 2}, b)
			task.delay((i % 4) * 0.08, function()
				if not b.Parent then return end
				tween(b, 1, {Position = b.Position - UDim2.fromOffset(math.random(-20, 20), 120), BackgroundTransparency = 1})
				tween(b:FindFirstChildOfClass("UIStroke"), 1, {Transparency = 1})
			end)
			Debris:AddItem(b, 1.3)
		end
	end
end

-- Damage number with Back-pop (CSS pop: scale .4 -> 1.15 -> 1, rotate -6deg), then float up and fade
function CombatFX.number(layer, pos, text, color, tag, tagColor, z, big)
	local holder = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(pos.X, pos.Y),
		Size = UDim2.fromOffset(260, 90), Rotation = -6, ZIndex = z}, layer)
	local size = big and 54 or 40
	if tag then
		Kit.title(holder, tag, 22, tagColor or rgb("FFE07A"), {xa = Enum.TextXAlignment.Center, size2 = UDim2.fromOffset(260, 26), z = z + 1, stroke = 2})
	end
	Kit.title(holder, text, size, color, {xa = Enum.TextXAlignment.Center, pos = UDim2.fromOffset(0, tag and 24 or 10), size2 = UDim2.fromOffset(260, size + 4),
		z = z + 1, stroke = 3, shadow = 4})
	local sc = new("UIScale", {Scale = 0.4}, holder)
	tween(sc, 0.18, {Scale = 1.15}, Enum.EasingStyle.Back)
	task.delay(0.18, function() if holder.Parent then tween(sc, 0.25, {Scale = 1}) end end)
	task.delay(0.9, function()
		if not holder.Parent then return end
		tween(holder, 0.5, {Position = holder.Position - UDim2.fromOffset(0, 40)})
		for _, d in ipairs(holder:GetDescendants()) do
			if d:IsA("TextLabel") then tween(d, 0.5, {TextTransparency = 1}) end
			if d:IsA("UIStroke") then tween(d, 0.5, {Transparency = 1}) end
		end
	end)
	Debris:AddItem(holder, 1.5)
end

-- Full hit: travel (projectile / bolt / slash), then impact ring + burst + element extras.
-- Returns the seconds until impact so the caller can time recoil and screen shake.
function CombatFX.hit(layer, kind, from, to, z)
	local k = CombatFX.KINDS[kind] or CombatFX.KINDS.punch
	local tHit = 0.25
	if kind == "fire" or kind == "ice" or kind == "poison" then
		tHit = 0.38
		projectile(layer, from, to, k, z, tHit, kind)
	elseif kind == "bolt" then
		tHit = 0.18
		task.delay(0.02, function() bolt(layer, to, k, z) end)
	elseif kind == "slash" then
		tHit = 0.16
		slashes(layer, to, k, z + 2)
	end
	task.delay(tHit, function()
		if not layer.Parent then return end
		ring(layer, to, k, z)
		burst(layer, to, k, z + 1, kind == "enemy" and 170 or 240)
		extras(layer, to, kind, k, z + 2)
	end)
	return tHit
end

-- Horizontal shake of a frame (CSS shake .4s)
function CombatFX.shake(inst, px, dur)
	local base = inst.Position
	task.spawn(function()
		local t0 = os.clock()
		while os.clock() - t0 < (dur or 0.4) and inst.Parent do
			local f = 1 - (os.clock() - t0) / (dur or 0.4)
			inst.Position = base + UDim2.fromOffset(math.random(-px, px) * f, math.random(-px, px) * f * 0.5)
			task.wait(0.02)
		end
		if inst.Parent then inst.Position = base end
	end)
end

-- Tint flash on an image (the board masks a colour over the enemy)
function CombatFX.flash(img, color)
	if not (img and img.Parent) then return end
	local base = img.ImageColor3
	img.ImageColor3 = color
	tween(img, 0.45, {ImageColor3 = base})
end

return CombatFX
