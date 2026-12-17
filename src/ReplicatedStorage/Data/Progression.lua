-- Progression.lua (ModuleScript — ReplicatedStorage/Data)
-- Upgrades, Jobs, Dungeons, RebirthRules, ParadiseRebirthRules,
-- DailyRewards, PlaytimeTiers, HakiTracks, DailyInfo.
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local Progression = {}

-- ══════════════════════════════════════════════
-- UPGRADES  (multi-level)
-- Cost for level N = BaseCost * (GrowthRate ^ N)  where N = currentLevel (0-indexed)
-- EffectPerLevel applied once per owned level in applyBuildBonuses
-- ══════════════════════════════════════════════
-- UpgradeCategories kept for legacy UI compat; Upgrades is now a flat array with UnlockTier.
Progression.UpgradeCategories = {"Combat", "Training", "Economy", "Tier2", "Tier3"}

-- ══════════════════════════════════════════════
-- UPGRADES  (Section 3 redesign — three tiers)
-- UnlockTier: 1=start, 2=Arc 6 cleared, 3=Arc 15 cleared
-- Cost for level N = BaseCost * (GrowthRate ^ N)  (N=0 for Lv1)
-- ══════════════════════════════════════════════
Progression.Upgrades = {
	-- ── TIER 1 — COMBAT ─────────────────────────────────────────
	{Name="Combat Manual",        Desc="Raise base damage.",             BaseCost=5000,    GrowthRate=1.45, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="DMGMult",    Value=0.04}},
	{Name="Iron Will",            Desc="Increase base HP.",              BaseCost=4000,    GrowthRate=1.43, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="HPMult",     Value=0.04}},
	{Name="Evasion Steps",        Desc="Increase dodge chance.",         BaseCost=9000,    GrowthRate=1.48, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="DodgeChance",Value=2}},
	{Name="Precision Training",   Desc="Improve critical hit chance.",   BaseCost=10000,   GrowthRate=1.48, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="CritChance", Value=1}},
	{Name="Sprint Practice",      Desc="Gain Opening Speed.",            BaseCost=12000,   GrowthRate=1.48, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="Speed",      Value=3}},
	{Name="Defense Training",     Desc="Reduce incoming damage.",        BaseCost=8000,    GrowthRate=1.46, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="Defense",    Value=2}},
	-- ── TIER 1 — TRAINING ───────────────────────────────────────
	{Name="Pushup Routine",       Desc="Faster Physical XP.",            BaseCost=6000,    GrowthRate=1.45, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="XPMult",     Value=0.12}},
	{Name="Training Manual",      Desc="Bigger training returns.",       BaseCost=9000,    GrowthRate=1.48, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="XPMult",     Value=0.10}},
	{Name="Haki Focus",           Desc="Faster Haki XP.",               BaseCost=15000,   GrowthRate=1.48, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="HakiXPMult", Value=0.10}},
	-- ── TIER 1 — ECONOMY ────────────────────────────────────────
	{Name="Dock Ledger",          Desc="More Beli from jobs.",           BaseCost=5500,    GrowthRate=1.45, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="BeliMult",   Value=0.10}},
	{Name="Lucky Hook",           Desc="Better fishing Beli.",           BaseCost=7000,    GrowthRate=1.45, MaxLevel=15, UnlockTier=1, EffectPerLevel={Stat="FishBeli",   Value=0.10}},
	{Name="Fisherman's Eye",      Desc="+1 fishing luck per level.",     BaseCost=8000,    GrowthRate=1.48, MaxLevel=10, UnlockTier=1, EffectPerLevel={Stat="FishLuck",   Value=1}},
	{Name="Quick Reel",           Desc="-1s fishing cooldown.",          BaseCost=12000,   GrowthRate=1.80, MaxLevel=2,  UnlockTier=1, EffectPerLevel={Stat="FishCooldown",Value=1.0}},
	{Name="Bounty Poster Printer",Desc="More bounty per fight.",         BaseCost=20000,   GrowthRate=1.48, MaxLevel=40, UnlockTier=1, EffectPerLevel={Stat="BountyMult", Value=0.12}},
	{Name="Skill Scroll I",       Desc="Unlock 4th skill slot.",         BaseCost=50000,   GrowthRate=1.00, MaxLevel=1,  UnlockTier=1, EffectPerLevel={Stat="SkillSlot",  Value=1}},
	-- ── TIER 2 — MID-GAME (Arc 6 cleared) ────────────────────────
	{Name="Battle Hardening",     Desc="Raise combat damage (Tier 2).", BaseCost=150000,  GrowthRate=1.42, MaxLevel=40, UnlockTier=2, EffectPerLevel={Stat="DMGMult",    Value=0.06}},
	{Name="Endurance Training",   Desc="Raise max HP (Tier 2).",        BaseCost=120000,  GrowthRate=1.40, MaxLevel=40, UnlockTier=2, EffectPerLevel={Stat="HPMult",     Value=0.06}},
	{Name="Skill Amplifier",      Desc="+5% skill damage per level.",    BaseCost=180000,  GrowthRate=1.44, MaxLevel=40, UnlockTier=2, EffectPerLevel={Stat="SkillDMG",   Value=0.05}},
	{Name="Devil Fruit Mastery",  Desc="Enhances fruit passive bonus.",  BaseCost=240000,  GrowthRate=1.46, MaxLevel=40, UnlockTier=2, EffectPerLevel={Stat="FruitPassive",Value=0.03}},
	{Name="Equipment Luck",       Desc="Better equipment drops.",        BaseCost=210000,  GrowthRate=1.48, MaxLevel=10, UnlockTier=2, EffectPerLevel={Stat="EquipLuck",   Value=0.02}},
	{Name="Crew Stamina",         Desc="Faster crew missions.",          BaseCost=105000,  GrowthRate=1.40, MaxLevel=10, UnlockTier=2, EffectPerLevel={Stat="CrewStamina", Value=0.08}},
	{Name="Storage Notes",        Desc="Faster XP gain (Tier 2).",      BaseCost=135000,  GrowthRate=1.42, MaxLevel=12, UnlockTier=2, EffectPerLevel={Stat="XPMult",     Value=0.08}},
	{Name="Beli Boost",           Desc="Boost all Beli income.",         BaseCost=100000,  GrowthRate=1.42, MaxLevel=40, UnlockTier=2, EffectPerLevel={Stat="BeliMult",   Value=0.08}},
	{Name="Rebirth Credit Boost", Desc="+5 credits per rebirth.",        BaseCost=500000,  GrowthRate=1.00, MaxLevel=1,  UnlockTier=2, EffectPerLevel={Stat="RebirthCreditBoost", Value=5}},
	{Name="Skill Scroll II",      Desc="Unlock 5th skill slot.",         BaseCost=500000,  GrowthRate=1.00, MaxLevel=1,  UnlockTier=2, EffectPerLevel={Stat="SkillSlot",  Value=1}},
	-- ── TIER 3 — LATE-GAME (Arc 15 cleared) ───────────────────────
	{Name="Open Waters Mastery",  Desc="Raise combat damage (Tier 3).", BaseCost=150000000, GrowthRate=1.52, MaxLevel=50, UnlockTier=3, EffectPerLevel={Stat="DMGMult",       Value=0.08}},
	{Name="Haki Reinforcement",   Desc="+6% DMG and HP per level.",     BaseCost=180000000, GrowthRate=1.54, MaxLevel=50, UnlockTier=3, EffectPerLevel={Stat="DMGMult",       Value=0.06, Stat2="HPMult", Value2=0.06}},
	{Name="Rebirth Boost",        Desc="Improves all rebirth multipliers.", BaseCost=240000000, GrowthRate=1.56, MaxLevel=10, UnlockTier=3, EffectPerLevel={Stat="RebirthBoost",Value=0.02}},
	{Name="Open Waters Atlas",    Desc="+6% all Beli income per level.", BaseCost=150000000, GrowthRate=1.52, MaxLevel=40, UnlockTier=3, EffectPerLevel={Stat="BeliMult",       Value=0.06}},
	{Name="Conqueror's Aura",     Desc="Chance to stun enemy.",          BaseCost=200000000, GrowthRate=1.60, MaxLevel=10, UnlockTier=3, EffectPerLevel={Stat="ConquerorAura",  Value=0.005}},
	{Name="Critical Mastery",     Desc="Increase crit damage multiplier.", BaseCost=250000000, GrowthRate=1.58, MaxLevel=10, UnlockTier=3, EffectPerLevel={Stat="CritDamageMult",Value=0.05}},
	{Name="Bounty Hunter",        Desc="Massive bounty gain boost.",     BaseCost=180000000, GrowthRate=1.52, MaxLevel=40, UnlockTier=3, EffectPerLevel={Stat="BountyMult",     Value=0.10}},
	{Name="Vitality Shield",      Desc="Start combat with HP barrier.",  BaseCost=220000000, GrowthRate=1.55, MaxLevel=15, UnlockTier=3, EffectPerLevel={Stat="VitalityShield", Value=0.01}},
	{Name="Skill Scroll III",     Desc="Unlock 6th skill slot.",         BaseCost=300000000, GrowthRate=1.00, MaxLevel=1,  UnlockTier=3, EffectPerLevel={Stat="SkillSlot",     Value=1}},
	{Name="Crew Permit",          Desc="Unlock another crew slot.",      BaseCost=750000000, GrowthRate=2.20, MaxLevel=3,  UnlockTier=3, EffectPerLevel={Stat="CrewSlot",       Value=1}},
}

