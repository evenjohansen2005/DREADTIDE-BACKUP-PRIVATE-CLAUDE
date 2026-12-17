-- LiveUpdaters.lua (ModuleScript — StarterPlayerScripts/Client)
-- Real-time bar/timer update functions extracted from UIBuilder.lua lines 7632-7728.
-- tweenBarFill, updateTrainLive, updateJobLive, updateFishLive.

local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local THEME = Theme.THEME
local FONT = Theme.FONT
local ICON = Theme.ICON
local tint = Theme.tint
local fmt = Utils.fmt
local _Animations
pcall(function() _Animations = require(script.Parent:WaitForChild("Animations")) end)

local LiveUpdaters = {}

local _barTweenInfo = TweenInfo.new(0.45, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)

-- Track active tween + last target per fill instance to prevent stacking.
-- Without this, every 0.1s call creates a NEW tween without canceling the old one,
-- causing 4-5 tweens to fight over the same bar's Size property simultaneously.
local _activeTweens = {}
local _activeTweenTargets = {}

function LiveUpdaters.tweenBarFill(fill, targetPct)
	if not (fill and fill.Parent) then return end
	local target = math.clamp(targetPct, 0, 1)
	-- Skip if already tweening to the same target
	if _activeTweenTargets[fill] and math.abs(_activeTweenTargets[fill] - target) < 0.001 then
		return
	end
	-- Cancel previous tween on this fill
	local prev = _activeTweens[fill]
	if prev then prev:Cancel() end
	-- Create, track, and play
	local tw = TweenService:Create(fill, _barTweenInfo, {Size = UDim2.new(target, 0, 1, 0)})
	_activeTweens[fill] = tw
	_activeTweenTargets[fill] = target
	tw:Play()
end

function LiveUpdaters.updateTrainLive(State, _live)
	if not (_live.trainXPBarFill and _live.trainXPBarFill.Parent) then return end
	local xpType = _live.trainXPBarType or "Physical"
	local targetPct = 0
	if xpType == "Physical" then
		local toNext = State.Training.PhysicalXPToNext or 1
		if toNext > 0 then targetPct = math.min(1, (State.Training.PhysicalXP or 0) / toNext) end
	else
		local hakiXP = (State.Haki and State.Haki[xpType .. "XP"]) or 0
		local hakiXPN = (State.Haki and State.Haki[xpType .. "XPToNext"]) or 1
		if hakiXPN > 0 then targetPct = math.min(1, hakiXP / hakiXPN) end
	end
	LiveUpdaters.tweenBarFill(_live.trainXPBarFill, targetPct)
end

