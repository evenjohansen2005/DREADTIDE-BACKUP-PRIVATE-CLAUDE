-- Guard: economy code reads time only through Clock and randomness only through Rng, and client code copies no economy constants.
-- Reads script Source only (nothing is executed or required), so it gives the same answer in Edit and in a playtest.
-- Run: bash tools/run.sh execute_luau tests/no_raw_time.lua Edit
--   guard_scanner_self_check              the scanner below finds raw calls in code and ignores comments (a guard that cannot fail proves nothing)
--   no_raw_time_or_random                 no os.time(, tick(), math.random or Random.new( in any script under ServerScriptService,
--                                         ServerStorage or ReplicatedStorage, except where ALLOW says so (comments do not count)
--   client_has_no_economy_constants       no StarterPlayer script copies a server economy constant. FAILS today (JobsView, ShopView,
--                                         RerollsView, DungeonView, TickLoop, the Rebirth pages); pinned in known-failures.txt until
--                                         phase 5 makes the client read Economy. The list of copies is printed above the footer.
-- Last line (what tools/tests/known-failures.txt pins): "ALL PASSED", "<N> FAILED: <failed check names, sorted, comma-separated>",
-- or "ERROR: <message>" when a check crashed (a crash never looks like a known failure). Each check runs in its own pcall.
local out, failed, errors = {}, {}, {}
local function check(name, cond)
	if not cond then table.insert(failed, (string.match(name, "^[%w_]+"))) end
	table.insert(out, (cond and "PASS " or "FAIL ") .. name)
end
-- runs fn; a crash is kept (on one line) for the final ERROR line instead of counting as a failed check
local function protect(label, fn)
	local ok, err = pcall(fn)
	if not ok then table.insert(errors, label .. ": " .. string.gsub(tostring(err), "%s*\n%s*", " ")) end
end
local function list(title, items)
	if #items > 0 then table.insert(out, "  " .. title .. ":\n    " .. table.concat(items, "\n    ")) end
end

-- {what is reported, Lua pattern}; %f[%w_] = not in the middle of a longer name
local RAW = {
	{"os.time(", "%f[%w_]os%.time%("},
	{"tick()", "%f[%w_]tick%(%)"},
	{"math.random", "%f[%w_]math%.random"},
	{"Random.new(", "%f[%w_]Random%.new%("},
}
-- the economy constants the survey found copied into client files
local CLIENT = {
	{"1.42", "%f[%d]1%.42%f[%D]"},
	{"NeedBeli", "NeedBeli"},
	{"HARD_PITY", "HARD_PITY"},
	{"OFFLINE_RATE", "OFFLINE_RATE"},
	{"ARC_SCALING", "ARC_SCALING"},
	{"20000 *", "%f[%d]20000%s*%*"},
}
-- Script full name -> "*" (any raw call) or the one raw call allowed there. Clock and Rng are the sources. ServerTick is NOT here:
-- it must use ctx.now / Clock / Rng.
local ALLOW = {
	["ReplicatedStorage.Shared.Clock"] = "*",
	["ReplicatedStorage.Shared.Rng"] = "*",
	["ServerScriptService.Server.ActionRouter"] = "*", -- rate limiter: real elapsed time on purpose
	["ServerScriptService.Server.AnalyticsService"] = "*",
	["ServerScriptService.Server.LeaderboardService"] = "*",
	["ReplicatedStorage.Data.Progression"] = "Random.new(", -- getDailyTasks: Random.new(dayNumber * 31337), deterministic by design
}

-- The code of a source with comments removed: block comments first, then each line up to a "--" that is not inside a string.
local function stripComments(src)
	src = src:gsub("%-%-%[(=*)%[.-%]%1%]", "")
	return (src:gsub("[^\n]+", function(line)
		local quote, i = nil, 1
		while i <= #line do
			local c = line:sub(i, i)
			if quote then
				if c == "\\" then i += 1 elseif c == quote then quote = nil end
			elseif c == '"' or c == "'" or c == "`" then quote = c
			elseif c == "-" and line:sub(i + 1, i + 1) == "-" then return line:sub(1, i - 1) end
			i += 1
		end
		return line
	end))
end

-- which of `patterns` ({label, pattern}) occur in the code of `src`
local function found(src, patterns)
	local code, labels = stripComments(src), {}
	for _, p in ipairs(patterns) do
		if string.find(code, p[2]) then table.insert(labels, p[1]) end
	end
	return labels
end

local function scripts(roots)
	local all = {}
	for _, root in ipairs(roots) do
		for _, inst in ipairs(root:GetDescendants()) do
			if inst:IsA("LuaSourceContainer") then table.insert(all, inst) end
		end
	end
	return all
end

-- the scanner itself
protect("guard_scanner_self_check", function()
	do
		local function labels(src) return table.concat(found(src, RAW), " ") end
		check('guard_scanner_self_check',
			labels("local t = os.time() + tick()\nlocal r = math.random(1, 5) + Random.new(1):NextNumber()") == "os.time( tick() math.random Random.new("
			and labels("-- os.time() tick()\n--[[ math.random\nRandom.new( ]] local x = 1 --[==[ tick() ]==]") == ""
			and labels("local s = \"--\" .. os.time() -- tick()") == "os.time("
			and labels("x = somemath.random() + mytick() + pos.time(1) + Os.time()") == "")
	end
end)

-- raw time / randomness in server and shared code
protect("no_raw_time_or_random", function()
	do
		local seen, bad, allowed, n = {}, {}, 0, 0
		for _, inst in ipairs(scripts({game:GetService("ServerScriptService"), game:GetService("ServerStorage"), game:GetService("ReplicatedStorage")})) do
			n += 1
			local name = inst:GetFullName()
			local allow = ALLOW[name]
			if allow then seen[name] = true end
			for _, label in ipairs(found(inst.Source, RAW)) do
				if allow == "*" or allow == label then allowed += 1 else table.insert(bad, name .. ": " .. label) end
			end
		end
		local stale = {} -- an ALLOW entry that matched no script was renamed or deleted: fix the table
		for name in pairs(ALLOW) do if not seen[name] then table.insert(stale, name) end end
		table.sort(bad); table.sort(stale)
		check('no_raw_time_or_random (' .. n .. ' scripts scanned, ' .. allowed .. ' whitelisted uses, ' .. #bad .. ' elsewhere)',
			n > 0 and #bad == 0 and #stale == 0)
		list("raw time / randomness outside the whitelist", bad)
		list("whitelist entries that match no script", stale)
	end
end)

-- economy constants copied into the client (only our Client folder: a playtest adds Roblox's own PlayerModule next to it)
protect("client_has_no_economy_constants", function()
	do
		local copies, files, n = {}, 0, 0
		for _, inst in ipairs(scripts({game:GetService("StarterPlayer").StarterPlayerScripts.Client})) do
			n += 1
			local labels = found(inst.Source, CLIENT)
			if #labels > 0 then
				files += 1
				table.insert(copies, inst:GetFullName() .. ": " .. table.concat(labels, ", "))
			end
		end
		table.sort(copies)
		check('client_has_no_economy_constants (' .. n .. ' client scripts scanned, ' .. files .. ' with copies)', n > 0 and files == 0)
		list("client scripts that copy server economy constants", copies)
	end
end)

local verdict
if #errors > 0 then
	verdict = "ERROR: " .. table.concat(errors, "; ")
elseif #failed == 0 then
	verdict = "ALL PASSED"
else
	table.sort(failed)
	verdict = #failed .. " FAILED: " .. table.concat(failed, ",")
end
return table.concat(out, "\n") .. "\n" .. verdict
