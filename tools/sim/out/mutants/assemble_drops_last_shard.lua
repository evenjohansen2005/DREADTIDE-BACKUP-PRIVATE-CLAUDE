-- The item-power runner (phase 3, P3.7): the worklist, sharded and resumable measurement, the assembly into one stamped JSON,
-- and the pre-registered predictions. Run from the repo root:
--   lune run tools/sim/lune/run.luau tools/sim/itempower_run.luau [--out name] [--shard i/n] [--assemble]
--       [--predict --fightmodel <json>] [--dither-sensitivity] [--smoke] [--n 300] [--repeat 20]
--
-- The worklist: the catalog keys in sorted order; boss:<g> for the 17 non-special bosses; rep:<key> for the keys at positions
-- 1 + 19k (k < --repeat; the re-measure on seeds 4,000,000 with dither 8,000,000); with --dither-sensitivity, sens05:<key> then
-- sens20:<key> for the same keys (the item seeds at dither 0.05 / 0.20). Shard i of n takes the positions p with (p − 1) % n = i − 1
-- and appends one JSON line per finished key to tools/sim/out/itempower-<name>.shard<i>.jsonl; keys already there are skipped
-- (resume), and a truncated last line is dropped and its key measured again. Seeds depend only on the key and the cell.
-- --assemble merges every shard of <name> (repeat the worklist flags: --smoke, --dither-sensitivity, --n, --repeat) into
-- tools/sim/out/itempower-<name>.json. --predict writes tools/sim/out/<name>-predictions.json before any measurement.
-- --smoke: 2 keys per category plus their stats arms; contexts {mid}; enemy normal; n 40, n1 20; bosses {6, 26}; 2 repeat keys.
local fs = require("@lune/fs")
local Stamp = require("../.././lune/stamp")
local Fight = require("../.././fight")
local FightModel = require("../.././fightmodel")
local ItemPower = require("../.././itempower")
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))

local OUT = "tools/sim/out"

-- ── arguments ────────────────────────────────────────────────────────────────────────────────────────────────────────────
local name, shard, nShards, assemble, predict, fmPath, sensitivity, smoke, N, repeatN = "run", 1, 1, false, false, nil, false, false, nil, nil
do
	local args, i = {...}, 1
	while i <= #args do
		local a = args[i]
		if a == "--out" then
			name, i = args[i + 1], i + 1
		elseif a == "--shard" then
			local s, n = string.match(args[i + 1] or "", "^(%d+)/(%d+)$")
			if not s then error("itempower_run: --shard wants i/n") end
			shard, nShards, i = tonumber(s), tonumber(n), i + 1
			if shard < 1 or shard > nShards then error("itempower_run: --shard i must be in 1..n") end
		elseif a == "--assemble" then
			assemble = true
		elseif a == "--predict" then
			predict = true
		elseif a == "--fightmodel" then
			fmPath, i = args[i + 1], i + 1
		elseif a == "--dither-sensitivity" then
			sensitivity = true
		elseif a == "--smoke" then
			smoke = true
		elseif a == "--n" then
			N, i = tonumber(args[i + 1]), i + 1
		elseif a == "--repeat" then
			repeatN, i = tonumber(args[i + 1]), i + 1
		else
			error("itempower_run: unknown argument " .. a)
		end
		i += 1
	end
end
N = N or (if smoke then 40 else 300)
local N1 = if smoke then 20 else 100
repeatN = repeatN or (if smoke then 2 else 20)
local N_BOSS, N1_BOSS = if smoke then N else 400, if smoke then N1 else 100
local CONTEXTS = if smoke then {"mid"} else {"early", "mid", "late"}
local KINDS = if smoke then {"normal"} else {"normal", "boss"}
local REP_STEP = 19
local SEED = {item = 3000000, rep = 4000000, boss = 5000000, dither = 7000000, repDither = 8000000}

-- ── the worklist ─────────────────────────────────────────────────────────────────────────────────────────────────────────
local RANK = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7}
local catalog, byKey, keys = ItemPower.catalog(), {}, {}
for _, e in catalog do
	byKey[e.key] = e
	table.insert(keys, e.key)
end
table.sort(keys)

