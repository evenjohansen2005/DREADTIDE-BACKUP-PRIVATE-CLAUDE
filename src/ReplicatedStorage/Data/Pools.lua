-- Pools.lua (ModuleScript — ReplicatedStorage/Data)
-- Rarity rates, luck levels, and all item pool definitions.
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local Pools = {}

-- ══════════════════════════════════════════════
-- RARITY RATES
-- ══════════════════════════════════════════════
Pools.RarityRates = {
	Common    = 53.90,
	Uncommon  = 25.00,
	Rare      = 14.00,
	Epic      =  5.00,
	Legendary =  1.50,
	Mythical  =  0.50,
	Secret    =  0.10,
-- (must sum to 100; Mythical and Secret are fixed — luck multiplier never touches them)
}

-- Luck pity: after N consecutive rolls with NO Rare+ result, multiply Rare+ rates.
-- Common rate absorbs the difference. Resets the moment a Rare or better is rolled.
-- Mythical and Secret rates are NEVER multiplied.
Pools.LuckLevels = {
	{Threshold = 40,  Multiplier = 1.5, Label = "1.5x Luck"},
	{Threshold = 80,  Multiplier = 2.0, Label = "2x Luck"},
	{Threshold = 130, Multiplier = 2.5, Label = "2.5x Luck"},
	{Threshold = 200, Multiplier = 3.0, Label = "3x Luck"},
}

-- ══════════════════════════════════════════════
-- BLOODLINES  (all 19, Bible-compliant)
-- Bonuses: additive pool applied in applyBuildBonuses
-- ══════════════════════════════════════════════
Pools.Bloodlines = {
	-- Common
	{Name="Civilian",     Rarity="Common",    EffectText="+12% DMG, +4% HP.",  Earliest="Start",
	 Bonuses={DMGMult=0.12, HPMult=0.04}},
	{Name="Pirate Blood", Rarity="Common",    EffectText="+10% DMG, +6% HP.",  Earliest="Start",
	 Bonuses={DMGMult=0.10, HPMult=0.06}},
	{Name="Marine Blood", Rarity="Common",    EffectText="+6% DMG, +10% HP.",  Earliest="Start",
	 Bonuses={DMGMult=0.06, HPMult=0.10}},
	{Name="Island Folk",  Rarity="Common",    EffectText="+8% DMG, +8% HP.",   Earliest="Start",
	 Bonuses={DMGMult=0.08, HPMult=0.08}},
	-- Uncommon
	{Name="Merchant Blood",   Rarity="Uncommon", EffectText="+18% DMG, +18% HP. +8% Beli gain.", Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.18, HPMult=0.18}},
	{Name="Shipwright Blood", Rarity="Uncommon", EffectText="+16% DMG, +20% HP, +4% Defense.",   Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.16, HPMult=0.20, DefenseBonus=4}},
	{Name="Hunter Blood",     Rarity="Uncommon", EffectText="+20% DMG, +16% HP, +6 Anti-Dodge.", Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.20, HPMult=0.16, AntiDodgeBonus=6}},
	{Name="Amazon Blood",     Rarity="Uncommon", EffectText="+18% DMG, +18% HP, +5% Crit.",      Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.18, HPMult=0.18, CritBonus=5}},
	-- Rare
	{Name="Skyfolk",    Rarity="Rare", EffectText="+35% DMG, +35% HP, +4% Dodge.",     Earliest="After The Clown",
	 Bonuses={DMGMult=0.35, HPMult=0.35, DodgeBonus=4}},
	{Name="Fishfolk",   Rarity="Rare", EffectText="+32% DMG, +38% HP, +4% Defense.",   Earliest="After The Clown",
	 Bonuses={DMGMult=0.32, HPMult=0.38, DefenseBonus=4}},
	{Name="Beastborn",  Rarity="Rare", EffectText="+38% DMG, +32% HP, +14 Opening Speed.", Earliest="After The Clown",
	 Bonuses={DMGMult=0.38, HPMult=0.32, SpeedBonus=14}},
	{Name="Giantblood", Rarity="Rare", EffectText="+28% DMG, +42% HP, +4% Defense.",   Earliest="After The Clown",
	 Bonuses={DMGMult=0.28, HPMult=0.42, DefenseBonus=4}},
	-- Epic
	{Name="Buccaneer",     Rarity="Epic", EffectText="+52% DMG, +58% HP, +8% Defense.",  Earliest="After The Armored Pirate",
	 Bonuses={DMGMult=0.52, HPMult=0.58, DefenseBonus=8}},
	{Name="Skyflame Blood", Rarity="Epic", EffectText="+50% DMG, +60% HP, +8% Defense.",  Earliest="After The Armored Pirate",
	 Bonuses={DMGMult=0.50, HPMult=0.60, DefenseBonus=8}},
	{Name="Warborn Line",  Rarity="Epic", EffectText="+58% DMG, +52% HP, +8% Crit.",     Earliest="After The Armored Pirate",
	 Bonuses={DMGMult=0.58, HPMult=0.52, CritBonus=8}},
	{Name="Shogun Line",   Rarity="Epic", EffectText="+56% DMG, +54% HP, +8% Crit.",     Earliest="After The Armored Pirate",
	 Bonuses={DMGMult=0.56, HPMult=0.54, CritBonus=8}},
	-- Legendary
	{Name="Sweet Tyrant Line", Rarity="Legendary", EffectText="+76% DMG, +84% HP.",                    Earliest="After The Smoke Marine",
	 Bonuses={DMGMult=0.76, HPMult=0.84}},
	{Name="String Tyrant Line", Rarity="Legendary", EffectText="+84% DMG, +76% HP.",                   Earliest="After The Smoke Marine",
	 Bonuses={DMGMult=0.84, HPMult=0.76}},
	{Name="Desert Royal Line", Rarity="Legendary", EffectText="+78% DMG, +82% HP, +12 Anti-Dodge.",    Earliest="After The Smoke Marine",
	 Bonuses={DMGMult=0.78, HPMult=0.82, AntiDodgeBonus=12}},
	{Name="Will of Fate",    Rarity="Legendary", EffectText="+82% DMG, +78% HP, +6% Crit, +6 Anti-Dodge.", Earliest="After The Smoke Marine",
	 Bonuses={DMGMult=0.82, HPMult=0.78, CritBonus=6, AntiDodgeBonus=6}},
	-- Mythical
	{Name="Dark Age Legacy", Rarity="Mythical", EffectText="+118% DMG, +112% HP, +16% Crit.",          Earliest="After The Sand Warlord",
	 Bonuses={DMGMult=1.18, HPMult=1.12, CritBonus=16}, Passive={Name="Rocks Era Power", Desc="+3% DMG and HP per rebirth.", Type="RocksEraPower"}},
	{Name="Dawnborn",     Rarity="Mythical", EffectText="+112% DMG, +118% HP, +16% Dodge.",            Earliest="After The Sand Warlord",
	 Bonuses={DMGMult=1.12, HPMult=1.18, DodgeBonus=16}, Passive={Name="Ancient Clarity", Desc="Start combat Focused 2T.", Type="AncientClarity"}},
	{Name="Sunborn",      Rarity="Mythical", EffectText="+115% DMG, +115% HP, +8% Crit, +8 Anti-Dodge.", Earliest="After The Sand Warlord",
	 Bonuses={DMGMult=1.15, HPMult=1.15, CritBonus=8, AntiDodgeBonus=8}, Passive={Name="Solar Vitality", Desc="Regen 2% HP/turn.", Type="SolarVitality"}},
	-- Arc 9 — Water 7: CP9 bloodlines, World Government heritage
	{Name="Cipher Blood",     Rarity="Legendary", EffectText="+88% DMG, +82% HP, +14 Anti-Dodge.",       Earliest="After The Leopard Assassin",
	 Bonuses={DMGMult=0.88, HPMult=0.82, AntiDodgeBonus=14}},
	{Name="Divine Ruler Blood", Rarity="Secret",   EffectText="+146% DMG, +142% HP, +18 Anti-Dodge.",    Earliest="After The Leopard Assassin",
	 Bonuses={DMGMult=1.46, HPMult=1.42, AntiDodgeBonus=18}, Passive={Name="Celestial Authority", Desc="+5% DMG per 3 rounds (stacking).", Type="CelestialAuthority"}},
	-- Arc 10 — Thriller Bark: shadow-touched bloodlines
	{Name="Shadow Lineage",   Rarity="Legendary", EffectText="+86% DMG, +88% HP, +16% Crit.",            Earliest="After The Shadow Warlord",
	 Bonuses={DMGMult=0.86, HPMult=0.88, CritBonus=16}},
	{Name="Undying Bloodline", Rarity="Legendary", EffectText="+102% DMG, +104% HP, +12% Crit.",         Earliest="After The Shadow Warlord",
	 Bonuses={DMGMult=1.02, HPMult=1.04, CritBonus=12}},
	-- Arc 12 — Marineford: admiral-tier lineage
	{Name="Navy Admiral Blood", Rarity="Legendary", EffectText="+92% DMG, +90% HP, +16 Anti-Dodge.",     Earliest="After The Magma Admiral",
	 Bonuses={DMGMult=0.92, HPMult=0.90, AntiDodgeBonus=16}},
	{Name="Conqueror's Flame", Rarity="Secret",    EffectText="+154% DMG, +149% HP, +14% Crit, +12 Anti-Dodge.", Earliest="After The Magma Admiral",
	 Bonuses={DMGMult=1.54, HPMult=1.49, CritBonus=14, AntiDodgeBonus=12}, Passive={Name="Overwhelming Presence", Desc="15% chance/round enemy skips action.", Type="ConquerorPresence"}},
}

