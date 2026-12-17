-- Kit.lua: UI primitives for the redesign (docs/redesign/boards). Each one mirrors a mockup style 1:1:
--   text      -> Luckiest Guy / Builder Sans with UIStroke outline and a dark copy below as the drop shadow
--   button    -> gradient face + 3px stroke + darker "depth" frame under it + top highlight, press squish
--   pill/card -> see-through navy surfaces with a dark stroke and a 1px light top edge
--   canvas    -> a design-space frame (1280x720 reference) scaled to the screen with UIScale

local TweenService = game:GetService("TweenService")

local Kit = {}

local function rgb(hex)
	return Color3.fromRGB(tonumber(hex:sub(1, 2), 16), tonumber(hex:sub(3, 4), 16), tonumber(hex:sub(5, 6), 16))
end
Kit.rgb = rgb

Kit.C = {
	INK = rgb("0B1020"), DEEP = rgb("04070F"), TEXT = rgb("EEF2F8"), SUB = rgb("A8B8D2"), SOFT = rgb("C9D6EC"),
	GOLD = rgb("FFC93F"), GOLD_T = rgb("FFD45C"), GEM_T = rgb("9DF0F5"), SEA_T = rgb("7FE3EA"),
	RED = rgb("E83A40"), RED_T = rgb("FF8A8E"), GREEN = rgb("46D278"), GREEN_T = rgb("7BEA9F"),
	PARCHMENT = rgb("EFDDB2"), PAPER_INK = rgb("2A1E14"),
}
local C = Kit.C

Kit.FONT_TITLE = Enum.Font.LuckiestGuy
Kit.FONT_BOLD = Enum.Font.BuilderSansExtraBold
Kit.FONT_SEMI = Enum.Font.BuilderSansBold

-- Gradient faces for the 3D buttons: {top, mid, bottom, border}
Kit.BUTTON = {
	gold = {rgb("FFE7A0"), rgb("FFC93F"), rgb("F0A21E"), rgb("4A2C04"), rgb("3A2205")},
	sea = {rgb("7CEAF0"), rgb("2CC9D3"), rgb("1497A6"), rgb("06343C"), rgb("06262C")},
	green = {rgb("9BF2B6"), rgb("4CD67E"), rgb("25A85A"), rgb("0A3A1C"), rgb("06240F")},
	red = {rgb("FF8A8E"), rgb("EC4248"), rgb("B81E26"), rgb("3E0609"), rgb("FFFFFF")},
	dark = {rgb("2A3F64"), rgb("223558"), rgb("1A2A46"), rgb("060B16"), rgb("EEF2F8")},
	purple = {rgb("E2C2FF"), rgb("B072F2"), rgb("8A3AE0"), rgb("2A0E4E"), rgb("FFFFFF")},
	orange = {rgb("FFD0A0"), rgb("FFB060"), rgb("E8561A"), rgb("4A1A04"), rgb("FFFFFF")},
}

local function new(class, props, parent)
	local inst = Instance.new(class)
	for k, v in pairs(props) do inst[k] = v end
	inst.Parent = parent
	return inst
end
Kit.new = new

function Kit.corner(parent, r)
	return new("UICorner", {CornerRadius = r == "full" and UDim.new(1, 0) or UDim.new(0, r or 12)}, parent)
end

function Kit.stroke(parent, color, thickness, transparency)
	return new("UIStroke", {Color = color or C.DEEP, Thickness = thickness or 2, Transparency = transparency or 0,
		ApplyStrokeMode = Enum.ApplyStrokeMode.Border}, parent)
end

function Kit.vgradient(parent, top, bottom, mid, midAt)
	local keys = {ColorSequenceKeypoint.new(0, top)}
	if mid then table.insert(keys, ColorSequenceKeypoint.new(midAt or 0.48, mid)) end
	table.insert(keys, ColorSequenceKeypoint.new(1, bottom))
	return new("UIGradient", {Color = ColorSequence.new(keys), Rotation = 90}, parent)
end

-- Transparency gradient (CSS linear-gradient to transparent); points = {{t, transparency}, ...}
function Kit.fade(parent, rotation, points)
	local keys = {}
	for _, p in ipairs(points) do table.insert(keys, NumberSequenceKeypoint.new(p[1], p[2])) end
	return new("UIGradient", {Transparency = NumberSequence.new(keys), Rotation = rotation or 0}, parent)
end

