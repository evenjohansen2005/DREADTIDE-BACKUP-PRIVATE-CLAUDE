-- ActionFight.lua
-- Handles: EnterFight (deprecated), InitFight, TakeTurn, FleeCombat

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Players = game:GetService("Players")
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))

local ActionFight = {}

-- ── ARC SCALING ──────────────────────────────────────────
-- Reduces enemy HP/DMG per arc for balanced progression.
-- Applied AFTER shallow copy, BEFORE CombatResolver.initSession.
-- ARC_SCALING and AWAKENING_TIERS REMOVED — enemy stats are set directly, no runtime scaling

-- ── ENTER FIGHT (deprecated -- use InitFight for turn-based combat) ──
function ActionFight.EnterFight(state, action, player, services)
	-- Deprecated: use InitFight for turn-based combat
	return
end

-- ── INIT FIGHT (turn-based combat start) ──────────────────
function ActionFight.InitFight(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local CombatResolver = services.CombatResolver
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local nowFight = Clock.now()
	if nowFight - (state.Stats._LastFightTime or 0) < 1 then
		RE_Toast:FireClient(player, {Text = "Wait 1s between fights!", Color = "MUTED"}); return
	end
	-- Block if already in combat
	if state.Combat and state.Combat.Active then
		RE_Toast:FireClient(player, {Text = "Already in combat!", Color = "RED"}); return
	end
	-- Mutual fight lock: block story fights during active dungeon run
	if state.Dungeon and state.Dungeon.ActiveRun then
		RE_Toast:FireClient(player, {Text = "Leave the dungeon first!", Color = "RED"}); return
	end
	state.Stats._LastFightTime = nowFight
	local arcName  = action.Arc    or (state.Story and state.Story.CurrentArc)
	local stageId  = action.StageId or (state.Story and state.Story.CurrentStage)
	if type(arcName) ~= "string" then arcName = "East Blue Dawn" end
	if type(stageId) ~= "number" then stageId = tonumber(stageId) or 1 end
	local stage
	for _, arc in ipairs(PrototypeData.StoryArcs) do
		if arc.Arc == arcName then
			for _, s in ipairs(arc.Stages) do if s.Id == stageId then stage = s; break end end; break
		end
	end
	-- Fallback: if lookup failed, try East Blue Dawn stage 1
	if not stage and (arcName ~= "East Blue Dawn" or stageId ~= 1) then
		arcName = "East Blue Dawn"; stageId = 1
		for _, arc in ipairs(PrototypeData.StoryArcs) do
			if arc.Arc == arcName then
				for _, s in ipairs(arc.Stages) do if s.Id == stageId then stage = s; break end end; break
			end
		end
	end
	if not stage then RE_Toast:FireClient(player, {Text = "Stage not found.", Color = "RED"}); return end
	-- Global stage index (1..93) and the New World gate: arcs after the Paradise boss arc need the Paradise Rebirth (server-side, not just PageStory)
	local globalIdx, paradiseIdx, arcIdx, counted = 0, nil, nil, 0
	for i, arc in ipairs(PrototypeData.StoryArcs) do
		if arc.Arc == PrototypeData.ParadiseRebirthRules.NeedBossArc then paradiseIdx = i end
		if arc.Arc == arcName then
			arcIdx = i
			for j, s in ipairs(arc.Stages) do if s.Id == stageId then globalIdx = counted + j; break end end
		end
		counted += #arc.Stages
	end
	if paradiseIdx and arcIdx > paradiseIdx and not state.ParadiseRebirth then
		RE_Toast:FireClient(player, {Text = "Complete the Paradise Rebirth to enter the New World.", Color = "RED"}); return
	end
	-- Mark boss intro as seen (persists across rebirths via State.Flags)
	if stage.IsBoss then
		state.Flags = state.Flags or {}
		state.Flags.SeenBossIntros = state.Flags.SeenBossIntros or {}
		local bKey = arcName .. "_" .. tostring(stageId)
		if not state.Flags.SeenBossIntros[bKey] then
			state.Flags.SeenBossIntros[bKey] = true
		end
	end
	-- Auto-create progress entry if missing
	local progress = state.Story and state.Story.Progress and state.Story.Progress[arcName]
	if not progress then
		state.Story = state.Story or {}
		state.Story.Progress = state.Story.Progress or {}
		state.Story.Progress[arcName] = {HighestStageCleared = 0, BossCleared = false}
		progress = state.Story.Progress[arcName]
	end
	if stageId > 1 and (progress.HighestStageCleared or 0) < stageId - 1 then
		RE_Toast:FireClient(player, {Text = "Clear the previous stage first!", Color = "RED"}); return
	end
	-- Defensive: ensure critical state tables exist before combat setup
	state.Skills = state.Skills or {UnlockedSlots = 3, Equipped = {}}
	state.Skills.Equipped = state.Skills.Equipped or {}
	state.Stats = state.Stats or {}
	state.Stats.Damage = state.Stats.Damage or 10
	state.Stats.MaxHP = state.Stats.MaxHP or 100
	state.Stats.Speed = state.Stats.Speed or 10
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	local equippedSkills = {}
	for i = 1, (state.Skills.UnlockedSlots or 3) do
		local sn = state.Skills.Equipped[i]
		if sn and BuildCalculator.canUseSkill(state, sn, PrototypeData) then table.insert(equippedSkills, sn) end
	end
	if #equippedSkills == 0 then
		RE_Toast:FireClient(player, {Text = "Equip at least 1 skill first!", Color = "RED"})
		return
	end
	local playerStats = state.Stats
	playerStats.HakiArmament    = (state.Haki and state.Haki.Armament)    or 0
	playerStats.HakiObservation = (state.Haki and state.Haki.Observation) or 0
	playerStats.HakiConqueror   = (state.Haki and state.Haki.Conqueror)   or 0
	playerStats.CritBonus       = state.Stats.CritBonus      or 0
	playerStats.AntiDodgeBonus  = state.Stats.AntiDodgeBonus or 0
	playerStats.Speed           = state.Stats.Speed           or 10
	-- Pass consecutive losses for adaptive difficulty
	local _lossKey = arcName .. ":" .. tostring(stageId)
	playerStats._ConsecutiveLosses = (state.Story and state.Story.ConsecutiveLosses and state.Story.ConsecutiveLosses[_lossKey]) or 0
	-- Collect active passives from equipped skills
	playerStats._ActivePassives = BuildCalculator.getActivePassives(state, PrototypeData)
	playerStats._RebirthCount = (state.Stats and state.Stats.Rebirths) or 0
	-- Forward upgrade-derived combat stats
	playerStats._SkillDMGMult = (state.Skills and state.Skills._DMGMult) or 1.0
	playerStats._CritDamageMult = (state.Stats and state.Stats._CritDamageMult) or 1.75
	playerStats._VitalityShieldPct = (state.Stats and state.Stats._VitalityShield) or 0
	playerStats._ConquerorAuraChance = (state.Stats and state.Stats._ConquerorAura) or 0
	playerStats._FruitPassiveMult = (state.Build and state.Build._FruitPassiveMult) or 1.0
	-- Forward rebirth shop perk flags
	playerStats._VeteranInstinct = (state.RebirthShop and state.RebirthShop.VeteranInstinct) or false
	local stageForFight = stage
	-- Attach arc index so CombatResolver can apply early-arc HP floors
	if not stageForFight._ArcIndex then
		-- Copy stage if we haven't already (first-fight path already copies)
		if stageForFight == stage then
			stageForFight = {}
			for k, v in pairs(stage) do stageForFight[k] = v end
		end
		for i, arc in ipairs(PrototypeData.StoryArcs) do
			if arc.Arc == arcName then stageForFight._ArcIndex = i; break end
		end
	end
	-- Arc scaling REMOVED — enemy HP/DMG in StoryArcs.lua are the actual values used
	local session = CombatResolver.initSession(playerStats, equippedSkills, stageForFight, PrototypeData.Skills)
	local prevWinStreak = (state.Combat and state.Combat.WinStreak) or 0
	-- The server alone decides rewards (action.Repeat is ignored). IsRepeat: stage already cleared this run (no progress/boss/unlock).
	-- PaysFirst: not cleared this run AND above the best-ever stage (Story.BestStageEver survives rebirth), so first clears pay once per save.
	state.Story.BestStageEver = state.Story.BestStageEver or 0
	local alreadyCleared = (progress.HighestStageCleared or 0) >= stageId
	state.Combat = {
		Active   = true,
		ArcName  = arcName,
		StageId  = stageId,
		IsRepeat = alreadyCleared,
		PaysFirst = not alreadyCleared and globalIdx > state.Story.BestStageEver,
		GlobalIdx = globalIdx,
		Session  = session,
		WinStreak = prevWinStreak,
	}
	RE_Toast:FireClient(player, {Text = "Fight started! Choose your skill.", Color = "GOLD"})
end

-- ── TAKE TURN (player picks skill for this round) ─────────
function ActionFight.TakeTurn(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local CombatResolver = services.CombatResolver
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast
	local RE_StateUpdate = services.RE_StateUpdate
	local RARITY_RANK = BuildCalculator.RARITY_RANK
	local OWNED_KEYS = BuildCalculator.OWNED_KEYS
	local MILESTONE_REWARDS = BuildCalculator.MILESTONE_REWARDS

	if not action.SkillName and type(action.SkillIndex) ~= "number" then return end
	if not (state.Combat and state.Combat.Active and state.Combat.Session) then
		RE_Toast:FireClient(player, {Text = "No active combat.", Color = "RED"}); return
	end
	local session = state.Combat.Session
	if session.Status ~= "Ongoing" then
		RE_Toast:FireClient(player, {Text = "Combat already ended. Flee to exit.", Color = "MUTED"}); return
	end
	-- Handle skill choice (pass "__skip__" through to CombatResolver for proper skip logic)
	local chosenSkill = action.SkillName
	-- Validate that the player has this skill equipped (skip validation for "__skip__" sentinel)
	if chosenSkill and chosenSkill ~= "__skip__" then
		local skillEquipped = false
		for i = 1, (state.Skills.UnlockedSlots or 3) do
			if state.Skills.Equipped[i] == chosenSkill then skillEquipped = true; break end
		end
		if not skillEquipped then return end
	end
	CombatResolver.processTurn(session, chosenSkill, PrototypeData.Skills)
	-- Handle terminal results
	-- analytics: every story fight result (where players stall is the key input for the economy rework)
	local _an = services.Analytics
	if _an and (session.Status == "Won" or session.Status == "Lost") then
		local _arc, _stage = state.Combat.ArcName, state.Combat.StageId
		if session.Status == "Won" then
			pcall(_an.logStageClear, player, state, _arc, _stage, state.Combat.IsBoss, session.Round)
		else
			local _lk = (_arc or "?") .. ":" .. tostring(_stage or 0)
			pcall(_an.logStageFail, player, state, _arc, _stage, ((state.Story.ConsecutiveLosses or {})[_lk] or 0) + 1,
				session.PlayerHP, session.EnemyHP, session.Round)
		end
	end
	if session.Status == "Won" then
		-- Mark first fight won (used by Tutorial progression + UnlockTier)
		if state.Flags and not state.Flags.FirstFightWon then
			state.Flags.FirstFightWon = true
		end
		local arcName  = state.Combat.ArcName
		local stageId  = state.Combat.StageId
		-- Reset consecutive loss counter on win
		state.Story.ConsecutiveLosses = state.Story.ConsecutiveLosses or {}
		state.Story.ConsecutiveLosses[arcName .. ":" .. tostring(stageId)] = 0
		-- Achievement tracking: total wins
		state.TotalWins = (state.TotalWins or 0) + 1
		-- Battle Pass XP: fight win
		services.EventService.grantBPXP(state, 120, player, PrototypeData, RE_Toast)
		local isRepeat = state.Combat.IsRepeat
		local stage
		for _, arc in ipairs(PrototypeData.StoryArcs) do
			if arc.Arc == arcName then
				for _, s in ipairs(arc.Stages) do if s.Id == stageId then stage = s; break end end; break
			end
		end
		if stage then
			local progress = state.Story.Progress[arcName]
			local isFirstClear = state.Combat.PaysFirst == true
			local rewardStr = isFirstClear and stage.FirstClear or stage.Repeat
			local beli    = tonumber(rewardStr:match("(%d+) Beli"))   or 0
			local bounty  = tonumber(rewardStr:match("(%d+) Bounty")) or 0
			local beliMult   = (state.Economy and state.Economy._BeliMult)   or 1.0
			local bountyMult = (state.Economy and state.Economy._BountyMult) or 1.0
			-- Scale fight Beli rewards to be meaningful relative to job income
			local bestJob = BuildCalculator.getBestUnlockedJob(state, PrototypeData)
			local bestJobReward = bestJob and bestJob.Reward or 0
			beli = math.max(beli, math.floor(bestJobReward * 0.10))
			-- Win streak tracking and bonus
			state.Combat = state.Combat or {}
			state.Combat.WinStreak = (state.Combat.WinStreak or 0) + 1
			local streakBonus = math.min(state.Combat.WinStreak * 0.05, 0.50)
			beli = math.floor(beli * (1 + streakBonus))
			Rewards.grant(state, "Beli", math.floor(beli * beliMult), "fight")
			state.TotalBeliEarned = (state.TotalBeliEarned or 0) + math.floor(beli * beliMult)
			Rewards.grant(state, "Bounty", math.floor(bounty * bountyMult), "fight")
			if not isRepeat and progress then
				progress.HighestStageCleared = math.max(progress.HighestStageCleared or 0, stageId)
				state.Story.BestStageEver = math.max(state.Story.BestStageEver or 0, state.Combat.GlobalIdx or 0)
			end
			if isFirstClear then
				local function parseRerollCount(str, rerollType)
					if not str:find(rerollType) then return 0 end
					local prefix = str:match("(%d+)x%s*" .. rerollType)
					local suffix = str:match(rerollType .. "%s*x(%d+)")
					return tonumber(prefix) or tonumber(suffix) or 1
				end
				Rewards.grant(state, "Rerolls.Style", parseRerollCount(rewardStr, "Style Reroll"), "fight")
				Rewards.grant(state, "Rerolls.Weapon", parseRerollCount(rewardStr, "Weapon Reroll"), "fight")
				Rewards.grant(state, "Rerolls.Fruit", parseRerollCount(rewardStr, "Fruit Reroll"), "fight")
				Rewards.grant(state, "Rerolls.Bloodline", parseRerollCount(rewardStr, "Bloodline Reroll"), "fight")
				if rewardStr:find("Mythical Reroll") then
					Rewards.grant(state, "Rerolls.Bloodline", 1, "fight")
					Rewards.grant(state, "Rerolls.Fruit", 1, "fight")
					Rewards.grant(state, "Rerolls.Style", 1, "fight")
					Rewards.grant(state, "Rerolls.Weapon", 1, "fight")
				end
			end
			-- Roll drops on any first-clear stage (boss or non-boss)
			if isFirstClear and stage.DropTable then
				local dropped = {}
				for _, drop in ipairs(stage.DropTable) do
					if Rng.next() < (drop.Chance or 0) then
						local ownedEq = state.Inventory.EquipmentOwned or {}
						local already = false
						for _, n in ipairs(ownedEq) do if n == drop.ItemName then already = true; break end end
						if not already then
							table.insert(ownedEq, drop.ItemName)
							state.Inventory.EquipmentOwned = ownedEq
							table.insert(dropped, drop.ItemName)
						end
					end
				end
				if #dropped > 0 then
					RE_Toast:FireClient(player, {Text = "Drop! " .. table.concat(dropped, ", "), Color = "AMBER"})
				end
			end
			-- 2% Enchanted variant drop on any boss kill (including repeats)
			if stage.IsBoss and stage.DropTable then
				for _, drop in ipairs(stage.DropTable) do
					if Rng.next() < 0.02 then
						local enchantedName = "Enchanted " .. drop.ItemName
						local enchantedItem = BuildCalculator.findInPool(PrototypeData.Equipment, enchantedName)
						if enchantedItem then
							local ownedEq = state.Inventory.EquipmentOwned or {}
							local already = false
							for _, n in ipairs(ownedEq) do if n == enchantedName then already = true; break end end
							if not already then
								table.insert(ownedEq, enchantedName)
								state.Inventory.EquipmentOwned = ownedEq
								RE_Toast:FireClient(player, {Text = "\226\166\133 ENCHANTED DROP! " .. enchantedName, Color = "GOLD"})
							end
						end
					end
				end
			end
			if not isRepeat and stage.IsBoss then
				if progress then progress.BossCleared = true end
				-- Find next arc to pass to the client cinematic
				local _nextArcForClient = nil
				for _ni, _narc in ipairs(PrototypeData.StoryArcs) do
					if _narc.Arc == arcName and PrototypeData.StoryArcs[_ni + 1] then
						_nextArcForClient = PrototypeData.StoryArcs[_ni + 1].Arc
						break
					end
				end
				services.RE_ArcCleared:FireClient(player, {ArcName = arcName, BossName = stage.Name, NextArc = _nextArcForClient})
				-- Unlock next arc
				for i, arc in ipairs(PrototypeData.StoryArcs) do
					if arc.Arc == arcName and PrototypeData.StoryArcs[i + 1] then
						local nextArc = PrototypeData.StoryArcs[i + 1].Arc
						if not state.Story.Progress[nextArc] then
							state.Story.Progress[nextArc] = {HighestStageCleared = 0, BossCleared = false}
						end
						state.Story.CurrentArc   = nextArc
						state.Story.CurrentStage = 1
						break
					end
				end
				-- Crew unlock on first boss clear
				if stage.CrewUnlock then
					local crewOwned = state.Inventory.CrewOwned or {}
					local hasIt = false
					for _, n in ipairs(crewOwned) do if n == stage.CrewUnlock then hasIt = true; break end end
					if not hasIt then
						table.insert(crewOwned, stage.CrewUnlock)
						state.Inventory.CrewOwned = crewOwned
						RE_Toast:FireClient(player, {Text = stage.CrewUnlock .. " joined the crew!", Color = "TEAL"})
					end
				end
				-- Milestone reward: guaranteed minimum-rarity item on first clear of key arc bosses
				local msReward = MILESTONE_REWARDS[arcName]
				if msReward and isFirstClear then
					local mPool = (msReward.Cat == "Bloodline") and PrototypeData.Bloodlines or PrototypeData.Fruits
					local mMinRank = RARITY_RANK[msReward.MinRarity] or 3
					local mResult, _mAttempts = nil, 0
					repeat
						mResult = BuildCalculator.rollWithLuck(mPool, 0, PrototypeData)
						_mAttempts += 1
					until (RARITY_RANK[mResult.Rarity] or 0) >= mMinRank or _mAttempts >= 50
					if mResult then
						local mOwnedKey = OWNED_KEYS[msReward.Cat]
						local mOwnedArr = state.Inventory[mOwnedKey] or {}
						local _mAlready = false
						for _, n in ipairs(mOwnedArr) do if n == mResult.Name then _mAlready = true; break end end
						if not _mAlready then table.insert(mOwnedArr, mResult.Name); state.Inventory[mOwnedKey] = mOwnedArr end
						BuildCalculator.applyBuildBonuses(state, PrototypeData)
						RE_Toast:FireClient(player, {Text = msReward.Msg .. " " .. mResult.Name .. " (" .. mResult.Rarity .. ")!", Color = "LEGENDARY"})
					end
				end
				RE_Toast:FireClient(player, {Text = "Boss cleared! +" .. math.floor(beli * beliMult) .. " Beli \226\128\148 new area unlocked!", Color = "GOLD"})
				-- Update leaderboard with post-boss stats (async to avoid blocking state update)
				task.spawn(function() services.LeaderboardService.update(state, player.UserId, player.DisplayName) end)
			else
				if not isRepeat and progress then
					state.Story.CurrentStage = stageId + 1
				end
				RE_Toast:FireClient(player, {Text = "Victory! +" .. math.floor(beli * beliMult) .. " Beli", Color = "GREEN"})
			end
		end
		-- Daily task: Story fight won
		state.Daily = state.Daily or {}
		state.Daily.TaskProgress = state.Daily.TaskProgress or {StoryFights=0, JobsDone=0, FishCasts=0, TrainMinutes=0, DungeonFloors=0}
		state.Daily.TaskProgress.StoryFights = (state.Daily.TaskProgress.StoryFights or 0) + 1
		-- End combat after win
		state.Combat.Active = false
	elseif session.Status == "CutsceneEnd" then
		-- No-win arc conclusion (Arc 11 Grove Archipelago -- The Light Admiral encounter ends with Warlord cutscene)
		-- Mark boss cleared and advance to next arc, but no Beli/Bounty rewards
		local arcName  = state.Combat.ArcName
		local stageId  = state.Combat.StageId
		local stage
		for _, arc in ipairs(PrototypeData.StoryArcs) do
			if arc.Arc == arcName then
				for _, s in ipairs(arc.Stages) do if s.Id == stageId then stage = s; break end end; break
			end
		end
		local isRepeat = state.Combat.IsRepeat
		if stage and stage.IsBoss and not isRepeat then
			local progress = state.Story.Progress[arcName]
			if progress then progress.BossCleared = true end
			if progress then progress.HighestStageCleared = math.max(progress.HighestStageCleared or 0, stageId) end
			state.Story.BestStageEver = math.max(state.Story.BestStageEver or 0, state.Combat.GlobalIdx or 0)
			services.RE_ArcCleared:FireClient(player, {ArcName = arcName, BossName = stage.Name, NextArc = nil})
			for i, arc in ipairs(PrototypeData.StoryArcs) do
				if arc.Arc == arcName and PrototypeData.StoryArcs[i + 1] then
					local nextArc = PrototypeData.StoryArcs[i + 1].Arc
					if not state.Story.Progress[nextArc] then
						state.Story.Progress[nextArc] = {HighestStageCleared = 0, BossCleared = false}
					end
					state.Story.CurrentArc   = nextArc
					state.Story.CurrentStage = 1
					break
				end
			end
			RE_Toast:FireClient(player, {Text = "The Tyrant Warlord's power activates. The crew scatters across the world. Two years begin now.", Color = "PURPLE"})
			task.spawn(function() services.LeaderboardService.update(state, player.UserId, player.DisplayName) end)
		end
		-- End combat after cutscene
		state.Combat.Active = false
	elseif session.Status == "Lost" then
		-- Reset win streak on defeat and end combat
		state.Combat = state.Combat or {}
		state.Combat.WinStreak = 0
		state.Combat.Active = false
		-- Track consecutive losses per stage for Haki stun hint
		state.Story.ConsecutiveLosses = state.Story.ConsecutiveLosses or {}
		local _lossKey = (state.Combat.ArcName or "?") .. ":" .. tostring(state.Combat.StageId or 0)
		state.Story.ConsecutiveLosses[_lossKey] = (state.Story.ConsecutiveLosses[_lossKey] or 0) + 1
		RE_Toast:FireClient(player, {Text = "Defeated. Train harder.", Color = "RED"})
	elseif session.Status == "Draw" then
		-- Reset win streak on draw and end combat
		state.Combat = state.Combat or {}
		state.Combat.WinStreak = 0
		state.Combat.Active = false
		RE_Toast:FireClient(player, {Text = "Time limit \226\128\148 draw.", Color = "AMBER"})
	end
	-- Always send state update after processTurn so client sees new HP/log/buffs
	services.DataService.setState(player.UserId, state)
	RE_StateUpdate:FireClient(player, state)
	state._handledUpdate = true
	return
end

-- ── FLEE COMBAT ───────────────────────────────────────────
function ActionFight.FleeCombat(state, action, player, services)
	local fSess = state.Combat and state.Combat.Session
	local fWon  = fSess and fSess.Status == "Won"
	-- Preserve win streak if already won; reset on flee from active fight
	local prevStreak = (state.Combat and state.Combat.WinStreak) or 0
	state.Combat = {Active = false}
	state.Combat.WinStreak = fWon and prevStreak or 0
	if not fWon then
		services.RE_Toast:FireClient(player, {Text = "Fled from combat.", Color = "MUTED"})
	end
	services.DataService.setState(player.UserId, state)
	services.RE_StateUpdate:FireClient(player, state)
	state._handledUpdate = true
	return
end

return ActionFight