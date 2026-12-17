-- The simulator runner (phase 4, P4.9): the worklist, sharded and resumable simulation of players, predictions written first, and
-- the assembly into one stamped baseline JSON plus five CSVs. Run from the repo root:
--   lune run tools/sim/lune/run.luau tools/sim/progression_run.luau --out <name> [--keys a,b] [--n 200] [--shard i/S] [--assemble] [--smoke]
--
-- Worklist: index-major (for index = 1..n, for each key in Progression.PROFILE_KEYS order); the minmaxer keys take only index <=
-- floor(n/2). Shard i of S takes the positions p with (p - 1) % S = i - 1 and appends one JSON line per finished player to
-- tools/sim/out/<name>/traces.shard<i>.jsonl (line 1 is the stamp {commit, srcTreeHash, toolsHash}). Resume scans EVERY shard file of
-- <name>, so raising n only adds pairs; a truncated last line is dropped and its player simulated again. Seeds depend on (key, index).
-- predictions.json is written before any player runs and kept afterwards; its settings (minus n) are the run's identity: any other
-- changed setting (keys, horizon, code, knobs) stops the run with "predictions stamp differs".
-- --assemble merges the shards (refusing any whose srcTreeHash or toolsHash is not the CURRENT code's), runs the P4.8 harnesses and
-- Metrics.all, and writes tools/sim/out/baseline-<name>.json and baseline-<name>-{milestones,walls,income,rolls,daily}.csv.
-- --smoke: keys regular and idler, n 2, horizon 2 days (and small harnesses).
-- shortcut: shard files are rewritten whole (temp, then move) at most every 5 s, since Lune's fs has no append; upgrade if a run's
-- shard grows past a few hundred MB.
local fs = require("@lune/fs")
local Stamp = require("../.././lune/stamp")
local FightModel = require("../.././fightmodel")
local Model = require("../.././model")
local Progression = require("../.././progression")
local Baseline = require("../.././baseline")
local Metrics = require("../.././metrics")
local Stubs = require("../.././stubs")
local PD = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("DataIndex"))

local OUT = "tools/sim/out"
local KEYS = Progression.PROFILE_KEYS

-- ── arguments ────────────────────────────────────────────────────────────────────────────────────────────────────────────
local name, shard, nShards, assemble, smoke, N, keyArg = nil, 1, 1, false, false, nil, nil
do
	local args, i = {...}, 1
	while i <= #args do
		local a = args[i]
		if a == "--out" then
			name, i = args[i + 1], i + 1
		elseif a == "--keys" then
			keyArg, i = args[i + 1], i + 1
		elseif a == "--n" then
			N, i = tonumber(args[i + 1]), i + 1
		elseif a == "--shard" then
			local s, n = string.match(args[i + 1] or "", "^(%d+)/(%d+)$")
			if not s then error("progression_run: --shard wants i/S", 0) end
			shard, nShards, i = tonumber(s), tonumber(n), i + 1
			if shard < 1 or shard > nShards then error("progression_run: --shard i must be in 1..S", 0) end
		elseif a == "--assemble" then
			assemble = true
		elseif a == "--smoke" then
			smoke = true
		else
			error("progression_run: unknown argument " .. a, 0)
		end
		i += 1
	end
end
if not name or not string.match(name, "^[%w_%-]+$") then error("progression_run: --out <name> is required (letters, digits, - and _)", 0) end
N = N or (if smoke then 2 else 200)
if not N or N < 1 then error("progression_run: --n wants a positive number", 0) end

local keys = {}
do
	local want = {}
	if keyArg then
		for k in string.gmatch(keyArg, "[^,]+") do want[k] = true end
	elseif smoke then
		want = {regular = true, idler = true}
	end
	for _, k in KEYS do
		if next(want) == nil or want[k] then table.insert(keys, k) end
	end
	if next(want) ~= nil then
		local known = {}
		for _, k in KEYS do known[k] = true end
		for k in want do
			if not known[k] then error("progression_run: unknown key " .. k, 0) end
		end
	end
end

-- ── canonical JSON (sorted keys, full-precision numbers, non-finite numbers as the strings "nan", "inf", "-inf") ──────────────
local ESC = {['"'] = '\\"', ["\\"] = "\\\\", ["\n"] = "\\n", ["\r"] = "\\r", ["\t"] = "\\t"}
local function enc(v)
	local t = type(v)
	if t == "number" then
		if v ~= v then return '"nan"' elseif v == math.huge then return '"inf"' elseif v == -math.huge then return '"-inf"' end
		return string.format("%.17g", v)
	elseif t == "string" then
		return '"' .. (string.gsub(v, '[%c"\\]', function(c) return ESC[c] or string.format("\\u%04x", string.byte(c)) end)) .. '"'
	elseif t == "boolean" then
		return tostring(v)
	elseif t ~= "table" then
		error("progression_run: cannot encode a " .. t, 0)
	end
	local n, parts = 0, {}
	for _ in v do n += 1 end
	if n == 0 then return "[]" end
	if #v == n then
		for i = 1, n do parts[i] = enc(v[i]) end
		return "[" .. table.concat(parts, ",") .. "]"
	end
	local ks = {}
	for k in v do table.insert(ks, tostring(k)) end
	table.sort(ks)
	local byStr = {}
	for k, x in v do byStr[tostring(k)] = x end
	for i, k in ks do parts[i] = enc(k) .. ":" .. enc(byStr[k]) end
	return "{" .. table.concat(parts, ",") .. "}"
