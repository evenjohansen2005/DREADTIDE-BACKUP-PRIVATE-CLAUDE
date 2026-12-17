-- CombatResolver (ModuleScript — ServerStorage)
-- Full turn-based combat engine. Bible v1 compliant.
-- No Roblox services — fully portable/testable.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local Economy = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Economy"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local Rng = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Rng"))

local CombatResolver = {}

-- ══════════════════════════════════════════════
-- HELPERS
-- ══════════════════════════════════════════════

local function hasStatus(list, statusType)
	for _, e in ipairs(list) do
		if e.Type == statusType then return true end
	end
	return false
end

local function getStatus(list, statusType)
	for _, e in ipairs(list) do
		if e.Type == statusType then return e end
	end
	return nil
end

local function tickEffects(list, session)
	for i = #list, 1, -1 do
		local e = list[i]
		if e.Turns then
			e.Turns -= 1
			if e.Turns <= 0 then
				if session and e.Type == "Stun" then
					session.EnemyStunImmuneTurns = (session._lastStunDuration or 1) + 2
				end
				if session and session.DebuffExpiryHistory then
					session.DebuffExpiryHistory[e.Type] = session.Round
				end
				table.remove(list, i)
			end
		end
	end
end

-- Removes up to `count` of the player's own debuffs (PlayerDebuffs also holds EnemyDefenseUp, which stays)
local CLEANSABLE = {PlayerPoison = true, PlayerBurn = true, PlayerBleed = true, PlayerExposed = true, PlayerWeakened = true, PlayerDemoralized = true}
local function cleanse(list, count)
	local removed = 0
	for i = #list, 1, -1 do
		if removed >= count then break end
		local t = list[i].Type
		if CLEANSABLE[t] then
			table.remove(list, i)
			removed += 1
		end
	end
end

local function buildConditions(playerBuffs, enemyDebuffs, enemyHP, playerHP, playerMaxHP, openerWon, enemyMaxHP)
	local ctx = {}
	ctx.targetStunned   = hasStatus(enemyDebuffs, "Stun")
	ctx.targetSlowed    = hasStatus(enemyDebuffs, "Slow")
	ctx.targetWeakened  = hasStatus(enemyDebuffs, "Weakened")
	ctx.targetExposed   = hasStatus(enemyDebuffs, "Exposed")
	ctx.targetBroken    = hasStatus(enemyDebuffs, "Break")
	ctx.targetBurned    = hasStatus(enemyDebuffs, "Burn")
	ctx.targetBleeding  = hasStatus(enemyDebuffs, "Bleed")
	ctx.targetPoisoned  = hasStatus(enemyDebuffs, "Poison")
	ctx.targetBarriered = hasStatus(enemyDebuffs, "Barrier")
	ctx.targetBelowHalf = enemyHP < (enemyMaxHP or enemyHP * 2) * 0.5
	ctx.targetBelow40   = false
	ctx.selfGuarded     = hasStatus(playerBuffs, "Guarded")
	ctx.selfFocused     = hasStatus(playerBuffs, "Focused")
	ctx.selfTempo       = hasStatus(playerBuffs, "Tempo")
	ctx.selfRegeneration= hasStatus(playerBuffs, "Regeneration")
	ctx.selfBarriered   = hasStatus(playerBuffs, "Barrier")
	ctx.selfDodgeUp     = hasStatus(playerBuffs, "DodgeUp")
	ctx.selfAbove70     = playerHP > playerMaxHP * 0.70
	ctx.selfBelow30     = playerHP < playerMaxHP * 0.30
	ctx.selfBelow40     = playerHP < playerMaxHP * 0.40
	ctx.openerWon       = openerWon
	return ctx
end

local function evalCondition(cb, ctx, enemyHP, enemyMaxHP)
	if not cb then return 1.0 end
	local dynamicCtx = ctx
	dynamicCtx.targetBelowHalf = enemyHP < enemyMaxHP * 0.50
	dynamicCtx.targetBelow40   = enemyHP < enemyMaxHP * 0.40
	for _, cond in ipairs(cb.Any) do
		if dynamicCtx[cond] then
			return 1.0 + (cb.BonusPct / 100)
		end
	end
	return 1.0
end

