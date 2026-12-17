-- Clock.lua
-- The one time source for economy code (timers, cooldowns, offline earnings, daily rollovers, event windows).
-- Live game: real time, exactly os.time(). A progression simulator can fast-forward time with Clock.set in Studio.
-- Not routed through here on purpose: ActionRouter (rate limit), AnalyticsService, LeaderboardService.

local RunService = game:GetService("RunService")

local Clock = {}

local override = nil -- () -> number while virtual, nil for real time

-- Private test hook: RunService:IsStudio() cannot be stubbed from a test, so tests replace this and put it back.
Clock._isStudio = function() return RunService:IsStudio() end

-- Whole seconds, same meaning as os.time().
function Clock.now()
	if override then return math.floor(override()) end
	return os.time()
end

-- Studio only: a live server never gets a virtual clock.
function Clock.set(fn)
	if not Clock._isStudio() then error("Clock.set is only available in Studio", 2) end
	if type(fn) ~= "function" then error("Clock.set expects a function returning seconds", 2) end
	override = fn
end

function Clock.reset()
	override = nil
end

function Clock.isVirtual()
	return override ~= nil
end

return Clock
