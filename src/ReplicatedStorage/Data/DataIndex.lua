-- DataIndex.lua (ModuleScript -- ReplicatedStorage/Data)
-- Re-exports every split data module for backward compatibility.
-- Any script that previously did:
--     local Data = require(ReplicatedStorage.PrototypeData)
-- can now do:
--     local Data = require(ReplicatedStorage.Data.DataIndex)
-- and access the exact same API surface.
--
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DataFolder = ReplicatedStorage:WaitForChild("Data")

local DefaultState  = require(DataFolder:WaitForChild("DefaultState"))
local Pools         = require(DataFolder:WaitForChild("Pools"))
local Crew          = require(DataFolder:WaitForChild("Crew"))
local Skills        = require(DataFolder:WaitForChild("Skills"))
local StoryArcs     = require(DataFolder:WaitForChild("StoryArcs"))
local Progression   = require(DataFolder:WaitForChild("Progression"))
local Monetization  = require(DataFolder:WaitForChild("Monetization"))
local LiveContent   = require(DataFolder:WaitForChild("LiveContent"))

local DataIndex = {}

-- DefaultState
DataIndex.DefaultState = DefaultState.State
DataIndex.CreateState  = DefaultState.CreateState

-- Pools (rarity rates, item pools)
DataIndex.RarityRates  = Pools.RarityRates
DataIndex.LuckLevels   = Pools.LuckLevels
DataIndex.Bloodlines   = Pools.Bloodlines
DataIndex.Styles       = Pools.Styles
DataIndex.Fruits       = Pools.Fruits
DataIndex.Weapons      = Pools.Weapons
DataIndex.Equipment    = Pools.Equipment

-- Crew
DataIndex.Crew = Crew.Members

-- Skills
DataIndex.Skills = Skills.List

-- Story Arcs
DataIndex.StoryArcs = StoryArcs.Arcs

-- Progression (upgrades, jobs, dungeons, rebirth, daily rewards, haki, etc.)
DataIndex.UpgradeCategories    = Progression.UpgradeCategories
DataIndex.Upgrades             = Progression.Upgrades
DataIndex.Jobs                 = Progression.Jobs
DataIndex.RebirthRules         = Progression.RebirthRules
DataIndex.ParadiseRebirthRules = Progression.ParadiseRebirthRules
DataIndex.DailyRewards         = Progression.DailyRewards
DataIndex.PlaytimeTiers        = Progression.PlaytimeTiers
DataIndex.DailyTaskPool        = Progression.DailyTaskPool
DataIndex.getDailyTasks        = Progression.getDailyTasks
DataIndex.Dungeons             = Progression.Dungeons
DataIndex.DungeonMilestones    = Progression.DungeonMilestones
DataIndex.DungeonRarityWeights = Progression.DungeonRarityWeights
DataIndex.HakiTracks           = Progression.HakiTracks
DataIndex.DailyInfo            = Progression.DailyInfo

-- Monetization (gamepasses, products, promo codes, leaderboard season)
DataIndex.Gamepasses     = Monetization.Gamepasses
DataIndex.GamepassIds    = Monetization.GamepassIds
DataIndex.Products       = Monetization.Products
DataIndex.ProductIds     = Monetization.ProductIds
DataIndex.PromoCodes     = Monetization.PromoCodes
DataIndex.CurrentSeason  = Monetization.CurrentSeason

-- Live Content (achievements, events, battle pass)
DataIndex.Achievements = LiveContent.Achievements
DataIndex.Events       = LiveContent.Events
DataIndex.BattlePass   = LiveContent.BattlePass

return DataIndex