if smoke then -- per category: a Common and the highest-rarity item (Crew and Shop have no rarity: the first two keys)
	local picked = {}
	for _, cat in {"Fruit", "Style", "Weapon", "Bloodline", "Gear", "Crew", "Shop"} do
		local common, top
		local plain = {}
		for _, k in keys do
			local e = byKey[k]
			if e.category == cat and not e.statsOnly then
				table.insert(plain, k)
				if e.rarity == "Common" and not common then common = k end
				if e.rarity and e.rarity ~= "Common" and (not top or RANK[e.rarity] > RANK[byKey[top].rarity]) then top = k end
			end
		end
		for _, k in (if common then {common, top} else {plain[1], plain[2]}) do
			table.insert(picked, k)
			if byKey[k .. "#stats"] then table.insert(picked, k .. "#stats") end
		end
	end
	table.sort(picked)
	keys = picked
end

local bossGs = {}
for _, s in Fight.stages() do
	if s.isBoss and s.role ~= "special" then table.insert(bossGs, s.g) end
end
if smoke then bossGs = {6, 26} end

local repKeys = {}
do
	local step = if smoke then math.max(1, math.floor(#keys / repeatN)) else REP_STEP
	for k = 0, repeatN - 1 do
		local key = keys[1 + step * k]
		if key then table.insert(repKeys, key) end
	end
end

local work = {} -- {wkey, kind = "item" | "boss" | "rep" | "sens05" | "sens20", key, g?}
for _, k in keys do table.insert(work, {wkey = k, kind = "item", key = k}) end
for _, g in bossGs do table.insert(work, {wkey = "boss:" .. g, kind = "boss", g = g}) end
for _, k in repKeys do table.insert(work, {wkey = "rep:" .. k, kind = "rep", key = k}) end
if sensitivity then
	for _, w in {"sens05", "sens20"} do
		for _, k in repKeys do table.insert(work, {wkey = w .. ":" .. k, kind = w, key = k}) end
	end
end

local SETTINGS = {dither = 0.10, n = N, n1 = N1, nBoss = N_BOSS, n1Boss = N1_BOSS, nRetry = 2 * N, seeds = SEED, contexts = CONTEXTS,
	kinds = KINDS, enemies = ItemPower.ENEMIES, smoke = smoke, repeatCount = #repKeys, repeatStep = if smoke then nil else REP_STEP,
	sensitivityDithers = if sensitivity then {0.05, 0.20} else nil, keys = #keys, worklist = #work}

-- ── measuring one worklist entry ─────────────────────────────────────────────────────────────────────────────────────────
local function itemOpts(kind)
	local o = {n = N, n1 = N1, contexts = CONTEXTS, kinds = KINDS}
	if kind == "rep" then
		o.seedBase, o.ditherBase = SEED.rep, SEED.repDither
	elseif kind == "sens05" then
		o.dither = 0.05
	elseif kind == "sens20" then
		o.dither = 0.20
	end
	return o
end

-- the wide retry (assemble): n × 2, a wider band search and bisection bracket
local function retryOpts(opts)
	local o = table.clone(opts)
	o.n = 2 * opts.n
	o.halfWidth, o.maxSteps, o.maxStepsWide = math.log(64), 12, 14
	o.widen = {math.log(1 / 256), math.log(65536)}
	return o
end

local function measure(w)
	if w.kind == "boss" then
		return ItemPower.measureBoss(w.g, {n = N_BOSS, n1 = N1_BOSS})
	end
	return ItemPower.measureItem(byKey[w.key], itemOpts(w.kind))
end

local function fightsOf(rec)
	if rec.cells == nil then return rec.fights or 0 end
	local n = 0
	for _, c in rec.cells do n += c.fights or 0 end
	return n
end

-- ── shard files ──────────────────────────────────────────────────────────────────────────────────────────────────────────
local function shardPath(i) return string.format("%s/itempower-%s.shard%d.jsonl", OUT, name, i) end

-- the valid records of a jsonl file by key, and the valid lines; a line that does not decode (a crash cut it) is dropped
local function readShard(path)
	local byWkey, lines = {}, {}
	if not fs.isFile(path) then return byWkey, lines, false end
	local cut = false
	for _, line in string.split(fs.readFile(path), "\n") do
		if line ~= "" then
			local ok, rec = pcall(Stamp.decode, line)
			if ok and type(rec) == "table" and rec.key then
				byWkey[rec.key] = rec
				table.insert(lines, line)
			else
				cut = true
			end
		end
	end
	return byWkey, lines, cut
end

-- the canonical config of a shard line (string.format, not JSON): the flags that change what a key's record means, then the code
-- that measured it, then the shard. A line whose flags or code differ from the current run is never mixed with it.
local FLAGS = string.format("n=%d;nBoss=%d;repeat=%d;sens=%s;smoke=%s", N, N_BOSS, repeatN, tostring(sensitivity), tostring(smoke))
local function cfgOf(commit, hash, i, of) return string.format("%s;commit=%s;hash=%s;shard=%d/%d", FLAGS, commit, hash, i, of) end

-- temp file in the same folder, then moved over the target: a kill mid-write cannot lose earlier records
local function writeAtomic(path, text)
	fs.writeFile(path .. ".tmp", text)
	fs.move(path .. ".tmp", path, true)
end

local function runShard()
	if not fs.isDir(OUT) then fs.writeDir(OUT) end
	local path = shardPath(shard)
	local stampNow = Stamp.make({})
	local cfg = cfgOf(stampNow.commit, stampNow.sourceHash, shard, nShards)
	local done, lines, cut = readShard(path)
	for wkey, r in done do
		if r.cfg ~= cfg then error(string.format("itempower_run: %s was measured with another config (%s), now %s; use a new --out or delete the shard", wkey, tostring(r.cfg), cfg), 0) end
	end
	local content = if #lines > 0 then table.concat(lines, "\n") .. "\n" else ""
	if cut or (fs.isFile(path) and fs.readFile(path) ~= content) then writeAtomic(path, content) end -- start on a fresh line
	local measured, skipped, fights, t0 = 0, 0, 0, os.clock()
	for pos, w in work do
		if (pos - 1) % nShards == shard - 1 then
			if not done[w.wkey] then
				local rec = measure(w)
				fights += fightsOf(rec)
				content ..= Stamp.encode({key = w.wkey, kind = w.kind, cfg = cfg, commit = stampNow.commit, dirty = stampNow.dirty, sourceHash = stampNow.sourceHash, rec = rec}) .. "\n"
				writeAtomic(path, content)
				measured += 1
			else
				skipped += 1
			end
		end
	end
	local secs = os.clock() - t0
	return string.format("itempower %s shard %d/%d%s: measured %d keys, skipped %d done%s, worklist %d; %d fights in %.1fs (%.0f fights/s)",
		name, shard, nShards, if smoke then " (smoke)" else "", measured, skipped, if cut then " (dropped a truncated last line)" else "",
		#work, fights, secs, fights / math.max(secs, 1e-9))
end

-- ── assemble ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
local function median(xs)
	local s = table.clone(xs)
	table.sort(s)
	local n = #s
	return if n == 0 then nil elseif n % 2 == 1 then s[(n + 1) / 2] else (s[n / 2] + s[n / 2 + 1]) / 2
end

local function badCells(rec)
	if rec.cells == nil then return if rec.converged == false or rec.N == nil then 1 else 0 end -- a boss
	local bad = 0
	for _, c in rec.cells do
		if c.converged == false or c.m == nil then bad += 1 end
	end
	return bad
end

local SHARD_STAMP
local function runAssemble()
	local files = {}
	for _, f in fs.readDir(OUT) do
		if string.match(f, "^itempower%-" .. string.gsub(name, "%-", "%%-") .. "%.shard%d+%.jsonl$") then table.insert(files, f) end
	end
	table.sort(files, function(a, b) return tonumber(string.match(a, "shard(%d+)")) < tonumber(string.match(b, "shard(%d+)")) end)
	if #files == 0 then error("itempower_run --assemble: no shard files for '" .. name .. "'") end

	local recs, seen, problems = {}, {}, {}
	local isWork, codeOf, dirty = {}, nil, false
	for _, w in work do isWork[w.wkey] = true end
	for i = 1, #files - 1 do
		local byWkey = readShard(OUT .. "/" .. files[i])
		for wkey, r in byWkey do
			if seen[wkey] then table.insert(problems, wkey .. " appears twice") end
			if not isWork[wkey] then table.insert(problems, "unexpected key " .. wkey) end
			-- every line: the current flags, and one commit and source hash across all shards
			local base = string.gsub(tostring(r.cfg), ";shard=[%d/]+$", "")
			local flags, code = string.match(base, "^(.-);(commit=.*)$")
			if flags ~= FLAGS then
				table.insert(problems, wkey .. " was measured with flags '" .. tostring(flags) .. "', now '" .. FLAGS .. "'")
			elseif codeOf and code ~= codeOf then
				table.insert(problems, wkey .. " was measured by other code (" .. code .. " vs " .. codeOf .. ")")
			end
			codeOf = codeOf or code
			dirty = dirty or r.dirty == true
			recs[wkey], seen[wkey] = r.rec, true
			SHARD_STAMP = {commit = r.commit, sourceHash = r.sourceHash}
		end
	end
	local missing = {}
	for _, w in work do
		if not seen[w.wkey] then table.insert(missing, w.wkey) end
	end
	if #missing > 0 then table.insert(problems, #missing .. " worklist keys are missing, first: " .. missing[1]) end
	if #problems > 0 then error("itempower_run --assemble: " .. table.concat(problems, "; "), 0) end

	-- non-converged item and boss keys: one wide re-measure at n × 2, kept when it is no worse
	local retried = 0
	for _, w in work do
		if (w.kind == "item" or w.kind == "boss") and badCells(recs[w.wkey]) > 0 then
			local again
			if w.kind == "boss" then
				again = ItemPower.measureBoss(w.g, {n = 2 * N_BOSS, n1 = N1_BOSS, maxSteps = 12, fBounds = {math.log(1 / 256), math.log(4096)}})
			else
				again = ItemPower.measureItem(byKey[w.key], retryOpts(itemOpts("item")))
			end
			retried += 1
			if badCells(again) <= badCells(recs[w.wkey]) then
				again.retried = true
				recs[w.wkey] = again
			end
		end
	end
	-- the stored records went through JSON (an empty list is an empty table either way); a retried one did not: normalize both
	local function lnM(rec)
		local m = ItemPower.aggregate({rec}, 0)[1].m
		return m and math.log(m)
	end

	local records = {}
	for _, k in keys do table.insert(records, recs[k]) end
	local pairsLn, mainLn = {}, {}
	local items0 = ItemPower.aggregate(records, 0)
	for _, it in items0 do mainLn[it.key] = it.m and math.log(it.m) end
	for _, k in repKeys do
		local b = lnM(recs["rep:" .. k])
		if mainLn[k] and b then table.insert(pairsLn, {mainLn[k], b}) end
	end
	local okRep, rep = pcall(ItemPower.repeatability, pairsLn)
	local seLn = if okRep then rep.seLn else math.huge -- no measured se: no violation is called significant
	local items = ItemPower.aggregate(records, seLn)
	for _, it in items do it.converged = it.nonconverged == 0 and it.m ~= nil end
	local v = ItemPower.violations(items, seLn)

	local bosses = {}
	for _, w in work do
		if w.kind == "boss" then table.insert(bosses, recs[w.wkey]) end
	end

	local autoBlind = {items = {}, hakiBlind = ItemPower.HAKI_BLIND}
	for _, it in items do
		if next(it.autoBlindSkills) then
			table.insert(autoBlind.items, {key = it.key, contexts = it.autoBlindSkills, allBlind = table.find(it.flags, "auto_blind") ~= nil})
		end
	end

	local sens
	if sensitivity then
		sens = {["0.05"] = {}, ["0.20"] = {}, medianAbsDelta = {}}
		for tag, w in {["0.05"] = "sens05", ["0.20"] = "sens20"} do
			local deltas = {}
			for _, k in repKeys do
				local l = lnM(recs[w .. ":" .. k])
				if l then
					sens[tag][k] = l
					if mainLn[k] then table.insert(deltas, math.abs(l - mainLn[k])) end
				end
			end
			sens.medianAbsDelta[tag] = median(deltas)
		end
	end

	-- convergence: keys (items and bosses) and cells (main items)
	local measuredKeys, convergedKeys, failed, noM = 0, 0, {}, {}
	local cells, widened, quantized = 0, 0, 0
	for _, it in items do
		measuredKeys += 1
		if it.nonconverged == 0 then convergedKeys += 1 else table.insert(failed, it.key) end
		if it.m == nil then table.insert(noM, it.key) end
	end
	for _, r in records do
		for _, c in r.cells do
			cells += 1
			if c.widened then widened += 1 end
			if c.quantized then quantized += 1 end
		end
	end
	for _, b in bosses do
		measuredKeys += 1
		if badCells(b) == 0 then convergedKeys += 1 else table.insert(failed, "boss:" .. b.g) end
	end
	local convergence = {measured = measuredKeys, converged = convergedKeys, retried = retried, cells = cells,
		widenedShare = widened / math.max(cells, 1), quantizedShare = quantized / math.max(cells, 1), failed = failed, noM = noM}

	-- commit and source hash are those of the code that measured the shards (they agree, checked above), not of this process
	local stamp = Stamp.make(SETTINGS)
	stamp.commit, stamp.sourceHash, stamp.dirty = SHARD_STAMP.commit, SHARD_STAMP.sourceHash, dirty
	local result = {stamp = stamp, items = items, autoBlind = autoBlind, bosses = bosses, violations = v.list,
		ruleSummary = v.ruleSummary, ladder = ItemPower.ladderTable(items), repeatability = if okRep then rep else {error = tostring(rep), items = #pairsLn},
		ditherSensitivity = sens, convergence = convergence}
	local _, dropped = Stamp.clean(result)
	local path = string.format("%s/itempower-%s.json", OUT, name)
	Stamp.write(path, result)
	return string.format("itempower %s assembled%s: %d items, %d bosses, %d violations; converged %d/%d keys, retried %d, failed %d (no m: %d); widenedShare %.3f, quantizedShare %.3f%s; non-finite dropped %d; wrote %s",
		name, if smoke then " (smoke)" else "", #items, #bosses, #v.list, convergedKeys, measuredKeys, retried, #failed, #noM,
		convergence.widenedShare, convergence.quantizedShare,
		if okRep then string.format("; repeatability seLn %.4f meanDiff %.4f (%d pairs)", rep.seLn, rep.meanDiff, rep.items) else "; repeatability unavailable",
		dropped, path)
end

-- ── predictions (before any measurement) ─────────────────────────────────────────────────────────────────────────────────
-- per item: lnPred = the mean over its cells of x_item − x_ref (features at the enemy scale that puts the item at x = 0, where
-- measureCell's band search starts), and the expected seLn = sqrt(2·0.25/n)/(b/4)/√cells per cell with b the fitted x coefficient
-- of the cell enemy's role. b below 1 is a degenerate fit: it is used as 1 and the record says so.
local function runPredict()
	if not fmPath then error("itempower_run --predict needs --fightmodel <json>") end
	local fm = FightModel.fromJson(Stamp.read(fmPath), Stamp.sourceHash())
	local out, nDegenerate = {}, 0
	for _, key in keys do
		local entry = byKey[key]
		local lnSum, varSum, cells, degenerate = 0, 0, 0, false
		for _, ctx in CONTEXTS do
			for _, kind in KINDS do
				local g = ItemPower.ENEMIES[ctx][kind]
				local stage = ItemPower.refStage(g)
				local itemFighter = Fight.prepare(Fight.newState(ItemPower.entrySpec(entry, ctx)), g)
				local refFighter = Fight.prepare(Fight.newState(ItemPower.CONTEXTS[ctx]), g)
				local f = math.exp(FightModel.features(itemFighter, stage).x / 2)
				lnSum += FightModel.features(itemFighter, stage, {enemyScale = f}).x - FightModel.features(refFighter, stage, {enemyScale = f}).x
				local role = Fight.stages()[g].role
				local rr = fm.roles[role]
				local b = rr and rr.coef and rr.coef.x
				if type(b) ~= "number" then error("itempower_run --predict: the fight model has no coef.x for role '" .. role .. "'", 0) end
				if b < 1 then b, degenerate = 1, true end
				varSum += (math.sqrt(2 * 0.25 / N) / (b / 4)) ^ 2
				cells += 1
			end
		end
		if degenerate then nDegenerate += 1 end
		out[key] = {lnPred = lnSum / cells, seLn = math.sqrt(varSum) / cells, cells = cells, bDegenerate = degenerate}
	end
	local settings = table.clone(SETTINGS)
	settings.fightModel = {path = fmPath, sourceHash = fm.sourceHash, stale = fm.stale}
	settings.knownBias = "lnPred uses enemyScale f = exp(x0/2), where the item's x is 0; the measured f (W = 0.5) lies elsewhere, "
		.. "so lnPred is biased for items whose x depends on f nonlinearly (Shadow Fruit up to -0.75 at f*e^2)"
	local path = string.format("%s/%s-predictions.json", OUT, name)
	if not fs.isDir(OUT) then fs.writeDir(OUT) end
	Stamp.write(path, {stamp = Stamp.make(settings), predictions = out})
	return string.format("itempower %s predictions%s: %d items (%d with a degenerate b), fight model stale=%s; wrote %s", name,
		if smoke then " (smoke)" else "", #keys, nDegenerate, tostring(fm.stale), path)
end

local result
if predict then
	result = runPredict()
elseif assemble then
	result = runAssemble()
else
	result = runShard()
end
Rng.reset()
return result
