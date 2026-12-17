-- SettingsView.lua: the Settings dialog (redesign board Settings.dc.html), 760x560 design px.
-- build(ctx, parent, opts) centres the dialog in any container: the Settings page, or a full-screen modal overlay.
--   opts.designH: design px the parent's height stands for (576 for a page under header + nav, 720 for a full-screen overlay)
--   opts.onClose: shows the X button and runs on click
-- Toggles write the same UIState fields / actions the game reads elsewhere (PageRebirth, RerollsView, SFX, music).

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))

local C, rgb, new = Kit.C, Kit.rgb, Kit.new

local SettingsView = {}

local W, H = 760, 560
local REROLL_CHOICES = {"Never", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"}
local CHOICE_COLOR = {Never = C.SOFT, Uncommon = rgb("5AD77A"), Rare = rgb("5AA6FF"), Epic = rgb("C08AFF"), Legendary = rgb("FFC040"), Mythical = rgb("FF5C82")}

local function txt(parent, text, pos, size, ts, color, opts)
	opts = opts or {}
	return new("TextLabel", {BackgroundTransparency = 1, Position = pos, Size = size, Text = text, Font = opts.font or Kit.FONT_BOLD, TextSize = ts,
		TextColor3 = color or C.TEXT, TextXAlignment = opts.xa or Enum.TextXAlignment.Left, AnchorPoint = opts.anchor or Vector2.zero,
		ZIndex = opts.z or 8, TextTruncate = Enum.TextTruncate.AtEnd}, parent)
end

local function panel(parent, pos, size)
	local f = new("Frame", {BackgroundColor3 = rgb("090F1E"), BackgroundTransparency = 0.4, Position = pos, Size = size, ZIndex = 7}, parent)
	Kit.corner(f, 10); Kit.stroke(f, rgb("22324F"), 2)
	return f
end

-- 56x30 switch; returns a setter so a click can flip it without a rebuild
local function switch(parent, on, onClick)
	local b = new("TextButton", {AutoButtonColor = false, Text = "", AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0),
		Size = UDim2.fromOffset(56, 30), ZIndex = 9}, parent)
	Kit.corner(b, "full")
	local st = Kit.stroke(b, C.DEEP, 2)
	local knob = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), AnchorPoint = Vector2.new(0, 0.5), Size = UDim2.fromOffset(22, 22), ZIndex = 10}, b)
	Kit.corner(knob, "full")
	local function set(v, animate)
		b.BackgroundColor3 = v and C.GREEN or rgb("1A2A46")
		st.Color = v and rgb("0A3A1C") or rgb("2C4570")
		knob.BackgroundColor3 = v and Color3.new(1, 1, 1) or rgb("8A98B0")
		local pos = v and UDim2.new(1, -25, 0.5, 0) or UDim2.new(0, 3, 0.5, 0)
		if animate then TweenService:Create(knob, TweenInfo.new(0.12), {Position = pos}):Play() else knob.Position = pos end
	end
	set(on)
	b.MouseButton1Click:Connect(function() set(onClick(), true) end)
	return b
end

