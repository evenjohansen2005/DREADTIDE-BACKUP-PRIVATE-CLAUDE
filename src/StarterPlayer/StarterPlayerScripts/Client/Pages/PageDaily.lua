-- PageDaily.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Daily page: rebuilds when the streak, challenges or playtime change; drawing lives in DailyView (timers via LiveUpdaters).

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local DailyView = require(script.Parent.Parent:WaitForChild("DailyView"))

local clearChildren = Utils.clearChildren

local _lastDailySig = ""
local PageDaily = {}

function PageDaily.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.Daily

	-- ── Signature ──────────────────────────────────────────
	local daily = State.Daily or {}
	local claimedTierCount = 0
	for _ in pairs(daily.ClaimedTiers or {}) do claimedTierCount += 1 end
	local taskProgSum = 0
	for _, v in pairs(daily.TaskProgress or {}) do taskProgSum += (type(v) == "number" and v or 0) end
	local taskClmCount = 0
	for _ in pairs(daily.TaskClaimed or {}) do taskClmCount += 1 end
	-- playtime in minutes (that's what the page shows); cooldown end, day rollover and premium (XP amounts) also redraw
	local newSig = (daily.StreakDay or 0) .. "|" .. (daily.StreakClaimedTime or 0) .. "|" .. math.floor((daily.PlaytimeSeconds or 0) / 60)
		.. "|" .. claimedTierCount .. "|" .. taskProgSum .. "|" .. taskClmCount
		.. "|" .. tostring(DailyView.canClaimStreak(State)) .. "|" .. math.floor(os.time() / 86400) .. "|" .. tostring(State.BattlePassPremium == true)
	if newSig == _lastDailySig and page and #page:GetChildren() > 0 then return false end
	_lastDailySig = newSig

	clearChildren(page)
	-- redesigned page (board Daily.dc.html)
	return DailyView.build(ctx, page, {resetSig = function() _lastDailySig = "" end})
end

return PageDaily
