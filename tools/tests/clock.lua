-- Self-check: Clock, the single time source for economy code (src/ReplicatedStorage/Shared/Clock.lua).
-- Run: bash tools/run.sh execute_luau tests/clock.lua Edit      (also fine in Server)
-- The module is loaded from its Source, not required: Edit mode caches required modules, so require could serve a stale copy.
-- loadstring is unavailable in Server mode (a playtest, which starts from fresh files), so require it there; every
-- override below is set and reset without yielding, so the running game cannot observe it.
local module = game:GetService('ReplicatedStorage').Shared.Clock
local loaded, chunk = pcall(loadstring, module.Source)
local Clock = (loaded and chunk) and chunk() or require(module)
local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end

check('clock_default_is_real', math.abs(Clock.now() - os.time()) <= 1 and not Clock.isVirtual())

Clock.set(function() return 1000 end)
local virtualOk = Clock.now() == 1000 and Clock.isVirtual() == true
Clock.reset()
check('clock_set_and_reset', virtualOk and math.abs(Clock.now() - os.time()) <= 1 and not Clock.isVirtual())

check('clock_set_rejects_non_function', not pcall(Clock.set, 1000) and not Clock.isVirtual())

-- outside Studio (a live server) the override must be refused; stub the module's private IsStudio hook
local realIsStudio = Clock._isStudio
Clock._isStudio = function() return false end
local ok = pcall(Clock.set, function() return 1000 end)
Clock._isStudio = realIsStudio
local stillReal = not Clock.isVirtual() and math.abs(Clock.now() - os.time()) <= 1
Clock.reset()
check('clock_set_only_in_studio', ok == false and stillReal)

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