function SettingsView.build(ctx, parent, opts)
	opts = opts or {}
	local State, UIState, refs, _live = ctx.State, ctx.UIState, ctx.refs, ctx._live or {}
	if parent:IsA("ScrollingFrame") then
		parent.ScrollBarThickness = 0
		parent.AutomaticCanvasSize = Enum.AutomaticSize.None
		parent.CanvasSize = UDim2.new()
	end

	-- dialog: a click sink so clicks on it never reach an overlay behind
	local holder = new("Frame", {BackgroundTransparency = 1, Name = "SettingsDialog", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(W, H), ZIndex = 90}, parent)
	local drop = new("Frame", {BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.55, Position = UDim2.fromOffset(0, 10), Size = UDim2.fromScale(1, 1),
		ZIndex = 90}, holder)
	Kit.corner(drop, 20)
	local dlg = new("TextButton", {AutoButtonColor = false, Text = "", Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 91}, holder)
	Kit.corner(dlg, 20); Kit.stroke(dlg, C.DEEP, 3)
	Kit.vgradient(dlg, rgb("1A2A46"), rgb("0E1830"))
	local scale = new("UIScale", {}, holder)
	local designH = opts.designH or 576
	local function fit()
		local a = parent.AbsoluteSize
		if a.Y <= 0 then return end
		-- page scale, shrunk further if the container is narrower than the dialog
		scale.Scale = math.min(a.Y / designH, a.X / (W + 40), a.Y / (H + 16))
	end
	fit()
	parent:GetPropertyChangedSignal("AbsoluteSize"):Connect(fit)
	local Z = 92

	-- header
	Kit.image(dlg, Assets.Icon.Cog, UDim2.fromOffset(46, 46), {pos = UDim2.fromOffset(22, 16), z = Z})
	Kit.title(dlg, "SETTINGS", 32, Color3.new(1, 1, 1), {size2 = UDim2.fromOffset(300, 36), pos = UDim2.fromOffset(80, 22), z = Z})
	if opts.onClose then
		local x, f = Kit.button(dlg, "dark", UDim2.fromOffset(40, 40), {radius = 10, depth = 3, anchor = Vector2.new(1, 0), pos = UDim2.new(1, -22, 0, 18), z = Z})
		txt(f, "×", UDim2.new(), UDim2.fromScale(1, 1), 26, C.TEXT, {xa = Enum.TextXAlignment.Center, z = Z + 4})
		x.MouseButton1Click:Connect(function() SFX.play("Click"); opts.onClose() end)
	end

	local colW = (W - 44 - 16) / 2
	local left = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(22, 80), Size = UDim2.fromOffset(colW, H - 98), ZIndex = Z}, dlg)
	local right = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(22 + colW + 16, 80), Size = UDim2.fromOffset(colW, H - 98), ZIndex = Z}, dlg)
	local function cap(parent2, text, y) txt(parent2, text, UDim2.fromOffset(0, y), UDim2.new(1, 0, 0, 16), 12, C.SUB, {z = Z}) end
	local function toggleRow(y, label, on, onClick)
		local r = panel(left, UDim2.fromOffset(0, y), UDim2.new(1, 0, 0, 48))
		r.ZIndex = Z
		txt(r, label, UDim2.fromOffset(12, 0), UDim2.new(1, -90, 1, 0), 15, C.TEXT, {z = Z + 1})
		switch(r, on, onClick).ZIndex = Z + 1
	end

	-- SOUND
	cap(left, "SOUND", 0)
	toggleRow(22, "Music", UIState.MusicEnabled ~= false, function()
		UIState.MusicEnabled = not UIState.MusicEnabled
		UIComponents.refreshMusicState(refs, UIState)
		return UIState.MusicEnabled
	end)
	toggleRow(78, "Sound effects", SFX.isEnabled(), function()
		SFX.setEnabled(not SFX.isEnabled())
		if refs.FireAction then refs.FireAction({Type = "toggleSFX"}) end
		return SFX.isEnabled()
	end)

	-- GAMEPLAY
	cap(left, "GAMEPLAY", 142)
	toggleRow(164, "Ask before Rebirth", UIState.ConfirmRebirth == true, function()
		UIState.ConfirmRebirth = not UIState.ConfirmRebirth
		if refs.FireAction then refs.FireAction({Type = "SaveSettings", ConfirmRebirth = UIState.ConfirmRebirth}) end
		return UIState.ConfirmRebirth
	end)
	-- RerollsView asks before a roll would replace an item of this rarity or better
	local rr = panel(left, UDim2.fromOffset(0, 220), UDim2.new(1, 0, 0, 116))
	rr.ZIndex = Z
	txt(rr, "Ask before rolling away", UDim2.fromOffset(12, 10), UDim2.new(1, -24, 0, 20), 15, C.TEXT, {z = Z + 1})
	txt(rr, "items of this rarity or better", UDim2.fromOffset(12, 30), UDim2.new(1, -24, 0, 16), 12, C.SUB, {font = Kit.FONT_SEMI, z = Z + 1})
	local chips = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 54), Size = UDim2.new(1, -24, 0, 54), ZIndex = Z + 1}, rr)
	new("UIGridLayout", {CellSize = UDim2.new(1 / 3, -4, 0, 24), CellPadding = UDim2.fromOffset(6, 6), SortOrder = Enum.SortOrder.LayoutOrder}, chips)
	local chipRefs = {}
	local function paint()
		local cur = UIState.RerollConfirmThreshold or "Never"
		for name, b in pairs(chipRefs) do
			local on, col = name == cur, CHOICE_COLOR[name]
			b.BackgroundTransparency = on and 0.78 or 1
			b.BackgroundColor3 = col
			b.TextColor3 = on and Color3.new(1, 1, 1) or col
			b:FindFirstChildOfClass("UIStroke").Color = on and col or rgb("2C4570")
		end
	end
	for i, name in ipairs(REROLL_CHOICES) do
		local b = new("TextButton", {AutoButtonColor = false, Text = name, Font = Kit.FONT_BOLD, TextSize = 12, LayoutOrder = i, ZIndex = Z + 2}, chips)
		Kit.corner(b, "full"); Kit.stroke(b, rgb("2C4570"), 2)
		chipRefs[name] = b
		b.MouseButton1Click:Connect(function()
			if UIState.RerollConfirmThreshold == name then return end
			UIState.RerollConfirmThreshold = name
			if refs.FireAction then refs.FireAction({Type = "SaveSettings", RerollConfirmThreshold = name}) end
			paint()
		end)
	end
	paint()

	-- PROMO CODE
	cap(right, "PROMO CODE", 0)
	local box = new("Frame", {BackgroundColor3 = rgb("0A1222"), Position = UDim2.fromOffset(0, 22), Size = UDim2.new(1, -124, 0, 44), ZIndex = Z}, right)
	Kit.corner(box, 10); Kit.stroke(box, rgb("2C4570"), 2)
	local input = new("TextBox", {Name = "SettingsPromoInput", BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 0), Size = UDim2.new(1, -24, 1, 0),
		Text = _live.settingsPromoText or "", PlaceholderText = "Enter code", PlaceholderColor3 = rgb("6A7A96"), Font = Kit.FONT_BOLD, TextSize = 15,
		TextColor3 = Color3.new(1, 1, 1), TextXAlignment = Enum.TextXAlignment.Left, ClearTextOnFocus = false, ZIndex = Z + 1}, box)
	input:GetPropertyChangedSignal("Text"):Connect(function() _live.settingsPromoText = input.Text end)
	local rb, rf = Kit.button(right, "gold", UDim2.fromOffset(112, 44), {radius = 10, depth = 3, border = 2, anchor = Vector2.new(1, 0), pos = UDim2.new(1, 0, 0, 22), z = Z})
	txt(rf, "REDEEM", UDim2.new(), UDim2.fromScale(1, 1), 14, rgb("3A2205"), {xa = Enum.TextXAlignment.Center, z = Z + 4})
	rb.MouseButton1Click:Connect(function()
		local code = input.Text
		if code and code ~= "" then
			if refs.FireAction then
				refs.FireAction({Type = "RedeemCode", Code = code})
				input.Text = ""
				_live.settingsPromoText = ""
			end
		else
			SFX.play("Error")
		end
	end)

	-- YOUR SAVE
	cap(right, "YOUR SAVE", 88)
	local save = panel(right, UDim2.fromOffset(0, 110), UDim2.new(1, 0, 0, 132))
	save.ZIndex = Z
	local name = "Unknown"
	pcall(function() name = Players.LocalPlayer.DisplayName end)
	local session
	if _live.sessionStartTick then
		local s = math.floor(os.clock() - _live.sessionStartTick)
		session = s >= 3600 and string.format("%dh %dm", s // 3600, (s // 60) % 60) or string.format("%dm %ds", s // 60, s % 60)
	else
		local s = math.floor(time()) -- seconds since this client joined
		session = s >= 3600 and string.format("%dh %dm", s // 3600, (s // 60) % 60) or string.format("%dm", s // 60)
	end
	local rows = {{"Player", name}, {"This session", session}, {"Saves", "every 60s and when you leave"},
		{"Version", "Prototype v0.1 · save v" .. tostring(State.SaveVersion or 1)}}
	for i, kv in ipairs(rows) do
		local y = 8 + (i - 1) * 30
		txt(save, kv[1], UDim2.fromOffset(12, y), UDim2.new(0.4, -12, 0, 24), 14, C.SUB, {z = Z + 1})
		txt(save, kv[2], UDim2.new(0.4, 0, 0, y), UDim2.new(0.6, -12, 0, 24), 14, C.TEXT, {xa = Enum.TextXAlignment.Right, z = Z + 1})
	end

	-- Discord (Roblox can't open links, so the invite is spelled out)
	local d = new("Frame", {BackgroundColor3 = Color3.new(1, 1, 1), AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 0, 1, -4), Size = UDim2.new(1, 0, 0, 52), ZIndex = Z}, right)
	Kit.corner(d, 12); Kit.stroke(d, rgb("1E2470"), 3)
	Kit.vgradient(d, rgb("7A86FF"), rgb("4752C4"))
	local dd = new("Frame", {BackgroundColor3 = rgb("1E2470"), AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 0, 1, 0), Size = UDim2.new(1, 0, 0, 52), ZIndex = Z - 1}, right)
	Kit.corner(dd, 12)
	txt(d, "JOIN THE DISCORD · discord.gg/MfPBzW5tNu", UDim2.new(), UDim2.new(1, 0, 0, 30), 15, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, z = Z + 1})
	txt(d, "updates and bug reports", UDim2.fromOffset(0, 26), UDim2.new(1, 0, 0, 20), 12, rgb("DDE1FF"), {xa = Enum.TextXAlignment.Center, font = Kit.FONT_SEMI, z = Z + 1})
	return true
end

return SettingsView
