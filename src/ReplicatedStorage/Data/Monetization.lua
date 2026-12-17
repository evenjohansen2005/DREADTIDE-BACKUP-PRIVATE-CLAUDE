-- Monetization.lua (ModuleScript — ReplicatedStorage/Data)
-- Gamepasses, GamepassIds, Products, ProductIds, PromoCodes, CurrentSeason.
-- Extracted from PrototypeData.lua (Phase 2 architecture split).

local Monetization = {}

Monetization.Gamepasses = {
	{Name="Auto Fish",            Desc="Automatically fishes while online."},
	{Name="+1 Crew Slot",         Desc="Unlock the 4th crew slot."},
	{Name="2x Beli",              Desc="Doubles all income sources."},
	{Name="Fast Bloodline Timer", Desc="Bloodline timer starts at 15min instead of 30min."},
	{Name="Extra Stash Slot",     Desc="Unlock a second safe stash slot."},
	{Name="VIP",                  Desc="8h offline earnings cap (2x free), +10% XP, priority support."},
	{Name="VIP+",                 Desc="12h offline earnings cap (3x free), +20% XP, all VIP perks."},
}

Monetization.GamepassIds = {
	["Auto Fish"]            = 1760873144,
	["+1 Crew Slot"]         = 1760615159,
	["2x Beli"]              = 1760087245,
	["Fast Bloodline Timer"] = 1759943207,
	["Extra Stash Slot"]     = 1761215325,
	["VIP"]                  = 1766586543,
	["VIP+"]                 = 1764964463,
	["BattlePassPremium"]    = 1767521326,
}

Monetization.ProductIds = {
	["Small Beli Pack"]      = 3559400783,
	["Bloodline Reroll x1"]  = 3559401562,
	["Style Reroll x1"]      = 3559401972,
	["Weapon Reroll x1"]     = 3559402560,
	["Fruit Reroll x1"]      = 3559403004,
	["Small Donation"]       = 3559407497,
	["Medium Donation"]      = 3559408435,
	["Starter Bundle"]       = 3559410001,
	["Captain's Bundle"]    = 3559410838,
	["Open Waters Bundle"]    = 3559411830,
	["SkipTier"]              = 3562717075,
}

Monetization.PromoCodes = {
	{Code="RELEASE",  Reward={Type="AllRerolls", Amount=2}, MaxUses=10000},
	{Code="BLADGUYS", Reward={Type="AllRerolls", Amount=2}, MaxUses=10000},
	{Code="TESTING",  Reward={Type="AllRerolls", Amount=15}, MaxUses=10000},
	{Code="GAMBLE",   Reward={Type="AllRerolls", Amount=15}, MaxUses=10000},
	{Code="FERNA",    Reward={Type="AllRerolls", Amount=50}, MaxUses=10000},
}

-- ── LEADERBOARD SEASONS ─────────────────────────────────────────────────────
-- Season structure: each major arc update resets the leaderboard.
-- SEASON_NUMBER must match the suffix used in GameServer's OrderedDataStore names.
-- Update Number + Name when launching a new arc update; bump the DataStore suffix too.
Monetization.CurrentSeason = {
	Number = 1,
	Name   = "Rookie Season",
	Theme  = "Arcs 1–5: Romance Dawn → Loguetown",
	Start  = "2026-03-21",
}

Monetization.Products = {
	{Name="Small Beli Pack",     Desc="50M Beli injection.",      DisplayName="Beli Pack (50M)"},
	{Name="Bloodline Reroll x1", Desc="Five bloodline rerolls.",  DisplayName="Bloodline Reroll x5"},
	{Name="Style Reroll x1",     Desc="Five style rerolls.",      DisplayName="Style Reroll x5"},
	{Name="Weapon Reroll x1",    Desc="Five weapon rerolls.",     DisplayName="Weapon Reroll x5"},
	{Name="Fruit Reroll x1",     Desc="Five devil fruit rerolls.",DisplayName="Fruit Reroll x5"},
	{Name="Skip Tier",           Desc="Skip one Battle Pass tier."},
}

return Monetization