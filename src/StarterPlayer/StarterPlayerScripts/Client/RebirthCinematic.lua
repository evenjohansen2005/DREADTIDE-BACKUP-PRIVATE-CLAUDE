-- RebirthCinematic.lua (ModuleScript — StarterPlayerScripts/Client)
-- Full-screen cinematic celebration when the player rebirths.
-- ~3.5 second sequence: blackout, title slam, counter, particles, motivational text, fade out.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Animations = require(script.Parent:WaitForChild("Animations"))
local UIComponents = require(script.Parent:WaitForChild("UIComponents"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint

local MOTIVATIONAL_LINES = {
	"Your legend grows stronger...",
	"The seas remember your name...",
	"A new dawn breaks over the Grand Line...",
	"Power beyond measure awaits...",
	"The world trembles at your return...",
	"History is written by the bold...",
	"Even the storms bow before you...",
	"Your voyage has only just begun...",
}

local MILESTONES = {
	{count = 5, title = "PIRATE APPRENTICE"},
	{count = 10, title = "GRAND LINE VETERAN"},
	{count = 25, title = "SUPERNOVA"},
	{count = 50, title = "WARLORD"},
	{count = 75, title = "CONQUEROR"},
	{count = 100, title = "YONKO"},
	{count = 150, title = "LEGEND"},
	{count = 200, title = "PIRATE KING"},
	{count = 500, title = "LEGEND OF THE SEA"},
}

local function getMilestone(rebirthCount)
	for _, m in ipairs(MILESTONES) do
		if rebirthCount == m.count then return m end
	end
	return nil
end

local RebirthCinematic = {}

function RebirthCinematic.show(pGui, rebirthCount, _isPhone, callback)
	local gui = pGui:FindFirstChild("PirateOdysseyUI")
	if not gui then
		if callback then callback() end
		return
	end

	-- Clean up any existing cinematic
	local _old = gui:FindFirstChild("RebirthCinematicOverlay")
	if _old then _old:Destroy() end

	-- ═══════════════════════════════════════════════════════
	-- OVERLAY (ZIndex 180 — above normal UI, below IntroSplash/BuildReveal)
	-- ═══════════════════════════════════════════════════════
	local overlay = Instance.new("Frame")
	overlay.Name = "RebirthCinematicOverlay"
	overlay.Size = UDim2.fromScale(1, 1)
	overlay.BackgroundColor3 = THEME.BG
	overlay.BackgroundTransparency = 1
	overlay.ZIndex = 180
	overlay.Parent = gui

	-- ShakeRoot: a container frame for screen-shake offsets
	local shakeRoot = Instance.new("Frame")
	shakeRoot.Name = "RebirthShakeRoot"
	shakeRoot.Size = UDim2.fromScale(1, 1)
	shakeRoot.Position = UDim2.new(0, 0, 0, 0)
	shakeRoot.BackgroundTransparency = 1
	shakeRoot.ZIndex = 181
	shakeRoot.Parent = overlay

	-- Skip mechanism for experienced players (10+ rebirths)
	local _cinematicSkipped = false
	if rebirthCount >= 10 then
		local _skipBtn = Instance.new("TextButton")
		_skipBtn.Name = "RebirthCinematicSkip"
		_skipBtn.Size = UDim2.fromScale(1, 1)
		_skipBtn.BackgroundTransparency = 1
		_skipBtn.Text = ""
		_skipBtn.ZIndex = 190
		_skipBtn.Parent = gui
		local _skipStart = os.clock()
		_skipBtn.Activated:Connect(function()
			if os.clock() - _skipStart < 1.0 then return end
			if _cinematicSkipped then return end
			_cinematicSkipped = true
			-- Fast fade and cleanup
			TweenService:Create(overlay, TweenInfo.new(0.20), {BackgroundTransparency = 1}):Play()
			for _, child in ipairs(shakeRoot:GetChildren()) do
				if child:IsA("TextLabel") then
					TweenService:Create(child, TweenInfo.new(0.15), {TextTransparency = 1}):Play()
				elseif child:IsA("Frame") then
					TweenService:Create(child, TweenInfo.new(0.15), {BackgroundTransparency = 1}):Play()
				end
			end
			task.delay(0.25, function()
				if overlay and overlay.Parent then overlay:Destroy() end
				if _skipBtn and _skipBtn.Parent then _skipBtn:Destroy() end
				if callback then callback() end
			end)
		end)
		-- Clean up skip button when cinematic ends naturally (4.5s covers milestone hold)
		task.delay(4.5, function()
			if _skipBtn and _skipBtn.Parent then _skipBtn:Destroy() end
		end)
	end

	task.spawn(function()
		-- ═══════════════════════════════════════════════════════
		-- PHASE 1: BLACKOUT (0.0 - 0.3s)
		-- ═══════════════════════════════════════════════════════
		TweenService:Create(overlay, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{BackgroundTransparency = 0.12}):Play()
		task.wait(0.30)

		-- ═══════════════════════════════════════════════════════
		-- PHASE 2: "REBIRTH" TITLE SLAM (0.3 - 1.0s)
		-- ═══════════════════════════════════════════════════════
		local titleLbl = Instance.new("TextLabel")
		titleLbl.Text = "REBIRTH"
		titleLbl.Font = FONT.DISPLAY
		titleLbl.TextSize = 48
		titleLbl.TextColor3 = THEME.PINK
		titleLbl.TextStrokeColor3 = THEME.PINK:Lerp(THEME.BG, 0.55)
		titleLbl.TextStrokeTransparency = 0.45
		titleLbl.BackgroundTransparency = 1
		titleLbl.AnchorPoint = Vector2.new(0.5, 0.5)
		-- Start above screen, slam down
		titleLbl.Position = UDim2.new(0.5, 0, 0.20, 0)
		titleLbl.Size = UDim2.new(0.90, 0, 0, 80)
		titleLbl.TextXAlignment = Enum.TextXAlignment.Center
		titleLbl.TextTransparency = 1
		titleLbl.ZIndex = 182
		titleLbl.Parent = shakeRoot

		-- Slam in from above with Back.Out
		TweenService:Create(titleLbl, TweenInfo.new(0.40, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
			Position = UDim2.new(0.5, 0, 0.36, 0),
			TextTransparency = 0,
		}):Play()

		-- Screen shake on impact (0.3s delay for slam to land)
		task.delay(0.32, function()
			if not (shakeRoot and shakeRoot.Parent) then return end
			shakeRoot.Position = UDim2.new(0, 14, 0, -8)
			task.delay(0.05, function()
				if not (shakeRoot and shakeRoot.Parent) then return end
				shakeRoot.Position = UDim2.new(0, -10, 0, 6)
			end)
			task.delay(0.10, function()
				if not (shakeRoot and shakeRoot.Parent) then return end
				shakeRoot.Position = UDim2.new(0, 7, 0, -4)
			end)
			task.delay(0.16, function()
				if not (shakeRoot and shakeRoot.Parent) then return end
				shakeRoot.Position = UDim2.new(0, -3, 0, 2)
			end)
			task.delay(0.22, function()
				if not (shakeRoot and shakeRoot.Parent) then return end
				shakeRoot.Position = UDim2.new(0, 0, 0, 0)
			end)
		end)

		-- Play Achieve SFX via a direct Sound (standalone module, no SFX dependency)
		do
			local _snd = Instance.new("Sound")
			_snd.SoundId = "rbxassetid://108799362972143" -- Achieve (critical)
			_snd.Volume = 0.9
			_snd.Parent = overlay
			_snd:Play()
			task.delay(3.0, function() if _snd and _snd.Parent then _snd:Destroy() end end)
		end

		-- Pink flash ring on impact (rebirth accent)
		local impactRing = Instance.new("Frame")
		impactRing.Size = UDim2.new(0, 12, 0, 12)
		impactRing.AnchorPoint = Vector2.new(0.5, 0.5)
		impactRing.Position = UDim2.new(0.5, 0, 0.36, 0)
		impactRing.BackgroundColor3 = THEME.PINK
		impactRing.BackgroundTransparency = 0
		impactRing.ZIndex = 181
		impactRing.Parent = shakeRoot
		Instance.new("UICorner", impactRing).CornerRadius = UDim.new(1, 0)
		TweenService:Create(impactRing, TweenInfo.new(0.55, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = UDim2.new(2.5, 0, 2.5, 0),
			BackgroundTransparency = 1,
		}):Play()
		task.delay(0.58, function() if impactRing and impactRing.Parent then impactRing:Destroy() end end)

		task.wait(0.40)

		-- ═══════════════════════════════════════════════════════
		-- PHASE 3: COUNTER (1.0 - 1.8s)
		-- ═══════════════════════════════════════════════════════
		local counterLbl = Instance.new("TextLabel")
		counterLbl.Font = FONT.DISPLAY
		counterLbl.TextSize = 72
		counterLbl.TextColor3 = THEME.GOLD
		counterLbl.BackgroundTransparency = 1
		counterLbl.AnchorPoint = Vector2.new(0.5, 0.5)
		counterLbl.Position = UDim2.new(0.5, 0, 0.50, 0)
		counterLbl.Size = UDim2.new(0.60, 0, 0, 90)
		counterLbl.TextXAlignment = Enum.TextXAlignment.Center
		counterLbl.TextTransparency = 1
		counterLbl.ZIndex = 182
		counterLbl.Parent = shakeRoot

		if rebirthCount > 1 then
			-- Count-up from (rebirthCount-1) to rebirthCount
			local startNum = rebirthCount - 1
			local tickCount = math.min(rebirthCount - 1, 8) -- cap ticks for high rebirth counts
			local tickDelay = 0.08

			-- Play LevelUp SFX for tick
			do
				local _snd2 = Instance.new("Sound")
				_snd2.SoundId = "rbxassetid://108799362972143" -- LevelUp (critical)
				_snd2.Volume = 0.7
				_snd2.Parent = overlay
				_snd2:Play()
				task.delay(2.0, function() if _snd2 and _snd2.Parent then _snd2:Destroy() end end)
			end

			-- Show starting number
			counterLbl.Text = tostring(startNum)
			TweenService:Create(counterLbl, TweenInfo.new(0.15), {TextTransparency = 0}):Play()

			-- Tick through numbers
			for i = 1, tickCount do
				task.wait(tickDelay)
				if not (counterLbl and counterLbl.Parent) then break end
				local displayNum = startNum + math.floor((rebirthCount - startNum) * (i / tickCount))
				counterLbl.Text = tostring(displayNum)
				-- Brief scale pulse on each tick
				counterLbl.TextSize = 74
				task.delay(0.04, function()
					if counterLbl and counterLbl.Parent then
						counterLbl.TextSize = 72
					end
				end)
			end

			-- Final number: ensure it shows the correct count
			task.wait(0.06)
			if counterLbl and counterLbl.Parent then
				counterLbl.Text = tostring(rebirthCount)
				-- Elastic scale-up for the final number
				counterLbl.TextSize = 52
				TweenService:Create(counterLbl, TweenInfo.new(0.45, Enum.EasingStyle.Elastic, Enum.EasingDirection.Out), {
					TextSize = 82,
				}):Play()
				-- Flash to white briefly then back to gold
				TweenService:Create(counterLbl, TweenInfo.new(0.12), {TextColor3 = THEME.WHITE}):Play()
				task.delay(0.18, function()
					if counterLbl and counterLbl.Parent then
						TweenService:Create(counterLbl, TweenInfo.new(0.35), {TextColor3 = THEME.GOLD}):Play()
					end
				end)
			end
		else
			-- First rebirth: just show "1" with dramatic entrance
			counterLbl.Text = "1"
			counterLbl.TextSize = 52
			TweenService:Create(counterLbl, TweenInfo.new(0.40, Enum.EasingStyle.Elastic, Enum.EasingDirection.Out), {
				TextTransparency = 0,
				TextSize = 82,
			}):Play()
			-- Flash white then gold
			counterLbl.TextColor3 = THEME.WHITE
			task.delay(0.18, function()
				if counterLbl and counterLbl.Parent then
					TweenService:Create(counterLbl, TweenInfo.new(0.35), {TextColor3 = THEME.GOLD}):Play()
				end
			end)

			-- Play LevelUp SFX
			do
				local _snd3 = Instance.new("Sound")
				_snd3.SoundId = "rbxassetid://108799362972143" -- LevelUp (critical)
				_snd3.Volume = 0.7
				_snd3.Parent = overlay
				_snd3:Play()
				task.delay(2.0, function() if _snd3 and _snd3.Parent then _snd3:Destroy() end end)
			end
		end

		-- ═══════════════════════════════════════════════════════
		-- PHASE 4: PARTICLE CELEBRATION (1.0 - 2.5s, starts concurrently)
		-- ═══════════════════════════════════════════════════════
		for pi = 1, 18 do
			task.delay((pi - 1) * 0.06, function()
				if not (overlay and overlay.Parent) then return end
				local particle = Instance.new("Frame")
				local pSize = math.random(10, 20)
				particle.Size = UDim2.new(0, pSize, 0, pSize)
				particle.AnchorPoint = Vector2.new(0.5, 0.5)
				particle.Position = UDim2.new(0.5, 0, 0.44, 0)
				-- Mix of pink and gold particles (rebirth thematic)
				particle.BackgroundColor3 = (math.random() < 0.55) and THEME.PINK or THEME.GOLD
				particle.BackgroundTransparency = 0.05
				particle.ZIndex = 183
				particle.Parent = shakeRoot
				Instance.new("UICorner", particle).CornerRadius = UDim.new(1, 0)

				local angle = (pi / 18) * math.pi * 2 + math.random() * 0.6
				local dist = math.random(90, 240)
				-- Some drift upward like embers (negative Y bias)
				local yBias = (math.random() < 0.40) and -math.random(40, 120) or 0

				TweenService:Create(particle, TweenInfo.new(1.10, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
					Position = UDim2.new(0.5, math.floor(math.cos(angle) * dist), 0.44, math.floor(math.sin(angle) * dist) + yBias),
					BackgroundTransparency = 1,
				}):Play()
				task.delay(1.15, function()
					if particle and particle.Parent then particle:Destroy() end
				end)
			end)
		end

		task.wait(0.50)

		-- ═══════════════════════════════════════════════════════
		-- PHASE 5: MOTIVATIONAL TEXT (2.0 - 2.8s)
		-- ═══════════════════════════════════════════════════════
		local motLine = MOTIVATIONAL_LINES[math.random(1, #MOTIVATIONAL_LINES)]
		local motLbl = Instance.new("TextLabel")
		motLbl.Text = motLine
		motLbl.Font = FONT.BODY
		motLbl.TextSize = 14
		motLbl.TextColor3 = THEME.SOFT
		motLbl.BackgroundTransparency = 1
		motLbl.AnchorPoint = Vector2.new(0.5, 0.5)
		motLbl.Position = UDim2.new(0.5, 0, 0.63, 0)
		motLbl.Size = UDim2.new(0.80, 0, 0, 20)
		motLbl.TextXAlignment = Enum.TextXAlignment.Center
		motLbl.TextTransparency = 1
		motLbl.ZIndex = 182
		motLbl.Parent = shakeRoot

		TweenService:Create(motLbl, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			TextTransparency = 0.30,
		}):Play()

		-- Hold for the dramatic pause
		task.wait(0.80)

		-- ═══════════════════════════════════════════════════════
		-- PHASE 5.5: MILESTONE CELEBRATION (if applicable)
		-- ═══════════════════════════════════════════════════════
		local milestone = getMilestone(rebirthCount)
		local milestoneBadge = nil
		if milestone and not _cinematicSkipped then
			local isElite = milestone.count >= 100
			local isMajor = milestone.count >= 50
			local badgeW = _isPhone and 160 or 180
			local badgeH = _isPhone and 32 or 36
			local badgeColor = isElite
				and THEME.GOLD:Lerp(THEME.WHITE, 0.15)
				or tint(THEME.PINK, THEME.WHITE, 0.20)
			local badgeTextColor = isElite and THEME.GOLD or THEME.WHITE

			-- Badge pill frame
			milestoneBadge = Instance.new("Frame")
			milestoneBadge.Name = "MilestoneBadge"
			milestoneBadge.AnchorPoint = Vector2.new(0.5, 0.5)
			milestoneBadge.Position = UDim2.new(0.5, 0, 0.68, 0)
			milestoneBadge.Size = UDim2.new(0, 0, 0, 0)
			milestoneBadge.BackgroundColor3 = badgeColor
			milestoneBadge.BackgroundTransparency = 0
			milestoneBadge.ZIndex = 184
			milestoneBadge.Parent = shakeRoot
			Instance.new("UICorner", milestoneBadge).CornerRadius = UDim.new(0, 999)

			-- Badge stroke with breathing transparency
			local badgeStroke = Instance.new("UIStroke")
			badgeStroke.Color = badgeColor
			badgeStroke.Thickness = 2
			badgeStroke.Transparency = 0
			badgeStroke.Parent = milestoneBadge
			TweenService:Create(badgeStroke,
				TweenInfo.new(1.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{Transparency = 0.40}
			):Play()

			-- Badge title text
			local badgeLbl = Instance.new("TextLabel")
			badgeLbl.Text = milestone.title
			badgeLbl.Font = FONT.DISPLAY
			badgeLbl.TextSize = 16
			badgeLbl.TextColor3 = badgeTextColor
			badgeLbl.BackgroundTransparency = 1
			badgeLbl.Size = UDim2.fromScale(1, 1)
			badgeLbl.TextXAlignment = Enum.TextXAlignment.Center
			badgeLbl.TextYAlignment = Enum.TextYAlignment.Center
			badgeLbl.ZIndex = 185
			badgeLbl.Parent = milestoneBadge

			-- Entrance: scale from 0 to full size
			TweenService:Create(milestoneBadge,
				TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
				{Size = UDim2.new(0, badgeW, 0, badgeH)}
			):Play()

			-- Background warmth for major milestones (>= 50)
			if isMajor then
				TweenService:Create(overlay,
					TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundColor3 = tint(THEME.BG, THEME.GOLD, 0.08)}
				):Play()
			end

			-- Extra particle burst for major milestones (>= 50)
			if isMajor then
				task.delay(0.20, function()
					if not (overlay and overlay.Parent) then return end
					Animations.burstParticles(shakeRoot, {
						Count = 12,
						Origin = UDim2.new(0.5, 0, 0.68, 0),
						Color = THEME.GOLD,
						MinDist = 40,
						MaxDist = 120,
						Duration = 0.6,
						ZIndex = 186,
					})
				end)
			end

			-- Shimmer on badge for elite milestones (>= 100)
			if isElite then
				task.delay(0.35, function()
					if not (milestoneBadge and milestoneBadge.Parent) then return end
					UIComponents.applyRarityShimmer(milestoneBadge, "Legendary", THEME.GOLD)
				end)
			end

			-- Extended hold so the player can read the title
			task.wait(0.50)
		end

		-- ═══════════════════════════════════════════════════════
		-- PHASE 6: FADE OUT (2.8 - 3.5s)
		-- ═══════════════════════════════════════════════════════
		local fadeInfo = TweenInfo.new(0.55, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		TweenService:Create(overlay, fadeInfo, {BackgroundTransparency = 1}):Play()
		TweenService:Create(titleLbl, fadeInfo, {TextTransparency = 1}):Play()
		TweenService:Create(counterLbl, fadeInfo, {TextTransparency = 1}):Play()
		TweenService:Create(motLbl, fadeInfo, {TextTransparency = 1}):Play()
		if milestoneBadge and milestoneBadge.Parent then
			TweenService:Create(milestoneBadge, fadeInfo, {BackgroundTransparency = 1}):Play()
			local badgeLblRef = milestoneBadge:FindFirstChildOfClass("TextLabel")
			if badgeLblRef then
				TweenService:Create(badgeLblRef, fadeInfo, {TextTransparency = 1}):Play()
			end
			local badgeStrokeRef = milestoneBadge:FindFirstChildOfClass("UIStroke")
			if badgeStrokeRef then
				TweenService:Create(badgeStrokeRef, fadeInfo, {Transparency = 1}):Play()
			end
		end

		task.wait(0.60)

		-- Cleanup
		if overlay and overlay.Parent then overlay:Destroy() end

		-- Fire callback so post-rebirth flow can continue
		if callback then
			callback()
		end
	end)
end

return RebirthCinematic