-- PageUpgrades.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Upgrades page: rebuilds when Beli, levels, tier or the buy switch change; drawing lives in UpgradesView.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local UpgradesView = require(script.Parent.Parent:WaitForChild("UpgradesView"))

local clearChildren = Utils.clearChildren

local _lastUpgradesSig = ""

local PageUpgrades = {}

function PageUpgrades.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.Upgrades

	-- ── Signature check ─────────────────────────────────────────
	local _upgLevelSum = 0
	for _, catData in pairs(State.Upgrades or {}) do
		if type(catData) == "table" then
			for _, lvl in pairs(catData) do
				if type(lvl) == "number" then _upgLevelSum += lvl end
			end
		end
	end
	local arcsCleared = 0
	for _, prog in pairs((State.Story and State.Story.Progress) or {}) do
		if prog.BossCleared then arcsCleared += 1 end
	end
	local newUpgradesSig = tostring(math.floor((State.Stats and State.Stats.Beli or 0) / 10000))
		.. "|" .. tostring(_upgLevelSum)
		.. "|" .. tostring(arcsCleared)
		.. "|" .. tostring(ctx.getUpgradeTier())
		.. "|" .. UpgradesView.buyMode()
	if newUpgradesSig == _lastUpgradesSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastUpgradesSig = newUpgradesSig

	clearChildren(page)
	-- redesigned page (board Upgrades.dc.html)
	return UpgradesView.build(ctx, page)
end

return PageUpgrades
