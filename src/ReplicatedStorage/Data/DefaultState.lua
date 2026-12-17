-- DefaultState.lua (ModuleScript — ReplicatedStorage/Data)
-- Player default state template + CreateState factory.
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))

local DefaultState = {}

DefaultState.State = {
	Stats = {
		Beli        = 5000,
		Bounty      = 0,
		Arc         = "East Blue Dawn",
		Rebirths    = 0,

		Damage      = 50,
		MaxHP       = 500,
		CritChance  = 0,
		DodgeChance = 0,
		AntiDodge   = 0,
		Speed          = 100,   -- affects who goes first (opener only)
		Defense        = 0,     -- flat % damage reduction, cap 60%
		CritBonus      = 0,     -- equipment crit chance bonus (percentage points, 0-100)
		AntiDodgeBonus = 0,     -- equipment anti-dodge bonus (percentage points, 0-100)
		CombatRegenPct = 0,     -- passive HP regen per round from crew (e.g. Medic: 2%)
		CooldownReduction = 0,  -- bonus cooldown ticks per round from crew (e.g. Shipwright: 1)
	},

	Training = {
		Current          = "Physical",
		PhysicalLevel    = 1,
		PhysicalXP       = 0,
		PhysicalXPToNext = 20000,
		Title            = "Rookie I",
		XPPerSecond      = 0.0,
		NextUnlockText   = "Reach Physical Lv.3 to unlock stronger training options.",

		HakiUnlocked = {
			Armament    = false,
			Observation = false,
			Conqueror   = false,
		},
	},

	Rerolls = {
		Bloodline = 2,
		Fruit     = 1,
		Style     = 0,
		Weapon    = 0,
	},

	Pity = {
		Bloodline = 0,
		Fruit     = 0,
		Style     = 0,
		Weapon    = 0,
	},

	Timers = {
		BloodlineRemaining = 1800,
	},

	Fishing = {
		LastCatch        = "None",
		LastCatchBeli    = 0,
		AutoFishOwned    = false,
		AutoFishEnabled  = true,
		RodName          = "Basic Rod",
		LuckBonus        = 0,
		Streak           = 0,
	},

	Build = {
		Active = {
			Bloodline = "Civilian",
			Fruit     = "None",
			Style     = "Brawler",
			Weapon    = "None",
		},
		Stored = {
			Bloodline = nil,
			Fruit     = nil,
			Style     = nil,
			Weapon    = nil,
		},
		Stored2 = {
			Bloodline = nil,
			Fruit     = nil,
			Style     = nil,
			Weapon    = nil,
		},
	},

	Inventory = {
		BloodlinesOwned = {"Civilian"},
		FruitsOwned     = {"None"},
		StylesOwned     = {"Brawler"},
		WeaponsOwned    = {"None"},
		EquipmentOwned  = {},
		CrewOwned       = {},
	},

	Skills = {
		UnlockedSlots = 3,   -- 3 base slots; buy upgrades to unlock 4, 5, 6.
		Equipped = {
			[1] = "Jab",
			[2] = "Brace",
			[3] = nil,
			[4] = nil,
			[5] = nil,
			[6] = nil,
		},
	},

	Equipment = {
		Equipped = {
			Hat       = nil,
			Armor     = nil,
			Boots     = nil,
			Accessory = nil,
		},
	},

	Crew = {
		UnlockedSlots      = 1,
		HasRobuxFourthSlot = false,
		Equipped = {false, false, false, false},
		-- Active missions: {[crewName] = {Tier=N, StartTime=unixtime}}
		-- Cleared when player collects. Crew passives remain active while on mission.
		Missions = {},
	},

	Story = {
		BestStageEver = 0, -- global stage index (1..93) of the best clear ever; survives rebirth; first-clear rewards pay once per save
		CurrentArc   = "East Blue Dawn",
		CurrentStage = 1,
		Progress = {
			["East Blue Dawn"]          = {HighestStageCleared = 0, BossCleared = false},
			["Clown Harbor"]            = {HighestStageCleared = 0, BossCleared = false},
			["Quiet Shore"]             = {HighestStageCleared = 0, BossCleared = false},
			["Sea Restaurant"]          = {HighestStageCleared = 0, BossCleared = false},
			["Fishman Fortress"]        = {HighestStageCleared = 0, BossCleared = false},
			["Execution Port"]          = {HighestStageCleared = 0, BossCleared = false},
			["Frozen Kingdom"]          = {HighestStageCleared = 0, BossCleared = false},
			["Desert Kingdom"]          = {HighestStageCleared = 0, BossCleared = false},
			["Sky Island"]              = {HighestStageCleared = 0, BossCleared = false},
			["Shipwright City"]         = {HighestStageCleared = 0, BossCleared = false},
			["Ghost Ship"]              = {HighestStageCleared = 0, BossCleared = false},
			["Grove Archipelago"]       = {HighestStageCleared = 0, BossCleared = false},
			["Great Prison / Navy HQ"]  = {HighestStageCleared = 0, BossCleared = false},
		-- New World arcs (unlocked after Paradise Rebirth)
		["Undersea Kingdom"]        = {HighestStageCleared = 0, BossCleared = false},
		["Hazard Island"]           = {HighestStageCleared = 0, BossCleared = false},
		["String Kingdom"]               = {HighestStageCleared = 0, BossCleared = false},
		["Sweet Kingdom"]           = {HighestStageCleared = 0, BossCleared = false},
		["Samurai Country"]         = {HighestStageCleared = 0, BossCleared = false},
		},
		ConsecutiveLosses = {},  -- {["Arc:StageId"] = count} -- resets on win
	},

	-- Upgrades: dictionary {UpgradeName = currentLevel}
	Upgrades = {
		Combat      = {},
		Training    = {},
		Economy     = {},
		Utility     = {},
		Progression = {},
	},

	Jobs = {
		Active    = nil,
		StartTime = nil,
		Duration  = nil,
		Reward    = nil,
	},

	Dungeon = {
		ActiveRun = nil,  -- {DungeonId, Floor, AccumulatedBeli, AccumulatedBounty, AccumulatedDrops, AccumulatedRerolls, AutoFight}
		DeepestFloor = {},  -- {[dungeonId] = highestFloor}
		AutoSalvage = {Common = false, Uncommon = false, Rare = false, Epic = false, Legendary = false, Mythical = false},
	},

	Settings = {
		ConfirmRebirth         = true,
		RerollConfirmThreshold = "Epic",
		MusicEnabled           = true,
		SFXEnabled             = true,
	},

	Haki = {
		Armament = 0,
		ArmamentXP = 0,
		ArmamentXPToNext = 20000,
		Observation = 0,
		ObservationXP = 0,
		ObservationXPToNext = 20000,
		Conqueror = 0,
		ConquerorXP = 0,
		ConquerorXPToNext = 20000,
		ArmamentUnlocked = false,
		ObservationUnlocked = false,
		ConquerorUnlocked = false,
		TrainingType = "Physical",  -- "Physical", "Armament", "Observation", "Conqueror"
	},

	Currency = {
		Gems = 0,
		RebirthCredits = 0,
	},

	RebirthShop = {
		-- One-time perks (true = purchased)
		GemPack = false,
		JobEfficiency1 = false,
		JobEfficiency2 = false,
		VeteranInstinct = false,
		LuckyFisher = false,
		BountyHunter = false,
		FishAutoCast = false,
		CrewMaster = false,
		KeepT1Upgrades = false,
		RerollFortune = false,
		HakiProdigy = false,
		AutoUpgrade = false,
		-- Stackable boosts (0-20)
		EternalStrength = 0,
		EternalVitality = 0,
		BeliMastery = 0,
		XPMastery = 0,
		CriticalEye = 0,
		DodgeMastery = 0,
		AntiDodgeMastery = 0,
		SpeedDemon = 0,
		DefenseWall = 0,
	},

	Flags = {
		IntroSeen         = false,
		FirstRollDone     = false,
		FirstFightWon     = false,
		FirstUpgradeDone  = false,
		FirstJobDone      = false,
		TutorialComplete  = false,
		UnlockTier        = 0,
		SeenBossIntros    = {},
	},

	Daily = {
		StreakDay              = 0,   -- last claimed day (0 = none ever)
		StreakClaimedTime      = 0,   -- unix time of last streak claim
		StreakMissed           = nil, -- grace flag: true if player already used their 1-day streak grace
		PlaytimeSeconds        = 0,   -- accumulated today playtime in seconds
		ClaimedTiers           = {},  -- {[1]=true,...} playtime milestones claimed today
		DayStartTime           = 0,   -- unix time when today's tally started
		LastLoginTime          = 0,   -- unix time of last login (for return gift)
		PassiveBountyToday     = 0,   -- passive bounty earned today (cap: 50,000/day)
		ReturnGiftCount        = 0,   -- return gifts granted in current 28-day window
		ReturnGiftWindowStart  = 0,   -- unix time when the current 28-day window opened
	},

	Shop = {
		Slots              = {},   -- array of {Name, Rarity, Type, Price, Sold=false}
		RefreshTime        = 0,    -- unix timestamp of next free refresh
		LastManualRefresh  = 0,    -- unix timestamp of last manual shop refresh (30s cooldown)
	},

	-- New World gate: set to true after The Magma Admiral beaten + 12 arcs cleared + 50M Bounty
	ParadiseRebirth = false,

	-- Achievement tracking
	Achievements = {},  -- stores completed achievement IDs
	TotalBeliEarned = 0,  -- lifetime tracker for economy achievements
	TotalWins = 0,  -- lifetime tracker for combat achievements
	TotalRolls = 0,  -- lifetime tracker for collection achievements
	JobsCompleted = 0,  -- lifetime tracker for economy achievements
	FishCaught = 0,  -- lifetime tracker for economy achievements

	-- Offline earnings: unix timestamp of last logout (set by PlayerRemoving)
	LastLogoutTime = 0,

	-- Events
	ClaimedEvents = {},

	-- Battle Pass
	BattlePassXP = 0,
	BattlePassTier = 0,
	BattlePassClaimed = {},
	BattlePassFreeClaimed = {},
	BattlePassPremClaimed = {},
	BattlePassPremium = false,
	HardPity = {},

	-- First-Purchase Bonus: tracks whether player received their first Robux purchase bonus
	FirstPurchaseBonus = false,
}

function DefaultState.CreateState()
	return Utils.deepCopy(DefaultState.State)
end

return DefaultState