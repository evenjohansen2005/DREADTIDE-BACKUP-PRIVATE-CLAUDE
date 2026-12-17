-- LiveContent.lua (ModuleScript — ReplicatedStorage/Data)
-- Achievements, Events, BattlePass.
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local LiveContent = {}

-- ══════════════════════════════════════════════
-- ACHIEVEMENTS
-- ══════════════════════════════════════════════
LiveContent.Achievements = {
	-- Combat
	{Id = "first_blood", Name = "First Blood", Desc = "Win your first fight", Category = "Combat", Reward = "500 Beli", Icon = "⚔"},
	{Id = "ten_wins", Name = "Veteran Fighter", Desc = "Win 10 fights", Category = "Combat", Reward = "2000 Beli", Icon = "⚔"},
	{Id = "hundred_wins", Name = "Battle Hardened", Desc = "Win 100 fights", Category = "Combat", Reward = "10000 Beli", Icon = "⚔"},
	{Id = "first_boss", Name = "Boss Slayer", Desc = "Defeat your first boss", Category = "Combat", Reward = "1000 Beli", Icon = "⚔"},
	{Id = "arc_clear", Name = "Arc Conqueror", Desc = "Clear a complete story arc", Category = "Combat", Reward = "5000 Beli, Bloodline Reroll", Icon = "⚔"},

	-- Progression
	{Id = "first_upgrade", Name = "Getting Stronger", Desc = "Buy your first upgrade", Category = "Progression", Reward = "500 Beli", Icon = "⬆"},
	{Id = "level_10", Name = "Growing Power", Desc = "Reach Physical Level 10", Category = "Progression", Reward = "2000 Beli", Icon = "⬆"},
	{Id = "level_50", Name = "Peak Condition", Desc = "Reach Physical Level 50", Category = "Progression", Reward = "15000 Beli", Icon = "⬆"},
	{Id = "haki_unlock", Name = "Haki Awakening", Desc = "Unlock any Haki type", Category = "Progression", Reward = "3000 Beli", Icon = "⬆"},
	{Id = "first_rebirth", Name = "Born Again", Desc = "Complete your first Rebirth", Category = "Progression", Reward = "10000 Beli", Icon = "⬆"},

	-- Collection
	{Id = "first_reroll", Name = "Fate Spinner", Desc = "Perform your first reroll", Category = "Collection", Reward = "500 Beli", Icon = "🎲"},
	{Id = "rare_roll", Name = "Lucky Find", Desc = "Roll a Rare or better item", Category = "Collection", Reward = "2000 Beli", Icon = "🎲"},
	{Id = "legendary_roll", Name = "Golden Discovery", Desc = "Roll a Legendary item", Category = "Collection", Reward = "10000 Beli", Icon = "🎲"},
	{Id = "equip_full", Name = "Fully Equipped", Desc = "Fill all equipment slots", Category = "Collection", Reward = "3000 Beli", Icon = "🎲"},
	{Id = "crew_full", Name = "Full Crew", Desc = "Fill all crew slots", Category = "Collection", Reward = "5000 Beli", Icon = "🎲"},

	-- Economy
	{Id = "beli_10k", Name = "Pocket Change", Desc = "Earn 10,000 total Beli", Category = "Economy", Reward = "1000 Beli", Icon = "💰"},
	{Id = "beli_100k", Name = "Wealthy Pirate", Desc = "Earn 100,000 total Beli", Category = "Economy", Reward = "5000 Beli", Icon = "💰"},
	{Id = "beli_1m", Name = "Millionaire", Desc = "Earn 1,000,000 total Beli", Category = "Economy", Reward = "25000 Beli", Icon = "💰"},
	{Id = "first_job", Name = "Working Pirate", Desc = "Complete your first job", Category = "Economy", Reward = "500 Beli", Icon = "💰"},
	{Id = "fish_catch", Name = "Angler", Desc = "Catch your first fish", Category = "Economy", Reward = "500 Beli", Icon = "💰"},
}

