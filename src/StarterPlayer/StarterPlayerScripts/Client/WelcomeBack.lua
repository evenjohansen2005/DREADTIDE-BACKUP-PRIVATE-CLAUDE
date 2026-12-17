-- WelcomeBack.lua: the "you were away" moment (board WelcomeBack.dc.html).
-- The server has already credited everything (ServerMain offline earnings + return gift); this shows it and counts it up.

local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Kit = require(script.Parent:WaitForChild("Kit"))
local Assets = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Assets"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))

local new, rgb, KC = Kit.new, Kit.rgb, Kit.C
local fmt = Utils.fmt

local WelcomeBack = {}

local AUTO_COLLECT_S = 6

local function awayText(sec)
	local d, h, m = math.floor(sec / 86400), math.floor((sec % 86400) / 3600), math.floor((sec % 3600) / 60)
	if d > 0 then return d .. (d == 1 and " day " or " days ") .. h .. "h" end
	return h > 0 and (h .. "h " .. m .. "m") or (m .. "m")
end

-- One result tile (mockup .tile): caption, icon, big number, two lines
local function tile(parent, order, cap, icon, valueColor, line1, line2)
	local holder, face = Kit.card(parent, UDim2.fromOffset(276, 236), {z = 12, top = rgb("28406A"), bottom = rgb("12203A"), transparency = 0.04})
	holder.LayoutOrder = order
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 14), Size = UDim2.new(1, 0, 0, 14), Text = cap, Font = Kit.FONT_BOLD,
		TextSize = 12, TextColor3 = KC.SUB, ZIndex = 14}, face)
	local img = Kit.image(face, icon, UDim2.fromOffset(120, 104), {anchor = Vector2.new(0.5, 0), pos = UDim2.new(0.5, 0, 0, 30), z = 14})
	local _, value = Kit.title(face, "+0", 34, valueColor, {xa = Enum.TextXAlignment.Center, pos = UDim2.fromOffset(0, 136), size2 = UDim2.new(1, 0, 0, 38), z = 14})
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(8, 178), Size = UDim2.new(1, -16, 0, 18), Text = line1, Font = Kit.FONT_BOLD,
		TextSize = 14, TextColor3 = Color3.new(1, 1, 1), ZIndex = 14, TextTruncate = Enum.TextTruncate.AtEnd}, face)
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(8, 200), Size = UDim2.new(1, -16, 0, 16), Text = line2, Font = Kit.FONT_SEMI,
		TextSize = 12, TextColor3 = KC.SUB, ZIndex = 14, TextTruncate = Enum.TextTruncate.AtEnd}, face)
	return holder, value, img
end