-- ══════════════════════════════════════════════
-- STYLES  (Common + Uncommon + Rare)
-- ══════════════════════════════════════════════
Pools.Styles = {
	{Name="Brawler",           Rarity="Common",   EffectText="+8% DMG, +4 Opening Speed.", Earliest="Start",
	 Bonuses={DMGMult=0.08, SpeedBonus=4}},
	{Name="Triple Blade Art",  Rarity="Common",   EffectText="+10% DMG, +4% Crit.",        Earliest="Start",
	 Bonuses={DMGMult=0.10, CritBonus=4}},
	{Name="Kick Boxing",       Rarity="Common",   EffectText="+8% DMG, +4 Speed.",         Earliest="Start",
	 Bonuses={DMGMult=0.08, SpeedBonus=4}},
	{Name="Fishman Judo",      Rarity="Common",   EffectText="+6% DMG, +6% HP.",           Earliest="Start",
	 Bonuses={DMGMult=0.06, HPMult=0.06}},
	{Name="Staff Fighting",    Rarity="Common",   EffectText="+10% DMG.",                  Earliest="Start",
	 Bonuses={DMGMult=0.10}},
	{Name="Iron Palm",         Rarity="Common",   EffectText="+8% DMG, +4 Defense.",       Earliest="Start",
	 Bonuses={DMGMult=0.08, DefenseBonus=4}},
	{Name="Firekick Art",      Rarity="Uncommon", EffectText="+20% DMG, +6 Speed.", Earliest="Start",
	 Bonuses={DMGMult=0.20, SpeedBonus=6}},
	{Name="Electro Claw",      Rarity="Uncommon", EffectText="+18% DMG, +8 Opening Speed, +3% Dodge.", Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.18, SpeedBonus=8, DodgeBonus=3}},
	{Name="Dance Combat",      Rarity="Uncommon", EffectText="+16% DMG, +6 Dodge.",        Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.16, DodgeBonus=6}},
	{Name="Impact Fist",       Rarity="Uncommon", EffectText="+20% DMG.",                  Earliest="After Captain Ironaxe",
	 Bonuses={DMGMult=0.20}},
	{Name="Seafist Style",     Rarity="Rare",     EffectText="+32% DMG, +5% Defense.",     Earliest="After The Clown",
	 Bonuses={DMGMult=0.32, DefenseBonus=5}},
	{Name="Dragon Breath Fist",Rarity="Rare",     EffectText="+32% DMG, +5% Crit.",        Earliest="After The Clown",
	 Bonuses={DMGMult=0.32, CritBonus=5}},
	{Name="Cipher Arts",       Rarity="Rare",     EffectText="+30% DMG, +12 Opening Speed, +4% Dodge.", Earliest="After The Armored Pirate",
	 Bonuses={DMGMult=0.30, SpeedBonus=12, DodgeBonus=4}},
	-- ── EPIC STYLES ───────────────────────────────────────────
	{Name="Cipher Master",       Rarity="Epic",      EffectText="+55% DMG, +18 Opening Speed, +10% Dodge.", Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.55, SpeedBonus=18, DodgeBonus=10}},
	{Name="Advanced Haki Combat",Rarity="Epic",      EffectText="+52% DMG, +14% Crit, +10 Anti-Dodge.",    Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.52, CritBonus=14, AntiDodgeBonus=10}},
	{Name="Electro Mastery",     Rarity="Epic",      EffectText="+58% DMG, +8% Crit, +8 Opening Speed.",   Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.58, CritBonus=8,  SpeedBonus=8}},
	-- ── LEGENDARY STYLES ──────────────────────────────────────
	{Name="Supreme Swordsmanship",Rarity="Legendary",EffectText="+82% DMG, +20% Crit.",                    Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.82, CritBonus=20}},
	{Name="Conqueror's Will",    Rarity="Legendary", EffectText="+78% DMG, +75% HP, +10% Crit.",           Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.78, HPMult=0.75, CritBonus=10}},
	-- ── MYTHICAL STYLES ───────────────────────────────────────
	{Name="Void Blade",          Rarity="Secret",    EffectText="+142% DMG, +134% HP, +26% Crit.",         Earliest="After Shark Captain", Bonuses={DMGMult=1.42, HPMult=1.34, CritBonus=26}, Passive={Name="Perfect Cut", Desc="Crits deal 2.25x instead of 1.75x.", Type="PerfectCut"}},
	{Name="Sea King's Will",     Rarity="Mythical",  EffectText="+122% DMG, +108% HP, +10% Dodge.",        Earliest="After Shark Captain", Bonuses={DMGMult=1.22, HPMult=1.08, DodgeBonus=10}, Passive={Name="Ocean's Shield", Desc="Start with 10% MaxHP Barrier.", Type="OceanShield"}},
	-- ── GRAND LINE STYLES (Arc 5-8 pool expansion) ────────────
	-- Arc 5 — Loguetown: marine mastery style
	{Name="Marine Cipher Arts+", Rarity="Legendary", EffectText="+85% DMG, +22 Anti-Dodge.",               Earliest="After The Smoke Marine",    Bonuses={DMGMult=0.85, AntiDodgeBonus=22}},
	-- Arc 6 — Drum Island: survival in harsh conditions
	{Name="Arctic Combat Art",   Rarity="Legendary", EffectText="+82% DMG, +80% HP.",                      Earliest="After The Tin King",     Bonuses={DMGMult=0.82, HPMult=0.80}},
	-- Arc 7 — Arabasta: desert warrior style
	{Name="Desert King Style",   Rarity="Mythical",  EffectText="+128% DMG, +118% HP, +14 Anti-Dodge.",    Earliest="After The Sand Warlord", Bonuses={DMGMult=1.28, HPMult=1.18, AntiDodgeBonus=14}, Passive={Name="Sand Armor", Desc="+8% Defense permanently.", Type="SandArmor"}},
	-- Arc 8 — Skypiea: divine combat art
	{Name="Sky Warrior",         Rarity="Mythical",  EffectText="+132% DMG, +115% HP, +18% Crit.",         Earliest="After The Thunder God",      Bonuses={DMGMult=1.32, HPMult=1.15, CritBonus=18}, Passive={Name="Thunder Cycle", Desc="Every 4th attack auto-crits.", Type="ThunderCycle"}},
	-- Arc 9 — Shipwright City: Cipher Arts mastery, CP9 assassination arts
	{Name="Cipher Black Suit",   Rarity="Legendary", EffectText="+98% DMG, +22 Anti-Dodge.",               Earliest="After The Leopard Assassin", Bonuses={DMGMult=0.98, AntiDodgeBonus=22}},
	{Name="Iron Justice",        Rarity="Mythical",  EffectText="+140% DMG, +128% HP, +16 Anti-Dodge.",    Earliest="After The Leopard Assassin", Bonuses={DMGMult=1.40, HPMult=1.28, AntiDodgeBonus=16}, Passive={Name="Unyielding", Desc="Reduce all damage taken by 5%.", Type="Unyielding"}},
	-- Arc 10 — Thriller Bark: shadow power, gothic horror
	{Name="Shadow Hunter",       Rarity="Legendary", EffectText="+92% DMG, +90% HP, +14% Crit.",           Earliest="After The Shadow Warlord", Bonuses={DMGMult=0.92, HPMult=0.90, CritBonus=14}},
	{Name="Shadow Lord Warrior", Rarity="Mythical",  EffectText="+145% DMG, +125% HP, +16% Crit.",         Earliest="After The Shadow Warlord", Bonuses={DMGMult=1.45, HPMult=1.25, CritBonus=16}, Passive={Name="Shadow Growth", Desc="+2% DMG per DoT tick (stacking).", Type="ShadowGrowth"}},
	-- Arc 11 — Grove Archipelago: marine-hunted fugitive mastery
	{Name="Pirate Alliance Code", Rarity="Legendary", EffectText="+95% DMG, +18 Anti-Dodge, +12% Crit.",   Earliest="After The Light Admiral",   Bonuses={DMGMult=0.95, AntiDodgeBonus=18, CritBonus=12}},
	-- Arc 12 — Marineford: war veteran power
	{Name="Great War Veteran",   Rarity="Secret",    EffectText="+180% DMG, +156% HP, +24 Anti-Dodge.",    Earliest="After The Magma Admiral",    Bonuses={DMGMult=1.80, HPMult=1.56, AntiDodgeBonus=24}, Passive={Name="Survivor's Instinct", Desc="Below 30% HP: +20% DMG, +15% dodge permanently.", Type="SurvivorInstinct"}},

}