-- ══════════════════════════════════════════════
-- JOBS
-- ══════════════════════════════════════════════
-- Jobs: ~2.75× scaling per tier. Duration in seconds. Reward = Beli per completion.
-- BeliPerMin = Reward / (Duration/60) for reference — used in UI display.
-- All income scales further with upgrades (BeliMult) and rebirth bonuses.
Progression.Jobs = {
	{Name="Odd Jobs",           Unlock="Default",              UnlockArc=nil,             Duration=10, Reward=1000,          Locked=false},
	{Name="Dock Work",          Unlock="Beat Captain Ironaxe", UnlockArc="East Blue Dawn",    Duration=10, Reward=2750,          Locked=true},
	{Name="Delivery Routes",    Unlock="Beat The Clown",       UnlockArc="Clown Harbor",      Duration=10, Reward=7500,          Locked=true},
	{Name="Village Guard",      Unlock="Beat The Black Cat",   UnlockArc="Quiet Shore",       Duration=10, Reward=20000,         Locked=true},
	{Name="Bounty Hunting",     Unlock="Beat The Armored Pirate", UnlockArc="Sea Restaurant", Duration=10, Reward=55000,         Locked=true},
	{Name="Escort Mission",     Unlock="Beat Shark Captain",   UnlockArc="Fishman Fortress",  Duration=10, Reward=150000,        Locked=true},
	{Name="Pirate Raid",        Unlock="Beat The Smoke Marine",UnlockArc="Execution Port",    Duration=10, Reward=400000,        Locked=true},
	{Name="Navy Evasion",       Unlock="Beat The Sand Warlord",UnlockArc="Desert Kingdom",    Duration=10, Reward=1100000,       Locked=true},
	{Name="Open Sea Scout",     Unlock="Beat The Thunder God", UnlockArc="Sky Island",        Duration=10, Reward=3000000,       Locked=true},
	{Name="Warlord Contact",    Unlock="Beat The Leopard Assassin", UnlockArc="Shipwright City",   Duration=10, Reward=8000000,       Locked=true},
	{Name="Revolutionary Work",      Unlock="Beat The Shadow Warlord",  UnlockArc="Ghost Ship",              Duration=10, Reward=22000000,      Locked=true},
	-- ── New World Jobs (~2.75× scaling chain, require Paradise Rebirth to unlock) ──
	{Name="Navy HQ Defector",        Unlock="Beat The Magma Admiral",   UnlockArc="Great Prison / Navy HQ", Duration=10, Reward=60000000,      Locked=true},
	{Name="Seafist Training",        Unlock="Beat The Steroid Shark",   UnlockArc="Undersea Kingdom",        Duration=10, Reward=165000000,     Locked=true},
	{Name="Chemical Smuggling",      Unlock="Beat The Gas Scientist",   UnlockArc="Hazard Island",           Duration=10, Reward=450000000,     Locked=true},
	{Name="Colosseum Champion",      Unlock="Beat The String Warlord",  UnlockArc="String Kingdom",               Duration=10, Reward=1200000000,   Locked=true},
	{Name="Sweet Domain",            Unlock="Beat The Soul Empress",    UnlockArc="Sweet Kingdom",           Duration=10, Reward=3300000000,    Locked=true},
	{Name="Demon Island Raider",     Unlock="Beat The Dragon Emperor",  UnlockArc="Samurai Country",         Duration=10, Reward=9000000000,    Locked=true},
}