-- Text. opts: font, size, color, stroke (px), strokeColor, shadow (px drop), x/y align, wrap
-- In CSS the mockup strokes the glyph centre (half hidden by paint-order); UIStroke draws outward, so half the width.
function Kit.text(parent, str, opts)
	opts = opts or {}
	local holder = new("Frame", {BackgroundTransparency = 1, Size = opts.size2 or UDim2.fromOffset(200, (opts.size or 16) + 6),
		Position = opts.pos or UDim2.new(), AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 1,
		AutomaticSize = opts.auto or Enum.AutomaticSize.None, Name = opts.name or "Text"}, parent)
	local function label(color, offsetY, z)
		local l = new("TextLabel", {BackgroundTransparency = 1, Text = str, Font = opts.font or Kit.FONT_BOLD,
			TextSize = opts.size or 16, TextColor3 = color, Size = UDim2.fromScale(1, 1), Position = UDim2.fromOffset(0, offsetY),
			TextXAlignment = opts.xa or Enum.TextXAlignment.Left, TextYAlignment = opts.ya or Enum.TextYAlignment.Center,
			TextWrapped = opts.wrap or false, RichText = opts.rich or false, ZIndex = z, LineHeight = opts.lineHeight or 1,
			AutomaticSize = opts.auto or Enum.AutomaticSize.None}, holder)
		if opts.stroke and opts.stroke > 0 then
			new("UIStroke", {Color = opts.strokeColor or C.INK, Thickness = opts.stroke, LineJoinMode = Enum.LineJoinMode.Round}, l)
		end
		return l
	end
	local shadow
	if opts.shadow and opts.shadow > 0 then shadow = label(opts.strokeColor or C.INK, opts.shadow, (opts.z or 1)) end
	local main = label(opts.color or C.TEXT, 0, (opts.z or 1) + 1)
	main.Name = "Label"
	-- keep the shadow copy in sync when the caller edits main.Text
	if shadow then
		main:GetPropertyChangedSignal("Text"):Connect(function() shadow.Text = main.Text end)
	end
	return holder, main
end

-- The two text styles used everywhere: .lg (3px) and .lg2 (2px) in the mockup
function Kit.title(parent, str, size, color, opts)
	opts = opts or {}
	opts.font, opts.size, opts.color = Kit.FONT_TITLE, size, color
	opts.stroke = opts.stroke or (size >= 24 and 2 or 1.5)
	opts.shadow = opts.shadow or (size >= 24 and 3 or 2)
	return Kit.text(parent, str, opts)
end

-- 3D button. Returns the TextButton (clickable, Size/Position it) and its face frame.
function Kit.button(parent, style, size, opts)
	opts = opts or {}
	local s = Kit.BUTTON[style] or Kit.BUTTON.gold
	local radius = opts.radius or 12
	local depth = opts.depth or 6
	local btn = new("TextButton", {Text = "", AutoButtonColor = false, BackgroundTransparency = 1, Size = size,
		Position = opts.pos or UDim2.new(), AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 2, Name = opts.name or "Button"}, parent)
	local under = new("Frame", {BackgroundColor3 = s[4], Size = UDim2.fromScale(1, 1), Position = UDim2.fromOffset(0, depth),
		ZIndex = btn.ZIndex, Name = "Depth"}, btn)
	Kit.corner(under, radius)
	local face = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(1, 1), ZIndex = btn.ZIndex + 1, Name = "Face"}, btn)
	Kit.corner(face, radius)
	Kit.vgradient(face, s[1], s[3], s[2])
	Kit.stroke(face, s[4], opts.border or 3)
	local shine = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = opts.shine or (style == "dark" and 0.88 or 0.45),
		Size = UDim2.new(1, -2 * radius, 0, 3), Position = UDim2.new(0, radius, 0, 1), ZIndex = btn.ZIndex + 2, Name = "Shine", BorderSizePixel = 0}, face)
	Kit.corner(shine, "full")
	local scale = new("UIScale", {}, btn)
	local pressed = false
	btn.MouseButton1Down:Connect(function()
		pressed = true
		TweenService:Create(scale, TweenInfo.new(0.08), {Scale = 0.95}):Play()
		face.Position = UDim2.fromOffset(0, math.floor(depth / 2))
	end)
	local function release()
		if not pressed then return end
		pressed = false
		TweenService:Create(scale, TweenInfo.new(0.18, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play()
		face.Position = UDim2.fromOffset(0, 0)
	end
	btn.MouseButton1Up:Connect(release)
	btn.MouseLeave:Connect(release)
	btn.MouseEnter:Connect(function() TweenService:Create(scale, TweenInfo.new(0.12), {Scale = 1.03}):Play() end)
	btn.MouseLeave:Connect(function() if not pressed then TweenService:Create(scale, TweenInfo.new(0.12), {Scale = 1}):Play() end end)
	return btn, face, s[5]
end

-- Dark see-through pill (header): rgba(9,15,30,.82), 2px stroke, round
function Kit.pill(parent, size, opts)
	opts = opts or {}
	local f = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.18, Size = size,
		Position = opts.pos or UDim2.new(), AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 2, Name = opts.name or "Pill"}, parent)
	Kit.corner(f, "full")
	Kit.stroke(f, C.DEEP, 2)
	return f