-- ══════════════════════════════════════════════
-- FRUITS  (Common + Uncommon)
-- ══════════════════════════════════════════════
Pools.Fruits = {
	{Name="Split Fruit",  Rarity="Common",   EffectText="+12% DMG.",         Earliest="Start",         Bonuses={DMGMult=0.12}},
	{Name="Bomb Fruit",   Rarity="Common",   EffectText="+12% DMG.",         Earliest="Start",         Bonuses={DMGMult=0.12}},
	{Name="Slip Fruit",   Rarity="Common",   EffectText="+12% DMG, +4% Dodge.", Earliest="Start",      Bonuses={DMGMult=0.12, DodgeBonus=4}},
	{Name="Spring Fruit", Rarity="Common",   EffectText="+12% DMG, +6 Opening Speed.", Earliest="Start", Bonuses={DMGMult=0.12, SpeedBonus=6}},
	{Name="Wax Fruit",    Rarity="Common",   EffectText="+12% DMG, +4% Defense.", Earliest="Start",    Bonuses={DMGMult=0.12, DefenseBonus=4}},
	{Name="Slow Fruit",   Rarity="Common",   EffectText="+12% DMG.",         Earliest="Start",         Bonuses={DMGMult=0.12}},
	{Name="Barrier Fruit",Rarity="Rare",     EffectText="+34% DMG, +10% Defense.", Earliest="After Captain Ironaxe", Bonuses={DMGMult=0.34, DefenseBonus=10}},
	{Name="Stealth Fruit",Rarity="Uncommon", EffectText="+24% DMG, +8% Dodge.", Earliest="After Captain Ironaxe",  Bonuses={DMGMult=0.24, DodgeBonus=8}},
	{Name="Munch Fruit",  Rarity="Uncommon", EffectText="+24% DMG.",         Earliest="After Captain Ironaxe",     Bonuses={DMGMult=0.24}},
	{Name="Bubble Fruit", Rarity="Uncommon", EffectText="+24% DMG, +8% Defense.", Earliest="After Captain Ironaxe", Bonuses={DMGMult=0.24, DefenseBonus=8}},
	{Name="Stitch Fruit", Rarity="Uncommon", EffectText="+24% DMG.",         Earliest="After Captain Ironaxe",     Bonuses={DMGMult=0.24}},
	{Name="Flower Fruit", Rarity="Uncommon", EffectText="+22% DMG, +6 Anti-Dodge.", Earliest="After Captain Ironaxe", Bonuses={DMGMult=0.22, AntiDodgeBonus=6}},
	{Name="Repel Fruit",  Rarity="Rare",     EffectText="+32% DMG, +12 Speed.",     Earliest="After Captain Ironaxe", Bonuses={DMGMult=0.32, SpeedBonus=12}},
	-- ── RARE FRUITS ───────────────────────────────────────────
	{Name="Ice Fruit",                Rarity="Rare",      EffectText="+36% DMG, +10% Dodge.",                          Earliest="After The Clown",  Bonuses={DMGMult=0.36, DodgeBonus=10}},
	{Name="Sand Fruit",               Rarity="Rare",      EffectText="+38% DMG, +8% Crit.",                            Earliest="After The Clown",  Bonuses={DMGMult=0.38, CritBonus=8}},
	{Name="Lightning Fruit",          Rarity="Rare",      EffectText="+34% DMG, +14 Opening Speed.",                   Earliest="After The Clown",  Bonuses={DMGMult=0.34, SpeedBonus=14}},
	{Name="String Fruit",             Rarity="Rare",      EffectText="+40% DMG, +6% Defense.",                         Earliest="After The Clown",  Bonuses={DMGMult=0.40, DefenseBonus=6}},
	{Name="Room Fruit",               Rarity="Epic",      EffectText="+52% DMG, +12% Crit.",                           Earliest="After The Clown",  Bonuses={DMGMult=0.52, CritBonus=12}},
	{Name="Mochi Fruit",              Rarity="Epic",      EffectText="+54% DMG, +10 Defense.",                          Earliest="After The Clown",  Bonuses={DMGMult=0.54, DefenseBonus=10}},
	-- ── EPIC FRUITS (base) ────────────────────────────────────
	{Name="Flame Fruit",              Rarity="Epic",      EffectText="+58% DMG, +10% Crit.",                           Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.58, CritBonus=10}},
	{Name="Gravity Fruit",            Rarity="Epic",      EffectText="+55% DMG, +10% Defense.",                        Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.55, DefenseBonus=10}},
	{Name="Phoenix Fruit",            Rarity="Epic",      EffectText="+50% DMG, +40% HP.",                             Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.50, HPMult=0.40}},
	-- ── EPIC FRUITS (Awakened) ────────────────────────────────
	{Name="Ice Fruit: Awakened",      Rarity="Mythical",  EffectText="+57% DMG, +18% Dodge, +6% Crit.",                Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.57, DodgeBonus=18, CritBonus=6}, Passive={Name="Frozen Touch", Desc="15% chance on hit to Slow 1T.", Type="FrozenTouch"}},
	{Name="Lightning Fruit: Awakened",Rarity="Mythical",  EffectText="+60% DMG, +22 Opening Speed, +10% Crit.",        Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.60, SpeedBonus=22, CritBonus=10}, Passive={Name="Lightning Speed", Desc="Always act first.", Type="LightningSpeed"}},
	{Name="String Fruit: Awakened",   Rarity="Legendary", EffectText="+62% DMG, +12% Defense, +8% Crit.",              Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.62, DefenseBonus=12, CritBonus=8}},
	-- ── LEGENDARY FRUITS (base) ───────────────────────────────
	{Name="Magma Fruit",              Rarity="Legendary", EffectText="+88% DMG, +72% HP.",                             Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.88, HPMult=0.72}},
	{Name="Darkness Fruit",           Rarity="Legendary", EffectText="+92% DMG, +68% HP.",                             Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.92, HPMult=0.68}},
	-- ── LEGENDARY FRUITS (Awakened) ───────────────────────────
	{Name="Gravity Fruit: Awakened",  Rarity="Legendary", EffectText="+90% DMG, +80% HP, +12% Defense.",               Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.90, HPMult=0.80, DefenseBonus=12}},
	{Name="Sand Fruit: Awakened",     Rarity="Mythical",  EffectText="+88% DMG, +76% HP, +12% Crit.",                  Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.88, HPMult=0.76, CritBonus=12}, Passive={Name="Desert Drain", Desc="10% of damage dealt heals you.", Type="DesertDrain"}},
	-- ── MYTHICAL FRUITS (base) ────────────────────────────────
	{Name="Sun God Fruit",            Rarity="Secret",    EffectText="+156% DMG, +150% HP.",                           Earliest="After Shark Captain", Bonuses={DMGMult=1.56, HPMult=1.50}, Passive={Name="Freedom's Body", Desc="Regen 3% HP/turn. Survive one lethal hit at 1 HP.", Type="SunGodPassive"}},
	{Name="Tremor Fruit",             Rarity="Secret",    EffectText="+150% DMG, +156% HP.",                           Earliest="After Shark Captain", Bonuses={DMGMult=1.50, HPMult=1.56}, Passive={Name="Tremor Aura", Desc="20% chance on hit to apply Break 2T.", Type="TremorAura"}},
	-- ── MYTHICAL FRUITS (Awakened) ────────────────────────────
	{Name="Flame Fruit: Awakened",    Rarity="Mythical",  EffectText="+130% DMG, +120% HP, +16% Crit.",                Earliest="After Shark Captain", Bonuses={DMGMult=1.30, HPMult=1.20, CritBonus=16}, Passive={Name="Undying Flame", Desc="Burns last 1 extra turn.", Type="UndyingFlame"}},
	{Name="Phoenix Fruit: Awakened",  Rarity="Mythical",  EffectText="+115% DMG, +145% HP.",                           Earliest="After Shark Captain", Bonuses={DMGMult=1.15, HPMult=1.45}, Passive={Name="Blue Flame Regeneration", Desc="Regen 5% HP/turn.", Type="PhoenixRegen"}},
	-- ── GRAND LINE FRUITS (Arc 5-8 pool expansion) ────────────
	-- Arc 5 — Loguetown: smoke/marine theme
	{Name="Smoke Fruit",              Rarity="Epic",      EffectText="+65% DMG, +10% Defense, +8% Crit.",              Earliest="After The Smoke Marine", Bonuses={DMGMult=0.65, DefenseBonus=10, CritBonus=8}},
	-- Arc 6 — Drum Island: snow/winter theme
	{Name="Snow Fruit",               Rarity="Epic",      EffectText="+62% DMG, +18% HP.",                             Earliest="After The Tin King",  Bonuses={DMGMult=0.62, HPMult=0.18}},
	-- Arc 7 — Arabasta: desert power at Mythical tier
	{Name="Desert King Fruit",        Rarity="Legendary", EffectText="+117% DMG, +104% HP.",                           Earliest="After The Sand Warlord", Bonuses={DMGMult=1.17, HPMult=1.04}},
	{Name="Poison Fruit",             Rarity="Epic",      EffectText="+78% DMG, +7% Crit, +9% Defense.",               Earliest="After The Sand Warlord", Bonuses={DMGMult=0.78, CritBonus=7, DefenseBonus=9}},
	-- Arc 8 — Skypiea: lightning/sky power at Mythical tier
	{Name="Heaven Fruit",             Rarity="Legendary", EffectText="+123% DMG, +106% HP.",                           Earliest="After The Thunder God",      Bonuses={DMGMult=1.23, HPMult=1.06}},
	-- Arc 9 — Shipwright City: CP9 assassination techniques, Cipher Arts-based powers
	{Name="Portal Fruit",             Rarity="Epic",      EffectText="+82% DMG, +17 Anti-Dodge, +7% Crit.",            Earliest="After The Leopard Assassin", Bonuses={DMGMult=0.82, AntiDodgeBonus=17, CritBonus=7}},
	{Name="Leopard Fruit",            Rarity="Legendary", EffectText="+129% DMG, +112% HP.",                           Earliest="After The Leopard Assassin", Bonuses={DMGMult=1.29, HPMult=1.12}},
	-- Arc 10 — Thriller Bark: shadow manipulation and undead power
	{Name="Shadow Fruit",             Rarity="Legendary", EffectText="+126% DMG, +110% HP, +10% Crit.",                Earliest="After The Shadow Warlord", Bonuses={DMGMult=1.26, HPMult=1.10, CritBonus=10}},
	-- Arc 12 — Marineford: admiral-class elemental mastery
	{Name="Magma Fruit: Awakened",    Rarity="Mythical",  EffectText="+158% DMG, +138% HP, +18 Anti-Dodge.",           Earliest="After The Magma Admiral",    Bonuses={DMGMult=1.58, HPMult=1.38, AntiDodgeBonus=18}, Passive={Name="Magma Superiority", Desc="Ignore 15% of enemy Defense.", Type="MagmaSuperiority"}},

}

