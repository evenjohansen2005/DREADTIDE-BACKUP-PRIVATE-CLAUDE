-- Self-check: Rng, the single random source for economy and combat code (src/ReplicatedStorage/Shared/Rng.lua).
-- Run: bash tools/run.sh execute_luau tests/rng.lua Edit      (also fine in Server)
-- The module is loaded from its Source when loadstring works (Edit): Edit mode caches required modules, so require
-- could serve a stale copy. loadstring is unavailable in Server mode (a playtest, which starts from fresh files), so
-- require it there. A compile error in the Source is a FAIL, never a silent fallback to the cached module.
-- Every seed/stub below is set and reset without yielding, so the running game cannot observe it.
local module = game:GetService('ReplicatedStorage').Shared.Rng
local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end

local Rng
local okLS, chunk, compileErr = false, nil, nil
if type(loadstring) == 'function' then okLS, chunk, compileErr = pcall(loadstring, module.Source) end
if okLS then
	-- loadstring ran: chunk is the compiled function, or nil with a compile error message
	if chunk then Rng = chunk() end
else
	-- loadstring missing or disabled (Server): use the real module
	Rng = require(module)
end
if not Rng then
	check('rng_module_compiles', false)
	table.insert(out, 'compile error: ' .. tostring(compileErr))
	return table.concat(out, '\n') .. '\n' .. fails .. ' FAILED'
end

-- same seed, same sequence; a different seed, a different sequence; reset() goes back to an unseeded generator
local function draw(seed)
	Rng.seed(seed)
	local v = {}
	for i = 1, 50 do v[#v + 1] = Rng.next() end
	for i = 1, 50 do v[#v + 1] = Rng.int(1, 1000) end
	return v
end
local function same(a, b)
	if #a ~= #b then return false end
	for i = 1, #a do if a[i] ~= b[i] then return false end end
	return true
end
local first, second, other = draw(42), draw(42), draw(43)
Rng.reset()
local afterReset = Rng.next()
check('rng_seed_reproducible', #first == 100 and same(first, second) and not same(first, other) and afterReset ~= first[1])

-- Rng.int(a, b) is inclusive on both ends, integers only, and reaches every value
Rng.seed(7)
local inRange, isInt, seen, hit = true, true, {}, 0
for i = 1, 10000 do
	local v = Rng.int(3, 7)
	if v < 3 or v > 7 then inRange = false end
	if v ~= math.floor(v) then isInt = false end
	if not seen[v] then seen[v] = true; hit += 1 end
end
local single = Rng.int(5, 5) == 5 and Rng.int(1, 1) == 1
Rng.reset()
check('rng_int_bounds', inRange and isInt and hit == 5 and single)

-- Rng.next() is in [0, 1), spread over the range
Rng.seed(7)
local lo, hi, sum = 1, 0, 0
for i = 1, 10000 do
	local v = Rng.next()
	if v < lo then lo = v end
	if v > hi then hi = v end
	sum += v
end
Rng.reset()
check('rng_next_range', lo >= 0 and hi < 1 and sum / 10000 > 0.45 and sum / 10000 < 0.55)

-- outside Studio (a live server) seeding must be refused and leave the generator random; stub the private IsStudio hook
Rng.seed(42)
local seeded = {}
for i = 1, 20 do seeded[i] = Rng.next() end
Rng.reset()
local realIsStudio = Rng._isStudio
Rng._isStudio = function() return false end
local ok = pcall(Rng.seed, 42)
Rng._isStudio = realIsStudio
local after = {}
for i = 1, 20 do after[i] = Rng.next() end
Rng.reset()
check('rng_seed_only_in_studio', ok == false and not same(seeded, after))

check('rng_seed_rejects_non_number', not pcall(Rng.seed, 'x') and not pcall(Rng.seed, nil))

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
