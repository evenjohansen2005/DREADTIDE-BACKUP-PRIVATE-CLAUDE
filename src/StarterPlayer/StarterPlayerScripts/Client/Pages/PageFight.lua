-- PageFight.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Fight page extracted from UIBuilder.lua lines 1761-2909.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))
local GameHelpers = require(script.Parent.Parent:WaitForChild("GameHelpers"))
local LiveUpdaters = require(script.Parent.Parent:WaitForChild("LiveUpdaters"))
local Animations = require(script.Parent.Parent:WaitForChild("Animations"))
local SFX = require(script.Parent.Parent:WaitForChild("SFX"))
local Tutorial = require(script.Parent.Parent:WaitForChild("Tutorial"))
local SeaChart = require(script.Parent.Parent:WaitForChild("SeaChart"))
local CombatView = require(script.Parent.Parent:WaitForChild("CombatView"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint
local vividTint = Theme.vividTint
local fmt = Utils.fmt
local fmtTime = Utils.fmtTime
local create = Utils.create
local clearChildren = Utils.clearChildren
local freezeCanvas = Utils.freezeCanvas
local unfreezeCanvas = Utils.unfreezeCanvas
local makeFrame = UIComponents.makeFrame
local makeCard = UIComponents.makeCard
local makeLabel = UIComponents.makeLabel
local makeButton = UIComponents.makeButton
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local makeProgressBar = UIComponents.makeProgressBar
local makeHeroCard = UIComponents.makeHeroCard
local makePrimaryButton = UIComponents.makePrimaryButton
local makeIconCircle = UIComponents.makeIconCircle
local ICON = Theme.ICON
local SPACING = Theme.SPACING
local PAGE_ACCENT = Theme.PAGE_ACCENT
local FIGHT_ACCENT = PAGE_ACCENT.Fight

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local PageFight = {}
local seenBossIntros = {}
local _lastFightSig = ""

-- ── ATTACK VISUAL PROFILES (driven by skill Tag) ──
local ATTACK_PROFILES = {
	BASIC = {
		lungeDistance = 14,
		lungeDuration = 0.18,
		shakeAmplitude = 4,
		shakeDecay = 8,
		shakeDuration = 0.25,
		floaterBaseSize = 28,
		screenShake = false,
		screenShakeAmp = 0,
		particles = false,
		particleCount = 0,
		screenFlash = false,
		freezeFrame = false,
		selfGlow = false,
	},
	PRESSURE = {
		lungeDistance = 18,
		lungeDuration = 0.20,
		shakeAmplitude = 6,
		shakeDecay = 7,
		shakeDuration = 0.30,
		floaterBaseSize = 36,
		screenShake = false,
		screenShakeAmp = 0,
		particles = false,
		particleCount = 0,
		screenFlash = false,
		freezeFrame = false,
		selfGlow = false,
	},
	UTILITY = {
		lungeDistance = 0,
		lungeDuration = 0,
		shakeAmplitude = 0,
		shakeDecay = 0,
		shakeDuration = 0,
		floaterBaseSize = 0,
		screenShake = false,
		screenShakeAmp = 0,
		particles = false,
		particleCount = 0,
		screenFlash = false,
		freezeFrame = false,
		selfGlow = true,
		selfGlowColor = THEME.BLUE,
		selfGlowDuration = 0.35,
	},
	BURST = {
		lungeDistance = 22,
		lungeDuration = 0.22,
		shakeAmplitude = 9,
		shakeDecay = 5,
		shakeDuration = 0.40,
		floaterBaseSize = 44,
		screenShake = true,
		screenShakeAmp = 5,
		particles = true,
		particleCount = 8,
		screenFlash = false,
		freezeFrame = false,
		selfGlow = false,
	},
	FINISHER = {
		lungeDistance = 28,
		lungeDuration = 0.25,
		shakeAmplitude = 12,
		shakeDecay = 4,
		shakeDuration = 0.50,
		floaterBaseSize = 52,
		screenShake = true,
		screenShakeAmp = 8,
		particles = true,
		particleCount = 14,
		screenFlash = true,
		screenFlashColor = THEME.GOLD,
		screenFlashTransp = 0.70,
		freezeFrame = true,
		selfGlow = false,
	},
}

-- ── SKILL TAG → TYPE BAR COLORS ──
local TAG_COLORS = {
	BASIC = THEME.SOFT,
	PRESSURE = THEME.AMBER,
	UTILITY = THEME.TEAL,
	BURST = THEME.RED,
	FINISHER = THEME.GOLD,
}

-- ── CONDITION BONUS KEY → DEBUFF/BUFF TYPE MAP ──
local CONDITION_MAP = {
	targetSlowed = {source = "enemy", type = "Slow"},
	targetExposed = {source = "enemy", type = "Exposed"},
	targetWeakened = {source = "enemy", type = "Weakened"},
	targetBroken = {source = "enemy", type = "Break"},
	targetBleeding = {source = "enemy", type = "Bleed"},
	targetBurning = {source = "enemy", type = "Burn"},
	targetBarriered = {source = "enemy", type = "Barrier"},
	selfGuarded = {source = "self", type = "Guarded"},
	selfBarriered = {source = "self", type = "Barrier"},
	selfFocused = {source = "self", type = "Focused"},
	selfTempo = {source = "self", type = "Tempo"},
	selfDodgeUp = {source = "self", type = "DodgeUp"},
}

-- ══════════════════════════════════════════════════════════════════════════
-- ROUND TIMELINE ORCHESTRATOR
-- Sequences all combat animations into 4 phases:
--   Phase 1: Player Attack (T=0.00 → T=0.40)
--   Phase 2: Beat / Pause (T=0.40 → T=0.65)
--   Phase 3: Enemy Attack (T=0.65 → T=1.05)
--   Phase 4: Resolution (T=1.05 → T=1.30)
-- All times are * animMult (0.6x for dungeons)
-- ══════════════════════════════════════════════════════════════════════════
local function playRoundTimeline(rd)
	-- Guard: only fire once per round number
	if rd.live._timelineRound == rd.round then return end
	rd.live._timelineRound = rd.round

	local am = rd.animMult
	local tag = rd.live._lastUsedSkillTag or "BASIC"
	local profile = ATTACK_PROFILES[tag] or ATTACK_PROFILES.BASIC
	local hasEnemyPhase = rd.hasPlayerDmg or rd.hasDodge or rd.hasEnemySkill
	local sourceType = rd.live._lastUsedSkillSourceType or "Basic"
	local sourceName = rd.live._lastUsedSkillSourceName or ""

	-- Lock combat input for full timeline
	if rd.setCombatAnimating then rd.setCombatAnimating(true) end

	-- Turn indicator: player attack
	Animations.turnIndicator(rd.combatOverlay, "YOUR ATTACK", FIGHT_ACCENT, 0.42, 0.5 * am)

	-- ═══ PHASE 1: PLAYER ATTACK (T=0.00) ═══

	-- Player card lunge toward enemy
	if rd.playerDmg > 0 and profile.lungeDistance > 0 and rd.pCard and rd.pCard.Parent then
		Animations.attackLunge(rd.pCard, "left", profile.lungeDistance, profile.lungeDuration * am)
	end

	-- ── WEAPON-TYPE VFX (on hit, T=0.10) ──
	if rd.playerDmg > 0 and rd.eCard and rd.eCard.Parent then
		task.delay(0.10 * am, function()
			if not (rd.eCard and rd.eCard.Parent) then return end
			-- Map source name to VFX style
			local _isBlade = sourceName:find("Blade") or sourceName:find("Sword") or sourceName:find("Cut")
				or sourceName:find("Slash") or sourceName:find("Triple") or sourceName:find("Santoryu")
			local _isKick = sourceName:find("Kick") or sourceName:find("Firekick") or sourceName:find("Leg")
			local _isFruit = sourceType == "Fruit"
			local _isHaki = sourceType == "Haki"
			if _isBlade then
				-- Slash arcs across enemy card
				local slashCount = tag == "FINISHER" and 4 or (tag == "BURST" and 3 or 2)
				Animations.slashArc(rd.eCard, THEME.WHITE:Lerp(FIGHT_ACCENT, 0.30), slashCount)
			elseif _isKick then
				-- Speed lines across enemy card
				Animations.speedLines(rd.eCard, THEME.AMBER:Lerp(THEME.WHITE, 0.20))
			elseif _isFruit then
				-- Elemental glow based on fruit name
				local _elem = "Fire"
				if sourceName:find("Ice") or sourceName:find("Snow") or sourceName:find("Frost") then _elem = "Ice"
				elseif sourceName:find("Light") or sourceName:find("Thunder") or sourceName:find("Electro") then _elem = "Lightning"
				elseif sourceName:find("Dark") or sourceName:find("Shadow") then _elem = "Darkness"
				end
				local elemColors = {Fire=THEME.RED, Ice=THEME.CYAN, Lightning=THEME.GOLD, Darkness=THEME.PURPLE}
				Animations.elementalGlow(rd.eCard, elemColors[_elem] or THEME.PURPLE, _elem)
			elseif _isHaki then
				-- Haki: dark purple impact + ring
				Animations.fistImpact(rd.eCard, THEME.PURPLE:Lerp(THEME.RED, 0.30))
			else
				-- Default fist/brawler: impact rings
				Animations.fistImpact(rd.eCard, FIGHT_ACCENT:Lerp(THEME.AMBER, 0.30))
			end
		end)
	end

	-- ── COMBO COUNTER (tracks consecutive player-damage rounds) ──
	if rd.playerDmg > 0 then
		rd.live._comboCount = (rd.live._comboCount or 0) + 1
		if rd.live._comboCount >= 2 and rd.combatOverlay then
			task.delay(0.18 * am, function()
				Animations.showComboCounter(rd.combatOverlay, rd.live._comboCount, FIGHT_ACCENT)
			end)
		end
	else
		rd.live._comboCount = 0
	end

	-- UTILITY self-glow (buff/heal skills — no lunge, glow on self)
	if profile.selfGlow and rd.pCard and rd.pCard.Parent then
		Animations.glowPulse(rd.pCard, profile.selfGlowColor or THEME.BLUE, profile.selfGlowDuration or 0.35)
	end

	-- Enemy damage floater (player's damage to enemy)
	if rd.playerDmg > 0 and rd.eCurHP > 0 then
		local _isCrit = rd.playerIsCrit
		local dmgPct = rd.playerDmgPct
		-- Scale floater size by profile + damage %
		local _eflBaseSize
		if _isCrit then
			_eflBaseSize = math.clamp(math.floor(60 + dmgPct * 60), 64, 90)
		else
			_eflBaseSize = math.max(profile.floaterBaseSize, dmgPct > 0.25 and 52 or (dmgPct > 0.10 and 44 or 28))
		end
		local _eflStroke = _isCrit and 0.03 or (dmgPct > 0.25 and 0.05 or (dmgPct > 0.10 and 0.08 or 0.10))

		local _efl = Instance.new("TextLabel")
		_efl.Text = (_isCrit and "CRIT  " or "") .. "-" .. fmt(rd.playerDmg) .. (_isCrit and "!" or "")
		_efl.TextSize = _eflBaseSize
		_efl.Font = FONT.DISPLAY
		_efl.TextColor3 = _isCrit and THEME.GOLD or THEME.RED
		_efl.TextStrokeColor3 = THEME.BG
		_efl.TextStrokeTransparency = _eflStroke
		_efl.BackgroundTransparency = 1
		local _efXScale = 0.15 + math.random() * 0.25
		local _efYScale = 0.12 + math.random() * 0.22
		_efl.Position = UDim2.new(_efXScale, 0, _efYScale, 0)
		_efl.Size = UDim2.new(0, 220, 0, _eflBaseSize + 10)
		_efl.ZIndex = 60
		_efl.Rotation = math.random(-10, 10)
		_efl.TextXAlignment = Enum.TextXAlignment.Center
		_efl.Parent = rd.combatOverlay or rd.eCard

		-- Pop-in scale
		TweenService:Create(_efl, TweenInfo.new(0.15 * am, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{TextSize = math.floor(_eflBaseSize * 1.3)}):Play()
		task.delay(0.15 * am, function()
			if _efl and _efl.Parent then
				local _curPos = _efl.Position
				TweenService:Create(_efl, TweenInfo.new(0.8 * am, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{Position = UDim2.new(_curPos.X.Scale, _curPos.X.Offset, _curPos.Y.Scale - 0.06, _curPos.Y.Offset), TextTransparency = 1, TextStrokeTransparency = 1}):Play()
			end
		end)
		task.delay(1.0 * am, function() if _efl and _efl.Parent then _efl:Destroy() end end)

		if _isCrit then SFX.play("Critical") else SFX.play("Damage") end

		-- Crit effects (stacked with profile)
		if _isCrit then
			local critCount = (profile.particleCount or 0) + (dmgPct > 0.25 and 22 or 14)
			Animations.burstParticles(rd.eCard, {Count = critCount, Color = THEME.GOLD, ColorAlt = THEME.AMBER, MinSize = 5, MaxSize = 16, MinDist = 35, MaxDist = 120, Duration = 0.8})
			task.delay(0.08, function()
				if rd.eCard and rd.eCard.Parent then
					Animations.burstParticles(rd.eCard, {Count = math.floor(critCount * 0.5), Color = THEME.WHITE:Lerp(THEME.GOLD, 0.30), MinSize = 3, MaxSize = 8, MinDist = 15, MaxDist = 60, Duration = 0.5})
				end
			end)
			-- Gold full-screen crit flash
			if rd.combatOverlay then
				local _critFlash = Instance.new("Frame")
				_critFlash.Size = UDim2.fromScale(1, 1)
				_critFlash.BackgroundColor3 = THEME.GOLD
				_critFlash.BackgroundTransparency = 0.75
				_critFlash.ZIndex = 49
				_critFlash.BorderSizePixel = 0
				_critFlash.Parent = rd.combatOverlay
				TweenService:Create(_critFlash, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundTransparency = 1}):Play()
				task.delay(0.40, function() if _critFlash and _critFlash.Parent then _critFlash:Destroy() end end)
			end
			-- Crit spring bounce on floater
			if _efl and _efl.Parent then
				Animations.springBounce(_efl, 0.30, 220, 12)
			end
			-- Crit freeze-frame on enemy card
			if rd.eCard and rd.eCard.Parent then
				local _origBGCrit = rd.eCard.BackgroundTransparency
				rd.eCard.BackgroundTransparency = math.max(0, _origBGCrit - 0.50)
				local _critWhite = Instance.new("Frame")
				_critWhite.BackgroundColor3 = THEME.WHITE
				_critWhite.BackgroundTransparency = 0.55
				_critWhite.Size = UDim2.fromScale(1, 1)
				_critWhite.ZIndex = rd.eCard.ZIndex + 12
				_critWhite.BorderSizePixel = 0
				_critWhite.Parent = rd.eCard
				addCorner(_critWhite, 8)
				TweenService:Create(_critWhite, TweenInfo.new(0.20, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{BackgroundTransparency = 1}):Play()
				task.delay(0.25, function() if _critWhite and _critWhite.Parent then _critWhite:Destroy() end end)
				task.delay(0.10, function()
					if rd.eCard and rd.eCard.Parent then
						TweenService:Create(rd.eCard, TweenInfo.new(0.12), {BackgroundTransparency = _origBGCrit}):Play()
					end
				end)
			end
			-- Root shake for crits (stronger)
			if rd.shakeRoot then
				Animations.proceduralShake(rd.shakeRoot, 10 + (profile.screenShakeAmp or 0), 5, 0.45)
			end
		end

		-- Profile-driven burst particles (non-crit)
		if not _isCrit and profile.particles and (profile.particleCount or 0) > 0 then
			Animations.burstParticles(rd.eCard, {Count = profile.particleCount, Color = FIGHT_ACCENT, ColorAlt = THEME.AMBER, MinSize = 4, MaxSize = 12, MinDist = 25, MaxDist = 75, Duration = 0.5})
		elseif not _isCrit then
			-- Existing heavy-hit bursts for non-profile hits
			if dmgPct > 0.30 then
				Animations.burstParticles(rd.eCard, {Count = 8, Color = FIGHT_ACCENT, ColorAlt = THEME.AMBER, MinSize = 4, MaxSize = 12, MinDist = 25, MaxDist = 75, Duration = 0.5})
			elseif dmgPct > 0.20 then
				Animations.burstParticles(rd.eCard, {Count = 6, Color = FIGHT_ACCENT, MinSize = 3, MaxSize = 10, MinDist = 20, MaxDist = 60, Duration = 0.4})
			end
		end

		-- FINISHER freeze frame (white flash overlay before main impact)
		if profile.freezeFrame and rd.eCard and rd.eCard.Parent and not _isCrit then
			local _fzFlash = Instance.new("Frame")
			_fzFlash.BackgroundColor3 = THEME.WHITE
			_fzFlash.BackgroundTransparency = 0.50
			_fzFlash.Size = UDim2.fromScale(1, 1)
			_fzFlash.ZIndex = rd.eCard.ZIndex + 12
			_fzFlash.BorderSizePixel = 0
			_fzFlash.Parent = rd.eCard
			addCorner(_fzFlash, 8)
			TweenService:Create(_fzFlash, TweenInfo.new(0.15), {BackgroundTransparency = 1}):Play()
			task.delay(0.18, function() if _fzFlash and _fzFlash.Parent then _fzFlash:Destroy() end end)
		end

		-- FINISHER / profile screen flash
		if profile.screenFlash and rd.combatOverlay and not _isCrit then
			local _sfColor = profile.screenFlashColor or THEME.GOLD
			local _sfTransp = profile.screenFlashTransp or 0.70
			local _sf = Instance.new("Frame")
			_sf.Size = UDim2.fromScale(1, 1)
			_sf.BackgroundColor3 = _sfColor
			_sf.BackgroundTransparency = _sfTransp
			_sf.ZIndex = 49
			_sf.BorderSizePixel = 0
			_sf.Parent = rd.combatOverlay
			TweenService:Create(_sf, TweenInfo.new(0.30, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{BackgroundTransparency = 1}):Play()
			task.delay(0.35, function() if _sf and _sf.Parent then _sf:Destroy() end end)
		end

		-- Hit flash + impact ring on enemy card
		Animations.impactFlash(rd.eCard, THEME.WHITE, 0.75, FIGHT_ACCENT, 0.35)

		-- Enemy card shake (profile-driven amplitude)
		if rd.eCard and rd.eCard.Parent then
			local shakeAmp = profile.shakeAmplitude + (_isCrit and 4 or 0)
			local shakeDecay = profile.shakeDecay
			local shakeDur = profile.shakeDuration
			Animations.proceduralShake(rd.eCard, shakeAmp, shakeDecay, shakeDur)
		end

		-- Enemy card BG flash
		if rd.eCard then
			local _origBG = rd.eCard.BackgroundTransparency
			rd.eCard.BackgroundTransparency = math.max(0, _origBG - 0.25)
			task.delay(0.15, function()
				if rd.eCard and rd.eCard.Parent then
					TweenService:Create(rd.eCard, TweenInfo.new(0.3), {BackgroundTransparency = _origBG}):Play()
				end
			end)
		end

		-- Root screen shake (profile-driven)
		if rd.shakeRoot and not _isCrit then
			local rootAmp = profile.screenShake and profile.screenShakeAmp or (dmgPct > 0.20 and 5 or 3)
			Animations.proceduralShake(rd.shakeRoot, rootAmp, 6, 0.35)
		end
	end

	-- Enemy HP bar tween (T=0.20 — delayed so bar drops AFTER lunge hits)
	if rd.live._pendingEnemyHpTarget then
		local _eTarget = rd.live._pendingEnemyHpTarget
		local _eGhost = rd.live._pendingEnemyHpGhost
		rd.live._pendingEnemyHpTarget = nil
		rd.live._pendingEnemyHpGhost = nil
		task.delay(0.20 * am, function()
			local _eFill = rd.live.enemyHPBarFill
			if _eFill and _eFill.Parent then
				LiveUpdaters.tweenBarFill(_eFill, _eTarget)
			end
			task.delay(0.05 * am, function()
				if _eGhost and _eGhost.Parent then
					TweenService:Create(_eGhost, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						Size = UDim2.new(_eTarget, 0, 1, 0)
					}):Play()
				end
			end)
		end)
	end

	-- ── STATUS EFFECT TEXT POPS (T=0.30 — after hit, before beat) ──
	if rd.newDebuffs and #rd.newDebuffs > 0 and rd.eCard and rd.eCard.Parent then
		for _di, _debuffType in ipairs(rd.newDebuffs) do
			task.delay(0.30 * am + (_di - 1) * 0.12, function()
				if rd.eCard and rd.eCard.Parent then
					Animations.statusEffectPop(rd.eCard, _debuffType)
				end
			end)
		end
	end

	-- ═══ PHASE 2: BEAT (T=0.40 → T=0.65) ═══
	-- Silence. This pause creates tension between attacks.

	-- ═══ PHASE 3: ENEMY ATTACK (T=0.65) ═══
	if hasEnemyPhase then
		local p3 = 0.65 * am

		-- Turn indicator: enemy attack
		task.delay(p3 - 0.15 * am, function()
			Animations.turnIndicator(rd.combatOverlay, "ENEMY STRIKES", THEME.RED, 0.42, 0.5 * am)
		end)

		-- Enemy card lunge toward player
		task.delay(p3, function()
			if rd.eCard and rd.eCard.Parent then
				Animations.attackLunge(rd.eCard, "right", 16, 0.22 * am)
			end
		end)

		-- Enemy skill name flash + red anticipation glow
		if rd.enemySkill then
			local _skXVar = math.random(-10, 10)
			local _skYVar = math.random(-6, 6)
			task.delay(p3, function()
				if not (rd.page and rd.page.Parent) then return end
				-- Red anticipation glow on enemy card
				if rd.eCard and rd.eCard.Parent then
					local _eOrigBG = rd.eCard.BackgroundColor3
					TweenService:Create(rd.eCard, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{BackgroundColor3 = THEME.RED}):Play()
					task.delay(0.15, function()
						if rd.eCard and rd.eCard.Parent then
							TweenService:Create(rd.eCard, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
								{BackgroundColor3 = _eOrigBG}):Play()
						end
					end)
				end
				-- Enemy skill name label
				local _skfl = Instance.new("TextLabel")
				_skfl.Text = rd.enemySkill
				_skfl.TextSize = 28
				_skfl.Font = FONT.HEADING
				_skfl.TextColor3 = THEME.RED
				_skfl.TextStrokeColor3 = THEME.BG
				_skfl.TextStrokeTransparency = 0
				_skfl.BackgroundTransparency = 1
				_skfl.TextTransparency = 1
				_skfl.Position = UDim2.new(0.25, _skXVar, 0, rd.combatY - 24 + _skYVar)
				_skfl.Size = UDim2.new(0, 240, 0, 34)
				_skfl.ZIndex = 45
				_skfl.TextXAlignment = Enum.TextXAlignment.Center
				_skfl.Parent = rd.page
				addStroke(_skfl, THEME.BG, 1.5)
				TweenService:Create(_skfl, TweenInfo.new(0.5 * am, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{TextTransparency = 0, TextStrokeTransparency = 0}):Play()
				task.delay(1.0 * am, function()
					if _skfl and _skfl.Parent then
						TweenService:Create(_skfl, TweenInfo.new(0.3 * am, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
							{TextTransparency = 1, TextStrokeTransparency = 1}):Play()
					end
				end)
				task.delay(1.35 * am, function() if _skfl and _skfl.Parent then _skfl:Destroy() end end)
			end)
		end

		-- Player damage floater (T=0.77 — impact after lunge travel time)
		local p3Impact = 0.77 * am
		if rd.hasPlayerDmg then
			local _pDmg = rd.playerReceivedDmg
			local _pDmgPct = rd.playerReceivedDmgPct
			local _pfXScale = 0.50 + math.random() * 0.20
			local _pfYScale = 0.12 + math.random() * 0.18
			local _pfRot = math.random(-8, 8)
			local _pflBaseSize = _pDmgPct > 0.25 and 52 or (_pDmgPct > 0.10 and 44 or 36)

			task.delay(p3Impact, function()
				if not (rd.page and rd.page.Parent) then return end
				local _pfl = Instance.new("TextLabel")
				_pfl.Text = "-" .. fmt(_pDmg)
				_pfl.TextSize = _pflBaseSize
				_pfl.Font = FONT.DISPLAY
				_pfl.TextColor3 = THEME.RED
				_pfl.TextStrokeColor3 = THEME.BG
				_pfl.TextStrokeTransparency = 0.08
				_pfl.BackgroundTransparency = 1
				_pfl.Position = UDim2.new(_pfXScale, 0, _pfYScale, 0)
				_pfl.Size = UDim2.new(0, 200, 0, _pflBaseSize + 10)
				_pfl.ZIndex = 60
				_pfl.Rotation = _pfRot
				_pfl.TextXAlignment = Enum.TextXAlignment.Right
				_pfl.Parent = rd.combatOverlay or rd.page
				SFX.play("Damage")

				-- Pop-in
				TweenService:Create(_pfl, TweenInfo.new(0.15 * am, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{TextSize = math.floor(_pflBaseSize * 1.3)}):Play()
				task.delay(0.15 * am, function()
					if _pfl and _pfl.Parent then
						local _curPos = _pfl.Position
						TweenService:Create(_pfl, TweenInfo.new(0.8 * am, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
							{Position = UDim2.new(_curPos.X.Scale, _curPos.X.Offset, _curPos.Y.Scale - 0.06, _curPos.Y.Offset), TextTransparency = 1, TextStrokeTransparency = 1}):Play()
					end
				end)
				task.delay(1.0 * am, function() if _pfl and _pfl.Parent then _pfl:Destroy() end end)

				-- Heavy hit burst particles on player card
				if _pDmgPct > 0.20 and rd.pCard and rd.pCard.Parent then
					Animations.burstParticles(rd.pCard, {Count = 6, Color = THEME.RED, ColorAlt = THEME.AMBER, MinSize = 3, MaxSize = 10, MinDist = 20, MaxDist = 60, Duration = 0.4})
				end

				-- Red vignette flash
				if rd.shakeRoot and not rd.live._dmgFlashCooldown then
					rd.live._dmgFlashCooldown = true
					task.delay(0.4, function() rd.live._dmgFlashCooldown = false end)
					local flash = Instance.new("Frame")
					flash.BackgroundColor3 = THEME.RED
					flash.BackgroundTransparency = 0.82
					flash.Size = UDim2.fromScale(1, 1)
					flash.ZIndex = 99
					flash.BorderSizePixel = 0
					flash.Parent = rd.shakeRoot
					local grad = Instance.new("UIGradient", flash)
					grad.Transparency = NumberSequence.new({
						NumberSequenceKeypoint.new(0, 0),
						NumberSequenceKeypoint.new(0.3, 0.7),
						NumberSequenceKeypoint.new(0.5, 1),
						NumberSequenceKeypoint.new(0.7, 0.7),
						NumberSequenceKeypoint.new(1, 0),
					})
					TweenService:Create(flash, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{BackgroundTransparency = 1}):Play()
					task.delay(0.30, function() if flash and flash.Parent then flash:Destroy() end end)
				end

				-- Player card shake
				if rd.pCard and rd.pCard.Parent then
					local _pShakeAmp = _pDmgPct > 0.25 and 8 or (_pDmgPct > 0.10 and 6 or 4)
					local _pShakeDur = _pDmgPct > 0.20 and 0.4 or 0.3
					Animations.proceduralShake(rd.pCard, _pShakeAmp, 7, _pShakeDur)
				end

				-- Hit flash + impact ring on player card
				Animations.impactFlash(rd.pCard, THEME.WHITE, 0.80, THEME.RED, 0.35)
			end)
		end

		-- DODGE floater (T=0.77 — same impact timing as damage)
		if rd.hasDodge then
			local _dfXScale = 0.40 + math.random() * 0.20
			local _dfYScale = 0.15 + math.random() * 0.15
			local _dfRot = math.random(-10, 10)
			task.delay(p3Impact, function()
				if not (rd.page and rd.page.Parent) then return end
				local _dfl = Instance.new("TextLabel")
				_dfl.Text = "DODGE!"
				_dfl.TextSize = 48
				_dfl.Font = FONT.DISPLAY
				_dfl.TextColor3 = THEME.PURPLE
				_dfl.TextStrokeColor3 = THEME.BG
				_dfl.TextStrokeTransparency = 0.12
				_dfl.BackgroundTransparency = 1
				_dfl.Position = UDim2.new(_dfXScale, 0, _dfYScale, 0)
				_dfl.Size = UDim2.new(0, 180, 0, 40)
				_dfl.ZIndex = 60
				_dfl.Rotation = _dfRot
				_dfl.TextXAlignment = Enum.TextXAlignment.Center
				_dfl.Parent = rd.combatOverlay or rd.page
				SFX.play("Whoosh")
				TweenService:Create(_dfl, TweenInfo.new(1.0 * am, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
					{Position = UDim2.new(_dfXScale, 0, _dfYScale - 0.06, 0), TextTransparency = 1, TextStrokeTransparency = 1}):Play()
				task.delay(1.05 * am, function() if _dfl and _dfl.Parent then _dfl:Destroy() end end)

				-- Player card dodge slide
				if rd.pCard and rd.pCard.Parent then
					local _pcOrigPos = rd.pCard.Position
					local _pcSlidePos = UDim2.new(_pcOrigPos.X.Scale, _pcOrigPos.X.Offset + 30, _pcOrigPos.Y.Scale, _pcOrigPos.Y.Offset)
					TweenService:Create(rd.pCard, TweenInfo.new(0.08, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{Position = _pcSlidePos}):Play()
					task.delay(0.08, function()
						if rd.pCard and rd.pCard.Parent then
							TweenService:Create(rd.pCard, TweenInfo.new(0.12, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
								{Position = _pcOrigPos}):Play()
						end
					end)
				end
			end)
		end

		-- Player HP bar tween (T=0.82 — after enemy impact lands)
		if rd.live._pendingPlayerHpTarget then
			local _pTarget = rd.live._pendingPlayerHpTarget
			local _pGhost = rd.live._pendingPlayerHpGhost
			rd.live._pendingPlayerHpTarget = nil
			rd.live._pendingPlayerHpGhost = nil
			task.delay(0.82 * am, function()
				local _pFill = rd.live.playerHPBarFill
				if _pFill and _pFill.Parent then
					LiveUpdaters.tweenBarFill(_pFill, _pTarget)
				end
				task.delay(0.05 * am, function()
					if _pGhost and _pGhost.Parent then
						TweenService:Create(_pGhost, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
							Size = UDim2.new(_pTarget, 0, 1, 0)
						}):Play()
					end
				end)
			end)
		end
	else
		-- No enemy phase — tween player HP immediately if pending
		if rd.live._pendingPlayerHpTarget then
			local _pTarget = rd.live._pendingPlayerHpTarget
			local _pGhost = rd.live._pendingPlayerHpGhost
			rd.live._pendingPlayerHpTarget = nil
			rd.live._pendingPlayerHpGhost = nil
			local _pFill = rd.live.playerHPBarFill
			if _pFill and _pFill.Parent then
				LiveUpdaters.tweenBarFill(_pFill, _pTarget)
			end
			task.delay(0.15, function()
				if _pGhost and _pGhost.Parent then
					TweenService:Create(_pGhost, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						Size = UDim2.new(_pTarget, 0, 1, 0)
					}):Play()
				end
			end)
		end
	end

	-- ═══ PHASE 4: RESOLUTION (T=1.05) ═══
	local p4 = hasEnemyPhase and (1.05 * am) or (0.50 * am)

	-- Heal floater (with pop-in)
	if rd.healAmount > 0 then
		task.delay(p4, function()
			if not (rd.page and rd.page.Parent) then return end
			local healColor = tint(THEME.GREEN, THEME.WHITE, 0.15)
			local _healPct = rd.healAmount / math.max(1, rd.pMaxHP)
			local _hflBaseSize = _healPct > 0.30 and 48 or (_healPct > 0.10 and 38 or 30)
			local _hfl = Instance.new("TextLabel")
			_hfl.Text = "+" .. fmt(rd.healAmount) .. " HP"
			_hfl.TextSize = _hflBaseSize
			_hfl.Font = FONT.DISPLAY
			_hfl.TextColor3 = healColor
			_hfl.TextStrokeColor3 = THEME.BG
			_hfl.TextStrokeTransparency = 0.10
			_hfl.BackgroundTransparency = 1
			local _hfXScale = 0.55 + math.random() * 0.25
			local _hfYScale = 0.15 + math.random() * 0.20
			_hfl.Position = UDim2.new(_hfXScale, 0, _hfYScale, 0)
			_hfl.Size = UDim2.new(0, 200, 0, _hflBaseSize + 10)
			_hfl.ZIndex = 60
			_hfl.Rotation = math.random(-6, 6)
			_hfl.TextXAlignment = Enum.TextXAlignment.Center
			_hfl.Parent = rd.combatOverlay or rd.page
			SFX.play("Click")
			TweenService:Create(_hfl, TweenInfo.new(0.12 * am, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
				{TextSize = math.floor(_hflBaseSize * 1.25)}):Play()
			task.delay(0.12 * am, function()
				if _hfl and _hfl.Parent then
					local _curPos = _hfl.Position
					TweenService:Create(_hfl, TweenInfo.new(0.9 * am, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
						{Position = UDim2.new(_curPos.X.Scale, _curPos.X.Offset, _curPos.Y.Scale - 0.08, _curPos.Y.Offset), TextTransparency = 1, TextStrokeTransparency = 1}):Play()
				end
			end)
			task.delay(1.05 * am, function() if _hfl and _hfl.Parent then _hfl:Destroy() end end)

			-- Green flash on player card
			if rd.pCard and rd.pCard.Parent then
				local healFlash = Instance.new("Frame")
				healFlash.Size = UDim2.fromScale(1, 1)
				healFlash.BackgroundColor3 = THEME.GREEN
				healFlash.BackgroundTransparency = 0.80
				healFlash.ZIndex = rd.pCard.ZIndex + 10
				healFlash.BorderSizePixel = 0
				healFlash.Parent = rd.pCard
				addCorner(healFlash, 8)
				TweenService:Create(healFlash, TweenInfo.new(0.15, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
					BackgroundTransparency = 1,
				}):Play()
				task.delay(0.2, function()
					if healFlash and healFlash.Parent then healFlash:Destroy() end
				end)
			end
		end)
	end

	-- Unlock combat input after timeline completes
	local totalDuration = hasEnemyPhase and (1.30 * am) or (0.55 * am)
	task.delay(totalDuration, function()
		if rd.setCombatAnimating then rd.setCombatAnimating(false) end
	end)
end

function PageFight.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Fight

	-- Signature-based rebuild skipping (two-branch: combat always rebuilds, pre-fight skips if unchanged)
	local combatActive = State.Combat and (State.Combat.Active or (State.Combat.IsDungeon and State.Combat.Session))
	if not combatActive then
		local newSig = tostring(State.Story and State.Story.CurrentArc or "")
			.. "|" .. tostring(State.Story and State.Story.CurrentStage or 0)
			.. "|" .. tostring(State.Stats and State.Stats.Damage or 0)
			.. "|" .. tostring(State.Stats and State.Stats.MaxHP or 0)
			.. "|" .. tostring(State.Stats and State.Stats.Rebirths or 0)
			.. "|" .. tostring(State.Combat and State.Combat.WinStreak or 0)
			.. "|" .. tostring(ctx.getFightArc and ctx.getFightArc() or "")
			.. "|" .. tostring(ctx.getFightStage and ctx.getFightStage() or "")
		if newSig == _lastFightSig and page and #page:GetChildren() > 0 then
			return false
		end
		_lastFightSig = newSig
	else
		_lastFightSig = ""
	end

	-- Save scroll position before clearing (prevents scroll reset during rebuild)
	_live.fightScrollY = page.CanvasPosition.Y
	-- Save stage list scroll position before clearing
	local _stageScrollFrame = page:FindFirstChild("__stageScroll")
	if _stageScrollFrame and _stageScrollFrame:IsA("ScrollingFrame") then
		_live.fightStageScrollY = _stageScrollFrame.CanvasPosition.Y
	end
	local _prevEnemyHP  = _live.prevEnemyHP
	local _prevPlayerHP = _live.prevPlayerHP
	freezeCanvas(page)

	-- ── Persist combat scene across rebuild (prevents animation flicker) ──
	local _savedECard  = combatActive and page:FindFirstChild("EnemyCard") or nil
	local _savedPCard  = combatActive and page:FindFirstChild("PlayerCard") or nil
	local _savedCBG    = combatActive and page:FindFirstChild("CombatBG") or nil
	local _savedCWash  = combatActive and page:FindFirstChild("CombatWash") or nil
	local _savedCWisps = combatActive and page:FindFirstChild("CombatWispLayer") or nil
	if _savedECard then _savedECard.Parent = nil end
	if _savedPCard then _savedPCard.Parent = nil end
	if _savedCBG then _savedCBG.Parent = nil end
	if _savedCWash then _savedCWash.Parent = nil end
	if _savedCWisps then _savedCWisps.Parent = nil end

	-- Combat floater overlay: persists across clearChildren via Persistent attribute
	-- This stays INSIDE the page (page-relative coordinates) but survives round rebuilds
	local _combatOverlay = page:FindFirstChild("CombatFloaterLayer")
	if not _combatOverlay then
		_combatOverlay = Instance.new("Frame")
		_combatOverlay.Name = "CombatFloaterLayer"
		_combatOverlay.Size = UDim2.fromScale(1, 1)
		_combatOverlay.BackgroundTransparency = 1
		_combatOverlay.ZIndex = 50
		_combatOverlay.Active = false
		_combatOverlay:SetAttribute("Persistent", true)
		_combatOverlay.Parent = page
	end
	-- Clear old floaters when entering NEW combat or leaving combat
	local _combatRound = State.Combat and State.Combat.Session and State.Combat.Session.Round or 0
	if _combatRound == 0 or not (State.Combat and State.Combat.Session) then
		for _, child in ipairs(_combatOverlay:GetChildren()) do child:Destroy() end
	end
	-- Cap floaters: remove oldest if >12 on screen
	local _floaterKids = _combatOverlay:GetChildren()
	while #_floaterKids > 12 do
		_floaterKids[1]:Destroy()
		table.remove(_floaterKids, 1)
	end

	-- Clean up status effect overlays before rebuild
	if _live._statusOverlays then
		for _, handle in ipairs(_live._statusOverlays) do
			handle:stop()
		end
	end
	_live._statusOverlays = {}

	clearChildren(page)
	page.BackgroundColor3 = THEME.BG
	page.BackgroundTransparency = 0
	ctx.setCombatAnimating(false)
	Animations.showScreenVignette(nil, _live)

	-- Re-attach persistent combat scene elements
	if _savedCBG then _savedCBG.Parent = page end
	if _savedCWash then _savedCWash.Parent = page end
	if _savedCWisps then _savedCWisps.Parent = page end
	if _savedECard then _savedECard.Parent = page end
	if _savedPCard then _savedPCard.Parent = page end

	-- Reset dungeon combat live state when a NEW floor starts (floor number changed)
	-- Must NOT clear on every Active=true refresh — that causes duplicate auto-fight callbacks
	local _newFloor = State.Combat and State.Combat.Active and State.Combat.DungeonFloor
	if _newFloor and _live._currentDungeonFloor ~= _newFloor then
		_live._currentDungeonFloor = _newFloor
		_live.resultSFXPlayed = nil
		_live._autoFightFired = nil
		_live._autoSkipFired = nil
	end

	-- ══════════════════════════════════════════════════════════════════
	-- IN-COMBAT (full viewport PC layout — zero dead space)
	-- ══════════════════════════════════════════════════════════════════
	-- Enter combat view if active, OR if dungeon fight just ended (show post-win/loss UI)
	local combatSess = State.Combat and State.Combat.Session
		and (State.Combat.Active or (State.Combat.IsDungeon and (State.Combat.Session.Status == "Won" or State.Combat.Session.Status == "Lost")))
		and State.Combat.Session
	local isDungeon = State.Combat and State.Combat.IsDungeon
	local dungeonRun = State.Dungeon and State.Dungeon.ActiveRun
	local dungeonAutoFight = dungeonRun and dungeonRun.AutoFight or false

	-- Preserve dungeon ID before server clears ActiveRun on loss
	if dungeonRun and dungeonRun.DungeonId then
		_live._lastDungeonId = dungeonRun.DungeonId
	elseif not isDungeon then
		-- Clear stale dungeon ID when in a normal (non-dungeon) fight
		_live._lastDungeonId = nil
	end

	-- Resolve dungeon definition for overlay display
	local _dungeonDef = nil
	if isDungeon and _live._lastDungeonId then
		for _, _dd in ipairs(PrototypeData.Dungeons or {}) do
			if _dd.Id == _live._lastDungeonId then _dungeonDef = _dd; break end
		end
	end

	-- Dungeon animation speed multiplier (snappier for dungeon fights)
	local _animMult = isDungeon and 0.6 or 1.0

	-- Clear stale animation guards when NEW combat starts
	if combatSess and State.Combat and State.Combat.Active then
		local keysToDelete = {}
		for k, _ in pairs(_live) do
			if type(k) == "string" and k:sub(1, 15) == "dungeonVictory_" then
				table.insert(keysToDelete, k)
			end
		end
		for _, k in ipairs(keysToDelete) do _live[k] = nil end
		_live._resultAnimPlayed = nil
		_live._defeatFlashPlayed = nil
	end

	if combatSess then
		local sess      = combatSess
		local arcName   = State.Combat.ArcName or State.Story.CurrentArc
		local stageId   = State.Combat.StageId or State.Story.CurrentStage
		local stageData = nil
		for _, a in ipairs(PrototypeData.StoryArcs) do
			if a.Arc == arcName then stageData = a.Stages[stageId]; break end
		end

		-- Core state (dungeon fights use session enemy name, story uses stage data)
		local eName    = (isDungeon and sess.EnemyData and sess.EnemyData.Name) or (stageData and stageData.Name) or arcName
		local eMaxHP   = sess.EnemyMaxHP or 1
		local eCurHP   = math.max(0, sess.EnemyHP or 0)
		local eHpPct   = eCurHP / eMaxHP
		local pMaxHP   = sess.PlayerMaxHP or 1
		local pCurHP   = math.max(0, sess.PlayerHP or 0)
		local pHpPct   = pCurHP / pMaxHP
		local round    = sess.Round or 0
		local isWon    = sess.Status == "Won"
		local isLost   = sess.Status == "Lost"
		local isDraw   = sess.Status == "Draw"
		local isDone   = isWon or isLost or isDraw
		local isBoss   = stageData and stageData.IsBoss or false
		-- Every fight in progress uses the redesigned screen (CombatView.lua, board Fight.dc.html); results below stay as they were.
		if not isDone then
			local _arcIdx = 1
			for _i, _a in ipairs(PrototypeData.StoryArcs) do if _a.Arc == arcName then _arcIdx = _i break end end
			CombatView.render(ctx, {sess = sess, stageData = stageData, arcName = arcName, arcIdx = _arcIdx, stageId = stageId,
				isBoss = isDungeon and (sess.EnemyData and sess.EnemyData.IsBoss) or isBoss, eName = eName,
				isDungeon = isDungeon, dungeonName = _dungeonDef and _dungeonDef.Name, autoFight = dungeonAutoFight,
				floor = State.Combat.DungeonFloor or (dungeonRun and dungeonRun.Floor) or 1})
			refs.FightLogScroll = nil
			refs.FightLogList = nil
			unfreezeCanvas(page)
			return
		end
		CombatView.close(true)
		local hasPanic = eHpPct < 0.20 and not isDone
		if isDone and not _live.resultSFXPlayed then
			_live.resultSFXPlayed = true
			if isWon then SFX.play("Critical") elseif isLost then SFX.play("Damage") end
		end

		-- ── TURN-BASED STAGGER: detect new round for sequencing ──
		local _isNewRound = round > 0 and _live.lastFightRound ~= round
		local _enemyDelay = _isNewRound and (0.55 * _animMult) or 0

		-- Attack name flash on round change (fires AFTER server confirms the skill was used)
		if _isNewRound then
			local _lastLogEntry = sess.Log and sess.Log[#sess.Log]
			local _lastLogText = _lastLogEntry and (type(_lastLogEntry) == "table" and (_lastLogEntry.Text or "") or tostring(_lastLogEntry)) or ""
			local _playerSkillUsed = _lastLogText:match("^You:%s*(.-)%s+deals?") or _lastLogText:match("^You:%s*(.-)%s+heals?")
			if _playerSkillUsed and _playerSkillUsed ~= "" then
				local _atkGui = playerGui:FindFirstChild("PirateOdysseyUI")
				if _atkGui then
					local _old = _atkGui:FindFirstChild("AttackNameFlash")
					if _old then _old:Destroy() end
					local _flashX = 0.48 + math.random() * 0.04
					local _flashY = 0.38 + math.random() * 0.04
					local _fl = Instance.new("TextLabel")
					_fl.Name  = "AttackNameFlash"
					_fl.Text  = _playerSkillUsed:upper()
					_fl.TextSize = 52
					_fl.Font  = FONT.DISPLAY
					_fl.TextColor3 = THEME.WHITE
					_fl.TextStrokeColor3 = FIGHT_ACCENT
					_fl.TextStrokeTransparency = 0.12
					_fl.BackgroundTransparency = 1
					_fl.TextTransparency = 1
					_fl.AnchorPoint = Vector2.new(0.5, 0.5)
					_fl.Position    = UDim2.new(_flashX, 0, _flashY, 0)
					_fl.Size        = UDim2.new(0.50, 0, 0, 40)
					_fl.Rotation    = -3
					_fl.ZIndex      = 45
					_fl.TextXAlignment = Enum.TextXAlignment.Center
					_fl.Parent = _atkGui
					TweenService:Create(_fl, TweenInfo.new(0.13 * _animMult, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
						{TextTransparency = 0, Size = UDim2.new(0.96, 0, 0, 76)}):Play()
					task.delay(0.13 * _animMult, function()
						if _fl and _fl.Parent then
							TweenService:Create(_fl, TweenInfo.new(0.09 * _animMult, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
								{Size = UDim2.new(0.86, 0, 0, 64)}):Play()
						end
					end)
					task.delay(0.56 * _animMult, function()
						if _fl and _fl.Parent then
							TweenService:Create(_fl, TweenInfo.new(0.30 * _animMult, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
								{TextTransparency = 1, Size = UDim2.new(0.70, 0, 0, 48)}):Play()
							task.delay(0.34 * _animMult, function()
								if _fl and _fl.Parent then _fl:Destroy() end
							end)
						end
					end)
				end
			end
		end
		_live.lastFightRound = round

		local enemyDebuffs = sess.EnemyDebuffs or {}
		local playerBuffs  = sess.PlayerBuffs  or {}

		-- Preattentive color signals
		local eHpColor   = eHpPct > 0.50 and THEME.GREEN or eHpPct > 0.25 and THEME.AMBER or THEME.RED
		local pHpColor   = pHpPct > 0.50 and THEME.GREEN or pHpPct > 0.25 and THEME.AMBER or THEME.RED
		local bossAccent = isBoss and THEME.GOLD or THEME.RED
		local roundColor = isDone
			and (isWon and THEME.GREEN or isLost and THEME.RED or THEME.AMBER)
			or  FIGHT_ACCENT
		local roundText  = isDone
			and (isWon and (ICON.Check .. " VICTORY") or isLost and (ICON.Cross .. " FALLEN") or "DRAW")
			or  (round == 0 and (ICON.Fight .. " FIGHT!") or (ICON.Fight .. " ROUND " .. round))

		-- Parse new combat log entries for DODGE, heal, and enemy/player skill names
		local _logDodged  = false
		local _logHealed  = 0
		local _enemySkill = nil
		local _playerSkillLast = nil
		do
			local _fLog = sess.Log
			local _fStart = _live.lastFightFloatLogLen or 0
			_live.lastFightFloatLogLen = _fLog and #_fLog or 0
			if _fLog and #_fLog > _fStart then
				for _fi = _fStart + 1, #_fLog do
					local _fe = _fLog[_fi]
					local _fl = type(_fe) == "table" and (_fe.Text or "") or tostring(_fe)
					if _fl:find("DODGE!") then _logDodged = true end
					local _hlAmt = _fl:match("You heal%s*(%d+)")
					if _hlAmt then _logHealed = _logHealed + tonumber(_hlAmt) end
					local _sk = _fl:match("%[(.-)%]")
					if _sk and not _fl:find("^%s*You:") then _enemySkill = _sk end
					local _psk = _fl:match("^You:%s*(.-)%s+deals?") or _fl:match("^You:%s*(.-)%s+heals?")
					if _psk and _psk ~= "" then _playerSkillLast = _psk end
				end
			end
		end
		-- Persist last-used skills across refreshes
		if _enemySkill then _live.lastEnemySkillUsed = _enemySkill end
		if _playerSkillLast then _live.lastPlayerSkillUsed = _playerSkillLast end

		-- ╔════════════════════════════════════════════════════════════╗
		-- ║  LAYOUT: Status(40) + CombatArea(fills) + Bottom(200)    ║
		-- ╚════════════════════════════════════════════════════════════╝
		local STATUS_H = 56
		local pageH = math.max(IS_PHONE and 400 or 600, page.AbsoluteSize.Y)
		-- Bottom: 2x2 skills (left 65%) + log/flee (right 35%), ~36% of page
		local BOTTOM_H = math.max(300, math.floor(pageH * 0.36))
		local combatAreaH = pageH - STATUS_H - SPACING.xs - BOTTOM_H

		-- ── Combat background image (persistent) ────────────────────
		if not page:FindFirstChild("CombatBG") then
			create("ImageLabel", {
				Name = "CombatBG",
				Image = "rbxassetid://88501523389507",
				Size = UDim2.fromScale(1, 1),
				BackgroundTransparency = 1,
				ImageTransparency = Theme.BG_IMAGE_TRANSPARENCY,
				ScaleType = Enum.ScaleType.Crop,
				ZIndex = 0,
				Parent = page,
			})
		end

		-- ── Combat wash overlay (persistent, dramatic) ─────────────────────────
		if not page:FindFirstChild("CombatWash") then
			local bgWash = Instance.new("Frame")
			bgWash.Name = "CombatWash"
			bgWash.Size = UDim2.fromScale(1, 1)
			bgWash.BackgroundColor3 = THEME.BG
			bgWash.BackgroundTransparency = 0
			bgWash.ZIndex = 0
			bgWash.Parent = page
			local washGrad = Instance.new("UIGradient")
			washGrad.Rotation = 90
			washGrad.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, tint(THEME.BG, FIGHT_ACCENT, 0.20)),
				ColorSequenceKeypoint.new(0.3, tint(THEME.BG, FIGHT_ACCENT, 0.08)),
				ColorSequenceKeypoint.new(0.5, THEME.BG),
				ColorSequenceKeypoint.new(0.7, tint(THEME.BG, FIGHT_ACCENT, 0.08)),
				ColorSequenceKeypoint.new(1, tint(THEME.BG, FIGHT_ACCENT, 0.20)),
			})
			washGrad.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.25),
				NumberSequenceKeypoint.new(0.3, 0.45),
				NumberSequenceKeypoint.new(0.5, 0.60),
				NumberSequenceKeypoint.new(0.7, 0.45),
				NumberSequenceKeypoint.new(1, 0.25),
			})
			washGrad.Parent = bgWash
		end

		-- ── Combat wisps (persistent) ────────────────────────────────
		if not page:FindFirstChild("CombatWispLayer") then
			local wispLayer = Instance.new("Frame")
			wispLayer.Name = "CombatWispLayer"
			wispLayer.Size = UDim2.fromScale(1, 1)
			wispLayer.BackgroundTransparency = 1
			wispLayer.ZIndex = 1
			wispLayer.Parent = page
			Animations.createFloatingWisps(wispLayer, {
				Count = 8,
				Color = FIGHT_ACCENT,
				ZIndex = 1,
				MinSize = 3, MaxSize = 8,
				StartTransp = {65, 80},
				EndTransp = {80, 95},
			})
		end

		-- ── STATUS BAR (52px, Y=0) — round info LEFT + arc name RIGHT ──
		local statusBar = makeHeroCard(page, roundColor, 8)
		statusBar.Position = UDim2.new(0, 0, 0, 0)
		statusBar.Size     = UDim2.new(1, 0, 0, STATUS_H)
		addStroke(statusBar, tint(roundColor, THEME.BORDER, 0.50), 1.5)
		local sRound = makeLabel(statusBar, roundText, 26, roundColor, FONT.DISPLAY)
		sRound.Position = UDim2.new(0, 14, 0, 0)
		sRound.Size     = UDim2.new(isDungeon and 0.25 or 0.55, 0, 1, 0)
		sRound.TextStrokeColor3 = tint(roundColor, THEME.BG, 0.50)
		sRound.TextStrokeTransparency = 0.20
		local sArc = makeLabel(statusBar, arcName, 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Right)
		sArc.Position = UDim2.new(isDungeon and 0.75 or 0.55, 0, 0, 0)
		sArc.Size     = UDim2.new(isDungeon and 0.25 or 0.45, -14, 1, 0)
		sArc.TextTruncate = Enum.TextTruncate.AtEnd

		-- Dungeon info merged into status bar
		if isDungeon then
			local dungeonFloor = State.Combat.DungeonFloor or (dungeonRun and dungeonRun.Floor) or 0
			local dungeonName = _dungeonDef and _dungeonDef.Name or (_live._lastDungeonId or "Dungeon")
			local accBeli = dungeonRun and dungeonRun.AccumulatedBeli or 0
			local accDrops = dungeonRun and dungeonRun.AccumulatedDrops or {}
			local dropCount = #accDrops

			local dFloorLbl = makeLabel(statusBar, "FLOOR " .. dungeonFloor, 16, THEME.GOLD, FONT.DISPLAY)
			dFloorLbl.Position = UDim2.new(0.25, SPACING.sm, 0, 0)
			dFloorLbl.Size     = UDim2.new(0.15, 0, 1, 0)
			local dNameLbl = makeLabel(statusBar, dungeonName, 14, THEME.SUB, FONT.BODY)
			dNameLbl.Position = UDim2.new(0.40, SPACING.xs, 0, 0)
			dNameLbl.Size     = UDim2.new(0.15, 0, 1, 0)
			dNameLbl.TextTruncate = Enum.TextTruncate.AtEnd

			local lootText = dropCount .. " item" .. (dropCount ~= 1 and "s" or "") .. "  |  " .. fmt(accBeli) .. " Beli"
			local dLootLbl = makeLabel(statusBar, lootText, 14, THEME.TEAL, FONT.HEADING, Enum.TextXAlignment.Right)
			dLootLbl.Position = UDim2.new(0.55, 0, 0, 0)
			dLootLbl.Size     = UDim2.new(0.20, -SPACING.sm, 1, 0)
		end

		-- Status bar bottom glow strip
		local statusGlow = Instance.new("Frame")
		statusGlow.Name = "StatusGlow"
		statusGlow.Size = UDim2.new(1, 0, 0, 2)
		statusGlow.Position = UDim2.new(0, 0, 1, 0)
		statusGlow.BackgroundColor3 = roundColor
		statusGlow.BackgroundTransparency = 0.40
		statusGlow.BorderSizePixel = 0
		statusGlow.ZIndex = statusBar.ZIndex + 1
		statusGlow.Parent = statusBar

		-- ── MAIN COMBAT AREA (from Y=56 to bottom section) ──
		local combatY = STATUS_H + SPACING.xs
		local sideGap = SPACING.sm
		local ePanelW = 0.55
		local pPanelW = 0.45

		-- ═══ ENEMY PANEL (persistent card — survives rebuild for animations) ═══
		local _eCardKey = tostring(stageId or 0) .. "_" .. tostring(isBoss)
		local eCard = page:FindFirstChild("EnemyCard")
		local _eCardFresh = not eCard or eCard:GetAttribute("FightKey") ~= _eCardKey

		if _eCardFresh then
			if eCard then eCard:Destroy() end
			eCard = makeHeroCard(page, FIGHT_ACCENT, 8)
			eCard.Name = "EnemyCard"
			eCard:SetAttribute("FightKey", _eCardKey)
			eCard.Position = UDim2.new(0, 0, 0, combatY)
			eCard.Size     = UDim2.new(ePanelW, -(sideGap / 2), 0, combatAreaH)
			eCard.ClipsDescendants = true
			-- Mark style children from makeHeroCard
			for _, child in ipairs(eCard:GetChildren()) do
				child:SetAttribute("_style", true)
			end
			-- Boss/normal stroke
			if isBoss then
				create("UIStroke", {Color = THEME.GOLD, Thickness = 3, Parent = eCard}):SetAttribute("_style", true)
			else
				addStroke(eCard, tint(THEME.RED, THEME.BORDER, 0.30), 1.5):SetAttribute("_style", true)
			end
			-- Left accent strip
			local eStrip = makeFrame(eCard, bossAccent)
			eStrip.Position = UDim2.new(0, 0, 0, 0)
			eStrip.Size     = UDim2.new(0, 4, 1, 0)
			eStrip.BackgroundTransparency = 0.15
			eStrip:SetAttribute("_style", true)
			addCorner(eStrip, 4):SetAttribute("_style", true)
			-- Top accent strip
			local eTopStrip = Instance.new("Frame")
			eTopStrip.Name = "TopAccent"
			eTopStrip.Size = UDim2.new(1, 0, 0, 4)
			eTopStrip.Position = UDim2.new(0, 0, 0, 0)
			eTopStrip.BackgroundColor3 = FIGHT_ACCENT
			eTopStrip.BackgroundTransparency = 0.20
			eTopStrip.BorderSizePixel = 0
			eTopStrip.ZIndex = eCard.ZIndex + 1
			eTopStrip.Parent = eCard
			eTopStrip:SetAttribute("_style", true)
			addCorner(eTopStrip, 8):SetAttribute("_style", true)
			-- Combat ember particles (permanent ambient)
			local _emberColor = FIGHT_ACCENT:Lerp(THEME.AMBER, 0.40):Lerp(THEME.WHITE, 0.30)
			for _ei = 1, 6 do
				local sz = math.random(2, 4)
				local spark = Instance.new("Frame")
				spark.Name = "CombatEmber"
				spark.Size = UDim2.fromOffset(sz, sz)
				spark.BackgroundColor3 = _emberColor
				spark.BackgroundTransparency = 0.75 + math.random() * 0.15
				spark.BorderSizePixel = 0
				spark.ZIndex = eCard.ZIndex + 1
				spark.Position = UDim2.new(math.random(8, 92) / 100, 0, math.random(30, 80) / 100, 0)
				addCorner(spark, 999)
				spark.Parent = eCard
				spark:SetAttribute("_style", true)
				local dur = 6 + math.random() * 4
				TweenService:Create(spark, TweenInfo.new(dur, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {
					Position = UDim2.new(spark.Position.X.Scale + (math.random() - 0.5) * 0.08, 0, spark.Position.Y.Scale - 0.06 - math.random() * 0.06, 0),
					BackgroundTransparency = 0.85 + math.random() * 0.10,
				}):Play()
			end
		else
			-- Reuse card: clear content, keep style + ambient + animations
			for _, child in ipairs(eCard:GetChildren()) do
				if not child:GetAttribute("_style") then child:Destroy() end
			end
			eCard.Position = UDim2.new(0, 0, 0, combatY)
			eCard.Size     = UDim2.new(ePanelW, -(sideGap / 2), 0, combatAreaH)
		end

		-- Enemy name (28px DISPLAY)
		local eDisplayName = isBoss and (ICON.Boss .. " " .. eName) or eName
		local eNameLbl = makeLabel(eCard, eDisplayName, isBoss and 28 or 24, isBoss and THEME.GOLD or bossAccent, FONT.DISPLAY)
		eNameLbl.Position = UDim2.new(0, 12, 0, 8)
		eNameLbl.Size     = UDim2.new(1, -24, 0, 32)
		eNameLbl.TextTruncate = Enum.TextTruncate.AtEnd
		eNameLbl.TextStrokeColor3 = THEME.BG
		eNameLbl.TextStrokeTransparency = 0.25
		-- Boss name glow duplicate behind for neon effect
		if isBoss then
			local eNameGlow = makeLabel(eCard, eDisplayName, 30, THEME.GOLD, FONT.DISPLAY)
			eNameGlow.Position = eNameLbl.Position
			eNameGlow.Size = eNameLbl.Size
			eNameGlow.TextTransparency = 0.55
			eNameGlow.TextStrokeColor3 = THEME.GOLD
			eNameGlow.TextStrokeTransparency = 0.50
			eNameGlow.ZIndex = eNameLbl.ZIndex - 1
		end

		-- Enemy HP bar (20px with current/max text overlay + ghost trail)
		local eHpTrack, eHpFill = makeProgressBar(eCard, eHpColor, eHpPct)
		eHpTrack.Position = UDim2.new(0, 12, 0, 42)
		eHpTrack.Size     = UDim2.new(1, -24, 0, 20)
		eHpTrack.ClipsDescendants = true

		-- HP ghost trail (behind fill)
		local eHpGhost = Instance.new("Frame")
		eHpGhost.Name = "HpGhost"
		eHpGhost.Size = eHpFill.Size
		eHpGhost.Position = eHpFill.Position
		eHpGhost.BackgroundColor3 = eHpColor
		eHpGhost.BackgroundTransparency = 0.50
		eHpGhost.BorderSizePixel = 0
		eHpGhost.ZIndex = eHpFill.ZIndex - 1
		eHpGhost.Parent = eHpTrack
		addCorner(eHpGhost, 999)
		_live.enemyHPGhost = eHpGhost

		_live.enemyHPBarFill  = eHpFill
		_live.enemyHPBarColor = eHpColor
		local eHpPrevPct = _prevEnemyHP
			and math.max(0, math.min(1, _prevEnemyHP / eMaxHP)) or eHpPct
		eHpFill.Size = UDim2.new(eHpPrevPct, 0, 1, 0)
		eHpGhost.Size = UDim2.new(eHpPrevPct, 0, 1, 0)
		-- HP bar tween: deferred to timeline when new round, immediate otherwise
		if _isNewRound and _prevEnemyHP and _prevEnemyHP > eCurHP then
			_live._pendingEnemyHpTarget = eHpPct
			_live._pendingEnemyHpGhost = eHpGhost
		else
			LiveUpdaters.tweenBarFill(eHpFill, eHpPct)
			task.delay(0.15, function()
				if eHpGhost and eHpGhost.Parent then
					TweenService:Create(eHpGhost, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						Size = UDim2.new(eHpPct, 0, 1, 0)
					}):Play()
				end
			end)
		end
		_live.prevEnemyHP = eCurHP
		local eHpPctLbl = makeLabel(eHpTrack, fmt(eCurHP) .. " / " .. fmt(eMaxHP),
			14, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
		eHpPctLbl.Size = UDim2.new(1, 0, 1, 0)
		eHpPctLbl.ZIndex = 10
		eHpPctLbl.TextStrokeColor3 = THEME.BG
		eHpPctLbl.TextStrokeTransparency = 0.20
		-- Danger pulse when enemy HP < 25%
		if eHpPct < 0.25 and not isDone then
			TweenService:Create(eHpFill, TweenInfo.new(0.4, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {
				BackgroundTransparency = 0.15,
			}):Play()
		end

		-- Enemy stat pills (DMG / SPD / DEF in a compact row)
		local eDmgStat = sess.EnemyDamage or (sess.EnemyStats and sess.EnemyStats.Damage) or 0
		local eSpdStat = (sess.EnemyStats and sess.EnemyStats.Speed) or sess.EnemySpeed or 0
		local eDefStat = (sess.EnemyStats and sess.EnemyStats.Defense) or 0
		local _eStatY = 68
		-- Enemy stat cards (same style as player stat grid — 2 columns, bigger)
		local _eStatDefs = {
			{"DMG", fmt(eDmgStat), THEME.RED},
			{"SPD", tostring(math.floor(eSpdStat)), THEME.BLUE},
			{"DEF", tostring(math.floor(eDefStat)), THEME.AMBER},
		}
		for _si, _sd in ipairs(_eStatDefs) do
			local _pillW = 90
			local _pillGap = 6
			local _sx = 12 + (_si - 1) * (_pillW + _pillGap)
			local _sPill = makeFrame(eCard, tint(THEME.CARD_ALT, _sd[3], 0.22))
			_sPill.Position = UDim2.new(0, _sx, 0, _eStatY)
			_sPill.Size = UDim2.new(0, _pillW, 0, 28)
			_sPill.BackgroundTransparency = 0.10
			addCorner(_sPill, 6)
			local _sLbl = makeLabel(_sPill, _sd[1], 15, _sd[3], FONT.DISPLAY, Enum.TextXAlignment.Left)
			_sLbl.Position = UDim2.new(0, 8, 0, 0)
			_sLbl.Size = UDim2.new(0, 36, 1, 0)
			local _sVal = makeLabel(_sPill, _sd[2], 16, THEME.TEXT, FONT.DISPLAY, Enum.TextXAlignment.Right)
			_sVal.Position = UDim2.new(0, 42, 0, 0)
			_sVal.Size = UDim2.new(1, -48, 1, 0)
		end

		-- Enemy portrait area (scales with combatAreaH)
		local portraitSize = math.clamp(math.floor(combatAreaH * 0.18), 100, 180)
		local ePortraitY = 142
		local ePortrait = makeFrame(eCard, tint(THEME.CARD_ALT, bossAccent, 0.20))
		ePortrait.Position = UDim2.new(0.5, -math.floor(portraitSize/2), 0, ePortraitY)
		ePortrait.Size     = UDim2.new(0, portraitSize, 0, portraitSize)
		addCorner(ePortrait, 8)
		addStroke(ePortrait, bossAccent, 2)
		-- Portrait content: image if available, first letter fallback
		local _portraitAssetId = stageData and stageData.Portrait
		if _portraitAssetId and _portraitAssetId ~= "" then
			local ePortImg = create("ImageLabel", {
				Name = "EnemyPortrait",
				Image = _portraitAssetId,
				Size = UDim2.new(1, 0, 1, 0),
				BackgroundTransparency = 1,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 3,
				Parent = ePortrait,
			})
			addCorner(ePortImg, 8)
		else
			local ePortraitLetter = eName:sub(1, 1):upper()
			local ePortLbl = makeLabel(ePortrait, ePortraitLetter, math.max(40, math.floor(portraitSize * 0.4)),
				tint(bossAccent, THEME.WHITE, 0.30), FONT.DISPLAY, Enum.TextXAlignment.Center)
			ePortLbl.Size = UDim2.new(1, 0, 1, 0)
		end
		-- Kicker below portrait
		local eKicker = makeLabel(eCard, isBoss and (ICON.Boss .. " BOSS") or (ICON.Fight .. " ENEMY"),
			14, bossAccent, FONT.DISPLAY, Enum.TextXAlignment.Center)
		eKicker.Position = UDim2.new(0, 12, 0, ePortraitY + portraitSize + 4)
		eKicker.Size     = UDim2.new(1, -24, 0, 18)

		-- Panic overlay (enemy < 20% HP) — DRAMATIC enrage
		local ePanicEndY = ePortraitY + portraitSize + 22
		if hasPanic then
			local pBg = makeFrame(eCard, THEME.RED)
			pBg.Position = UDim2.new(0, 6, 0, ePanicEndY)
			pBg.Size     = UDim2.new(1, -12, 0, 34)
			pBg.BackgroundTransparency = 0.65
			addCorner(pBg, 8)
			addStroke(pBg, THEME.RED, 1.5)
			local pTxt = makeLabel(eCard, "FINISH IT!", 20, THEME.WHITE,
				FONT.DISPLAY, Enum.TextXAlignment.Center)
			pTxt.Position = UDim2.new(0, 6, 0, ePanicEndY)
			pTxt.Size     = UDim2.new(1, -12, 0, 34)
			-- Red screen vignette on overlay (persistent during enrage)
			if _combatOverlay and not _combatOverlay:FindFirstChild("EnrageVignette") then
				local _enVig = Instance.new("Frame")
				_enVig.Name = "EnrageVignette"
				_enVig.Size = UDim2.fromScale(1, 1)
				_enVig.BackgroundColor3 = THEME.RED
				_enVig.BackgroundTransparency = 0.82
				_enVig.ZIndex = 48
				_enVig.BorderSizePixel = 0
				_enVig.Parent = _combatOverlay
				local _enGrad = Instance.new("UIGradient", _enVig)
				_enGrad.Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 0),
					NumberSequenceKeypoint.new(0.20, 0.5),
					NumberSequenceKeypoint.new(0.50, 1),
					NumberSequenceKeypoint.new(0.80, 0.5),
					NumberSequenceKeypoint.new(1, 0),
				})
				-- Pulse the vignette
				TweenService:Create(_enVig, TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {
					BackgroundTransparency = 0.75,
				}):Play()
			end
			-- Infinite reversing tweens (no recursive task.delay chains)
			TweenService:Create(pBg, TweenInfo.new(0.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{BackgroundTransparency = 0.55}):Play()
			TweenService:Create(pTxt, TweenInfo.new(0.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{TextColor3 = THEME.WHITE}):Play()
			ePanicEndY = ePanicEndY + 38
		end

		-- Debuff pills (below portrait/panic, max 6, 3-per-row to use width)
		local DEBUFF_LBL = {
			Break="Break", Exposed="Exposed", Weakened="Weak", Slow="Slow",
			Burn="Burn", Bleed="Bleed", Poison="Poison", Barrier="Barrier",
		}
		local DEBUFF_DESC = {
			Break = "-DEF down",
			Exposed = "+20% DMG taken",
			Weakened = "-DMG dealt",
			Slow = "-SPD, -dodge",
			Burn = "DOT each turn",
			Bleed = "DOT each turn",
			Poison = "DOT each turn",
			Barrier = "Absorbs DMG",
			Stun = "Skip turn",
		}
		local debuffStartY = ePanicEndY + 4
		-- Merge same-type debuffs for cleaner display
		local mergedDebuffs = {}
		for _, eff in ipairs(enemyDebuffs) do
			local found = false
			for _, m in ipairs(mergedDebuffs) do
				if m.Type == eff.Type then
					m.Turns = (m.Turns or 0) + (eff.Turns or 0)
					if eff.DamagePerTurn then
						m.DamagePerTurn = (m.DamagePerTurn or 0) + eff.DamagePerTurn
					end
					found = true; break
				end
			end
			if not found then
				table.insert(mergedDebuffs, {Type=eff.Type, Turns=eff.Turns, DamagePerTurn=eff.DamagePerTurn})
			end
		end
		local debuffCap = math.min(#mergedDebuffs, 6)
		for _di, eff in ipairs(mergedDebuffs) do
			if _di > 6 then break end
			local dClr  = eff.DamagePerTurn and THEME.RED or THEME.AMBER
			local dBase = DEBUFF_LBL[eff.Type] or eff.Type
			local dTxt  = eff.DamagePerTurn
				and (dBase .. " -" .. eff.DamagePerTurn .. "/T")
				or  (dBase .. (eff.Turns and (" " .. eff.Turns .. "T") or ""))
			local dDescTxt = DEBUFF_DESC[eff.Type] or ""
			local _dc = (_di - 1) % 3
			local _dr = math.floor((_di - 1) / 3)
			local _dPillBg = tint(THEME.CARD_ALT, dClr, 0.32)
			local dPill = makeFrame(eCard, _dPillBg)
			addCorner(dPill, 8)
			dPill.Position = UDim2.new(0, 10 + _dc * 96, 0, debuffStartY + _dr * 48)
			dPill.Size     = UDim2.new(0, 90, 0, 42)
			dPill.ClipsDescendants = true
			addStroke(dPill, tint(dClr, THEME.BORDER, 0.55), 1)
			-- Gradient for depth
			local _dGrad = Instance.new("UIGradient")
			_dGrad.Rotation = 140
			_dGrad.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, _dPillBg:Lerp(THEME.WHITE, 0.12)),
				ColorSequenceKeypoint.new(0.4, _dPillBg),
				ColorSequenceKeypoint.new(1, _dPillBg:Lerp(THEME.BG, 0.15)),
			})
			_dGrad.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.22),
				NumberSequenceKeypoint.new(0.5, 0.10),
				NumberSequenceKeypoint.new(1, 0.04),
			})
			_dGrad.Parent = dPill
			local dL = makeLabel(dPill, dTxt, 15, dClr, FONT.DISPLAY, Enum.TextXAlignment.Center)
			dL.Position = UDim2.new(0, 0, 0, 2)
			dL.Size = UDim2.new(1, 0, 0, 20)
			if dDescTxt ~= "" then
				local dDL = makeLabel(dPill, dDescTxt, 14, THEME.SUB,
					FONT.BODY, Enum.TextXAlignment.Center)
				dDL.Position = UDim2.new(0, 2, 0, 22)
				dDL.Size = UDim2.new(1, -4, 0, 16)
				dDL.TextTruncate = Enum.TextTruncate.AtEnd
			end
		end
		local debuffRows = math.ceil(debuffCap / 3)

		-- Status effect overlays on enemy card (visual tint/particles per debuff type)
		local _statusEffectTypes = {Poison=true, Burn=true, Freeze=true, Stun=true, Bleed=true}
		for _, eff in ipairs(mergedDebuffs) do
			if _statusEffectTypes[eff.Type] then
				local overlayHandle = Animations.applyStatusOverlay(eCard, eff.Type)
				table.insert(_live._statusOverlays, overlayHandle)
			end
		end

		-- (Enemy panel combat log removed — bottom log is the single source of truth)


		-- ═══ PLAYER PANEL (persistent card — survives rebuild for animations) ═══
		local pCard = page:FindFirstChild("PlayerCard")
		local _pCardFresh = not pCard

		if _pCardFresh then
			pCard = makeHeroCard(page, THEME.BLUE, 8)
			pCard.Name = "PlayerCard"
			pCard.Position = UDim2.new(ePanelW, sideGap / 2, 0, combatY)
			pCard.Size     = UDim2.new(pPanelW, -(sideGap / 2), 0, combatAreaH)
			pCard.ClipsDescendants = true
			-- Mark style children
			for _, child in ipairs(pCard:GetChildren()) do
				child:SetAttribute("_style", true)
			end
			-- Blue wisps (permanent ambient)
			local wispHost = Instance.new("Frame")
			wispHost.Name = "WispHost"
			wispHost.Size = UDim2.fromScale(1, 1)
			wispHost.BackgroundTransparency = 1
			wispHost.ZIndex = pCard.ZIndex + 1
			wispHost.Parent = pCard
			wispHost:SetAttribute("_style", true)
			Animations.createFloatingWisps(wispHost, {
				Count = 4,
				Color = THEME.BLUE,
				ZIndex = pCard.ZIndex + 1,
				MinSize = 2, MaxSize = 5,
				StartTransp = {75, 88},
				EndTransp = {85, 95},
			})
			-- Left accent strip
			local pStrip = makeFrame(pCard, THEME.BLUE)
			pStrip.Position = UDim2.new(0, 0, 0, 0)
			pStrip.Size     = UDim2.new(0, 4, 1, 0)
			pStrip.BackgroundTransparency = 0.15
			pStrip:SetAttribute("_style", true)
			addCorner(pStrip, 4):SetAttribute("_style", true)
		else
			-- Reuse card: clear content, keep style + ambient + animations
			for _, child in ipairs(pCard:GetChildren()) do
				if not child:GetAttribute("_style") then child:Destroy() end
			end
			pCard.Position = UDim2.new(ePanelW, sideGap / 2, 0, combatY)
			pCard.Size     = UDim2.new(pPanelW, -(sideGap / 2), 0, combatAreaH)
		end

		-- Player name (22px HEADING)
		local pName = State.Stats and State.Stats.DisplayName or "You"
		local pNameLbl = makeLabel(pCard, pName, 22, THEME.WHITE, FONT.HEADING)
		pNameLbl.Position = UDim2.new(0, 12, 0, 8)
		pNameLbl.Size     = UDim2.new(1, -24, 0, 24)
		pNameLbl.TextTruncate = Enum.TextTruncate.AtEnd

		-- Player HP bar (16px with current/max overlay + ghost trail)
		local pTrack, pFill = makeProgressBar(pCard, pHpColor, pHpPct)
		pTrack.Position = UDim2.new(0, 12, 0, 38)
		pTrack.Size     = UDim2.new(1, -24, 0, 16)
		pTrack.ClipsDescendants = true

		-- HP ghost trail (behind fill)
		local pHpGhost = Instance.new("Frame")
		pHpGhost.Name = "HpGhost"
		pHpGhost.Size = pFill.Size
		pHpGhost.Position = pFill.Position
		pHpGhost.BackgroundColor3 = pHpColor
		pHpGhost.BackgroundTransparency = 0.50
		pHpGhost.BorderSizePixel = 0
		pHpGhost.ZIndex = pFill.ZIndex - 1
		pHpGhost.Parent = pTrack
		addCorner(pHpGhost, 999)
		_live.playerHPGhost = pHpGhost

		_live.playerHPBarFill  = pFill
		_live.playerHPBarColor = pHpColor
		local pHpPrevPct = _prevPlayerHP
			and math.max(0, math.min(1, _prevPlayerHP / pMaxHP)) or pHpPct
		pFill.Size = UDim2.new(pHpPrevPct, 0, 1, 0)
		pHpGhost.Size = UDim2.new(pHpPrevPct, 0, 1, 0)
		-- HP bar tween: deferred to timeline when new round, immediate otherwise
		if _isNewRound and _prevPlayerHP and _prevPlayerHP > pCurHP then
			_live._pendingPlayerHpTarget = pHpPct
			_live._pendingPlayerHpGhost = pHpGhost
		else
			LiveUpdaters.tweenBarFill(pFill, pHpPct)
			task.delay(0.15, function()
				if pHpGhost and pHpGhost.Parent then
					TweenService:Create(pHpGhost, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						Size = UDim2.new(pHpPct, 0, 1, 0)
					}):Play()
				end
			end)
		end
		_live.prevPlayerHP = pCurHP
		local pHpPctLbl = makeLabel(pTrack, fmt(pCurHP) .. " / " .. fmt(pMaxHP),
			14, THEME.WHITE, FONT.DISPLAY, Enum.TextXAlignment.Center)
		pHpPctLbl.Size = UDim2.new(1, 0, 1, 0)
		pHpPctLbl.ZIndex = 10
		pHpPctLbl.TextStrokeColor3 = THEME.BG
		pHpPctLbl.TextStrokeTransparency = 0.20

		-- Player stat pills (colored, matching enemy card style)
		local pStats = State.Stats or {}
		local pDmgStat = pStats.Damage or 0
		local _pStatDefs = {
			{"DMG", fmt(pDmgStat), THEME.RED},
			{"SPD", tostring(math.floor(pStats.Speed or 0)), THEME.BLUE},
			{"DEF", tostring(math.floor(pStats.Defense or 0)), THEME.AMBER},
		}
		local _pStatY = 58
		for _si, _sd in ipairs(_pStatDefs) do
			local _pillW = 90
			local _pillGap = 6
			local _sx = 12 + (_si - 1) * (_pillW + _pillGap)
			local _sPill = makeFrame(pCard, tint(THEME.CARD_ALT, _sd[3], 0.22))
			_sPill.Position = UDim2.new(0, _sx, 0, _pStatY)
			_sPill.Size = UDim2.new(0, _pillW, 0, 28)
			_sPill.BackgroundTransparency = 0.10
			addCorner(_sPill, 6)
			local _sLbl = makeLabel(_sPill, _sd[1], 15, _sd[3], FONT.DISPLAY, Enum.TextXAlignment.Left)
			_sLbl.Position = UDim2.new(0, 8, 0, 0)
			_sLbl.Size = UDim2.new(0, 36, 1, 0)
			local _sVal = makeLabel(_sPill, _sd[2], 16, THEME.TEXT, FONT.DISPLAY, Enum.TextXAlignment.Right)
			_sVal.Position = UDim2.new(0, 42, 0, 0)
			_sVal.Size = UDim2.new(1, -48, 1, 0)
		end
		-- Second row: CRIT + DODGE (player-specific stats)
		local _pStatDefs2 = {
			{"CRIT", tostring(pStats.CritChance or 0) .. "%", THEME.GOLD},
			{"DODGE", tostring(pStats.DodgeChance or 0) .. "%", THEME.TEAL},
		}
		for _si, _sd in ipairs(_pStatDefs2) do
			local _pillW = 90
			local _pillGap = 6
			local _sx = 12 + (_si - 1) * (_pillW + _pillGap)
			local _sPill = makeFrame(pCard, tint(THEME.CARD_ALT, _sd[3], 0.22))
			_sPill.Position = UDim2.new(0, _sx, 0, _pStatY + 32)
			_sPill.Size = UDim2.new(0, _pillW, 0, 28)
			_sPill.BackgroundTransparency = 0.10
			addCorner(_sPill, 6)
			local _sLbl = makeLabel(_sPill, _sd[1], 15, _sd[3], FONT.DISPLAY, Enum.TextXAlignment.Left)
			_sLbl.Position = UDim2.new(0, 8, 0, 0)
			_sLbl.Size = UDim2.new(0, 40, 1, 0)
			local _sVal = makeLabel(_sPill, _sd[2], 16, THEME.TEXT, FONT.DISPLAY, Enum.TextXAlignment.Right)
			_sVal.Position = UDim2.new(0, 44, 0, 0)
			_sVal.Size = UDim2.new(1, -50, 1, 0)
		end

		-- Player avatar portrait (mirrors enemy portrait layout)
		local pPortraitSize = math.clamp(math.floor(combatAreaH * 0.15), 64, 120)
		local pPortraitY = _pStatY + 66
		if not _live._playerThumbnail then
			local ok, thumbUrl = pcall(function()
				return Players:GetUserThumbnailAsync(player.UserId,
					Enum.ThumbnailType.HeadShot, Enum.ThumbnailSize.Size150x150)
			end)
			_live._playerThumbnail = ok and thumbUrl or ""
		end
		local pPortrait = makeFrame(pCard, tint(THEME.CARD_ALT, THEME.BLUE, 0.20))
		pPortrait.Position = UDim2.new(0.5, -math.floor(pPortraitSize / 2), 0, pPortraitY)
		pPortrait.Size = UDim2.new(0, pPortraitSize, 0, pPortraitSize)
		addCorner(pPortrait, 8)
		addStroke(pPortrait, THEME.BLUE, 2)
		if _live._playerThumbnail ~= "" then
			local pPortImg = create("ImageLabel", {
				Name = "PlayerPortrait",
				Image = _live._playerThumbnail,
				Size = UDim2.new(1, 0, 1, 0),
				BackgroundTransparency = 1,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 3,
				Parent = pPortrait,
			})
			addCorner(pPortImg, 8)
		else
			local pPortLetter = pName:sub(1, 1):upper()
			local pPortLbl = makeLabel(pPortrait, pPortLetter,
				math.max(28, math.floor(pPortraitSize * 0.4)),
				tint(THEME.BLUE, THEME.WHITE, 0.30), FONT.DISPLAY, Enum.TextXAlignment.Center)
			pPortLbl.Size = UDim2.new(1, 0, 1, 0)
		end
		-- Kicker below portrait
		local pKicker = makeLabel(pCard, "PLAYER",
			14, THEME.BLUE, FONT.DISPLAY, Enum.TextXAlignment.Center)
		pKicker.Position = UDim2.new(0, 12, 0, pPortraitY + pPortraitSize + 4)
		pKicker.Size = UDim2.new(1, -24, 0, 18)

		-- statGridY anchors downstream buff/passive placement
		local statGridY = pPortraitY + pPortraitSize + 26

		-- Buff pills (below stat grid, max 4, 2-per-row)
		local activeBuff = false
		local buffCount  = 0
		for _, eff in ipairs(playerBuffs) do
			if eff.Type ~= "_Heal" then activeBuff = true; buffCount = buffCount + 1 end
		end
		if activeBuff then
			local BUFF_LBL = {
				Guarded="Guarded", Focused="Focused", Tempo="Tempo",
				Regeneration="Regen", Barrier="Barrier", DodgeUp="Dodge+",
			}
			local BUFF_DESC = {
				Guarded = "-30% DMG taken",
				Guard = "-30% DMG taken",
				Focused = "+CRIT chance",
				Tempo = "+SPD boost",
				Regeneration = "+7% HP/turn",
				Barrier = "Absorbs DMG",
				DodgeUp = "+Dodge chance",
				Berserk = "+50% DMG, -20% DEF",
				Poison = "DOT each turn",
				Burn = "DOT each turn",
				Bleed = "DOT each turn",
				Stun = "Skip next turn",
				Weaken = "-DMG dealt",
				Blind = "+Miss chance",
			}
			local buffStartY = statGridY
			local _bc = 0
			for _, eff in ipairs(playerBuffs) do
				if eff.Type ~= "_Heal" then
					_bc = _bc + 1
					if _bc > 4 then break end
					local bBase = BUFF_LBL[eff.Type] or eff.Type
					local bTxt  = bBase .. (eff.Turns and (" " .. eff.Turns .. "T") or "")
					local bDescTxt = BUFF_DESC[eff.Type] or ""
					local _bCol = (_bc - 1) % 2
					local _bRow = math.floor((_bc - 1) / 2)
					local _bPillBg = tint(THEME.CARD_ALT, THEME.BLUE, 0.28)
					local bPill = makeFrame(pCard, _bPillBg)
					addCorner(bPill, 8)
					bPill.Position = UDim2.new(0, 12 + _bCol * 116, 0, buffStartY + _bRow * 40)
					bPill.Size     = UDim2.new(0, 110, 0, 36)
					addStroke(bPill, tint(THEME.BLUE, THEME.BORDER, 0.50), 1)
					-- Gradient for depth
					local _bGrad = Instance.new("UIGradient")
					_bGrad.Rotation = 140
					_bGrad.Color = ColorSequence.new({
						ColorSequenceKeypoint.new(0, _bPillBg:Lerp(THEME.WHITE, 0.12)),
						ColorSequenceKeypoint.new(0.4, _bPillBg),
						ColorSequenceKeypoint.new(1, _bPillBg:Lerp(THEME.BG, 0.15)),
					})
					_bGrad.Transparency = NumberSequence.new({
						NumberSequenceKeypoint.new(0, 0.22),
						NumberSequenceKeypoint.new(0.5, 0.10),
						NumberSequenceKeypoint.new(1, 0.04),
					})
					_bGrad.Parent = bPill
					local bL = makeLabel(bPill, bTxt, 14, THEME.BLUE,
						FONT.DISPLAY, Enum.TextXAlignment.Center)
					bL.Position = UDim2.new(0, 0, 0, 2)
					bL.Size = UDim2.new(1, 0, 0, 16)
					if bDescTxt ~= "" then
						local bDL = makeLabel(bPill, bDescTxt, 14, THEME.SUB,
							FONT.BODY, Enum.TextXAlignment.Center)
						bDL.Position = UDim2.new(0, 2, 0, 18)
						bDL.Size = UDim2.new(1, -4, 0, 14)
						bDL.TextTruncate = Enum.TextTruncate.AtEnd
					end
				end
			end
		end

		-- Status effect overlays on player card (debuff-type buffs like Poison/Burn on player)
		local _playerStatusTypes = {Poison=true, Burn=true, Freeze=true, Stun=true, Bleed=true}
		for _, eff in ipairs(playerBuffs) do
			if _playerStatusTypes[eff.Type] then
				local overlayHandle = Animations.applyStatusOverlay(pCard, eff.Type)
				table.insert(_live._statusOverlays, overlayHandle)
			end
		end

		-- ── Active Passives display (below buffs, if any) ──
		local passiveStartY = statGridY + (activeBuff and (math.ceil(math.min(buffCount, 4) / 2) * 40 + 8) or 0)
		local activePassives = sess.ActivePassives or {}
		local passiveCount = 0
		for _ in pairs(activePassives) do passiveCount = passiveCount + 1 end
		if passiveCount > 0 then
			local PASSIVE_NAME = {
				TremorAura = "Tremor Aura", FrozenTouch = "Frozen Touch", ImpactEcho = "Impact Echo",
				DesertDrain = "Desert Drain", UndyingFlame = "Undying Flame", BleedResonance = "Bleed Res.",
				ShadowGrowth = "Shadow Growth", OceanShield = "Ocean Shield", AncientClarity = "Ancient Clarity",
				LightningSpeed = "Lightning Spd", SunGod = "Sun God", RocksEraPower = "Rocks Power",
				ConquerorPresence = "Conq. Presence", CooldownReduction = "CD Reduction",
				PerfectCut = "Perfect Cut",
			}
			local PASSIVE_DESC = {
				TremorAura = "20% Break on hit", FrozenTouch = "15% Slow on hit", ImpactEcho = "10% Expose on hit",
				DesertDrain = "10% lifesteal", UndyingFlame = "+1T Burn duration", BleedResonance = "+50% Bleed DMG",
				ShadowGrowth = "+2% DMG/DoT tick", OceanShield = "Start w/ barrier", AncientClarity = "Start w/ focus",
				LightningSpeed = "Always first", SunGod = "Survive lethal once", RocksEraPower = "Rebirth scaling",
				ConquerorPresence = "-DEF on start", CooldownReduction = "-1 CD per turn",
				PerfectCut = "Crits deal 2.25x (not 1.75x)",
			}
			local passiveTitleLbl = makeLabel(pCard, "PASSIVES", 16, THEME.GOLD, FONT.DISPLAY, Enum.TextXAlignment.Center)
			passiveTitleLbl.Position = UDim2.new(0.10, 0, 0, passiveStartY)
			passiveTitleLbl.Size = UDim2.new(0.80, 0, 0, 20)
			local _pi = 0
			for passiveType, _ in pairs(activePassives) do
				_pi = _pi + 1
				if _pi > 4 then break end
				local passiveName = PASSIVE_NAME[passiveType] or passiveType:gsub("(%u)", " %1"):sub(2)
				local passiveDesc = PASSIVE_DESC[passiveType] or ""
				local pPillBg = tint(THEME.CARD_ALT, THEME.GOLD, 0.22)
				local pPill = makeFrame(pCard, pPillBg)
				addCorner(pPill, 8)
				pPill.Position = UDim2.new(0.10, 0, 0, passiveStartY + 24 + (_pi - 1) * 48)
				pPill.Size = UDim2.new(0.80, 0, 0, 42)
				pPill.ClipsDescendants = true
				addStroke(pPill, tint(THEME.GOLD, THEME.BORDER, 0.40), 1)
				-- Gradient for depth
				local _ppGrad = Instance.new("UIGradient")
				_ppGrad.Rotation = 140
				_ppGrad.Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, pPillBg:Lerp(THEME.WHITE, 0.12)),
					ColorSequenceKeypoint.new(0.4, pPillBg),
					ColorSequenceKeypoint.new(1, pPillBg:Lerp(THEME.BG, 0.15)),
				})
				_ppGrad.Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 0.20),
					NumberSequenceKeypoint.new(0.5, 0.10),
					NumberSequenceKeypoint.new(1, 0.04),
				})
				_ppGrad.Parent = pPill
				-- Name (top line, 16px, gold, left-aligned)
				local pPillLbl = makeLabel(pPill, passiveName, 16, THEME.GOLD, FONT.DISPLAY, Enum.TextXAlignment.Left)
				pPillLbl.Position = UDim2.new(0, 10, 0, 4)
				pPillLbl.Size = UDim2.new(1, -20, 0, 18)
				-- Description (bottom line, 13px, soft, left-aligned — always visible)
				if passiveDesc ~= "" then
					local pDescLbl = makeLabel(pPill, passiveDesc, 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Left)
					pDescLbl.Position = UDim2.new(0, 10, 0, 22)
					pDescLbl.Size = UDim2.new(1, -20, 0, 16)
					pDescLbl.TextTruncate = Enum.TextTruncate.AtEnd
				end
			end
		end


		-- HP pulse at <30% (player) — red glow heartbeat on HP bar + card border
		if pHpPct < 0.30 and not isDone then
			-- Heartbeat speed: faster when lower HP (dramatic urgency)
			local _heartbeatDur = pHpPct < 0.10 and 0.4 or (pHpPct < 0.20 and 0.55 or 0.7)
			-- Red glow overlay inside HP track
			local _hpGlow = Instance.new("Frame")
			_hpGlow.Size = UDim2.fromScale(1, 1)
			_hpGlow.BackgroundColor3 = THEME.RED
			_hpGlow.BackgroundTransparency = 0.85
			_hpGlow.BorderSizePixel = 0
			_hpGlow.ZIndex = pTrack.ZIndex + 5
			_hpGlow.Parent = pTrack
			addCorner(_hpGlow, 999)
			TweenService:Create(_hpGlow,
				TweenInfo.new(_heartbeatDur, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
				{BackgroundTransparency = 0.55}):Play()
			-- Card border breathes red
			local _pCardStroke = pCard:FindFirstChildOfClass("UIStroke")
			if _pCardStroke then
				local _origStrokeColor = _pCardStroke.Color
				TweenService:Create(_pCardStroke,
					TweenInfo.new(_heartbeatDur, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
					{Color = THEME.RED, Thickness = _pCardStroke.Thickness + 1}):Play()
			end
			-- Critical HP (<10%): HP text flashes
			if pHpPct < 0.10 and pHpPctLbl then
				TweenService:Create(pHpPctLbl,
					TweenInfo.new(_heartbeatDur * 0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
					{TextColor3 = THEME.RED}):Play()
			end
		end

		-- OBSERVATION HAKI (inline at bottom of player card, only when unlocked)
		local obsLv = sess.ObservationLevel or 0
		if obsLv >= 10 and sess.NextEnemyMove then
			local obsLbl = makeLabel(pCard, "NEXT: " .. sess.NextEnemyMove, 14, THEME.PURPLE,
				FONT.DISPLAY, Enum.TextXAlignment.Center)
			obsLbl.Position = UDim2.new(0, 12, 1, -42)
			obsLbl.Size     = UDim2.new(1, -24, 0, 18)
			obsLbl.TextTruncate = Enum.TextTruncate.AtEnd
		end

		-- ── SCREEN VIGNETTE (HP-reactive danger edges) ──
		if sess.Status == "Ongoing" then
			Animations.showScreenVignette(pHpPct, _live)
		end

		-- ── IDLE CARD BREATHING (persistent — starts once, survives rebuilds) ──
		if sess.Status == "Ongoing" then
			local function _addBreathing(targetCard)
				if not (targetCard and targetCard.Parent) then return end
				local breathScale = targetCard:FindFirstChild("BreathScale")
				if not breathScale then
					breathScale = Instance.new("UIScale")
					breathScale.Name = "BreathScale"
					breathScale:SetAttribute("_style", true)
					breathScale.Parent = targetCard
					TweenService:Create(breathScale,
						TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
						{Scale = 1.008}):Play()
				end
			end
			_addBreathing(eCard)
			_addBreathing(pCard)
		end

		-- ── COMBAT ANIMATIONS (sequenced via timeline orchestrator) ──
		if _isNewRound and round > 0 then
			local _hasPlayerDmg = _prevPlayerHP and _prevPlayerHP > pCurHP and pCurHP > 0
			local _hasDodge = _logDodged and true or false
			local _hasEnemySkill = _enemySkill and true or false
			local _playerDmgToEnemy = (_prevEnemyHP and _prevEnemyHP > eCurHP) and (_prevEnemyHP - eCurHP) or 0
			local _lt = sess.Log and sess.Log[#sess.Log]
			local _ltxt = type(_lt) == "table" and (_lt.Text or "") or tostring(_lt or "")
			local _isCrit = _ltxt:find("CRIT") ~= nil
			-- Detect NEW debuffs applied this round (for status effect pops)
			local _newDebuffs = {}
			local _prevDebuffSet = _live._prevDebuffTypes or {}
			local _curDebuffSet = {}
			for _, eff in ipairs(enemyDebuffs) do
				_curDebuffSet[eff.Type] = true
				if not _prevDebuffSet[eff.Type] then
					table.insert(_newDebuffs, eff.Type)
				end
			end
			_live._prevDebuffTypes = _curDebuffSet
			playRoundTimeline({
				live = _live,
				round = round,
				animMult = _animMult,
				setCombatAnimating = ctx.setCombatAnimating,
				-- Cards
				pCard = pCard,
				eCard = eCard,
				-- Player attack data
				playerDmg = _playerDmgToEnemy,
				playerDmgPct = _playerDmgToEnemy / math.max(1, eMaxHP),
				playerIsCrit = _isCrit,
				eCurHP = eCurHP,
				-- Enemy attack data
				hasPlayerDmg = _hasPlayerDmg,
				playerReceivedDmg = _hasPlayerDmg and (_prevPlayerHP - pCurHP) or 0,
				playerReceivedDmgPct = _hasPlayerDmg and ((_prevPlayerHP - pCurHP) / math.max(1, pMaxHP)) or 0,
				hasDodge = _hasDodge,
				hasEnemySkill = _hasEnemySkill,
				enemySkill = _enemySkill,
				-- Heal
				healAmount = _logHealed,
				pMaxHP = pMaxHP,
				-- Status effect pops
				newDebuffs = _newDebuffs,
				-- References
				combatOverlay = _combatOverlay,
				shakeRoot = refs.ShakeRoot,
				page = page,
				combatY = combatY,
			})
		end

		-- ╔════════════════════════════════════════════════════════════╗
		-- ║  BOTTOM SECTION (200px, anchored to bottom of page)       ║
		-- ╚════════════════════════════════════════════════════════════╝
		local bottomY = pageH - BOTTOM_H

		-- ── DONE STATE ──
		if isDone then
			local resColor = isWon and THEME.GREEN or isLost and THEME.RED or THEME.AMBER
			local resText  = isWon and (ICON.Check .. " VICTORY!") or isLost and (ICON.Cross .. " FALLEN") or "DRAW"

			-- Side-by-side result: left = result card, right = rewards/stats
			local resLeftW = 0.5
			local resRightW = 0.5
			local resY = bottomY

			-- Boss loss: newspaper slides UP from below (Peak-End Rule)
			-- Guard: only for story fights (isBoss can be stale from shallow merge for dungeons)
			if isLost and isBoss and not isDungeon then
				local _nPaper = THEME.TAN                     -- parchment (thematic)
				local _nInk   = THEME.BG
				local _nBrn   = tint(THEME.BG, THEME.AMBER, 0.35) -- aged parchment border
				local _nBody  = tint(THEME.BG, THEME.AMBER, 0.20) -- aged parchment body text
				local news = makeCard(page, _nPaper, 8)
				news.Position = UDim2.new(0, 0, 0, resY + 220)
				news.Size     = UDim2.new(resLeftW, -(sideGap / 2), 0, BOTTOM_H)
				addStroke(news, _nBrn, 2)
				local nMast = makeLabel(news, "WORLD GOVERNMENT GAZETTE", 14,
					_nBrn:Lerp(_nBody, 0.40), FONT.DISPLAY, Enum.TextXAlignment.Center)
				nMast.Position = UDim2.new(0, 0, 0, 6); nMast.Size = UDim2.new(1, 0, 0, 12)
				local nDiv1 = makeFrame(news, _nBrn)
				nDiv1.Position = UDim2.new(0, 10, 0, 20); nDiv1.Size = UDim2.new(1, -20, 0, 2)
				nDiv1.BackgroundTransparency = 0
				local nHl1 = makeLabel(news, eName:upper() .. " REMAINS", 16,
					_nInk, FONT.DISPLAY, Enum.TextXAlignment.Center)
				nHl1.Position = UDim2.new(0, 6, 0, 26); nHl1.Size = UDim2.new(1, -12, 0, 20)
				local nHl2 = makeLabel(news, "UNDEFEATED", 24,
					_nInk, FONT.DISPLAY, Enum.TextXAlignment.Center)
				nHl2.Position = UDim2.new(0, 6, 0, 48); nHl2.Size = UDim2.new(1, -12, 0, 30)
				local nDiv2 = makeFrame(news, _nBrn)
				nDiv2.Position = UDim2.new(0, 10, 0, 82); nDiv2.Size = UDim2.new(1, -20, 0, 1)
				nDiv2.BackgroundTransparency = 0
				local nSub = makeLabel(news, arcName .. " \xe2\x80\x94 Repelled After " .. round .. " Rounds",
					14, _nBody, FONT.BODY, Enum.TextXAlignment.Center)
				nSub.Position = UDim2.new(0, 8, 0, 86); nSub.Size = UDim2.new(1, -16, 0, 24)
				nSub.TextWrapped = true
				local nBodyLbl = makeLabel(news,
					"Marines confirm the notorious enemy remains undefeated. Train harder and return stronger.",
					14, _nBody, FONT.BODY, Enum.TextXAlignment.Center)
				nBodyLbl.Position = UDim2.new(0, 10, 0, 112); nBodyLbl.Size = UDim2.new(1, -20, 0, 36)
				nBodyLbl.TextWrapped = true
				local nDiv3 = makeFrame(news, _nBrn)
				nDiv3.Position = UDim2.new(0, 10, 0, 152); nDiv3.Size = UDim2.new(1, -20, 0, 1)
				nDiv3.BackgroundTransparency = 0
				local nFoot = makeLabel(news, "TRAIN HARDER.  THE SEA NEVER FORGETS.", 14,
					_nBrn:Lerp(THEME.AMBER, 0.30), FONT.DISPLAY, Enum.TextXAlignment.Center)
				nFoot.Position = UDim2.new(0, 0, 0, 156); nFoot.Size = UDim2.new(1, 0, 0, 14)
				task.defer(function()
					TweenService:Create(news, TweenInfo.new(0.48, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
						{Position = UDim2.new(0, 0, 0, resY)}):Play()
				end)

				-- Auto-dismiss newspaper after 4 seconds + click-to-dismiss
				local _newsDismissed = false
				local function _dismissNewspaper()
					if _newsDismissed then return end
					_newsDismissed = true
					if news and news.Parent then
						TweenService:Create(news, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
							{Position = UDim2.new(0, 0, 0, resY + 220), BackgroundTransparency = 1}):Play()
						task.delay(0.38, function()
							if news and news.Parent then news.Visible = false end
						end)
					end
				end
				task.delay(4, _dismissNewspaper)
				local newsHitbox = Instance.new("TextButton")
				newsHitbox.BackgroundTransparency = 1
				newsHitbox.Text = ""
				newsHitbox.Size = UDim2.fromScale(1, 1)
				newsHitbox.ZIndex = 20
				newsHitbox.Parent = news
				newsHitbox.MouseButton1Click:Connect(_dismissNewspaper)

				-- Right panel: battle stats + tip + buttons for boss loss
				local rPanelY = 0
				local rPanel = makeCard(page, THEME.CARD, 8)
				rPanel.Position = UDim2.new(resRightW, sideGap / 2, 0, resY)
				rPanel.Size     = UDim2.new(resRightW, -(sideGap / 2), 0, BOTTOM_H)
				addStroke(rPanel, tint(THEME.RED, THEME.BORDER, 0.30), 1.5)

				local _pTot  = sess.TotalPlayerDamage or sess.PlayerDamageDealt or 0
				local _eTot  = sess.TotalEnemyDamage  or sess.EnemyDamageDealt  or 0
				local _crits = sess.CritCount         or sess.TotalCrits         or 0
				if _pTot == 0 and _eTot == 0 then
					for _, _lg in ipairs(sess.Log or {}) do
						local _ln = type(_lg) == "table" and (_lg.Text or "") or tostring(_lg)
						local _pd = _ln:match("You:.*%s(%d+)%s*dmg")
						if _pd then
							_pTot = _pTot + tonumber(_pd)
							if _ln:find("CRIT") then _crits = _crits + 1 end
						end
						local _ed = _ln:match("%s(%d+)%s*dmg%s*to you")
						if _ed then _eTot = _eTot + tonumber(_ed) end
					end
				end

				local bsHdr = makeLabel(rPanel, ICON.Fight .. " BATTLE STATS", 15, THEME.BLUE, FONT.DISPLAY)
				bsHdr.Position = UDim2.new(0, 12, 0, rPanelY + 6); bsHdr.Size = UDim2.new(1, -24, 0, 16)
				rPanelY = rPanelY + 24
				local bsData = {
					{"You dealt", fmt(_pTot) .. " dmg", THEME.BLUE},
					{"Took",      fmt(_eTot) .. " dmg", THEME.RED},
					{"Crits",     tostring(_crits),      THEME.GOLD},
				}
				for _bi, _br in ipairs(bsData) do
					local _bx = (_bi - 1) / 3
					local _bk = makeLabel(rPanel, _br[1], 14, THEME.SUB,
						FONT.BODY, Enum.TextXAlignment.Center)
					_bk.Position = UDim2.new(_bx, 4, 0, rPanelY); _bk.Size = UDim2.new(1/3, -8, 0, 14)
					local _bv = makeLabel(rPanel, _br[2], 16, _br[3],
						FONT.DISPLAY, Enum.TextXAlignment.Center)
					_bv.Position = UDim2.new(_bx, 4, 0, rPanelY + 14); _bv.Size = UDim2.new(1/3, -8, 0, 20)
				end
				rPanelY = rPanelY + 38

				local _tipTxt
				if eCurHP > 0 and eHpPct < 0.15 then
					_tipTxt = "So close! A few more levels could seal the deal."
				elseif round <= 3 then
					_tipTxt = "Overwhelmed fast. Focus on HP upgrades."
				else
					_tipTxt = "Tip: Upgrade Combat Manual for more damage."
				end
				local tipLbl = makeLabel(rPanel, _tipTxt,
					14, THEME.SUB, FONT.BODY, Enum.TextXAlignment.Center)
				tipLbl.Position = UDim2.new(0, 12, 0, rPanelY)
				tipLbl.Size     = UDim2.new(1, -24, 0, 32)
				tipLbl.TextWrapped = true
				rPanelY = rPanelY + 36

				local retryBtn = makePrimaryButton(rPanel, ICON.Arrow .. " Try Again", THEME.AMBER)
				retryBtn.Position = UDim2.new(0, 8, 0, rPanelY)
				retryBtn.Size     = UDim2.new(1, -16, 0, 40)
				retryBtn.MouseButton1Click:Connect(function()
					if refs.FireAction then
						refs.FireAction({Type = "InitFight", Arc = arcName, StageId = stageId, Repeat = true})
					end
				end)
				rPanelY = rPanelY + 44

				local selBtn = makeButton(rPanel, "Stage Select",
					tint(THEME.CARD_ALT, THEME.BLUE, 0.30), THEME.WHITE)
				selBtn.Position = UDim2.new(0, 8, 0, rPanelY)
				selBtn.Size     = UDim2.new(1, -16, 0, 36)
				selBtn.TextSize = 16; selBtn.Font = FONT.DISPLAY
				addStroke(selBtn, tint(THEME.BLUE, THEME.BORDER, 0.30), 1)
				selBtn.MouseButton1Click:Connect(function()
					ctx.setFightArc(nil)
					ctx.setFightStage(nil)
					if refs.FireAction then refs.FireAction({Type = "FleeCombat"}) end
				end)
			else
				-- Result card (left side)
				local hasFC  = isWon and stageData and stageData.FirstClear and not isDungeon
				local rCardH = BOTTOM_H
				local rCard  = makeHeroCard(page, resColor, 8)
				rCard.Position = UDim2.new(0, 0, 0, resY)
				rCard.Size     = UDim2.new(resLeftW, -(sideGap / 2), 0, 56)
				local rMain = makeLabel(rCard, resText, 32,
					resColor, FONT.DISPLAY, Enum.TextXAlignment.Center)
				rMain.Position = UDim2.new(0, 0, 0, 8); rMain.Size = UDim2.new(1, 0, 0, 36)
				if isWon then
					rMain.TextStrokeColor3 = THEME.GREEN
					rMain.TextStrokeTransparency = 0.20
				elseif isLost then
					rMain.TextStrokeColor3 = THEME.RED
					rMain.TextStrokeTransparency = 0.25
				end
				local rRnds = makeLabel(rCard, "Ended in " .. round .. " rounds",
					14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Center)
				rRnds.Position = UDim2.new(0, 0, 0, 48); rRnds.Size = UDim2.new(1, 0, 0, 16)
				if hasFC then
					local fcLbl = makeLabel(rCard, "FIRST CLEAR  \xe2\x80\x94  " .. stageData.FirstClear,
						14, THEME.GOLD, FONT.DISPLAY, Enum.TextXAlignment.Center)
					fcLbl.Position = UDim2.new(0, 10, 0, 68); fcLbl.Size = UDim2.new(1, -20, 0, 18)
					fcLbl.TextWrapped = true
					-- Hidden initially (Y=68 is outside the 56px initial card height)
					-- Revealed after card expansion tween completes (~0.34s)
					fcLbl.TextTransparency = 1
					task.delay(0.36, function()
						if fcLbl and fcLbl.Parent then
							TweenService:Create(fcLbl, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
								{TextTransparency = 0}):Play()
						end
					end)
				end
				if isLost then
					-- Dramatic defeat sequence (once per fight)
					if not _live._defeatFlashPlayed then
						_live._defeatFlashPlayed = true
						-- Phase 1: Red flash that lingers (not instant vanish)
						local defeatFlash = Instance.new("Frame")
						defeatFlash.Size = UDim2.fromScale(1, 1)
						defeatFlash.BackgroundColor3 = THEME.RED
						defeatFlash.BackgroundTransparency = 0.65
						defeatFlash.ZIndex = 100
						defeatFlash.BorderSizePixel = 0
						defeatFlash.Parent = page
						-- Slow fade (dramatic weight)
						TweenService:Create(defeatFlash, TweenInfo.new(0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
							BackgroundTransparency = 1,
						}):Play()
						task.delay(0.85, function()
							if defeatFlash and defeatFlash.Parent then defeatFlash:Destroy() end
						end)
						-- Phase 2: Screen shake on defeat
						if refs.ShakeRoot then
							Animations.proceduralShake(refs.ShakeRoot, 6, 5, 0.4)
						end
						-- Phase 3: Player card sinks slightly (defeat weight)
						if pCard and pCard.Parent then
							local _pOrigPos = pCard.Position
							TweenService:Create(pCard, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
								Position = UDim2.new(_pOrigPos.X.Scale, _pOrigPos.X.Offset, _pOrigPos.Y.Scale, _pOrigPos.Y.Offset + 8),
								BackgroundTransparency = 0.30,
							}):Play()
						end
					end
					local _tipTxt
					if eCurHP > 0 and eHpPct < 0.15 then
						_tipTxt = "So close! A few more levels could seal the deal."
					elseif round <= 3 then
						_tipTxt = "Overwhelmed fast. Focus on HP upgrades."
					else
						_tipTxt = "Tip: Upgrade Combat Manual for more damage."
					end
					local tipCard = makeCard(rCard, tint(THEME.CARD_ALT, THEME.AMBER, 0.15), 6)
					tipCard.Position = UDim2.new(0, 8, 0, 64)
					tipCard.Size     = UDim2.new(1, -16, 0, 42)
					addStroke(tipCard, tint(THEME.AMBER, THEME.BORDER, 0.30), 1)
					local tipLbl = makeLabel(tipCard, _tipTxt,
						14, THEME.SUB, FONT.BODY, Enum.TextXAlignment.Center)
					tipLbl.Position = UDim2.new(0, 6, 0, 2)
					tipLbl.Size     = UDim2.new(1, -12, 0, 38)
					tipLbl.TextWrapped = true
				end
				-- Guard all result animations against re-firing on page rebuild
				if not _live._resultAnimPlayed then
					_live._resultAnimPlayed = true
					task.defer(function()
						TweenService:Create(rCard, TweenInfo.new(0.34, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
							{Size = UDim2.new(resLeftW, -(sideGap / 2), 0, rCardH)}):Play()
					end)

					-- Enemy card death animation (dramatic kill effect)
					if isWon and eCard and eCard.Parent then
						task.delay(0.1, function()
							if not (eCard and eCard.Parent) then return end
							Animations.killEffect(eCard, bossAccent, math.random(-15, 15))
							Animations.showKillFlash(isBoss)
						end)
					end

					-- Victory burst particles after card expand (story fights only — dungeons have own particles)
					if isWon and not isDungeon then
						SFX.play("Fanfare")
						task.delay(0.35, function()
							if rCard and rCard.Parent then
								Animations.burstParticles(rCard, {
									Count = 18,
									Color = THEME.GOLD,
									ColorAlt = THEME.GREEN,
									MinSize = 4, MaxSize = 16,
									MinDist = 30, MaxDist = 120,
									Duration = 0.8,
								})
								Animations.proceduralShake(rCard, 6, 5, 0.5)
							end
						end)
						-- Second wave: white-gold sparkles
						task.delay(0.55, function()
							if rCard and rCard.Parent then
								Animations.burstParticles(rCard, {
									Count = 10,
									Color = THEME.WHITE:Lerp(THEME.GOLD, 0.25),
									MinSize = 3, MaxSize = 8,
									MinDist = 15, MaxDist = 70,
									Duration = 0.5,
								})
							end
						end)
						-- Gold full-screen flash (stronger, longer hold)
						local goldFlash = Instance.new("Frame")
						goldFlash.Size = UDim2.fromScale(1, 1)
						goldFlash.BackgroundColor3 = THEME.GOLD
						goldFlash.BackgroundTransparency = 0.65
						goldFlash.ZIndex = 100
						goldFlash.BorderSizePixel = 0
						goldFlash.Parent = page
						TweenService:Create(goldFlash, TweenInfo.new(0.45, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
							BackgroundTransparency = 1,
						}):Play()
						task.delay(0.50, function()
							if goldFlash and goldFlash.Parent then goldFlash:Destroy() end
						end)
						-- Victory text banner (slams in above result card)
						if _combatOverlay then
							local _vicBanner = Instance.new("TextLabel")
							_vicBanner.Text = "VICTORY"
							_vicBanner.TextSize = 56
							_vicBanner.Font = FONT.DISPLAY
							_vicBanner.TextColor3 = THEME.GOLD
							_vicBanner.TextStrokeColor3 = THEME.BG
							_vicBanner.TextStrokeTransparency = 0.05
							_vicBanner.BackgroundTransparency = 1
							_vicBanner.TextTransparency = 1
							_vicBanner.AnchorPoint = Vector2.new(0.5, 0.5)
							_vicBanner.Position = UDim2.new(0.5, 0, 0.35, 0)
							_vicBanner.Size = UDim2.new(0.80, 0, 0, 70)
							_vicBanner.ZIndex = 65
							_vicBanner.TextXAlignment = Enum.TextXAlignment.Center
							_vicBanner.Parent = _combatOverlay
							-- Slam in with scale
							local _vicScale = Instance.new("UIScale", _vicBanner)
							_vicScale.Scale = 1.6
							TweenService:Create(_vicBanner, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
								{TextTransparency = 0, TextStrokeTransparency = 0.05}):Play()
							TweenService:Create(_vicScale, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
								{Scale = 1.0}):Play()
							-- Fade out after 1.5s
							task.delay(1.5, function()
								if _vicBanner and _vicBanner.Parent then
									TweenService:Create(_vicBanner, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
										{TextTransparency = 1, TextStrokeTransparency = 1}):Play()
									task.delay(0.45, function()
										if _vicBanner and _vicBanner.Parent then _vicBanner:Destroy() end
									end)
								end
							end)
						end
					end
				else
					-- On rebuild, just set card to final size (no animation)
					rCard.Size = UDim2.new(resLeftW, -(sideGap / 2), 0, rCardH)
				end

				-- Right panel: battle stats + rewards + progress
				local rpCard = makeCard(page, THEME.CARD, 8)
				rpCard.Position = UDim2.new(resRightW, sideGap / 2, 0, resY)
				rpCard.Size     = UDim2.new(resRightW, -(sideGap / 2), 0, BOTTOM_H)
				addStroke(rpCard, tint(resColor, THEME.BORDER, 0.30), 1.5)

				local rpY = 0
				local _pTot  = sess.TotalPlayerDamage or sess.PlayerDamageDealt or 0
				local _eTot  = sess.TotalEnemyDamage  or sess.EnemyDamageDealt  or 0
				local _crits = sess.CritCount         or sess.TotalCrits         or 0
				if _pTot == 0 and _eTot == 0 then
					for _, _lg in ipairs(sess.Log or {}) do
						local _ln = type(_lg) == "table" and (_lg.Text or "") or tostring(_lg)
						local _pd = _ln:match("You:.*%s(%d+)%s*dmg")
						if _pd then
							_pTot = _pTot + tonumber(_pd)
							if _ln:find("CRIT") then _crits = _crits + 1 end
						end
						local _ed = _ln:match("%s(%d+)%s*dmg%s*to you")
						if _ed then _eTot = _eTot + tonumber(_ed) end
					end
				end

				local bsHdr = makeLabel(rpCard, ICON.Fight .. " BATTLE STATS", 15, THEME.BLUE, FONT.DISPLAY)
				bsHdr.Position = UDim2.new(0, 12, 0, rpY + 6); bsHdr.Size = UDim2.new(1, -24, 0, 16)
				rpY = rpY + 24
				local bsData = {
					{"You dealt", fmt(_pTot) .. " dmg", THEME.BLUE},
					{"Took",      fmt(_eTot) .. " dmg", THEME.RED},
					{"Crits",     tostring(_crits),      THEME.GOLD},
				}
				for _bi, _br in ipairs(bsData) do
					local _bx = (_bi - 1) / 3
					local _bk = makeLabel(rpCard, _br[1], 14, THEME.SUB,
						FONT.BODY, Enum.TextXAlignment.Center)
					_bk.Position = UDim2.new(_bx, 4, 0, rpY); _bk.Size = UDim2.new(1/3, -8, 0, 14)
					local _bv = makeLabel(rpCard, _br[2], 16, _br[3],
						FONT.DISPLAY, Enum.TextXAlignment.Center)
					_bv.Position = UDim2.new(_bx, 4, 0, rpY + 14); _bv.Size = UDim2.new(1/3, -8, 0, 20)
				end
				rpY = rpY + 38

				if isWon and not isDungeon then
					local _rBeli = sess.BeliEarned or (sess.Rewards and sess.Rewards.Beli) or 0
					local _rXP   = sess.XPEarned   or (sess.Rewards and sess.Rewards.XP)   or 0
					if _rBeli > 0 or _rXP > 0 then
						local rwHdr = makeLabel(rpCard, ICON.Bounty .. " REWARDS", 15, THEME.GOLD, FONT.DISPLAY)
						rwHdr.Position = UDim2.new(0, 12, 0, rpY); rwHdr.Size = UDim2.new(1, -24, 0, 16)
						rpY = rpY + 18
						local _rx = 0
						if _rBeli > 0 then
							local bL = makeLabel(rpCard, fmt(_rBeli) .. " Beli", 16, THEME.GOLD,
								FONT.DISPLAY, Enum.TextXAlignment.Center)
							bL.Position = UDim2.new(_rx, 8, 0, rpY); bL.Size = UDim2.new(0.5, -12, 0, 22)
							_rx = 0.5
						end
						if _rXP > 0 then
							local xL = makeLabel(rpCard, "+" .. fmt(_rXP) .. " XP", 16, THEME.BLUE,
								FONT.DISPLAY, Enum.TextXAlignment.Center)
							xL.Position = UDim2.new(_rx, 8, 0, rpY); xL.Size = UDim2.new(0.5, -12, 0, 22)
						end
						rpY = rpY + 26
					end
				end

				if isWon and not isDungeon then
					local _aCd = nil
					for _, _a in ipairs(PrototypeData.StoryArcs) do
						if _a.Arc == arcName then _aCd = _a; break end
					end
					if _aCd then
						local _aP = GameHelpers.getArcProg(State, arcName)
						local _hC = _aP and (_aP.HighestStageCleared or 0) or 0
						local _tS = 0
						for _k in pairs(_aCd.Stages) do if type(_k) == "number" then _tS = _tS + 1 end end
						local _rem = _tS - _hC
						local zTxt = _rem > 0
							and (_rem .. " stage" .. (_rem > 1 and "s" or "") .. " remaining")
							or ("Arc complete!")
						local zClr = _rem > 0 and THEME.AMBER or THEME.GREEN
						local zLbl = makeLabel(rpCard, zTxt, 14, zClr,
							FONT.BODY, Enum.TextXAlignment.Center)
						zLbl.Position = UDim2.new(0, 0, 0, rpY)
						zLbl.Size     = UDim2.new(1, 0, 0, 18)
						rpY = rpY + 22
					end
				end

				-- ── Dungeon post-fight actions (inside right panel — visible without scroll) ──
				if isDungeon then
					rpY = rpY + SPACING.sm
					local dungeonFloor = State.Combat.DungeonFloor or (dungeonRun and dungeonRun.Floor) or 0

					if isWon then
						local floorLbl = makeLabel(rpCard, "FLOOR " .. dungeonFloor .. " CLEARED!", 18, THEME.GOLD, FONT.DISPLAY, Enum.TextXAlignment.Center)
						floorLbl.Position = UDim2.new(0, 8, 0, rpY)
						floorLbl.Size     = UDim2.new(1, -16, 0, 24)
						rpY = rpY + 28

						-- Only play victory fanfare once per floor (guard against repeated rebuilds)
						local victoryKey = "dungeonVictory_" .. dungeonFloor
						if not _live[victoryKey] then
							_live[victoryKey] = true
							floorLbl.TextTransparency = 1
							TweenService:Create(floorLbl, TweenInfo.new(0.25 * _animMult, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
								{TextTransparency = 0}):Play()
							Animations.burstParticles(rpCard, {Count = 8, Color = THEME.GOLD, ColorAlt = THEME.AMBER, MinSize = 3, MaxSize = 10, MinDist = 20, MaxDist = 60, Duration = 0.5})
							SFX.play("Fanfare")
						end

						if dungeonAutoFight then
							if _live._dungeonAutoAdvancedFloor ~= dungeonFloor then
								_live._dungeonAutoAdvancedFloor = dungeonFloor
								task.delay(2.0, function()
									-- Bypass actionPending — fire directly to guarantee delivery
									-- Server validates ActiveRun + Active==false to prevent duplicates
									if refs._RE_Action then
										refs._RE_Action:FireServer({Type = "InitDungeonFight"})
									elseif refs.FireAction then
										refs.FireAction({Type = "InitDungeonFight"})
									end
								end)
							end
							local autoLbl = makeLabel(rpCard, "Auto-advancing...", 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Center)
							autoLbl.Position = UDim2.new(0, 8, 0, rpY)
							autoLbl.Size     = UDim2.new(1, -16, 0, 20)
						else
							local nxtBtn = Instance.new("TextButton")
							nxtBtn.Text = "Next Floor"
							nxtBtn.TextColor3 = THEME.WHITE
							nxtBtn.TextSize = 16; nxtBtn.Font = FONT.DISPLAY
							nxtBtn.BackgroundColor3 = THEME.GOLD
							nxtBtn.Position = UDim2.new(0, 8, 0, rpY)
							nxtBtn.Size     = UDim2.new(0.5, -12, 0, 44)
							nxtBtn.Parent = rpCard
							addCorner(nxtBtn, 8)
							addStroke(nxtBtn, tint(THEME.GOLD, THEME.WHITE, 0.30), 1.5)
							do
								local grad = Instance.new("UIGradient")
								grad.Rotation = 140
								grad.Transparency = NumberSequence.new({
									NumberSequenceKeypoint.new(0, 0.10),
									NumberSequenceKeypoint.new(0.5, 0.25),
									NumberSequenceKeypoint.new(1, 0.40),
								})
								grad.Parent = nxtBtn
							end
							nxtBtn.MouseButton1Click:Connect(function()
								-- Bypass actionPending for guaranteed delivery (server validates)
								if refs._RE_Action then
									refs._RE_Action:FireServer({Type = "InitDungeonFight"})
								elseif refs.FireAction then
									refs.FireAction({Type = "InitDungeonFight"})
								end
							end)

							local retreatBtn = Instance.new("TextButton")
							retreatBtn.Text = "Retreat"
							retreatBtn.TextColor3 = THEME.WHITE
							retreatBtn.TextSize = 16; retreatBtn.Font = FONT.DISPLAY
							retreatBtn.BackgroundColor3 = THEME.RED
							retreatBtn.Position = UDim2.new(0.5, 4, 0, rpY)
							retreatBtn.Size     = UDim2.new(0.5, -12, 0, 44)
							retreatBtn.Parent = rpCard
							addCorner(retreatBtn, 8)
							addStroke(retreatBtn, tint(THEME.RED, THEME.WHITE, 0.25), 1.5)
							do
								local grad = Instance.new("UIGradient")
								grad.Rotation = 140
								grad.Transparency = NumberSequence.new({
									NumberSequenceKeypoint.new(0, 0.10),
									NumberSequenceKeypoint.new(0.5, 0.25),
									NumberSequenceKeypoint.new(1, 0.40),
								})
								grad.Parent = retreatBtn
							end
							retreatBtn.MouseButton1Click:Connect(function()
								SFX.play("Click")
								-- Bypass actionPending for guaranteed delivery (server validates)
								if refs._RE_Action then
									refs._RE_Action:FireServer({Type = "RetreatDungeon"})
								elseif refs.FireAction then
									refs.FireAction({Type = "RetreatDungeon"})
								end
								-- Navigate to Dungeon page
								if refs.NavNavigate then refs.NavNavigate("Dungeon") end
							end)
						end
					elseif isLost then
						local defeatLbl = makeLabel(rpCard, "FLOOR " .. dungeonFloor .. " - DEFEATED", 16, THEME.RED, FONT.DISPLAY, Enum.TextXAlignment.Center)
						defeatLbl.Position = UDim2.new(0, 8, 0, rpY)
						defeatLbl.Size     = UDim2.new(1, -16, 0, 22)
						rpY = rpY + 26

						local accBeli, accBounty = 0, 0
						local accDrops = {}
						local accRerolls = {}
						if dungeonRun then
							accBeli = dungeonRun.AccumulatedBeli or 0
							accBounty = dungeonRun.AccumulatedBounty or 0
							accDrops = dungeonRun.AccumulatedDrops or {}
							accRerolls = dungeonRun.AccumulatedRerolls or {}
						end

						if accBeli > 0 or accBounty > 0 then
							local lootTxt = fmt(accBeli) .. " Beli  " .. fmt(accBounty) .. " Bounty"
							local lootLbl = makeLabel(rpCard, lootTxt, 14, THEME.GOLD, FONT.HEADING, Enum.TextXAlignment.Center)
							lootLbl.Position = UDim2.new(0, 8, 0, rpY)
							lootLbl.Size     = UDim2.new(1, -16, 0, 18)
							rpY = rpY + 22
						end

						if #accDrops > 0 then
							local dropLbl = makeLabel(rpCard, #accDrops .. " item" .. (#accDrops ~= 1 and "s" or "") .. " found", 14, THEME.TEAL, FONT.BODY, Enum.TextXAlignment.Center)
							dropLbl.Position = UDim2.new(0, 8, 0, rpY)
							dropLbl.Size     = UDim2.new(1, -16, 0, 18)
							rpY = rpY + 22
						end

						local rerollParts = {}
						for cat, count in pairs(accRerolls) do
							if count > 0 then table.insert(rerollParts, "+" .. count .. " " .. cat) end
						end
						if #rerollParts > 0 then
							local rerollLbl = makeLabel(rpCard, table.concat(rerollParts, "  "), 14, THEME.PURPLE, FONT.HEADING, Enum.TextXAlignment.Center)
							rerollLbl.Position = UDim2.new(0, 8, 0, rpY)
							rerollLbl.Size     = UDim2.new(1, -16, 0, 18)
							rpY = rpY + 22
						end

						rpY = rpY + 4

						-- Big RETREAT button (shown for both auto-fight and manual)
						local retreatLossBtn = Instance.new("TextButton")
						retreatLossBtn.Text = "RETREAT"
						retreatLossBtn.TextColor3 = THEME.WHITE
						retreatLossBtn.TextSize = 20; retreatLossBtn.Font = FONT.DISPLAY
						retreatLossBtn.BackgroundColor3 = THEME.RED
						retreatLossBtn.Position = UDim2.new(0, 8, 0, rpY)
						retreatLossBtn.Size     = UDim2.new(1, -16, 0, 52)
						retreatLossBtn.Parent = rpCard
						addCorner(retreatLossBtn, 8)
						addStroke(retreatLossBtn, tint(THEME.RED, THEME.WHITE, 0.25), 2)
						do
							local grad = Instance.new("UIGradient")
							grad.Rotation = 140
							grad.Transparency = NumberSequence.new({
								NumberSequenceKeypoint.new(0, 0.10),
								NumberSequenceKeypoint.new(0.5, 0.25),
								NumberSequenceKeypoint.new(1, 0.40),
							})
							grad.Parent = retreatLossBtn
						end
						retreatLossBtn.MouseButton1Click:Connect(function()
							SFX.play("Click")
							-- Fire retreat to server so run actually ends
							if refs._RE_Action then
								refs._RE_Action:FireServer({Type = "RetreatDungeon"})
							elseif refs.FireAction then
								refs.FireAction({Type = "RetreatDungeon"})
							end
							if refs.NavNavigate then refs.NavNavigate("Dungeon") end
						end)

						-- Auto-fight: auto-return after 1.5s
						if dungeonAutoFight then
							local autoLbl = makeLabel(rpCard, "Returning to dungeon...", 14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Center)
							autoLbl.Position = UDim2.new(0, 8, 0, rpY + 56)
							autoLbl.Size     = UDim2.new(1, -16, 0, 18)
							if _live._dungeonLossAutoReturnFloor ~= dungeonFloor then
								_live._dungeonLossAutoReturnFloor = dungeonFloor
								task.delay(1.5, function()
									if refs.NavNavigate then refs.NavNavigate("Dungeon") end
								end)
							end
						end
					end
				end
			end

			-- Action buttons (full width below result panels — story fights)
			local actionY = resY + BOTTOM_H + SPACING.sm
			if isDungeon then
				-- Dungeon actions handled inside rpCard above
			elseif not (isLost and isBoss) then
				if isWon then
					local contBtn = makePrimaryButton(page, ICON.Arrow .. " Next Stage", THEME.GOLD)
					contBtn.Position = UDim2.new(0, 0, 0, actionY)
					contBtn.Size     = UDim2.new(1, 0, 0, 52)
					contBtn.MouseButton1Click:Connect(function()
						ctx.setFightArc(nil)
						ctx.setFightStage(nil)
						if refs.FireAction then refs.FireAction({Type = "FleeCombat"}) end
					end)
					actionY = actionY + 52 + SPACING.sm
				end
				if isLost then
					local retryBtn = makePrimaryButton(page, ICON.Arrow .. " Try Again", THEME.AMBER)
					retryBtn.Position = UDim2.new(0, 0, 0, actionY)
					retryBtn.Size     = UDim2.new(1, 0, 0, 48)
					retryBtn.MouseButton1Click:Connect(function()
						if refs.FireAction then
							refs.FireAction({Type = "InitFight", Arc = arcName, StageId = stageId, Repeat = true})
						end
					end)
					actionY = actionY + 48 + SPACING.sm
				end
				local selBtn = makeButton(page, "Stage Select",
					tint(THEME.CARD_ALT, THEME.BLUE, 0.30), THEME.WHITE)
				selBtn.Position = UDim2.new(0, 0, 0, actionY)
				selBtn.Size     = UDim2.new(1, 0, 0, 44)
				selBtn.TextSize = 16; selBtn.Font = FONT.DISPLAY
				addStroke(selBtn, tint(THEME.BLUE, THEME.BORDER, 0.30), 1)
				selBtn.MouseButton1Click:Connect(function()
					ctx.setFightArc(nil)
					ctx.setFightStage(nil)
					if refs.FireAction then refs.FireAction({Type = "FleeCombat"}) end
				end)
			end

		-- ── ACTIVE COMBAT BOTTOM: Skills + Log + Flee ──
		else
			-- Determine best skill (always based on raw DMG, regardless of CD)
			local _allOnCD = #(sess.SkillNames or {}) > 0
			local _bestDmg = 0
			local _bestSkillName = nil
			for _, _sn in ipairs(sess.SkillNames or {}) do
				local _sk = GameHelpers.getSkillData(_sn)
				if _sk then
					if ((sess.Cooldowns and sess.Cooldowns[_sn]) or 0) == 0 then
						_allOnCD = false
					end
					if (_sk.DamagePercent or 0) > _bestDmg then
						_bestDmg = _sk.DamagePercent or 0
						_bestSkillName = _sn
					end
				end
			end

			-- ── SKILLS (left 65%) + LOG/FLEE/AUTO (right 35%) ────────────
			local skillNames = sess.SkillNames or {}
			local skillCount = #skillNames
			local skGap = 4
			local skRowH = math.floor(BOTTOM_H / 2 - 3)

			-- Page tracking for 5-6 skills
			local _hasPages = skillCount > 4
			if _hasPages and not _live._skillPage then _live._skillPage = 0 end
			local _skillPage = _hasPages and (_live._skillPage or 0) or 0
			local _totalPages = _hasPages and math.ceil(skillCount / 4) or 1
			local _pageStart = _skillPage * 4 + 1
			local _pageEnd = math.min(_pageStart + 3, skillCount)

			-- Build 4 slots in a 2x2 grid (left 65%)
			for _slot = 0, 3 do
				local _row = _slot < 2 and 0 or 1
				local _col = _slot % 2
				local _si = _pageStart + _slot
				local sName = (_si <= _pageEnd) and skillNames[_si] or nil
				local sk = sName and GameHelpers.getSkillData(sName) or nil

				local xOff = _col * 0.325
				local yOff = bottomY + _row * (skRowH + skGap)

				if sk then
					local cd   = (sess.Cooldowns and sess.Cooldowns[sName]) or 0
					local onCD = cd > 0
					local isBestSkill = (sName == _bestSkillName) and _bestDmg > 0

					-- Resolve rarity color from source style/weapon/haki
					local _skSourceRarity = nil
					local _rarCol = nil
					if sk.SourceType == "Style" then
						for _, _sp in ipairs(PrototypeData.Styles or {}) do
							if _sp.Name == sk.SourceName then _skSourceRarity = _sp.Rarity; break end
						end
					elseif sk.SourceType == "Weapon" then
						for _, _wp in ipairs(PrototypeData.Weapons or {}) do
							if _wp.Name == sk.SourceName then _skSourceRarity = _wp.Rarity; break end
						end
					elseif sk.SourceType == "Fruit" then
						for _, _fp in ipairs(PrototypeData.Fruits or {}) do
							if _fp.Name == sk.SourceName then _skSourceRarity = _fp.Rarity; break end
						end
					elseif sk.SourceType == "Bloodline" then
						for _, _bp in ipairs(PrototypeData.Bloodlines or {}) do
							if _bp.Name == sk.SourceName then _skSourceRarity = _bp.Rarity; break end
						end
					end
					-- Color: best=GOLD, rarity from pool, haki=type color, basic=Common
					if isBestSkill then
						_rarCol = THEME.GOLD
					elseif _skSourceRarity then
						_rarCol = THEME.RARITY[_skSourceRarity]
					elseif sk.SourceType == "Haki" then
						-- Haki skills use the haki type color
						if sk.SourceName == "Armament" then _rarCol = THEME.RED
						elseif sk.SourceName == "Observation" then _rarCol = THEME.PURPLE
						elseif sk.SourceName == "Conqueror" then _rarCol = THEME.GOLD
						else _rarCol = THEME.AMBER end
					else
						_rarCol = THEME.RARITY.Common  -- Punch, Jab, etc.
					end

					-- FULL rarity-colored card with gradient (NOT transparent)
					local skCardBase = onCD and tint(THEME.CARD, THEME.MUTED, 0.18) or tint(THEME.CARD, _rarCol, 0.35)
					local skCard = makeFrame(page, skCardBase)
					addCorner(skCard, 8)
					skCard.Position = UDim2.new(xOff, _col == 0 and 0 or skGap / 2, 0, yOff)
					skCard.Size     = UDim2.new(0.325, -skGap / 2, 0, skRowH)
					skCard.BackgroundTransparency = 0
					-- Rarity gradient (lighter top → base → darker bottom)
					local _skGradColor = onCD and THEME.MUTED or _rarCol
					local _skGrad = Instance.new("UIGradient")
					_skGrad.Rotation = 160
					_skGrad.Color = ColorSequence.new({
						ColorSequenceKeypoint.new(0, skCardBase:Lerp(_skGradColor, 0.40)),
						ColorSequenceKeypoint.new(0.35, skCardBase:Lerp(_skGradColor, 0.15)),
						ColorSequenceKeypoint.new(0.7, skCardBase),
						ColorSequenceKeypoint.new(1, skCardBase:Lerp(THEME.BG, 0.30)),
					})
					_skGrad.Transparency = NumberSequence.new(0)
					_skGrad.Parent = skCard
					-- Rarity-colored stroke
					local _skStrokeCol = onCD and THEME.MUTED or _rarCol:Lerp(THEME.WHITE, 0.20)
					addStroke(skCard, _skStrokeCol, isBestSkill and 2.5 or 1.5)
					-- Left accent strip (4px rarity-colored edge bar)
					local skStrip = Instance.new("Frame")
					skStrip.Name = "SkillStrip"
					skStrip.Size = UDim2.new(0, 4, 1, -8)
					skStrip.Position = UDim2.new(0, 0, 0, 4)
					skStrip.BackgroundColor3 = _rarCol
					skStrip.BackgroundTransparency = 0.08
					skStrip.BorderSizePixel = 0
					skStrip.ZIndex = skCard.ZIndex + 1
					skStrip.Parent = skCard
					addCorner(skStrip, 999)

					-- Type indicator bar (3px colored bar at top of card, driven by Tag)
					local _skTag = sk.Tag or "BASIC"
					local _tagColor = TAG_COLORS[_skTag] or TAG_COLORS.BASIC
					local _tagBar = Instance.new("Frame")
					_tagBar.Name = "TagBar"
					_tagBar.Size = UDim2.new(1, 0, 0, 3)
					_tagBar.Position = UDim2.new(0, 0, 0, 0)
					_tagBar.BackgroundColor3 = onCD and THEME.MUTED or _tagColor
					_tagBar.BackgroundTransparency = 0.15
					_tagBar.BorderSizePixel = 0
					_tagBar.ZIndex = skCard.ZIndex + 1
					_tagBar.Parent = skCard
					addCorner(_tagBar, 8)

					-- Skill content — vertically centered in card
					-- skRowH is ~147px. Content: name(28) + gap(6) + dmg(22) + gap(4) + effect(16) = ~76px
					-- Center offset: (skRowH - 76) / 2 ≈ 35px from top
					local _contentTop = math.max(12, math.floor((skRowH - 76) / 2))

					-- Skill name (24px DISPLAY, centered in card)
					local skNameLbl = makeLabel(skCard, sk.Name,
						24, onCD and THEME.MUTED or THEME.WHITE, FONT.DISPLAY,
						Enum.TextXAlignment.Center)
					skNameLbl.Position = UDim2.new(0, 14, 0, _contentTop)
					skNameLbl.Size     = UDim2.new(1, -28, 0, 28)
					skNameLbl.TextTruncate = Enum.TextTruncate.AtEnd

					-- Damage line (20px DISPLAY, centered)
					local dmgTxt = (sk.DamagePercent or 0) > 0 and (tostring(sk.DamagePercent) .. "% DMG") or "READY"
					local dmgClr = onCD and THEME.SOFT or (isBestSkill and THEME.GOLD or FIGHT_ACCENT)
					local dmgLbl = makeLabel(skCard, dmgTxt, 20, dmgClr, FONT.DISPLAY,
						Enum.TextXAlignment.Center)
					dmgLbl.Position = UDim2.new(0, 14, 0, _contentTop + 34)
					dmgLbl.Size     = UDim2.new(1, -28, 0, 22)

					-- Effect line (14px BODY, centered, truncated — short text only)
					local _hasEffect = sk.Effects and #sk.Effects > 0
					local _effectText = _hasEffect and (sk.Desc or sk.EffectText or "") or nil
					if _effectText and _effectText ~= "" then
						-- Let TextTruncate handle overflow naturally
						local effectLbl = makeLabel(skCard, _effectText, 15, THEME.SOFT, FONT.BODY,
							Enum.TextXAlignment.Center)
						effectLbl.Position = UDim2.new(0, 14, 0, _contentTop + 60)
						effectLbl.Size     = UDim2.new(1, -28, 0, 16)
						effectLbl.ClipsDescendants = true
						effectLbl.TextTruncate = Enum.TextTruncate.AtEnd
					end

					-- Cooldown overlay: large centered "CD: X" text + diagonal stripes
					if onCD then
						local cdOverlay = Instance.new("Frame")
						cdOverlay.Name = "CdOverlay"
						cdOverlay.Size = UDim2.fromScale(1, 1)
						cdOverlay.BackgroundColor3 = THEME.BG
						cdOverlay.BackgroundTransparency = 0.65
						cdOverlay.ZIndex = skCard.ZIndex + 3
						cdOverlay.ClipsDescendants = true
						cdOverlay.Parent = skCard
						addCorner(cdOverlay, 8)

						local cdBigLbl = makeLabel(cdOverlay, "CD: " .. tostring(cd),
							24, THEME.SOFT, FONT.DISPLAY, Enum.TextXAlignment.Center)
						cdBigLbl.Size = UDim2.fromScale(1, 1)
						cdBigLbl.ZIndex = cdOverlay.ZIndex + 1

						-- Diagonal stripe gradient
						local stripe = Instance.new("Frame")
						stripe.Size = UDim2.fromScale(1, 1)
						stripe.BackgroundTransparency = 1
						stripe.Parent = cdOverlay
						local stripeGrad = Instance.new("UIGradient")
						stripeGrad.Rotation = 45
						stripeGrad.Transparency = NumberSequence.new({
							NumberSequenceKeypoint.new(0, 0.92),
							NumberSequenceKeypoint.new(0.45, 0.92),
							NumberSequenceKeypoint.new(0.50, 0.70),
							NumberSequenceKeypoint.new(0.55, 0.92),
							NumberSequenceKeypoint.new(1, 0.92),
						})
						stripeGrad.Color = ColorSequence.new(THEME.BG)
						stripeGrad.Parent = stripe
					end

					-- Best skill shimmer sweep (UIGradient offset tween — idempotent, no flash on rebuild)
					if isBestSkill and not onCD then
						local _bestShim = Instance.new("Frame")
						_bestShim.Name = "BestShimmer"
						_bestShim.ClipsDescendants = true
						_bestShim.Size = UDim2.fromScale(1, 1)
						_bestShim.BackgroundColor3 = THEME.GOLD
						_bestShim.BackgroundTransparency = 0
						_bestShim.ZIndex = skCard.ZIndex + 2
						_bestShim.Parent = skCard
						addCorner(_bestShim, 8)
						local _bestShimGrad = Instance.new("UIGradient")
						_bestShimGrad.Rotation = 25
						_bestShimGrad.Transparency = NumberSequence.new({
							NumberSequenceKeypoint.new(0, 1),
							NumberSequenceKeypoint.new(0.45, 1),
							NumberSequenceKeypoint.new(0.50, 0.82),
							NumberSequenceKeypoint.new(0.55, 1),
							NumberSequenceKeypoint.new(1, 1),
						})
						_bestShimGrad.Offset = Vector2.new(-1.5, 0)
						_bestShimGrad.Parent = _bestShim
						TweenService:Create(_bestShimGrad,
							TweenInfo.new(10.0, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1, false),
							{Offset = Vector2.new(2.5, 0)}):Play()
					end

					-- Condition bonus active indicator (glow when debuff/buff condition is met)
					if not onCD and sk.ConditionBonus and sk.ConditionBonus.Any then
						local _condActive = false
						for _, cond in ipairs(sk.ConditionBonus.Any) do
							local _mapEntry = CONDITION_MAP[cond]
							if _mapEntry then
								if _mapEntry.source == "enemy" then
									for _, eff in ipairs(enemyDebuffs) do
										if eff.Type == _mapEntry.type then _condActive = true; break end
									end
								elseif _mapEntry.source == "self" then
									for _, eff in ipairs(playerBuffs) do
										if eff.Type == _mapEntry.type then _condActive = true; break end
									end
								end
							end
							-- Special non-debuff conditions
							if cond == "targetBelow40" and eHpPct < 0.40 then _condActive = true end
							if cond == "selfAbove70" and pHpPct > 0.70 then _condActive = true end
							if cond == "openerWon" and sess.OpenerWon then _condActive = true end
							if _condActive then break end
						end
						if _condActive then
							-- Accent glow overlay (breathing — uses Frame+UIGradient instead of 2nd UIStroke)
							local _condGlow = Instance.new("Frame")
							_condGlow.Name = "CondGlow"
							_condGlow.Size = UDim2.fromScale(1, 1)
							_condGlow.BackgroundColor3 = _rarCol:Lerp(THEME.WHITE, 0.30)
							_condGlow.BackgroundTransparency = 0.82
							_condGlow.ZIndex = skCard.ZIndex + 2
							_condGlow.BorderSizePixel = 0
							_condGlow.Parent = skCard
							addCorner(_condGlow, 8)
							-- Edge glow gradient (bright at edges, transparent center)
							local _condGrad = Instance.new("UIGradient")
							_condGrad.Transparency = NumberSequence.new({
								NumberSequenceKeypoint.new(0, 0.30),
								NumberSequenceKeypoint.new(0.25, 0.90),
								NumberSequenceKeypoint.new(0.75, 0.90),
								NumberSequenceKeypoint.new(1, 0.30),
							})
							_condGrad.Parent = _condGlow
							TweenService:Create(_condGlow,
								TweenInfo.new(1.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
								{BackgroundTransparency = 0.92}):Play()
							-- Append "+ BONUS" to damage line
							local _bonusLbl = makeLabel(skCard, "+ BONUS", 14, THEME.GOLD, FONT.DISPLAY,
								Enum.TextXAlignment.Right)
							_bonusLbl.Position = UDim2.new(0, 14, 0, _contentTop + 34)
							_bonusLbl.Size     = UDim2.new(1, -28, 0, 22)
						end
					end

					-- Interaction
					if onCD then
						local cdHb = Instance.new("TextButton")
						cdHb.BackgroundTransparency = 1
						cdHb.Text   = ""
						cdHb.Size   = UDim2.fromScale(1, 1)
						cdHb.ZIndex = 25
						cdHb.Parent = skCard
						cdHb.MouseButton1Click:Connect(function()
							SFX.play("Error")
						end)
					else
						local hb = Instance.new("TextButton")
						hb.BackgroundTransparency = 1
						hb.Text   = ""
						hb.Size   = UDim2.fromScale(1, 1)
						hb.ZIndex = 20
						hb.Parent = skCard

						-- Hover state (color brighten + subtle scale + stroke pop)
						local _skHoverScale = Instance.new("UIScale")
						_skHoverScale.Parent = skCard
						local _skHoverColor = skCardBase:Lerp(THEME.WHITE, 0.08)
						local _skStrokeInst = skCard:FindFirstChildOfClass("UIStroke")
						local _skStrokeBaseT = _skStrokeInst and _skStrokeInst.Transparency or 0
						if IS_PHONE then
							hb.InputBegan:Connect(function(inp)
								if inp.UserInputType == Enum.UserInputType.Touch then
									TweenService:Create(skCard, TweenInfo.new(0.06), {BackgroundColor3 = _skHoverColor}):Play()
									TweenService:Create(_skHoverScale, TweenInfo.new(0.06), {Scale = 1.015}):Play()
								end
							end)
							hb.InputEnded:Connect(function(inp)
								if inp.UserInputType == Enum.UserInputType.Touch then
									TweenService:Create(skCard, TweenInfo.new(0.15), {BackgroundColor3 = skCardBase}):Play()
									TweenService:Create(_skHoverScale, TweenInfo.new(0.15), {Scale = 1}):Play()
								end
							end)
						else
							hb.MouseEnter:Connect(function()
								TweenService:Create(skCard, TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {BackgroundColor3 = _skHoverColor}):Play()
								TweenService:Create(_skHoverScale, TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Scale = 1.015}):Play()
								if _skStrokeInst then
									TweenService:Create(_skStrokeInst, TweenInfo.new(0.12), {Transparency = math.max(0, _skStrokeBaseT - 0.10)}):Play()
								end
							end)
							hb.MouseLeave:Connect(function()
								TweenService:Create(skCard, TweenInfo.new(0.16, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {BackgroundColor3 = skCardBase}):Play()
								TweenService:Create(_skHoverScale, TweenInfo.new(0.16, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {Scale = 1}):Play()
								if _skStrokeInst then
									TweenService:Create(_skStrokeInst, TweenInfo.new(0.16), {Transparency = _skStrokeBaseT}):Play()
								end
							end)
						end

						local _skOrigBG = skCard.BackgroundColor3
						local _skDarkBG = _skOrigBG:Lerp(THEME.BG, 0.25)
						hb.MouseButton1Down:Connect(function()
							if not ctx.getCombatAnimating() then
								TweenService:Create(skCard, TweenInfo.new(0.06, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
									{Size = UDim2.new(0.325, -skGap / 2, 0, skRowH - 4), BackgroundColor3 = _skDarkBG}):Play()
							end
						end)
						hb.MouseButton1Up:Connect(function()
							TweenService:Create(skCard,
								TweenInfo.new(0.10, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
								{Size = UDim2.new(0.325, -skGap / 2, 0, skRowH), BackgroundColor3 = _skOrigBG}):Play()
						end)

						local capName = sk.Name
						local capTag = sk.Tag or "BASIC"
						hb.MouseButton1Click:Connect(function()
							if ctx.getCombatAnimating() then return end
							_live._lastUsedSkillName = capName
							_live._lastUsedSkillTag = capTag
							_live._lastUsedSkillSourceType = sk.SourceType or "Basic"
							_live._lastUsedSkillSourceName = sk.SourceName or ""
							_live._lockId = (_live._lockId or 0) + 1
							local myLockId = _live._lockId
							ctx.setCombatAnimating(true)
							task.delay(3, function()
								if _live._lockId == myLockId then
									ctx.setCombatAnimating(false)
								end
							end)
							skCard.BackgroundTransparency = 0.5
							local turnType = (State.Combat and State.Combat.IsDungeon)
								and "DungeonTakeTurn" or "TakeTurn"
							refs.FireAction({Type = turnType, SkillName = capName})
						end)
					end
				else
					-- Empty slot
					local emptyCard = makeFrame(page, THEME.CARD)
				addCorner(emptyCard, 8)
					emptyCard.Position = UDim2.new(xOff, _col == 0 and 0 or skGap / 2, 0, yOff)
					emptyCard.Size     = UDim2.new(0.325, -skGap / 2, 0, skRowH)
					emptyCard.BackgroundTransparency = 0.35
					addStroke(emptyCard, THEME.MUTED, 1)
					local emptyLbl = makeLabel(emptyCard, "No skill equipped",
						15, THEME.MUTED, FONT.BODY, Enum.TextXAlignment.Center)
					emptyLbl.Size = UDim2.new(1, 0, 1, 0)
				end
			end

			-- Page indicator for 5-6 skills (bottom-right of skills area)
			if _hasPages then
				-- Compact page switcher: ◀ 1/2 ▶ centered above skills, no background box
				local pgY = bottomY - 26
				local pgCenterX = 0.325  -- center of the 65% skill area

				local prevBtn = create("TextButton", {
					Text = "◀", TextColor3 = _skillPage > 0 and THEME.WHITE or THEME.MUTED,
					TextSize = 16, Font = FONT.DISPLAY,
					BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0),
					Size = UDim2.new(0, 24, 0, 22),
					Position = UDim2.new(pgCenterX, -28, 0, pgY),
					ZIndex = 19, Parent = page,
				})
				prevBtn.MouseButton1Click:Connect(function()
					if _skillPage > 0 then
						SFX.play("Click")
						_live._skillPage = _skillPage - 1
						if refs.RefreshCurrent then refs.RefreshCurrent() end
					end
				end)

				local pgLbl = makeLabel(page, tostring(_skillPage + 1) .. "/" .. tostring(_totalPages),
					16, THEME.TEXT, FONT.DISPLAY, Enum.TextXAlignment.Center, Enum.TextYAlignment.Center)
				pgLbl.AnchorPoint = Vector2.new(0.5, 0)
				pgLbl.Position = UDim2.new(pgCenterX, 0, 0, pgY)
				pgLbl.Size = UDim2.new(0, 50, 0, 22)
				pgLbl.ZIndex = 19

				local nextBtn = create("TextButton", {
					Text = "▶", TextColor3 = (_skillPage < _totalPages - 1) and THEME.WHITE or THEME.MUTED,
					TextSize = 16, Font = FONT.DISPLAY,
					BackgroundTransparency = 1,
					Size = UDim2.new(0, 24, 0, 22),
					Position = UDim2.new(pgCenterX, 28, 0, pgY),
					ZIndex = 19, Parent = page,
				})
				nextBtn.MouseButton1Click:Connect(function()
					if _skillPage < _totalPages - 1 then
						SFX.play("Click")
						_live._skillPage = _skillPage + 1
						if refs.RefreshCurrent then refs.RefreshCurrent() end
					end
				end)
			end

			-- All-on-cooldown overlay (covers left 65% skills area)
			if _allOnCD then
				local cdW = makeFrame(page, tint(THEME.CARD_ALT, THEME.AMBER, 0.24))
			addCorner(cdW, 8)
				cdW.Position = UDim2.new(0, 0, 0, bottomY)
				cdW.Size     = UDim2.new(0.65, -skGap, 0, BOTTOM_H)
				cdW.ZIndex   = 15
				addStroke(cdW, tint(THEME.AMBER, THEME.BORDER, 0.55), 1.5)
				local cdL = makeLabel(cdW, "All skills on cooldown",
					18, THEME.AMBER, FONT.DISPLAY, Enum.TextXAlignment.Center)
				cdL.Position = UDim2.new(0, 0, 0.25, 0)
				cdL.Size = UDim2.new(1, 0, 0, 24)
				local skipBtn = makeButton(cdW, "SKIP TURN", tint(THEME.CARD_ALT, FIGHT_ACCENT, 0.30), THEME.WHITE)
				skipBtn.Position = UDim2.new(0.25, 0, 0.50, 0)
				skipBtn.Size     = UDim2.new(0.50, 0, 0, 40)
				skipBtn.TextSize = 16; skipBtn.Font = FONT.DISPLAY
				skipBtn.ZIndex   = 16
				addCorner(skipBtn, 6)
				addStroke(skipBtn, tint(FIGHT_ACCENT, THEME.BORDER, 0.40), 1)
				local _skipFired = false
				skipBtn.MouseButton1Click:Connect(function()
					if _skipFired then return end
					_skipFired = true
					local turnType = (State.Combat and State.Combat.IsDungeon) and "DungeonTakeTurn" or "TakeTurn"
					refs.FireAction({Type = turnType, SkillName = "__skip__"})
				end)
			end

			-- ── RIGHT PANEL (35%): Log + Flee + Auto ──────────────────────
			local rightX = 0.65
			local rightGap = skGap
			local fleeH = 48
			local autoH = isDungeon and 44 or 0
			local logH = BOTTOM_H - fleeH - autoH - (isDungeon and rightGap * 2 or rightGap)

			-- Combat Log (ScrollingFrame — fills full right panel height)
			local logCard = Instance.new("ScrollingFrame")
			logCard.Name = "CombatLog"
			logCard.BackgroundColor3 = tint(THEME.CARD_ALT, THEME.BG, 0.20)
			logCard.BackgroundTransparency = 0.30
			logCard.BorderSizePixel = 0
			logCard.Position = UDim2.new(rightX, 0, 0, bottomY)
			logCard.Size = UDim2.new(1 - rightX, 0, 0, logH)
			logCard.ScrollBarThickness = 3
			logCard.ScrollBarImageColor3 = THEME.SUB
			logCard.AutomaticCanvasSize = Enum.AutomaticSize.Y
			logCard.CanvasSize = UDim2.new(0, 0, 0, 0)
			logCard.ClipsDescendants = true
			logCard.Parent = page
			addCorner(logCard, 6)
			do
				local grad = Instance.new("UIGradient")
				grad.Rotation = 140
				grad.Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 0.10),
					NumberSequenceKeypoint.new(0.5, 0.25),
					NumberSequenceKeypoint.new(1, 0.40),
				})
				grad.Parent = logCard
			end

			-- Left accent strip (4px)
			local logStrip = Instance.new("Frame")
			logStrip.Name = "LogAccent"
			logStrip.Size = UDim2.new(0, 4, 1, 0)
			logStrip.Position = UDim2.new(0, 0, 0, 0)
			logStrip.BackgroundColor3 = FIGHT_ACCENT
			logStrip.BackgroundTransparency = 0.30
			logStrip.BorderSizePixel = 0
			logStrip.ZIndex = logCard.ZIndex + 1
			logStrip.Parent = logCard

			-- Layout for log entries
			local _logLayout = Instance.new("UIListLayout")
			_logLayout.FillDirection = Enum.FillDirection.Vertical
			_logLayout.SortOrder = Enum.SortOrder.LayoutOrder
			_logLayout.Padding = UDim.new(0, 2)
			_logLayout.Parent = logCard
			local _logPad = Instance.new("UIPadding")
			_logPad.PaddingLeft = UDim.new(0, 10)
			_logPad.PaddingRight = UDim.new(0, 4)
			_logPad.PaddingTop = UDim.new(0, 4)
			_logPad.PaddingBottom = UDim.new(0, 4)
			_logPad.Parent = logCard

			-- Show ALL log entries (auto-scrolls to bottom)
			local logEntries = sess.Log or {}
			if #logEntries > 0 then
				local _prevLogRound = nil
				local _logOrder = 0
				for _li, _entry in ipairs(logEntries) do
					-- Detect round boundaries and insert visual separator
					local _entryRound = type(_entry) == "table" and _entry.Round or nil
					if _entryRound and _prevLogRound and _entryRound ~= _prevLogRound then
						_logOrder = _logOrder + 1
						local _sep = Instance.new("Frame")
						_sep.Name = "RoundSep"
						_sep.Size = UDim2.new(1, -8, 0, 1)
						_sep.BackgroundColor3 = FIGHT_ACCENT
						_sep.BackgroundTransparency = 0.60
						_sep.BorderSizePixel = 0
						_sep.LayoutOrder = _logOrder
						_sep.Parent = logCard
					end
					if _entryRound then _prevLogRound = _entryRound end

					local _lText = type(_entry) == "table" and (_entry.Text or "") or tostring(_entry)
					_lText = _lText:gsub(" %- ", " | ")
					local _isCrit  = _lText:find("CRIT")
					local _isDodge = _lText:find("DODGE")
					local _isHeal  = _lText:find("heals")
					local _isPlayerDmg = _lText:find("You:") and _lText:find("dmg")
					local _isEnemyDmg  = not _lText:find("You:") and _lText:find("dmg")
					local _lClr = _isCrit and THEME.GOLD
						or _isDodge and THEME.PURPLE
						or _isHeal and THEME.GREEN
						or _isPlayerDmg and THEME.GREEN
						or _isEnemyDmg and THEME.RED
						or _lText:find("You:") and THEME.GREEN
						or (not _lText:find("You:") and _lText:find(":")) and THEME.RED
						or THEME.SOFT
					local _lFont = (_isCrit or _isDodge or _isHeal) and FONT.DISPLAY or FONT.BODY
					_logOrder = _logOrder + 1
					local _lLbl = makeLabel(logCard, _lText, 14, _lClr,
						_lFont, Enum.TextXAlignment.Left, Enum.TextYAlignment.Center, true)
					_lLbl.Size = UDim2.new(1, 0, 0, 22)
					_lLbl.LayoutOrder = _logOrder
					_lLbl.TextTruncate = Enum.TextTruncate.AtEnd
				end
				-- Auto-scroll to bottom (newest entries)
				task.defer(function()
					if logCard and logCard.Parent then
						logCard.CanvasPosition = Vector2.new(0, logCard.AbsoluteCanvasSize.Y)
					end
				end)
			elseif round == 0 then
				local promptLbl = makeLabel(logCard, "Choose your opening move.",
					14, THEME.SOFT, FONT.BODY, Enum.TextXAlignment.Center)
				promptLbl.Size = UDim2.new(1, 0, 1, 0)
			end

			-- Flee button (full 35% width, below log — solid RED, visible)
			local fleeY = bottomY + logH + rightGap
			local fleeText = isDungeon and "RETREAT" or "RETREAT"
			local fleeBg = tint(THEME.RED, THEME.BG, 0.35)
			local flee = create("TextButton", {
				Text = fleeText,
				BackgroundColor3 = fleeBg,
				BackgroundTransparency = 0.05,
				TextColor3 = THEME.WHITE,
				Font = FONT.DISPLAY,
				TextSize = 16,
				AutoButtonColor = false,
				BorderSizePixel = 0,
				Position = UDim2.new(rightX, 0, 0, fleeY),
				Size = UDim2.new(1 - rightX, 0, 0, fleeH),
				Parent = page,
			})
			addCorner(flee, 8)
			addStroke(flee, THEME.RED, 1.5)
			-- Gradient for depth
			local _fleeGrad = Instance.new("UIGradient")
			_fleeGrad.Rotation = 140
			_fleeGrad.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, fleeBg:Lerp(THEME.WHITE, 0.10)),
				ColorSequenceKeypoint.new(0.4, fleeBg),
				ColorSequenceKeypoint.new(1, fleeBg:Lerp(THEME.BG, 0.20)),
			})
			_fleeGrad.Parent = flee
			-- Hover feedback
			flee.MouseEnter:Connect(function()
				TweenService:Create(flee, TweenInfo.new(0.10), {
					BackgroundColor3 = tint(THEME.RED, THEME.BG, 0.20),
				}):Play()
			end)
			flee.MouseLeave:Connect(function()
				TweenService:Create(flee, TweenInfo.new(0.15), {
					BackgroundColor3 = fleeBg,
				}):Play()
			end)
			flee.MouseButton1Click:Connect(function()
				if isDungeon then
					if refs.ShowModal then
						refs.ShowModal("Retreat?", "You will keep accumulated loot but end this run.", "Retreat", function()
							if refs.FireAction then refs.FireAction({Type = "RetreatDungeon"}) end
						end)
						return
					end
					if refs.FireAction then refs.FireAction({Type = "RetreatDungeon"}) end
				else
					if refs.ShowModal then
						refs.ShowModal("Flee Battle?", "You will lose any accumulated rewards and your win streak will reset.", "Flee", function()
							if refs.FireAction then refs.FireAction({Type = "FleeCombat"}) end
						end)
						return
					end
					if refs.FireAction then refs.FireAction({Type = "FleeCombat"}) end
				end
			end)

			-- Auto-Fight toggle (dungeon only, below flee)
			if isDungeon then
				local autoY = fleeY + fleeH + rightGap
				local afIsOn = dungeonAutoFight
				local afBg = afIsOn and THEME.GREEN or THEME.SHELL
				local afTextClr = afIsOn and THEME.WHITE or THEME.SOFT
				local afBtn = Instance.new("TextButton")
				afBtn.Text = afIsOn and "AUTO: ON" or "AUTO: OFF"
				afBtn.TextColor3 = afTextClr
				afBtn.TextSize = 16; afBtn.Font = FONT.DISPLAY
				afBtn.BackgroundColor3 = afBg
				afBtn.Position = UDim2.new(rightX, 0, 0, autoY)
				afBtn.Size     = UDim2.new(1 - rightX, 0, 0, autoH)
				afBtn.Parent = page
				addCorner(afBtn, 6)
				addStroke(afBtn, afIsOn and tint(THEME.GREEN, THEME.WHITE, 0.30) or tint(THEME.SHELL, THEME.BORDER, 0.30), 1.5)
				do
					local grad = Instance.new("UIGradient")
					grad.Rotation = 140
					grad.Transparency = NumberSequence.new({
						NumberSequenceKeypoint.new(0, 0.10),
						NumberSequenceKeypoint.new(0.5, 0.25),
						NumberSequenceKeypoint.new(1, 0.40),
					})
					grad.Parent = afBtn
				end
				afBtn.MouseButton1Click:Connect(function()
					SFX.play("Click")
					if refs.FireAction then refs.FireAction({Type = "ToggleAutoFight"}) end
				end)

				-- Spinning indicator when auto-fight is active
				if afIsOn then
					local spinFrame = Instance.new("Frame")
					spinFrame.Name = "AutoSpinFrame"
					spinFrame.Size = UDim2.fromOffset(12, 12)
					spinFrame.Position = UDim2.new(0, 4, 0.5, -6)
					spinFrame.BackgroundTransparency = 1
					spinFrame.ZIndex = afBtn.ZIndex + 1
					spinFrame.Parent = afBtn
					local spinner = Instance.new("Frame")
					spinner.Name = "AutoSpinner"
					spinner.Size = UDim2.fromOffset(5, 5)
					spinner.Position = UDim2.new(0.5, -2, 0, -2)
					spinner.BackgroundColor3 = THEME.WHITE
					spinner.BorderSizePixel = 0
					spinner.ZIndex = afBtn.ZIndex + 1
					spinner.Parent = spinFrame
					addCorner(spinner, 999)
					TweenService:Create(spinFrame, TweenInfo.new(1.5, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), {
						Rotation = 360,
					}):Play()
				end
			end

			-- ── AUTO-FIGHT SKILL SELECTION (dungeon only) ──
			if isDungeon and dungeonAutoFight and not isDone and not _allOnCD and not ctx.getCombatAnimating() then
				if not _live._autoFightFired or _live._autoFightFiredRound ~= round then
					_live._autoFightFired = true
					_live._autoFightFiredRound = round
					local _bestAutoSkill = nil
					for _, _sn in ipairs(sess.SkillNames or {}) do
						local _sk = GameHelpers.getSkillData(_sn)
						if _sk and ((sess.Cooldowns and sess.Cooldowns[_sn]) or 0) == 0 then
							if not _bestAutoSkill or (_sk.DamagePercent or 0) > (GameHelpers.getSkillData(_bestAutoSkill).DamagePercent or 0) then
								_bestAutoSkill = _sn
							end
						end
					end
					if _bestAutoSkill then
						-- Wait for timeline to complete before auto-firing next turn
						local _afDelay = math.max(0.9, 1.35 * _animMult + 0.15)
						task.delay(_afDelay, function()
							-- Save skill tag for timeline profiles
							local _afSk = GameHelpers.getSkillData(_bestAutoSkill)
							_live._lastUsedSkillName = _bestAutoSkill
							_live._lastUsedSkillTag = _afSk and _afSk.Tag or "BASIC"
							_live._lastUsedSkillSourceType = _afSk and _afSk.SourceType or "Basic"
							_live._lastUsedSkillSourceName = _afSk and _afSk.SourceName or ""
							_live._lockId = (_live._lockId or 0) + 1
							local _afLockId = _live._lockId
							ctx.setCombatAnimating(true)
							task.delay(3, function()
								if _live._lockId == _afLockId then
									ctx.setCombatAnimating(false)
								end
							end)
							if refs._RE_Action then
								refs._RE_Action:FireServer({Type = "DungeonTakeTurn", SkillName = _bestAutoSkill})
							elseif refs.FireAction then
								refs.FireAction({Type = "DungeonTakeTurn", SkillName = _bestAutoSkill})
							end
						end)
					end
				end
			end

			-- Auto-fight skip turn when all on cooldown
			if isDungeon and dungeonAutoFight and not isDone and _allOnCD and not ctx.getCombatAnimating() then
				if not _live._autoSkipFired or _live._autoSkipFiredRound ~= round then
					_live._autoSkipFired = true
					_live._autoSkipFiredRound = round
					task.delay(1.0, function()
						if refs._RE_Action then
							refs._RE_Action:FireServer({Type = "DungeonTakeTurn", SkillName = "__skip__"})
						elseif refs.FireAction then
							refs.FireAction({Type = "DungeonTakeTurn", SkillName = "__skip__"})
						end
					end)
				end
			end
		end

		refs.FightLogScroll = nil
		refs.FightLogList   = nil
		unfreezeCanvas(page)
		-- Restore combat scroll position after layout settles
		task.defer(function()
			page.CanvasPosition = Vector2.new(0, _live.fightScrollY or 0)
		end)
		return
	end

	-- ══════════════════════════════════════════════════════════════════
	-- PRE-COMBAT: WANTED BOARD (2-column PC layout)
	-- ══════════════════════════════════════════════════════════════════
	local arc      = ctx.getFightArc() or State.Story.CurrentArc
	local stageNum = ctx.getFightStage() or State.Story.CurrentStage

	local currentArcData = nil
	local arcIdx         = 1
	for _i, a in ipairs(PrototypeData.StoryArcs) do
		if a.Arc == arc then currentArcData = a; arcIdx = _i; break end
	end
	local totalArcs = #PrototypeData.StoryArcs

	local stageKeys = {}
	if currentArcData then
		for k in pairs(currentArcData.Stages) do
			if type(k) == "number" then table.insert(stageKeys, k) end
		end
		table.sort(stageKeys)
	end
	local totalStages    = #stageKeys
	local arcProg        = GameHelpers.getArcProg(State, arc)
	local highestCleared = arcProg and (arcProg.HighestStageCleared or 0) or 0

	local nextAvailableKey = nil
	for _, sk in ipairs(stageKeys) do
		if sk > highestCleared then nextAvailableKey = sk; break end
	end
	if not ctx.getFightStage() then
		stageNum = nextAvailableKey or (stageKeys[#stageKeys] or 1)
	end

	local playerDmg = State.Stats and State.Stats.Damage or 0
	local playerHP  = State.Stats and State.Stats.MaxHP  or 0
	local Y = 0

	CombatView.close()
	-- Sea Chart (SeaChart.lua, redesign board SeaChart.dc.html); fight start keeps the boss intro flow
	local function startFight(selectedSD, stageNum, isRepeat)
		local sBoss = selectedSD.IsBoss or false
		local function _fireInitFight()
			local _action = {Type = "InitFight", Arc = arc, StageId = stageNum, Repeat = isRepeat}
			if refs._RE_Action then
				refs._RE_Action:FireServer(_action)
			elseif refs.FireAction then
				refs.FireAction(_action)
			end
			task.delay(0.3, function() if refs.RefreshCurrent then refs.RefreshCurrent() end end)
		end
		if sBoss then
			local _bKey = (arc or "") .. "_" .. tostring(stageNum)
			-- Only show boss entrance the very first time ever (persists across rebirths)
			local seenPermanent = State.Flags and State.Flags.SeenBossIntros and State.Flags.SeenBossIntros[_bKey]
			if not seenPermanent then
				_live.bossEntrancePlayed = _live.bossEntrancePlayed or {}
				if not _live.bossEntrancePlayed[_bKey] then
					_live.bossEntrancePlayed[_bKey] = true
					local _introText = nil
					if selectedSD.BossIntro and selectedSD.BossIntro ~= "" and not seenBossIntros[_bKey] then
						seenBossIntros[_bKey] = true
						_introText = selectedSD.BossIntro
					end
					Animations.showBossEntrance(selectedSD.Name or "BOSS", arc or "", _introText, _fireInitFight)
					return
				end
			end
		end
		_fireInitFight()
	end
	SeaChart.build(ctx, {arc = arc, arcIdx = arcIdx, arcData = currentArcData, stageKeys = stageKeys, stageNum = stageNum,
		highestCleared = highestCleared, nextAvailableKey = nextAvailableKey, onFight = startFight})

	refs.FightLogScroll = nil
	refs.FightLogList   = nil
	_live.prevEnemyHP  = nil
	_live.prevPlayerHP = nil
	_live.lastFightFloatLogLen = 0

	unfreezeCanvas(page)
	-- Restore pre-combat scroll position after layout settles
	task.defer(function()
		if page and page.Parent then
			page.CanvasPosition = Vector2.new(0, _live.fightScrollY or 0)
		end
	end)
	return true
end

return PageFight