-- ══════════════════════════════════════════════
-- REBIRTH
-- ══════════════════════════════════════════════
Progression.RebirthRules = {
	NeedBeli    = 200000000,   -- Base cost. Actual cost = Base * 2^rebirthCount
	NeedBounty  = 1000000,     -- Base cost. Actual cost = Base * 2^rebirthCount
	NeedLevel   = 1,   -- no Physical level gate
	-- Arc gate escalates with rebirth count: index = min(rebirthCount+1, #ArcGates)
	ArcGates = {
		"Fishman Fortress",    -- Rebirth 0→1 (arc 5)
		"Execution Port",      -- Rebirth 1→2 (arc 6)
		"Frozen Kingdom",      -- Rebirth 2→3 (arc 7)
		"Desert Kingdom",      -- Rebirth 3→4 (arc 8)
		"Sky Island",          -- Rebirth 4→5 (arc 9)
		"Shipwright City",     -- Rebirth 5→6 (arc 10)
		"Ghost Ship",          -- Rebirth 6→7 (arc 11)
		"Grove Archipelago",   -- Rebirth 7→8 (arc 12)
		"Great Prison / Navy HQ", -- Rebirth 8+ (arc 13, caps here)
	},
	-- Applied per rebirth in applyBuildBonuses (additive, not multiplicative between types)
	Multipliers = {
		XPPerRebirth      = 0.25,  -- +25% XP per rebirth
		BeliPerRebirth    = 0.20,  -- +20% Beli per rebirth
		BountyPerRebirth  = 0.15,  -- +15% Bounty per rebirth
		DMGPerRebirth     = 0.10,  -- +10% DMG per rebirth
		HPPerRebirth      = 0.10,  -- +10% HP per rebirth
	},
	-- UI display helpers (kept from original)
	CurrentBonuses = {
		PhysicalTraining = "1.00x",
		HakiTraining     = "1.00x",
		BeliGain         = "1.00x",
		BountyGain       = "1.00x",
	},
	NextBonuses = {
		PhysicalTraining = "1.25x",
		HakiTraining     = "1.25x",
		BeliGain         = "1.20x",
		BountyGain       = "1.15x",
		Reward           = "+1 Reroll (each type)",
	},
}

-- ══════════════════════════════════════════════
-- PARADISE REBIRTH (one-time prestige gate)
-- Unlocks New World arcs 13–17 and grants permanent +15% ATK and +15% HP.
-- Requirements: Beat The Magma Admiral (Arc 12 boss) + all 12 arcs cleared + 50M Bounty.
-- ══════════════════════════════════════════════
Progression.ParadiseRebirthRules = {
	-- Requirements
	NeedBossArc    = "Great Prison / Navy HQ",  -- must have BossCleared = true
	NeedAllArcs    = {                            -- all must be BossCleared
		"East Blue Dawn", "Clown Harbor", "Quiet Shore", "Sea Restaurant", "Fishman Fortress",
		"Execution Port", "Frozen Kingdom", "Desert Kingdom", "Sky Island", "Shipwright City",
		"Ghost Ship", "Great Prison / Navy HQ",
	},
	NeedBounty     = 50000000,   -- 50 million bounty
	-- Permanent stat bonuses granted on completion (applied every login via applyBuildBonuses)
	ATKBonus       = 0.15,  -- +15% base ATK (additive with other DMGMult)
	HPBonus        = 0.15,  -- +15% base HP  (additive with other HPMult)
	-- UI strings
	Label          = "Paradise Rebirth",
	Desc           = "Transcend Paradise and cross into the New World. Grants +15% ATK, +15% HP, and unlocks Arcs 13\xe2\x80\x9317.",
	RequirementText= "Clear all 12 Great Sea arcs, defeat The Magma Admiral, and reach 50M Bounty.",
}

-- ══════════════════════════════════════════════
-- DAILY REWARDS  (7-day streak)
-- Beli × arcScale at claim time.
-- ══════════════════════════════════════════════
Progression.DailyRewards = {
	{Day=1, BeliJobMult=1,    Rerolls={Bloodline=1, Fruit=1, Style=1, Weapon=1}},
	{Day=2, BeliJobMult=2,    Rerolls={Bloodline=2, Fruit=2, Style=2, Weapon=2}},
	{Day=3, BeliJobMult=5,    Rerolls={Bloodline=3, Fruit=3, Style=3, Weapon=3}},
	{Day=4, BeliJobMult=8,    Rerolls={Bloodline=4, Fruit=4, Style=4, Weapon=4}},
	{Day=5, BeliJobMult=15,   Rerolls={Bloodline=5, Fruit=5, Style=5, Weapon=5}},
	{Day=6, BeliJobMult=25,   Rerolls={Bloodline=6, Fruit=6, Style=6, Weapon=6}},
	{Day=7, BeliJobMult=50,   Rerolls={Bloodline=7, Fruit=7, Style=7, Weapon=7}},
}

-- ══════════════════════════════════════════════
-- PLAYTIME TIERS  (cumulative today, resets every 24h)
-- Beli × arcScale at claim time.  Max 3 hours (old 14h tiers were dead content).
-- ══════════════════════════════════════════════
Progression.PlaytimeTiers = {
	{Seconds=900,   BeliJobMult=3,   Rerolls={Bloodline=1, Fruit=1}},
	{Seconds=2700,  BeliJobMult=8,   Rerolls={Bloodline=1, Fruit=1, Style=1, Weapon=1}},
	{Seconds=5400,  BeliJobMult=15,  Rerolls={Bloodline=2, Fruit=2, Style=2, Weapon=2}},
	{Seconds=10800, BeliJobMult=30,  Rerolls={Bloodline=3, Fruit=3, Style=3, Weapon=3}},
}

-- ══════════════════════════════════════════════
-- DAILY TASK POOL  (12 tasks, 3 difficulty tiers)
-- Each day picks 1 easy + 2 medium + 2 hard via getDailyTasks().
-- ══════════════════════════════════════════════
Progression.DailyTaskPool = {
	Easy = {
		{Key="JobsDone",     Need=3,  Rerolls={Bloodline=1, Fruit=1, Style=1, Weapon=1}, BPXP=150, Label="Complete 3 Jobs"},
		{Key="StoryFights",  Need=2,  Rerolls={Bloodline=1, Fruit=1, Style=1, Weapon=1}, BPXP=150, Label="Win 2 Fights"},
		{Key="FishCasts",    Need=5,  Rerolls={Bloodline=1, Fruit=1, Style=1, Weapon=1}, BPXP=150, Label="Fish 5 Times"},
		{Key="RollsUsed",    Need=2,  Rerolls={Bloodline=1, Fruit=1, Style=1, Weapon=1}, BPXP=150, Label="Use 2 Rerolls"},
	},
	Medium = {
		{Key="JobsDone",     Need=10, Rerolls={Bloodline=2, Fruit=2, Style=2, Weapon=2}, BPXP=250, Label="Complete 10 Jobs"},
		{Key="StoryFights",  Need=5,  Rerolls={Bloodline=2, Fruit=2, Style=2, Weapon=2}, BPXP=250, Label="Win 5 Fights"},
		{Key="FishCasts",    Need=15, Rerolls={Bloodline=2, Fruit=2, Style=2, Weapon=2}, BPXP=250, Label="Fish 15 Times"},
		{Key="TrainMinutes", Need=10, Rerolls={Bloodline=2, Fruit=2, Style=2, Weapon=2}, BPXP=250, Label="Train 10 Minutes"},
	},
	Hard = {
		{Key="JobsDone",        Need=25, Rerolls={Bloodline=3, Fruit=3, Style=3, Weapon=3}, BPXP=400, Label="Complete 25 Jobs"},
		{Key="StoryFights",     Need=10, Rerolls={Bloodline=3, Fruit=3, Style=3, Weapon=3}, BPXP=400, Label="Win 10 Fights"},
		{Key="DungeonFloors",   Need=2,  Rerolls={Bloodline=3, Fruit=3, Style=3, Weapon=3}, BPXP=400, Label="Clear 2 Dungeon Floors"},
		{Key="CrewMissionsSent",Need=2,  Rerolls={Bloodline=3, Fruit=3, Style=3, Weapon=3}, BPXP=400, Label="Send 2 Crew Missions"},
	},
}

-- Deterministic daily selection: same tasks for all players on same day
function Progression.getDailyTasks(dayNumber)
	local pool = Progression.DailyTaskPool
	local rng = Random.new(dayNumber * 31337)
	local function pick(list, count)
		local copy = {}
		for i, v in ipairs(list) do copy[i] = v end
		local result = {}
		for _ = 1, math.min(count, #copy) do
			local idx = rng:NextInteger(1, #copy)
			table.insert(result, copy[idx])
			table.remove(copy, idx)
		end
		return result
	end
	local tasks = {}
	for _, t in ipairs(pick(pool.Easy, 1)) do table.insert(tasks, t) end
	for _, t in ipairs(pick(pool.Medium, 2)) do table.insert(tasks, t) end
	for _, t in ipairs(pick(pool.Hard, 2)) do table.insert(tasks, t) end
	return tasks
end

-- ══════════════════════════════════════════════
-- DUNGEONS
-- ══════════════════════════════════════════════
Progression.Dungeons = {
	{
		Id = "FishmanFortressDepths",
		Name = "Fishman Fortress Depths", Arc = "Fishman Fortress",
		UnlockBoss = "Shark Captain",
		BaseHP = 2100, BaseDMG = 55, BaseSpeed = 136,
		BaseBeli = 125000, BaseBounty = 4000,
		-- Glass cannon: 0.5x HP, 1.8x DMG applied at runtime
		-- Per-floor: HP * (1 + 0.08*floor), DMG * (1 + 0.15*floor)
		EnemyPool = {"Fishman Grunts", "Fishman Sniper", "Six-Arm Swordsman", "Fishman Martial Artist", "Shark Captain"},
		Pool = {
			"Barnacle Shield", "Coral Fragment", "Seaweed Wraps",
			"Fishman Wraps", "Reef Blade", "Tide Helm",
			"Fishman Scale", "Depth Treaders", "Abyssal Shell Armor",
			"Shark Saw Blade", "Tidal Plate", "Deep Current Hat",
			"Shark Captain's Fin", "Abyssal Trident", "Drowned King's Plate",
			"Leviathan Heart",
		},
	},
	{
		Id = "DesertKingdomRuins",
		Name = "Desert Kingdom Ruins", Arc = "Desert Kingdom",
		UnlockBoss = "The Sand Warlord",
		BaseHP = 12000, BaseDMG = 75, BaseSpeed = 165,
		BaseBeli = 900000, BaseBounty = 28000,
		EnemyPool = {"Desert Syndicate Agent", "The Blade Man", "Shadow Operative", "The Sand Warlord"},
		Pool = {
			"Sandstone Shard", "Desert Wrappings",
			"Cactus Spine", "Oasis Leather", "Mirage Blade",
			"Sandstorm Cloak", "Scorpion Guard", "Desert Tracker Boots",
			"Ancient King's Plate", "Desert Syndicate Dagger", "Pharaoh's Crown",
			"Desert Syndicate Cloak", "Pharaoh's Scepter", "Sand Emperor Boots",
			"Desert Syndicate Regalia", "Pharaoh's Crook",
		},
	},
	{
		Id = "GhostShipGraveyard",
		Name = "Ghost Ship Graveyard", Arc = "Ghost Ship",
		UnlockBoss = "The Shadow Warlord",
		BaseHP = 57000, BaseDMG = 150, BaseSpeed = 186,
		BaseBeli = 2500000, BaseBounty = 80000,
		EnemyPool = {"Zombie Soldier", "Invisible Hunter", "The Shadow Warlord"},
		Pool = {
			"Spirit Fragment", "Phantom Thread",
			"Wraithbone Blade", "Ghost Lantern", "Phantom Greaves",
			"Shadow Vestments", "Cursed Compass", "Spectral Chain Boots",
			"Ghost Ship Shadow Cloak", "Spectral Chains", "Phantom Captain's Hat", "Banshee Wail Blade",
			"Ghost Ship Sickle", "Shadow Lord's Cane", "Phantom Captain's Coat",
			"Ghost Ship Sickle+", "Phantom Sovereign Crown",
		},
	},
	{
		Id = "GreatPrisonLevel6",
		Name = "Great Prison Level 6", Arc = "Great Prison / Navy HQ",
		UnlockBoss = "The Magma Admiral",
		BaseHP = 98000, BaseDMG = 205, BaseSpeed = 200,
		BaseBeli = 7000000, BaseBounty = 220000,
		EnemyPool = {"Great Prison Guard", "Poison Warden", "The Magma Admiral"},
		Pool = {
			"Prison Iron Shard", "Cell Block Boots",
			"Warden's Boots", "Molten Fragment", "Warden's Cap",
			"Warden's Shield", "Seastone Shackle", "Magma Forge Boots",
			"Magma Forged Plate", "Impel Warden's Blade", "Lava Crown",
			"Magma Admiral's Coat", "Seastone Crown", "Level 6 Warden Armor",
			"Great War Admiral Armor", "Magma Heart Core",
		},
	},
	{
		Id = "StringKingdomColosseum",
		Name = "String Kingdom Colosseum", Arc = "String Kingdom",
		UnlockBoss = "The String Warlord",
		BaseHP = 290000, BaseDMG = 550, BaseSpeed = 221,
		BaseBeli = 50000000, BaseBounty = 1600000,
		EnemyPool = {"String Tyrant Soldier", "Stone Colossus", "The String Warlord"},
		Pool = {
			"Colosseum Dust", "Arena Sand Boots",
			"Gladiator's Wraps", "Arena Champion's Blade", "Stone Gladiator Helm",
			"Arena Champion's Edge", "Stone Colossus Plate", "Colosseum Sand Treads",
			"String Kingdom Armor", "Gladiator's Crown", "Colosseum Victor's Belt",
			"String Warlord's Coat", "Colosseum Trophy", "Champion Victor Boots",
			"String Warlord's Thread", "Colosseum Emperor Crown",
		},
	},
	{
		Id = "SamuraiCountryRaid",
		Name = "Samurai Country Raid", Arc = "Samurai Country",
		UnlockBoss = "The Dragon Emperor",
		BaseHP = 700000, BaseDMG = 1200, BaseSpeed = 242,
		BaseBeli = 140000000, BaseBounty = 4400000,
		EnemyPool = {"Beasts Pirate", "The Wildfire General", "The Dragon Emperor"},
		Pool = {
			"Beast Pirate Scrap", "Oni Fragment",
			"Oni Mask Fragment", "Samurai Sandals", "Dragon Fang",
			"Samurai Forged Blade", "Dragon Scale Boots", "Samurai Plate",
			"Beast Pirate Armor", "Drought General's Fang", "Wildfire Plate",
			"Drought General's Tusk", "Samurai Armor", "Dragon Crown",
			"Dragon Emperor's Club", "Flame Shogun Armor",
		},
	},
	{
		Id = "GiantKingdom",
		Name = "Giant Kingdom", Arc = "Elbaf",
		UnlockBoss = "The Red Emperor",
		BaseHP = 950000, BaseDMG = 1575, BaseSpeed = 263,
		BaseBeli = 450000000, BaseBounty = 14000000,
		EnemyPool = {"Giant Warrior", "Giant Chiefs", "The Red Emperor"},
		Pool = {
			"Giant's Bone Chip", "Elbaf Stone Shard",
			"Elbaf Iron Boots", "Giant Scout Helm", "Ancient Warrior's Edge",
			"Ancient Warrior's Blade", "Elbaf Shield Fragment", "Giant's March Boots",
			"Giant Chief's Plate", "Elbaf War Crown", "Giant Warrior's Belt", "Elbaf Honor Boots",
			"Elder's Authority Staff", "Red Emperor's Banner", "Giant King Crown",
			"Giant Kingdom Armor", "Red Emperor's Coat",
		},
	},
}

-- ══════════════════════════════════════════════
-- DUNGEON MILESTONES
-- ══════════════════════════════════════════════
Progression.DungeonMilestones = {
	{Floor = 10,  HPMult = 2.0, DMGMult = 1.5, Label = "Mini-Boss",    BeliMult = 3,  MinRarity = nil},
	{Floor = 25,  HPMult = 2.0, DMGMult = 1.5, Label = "Mini-Boss",    BeliMult = 3,  MinRarity = nil},
	{Floor = 50,  HPMult = 2.5, DMGMult = 1.8, Label = "Elite Boss",   BeliMult = 5,  MinRarity = nil},
	{Floor = 75,  HPMult = 3.0, DMGMult = 2.0, Label = "Elite Boss",   BeliMult = 5,  MinRarity = nil},
	{Floor = 100, HPMult = 4.0, DMGMult = 2.5, Label = "Dungeon Boss", BeliMult = 10, MinRarity = "Rare"},
}
-- After floor 100, milestones repeat every 25 floors with Mini-Boss stats (3.0x HP, 2.0x DMG, 3x Beli)

-- Dungeon drop rarity weights by dungeon index (1-7)
Progression.DungeonRarityWeights = {
	{Common = 40, Uncommon = 30, Rare = 18, Epic = 8,  Legendary = 3,  Mythical = 1},  -- D1 Fishman
	{Common = 35, Uncommon = 28, Rare = 20, Epic = 10, Legendary = 5,  Mythical = 2},  -- D2 Desert
	{Common = 30, Uncommon = 26, Rare = 22, Epic = 13, Legendary = 6,  Mythical = 3},  -- D3 Ghost Ship
	{Common = 25, Uncommon = 24, Rare = 24, Epic = 15, Legendary = 8,  Mythical = 4},  -- D4 Prison
	{Common = 20, Uncommon = 22, Rare = 24, Epic = 18, Legendary = 10, Mythical = 6},  -- D5 String
	{Common = 15, Uncommon = 20, Rare = 24, Epic = 20, Legendary = 13, Mythical = 8},  -- D6 Samurai
	{Common = 10, Uncommon = 18, Rare = 24, Epic = 22, Legendary = 16, Mythical = 10}, -- D7 Elbaf
}

Progression.HakiTracks = {
	Armament = {
		Name = "Armament Haki",
		Description = "Coat your body in Haki. Increases damage and pierces enemy defense.",
		XPPerAction = 12,
		UnlockReq = "Physical level 10",
		Levels = {
			{Level=1, Bonus="+5% damage"},
			{Level=5, Bonus="+10% damage, pierce 10% enemy DEF"},
			{Level=10, Bonus="+15% damage, pierce 15% enemy DEF"},
			{Level=15, Bonus="+20% damage, pierce 20% DEF, bypass barriers"},
			{Level=20, Bonus="+25% damage, pierce 25% DEF, bypass barriers"},
		},
	},
	Observation = {
		Name = "Observation Haki",
		Description = "See the future. Each level increases dodge chance and combat awareness.",
		XPPerAction = 12,
		UnlockReq = "Physical level 20",
		Levels = {
			{Level=1, Bonus="+4% dodge per level"},
			{Level=10, Bonus="See boss next move in combat"},
			{Level=15, Bonus="Dodge counter-attack: +30% damage on dodge"},
			{Level=20, Bonus="40% dodge, see boss full pattern, counter deals 50% bonus"},
		},
	},
	Conqueror = {
		Name = "Conqueror's Haki",
		Description = "Rare innate power. Dominate enemies before the fight begins.",
		XPPerAction = 8,
		UnlockReq = "Physical level 25",
		Levels = {
			{Level=1, Bonus="5% enemy DEF down on entry"},
			{Level=5, Bonus="10% DEF down on entry"},
			{Level=10, Bonus="15% DEF down + 5% stun chance on entry"},
			{Level=15, Bonus="20% DEF down + 10% stun + Domination aura"},
			{Level=20, Bonus="25% DEF down + 15% stun + growing aura each round"},
			{Level=25, Bonus="30% DEF down + 20% stun + KO chance vs weak enemies"},
		},
	},
}

Progression.DailyInfo = {
	Description = "5 rotating challenges daily (1 easy, 2 medium, 2 hard). Complete them for Bloodline, Fruit, Style, and Weapon Rerolls.",
	ComingSoon = false,
}

return Progression