local function pickEnemyMove(pattern, playerHP, playerMaxHP, enemyHP, enemyMaxHP)
	if not pattern or #pattern == 0 then return nil, nil end
	if #pattern == 1 then return pattern[1], 1 end
	local playerHPPct = playerHP / math.max(1, playerMaxHP)
	local enemyHPPct = enemyHP / math.max(1, enemyMaxHP)
	if playerHPPct < 0.30 then
		local best = pattern[1]
		local bestIdx = 1
		local bestDmg = 0
		for idx, move in ipairs(pattern) do
			local dmg = (move.DamageMult or 1.0)
			if dmg > bestDmg then bestDmg = dmg; best = move; bestIdx = idx end
		end
		return best, bestIdx
	end
	if enemyHPPct < 0.50 then
		local defensive = {}
		for idx, move in ipairs(pattern) do
			local eff = move.Effect
			if eff then
				local t = eff.Type
				if t == "Heal" or t == "Shield" or t == "HoT" or t == "Lifesteal" or t == "EnemyHeal" or (move.HPRestore and move.HPRestore > 0) then
					table.insert(defensive, {move = move, idx = idx})
				end
			end
		end
		if #defensive > 0 then
			local pick = defensive[Rng.int(1, #defensive)]
			return pick.move, pick.idx
		end
	end
	return nil, nil
end

local function applyEffects(effects, playerBuffs, enemyDebuffs, attackerDamage, playerHP, playerMaxHP, log, session)
	for _, eff in ipairs(effects) do
		local t = eff.Type
		if t == "Guarded" then table.insert(playerBuffs, {Type="Guarded", Turns=eff.Turns})
		elseif t == "Focused" then table.insert(playerBuffs, {Type="Focused", Turns=eff.Turns})
		elseif t == "Tempo" then table.insert(playerBuffs, {Type="Tempo", Turns=eff.Turns})
		elseif t == "Regeneration" then table.insert(playerBuffs, {Type="Regeneration", Turns=eff.Turns})
		elseif t == "Barrier" then
			local barrierHP = math.max(1, math.floor(playerMaxHP * eff.Value))
			table.insert(playerBuffs, {Type="Barrier", HP=barrierHP, MaxHP=barrierHP, Turns=eff.Turns})
		elseif t == "DodgeUp" then table.insert(playerBuffs, {Type="DodgeUp", Value=eff.Value, Turns=eff.Turns})
		elseif t == "DebuffImmune" then table.insert(playerBuffs, {Type="DebuffImmune", Turns=eff.Turns})
		elseif t == "Reflect" then table.insert(playerBuffs, {Type="Reflect", Turns=eff.Turns, Value=eff.Value or 0.30})
		elseif t == "_SelfDamage" then
			local selfDmg = math.floor((playerMaxHP or 1) * (eff.Value or 0))
			table.insert(playerBuffs, {Type="_SelfDmg", Value=selfDmg})
		elseif t == "HealPercent" then
			table.insert(playerBuffs, {Type="_Heal", Value=math.floor(playerMaxHP * eff.Value)})
		elseif t == "Cleanse" then if session then cleanse(session.PlayerDebuffs, eff.Value or 1) end
		elseif t == "Exposed" then
			local turns = eff.Turns
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Exposed"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Exposed diminished — half duration."}) end
			end
			table.insert(enemyDebuffs, {Type="Exposed", Turns=turns})
		elseif t == "Break" then
			local turns = eff.Turns
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Break"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Break diminished — half duration."}) end
			end
			table.insert(enemyDebuffs, {Type="Break", Turns=turns})
		elseif t == "Weakened" then
			local turns = eff.Turns
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Weakened"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Weakened diminished — half duration."}) end
			end
			table.insert(enemyDebuffs, {Type="Weakened", Turns=turns})
		elseif t == "Slow" then
			local turns = eff.Turns
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Slow"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Slow diminished — half duration."}) end
			end
			table.insert(enemyDebuffs, {Type="Slow", Turns=turns})
		elseif t == "Burn" then
			local dot = math.max(1, math.floor(attackerDamage * GameConstants.DOT_RATE.Burn))
			local turns = eff.Turns + 1
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Burn"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Burn diminished — half duration."}) end
			end
			if session and (session.ActivePassives or {}).UndyingFlame then
				local _ufFpm = (session.PlayerStats and session.PlayerStats._FruitPassiveMult) or 1.0
				turns = turns + math.max(1, math.floor(1 * _ufFpm))
			end
			table.insert(enemyDebuffs, {Type="Burn", DamagePerTurn=dot, Turns=turns})
		elseif t == "Bleed" then
			local dot = math.max(1, math.floor(attackerDamage * GameConstants.DOT_RATE.Bleed))
			local turns = eff.Turns + 1
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Bleed"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Bleed diminished — half duration."}) end
			end
			table.insert(enemyDebuffs, {Type="Bleed", DamagePerTurn=dot, Turns=turns})
		elseif t == "Poison" then
			local dot = math.max(1, math.floor(attackerDamage * GameConstants.DOT_RATE.Poison))
			local turns = eff.Turns + 1
			if session and session.DebuffExpiryHistory then
				local lastExpiry = session.DebuffExpiryHistory["Poison"]
				if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then turns = math.max(1, math.floor(turns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Poison diminished — half duration."}) end
			end
			table.insert(enemyDebuffs, {Type="Poison", DamagePerTurn=dot, Turns=turns})
		elseif t == "Stun" then
			if session and (session.EnemyStunImmuneTurns or 0) > 0 then
				table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Enemy resists stun!"})
			else
				local stunTurns = eff.Turns
				if session and session.DebuffExpiryHistory then
					local lastExpiry = session.DebuffExpiryHistory["Stun"]
					if lastExpiry and ((session.Round or 0) - lastExpiry) <= 1 then stunTurns = math.max(1, math.floor(stunTurns / 2)); table.insert(log, {Round=(session.Round or 0), Actor="System", Text="Stun diminished — half duration."}) end
				end
				table.insert(enemyDebuffs, {Type="Stun", Turns=stunTurns})
				if session then session._lastStunDuration = stunTurns end
			end
		end
	end
end

-- ══════════════════════════════════════════════
-- RESOLVE (legacy auto-resolve — kept for compatibility)
-- ══════════════════════════════════════════════
function CombatResolver.resolve(playerStats, equippedSkillNames, enemy, protoSkills)
	local session = CombatResolver.initSession(playerStats, equippedSkillNames, enemy, protoSkills)
	while session.Status == "Ongoing" and session.Round < GameConstants.MAX_ROUNDS do
		CombatResolver.processTurn(session, nil, protoSkills)
	end
	return {
		Won          = session.Status == "Won",
		Log          = session.Log,
		Rounds       = session.Round,
		PlayerHPLeft = math.max(0, session.PlayerHP),
		EnemyHPLeft  = math.max(0, session.EnemyHP),
	}
end

-- ══════════════════════════════════════════════
-- INIT SESSION
-- ══════════════════════════════════════════════
function CombatResolver.initSession(playerStats, equippedSkillNames, enemy, protoSkills)
	local skillNames = {}
	local cooldowns  = {}
	for _, name in ipairs(equippedSkillNames) do
		if name then
			local s = Utils.deepFind(protoSkills, name)
			if s then
				table.insert(skillNames, name)
				cooldowns[name] = 0
			end
		end
	end

	local openerWon = (playerStats.Speed or 100) >= (enemy.Speed or 100)
	if (playerStats._ActivePassives or {}).LightningSpeed then openerWon = true end

	local session = {
		PlayerHP      = playerStats.MaxHP,
		PlayerMaxHP   = playerStats.MaxHP,
		PlayerStats   = playerStats,
		EnemyHP       = enemy.HP,
		EnemyMaxHP    = enemy.HP,
		EnemyData     = enemy,
		SkillNames    = skillNames,
		Cooldowns     = cooldowns,
		PlayerBuffs   = {},
		EnemyDebuffs  = {},
		OpenerWon     = openerWon,
		Round         = 0,
		PatternIndex  = 1,
		Log           = {},
		Status        = "Ongoing",
		ArmamentLevel    = playerStats.HakiArmament or 0,
		ObservationLevel = playerStats.HakiObservation or 0,
		ConquerorLevel   = playerStats.HakiConqueror or 0,
		EnemyDefenseDown = 0,
		EnemyDefenseBonus = 0,
		EnemyStunned = false,
		EnemyEnraged = false,
		EnemyDamageBoost = 1.0,
		EnemyStunImmuneTurns = 0,
		_lastStunDuration = 0,
		PlayerDodgeStreak = 0,
		DebuffExpiryHistory = {},
		PhasesData       = enemy.Phases or nil,
		PhasesTriggered  = {},
		LogiaResistance  = enemy.LogiaResistance or 0,
		HealDeniedTurns  = 0,
		ExecutionTimer   = enemy.ExecutionTimer or 0,
		PlayerStunned    = false,
		PlayerSlowedTurns = 0,
		PlayerDebuffs    = {},
		EnemyRegenPct    = enemy.RegenPct  or 0,
		EnemyRegenFlat   = enemy.RegenFlat or 0,
		CooldownReduction = math.floor(playerStats.CooldownReduction or 0),
		PlayerMissChance      = enemy.PlayerMissChance or 0,
		ShadowStealPenalty    = enemy.ShadowStealPenalty  or 0,
		ShadowReclaimTarget   = enemy.ShadowReclaimTarget or 0,
		ShadowReclaimProgress = 0,
		ShadowReclaimed       = false,
		ShadowStealBonus      = 0,
		NoWinRounds           = enemy.NoWinRounds or 0,
		EnergySteriodsTurn    = 0,
		EnergySteriodsDMGBonus= 0,
		GasFieldDmgPct        = (enemy.GasField and enemy.GasField.DmgPctPerRound) or 0,
		BirdCageTurn          = 0,
		ScalingAntiDodgeBonus = 0,
		DyingBlazeBonus       = 0,
	}

	session.ActivePassives = playerStats._ActivePassives or {}
	session._sunGodSurvivalUsed = false
	session._thunderCycleCounter = 0
	session._shadowGrowthBonus = 0
	session._celestialAuthorityBonus = 0
	session._survivorInstinctTriggered = false

	if session.ActivePassives.OceanShield then
		local barrierHP = math.floor(session.PlayerMaxHP * 0.10)
		table.insert(session.PlayerBuffs, {Type="Barrier", HP=barrierHP, MaxHP=barrierHP, Turns=999})
	end
	local vsPct = (playerStats._VitalityShieldPct or 0)
	if vsPct > 0 then
		local existingBarrier = getStatus(session.PlayerBuffs, "Barrier")
		if existingBarrier then
			local extraHP = math.floor(session.PlayerMaxHP * vsPct)
			existingBarrier.HP = existingBarrier.HP + extraHP
			existingBarrier.MaxHP = existingBarrier.MaxHP + extraHP
		else
			local barrierHP = math.floor(session.PlayerMaxHP * vsPct)
			table.insert(session.PlayerBuffs, {Type="Barrier", HP=barrierHP, MaxHP=barrierHP, Turns=999})
		end
	end
	if session.ActivePassives.AncientClarity then
		table.insert(session.PlayerBuffs, {Type="Focused", Turns=2})
	end
	if playerStats._VeteranInstinct then
		local existingFocused = getStatus(session.PlayerBuffs, "Focused")
		if existingFocused then existingFocused.Turns = existingFocused.Turns + 1
		else table.insert(session.PlayerBuffs, {Type="Focused", Turns=1}) end
	end

	if session.ActivePassives.RocksEraPower then
		local rebirths = playerStats._RebirthCount or 0
		session._rocksEraDMGBonus = rebirths * 0.03
		session._rocksEraHPBonus = rebirths * 0.03
		session.PlayerMaxHP = math.floor(session.PlayerMaxHP * (1 + session._rocksEraHPBonus))
		session.PlayerHP = session.PlayerMaxHP
	end

	local consecutiveLosses = (playerStats._ConsecutiveLosses or 0)
	if consecutiveLosses >= 5 then
		local reductionPct = math.min(math.floor(consecutiveLosses / 5) * 0.05, 0.15)
		session.EnemyHP = math.floor(session.EnemyHP * (1 - reductionPct))
		session.EnemyMaxHP = session.EnemyHP
		session.EnemyData.Damage = math.floor((session.EnemyData.Damage or 20) * (1 - reductionPct))
		if reductionPct > 0 then
			table.insert(session.Log, {Round=0, Actor="System", Text="The enemy seems slightly weakened... (-" .. math.floor(reductionPct*100) .. "%)"})
		end
	end

	local conqLv = playerStats.HakiConqueror or 0
	if conqLv > 0 then
		local defDown = math.min(0.05 + math.floor(conqLv / 5) * 0.05, 0.30)
		session.EnemyDefenseDown = defDown
		if conqLv >= 10 then
			local stunChance = math.min(0.05 + (math.floor(conqLv / 5) - 1) * 0.05, 0.20)
			if Rng.next() < stunChance then session.EnemyStunned = true end
		end
		table.insert(session.Log, {Round=0, Actor="System", Text="Your Conqueror's Haki overwhelms the enemy — DEF reduced by " .. math.floor(defDown*100) .. "%!"})
	end

	if enemy.Pattern then session.NextEnemyMove = enemy.Pattern[1].Name
	else session.NextEnemyMove = nil end

	if (session.ShadowStealPenalty or 0) > 0 then
		table.insert(session.Log, {Round=0, Actor="System", Text="SHADOW ASGARD PREPARATION! " .. enemy.Name .. " steals your shadow — FinalDMG -" .. math.floor(session.ShadowStealPenalty * 100) .. "%! Deal " .. session.ShadowReclaimTarget .. " reclaim damage to restore your power!"})
	end

	return session
end

-- ══════════════════════════════════════════════
-- PROCESS TURN
-- ══════════════════════════════════════════════
function CombatResolver.processTurn(session, chosenSkillName, protoSkills)
	if session.Status ~= "Ongoing" then return session end
	local isSkipTurn = (chosenSkillName == "__skip__")
	if isSkipTurn then chosenSkillName = nil end

	session.Round += 1
	table.insert(session.Log, "Round " .. session.Round)

	local playerStats  = session.PlayerStats
	local enemy        = session.EnemyData
	local playerBuffs  = session.PlayerBuffs
	local enemyDebuffs = session.EnemyDebuffs
	local cooldowns    = session.Cooldowns
	local playerHP     = session.PlayerHP
	local enemyHP      = session.EnemyHP

	local cdTick = 1 + (session.CooldownReduction or 0)
	for name, cd in pairs(cooldowns) do
		if cd > 0 then cooldowns[name] = math.max(0, cd - cdTick) end
	end

	if (session.EnemyStunImmuneTurns or 0) > 0 then session.EnemyStunImmuneTurns = session.EnemyStunImmuneTurns - 1 end

	local passives = session.ActivePassives or {}
	local _fpm = (playerStats._FruitPassiveMult or 1.0)
	if passives.SunGodPassive then
		local heal = math.floor(session.PlayerMaxHP * 0.03 * _fpm)
		playerHP = math.min(session.PlayerMaxHP, playerHP + heal)
		if heal > 0 then table.insert(session.Log, {Round=session.Round, Actor="System", Text="Freedom's Body: +" .. heal .. " HP"}) end
	end
	if passives.PhoenixRegen then
		local heal = math.floor(session.PlayerMaxHP * 0.05 * _fpm)
		playerHP = math.min(session.PlayerMaxHP, playerHP + heal)
		if heal > 0 then table.insert(session.Log, {Round=session.Round, Actor="System", Text="Blue Flame Regen: +" .. heal .. " HP"}) end
	end
	if passives.SolarVitality then
		local heal = math.floor(session.PlayerMaxHP * 0.02)
		playerHP = math.min(session.PlayerMaxHP, playerHP + heal)
	end
	if passives.CelestialAuthority then
		if session.Round > 0 and session.Round % 3 == 0 then
			session._celestialAuthorityBonus = (session._celestialAuthorityBonus or 0) + 0.05
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Celestial Authority: +" .. math.floor(session._celestialAuthorityBonus * 100) .. "% DMG"})
		end
	end
	if passives.ConquerorPresence and (session.EnemyStunImmuneTurns or 0) <= 0 then
		if Rng.next() < 0.15 then
			session._enemySkipThisTurn = true
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Overwhelming Presence! Enemy falters!"})
		end
	end
	local cqAura = playerStats._ConquerorAuraChance or 0
	if cqAura > 0 and not session._enemySkipThisTurn and (session.EnemyStunImmuneTurns or 0) <= 0 then
		if Rng.next() < cqAura then
			session._enemySkipThisTurn = true
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Conqueror's Aura overwhelms the enemy!"})
		end
	end
	if passives.SurvivorInstinct and not session._survivorInstinctTriggered then
		if playerHP < session.PlayerMaxHP * 0.30 then
			session._survivorInstinctTriggered = true
			session._survivorDMGBonus = 0.20
			session._survivorDodgeBonus = 0.15
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Survivor's Instinct! +20% DMG, +15% Dodge!"})
		end
	end

	local passiveRegen = playerStats.CombatRegenPct or 0
	if passiveRegen > 0 and playerHP > 0 then
		local regenHeal = math.max(1, math.floor(playerStats.MaxHP * passiveRegen))
		playerHP = math.min(session.PlayerMaxHP, playerHP + regenHeal)
		table.insert(session.Log, "  Doctor's care: +" .. regenHeal .. " HP")
	end

	local playerDotTotal = 0
	for _, e in ipairs(session.PlayerDebuffs) do
		if e.DamagePerTurn then
			playerDotTotal += e.DamagePerTurn
			table.insert(session.Log, "  " .. e.Type .. " deals " .. e.DamagePerTurn .. " to you!")
		end
	end
	if playerDotTotal > 0 then
		playerHP -= playerDotTotal
		if playerHP <= 0 then table.insert(session.Log, "  You collapsed from status damage!") end
	end

	if hasStatus(playerBuffs, "Regeneration") then
		local heal = math.max(1, math.floor(playerStats.MaxHP * 0.07))
		playerHP = math.min(session.PlayerMaxHP, playerHP + heal)
		table.insert(session.Log, "  Regeneration heals " .. heal .. " HP.")
	end

	if session.ExecutionTimer and session.ExecutionTimer > 0 and playerHP > 0 then
		playerHP -= session.ExecutionTimer
		table.insert(session.Log, "  Environmental hazard deals " .. session.ExecutionTimer .. " unavoidable damage!")
	end

	local enemyRegenPct  = session.EnemyRegenPct  or 0
	local enemyRegenFlat = session.EnemyRegenFlat or 0
	if (enemyRegenPct > 0 or enemyRegenFlat > 0) and enemyHP > 0 then
		local regenAmt = math.max(0, math.floor(session.EnemyMaxHP * enemyRegenPct) + enemyRegenFlat)
		if (session.ActivePassives or {}).AbsoluteHeat and hasStatus(enemyDebuffs, "Burn") then regenAmt = math.floor(regenAmt * 0.50) end
		if regenAmt > 0 then
			enemyHP = math.min(session.EnemyMaxHP, enemyHP + regenAmt)
			table.insert(session.Log, "  " .. enemy.Name .. " regenerates " .. regenAmt .. " HP!")
		end
	end

	local dotTotal = 0
	for _, e in ipairs(enemyDebuffs) do
		if e.DamagePerTurn then
			local dotDmg = e.DamagePerTurn
			if e.Type == "Bleed" and (session.ActivePassives or {}).BleedResonance then
				local _brFpm = (playerStats._FruitPassiveMult or 1.0)
				dotDmg = math.floor(dotDmg * (1.0 + 0.50 * _brFpm))
			end
			dotTotal += dotDmg
			table.insert(session.Log, "  " .. e.Type .. " deals " .. dotDmg .. " to " .. enemy.Name)
		end
	end
	if dotTotal > 0 then
		enemyHP -= dotTotal
		if (session.ActivePassives or {}).ShadowGrowth then session._shadowGrowthBonus = (session._shadowGrowthBonus or 0) + 0.02 end
		if enemyHP <= 0 then table.insert(session.Log, "  " .. enemy.Name .. " collapsed from damage over time!") end
	end

	local function getConditions()
		return buildConditions(playerBuffs, enemyDebuffs, enemyHP, playerHP, playerStats.MaxHP, session.OpenerWon, session.EnemyMaxHP)
	end

	local function doPlayerTurn()
		if enemyHP <= 0 then return end
		if session.PlayerStunned then
			session.PlayerStunned = false
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="STUNNED — you cannot act this turn!"})
			return
		end
		if (session.NoWinRounds or 0) > 0 and session.Round <= session.NoWinRounds then
			table.insert(session.Log, "  " .. enemy.Name .. " is beyond your power — attacks pass right through!")
			return
		end
		local skill = nil
		if chosenSkillName then
			for _, sn in ipairs(session.SkillNames) do
				if sn == chosenSkillName and (cooldowns[sn] or 0) <= 0 then
					skill = Utils.deepFind(protoSkills, sn)
					break
				end
			end
		end
		if not skill then
			local ctx = getConditions()
			local best, bestEff = nil, -1
			for _, sn in ipairs(session.SkillNames) do
				if (cooldowns[sn] or 0) <= 0 then
					local s = Utils.deepFind(protoSkills, sn)
					if s then
						local effDmg = s.DamagePercent * evalCondition(s.ConditionBonus, ctx, enemyHP, session.EnemyMaxHP)
						if effDmg > bestEff then best = s; bestEff = effDmg end
					end
				end
			end
			skill = best or {Name="Punch", Tag="BASIC", DamagePercent=100, Cooldown=0, Effects={}}
			if chosenSkillName then table.insert(session.Log, "  Chosen skill on cooldown — using " .. skill.Name) end
		end
		if cooldowns[skill.Name] ~= nil then cooldowns[skill.Name] = skill.Cooldown end

		if (session.PlayerMissChance or 0) > 0 and Rng.next() < session.PlayerMissChance then
			table.insert(session.Log, "  " .. enemy.Name .. " is invisible! " .. skill.Name .. " misses!")
			return
		end

		local skillEffects = skill.Effects or {}
		if skill.SourceType == "Haki" then
			if skill.Name == "Armament Guard" then
				local armLv = playerStats.HakiArmament or 0
				local tier = armLv >= 20 and 5 or armLv >= 15 and 4 or armLv >= 10 and 3 or armLv >= 5 and 2 or 1
				local durations = {1, 2, 3, 4, 5}
				local dur = durations[tier]
				skillEffects = {{Type="Guarded", Target="self", Turns=dur}}
				table.insert(skillEffects, {Type="Tempo", Target="self", Turns=dur})
				if tier >= 4 then table.insert(skillEffects, {Type="Barrier", Target="self", Turns=dur, Value=tier >= 5 and 0.15 or 0.10}) end
			elseif skill.Name == "Observation Read" then
				local obsLv = playerStats.HakiObservation or 0
				local tier = obsLv >= 20 and 5 or obsLv >= 15 and 4 or obsLv >= 10 and 3 or obsLv >= 5 and 2 or 1
				local durations = {1, 2, 3, 4, 5}
				local dodgeVals = {8, 12, 16, 20, 24}
				local dur = durations[tier]
				skillEffects = {{Type="DodgeUp", Target="self", Turns=dur, Value=dodgeVals[tier]}}
				if tier >= 2 then session.PlayerAntiDodgeBonus = (session.PlayerAntiDodgeBonus or 0) + ({0, 6, 10, 14, 18})[tier] end
				if tier >= 4 then table.insert(skillEffects, {Type="Focused", Target="self", Turns=tier >= 5 and 4 or 3}) end
			end
		end

		if skill.Name == "Last Stand" and playerHP < session.PlayerMaxHP * 0.30 then
			skillEffects = {
				{Type="Guarded", Target="self", Turns=3}, {Type="Tempo", Target="self", Turns=3},
				{Type="Focused", Target="self", Turns=3}, {Type="Regeneration", Target="self", Turns=3},
				{Type="Barrier", Target="self", Turns=3, Value=0.20},
			}
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Last Stand activated — all buffs!"})
		end

		applyEffects(skillEffects, playerBuffs, enemyDebuffs, playerStats.Damage, playerHP, playerStats.MaxHP, session.Log, session)

		for i = #playerBuffs, 1, -1 do
			if playerBuffs[i].Type == "_Heal" then
				if (session.HealDeniedTurns or 0) > 0 then
					table.insert(session.Log, "  Healing DENIED — " .. enemy.Name .. "'s power nullifies your recovery!")
				else
					playerHP = math.min(session.PlayerMaxHP, playerHP + playerBuffs[i].Value)
					table.insert(session.Log, "  You heal " .. playerBuffs[i].Value .. " HP.")
				end
				table.remove(playerBuffs, i)
			end
		end
		for i = #playerBuffs, 1, -1 do
			if playerBuffs[i].Type == "_SelfDmg" then
				local selfDmg = playerBuffs[i].Value
				playerHP = math.max(1, playerHP - selfDmg)
				table.insert(session.Log, {Round=session.Round, Actor="Player", Text="Sacrificed " .. selfDmg .. " HP!"})
				table.remove(playerBuffs, i)
			end
		end

		local scalingFinisher = nil
		for _, eff in ipairs(skillEffects) do if eff.Type == "_ScalingFinisher" then scalingFinisher = eff; break end end
		local effectiveDmgPct = skill.DamagePercent
		if scalingFinisher then
			local debuffCount = 0
			local debuffTypes = {"Exposed", "Break", "Weakened", "Slow", "Burn", "Bleed", "Poison", "Stun"}
			for _, dt in ipairs(debuffTypes) do if hasStatus(enemyDebuffs, dt) then debuffCount = debuffCount + 1 end end
			effectiveDmgPct = scalingFinisher.BasePct + (debuffCount * scalingFinisher.PerDebuffPct)
			table.insert(session.Log, {Round=session.Round, Actor="System", Text=debuffCount .. " debuffs active — " .. effectiveDmgPct .. "% power!"})
		end

		local multiHit = nil
		for _, eff in ipairs(skillEffects) do if eff.Type == "_MultiHit" then multiHit = eff; break end end

		if skill.DamagePercent <= 0 and not multiHit then
			table.insert(session.Log, "  You: " .. skill.Name .. " [" .. skill.Tag .. "]")
			return
		end

		local baseDmg = playerStats.Damage * (effectiveDmgPct / 100)
		if session.TempDMGMult and session.TempDMGMult > 1.0 then baseDmg = baseDmg * session.TempDMGMult end
		if (playerStats._SkillDMGMult or 1.0) > 1.0 then baseDmg = baseDmg * playerStats._SkillDMGMult end
		if hasStatus(playerBuffs, "Tempo") then baseDmg = baseDmg * 1.15 end
		local ctx = getConditions()
		local condMult = evalCondition(skill.ConditionBonus, ctx, enemyHP, session.EnemyMaxHP)
		baseDmg = baseDmg * condMult
		if hasStatus(enemyDebuffs, "Exposed") then baseDmg = baseDmg * 1.20 end

		local passivesP = session.ActivePassives or {}
		if passivesP.CelestialAuthority then baseDmg = baseDmg * (1 + (session._celestialAuthorityBonus or 0)) end
		if passivesP.SurvivorInstinct and session._survivorInstinctTriggered then baseDmg = baseDmg * (1 + (session._survivorDMGBonus or 0)) end
		if passivesP.PredatorStrike and (enemyHP or 0) > (session.EnemyMaxHP or 1) * 0.70 then baseDmg = baseDmg * 1.10 end
		if passivesP.ShadowGrowth then baseDmg = baseDmg * (1 + (session._shadowGrowthBonus or 0)) end
		if passivesP.RocksEraPower and (session._rocksEraDMGBonus or 0) > 0 then baseDmg = baseDmg * (1 + session._rocksEraDMGBonus) end

		local enemyDef = (enemy.Defense or 0) + (session.EnemyDefenseBonus or 0)
		if hasStatus(enemyDebuffs, "Break") then
			if enemyDef > 0 then enemyDef = enemyDef * 0.65 else baseDmg = baseDmg * 1.10 end
		end
		if passivesP.MagmaSuperiority then
			local _msFpm = (playerStats._FruitPassiveMult or 1.0)
			local ignoreRate = 0.15 * _msFpm
			enemyDef = enemyDef * math.max(0.10, 1.0 - ignoreRate)
		end
		local enemyDR = Economy.defenseReduction(enemyDef)
		if enemyDR > 0 then baseDmg = baseDmg * (1 - enemyDR) end
		local critChance = Economy.capStat("crit", ((playerStats.CritChance or 0) + (session.PlayerStats.CritBonus or 0)) / 100)
		if hasStatus(playerBuffs, "Focused") then critChance = Economy.capStat("crit", critChance + 0.15) end
		local armLv = session.ArmamentLevel or 0

		local function applyFinalDamage(hitDmg, hitCrit)
			if armLv > 0 then
				local armBonus = 0.05 + math.floor(armLv / 5) * 0.05
				hitDmg = math.floor(hitDmg * (1 + armBonus))
				if armLv >= 5 then
					local pierce = math.min(math.floor(armLv / 5) * 0.10, 0.25)
					hitDmg = math.floor(hitDmg * (1 + pierce * 0.5))
				end
			end
			if session.EnemyDefenseDown and session.EnemyDefenseDown > 0 then hitDmg = math.floor(hitDmg * (1 + session.EnemyDefenseDown)) end
			local conqLv = session.ConquerorLevel or 0
			if conqLv >= 15 and session.Round > 5 then
				local auraBonus = math.min((session.Round - 5) * 0.01, 0.10)
				hitDmg = math.floor(hitDmg * (1 + auraBonus))
			end
			local finalDmg = hitDmg
			local weakenedTotal, demoralizedPenalty = 0, 0
			for _, e in ipairs(session.PlayerDebuffs) do
				if e.Type == "PlayerWeakened" then weakenedTotal = weakenedTotal + (e.Value or 0) end
				if e.Type == "PlayerDemoralized" then demoralizedPenalty = math.max(demoralizedPenalty, e.Value or 0) end
			end
			local playerDmgReduction = math.min(weakenedTotal + demoralizedPenalty, 0.50)
			if playerDmgReduction > 0 then finalDmg = math.max(1, math.floor(finalDmg * (1 - playerDmgReduction))) end
			if (session.ShadowStealPenalty or 0) > 0 and not session.ShadowReclaimed then
				finalDmg = math.max(1, math.floor(finalDmg * (1 - session.ShadowStealPenalty)))
				session.ShadowReclaimProgress = (session.ShadowReclaimProgress or 0) + finalDmg
				if session.ShadowReclaimProgress >= session.ShadowReclaimTarget then
					session.ShadowReclaimed = true; session.ShadowStealBonus = 0.10
					table.insert(session.Log, {Round=session.Round, Actor="System", Text="SHADOW RECLAIMED! Your power is restored — +" .. math.floor(session.ShadowStealBonus * 100) .. "% damage bonus for the rest of the fight!"})
				end
			elseif session.ShadowReclaimed and (session.ShadowStealBonus or 0) > 0 then
				finalDmg = math.floor(finalDmg * (1 + session.ShadowStealBonus))
			end
			local logiaResist = session.LogiaResistance or 0
			if logiaResist > 0 then
				local hakiBypass = (session.ArmamentLevel or 0) >= 15
				if not hakiBypass then
					local preLogi = finalDmg
					finalDmg = math.max(1, math.floor(finalDmg * (1 - logiaResist)))
					local blocked = preLogi - finalDmg
					table.insert(session.Log, "  Elemental Body blocked " .. blocked .. " damage! (Armament Haki Lv15+ bypasses this)")
				else
					table.insert(session.Log, "  Armament Haki penetrates " .. enemy.Name .. "'s elemental defense!")
				end
			end
			local bypassBarrier = armLv >= 15
			local barrierEff = getStatus(enemyDebuffs, "Barrier")
			if barrierEff and not bypassBarrier then
				local absorbed = math.min(barrierEff.HP, finalDmg)
				barrierEff.HP -= absorbed; finalDmg -= absorbed
				if barrierEff.HP <= 0 then for i, e in ipairs(enemyDebuffs) do if e == barrierEff then table.remove(enemyDebuffs, i); break end end end
				if absorbed > 0 then table.insert(session.Log, "  Enemy Barrier absorbed " .. absorbed .. " damage!") end
			elseif barrierEff and bypassBarrier then
				table.insert(session.Log, "  Armament Haki pierces through the barrier!")
			end
			enemyHP = math.max(0, enemyHP - finalDmg)
			return finalDmg
		end

		if multiHit then
			local totalDmg = 0
			for hit = 1, multiHit.Hits do
				local hitBaseDmg = playerStats.Damage * (multiHit.DamagePerHit / 100)
				if session.TempDMGMult and session.TempDMGMult > 1.0 then hitBaseDmg = hitBaseDmg * session.TempDMGMult end
				if (playerStats._SkillDMGMult or 1.0) > 1.0 then hitBaseDmg = hitBaseDmg * playerStats._SkillDMGMult end
				if hasStatus(playerBuffs, "Tempo") then hitBaseDmg = hitBaseDmg * 1.15 end
				hitBaseDmg = hitBaseDmg * condMult
				if hasStatus(enemyDebuffs, "Exposed") then hitBaseDmg = hitBaseDmg * 1.20 end
				local hitEnemyDef = (enemy.Defense or 0) + (session.EnemyDefenseBonus or 0)
				if hasStatus(enemyDebuffs, "Break") then if hitEnemyDef > 0 then hitEnemyDef = hitEnemyDef * 0.65 else hitBaseDmg = hitBaseDmg * 1.10 end end
				local hitDR = Economy.defenseReduction(hitEnemyDef)
				if hitDR > 0 then hitBaseDmg = hitBaseDmg * (1 - hitDR) end
				local hitCrit = Rng.next() < critChance
				local hitCritMult = playerStats._CritDamageMult or GameConstants.CRIT_MULT
				if (session.ActivePassives or {}).PerfectCut then hitCritMult = hitCritMult + 0.50 end
				if hitCrit then hitBaseDmg = hitBaseDmg * hitCritMult end
				local hitDmg = math.max(1, math.floor(hitBaseDmg))
				local finalHitDmg = applyFinalDamage(hitDmg, hitCrit)
				totalDmg = totalDmg + finalHitDmg
				table.insert(session.Log, {Round=session.Round, Actor="Player", Text="Hit " .. hit .. ": " .. finalHitDmg .. (hitCrit and " CRIT!" or "")})
				if enemyHP <= 0 then break end
			end
			table.insert(session.Log, "  You: " .. skill.Name .. " → " .. totalDmg .. " total dmg (" .. multiHit.Hits .. " hits)")
		else
			local isCrit = Rng.next() < critChance
			if (session.ActivePassives or {}).ThunderCycle then
				session._thunderCycleCounter = (session._thunderCycleCounter or 0) + 1
				if session._thunderCycleCounter >= 4 then session._thunderCycleCounter = 0; isCrit = true; table.insert(session.Log, {Round=session.Round, Actor="System", Text="Thunder Cycle: Guaranteed crit!"}) end
			end
			local critMult = playerStats._CritDamageMult or GameConstants.CRIT_MULT
			if (session.ActivePassives or {}).PerfectCut then critMult = critMult + 0.50 end
			if isCrit then baseDmg = baseDmg * critMult end
			local playerDmg = math.max(1, math.floor(baseDmg))
			local finalDmg = applyFinalDamage(playerDmg, isCrit)
			local passivesHit = session.ActivePassives or {}
			if passivesHit.TremorAura and Rng.next() < 0.20 then table.insert(enemyDebuffs, {Type="Break", Turns=2}); table.insert(session.Log, {Round=session.Round, Actor="System", Text="Tremor Aura: Break applied!"}) end
			local _ftFpm = (playerStats._FruitPassiveMult or 1.0)
			if passivesHit.FrozenTouch and Rng.next() < (0.15 * _ftFpm) then table.insert(enemyDebuffs, {Type="Slow", Turns=1}) end
			if passivesHit.ImpactEcho and Rng.next() < 0.10 then table.insert(enemyDebuffs, {Type="Exposed", Turns=1}) end
			if passivesHit.DesertDrain then
				local _ddFpm = (playerStats._FruitPassiveMult or 1.0)
				local stolen = math.floor(finalDmg * 0.10 * _ddFpm)
				playerHP = math.min(session.PlayerMaxHP, playerHP + stolen)
			end
			local tag = isCrit and " ★CRIT" or ""
			table.insert(session.Log, "  You: " .. skill.Name .. " → " .. finalDmg .. " dmg" .. tag)
		end

		if session.EnemyData.IsBoss and not session.EnemyEnraged and not session.PhasesData then
			local hpPct = enemyHP / (session.EnemyMaxHP or 1)
			if hpPct <= 0.30 and hpPct > 0 then
				session.EnemyEnraged = true; session.EnemyDamageBoost = 1.40
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="!!" .. session.EnemyData.Name .. " is ENRAGED! Damage increased!"})
			end
		end
	end

	local function doEnemyTurn()
		if playerHP <= 0 then return end
		if session.EnemyStunned then session.EnemyStunned = false; table.insert(session.Log, {Round=session.Round, Actor="System", Text=enemy.Name .. " is stunned by Conqueror's Haki and cannot act!"}); return end
		if hasStatus(enemyDebuffs, "Stun") then table.insert(session.Log, {Round=session.Round, Actor="System", Text=enemy.Name .. " is STUNNED and cannot act this turn!"}); return end
		if session._enemySkipThisTurn then session._enemySkipThisTurn = false; table.insert(session.Log, {Round=session.Round, Actor="Enemy", Text="Faltered — turn skipped!"}); return end

		local baseDmg = enemy.Damage
		local patternName = nil
		local currentMove = nil
		local pattern = session.EnemyData and session.EnemyData.Pattern
		if not pattern or #pattern == 0 then
			local flatDmg = math.floor((session.EnemyData.Damage or 40) * (0.8 + Rng.next() * 0.4))
			baseDmg = flatDmg
		else
			local aiMove, aiIdx = pickEnemyMove(pattern, playerHP, session.PlayerMaxHP, enemyHP, session.EnemyMaxHP)
			local move, idx
			if aiMove then move = aiMove; idx = aiIdx
			else idx = session.PatternIndex or 1; move = pattern[idx] end
			if move then
				currentMove = move; baseDmg = math.floor(baseDmg * (move.DamageMult or 1.0)); patternName = move.Name
				session.PatternIndex = (idx % #pattern) + 1
			end
		end

		if session.EnemyDamageBoost and session.EnemyDamageBoost > 1.0 then baseDmg = math.floor(baseDmg * session.EnemyDamageBoost) end
		if (session._bossEscalationMult or 1.0) > 1.0 then baseDmg = math.floor(baseDmg * session._bossEscalationMult) end
		if session.EnergySteriodsDMGBonus > 0 then baseDmg = math.floor(baseDmg * (1 + session.EnergySteriodsDMGBonus)) end
		if session.DyingBlazeBonus > 0 then baseDmg = math.floor(baseDmg * (1 + session.DyingBlazeBonus)) end
		if (enemy._phaseDMGBoost or 0) > 0 then baseDmg = math.floor(baseDmg * (1 + enemy._phaseDMGBoost)) end
		if (enemy._enrageDMGBoost or 0) > 0 then baseDmg = math.floor(baseDmg * (1 + enemy._enrageDMGBoost)) end
		if hasStatus(enemyDebuffs, "Weakened") then baseDmg = math.floor(baseDmg * 0.82) end
		if (session.ActivePassives or {}).Unyielding then baseDmg = math.floor(baseDmg * 0.95) end
		local exposedPenalty = 0
		for _, e in ipairs(session.PlayerDebuffs) do if e.Type == "PlayerExposed" then exposedPenalty = math.max(exposedPenalty, e.Value or 0) end end
		local playerDefense = (playerStats.Defense or 0)
		if (session.ActivePassives or {}).SandArmor then playerDefense = playerDefense + 8 end
		local defPct = math.max(0, Economy.defenseReduction(playerDefense) - exposedPenalty)
		if hasStatus(playerBuffs, "Guarded") then defPct = Economy.capStat("defense", defPct + 0.25) end
		if currentMove and (currentMove.DefensePenetration or 0) > 0 then defPct = defPct * (1 - currentMove.DefensePenetration) end
		if defPct > 0 then baseDmg = math.floor(baseDmg * (1 - defPct)) end
		baseDmg = math.max(1, baseDmg)

		local dodge = Economy.capStat("dodge", (playerStats.DodgeChance or 0) / 100)
		-- the attacker's anti-dodge lowers the defender's dodge; the defender's own anti-dodge plays no part
		local antiDodge = ((session.EnemyData.AntiDodge or 0) + (session.ScalingAntiDodgeBonus or 0)) / 100
		for _, e in ipairs(playerBuffs) do if e.Type == "DodgeUp" then dodge = Economy.capStat("dodge", dodge + e.Value / 100) end end
		if hasStatus(enemyDebuffs, "Slow") then antiDodge = math.max(0, antiDodge - 0.15) end
		if (session.PlayerSlowedTurns or 0) > 0 then dodge = math.max(0, dodge - 0.20) end
		local netDodge = math.max(0, dodge - antiDodge)
		local speedDiff = (session.EnemyData.Speed or 10) - (session.PlayerStats.Speed or 10)
		if speedDiff > 0 then netDodge = math.max(0, netDodge - math.min(speedDiff * 0.005, 0.15)) end
		if session._survivorInstinctTriggered and (session.ActivePassives or {}).SurvivorInstinct then netDodge = netDodge + (session._survivorDodgeBonus or 0) end
		local dodgeStreakPenalty = math.max(0, ((session.PlayerDodgeStreak or 0) - 3)) * 0.15
		netDodge = math.max(0, netDodge - dodgeStreakPenalty)
		local obsLv = session.ObservationLevel or 0
		local obsDodgeBonus = math.min(obsLv * 0.02, 0.40)
		local totalDodge = Economy.capStat("dodge", netDodge + obsDodgeBonus)
		local dodged = false
		local canDodge = not (currentMove and currentMove.NoDodge)
		if canDodge and Rng.next() < totalDodge then
			dodged = true; session.PlayerDodgeStreak = (session.PlayerDodgeStreak or 0) + 1
			local moveName = patternName and ("[" .. patternName .. "] ") or ""
			if obsLv > 0 then table.insert(session.Log, "  " .. enemy.Name .. " " .. moveName .. "— DODGE! (Observation Haki)")
			else table.insert(session.Log, "  " .. enemy.Name .. " " .. moveName .. "— DODGE!") end
			if obsLv >= 15 then
				local counterMult = obsLv >= 20 and 1.50 or 1.30
				local counterDmg = math.floor((session.PlayerStats.Damage or 50) * counterMult)
				enemyHP = math.max(0, enemyHP - counterDmg)
				table.insert(session.Log, "  Counter-attack! +" .. counterDmg .. " damage")
			end
		end
		if dodged then return end
		session.PlayerDodgeStreak = 0

		local barrierEff = getStatus(playerBuffs, "Barrier")
		if barrierEff then
			local absorbed = math.min(barrierEff.HP, baseDmg); barrierEff.HP -= absorbed; baseDmg -= absorbed
			if barrierEff.HP <= 0 then for i, e in ipairs(playerBuffs) do if e == barrierEff then table.remove(playerBuffs, i); break end end end
			if absorbed > 0 then table.insert(session.Log, "  Barrier absorbed " .. absorbed .. " damage!") end
		end

		playerHP -= baseDmg
		local moveLine = patternName and (" [" .. patternName .. "]") or ""
		table.insert(session.Log, "  " .. enemy.Name .. moveLine .. " → " .. baseDmg .. " dmg to you")

		local reflectBuff = getStatus(playerBuffs, "Reflect")
		if reflectBuff and baseDmg > 0 then
			local reflected = math.floor(baseDmg * (reflectBuff.Value or 0.30))
			enemyHP = math.max(0, enemyHP - reflected)
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Reflected " .. reflected .. " damage!"})
		end

		if currentMove and currentMove.Effect then
			local eff = currentMove.Effect
			local isPlayerDebuff = (eff.Type == "PlayerStun" or eff.Type == "Slow" or eff.Type == "PlayerPoison" or eff.Type == "PlayerBurn" or eff.Type == "PlayerBleed" or eff.Type == "PlayerExposed" or eff.Type == "PlayerWeakened" or eff.Type == "PlayerDemoralized")
			if isPlayerDebuff and hasStatus(playerBuffs, "DebuffImmune") then
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="Debuff blocked — willpower holds!"})
			elseif eff.Type == "PlayerStun" then
				local obsLv = session.ObservationLevel or 0
				local stunResist = (obsLv >= 20) and 0.50 or 0.0
				if Rng.next() >= stunResist then session.PlayerStunned = true; table.insert(session.Log, {Round=session.Round, Actor="System", Text="STUNNED by " .. (currentMove.Name or "attack") .. " — skip your next turn!"})
				else table.insert(session.Log, {Round=session.Round, Actor="System", Text="Observation Haki: You resist the stun from " .. (currentMove.Name or "the attack") .. "!"}) end
			elseif eff.Type == "PlayerHealDenied" then
				session.HealDeniedTurns = eff.Turns or 3
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="HEALING DENIED by " .. (currentMove.Name or "attack") .. " — " .. session.HealDeniedTurns .. " turns!"})
			elseif eff.Type == "Slow" then
				session.PlayerSlowedTurns = eff.Turns or 2
				table.insert(session.Log, {Round=session.Round, Actor="System", Text=(currentMove.Name or "Attack") .. " SLOWS you — dodge reduced for " .. session.PlayerSlowedTurns .. " turns!"})
			elseif eff.Type == "PlayerPoison" then
				local dotDmg = eff.DamagePerTurn or 500
				table.insert(session.PlayerDebuffs, {Type="PlayerPoison", DamagePerTurn=dotDmg, Turns=eff.Turns + 1})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="POISONED by " .. (currentMove.Name or "attack") .. "! -" .. dotDmg .. "/round for " .. eff.Turns .. " rounds."})
			elseif eff.Type == "PlayerBurn" then
				local dotDmg = eff.DamagePerTurn or 400
				table.insert(session.PlayerDebuffs, {Type="PlayerBurn", DamagePerTurn=dotDmg, Turns=eff.Turns + 1})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="BURNED by " .. (currentMove.Name or "attack") .. "! -" .. dotDmg .. "/round for " .. eff.Turns .. " rounds."})
			elseif eff.Type == "PlayerBleed" then
				local dotDmg = eff.DamagePerTurn or 300
				table.insert(session.PlayerDebuffs, {Type="PlayerBleed", DamagePerTurn=dotDmg, Turns=eff.Turns + 1})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="BLEEDING from " .. (currentMove.Name or "attack") .. "! -" .. dotDmg .. "/round for " .. eff.Turns .. " rounds."})
			elseif eff.Type == "PlayerExposed" then
				table.insert(session.PlayerDebuffs, {Type="PlayerExposed", Value=eff.Value or 0.15, Turns=eff.Turns or 2})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="EXPOSED! Defense reduced by " .. math.floor((eff.Value or 0.15) * 100) .. "% for " .. (eff.Turns or 2) .. " turns."})
			elseif eff.Type == "PlayerWeakened" then
				table.insert(session.PlayerDebuffs, {Type="PlayerWeakened", Value=eff.Value or 0.20, Turns=eff.Turns + 1})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="WEAKENED by " .. (currentMove.Name or "attack") .. "! Damage -" .. math.floor((eff.Value or 0.20) * 100) .. "% for " .. eff.Turns .. " turns."})
			elseif eff.Type == "PlayerDemoralized" then
				table.insert(session.PlayerDebuffs, {Type="PlayerDemoralized", Value=eff.Value or 0.20, Turns=eff.Turns + 1})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text="DEMORALIZED by " .. (currentMove.Name or "attack") .. "! Skills -" .. math.floor((eff.Value or 0.20) * 100) .. "% for " .. eff.Turns .. " turns."})
			elseif eff.Type == "DefenseUp" then
				session.EnemyDefenseBonus = (session.EnemyDefenseBonus or 0) + (eff.Value or 10)
				table.insert(session.PlayerDebuffs, {Type="EnemyDefenseUp", Value=eff.Value or 10, Turns=(eff.Turns or 3) + 1})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text=enemy.Name .. " uses " .. (currentMove.Name or "defense buff") .. "! Defense +" .. (eff.Value or 10) .. " for " .. (eff.Turns or 3) .. " turns."})
			end
		end
		if currentMove and currentMove.WeakenedChance and Rng.next() < currentMove.WeakenedChance then
			if hasStatus(playerBuffs, "DebuffImmune") then table.insert(session.Log, {Round=session.Round, Actor="System", Text="Debuff blocked — willpower holds!"})
			else
				local wVal = currentMove.WeakenedValue or 0.40; local wTurns = (currentMove.WeakenedTurns or 1) + 1
				table.insert(session.PlayerDebuffs, {Type="PlayerWeakened", Value=wVal, Turns=wTurns})
				table.insert(session.Log, {Round=session.Round, Actor="System", Text=(currentMove.Name or "Attack") .. " WEAKENS you! Damage -" .. math.floor(wVal*100) .. "% for " .. (wTurns-1) .. " turn(s)."})
			end
		end
		if currentMove and (currentMove.MultiHit or 1) > 1 then
			local hitDmg = math.floor(baseDmg / (currentMove.MultiHit or 1))
			for _hit = 2, currentMove.MultiHit do
				if Rng.next() < totalDodge then table.insert(session.Log, "  " .. enemy.Name .. " [" .. (patternName or "hit") .. " x" .. _hit .. "] — DODGE!")
				else
					local bEff2 = getStatus(playerBuffs, "Barrier")
					if bEff2 then local abs2 = math.min(bEff2.HP, hitDmg); bEff2.HP -= abs2; hitDmg -= abs2; if bEff2.HP <= 0 then for i2,e2 in ipairs(playerBuffs) do if e2==bEff2 then table.remove(playerBuffs,i2);break end end end end
					playerHP = math.max(0, playerHP - hitDmg)
					table.insert(session.Log, "  " .. enemy.Name .. " [" .. (patternName or "hit") .. " x" .. _hit .. "] → " .. hitDmg .. " dmg")
				end
			end
		end
	end

	local function checkPhaseShift()
		if not session.PhasesData or enemyHP <= 0 then return end
		for i, phase in ipairs(session.PhasesData) do
			if not session.PhasesTriggered[i] then
				local threshold = phase.HPThreshold or 0.50
				if enemyHP / session.EnemyMaxHP <= threshold then
					session.PhasesTriggered[i] = true
					local msg = phase.LogMessage or ("" .. enemy.Name .. " — PHASE SHIFT!")
					table.insert(session.Log, {Round=session.Round, Actor="System", Text=msg})
					if phase.HPRestore and phase.HPRestore > 0 then
						local hpGain = math.floor(session.EnemyMaxHP * phase.HPRestore)
						enemyHP = math.min(session.EnemyMaxHP, enemyHP + hpGain)
						table.insert(session.Log, {Round=session.Round, Actor="System", Text=enemy.Name .. " surges with power — +" .. hpGain .. " HP restored!"})
					end
					if phase.StatsBoost then
						if phase.StatsBoost.DMGMult then session.EnemyData.Damage = math.floor(session.EnemyData.Damage * phase.StatsBoost.DMGMult) end
						if phase.StatsBoost.AntiDodge then session.EnemyData.AntiDodge = phase.StatsBoost.AntiDodge end
						if phase.StatsBoost.Speed then session.EnemyData.Speed = phase.StatsBoost.Speed end
					end
					if phase.Pattern then session.EnemyData.Pattern = phase.Pattern; session.PatternIndex = 1 end
					if phase.ExecutionTimerMult and (session.ExecutionTimer or 0) > 0 then
						session.ExecutionTimer = math.floor(session.ExecutionTimer * phase.ExecutionTimerMult)
						table.insert(session.Log, {Round=session.Round, Actor="System", Text="Hazard intensifies — " .. session.ExecutionTimer .. " unavoidable damage per round!"})
					end
					if phase.LogiaResistance ~= nil then session.LogiaResistance = phase.LogiaResistance end
					if phase.GasField and phase.GasField.DmgPctPerRound then
						session.GasFieldDmgPct = phase.GasField.DmgPctPerRound
						table.insert(session.Log, {Round=session.Round, Actor="System", Text="Gas concentration intensifies — " .. math.floor(phase.GasField.DmgPctPerRound * 100 * 10) / 10 .. "% MaxHP/round!"})
					end
					if phase.BirdCage then
						session.EnemyData.BirdCage = phase.BirdCage; session.BirdCageTurn = 0
						table.insert(session.Log, {Round=session.Round, Actor="System", Text="Wire Dome accelerates — strikes every " .. (phase.BirdCage.EveryNTurns or 3) .. " turns!"})
					end
					break
				end
			end
		end
	end

	if enemyHP > 0 then
		if isSkipTurn then
			table.insert(session.Log, "  You skip your turn.")
			if enemyHP > 0 then doEnemyTurn() end
		elseif session.OpenerWon then
			doPlayerTurn(); checkPhaseShift()
			if enemyHP > 0 then doEnemyTurn() end
		else
			doEnemyTurn()
			if playerHP > 0 then doPlayerTurn(); checkPhaseShift() end
		end
	end

	tickEffects(playerBuffs)
	tickEffects(enemyDebuffs, session)
	tickEffects(session.PlayerDebuffs)
	local defBonusTotal = 0
	for _, e in ipairs(session.PlayerDebuffs) do if e.Type == "EnemyDefenseUp" then defBonusTotal = defBonusTotal + (e.Value or 0) end end
	session.EnemyDefenseBonus = defBonusTotal

	if session.HealDeniedTurns and session.HealDeniedTurns > 0 then session.HealDeniedTurns = session.HealDeniedTurns - 1 end
	if session.PlayerSlowedTurns and session.PlayerSlowedTurns > 0 then session.PlayerSlowedTurns = session.PlayerSlowedTurns - 1 end

	local _ph = math.max(0, playerHP)
	local _eh = math.max(0, enemyHP)

	if (session.GasFieldDmgPct or 0) > 0 and _ph > 0 and _eh > 0 then
		local gasDmg = math.max(1, math.floor(session.PlayerMaxHP * session.GasFieldDmgPct))
		_ph = math.max(0, _ph - gasDmg)
		table.insert(session.Log, {Round=session.Round, Actor="System", Text="Gas Field: -" .. gasDmg .. " HP from toxic atmosphere!"})
	end

	local birdCageData = session.EnemyData and session.EnemyData.BirdCage
	if birdCageData and _ph > 0 and _eh > 0 then
		session.BirdCageTurn = (session.BirdCageTurn or 0) + 1
		if session.BirdCageTurn >= (birdCageData.EveryNTurns or 5) then
			session.BirdCageTurn = 0
			local cageDmg = math.max(1, math.floor(session.PlayerMaxHP * (birdCageData.DmgPct or 0.05)))
			_ph = math.max(0, _ph - cageDmg)
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="!!BIRDCAGE CONTRACTS! -" .. cageDmg .. " HP from the closing strings!"})
		end
	end

	local esData = session.EnemyData and session.EnemyData.EnergySteriods
	if esData and _eh > 0 then
		session.EnergySteriodsTurn = (session.EnergySteriodsTurn or 0) + 1
		if session.EnergySteriodsTurn >= (esData.EveryNTurns or 4) then
			session.EnergySteriodsTurn = 0
			session.EnergySteriodsDMGBonus = (session.EnergySteriodsDMGBonus or 0) + (esData.StackDMGBonus or 0.30)
			local recoilDmg = math.max(1, math.floor(session.EnemyMaxHP * (esData.RecoilPct or 0.08)))
			_eh = math.max(0, _eh - recoilDmg)
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="Energy Steroids! DMG +" .. math.floor((session.EnergySteriodsDMGBonus)*100) .. "% (recoil: -" .. recoilDmg .. " HP)"})
		end
	end

	local dbData = session.EnemyData and session.EnemyData.DyingBlaze
	if dbData and _eh > 0 then
		local hpPctNow = _eh / session.EnemyMaxHP
		if hpPctNow <= (dbData.HPThresholdPct or 0.20) then
			session.DyingBlazeBonus = math.min(1.0, (session.DyingBlazeBonus or 0) + (dbData.ATKPerTurn or 0.10))
			table.insert(session.Log, {Round=session.Round, Actor="System", Text="DYING BLAZE! " .. session.EnemyData.Name .. " ATK +" .. math.floor((dbData.ATKPerTurn or 0.10)*100) .. "% (total +" .. math.floor(session.DyingBlazeBonus*100) .. "%)"})
		end
	end

	local saData = session.EnemyData and session.EnemyData.ScalingAntiDodge
	if saData and _eh > 0 then
		session.ScalingAntiDodgeBonus = math.min((saData.Cap or 80) - (session.EnemyData.AntiDodge or 0), (session.ScalingAntiDodgeBonus or 0) + (saData.PerRound or 5))
	end

	playerHP = _ph
	enemyHP  = _eh

	if session.EnemyData and session.EnemyData.IsBoss then
		local round = session.Round or 1
		local prevEscalation = session._bossEscalationMult or 1.0
		if round >= 40 then session._bossEscalationMult = 3.50
		elseif round >= 35 then session._bossEscalationMult = 2.50
		elseif round >= 28 then session._bossEscalationMult = 2.00
		elseif round >= 25 then session._bossEscalationMult = 1.65
		elseif round >= 20 then session._bossEscalationMult = 1.35
		elseif round >= 15 then session._bossEscalationMult = 1.15 end
		if (session._bossEscalationMult or 1.0) > prevEscalation then
			local pct = math.floor(((session._bossEscalationMult or 1.0) - 1) * 100)
			table.insert(session.Log, {Round=session.Round, Actor="System", Text=enemy.Name .. " power surges! DMG +" .. pct .. "%"})
		end
	end

	if session.EnemyData.IsBoss and session.Round > 20 then
		local enrageStacks = session.Round - 20
		enemy._enrageDMGBoost = enrageStacks * 0.05
	end

	if playerHP <= 0 and (session.ActivePassives or {}).SunGodPassive and not session._sunGodSurvivalUsed then
		playerHP = 1; session._sunGodSurvivalUsed = true
		table.insert(session.Log, {Round=session.Round, Actor="System", Text="Freedom's Body! Survived at 1 HP!"})
	end

	session.PlayerHP = math.max(0, playerHP)
	session.EnemyHP  = math.max(0, enemyHP)

	if session.EnemyData.Pattern and #session.EnemyData.Pattern > 0 then
		session.NextEnemyMove = session.EnemyData.Pattern[session.PatternIndex].Name
	end

	if (session.NoWinRounds or 0) > 0 and session.Round >= session.NoWinRounds and playerHP > 0 then
		session.Status = "CutsceneEnd"
		table.insert(session.Log, "A Warlord appears. The crew is scattered across the world...")
	end

	if playerHP <= 0 then session.Status = "Lost"; table.insert(session.Log, "Defeated...")
	elseif enemyHP <= 0 then session.Status = "Won"; table.insert(session.Log, "Victory!") end

	while #session.Log > 20 do table.remove(session.Log, 1) end

	return session
end

return CombatResolver