-- ══════════════════════════════════════════════
-- WEAPONS  (Common + Uncommon + Rare)
-- ══════════════════════════════════════════════
Pools.Weapons = {
	{Name="Cutlass",        Rarity="Common",   EffectText="+8% DMG, +3% Crit.",         Earliest="Start",         Bonuses={DMGMult=0.08, CritBonus=3}},
	{Name="Katana",         Rarity="Common",   EffectText="+8% DMG, +3% Crit.",         Earliest="Start",         Bonuses={DMGMult=0.08, CritBonus=3}},
	{Name="Iron Mace",      Rarity="Common",   EffectText="+8% DMG, +3 Defense.",       Earliest="Start",         Bonuses={DMGMult=0.08, DefenseBonus=3}},
	{Name="Pipe",           Rarity="Common",   EffectText="+8% DMG, +6 Opening Speed.", Earliest="Start",         Bonuses={DMGMult=0.08, SpeedBonus=6}},
	{Name="Slingshot",      Rarity="Common",   EffectText="+6% DMG, +4 Speed.",         Earliest="Start",         Bonuses={DMGMult=0.06, SpeedBonus=4}},
	{Name="Weather Staff",  Rarity="Common",   EffectText="+6% DMG, +4% Crit.",         Earliest="Start",         Bonuses={DMGMult=0.06, CritBonus=4}},
	{Name="Dual Katana",    Rarity="Uncommon", EffectText="+18% DMG, +6% Crit.",        Earliest="After Captain Ironaxe",  Bonuses={DMGMult=0.18, CritBonus=6}},
	{Name="Saber",          Rarity="Uncommon", EffectText="+18% DMG, +6 Anti-Dodge.",   Earliest="After Captain Ironaxe",  Bonuses={DMGMult=0.18, AntiDodgeBonus=6}},
	{Name="Soul Cane",      Rarity="Uncommon", EffectText="+18% DMG, +4 Speed, +3% Crit.", Earliest="After Captain Ironaxe",  Bonuses={DMGMult=0.18, SpeedBonus=4, CritBonus=3}},
	{Name="Trident",        Rarity="Uncommon", EffectText="+18% DMG.",                  Earliest="After Captain Ironaxe",  Bonuses={DMGMult=0.18}},
	{Name="Triple Katana",  Rarity="Rare",     EffectText="+32% DMG, +10% Crit.",       Earliest="After The Clown",   Bonuses={DMGMult=0.32, CritBonus=10}},
	{Name="Shark Saw",      Rarity="Rare",     EffectText="+32% DMG.",                  Earliest="After The Armored Pirate",    Bonuses={DMGMult=0.32}},
	{Name="Dragon Trident", Rarity="Rare",     EffectText="+30% DMG, +6% Crit, +6 Anti-Dodge.", Earliest="After The Armored Pirate",    Bonuses={DMGMult=0.30, CritBonus=6, AntiDodgeBonus=6}},
	{Name="Flintlock",      Rarity="Rare",     EffectText="+32% DMG, +12 Opening Speed.", Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.32, SpeedBonus=12}},
	-- ── EPIC WEAPONS ──────────────────────────────────────────
	{Name="Sea King Fang",   Rarity="Epic",      EffectText="+50% DMG, +12% Crit.",                Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.50, CritBonus=12}},
	{Name="Admiral's Blade", Rarity="Epic",      EffectText="+52% DMG, +10 Anti-Dodge.",            Earliest="After The Armored Pirate",   Bonuses={DMGMult=0.52, AntiDodgeBonus=10}},
	{Name="Warlord's Pistol",Rarity="Epic",      EffectText="+48% DMG, +16 Opening Speed, +8% Crit.",Earliest="After The Armored Pirate", Bonuses={DMGMult=0.48, SpeedBonus=16, CritBonus=8}},
	-- ── LEGENDARY WEAPONS ─────────────────────────────────────
	{Name="Black Blade",     Rarity="Legendary", EffectText="+78% DMG, +20% Crit.",                 Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.78, CritBonus=20}},
	{Name="Sea Crystal Cannon",Rarity="Legendary", EffectText="+75% DMG, +14 Anti-Dodge.",             Earliest="After The Armored Pirate",  Bonuses={DMGMult=0.75, AntiDodgeBonus=14}},
	-- ── MYTHICAL WEAPONS ──────────────────────────────────────
	{Name="Dragon Slayer Blade", Rarity="Secret",   EffectText="+138% DMG, +26% Crit.",              Earliest="After Shark Captain", Bonuses={DMGMult=1.38, CritBonus=26}, Passive={Name="Black Blade Resonance", Desc="Bleed DoTs deal 50% more damage.", Type="BleedResonance"}},
	-- ── GRAND LINE WEAPONS (Arc 5-8 pool expansion) ───────────
	-- Arc 5 — Loguetown: seastone-tipped jitte (Marine weapon)
	{Name="Sea Crystal Jitte",  Rarity="Epic",      EffectText="+62% DMG, +18 Anti-Dodge.",             Earliest="After The Smoke Marine",    Bonuses={DMGMult=0.62, AntiDodgeBonus=18}},
	-- Arc 6 — Drum Island: icy crystal claw
	{Name="Crystal Claw",    Rarity="Legendary", EffectText="+84% DMG, +20% Crit.",                  Earliest="After The Tin King",     Bonuses={DMGMult=0.84, CritBonus=20}},
	-- Arc 7 — Arabasta: golden hook of Baroque Works
	{Name="Golden Hook",     Rarity="Mythical",  EffectText="+120% DMG, +14% Crit, +12 Anti-Dodge.", Earliest="After The Sand Warlord", Bonuses={DMGMult=1.20, CritBonus=14, AntiDodgeBonus=12}, Passive={Name="Predator's Strike", Desc="+10% DMG vs enemies above 70% HP.", Type="PredatorStrike"}},
	-- Arc 9 — Sky Island: Thunder God's golden staff (divine weapon)
	{Name="Divine Staff",    Rarity="Legendary", EffectText="+106% DMG, +15% Crit.",                 Earliest="After The Thunder God",      Bonuses={DMGMult=1.06, CritBonus=15}},
	-- Arc 9 — Water 7 / Enies Lobby: CP9 precision weapons
	{Name="Leopard Claws",   Rarity="Legendary", EffectText="+100% DMG, +16% Crit, +12 Anti-Dodge.", Earliest="After The Leopard Assassin", Bonuses={DMGMult=1.00, CritBonus=16, AntiDodgeBonus=12}},
	{Name="Shockwave Gauntlet",Rarity="Mythical", EffectText="+130% DMG, +20% Crit.",                Earliest="After The Leopard Assassin", Bonuses={DMGMult=1.30, CritBonus=20}, Passive={Name="Impact Echo", Desc="10% chance on hit to Expose 1T.", Type="ImpactEcho"}},
	-- Arc 11 — Ghost Ship: Shadow Warlord's shadow manipulation weapons
	{Name="Shadow Cane",     Rarity="Legendary", EffectText="+96% DMG, +95% HP, +14% Crit.",         Earliest="After The Shadow Warlord", Bonuses={DMGMult=0.96, HPMult=0.95, CritBonus=14}},
	-- Arc 12 — Marineford: admiral-class military weaponry
	{Name="Magma Fist",      Rarity="Secret",    EffectText="+186% DMG, +26 Anti-Dodge.",            Earliest="After The Magma Admiral",    Bonuses={DMGMult=1.86, AntiDodgeBonus=26}, Passive={Name="Absolute Heat", Desc="Burns reduce enemy healing by 50%.", Type="AbsoluteHeat"}},
	{Name="Golden Buddha Staff", Rarity="Legendary", EffectText="+102% DMG, +100% HP.",              Earliest="After The Magma Admiral",    Bonuses={DMGMult=1.02, HPMult=1.00}},

}

