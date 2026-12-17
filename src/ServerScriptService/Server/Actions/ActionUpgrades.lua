-- ActionUpgrades.lua
-- Handles: BuyUpgrade

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local ActionUpgrades = {}

-- ── BUY UPGRADE ───────────────────────────────────────────
function ActionUpgrades.BuyUpgrade(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	if type(action.UpgradeName) ~= "string" then return end
	-- The client's Category is ignored: the server files every upgrade under its tier key
	local upgName = action.UpgradeName
	-- Search flat PrototypeData.Upgrades array
	local upg = nil
	for _, u in ipairs(PrototypeData.Upgrades or {}) do if u.Name == upgName then upg = u; break end end
	if not upg then return end
	-- Tier unlock check (Tier 2 = 6 arcs cleared, Tier 3 = 15 arcs cleared)
	local tierReq = upg.UnlockTier or 1
	if tierReq >= 2 then
		local arcsCleared = 0
		if state.Story and state.Story.Progress then
			for _, prog in pairs(state.Story.Progress) do
				if prog.BossCleared then arcsCleared += 1 end
			end
		end
		if tierReq == 2 and arcsCleared < 6 then
			RE_Toast:FireClient(player, {Text = upgName .. " requires 6 arcs cleared (Tier 2)!", Color = "RED"}); return
		end
		if tierReq == 3 and arcsCleared < 15 then
			RE_Toast:FireClient(player, {Text = upgName .. " requires 15 arcs cleared (Tier 3)!", Color = "RED"}); return
		end
	end
	local currentLevel = BuildCalculator.getUpgradeLevel(state, upgName)
	if currentLevel >= upg.MaxLevel then
		RE_Toast:FireClient(player, {Text = upgName .. " is maxed!", Color = "MUTED"}); return
	end

	-- Multi-buy: determine how many levels to purchase
	local rawCount = action.Count
	local isMax = rawCount == "max"
	local wantCount = isMax and (upg.MaxLevel - currentLevel) or math.clamp(tonumber(rawCount) or 1, 1, 999)
	wantCount = math.min(wantCount, upg.MaxLevel - currentLevel)

	local bought = 0
	local lvl = currentLevel
	for _ = 1, wantCount do
		local cost = math.floor(upg.BaseCost * (upg.GrowthRate ^ lvl))
		if state.Stats.Beli < cost then break end
		Rewards.spend(state, "Beli", cost, "upgrade")
		lvl += 1
		bought += 1
	end

	if bought == 0 then
		local needCost = math.floor(upg.BaseCost * (upg.GrowthRate ^ currentLevel))
		RE_Toast:FireClient(player, {Text = "Need " .. needCost .. " Beli!", Color = "RED"}); return
	end

	BuildCalculator.setUpgradeLevel(state, upg, lvl)
	BuildCalculator.applyBuildBonuses(state, PrototypeData)
	-- Tutorial flag: mark first upgrade bought
	state.Flags = state.Flags or {}
	if not state.Flags.FirstUpgradeDone then
		state.Flags.FirstUpgradeDone = true
	end
	local suffix = bought > 1 and (" (+" .. bought .. ")") or ""
	RE_Toast:FireClient(player, {Text = upgName .. " → Lv." .. lvl .. suffix, Color = "GREEN"})
end

return ActionUpgrades