end

-- Card: vertical navy gradient at 92%, 2px stroke, top light edge, 4px drop
function Kit.card(parent, size, opts)
	opts = opts or {}
	local radius = opts.radius or 14
	local holder = new("Frame", {BackgroundTransparency = 1, Size = size, Position = opts.pos or UDim2.new(),
		AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 2, Name = opts.name or "Card"}, parent)
	local drop = new("Frame", {BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.65, Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 4), ZIndex = holder.ZIndex}, holder)
	Kit.corner(drop, radius)
	local face = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = opts.transparency or 0.08,
		Size = UDim2.fromScale(1, 1), ZIndex = holder.ZIndex + 1, Name = "Face"}, holder)
	Kit.corner(face, radius)
	Kit.vgradient(face, opts.top or rgb("1E3050"), opts.bottom or rgb("101B30"))
	Kit.stroke(face, opts.border or C.DEEP, opts.borderWidth or 2)
	local edge = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.86, BorderSizePixel = 0,
		Size = UDim2.new(1, -2 * radius, 0, 1), Position = UDim2.fromOffset(radius, 1), ZIndex = holder.ZIndex + 2}, face)
	return holder, face
end

-- Keycap chip ("1", "F", "M")
function Kit.key(parent, str, opts)
	opts = opts or {}
	local f = new("Frame", {BackgroundColor3 = opts.bg or rgb("0A1222"), BackgroundTransparency = opts.bgT or 0, Size = UDim2.fromOffset(opts.w or 18, 18),
		Position = opts.pos or UDim2.new(), AnchorPoint = opts.anchor or Vector2.zero, ZIndex = opts.z or 5, Name = "Key"}, parent)
	Kit.corner(f, 6)
	Kit.stroke(f, opts.border or rgb("2C4570"), 2)
	new("TextLabel", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = str, Font = Kit.FONT_BOLD, TextSize = 12,
		TextColor3 = opts.color or C.SOFT, ZIndex = f.ZIndex + 1}, f)
	return f
end

function Kit.image(parent, id, size, opts)
	opts = opts or {}
	return new("ImageLabel", {BackgroundTransparency = 1, Image = id, Size = size, Position = opts.pos or UDim2.new(),
		AnchorPoint = opts.anchor or Vector2.zero, ScaleType = opts.scale or Enum.ScaleType.Fit, ZIndex = opts.z or 2,
		ImageColor3 = opts.color or Color3.new(1, 1, 1), ImageTransparency = opts.transparency or 0, Name = opts.name or "Image"}, parent)
end

-- Gentle up/down bob (CSS @keyframes bob/idle)
function Kit.bob(inst, pixels, seconds)
	local p = inst.Position
	TweenService:Create(inst, TweenInfo.new(seconds or 2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
		{Position = p - UDim2.fromOffset(0, pixels or 4)}):Play()
end

-- Pulsing ring (CSS @keyframes pulse: box-shadow 0 -> 8px fade)
function Kit.pulse(target, color, radiusPx)
	local ring = new("Frame", {BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5), ZIndex = target.ZIndex - 1, Name = "PulseRing"}, target)
	Kit.corner(ring, "full")
	local st = new("UIStroke", {Color = color, Thickness = 1, Transparency = 0.3}, ring)
	task.spawn(function()
		while ring.Parent do
			st.Thickness, st.Transparency = 1, 0.3
			TweenService:Create(st, TweenInfo.new(1.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Thickness = radiusPx or 8, Transparency = 1}):Play()
			task.wait(1.6)
		end
	end)
	return ring
end

-- Design canvas: a frame whose children use 1280x720-reference pixels. It fills `parent` and rescales with it.
-- designH = how many design pixels the parent's height represents.
function Kit.canvas(parent, designH, name)
	local canvas = new("Frame", {BackgroundTransparency = 1, Name = name or "Canvas", Size = UDim2.fromOffset(1280, designH)}, parent)
	local scale = new("UIScale", {}, canvas)
	local function fit()
		local abs = parent.AbsoluteSize
		if abs.Y <= 0 then return end
		local s = abs.Y / designH
		scale.Scale = s
		canvas.Size = UDim2.fromOffset(abs.X / s, designH)
	end
	fit()
	parent:GetPropertyChangedSignal("AbsoluteSize"):Connect(fit)
	return canvas, scale
end

return Kit
