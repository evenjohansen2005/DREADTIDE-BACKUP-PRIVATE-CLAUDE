-- Profile "spender" (phase 4, P4.6; spec §2 "any behaviour plus Robux"): the regular plus a Robux package defined by contents
-- (prices live on Roblox). Each entry is {kind, name} for P:purchase, granted through the real MarketplaceHandler callbacks.
--   once:  at the first decision after the tutorial (the first product triggers the first-purchase bonus)
--   daily: at the first decision of every day, day 1 included
return {
	typeName = "regular", horizonDays = 42, dungeonRunsPerSession = 1, rebirthStuckMin = 30, rolls = true, gemPolicy = "value",
	purchases = {
		once = {{"product", "Captain's Bundle"}, {"gamepass", "Auto Fish"}, {"gamepass", "VIP"}, {"gamepass", "BattlePassPremium"}},
		daily = {{"product", "Bloodline Reroll x1"}, {"product", "Fruit Reroll x1"}, {"product", "Style Reroll x1"},
			{"product", "Weapon Reroll x1"}},
	},
}
