-- PageBattlePass.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Battle Pass page: rebuilds when tier, XP, claims or premium change; drawing lives in BattlePassView.
-- Claims are read from BattlePassClaimed (bit 1 free, bit 2 premium, legacy timestamps = both), same as ActionMisc.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local BattlePassView = require(script.Parent.Parent:WaitForChild("BattlePassView"))

local clearChildren = Utils.clearChildren

local _lastBPSig = ""
local PageBattlePass = {}

function PageBattlePass.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.BattlePass

	-- Signature check
	local claimSum = 0
	for _, v in pairs(State.BattlePassClaimed or {}) do
		claimSum = claimSum + (type(v) == "number" and v or 1)
	end
	local newSig = math.max(State.BattlePassTier or 0, 0) .. "|" .. math.max(State.BattlePassXP or 0, 0) .. "|" .. claimSum
		.. "|" .. tostring(State.BattlePassPremium == true)
	if newSig == _lastBPSig and page and #page:GetChildren() > 0 then return false end
	_lastBPSig = newSig

	clearChildren(page)
	-- redesigned page (board BattlePass.dc.html)
	return BattlePassView.build(ctx, page, {resetSig = function() _lastBPSig = "" end})
end

return PageBattlePass