end

-- temp file in the same folder, then moved over the target: a kill mid-write cannot lose earlier records
local function writeAtomic(path, text)
	fs.writeFile(path .. ".tmp", text)
	fs.move(path .. ".tmp", path, true)
end

-- ── stamp and settings ───────────────────────────────────────────────────────────────────────────────────────────────────
local function treeHash(roots)
	local paths = {}
	local function walk(dir)
		for _, f in fs.readDir(dir) do
			local p = dir .. "/" .. f
			if fs.isDir(p) then
				if p ~= OUT then walk(p) end
			else
				table.insert(paths, p)
			end
		end
	end
	for _, r in roots do walk(r) end
	table.sort(paths)
	local texts = {}
	for i, p in paths do texts[i] = fs.readFile(p) end
	return FightModel.sourceHash(texts)
end
local SRC_HASH, TOOLS_HASH = treeHash({"src"}), treeHash({"tools/sim"})

local K = Model.knobs()
local horizons, profiles = {}, {}
for _, k in keys do
	profiles[k] = Progression.profile(k)
	horizons[k] = if smoke then 2 else profiles[k].horizonDays
end
local keyIndex = {}
for i, k in KEYS do keyIndex[k] = i end
local SEEDS = {rng = "10000000 + 100000*k + i", behavior = "20000000 + 100000*k + i", fightOne = 30000000, bpAfk = 30500000,
	fishEarly = 30600000, keyIndex = keyIndex}

local function settingsOf(n)
	return {n = n, smoke = smoke, keys = keys, horizonDays = horizons, cadence = Progression.CONST, profiles = profiles, seeds = SEEDS,
		knobs = K, srcTreeHash = SRC_HASH, toolsHash = TOOLS_HASH}
end
local function sansN(settings)
	local c = table.clone(settings)
	c.n = nil
	return enc(c)
end

-- ── worklist ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
local function worklist(n)
	local list = {}
	for index = 1, n do
		for _, key in keys do
			if string.sub(key, 1, 9) ~= "minmaxer:" or index <= math.floor(n / 2) then table.insert(list, {key = key, index = index}) end
		end
	end
	return list
end
local function pairKey(key, index) return key .. "|" .. index end

-- ── shard files ──────────────────────────────────────────────────────────────────────────────────────────────────────────
local DIR = OUT .. "/" .. name
local function shardPath(i) return string.format("%s/traces.shard%d.jsonl", DIR, i) end
local function shardFiles()
	local files = {}
	if fs.isDir(DIR) then
		for _, f in fs.readDir(DIR) do
			if string.match(f, "^traces%.shard%d+%.jsonl$") then table.insert(files, f) end
		end
	end
	table.sort(files, function(a, b) return tonumber(string.match(a, "shard(%d+)")) < tonumber(string.match(b, "shard(%d+)")) end)
	return files
end

-- header, the valid player records by pair, their lines, and whether a line was dropped (a crash cut it)
local function readShard(path)
	local header, recs, lines, cut = nil, {}, {}, false
	for _, line in string.split(fs.readFile(path), "\n") do
		if line ~= "" then
			local ok, rec = pcall(Stamp.decode, line)
			if ok and type(rec) == "table" and rec.trace then
				recs[pairKey(rec.key, rec.index)] = rec
				table.insert(lines, line)
			elseif ok and type(rec) == "table" and rec.srcTreeHash and not header then
				header = rec
			else
				cut = true
			end
		end
	end
	return header, recs, lines, cut
end

local function nowUtc() return os.date("!%Y-%m-%dT%H:%M:%SZ") end

-- ── predictions (before any player) ──────────────────────────────────────────────────────────────────────────────────────
local function predictions()
	local path = DIR .. "/predictions.json"
	local settings = settingsOf(N)
	if fs.isFile(path) then
		local old = Stamp.read(path)
		local o = table.clone(old.stamp.settings)
		o.n = nil
		if enc(o) ~= sansN(settings) then error("progression_run: predictions stamp differs from this run's settings (keys, horizon, knobs or code changed); use a new --out", 0) end
		return old.predictions
	end
	local stamp = Stamp.make(settings)
	local pred = Baseline.predictions(K)
	writeAtomic(path, enc({stamp = stamp, predictions = pred}))
	return pred