-- payload = {secondsAway (capped), realSecondsAway, beliEarned, xpEarned, returnGift = {DaysAbsent, Beli, Rerolls}}
function WelcomeBack.show(gui, payload, State, SFX)
	if not (gui and payload) then return end
	local overlay = new("TextButton", {Name = "WelcomeBack", Text = "", AutoButtonColor = false, BackgroundColor3 = rgb("04060E"), BackgroundTransparency = 1,
		Size = UDim2.fromScale(1, 1), ZIndex = 200}, gui)
	TweenService:Create(overlay, TweenInfo.new(0.3), {BackgroundTransparency = 0.25}):Play()
	local cv = Kit.canvas(overlay, 720, "Canvas")
	cv.ZIndex = 201

	-- slow rotating gold rays behind the title (mockup @keyframes rays)
	local rays = Kit.image(cv, Assets.Fx.Rays, UDim2.fromOffset(900, 900), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0, 300), z = 201,
		color = rgb("FFD264"), transparency = 0.55})
	TweenService:Create(rays, TweenInfo.new(30, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1), {Rotation = 360}):Play()

	local box = new("Frame", {BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 56), Size = UDim2.fromOffset(860, 620), ZIndex = 202}, cv)
	Kit.title(box, "WELCOME BACK!", 64, KC.GOLD, {xa = Enum.TextXAlignment.Center, size2 = UDim2.new(1, 0, 0, 70), stroke = 3, shadow = 5, z = 203})
	local away = payload.realSecondsAway or payload.secondsAway or 0
	new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 78), Size = UDim2.new(1, 0, 0, 24), RichText = true, ZIndex = 203,
		Text = 'You were gone <font color="#FFC93F">' .. awayText(away) .. '</font>. Your job kept paying while you were away.',
		Font = Kit.FONT_BOLD, TextSize = 18, TextColor3 = Color3.new(1, 1, 1)}, box)

	local row = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 128), Size = UDim2.new(1, 0, 0, 240), ZIndex = 202}, box)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 16),
		SortOrder = Enum.SortOrder.LayoutOrder}, row)

	-- offline cap shown honestly: F2P 4h, VIP 8h, VIP+ 12h (ServerMain offline earnings)
	local gp = State and State.Gamepasses or {}
	local capH = gp.VIPPlus and 12 or (gp.VIP and 8 or 4)
	local counted = math.min(away, capH * 3600)
	local capLine = (away > counted) and (math.floor(counted / 3600) .. "h of " .. awayText(away) .. " counted" .. (capH < 8 and " · VIP keeps 8h" or "")) or "All of it counted"

	local counters = {}
	local beli = payload.beliEarned or 0
	if beli > 0 then
		local _, v, img = tile(row, 1, "JOBS", Assets.Icon.Jobs, KC.GOLD_T, "Beli while you were away", capLine)
		table.insert(counters, {label = v, total = beli, suffix = "", img = img})
	end
	local xp = payload.xpEarned or 0
	if xp > 0 then
		local lvl = State and State.Training and State.Training.PhysicalLevel or 0
		local _, v = tile(row, 2, "TRAINING", Assets.Icon.Train, KC.GREEN_T, "Physical training", "Now level " .. lvl)
		table.insert(counters, {label = v, total = xp, suffix = " XP"})
	end
	local rg = payload.returnGift
	if rg then
		local _, v = tile(row, 3, "WELCOME GIFT", Assets.Icon.Daily, KC.GOLD_T, "+" .. (rg.Rerolls or 0) .. " of every reroll", "Away " .. (rg.DaysAbsent or 0) .. " days")
		table.insert(counters, {label = v, total = rg.Beli or 0, suffix = ""})
	end

	-- buttons: COLLECT always; DOUBLE IT only when the Robux product really exists
	local btnRow = new("Frame", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 400), Size = UDim2.new(1, 0, 0, 80), ZIndex = 202}, box)
	new("UIListLayout", {FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center,
		Padding = UDim.new(0, 14), SortOrder = Enum.SortOrder.LayoutOrder}, btnRow)
	local collect = Kit.button(btnRow, "gold", UDim2.fromOffset(250, 72), {z = 203, depth = 7, radius = 14, name = "Collect"})
	collect.LayoutOrder = 1
	local _, collectLbl = Kit.title(collect.Face, "COLLECT", 34, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, size2 = UDim2.fromScale(1, 1),
		strokeColor = rgb("4A2C04"), stroke = 2, shadow = 3, z = 207})
	local buying = false
	local productId = PrototypeData.Monetization and PrototypeData.Monetization.ProductIds and PrototypeData.Monetization.ProductIds["2x Offline Earnings"]
	if productId and beli > 0 then
		local dbl = Kit.button(btnRow, "green", UDim2.fromOffset(210, 64), {z = 203, radius = 14, name = "Double"})
		dbl.LayoutOrder = 2
		Kit.title(dbl.Face, "DOUBLE IT", 22, Color3.new(1, 1, 1), {xa = Enum.TextXAlignment.Center, pos = UDim2.fromOffset(0, 8), size2 = UDim2.new(1, 0, 0, 26),
			strokeColor = rgb("0A3A1C"), z = 207})
		new("TextLabel", {BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 36), Size = UDim2.new(1, 0, 0, 16), Text = "+" .. fmt(beli) .. " more",
			Font = Kit.FONT_BOLD, TextSize = 12, TextColor3 = rgb("06240F"), ZIndex = 207}, dbl.Face)
		dbl.MouseButton1Click:Connect(function()
			buying = true -- stop the auto-collect while the purchase prompt is up
			pcall(function() MarketplaceService:PromptProductPurchase(Players.LocalPlayer, productId) end)
		end)
	end

	-- entrance: box drops in, tiles pop one by one
	box.Position = UDim2.new(0.5, 0, 0, -4)
	TweenService:Create(box, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Position = UDim2.new(0.5, 0, 0, 56)}):Play()
	for _, ch in ipairs(row:GetChildren()) do
		if ch:IsA("Frame") then
			local sc = new("UIScale", {Scale = 0.3}, ch)
			task.delay(0.3 + 0.15 * ch.LayoutOrder, function()
				TweenService:Create(sc, TweenInfo.new(0.45, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1}):Play()
			end)
		end
	end

	-- numbers count up over 1.2s (ease-out cubic), coins pop from the chest
	task.delay(0.5, function()
		local t0 = os.clock()
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = math.min(1, (os.clock() - t0) / 1.2)
			local e = 1 - (1 - t) ^ 3
			for _, c in ipairs(counters) do
				if c.label.Parent then c.label.Text = "+" .. fmt(math.floor(c.total * e)) .. c.suffix end
			end
			if t >= 1 then conn:Disconnect() end
		end)
		if SFX then pcall(function() SFX.play("Coin") end) end
		for _, c in ipairs(counters) do
			if c.img then
				for i = 1, 6 do
					local coin = Kit.image(c.img.Parent, Assets.Icon.Beli, UDim2.fromOffset(26, 26), {anchor = Vector2.new(0.5, 0.5), pos = UDim2.new(0.5, 0, 0, 80), z = 15})
					local dx, dy = math.random(-110, 110), math.random(-120, -60)
					TweenService:Create(coin, TweenInfo.new(0.9, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{Position = UDim2.new(0.5, dx, 0, 80 + dy), ImageTransparency = 1, Rotation = math.random(-90, 90)}):Play()
					task.delay(0.95, function() coin:Destroy() end)
					task.wait(0.06)
				end
			end
		end
	end)

	local closing = false
	local function close()
		if closing then return end
		closing = true
		if SFX then pcall(function() SFX.play("Click") end) end
		collectLbl.Text = "COLLECTED!"
		TweenService:Create(box, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {Position = UDim2.new(0.5, 0, 0, 760)}):Play()
		TweenService:Create(overlay, TweenInfo.new(0.3), {BackgroundTransparency = 1}):Play()
		TweenService:Create(rays, TweenInfo.new(0.3), {ImageTransparency = 1}):Play()
		task.delay(0.32, function() overlay:Destroy() end)
	end
	collect.MouseButton1Click:Connect(close)
	-- auto-collect so nobody gets stuck behind the card (owner, 2026-10-25); the button counts down
	task.spawn(function()
		for n = AUTO_COLLECT_S, 1, -1 do
			if closing or buying then return end
			collectLbl.Text = "COLLECT (" .. n .. ")"
			task.wait(1)
		end
		if not buying then close() end
	end)
	return overlay
end

return WelcomeBack
