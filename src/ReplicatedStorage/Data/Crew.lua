-- Crew.lua (ModuleScript — ReplicatedStorage/Data)
-- All crew member definitions.
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local Crew = {}

-- Crew Mission tiers:
--   Duration = seconds. BeliMin/BeliMax = Beli reward range. EquipChance = 0-1 chance of an equipment drop.
--   RerollReward = fighting style or fruit reroll awarded (nil = none). GuaranteedEquip = always drops equipment.
-- Crew passives remain active while on mission (equipped = active).
Crew.Members = {
	{
		Name="Navigator", Title="Navigator",
		EffectText="+8% Beli gain from jobs, fights, dungeons and crew missions (not fishing).",
		Source="Story Unlock", UnlockBoss="The Clown",
		Bonuses={BeliMult=0.08},
		Missions={
			{Tier=1, Cost=2000,  Label="Short",  Duration=3600,   BeliMin=200000,   BeliMax=400000,   EquipChance=0.15},
			{Tier=2, Cost=8000,  Label="Medium", Duration=10800,  BeliMin=900000,   BeliMax=1800000,  EquipChance=0.40},
			{Tier=3, Cost=25000, Label="Long",   Duration=28800,  BeliMin=3200000,  BeliMax=6400000,  EquipChance=0.70, RerollReward="Style"},
		},
	},
	{
		Name="Swordsman", Title="Swordsman",
		EffectText="+10% combat damage.",
		Source="Story Unlock", UnlockBoss="Captain Ironaxe",
		Bonuses={DMGMult=0.10},
		Missions={
			{Tier=1, Cost=2000,  Label="Short",  Duration=3600,   BeliMin=100000,   BeliMax=220000,   EquipChance=0.20},
			{Tier=2, Cost=8000,  Label="Medium", Duration=10800,  BeliMin=500000,   BeliMax=1000000,  EquipChance=0.45},
			{Tier=3, Cost=25000, Label="Long",   Duration=28800,  BeliMin=1600000,  BeliMax=3200000,  EquipChance=0.85, RerollReward="Style"},
		},
	},
	{
		Name="Cook", Title="Cook",
		EffectText="+8% training XP speed.",
		Source="Story Unlock", UnlockBoss="The Armored Pirate",
		Bonuses={XPMult=0.08},
		Missions={
			-- Cook returns training XP boosts and Beli. XPBoost = multiplier applied to training for 30 min on collect.
			{Tier=1, Cost=2000,  Label="Short",  Duration=3600,   BeliMin=120000,   BeliMax=260000,   EquipChance=0.15, XPBoost=1.20, XPBoostDuration=1800},
			{Tier=2, Cost=8000,  Label="Medium", Duration=10800,  BeliMin=600000,   BeliMax=1200000,  EquipChance=0.35, XPBoost=1.35, XPBoostDuration=5400},
			{Tier=3, Cost=25000, Label="Long",   Duration=28800,  BeliMin=2000000,  BeliMax=4000000,  EquipChance=0.70, XPBoost=1.50, XPBoostDuration=14400, RerollReward="Style"},
		},
	},
	{
		Name="Sniper", Title="Sniper",
		EffectText="+6% Crit, +6 Anti-Dodge.",
		Source="Story Unlock", UnlockBoss="The Black Cat",
		Bonuses={CritBonus=6, AntiDodgeBonus=6},
		Missions={
			-- Sniper returns mixed hauls: Beli + equipment chance + rare reroll chance.
			{Tier=1, Cost=2000,  Label="Short",  Duration=3600,   BeliMin=150000,   BeliMax=320000,   EquipChance=0.18, RerollChance=0.15},
			{Tier=2, Cost=8000,  Label="Medium", Duration=10800,  BeliMin=700000,   BeliMax=1400000,  EquipChance=0.40, RerollChance=0.35},
			{Tier=3, Cost=25000, Label="Long",   Duration=28800,  BeliMin=2400000,  BeliMax=4800000,  EquipChance=0.75, RerollChance=0.60, RerollReward="Fruit"},
		},
	},

	-- ── ARC 5 CREW — MARINE CAPTAIN (Execution Port) ──────────────────────────
	{
		Name="Marine Captain", Title="Marine Captain",
		EffectText="+15% Haki XP gain (all three Haki).",
		Source="Story Unlock", UnlockBoss="The Smoke Marine",
		Bonuses={HakiArmamentXPMult=0.15},
		Missions={
			{Tier=1, Cost=10000,  Label="Short",  Duration=3600,   BeliMin=1000000,  BeliMax=2000000,  EquipChance=0.15},
			{Tier=2, Cost=40000,  Label="Medium", Duration=10800,  BeliMin=4500000,  BeliMax=9000000,  EquipChance=0.40},
			{Tier=3, Cost=120000, Label="Long",   Duration=28800,  BeliMin=16000000, BeliMax=32000000, EquipChance=0.75, RerollReward="Bloodline"},
		},
	},

	-- ── ARC 6 CREW — DOCTOR (Frozen Kingdom) ──────────────────────
	-- Doctor's passive HP regen survives even Sand Warlord's Healing Denial
	-- (regen is passive, not skill-based — intentional design asymmetry).
	{
		Name="Doctor", Title="Doctor",
		EffectText="Passive: recover 2% max HP at the start of each combat round.",
		Source="Story Unlock", UnlockBoss="The Tin King",
		Bonuses={CombatHPRegenPct=0.02},
		Missions={
			{Tier=1, Cost=30000,  Label="Short",  Duration=3600,   BeliMin=3000000,  BeliMax=6000000,  EquipChance=0.18},
			{Tier=2, Cost=100000, Label="Medium", Duration=10800,  BeliMin=13000000, BeliMax=26000000, EquipChance=0.40},
			{Tier=3, Cost=350000, Label="Long",   Duration=28800,  BeliMin=48000000, BeliMax=96000000, EquipChance=0.80, RerollReward="Fruit"},
		},
	},

	-- ── ARC 7 CREW — ARCHAEOLOGIST (Desert Kingdom, boss clear unlock) ───────────
	-- Archaeologist unlocks a 6th skill slot — the most impactful crew passive.
	{
		Name="Archaeologist", Title="Archaeologist",
		EffectText="Unlocks a 6th combat skill slot.",
		Source="Story Unlock", UnlockBoss="The Sand Warlord",
		Bonuses={ExtraSkillSlot=1},
		Missions={
			{Tier=1, Cost=80000,   Label="Short",  Duration=3600,   BeliMin=8000000,   BeliMax=16000000,  EquipChance=0.18},
			{Tier=2, Cost=300000,  Label="Medium", Duration=10800,  BeliMin=33000000,  BeliMax=66000000,  EquipChance=0.42},
			{Tier=3, Cost=1000000, Label="Long",   Duration=28800,  BeliMin=120000000, BeliMax=240000000, EquipChance=0.80, RerollReward="Bloodline"},
		},
	},

	-- ── ARC 9 CREW — SHIPWRIGHT (Justice Gate, The Leopard Assassin boss clear) ────
	-- Shipwright's CooldownReduction makes burst skills cycle 1 round faster each turn.
	-- A 5-CD skill goes from ready every 6 rounds to ready every 4 rounds (huge DPS gain).
	{
		Name="Shipwright", Title="Shipwright",
		EffectText="All skill cooldowns tick 1 additional round per turn in combat.",
		Source="Story Unlock", UnlockBoss="The Leopard Assassin",
		Bonuses={CooldownReduction=1},
		Missions={
			{Tier=1, Cost=200000,  Label="Short",  Duration=3600,   BeliMin=10000000,  BeliMax=20000000,  EquipChance=0.18},
			{Tier=2, Cost=800000,  Label="Medium", Duration=10800,  BeliMin=45000000,  BeliMax=90000000,  EquipChance=0.42},
			{Tier=3, Cost=2500000, Label="Long",   Duration=28800,  BeliMin=160000000, BeliMax=320000000, EquipChance=0.80, RerollReward="Weapon"},
		},
	},

	-- ── ARC 10 CREW — SURGEON (Ghost Ship / Grove Archipelago, The Shadow Warlord boss clear) ──
	-- Surgeon's passive: surgical crit precision. His Room / HP-swap active ability
	-- is planned for Phase 3 (requires new crew Active mechanic type).
	{
		Name="Surgeon", Title="Surgeon of Death",
		EffectText="+12% Crit chance. Scalpel-sharp precision in every strike.",
		Source="Story Unlock", UnlockBoss="The Shadow Warlord",
		Bonuses={CritBonus=12},
		Missions={
			{Tier=1, Cost=500000,  Label="Short",  Duration=3600,   BeliMin=20000000,  BeliMax=40000000,  EquipChance=0.20},
			{Tier=2, Cost=2000000, Label="Medium", Duration=10800,  BeliMin=90000000,  BeliMax=180000000, EquipChance=0.45},
			{Tier=3, Cost=6000000, Label="Long",   Duration=28800,  BeliMin=320000000, BeliMax=640000000, EquipChance=0.85, RerollReward="Fruit"},
		},
	},

	-- ── ARC 11 CREW — KNIGHT OF THE SEA (Undersea Kingdom) ─────
	-- Knight of the Sea's passive: iron-tough Fishman defense. His defense->damage
	-- conversion mechanic is planned for Phase 3.
	{
		Name="Knight of the Sea", Title="Knight of the Sea",
		EffectText="+8% Defense, +6% HP. The ocean's iron endurance.",
		Source="Story Unlock", UnlockBoss="The Soul Empress",
		Bonuses={DefenseBonus=8, HPMult=0.06},
		Missions={
			{Tier=1, Cost=1000000,  Label="Short",  Duration=3600,   BeliMin=40000000,   BeliMax=80000000,   EquipChance=0.20},
			{Tier=2, Cost=4000000,  Label="Medium", Duration=10800,  BeliMin=165000000,  BeliMax=330000000,  EquipChance=0.45},
			{Tier=3, Cost=12000000, Label="Long",   Duration=28800,  BeliMin=580000000,  BeliMax=1160000000, EquipChance=0.85, RerollReward="Bloodline"},
		},
	},
}

return Crew