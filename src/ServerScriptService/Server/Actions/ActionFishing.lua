-- ActionFishing.lua
-- Handles: GoFishing, ToggleAutoFish
--
-- PERF NOTE (OPT-5): Auto-fish in ServerMain.lua Heartbeat fires
-- RE_StateUpdate:FireClient with the FULL state on every catch (every 2-5s
-- per player). This should be throttled server-side: send only RE_Toast for
-- immediate feedback, batch fish results, and include them in the next
-- TrainingSync response instead of a full state push each time.

local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local ActionFishing = {}

-- ── GO FISHING ────────────────────────────────────────────
function ActionFishing.GoFishing(state, action, player, services)
	local BuildCalculator = services.BuildCalculator
	local RE_Toast = services.RE_Toast

	local cooldown = state.Fishing._Cooldown or 5
	local now = Clock.now()
	local lastCast = state.Fishing.LastCastTime or 0
	if now - lastCast < cooldown then
		local wait = cooldown - (now - lastCast)
		RE_Toast:FireClient(player, {Text = "Wait " .. wait .. "s before casting again.", Color = "MUTED"}); return
	end
	state.Fishing.LastCastTime = now
	local caught = BuildCalculator.rollFishCatch(state, 3, 3)
	local equipDrop = BuildCalculator.grantFishCatch(state, caught)
	if equipDrop then RE_Toast:FireClient(player, {Text = "Rare catch! " .. equipDrop, Color = "LEGENDARY"}) end
end

-- ── TOGGLE AUTO FISH ────────────────────────────────────
function ActionFishing.ToggleAutoFish(state, action, player, services)
	if not (state.Gamepasses and state.Gamepasses.AutoFish) then return end
	state.Fishing = state.Fishing or {}
	state.Fishing.AutoFishEnabled = (action.Enabled == true)
end

return ActionFishing