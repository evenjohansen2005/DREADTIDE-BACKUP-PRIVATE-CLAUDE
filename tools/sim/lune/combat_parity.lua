-- Lune vs Studio check for the fight simulator: runs tools/sim/combat.lua (its CONFIG as committed) with Rng seeded,
-- so Studio and Lune must print the identical result line (win %, rounds, HP left) for the same seed.
-- Lune:    lune run tools/sim/lune/run.luau tools/sim/lune/combat_parity.lua
-- Studio:  bash tools/run.sh execute_luau sim/lune/combat_parity.lua Server   (playtest: fresh modules; Edit serves
--          modules cached since Studio started)
local SEED = 1
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))
Rng.seed(SEED)
local ok, result = pcall(function() return require("../combat") end)
Rng.reset()
if not ok then error(result, 0) end
return "seed " .. SEED .. "\n" .. result
