-- EventService.lua
-- Owns active-events state, event-activity checks, event multipliers,
-- and Battle Pass XP granting.

local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local EventService = {}

-- Events System
local ActiveEvents = {}

function EventService.isEventActive(eventId, PrototypeData)
	local ev = PrototypeData.Events and PrototypeData.Events[eventId]
	if not ev then return false end
	local now = Clock.now()
	return now >= ev.StartTime and now <= ev.EndTime
end

function EventService.getEventMultiplier(eventId, stat, PrototypeData)
	if not EventService.isEventActive(eventId, PrototypeData) then return 1 end
	local ev = PrototypeData.Events[eventId]
	return ev.Multipliers and ev.Multipliers[stat] or 1
end

-- Battle Pass XP helper: grants XP, auto-tiers up, toasts on tier-up
function EventService.grantBPXP(state, amount, player, PrototypeData, RE_Toast)
	if not amount or amount <= 0 then return end
	local bp = PrototypeData.BattlePass
	if not bp then return end
	-- Premium Battle Pass holders earn +25% BP XP
	if state.BattlePassPremium then
		amount = math.floor(amount * 1.25)
	end
	local maxTier = bp.MaxTier or 30
	local xpPerTier = bp.XPPerTier or 1000
	state.BattlePassXP = (state.BattlePassXP or 0) + amount
	state.BattlePassTier = state.BattlePassTier or 0
	-- Tier up while enough XP and below max
	while state.BattlePassXP >= xpPerTier and state.BattlePassTier < maxTier do
		state.BattlePassXP -= xpPerTier
		state.BattlePassTier += 1
		if player and RE_Toast then
			RE_Toast:FireClient(player, {Text = "Battle Pass Tier " .. state.BattlePassTier .. "!", Color = "GOLD"})
		end
	end
	-- Cap XP if at max tier
	if state.BattlePassTier >= maxTier then
		state.BattlePassXP = 0
	end
end

return EventService