function LiveUpdaters.updateJobLive(State, _live, refs)
	if not (_live.jobTimeLbl and _live.jobTimeLbl.Parent) then return end
	local duration  = (State.Jobs and State.Jobs.Duration)  or 60
	local startTime = (State.Jobs and State.Jobs.StartTime) or os.time()
	local _jobSyncOs = _live.jobbarSyncOsTime or os.time()
	local _jobSyncTk = _live.jobbarSyncTick   or os.clock()
	local elapsed    = math.max(0, (_jobSyncOs - startTime) + (os.clock() - _jobSyncTk))
	local pct       = math.min(1, elapsed / math.max(1, duration))
	local remaining = math.max(0, duration - elapsed)
	local isDone    = elapsed >= duration
	local displaySec = isDone and -1 or math.ceil(remaining)
	if displaySec ~= _live._lastJobDisplaySec then
		_live._lastJobDisplaySec = displaySec
		_live.jobTimeLbl.Text       = isDone and "Ready to collect!" or (displaySec .. "s remaining")
		_live.jobTimeLbl.TextColor3 = isDone and THEME.GREEN or THEME.SOFT
		if _live.jobCycleLbl then
			_live.jobCycleLbl.Text       = isDone and "Collecting next cycle..." or ("Auto-collects in " .. displaySec .. "s")
			_live.jobCycleLbl.TextColor3 = isDone and THEME.GREEN or THEME.GOLD
		end
	end
	LiveUpdaters.tweenBarFill(_live.jobBarFill, pct)
	if _live.jobPctLbl and _live.jobPctLbl.Parent then
		_live.jobPctLbl.Text = math.floor(pct * 100) .. "%"
	end
	-- When done, fire an immediate sync so the server cycles the job without waiting 5s
	if isDone and not _live.jobSyncFired and refs.FireAction then
		_live.jobSyncFired = true
		refs.FireAction({Type = "TrainingSync", DeltaTime = 0})
	end
	-- Progress bar pop celebration (fire once per completion)
	if isDone and not _live.jobCelebrated and _live.jobBarFill and _live.jobBarFill.Parent then
		_live.jobCelebrated = true
		local track = _live.jobBarFill.Parent
		if track then
			local origSize = track.Size
			TweenService:Create(track, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Size = UDim2.new(origSize.X.Scale * 1.06, origSize.X.Offset, origSize.Y.Scale * 1.06, origSize.Y.Offset)}):Play()
			-- Border flash: tint stroke WHITE briefly
			local trackStroke = track:FindFirstChildOfClass("UIStroke")
			if trackStroke then
				local origStrokeColor = trackStroke.Color
				trackStroke.Color = THEME.WHITE:Lerp(origStrokeColor, 0.60)
				task.delay(0.15, function()
					if trackStroke and trackStroke.Parent then
						TweenService:Create(trackStroke, TweenInfo.new(0.20), {Color = origStrokeColor}):Play()
					end
				end)
			end
			task.delay(0.16, function()
				if track and track.Parent then
					TweenService:Create(track, TweenInfo.new(0.20, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
						{Size = origSize}):Play()
				end
			end)
		end
		-- Particles + reward floater
		if _Animations and track and track.Parent then
			_Animations.burstParticles(track, {
				Count = 6, Color = THEME.AMBER,
				ColorAlt = THEME.GOLD,
				MinSize = 3, MaxSize = 8, MinDist = 15, MaxDist = 45, Duration = 0.4,
			})
		end
		-- Floating reward text (rises from bar track area)
		if _Animations and track and track.Parent then
			local reward = (State.Jobs and State.Jobs.Reward) or 0
			if reward > 0 then
				_Animations.statFloater(track, "+" .. fmt(reward), THEME.GOLD, 0.7, 18)
			end
		end
		SFX.play("Coin")
		-- Beli value pop animation on Jobs page
		if _live.jobStatsBeliVal and _live.jobStatsBeliVal.Parent then
			local beliScale = _live.jobStatsBeliVal:FindFirstChild("_beliPop")
			if not beliScale then
				beliScale = Instance.new("UIScale")
				beliScale.Name = "_beliPop"
				beliScale.Parent = _live.jobStatsBeliVal
			end
			beliScale.Scale = 1.08
			TweenService:Create(beliScale, TweenInfo.new(0.20, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{Scale = 1.0}):Play()
			-- Color flash GOLD -> WHITE -> GOLD
			local origColor = _live.jobStatsBeliVal.TextColor3
			_live.jobStatsBeliVal.TextColor3 = THEME.WHITE
			task.delay(0.15, function()
				if _live.jobStatsBeliVal and _live.jobStatsBeliVal.Parent then
					TweenService:Create(_live.jobStatsBeliVal,
						TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{TextColor3 = origColor}):Play()
				end
			end)
		end
	end
	if not isDone then
		_live.jobSyncFired = false
		_live.jobCelebrated = false
	end
	-- Live-update stats card values so page doesn't need to rebuild each cycle
	if _live.jobStatsCompletedVal and _live.jobStatsCompletedVal.Parent then
		_live.jobStatsCompletedVal.Text = fmt(State.JobsCompleted or 0)
	end
	if _live.jobStatsBeliVal and _live.jobStatsBeliVal.Parent then
		_live.jobStatsBeliVal.Text = fmt((State.Stats and State.Stats.Beli) or 0) .. " " .. ICON.Beli
	end
	if _live.jobStatsTotalVal and _live.jobStatsTotalVal.Parent then
		_live.jobStatsTotalVal.Text = fmt(State.TotalBeliEarned or 0) .. " " .. ICON.Beli
	end
end

-- Fish name → rarity for celebration particle color
local FISH_RARITY = {
	["Old Boot"] = "Common", ["Small Fish"] = "Uncommon",
	["Reef Fish"] = "Rare", ["Big Fish"] = "Epic",
	["Golden Fish"] = "Legendary", ["Treasure Chest"] = "Mythical",
	["Devil Fruit"] = "Mythical",
}

-- Cooldown flavor text — 3-act narrative during cooldown
local FISH_FLAVOR_1 = {
	"The line goes taut...",
	"Something stirs below...",
	"Waves ripple...",
	"A shadow passes...",
	"The water shimmers...",
}
local FISH_FLAVOR_2 = {
	"Something's approaching...",
	"The water darkens...",
	"A shape moves below...",
	"The line trembles...",
}
local FISH_FLAVOR_3 = {
	"Almost there...",
	"Get ready...",
	"Any moment now...",
	"Steady...",
}

-- Rarity-tiered celebration config (Common=anticlimactic, Mythical=full spectacle)
local CELEBRATION_CONFIG = {
	Common = {
		cardScale = 1.05, cardScaleDur = 0.18,
		cardEasing = Enum.EasingStyle.Back,
		barFlashDur = 0.15,
		particles = {count = 0},
		sfx = nil,
		edgeFlash = false,
		cornerFlash = false,
		shimmerSweep = false,
		floaterSize = 30,
	},
	Uncommon = {
		cardScale = 1.08, cardScaleDur = 0.22,
		cardEasing = Enum.EasingStyle.Back,
		barFlashDur = 0.20,
		particles = {count = 8, minSize = 4, maxSize = 9, minDist = 25, maxDist = 60, dur = 0.5},
		sfx = "Coin",
		edgeFlash = false,
		cornerFlash = false,
		shimmerSweep = false,
		floaterSize = 38,
	},
	Rare = {
		cardScale = 1.12, cardScaleDur = 0.25,
		cardEasing = Enum.EasingStyle.Back,
		barFlashDur = 0.12, barFlashWhiteFirst = true, barFlashRarityHold = 0.15,
		particles = {count = 14, minSize = 5, maxSize = 12, minDist = 35, maxDist = 80, dur = 0.6},
		sfx = "Coin",
		edgeFlash = false,
		cornerFlash = false,
		shimmerSweep = true, shimmerDur = 0.8,
		floaterSize = 49,
	},
	Epic = {
		cardScale = 1.15, cardScaleDur = 0.28,
		cardEasing = Enum.EasingStyle.Back,
		barFlashDur = 0.15, barFlashWhiteFirst = true,
		particles = {count = 20, minSize = 6, maxSize = 14, minDist = 45, maxDist = 100, dur = 0.7},
		sfx = "Critical",
		edgeFlash = true, edgeFlashTransp = 0.70, edgeFlashDur = 0.5,
		cornerFlash = false,
		shimmerSweep = false,
		floaterSize = 60,
	},
	Legendary = {
		cardScale = 1.20, cardScaleDur = 0.30,
		cardEasing = Enum.EasingStyle.Back,
		barFlashDur = 0.15, barFlashWhiteFirst = true,
		particles = {count = 28, minSize = 8, maxSize = 18, minDist = 55, maxDist = 130, dur = 0.9,
			waves = 2, waveDelay = 0.2, waveSplit = {16, 12}},
		sfx = "Critical", sfx2 = "Fanfare", sfx2Delay = 0.3,
		edgeFlash = true, edgeFlashTransp = 0.60, edgeFlashDur = 0.6,
		cornerFlash = true, cornerSize = 40, cornerScale = 2.0, cornerDur = 0.4,
		shimmerSweep = true, shimmerDur = 1.2,
		floaterSize = 71,
	},
	Mythical = {
		cardScale = 1.25, cardScaleDur = 0.35,
		cardEasing = Enum.EasingStyle.Elastic,
		barFlashDur = 0.20, barFlashWhiteFirst = true, barFlashRarityHold = 0.4,
		particles = {count = 36, minSize = 8, maxSize = 20, minDist = 60, maxDist = 160, dur = 1.0,
			waves = 3, waveDelay = 0.15, waveSplit = {12, 12, 12}},
		sfx = "Critical", sfx2 = "Fanfare", sfx2Delay = 0.25,
		edgeFlash = true, edgeFlashTransp = 0.65, edgeFlashDur = 0.7,
		cornerFlash = true, cornerSize = 40, cornerScale = 2.5, cornerDur = 0.5,
		shimmerSweep = true, shimmerDur = 1.5,
		floaterSize = 83,
	},
}

-- Floater tracking for cap enforcement
local _activeFloaters = {}
local MAX_FLOATERS = 6

-- Floating catch name text (rises and fades from random screen position)
local function spawnCatchFloater(parent, fishName, beliAmount, rarity, particleColor)
	if not (parent and parent.Parent) then return end
	local cfg = CELEBRATION_CONFIG[rarity]
	if not cfg then return end

	-- Resolve ScreenGui and create/find overlay layer
	local screenGui = parent:FindFirstAncestorOfClass("ScreenGui")
	if not screenGui then return end
	local layer = screenGui:FindFirstChild("FishCatchLayer")
	if not layer then
		layer = Instance.new("Frame")
		layer.Name = "FishCatchLayer"
		layer.Size = UDim2.fromScale(1, 1)
		layer.BackgroundTransparency = 1
		layer.ZIndex = 45
		layer.Active = false
		layer.Interactable = false
		layer.Parent = screenGui
	end

	-- Evict oldest floater if at cap
	while #_activeFloaters >= MAX_FLOATERS do
		local oldest = table.remove(_activeFloaters, 1)
		if oldest and oldest.Parent then oldest:Destroy() end
	end

	-- Random position and rotation
	local xScale = 0.10 + math.random() * 0.80
	local yScale = 0.08 + math.random() * 0.74
	local rot = math.random(-12, 12)

	local floatLbl = Instance.new("TextLabel")
	floatLbl.BackgroundTransparency = 1
	floatLbl.Text = fishName .. "!"
	floatLbl.TextSize = cfg.floaterSize
	floatLbl.TextColor3 = particleColor
	floatLbl.Font = FONT.DISPLAY
	floatLbl.TextStrokeColor3 = THEME.BG
	floatLbl.TextStrokeTransparency = 0.15
	floatLbl.AnchorPoint = Vector2.new(0.5, 0.5)
	floatLbl.Position = UDim2.fromScale(xScale, yScale)
	floatLbl.Size = UDim2.new(0, 300, 0, cfg.floaterSize + 12)
	floatLbl.Rotation = rot
	floatLbl.ZIndex = 10
	floatLbl.Parent = layer

	-- Track this floater
	table.insert(_activeFloaters, floatLbl)

	-- Pop in via UIScale with rarity-based start/peak
	local popScale = Instance.new("UIScale", floatLbl)
	local startScale = rarity == "Mythical" and 0.4 or rarity == "Legendary" and 0.5 or rarity == "Epic" and 0.6 or rarity == "Rare" and 0.7 or rarity == "Uncommon" and 0.75 or 0.8
	local peakScale = rarity == "Mythical" and 1.3 or rarity == "Legendary" and 1.2 or rarity == "Epic" and 1.15 or rarity == "Rare" and 1.05 or rarity == "Uncommon" and 1.05 or 1.02
	popScale.Scale = startScale
	TweenService:Create(popScale, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = peakScale}):Play()
	task.delay(0.28, function()
		if popScale and popScale.Parent then
			TweenService:Create(popScale, TweenInfo.new(0.12), {Scale = 1.0}):Play()
		end
	end)

	-- Rise and fade with rarity-based distance and duration
	local riseDist = rarity == "Mythical" and 60 or rarity == "Legendary" and 50 or rarity == "Epic" and 40 or rarity == "Rare" and 30 or rarity == "Uncommon" and 25 or 20
	local riseDur = rarity == "Mythical" and 2.2 or rarity == "Legendary" and 1.7 or rarity == "Epic" and 1.3 or rarity == "Rare" and 1.1 or rarity == "Uncommon" and 0.9 or 0.7
	task.delay(0.30, function()
		if floatLbl and floatLbl.Parent then
			local curPos = floatLbl.Position
			TweenService:Create(floatLbl, TweenInfo.new(riseDur - 0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				Position = UDim2.new(curPos.X.Scale, curPos.X.Offset, curPos.Y.Scale, curPos.Y.Offset - riseDist),
				TextTransparency = 1,
				TextStrokeTransparency = 1,
			}):Play()
		end
	end)

	-- Beli sub-label as child of floatLbl
	if beliAmount and beliAmount > 0 then
		local beliLbl = Instance.new("TextLabel")
		beliLbl.BackgroundTransparency = 1
		beliLbl.Text = "+" .. fmt(beliAmount) .. " Beli"
		beliLbl.TextSize = math.max(14, cfg.floaterSize - 6)
		beliLbl.TextColor3 = THEME.GOLD
		beliLbl.Font = FONT.HEADING
		beliLbl.TextStrokeColor3 = THEME.BG
		beliLbl.TextStrokeTransparency = 0.15
		beliLbl.AnchorPoint = Vector2.new(0.5, 0)
		beliLbl.Position = UDim2.new(0.5, 0, 1, 2)
		beliLbl.Size = UDim2.new(1, 0, 0, math.max(14, cfg.floaterSize - 6) + 8)
		beliLbl.ZIndex = 10
		beliLbl.Parent = floatLbl

		-- Independent fade with 0.1s stagger
		task.delay(0.40, function()
			if beliLbl and beliLbl.Parent then
				TweenService:Create(beliLbl, TweenInfo.new(riseDur - 0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
					TextTransparency = 1,
					TextStrokeTransparency = 1,
				}):Play()
			end
		end)
	end

	-- Self-cleanup
	task.delay(riseDur + 0.2, function()
		if floatLbl and floatLbl.Parent then floatLbl:Destroy() end
		-- Remove from tracking
		for i, v in ipairs(_activeFloaters) do
			if v == floatLbl then
				table.remove(_activeFloaters, i)
				break
			end
		end
	end)
end

-- Spawn a wave of particles from a center point
local function spawnParticleWave(parent, count, cfg, color, startDelay)
	if not (parent and parent:IsA("GuiObject") and parent.Parent) then return end
	for pi = 1, count do
		task.delay(startDelay + (pi - 1) * 0.02, function()
			if not (parent and parent.Parent) then return end
			local pSize = math.random(cfg.minSize, cfg.maxSize)
			local particle = Instance.new("Frame")
			particle.Size = UDim2.new(0, pSize, 0, pSize)
			particle.AnchorPoint = Vector2.new(0.5, 0.5)
			particle.Position = UDim2.fromScale(0.5, 0.5)
			-- Alternate white particles for variety
			local useWhite = math.random() < 0.25
			particle.BackgroundColor3 = useWhite and THEME.WHITE or color
			particle.BackgroundTransparency = 0.05
			particle.ZIndex = (parent.ZIndex or 1) + 3
			particle.Parent = parent
			Instance.new("UICorner", particle).CornerRadius = UDim.new(1, 0)
			local angle = (pi / count) * math.pi * 2 + math.random() * 0.5
			local dist = math.random(cfg.minDist, cfg.maxDist)
			local dur = cfg.dur or 0.45
			TweenService:Create(particle, TweenInfo.new(dur, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
				Position = UDim2.new(0.5, math.floor(math.cos(angle) * dist), 0.5, math.floor(math.sin(angle) * dist)),
				BackgroundTransparency = 1,
			}):Play()
			task.delay(dur + 0.05, function()
				if particle and particle.Parent then particle:Destroy() end
			end)
		end)
	end
end

-- Corner flash effect for Legendary+ celebrations
local function spawnCornerFlashes(parent, color, cornerSize, targetScale, dur)
	if not (parent and parent:IsA("GuiObject") and parent.Parent) then return end
	local corners = {
		{UDim2.new(0, 0, 0, 0), Vector2.new(0, 0)},
		{UDim2.new(1, 0, 0, 0), Vector2.new(1, 0)},
		{UDim2.new(0, 0, 1, 0), Vector2.new(0, 1)},
		{UDim2.new(1, 0, 1, 0), Vector2.new(1, 1)},
	}
	for _, corner in ipairs(corners) do
		local flash = Instance.new("Frame")
		flash.Size = UDim2.new(0, cornerSize, 0, cornerSize)
		flash.AnchorPoint = corner[2]
		flash.Position = corner[1]
		flash.BackgroundColor3 = color
		flash.BackgroundTransparency = 0.30
		flash.ZIndex = (parent.ZIndex or 1) + 5
		flash.Parent = parent
		Instance.new("UICorner", flash).CornerRadius = UDim.new(1, 0)
		local flashScale = Instance.new("UIScale", flash)
		flashScale.Scale = 0.1
		TweenService:Create(flashScale, TweenInfo.new(dur, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
			Scale = targetScale,
		}):Play()
		TweenService:Create(flash, TweenInfo.new(dur, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			BackgroundTransparency = 1,
		}):Play()
		task.delay(dur + 0.05, function()
			if flash and flash.Parent then flash:Destroy() end
		end)
	end
end

function LiveUpdaters.updateFishLive(State, _live)
	if not (_live.castBtn and _live.castBtn.Parent) then return end
	local fishCooldown = (State.Fishing and State.Fishing._Cooldown) or 5
	local lastCastTime = (State.Fishing and State.Fishing.LastCastTime) or 0

	-- Catch celebration: hold bar at 100% for rarity-dependent duration
	if _live._fishCatchShowUntil then
		if os.clock() < _live._fishCatchShowUntil then
			-- One-time catch celebration (rarity-tiered spectacle)
			if not _live._fishCatchCelebrated then
				_live._fishCatchCelebrated = true
				local _catchName = (State.Fishing and State.Fishing.LastCatch) or ""
				local _catchRarityName = FISH_RARITY[_catchName] or "Common"
				local _particleColor = THEME.RARITY[_catchRarityName] or THEME.TEAL
				local _catchBeli = (State.Fishing and State.Fishing.LastCatchBeli) or 0
				local cfg = CELEBRATION_CONFIG[_catchRarityName] or CELEBRATION_CONFIG.Common

				-- SFX (rarity-escalating)
				if cfg.sfx then SFX.play(cfg.sfx) end
				if cfg.sfx2 then
					task.delay(cfg.sfx2Delay or 0.3, function() SFX.play(cfg.sfx2) end)
				end

				-- Streak break detection: was >=5, now 0 (Old Boot during hot streak)
				local prevStreak = _live._fishPrevStreak or 0
				local curStreak = _live._fishStreak or 0
				if prevStreak >= 5 and curStreak == 0 then
					local sNum = _live.streakNumLbl
					if sNum and sNum.Parent then
						sNum.TextColor3 = THEME.RED
						task.delay(0.4, function()
							if sNum and sNum.Parent then
								TweenService:Create(sNum, TweenInfo.new(0.3), {TextColor3 = THEME.MUTED}):Play()
							end
						end)
					end
				end
				_live._fishPrevStreak = nil

			-- Card scale pop stays on castBtn; effects use heroCard for more room
				local castCard = _live.heroCard or _live.castBtn
				local scaleTarget = _live.castBtn
				if scaleTarget and scaleTarget:IsA("GuiObject") then
					local cardScale = Instance.new("UIScale", scaleTarget)
					cardScale.Scale = 1.0
					TweenService:Create(cardScale, TweenInfo.new(cfg.cardScaleDur, cfg.cardEasing, Enum.EasingDirection.Out), {
						Scale = cfg.cardScale,
					}):Play()
					task.delay(cfg.cardScaleDur + 0.03, function()
						if cardScale and cardScale.Parent then
							TweenService:Create(cardScale, TweenInfo.new(0.18), {Scale = 1.0}):Play()
							task.delay(0.22, function()
								if cardScale and cardScale.Parent then cardScale:Destroy() end
							end)
						end
					end)
				end

				-- Bar flash (white-first for Rare+, then rarity color)
				if _live.fishBarFill and _live.fishBarFill.Parent then
					local origBarColor = _live.fishBarFill.BackgroundColor3
					if cfg.barFlashWhiteFirst then
						_live.fishBarFill.BackgroundColor3 = THEME.WHITE
						task.delay(cfg.barFlashDur, function()
							if _live.fishBarFill and _live.fishBarFill.Parent then
								_live.fishBarFill.BackgroundColor3 = _particleColor
								if cfg.barFlashRarityHold then
									task.delay(cfg.barFlashRarityHold, function()
										if _live.fishBarFill and _live.fishBarFill.Parent then
											_live.fishBarFill.BackgroundColor3 = origBarColor
										end
									end)
								else
									task.delay(0.20, function()
										if _live.fishBarFill and _live.fishBarFill.Parent then
											_live.fishBarFill.BackgroundColor3 = origBarColor
										end
									end)
								end
							end
						end)
					else
						_live.fishBarFill.BackgroundColor3 = THEME.SOFT
						task.delay(cfg.barFlashDur, function()
							if _live.fishBarFill and _live.fishBarFill.Parent then
								_live.fishBarFill.BackgroundColor3 = origBarColor
							end
						end)
					end

					-- Epic: pulse bar track stroke alongside flash
					if _catchRarityName == "Epic" then
						local track = _live.fishBarFill.Parent
						if track then
							local trackStroke = track:FindFirstChildOfClass("UIStroke")
							if trackStroke then
								local origStrokeColor = trackStroke.Color
								trackStroke.Color = _particleColor:Lerp(THEME.WHITE, 0.40)
								TweenService:Create(trackStroke, TweenInfo.new(0.4, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
									Color = origStrokeColor,
								}):Play()
							end
						end
					end
				end

				-- Rarity announcement on status label
				if _live.fishStatusLbl and _live.fishStatusLbl.Parent then
					_live.fishStatusLbl.Text = _catchName .. "!"
					_live.fishStatusLbl.TextColor3 = _particleColor
				end

				-- Edge flash (Epic+)
				if cfg.edgeFlash and castCard then
					local edgeFlash = Instance.new("Frame")
					edgeFlash.Size = UDim2.fromScale(1, 1)
					edgeFlash.BackgroundColor3 = _particleColor
					edgeFlash.BackgroundTransparency = cfg.edgeFlashTransp or 0.70
					edgeFlash.ZIndex = castCard.ZIndex + 5
					edgeFlash.Parent = castCard
					Instance.new("UICorner", edgeFlash).CornerRadius = UDim.new(0, 8)
					TweenService:Create(edgeFlash, TweenInfo.new(cfg.edgeFlashDur or 0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						BackgroundTransparency = 1,
					}):Play()
					task.delay((cfg.edgeFlashDur or 0.6) + 0.05, function()
						if edgeFlash and edgeFlash.Parent then edgeFlash:Destroy() end
					end)
				end

				-- Corner flashes (Legendary+)
				if cfg.cornerFlash and castCard then
					spawnCornerFlashes(castCard, _particleColor, cfg.cornerSize or 40, cfg.cornerScale or 2.0, cfg.cornerDur or 0.4)
				end

				-- Shimmer sweep on hero card (Rare, Legendary, Mythical)
				if cfg.shimmerSweep and castCard then
					local shimmer = Instance.new("Frame")
					shimmer.Size = UDim2.fromScale(1, 1)
					shimmer.BackgroundTransparency = 1
					shimmer.ZIndex = castCard.ZIndex + 2
					shimmer.Parent = castCard
					Instance.new("UICorner", shimmer).CornerRadius = UDim.new(0, 8)
					local shimGrad = Instance.new("UIGradient", shimmer)
					shimGrad.Rotation = 45
					shimGrad.Transparency = NumberSequence.new({
						NumberSequenceKeypoint.new(0, 1),
						NumberSequenceKeypoint.new(0.42, 1),
						NumberSequenceKeypoint.new(0.50, 0.40),
						NumberSequenceKeypoint.new(0.58, 1),
						NumberSequenceKeypoint.new(1, 1),
					})
					shimGrad.Color = ColorSequence.new(_particleColor:Lerp(THEME.WHITE, 0.40))
					shimGrad.Offset = Vector2.new(-0.6, 0)
					TweenService:Create(shimGrad, TweenInfo.new(cfg.shimmerDur or 1.0, Enum.EasingStyle.Linear, Enum.EasingDirection.In), {
						Offset = Vector2.new(1.6, 0),
					}):Play()
					task.delay((cfg.shimmerDur or 1.0) + 0.1, function()
						if shimmer and shimmer.Parent then shimmer:Destroy() end
					end)
				end

				-- Particles (with wave support for Legendary+)
				local barTrack = _live.fishBarFill and _live.fishBarFill.Parent
				local pCfg = cfg.particles
				if pCfg.count > 0 and barTrack then
					if pCfg.waves and pCfg.waveSplit then
						local delay = 0
						for waveIdx, waveCount in ipairs(pCfg.waveSplit) do
							spawnParticleWave(barTrack, waveCount, pCfg, _particleColor, delay)
							delay = delay + (pCfg.waveDelay or 0.15)
						end
					else
						spawnParticleWave(barTrack, pCfg.count, pCfg, _particleColor, 0)
					end
				end

				-- Floating catch text (Rare+)
				if castCard then
					spawnCatchFloater(castCard, _catchName, _catchBeli, _catchRarityName, _particleColor)
				end

				-- Streak milestone celebration (fires alongside catch celebration)
				local streak = _live._fishStreak or 0
				local lastMilestone = _live._lastStreakMilestone or 0
				if streak >= 5 and streak % 5 == 0 and streak > lastMilestone then
					_live._lastStreakMilestone = streak
					task.delay(0.3, function()
						local sCard = _live.comboCard
						local sNum = _live.streakNumLbl
						if not (sCard and sCard.Parent and sNum and sNum.Parent) then return end
						if streak >= 15 then
							-- Fanfare + gold particles
							SFX.play("Fanfare")
							local sStroke = sCard:FindFirstChildOfClass("UIStroke")
							if sStroke then
								local origClr = sStroke.Color
								sStroke.Color = THEME.GOLD
								task.delay(0.3, function()
									if sStroke and sStroke.Parent then sStroke.Color = origClr end
									task.delay(0.15, function()
										if sStroke and sStroke.Parent then sStroke.Color = THEME.GOLD end
										task.delay(0.3, function()
											if sStroke and sStroke.Parent then sStroke.Color = origClr end
										end)
									end)
								end)
							end
							local numScale = Instance.new("UIScale", sNum)
							TweenService:Create(numScale, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1.6}):Play()
							task.delay(0.3, function()
								if numScale and numScale.Parent then
									TweenService:Create(numScale, TweenInfo.new(0.2), {Scale = 1.0}):Play()
									task.delay(0.25, function() if numScale and numScale.Parent then numScale:Destroy() end end)
								end
							end)
							spawnParticleWave(sCard, 8, {minSize = 5, maxSize = 12, minDist = 30, maxDist = 70, dur = 0.6}, THEME.GOLD, 0)
							spawnParticleWave(sCard, 6, {minSize = 5, maxSize = 12, minDist = 30, maxDist = 70, dur = 0.6}, THEME.AMBER, 0.05)
						elseif streak >= 10 then
							-- Gold flash + particles
							SFX.play("Coin")
							local origBg = sCard.BackgroundColor3
							TweenService:Create(sCard, TweenInfo.new(0.2), {BackgroundColor3 = tint(THEME.CARD, THEME.GOLD, 0.25)}):Play()
							task.delay(0.6, function()
								if sCard and sCard.Parent then
									TweenService:Create(sCard, TweenInfo.new(0.3), {BackgroundColor3 = origBg}):Play()
								end
							end)
							sNum.TextColor3 = THEME.GOLD
							local numScale = Instance.new("UIScale", sNum)
							TweenService:Create(numScale, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1.5}):Play()
							task.delay(0.3, function()
								if numScale and numScale.Parent then
									TweenService:Create(numScale, TweenInfo.new(0.2), {Scale = 1.0}):Play()
									task.delay(0.25, function() if numScale and numScale.Parent then numScale:Destroy() end end)
								end
							end)
							spawnParticleWave(sCard, 10, {minSize = 4, maxSize = 10, minDist = 25, maxDist = 55, dur = 0.5}, THEME.GOLD, 0)
						else
							-- Streak 5: accent flash
							local sStroke = sCard:FindFirstChildOfClass("UIStroke")
							if sStroke then
								local origClr = sStroke.Color
								sStroke.Color = THEME.TEAL:Lerp(THEME.WHITE, 0.30)
								task.delay(0.3, function()
									if sStroke and sStroke.Parent then sStroke.Color = origClr end
								end)
							end
							local numScale = Instance.new("UIScale", sNum)
							TweenService:Create(numScale, TweenInfo.new(0.2, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {Scale = 1.3}):Play()
							task.delay(0.25, function()
								if numScale and numScale.Parent then
									TweenService:Create(numScale, TweenInfo.new(0.15), {Scale = 1.0}):Play()
									task.delay(0.2, function() if numScale and numScale.Parent then numScale:Destroy() end end)
								end
							end)
							spawnParticleWave(sCard, 6, {minSize = 3, maxSize = 8, minDist = 20, maxDist = 40, dur = 0.4}, THEME.TEAL, 0)
						end

					end)
				end

				-- ── Advanced celebration animations ──
				if _Animations then
					-- Procedural shake for Epic+ catches
					local shakeAmps = {Epic = 4, Legendary = 8, Mythical = 14}
					local shakeDecays = {Epic = 6, Legendary = 5, Mythical = 4}
					local shakeAmp = shakeAmps[_catchRarityName]
					if shakeAmp and _live.heroCard and _live.heroCard.Parent then
						_Animations.proceduralShake(_live.heroCard, shakeAmp, shakeDecays[_catchRarityName], shakeAmp > 10 and 1.0 or 0.6)
					end
					-- Bezier coin trail for Legendary+ to stats card
					if (_catchRarityName == "Legendary" or _catchRarityName == "Mythical") and _live.heroCard and _live.totalCaughtVal then
						local screenGui = _live.heroCard:FindFirstAncestorOfClass("ScreenGui")
						if screenGui then
							local heroPos = _live.heroCard.AbsolutePosition + (_live.heroCard.AbsoluteSize / 2)
							local statPos = _live.totalCaughtVal.AbsolutePosition + (_live.totalCaughtVal.AbsoluteSize / 2)
							local bCount = _catchRarityName == "Mythical" and 8 or 5
							_Animations.bezierArc(screenGui, heroPos, statPos, 80, bCount, THEME.GOLD, 7, 0.06, 0.6)
						end
					end
					-- Last-catch ladder highlight
					local matchCard = _live._ladderCardMap and _live._ladderCardMap[_catchName]
					if matchCard and matchCard.Parent then
						local lStroke = matchCard:FindFirstChildOfClass("UIStroke")
						if lStroke then
							local origLColor, origLTransp = lStroke.Color, lStroke.Transparency
							lStroke.Color = _particleColor:Lerp(THEME.WHITE, 0.30)
							lStroke.Transparency = 0
							TweenService:Create(lStroke, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
								{Color = origLColor, Transparency = origLTransp}):Play()
						end
						local origLBg = matchCard.BackgroundTransparency
						matchCard.BackgroundTransparency = math.max(0, origLBg - 0.15)
						TweenService:Create(matchCard, TweenInfo.new(0.5), {BackgroundTransparency = origLBg}):Play()
					end
				end
			end
			-- Show 100% directly (no tween delay)
			if _live.fishBarFill and _live.fishBarFill.Parent then
				_live.fishBarFill.Size = UDim2.new(1, 0, 1, 0)
			end
			if _live._fishBarShimmer then _live._fishBarShimmer.BackgroundTransparency = 1 end
			_live.castBtn.Text = "Fish caught!"
			_live.castBtn.BackgroundColor3 = THEME.TEAL
			_live.castBtn.TextColor3 = THEME.BG
			_live.castBtn.AutoButtonColor = false

			-- Update combined card refs DURING celebration (before return)
			if _live.catchNameLbl and _live.catchNameLbl.Parent then
				local lastCatch = (State.Fishing and State.Fishing.LastCatch) or "None"
				local catchRar = FISH_RARITY[lastCatch] or "Common"
				local catchClr = THEME.RARITY[catchRar] or THEME.SUB
				_live.catchNameLbl.Text = lastCatch
				_live.catchNameLbl.TextColor3 = lastCatch ~= "None" and catchClr or THEME.MUTED
			end
			if _live.catchBeliLbl and _live.catchBeliLbl.Parent then
				local lastBeli = (State.Fishing and State.Fishing.LastCatchBeli) or 0
				local lastCatch = (State.Fishing and State.Fishing.LastCatch) or "None"
				if lastBeli > 0 then
					_live.catchBeliLbl.Text = "+" .. fmt(lastBeli) .. " " .. ICON.Beli .. " Beli"
					_live.catchBeliLbl.TextColor3 = THEME.AMBER
				else
					_live.catchBeliLbl.Text = lastCatch == "None" and "Cast to start!" or "No reward"
					_live.catchBeliLbl.TextColor3 = THEME.MUTED
				end
			end
			local celebStreak = _live._fishStreak or 0
			if _live.streakNumLbl and _live.streakNumLbl.Parent then
				_live.streakNumLbl.Text = celebStreak == 0 and "\xe2\x80\x94" or tostring(celebStreak)
				local sColor = celebStreak >= 20 and THEME.GOLD or celebStreak >= 10 and THEME.AMBER or celebStreak >= 5 and THEME.TEAL or celebStreak >= 1 and THEME.TEXT or THEME.MUTED
				_live.streakNumLbl.TextColor3 = sColor
			end
			if _live.streakBonusLbl and _live.streakBonusLbl.Parent then
				local sBonus = 1 + math.min(celebStreak * 0.05, 1.0)
				local sPct = math.floor((sBonus - 1) * 100)
				local sStr = celebStreak >= 20 and "2x BELI + 2x REROLLS"
					or (sPct > 0 and ("+" .. sPct .. "% Beli") or "No bonus yet")
				local sBonusColor = celebStreak >= 20 and THEME.GOLD or sPct > 0 and THEME.AMBER or THEME.MUTED
				_live.streakBonusLbl.Text = sStr
				_live.streakBonusLbl.TextColor3 = sBonusColor
			end
			if _live.bestStreakVal and _live.bestStreakVal.Parent then
				local best = _live._fishBestStreak or 0
				_live.bestStreakVal.Text = tostring(best)
				_live.bestStreakVal.TextColor3 = best >= 10 and THEME.GOLD or best >= 5 and THEME.TEAL or THEME.SOFT
			end
			if _live.totalCaughtVal and _live.totalCaughtVal.Parent then
				_live.totalCaughtVal.Text = fmt(State.FishCaught or 0)
			end
			return
		else
			-- Celebration ended: snap bar to 0% and start fresh
			_live._fishCatchShowUntil = nil
			_live._fishCatchCelebrated = nil
			_live._fishFlavorPhase = nil
			if _live.fishBarFill and _live.fishBarFill.Parent then
				_live.fishBarFill.Size = UDim2.new(0, 0, 1, 0)
			end
		end
	end

	-- Reference-point computation: _fishCastClock = os.clock() when current cooldown started
	local fishReady, fishCoolPct, fishWait
	if not _live._fishCastClock or lastCastTime == 0 then
		local serverElapsed = math.max(0, os.time() - lastCastTime)
		fishReady = lastCastTime == 0 or serverElapsed >= fishCooldown
		fishCoolPct = fishReady and 1 or math.min(1, serverElapsed / math.max(1, fishCooldown))
		fishWait = fishReady and 0 or math.max(0, fishCooldown - serverElapsed)
	else
		local elapsed = os.clock() - _live._fishCastClock
		fishReady = elapsed >= fishCooldown
		fishCoolPct = fishReady and 1 or math.min(1, elapsed / math.max(1, fishCooldown))
		fishWait = fishReady and 0 or math.max(0, fishCooldown - elapsed)
	end
	local fishWaitCeil = math.max(0, math.ceil(fishWait or 0))

	-- 3-act cooldown anticipation: flavor text rotates at phase boundaries
	local flavorPhase = fishCoolPct < 0.50 and 1 or fishCoolPct < 0.80 and 2 or 3
	local _fishPhaseChanged = false
	if not fishReady and (_live._fishFlavorPhase or 0) ~= flavorPhase then
		_fishPhaseChanged = true
		_live._fishFlavorPhase = flavorPhase
		local pool = flavorPhase == 1 and FISH_FLAVOR_1 or flavorPhase == 2 and FISH_FLAVOR_2 or FISH_FLAVOR_3
		_live._fishFlavorIdx = math.random(1, #pool)
		_live._fishFlavorPool = pool
	end
	-- Pick a flavor when cooldown first starts
	if not fishReady and _live._fishWasReady then
		_live._fishFlavorPhase = 1
		_live._fishFlavorIdx = math.random(1, #FISH_FLAVOR_1)
		_live._fishFlavorPool = FISH_FLAVOR_1
	end

	local currentPool = _live._fishFlavorPool or FISH_FLAVOR_1
	-- Button stays identical during cooldown — progress bar + status label communicate state
	_live.castBtn.Text             = ICON.Fishing .. "  CAST LINE"
	_live.castBtn.BackgroundColor3 = THEME.TEAL
	_live.castBtn.TextColor3       = THEME.BG
	_live.castBtn.AutoButtonColor  = fishReady
	LiveUpdaters.tweenBarFill(_live.fishBarFill, fishCoolPct)

	-- 4-phase cooldown anticipation: bar transparency pulse intensifies as fill approaches 100%
	if not fishReady and _live.fishBarFill and _live.fishBarFill.Parent then
		if _live._fishBarShimmer then _live._fishBarShimmer.BackgroundTransparency = 0.70 end
		local t = os.clock()
		if fishCoolPct < 0.50 then
			local pulse = math.abs(math.sin(t * (math.pi / 1.5))) * 0.20
			_live.fishBarFill.BackgroundTransparency = pulse
		elseif fishCoolPct < 0.80 then
			local pulse = math.abs(math.sin(t * (math.pi / 1.2))) * 0.15
			_live.fishBarFill.BackgroundTransparency = pulse
		elseif fishCoolPct < 0.95 then
			local pulse = math.abs(math.sin(t * (math.pi / 0.8))) * 0.10
			_live.fishBarFill.BackgroundTransparency = pulse
		else
			_live.fishBarFill.BackgroundTransparency = 0
			_live.fishBarFill.BackgroundColor3 = THEME.TEAL:Lerp(THEME.WHITE, 0.20)
		end
	elseif _live.fishBarFill and _live.fishBarFill.Parent then
		_live.fishBarFill.BackgroundTransparency = 0
		if _live._fishBarShimmer then _live._fishBarShimmer.BackgroundTransparency = 1 end
	end

	-- Bar completion flash: ACCENT -> WHITE -> ACCENT when cooldown finishes
	if fishReady and not _live._fishWasReady and not _live._fishBarFlashed then
		_live._fishBarFlashed = true
		if _live.fishBarFill and _live.fishBarFill.Parent then
			local origColor = THEME.TEAL
			_live.fishBarFill.BackgroundColor3 = THEME.WHITE
			TweenService:Create(_live.fishBarFill, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				BackgroundColor3 = origColor,
			}):Play()
		end
		-- Ready-state bar glow
		if not _live._fishBarReadyGlow then
			local track = _live.fishBarFill and _live.fishBarFill.Parent
			local trackStroke = track and track:FindFirstChildOfClass("UIStroke")
			if trackStroke then
				_live._fishBarReadyGlow = TweenService:Create(trackStroke,
					TweenInfo.new(1.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
					{Transparency = 0.15})
				_live._fishBarReadyGlow:Play()
			end
		end
	end
	if not fishReady then
		_live._fishBarFlashed = nil
		if _live._fishBarReadyGlow then
			_live._fishBarReadyGlow:Cancel()
			_live._fishBarReadyGlow = nil
		end
	end

	-- Button ready pop: 1.0 -> 1.08 -> 1.0 when cooldown completes
	if fishReady and not _live._fishWasReady and not _live._fishBtnPopped then
		_live._fishBtnPopped = true
		if _live.castBtn and _live.castBtn.Parent then
			local popScale = Instance.new("UIScale", _live.castBtn)
			popScale.Scale = 1.0
			TweenService:Create(popScale, TweenInfo.new(0.15, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
				Scale = 1.08,
			}):Play()
			task.delay(0.18, function()
				if popScale and popScale.Parent then
					TweenService:Create(popScale, TweenInfo.new(0.15), {Scale = 1.0}):Play()
					task.delay(0.18, function()
						if popScale and popScale.Parent then popScale:Destroy() end
					end)
				end
			end)
		end
	end
	if not fishReady then
		_live._fishBtnPopped = nil
	end

	_live._fishWasReady = fishReady

	-- Update status label: flavor text during cooldown, ready message otherwise
	if _live.fishStatusLbl and _live.fishStatusLbl.Parent then
		if fishReady then
			_live.fishStatusLbl.Text = "Ready to cast!"
			_live.fishStatusLbl.TextColor3 = THEME.TEAL
		else
			local flavorStr = (currentPool[_live._fishFlavorIdx or 1] or "Reeling in...") .. " " .. fishWaitCeil .. "s"
			_live.fishStatusLbl.Text = flavorStr
			_live.fishStatusLbl.TextColor3 = THEME.SOFT
		end
	end

	-- Update combined card _live refs (catch name, beli, streak, bonus) without page rebuild
	if _live.catchNameLbl and _live.catchNameLbl.Parent then
		local lastCatch = (State.Fishing and State.Fishing.LastCatch) or "None"
		local catchRar = FISH_RARITY[lastCatch] or "Common"
		local catchClr = THEME.RARITY[catchRar] or THEME.SUB
		_live.catchNameLbl.Text = lastCatch
		_live.catchNameLbl.TextColor3 = lastCatch ~= "None" and catchClr or THEME.MUTED
	end
	if _live.catchBeliLbl and _live.catchBeliLbl.Parent then
		local lastBeli = (State.Fishing and State.Fishing.LastCatchBeli) or 0
		local lastCatch = (State.Fishing and State.Fishing.LastCatch) or "None"
		if lastBeli > 0 then
			_live.catchBeliLbl.Text = "+" .. fmt(lastBeli) .. " " .. ICON.Beli .. " Beli"
			_live.catchBeliLbl.TextColor3 = THEME.AMBER
		else
			_live.catchBeliLbl.Text = lastCatch == "None" and "Cast to start!" or "No reward"
			_live.catchBeliLbl.TextColor3 = THEME.MUTED
		end
	end
	local curStreak = _live._fishStreak or 0
	if _live.streakNumLbl and _live.streakNumLbl.Parent then
		_live.streakNumLbl.Text = curStreak == 0 and "\xe2\x80\x94" or tostring(curStreak)
		local sColor = curStreak >= 20 and THEME.GOLD or curStreak >= 10 and THEME.AMBER or curStreak >= 5 and THEME.TEAL or curStreak >= 1 and THEME.TEXT or THEME.MUTED
		_live.streakNumLbl.TextColor3 = sColor
	end
	if _live.streakBonusLbl and _live.streakBonusLbl.Parent then
		local sBonus = 1 + math.min(curStreak * 0.05, 1.0)
		local sPct = math.floor((sBonus - 1) * 100)
		local sStr = curStreak >= 20 and "2x BELI + 2x REROLLS"
			or (sPct > 0 and ("+" .. sPct .. "% Beli") or "No bonus yet")
		local sBonusColor = curStreak >= 20 and THEME.GOLD or sPct > 0 and THEME.AMBER or THEME.MUTED
		_live.streakBonusLbl.Text = sStr
		_live.streakBonusLbl.TextColor3 = sBonusColor
	end
	if _live.totalCaughtVal and _live.totalCaughtVal.Parent then
		_live.totalCaughtVal.Text = fmt(State.FishCaught or 0)
	end
	-- Auto-fish toggle sync
	if _live.autoFishBtn and _live.autoFishBtn.Parent then
		local serverEnabled = (State.Fishing and State.Fishing.AutoFishEnabled ~= false)
		_live.autoFishEnabled = serverEnabled
		_live.autoFishBtn.Text = serverEnabled and "ON" or "OFF"
		_live.autoFishBtn.BackgroundColor3 = serverEnabled and THEME.TEAL or tint(THEME.PANEL, THEME.TEAL, 0.30)
		_live.autoFishBtn.TextColor3 = serverEnabled and THEME.BG or THEME.SOFT
	end
	if _live.autoFishStatusLbl and _live.autoFishStatusLbl.Parent then
		local serverEnabled = (State.Fishing and State.Fishing.AutoFishEnabled ~= false)
		local autoStatus = serverEnabled and "Active" or "Paused"
		local autoColor = serverEnabled and THEME.GREEN or THEME.AMBER
		_live.autoFishStatusLbl.Text = autoStatus
		_live.autoFishStatusLbl.TextColor3 = autoColor
	end
	-- Best streak live update
	if _live.bestStreakVal and _live.bestStreakVal.Parent then
		local best = _live._fishBestStreak or 0
		_live.bestStreakVal.Text = tostring(best)
		_live.bestStreakVal.TextColor3 = best >= 10 and THEME.GOLD or best >= 5 and THEME.TEAL or THEME.SOFT
	end
end

-- ── Train page text label updates (called every 0.5s instead of full page rebuild) ──
function LiveUpdaters.updateTrainLabels(State, _live)
	-- Update the ETA label text
	if _live.trainEtaLbl and _live.trainEtaLbl.Parent then
		local xpType = _live.trainXPBarType or "Physical"
		if xpType == "Physical" then
			local xpPerSec = State.Training.XPPerSecond or 0
			local xpLeft = math.max(0, (State.Training.PhysicalXPToNext or 100) - (State.Training.PhysicalXP or 0))
			_live.trainEtaLbl.Text = (xpPerSec > 0) and (Utils.fmtEta(xpLeft / xpPerSec) .. " to next level") or "Paused -- start a training route"
		else
			local hakiXP       = (State.Haki and State.Haki[xpType .. "XP"]) or 0
			local hakiXPToNext = (State.Haki and State.Haki[xpType .. "XPToNext"]) or 20000
			local hakiMult     = (State.Training and State.Training._HakiXPMult) or 1
			local hakiXPRate   = 1000 * hakiMult
			local hakiLeft     = math.max(0, hakiXPToNext - hakiXP)
			_live.trainEtaLbl.Text = hakiXPRate > 0 and (Utils.fmtEta(hakiLeft / hakiXPRate) .. " to next level") or "Paused"
		end
	end
	-- Update the XP numbers label text
	if _live.trainXPLabel and _live.trainXPLabel.Parent then
		local xpType = _live.trainXPBarType or "Physical"
		if xpType == "Physical" then
			_live.trainXPLabel.Text = fmt(math.floor(State.Training.PhysicalXP or 0)) .. " / " .. fmt(math.floor(State.Training.PhysicalXPToNext or 0)) .. " XP"
		else
			local hakiXP       = (State.Haki and State.Haki[xpType .. "XP"]) or 0
			local hakiXPToNext = (State.Haki and State.Haki[xpType .. "XPToNext"]) or 20000
			_live.trainXPLabel.Text = fmt(math.floor(hakiXP)) .. " / " .. fmt(math.floor(hakiXPToNext)) .. " XP"
		end
	end
end

-- ── Crew page mission timer updates (called every 0.5s instead of full page rebuild) ──
function LiveUpdaters.updateCrewTimers(State, _live)
	if not _live.crewMissionTimers then return end
	for _, entry in ipairs(_live.crewMissionTimers) do
		if not (entry.timeLbl and entry.timeLbl.Parent) then continue end
		local duration = (entry.endTime or 0) - (entry.startTime or 0)
		if duration <= 0 then duration = 3600 end
		local elapsed = os.time() - (entry.startTime or 0)
		local pct = math.clamp(elapsed / duration, 0, 1)
		local done = pct >= 1
		local remaining = math.max(0, duration - elapsed)
		entry.timeLbl.Text = done and "DONE!" or (math.floor(remaining / 60) .. "m " .. (remaining % 60) .. "s")
		entry.timeLbl.TextColor3 = done and THEME.GOLD or THEME.SOFT
		if entry.barFill and entry.barFill.Parent then
			LiveUpdaters.tweenBarFill(entry.barFill, pct)
			entry.barFill.BackgroundColor3 = done and THEME.GOLD or THEME.TEAL
		end
	end
end

-- ── Daily page countdown timer updates (called every 0.5s instead of full page rebuild) ──
function LiveUpdaters.updateDailyTimers(State, _live)
	local daily = State.Daily or {}
	local now = os.time()
	local secSinceLastClaim = now - (daily.StreakClaimedTime or 0)
	local canClaim = secSinceLastClaim >= 82800
	-- Update streak countdown timer
	if _live.dailyStreakTimer and _live.dailyStreakTimer.Parent then
		local timeUntilClaim = math.max(0, 82800 - secSinceLastClaim)
		local h = math.floor(timeUntilClaim / 3600)
		local m = math.floor((timeUntilClaim % 3600) / 60)
		_live.dailyStreakTimer.Text = canClaim and "Ready to claim!" or ("Next in " .. h .. "h " .. m .. "m")
		_live.dailyStreakTimer.TextColor3 = canClaim and THEME.GREEN or THEME.SOFT
	end
	-- Update playtime reset timer
	if _live.dailyResetLbl and _live.dailyResetLbl.Parent then
		local _dayKey = math.floor(now / 86400)
		local _secToReset = ((_dayKey + 1) * 86400) - now
		local _rH = math.floor(_secToReset / 3600)
		local _rM = math.floor((_secToReset % 3600) / 60)
		_live.dailyResetLbl.Text = string.format("Resets in %dh %02dm", _rH, _rM)
	end
end

return LiveUpdaters