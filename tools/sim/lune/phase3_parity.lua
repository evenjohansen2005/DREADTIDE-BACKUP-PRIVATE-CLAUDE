-- P3.8 parity spot-check: five lines of fights, features and one measurement that Lune and Studio must print identically.
-- Plain Luau, no yielding, relative requires only (Studio's bundler inlines them). `@lune/fs` is required only in check mode.
-- Lune:    lune run tools/sim/lune/run.luau tools/sim/lune/phase3_parity.lua          (prints the 5 lines)
--          lune run tools/sim/lune/run.luau tools/sim/lune/phase3_parity.lua check    (compares with tools/tests/golden/phase3_parity.txt)
-- Studio:  bash tools/run.sh execute_luau sim/lune/phase3_parity.lua Server   (playtest; save the output to tools/sim/out/phase3-parity-studio.txt)
local Fight = require("../fight")
local FightModel = require("../fightmodel")
local ItemPower = require("../itempower")
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))

local lines = {}

local function copySpec(spec)
	local c = table.clone(spec)
	c.build = table.clone(spec.build)
	return c
end

-- 1. the phase-1 anchor (tools/sim/combat.lua's default config): one Rng.seed(1), 1,000 fresh-state fights
Rng.seed(1)
local wins, roundsSum, minR, maxR, hpSum = 0, 0, math.huge, 0, 0
for _ = 1, 1000 do
	local r = Fight.run(Fight.prepare(Fight.newState({skills = {"Jab", "Brace"}}), 1), {maxRounds = 300})
	if r.won then
		wins += 1
		hpSum += r.hpLeftFrac
	end
	roundsSum += r.rounds
	minR, maxR = math.min(minR, r.rounds), math.max(maxR, r.rounds)
end
table.insert(lines, string.format("anchor: win %.1f%% | rounds avg %.1f (min %d, max %d) | HP left on win %.0f%%",
	wins / 10, roundsSum / 1000, minR, maxR, wins > 0 and hpSum / wins * 100 or 0))

-- 2. three cells, seeds 6,000,000 + j, undithered
local seeds = {}
for j = 1, 200 do seeds[j] = 6000000 + j end
local function cell(id, spec, g, mode)
	local x = FightModel.features(Fight.prepare(Fight.newState(spec), g)).x
	local opts = {}
	local scale = 1
	if mode == "scale" then scale = math.exp(x / 2) opts.enemyScale = scale
	elseif mode == "damage" then opts.damageMult = math.exp(-x) end
	local r = Fight.batch(spec, g, seeds, opts)
	local nWin, nLoss = r.wins, r.n - r.wins
	table.insert(lines, string.format("cell %s: x=%.6f scale=%.6f wins=%d/200 roundsWin=%d roundsLoss=%d capped=%d",
		id, x, scale, nWin, r.roundsWinSum, r.roundsLossSum, r.capped))
end
local flame = copySpec(ItemPower.CONTEXTS.mid)
flame.build.Fruit = "Flame Fruit"
cell("a", flame, 18, "scale")
cell("b", ItemPower.CONTEXTS.late, 73, "damage")
cell("c", FightModel.rungSpec(20, FightModel.sampleBuilds(99, 1)[1]), 42, nil)

-- 3. one measurement
local flameEntry = ItemPower.measureCell(flame, ItemPower.CONTEXTS.mid, 18, {n = 60, n1 = 40, dither = 0.10})
table.insert(lines, string.format("measure: m=%.6f lnLo=%.6f lnHi=%.6f steps=%d converged=%s",
	flameEntry.m, flameEntry.lnLo, flameEntry.lnHi, flameEntry.steps, tostring(flameEntry.converged)))
Rng.reset()

local out = table.concat(lines, "\n")
if (...) ~= "check" then return out end

local fs = require("@lune/fs") -- Lune only
local golden = string.gsub(fs.readFile("tools/tests/golden/phase3_parity.txt"), "%s+$", "")
local gl, res, failed = string.split(string.gsub(golden, "\r", ""), "\n"), {}, {}
for i = 1, math.max(#gl, #lines) do
	if gl[i] == lines[i] then table.insert(res, "PASS line" .. i)
	else
		table.insert(res, "FAIL line" .. i .. ": " .. tostring(lines[i]))
		table.insert(failed, "line" .. i)
	end
end
table.sort(failed)
table.insert(res, if #failed == 0 then "ALL PASSED" else #failed .. " FAILED: " .. table.concat(failed, ", "))
return table.concat(res, "\n")
