-- Golden replay test: runs the fixed session in tools/sim/replay.lua twice (same seed, same virtual clock), requires
-- identical results, then compares the state hash with the pin on the first line of tools/tests/golden/replay.txt.
-- Run: bash tools/run.sh execute_luau tests/replay_golden.lua Server      (during a playtest; Edit serves stale modules)
-- Touches only fresh CreateState() tables and the stub DataService; Clock and Rng are reset afterwards, also on error.
-- Also guards ServerMain.server.lua: the replay runs ServerTick in place of ServerMain's login and Heartbeat economy code,
-- so it fails when ServerMain stops calling ServerTick or grows its own copy of that code again.
-- A hash change means game behaviour changed. Refactors must keep it. An intended change re-pins: copy the block printed
-- between the "pin block" markers into tools/tests/golden/replay.txt and give the reason in the commit message.
if not game:GetService("RunService"):IsRunning() then
	return "NOT RUN: needs a playtest (Server)"
end

local Stubs = require("../sim/stubs")
local Replay = require("../sim/replay")
local PIN = require("./golden/replay.txt") -- the file's text (tools/run.sh inlines it)

-- Guard: the replay calls ServerTick where a live server runs ServerMain's RF_LoadData and Heartbeat. That proves something
-- only while ServerMain calls the same functions and keeps none of the moved economy code itself. Returns ok, message.
local CALLS = {"ServerTick.onLogin(", "ServerTick.awaySeconds(", "ServerTick.step(", "ServerTick.refreshShop("}
local MOVED = {"OFFLINE_RATE", "_returnGift", "_offlinePayload", "_gemAccum", "DayStartTime", "rollFishCatch", "generateShopSlots"}
local function serverTickGuard()
	local okSrc, src = pcall(function() return game:GetService("ServerScriptService").Server.ServerMain.Source end)
	if not okSrc then return false, "cannot read ServerMain.Source: " .. tostring(src) end
	local missing, back = {}, {}
	for _, s in ipairs(CALLS) do if not string.find(src, s, 1, true) then table.insert(missing, s) end end
	for _, s in ipairs(MOVED) do if string.find(src, s, 1, true) then table.insert(back, s) end end
	if #missing > 0 then return false, "ServerMain no longer calls " .. table.concat(missing, ", ") end
	if #back > 0 then
		return false, "ServerMain has economy code of its own again (" .. table.concat(back, ", ")
			.. "): move it into ServerTick so the replay runs it"
	end
	return true, #CALLS .. " calls found, none of " .. #MOVED .. " moved markers"
end

local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end
local function list(title, items)
	if #items > 0 then table.insert(out, "  " .. title .. ":\n    " .. table.concat(items, "\n    ")) end
end

local ok, err = pcall(function()
	local guardOk, guardMsg = serverTickGuard()
	check('servermain_calls_servertick (' .. guardMsg .. ')', guardOk)

	local r1 = Replay.run()
	Stubs.restore()
	local r2 = Replay.run()
	Stubs.restore()

	check('replay_no_handler_errors (' .. #r1.errors .. ')', #r1.errors == 0)
	list("handler errors", r1.errors)
	check('replay_covers_session (' .. #r1.mustFailed .. ' key actions rejected)', #r1.mustFailed == 0)
	list("key actions that did not go through", r1.mustFailed)

	local same = r1.hash == r2.hash and r1.canonical == r2.canonical
	check('replay_deterministic (' .. r1.hash .. ' / ' .. r2.hash .. ')', same)
	if not same then
		local a, b = string.split(r1.canonical, "\n"), string.split(r2.canonical, "\n")
		for i = 1, math.max(#a, #b) do
			if a[i] ~= b[i] then
				table.insert(out, "  first difference, line " .. i .. ":\n    run 1: " .. tostring(a[i]) .. "\n    run 2: " .. tostring(b[i]))
				break
			end
		end
	end

	local pinned = string.match(PIN, "^%s*(%x+)%s*\n") or string.match(PIN, "^%s*(%x+)%s*$")
	check('replay_matches_pin (computed ' .. r1.hash .. ', pinned ' .. tostring(pinned) .. ')', pinned == r1.hash)
	if pinned ~= r1.hash then
		table.insert(out, "  pinned summary:\n    " .. (string.gsub(string.gsub(PIN, "^[^\n]*\n?", ""), "\n", "\n    ")))
	end
	table.insert(out, "--- pin block (first line = hash; paste into tools/tests/golden/replay.txt to re-pin) ---")
	table.insert(out, r1.hash .. "\n" .. r1.summary)
	table.insert(out, "--- end pin block ---")
	local counts = {}
	for t, n in pairs(r1.counts) do table.insert(counts, t .. " " .. n) end
	table.sort(counts)
	table.insert(out, "actions: " .. table.concat(counts, ", "))
	list("answered with a RED toast (refusals and lost fights; fine unless a key action is among them)", r1.rejected)
end)
Stubs.restore()
if not ok then fails += 1; table.insert(out, 'ERROR ' .. tostring(err)) end

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
