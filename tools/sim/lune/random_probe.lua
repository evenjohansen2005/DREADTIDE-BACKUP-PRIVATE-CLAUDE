-- Random parity probe: prints Random.new(seed) sequences so Roblox's Random and the Lune shim (tools/sim/lune/rbx.luau)
-- can be diffed line by line. Pure Luau, no Instances; the output is the returned string.
-- Studio (any datamodel):  bash tools/run.sh execute_luau sim/lune/random_probe.lua Edit
-- Lune:                    lune run tools/sim/lune/run.luau tools/sim/lune/random_probe.lua
-- Studio's output is pinned in random_probe_studio.txt (2026-10-25); parity.luau diffs the Lune output against it.
-- A seed the shim refuses as unverified prints "seed X: refused: ..." in Lune (Studio never refuses one).
local SEEDS = {12345, 42, 0, 1, -1, 7, 20819 * 31337, 20820 * 31337, 2 ^ 31, 2 ^ 32 + 5, 2 ^ 53, 1.5, -2.75, 123456.789}
local out = {}
local function f(x) return string.format("%.17g", x) end
for _, seed in ipairs(SEEDS) do
	local ok, text = pcall(function()
		local r = Random.new(seed)
		local line = {"seed " .. f(seed) .. ":"}
		for _ = 1, 4 do table.insert(line, "n" .. f(r:NextNumber())) end
		for _ = 1, 4 do table.insert(line, "i" .. f(r:NextInteger(1, 1000))) end
		table.insert(line, "n" .. f(r:NextNumber()))
		for _ = 1, 3 do table.insert(line, "i" .. f(r:NextInteger(-5, 5))) end
		table.insert(line, "i" .. f(r:NextInteger(1, 3)))
		table.insert(line, "i" .. f(r:NextInteger(0, 2 ^ 31)))
		table.insert(line, "n" .. f(r:NextNumber()))
		return table.concat(line, " ")
	end)
	table.insert(out, ok and text or ("seed " .. f(seed) .. ": refused: " .. tostring(text)))
end
return table.concat(out, "\n")