-- Events System (times are placeholder, update before launch)
-- Set real Unix timestamps before activating each event
LiveContent.Events = {
	-- Update 1: Welcome Event (activate Day 1-7 post-launch)
	welcome_event = {
		Name = "Welcome Aboard!",
		Desc = "Celebrate the launch of Pirate Incremental! All Beli rewards doubled.",
		StartTime = 1774502400,   -- March 23, 2026 UTC midnight
		EndTime = 1775107200,     -- March 30, 2026 UTC midnight
		Multipliers = {Beli = 2},
		Reward = {Beli = 5000, BloodlineRerolls = 1, StyleRerolls = 1, FruitRerolls = 1, WeaponRerolls = 1},
		Badge = "LAUNCH",
		Color = "GOLD",
	},
	-- Update 3: Haki Awakening (activate Week 3)
	haki_boost = {
		Name = "Haki Awakening",
		Desc = "The will of the sea surges! Haki XP gain doubled for a limited time.",
		StartTime = 0,
		EndTime = 0,
		Multipliers = {HakiXP = 2},
		Reward = {Beli = 10000},
		Badge = "HAKI",
		Color = "PURPLE",
	},
	-- Update 4: Beli Rush (activate Week 4)
	beli_boost = {
		Name = "Beli Rush",
		Desc = "The markets are booming! All Beli rewards tripled.",
		StartTime = 0,
		EndTime = 0,
		Multipliers = {Beli = 3},
		Reward = {Beli = 25000},
		Badge = "RUSH",
		Color = "GREEN",
	},
	-- Dungeon Weekend (recurring)
	dungeon_weekend = {
		Name = "Dungeon Frenzy",
		Desc = "Dungeon drop rates increased! Clear the depths for rare loot.",
		StartTime = 0,
		EndTime = 0,
		Multipliers = {DungeonDropRate = 1.5},
		Reward = {Beli = 15000, WeaponRerolls = 2},
		Badge = "DUNGEON",
		Color = "TEAL",
	},
	-- Reroll Festival (monthly)
	reroll_fest = {
		Name = "Festival of Fate",
		Desc = "The spirits smile upon you! Rare+ rates boosted for all rerolls.",
		StartTime = 0,
		EndTime = 0,
		Multipliers = {LuckBoost = 1},
		Reward = {BloodlineRerolls = 3, StyleRerolls = 3, FruitRerolls = 3, WeaponRerolls = 3},
		Badge = "FEST",
		Color = "AMBER",
	},
}