-- ══════════════════════════════════════════════
-- EQUIPMENT
-- All bonuses are ONLY %HP (HPMult) and %DMG (DMGMult).
-- Slot magnitude: Armor (highest) > Hat/Shirt > Boots > Accessory (lowest).
-- Boss drops (first clear = guaranteed) can have a Skill attached (SkillName).
-- The 2% refight drop version (DropVariant="Rare") has higher bonuses + better skill.
-- Source: Store | Boss drop | Dungeon drop | Fishing
-- ══════════════════════════════════════════════
Pools.Equipment = {
	-- ── STORE / COMMON DROPS ──────────────────────────────────
	{Name="Battered Cap",        Slot="Hat",       Rarity="Common",   BonusText="+4% DMG",               Source="Store",       Bonuses={DMGMult=0.04}},
	{Name="Old Boots",           Slot="Boots",     Rarity="Common",   BonusText="+4% HP",                Source="Store",       Bonuses={HPMult=0.04}},
	{Name="Worn Vest",           Slot="Armor",     Rarity="Common",   BonusText="+8% HP",                Source="Store",       Bonuses={HPMult=0.08}},
	{Name="Marine Cap",          Slot="Hat",       Rarity="Uncommon", BonusText="+8% DMG",               Source="Store",       Bonuses={DMGMult=0.08}},
	{Name="Marine Boots",        Slot="Boots",     Rarity="Uncommon", BonusText="+8% HP",                Source="Store",       Bonuses={HPMult=0.08}},
	{Name="Marine Coat",         Slot="Armor",     Rarity="Uncommon", BonusText="+16% HP",               Source="Store",       Bonuses={HPMult=0.16}},
	{Name="Pirate Hat",          Slot="Hat",       Rarity="Rare",     BonusText="+14% DMG",              Source="Store",       Bonuses={DMGMult=0.14}},
	{Name="Sea Boots",           Slot="Boots",     Rarity="Rare",     BonusText="+14% HP",               Source="Store",       Bonuses={HPMult=0.14}},
	{Name="Pirate Coat",         Slot="Armor",     Rarity="Rare",     BonusText="+10% HP, +10% DMG",     Source="Store",       Bonuses={HPMult=0.10, DMGMult=0.10}},
	{Name="Captain's Hat",       Slot="Hat",       Rarity="Epic",     BonusText="+22% DMG",              Source="Store",       Bonuses={DMGMult=0.22}},
	{Name="War Boots",           Slot="Boots",     Rarity="Epic",     BonusText="+22% HP",               Source="Store",       Bonuses={HPMult=0.22}},
	{Name="Captain's Coat",      Slot="Armor",     Rarity="Epic",     BonusText="+18% HP, +18% DMG",     Source="Store",       Bonuses={HPMult=0.18, DMGMult=0.18}},
	{Name="Warlord's Cloak",     Slot="Armor",     Rarity="Legendary",BonusText="+28% HP, +28% DMG",     Source="Store",       Bonuses={HPMult=0.28, DMGMult=0.28}},
	{Name="Legend's Crown",      Slot="Hat",       Rarity="Mythical", BonusText="+40% DMG, +20% HP",     Source="Store",       Bonuses={DMGMult=0.40, HPMult=0.20}},

	-- ── BOSS DROPS — first-clear guaranteed (standard version) ─
	{Name="Ironaxe Edge",        Slot="Accessory", Rarity="Rare",  BonusText="+10% DMG",                Source="Boss drop",   Bonuses={DMGMult=0.10}},
	{Name="Commander's Coat",    Slot="Armor",     Rarity="Rare",  BonusText="+12% HP, +6% DMG",        Source="Boss drop",   Bonuses={HPMult=0.12, DMGMult=0.06}, SkillName="Iron Fist"},
	{Name="Jester Cape",         Slot="Armor",     Rarity="Rare",  BonusText="+10% HP, +8% DMG",        Source="Boss drop",   Bonuses={HPMult=0.10, DMGMult=0.08}},
	{Name="Clown's Big Top",     Slot="Hat",       Rarity="Rare",  BonusText="+10% HP, +10% DMG",       Source="Boss drop",   Bonuses={HPMult=0.10, DMGMult=0.10}, SkillName="Split Cannon"},
	{Name="Shield Commander's Guard",      Slot="Accessory", Rarity="Rare",  BonusText="+14% HP",                 Source="Boss drop",   Bonuses={HPMult=0.14}},
	{Name="Armored Plate",       Slot="Armor",     Rarity="Epic",  BonusText="+18% HP, +12% DMG",       Source="Boss drop",   Bonuses={HPMult=0.18, DMGMult=0.12}, SkillName="Armored Crush"},
	{Name="Fishman Scale",       Slot="Boots",     Rarity="Rare",  BonusText="+12% HP, +6% DMG",        Source="Boss drop",   Bonuses={HPMult=0.12, DMGMult=0.06}},
	{Name="Shark Saw Blade",     Slot="Accessory", Rarity="Epic",  BonusText="+16% DMG, +12% HP",       Source="Boss drop",   Bonuses={DMGMult=0.16, HPMult=0.12}, SkillName="Shark Frenzy"},
	{Name="Shadow Cape",         Slot="Hat",       Rarity="Epic",  BonusText="+20% DMG, +10% Dodge Resist", Source="Boss drop", Bonuses={DMGMult=0.20, AntiDodgeBonus=10}},

	-- ── BOSS DROPS — 2% refight (Enchanted variant: higher stats + stronger skill) ─
	{Name="Enchanted Ironaxe Edge",       Slot="Accessory", Rarity="Epic",  BonusText="+18% DMG",                Source="Boss drop",   Bonuses={DMGMult=0.18}},
	{Name="Enchanted Commander's Coat",   Slot="Armor",     Rarity="Epic",  BonusText="+20% HP, +12% DMG",       Source="Boss drop",   Bonuses={HPMult=0.20, DMGMult=0.12}, SkillName="Enchanted Iron Fist"},
	{Name="Enchanted Jester Cape",        Slot="Armor",     Rarity="Epic",  BonusText="+18% HP, +14% DMG",       Source="Boss drop",   Bonuses={HPMult=0.18, DMGMult=0.14}},
	{Name="Enchanted Clown's Big Top",    Slot="Hat",       Rarity="Epic",  BonusText="+18% HP, +18% DMG",       Source="Boss drop",   Bonuses={HPMult=0.18, DMGMult=0.18}, SkillName="Enchanted Split Cannon"},
	{Name="Enchanted Armored Plate",      Slot="Armor",     Rarity="Legendary", BonusText="+28% HP, +20% DMG",  Source="Boss drop",   Bonuses={HPMult=0.28, DMGMult=0.20}, SkillName="Enchanted Armored Crush"},
	{Name="Enchanted Shark Saw Blade",    Slot="Accessory", Rarity="Legendary", BonusText="+22% DMG, +18% HP",  Source="Boss drop",   Bonuses={DMGMult=0.22, HPMult=0.18}, SkillName="Enchanted Shark Frenzy"},
	{Name="Enchanted Shadow Cape",        Slot="Hat",       Rarity="Legendary", BonusText="+30% DMG, +20% Dodge Resist", Source="Boss drop", Bonuses={DMGMult=0.30, AntiDodgeBonus=20}},
	-- Arc 5 — Loguetown boss drops
	{Name="Marine's Jutte",      Slot="Accessory", Rarity="Epic",      BonusText="+18% DMG, +12% Anti-Dodge",      Source="Boss drop", Bonuses={DMGMult=0.18, AntiDodgeBonus=12}},
	{Name="Enchanted Marine's Jutte",     Slot="Accessory", Rarity="Legendary", BonusText="+28% DMG, +20% Anti-Dodge",      Source="Boss drop", Bonuses={DMGMult=0.28, AntiDodgeBonus=20}},
	-- Arc 6 — Drum Island boss drops
	{Name="Frozen Kingdom Medal",  Slot="Accessory", Rarity="Epic",      BonusText="+12% HP, +5% Crit",              Source="Boss drop", Bonuses={HPMult=0.12, CritBonus=5}},
	{Name="Enchanted Frozen Kingdom Medal", Slot="Accessory", Rarity="Legendary", BonusText="+20% HP, +10% Crit",             Source="Boss drop", Bonuses={HPMult=0.20, CritBonus=10}},
	-- Arc 7 — Arabasta boss drops
	{Name="Desert Syndicate Cloak", Slot="Armor",  Rarity="Legendary", BonusText="+35% DMG, +25% HP, +8% Crit",   Source="Boss drop", Bonuses={DMGMult=0.35, HPMult=0.25, CritBonus=8}},
	{Name="Enchanted Desert Syndicate Cloak",Slot="Armor",  Rarity="Mythical",  BonusText="+48% DMG, +35% HP, +12% Crit",  Source="Boss drop", Bonuses={DMGMult=0.48, HPMult=0.35, CritBonus=12}},
	-- Arc 8 — Skypiea boss drops
	{Name="Gold Mantra",         Slot="Accessory", Rarity="Legendary", BonusText="+28% DMG, +18% Crit, stun resist",Source="Boss drop",Bonuses={DMGMult=0.28, CritBonus=18}},
	{Name="Enchanted Gold Mantra",        Slot="Accessory", Rarity="Mythical",  BonusText="+38% DMG, +25% Crit, stun resist",Source="Boss drop",Bonuses={DMGMult=0.38, CritBonus=25}},

	-- Arc 9 — Water 7 / Enies Lobby boss drops
	{Name="Cipher Agent Badge",    Slot="Accessory", Rarity="Legendary", BonusText="+40% DMG, +15 Anti-Dodge, +12% Crit",  Source="Boss drop", Bonuses={DMGMult=0.40, AntiDodgeBonus=15, CritBonus=12}},
	{Name="Enchanted Cipher Agent Badge",   Slot="Accessory", Rarity="Mythical",  BonusText="+55% DMG, +22 Anti-Dodge, +18% Crit",  Source="Boss drop", Bonuses={DMGMult=0.55, AntiDodgeBonus=22, CritBonus=18}},
	-- Arc 10 — Thriller Bark boss drops
	{Name="Ghost Ship Sickle",     Slot="Accessory", Rarity="Legendary", BonusText="+38% DMG, +22% HP, +10% Crit",         Source="Boss drop", Bonuses={DMGMult=0.38, HPMult=0.22, CritBonus=10}},
	{Name="Enchanted Ghost Ship Sickle",    Slot="Accessory", Rarity="Mythical",  BonusText="+52% DMG, +30% HP, +15% Crit",         Source="Boss drop", Bonuses={DMGMult=0.52, HPMult=0.30, CritBonus=15}},
	-- Arc 12 — Marineford first-clear drop
	{Name="Great War Veteran Cape",  Slot="Armor",   Rarity="Mythical",  BonusText="+60% DMG, +45% HP, +20 Anti-Dodge",    Source="Boss drop", Bonuses={DMGMult=0.60, HPMult=0.45, AntiDodgeBonus=20}},
	-- Arc 14 — Fishman Island boss drop
	{Name="Undersea Kingdom Pearl",  Slot="Accessory", Rarity="Legendary", BonusText="+42% DMG, +30% HP, +14 Anti-Dodge",   Source="Boss drop", Bonuses={DMGMult=0.42, HPMult=0.30, AntiDodgeBonus=14}},
	-- Arc 15 — Hazard Island boss drop
	{Name="Hazard Island Suit",      Slot="Armor",     Rarity="Legendary", BonusText="+46% DMG, +38% HP, +10 Defense",      Source="Boss drop", Bonuses={DMGMult=0.46, HPMult=0.38, DefenseBonus=10}},
	-- Arc 16 — String Kingdom boss drop
	{Name="String King Cloak",       Slot="Armor",     Rarity="Mythical",  BonusText="+56% DMG, +46% HP, +14% Crit, +12 Anti-Dodge", Source="Boss drop", Bonuses={DMGMult=0.56, HPMult=0.46, CritBonus=14, AntiDodgeBonus=12}},
	-- Arc 17 — Whole Cake Island boss drop
	{Name="Sweet Domain Crown",      Slot="Hat",       Rarity="Mythical",  BonusText="+52% DMG, +44% HP, +16% Crit",        Source="Boss drop", Bonuses={DMGMult=0.52, HPMult=0.44, CritBonus=16}},
	-- Arc 18 — Wano boss drop
	{Name="Dragon Emperor Scale",    Slot="Armor",     Rarity="Mythical",  BonusText="+64% DMG, +54% HP, +18% Crit, +16 Anti-Dodge", Source="Boss drop", Bonuses={DMGMult=0.64, HPMult=0.54, CritBonus=18, AntiDodgeBonus=16}},
	-- Dungeon drops for Arcs 9-12 (referenced in existing dungeon DropTables)
	{Name="Leopard Assassin's Coat", Slot="Armor",     Rarity="Legendary", BonusText="+35% HP, +20% DMG",               Source="Dungeon drop", Bonuses={HPMult=0.35, DMGMult=0.20}},
	{Name="Justice Gate Armor",      Slot="Armor",     Rarity="Epic",      BonusText="+22% HP, +14% DMG",               Source="Dungeon drop", Bonuses={HPMult=0.22, DMGMult=0.14}},
	{Name="Shadow Lord's Cane",      Slot="Accessory", Rarity="Legendary", BonusText="+30% DMG, +20% HP",               Source="Dungeon drop", Bonuses={DMGMult=0.30, HPMult=0.20}},
	{Name="Ghost Ship Shadow Cloak", Slot="Armor",  Rarity="Epic",      BonusText="+24% HP, +18% DMG, +6% Dodge",   Source="Dungeon drop", Bonuses={HPMult=0.24, DMGMult=0.18, DodgeBonus=6}},
	{Name="Light Admiral's Beam",    Slot="Accessory", Rarity="Legendary", BonusText="+35% DMG, +18 Anti-Dodge",         Source="Dungeon drop", Bonuses={DMGMult=0.35, AntiDodgeBonus=18}},
	{Name="Grove Archipelago Armor", Slot="Armor",     Rarity="Epic",      BonusText="+25% HP, +12% DMG",               Source="Dungeon drop", Bonuses={HPMult=0.25, DMGMult=0.12}},
	{Name="Magma Admiral's Coat",    Slot="Armor",     Rarity="Legendary", BonusText="+38% DMG, +32% HP, +12 Anti-Dodge",Source="Dungeon drop", Bonuses={DMGMult=0.38, HPMult=0.32, AntiDodgeBonus=12}},
	{Name="Great War Admiral Armor",Slot="Armor",     Rarity="Mythical",  BonusText="+52% DMG, +42% HP, +18 Anti-Dodge",Source="Dungeon drop", Bonuses={DMGMult=0.52, HPMult=0.42, AntiDodgeBonus=18}},

	-- ── DUNGEON DROPS — kept from previous arcs (updated stats) ──
	{Name="Shadow Vestments",    Slot="Armor",     Rarity="Epic",      BonusText="+16% DMG, +12% HP, +4% Dodge",    Source="Dungeon", Bonuses={DMGMult=0.16, HPMult=0.12, DodgeBonus=4}},
	{Name="Warden's Shield",     Slot="Accessory", Rarity="Epic",      BonusText="+20% HP, +12% DMG, +8 Defense",   Source="Dungeon", Bonuses={HPMult=0.20, DMGMult=0.12, DefenseBonus=8}},
	{Name="String Warlord's Coat",      Slot="Armor",     Rarity="Legendary", BonusText="+46% DMG, +38% HP, +10% Crit",  Source="Dungeon drop", Bonuses={DMGMult=0.46, HPMult=0.38, CritBonus=10}},
	{Name="String Kingdom Armor",       Slot="Armor",     Rarity="Epic",      BonusText="+38% HP, +28% DMG, +8 Defense", Source="Dungeon drop", Bonuses={HPMult=0.38, DMGMult=0.28, DefenseBonus=8}},
	{Name="Drought General's Tusk",     Slot="Accessory", Rarity="Legendary", BonusText="+48% DMG, +32% HP, +18% Crit",  Source="Dungeon drop", Bonuses={DMGMult=0.48, HPMult=0.32, CritBonus=18}},
	{Name="Beast Pirate Armor",         Slot="Armor",     Rarity="Epic",      BonusText="+42% HP, +30% DMG, +8 Defense", Source="Dungeon drop", Bonuses={HPMult=0.42, DMGMult=0.30, DefenseBonus=8}},
	{Name="Dragon Emperor's Club",      Slot="Accessory", Rarity="Mythical",  BonusText="+62% DMG, +46% HP, +20% Crit, +16 Anti-Dodge", Source="Dungeon drop", Bonuses={DMGMult=0.62, HPMult=0.46, CritBonus=20, AntiDodgeBonus=16}},
	{Name="Samurai Armor",              Slot="Armor",     Rarity="Legendary", BonusText="+52% DMG, +44% HP, +14 Anti-Dodge", Source="Dungeon drop", Bonuses={DMGMult=0.52, HPMult=0.44, AntiDodgeBonus=14}},
	{Name="Elder's Authority Staff",    Slot="Accessory", Rarity="Mythical",  BonusText="+60% DMG, +40% HP, +22% Crit",  Source="Dungeon drop", Bonuses={DMGMult=0.60, HPMult=0.40, CritBonus=22}},
	{Name="Red Emperor's Coat",         Slot="Armor",     Rarity="Mythical",  BonusText="+68% DMG, +56% HP, +20% Crit, +18 Anti-Dodge", Source="Dungeon drop", Bonuses={DMGMult=0.68, HPMult=0.56, CritBonus=20, AntiDodgeBonus=18}},
	{Name="Giant Kingdom Armor",        Slot="Armor",     Rarity="Mythical",  BonusText="+72% DMG, +60% HP, +24% Crit, +20 Anti-Dodge", Source="Dungeon drop", Bonuses={DMGMult=0.72, HPMult=0.60, CritBonus=24, AntiDodgeBonus=20}},

	-- ══════════════════════════════════════════════
	-- D1 — Fishman Fortress Depths
	-- ══════════════════════════════════════════════
	{Name="Barnacle Shield", Slot="Accessory", Rarity="Common", BonusText="+2% DMG, +6% HP", Source="Dungeon", Bonuses={DMGMult=0.02, HPMult=0.06}},
	{Name="Coral Fragment", Slot="Accessory", Rarity="Common", BonusText="+5% DMG, +3% HP", Source="Dungeon", Bonuses={DMGMult=0.05, HPMult=0.03}},
	{Name="Seaweed Wraps", Slot="Boots", Rarity="Common", BonusText="+3% DMG, +4% HP", Source="Dungeon", Bonuses={DMGMult=0.03, HPMult=0.04}},
	{Name="Fishman Wraps", Slot="Boots", Rarity="Uncommon", BonusText="+4% DMG, +10% HP", Source="Dungeon", Bonuses={DMGMult=0.04, HPMult=0.10}},
	{Name="Reef Blade", Slot="Accessory", Rarity="Uncommon", BonusText="+12% DMG", Source="Dungeon", Bonuses={DMGMult=0.12}},
	{Name="Tide Helm", Slot="Hat", Rarity="Uncommon", BonusText="+6% DMG, +8% HP", Source="Dungeon", Bonuses={DMGMult=0.06, HPMult=0.08}},
	{Name="Depth Treaders",      Slot="Boots", Rarity="Rare", BonusText="+12% DMG, +14% HP, +4 Speed", Source="Dungeon", Bonuses={DMGMult=0.12, HPMult=0.14, SpeedBonus=4}},
	{Name="Abyssal Shell Armor", Slot="Armor", Rarity="Rare", BonusText="+10% DMG, +16% HP", Source="Dungeon", Bonuses={DMGMult=0.10, HPMult=0.16}},
	{Name="Tidal Plate", Slot="Armor", Rarity="Epic", BonusText="+10% DMG, +18% HP, +3 Defense", Source="Dungeon", Bonuses={DMGMult=0.10, HPMult=0.18, DefenseBonus=3}},
	{Name="Deep Current Hat", Slot="Hat", Rarity="Epic", BonusText="+14% DMG, +10% HP, +4% Crit", Source="Dungeon", Bonuses={DMGMult=0.14, HPMult=0.10, CritBonus=4}},
	{Name="Shark Captain's Fin", Slot="Accessory", Rarity="Legendary", BonusText="+22% DMG, +16% HP, +6% Crit", Source="Dungeon", Bonuses={DMGMult=0.22, HPMult=0.16, CritBonus=6}},
	{Name="Abyssal Trident", Slot="Accessory", Rarity="Legendary", BonusText="+26% DMG, +12% HP, +8 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.26, HPMult=0.12, AntiDodgeBonus=8}},
	{Name="Drowned King's Plate", Slot="Armor", Rarity="Legendary", BonusText="+20% DMG, +24% HP, +4 Defense", Source="Dungeon", Bonuses={DMGMult=0.20, HPMult=0.24, DefenseBonus=4}},
	{Name="Leviathan Heart", Slot="Armor", Rarity="Mythical", BonusText="+30% DMG, +24% HP, +8% Crit", Source="Dungeon", Bonuses={DMGMult=0.30, HPMult=0.24, CritBonus=8}},

	-- ══════════════════════════════════════════════
	-- D2 — Desert Kingdom Ruins
	-- ══════════════════════════════════════════════
	{Name="Sandstone Shard", Slot="Accessory", Rarity="Common", BonusText="+4% DMG, +8% HP", Source="Dungeon", Bonuses={DMGMult=0.04, HPMult=0.08}},
	{Name="Desert Wrappings", Slot="Boots", Rarity="Common", BonusText="+7% DMG, +5% HP", Source="Dungeon", Bonuses={DMGMult=0.07, HPMult=0.05}},
	{Name="Cactus Spine", Slot="Accessory", Rarity="Uncommon", BonusText="+16% DMG, +2% Crit", Source="Dungeon", Bonuses={DMGMult=0.16, CritBonus=2}},
	{Name="Oasis Leather", Slot="Armor", Rarity="Uncommon", BonusText="+6% DMG, +14% HP", Source="Dungeon", Bonuses={DMGMult=0.06, HPMult=0.14}},
	{Name="Mirage Blade", Slot="Accessory", Rarity="Uncommon", BonusText="+16% DMG, +4 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.16, AntiDodgeBonus=4}},
	{Name="Sandstorm Cloak", Slot="Armor", Rarity="Rare", BonusText="+12% DMG, +18% HP", Source="Dungeon", Bonuses={DMGMult=0.12, HPMult=0.18}},
	{Name="Scorpion Guard", Slot="Accessory", Rarity="Rare", BonusText="+14% DMG, +8% HP, +4% Crit", Source="Dungeon", Bonuses={DMGMult=0.14, HPMult=0.08, CritBonus=4}},
	{Name="Desert Tracker Boots", Slot="Boots", Rarity="Rare", BonusText="+10% DMG, +12% HP, +4 Speed", Source="Dungeon", Bonuses={DMGMult=0.10, HPMult=0.12, SpeedBonus=4}},
	{Name="Ancient King's Plate", Slot="Armor", Rarity="Epic", BonusText="+18% DMG, +24% HP", Source="Dungeon", Bonuses={DMGMult=0.18, HPMult=0.24}},
	{Name="Desert Syndicate Dagger", Slot="Accessory", Rarity="Epic", BonusText="+22% DMG, +8% Crit, +6 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.22, CritBonus=8, AntiDodgeBonus=6}},
	{Name="Pharaoh's Crown", Slot="Hat", Rarity="Epic", BonusText="+16% DMG, +14% HP, +6% Crit", Source="Dungeon", Bonuses={DMGMult=0.16, HPMult=0.14, CritBonus=6}},
	{Name="Pharaoh's Scepter", Slot="Accessory", Rarity="Legendary", BonusText="+30% DMG, +18% HP, +12 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.30, HPMult=0.18, AntiDodgeBonus=12}},
	{Name="Sand Emperor Boots", Slot="Boots", Rarity="Legendary", BonusText="+24% DMG, +20% HP, +6 Speed", Source="Dungeon", Bonuses={DMGMult=0.24, HPMult=0.20, SpeedBonus=6}},
	{Name="Desert Syndicate Regalia", Slot="Armor", Rarity="Mythical", BonusText="+48% DMG, +35% HP, +12% Crit", Source="Dungeon", Bonuses={DMGMult=0.48, HPMult=0.35, CritBonus=12}},
	{Name="Pharaoh's Crook", Slot="Accessory", Rarity="Mythical", BonusText="+42% DMG, +30% HP, +10% Crit, +8 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.42, HPMult=0.30, CritBonus=10, AntiDodgeBonus=8}},

	-- ══════════════════════════════════════════════
	-- D3 — Ghost Ship Graveyard
	-- ══════════════════════════════════════════════
	{Name="Spirit Fragment", Slot="Accessory", Rarity="Common", BonusText="+6% DMG, +10% HP", Source="Dungeon", Bonuses={DMGMult=0.06, HPMult=0.10}},
	{Name="Phantom Thread", Slot="Boots", Rarity="Common", BonusText="+8% DMG, +8% HP", Source="Dungeon", Bonuses={DMGMult=0.08, HPMult=0.08}},
	{Name="Wraithbone Blade", Slot="Accessory", Rarity="Uncommon", BonusText="+20% DMG, +4% Dodge", Source="Dungeon", Bonuses={DMGMult=0.20, DodgeBonus=4}},
	{Name="Ghost Lantern", Slot="Hat", Rarity="Uncommon", BonusText="+12% DMG, +10% HP", Source="Dungeon", Bonuses={DMGMult=0.12, HPMult=0.10}},
	{Name="Phantom Greaves", Slot="Boots", Rarity="Uncommon", BonusText="+8% DMG, +18% HP", Source="Dungeon", Bonuses={DMGMult=0.08, HPMult=0.18}},
	{Name="Cursed Compass", Slot="Accessory", Rarity="Rare", BonusText="+22% DMG, +10% Crit", Source="Dungeon", Bonuses={DMGMult=0.22, CritBonus=10}},
	{Name="Spectral Chain Boots", Slot="Boots", Rarity="Rare", BonusText="+14% DMG, +16% HP, +4 Speed", Source="Dungeon", Bonuses={DMGMult=0.14, HPMult=0.16, SpeedBonus=4}},
	{Name="Spectral Chains", Slot="Accessory", Rarity="Epic", BonusText="+28% DMG, +14% HP, +8% Crit", Source="Dungeon", Bonuses={DMGMult=0.28, HPMult=0.14, CritBonus=8}},
	{Name="Phantom Captain's Hat", Slot="Hat", Rarity="Epic", BonusText="+20% DMG, +16% HP, +6 Defense", Source="Dungeon", Bonuses={DMGMult=0.20, HPMult=0.16, DefenseBonus=6}},
	{Name="Banshee Wail Blade", Slot="Accessory", Rarity="Epic", BonusText="+26% DMG, +10% HP, +6% Dodge", Source="Dungeon", Bonuses={DMGMult=0.26, HPMult=0.10, DodgeBonus=6}},
	{Name="Phantom Captain's Coat", Slot="Armor", Rarity="Legendary", BonusText="+32% DMG, +28% HP, +6% Dodge, +4 Defense", Source="Dungeon", Bonuses={DMGMult=0.32, HPMult=0.28, DodgeBonus=6, DefenseBonus=4}},
	{Name="Ghost Ship Sickle+",      Slot="Accessory", Rarity="Legendary", BonusText="+36% DMG, +24% HP, +8% Crit", Source="Dungeon", Bonuses={DMGMult=0.36, HPMult=0.24, CritBonus=8}},
	{Name="Phantom Sovereign Crown", Slot="Hat", Rarity="Mythical", BonusText="+44% DMG, +34% HP, +10% Dodge", Source="Dungeon", Bonuses={DMGMult=0.44, HPMult=0.34, DodgeBonus=10}},

	-- ══════════════════════════════════════════════
	-- D4 — Great Prison Level 6
	-- ══════════════════════════════════════════════
	{Name="Prison Iron Shard", Slot="Accessory", Rarity="Common", BonusText="+8% DMG, +14% HP", Source="Dungeon", Bonuses={DMGMult=0.08, HPMult=0.14}},
	{Name="Cell Block Boots", Slot="Boots", Rarity="Common", BonusText="+10% DMG, +10% HP", Source="Dungeon", Bonuses={DMGMult=0.10, HPMult=0.10}},
	{Name="Warden's Boots", Slot="Boots", Rarity="Uncommon", BonusText="+10% DMG, +22% HP", Source="Dungeon", Bonuses={DMGMult=0.10, HPMult=0.22}},
	{Name="Molten Fragment", Slot="Accessory", Rarity="Uncommon", BonusText="+24% DMG, +6% Crit", Source="Dungeon", Bonuses={DMGMult=0.24, CritBonus=6}},
	{Name="Warden's Cap", Slot="Hat", Rarity="Uncommon", BonusText="+14% DMG, +16% HP", Source="Dungeon", Bonuses={DMGMult=0.14, HPMult=0.16}},
	{Name="Seastone Shackle", Slot="Accessory", Rarity="Rare", BonusText="+26% DMG, +14% HP, +8 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.26, HPMult=0.14, AntiDodgeBonus=8}},
	{Name="Magma Forge Boots", Slot="Boots", Rarity="Rare", BonusText="+18% DMG, +16% HP, +6 Speed", Source="Dungeon", Bonuses={DMGMult=0.18, HPMult=0.16, SpeedBonus=6}},
	{Name="Magma Forged Plate", Slot="Armor", Rarity="Epic", BonusText="+24% DMG, +34% HP, +6 Defense", Source="Dungeon", Bonuses={DMGMult=0.24, HPMult=0.34, DefenseBonus=6}},
	{Name="Impel Warden's Blade", Slot="Accessory", Rarity="Epic", BonusText="+32% DMG, +18% HP, +10% Crit", Source="Dungeon", Bonuses={DMGMult=0.32, HPMult=0.18, CritBonus=10}},
	{Name="Lava Crown", Slot="Hat", Rarity="Epic", BonusText="+28% DMG, +20% HP, +8 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.28, HPMult=0.20, AntiDodgeBonus=8}},
	{Name="Seastone Crown", Slot="Hat", Rarity="Legendary", BonusText="+36% DMG, +28% HP, +14% Crit", Source="Dungeon", Bonuses={DMGMult=0.36, HPMult=0.28, CritBonus=14}},
	{Name="Level 6 Warden Armor", Slot="Armor", Rarity="Legendary", BonusText="+34% DMG, +36% HP, +10 Defense", Source="Dungeon", Bonuses={DMGMult=0.34, HPMult=0.36, DefenseBonus=10}},
	{Name="Magma Heart Core", Slot="Accessory", Rarity="Mythical", BonusText="+48% DMG, +38% HP, +16% Crit, +10 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.48, HPMult=0.38, CritBonus=16, AntiDodgeBonus=10}},

	-- ══════════════════════════════════════════════
	-- D5 — String Kingdom Colosseum
	-- ══════════════════════════════════════════════
	{Name="Colosseum Dust", Slot="Accessory", Rarity="Common", BonusText="+10% DMG, +18% HP", Source="Dungeon", Bonuses={DMGMult=0.10, HPMult=0.18}},
	{Name="Arena Sand Boots", Slot="Boots", Rarity="Common", BonusText="+12% DMG, +14% HP", Source="Dungeon", Bonuses={DMGMult=0.12, HPMult=0.14}},
	{Name="Gladiator's Wraps", Slot="Boots", Rarity="Uncommon", BonusText="+14% DMG, +28% HP", Source="Dungeon", Bonuses={DMGMult=0.14, HPMult=0.28}},
	{Name="Arena Champion's Blade", Slot="Accessory", Rarity="Uncommon", BonusText="+30% DMG, +10% HP", Source="Dungeon", Bonuses={DMGMult=0.30, HPMult=0.10}},
	{Name="Stone Gladiator Helm", Slot="Hat", Rarity="Uncommon", BonusText="+18% DMG, +22% HP", Source="Dungeon", Bonuses={DMGMult=0.18, HPMult=0.22}},
	{Name="Arena Champion's Edge", Slot="Accessory", Rarity="Rare", BonusText="+32% DMG, +18% HP, +6% Crit", Source="Dungeon", Bonuses={DMGMult=0.32, HPMult=0.18, CritBonus=6}},
	{Name="Stone Colossus Plate", Slot="Armor", Rarity="Rare", BonusText="+22% DMG, +34% HP", Source="Dungeon", Bonuses={DMGMult=0.22, HPMult=0.34}},
	{Name="Colosseum Sand Treads", Slot="Boots", Rarity="Rare", BonusText="+24% DMG, +20% HP, +8 Speed", Source="Dungeon", Bonuses={DMGMult=0.24, HPMult=0.20, SpeedBonus=8}},
	{Name="Gladiator's Crown", Slot="Hat", Rarity="Epic", BonusText="+34% DMG, +22% HP, +12% Crit", Source="Dungeon", Bonuses={DMGMult=0.34, HPMult=0.22, CritBonus=12}},
	{Name="Colosseum Victor's Belt", Slot="Accessory", Rarity="Epic", BonusText="+30% DMG, +26% HP, +10 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.30, HPMult=0.26, AntiDodgeBonus=10}},
	{Name="Colosseum Trophy", Slot="Accessory", Rarity="Legendary", BonusText="+42% DMG, +30% HP, +16 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.42, HPMult=0.30, AntiDodgeBonus=16}},
	{Name="Champion Victor Boots", Slot="Boots", Rarity="Legendary", BonusText="+36% DMG, +28% HP, +8 Speed, +6% Crit", Source="Dungeon", Bonuses={DMGMult=0.36, HPMult=0.28, SpeedBonus=8, CritBonus=6}},
	{Name="String Warlord's Thread", Slot="Armor", Rarity="Mythical", BonusText="+58% DMG, +48% HP, +16% Crit", Source="Dungeon", Bonuses={DMGMult=0.58, HPMult=0.48, CritBonus=16}},
	{Name="Colosseum Emperor Crown", Slot="Hat", Rarity="Mythical", BonusText="+50% DMG, +42% HP, +14% Crit, +12 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.50, HPMult=0.42, CritBonus=14, AntiDodgeBonus=12}},

	-- ══════════════════════════════════════════════
	-- D6 — Samurai Country Raid
	-- ══════════════════════════════════════════════
	{Name="Beast Pirate Scrap", Slot="Accessory", Rarity="Common", BonusText="+14% DMG, +22% HP", Source="Dungeon", Bonuses={DMGMult=0.14, HPMult=0.22}},
	{Name="Oni Fragment", Slot="Hat", Rarity="Common", BonusText="+16% DMG, +16% HP", Source="Dungeon", Bonuses={DMGMult=0.16, HPMult=0.16}},
	{Name="Oni Mask Fragment", Slot="Hat", Rarity="Uncommon", BonusText="+32% DMG, +16% HP", Source="Dungeon", Bonuses={DMGMult=0.32, HPMult=0.16}},
	{Name="Samurai Sandals", Slot="Boots", Rarity="Uncommon", BonusText="+18% DMG, +28% HP", Source="Dungeon", Bonuses={DMGMult=0.18, HPMult=0.28}},
	{Name="Dragon Fang", Slot="Accessory", Rarity="Uncommon", BonusText="+28% DMG, +14% HP, +4% Crit", Source="Dungeon", Bonuses={DMGMult=0.28, HPMult=0.14, CritBonus=4}},
	{Name="Samurai Forged Blade", Slot="Accessory", Rarity="Rare", BonusText="+38% DMG, +22% HP, +8% Crit", Source="Dungeon", Bonuses={DMGMult=0.38, HPMult=0.22, CritBonus=8}},
	{Name="Dragon Scale Boots", Slot="Boots", Rarity="Rare", BonusText="+20% DMG, +36% HP, +8 Speed", Source="Dungeon", Bonuses={DMGMult=0.20, HPMult=0.36, SpeedBonus=8}},
	{Name="Samurai Plate", Slot="Armor", Rarity="Rare", BonusText="+30% DMG, +32% HP, +6 Defense", Source="Dungeon", Bonuses={DMGMult=0.30, HPMult=0.32, DefenseBonus=6}},
	{Name="Drought General's Fang", Slot="Accessory", Rarity="Epic", BonusText="+40% DMG, +24% HP, +14% Crit", Source="Dungeon", Bonuses={DMGMult=0.40, HPMult=0.24, CritBonus=14}},
	{Name="Wildfire Plate", Slot="Armor", Rarity="Epic", BonusText="+38% DMG, +34% HP, +12 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.38, HPMult=0.34, AntiDodgeBonus=12}},
	{Name="Dragon Crown", Slot="Hat", Rarity="Legendary", BonusText="+44% DMG, +36% HP, +16% Crit", Source="Dungeon", Bonuses={DMGMult=0.44, HPMult=0.36, CritBonus=16}},
	{Name="Flame Shogun Armor", Slot="Armor", Rarity="Mythical", BonusText="+58% DMG, +50% HP, +18% Crit, +14 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.58, HPMult=0.50, CritBonus=18, AntiDodgeBonus=14}},

	-- ══════════════════════════════════════════════
	-- D7 — Giant Kingdom
	-- ══════════════════════════════════════════════
	{Name="Giant's Bone Chip", Slot="Accessory", Rarity="Common", BonusText="+18% DMG, +28% HP", Source="Dungeon", Bonuses={DMGMult=0.18, HPMult=0.28}},
	{Name="Elbaf Stone Shard", Slot="Hat", Rarity="Common", BonusText="+20% DMG, +24% HP", Source="Dungeon", Bonuses={DMGMult=0.20, HPMult=0.24}},
	{Name="Elbaf Iron Boots", Slot="Boots", Rarity="Uncommon", BonusText="+22% DMG, +38% HP", Source="Dungeon", Bonuses={DMGMult=0.22, HPMult=0.38}},
	{Name="Giant Scout Helm", Slot="Hat", Rarity="Uncommon", BonusText="+30% DMG, +22% HP, +4% Crit", Source="Dungeon", Bonuses={DMGMult=0.30, HPMult=0.22, CritBonus=4}},
	{Name="Ancient Warrior's Edge", Slot="Accessory", Rarity="Uncommon", BonusText="+34% DMG, +18% HP", Source="Dungeon", Bonuses={DMGMult=0.34, HPMult=0.18}},
	{Name="Ancient Warrior's Blade", Slot="Accessory", Rarity="Rare", BonusText="+44% DMG, +28% HP, +10% Crit", Source="Dungeon", Bonuses={DMGMult=0.44, HPMult=0.28, CritBonus=10}},
	{Name="Elbaf Shield Fragment", Slot="Accessory", Rarity="Rare", BonusText="+24% DMG, +40% HP, +10 Defense", Source="Dungeon", Bonuses={DMGMult=0.24, HPMult=0.40, DefenseBonus=10}},
	{Name="Giant's March Boots", Slot="Boots", Rarity="Rare", BonusText="+32% DMG, +30% HP, +10 Speed", Source="Dungeon", Bonuses={DMGMult=0.32, HPMult=0.30, SpeedBonus=10}},
	{Name="Giant Chief's Plate", Slot="Armor", Rarity="Epic", BonusText="+38% DMG, +50% HP, +10 Defense", Source="Dungeon", Bonuses={DMGMult=0.38, HPMult=0.50, DefenseBonus=10}},
	{Name="Elbaf War Crown", Slot="Hat", Rarity="Epic", BonusText="+46% DMG, +32% HP, +16% Crit", Source="Dungeon", Bonuses={DMGMult=0.46, HPMult=0.32, CritBonus=16}},
	{Name="Giant Warrior's Belt", Slot="Accessory", Rarity="Epic", BonusText="+42% DMG, +36% HP, +14 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.42, HPMult=0.36, AntiDodgeBonus=14}},
	{Name="Elbaf Honor Boots", Slot="Boots", Rarity="Epic", BonusText="+36% DMG, +40% HP, +10 Speed", Source="Dungeon", Bonuses={DMGMult=0.36, HPMult=0.40, SpeedBonus=10}},
	{Name="Red Emperor's Banner", Slot="Armor", Rarity="Legendary", BonusText="+58% DMG, +50% HP, +18 Anti-Dodge", Source="Dungeon", Bonuses={DMGMult=0.58, HPMult=0.50, AntiDodgeBonus=18}},
	{Name="Giant King Crown", Slot="Hat", Rarity="Legendary", BonusText="+52% DMG, +44% HP, +20% Crit", Source="Dungeon", Bonuses={DMGMult=0.52, HPMult=0.44, CritBonus=20}},

	-- ── FISHING DROPS (no skills) ─────────────────────────────
	{Name="Sailor's Hat",        Slot="Hat",       Rarity="Common",   BonusText="+6% HP",                Source="Fishing",     Bonuses={HPMult=0.06}},
	{Name="Diver's Boots",       Slot="Boots",     Rarity="Uncommon", BonusText="+8% HP, +4% DMG",       Source="Fishing",     Bonuses={HPMult=0.08, DMGMult=0.04}},
	{Name="Fisherman's Coat",    Slot="Armor",     Rarity="Rare",     BonusText="+12% HP, +8% DMG",      Source="Fishing",     Bonuses={HPMult=0.12, DMGMult=0.08}},
	-- Fishing Drops (higher tier — rare from Treasure Chest)
	{Name="Captain's Compass",     Slot="Accessory", Rarity="Epic",      Source="Fishing",
	 Bonuses={DMGMult=0.16, CritBonus=8},
	 EffectText="+16% DMG, +8% Crit."},
	{Name="Deep Sea Rod",          Slot="Accessory", Rarity="Rare",      Source="Fishing",
	 Bonuses={DMGMult=0.14, SpeedBonus=6},
	 EffectText="+14% DMG, +6 Speed."},
	{Name="Sea King Scale Armor",  Slot="Armor",     Rarity="Legendary", Source="Fishing",
	 Bonuses={HPMult=0.28, DMGMult=0.18},
	 EffectText="+28% HP, +18% DMG."},
	{Name="Angler's Trophy",       Slot="Accessory", Rarity="Legendary", Source="Fishing",
	 Bonuses={DMGMult=0.24, HPMult=0.12, CritBonus=4},
	 EffectText="+24% DMG, +12% HP, +4% Crit."},
}

return Pools