end

-- ── simulate ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
local function runShard()
	if not fs.isDir(OUT) then fs.writeDir(OUT) end
	if not fs.isDir(DIR) then fs.writeDir(DIR) end
	predictions()
	local stamp = Stamp.make({})
	local done = {}
	for _, f in shardFiles() do
		local _, recs = readShard(DIR .. "/" .. f)
		for k in recs do done[k] = true end
	end
	local path = shardPath(shard)
	local header, lines, cut
	if fs.isFile(path) then
		local recs
		header, recs, lines, cut = readShard(path)
		if header and (header.srcTreeHash ~= SRC_HASH or header.toolsHash ~= TOOLS_HASH) then
			error("progression_run: " .. path .. " was written by other code (srcTreeHash/toolsHash differ); use a new --out", 0)
		end
	else
		lines = {}
	end
	header = header or {commit = stamp.commit, srcTreeHash = SRC_HASH, toolsHash = TOOLS_HASH}
	local content = enc(header) .. "\n" .. (if #lines > 0 then table.concat(lines, "\n") .. "\n" else "")
	if cut or not fs.isFile(path) then writeAtomic(path, content) end -- start on a fresh line

	local env = Progression.newEnv({})
	local simulated, skipped, lastFlush, dirty = 0, 0, os.clock(), false
	for pos, w in worklist(N) do
		if (pos - 1) % nShards == shard - 1 then
			if done[pairKey(w.key, w.index)] then
				skipped += 1
			else
				local started, t0 = nowUtc(), os.clock()
				local trace = Progression.runPlayer(env, w.key, w.index, {days = horizons[w.key]})
				content ..= enc({key = w.key, index = w.index, startedUtc = started, wallSec = os.clock() - t0, trace = trace}) .. "\n"
				simulated += 1
				dirty = true
				if os.clock() - lastFlush >= 5 then
					writeAtomic(path, content)
					lastFlush, dirty = os.clock(), false
				end
			end
		end
	end
	if dirty then writeAtomic(path, content) end
	Stubs.restore()
	return string.format("progression %s shard %d/%d%s: simulated %d players, skipped %d done%s; %d keys, n %d", name, shard, nShards,
		if smoke then " (smoke)" else "", simulated, skipped, if cut then " (dropped a truncated last line)" else "", #keys, N)
end

-- ── assemble ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
local function flatten(v, prefix, rows)
	if type(v) == "table" then
		local ks = {}
		for k in v do table.insert(ks, k) end
		table.sort(ks, function(a, b) return tostring(a) < tostring(b) end)
		for _, k in ks do flatten(v[k], if prefix == "" then tostring(k) else prefix .. "." .. tostring(k), rows) end
	else
		local s = if type(v) == "number" then (if v ~= v then "nan" elseif v == math.huge then "inf" elseif v == -math.huge then "-inf" else string.format("%.10g", v)) else tostring(v)
		table.insert(rows, '"' .. string.gsub(prefix, '"', '""') .. '",' .. '"' .. string.gsub(s, '"', '""') .. '"')
	end
end

local function runAssemble()
	local files = shardFiles()
	if #files == 0 then error("progression_run --assemble: no shard files for '" .. name .. "'", 0) end
	local pred = predictions() -- also refuses a run whose settings differ from the first run's
	local recs, problems, commits, wall = {}, {}, {}, {}
	for i = 1, #files - 1 do
		local header, shardRecs = readShard(DIR .. "/" .. files[i])
		if not header then
			table.insert(problems, files[i] .. " has no stamp line")
		elseif header.srcTreeHash ~= SRC_HASH or header.toolsHash ~= TOOLS_HASH then
			table.insert(problems, string.format("%s was simulated by other code (srcTreeHash %s, toolsHash %s; current %s, %s)", files[i],
				tostring(header.srcTreeHash), tostring(header.toolsHash), SRC_HASH, TOOLS_HASH))
		else
			commits[header.commit] = (commits[header.commit] or 0) + 1
		end
		for k, r in shardRecs do
			if recs[k] then table.insert(problems, k .. " appears twice") end
			recs[k] = r
		end
	end
	local want, traces = {}, {}
	for _, w in worklist(N) do
		local k = pairKey(w.key, w.index)
		want[k] = true
		if not recs[k] then table.insert(problems, k .. " is missing") end
	end
	for k, r in recs do
		if not want[k] then
			table.insert(problems, "unexpected " .. k)
		else
			table.insert(traces, r.trace)
			wall[r.key] = wall[r.key] or {sec = 0, days = 0}
			wall[r.key].sec += r.wallSec or 0
			wall[r.key].days += horizons[r.key]
		end
	end
	if #problems > 0 then
		table.sort(problems)
		error("progression_run --assemble: " .. table.concat(problems, "; "), 0)
	end
	table.sort(traces, function(a, b)
		if a.key ~= b.key then return a.key < b.key end
		return a.index < b.index
	end)
	local commitList = {}
	for c in commits do table.insert(commitList, c) end
	table.sort(commitList)

	-- the P4.8 harnesses (current code: it is the shards' code, checked above)
	local env = Progression.newEnv({})
	local fishEarly = {}
	for _, rs in {0, 0.5, 1.0} do table.insert(fishEarly, Baseline.fishEarly(env, if smoke then 2 else 20, rs)) end
	local measured = {fightOne = Baseline.fightOne(env, if smoke then 100 else 2000), fishEarly = fishEarly, bpAfk = Baseline.bpAfk(env)}
	local job = PD.Jobs[1]
	local report = Metrics.all(traces, K, job.Reward / job.Duration)
	measured.luck = report.luck
	measured.modelRows = Baseline.modelRows(K, traces, pred)
	local acceptance = Baseline.acceptance(pred, measured)
	Stubs.restore()

	local byKeyIdx = {}
	for _, t in traces do
		byKeyIdx[t.key] = byKeyIdx[t.key] or {}
		table.insert(byKeyIdx[t.key], t)
	end
	local A, B = {}, {}
	for _, list in byKeyIdx do
		for i, t in list do table.insert(if i <= math.floor(#list / 2) then A else B, t) end
	end
	local batchCheck = Metrics.batchCheck(A, B)

	local stamp = Stamp.make(settingsOf(N))
	local o = table.clone(stamp.settings)
	o.n = nil
	local knobsHash = FightModel.sourceHash({enc(o)})
	writeAtomic(string.format("%s/baseline-%s.json", OUT, name), enc({stamp = stamp, predictions = pred, n = N, batchCheck = batchCheck,
		report = report, acceptance = acceptance, modelRows = measured.modelRows, shardCommits = commitList}))

	local header = string.format("# stamp: commit=%s dirty=%s run=%s knobsHash=%s dateUtc=%s", stamp.commit, tostring(stamp.dirty), name, knobsHash, stamp.dateUtc)
	local daily = {}
	for _, t in traces do daily[t.key .. "." .. t.index] = t.days end
	for section, data in {milestones = report.milestones, walls = report.walls, income = report.income, rolls = report.rolls, daily = daily} do
		local rows = {header, "path,value"}
		flatten(data, "", rows)
		writeAtomic(string.format("%s/baseline-%s-%s.csv", OUT, name, section), table.concat(rows, "\n") .. "\n")
	end

	local counts, fails = {}, {}
	for _, r in acceptance do
		counts[r.status] = (counts[r.status] or 0) + 1
		if r.status == "FAIL" then table.insert(fails, r.id) end
	end
	local insufficient = 0
	for _, r in measured.modelRows do
		if r.status == "INSUFFICIENT" then insufficient += 1 end
	end
	local agree
	for _, r in acceptance do
		if r.id == "model_agreement" then agree = r.measured end
	end
	local perDay = {}
	for _, k in keys do
		if wall[k] then table.insert(perDay, string.format("%s %.3f", k, wall[k].sec / wall[k].days)) end
	end
	local statuses = {}
	for s, c in counts do table.insert(statuses, c .. " " .. s) end
	table.sort(statuses)
	table.sort(fails)
	return table.concat({
		string.format("progression %s assembled%s: %d traces, n %d, %d shard files, commits %s", name, if smoke then " (smoke)" else "", #traces, N, #files, table.concat(commitList, ",")),
		"acceptance: " .. table.concat(statuses, ", ") .. (if #fails > 0 then "; FAIL: " .. table.concat(fails, ", ") else ""),
		string.format("model rows: %s; INSUFFICIENT %d of %d", tostring(agree), insufficient, #measured.modelRows),
		string.format("batchCheck ok=%s%s; skipped %d", tostring(batchCheck.ok), if batchCheck.worst then string.format(", worst %s/%s %.3f", batchCheck.worst.key, batchCheck.worst.milestone, batchCheck.worst.rel) else "", #batchCheck.skipped),
		"seconds per player-day: " .. table.concat(perDay, ", "),
		string.format("fight 1: loss share %.3f over %d; bp AFK %.2f h online", measured.fightOne.lossShare, measured.fightOne.n, measured.bpAfk.onlineHours),
		string.format("wrote %s/baseline-%s.json and 5 CSVs (knobsHash %s)", OUT, name, knobsHash),
	}, "\n")
end

return if assemble then runAssemble() else runShard()