-- Battle Pass / Season Pass
LiveContent.BattlePass = {
	Season = 1,
	Name = "Rookie Voyage",
	MaxTier = 30,
	XPPerTier = 12000,
	SeasonEndTime = 1777699200,  -- April 30, 2026 UTC midnight (Season 1 runs ~5 weeks)
	EndTime = 1777699200,        -- Alias for SeasonEndTime (used by client countdown display)
	-- XP sources: fight wins (120), job completes (15), daily challenges (200), dungeon clears (150), rerolls (25)
	Tiers = {
		-- {Tier, FreeReward, PremiumReward}
		-- Psychology: front-loaded, reroll-dominant, milestone spikes at 5/10/15/20/25/30
		-- Premium = 2.5-3x free. Tier 1 premium is MASSIVE impulse hook.
		-- THE HOOK (Tiers 1-5)
		{1,  {Beli = 200000, BloodlineRerolls = 1, StyleRerolls = 1, FruitRerolls = 1, WeaponRerolls = 1}, {BloodlineRerolls = 5, StyleRerolls = 5, FruitRerolls = 5, WeaponRerolls = 5}},
		{2,  {BloodlineRerolls = 2}, {FruitRerolls = 3, WeaponRerolls = 3}},
		{3,  {Beli = 500000}, {Beli = 2000000, StyleRerolls = 2}},
		{4,  {FruitRerolls = 2}, {BloodlineRerolls = 3, StyleRerolls = 3}},
		{5,  {Beli = 1000000, BloodlineRerolls = 2, StyleRerolls = 2, FruitRerolls = 2, WeaponRerolls = 2}, {Beli = 3000000, BloodlineRerolls = 3, StyleRerolls = 3, FruitRerolls = 3, WeaponRerolls = 3}},
		-- REINFORCEMENT (Tiers 6-10)
		{6,  {WeaponRerolls = 2}, {FruitRerolls = 4}},
		{7,  {Beli = 750000}, {Beli = 3000000}},
		{8,  {StyleRerolls = 2, BloodlineRerolls = 1}, {BloodlineRerolls = 4, WeaponRerolls = 3}},
		{9,  {Beli = 1000000}, {Beli = 4000000, StyleRerolls = 2}},
		{10, {Beli = 2000000, BloodlineRerolls = 3, StyleRerolls = 3, FruitRerolls = 3, WeaponRerolls = 3}, {Beli = 10000000, BloodlineRerolls = 5, StyleRerolls = 5, FruitRerolls = 5, WeaponRerolls = 5}},
		-- STEADY (Tiers 11-15)
		{11, {BloodlineRerolls = 2}, {WeaponRerolls = 4}},
		{12, {Beli = 1500000}, {Beli = 5000000}},
		{13, {WeaponRerolls = 2, FruitRerolls = 2}, {StyleRerolls = 4, BloodlineRerolls = 3}},
		{14, {Beli = 2000000}, {Beli = 6000000, FruitRerolls = 2}},
		{15, {Beli = 2000000, BloodlineRerolls = 2, StyleRerolls = 2, FruitRerolls = 2, WeaponRerolls = 2}, {Beli = 8000000, BloodlineRerolls = 4, StyleRerolls = 4, FruitRerolls = 4, WeaponRerolls = 4}},
		-- BUILDING (Tiers 16-20)
		{16, {StyleRerolls = 3}, {BloodlineRerolls = 5}},
		{17, {Beli = 2500000}, {Beli = 8000000}},
		{18, {BloodlineRerolls = 3, FruitRerolls = 2}, {FruitRerolls = 5, WeaponRerolls = 4}},
		{19, {Beli = 3000000}, {Beli = 10000000, StyleRerolls = 3}},
		{20, {Beli = 5000000, BloodlineRerolls = 3, StyleRerolls = 3, FruitRerolls = 3, WeaponRerolls = 3}, {Beli = 20000000, BloodlineRerolls = 8, StyleRerolls = 8, FruitRerolls = 8, WeaponRerolls = 8}},
		-- ESCALATION (Tiers 21-25)
		{21, {WeaponRerolls = 3, FruitRerolls = 2}, {BloodlineRerolls = 6, StyleRerolls = 5}},
		{22, {Beli = 5000000}, {Beli = 15000000}},
		{23, {BloodlineRerolls = 3, StyleRerolls = 3}, {FruitRerolls = 6, WeaponRerolls = 5}},
		{24, {Beli = 5000000, FruitRerolls = 2}, {Beli = 15000000, BloodlineRerolls = 5}},
		{25, {Beli = 5000000, BloodlineRerolls = 4, StyleRerolls = 4, FruitRerolls = 4, WeaponRerolls = 4}, {Beli = 25000000, BloodlineRerolls = 10, StyleRerolls = 10, FruitRerolls = 10, WeaponRerolls = 10}},
		-- THE FINALE (Tiers 26-30)
		{26, {FruitRerolls = 4, WeaponRerolls = 3}, {StyleRerolls = 8, BloodlineRerolls = 6}},
		{27, {Beli = 8000000}, {Beli = 20000000}},
		{28, {BloodlineRerolls = 4, StyleRerolls = 4}, {FruitRerolls = 8, WeaponRerolls = 8}},
		{29, {Beli = 10000000, BloodlineRerolls = 5, StyleRerolls = 5, FruitRerolls = 5, WeaponRerolls = 5}, {Beli = 30000000, BloodlineRerolls = 10, StyleRerolls = 10, FruitRerolls = 10, WeaponRerolls = 10}},
		{30, {Beli = 10000000, BloodlineRerolls = 5, StyleRerolls = 5, FruitRerolls = 5, WeaponRerolls = 5}, {Beli = 50000000, BloodlineRerolls = 15, StyleRerolls = 15, FruitRerolls = 15, WeaponRerolls = 15}},
	},
}

return LiveContent