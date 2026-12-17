-- ActionEvents.lua
-- Handles: ClaimEventReward

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local LiveContent = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("LiveContent"))
local Clock = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Clock"))

local ActionEvents = {}

function ActionEvents.ClaimEventReward(state, action, player, services)
	local RE_Toast = services.RE_Toast

	local eventId = action.EventId
	if type(eventId) ~= "string" then return end

	-- Find event definition
	local eventDef = LiveContent.Events[eventId]
	if not eventDef then
		RE_Toast:FireClient(player, {Text = "Unknown event.", Color = "RED"}); return
	end

	-- Check if event is active
	local now = Clock.now()
	if now < eventDef.StartTime or now > eventDef.EndTime then
		RE_Toast:FireClient(player, {Text = "Event not active!", Color = "RED"}); return
	end

	-- Check if already claimed
	state.ClaimedEvents = state.ClaimedEvents or {}
	if state.ClaimedEvents[eventId] then
		RE_Toast:FireClient(player, {Text = "Already claimed!", Color = "RED"}); return
	end

	-- Grant rewards
	local reward = eventDef.Reward
	if reward then
		if reward.Beli then
			Rewards.grant(state, "Beli", reward.Beli, "event")
		end
		state.Rerolls = state.Rerolls or {}
		if reward.BloodlineRerolls then
			Rewards.grant(state, "Rerolls.Bloodline", reward.BloodlineRerolls, "event")
		end
		if reward.StyleRerolls then
			Rewards.grant(state, "Rerolls.Style", reward.StyleRerolls, "event")
		end
		if reward.FruitRerolls then
			Rewards.grant(state, "Rerolls.Fruit", reward.FruitRerolls, "event")
		end
		if reward.WeaponRerolls then
			Rewards.grant(state, "Rerolls.Weapon", reward.WeaponRerolls, "event")
		end
	end

	state.ClaimedEvents[eventId] = true
	RE_Toast:FireClient(player, {Text = "Event reward claimed: " .. eventDef.Name .. "!", Color = eventDef.Color or "GOLD"})
end

return ActionEvents