-- AchievementChecker.lua
-- Owns the checkAchievements function and all its internal logic.

local Rewards = require(script.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local AchievementChecker = {}

function AchievementChecker.check(state, player, PrototypeData, RE_Toast)
	local achDefs = PrototypeData.Achievements
	if not achDefs then return end
	state.Achievements = state.Achievements or {}
	for _, ach in ipairs(achDefs) do
		if not state.Achievements[ach.Id] then
			local earned = false
			-- Combat
			if ach.Id == "first_blood" then earned = (state.TotalWins or 0) >= 1
			elseif ach.Id == "ten_wins" then earned = (state.TotalWins or 0) >= 10
			elseif ach.Id == "hundred_wins" then earned = (state.TotalWins or 0) >= 100
			elseif ach.Id == "first_boss" then
				local anyBoss = false
				for _, ap in pairs(state.Story and state.Story.Progress or {}) do
					if ap.BossCleared then anyBoss = true; break end
				end
				earned = anyBoss
			elseif ach.Id == "arc_clear" then
				-- Must have cleared ALL stages in at least one arc
				for arcName, ap in pairs(state.Story and state.Story.Progress or {}) do
					if ap.BossCleared then
						-- Find arc def to count total stages
						for _, arcDef in ipairs(PrototypeData.StoryArcs) do
							if arcDef.Arc == arcName then
								local totalStages = 0
								for _, s in ipairs(arcDef.Stages) do totalStages += 1 end
								if (ap.HighestStageCleared or 0) >= totalStages then
									earned = true
									break
								end
							end
						end
					end
					if earned then break end
				end
			-- Progression
			elseif ach.Id == "first_upgrade" then
				for _, cat in pairs(state.Upgrades or {}) do
					if type(cat) == "table" then
						for _, v in pairs(cat) do
							if v > 0 then earned = true; break end
						end
					end
					if earned then break end
				end
			elseif ach.Id == "level_10" then earned = (state.Training and state.Training.PhysicalLevel or 0) >= 10
			elseif ach.Id == "level_50" then earned = (state.Training and state.Training.PhysicalLevel or 0) >= 50
			elseif ach.Id == "haki_unlock" then
				earned = (state.Haki and state.Haki.ArmamentUnlocked) or (state.Haki and state.Haki.ObservationUnlocked) or (state.Haki and state.Haki.ConquerorUnlocked)
			elseif ach.Id == "first_rebirth" then earned = (state.Stats and state.Stats.Rebirths or 0) >= 1
			-- Collection
			elseif ach.Id == "first_reroll" then earned = (state.TotalRolls or 0) >= 1
			elseif ach.Id == "rare_roll" then
				-- Check if any equipped build item is Rare+
				local rIdx = {Rare = 3, Epic = 4, Legendary = 5, Mythical = 6}
				for _, cat in ipairs({"Bloodline", "Style", "Fruit", "Weapon"}) do
					local item = state.Build and state.Build.Active and state.Build.Active[cat]
					if item and item ~= "" then
						for _, def in ipairs(PrototypeData[cat .. "s"] or PrototypeData[cat] or {}) do
							if def.Name == item and rIdx[def.Rarity] and rIdx[def.Rarity] >= 3 then
								earned = true; break
							end
						end
					end
					if earned then break end
				end
			elseif ach.Id == "legendary_roll" then
				local rIdx = {Legendary = 5, Mythical = 6}
				for _, cat in ipairs({"Bloodline", "Style", "Fruit", "Weapon"}) do
					local item = state.Build and state.Build.Active and state.Build.Active[cat]
					if item and item ~= "" then
						for _, def in ipairs(PrototypeData[cat .. "s"] or PrototypeData[cat] or {}) do
							if def.Name == item and rIdx[def.Rarity] and rIdx[def.Rarity] >= 5 then
								earned = true; break
							end
						end
					end
					if earned then break end
				end
			elseif ach.Id == "equip_full" then
				local eq = state.Equipment and state.Equipment.Equipped
				earned = eq and eq.Hat and eq.Armor and eq.Boots and eq.Accessory
				earned = earned and eq.Hat ~= "" and eq.Armor ~= "" and eq.Boots ~= "" and eq.Accessory ~= ""
			elseif ach.Id == "crew_full" then
				local filled = 0
				for i = 1, 4 do
					if state.Crew and state.Crew.Equipped and state.Crew.Equipped[i] and state.Crew.Equipped[i] ~= "" then filled = filled + 1 end
				end
				earned = filled >= 4
			-- Economy
			elseif ach.Id == "beli_10k" then earned = (state.TotalBeliEarned or 0) >= 10000
			elseif ach.Id == "beli_100k" then earned = (state.TotalBeliEarned or 0) >= 100000
			elseif ach.Id == "beli_1m" then earned = (state.TotalBeliEarned or 0) >= 1000000
			elseif ach.Id == "first_job" then earned = (state.JobsCompleted or 0) >= 1
			elseif ach.Id == "fish_catch" then earned = (state.FishCaught or 0) >= 1
			end

			if earned then
				state.Achievements[ach.Id] = Clock.now()
				-- Parse and grant reward
				local reward = ach.Reward or ""
				local beliMatch = reward:match("(%d+) Beli")
				if beliMatch then Rewards.grant(state, "Beli", tonumber(beliMatch), "achievement") end
				if reward:find("Bloodline Reroll") then Rewards.grant(state, "Rerolls.Bloodline", 1, "achievement") end
				if reward:find("Style Reroll") then Rewards.grant(state, "Rerolls.Style", 1, "achievement") end
				if reward:find("Fruit Reroll") then Rewards.grant(state, "Rerolls.Fruit", 1, "achievement") end
				if reward:find("Weapon Reroll") then Rewards.grant(state, "Rerolls.Weapon", 1, "achievement") end
				-- Toast notification
				if player and RE_Toast then
					RE_Toast:FireClient(player, {Text = "Achievement: " .. ach.Name .. "!", Color = "GOLD"})
				end
			end
		end
	end
end

return AchievementChecker