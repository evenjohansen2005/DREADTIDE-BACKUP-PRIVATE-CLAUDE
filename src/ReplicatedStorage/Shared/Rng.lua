-- Rng.lua
-- The one random source for economy and combat code (drops, rerolls, crew missions, dungeon rolls, combat hit/crit/dodge).
-- Live game: unseeded, same distribution as math.random. A progression simulator can replay a run exactly with Rng.seed in Studio.
-- Not routed through here on purpose: Progression.getDailyTasks (Random.new(dayNumber * 31337) is deterministic by design)
-- and client-only visual randomness (animations, particles, SFX).

local RunService = game:GetService("RunService")

local Rng = {}

-- os.clock() alone is CPU time since the process started and can repeat across servers; os.time() keeps the seeds apart.
local function freshGenerator()
	return Random.new(os.clock() * 1000000 + os.time())
end

local generator = freshGenerator()

-- Private test hook: RunService:IsStudio() cannot be stubbed from a test, so tests replace this and put it back.
Rng._isStudio = function() return RunService:IsStudio() end

-- Replaces math.random(): a float in [0, 1).
function Rng.next()
	return generator:NextNumber()
end

-- Replaces math.random(a, b): an integer in [a, b], both ends included. math.random(n) becomes Rng.int(1, n).
-- Like math.random, an empty interval is an error (Random:NextInteger would silently return a value).
function Rng.int(a, b)
	if a > b then error("Rng.int: interval is empty", 2) end
	return generator:NextInteger(a, b)
end

-- Studio only: a live server never gets a seeded (repeatable) generator.
function Rng.seed(n)
	if not Rng._isStudio() then error("Rng.seed is only available in Studio", 2) end
	if type(n) ~= "number" then error("Rng.seed expects a number", 2) end
	generator = Random.new(n)
end

-- Back to an unseeded generator.
function Rng.reset()
	generator = freshGenerator()
end

return Rng
