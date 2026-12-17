-- Self-check for the paper model (tools/sim/model.lua): knobs, setKnob, stage list. Later tasks append their tests here.
-- Run (Lune, the authority in phase 2; from anywhere inside the repo):
--   lune run tools/sim/lune/run.luau tools/tests/model_math.lua [mutantModulePath]
--   or all Lune checks: bash tools/tests/run-lune.sh
-- Studio (optional, plain Luau, the relative require is inlined by bundle-lua.js):
--   bash tools/run.sh execute_luau tests/model_math.lua Edit
-- The optional argument is the path of a mutant copy of the model (tools/sim/lune/mutate.luau, P2.2) used instead of
-- ../sim/model, to prove each test can fail. An optional second argument `only` (a test name) runs just that test, with the
-- same footer (mutate.luau passes each mutant's `kills`; a name that matches no test runs nothing and ends ALL PASSED, so a
-- mistyped `kills` shows as a surviving mutant).
-- Output: one PASS/FAIL line per test, then a last line: ALL PASSED | <N> FAILED: <failed names, sorted> | ERROR: <message>
-- (ERROR = the model or StoryArcs could not be loaded; the message is cut to its first line, so ERROR is always the one last
-- line, not the first line of a traceback). The whole output is returned as one string (tools/tests/rng.lua style).
local modelPath, only = ...
local function oneLine(err) return (string.match(tostring(err), "[^\r\n]*")) end
local okLoad, Model = pcall(function()
	return if type(modelPath) == "string" then require(modelPath) else require("../sim/model")
end)
if not okLoad then return "ERROR: " .. oneLine(Model) end
local okArcs, StoryArcs = pcall(function()
	return require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
end)
if not okArcs then return "ERROR: " .. oneLine(StoryArcs) end

local out, failed = {}, {}

-- note(text): a value a passing test reports on its PASS line, for the record (solve_k_hits_target prints k)
local currentNote
local function note(text) currentNote = text end

-- fn returns true, or false + detail; an error is a FAIL that carries its message
local function test(name, fn)
	if only and name ~= only then return end
	currentNote = nil
	local ok, res, detail = pcall(fn)
	if ok and res == true then
		table.insert(out, "PASS " .. name .. (if currentNote then " (" .. currentNote .. ")" else ""))
	else
		table.insert(failed, name)
		local why = if not ok then tostring(res) elseif detail ~= nil then tostring(detail) else "returned " .. tostring(res)
		table.insert(out, "FAIL " .. name .. ": " .. why)
	end
end

local function near(a, b, rel)
	return math.abs(a - b) <= (rel or 1e-9) * math.max(1, math.abs(a), math.abs(b))
end

-- 1. knobs --------------------------------------------------------------------------------------------------------

test("knobs_fresh_copy", function()
	local a = Model.knobs()
	a.rebirth.mult = 99
	a.rebirthShop.EternalStrength.cost = 1
	a.ladder.Common = 7
	a.bands[1].arcs[1] = 5
	a.types.active.activeH = 99
	table.insert(a.training.lineTier, 4)
	local b = Model.knobs()
	if b.rebirth.mult ~= 1.30 then return false, "rebirth.mult leaked: " .. tostring(b.rebirth.mult) end
	if b.rebirthShop.EternalStrength.cost ~= 10 then return false, "shop cost leaked" end
	if b.ladder.Common ~= 1.00 then return false, "ladder leaked" end
	if b.bands[1].arcs[1] ~= 1 then return false, "bands array leaked" end
	if b.types.active.activeH ~= 5 then return false, "types leaked" end
	if #b.training.lineTier ~= 3 then return false, "training.lineTier leaked" end
	return a ~= b and a.rebirth ~= b.rebirth
end)

test("knobs_weights_sum_100", function()
	local K = Model.knobs()
	local sum, n = 0, 0
	for _, w in K.weights do sum += w; n += 1 end
	return n == 7 and near(sum, 100, 1e-12), "n = " .. n .. ", sum = " .. string.format("%.15g", sum)
end)

test("knobs_ladder_section4", function()
	local K = Model.knobs()
	local want = {Common = 1.00, Uncommon = 1.08, Rare = 1.17, Epic = 1.30, Legendary = 1.45, Mythical = 1.62, Secret = 1.85}
	local n = 0
	for name, v in K.ladder do
		n += 1
		if want[name] ~= v then return false, name .. " = " .. tostring(v) end
	end
	for name in want do
		if K.ladder[name] == nil then return false, "missing " .. name end
	end
	return n == 7 and K.gear.top == 1.25 and K.gear.slots == 4, "ladder size " .. n .. ", gear.top " .. tostring(K.gear.top)
end)

test("knobs_shop_copied", function()
	local K = Model.knobs()
	-- {cost, step, max}: ActionRebirthShop.lua (one-time items: step 0, max 1)
	local want = {
		EternalStrength = {10, 15, 20}, EternalVitality = {15, 15, 20}, BeliMastery = {15, 10, 20},
		XPMastery = {15, 10, 20}, CriticalEye = {20, 15, 20}, DodgeMastery = {20, 15, 20},
		AntiDodgeMastery = {20, 15, 20}, SpeedDemon = {15, 10, 20}, DefenseWall = {20, 15, 20},
		JobEfficiency1 = {50, 0, 1}, GemPack = {50, 0, 1}, VeteranInstinct = {75, 0, 1}, LuckyFisher = {75, 0, 1},
		BountyHunter = {100, 0, 1}, FishAutoCast = {100, 0, 1}, JobEfficiency2 = {150, 0, 1}, CrewMaster = {200, 0, 1},
		KeepT1Upgrades = {250, 0, 1}, RerollFortune = {250, 0, 1}, HakiProdigy = {300, 0, 1}, AutoUpgrade = {400, 0, 1},
	}
	local n = 0
	for _ in K.rebirthShop do n += 1 end
	if n ~= 21 then return false, "item count " .. n end
	local unwired = {JobEfficiency1 = true, JobEfficiency2 = true, CrewMaster = true}
	for name, w in want do
		local item = K.rebirthShop[name]
		if not item then return false, "missing " .. name end
		if item.cost ~= w[1] or item.step ~= w[2] or item.max ~= w[3] then
			return false, name .. ": " .. tostring(item.cost) .. "/" .. tostring(item.step) .. "/" .. tostring(item.max)
		end
		if item.wired ~= not unwired[name] then return false, name .. ".wired = " .. tostring(item.wired) end
	end
	return K.rebirthShop.JobEfficiency2.requires == "JobEfficiency1"
end)

-- 2. setKnob ------------------------------------------------------------------------------------------------------

test("setknob_unknown_errors", function()
	local K = Model.knobs()
	local ok, err = pcall(Model.setKnob, K, "rebirth.nope", 1)
	if ok then return false, "no error for rebirth.nope" end
	if not string.find(tostring(err), "rebirth.nope", 1, true) then return false, "message lacks the path: " .. tostring(err) end
	-- a bad middle segment, too
	local ok2, err2 = pcall(Model.setKnob, K, "nope.x", 1)
	if ok2 or not string.find(tostring(err2), "nope.x", 1, true) then return false, "mid segment: " .. tostring(err2) end
	local ok3, err3 = pcall(Model.setKnob, K, "rebirthShop.Nope.wired", true)
	return not ok3 and string.find(tostring(err3), "rebirthShop.Nope.wired", 1, true) ~= nil, tostring(err3)
end)

test("setknob_owner_fixed_refused", function()
	local K = Model.knobs()
	for _, path in {"sources.afkPay", "sources.offlineCapH.free", "bands"} do
		local ok, err = pcall(Model.setKnob, K, path, 2)
		if ok then return false, path .. " was accepted" end
		if not string.find(tostring(err), "owner-fixed", 1, true) then return false, path .. ": " .. tostring(err) end
	end
	if K.sources.afkPay ~= 1 or K.sources.offlineCapH.free ~= 4 then return false, "value changed despite the error" end
	local ok1, e1 = pcall(Model.setKnob, K, "sources.afkPay", 0.5, {owner = true})
	local ok2, e2 = pcall(Model.setKnob, K, "sources.offlineCapH.free", 6, {owner = true})
	local ok3, e3 = pcall(Model.setKnob, K, "bands", {}, {owner = true})
	if not (ok1 and ok2 and ok3) then return false, tostring(e1) .. " | " .. tostring(e2) .. " | " .. tostring(e3) end
	return K.sources.afkPay == 0.5 and K.sources.offlineCapH.free == 6 and #K.bands == 0
end)

test("setknob_k_sentinel", function()
	local K = Model.knobs()
	if K.training.k ~= false then return false, "k starts as " .. tostring(K.training.k) end
	local ok, err = pcall(Model.setKnob, K, "training.k", 0.07)
	return ok and K.training.k == 0.07, tostring(err)
end)

test("setknob_sets_nested", function()
	local K = Model.knobs()
	Model.setKnob(K, "rebirth.keepT1Frac", 1)
	Model.setKnob(K, "rebirthShop.JobEfficiency1.wired", true)
	Model.setKnob(K, "timeline.wallFill", 1)
	return K.rebirth.keepT1Frac == 1 and K.rebirthShop.JobEfficiency1.wired == true and K.timeline.wallFill == 1
end)

test("setknob_offline_rate_refused", function()
	local K = Model.knobs()
	local ok, err = pcall(Model.setKnob, K, "sources.offlineRate", 0.5)
	if ok then return false, "sources.offlineRate was accepted" end
	if not string.find(tostring(err), "owner-fixed", 1, true) then return false, tostring(err) end
	local ok2 = pcall(Model.setKnob, K, "sources.offlineRate", 0.5, {owner = true})
	return K.sources.offlineRate == 0.5 and ok2, "owner override failed"
end)

test("setknob_parent_of_owner_fixed_refused", function()
	-- replacing "sources" would replace the owner-fixed afkPay, offlineRate and offlineCapH with it
	local K = Model.knobs()
	local ok, err = pcall(Model.setKnob, K, "sources", {afkPay = 0, offlineRate = 1, offlineCapH = {free = 99}})
	if ok then return false, "setKnob(K, 'sources', ...) was accepted" end
	if not string.find(tostring(err), "owner-fixed", 1, true) then return false, tostring(err) end
	if K.sources.afkPay ~= 1 or K.sources.offlineRate ~= 0.25 or K.sources.offlineCapH.free ~= 4 then
		return false, "sources changed despite the error"
	end
	-- a sibling that is not owner-fixed stays settable, and so does the sensitivity analysis with {owner = true}
	local okSibling = pcall(Model.setKnob, K, "sources.storyFirstMin", 4)
	local okOwner = pcall(Model.setKnob, K, "sources", K.sources, {owner = true})
	return okSibling and okOwner and K.sources.storyFirstMin == 4, "sibling " .. tostring(okSibling) .. ", owner " .. tostring(okOwner)
end)

test("setknob_owner_fixed_list_refused", function()
	-- the list is the guard itself: emptying it would unlock every owner-fixed knob, so even {owner = true} is refused
	local K = Model.knobs()
	for _, args in {{"ownerFixed", {}}, {"ownerFixed.1", "x"}, {"ownerFixed", {}, {owner = true}}, {"ownerFixed.2", "x", {owner = true}}} do
		local ok, err = pcall(Model.setKnob, K, args[1], args[2], args[3])
		if ok then return false, args[1] .. " was accepted" end
		if not string.find(tostring(err), "owner-fixed", 1, true) then return false, args[1] .. ": " .. tostring(err) end
	end
	return #K.ownerFixed == 4 and K.ownerFixed[1] == "sources.afkPay", "the list changed despite the errors"
end)

test("setknob_integer_segments", function()
	local K = Model.knobs()
	Model.setKnob(K, "sources.crew.1.min", 10)
	Model.setKnob(K, "sources.crew.3.hours", 9)
	Model.setKnob(K, "training.lineTier.2", 5)
	if not (K.sources.crew[1].min == 10 and K.sources.crew[3].hours == 9 and K.training.lineTier[2] == 5) then
		return false, "array knobs were not set"
	end
	if K.sources.crew[2].min ~= 40 then return false, "the wrong element was set" end
	for _, path in {"sources.crew.4.min", "sources.crew.0.min", "rebirth.1.x", "sources.crew.1.nope"} do
		local ok, err = pcall(Model.setKnob, K, path, 1)
		if ok then return false, path .. " was accepted" end
		if not string.find(tostring(err), path, 1, true) then return false, "message lacks the path: " .. tostring(err) end
	end
	return true
end)

test("scenarios_apply_cleanly", function()
	for i, sc in Model.knobs().scenarios do
		local K = Model.knobs()
		local n = 0
		for path, value in sc.set do
			n += 1
			local ok, err = pcall(Model.setKnob, K, path, value)
			if not ok then return false, "scenario " .. i .. " (" .. tostring(sc.name) .. "): " .. tostring(err) end
			local node = K
			for _, seg in string.split(path, ".") do node = node[tonumber(seg) or seg] end
			if node ~= value then return false, "scenario " .. i .. ": " .. path .. " reads " .. tostring(node) end
		end
		if n == 0 then return false, "scenario " .. i .. " sets nothing" end
	end
	return #Model.knobs().scenarios == 6
end)

-- 3. stage list ---------------------------------------------------------------------------------------------------

local function stageList()
	local K = Model.knobs()
	return Model.stages(StoryArcs, K), K
end

test("stages_count", function()
	local st = stageList()
	if #st ~= 93 then return false, "stages " .. #st end
	local want = {6, 4, 3, 3, 6, 4, 4, 7, 6, 6, 6, 3, 10, 5, 5, 5, 5, 5}
	local per = {}
	for i, s in st do
		per[s.arc] = (per[s.arc] or 0) + 1
		if s.index ~= i then return false, "index " .. s.index .. " at position " .. i end
	end
	if #per ~= 18 then return false, "arcs " .. #per end
	for a = 1, 18 do
		if per[a] ~= want[a] then return false, "arc " .. a .. " has " .. tostring(per[a]) end
	end
	return true
end)

test("stages_boss_last", function()
	local st = stageList()
	local bosses, perArc = 0, {}
	for i, s in st do
		if s.isBoss then
			bosses += 1
			perArc[s.arc] = (perArc[s.arc] or 0) + 1
			local nxt = st[i + 1]
			if nxt and nxt.arc == s.arc then return false, "boss of arc " .. s.arc .. " is not last" end
		end
	end
	for a = 1, 18 do
		if perArc[a] ~= 1 then return false, "arc " .. a .. " has " .. tostring(perArc[a]) .. " bosses" end
	end
	return bosses == 18, "bosses " .. bosses
end)

test("stages_special_listed", function()
	local st = stageList()
	local specials = {}
	for i, s in st do
		if s.special ~= nil then
			if s.special ~= "survival" then return false, "stage " .. i .. " special = " .. tostring(s.special) end
			table.insert(specials, i)
		end
	end
	if #specials ~= 1 or specials[1] ~= 58 then return false, "specials: " .. table.concat(specials, ",") end
	local a, b = st[58], st[65]
	if not (a.arc == 12 and a.id == 3 and a.name == "The Light Admiral" and a.isBoss) then return false, "stage 58 is not arc 12 Id 3" end
	if not (b.arc == 13 and b.id == 7 and b.name == "The Light Admiral") then return false, "stage 65 is not arc 13 Id 7" end
	return b.special == nil and not b.isBoss, "stage 65 must be a normal stage"
end)

test("stages_bands", function()
	local st = stageList()
	for i, s in st do
		local want = if i <= 13 then 1 elseif i <= 43 then 2 elseif i <= 68 then 3 else 4
		if s.band ~= want then return false, "stage " .. i .. " band " .. tostring(s.band) .. ", want " .. want end
		if s.newWorld ~= (i >= 69) then return false, "stage " .. i .. " newWorld " .. tostring(s.newWorld) end
	end
	return true
end)

test("stages_follow_knob_bands", function()
	-- the stage-to-band mapping reads K.bands and K.paradiseLastArc, not constants: with owner-set edges it moves
	local K = Model.knobs()
	Model.setKnob(K, "bands", {{arcs = {1, 2}}, {arcs = {3, 9}}, {arcs = {10, 13}}, {arcs = {14, 18}}}, {owner = true})
	Model.setKnob(K, "paradiseLastArc", 12)
	local st = Model.stages(StoryArcs, K)
	return st[10].band == 1 and st[11].band == 2 and st[58].newWorld == false and st[59].newWorld == true,
		"band(10) " .. tostring(st[10].band) .. ", band(11) " .. tostring(st[11].band)
end)

-- 4. value curve: income, prices, rewards (P2.2) ---------------------------------------------------------------------

test("income_section14", function()
	local K = Model.knobs()
	if Model.income(K, 1) ~= 5 then return false, "income(1) = " .. tostring(Model.income(K, 1)) end
	-- {arc, §14's rounded figure, exact 5 * 2.6^(arc-1)}
	for _, row in {{5, 230, 228.49}, {10, 27e3, 27148}, {13, 480e3, 477145}, {18, 57e6, 5.669e7}} do
		local arc, quoted, exact = row[1], row[2], row[3]
		local v = Model.income(K, arc)
		if not near(v, 5 * 2.6 ^ (arc - 1), 1e-12) then return false, "arc " .. arc .. ": " .. v end
		if math.abs(v / quoted - 1) > 0.02 then return false, "arc " .. arc .. " is not within 2% of " .. quoted .. ": " .. v end
		if math.abs(v / exact - 1) > 0.001 then return false, "arc " .. arc .. " is not " .. exact .. ": " .. v end
	end
	Model.setKnob(K, "nominal.g", 2)
	return near(Model.income(K, 4), 40, 1e-12), "income follows nominal.g"
end)

test("upgrade_shape", function()
	local K = Model.knobs()
	local s = Model.upgradeShape(K)
	if not near(s.r, 360 ^ (1 / 39), 1e-12) or math.abs(s.r - 1.162910) > 1e-6 then return false, "r = " .. tostring(s.r) end
	if s.c1 ~= 0.5 or s.Lmax ~= 40 then return false, "c1 " .. tostring(s.c1) .. ", Lmax " .. tostring(s.Lmax) end
	if not near(Model.upgradeCost(K, 1), 0.5, 1e-9) then return false, "cost(1) = " .. Model.upgradeCost(K, 1) end
	if not near(Model.upgradeCost(K, 40), 180, 1e-9) then return false, "cost(40) = " .. Model.upgradeCost(K, 40) end
	-- the shape follows the knobs
	Model.setKnob(K, "prices.upgradeMaxLevel", 3)
	Model.setKnob(K, "prices.upgradeMaxMin", 8)
	Model.setKnob(K, "prices.upgradeL1Min", 2)
	local t = Model.upgradeShape(K)
	return near(t.r, 2, 1e-12) and t.Lmax == 3 and near(Model.upgradeCost(K, 3), 8, 1e-12), "r = " .. tostring(t.r)
end)

test("cost_sum_closed_form_equals_loop", function()
	local r = 360 ^ (1 / 39)
	for _, c in {{0.5, 1.162910, 40}, {2, 1.05, 7}, {1, 1, 3}, {0.5, 1.162910, 0}} do
		local c1, ratio, n = c[1], c[2], c[3]
		local loop = 0
		for i = 1, n do loop += c1 * ratio ^ (i - 1) end
		local got = Model.costSum(c1, ratio, n)
		if not near(got, loop, 1e-12) then return false, string.format("(%g, %g, %d): %.15g vs loop %.15g", c1, ratio, n, got, loop) end
	end
	local base = Model.costSum(0.5, r, 40)
	return math.abs(base - 1281.8) < 0.5, "base value " .. tostring(base) .. " (want about 1281.8 min = 21.4 h per line)"
end)

test("levels_for_inverts_cost_sum", function()
	local r = 360 ^ (1 / 39)
	for _, c in {{0.5, r}, {2, 1.05}, {2.5, 1}} do -- c1 is not 1 in the r = 1 case, or minutes / c1 could not be told from minutes
		for n = 0, 40 do
			local back = Model.levelsFor(c[1], c[2], Model.costSum(c[1], c[2], n))
			if math.abs(back - n) > 1e-9 then return false, string.format("c1 %g, r %g, n %d: levelsFor gives %.12g", c[1], c[2], n, back) end
		end
	end
	-- continuous: half a level's cost buys part of a level
	local part = Model.levelsFor(0.5, r, 0.25)
	return part > 0.4 and part < 0.6, "levelsFor(0.5, r, 0.25) = " .. tostring(part)
end)

test("round_price_2sig", function()
	for _, c in {{12345, 12000}, {987, 990}, {99500, 100000}, {1.04e14, 1.0e14}, {10, 10}, {1000, 1000}, {150, 150},
		{12500, 13000}, {12499, 12000}, {1.2246e12, 1.2e12}, {99, 99}, {5, 5}, {20, 20}} do
		local got = Model.roundPrice(c[1])
		if not near(got, c[2], 1e-12) then return false, c[1] .. " -> " .. tostring(got) .. ", want " .. c[2] end
	end
	return Model.roundPrice(0) == 0, "roundPrice(0) = " .. tostring(Model.roundPrice(0))
end)

-- every reward kind with an argument where it needs one
local rewardKinds = {{"storyFirst"}, {"storyRepeat"}, {"bossFirst"}, {"dungeonFloor", 1}, {"dungeonFloor", 40}, {"crew", 1},
	{"crew", 3}, {"crew", 8}, {"fishCast"}, {"streakDay", 1}, {"streakDay", 7}}

test("price_and_reward_minutes_are_g_free", function()
	local ref = Model.knobs()
	for _, g in {1.8, 2.2, 2.6} do
		local K = Model.knobs()
		Model.setKnob(K, "nominal.g", g)
		for arc = 1, 18 do
			for _, minutes in {0.5, 10, 180, 360} do
				-- priceBeli is minutes x 60 x income, rounded to 2 significant digits (half a step is at most 5%)
				local beli = Model.priceBeli(K, minutes, arc)
				local exact = minutes * 60 * Model.income(K, arc)
				if beli ~= Model.roundPrice(exact) then return false, "g " .. g .. " arc " .. arc .. ": priceBeli is not roundPrice(minutes x 60 x income)" end
				local back = beli / (60 * Model.income(K, arc))
				if math.abs(back / minutes - 1) > 0.05 then return false, string.format("g %g arc %d: %g min came back as %g", g, arc, minutes, back) end
			end
			for _, kk in rewardKinds do
				local m = Model.rewardMinutes(K, kk[1], arc, kk[2])
				local want = Model.rewardMinutes(ref, kk[1], 1, kk[2])
				if m ~= want then return false, string.format("%s(%s) at g %g arc %d: %s vs %s", kk[1], tostring(kk[2]), g, arc, tostring(m), tostring(want)) end
			end
		end
	end
	return true
end)

test("reward_minutes_section14", function()
	local K = Model.knobs()
	local want = {
		{"storyFirst", nil, 3}, {"storyRepeat", nil, 20 / 60}, {"bossFirst", nil, 15},
		{"dungeonFloor", 1, 1.05}, {"dungeonFloor", 10, 1.5}, {"dungeonFloor", 40, 3},
		{"crew", 1, 12}, {"crew", 3, 40}, {"crew", 8, 72},
		{"fishCast", nil, 4 / 60}, {"streakDay", 1, 10}, {"streakDay", 7, 70},
	}
	for _, w in want do
		local m = Model.rewardMinutes(K, w[1], 5, w[2])
		if not near(m, w[3], 1e-12) then return false, w[1] .. "(" .. tostring(w[2]) .. ") = " .. tostring(m) .. ", want " .. w[3] end
	end
	for _, bad in {{"nope"}, {"crew", 2}, {"dungeonFloor"}, {"streakDay"}} do
		local ok, err = pcall(Model.rewardMinutes, K, bad[1], 1, bad[2])
		if ok then return false, bad[1] .. "(" .. tostring(bad[2]) .. ") was accepted" end
		if not string.find(tostring(err), "rewardMinutes", 1, true) then return false, "message lacks the function name: " .. tostring(err) end
	end
	-- the knobs drive it: one cast at 5 s is 5/60 min, a 6-minute first clear is 6
	Model.setKnob(K, "sources.fishCastSec", 5)
	Model.setKnob(K, "sources.storyFirstMin", 6)
	return near(Model.rewardMinutes(K, "fishCast", 1), 5 / 60, 1e-12) and Model.rewardMinutes(K, "storyFirst", 1) == 6
end)

-- visit every {min, beli} leaf of a price or reward table; returns the count, the largest and the smallest beli, and where
local function walkBeli(node, path, acc)
	if type(node.beli) == "number" then
		acc.n += 1
		if node.beli > acc.max then acc.max, acc.maxAt = node.beli, path end
		if node.beli < acc.min then acc.min, acc.minAt = node.beli, path end
		if node.min == nil then acc.bad = path end
		return acc
	end
	for k, v in node do
		if type(v) == "table" then walkBeli(v, path .. "." .. tostring(k), acc) end
	end
	return acc
end

test("price_table_range", function()
	local K = Model.knobs()
	local prices = Model.priceTable(K)
	for arc = 1, 18 do
		local row = prices[arc]
		if not row then return false, "no row for arc " .. arc end
		local gear = 0
		for _ in row.gearShop do gear += 1 end
		if #row.upgrade ~= 40 or gear ~= 6 then return false, "arc " .. arc .. ": " .. #row.upgrade .. " upgrade levels, " .. gear .. " gear prices" end
		if not (row.restock and row.rebirth and row.robuxPack) then return false, "arc " .. arc .. " lacks restock, rebirth or robuxPack" end
		if row.rebirth.min ~= 360 or row.restock.min ~= 10 or row.robuxPack.min ~= 120 then return false, "arc " .. arc .. " minutes" end
	end
	local p = walkBeli(prices, "price", {n = 0, max = 0, min = math.huge})
	if p.n ~= 18 * (40 + 6 + 3) then return false, "price entries " .. p.n end
	if p.bad then return false, p.bad .. " has no minutes" end
	if p.max >= 1e15 then return false, "a price reaches " .. p.max .. " at " .. p.maxAt end
	-- the base maximum is the rebirth at arc 18: 360 min x 60 x 5.669e7 = 1.2246e12, which 2 significant digits make 1.2e12
	if p.maxAt ~= "price.18.rebirth" or not near(p.max, 1.2e12, 1e-9) then return false, "largest price " .. p.max .. " at " .. p.maxAt end
	if prices[1].upgrade[1].beli ~= 150 or prices[1].gearShop.Common.beli ~= 1500 then return false, "arc 1 upgrade 1 / Common gear" end

	local rewards = Model.rewardTable(K)
	local r = walkBeli(rewards, "reward", {n = 0, max = 0, min = math.huge})
	-- per arc: 4 plain + 5 dungeon floors + 3 crew missions + 7 streak days = 19 (the exact count: a dropped entry must fail)
	if r.n ~= 18 * 19 then return false, "reward entries " .. r.n .. ", want " .. 18 * 19 end
	if r.bad then return false, r.bad .. " has no minutes" end
	if r.min < K.checks.minReward then return false, "a reward is only " .. r.min .. " at " .. r.minAt end
	-- the base minimum is one cast at arc 1: 4 s x 5 Beli/s = 20 (rewards are not rounded: Beli is fractional inside, §3)
	if r.minAt ~= "reward.1.fishCast" or not near(r.min, 20, 1e-12) then return false, "smallest reward " .. r.min .. " at " .. r.minAt end
	if r.max >= 1e15 then return false, "a reward reaches " .. r.max end
	return near(rewards[1].storyFirst.beli, 900, 1e-12) and rewards[1].storyFirst.min == 3,
		"storyFirst at arc 1: " .. tostring(rewards[1].storyFirst.beli)
end)

test("gear_shop_minutes_pinned", function()
	-- §14, pinned exactly: a typo in one rarity must fail here, not hide inside a range check
	local K = Model.knobs()
	local want = {Common = 5, Uncommon = 10, Rare = 20, Epic = 40, Legendary = 90, Mythical = 180}
	local n = 0
	for rarity, minutes in K.prices.gearShopMin do
		n += 1
		if want[rarity] ~= minutes then return false, rarity .. " = " .. tostring(minutes) .. " in the knobs" end
	end
	if n ~= 6 then return false, "gearShopMin has " .. n .. " rarities" end
	local prices = Model.priceTable(K)
	for arc = 1, 18 do
		for rarity, minutes in want do
			local entry = prices[arc].gearShop[rarity]
			if not entry or entry.min ~= minutes then return false, "arc " .. arc .. " " .. rarity .. ": " .. tostring(entry and entry.min) end
			if entry.beli ~= Model.priceBeli(K, minutes, arc) then return false, "arc " .. arc .. " " .. rarity .. " beli " .. entry.beli end
		end
	end
	return true
end)

test("upgrade_table_matches_cost", function()
	-- the table is built by a second expression of the same formula, so pin it to upgradeCost for every arc and level
	local K = Model.knobs()
	local prices = Model.priceTable(K)
	for arc = 1, 18 do
		for level = 1, 40 do
			local entry, cost = prices[arc].upgrade[level], Model.upgradeCost(K, level)
			if not near(entry.min, cost, 1e-12) then return false, string.format("arc %d level %d: table %.12g, upgradeCost %.12g", arc, level, entry.min, cost) end
			if entry.beli ~= Model.priceBeli(K, cost, arc) then return false, string.format("arc %d level %d: beli %g", arc, level, entry.beli) end
		end
	end
	return true
end)

test("reward_table_matches_reward_minutes", function()
	-- every entry is rewardMinutes(...) and its Beli is minutes x 60 x income; the entry count is exact (18 arcs x 19)
	local K = Model.knobs()
	local rewards = Model.rewardTable(K)
	local count = 0
	local function check(arc, entry, kind, arg, label)
		count += 1
		local minutes = Model.rewardMinutes(K, kind, arc, arg)
		if not entry then return label .. " is missing" end
		if entry.min ~= minutes then return string.format("%s: min %s, rewardMinutes %s", label, tostring(entry.min), tostring(minutes)) end
		if not near(entry.beli, minutes * 60 * Model.income(K, arc), 1e-12) then return label .. ": beli " .. tostring(entry.beli) end
		return nil
	end
	for arc = 1, 18 do
		local row = rewards[arc]
		local bad
		for _, kind in {"storyFirst", "storyRepeat", "bossFirst", "fishCast"} do
			bad = bad or check(arc, row[kind], kind, nil, "arc " .. arc .. " " .. kind)
		end
		for _, floor in {1, 10, 25, 50, 100} do
			bad = bad or check(arc, row.dungeonFloor[floor], "dungeonFloor", floor, "arc " .. arc .. " dungeonFloor " .. floor)
		end
		for _, mission in K.sources.crew do
			bad = bad or check(arc, row.crew[mission.hours], "crew", mission.hours, "arc " .. arc .. " crew " .. mission.hours)
		end
		for day = 1, 7 do
			bad = bad or check(arc, row.streakDay[day], "streakDay", day, "arc " .. arc .. " streakDay " .. day)
		end
		if bad then return false, bad end
	end
	local walked = walkBeli(rewards, "reward", {n = 0, max = 0, min = math.huge})
	return count == 18 * 19 and walked.n == count, "checked " .. count .. " entries, the table holds " .. walked.n
end)

-- 5. gacha: exact wait chains, the fold, the best-rarity distribution (P2.3) ------------------------------------------
-- Pinned values are the plan's prototype, reproduced by two independent reviews. A mismatch means the recurrence differs
-- from the plan's: report it, never re-pin.

local TOP = {"Legendary", "Mythical", "Secret"}
local ALL_TIERS = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"}

test("chain_no_luck_no_pity_mean", function()
	-- with a pity too far away to matter and no luck, the wait is geometric: mean 1/p
	local c = Model.tierChain(Model.knobs(), 0.02, 10 ^ 6, 0, false)
	return math.abs(c.mean - 50) <= 1e-6, string.format("mean %.12g", c.mean)
end)

test("chain_pity_only_mean", function()
	local c = Model.tierChain(Model.knobs(), 0.02, 50, 0, false)
	local want = (1 - 0.98 ^ 50) / 0.02
	return near(c.mean, want, 1e-9) and math.abs(c.mean - 31.7915) < 5e-5, string.format("mean %.12g, want %.12g", c.mean, want)
end)

test("chain_pmf_sums_to_one", function()
	local g = Model.gacha(Model.knobs())
	for _, tier in TOP do
		local c = g[tier]
		if c.S[0] ~= 1 then return false, tier .. ": S(0) = " .. tostring(c.S[0]) end
		local sum = 0
		for n = 1, #c.pmf do
			sum += c.pmf[n]
			if c.S[n] > c.S[n - 1] then return false, string.format("%s: S(%d) = %.15g > S(%d) = %.15g", tier, n, c.S[n], n - 1, c.S[n - 1]) end
		end
		if math.abs(sum - 1) > 1e-12 then return false, string.format("%s: sum of pmf = %.17g", tier, sum) end
	end
	return true
end)

test("chain_pity_at_exactly_H", function()
	-- the H-th roll is forced: the wait is at most H, and the whole remaining mass lands on it
	local K = Model.knobs()
	local g = Model.gacha(K)
	for _, tier in TOP do
		local c, H = g[tier], K.hardPity[tier]
		if #c.pmf ~= H then return false, tier .. ": #pmf = " .. #c.pmf .. ", want " .. H end
		if c.S[H] ~= 0 then return false, tier .. ": S(H) = " .. tostring(c.S[H]) end
		if not (c.S[H - 1] > 0 and c.pmf[H] == c.S[H - 1]) then
			return false, string.format("%s: pmf(H) = %.15g, S(H-1) = %.15g", tier, c.pmf[H], c.S[H - 1])
		end
	end
	return true
end)

test("chain_luck_at_pity", function()
	local K = Model.knobs()
	local top, zero = Model.luck(K, 49, 50), Model.luck(K, 0, 50)
	return math.abs(top - (1 + 2 * (49 / 50) ^ 2)) < 1e-12 and math.abs(top - 2.9208) < 1e-12 and zero == 1,
		string.format("luck(49, 50) = %.15g, luck(0, 50) = %.15g", top, zero)
end)

test("chain_base_values", function()
	-- {tier, mean (rel 5e-4: the pins are the plan's 4-5 significant digits), p10, p50, p90 (exact)} in rolls; the chains are this-tier-or-better waits
	local g = Model.gacha(Model.knobs())
	for _, row in {{"Secret", 1368.4, 210, 1244, 2864}, {"Mythical", 127.8, 21, 119, 260}, {"Legendary", 24.89, 4, 23, 50}} do
		local ws = Model.waitStats(g[row[1]], 25.5)
		if math.abs(ws.mean / row[2] - 1) > 5e-4 then return false, string.format("%s mean %.8g, want %g", row[1], ws.mean, row[2]) end
		if ws.p10 ~= row[3] or ws.p50 ~= row[4] or ws.p90 ~= row[5] then
			return false, string.format("%s p10/p50/p90 = %s/%s/%s, want %d/%d/%d", row[1], tostring(ws.p10), tostring(ws.p50), tostring(ws.p90), row[3], row[4], row[5])
		end
	end
	return true
end)

test("chain_bracket", function()
	-- the fold's re-runs with the higher tiers at luck x1 and x3: a bracket around the folded mean (not a bound)
	local g = Model.gacha(Model.knobs())
	local m, b = g.Mythical.mean, g.bracket.Mythical
	if not (b.lo < m and m < b.hi) then return false, string.format("Mythical %.6g outside %.6g..%.6g", m, b.lo, b.hi) end
	if math.abs(b.lo - 119.3) > 0.05 or math.abs(b.hi - 130.6) > 0.05 then return false, string.format("bracket %.6g..%.6g, want 119.3..130.6", b.lo, b.hi) end
	local l, bl = g.Legendary.mean, g.bracket.Legendary
	return bl.lo < l and l < bl.hi, string.format("Legendary %.6g outside %.6g..%.6g", l, bl.lo, bl.hi)
end)

test("wait_days", function()
	local g = Model.gacha(Model.knobs())
	local ws = Model.waitStats(g.Mythical, 25.5)
	if not near(ws.meanDays, g.Mythical.mean / 25.5, 1e-12) or math.abs(ws.meanDays - 5.01) > 0.005 then return false, "meanDays " .. ws.meanDays end
	if not (near(ws.p10Days, ws.p10 / 25.5, 1e-12) and near(ws.p50Days, ws.p50 / 25.5, 1e-12) and near(ws.p90Days, ws.p90 / 25.5, 1e-12)) then
		return false, "quantile days are not rolls / 25.5"
	end
	if ws.pOver[10] ~= g.Mythical.S[255] or math.abs(ws.pOver[10] - 0.1256) > 1e-4 then return false, "pOver[10] = " .. tostring(ws.pOver[10]) end
	local n = 0
	for X, v in ws.pOver do
		n += 1
		local idx = math.floor(X * 25.5)
		local want = if idx >= 260 then 0 else g.Mythical.S[idx]
		if v ~= want then return false, "pOver[" .. X .. "] = " .. tostring(v) .. ", want " .. tostring(want) end
	end
	if n ~= 10 then return false, "pOver has " .. n .. " entries" end
	-- Secret pity = H_S / R = 3000 / 25.5 = 117.6 days: still possible to be dry at 90 days, never at 120
	local s = Model.waitStats(g.Secret, 25.5)
	return math.abs(#g.Secret.pmf / 25.5 - 117.6) < 0.05 and s.pOver[90] > 0 and s.pOver[120] == 0,
		string.format("Secret pity %.4g days, pOver[90] %s, pOver[120] %s", #g.Secret.pmf / 25.5, tostring(s.pOver[90]), tostring(s.pOver[120]))
end)

test("wait_days_float_edge", function()
	-- 90 days x 2.3 rolls a day is exactly 207 rolls, but 2.3 * 90 is 206.99999999999997 in floating point: the day must not lose a roll
	local g = Model.gacha(Model.knobs())
	local ws = Model.waitStats(g.Mythical, 2.3)
	if 2.3 * 90 >= 207 then return false, "the probe no longer lands below 207: " .. string.format("%.17g", 2.3 * 90) end
	return ws.pOver[90] == g.Mythical.S[207] and ws.pOver[90] ~= g.Mythical.S[206],
		string.format("pOver[90] = %.12g, S(207) = %.12g, S(206) = %.12g", ws.pOver[90], g.Mythical.S[207], g.Mythical.S[206])
end)

test("exact_tier_wait", function()
	-- exact-tier pulls: the tier-or-better rate minus the next tier's tier-or-better rate
	local g = Model.gacha(Model.knobs())
	local myth = Model.exactTierWait(g, "Mythical")
	if math.abs(myth / 141.0 - 1) > 0.005 or math.abs(myth / 25.5 - 5.53) > 0.005 then return false, string.format("Mythical %.6g rolls = %.4g days", myth, myth / 25.5) end
	local legPerDay = 4 * 25.5 / Model.exactTierWait(g, "Legendary") -- 4 categories
	if not near(legPerDay, 4 * 25.5 * (1 / g.Legendary.mean - 1 / g.Mythical.mean), 1e-12) or math.abs(legPerDay - 3.30) > 0.005 then
		return false, string.format("Legendary %.6g a day", legPerDay)
	end
	return near(Model.exactTierWait(g, "Secret"), g.Secret.mean, 1e-12), "Secret exact wait " .. Model.exactTierWait(g, "Secret")
end)

test("best_monotone", function()
	local K = Model.knobs()
	local g = Model.gacha(K)
	for category in K.firstRoll do
		local prev
		for i = 0, 800 do
			local N = i / 2
			local b = Model.bestAtLeast(K, g, category, N)
			for t, tier in ALL_TIERS do
				local v = b[tier]
				if type(v) ~= "number" or v ~= v or v < 0 or v > 1 then return false, string.format("%s N %g %s = %s", category, N, tier, tostring(v)) end
				if t > 1 and v > b[ALL_TIERS[t - 1]] + 1e-12 then return false, string.format("%s N %g: %s %.15g > %s", category, N, tier, v, ALL_TIERS[t - 1]) end
				if prev and v < prev[tier] - 1e-12 then return false, string.format("%s %s falls from N %g to %g", category, tier, N - 0.5, N) end
			end
			prev = b
		end
	end
	return true
end)

test("best_lower_tiers_exact", function()
	local K = Model.knobs()
	local g = Model.gacha(K)
	if math.abs(g.lowerShare.Rare - 0.26154) > 1e-5 or math.abs(g.lowerShare.Epic - 0.08205) > 1e-5 then
		return false, string.format("s' Rare %.6g, Epic %.6g", g.lowerShare.Rare, g.lowerShare.Epic)
	end
	for category in K.firstRoll do
		-- N = 0: empty slots count as Common
		local zero = Model.bestAtLeast(K, g, category, 0)
		for t, tier in ALL_TIERS do
			if zero[tier] ~= (if t == 1 then 1 else 0) then return false, category .. " N 0 " .. tier .. " = " .. tostring(zero[tier]) end
		end
		-- N = 50: Legendary pity, so every tier up to Legendary is certain
		local fifty = Model.bestAtLeast(K, g, category, 50)
		for t = 1, 5 do
			if fifty[ALL_TIERS[t]] ~= 1 then return false, category .. " N 50 " .. ALL_TIERS[t] .. " = " .. tostring(fifty[ALL_TIERS[t]]) end
		end
		-- fractional N interpolates linearly; it is never rounded
		local b10, b11, mid = Model.bestAtLeast(K, g, category, 10), Model.bestAtLeast(K, g, category, 11), Model.bestAtLeast(K, g, category, 10.5)
		for _, tier in ALL_TIERS do
			if not near(mid[tier], (b10[tier] + b11[tier]) / 2, 1e-12) then return false, category .. " N 10.5 " .. tier .. " is not the midpoint" end
		end
	end
	-- N = 10, below the floors: 1 - S_L(10) (1 - s')^10, s' = 25.5/97.5 (Rare), 8/97.5 (Epic); top tiers 1 - S_T(10)
	local b = Model.bestAtLeast(K, g, "Style", 10)
	local sL = g.Legendary.S[10]
	if not near(b.Rare, 1 - sL * (1 - 25.5 / 97.5) ^ 10, 1e-12) then return false, "Style N 10 Rare = " .. b.Rare end
	if not near(b.Epic, 1 - sL * (1 - 8 / 97.5) ^ 10, 1e-12) then return false, "Style N 10 Epic = " .. b.Epic end
	for _, tier in TOP do
		if not near(b[tier], 1 - g[tier].S[10], 1e-12) then return false, "Style N 10 " .. tier .. " = " .. b[tier] end
	end
	-- the first-roll floors (§14), from N >= 1: Fruit Rare, the others Uncommon
	local fruit, style = Model.bestAtLeast(K, g, "Fruit", 1), Model.bestAtLeast(K, g, "Style", 1)
	if fruit.Rare ~= 1 or fruit.Epic >= 1 then return false, "Fruit N 1: Rare " .. fruit.Rare .. ", Epic " .. fruit.Epic end
	return style.Uncommon == 1 and style.Rare < 1, "Style N 1: Uncommon " .. style.Uncommon .. ", Rare " .. style.Rare
end)

-- 6. player types: sessions, income-hours, roll supply (P2.4) ----------------------------------------------------------
-- Pinned values are the plan's, reproduced by reviewers (income-hours 11.0 / 5.6 / 9.9 / 1.6; supply 30.5 / 25.5 / 10.375 / 7.583).
-- A mismatch means the formula differs from the plan's: report it, never re-pin.

local TYPE_NAMES = {"active", "regular", "idler", "casual"}
local CATEGORIES = {"Fruit", "Style", "Weapon", "Bloodline"}

local function absnear(a, b, tol)
	return math.abs(a - b) <= tol
end

test("active_play_multiplier", function()
	local K = Model.knobs()
	local base = Model.schedule(K, "active").activeMult
	if not absnear(base, 1.8, 1e-12) or base < 1.5 or base > 2 then return false, "activeMult " .. tostring(base) .. " (want 1.8, inside 1.5..2)" end
	for _, name in TYPE_NAMES do
		if Model.schedule(K, name).activeMult ~= base then return false, name .. " has a different multiplier" end
	end
	-- FishAutoCast: the cooldown drops to 4 s, 1 + 4/4 = 2.0; an unowned perk (level 0) changes nothing
	local auto = Model.schedule(K, "active", {FishAutoCast = 1}).activeMult
	if not absnear(auto, 2.0, 1e-12) then return false, "FishAutoCast: " .. tostring(auto) end
	if Model.schedule(K, "active", {FishAutoCast = 0}).activeMult ~= base then return false, "FishAutoCast at level 0 changed it" end
	-- a 1 s cooldown is floored at 3 s: 1 + 4/3 = 2.33 (outside §3's band: the code floor conflicts with the spec), and so is FishAutoCast on 3 s
	local fast = Model.knobs()
	Model.setKnob(fast, "sources.fishCooldownSec", 1)
	local floored = Model.schedule(fast, "active").activeMult
	if not absnear(floored, 1 + 4 / 3, 1e-12) or not absnear(floored, 2.3333, 1e-4) then return false, "1 s cooldown: " .. tostring(floored) end
	Model.setKnob(fast, "sources.fishCooldownSec", 3)
	local autoFloor = Model.schedule(fast, "active", {FishAutoCast = 1}).activeMult
	return absnear(autoFloor, 1 + 4 / 3, 1e-12), "FishAutoCast on a 3 s cooldown: " .. tostring(autoFloor)
end)

test("income_hours_match_section5", function()
	local K = Model.knobs()
	-- {type, the plan's income-hours a day (abs 1e-9), §5's paper estimate (within 10%)}
	for _, row in {{"active", 11.0, 11}, {"regular", 5.6, 5.5}, {"idler", 9.9, 9.9}, {"casual", 1.6, 1.6}} do
		local h = Model.schedule(K, row[1]).incomeHours
		if not absnear(h, row[2], 1e-9) then return false, string.format("%s: %.12g, want %g", row[1], h, row[2]) end
		if math.abs(h / row[3] - 1) > 0.10 then return false, row[1] .. " is not within 10% of §5's " .. row[3] end
	end
	-- AFK pays afkPay x the job (owner-fixed; only the sensitivity analysis moves it): 8 AFK hours at 0.5 pay 4
	local half = Model.knobs()
	Model.setKnob(half, "sources.afkPay", 0.5, {owner = true})
	local idler = Model.schedule(half, "idler").incomeHours
	if not absnear(idler, 0.9 + 4 + 1, 1e-9) then return false, "afkPay 0.5: idler " .. tostring(idler) .. ", want 5.9" end
	-- FishAutoCast raises the active part only: regular 2 h x 2.0 + 2 h offline
	local auto = Model.schedule(K, "regular", {FishAutoCast = 1}).incomeHours
	return absnear(auto, 4 + 2, 1e-9), "regular with FishAutoCast: " .. tostring(auto) .. ", want 6"
end)

test("offline_exactly_quarter_capped", function()
	local K = Model.knobs()
	-- {gap hours, cap key, income-hours}: min(gap, cap) x 0.25, caps 4 / 8 / 12 h (§3)
	for _, c in {{2, nil, 0.5}, {10, nil, 1.0}, {10, "vip", 2.0}, {20, "vipPlus", 3.0}, {0, nil, 0}, {3, "free", 0.75}, {100, "vip", 2.0}} do
		local got = Model.offlinePay(K, c[1], c[2])
		if not absnear(got, c[3], 1e-12) then return false, string.format("offlinePay(%g, %s) = %.12g, want %g", c[1], tostring(c[2]), got, c[3]) end
	end
	local ok, err = pcall(Model.offlinePay, K, 5, "gold")
	if ok then return false, "an unknown cap key was accepted" end
	if not string.find(tostring(err), "offlinePay", 1, true) then return false, "message lacks the function name: " .. tostring(err) end
	-- the knob drives it (the sensitivity analysis moves it with {owner = true})
	Model.setKnob(K, "sources.offlineRate", 0.5, {owner = true})
	return absnear(Model.offlinePay(K, 2), 1.0, 1e-12), "offlineRate 0.5: " .. tostring(Model.offlinePay(K, 2))
end)

test("extra_income_listed", function()
	local K = Model.knobs()
	for _, row in {{"active", 2.4}, {"regular", 2.4}, {"idler", 1.2}, {"casual", 1.2}} do
		local s = Model.schedule(K, row[1])
		if not absnear(s.crewHours, row[2], 1e-9) then return false, row[1] .. " crewHours " .. tostring(s.crewHours) .. ", want " .. row[2] end
		if not absnear(s.streakHoursAvg, 40 / 60, 1e-12) or not absnear(s.streakHoursAvg, 0.6667, 5e-5) then return false, "streakHoursAvg " .. tostring(s.streakHoursAvg) end
		if not absnear(s.totalIncomeHours, s.incomeHours + row[2] + 40 / 60, 1e-9) then return false, row[1] .. " totalIncomeHours " .. tostring(s.totalIncomeHours) end
	end
	-- the mission follows the gap: the longest one that fits; none when the gap is shorter than the shortest (nothing runs while online)
	local C = Model.knobs()
	C.types.gap55 = {activeH = 2, afkH = 0, gaps = 4}     -- gap (24 - 2) / 4 = 5.5 h: the 3 h mission, 4 x 40 min
	C.types.gap2 = {activeH = 2, afkH = 20, gaps = 1}     -- gap 2 h: the 1 h mission, 12 min
	C.types.gap05 = {activeH = 1, afkH = 22.5, gaps = 1}  -- gap 0.5 h: nothing
	C.types.gap8 = {activeH = 8, afkH = 0, gaps = 1}      -- gap 16 h: the 8 h mission, never two
	for _, row in {{"gap55", 160 / 60}, {"gap2", 12 / 60}, {"gap05", 0}, {"gap8", 72 / 60}} do
		local got = Model.schedule(C, row[1]).crewHours
		if not absnear(got, row[2], 1e-9) then return false, row[1] .. " crewHours " .. tostring(got) .. ", want " .. row[2] end
	end
	-- the crew minutes come from the knobs (rewardMinutes)
	Model.setKnob(C, "sources.crew.3.min", 90)
	return absnear(Model.schedule(C, "regular").crewHours, 2 * 90 / 60, 1e-9), "regular with a 90 min mission: " .. tostring(Model.schedule(C, "regular").crewHours)
end)

test("supply_table", function()
	local K = Model.knobs()
	local keys = {"streak", "challenges", "playtime", "battlePass", "activeDrops", "afkTrickle", "gems"}
	-- the plan's table, per category per day: streak, challenges, playtime, Battle Pass, fishing + dungeons, AFK trickle, gems, total
	local want = {
		active  = {4, 11, 6, 2, 5, 0, 2.5, 30.5},
		regular = {4, 11, 4, 2, 2, 0, 2.5, 25.5},
		idler   = {4, 2.75, 1.0, 0.5, 0.5, 1, 0.625, 10.375},
		casual  = {4, 11 / 6, 2 / 3, 1 / 3, 1 / 3, 0, 5 / 12, 91 / 12},
	}
	for _, name in TYPE_NAMES do
		local r, w, sum = Model.schedule(K, name).rolls, want[name], 0
		for i, key in keys do
			if type(r[key]) ~= "number" or not absnear(r[key], w[i], 1e-9) then return false, string.format("%s %s = %s, want %.6g", name, key, tostring(r[key]), w[i]) end
			sum += r[key]
		end
		if not absnear(r.total, sum, 1e-12) or not absnear(r.total, w[8], 1e-3) then return false, string.format("%s total %.6g, want %.6g", name, r.total, w[8]) end
	end
	local reg = Model.schedule(K, "regular").rolls
	-- §14's regular player: streak 4, challenges 11, playtime 4 (of 6), BP 2, fishing + dungeons 2, gems 2.5; total about 25 (+-10%)
	return math.abs(reg.total / 25 - 1) <= 0.10 and reg.playtime <= 6, "regular total " .. reg.total
end)

test("afk_never_outrolls_active", function()
	-- §2/§7: h hours of AFK get no more rolls than h hours of active play, and the AFK trickle is capped
	local K = Model.knobs()
	for _, h in {1, 2, 4, 8, 12} do
		K.types.afkProbe = {activeH = 0, afkH = h, gaps = 1}
		K.types.activeProbe = {activeH = h, afkH = 0, gaps = 1}
		local afk, act = Model.schedule(K, "afkProbe").rolls, Model.schedule(K, "activeProbe").rolls
		if afk.total > act.total then return false, string.format("h = %d: AFK %.4g rolls > active %.4g", h, afk.total, act.total) end
		if afk.afkTrickle > K.supply.afkTrickle.full then return false, string.format("h = %d: trickle %.4g is above its cap", h, afk.afkTrickle) end
		if afk.playtime ~= 0 or afk.gems ~= 0 or afk.challenges ~= 0 then return false, "h = " .. h .. ": AFK hours earned active-scaled rolls" end
	end
	return true
end)

test("session_layout", function()
	local K = Model.knobs()
	if table.concat(Model.TYPES, ",") ~= "active,regular,idler,casual" then return false, "TYPES = " .. table.concat(Model.TYPES, ",") end
	-- {type, onlineH, sessionH, gapH}: onlineH = activeH + afkH, sessionH = onlineH / gaps, gapH = (24 - onlineH) / gaps
	for _, row in {{"active", 5, 2.5, 9.5}, {"regular", 2, 1, 11}, {"idler", 8.5, 8.5, 15.5}, {"casual", 1 / 3, 1 / 3, 24 - 1 / 3}} do
		local s = Model.schedule(K, row[1])
		if not (absnear(s.onlineH, row[2], 1e-12) and absnear(s.sessionH, row[3], 1e-12) and absnear(s.gapH, row[4], 1e-12)) then
			return false, string.format("%s: online %.6g, session %.6g, gap %.6g", row[1], s.onlineH, s.sessionH, s.gapH)
		end
		if not absnear(s.gaps * (s.sessionH + s.gapH), 24, 1e-9) then return false, row[1] .. ": sessions plus gaps do not fill the day" end
	end
	local reg = Model.schedule(K, "regular")
	local d1, d2 = reg.sessionStarts(1), reg.sessionStarts(2)
	if #d1 ~= 2 or d1[1] ~= 0 or d1[2] ~= 1 then return false, "regular day 1: " .. table.concat(d1, ",") end
	if #d2 ~= 2 or d2[1] ~= 2 or d2[2] ~= 3 then return false, "regular day 2: " .. table.concat(d2, ",") end
	local act3, cas3 = Model.schedule(K, "active").sessionStarts(3), Model.schedule(K, "casual").sessionStarts(3)
	if #act3 ~= 2 or act3[1] ~= 10 or act3[2] ~= 12.5 then return false, "active day 3: " .. table.concat(act3, ",") end
	if #cas3 ~= 1 or not absnear(cas3[1], 2 / 3, 1e-12) then return false, "casual day 3: " .. table.concat(cas3, ",") end
	-- each session plays its active minutes first, then its AFK minutes: the idler's first 30 minutes are active (§2: online but idle)
	local idler = Model.schedule(K, "idler")
	if not idler.isActive(8.5 + 0.4) or idler.isActive(8.5 + 0.6) then return false, "idler isActive(8.9) / (9.1)" end
	if not (idler.isActive(0) and idler.isActive(0.49) and not idler.isActive(0.5) and not idler.isActive(8.4)) then return false, "idler day 1 edges" end
	-- no AFK: every minute is active
	for _, name in {"active", "regular", "casual"} do
		local s = Model.schedule(K, name)
		for i = 0, 100 do
			if not s.isActive(i * 0.37) then return false, name .. " is not active at u = " .. i * 0.37 end
		end
	end
	-- two sessions, each with half the active hours first: 4 online hours, sessions of 2 h with 0.5 h active (day 2 starts at u = 4 and 6)
	K.types.mixed = {activeH = 1, afkH = 3, gaps = 2}
	local mixed = Model.schedule(K, "mixed")
	for _, c in {{0.4, true}, {0.6, false}, {2.4, true}, {2.6, false}, {4.4, true}, {4.6, false}, {6.4, true}, {6.6, false}} do
		if mixed.isActive(c[1]) ~= c[2] then return false, "mixed isActive(" .. c[1] .. ") = " .. tostring(mixed.isActive(c[1])) end
	end
	local ok, err = pcall(Model.schedule, K, "nope")
	return not ok and string.find(tostring(err), "nope", 1, true) ~= nil, "unknown type: " .. tostring(err)
end)

test("day_events", function()
	local K = Model.knobs()
	local reg = Model.schedule(K, "regular")
	-- the event of this kind at u (within 1e-6), or nil
	local function at(events, u, kind)
		for _, e in events do
			if e.kind == kind and math.abs(e.u - u) < 1e-6 then return e end
		end
		return nil
	end
	local function rollsAre(e, n)
		for _, c in CATEGORIES do
			if e.rolls[c] ~= n then return false end
		end
		for c in e.rolls do
			if not table.find(CATEGORIES, c) then return false end
		end
		return true
	end
	-- day 1: nothing before the first gap except the streak, claimed at the end of the first session (u = 1-)
	local d1 = Model.dayEvents(K, reg, 1)
	local early = {}
	for _, e in d1 do
		if e.u < 1 then table.insert(early, e) end
	end
	if #early ~= 1 or early[1].kind ~= "streak" or early[1].u < 1 - 1e-6 or early[1].incomeMin ~= 10 or not rollsAre(early[1], 1) then
		return false, "day 1 before u = 1: " .. #early .. " events"
	end
	local off1, crew1 = at(d1, 1, "offline"), at(d1, 1, "crew")
	if #d1 ~= 3 or not off1 or not crew1 or off1.u ~= 1 or not absnear(off1.incomeMin, 60, 1e-9) or not absnear(crew1.incomeMin, 72, 1e-9) then
		return false, "day 1 has " .. #d1 .. " events; offline and crew at u = 1 missing or wrong"
	end
	if not (rollsAre(off1, 0) and rollsAre(crew1, 0)) then return false, "offline and crew pay no rolls, in every category" end
	-- day 2: offline + crew at u = 2 and u = 3, and the streak of day 2 (20 min, 2 rolls) at u = 2
	local d2 = Model.dayEvents(K, reg, 2)
	if #d2 ~= 5 then return false, "day 2 has " .. #d2 .. " events" end
	local streak2 = at(d2, 2, "streak")
	if not (streak2 and streak2.incomeMin == 20 and rollsAre(streak2, 2)) then return false, "day 2 streak" end
	for _, u in {2, 3} do
		local o, c = at(d2, u, "offline"), at(d2, u, "crew")
		if not (o and c and absnear(o.incomeMin, 60, 1e-9) and absnear(c.incomeMin, 72, 1e-9)) then return false, "day 2 offline/crew at u = " .. u end
	end
	if at(d2, 3, "streak") then return false, "the streak is paid at the first session only" end
	-- the plan's day-2 income: 216 active (2 h x 60 x 1.8) + 120 offline + 144 crew + 20 streak = 500
	local lumps = 0
	for _, e in d2 do lumps += e.incomeMin end
	if not absnear(reg.activeH * 60 * reg.activeMult + lumps, 500, 1e-9) then return false, "day 2 income " .. (reg.activeH * 60 * reg.activeMult + lumps) end
	-- the 7-day cycle wraps BEFORE rewardMinutes (which does not wrap): day 8 pays day 1 again
	for _, c in {{7, 70, 7}, {8, 10, 1}, {9, 20, 2}, {14, 70, 7}, {15, 10, 1}} do
		local s = at(Model.dayEvents(K, reg, c[1]), reg.sessionStarts(c[1])[1], "streak")
		if not (s and s.incomeMin == c[2] and rollsAre(s, c[3])) then return false, string.format("day %d streak: %s min, want %d", c[1], tostring(s and s.incomeMin), c[2]) end
	end
	-- every type: events are in order of u and inside the day's online window
	for _, name in TYPE_NAMES do
		local s = Model.schedule(K, name)
		for day = 1, 9 do
			local prev = -1
			for _, e in Model.dayEvents(K, s, day) do
				if e.u < prev or e.u < (day - 1) * s.onlineH or e.u >= day * s.onlineH then return false, string.format("%s day %d: event at u = %.9g is out of order or outside the day", name, day, e.u) end
				prev = e.u
			end
		end
		-- days 2..8 are a whole streak cycle: the lump payments average out to the schedule's offline + crew + streak hours
		local mins, streakRolls = 0, 0
		for day = 2, 8 do
			for _, e in Model.dayEvents(K, s, day) do
				mins += e.incomeMin
				streakRolls += e.rolls.Fruit
			end
		end
		local lumpHours = s.totalIncomeHours - s.activeH * s.activeMult - s.afkH * K.sources.afkPay
		if not absnear(mins / 7 / 60, lumpHours, 1e-9) then return false, string.format("%s: lumps average %.9g h, schedule says %.9g h", name, mins / 7 / 60, lumpHours) end
		if not absnear(streakRolls / 7, s.rolls.streak, 1e-9) then return false, string.format("%s: streak rolls average %.9g, schedule says %.9g", name, streakRolls / 7, s.rolls.streak) end
		-- day 1 has no lump in the first 8 online minutes (the first boss), and they are active play; the income itself
		-- (29.4 = 8 x 1.8 + 5 first clears x 3) is pinned on the trajectory by day1_first_session_income (P2.7)
		for _, e in Model.dayEvents(K, s, 1) do
			if e.u <= 8 / 60 then return false, name .. " is paid at u = " .. e.u .. " on day 1" end
		end
		if not s.isActive(8 / 60) then return false, name .. ": the first 8 minutes are not active" end
	end
	-- a one-session day: the idler's day 1 holds only the streak, at the end of its session
	local idler1 = Model.dayEvents(K, Model.schedule(K, "idler"), 1)
	return #idler1 == 1 and idler1[1].kind == "streak" and idler1[1].u < 8.5 and idler1[1].u > 8.5 - 1e-6, "idler day 1 has " .. #idler1 .. " events"
end)

test("is_active_session_starts_float", function()
	-- an AFK type with non-dyadic hours: at day 10 session 2, u = 8.5499999999999989 and u % 0.45 = 0.4499999999999993, just
	-- below sessionH, so a plain "u % sessionH < active" called the session start AFK
	local K = Model.knobs()
	K.types.nonDyadic = {activeH = 0.1, afkH = 0.8, gaps = 2}
	local s = Model.schedule(K, "nonDyadic")
	for day = 1, 10 do
		for j, u in s.sessionStarts(day) do
			if not s.isActive(u) then return false, string.format("day %d session %d starts AFK at u = %.17g", day, j, u) end
			if s.isActive(u + s.sessionH - 1e-6) then return false, string.format("day %d session %d: the AFK tail reads active", day, j) end
		end
	end
	return true
end)

test("crew_fit_epsilon", function()
	local K = Model.knobs()
	K.types.exact8 = {activeH = 8, afkH = 0, gaps = 2} -- gap (24 - 8) / 2 = 8 h: the 8 h mission fits exactly
	local s = Model.schedule(K, "exact8")
	if s.gapH ~= 8 or not absnear(s.crewHours, 2 * 72 / 60, 1e-12) then return false, "8 h gap: gapH " .. s.gapH .. ", crewHours " .. s.crewHours end
	local crew2 = 0
	for _, e in Model.dayEvents(K, s, 2) do
		if e.kind == "crew" then crew2 += e.incomeMin end
	end
	if not absnear(crew2, 144, 1e-9) then return false, "8 h gap: day 2 crew pays " .. crew2 .. " min, want 2 x 72" end
	-- float noise of 1e-12 h on the mission length (a computed knob) still fits; 1e-6 h too long does not (the 3 h mission then)
	Model.setKnob(K, "sources.crew.3.hours", 8 + 1e-12)
	local noisy = Model.schedule(K, "exact8").crewHours
	if not absnear(noisy, 2 * 72 / 60, 1e-12) then return false, "an 8 + 1e-12 h mission in an 8 h gap: crewHours " .. noisy end
	Model.setKnob(K, "sources.crew.3.hours", 8 + 1e-6)
	local long = Model.schedule(K, "exact8").crewHours
	return absnear(long, 2 * 40 / 60, 1e-12), "an 8 + 1e-6 h mission in an 8 h gap: crewHours " .. long
end)

test("schedule_guards", function()
	local K = Model.knobs()
	K.types.gaps0 = {activeH = 2, afkH = 0, gaps = 0}
	K.types.gapsHalf = {activeH = 2, afkH = 0, gaps = 1.5}
	K.types.online0 = {activeH = 0, afkH = 0, gaps = 1}
	K.types.online25 = {activeH = 20, afkH = 5, gaps = 1}
	for _, name in {"gaps0", "gapsHalf", "online0", "online25"} do
		local ok, err = pcall(Model.schedule, K, name)
		if ok then return false, name .. " was accepted" end
		if not string.find(tostring(err), name, 1, true) then return false, name .. ": the message lacks the type: " .. tostring(err) end
	end
	-- onlineH = 24 is allowed: no gap, so no offline or crew pay, and each day after the first pays only its streak
	K.types.allDay = {activeH = 24, afkH = 0, gaps = 1}
	local s = Model.schedule(K, "allDay")
	if s.gapH ~= 0 or s.crewHours ~= 0 or not absnear(s.incomeHours, 24 * 1.8, 1e-9) then
		return false, string.format("allDay: gapH %s, crewHours %s, incomeHours %s", tostring(s.gapH), tostring(s.crewHours), tostring(s.incomeHours))
	end
	local d2 = Model.dayEvents(K, s, 2)
	return #d2 == 1 and d2[1].kind == "streak" and d2[1].u == 24, "allDay day 2 has " .. #d2 .. " events"
end)

test("day_guards", function()
	local K = Model.knobs()
	local reg = Model.schedule(K, "regular")
	for _, day in {0, -1, 0.5, 1.5} do
		local ok1, e1 = pcall(reg.sessionStarts, day)
		local ok2, e2 = pcall(Model.dayEvents, K, reg, day)
		if ok1 or ok2 then return false, "day " .. day .. " was accepted (sessionStarts " .. tostring(ok1) .. ", dayEvents " .. tostring(ok2) .. ")" end
		for _, err in {e1, e2} do
			if not string.find(tostring(err), "day must be", 1, true) then return false, "day " .. day .. ": " .. tostring(err) end
		end
	end
	return #reg.sessionStarts(1) == 2 and #Model.dayEvents(K, reg, 3) == 5, "whole days no longer work"
end)

-- 7. power components: training, build, gear, legacy, Rebirth Shop (P2.5) ---------------------------------------------
-- k = 0.08 in the training tests (the plan's test value; P2.7 solves the real k). Pinned values are the plan's; a mismatch
-- means the formula differs from the plan's: report it, never re-pin.

local function powerKnobs()
	local K = Model.knobs()
	Model.setKnob(K, "training.k", 0.08)
	return K
end

-- the minutes that buy every level of every training line
local function maxOutMinutes(K)
	local s = Model.upgradeShape(K)
	return 2 * K.training.linesPerAxis * Model.costSum(s.c1, s.r, s.Lmax)
end

-- d trainingLog / d ln T by central difference in ln T
local function trainingSlope(K, T)
	local h = 1e-4
	return (Model.trainingLog(K, T * math.exp(h)) - Model.trainingLog(K, T * math.exp(-h))) / (2 * h)
end

test("training_compounds_not_adds", function()
	local K = powerKnobs()
	local step = Model.lineLog(K, 11) - Model.lineLog(K, 10)
	if not near(step, math.log(1.08), 1e-12) then return false, string.format("lineLog(11) - lineLog(10) = %.15g, want ln 1.08", step) end
	if Model.lineLog(K, 0) ~= 0 then return false, "lineLog(0) = " .. Model.lineLog(K, 0) end
	-- trainingLog is n lines' lineLog at the even split: 3 x lineLog(levelsFor(T / 6)) = 3 x level x ln 1.08
	local s = Model.upgradeShape(K)
	for _, T in {5, 120, 900, 4000} do
		local level = Model.levelsFor(s.c1, s.r, T / 6)
		local got = Model.trainingLog(K, T)
		if not near(got, 3 * Model.lineLog(K, level), 1e-12) or not near(got, 3 * level * math.log(1.08), 1e-12) then
			return false, string.format("trainingLog(%g) = %.15g, want %.15g", T, got, 3 * level * math.log(1.08))
		end
	end
	-- an unsolved k (false) is an error that names it, never a silent number
	local ok, err = pcall(Model.trainingLog, Model.knobs(), 100)
	return not ok and string.find(tostring(err), "training.k not solved", 1, true) ~= nil, "unsolved k: " .. tostring(err)
end)

test("training_local_slope_exact", function()
	local K = powerKnobs()
	local s, n = Model.upgradeShape(K), K.training.linesPerAxis
	local alpha = Model.trainingExponent(K)
	if not near(alpha, 3 * math.log(1.08) / math.log(s.r), 1e-12) then return false, "trainingExponent = " .. alpha end
	for _, T in {10, 153, 902, 3000} do
		if T * 1.001 >= maxOutMinutes(K) then return false, T .. " is not below the max-out cost" end
		local y = (T / (2 * n)) * (s.r - 1) / s.c1
		local slope, want = trainingSlope(K, T), alpha * y / (1 + y)
		if math.abs(slope - want) > 1e-6 then return false, string.format("T %g: slope %.10g, want alpha y/(1+y) = %.10g", T, slope, want) end
	end
	return true
end)

test("training_slope_near_alpha", function()
	local K = powerKnobs()
	local s, n = Model.upgradeShape(K), K.training.linesPerAxis
	local alpha = Model.trainingExponent(K)
	if not absnear(alpha, 3 * math.log(1.08) / math.log(1.16291), 1e-4) then return false, "alpha = " .. alpha end
	local T49 = 2 * n * 49 * s.c1 / (s.r - 1) -- y = 49
	if not absnear(T49, 902.3, 0.05) then return false, "y = 49 at T = " .. T49 end
	local top = maxOutMinutes(K) * math.exp(-2e-4) -- the central difference stays below the max-out kink
	for i = 0, 200 do
		local T = T49 * (top / T49) ^ (i / 200)
		local slope = trainingSlope(K, T)
		if slope < 0.98 * alpha - 1e-6 or slope > alpha + 1e-6 then return false, string.format("T %g: slope %.6g, alpha %.6g", T, slope, alpha) end
	end
	return true
end)

test("more_minutes_never_lowers_power", function()
	local K = powerKnobs()
	if Model.trainingLog(K, 0) ~= 0 then return false, "trainingLog(0) = " .. Model.trainingLog(K, 0) end
	local top, prev = 2 * maxOutMinutes(K), -1
	for i = 0, 2000 do
		local v = Model.trainingLog(K, top * i / 2000)
		if v ~= v or v < prev then return false, string.format("trainingLog falls at T = %g", top * i / 2000) end
		prev = v
	end
	local cap = 3 * 40 * math.log(1.08)
	return near(Model.trainingLog(K, top), cap, 1e-12) and near(Model.trainingLog(K, maxOutMinutes(K) * 1.01), cap, 1e-12),
		string.format("saturates at %.15g, want n Lmax ln(1 + k) = %.15g", Model.trainingLog(K, top), cap)
end)

test("water_fill_matches_closed_form", function()
	local K = powerKnobs()
	local s, full = Model.upgradeShape(K), maxOutMinutes(K)
	local weights, wsum = {}, 0
	for j = 1, 37 do
		weights[j] = 1 + (j * 7) % 11
		wsum += weights[j]
	end
	for _, T in {50, 900, 3000, 2 * full} do
		local tr, leftover = Model.newTraining(K), 0
		if #tr.lines ~= 6 or tr.minutes ~= 0 then return false, "newTraining: " .. #tr.lines .. " lines, " .. tostring(tr.minutes) .. " min" end
		for j = 1, 37 do
			leftover += Model.spend(K, tr, T * weights[j] / wsum, 3)
		end
		local got, want = Model.trainingLogOf(K, tr), Model.trainingLog(K, T)
		if math.abs(got - want) > 1e-9 then return false, string.format("T %g: water-fill %.12g, closed form %.12g", T, got, want) end
		if not absnear(tr.minutes, math.min(T, full), 1e-6) or not absnear(leftover, math.max(0, T - full), 1e-6) then
			return false, string.format("T %g: invested %.9g, leftover %.9g", T, tr.minutes, leftover)
		end
	end
	local function levelsAre(tr, want, label)
		for _, line in tr.lines do
			local w = want(line)
			if not absnear(line.level, w, 1e-9) then return false, string.format("%s: %s tier %d at %.9g, want %.9g", label, line.axis, line.tier, line.level, w) end
		end
		return true
	end
	-- only tier 1 open: all of it goes to the two T1 lines (Combat Manual, Iron Will), half each
	local t1 = Model.newTraining(K)
	Model.spend(K, t1, 300, 1)
	local ok, why = levelsAre(t1, function(line) return if line.tier == 1 then Model.levelsFor(s.c1, s.r, 150) else 0 end, "tier 1 only")
	if not ok then return false, why end
	-- lowest first: with the T1 lines at 2, a small amount raises only the four others; more then raises all six together
	local uneven = Model.newTraining(K)
	for _, line in uneven.lines do
		if line.tier == 1 then line.level = 2 end
	end
	local small = 2 * Model.costSum(s.c1, s.r, 2) -- half of what lifting the four others to level 2 costs
	Model.spend(K, uneven, small, 3)
	ok, why = levelsAre(uneven, function(line) return if line.tier == 1 then 2 else Model.levelsFor(s.c1, s.r, small / 4) end, "small spend")
	if not ok then return false, why end
	Model.spend(K, uneven, 1000, 3)
	local total = 2 * Model.costSum(s.c1, s.r, 2) + small + 1000
	return levelsAre(uneven, function() return Model.levelsFor(s.c1, s.r, total / 6) end, "large spend")
end)

test("kept_t1_levels", function()
	local K = powerKnobs()
	local s = Model.upgradeShape(K)
	local tr = Model.newTraining(K)
	for _, line in tr.lines do
		line.level = if line.tier == 1 then 10.7 else 9
	end
	local function check(kept, t1Level, label)
		local t1Lines = 0
		for _, line in kept.lines do
			if line.tier == 1 then t1Lines += 1 end
			if line.level ~= (if line.tier == 1 then t1Level else 0) then return label .. ": " .. line.axis .. " tier " .. line.tier .. " at " .. line.level end
		end
		if t1Lines ~= 2 then return label .. ": " .. t1Lines .. " T1 lines" end
		if not absnear(kept.minutes, 2 * Model.costSum(s.c1, s.r, t1Level), 1e-9) then return label .. ": kept minutes " .. kept.minutes end
		return nil
	end
	local bad = check(Model.keptT1(K, tr), 2, "keepT1Frac 0.25") -- floor(0.25 x 10.7) = 2
	if bad then return false, bad end
	for _, line in tr.lines do
		if line.level ~= (if line.tier == 1 then 10.7 else 9) then return false, "keptT1 changed its input" end
	end
	bad = check(Model.keptT1(K, tr, 1), 10.7, "frac 1 passed in (the shop's KeepT1Upgrades)") -- the whole line, not floor(10.7)
	if bad then return false, bad end
	Model.setKnob(K, "rebirth.keepT1Frac", 1) -- the scenario "KeepT1Upgrades owned"
	bad = check(Model.keptT1(K, tr), 10.7, "rebirth.keepT1Frac 1")
	return bad == nil, bad
end)

test("build_ladder_ratios", function()
	-- the ladder is binding; §4's "all Secret about 3.6x" does not follow from it (4.10x) and is reported in P2.13
	local K = Model.knobs()
	local function L(tier) return Model.ladderLog(K, tier) end
	for _, c in {
		{"all Mythical over all Epic", math.exp(4 * (L("Mythical") - L("Epic"))), 2.4115, (1.62 / 1.30) ^ 4},
		{"one slot Epic to Mythical", math.exp(L("Mythical") - L("Epic")), 1.2462, 1.62 / 1.30},
		{"one slot Rare to Mythical", math.exp(L("Mythical") - L("Rare")), 1.3846, 1.62 / 1.17},
		{"all Secret over all Epic", math.exp(4 * (L("Secret") - L("Epic"))), 4.1012, (1.85 / 1.30) ^ 4},
	} do
		if not absnear(c[2], c[3], 5e-5) or not near(c[2], c[4], 1e-12) then return false, string.format("%s = %.6g, want %g", c[1], c[2], c[3]) end
	end
	return L("Common") == 0, "ladderLog(Common) = " .. L("Common")
end)

test("higher_rarity_never_lowers_budget", function()
	local K = Model.knobs()
	for i = 2, 6 do
		local lo, hi = ALL_TIERS[i - 1], ALL_TIERS[i]
		if not (Model.ladderLog(K, hi) > Model.ladderLog(K, lo)) then return false, "ladder " .. hi .. " <= " .. lo end
		if not (Model.gearLadderLog(K, hi) > Model.gearLadderLog(K, lo)) then return false, "gear " .. hi .. " <= " .. lo end
	end
	if not (Model.ladderLog(K, "Secret") > Model.ladderLog(K, "Mythical")) then return false, "ladder Secret <= Mythical" end
	if Model.gearLadderLog(K, "Secret") ~= Model.gearLadderLog(K, "Mythical") then return false, "gear Secret is not gear Mythical" end
	-- the gear ladder interpolates geometrically from Common 1.00 to Mythical 1.25 (§4 gives only the ends)
	for tier, v in {Common = 1, Uncommon = 1.0456, Rare = 1.0934, Epic = 1.1433, Legendary = 1.1954, Mythical = 1.25} do
		local got = math.exp(Model.gearLadderLog(K, tier))
		if not absnear(got, v, 5e-5) then return false, string.format("gear %s = %.6g, want %g", tier, got, v) end
	end
	return true
end)

test("build_monotone_in_rolls", function()
	local K = Model.knobs()
	local g = Model.gacha(K)
	if Model.buildLog(K, g, {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}) ~= 0 then return false, "buildLog(N = 0) is not 0" end
	if Model.gearLog(K, g, 0) ~= 0 then return false, "gearLog(0) is not 0" end
	for _, category in CATEGORIES do
		local N, prev = {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}, -1
		for i = 0, 2400 do
			N[category] = i / 4
			local v = Model.buildLog(K, g, N)
			if v ~= v or v < prev - 1e-12 then return false, string.format("buildLog falls in %s at N = %g", category, i / 4) end
			prev = v
		end
	end
	local prev = -1
	for i = 0, 2400 do
		local v = Model.gearLog(K, g, i / 4)
		if v ~= v or v < prev - 1e-12 then return false, string.format("gearLog falls at N = %g", i / 4) end
		prev = v
	end
	-- past Mythical pity (260) every gear slot is Mythical for sure (gear Secret = Mythical): 4 x ln 1.25 exactly
	if not near(Model.gearLog(K, g, 600), 4 * math.log(1.25), 1e-12) then return false, "gearLog(600) = " .. Model.gearLog(K, g, 600) end
	local top = Model.buildLog(K, g, {Fruit = 600, Style = 600, Weapon = 600, Bloodline = 600})
	return top > 4 * math.log(1.62) and top < 4 * math.log(1.85), "buildLog(600) = " .. top .. ", want between all Mythical and all Secret"
end)

test("build_quantile", function()
	local K = Model.knobs()
	local g = Model.gacha(K)
	local function all(n) return {Fruit = n, Style = n, Weapon = n, Bloodline = n} end
	for _, n in {5, 25, 100} do
		local N = all(n)
		local p10, p90, E = Model.buildLogQuantile(K, g, N, 0.1), Model.buildLogQuantile(K, g, N, 0.9), Model.buildLog(K, g, N)
		if not (p10 <= E and E <= p90) then return false, string.format("N %d: p10 %.6g, E %.6g, p90 %.6g", n, p10, E, p90) end
	end
	-- N = 2: brute force over the joint distribution of the four categories' best tiers (7^4 combinations)
	local N = all(2)
	local pmf = {}
	for _, c in CATEGORIES do
		local best = Model.bestAtLeast(K, g, c, N[c])
		pmf[c] = {}
		for i, tier in ALL_TIERS do
			pmf[c][i] = best[tier] - (if i < #ALL_TIERS then best[ALL_TIERS[i + 1]] else 0)
		end
	end
	local function lnl(i) return math.log(K.ladder[ALL_TIERS[i]]) end
	local joint, total, mean = {}, 0, 0
	for a = 1, 7 do
		for b = 1, 7 do
			for c = 1, 7 do
				for d = 1, 7 do
					local p = pmf.Fruit[a] * pmf.Style[b] * pmf.Weapon[c] * pmf.Bloodline[d]
					local v = lnl(a) + lnl(b) + lnl(c) + lnl(d)
					if p > 0 then table.insert(joint, {v, p}) end
					total += p
					mean += p * v
				end
			end
		end
	end
	table.sort(joint, function(x, y) return x[1] < y[1] end)
	if not absnear(total, 1, 1e-12) then return false, "the joint distribution sums to " .. total end
	if not absnear(mean, Model.buildLog(K, g, N), 1e-12) then return false, string.format("joint mean %.15g, buildLog %.15g", mean, Model.buildLog(K, g, N)) end
	for _, q in {0.05, 0.1, 0.25, 0.5, 0.75, 0.9} do
		local cum, want = 0, nil
		for _, e in joint do
			cum += e[2]
			if cum >= q - 1e-12 then want = e[1]; break end
		end
		local got = Model.buildLogQuantile(K, g, N, q)
		if not absnear(got, want, 1e-12) then return false, string.format("N 2, q %g: %.12g, brute force %.12g", q, got, want) end
	end
	return true
end)

test("legacy_values", function()
	local K = Model.knobs()
	if Model.legacyLog(K, 0, false) ~= 0 then return false, "legacyLog(0, false) = " .. Model.legacyLog(K, 0, false) end
	if not near(Model.legacyLog(K, 1, false), math.log(1.3), 1e-12) then return false, "one rebirth is not ln 1.3" end
	local five, fiveP = math.exp(Model.legacyLog(K, 5, false)), math.exp(Model.legacyLog(K, 5, true))
	if not absnear(five, 3.71293, 5e-6) or not near(five, 1.3 ^ 5, 1e-12) then return false, "prestige 5: " .. five end
	if not absnear(fiveP, 4.26987, 5e-6) then return false, "prestige 5 + Paradise: " .. fiveP .. " (§14 about x4.3)" end
	-- credits only after prestige 5: rebirths 6 and 7 add no multiplier
	return Model.legacyLog(K, 7, true) == Model.legacyLog(K, 5, true) and Model.legacyLog(K, 6, false) == Model.legacyLog(K, 5, false),
		"legacyLog(7, true) = " .. Model.legacyLog(K, 7, true)
end)

local SHOP_FIELDS = {"dmgLog", "hpLog", "incomeMult", "jobMult", "crewMult", "fishCooldown", "rollsPerRebirth", "keepT1Frac", "autoUpgrade", "gemRolls"}

test("shop_effects_values", function()
	local K = Model.knobs()
	local neutral = {dmgLog = 0, hpLog = 0, incomeMult = 1, jobMult = 1, crewMult = 1, fishCooldown = 5, rollsPerRebirth = 5,
		keepT1Frac = 0.25, autoUpgrade = false, gemRolls = 0}
	local function sameAsNeutral(e, label)
		for _, f in SHOP_FIELDS do
			if e[f] ~= neutral[f] then return false, label .. ": " .. f .. " = " .. tostring(e[f]) .. ", want " .. tostring(neutral[f]) end
		end
		return true
	end
	-- nothing owned: every field is returned, at its neutral value
	local ok, why = sameAsNeutral(Model.shopEffects(K, {}), "nothing owned")
	if not ok then return false, why end
	local function eff(owned) return Model.shopEffects(K, owned) end
	local critBase = 1 + 0.05 * 0.75
	for _, c in {
		{"EternalStrength 3 dmgLog", eff({EternalStrength = 3}).dmgLog, math.log(1.15)},
		{"EternalVitality 2 hpLog", eff({EternalVitality = 2}).hpLog, math.log(1.10)},
		{"BeliMastery 2 incomeMult", eff({BeliMastery = 2}).incomeMult, 1.10},
		{"CriticalEye 1 dmgLog", eff({CriticalEye = 1}).dmgLog, math.log((1 + 0.06 * 0.75) / critBase)},
		{"CriticalEye 70 dmgLog (crit capped at 65%)", eff({CriticalEye = 70}).dmgLog, math.log((1 + 0.65 * 0.75) / critBase)},
		{"CriticalEye 60 dmgLog (reaches the cap)", eff({CriticalEye = 60}).dmgLog, math.log((1 + 0.65 * 0.75) / critBase)},
		{"DodgeMastery 1 hpLog", eff({DodgeMastery = 1}).hpLog, math.log(1 / 0.99)},
		{"DodgeMastery 70 hpLog (dodge capped at 55%)", eff({DodgeMastery = 70}).hpLog, math.log(1 / 0.45)},
		{"DefenseWall 1 hpLog", eff({DefenseWall = 1}).hpLog, math.log(1.02)},
		{"DefenseWall 1000 hpLog (reduction capped at 75%)", eff({DefenseWall = 1000}).hpLog, math.log(4)},
		{"separate multipliers", eff({EternalStrength = 2, CriticalEye = 1}).dmgLog, math.log(1.10) + math.log((1 + 0.06 * 0.75) / critBase)},
		{"JobEfficiency1 owned but unwired: jobMult", eff({JobEfficiency1 = 1}).jobMult, 1},
		{"CrewMaster owned but unwired: crewMult", eff({CrewMaster = 1}).crewMult, 1},
		{"FishAutoCast fishCooldown", eff({FishAutoCast = 1}).fishCooldown, 4},
		{"RerollFortune rollsPerRebirth", eff({RerollFortune = 1}).rollsPerRebirth, 6},
		{"KeepT1Upgrades keepT1Frac", eff({KeepT1Upgrades = 1}).keepT1Frac, 1},
		{"GemPack gemRolls", eff({GemPack = 1}).gemRolls, 3.75},
	} do
		if type(c[2]) ~= "number" or not absnear(c[2], c[3], 1e-12) then return false, string.format("%s = %s, want %.15g", c[1], tostring(c[2]), c[3]) end
	end
	if eff({AutoUpgrade = 1}).autoUpgrade ~= true then return false, "AutoUpgrade owned: autoUpgrade is not true" end
	-- items outside the power product and income change nothing
	ok, why = sameAsNeutral(eff({XPMastery = 5, AntiDodgeMastery = 5, SpeedDemon = 5, VeteranInstinct = 1, LuckyFisher = 1, BountyHunter = 1, HakiProdigy = 1}), "zero-effect items")
	if not ok then return false, why end
	-- the scenario "JobEfficiency wired": JE1 x 1/0.9, JE2 replaces it (1/0.75, never 1/(0.9 x 0.75)), CrewMaster x 1/0.75
	local W = Model.knobs()
	for _, sc in W.scenarios do
		if sc.name == "JobEfficiency wired" then
			for path, value in sc.set do Model.setKnob(W, path, value) end
		end
	end
	local je1, je2 = Model.shopEffects(W, {JobEfficiency1 = 1}), Model.shopEffects(W, {JobEfficiency1 = 1, JobEfficiency2 = 1})
	local crew = Model.shopEffects(W, {CrewMaster = 1})
	return near(je1.jobMult, 1 / 0.9, 1e-12) and near(je2.jobMult, 1 / 0.75, 1e-12) and near(crew.crewMult, 1 / 0.75, 1e-12),
		string.format("wired: JE1 %.6g, JE1 + JE2 %.6g, CrewMaster %.6g", je1.jobMult, je2.jobMult, crew.crewMult)
end)

test("shop_buy_greedy", function()
	local K = Model.knobs()
	local ctx = {alpha = 1.4, shares = {job = 0.5, fish = 0.3, crew = 0.1}, rollValue = 0, remainingRebirths = 0, keptT1Gain = 0}
	local function show(owned)
		local parts = {}
		for name, level in owned do table.insert(parts, name .. "=" .. tostring(level)) end
		table.sort(parts)
		return "{" .. table.concat(parts, ", ") .. "}"
	end
	local function holds(owned, want) -- owned is exactly want
		for name, level in owned do
			if want[name] ~= level then return false end
		end
		for name, level in want do
			if owned[name] ~= level then return false end
		end
		return true
	end
	-- alpha 1.4: alpha ln 1.05 / 15 beats EternalStrength's 0.5 ln 1.05 / 10 (whenever alpha > 0.75)
	local input = {}
	local o, left = Model.shopBuy(K, 15, input, ctx)
	if not holds(o, {BeliMastery = 1}) or left ~= 0 then return false, "15 credits at alpha 1.4: " .. show(o) .. ", left " .. left end
	if next(input) ~= nil then return false, "shopBuy changed its input" end
	o, left = Model.shopBuy(K, 10, {}, ctx)
	if not holds(o, {EternalStrength = 1}) or left ~= 0 then return false, "10 credits: " .. show(o) .. ", left " .. left end
	local low = table.clone(ctx)
	low.alpha = 0.7
	o, left = Model.shopBuy(K, 15, {}, low)
	if not holds(o, {EternalStrength = 1}) or left ~= 5 then return false, "15 credits at alpha 0.7: " .. show(o) .. ", left " .. left end
	-- plenty of credits, nothing for rolls or kept levels, no fish share: the six valued stacks go to their max, and nothing
	-- else is bought (unwired JE1/JE2/CrewMaster, the zero-effect items, GemPack, RerollFortune, KeepT1Upgrades, AutoUpgrade,
	-- FishAutoCast). A stack's 20 levels cost 20 x cost + 190 x step.
	local rich = {alpha = 1.4, shares = {job = 1, fish = 0, crew = 0}, rollValue = 0, remainingRebirths = 3, keptT1Gain = 0}
	o, left = Model.shopBuy(K, 1e5, {}, rich)
	local stacks = {EternalStrength = 20, EternalVitality = 20, BeliMastery = 20, CriticalEye = 20, DodgeMastery = 20, DefenseWall = 20}
	if not holds(o, stacks) then return false, "1e5 credits: " .. show(o) end
	local spent = 0
	for name in stacks do spent += 20 * K.rebirthShop[name].cost + 190 * K.rebirthShop[name].step end
	if spent ~= 18150 or not absnear(left, 1e5 - spent, 1e-9) then return false, "1e5 credits: spent " .. spent .. ", left " .. left end
	-- JobEfficiency2 needs JobEfficiency1: wired alone it is never bought; with JE1 wired both are, and JE2 replaces JE1
	local J = Model.knobs()
	Model.setKnob(J, "rebirthShop.JobEfficiency2.wired", true)
	o = Model.shopBuy(J, 1e5, {}, rich)
	if o.JobEfficiency2 ~= nil or o.JobEfficiency1 ~= nil then return false, "JE2 wired, JE1 not: " .. show(o) end
	Model.setKnob(J, "rebirthShop.JobEfficiency1.wired", true)
	o = Model.shopBuy(J, 1e5, {}, rich)
	if o.JobEfficiency1 ~= 1 or o.JobEfficiency2 ~= 1 or not near(Model.shopEffects(J, o).jobMult, 1 / 0.75, 1e-12) then return false, "JE1 and JE2 wired: " .. show(o) end
	-- worth <= 0 is never bought: from 62% crit, 3 CriticalEye levels reach the 65% cap and a 4th adds nothing
	local C = Model.knobs()
	Model.setKnob(C, "player.critChance", 0.62)
	o = Model.shopBuy(C, 1e5, {}, rich)
	if o.CriticalEye ~= 3 then return false, "CriticalEye from 62% crit: " .. tostring(o.CriticalEye) end
	-- rolls, kept levels and fish are bought once they are worth something; KeepT1Upgrades is worth nothing when the rule
	-- already keeps whole lines (the scenario "KeepT1Upgrades owned")
	local valued = {alpha = 1.4, shares = {job = 0.5, fish = 0.3, crew = 0.1}, rollValue = 0.01, remainingRebirths = 3, keptT1Gain = 0.5}
	o = Model.shopBuy(K, 1e5, {}, valued)
	if o.GemPack ~= 1 or o.RerollFortune ~= 1 or o.KeepT1Upgrades ~= 1 or o.FishAutoCast ~= 1 then return false, "valued perks: " .. show(o) end
	if o.AutoUpgrade ~= nil or o.CrewMaster ~= nil then return false, "AutoUpgrade or unwired CrewMaster bought: " .. show(o) end
	local KT = Model.knobs()
	Model.setKnob(KT, "rebirth.keepT1Frac", 1)
	if Model.shopBuy(KT, 1e5, {}, valued).KeepT1Upgrades ~= nil then return false, "KeepT1Upgrades bought while whole lines are kept anyway" end
	-- 50 credits, a roll worth 0.1: GemPack (0.375 / 50) beats BeliMastery (1.4 ln 1.05 / 15)
	local roll = table.clone(valued)
	roll.rollValue = 0.1
	o, left = Model.shopBuy(K, 50, {}, roll)
	if not holds(o, {GemPack = 1}) or left ~= 0 then return false, "50 credits, roll worth 0.1: " .. show(o) end
	-- ties break by name: two exact copies of EternalStrength named AAA and ZZZ
	local T = Model.knobs()
	T.rebirthShop.AAA = table.clone(T.rebirthShop.EternalStrength)
	T.rebirthShop.ZZZ = table.clone(T.rebirthShop.EternalStrength)
	o = Model.shopBuy(T, 10, {}, ctx)
	if not holds(o, {AAA = 1}) then return false, "tie of AAA, EternalStrength, ZZZ: " .. show(o) end
	o = Model.shopBuy(T, 10, {AAA = 20}, ctx)
	return holds(o, {AAA = 20, EternalStrength = 1}), "tie of EternalStrength and ZZZ: " .. show(o)
end)

-- P2.5 review, folded into P2.6: gear has no first-roll floor, shopBuy validates its shares, newTraining checks t1LinesPerAxis

test("gear_no_first_roll_floor", function()
	-- After ONE roll a gear slot is Common 44% of the time: the build categories get a first-roll floor (Rare, Uncommon), gear
	-- does not. The expected value comes from the weights alone, not through gearLog: with one roll the luck is x1 and no pity
	-- applies, so P(roll >= T) = (weights of T and above) / 100, and gearLog = 4 slots x the sum over T = Uncommon..Secret of
	-- (ln l_T - ln l_T-1) x P(>= T) on the geometric gear ladder (Common 1.00 .. Mythical 1.25, Secret = Mythical, so its step is 0).
	-- That sum is 0.174052. The model gives 0.175659 (+0.9%): its Legendary and Mythical chains fold the higher tiers in at their
	-- long-run rate (P2.3 Ruling), which on roll 1 gives P(>= Legendary) = 0.02 + 1/127.83 = 0.0278 instead of 0.025 (and 0.00523
	-- instead of 0.005 for Mythical). So the independent sum is checked within 2%, and the exactness comes from the second check:
	-- gear at one roll equals the build path with a Common floor, which is no floor at all. P2.6 reports the difference.
	local K = Model.knobs()
	local weights = {44, 28, 17.5, 8, 2.0, 0.45, 0.05}
	for i, tier in ALL_TIERS do
		if K.weights[tier] ~= weights[i] then return false, tier .. " weight is " .. tostring(K.weights[tier]) end
	end
	local want = 0
	for T = 2, 7 do
		local pAtLeast = 0
		for j = T, 7 do pAtLeast += weights[j] / 100 end
		if T == 2 and not near(pAtLeast, 0.56, 1e-12) then return false, "P(one roll >= Uncommon) = " .. pAtLeast end
		want += (if T <= 6 then math.log(1.25) / 5 else 0) * pAtLeast
	end
	want *= 4
	if not absnear(want, 0.174052, 1e-6) then return false, string.format("the independent sum is %.9g, the brief's 0.174052", want) end
	local g = Model.gacha(K)
	local got = Model.gearLog(K, g, 1)
	if math.abs(got - want) > 0.02 * want then return false, string.format("gearLog(1) = %.9g, independent sum %.9g (within 2%%)", got, want) end
	-- exact: a build category whose first-roll floor is Common (nothing is raised) rolls once exactly as a gear slot does
	local F = Model.knobs()
	Model.setKnob(F, "firstRoll.Fruit", "Common")
	local best, exact = Model.bestAtLeast(F, g, "Fruit", 1), 0
	for T = 2, 7 do
		exact += (if T <= 6 then math.log(1.25) / 5 else 0) * best[ALL_TIERS[T]]
	end
	exact *= 4
	return absnear(got, exact, 1e-12), string.format("gearLog(1) = %.12g, the same roll with no floor %.12g", got, exact)
end)

test("shop_buy_shares_validated", function()
	local K = Model.knobs()
	local function buy(shares)
		return pcall(Model.shopBuy, K, 1000, {}, {alpha = 1.4, shares = shares, rollValue = 0, remainingRebirths = 0, keptT1Gain = 0})
	end
	-- job + fish + crew > 1 would make the income <= 0, ln return NaN and every item be silently refused
	local ok, err = buy({job = 0.6, fish = 0.3, crew = 0.2})
	if ok or not string.find(tostring(err), "ctx.shares", 1, true) then return false, "sum 1.1: " .. tostring(err) end
	ok, err = buy({job = 1, fish = 0.5, crew = 0})
	if ok then return false, "sum 1.5 did not error" end
	-- a negative share is just as wrong, even when the sum is fine
	ok, err = buy({job = 0.5, fish = -0.1, crew = 0.2})
	if ok or not string.find(tostring(err), "ctx.shares", 1, true) then return false, "negative fish share: " .. tostring(err) end
	ok, err = buy({job = 0.5, fish = 0.3})
	if ok then return false, "a missing crew share did not error" end
	-- a sum of exactly 1 (and floating-point noise on it) is allowed, and buys something
	for _, shares in {{job = 0.5, fish = 0.3, crew = 0.2}, {job = 0.1, fish = 0.2, crew = 0.7}, {job = 0, fish = 0, crew = 0}} do
		local good, bought = buy(shares)
		if not good or next(bought) == nil then return false, "valid shares were refused: " .. tostring(bought) end
	end
	return true
end)

test("new_training_t1_lines_checked", function()
	local K = powerKnobs()
	if #Model.newTraining(K).lines ~= 6 then return false, "the base knobs no longer build 6 lines" end
	-- the knob says 2 T1 lines per axis, lineTier says 1: the two must agree
	Model.setKnob(K, "rebirth.t1LinesPerAxis", 2)
	local ok, err = pcall(Model.newTraining, K)
	if ok or not string.find(tostring(err), "t1LinesPerAxis", 1, true) then return false, "t1LinesPerAxis 2 with lineTier {1, 2, 3}: " .. tostring(err) end
	-- lineTier {1, 1, 3} agrees with it
	Model.setKnob(K, "training.lineTier.2", 1)
	local tr
	ok, tr = pcall(Model.newTraining, K)
	if not ok then return false, "lineTier {1, 1, 3} with t1LinesPerAxis 2 was refused: " .. tostring(tr) end
	local t1Lines = 0
	for _, line in tr.lines do
		if line.tier == 1 then t1Lines += 1 end
	end
	if t1Lines ~= 4 then return false, "T1 lines: " .. t1Lines end
	-- and the other way round: lineTier {1, 1, 3} with t1LinesPerAxis 1 errors
	Model.setKnob(K, "rebirth.t1LinesPerAxis", 1)
	ok, err = pcall(Model.newTraining, K)
	if ok then return false, "t1LinesPerAxis 1 with lineTier {1, 1, 3} did not error" end
	Model.setKnob(K, "rebirth.t1LinesPerAxis", 0)
	Model.setKnob(K, "training.lineTier", {2, 2, 3})
	ok, err = pcall(Model.newTraining, K)
	return ok, "no T1 line and t1LinesPerAxis 0 agree: " .. tostring(err)
end)

-- 8. target timeline: per-stage target times, rebirth schedule, replay lock (P2.6) --------------------------------------
-- Regular player: onlineH 2, sessionH 1. Times are online hours; "day N" is u = N x onlineH. Pinned values are the plan's; a
-- mismatch means the algorithm differs from the plan's: report it, never re-pin.

local function timelineOf(typeName, setup, replayH)
	local K = Model.knobs()
	if setup then setup(K) end
	local st = Model.stages(StoryArcs, K)
	return Model.timeline(K, typeName, st, replayH), K, st
end

local function flagsWith(tl, id)
	local list = {}
	for _, f in tl.flags do
		if f.id == id then table.insert(list, f) end
	end
	return list
end

-- {[k] = n x onlineH} for the five prestige rebirths
local function replaysOf(typeName, n)
	local onlineH = Model.schedule(Model.knobs(), typeName).onlineH
	return {n * onlineH, n * onlineH, n * onlineH, n * onlineH, n * onlineH}
end

test("timeline_regular_anchors", function()
	local tl = timelineOf("regular")
	if tl.tau[0] ~= 0 then return false, "tau(0) = " .. tostring(tl.tau[0]) end
	for _, c in {{6, 8 / 60}, {68, 28}, {93, 49}, {13, 0.3}} do
		if not absnear(tl.tau[c[1]], c[2], 1e-9) then return false, string.format("tau(%d) = %.12g, want %.12g", c[1], tl.tau[c[1]], c[2]) end
	end
	-- the day a stage falls on: "day N" is the end of day N, so 28 h is exactly day 14 and 49 h is day 25
	for _, c in {{6, 1}, {13, 1}, {68, 14}, {69, 20}, {93, 25}} do
		if tl.day[c[1]] ~= c[2] then return false, string.format("day(%d) = %s, want %d", c[1], tostring(tl.day[c[1]]), c[2]) end
	end
	-- 13 is an upper bound (one session = 1 h) and the 18 minutes it takes are well inside it
	local want = {{6, "point", 8 / 60}, {13, "upper", 1}, {68, "point", 28}, {93, "point", 49}}
	if #tl.anchors ~= 4 then return false, #tl.anchors .. " anchors" end
	for i, w in want do
		local a = tl.anchors[i]
		if a.stage ~= w[1] or a.kind ~= w[2] or not absnear(a.u, w[3], 1e-9) then
			return false, string.format("anchor %d: stage %s %s u %s, want %d %s %.6g", i, tostring(a.stage), tostring(a.kind), tostring(a.u), w[1], w[2], w[3])
		end
	end
	for _, id in {"anchor_moved", "anchor_missed", "segment_too_short", "paradise_moved", "rebirth_inside_replay", "wall_over_max"} do
		if #flagsWith(tl, id) > 0 then return false, "unexpected flag " .. id .. " on the regular's base timeline" end
	end
	-- the other types: the first boss is 8 online minutes for everyone, the rest follows their schedule
	-- {type, onlineH, arc-3 bound (online h), arc 13 day, final day}: §7 as K.targets states it
	for _, c in {{"active", 5, 1, 4, 7}, {"regular", 2, 1, 14, 24.5}, {"idler", 8.5, 8.5, 20, 35}, {"casual", 1 / 3, 2 / 3, 46, 90}} do
		local t = timelineOf(c[1])
		local got = {t.tau[6], t.anchors[2].u, t.tau[68], t.tau[93]}
		local need = {8 / 60, c[3], c[4] * c[2], c[5] * c[2]}
		for i = 1, 4 do
			if not absnear(got[i], need[i], 1e-9) then return false, string.format("%s: value %d is %.9g, want %.9g", c[1], i, got[i], need[i]) end
		end
		if not (t.tau[13] <= c[3] and t.tau[13] > t.tau[6]) then return false, c[1] .. ": tau(13) = " .. t.tau[13] .. " is not inside its bound " .. c[3] end
	end
	return true
end)

test("timeline_band1_stays", function()
	local tl = timelineOf("regular")
	local min = 1 / 60
	for s = 1, 5 do
		if not absnear(tl.stay[s], 1.1 * min, 1e-12) or tl.role[s] ~= "normal" then return false, string.format("stage %d: stay %.6g min, role %s", s, tl.stay[s] / min, tl.role[s]) end
	end
	for s = 6, 13 do
		local boss = s == 6 or s == 10 or s == 13
		local want = if s == 6 then 2.5 * min elseif boss then 2.5 * min else min
		if not absnear(tl.stay[s], want, 1e-12) or tl.role[s] ~= (if boss then "boss" else "normal") then
			return false, string.format("stage %d: stay %.6g min, role %s", s, tl.stay[s] / min, tl.role[s])
		end
	end
	-- a band-1 boss waits half of the 5-minute wall (wallFill 0.5); wallMaxH is the band's wall in online hours
	local W = tl.wallMaxH
	return absnear(W(1), 5 / 60, 1e-12) and absnear(W(2), 1, 1e-12) and absnear(W(3), 2, 1e-12) and absnear(W(4), 6, 1e-12),
		string.format("wallMaxH = %.6g, %.6g, %.6g, %.6g", W(1), W(2), W(3), W(4))
end)

test("timeline_segment_rule", function()
	local tl, _, st = timelineOf("regular")
	-- 14-68: 45 normals around 6 band-2 bosses (0.5 h), 3 band-3 bosses (1 h) and the special stage (1 min), in 27.7 h
	local normalH = (28 - 0.3 - 6 * 0.5 - 3 * 1 - 1 / 60) / 45
	if not absnear(normalH * 60, 28.911, 5e-4) then return false, "the plan's 28.911 min is " .. normalH * 60 end
	local normals = 0
	for s = 14, 68 do
		local want
		if s == 58 then
			if tl.role[s] ~= "special" then return false, "stage 58 role " .. tostring(tl.role[s]) end
			want = 1 / 60
		elseif st[s].isBoss then
			if tl.role[s] ~= "boss" then return false, "stage " .. s .. " role " .. tostring(tl.role[s]) end
			want = if st[s].band == 2 then 0.5 else 1
		else
			normals += 1
			want = normalH
		end
		if not absnear(tl.stay[s], want, 1e-9) then return false, string.format("stage %d (band %d): stay %.9g h, want %.9g", s, st[s].band, tl.stay[s], want) end
	end
	if normals ~= 45 then return false, normals .. " normals in 14-68" end
	-- 69-93, 38 h to 49 h: the walls do not fit, so the five bosses share what is left after 20 minutes of normals
	local bossH, nNormal = (11 - 20 / 60) / 5, 0
	if not absnear(bossH, 2.1333, 5e-5) then return false, "the plan's 2.1333 h is " .. bossH end
	for s = 69, 93 do
		local want
		if st[s].isBoss then want = bossH else nNormal += 1; want = 1 / 60 end
		if not absnear(tl.stay[s], want, 1e-9) then return false, string.format("stage %d: stay %.9g h, want %.9g", s, tl.stay[s], want) end
	end
	if nNormal ~= 20 then return false, nNormal .. " normals in 69-93" end
	local tighter = flagsWith(tl, "segment_tighter_than_walls")
	if #tighter ~= 1 or tighter[1].stage ~= 93 then return false, "segment_tighter_than_walls flags: " .. #tighter end
	-- the regular's 14-68 segment fits its walls, so no flag for it; the sum of stays is the segment
	local sum = 0
	for s = 69, 93 do sum += tl.stay[s] end
	return absnear(sum, 11, 1e-9), "69-93 stays sum to " .. sum
end)

test("timeline_monotone", function()
	for _, typeName in Model.TYPES do
		for _, case in {
			{"no replayH", nil}, {"half-day replays", replaysOf(typeName, 0.5)}, {"one-day replays", replaysOf(typeName, 1)},
			{"three-day replays", replaysOf(typeName, 3)}, -- the anchors move and the last segment is too short for its stages
		} do
			local tl = timelineOf(typeName, nil, case[2])
			for s = 1, 93 do
				local a, b = tl.tau[s - 1], tl.tau[s]
				if not (b > a and b < math.huge) then return false, string.format("%s, %s: tau(%d) = %s after tau(%d) = %s", typeName, case[1], s, tostring(b), s - 1, tostring(a)) end
				if not (tl.stay[s] > 0 and tl.stay[s] < math.huge) then return false, string.format("%s, %s: stay(%d) = %s", typeName, case[1], s, tostring(tl.stay[s])) end
				if tl.day[s] ~= tl.day[s] or tl.day[s] < 1 then return false, string.format("%s, %s: day(%d) = %s", typeName, case[1], s, tostring(tl.day[s])) end
			end
		end
	end
	-- the degenerate paths run and say so: three-day replays push the active player's anchors and Paradise past the targets
	local tl = timelineOf("active", nil, replaysOf("active", 3))
	if #flagsWith(tl, "anchor_moved") == 0 or #flagsWith(tl, "segment_too_short") == 0 then
		return false, "three-day replays: anchor_moved " .. #flagsWith(tl, "anchor_moved") .. ", segment_too_short " .. #flagsWith(tl, "segment_too_short")
	end
	if #flagsWith(tl, "paradise_moved") ~= 1 or #flagsWith(tl, "rebirth_inside_replay") == 0 then return false, "paradise_moved / rebirth_inside_replay flags are missing" end
	-- and the New World anchor cannot come before Paradise: stage 93 (day 7 = 35 h) moves to Paradise (82.5 h), on top of stage 68
	local moved = {}
	for _, f in flagsWith(tl, "anchor_moved") do moved[f.stage] = true end
	return moved[68] == true and moved[93] == true and absnear(tl.anchors[4].u, tl.paradiseU, 1e-9),
		"anchor_moved on 68 / 93: " .. tostring(moved[68]) .. " / " .. tostring(moved[93]) .. ", final anchor " .. tl.anchors[4].u .. ", Paradise " .. tl.paradiseU
end)

test("timeline_three_stage_arcs", function()
	local tl, _, st = timelineOf("regular")
	for _, arc in {3, 4, 12} do
		local first, last = nil, nil
		for s, stage in st do
			if stage.arc == arc then
				first = first or s
				last = s
			end
		end
		if last - first ~= 2 then return false, "arc " .. arc .. " does not have 3 stages" end
		local sum = tl.stay[first] + tl.stay[first + 1] + tl.stay[last]
		if not absnear(sum, tl.tau[last] - tl.tau[first - 1], 1e-9) then return false, string.format("arc %d: stays %.9g, tau span %.9g", arc, sum, tl.tau[last] - tl.tau[first - 1]) end
		local lastRole = if arc == 12 then "special" else "boss"
		if tl.role[first] ~= "normal" or tl.role[first + 1] ~= "normal" or tl.role[last] ~= lastRole then
			return false, string.format("arc %d roles: %s, %s, %s", arc, tl.role[first], tl.role[first + 1], tl.role[last])
		end
	end
	return true
end)

test("timeline_nw_lock", function()
	for _, typeName in Model.TYPES do
		for _, case in {{"no replayH", nil}, {"one-day replays", replaysOf(typeName, 1)}} do
			local tl = timelineOf(typeName, nil, case[2])
			if not absnear(tl.tau[69] - tl.stay[69], tl.paradiseU, 1e-9) then
				return false, string.format("%s, %s: stage 69 starts at %.9g, Paradise is at %.9g", typeName, case[1], tl.tau[69] - tl.stay[69], tl.paradiseU)
			end
		end
	end
	local tl = timelineOf("regular")
	if not absnear(tl.tau[69] - tl.stay[69], 38, 1e-9) then return false, "regular: stage 69 starts at " .. (tl.tau[69] - tl.stay[69]) .. ", want 38" end
	-- the lock is a knob: without it the New World starts when Paradise's last stage is cleared
	local free = timelineOf("regular", function(K) Model.setKnob(K, "timeline.newWorldLock", false) end)
	return absnear(free.tau[69] - free.stay[69], free.tau[68], 1e-9) and absnear(free.paradiseU, 38, 1e-9),
		string.format("newWorldLock false: stage 69 starts at %.9g, tau(68) = %.9g", free.tau[69] - free.stay[69], free.tau[68])
end)

test("timeline_rebirth_schedule", function()
	local function days(typeName, setup, replayH)
		local tl = timelineOf(typeName, setup, replayH)
		local onlineH, list = Model.schedule(Model.knobs(), typeName).onlineH, {}
		for k, u in tl.rebirthU do list[k] = u / onlineH end
		return list, tl.paradiseU / onlineH, tl
	end
	local function same(got, want, tol)
		if #got ~= #want then return false end
		for i, w in want do
			if not absnear(got[i], w, tol) then return false end
		end
		return true
	end
	for _, c in {
		{"regular", {4, 7, 10, 13, 16}, 19}, {"active", {1.5, 2.2, 2.9, 3.6, 4.3}, 5}, {"idler", {5, 9.6, 14.2, 18.8, 23.4}, 28},
		-- no Paradise target: the regular's ratio (19 - 14) / (24.5 - 14) of the way from arc 13 (day 46) to the final arc (day 90)
		{"casual", {11, 22.1905, 33.3810, 44.5714, 55.7619}, 66.952},
	} do
		local list, paradise = days(c[1])
		if not same(list, c[2], 1e-3) then return false, c[1] .. " rebirth days: " .. table.concat(list, ", ") end
		if not absnear(paradise, c[3], 1e-3) then return false, string.format("%s Paradise day %.6g, want %g", c[1], paradise, c[3]) end
	end
	local one = days("regular", function(K) Model.setKnob(K, "rebirth.prestige", 1) end)
	if not same(one, {4}, 1e-9) then return false, "prestige 1: " .. table.concat(one, ", ") end
	local none, paradise0 = days("regular", function(K) Model.setKnob(K, "rebirth.prestige", 0) end)
	if #none ~= 0 or not absnear(paradise0, 19, 1e-9) then return false, "prestige 0: " .. #none .. " rebirths, Paradise day " .. paradise0 end
	-- a 4-day replay after rebirth 5 (day 16) ends on day 20: Paradise moves from day 19 to day 20
	local list, paradise, tl = days("regular", nil, {0, 0, 0, 0, 8})
	if not same(list, {4, 7, 10, 13, 16}, 1e-9) or not absnear(paradise, 20, 1e-9) then return false, "replay after rebirth 5: Paradise day " .. paradise end
	if #flagsWith(tl, "paradise_moved") ~= 1 or #flagsWith(tl, "rebirth_inside_replay") ~= 0 then return false, "flags after a replay past Paradise" end
	local w = tl.replayWindows[5]
	if not (w and absnear(w.from, 32, 1e-9) and absnear(w.to, 40, 1e-9)) then return false, "replay window 5 is not 32-40 h" end
	return #flagsWith(timelineOf("regular"), "paradise_moved") == 0, "the base timeline moved Paradise"
end)

test("timeline_replay_lock", function()
	-- one regular day (2 h) of replay after each of rebirths 1-3: windows 8-10, 14-16 and 20-22 h
	local tl = timelineOf("regular", nil, {2, 2, 2, 0, 0})
	local windows = tl.replayWindows
	if not (windows[1] and absnear(windows[1].from, 8, 1e-9) and absnear(windows[3].to, 22, 1e-9)) then return false, "replay windows are not 8-10, 14-16, 20-22" end
	for k, w in windows do
		for s = 1, 93 do
			if w.from < tl.tau[s] and tl.tau[s] < w.to then return false, string.format("tau(%d) = %.6g is inside replay window %d (%g-%g)", s, tl.tau[s], k, w.from, w.to) end
		end
	end
	if not absnear(tl.tau[68], 28, 1e-9) or not absnear(tl.tau[93], 49, 1e-9) then return false, string.format("tau(68) = %.9g, tau(93) = %.9g", tl.tau[68], tl.tau[93]) end
	-- the 45 normals share what is left of the 27.7 h once 6 h of replays and 6.0167 h of bosses are taken out
	local shared = 27.7 - 3 * 2 - (3 + 3 + 1 / 60)
	if not absnear(shared, 15.683, 5e-4) or not absnear(shared / 45 * 60, 20.91, 5e-3) then return false, "the plan's 15.683 h / 20.91 min is " .. shared end
	local normals, gaps, gapSum = 0, 0, 0
	for s = 14, 68 do
		if tl.role[s] == "normal" then
			normals += 1
			if not absnear(tl.stay[s], shared / 45, 1e-9) then return false, string.format("stage %d stays %.9g min, want %.9g", s, tl.stay[s] * 60, shared / 45 * 60) end
		end
		local gap = tl.tau[s] - tl.tau[s - 1] - tl.stay[s] -- clock time beyond the stay = a replay window crossed
		if gap > 1e-9 then gaps += 1; gapSum += gap end
	end
	if normals ~= 45 then return false, normals .. " normals" end
	if gaps ~= 3 or not absnear(gapSum, 6, 1e-9) then return false, string.format("%d stages cross a window, %.9g h in all, want 3 and 6", gaps, gapSum) end
	-- an anchor strictly inside a window moves to its end: a 10 h replay after rebirth 3 covers 20-30 h, and stage 68's anchor is 28 h
	local moved = timelineOf("regular", nil, {0, 0, 10, 0, 0})
	local flagged = flagsWith(moved, "anchor_moved")
	if #flagged ~= 1 or flagged[1].stage ~= 68 or not absnear(moved.anchors[3].u, 30, 1e-9) or not absnear(moved.tau[68], 30, 1e-9) then
		return false, string.format("anchor inside a window: %d anchor_moved flags, anchor %.9g, tau(68) %.9g, want one for stage 68 and 30", #flagged, moved.anchors[3].u, moved.tau[68])
	end
	for s = 1, 93 do
		if 20 < moved.tau[s] and moved.tau[s] < 30 then return false, string.format("tau(%d) = %.6g is inside the 20-30 h replay", s, moved.tau[s]) end
	end
	-- an anchor exactly on a window's end is not inside it: an 8 h replay covers 20-28 h and stage 68 stays at 28 h, unflagged
	local edge = timelineOf("regular", nil, {0, 0, 8, 0, 0})
	if #flagsWith(edge, "anchor_moved") ~= 0 or not absnear(edge.tau[68], 28, 1e-9) then return false, "an anchor on a window's end was moved" end
	-- the lock is a knob: off, the same stages fall back to 28.911 min and times are no longer kept out of the windows
	local free = timelineOf("regular", function(K2) Model.setKnob(K2, "timeline.replayLock", false) end, {2, 2, 2, 0, 0})
	if not absnear(free.stay[14] * 60, 28.911, 5e-4) then return false, "replayLock false: stage 14 stays " .. free.stay[14] * 60 .. " min" end
	local inside = 0
	for s = 1, 93 do
		if free.replayWindows[1].from < free.tau[s] and free.tau[s] < free.replayWindows[1].to then inside += 1 end
	end
	return inside > 0, "replayLock false kept every stage out of window 1 anyway"
end)

test("timeline_rebirth_inside_replay", function()
	-- a 4-day replay after rebirth 1 (day 4) runs to day 8: rebirth 2, scheduled on day 7, waits for it
	local tl = timelineOf("regular", nil, {8, 0, 0, 0, 0})
	local function days(t)
		local list = {}
		for k, u in t.rebirthU do list[k] = u / 2 end
		return table.concat(list, ",")
	end
	if days(tl) ~= "4,8,10,13,16" then return false, "rebirth days " .. days(tl) .. ", want 4,8,10,13,16" end
	local inside = flagsWith(tl, "rebirth_inside_replay")
	if #inside ~= 1 or type(inside[1].text) ~= "string" or inside[1].text == "" then return false, #inside .. " rebirth_inside_replay flags, or no text" end
	if not absnear(tl.paradiseU, 38, 1e-9) or #flagsWith(tl, "paradise_moved") ~= 0 then return false, "Paradise moved although the last replay ended at day 8" end
	if not (absnear(tl.replayWindows[1].to, 16, 1e-9) and absnear(tl.replayWindows[2].from, 16, 1e-9)) then return false, "window 1 does not end where rebirth 2 starts" end
	-- chained: windows 1 and 2 are 4 days each, so rebirth 2 moves to day 8 and rebirth 3 (day 10) to day 12; rebirth 4 (day 13) stays
	local chain = timelineOf("regular", nil, {8, 8, 0, 0, 0})
	if days(chain) ~= "4,8,12,13,16" or #flagsWith(chain, "rebirth_inside_replay") ~= 2 then
		return false, "chained: rebirth days " .. days(chain) .. ", " .. #flagsWith(chain, "rebirth_inside_replay") .. " flags, want 4,8,12,13,16 and 2"
	end
	-- a rebirth exactly at the end of the previous window is not inside it
	local edge = timelineOf("regular", nil, {6, 0, 0, 0, 0}) -- window 1 is 8-14 h, rebirth 2 is at 14 h
	if days(edge) ~= "4,7,10,13,16" or #flagsWith(edge, "rebirth_inside_replay") ~= 0 then return false, "a rebirth on the window's end was moved: " .. days(edge) end
	-- a replay length that is negative or NaN would poison every time after it: refused
	for _, bad in {-1, 0 / 0, math.huge} do
		local ok, err = pcall(timelineOf, "regular", nil, {0, bad, 0, 0, 0})
		if ok or not string.find(tostring(err), "replayH[2]", 1, true) then return false, "replayH[2] = " .. tostring(bad) .. ": " .. tostring(err) end
	end
	return true
end)

test("timeline_wall_over_max_flag", function()
	local tl, _, st = timelineOf("regular", function(K) Model.setKnob(K, "timeline.wallFill", 3) end)
	local over = flagsWith(tl, "wall_over_max")
	if #over == 0 then return false, "no wall_over_max flag at wallFill 3" end
	for _, f in over do
		if type(f.stage) ~= "number" or not st[f.stage] or not st[f.stage].isBoss then return false, "wall_over_max on stage " .. tostring(f.stage) .. ", which is not a boss" end
		if not (tl.stay[f.stage] > tl.wallMaxH(st[f.stage].band)) then return false, "stage " .. f.stage .. " is flagged but stays within its wall" end
	end
	-- the flag follows the stay: wallFill 1 puts a boss exactly at its wall, which is not over it
	local exact = timelineOf("regular", function(K) Model.setKnob(K, "timeline.wallFill", 1) end)
	if #flagsWith(exact, "wall_over_max") ~= 0 then return false, "wallFill 1 flagged a boss that stays exactly its wall" end
	-- anchor_missed: a first boss at minute 55 leaves 5 minutes for stages 7-13, which take 10, past the first-session bound of 1 h
	local late = timelineOf("regular", function(K) Model.setKnob(K, "timeline.firstBossMin", 55) end)
	local missed = flagsWith(late, "anchor_missed")
	return #missed == 1 and missed[1].stage == 13, "anchor_missed flags: " .. #missed
end)

-- P2.6 review, folded into P2.7: special stays in the tight branch, degenerate segments, anchor rules, guards, normalStayByBand

test("timeline_special_and_normal_floor", function()
	-- one-day replays make segments tight (the active player's 14-68 put stage 58 at 0.43 min before the fix): a special stage
	-- stays minStage in every branch, and no normal stage goes below it
	for _, typeName in Model.TYPES do
		local tl, K, st = timelineOf(typeName, nil, replaysOf(typeName, 1))
		local minStage = K.timeline.minStageMin / 60
		for s = 1, #st do
			if tl.role[s] ~= "boss" and tl.stay[s] < minStage - 1e-12 then
				return false, string.format("%s: stage %d (%s) stays %.4g min", typeName, s, tl.role[s], tl.stay[s] * 60)
			end
		end
		if not absnear(tl.stay[58], minStage, 1e-12) then return false, string.format("%s: stage 58 stays %.6g min", typeName, tl.stay[58] * 60) end
	end
	-- the active player's 14-68 segment is the tight one, and its bosses share what the normals and the special leave
	local tl, K, st = timelineOf("active", nil, replaysOf("active", 1))
	local tight = false
	for _, f in flagsWith(tl, "segment_tighter_than_walls") do
		if f.stage == 68 then tight = true end
	end
	if not tight then return false, "active, one-day replays: 14-68 is no longer tight, so the case is not tested" end
	local sum = 0
	for s = 14, 68 do
		sum += tl.stay[s]
	end
	local locked = 0
	for _, w in tl.replayWindows do
		locked += math.max(0, math.min(w.to, tl.tau[68]) - math.max(w.from, tl.tau[13]))
	end
	return absnear(sum, tl.tau[68] - tl.tau[13] - locked, 1e-9), string.format("14-68 stays sum to %.9g h, frontier time %.9g h", sum, tl.tau[68] - tl.tau[13] - locked)
end)

test("timeline_degenerate_segment", function()
	-- paradiseLastArc = 18: no New World, so stage 93 is both the arc-13 anchor and the final anchor; the second is skipped
	local ok, tl = pcall(timelineOf, "regular", function(K) Model.setKnob(K, "paradiseLastArc", 18) end)
	if not ok then return false, "errored: " .. tostring(tl) end
	local skipped = flagsWith(tl, "anchor_skipped")
	if #skipped ~= 1 or skipped[1].stage ~= 93 then return false, #skipped .. " anchor_skipped flags" end
	-- the text says which target is dropped and which re-anchored target placed the stage
	local text = skipped[1].text
	for _, part in {"the final-arc target", "is dropped", "the arc-13 target, re-anchored to arc 18"} do
		if not string.find(text, part, 1, true) then return false, "anchor_skipped text lacks '" .. part .. "': " .. text end
	end
	for s = 1, 93 do
		if not (tl.tau[s] > tl.tau[s - 1]) then return false, "tau is not increasing at stage " .. s end
	end
	return absnear(tl.tau[93], 28, 1e-9), "tau(93) = " .. tl.tau[93] .. ", want the arc-13 anchor at 28 h"
end)

test("timeline_anchor_bound_in_lock", function()
	-- a first rebirth on day 0.25 (0.5 h) with a 1 h replay locks 0.5-1.5 h; the regular's arc-3 bound (one session = 1 h) is
	-- inside it: flagged anchor_bound_in_lock and left at 1 h, never moved later
	local tl = timelineOf("regular", function(K) Model.setKnob(K, "targets.firstRebirth.regular", {about = 0.25}) end, {1, 0, 0, 0, 0})
	if not (absnear(tl.replayWindows[1].from, 0.5, 1e-12) and absnear(tl.replayWindows[1].to, 1.5, 1e-12)) then return false, "replay 1 is not 0.5-1.5 h" end
	local inLock = flagsWith(tl, "anchor_bound_in_lock")
	if #inLock ~= 1 or inLock[1].stage ~= 13 then return false, #inLock .. " anchor_bound_in_lock flags" end
	if not absnear(tl.anchors[2].u, 1, 1e-12) then return false, "the bound moved to " .. tl.anchors[2].u end
	for _, f in flagsWith(tl, "anchor_moved") do
		if f.stage == 13 then return false, "the bound was flagged anchor_moved" end
	end
	-- anchor_moved names the rule that moved the anchor
	local byLock = flagsWith(timelineOf("regular", nil, {0, 0, 10, 0, 0}), "anchor_moved")
	if #byLock ~= 1 or not string.find(byLock[1].text, "the replay lock", 1, true) or string.find(byLock[1].text, "New World", 1, true) then
		return false, "lock move: " .. tostring(byLock[1] and byLock[1].text)
	end
	for _, f in flagsWith(timelineOf("active", nil, replaysOf("active", 3)), "anchor_moved") do
		if f.stage == 93 then
			return string.find(f.text, "the New World lock", 1, true) ~= nil, "New World move: " .. f.text
		end
	end
	return false, "no anchor_moved on stage 93 for the active player with three-day replays"
end)

test("timeline_guards", function()
	local function refused(setup, replayH, needle)
		local ok, err = pcall(timelineOf, "regular", setup, replayH)
		return not ok and string.find(tostring(err), needle, 1, true) ~= nil, tostring(err)
	end
	for _, c in {
		{nil, "x", "replayH must be a table"},
		{nil, {0, 0, 0, 0, 0, -1}, "replayH[6]"},  -- past the scheduled rebirths: still checked
		{nil, {0, "1", 0, 0, 0}, "replayH[2]"},    -- a string, not a number
		{nil, {0, 0, 0, 0, math.huge}, "replayH[5]"},
		{function(K) Model.setKnob(K, "timeline.wallFill", 0) end, nil, "timeline.wallFill"},
		{function(K) Model.setKnob(K, "timeline.wallFill", 0 / 0) end, nil, "timeline.wallFill"},
		{function(K) Model.setKnob(K, "timeline.minStageMin", 0) end, nil, "timeline.minStageMin"},
		{function(K) Model.setKnob(K, "timeline.minStageMin", -1) end, nil, "timeline.minStageMin"},
	} do
		local ok, why = refused(c[1], c[2], c[3])
		if not ok then return false, c[3] .. ": " .. why end
	end
	local ok, err = pcall(timelineOf, "regular", nil, {1, 0, 0, 0, 0, 0, 2})
	return ok, "a valid replayH with extra entries was refused: " .. tostring(err)
end)

test("timeline_normal_stay_by_band", function()
	-- the regular: band 1 normals stay 1.1 (stages 1-5) and 1 min (7-12), bands 2-3 share 14-68's 28.911 min, band 4 is tight (1 min)
	local tl = timelineOf("regular")
	for band, w in {1.1, 28.911, 28.911, 1} do
		local got = tl.normalStayByBand[band]
		if type(got) ~= "number" or not absnear(got, w, 5e-4) then return false, string.format("band %d: %s min, want %g", band, tostring(got), w) end
	end
	-- every type, with and without replays: the longest normal stay of each band, in minutes
	for _, typeName in Model.TYPES do
		local t, _, st = timelineOf(typeName, nil, replaysOf(typeName, 1))
		local longest = {}
		for s = 1, #st do
			if t.role[s] == "normal" then longest[st[s].band] = math.max(longest[st[s].band] or 0, t.stay[s] * 60) end
		end
		for band = 1, 4 do
			if not absnear(t.normalStayByBand[band] or -1, longest[band] or -2, 1e-9) then return false, typeName .. " band " .. band end
		end
	end
	return true
end)

-- 9. rebirth, the anchor trajectory, threats, the replay fixed point, solved k (P2.7) ------------------------------------
-- k = 0.072 (the review's estimate) except in solve_k_hits_target. An anchor is 9 trajectories, so the base anchor is computed
-- once and shared by the tests that read it. Pinned values are the plan's; a mismatch means the model differs from the plan:
-- report it, never re-pin.

local function anchorKnobs(setup)
	local K = Model.knobs()
	Model.setKnob(K, "training.k", 0.072)
	if setup then setup(K) end
	return K, Model.stages(StoryArcs, K), Model.gacha(K)
end

local baseCache
local function base()
	if not baseCache then
		local K, st, g = anchorKnobs()
		baseCache = {K = K, st = st, g = g, sched = Model.schedule(K, "regular"), a = Model.anchorTimeline(K, g, st)}
	end
	return baseCache
end

-- a single trajectory along the base anchor's timeline and threats, with knobs changed by setup (and opts for anchorTrajectory)
local function trajectoryOf(setup, opts)
	local b = base()
	local K, st, g = anchorKnobs(setup)
	return Model.anchorTrajectory(K, g, st, b.a.tl, Model.schedule(K, "regular"), b.a.threats, opts), K, st, g
end

local function isNumber(v) return type(v) == "number" and v == v and v > -math.huge and v < math.huge end

test("trajectory_zero_start", function()
	local b = base()
	local K, g = b.K, b.g
	local fresh = Model.newState(K)
	for _, line in fresh.tr.lines do
		if line.level ~= 0 then return false, "a fresh line is at level " .. line.level end
	end
	for _, c in CATEGORIES do
		if fresh.N[c] ~= 0 then return false, "fresh N " .. c .. " = " .. tostring(fresh.N[c]) end
	end
	local p = Model.powerLog(K, g, fresh)
	for _, f in {"lnm", "lnTrain", "lnBuild", "lnGear", "lnLegacy", "lnShop"} do
		if p[f] ~= 0 then return false, "powerLog(newState)." .. f .. " = " .. tostring(p[f]) end
	end
	local s0 = b.a.traj.samples[1]
	if s0.u ~= 0 or s0.lnm ~= 0 or s0.lnTrain ~= 0 or s0.earned ~= 0 or s0.invested ~= 0 or s0.run ~= 0 then return false, "the first sample is not the zero state" end
	for _, c in CATEGORIES do
		if s0.N[c] ~= 0 then return false, "N " .. c .. " at u = 0 is " .. s0.N[c] end
	end
	if b.a.traj.at(0).lnm ~= 0 then return false, "at(0).lnm = " .. b.a.traj.at(0).lnm end
	-- no NaN or infinity anywhere in the trajectory
	for i, s in b.a.traj.samples do
		for _, f in {"u", "lnm", "lnTrain", "lnBuild", "lnGear", "lnLegacy", "lnShop", "earned", "invested", "run", "current"} do
			if not isNumber(s[f]) then return false, string.format("sample %d (u %s): %s = %s", i, tostring(s.u), f, tostring(s[f])) end
		end
		for _, c in CATEGORIES do
			if not isNumber(s.N[c]) then return false, string.format("sample %d: N %s = %s", i, c, tostring(s.N[c])) end
		end
	end
	return true
end)

test("day1_first_session_income", function()
	-- the regular at 8 online min, before the first boss's own reward: 8 min x 1.8 + stages 1-5 x 3 min = 29.4; no offline, crew
	-- or streak pay before the first gap
	local b = base()
	local tl, traj = b.a.tl, b.a.traj
	if tl.tau[6] ~= 8 / 60 then return false, "tau(6) = " .. tl.tau[6] end
	for s = 1, 5 do
		if not (tl.tau[s] < 8 / 60) then return false, "stage " .. s .. " is not cleared before 8 min" end
	end
	local got = traj.before(8 / 60).earned
	if not absnear(got, 8 * 1.8 + 5 * 3, 1e-6) then return false, string.format("earned(8 min-) = %.9g, want 29.4", got) end
	-- rolls by then: the first-session 2.5 per category over 10 min (0.25 a minute) + the active supply 21.5 a day over 120 active min
	local rolls = traj.before(8 / 60).N
	for _, c in CATEGORIES do
		if not absnear(rolls[c], 8 * (0.25 + 21.5 / 120), 1e-9) then return false, string.format("N %s at 8 min = %.12g, want %.12g", c, rolls[c], 8 * (0.25 + 21.5 / 120)) end
	end
	-- and the boss's 15 min arrive at 8 min itself
	return absnear(traj.at(8 / 60).earned, 29.4 + 15, 1e-6), "earned(8 min) = " .. traj.at(8 / 60).earned
end)

test("trajectory_income_accounting", function()
	-- day 2 of the regular, [a, b) = [2, 4) h, before rebirth 1: active 216 + offline 2 x 60 + crew 2 x 72 + streak day 2 = 500,
	-- lumps at u = 2 and 3 (not 4), plus the first clears with tau in (a, b]
	local b = base()
	local tl, traj = b.a.tl, b.a.traj
	if not (tl.rebirthU[1] > 4) then return false, "rebirth 1 falls inside day 2" end
	local clears = 0
	for s = 1, #b.st do
		if tl.tau[s] == 2 or tl.tau[s] == 4 then return false, "stage " .. s .. " lands exactly on an edge; the (a, b] rule is then untested" end
		if tl.tau[s] > 2 and tl.tau[s] <= 4 then clears += Model.rewardMinutes(b.K, if b.st[s].isBoss then "bossFirst" else "storyFirst", b.st[s].arc) end
	end
	if clears == 0 then return false, "no first clear in day 2: the case is too weak" end
	-- before(x) is the earned income just before the events at x: so the lumps at 2 count, those at 4 do not
	local got = traj.before(4).earned - traj.before(2).earned
	return absnear(got, 500 + clears, 1e-6), string.format("day 2 earned %.9g, want 500 + %g", got, clears)
end)

test("trajectory_rebirth_gives_all", function()
	local b = base()
	local K, g, traj = b.K, b.g, b.a.traj
	local r = traj.rebirthAt[1]
	if not r or not absnear(r.u, 8, 1e-9) then return false, "rebirth 1 is not on day 4 (8 h)" end
	local before, after, v = r.before, r.after, traj.rebirthValue[1]
	if before.rebirths ~= 0 or after.rebirths ~= 1 then return false, "rebirths " .. before.rebirths .. " -> " .. after.rebirths end
	if v.credits ~= 15 then return false, "credits paid " .. tostring(v.credits) .. ", want 10 x 1 + 5" end
	-- the greedy buy: BeliMastery 1 for all 15 credits
	local n = 0
	for name, level in after.owned do
		n += 1
		if name ~= "BeliMastery" or level ~= 1 then return false, "owned " .. name .. " " .. level end
	end
	if n ~= 1 or after.credits ~= 0 or v.spent ~= 15 then return false, "after the buy: " .. n .. " items, " .. after.credits .. " credits left" end
	for _, c in CATEGORIES do
		if after.N[c] - before.N[c] ~= 5 then return false, string.format("N %s jumped by %.15g", c, after.N[c] - before.N[c]) end
	end
	local kept = Model.keptT1(K, before.tr, Model.shopEffects(K, before.owned).keepT1Frac)
	for i, line in after.tr.lines do
		if line.level ~= kept.lines[i].level or line.tier ~= kept.lines[i].tier then return false, "line " .. i .. " is not keptT1 of the state before" end
	end
	-- the rebirth cost: the last 360 income-minutes before the rebirth were saved, not invested, and are lost with all held Beli
	if not absnear(before.held, K.prices.rebirthMin, 1e-6) then return false, string.format("held before rebirth 1 = %.9g, want the 360 saved", before.held) end
	if after.held ~= 0 or after.current ~= 0 or next(after.clearedThisRun) ~= nil then return false, "held / story not reset" end
	local pb, pa = Model.powerLog(K, g, before), Model.powerLog(K, g, after)
	if not absnear(pa.lnLegacy - pb.lnLegacy, math.log(1.3), 1e-12) then return false, "lnLegacy stepped by " .. (pa.lnLegacy - pb.lnLegacy) end
	if not absnear(v.legacy, math.log(1.3), 1e-12) or not absnear(v.keptT1, pa.lnTrain, 1e-12) then return false, "value.legacy / keptT1" end
	-- income x 1.05 from then on: the 10 minutes after the rebirth earn 1.05 x (the lumps at 8 h + 10 min of play + the first
	-- clears paid in them), and the multiplier holds until rebirth 2
	local t1 = 8 + 10 / 60
	local raw = (50 + 60 + 72) + 10 * 1.8 -- streak day 5, offline, crew, 10 active minutes
	for _, c in traj.clears do
		if c.run == 1 and c.u >= 8 and c.u <= t1 then raw += c.minutes end
	end
	local got = traj.at(t1).earned - after.earned
	if not absnear(got, 1.05 * raw, 1e-6) then return false, string.format("earned after rebirth 1: %.9g, want 1.05 x %.9g", got, raw) end
	return Model.shopEffects(K, traj.rebirthAt[2].before.owned).incomeMult >= 1.05, "income multiplier fell before rebirth 2"
end)

test("keep_t1_perk_keeps_line", function()
	local traj, K, _, g = trajectoryOf(function(K) Model.setKnob(K, "rebirth.keepT1Frac", 1) end)
	local r = traj.rebirthAt[1]
	local levels = {}
	for _, line in r.before.tr.lines do
		if line.tier == 1 then levels[line.axis] = line.level end
	end
	if not (levels.damage and levels.damage > 0 and levels.damage % 1 ~= 0) then return false, "the T1 damage level before rebirth 1 is " .. tostring(levels.damage) .. " (a whole or zero level would not test the floor)" end
	local got, want = Model.powerLog(K, g, r.after).lnTrain, 0.5 * (Model.lineLog(K, levels.damage) + Model.lineLog(K, levels.hp))
	return got == want, string.format("lnTrain after rebirth 1 = %.17g, want %.17g", got, want)
end)

test("credits_only_after_prestige", function()
	local K, _, g = anchorKnobs()
	local st = Model.newState(K)
	st.rebirths, st.paradise, st.credits = 5, true, 7
	local new, v = Model.applyRebirth(K, st, Model.rebirthContext(K, g, st, "regular"))
	if v.credits ~= 65 then return false, "credits paid " .. tostring(v.credits) .. ", want 10 x 6 + 5" end
	if new.credits ~= 7 + 65 - v.spent or v.spent <= 0 then return false, string.format("credits %s after spending %s", tostring(new.credits), tostring(v.spent)) end
	if new.rebirths ~= 6 or st.rebirths ~= 5 then return false, "rebirths " .. st.rebirths .. " -> " .. new.rebirths .. " (the input must not change)" end
	local before, after = Model.powerLog(K, g, st).lnLegacy, Model.powerLog(K, g, new).lnLegacy
	return after == before and v.legacy == 0, string.format("lnLegacy %.15g -> %.15g", before, after)
end)

test("trajectory_replay_repays_first_clears", function()
	local b = base()
	local traj = b.a.traj
	local paid, n = 0, 0
	for _, c in traj.clears do
		if c.replay and c.run == 1 then
			n += 1
			local want = if b.st[c.s].isBoss then 15 else 3
			if c.minutes ~= want then return false, string.format("replay of stage %d paid %s min, want %d", c.s, tostring(c.minutes), want) end
			paid += c.minutes
		end
	end
	if n < 10 then return false, "only " .. n .. " stages re-cleared after rebirth 1" end
	-- replayFirstClear = false: the same replay pays nothing, and the only income difference by rebirth 2 is those rewards (x 1.05)
	local off = trajectoryOf(function(K) Model.setKnob(K, "rebirth.replayFirstClear", false) end)
	local m = 0
	for _, c in off.clears do
		if c.replay then
			m += 1
			if c.minutes ~= 0 then return false, "stage " .. c.s .. " was re-paid with replayFirstClear = false" end
		end
	end
	if m == 0 then return false, "no replay clears with replayFirstClear = false" end
	local gap = traj.rebirthAt[2].before.earned - off.rebirthAt[2].before.earned
	return absnear(gap, 1.05 * paid, 1e-6), string.format("earned by rebirth 2 differs by %.9g, want 1.05 x %g", gap, paid)
end)

test("trajectory_monotone_between_rebirths", function()
	local b = base()
	local samples = b.a.traj.samples
	for i = 2, #samples do
		local a, c = samples[i - 1], samples[i]
		if c.u < a.u then return false, "samples out of order at " .. i end
		if c.run == a.run and c.lnm < a.lnm - 1e-12 then return false, string.format("lnm falls from %.12g to %.12g at u = %.6g (run %d)", a.lnm, c.lnm, c.u, c.run) end
	end
	-- Paradise resets nothing: same run, training kept, legacy x 1.15
	local u = b.a.tl.paradiseU
	local pre, post = b.a.traj.before(u), b.a.traj.at(u)
	return post.run == pre.run and post.lnTrain >= pre.lnTrain and absnear(post.lnLegacy - pre.lnLegacy, math.log(1.15), 1e-12),
		string.format("at Paradise: run %d -> %d, lnLegacy %.9g -> %.9g", pre.run, post.run, pre.lnLegacy, post.lnLegacy)
end)

test("rebirth_reads_pre_shop", function()
	-- ActionRebirth reads the shop as it was BEFORE the rebirth: a perk bought at this rebirth works from the next one. GemPack's
	-- 3.75 rolls per category are credited once, when it is bought, never again.
	local K, _, g = anchorKnobs()
	local st = Model.newState(K)
	st.rebirths, st.credits = 1, 1000
	for _, line in st.tr.lines do line.level = if line.tier == 1 then 10.7 else 9 end
	local ctx = Model.rebirthContext(K, g, st, "regular")
	ctx.rollValue, ctx.keptT1Gain = 1, 10 -- make the three perks worth buying now
	local one, v1 = Model.applyRebirth(K, st, ctx)
	if not (one.owned.GemPack == 1 and one.owned.RerollFortune == 1 and one.owned.KeepT1Upgrades == 1) then return false, "the perks were not bought" end
	for _, c in CATEGORIES do
		if not absnear(one.N[c] - st.N[c], 5 + 3.75, 1e-12) then return false, string.format("rebirth 2: N %s +%.6g, want 5 + 3.75 (GemPack bought now)", c, one.N[c] - st.N[c]) end
	end
	for _, line in one.tr.lines do
		if line.level ~= (if line.tier == 1 then 2 else 0) then return false, "rebirth 2 kept T1 at " .. line.level .. ", want floor(0.25 x 10.7) = 2" end
	end
	for _, line in one.tr.lines do line.level = if line.tier == 1 then 10.7 else 9 end
	local two, v2 = Model.applyRebirth(K, one, Model.rebirthContext(K, g, one, "regular"))
	for _, c in CATEGORIES do
		if not absnear(two.N[c] - one.N[c], 6, 1e-12) then return false, string.format("rebirth 3: N %s +%.6g, want 5 + 1 (RerollFortune owned, GemPack not again)", c, two.N[c] - one.N[c]) end
	end
	for _, line in two.tr.lines do
		if line.level ~= (if line.tier == 1 then 10.7 else 0) then return false, "rebirth 3 kept T1 at " .. line.level .. ", want the whole 10.7" end
	end
	return v1.bought.GemPack == 1 and v2.bought.GemPack == nil and v1.rolls > 0, "value.bought or value.rolls"
end)

test("clear_time_constant_rate", function()
	local d = Model.clearTime(function(x) return 0.3 * x end, 0.6, 100, 1 / 60)
	if not near(d, 2, 1e-6) then return false, string.format("clearTime = %.12g, want 2", d) end
	-- a crossing inside a step (5/3 h with steps of 0.25 h) is found by the bisection, not rounded to the step's end
	local inside = Model.clearTime(function(x) return 0.3 * x end, 0.5, 100, 0.25)
	if not near(inside, 5 / 3, 1e-6) then return false, string.format("off-grid clearTime = %.12g, want 5/3", inside) end
	local never = Model.clearTime(function() return 0 end, 1, 10, 1 / 60)
	return never == math.huge, "never-reached gives " .. tostring(never)
end)

test("threat_sampled_before_own_reward", function()
	local b = base()
	local tl, traj, threats = b.a.tl, b.a.traj, b.a.threats
	for s = 1, #b.st do
		if b.st[s].special then
			if threats[s] ~= nil then return false, "special stage " .. s .. " has a threat" end
		else
			local best = traj.before(tl.tau[s]).lnm
			for _, x in traj.samples do
				if x.u < tl.tau[s] and x.lnm > best then best = x.lnm end
			end
			if threats[s] ~= best then return false, string.format("stage %d: threat %.15g, F(tau-) %.15g", s, threats[s], best) end
			local rec = traj.firstClear[s]
			if not rec or rec.pre ~= traj.before(tl.tau[s]).lnm or rec.u ~= tl.tau[s] then return false, "stage " .. s .. ": the first-clear record's pre-reward lnm or time" end
		end
	end
	local after = traj.at(tl.tau[6]).lnm
	return threats[6] < after, string.format("stage 6: threat %.12g is not below lnm %.12g after its 15-min reward", threats[6], after)
end)

test("threat_nondecreasing", function()
	local b = base()
	local prev = -math.huge
	for s = 1, #b.st do
		local t = b.a.threats[s]
		if t then
			if t < prev then return false, string.format("threat falls at stage %d: %.12g < %.12g", s, t, prev) end
			prev = t
		end
	end
	return true
end)

test("damped_fixed_point_converges", function()
	-- undamped, h = 3 - h flips between 1 and 2; damped it lands on 1.5 at once
	local r = Model.dampedFixedPoint(function(h) return 3 - h end, 1, 1e-9, 10)
	if not (r.converged and r.passes <= 2 and absnear(r.h, 1.5, 1e-12)) then return false, string.format("2-cycle: h %.15g after %d passes, converged %s", r.h, r.passes, tostring(r.converged)) end
	local c = Model.dampedFixedPoint(function(h) return 0.5 * h + 1 end, 0, 1e-9, 200)
	if not (c.converged and absnear(c.h, 2, 1e-8)) then return false, string.format("contraction: h %.15g, converged %s", c.h, tostring(c.converged)) end
	-- elementwise on a table; maxPasses reached gives converged = false with the last pass reported
	local t = Model.dampedFixedPoint(function(h) return {3 - h[1], 0.5 * h[2] + 1} end, {1, 0}, 1e-9, 200)
	if not (t.converged and absnear(t.h[1], 1.5, 1e-12) and absnear(t.h[2], 2, 1e-8)) then return false, "table: " .. tostring(t.h[1]) .. ", " .. tostring(t.h[2]) end
	local s = Model.dampedFixedPoint(function(h) return h + 1 end, 0, 1e-9, 3)
	return not s.converged and s.passes == 3 and absnear(s.last.delta, 0.5, 1e-12), "a diverging step: " .. tostring(s.converged)
end)

test("anchor_fixed_point_converges", function()
	local a = base().a
	local fp, flagged = a.fixedPoint, nil
	for _, f in a.tl.flags do
		if f.id == "anchor_not_converged" then flagged = f end
	end
	local parts = {}
	for k, h in fp.h do parts[k] = string.format("%.3f", h / 2) end
	-- the base anchor must converge (one undamped pass, then at most 12 damped ones): a false anchor_not_converged would sit in
	-- every downstream output and hide real regressions (P2.7 review)
	if not a.converged then return false, "not converged: " .. (if flagged then flagged.text else "and not flagged") end
	if flagged then return false, "converged and flagged" end
	for k, d in fp.last.delta do
		if math.abs(d) >= 1 / 60 then return false, "converged, but replayH[" .. k .. "] moved " .. d .. " h" end
	end
	-- the undamped first pass is what makes it quick: from h = 0 the same anchor needs 10 passes
	if a.passes > 6 then return false, "converged only after " .. a.passes .. " passes" end
	note(string.format("converged in %d passes; replayH {%s} days", a.passes, table.concat(parts, ", ")))
	return true
end)

test("solve_k_hits_target", function()
	local K = Model.knobs()
	local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
	local k, pairs = Model.solveK(K, g, st)
	if not (k > 0 and k < 1) or K.training.k ~= k then return false, "k = " .. tostring(k) .. ", K.training.k = " .. tostring(K.training.k) end
	local final
	for _, p in pairs do
		if p.k == k then final = p end
	end
	if not final or not near(math.exp(final.lnTrain), 2000, 1e-3) then return false, "exp(lnTrain(tau93)) = " .. tostring(final and math.exp(final.lnTrain)) end
	local sorted = table.clone(pairs)
	table.sort(sorted, function(x, y) return x.k < y.k end)
	for i = 2, #sorted do
		if sorted[i].lnTrain < sorted[i - 1].lnTrain then return false, "the evaluated pairs are not monotone" end
	end
	-- the guard: an anchor whose lnTrain(tau93) falls with k makes solveK error, naming the pairs
	local real = Model.anchorTimeline
	Model.anchorTimeline = function(K2)
		local v = if K2.training.k == 1 then 50 else 100 * (1 - K2.training.k)
		return {tl = {tau = {[#st] = 1}}, traj = {at = function() return {lnTrain = v} end}, fixedPoint = {h = {}}}
	end
	local ok, err = pcall(Model.solveK, Model.knobs(), g, st)
	Model.anchorTimeline = real
	if ok or not string.find(tostring(err), "not monotone in k", 1, true) then return false, "a falling lnTrain was accepted: " .. tostring(err) end
	note(string.format("k = %.6f after %d anchors, training x%.1f at tau(93)", k, #pairs, math.exp(final.lnTrain)))
	return true
end)

test("trajectory_step_halving", function()
	local whole = trajectoryOf(nil)
	local half = trajectoryOf(nil, {du = 1 / 120})
	local b = base()
	local tl = b.a.tl
	for _, s in {6, 13, 68, 93} do
		local a, h = whole.at(tl.tau[s]).lnm, half.at(tl.tau[s]).lnm
		if math.abs(a - h) >= 0.01 * math.abs(a) then return false, string.format("stage %d: lnm %.9g at du = 1 min, %.9g at 30 s", s, a, h) end
	end
	-- lnm at tau is nearly path-independent (income accrues exactly between events), so the replay lengths are the real check:
	-- the converged anchor at 30-s steps (warm-started from the base answer) moves no replayH by 2 min or more (each converged
	-- answer is within the 1-min tolerance band of its own fixed point)
	local halfAnchor = Model.anchorTimeline(b.K, b.g, b.st, b.a.fixedPoint.h, {du = 1 / 120})
	if not halfAnchor.converged then return false, "the 30-s anchor did not converge" end
	for k, h in b.a.fixedPoint.h do
		local h2 = halfAnchor.fixedPoint.h[k]
		if math.abs(h2 - h) >= 2 / 60 then return false, string.format("replayH[%d]: %.5g h at 1 min, %.5g h at 30 s", k, h, h2) end
	end
	return true
end)

test("rebirth_keep_training_scenario", function()
	-- the scenario "rebirth keeps training": a fraction of the invested minutes is kept instead of the T1 rule; 0 keeps nothing
	local K, _, g = anchorKnobs(function(K) Model.setKnob(K, "rebirth.keepTraining", 0) end)
	local st = Model.newState(K)
	Model.spend(K, st.tr, 3000, 3)
	local zero = Model.applyRebirth(K, st, Model.rebirthContext(K, g, st, "regular"))
	for _, line in zero.tr.lines do
		if line.level ~= 0 then return false, "keepTraining 0 kept a " .. line.axis .. " tier " .. line.tier .. " line at " .. line.level end
	end
	Model.setKnob(K, "rebirth.keepTraining", 1)
	local all = Model.applyRebirth(K, st, Model.rebirthContext(K, g, st, "regular"))
	if not absnear(all.tr.minutes, st.tr.minutes, 1e-6) then return false, "keepTraining 1 kept " .. all.tr.minutes .. " of " .. st.tr.minutes .. " min" end
	-- the default (false) is the game's rule: floor(25%) of the T1 lines
	Model.setKnob(K, "rebirth.keepTraining", false)
	local rule = Model.applyRebirth(K, st, Model.rebirthContext(K, g, st, "regular"))
	local kept = Model.keptT1(K, st.tr)
	for i, line in rule.tr.lines do
		if line.level ~= kept.lines[i].level then return false, "keepTraining false is not the T1 rule" end
	end
	return true
end)

test("replay_not_regained", function()
	-- a run that never regains F(t_k-) before the next rebirth: its replay is the whole run, and the anchor flags it
	local function fakeTraj(n, lnmOf)
		local t = {rebirthAt = {}, uEnd = n + 1, du = 1 / 60}
		for k = 1, n do t.rebirthAt[k] = {u = k, F = 10} end
		function t.at(u, run) return {lnm = lnmOf(u, run)} end
		return t
	end
	-- run 1 stays at 0, run 2 reaches 10 half an hour in
	local h, missed = Model.replayLengths(fakeTraj(2, function(u, run) return if run == 1 then 0 else 20 * (u - 2) end), {0, 0})
	if not (absnear(h[1], 1, 1e-12) and absnear(h[2], 0.5, 1e-6) and #missed == 1 and missed[1] == 1) then
		return false, string.format("replayLengths: %s, %s, missed %d", tostring(h[1]), tostring(h[2]), #missed)
	end
	-- through anchorTimeline (its trajectory stubbed with the fake): the flag names rebirth 1, and the anchor still converges
	local b = base()
	local realTraj, realThreats = Model.anchorTrajectory, Model.threats
	Model.anchorTrajectory = function() return fakeTraj(5, function(_, run) return if run == 1 then 0 else 10 end) end
	Model.threats = function() return {} end
	local ok, a = pcall(Model.anchorTimeline, b.K, b.g, b.st)
	Model.anchorTrajectory, Model.threats = realTraj, realThreats
	if not ok then return false, "anchorTimeline errored: " .. tostring(a) end
	local flags = {}
	for _, f in a.tl.flags do
		if f.id == "replay_not_regained" then table.insert(flags, f.text) end
	end
	return a.converged and #flags == 1 and string.find(flags[1], "rebirth 1", 1, true) ~= nil and absnear(a.fixedPoint.h[1], 1, 1e-12),
		"replay_not_regained flags: " .. table.concat(flags, " | ")
end)

test("fish_auto_cast_rederives_schedule", function()
	-- FishAutoCast bought at rebirth 1 (priced at 1 credit so the greedy buy takes it): the cooldown drops 5 -> 4 s, so active
	-- play pays 1 + 4/4 = 2.0 job-minutes a minute from then on instead of 1.8
	local traj, K = trajectoryOf(function(K) Model.setKnob(K, "rebirthShop.FishAutoCast.cost", 1) end)
	local r = traj.rebirthAt[1]
	if r.before.owned.FishAutoCast or r.after.owned.FishAutoCast ~= 1 then return false, "FishAutoCast was not bought at rebirth 1" end
	local eff = Model.shopEffects(K, r.after.owned)
	if eff.fishCooldown ~= 4 or Model.schedule(K, "regular", r.after.owned).activeMult ~= 2 then return false, "cooldown " .. eff.fishCooldown end
	local t1 = r.u + 10 / 60
	local raw = (50 + 60 * eff.jobMult + 72 * eff.crewMult) + 10 * (eff.jobMult + 1) -- the lumps at 8 h + 10 active minutes at 2.0
	for _, c in traj.clears do
		if c.run == 1 and c.u >= r.u and c.u <= t1 then raw += c.minutes end
	end
	local got = traj.at(t1).earned - r.after.earned
	return absnear(got, eff.incomeMult * raw, 1e-6), string.format("earned after rebirth 1: %.9g, want %.9g", got, eff.incomeMult * raw)
end)

test("trajectory_tier_unlocks", function()
	-- the scenario "tier unlocks": T2 opens at 6 arcs cleared and T3 at 15, counted in the CURRENT run, so a rebirth closes them again
	local traj, K, st = trajectoryOf(function(K) Model.setKnob(K, "training.tierUnlocks", true) end)
	local function arcLast(s) return s == #st or st[s + 1].arc ~= st[s].arc end
	-- the open tier after every event of a time point, from the arcs cleared so far in the sample's run (clears are in time order)
	local arcs, run, ci, top, reopened = 0, 0, 1, {}, 0
	for i, x in traj.samples do
		local nxt = traj.samples[i + 1]
		if not nxt or nxt.u > x.u then
			while ci <= #traj.clears and traj.clears[ci].u <= x.u do
				local c = traj.clears[ci]
				if c.run ~= run then run, arcs = c.run, 0 end
				if arcLast(c.s) then arcs += 1 end
				ci += 1
			end
			if x.run ~= run then run, arcs = x.run, 0 end
			local want = if arcs >= 15 then 3 elseif arcs >= 6 then 2 else 1
			if x.tiers ~= want then return false, string.format("u %.6g run %d: %d arcs cleared this run, tiers %s, want %d", x.u, x.run, arcs, tostring(x.tiers), want) end
			if x.tiers == 1 and (top[x.run - 1] or 0) >= 2 then reopened += 1 end
			top[x.run] = math.max(top[x.run] or 0, x.tiers)
		end
	end
	if reopened == 0 then return false, "T2 never closed again after a rebirth" end
	-- T1 got every minute until arc 6, so before rebirth 1 it is ahead of T2; T3 needs 15 arcs in one run, never before Paradise
	local lv = {}
	for _, line in traj.rebirthAt[1].before.tr.lines do
		if line.axis == "damage" then lv[line.tier] = line.level end
	end
	if not (lv[1] > lv[2] and lv[3] == 0) then return false, string.format("levels before rebirth 1: T1 %.4g, T2 %.4g, T3 %.4g", lv[1], lv[2], lv[3]) end
	-- at base every tier is open from the start
	for _, x in base().a.traj.samples do
		if x.tiers ~= 3 then return false, "base: tiers " .. tostring(x.tiers) .. " at u = " .. x.u end
	end
	return true
end)

test("rebirth_keep_training_validated", function()
	-- the scenario knob is false (the game's rule) or a kept fraction in [0, 1]; true, "1" or 1.5 must not pass silently
	local K, _, g = anchorKnobs()
	local st = Model.newState(K)
	Model.spend(K, st.tr, 3000, 3)
	local ctx = Model.rebirthContext(K, g, st, "regular")
	for _, bad in {true, "1", 1.5, -0.1, 0 / 0} do
		Model.setKnob(K, "rebirth.keepTraining", bad)
		local ok, err = pcall(Model.applyRebirth, K, st, ctx)
		if ok or not string.find(tostring(err), "rebirth.keepTraining must be false or a number in [0, 1]", 1, true) then
			return false, "keepTraining = " .. tostring(bad) .. " gave " .. (if ok then "no error" else tostring(err))
		end
	end
	for _, good in {false, 0, 0.5, 1} do
		Model.setKnob(K, "rebirth.keepTraining", good)
		local ok, err = pcall(Model.applyRebirth, K, st, ctx)
		if not ok then return false, "keepTraining = " .. tostring(good) .. " errored: " .. tostring(err) end
	end
	return true
end)

-- 10. anchored threats, wall margins, clearability, Determination (P2.8) -------------------------------------------------
-- The walls of the shared base anchor (k = 0.072) are computed once.

local wallsCache
local function walls()
	if not wallsCache then
		local b = base()
		wallsCache = Model.anchor(b.K, b.g, b.st, b.a.tl, b.a.traj, b.a.threats)
	end
	return wallsCache
end

-- F(u), right-continuous: the largest lnm over the samples at or before u
local function frontierAt(traj, u)
	local best = -math.huge
	for _, x in traj.samples do
		if x.u <= u and x.lnm > best then best = x.lnm end
	end
	return best
end

-- a stage's wall [u0, u1]: from tau(s-1), or from the end of a replay lock inside [tau(s-1), tau(s)] (the controller's ruling),
-- to tau(s), or to the lock's start when the stage is pinned to the lock's end; and that lock
local function wallOfStage(tl, s)
	local u0, u1, lock = tl.tau[s - 1], tl.tau[s], nil
	for _, w in tl.replayWindows do
		if w.to > w.from and w.from >= tl.tau[s - 1] and w.to <= tl.tau[s] then
			lock = w
			if w.to < tl.tau[s] then u0 = w.to else u1 = w.from end
		end
	end
	return u0, u1, lock
end

test("wall_inverse_round_trip", function()
	for _, c in {{3.7, 0.21}, {1e6, 2.3}, {1.0001, 0.5}} do
		local M, r = c[1], c[2]
		local back = Model.wallMargin(r, Model.wallTime(M, r))
		if not near(back, M, 1e-12) then return false, string.format("M %g, r %g: wallMargin(r, wallTime(M, r)) = %.17g", M, r, back) end
		local t = Model.wallTime(Model.wallMargin(r, 1.7), r)
		if not near(t, 1.7, 1e-12) then return false, string.format("r %g: wallTime(wallMargin(r, 1.7), r) = %.17g", r, t) end
	end
	local flat, stuck = Model.wallTime(1, 0.3), Model.wallTime(2, 0)
	if not (flat == 0 and stuck == math.huge) then return false, "wallTime(1, 0.3) = " .. tostring(flat) .. ", wallTime(2, 0) = " .. tostring(stuck) end
	-- inside the guards too, where ln M / r alone would go negative
	local below, falling = Model.wallTime(0.5, 0.3), Model.wallTime(2, -0.1)
	return below == 0 and falling == math.huge, "wallTime(0.5, 0.3) = " .. tostring(below) .. ", wallTime(2, -0.1) = " .. tostring(falling)
end)

test("margin_times_arrival_is_threat", function()
	local b, A = base(), walls()
	local tl, traj = b.a.tl, b.a.traj
	for s, st in b.st do
		local a = A[s]
		if not st.special then
			if not a then return false, "stage " .. s .. " has no wall" end
			if a.threatLog ~= b.a.threats[s] then return false, "stage " .. s .. ": threatLog is not threats[s]" end
			local u0, u1 = wallOfStage(tl, s)
			if not (a.arrivalU >= u0) then return false, string.format("stage %d: arrives at %.9g h, before %.9g h", s, a.arrivalU, u0) end
			local F = frontierAt(traj, a.arrivalU)
			if a.arrivalLog ~= F then return false, string.format("stage %d: arrivalLog %.15g, F(arrival) %.15g", s, a.arrivalLog, F) end
			if a.wallH ~= u1 - a.arrivalU then return false, "stage " .. s .. ": wallH is not its wall's span" end
			if not absnear(a.arrivalLog + math.log(a.M), a.threatLog, 1e-12) then return false, string.format("stage %d: arrival + ln M = %.15g, threat %.15g", s, a.arrivalLog + math.log(a.M), a.threatLog) end
			if not absnear(a.r * a.wallH, math.log(a.M), 1e-12) then return false, string.format("stage %d: r x wallH = %.15g, ln M = %.15g", s, a.r * a.wallH, math.log(a.M)) end
		end
	end
	-- stage 1 arrives at tau(0) = 0 with the zero state
	local one = A[1]
	if not (tl.tau[0] == 0 and one.arrivalLog == 0 and one.wallH == tl.tau[1] and one.M > 1) then
		return false, string.format("stage 1: arrivalLog %s, wallH %s, M %s", tostring(one.arrivalLog), tostring(one.wallH), tostring(one.M))
	end
	-- a synthetic stage 1 cleared at the same instant as rebirth 1: its point's last sample is already the next run, so the
	-- arrival of stage 2 is refused, never read from the state after the rebirth
	local function point(u, run)
		return {u = u, lnm = 0, lnBuild = 0, N = {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}, run = run, tiers = 3, tr = Model.newTraining(b.K)}
	end
	local x0, x1 = point(0, 0), point(1, 1)
	local fake = {samples = {x0, x1}, firstClear = {[1] = {u = 1, s = 1, run = 0}}, rebirthAt = {[1] = {u = 1, after = {owned = {}}}},
		at = function(u) return if u < 1 then x0 else x1 end}
	local two = {index = 2, arc = 1, id = 2, name = "synthetic", isBoss = false, band = 1, newWorld = false}
	local ok, err = pcall(Model.anchor, b.K, b.g, {table.clone(two), two}, {tau = {[0] = 0, [1] = 1, [2] = 2}}, fake, {0.1, 0.2})
	if ok or not string.find(tostring(err), "arrives at rebirth 1's own time", 1, true) then return false, "a stage arriving at a rebirth: " .. tostring(err) end
	-- a wall of no length is refused with its stage, never a NaN r
	local zero = {samples = {x0}, firstClear = {}, rebirthAt = {}}
	local okZ, errZ = pcall(Model.anchor, b.K, b.g, {two}, {tau = {[0] = 0, [1] = 0}}, zero, {0.1})
	return not okZ and string.find(tostring(errZ), "stage 1 has a wall of 0", 1, true) ~= nil, "a zero-length wall: " .. tostring(errZ)
end)

test("special_stage_excluded", function()
	local b, A = base(), walls()
	local tau = b.a.tl.tau
	if not (b.st[58].special and b.st[58].arc == 12) then return false, "stage 58 is not arc 12's special stage" end
	if A[58] ~= nil then return false, "stage 58 has a wall (threatLog " .. tostring(A[58].threatLog) .. ")" end
	local n, specials = 0, 0
	for _ in A do n += 1 end
	for _, st in b.st do
		if st.special then specials += 1 end
	end
	if n ~= #b.st - specials then return false, n .. " walls for " .. #b.st .. " stages with " .. specials .. " special" end
	-- stage 59's wall starts at tau(58), or at the end of a replay lock after it (the controller's ruling)
	local a59, _, u1 = A[59], wallOfStage(b.a.tl, 59)
	local u0 = a59.arrivalU
	return u0 >= tau[58] and a59.wallH == u1 - u0 and a59.arrivalLog == frontierAt(b.a.traj, u0),
		string.format("stage 59: wallH %.9g, want %.9g from %.9g (tau(58) = %.9g)", a59.wallH, u1 - u0, u0, tau[58])
end)

test("wall_arrival_back_at_frontier", function()
	-- every wall's arrival state has cleared up to s-1 in its run and stands at the frontier power: none starts mid-replay
	local b, A = base(), walls()
	local samples = b.a.traj.samples
	for s, x in A do
		local arr
		for _, y in samples do
			if y.u > x.arrivalU then break end
			arr = y
		end
		if not absnear(arr.lnm, x.arrivalLog, 1e-9) or arr.current < s - 1 then
			return false, string.format("stage %d at %.9g h: arrival lnm %.12g vs arrivalLog %.12g, current %d", s, x.arrivalU, arr.lnm, x.arrivalLog, arr.current)
		end
	end
	return true
end)

test("walls_start_after_replay_lock", function()
	-- a wall never includes a locked replay: the stages after each rebirth's lock arrive at its end
	local b, A = base(), walls()
	local tl = b.a.tl
	-- one lock-spanning stage per rebirth (41, 49, 59, 68, 69 at the solved k; 42 for 41 at this suite's k = 0.072)
	local spanned = {}
	for s in A do
		local _, _, lock = wallOfStage(tl, s)
		if lock then table.insert(spanned, s) end
	end
	table.sort(spanned)
	if #spanned ~= #tl.rebirthU then return false, "the lock-spanning stages are " .. table.concat(spanned, ",") end
	for _, s in spanned do
		local _, u1, lock = wallOfStage(tl, s)
		local u0 = A[s].arrivalU
		if A[s].wallH ~= u1 - u0 or u0 < lock.to and u1 > lock.from then return false, "stage " .. s .. ": its wall overlaps the replay lock" end
		-- the frontier stay is the part before the lock plus the part after it, and the wall is one of them (after it, less any
		-- minutes still re-clearing past the lock's end; or before it for a stage pinned to the lock's end). Not 69: it also waits
		-- at the New World gate for Paradise (frontier time, not a replay), which the timeline does not count in its stay
		local before, after = lock.from - tl.tau[s - 1], tl.tau[s] - lock.to
		if not (b.st[s].newWorld and not b.st[s - 1].newWorld) then
			if not absnear(before + after, tl.stay[s], 1e-6) or not (A[s].wallH <= after or A[s].wallH == before) then
				return false, string.format("stage %d: wallH %.9g h; stay %.9g h = %.9g before the lock + %.9g after", s, A[s].wallH, tl.stay[s], before, after)
			end
		end
	end
	for s, x in A do
		if x.wallH > tl.wallMaxH(b.st[s].band) + 1e-9 then return false, string.format("stage %d: wall %.4g h over its band's %.4g h", s, x.wallH, tl.wallMaxH(b.st[s].band)) end
	end
	note("lock-spanning stages " .. table.concat(spanned, ","))
	return true
end)

test("anchor_no_flat_margins", function()
	-- one rebirth, its replay before day 14 (28 h): the replay lock keeps every new stage's wall off the flat replay
	local K, st, g = anchorKnobs(function(K) Model.setKnob(K, "rebirth.prestige", 1) end)
	local a = Model.anchorTimeline(K, g, st)
	local w = a.tl.replayWindows[1]
	if not (#a.tl.rebirthU == 1 and w and w.to > w.from and w.to < 28) then return false, "not one rebirth with a replay before day 14" end
	local A = Model.anchor(K, g, st, a.tl, a.traj, a.threats)
	for s, x in A do
		if not (math.log(x.M) > 1e-9) then
			return false, string.format("stage %d: ln M = %.3g over tau %.6g-%.6g (replay %.6g-%.6g)", s, math.log(x.M), a.tl.tau[s - 1], a.tl.tau[s], w.from, w.to)
		end
	end
	return true
end)

test("train_check_direction", function()
	-- r_train 0.3 and M = e^0.6: the exact training-only wall is 2 h, so the rule passes a 1-h target (2 <= 2 x 1), not 0.9 h
	local d = Model.clearTime(function(x) return 0.3 * x end, 0.6, 100, 1 / 60)
	if not near(d, 2, 1e-6) then return false, string.format("clearTime = %.12g, want 2", d) end
	if Model.trainCheck(0.3, math.exp(0.6), 1) ~= true or Model.trainCheck(0.3, math.exp(0.6), 0.9) ~= false then return false, "trainCheck direction" end
	local b, A = base(), walls()
	for s, x in A do
		if x.trainCheck ~= Model.trainCheck(x.rTrain, x.M, x.wallH) then return false, "stage " .. s .. ": trainCheck is not trainCheck(rTrain, M, wallH)" end
	end
	-- stage 1 in closed form: from the zero state, inside day 1's first session (no lumps), income is 1.8 min a minute and the
	-- training is the even split trainingLog(T)
	local one, K = A[1], b.K
	if not (one.trainOnlyWallH < 1 - one.wallH) then return false, "stage 1's training-only wall leaves the first session" end
	local rWant = Model.trainingLog(K, 108 * one.wallH) / one.wallH
	if not near(one.rTrain, rWant, 1e-9) then return false, string.format("stage 1: rTrain %.12g, closed form %.12g", one.rTrain, rWant) end
	-- the training-only wall also gets the scripted first-session rolls, 0.25 a category a minute (the controller's ruling)
	local function roll(n) return Model.buildLog(K, b.g, {Fruit = n, Style = n, Weapon = n, Bloodline = n}) + Model.gearLog(K, b.g, n) end
	local dWant = Model.clearTime(function(x) return Model.trainingLog(K, 108 * x) + roll(15 * math.min(x, 1 / 6)) - roll(0) end, math.log(one.M), 1, 1 / 600)
	if not absnear(one.trainOnlyWallH, dWant, 1e-8) then return false, string.format("stage 1: trainOnlyWallH %.12g, closed form %.12g", one.trainOnlyWallH, dWant) end
	-- a synthetic arrival exactly on a session start (1 h, where offline and crew pay): those lumps belong to the arrival, not the wall
	local x = {u = 1, lnm = 0, lnBuild = 0, N = {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}, run = 0, tiers = 3, tr = Model.newTraining(K)}
	local fake = {samples = {x}, rebirthAt = {}, firstClear = {}, at = function() return x end}
	local edge = Model.anchor(K, b.g, {{index = 1, arc = 1, id = 1, name = "synthetic", isBoss = false, band = 1, newWorld = false}},
		{tau = {[0] = 1, [1] = 1.5}}, fake, {[1] = 0.1})[1]
	if not near(edge.rTrain, Model.trainingLog(K, 108 * 0.5) / 0.5, 1e-9) then return false, string.format("arrival on a session start: rTrain %.12g, want %.12g", edge.rTrain, Model.trainingLog(K, 54) / 0.5) end
	-- and a wall ending exactly on one (0.5-1 h): its 108 x 0.5 + day 1's streak (10 min at 1 h - 1e-9), not the lumps at 1 h
	x.u = 0.5
	local ends = Model.anchor(K, b.g, {{index = 1, arc = 1, id = 1, name = "synthetic", isBoss = false, band = 1, newWorld = false}},
		{tau = {[0] = 0.5, [1] = 1}}, fake, {[1] = 0.1})[1]
	if not near(ends.rTrain, Model.trainingLog(K, 64) / 0.5, 1e-9) then return false, string.format("wall ending on a session start: rTrain %.12g, want %.12g", ends.rTrain, Model.trainingLog(K, 64) / 0.5) end
	-- a run-0 wall across session starts: 108 min an hour, + offline 60 and crew 72 at each whole hour h >= 1, + the streak of
	-- day N (N x 10 min) at h = 2(N - 1), day 1's at the end of its session (1 h - 1e-9), all invested in the arrival training;
	-- a lump at tau(s) itself is not the wall's (the threat F(tau(s)-) leaves it out too)
	local tau, traj = b.a.tl.tau, b.a.traj
	for s = 2, #b.st do
		local u0, u1 = tau[s - 1], tau[s]
		if u1 >= b.a.tl.rebirthU[1] then break end
		if A[s] and math.floor(u1) > u0 and u1 >= 1 then
			local inc = 108 * (u1 - u0) + (if u0 < 1 - 1e-9 then 10 else 0)
			for h = math.max(1, math.floor(u0) + 1), math.ceil(u1) - 1 do
				inc += 60 + 72 + (if h % 2 == 0 then 10 * (h / 2 + 1) else 0)
			end
			local arr = traj.at(u0)
			local tr = Model.newTraining(K)
			for j, line in arr.tr.lines do tr.lines[j].level = line.level end
			Model.spend(K, tr, inc, 3)
			local want = (Model.trainingLogOf(K, tr) - Model.trainingLogOf(K, arr.tr)) / A[s].wallH
			return near(A[s].rTrain, want, 1e-9), string.format("stage %d (%.4g-%.4g h): rTrain %.12g, by hand %.12g", s, u0, u1, A[s].rTrain, want)
		end
	end
	return false, "no run-0 wall spans a session start"
end)

test("train_only_scripted_rolls", function()
	-- a band-1 wall's frozen player (every line at Lmax) gains exactly the scripted first-session rolls over its wall: 0.25 a
	-- category a minute until 10 min (build and gear at the mean N), and nothing after them
	local b = base()
	local K, g = b.K, b.g
	local function roll(n) return Model.buildLog(K, g, {Fruit = n, Style = n, Weapon = n, Bloodline = n}) + Model.gearLog(K, g, n) end
	local tr = Model.newTraining(K)
	for _, line in tr.lines do line.level = K.prices.upgradeMaxLevel end
	local x = {u = 0, lnm = 0, lnBuild = 0, N = {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}, run = 0, current = 0, tiers = 3, tr = tr}
	local fake = {samples = {x}, rebirthAt = {}, firstClear = {}}
	local stages = {{index = 1, arc = 1, id = 1, name = "synthetic", isBoss = false, band = 1, newWorld = false}}
	local function wallOf(threat) return Model.anchor(K, g, stages, {tau = {[0] = 0, [1] = 0.1}}, fake, {[1] = threat})[1] end
	local four = wallOf(roll(1) - roll(0)) -- 1 roll a category = 4 min
	local all, over = wallOf(roll(2.5) - roll(0) - 1e-12), wallOf(roll(2.5) - roll(0) + 1e-9)
	if not absnear(four.trainOnlyWallH, 4 / 60, 1e-8) then return false, string.format("1 roll a category at %.9g h, want 4 min", four.trainOnlyWallH) end
	if not absnear(all.trainOnlyWallH, 10 / 60, 1e-8) then return false, string.format("all 2.5 a category at %.9g h, want 10 min", all.trainOnlyWallH) end
	return over.trainOnlyWallH == math.huge, "more than the scripted rolls was met at " .. tostring(over.trainOnlyWallH)
end)

test("determination_steps", function()
	-- §14: nothing until the wall has lasted its target, then +4% (one loss) + 8% per completed quarter beyond it, capped at +50%
	local K = Model.knobs()
	for _, c in {{1, 1, 0}, {1.25, 1, 0.12}, {1.24, 1, 0}, {3, 1, 0.5}, {1.5, 1, 0.24}, {2.5, 2, 0.12}, {0.5, 2, 0}} do
		local got = Model.determination(K, c[1], c[2])
		if not absnear(got, c[3], 1e-12) then return false, string.format("determination(K, %g, %g) = %.15g, want %g", c[1], c[2], got, c[3]) end
	end
	return true
end)

test("determination_bosses_only_half_log", function()
	local b, A = base(), walls()
	local bosses = 0
	for s, x in A do
		local boss = b.st[s].isBoss
		if (x.detWallH ~= nil) ~= boss or (x.detWallP90H ~= nil) ~= boss then return false, "stage " .. s .. " (boss " .. tostring(boss) .. ") has detWallH " .. tostring(x.detWallH) end
		if boss then bosses += 1 end
	end
	if bosses == 0 then return false, "no boss wall" end
	-- a synthetic boss with frozen power (every line at Lmax, so income buys nothing; past the scripted first-session rolls):
	-- arrival lnm 1 at u = 1 h, a 1-h target.
	-- The cap (+50%, 5 completed quarters, at 2.25 h) adds exactly 0.5 ln 1.5: a threat that far above is met, a hair more never.
	local K = b.K
	local tr = Model.newTraining(K)
	for _, line in tr.lines do line.level = K.prices.upgradeMaxLevel end
	local x = {u = 1, lnm = 1, lnTrain = Model.trainingLogOf(K, tr), lnBuild = 0, lnGear = 0, lnLegacy = 0, lnShop = 0, earned = 0,
		invested = 0, N = {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}, run = 0, current = 0, tiers = 3, tr = tr}
	local traj = {samples = {x}, rebirthAt = {}, firstClear = {}, at = function() return x end, before = function() return x end}
	local stages = {{index = 1, arc = 1, id = 1, name = "synthetic boss", isBoss = true, band = 1, newWorld = false}}
	local function wallOf(threat)
		return Model.anchor(K, b.g, stages, {tau = {[0] = 1, [1] = 2}}, traj, {[1] = threat})[1]
	end
	local cap, over = wallOf(1 + 0.5 * math.log(1.5)), wallOf(1 + 0.5 * math.log(1.5) + 1e-9)
	local four = wallOf(1 + 0.5 * math.log(1.48) - 1e-9) -- +48% after 4 quarters, at 2 h
	if cap.trainOnlyWallH ~= math.huge then return false, "frozen power cleared without Determination at " .. cap.trainOnlyWallH end
	if not absnear(cap.detWallH, 2.25, 1e-8) or not absnear(four.detWallH, 2, 1e-8) then return false, string.format("detWallH %.9g at the cap (want 2.25), %.9g at +48%% (want 2)", cap.detWallH, four.detWallH) end
	return over.detWallH == math.huge, "a threat above the +50% cap was met at " .. tostring(over.detWallH)
end)

test("p90_arrival_weaker", function()
	local strict = 0
	for s, x in walls() do
		if not (x.trainOnlyWallP90H >= x.trainOnlyWallH) then return false, string.format("stage %d: P90 wall %.9g < %.9g", s, x.trainOnlyWallP90H, x.trainOnlyWallH) end
		if x.detWallH and not (x.detWallP90H >= x.detWallH) then return false, string.format("stage %d: P90 Determination wall %.9g < %.9g", s, x.detWallP90H, x.detWallH) end
		if x.trainOnlyWallP90H > x.trainOnlyWallH then strict += 1 end
	end
	return strict > 0, "the p10 arrival is never weaker, so the P90 walls test nothing"
end)

-- 11. forward predictions per type, MVT rebirth timing, replay ratio (P2.9) -----------------------------------------------
-- Threats stay fixed from the shared base anchor (k = 0.072); each type's base prediction is computed once.

local predCache = {}
local function basePred(typeName)
	if not predCache[typeName] then
		local b = base()
		predCache[typeName] = Model.predict(b.K, b.g, b.st, b.a, typeName)
	end
	return predCache[typeName]
end

local MILESTONES = {"arc3", "arc13", "paradise", "final"}

-- the type's final-arc target in online hours (the midpoint of a range, or "about N")
local function finalTargetU(K, typeName)
	local t = K.targets.final[typeName]
	return (t.about or (t.lo + t.hi) / 2) * Model.schedule(K, typeName).onlineH
end

-- every milestone p reaches, q reaches no later, in days (u / onlineH: the types' schedules differ), and one strictly earlier (so
-- an ignored override cannot pass)
local function noLater(p, q)
	local earlier = 0
	for _, m in MILESTONES do
		local a, b = p.milestones[m], q.milestones[m]
		if a and not (b and b.dayF <= a.dayF + 1e-9) then
			return false, string.format("%s: day %.4g at base, %s now", m, a.dayF, if b then string.format("day %.4g", b.dayF) else "never")
		end
		if a and b.dayF < a.dayF - 1e-9 then earlier += 1 end
	end
	note(earlier .. " of " .. #MILESTONES .. " milestones earlier")
	return earlier > 0, "no milestone is earlier: the change did nothing"
end

test("predict_regular_self_consistent", function()
	-- no rebirths and no Paradise boost: the anchor and the forward run see the same power, so the forward run clears each stage
	-- at its target tau(s) (the inverse-design check). extraRebirths = 0 too: at prestige 0, rebirths 1-2 would be the
	-- credits-only extras, which the anchor never takes.
	local K, st, g = anchorKnobs(function(K)
		Model.setKnob(K, "rebirth.prestige", 0)
		Model.setKnob(K, "rebirth.paradiseMult", 1)
		Model.setKnob(K, "timeline.newWorldLock", false)
		Model.setKnob(K, "rebirth.extraRebirths", 0)
	end)
	local a = Model.anchorTimeline(K, g, st)
	local p = Model.predict(K, g, st, a, "regular")
	if #p.rebirths ~= 0 then return false, #p.rebirths .. " rebirths" end
	local worst, at = 0, nil
	for s, x in st do
		if not x.special then
			local f = p.firstClear[s]
			if not f then return false, "stage " .. s .. " is never cleared" end
			local d = math.abs(f - a.tl.tau[s])
			if d > worst then worst, at = d, s end
		end
	end
	note(string.format("worst |firstClear - tau| = %.3g min, stage %s", worst * 60, tostring(at)))
	return worst <= 1 / 60 + 1e-9, string.format("stage %s: firstClear %.6g h, tau %.6g h", tostring(at), p.firstClear[at], a.tl.tau[at])
end)

test("predict_nw_lock", function()
	local b = base()
	local lastParadise = 0
	for s, x in b.st do
		if not x.newWorld then lastParadise = s end
	end
	local entered = 0
	for _, name in TYPE_NAMES do
		local p = basePred(name)
		local par = p.milestones.paradise
		for s = lastParadise + 1, #b.st do
			local f = p.firstClear[s]
			if f and not (par and f >= par.u - 1e-12) then
				return false, string.format("%s clears stage %d at %.6g h, Paradise %s", name, s, f, if par then string.format("at %.6g h", par.u) else "never")
			end
		end
		if p.firstClear[lastParadise + 1] then entered += 1 end
	end
	return entered > 0, "no type enters the New World: the lock is untested"
end)

test("predict_more_play_never_slower", function()
	local b = base()
	local q = Model.predict(b.K, b.g, b.st, b.a, "regular", {schedule = {activeH = b.K.types.regular.activeH * 1.2}})
	return noLater(basePred("regular"), q)
end)

test("predict_more_rolls_never_slower", function()
	local b = base()
	local supply = {}
	for name, v in b.K.supply do
		if type(v) == "number" then
			supply[name] = v * 1.2
		else
			supply[name] = table.clone(v)
			for key, x in v do
				if key == "full" or key == "perActiveH" then supply[name][key] = x * 1.2 end -- the amounts, not the hour thresholds
			end
		end
	end
	local q = Model.predict(b.K, b.g, b.st, b.a, "regular", {supply = supply})
	return noLater(basePred("regular"), q)
end)

test("predict_double_play_reported", function()
	local b = base()
	local p, q = basePred("regular"), Model.predict(b.K, b.g, b.st, b.a, "regular", {schedule = {activeH = b.K.types.regular.activeH * 2}})
	local parts = {}
	for _, m in MILESTONES do
		local a, c = p.milestones[m], q.milestones[m]
		if a then
			if not c then return false, m .. " is never reached with double play" end
			local ratio = c.dayF / a.dayF
			if not (ratio > 0 and ratio <= 1 + 1e-9) then return false, string.format("%s: ratio %.4g", m, ratio) end
			table.insert(parts, string.format("%s %.3f", m, ratio))
		end
	end
	note("milestone day ratios " .. table.concat(parts, ", "))
	return #parts > 0, "no milestone reached"
end)

test("predict_gate_waits", function()
	local b = base()
	local p = Model.predict(b.K, b.g, b.st, b.a, "regular", {gates = {93, 93, 93, 93, 93}})
	local f93 = p.firstClear[#b.st] or math.huge
	for _, r in p.rebirths do
		if r.u < f93 then return false, string.format("rebirth %d at %.6g h, stage 93 first cleared %s", r.k, r.u, if f93 < math.huge then string.format("at %.6g h", f93) else "never") end
	end
	-- the base regular does rebirth, so the gates are what holds these back
	return #basePred("regular").rebirths >= b.K.rebirth.prestige, "the base regular does not rebirth: the case is too weak"
end)

test("idler_clears_only_when_active", function()
	local b = base()
	local p, sched = basePred("idler"), Model.schedule(b.K, "idler")
	local n = 0
	for s, u in p.firstClear do
		if not sched.isActive(u) then return false, string.format("stage %d first cleared at %.9g h, an AFK minute", s, u) end
		n += 1
	end
	if n == 0 then return false, "the idler clears nothing" end
	if Model.shopEffects(b.K, p.rebirths[#p.rebirths] and p.rebirths[#p.rebirths].after.st.owned or {}).autoUpgrade then return false, "the idler owns AutoUpgrade: the AFK rule is untested" end
	-- an AFK stretch: from the sample after its start (post) to the sample before the next point's events (pre), same run
	local stretches = 0
	for i = 1, #p.samples - 1 do
		local x, y = p.samples[i], p.samples[i + 1]
		if not x.pre and y.pre and x.run == y.run and not sched.isActive(x.u) then
			if y.invested ~= x.invested then return false, string.format("invested grew from %.9g to %.9g over the AFK stretch %.6g-%.6g h", x.invested, y.invested, x.u, y.u) end
			if not (y.held > x.held) then return false, string.format("held did not grow over the AFK stretch %.6g-%.6g h", x.u, y.u) end
			stretches += 1
		end
	end
	note(n .. " first clears, " .. stretches .. " AFK stretches")
	return stretches > 0, "no AFK stretch in the samples"
end)

test("extra_rebirths_only_if_worth", function()
	local b = base()
	local prestige = b.K.rebirth.prestige
	local parts = {}
	for _, name in TYPE_NAMES do
		local p, finalU = basePred(name), finalTargetU(b.K, name)
		local taken = 0
		for _, r in p.rebirths do
			if r.k > prestige then
				local w = p.extra[r.k]
				local own = p.milestones.final and p.milestones.final.u or math.huge
				if not (w and w.u and w.u < finalU and w.u < own and r.u >= w.u - 1e-9) then
					return false, string.format("%s rebirth %d at %.6g h: MVT %s, final target %.6g h", name, r.k, r.u, if w then w.verdict .. " " .. tostring(w.u) else "none", finalU)
				end
				taken += 1
			end
		end
		if #p.flags > 0 then return false, name .. ": " .. p.flags[1].text end
		table.insert(parts, name .. " " .. taken)
	end
	-- a rebirth that gives nothing but legacy-free kept T1 levels: the MVT must say never, and no 6th rebirth happens
	local K = anchorKnobs(function(K)
		Model.setKnob(K, "rebirth.creditsPer", 0)
		Model.setKnob(K, "rebirth.creditBoost", 0)
		Model.setKnob(K, "rebirth.rollsPer", 0)
		Model.setKnob(K, "rebirth.replayFirstClear", false)
	end)
	local p = Model.predict(K, b.g, b.st, b.a, "active")
	local w = p.extra[prestige + 1]
	note("extra rebirths taken at base: " .. table.concat(parts, ", "))
	if not (w and w.verdict == "never") then return false, "worthless rebirth 6: verdict " .. (if w then w.verdict .. " at " .. tostring(w.u) else "none") end
	return #p.rebirths == prestige, #p.rebirths .. " rebirths with a worthless rebirth 6"
end)

test("spender_rebirth_days", function()
	local b = base()
	local onlineH, days = b.sched.onlineH, {}
	for k, u in b.a.tl.rebirthU do days[k] = u / onlineH / 2.5 end
	local p = Model.predict(b.K, b.g, b.st, b.a, "regular", {rebirthDays = days, package = {incomeMult = 2.5, extraRollsPerDay = 10}})
	local onDay, atGate = 0, 0
	for k = 1, #days do
		local r = p.rebirths[k]
		if not r then return false, "rebirth " .. k .. " never happens" end
		local T, gate = days[k] * onlineH, b.a.traj.rebirthAt[k].before.frontier
		local gateU = (p.clearsByRun[k - 1] or {})[gate]
		if not gateU then return false, string.format("rebirth %d: run %d never clears its gate %d", k, k - 1, gate) end
		local due = math.max(T, gateU)
		if r.u < due - 1e-9 or r.u > due + 1 / 60 + 1e-9 then
			return false, string.format("rebirth %d at %.6g h, due %.6g h (day %.4g, gate %d cleared at %.6g h)", k, r.u, due, days[k], gate, gateU)
		end
		if T >= gateU then onDay += 1 else atGate += 1 end
	end
	note(onDay .. " on their day, " .. atGate .. " at their gate")
	return true
end)

test("mvt_power_law_cases", function()
	local grid = {}
	for u = 10, 200 do table.insert(grid, u) end
	local function power(a)
		return Model.mvt(function(u) return a * math.log(u) end, function(uR, u) return math.log(1.3) + a * math.log(u - uR) end, grid, 0)
	end
	local lo, hi = power(0.2), power(0.5)
	if not (lo.verdict == "immediately" and hi.verdict == "never") then return false, "a = 0.2: " .. lo.verdict .. ", a = 0.5: " .. hi.verdict end
	-- a saturating frontier crosses inside the grid (u = 188): "at" the earliest crossing (it keeps holding); and a rule that holds
	-- at the first point only, with a hold window, is never a hit
	local function F0(u) return 3 * (1 - math.exp(-u / 50)) end
	local function FR(uR, u) return math.log(1.3) + F0(u - uR) end
	local want
	for _, u in grid do
		if (FR(u, 2 * u) - F0(u)) / u >= F0(u + 1) - F0(u) then want = u; break end
	end
	if not (want and want > 10) then return false, "the saturating case does not cross inside the grid" end
	local cross, once = Model.mvt(F0, FR, grid, 0, 5), Model.mvt(F0, function(uR, u) return F0(uR) + (if uR == 10 then 1 else 0) end, grid, 0, 5)
	return cross.verdict == "at" and cross.u == want and once.verdict == "never",
		string.format("saturating: want at %s, got %s %s; first point only: %s %s", tostring(want), cross.verdict, tostring(cross.u), once.verdict, tostring(once.u))
end)

test("mvt_flicker_not_chosen", function()
	-- a single-point hit at u = 10 (grid[1]), misses at 11..49, a lasting hit from 50: with a 5-h hold window the answer is "at" 50;
	-- without one the lone hit at grid[1] counts, so "immediately"
	local grid = {}
	for u = 10, 200 do table.insert(grid, u) end
	local function F0(u) return 0.5 * math.log(u) end
	local function FR(uR, u) return F0(uR) + (if uR == 10 or uR >= 50 then 1 else 0) end
	local held, single = Model.mvt(F0, FR, grid, 0, 5), Model.mvt(F0, FR, grid, 0)
	return held.verdict == "at" and held.u == 50 and single.verdict == "immediately" and single.u == 10,
		string.format("hold 5: %s %s; no hold: %s %s", held.verdict, tostring(held.u), single.verdict, tostring(single.u))
end)

test("predict_no_rebirth_reference", function()
	-- the reference run never rebirths, so it never reaches Paradise; it clears arc 13 before the rebirthing regular
	local b = base()
	local p, q = basePred("regular"), Model.predict(b.K, b.g, b.st, b.a, "regular", {noRebirth = true})
	if #q.rebirths ~= 0 or q.milestones.paradise or q.milestones.final then return false, "the reference run rebirths or leaves arc 13" end
	local a, c = p.milestones.arc13, q.milestones.arc13
	note(string.format("arc 13: day %.3f without rebirths, %.3f with", c and c.dayF or -1, a.dayF))
	return c and c.dayF < a.dayF, "the no-rebirth run is not earlier at arc 13"
end)

test("idler_clears_in_day2_session", function()
	-- day 2's active half-hour [8.5, 9.0) h is played: it starts just after the day-1 streak lump at 8.5 h - 1e-9 (FWD_EPS)
	for _, u in basePred("idler").firstClear do
		if u >= 8.5 and u < 9.0 then return true end
	end
	return false, "no first clear in the idler's day-2 session"
end)

test("predict_regular_follows_anchor", function()
	-- extra: with rebirths, the forward regular (clearing on power, not on tau) rebirths when the anchor does, at its frontier stage
	-- and frontier power: the forward rule, the rebirth saving and the lump order agree with the anchor's. One stage more is allowed:
	-- a stage pinned to a replay lock's end has the threat F(t_k-) exactly, so the forward player may clear it just before the
	-- rebirth (one boss reward, 0.013 in F at k 0.072); a lump lost to the old run is 0.15.
	local b, p = base(), basePred("regular")
	local n = 0
	for k, r in b.a.traj.rebirthAt do
		local q = p.rebirths[k]
		if not q then return false, "rebirth " .. k .. " never happens" end
		local extra = q.frontier - r.before.frontier
		if not (absnear(q.u, r.u, 1 / 60 + 1e-9) and (extra == 0 or extra == 1) and absnear(q.F, r.F, 0.02)) then
			return false, string.format("rebirth %d: forward u %.6g h, frontier %d, F %.6g; anchor %.6g h, %d, %.6g", k, q.u, q.frontier, q.F, r.u, r.before.frontier, r.F)
		end
		n += 1
	end
	return n == b.K.rebirth.prestige, n .. " anchor rebirths"
end)

test("replay_ratios_consistent", function()
	-- extra: the stage ratio needs no more power than regaining F and comes no later than the fought re-clear; the curve has one
	-- point per boss of arcs 2-13 and crossArc is its first arc at or below the §7 limit
	local b = base()
	local rr = Model.replayRatios(b.K, b.g, b.st, b.a, "regular", {pred = basePred("regular")})
	local parts = {}
	for k = 1, b.K.rebirth.prestige do
		local s, f, c = rr.byRebirth[k], rr.byRebirthF[k], rr.byRebirthCleared[k]
		if not (s and s > 0 and s < math.huge and s <= f + 1e-9 and s <= c + 1e-9) then return false, string.format("rebirth %d: stage %s, F %s, cleared %s", k, tostring(s), tostring(f), tostring(c)) end
		table.insert(parts, string.format("%.3f", s))
	end
	local bosses, cross = 0, nil
	for _, x in b.st do
		if x.isBoss and x.arc >= 2 and x.arc <= b.K.paradiseLastArc then bosses += 1 end
	end
	for _, c in rr.curve do
		if not cross and c.ratio <= b.K.checks.replayRatioMax then cross = c.arc end
	end
	note("regular byRebirth " .. table.concat(parts, "/") .. ", crossArc " .. tostring(rr.crossArc))
	return #rr.curve == bosses and rr.crossArc == cross, string.format("%d curve points for %d bosses, crossArc %s vs %s", #rr.curve, bosses, tostring(rr.crossArc), tostring(cross))
end)

test("replay_ratio_power_law", function()
	for _, c in {{1.5, 0.8395}, {0.15, 0.1739}} do
		local alpha = c[1]
		local r = Model.replayRatio(function(d) return math.log(1.3) + alpha * math.log(d) end, alpha * math.log(50), 50, 1000, 1 / 60)
		if not (near(r, 1.3 ^ (-1 / alpha), 1e-6) and near(r, c[2], 0.01)) then return false, string.format("alpha %g: ratio %.9g, want %.9g", alpha, r, 1.3 ^ (-1 / alpha)) end
	end
	return true
end)

-- 12. target rows (P2.10a) --------------------------------------------------------------------------------------------------
-- The 63 section 7 ids plus the four no-rebirth INFO rows, from the shared base anchor and the base predictions. The cheap rows
-- (rolls, thresholds) run on a light context so that their mutants do not pay for the replay and rebirth runs.

local function lightCtx(K)
	local schedules = {}
	for _, name in TYPE_NAMES do schedules[name] = Model.schedule(K, name) end
	return {gacha = Model.gacha(K), schedules = schedules}
end

-- the context of the base rows (cached): the base predictions and schedules of the four types
local rowCtxCache
local function rowCtx()
	if not rowCtxCache then
		local b, preds, schedules = base(), {}, {}
		for _, name in TYPE_NAMES do
			preds[name] = basePred(name)
			schedules[name] = Model.schedule(b.K, name)
		end
		rowCtxCache = {gacha = b.g, stages = b.st, anchor = b.a, preds = preds, schedules = schedules, walls = wallsCache} -- the walls only when an earlier test built them; a row builds them itself otherwise
	end
	return rowCtxCache
end

-- P2.10b: the solved spender and the knob sweep are computed once and shared by the rows and by their own tests
local spenderCache
local function spenderOf()
	if not spenderCache then
		local pkg, pred = Model.spenderPackage(base().K, rowCtx())
		spenderCache = {package = pkg, pred = pred}
	end
	return spenderCache
end

local sensitivityCache
local function sensitivityOf()
	if not sensitivityCache then sensitivityCache = Model.sensitivity(base().K, rowCtx()) end
	return sensitivityCache
end

local rowListCache
local function rowList() -- every row at once: the rows share their reference runs
	if not rowListCache then
		local ids = table.clone(Model.ROW_IDS)
		for _, id in Model.REFERENCE_IDS do table.insert(ids, id) end
		local ctx = rowCtx()
		ctx.spender, ctx.sensitivity = spenderOf(), sensitivityOf()
		rowListCache = Model.predictions(base().K, ctx, ids)
	end
	return rowListCache
end

local function rowFromList(id)
	for _, row in rowList() do
		if row.id == id then return row end
	end
	error("no row " .. id)
end

-- one row; alone it costs only its own runs (a mutant run of one test never builds the rest)
local function rowById(id)
	for _, row in rowListCache or {} do
		if row.id == id then return row end
	end
	return Model.predictions(base().K, rowCtx(), {id})[1]
end

test("predictions_cover_ids", function()
	if #Model.ROW_IDS ~= 63 then return false, #Model.ROW_IDS .. " ROW_IDS, want 63" end
	local want, reference = {}, {}
	for _, id in Model.ROW_IDS do
		if want[id] then return false, "ROW_IDS lists " .. id .. " twice" end
		want[id] = true
	end
	for _, id in Model.REFERENCE_IDS do reference[id] = true end
	local seen, refSeen = {}, 0
	for _, row in rowList() do
		if seen[row.id] then return false, "row " .. row.id .. " twice" end
		seen[row.id] = true
		if reference[row.id] then
			refSeen += 1
		elseif not want[row.id] then
			return false, "row " .. row.id .. " is not in ROW_IDS"
		end
	end
	for id in want do
		if not seen[id] then return false, "no row " .. id end
	end
	return refSeen == #Model.REFERENCE_IDS, refSeen .. " reference rows"
end)

test("deferred_rows_have_phase", function()
	local n = 0
	for _, row in rowList() do
		if row.status == "DEFERRED" then
			n += 1
			if not (row.phase == 3 or row.phase == 4 or row.phase == 5 or row.phase == 6) then return false, row.id .. " has phase " .. tostring(row.phase) end
		end
	end
	return n == 6, n .. " deferred rows (want 6: first_fight_win, fight_length, dominant_strategies, speed_budget, onboarding_times, return_hooks)"
end)

test("legendary_rate_exact_tier", function()
	local K = Model.knobs()
	local ctx = lightCtx(K)
	local R = ctx.schedules.regular.rolls.total
	local row = Model.predictions(K, ctx, {"legendary_per_day"})[1]
	local want = 4 * 25.5 * (1 / ctx.gacha.Legendary.mean - 1 / ctx.gacha.Mythical.mean)
	note(string.format("%.4g a day", row.predicted))
	return R == 25.5 and near(row.predicted, want, 1e-12) and row.status == "PASS", string.format("R %s, predicted %s, want %s, status %s", tostring(R), tostring(row.predicted), tostring(want), row.status)
end)

test("mythical_wait_exact_tier", function()
	local K = Model.knobs()
	local ctx = lightCtx(K)
	local row = Model.predictions(K, ctx, {"mythical_wait"})[1]
	local want = Model.exactTierWait(ctx.gacha, "Mythical") / 25.5
	note(string.format("%.4g days", row.predicted))
	return near(row.predicted, want, 1e-12) and near(row.predicted, 5.53, 0.005) and row.status == "PASS", string.format("predicted %s, want %s (5.53), status %s", tostring(row.predicted), tostring(want), row.status)
end)

test("fish_cooldown_range_reported", function()
	-- the 5 s base and the 3 s floor, side by side; the row's status is the base's
	local want = {active_vs_idle_income = {1.8, 1 + 4 / 3}, no_side_source_above_job = {0.8, 4 / 3}, jackpot_rates = {25, 15}}
	for id, v in want do
		local row = rowById(id)
		local at5, at3 = row.atCooldown and row.atCooldown[5], row.atCooldown and row.atCooldown[3]
		if not (at5 and at3) then return false, id .. " has no values at 5 s and 3 s" end
		if not (near(at5.value, v[1], 1e-9) and near(at3.value, v[2], 1e-9)) then return false, string.format("%s: %.6g at 5 s, %.6g at 3 s; want %.6g and %.6g", id, at5.value, at3.value, v[1], v[2]) end
	end
	local a, n, j = rowById("active_vs_idle_income"), rowById("no_side_source_above_job"), rowById("jackpot_rates")
	-- 1.8 is inside 1.5-2 and 2.33 is not; fishing alone passes at 5 s and fails at 3 s; a 10x catch every 25 min fails the 15, the floor's 15 meets it
	if not (a.atCooldown[5].pass and not a.atCooldown[3].pass and n.atCooldown[5].pass and not n.atCooldown[3].pass and not j.atCooldown[5].pass and j.atCooldown[3].pass) then
		return false, "a per-cooldown verdict is wrong"
	end
	return a.status == "PASS" and n.status == "FAIL" and j.status == "FAIL", string.format("statuses %s / %s / %s", a.status, n.status, j.status)
end)

test("beli_held_threshold_is_day_income", function()
	local b = base()
	local row = rowById("beli_held")
	local day = Model.schedule(b.K, "regular").totalIncomeHours
	note(string.format("target %.4g h, predicted %.4g h", row.target.hi, row.predicted))
	return row.target.hi == day and row.target.lo == nil and absnear(day, 8.6667, 1e-3), "target " .. tostring(row.target.hi) .. ", the regular's day of income " .. tostring(day)
end)

test("graceful_failure_monotone", function()
	local row = rowById("graceful_failure")
	local n = 0
	for typeName, byMilestone in row.ratios do
		for m, ratio in byMilestone do
			n += 1
			if not (ratio >= 1 - 1e-9) then return false, string.format("%s %s: halved play is %.4gx the base, earlier", typeName, m, ratio) end
		end
	end
	note(string.format("%d ratios, largest %.3gx", n, row.predicted or -1))
	return n >= 12 and #row.stalled == 0, n .. " ratios, stalled: " .. table.concat(row.stalled, ", ")
end)

test("rows_well_formed", function()
	-- infinity and NaN never cross the interface: a never-happening prediction has no `predicted`, and its verdict says so
	local statuses = {PASS = true, FAIL = true, ["NO-TARGET"] = true, ["BY-CONSTRUCTION"] = true, INFO = true, DEFERRED = true, PENDING = true}
	local counts = {}
	for _, row in rowList() do
		if not statuses[row.status] then return false, row.id .. " has status " .. tostring(row.status) end
		if type(row.method) ~= "string" or type(row.target) ~= "table" or type(row.target.text) ~= "string" then return false, row.id .. " lacks a method or a target text" end
		if row.predicted ~= nil and not isNumber(row.predicted) then return false, row.id .. " predicted " .. tostring(row.predicted) end
		if row.never and (row.predicted ~= nil or row.status == "PASS" or row.status == "BY-CONSTRUCTION") then return false, row.id .. " is never but " .. row.status end
		if (row.status == "PASS" or row.status == "FAIL" or row.status == "BY-CONSTRUCTION") and row.predicted == nil and not row.never then return false, row.id .. " is " .. row.status .. " with no value" end
		for cooldown, v in row.atCooldown or {} do
			if not isNumber(v.value) then return false, row.id .. " atCooldown[" .. cooldown .. "] = " .. tostring(v.value) end
		end
		counts[row.status] = (counts[row.status] or 0) + 1
	end
	return true
end)

test("walls_determination_at_the_limit", function()
	-- one boss, wall 1 h: a P90 Determination wall of exactly 2 h meets the 2x limit (<=), a hair more does not, and one that never
	-- clears is "never" (no number, FAIL), not a ratio
	local K = Model.knobs()
	local function rowOf(detWallP90H)
		return Model.predictions(K, {stages = {{isBoss = true, band = 1}}, walls = {{wallH = 1, detWallP90H = detWallP90H}}}, {"walls_determination"})[1]
	end
	local at, over, never = rowOf(2), rowOf(2 + 1e-6), rowOf(math.huge)
	if at.status ~= "PASS" then return false, "exactly 2x is " .. at.status end
	if over.status ~= "FAIL" then return false, "2.000001x is " .. over.status end
	return never.status == "FAIL" and never.never == true and never.predicted == nil and string.find(never.note, "never", 1, true) ~= nil,
		string.format("never: status %s, never %s, predicted %s", never.status, tostring(never.never), tostring(never.predicted))
end)

test("no_rebirth_reference_rows", function()
	-- INFO rows: arc 13 with and without the scheduled rebirths; rebirth is net-negative until arc 13 for every type
	local b, parts = base(), {}
	for _, name in TYPE_NAMES do
		local row = rowById("arc13_no_rebirth." .. name)
		local with = basePred(name).milestones.arc13
		local without = Model.predict(b.K, b.g, b.st, b.a, name, {noRebirth = true}).milestones.arc13
		if row.status ~= "INFO" or not (without and row.predicted == without.dayF) then return false, name .. ": " .. row.status .. " " .. tostring(row.predicted) end
		if not (with and without.dayF < with.dayF) then return false, string.format("%s: no-rebirth day %.3f is not before %.3f", name, without.dayF, with and with.dayF or -1) end
		table.insert(parts, string.format("%s %.2f/%.2f", name, without.dayF, with.dayF))
	end
	note("no rebirth / with rebirths: " .. table.concat(parts, ", "))
	return true
end)

test("replay_ratio_row_reports_cleared", function()
	-- section 7's stage re-clear (byRebirth) decides the row; the fought re-clear (byRebirthCleared) is reported beside it
	local row = rowById("replay_ratio")
	local rr = Model.replayRatios(base().K, base().g, base().st, base().a, "regular", {pred = basePred("regular")})
	local worst = 0
	for _, v in rr.byRebirth do worst = math.max(worst, v) end
	for k = 1, base().K.rebirth.prestige do
		if row.byRebirth[k] ~= rr.byRebirth[k] or row.byRebirthCleared[k] ~= rr.byRebirthCleared[k] then return false, "rebirth " .. k .. " differs from replayRatios" end
	end
	return row.predicted == worst and row.status == "FAIL" and string.find(row.note, "byRebirthCleared", 1, true) ~= nil, string.format("predicted %s, largest byRebirth %s", tostring(row.predicted), tostring(worst))
end)

-- P2.9 re-review: worthFrom hands the MVT its one-day hold, and the hold window includes its last grid point
test("rebirth_worth_it_holds_a_day", function()
	local b = base()
	local w = Model.rebirthWorthIt(b.K, b.g, b.st, b.a, "active", 1)
	local onlineH = Model.schedule(b.K, "active").onlineH
	note(string.format("active rebirth 1 at day %s", tostring(w.day)))
	return w.verdict == "at" and w.holdH == onlineH, string.format("verdict %s (not the first grid point), holdH %s (want %s)", w.verdict, tostring(w.holdH), tostring(onlineH))
end)

test("mvt_window_end_inclusive", function()
	-- hits at 10..14, a miss at 15, then none: u = 10's window [10, 15] reaches the miss at its last grid point (<=), so no hit holds
	-- and the verdict is "never"; a window that stopped short of 15 would call u = 10 a hit
	local grid = {}
	for u = 10, 200 do table.insert(grid, u) end
	local function F0(u) return 0.5 * math.log(u) end
	local function FR(uR) return F0(uR) + (if uR >= 10 and uR <= 14 then 1 else 0) end
	local w = Model.mvt(F0, FR, grid, 0, 5)
	return w.verdict == "never", "verdict " .. w.verdict .. " at " .. tostring(w.u)
end)

-- P2.10a review fixes ---------------------------------------------------------------------------------------------------------
-- a synthetic prediction for one type, enough for the rows that read only its milestones
local function milestoneRow(K, typeName, id, dayF)
	local schedules = {}
	for _, n in TYPE_NAMES do schedules[n] = Model.schedule(K, n) end
	local preds = {[typeName] = {milestones = {final = {dayF = dayF, u = dayF * schedules[typeName].onlineH}}, rebirths = {}}}
	return Model.predictions(K, {preds = preds, schedules = schedules}, {id .. "." .. typeName})[1]
end

test("milestone_row_bounds", function()
	-- a range passes on both ends and fails a hair outside; "about N" is +-15% (checks.aboutTolerance); the idler's rows carry the open question
	local K = Model.knobs()
	local cases = {{"regular", 21, "PASS"}, {"regular", 28, "PASS"}, {"regular", 20.99, "FAIL"}, {"regular", 28.01, "FAIL"},
		{"idler", 40.25, "PASS"}, {"idler", 40.26, "FAIL"}, {"idler", 29.75, "PASS"}, {"idler", 29.74, "FAIL"}}
	for _, c in cases do
		local row = milestoneRow(K, c[1], "final_arc", c[2])
		if row.status ~= c[3] then return false, string.format("%s day %g: %s, want %s", c[1], c[2], row.status, c[3]) end
	end
	local idler = milestoneRow(K, "idler", "final_arc", 35)
	return absnear(idler.target.lo, 29.75, 1e-9) and absnear(idler.target.hi, 40.25, 1e-9) and string.find(idler.note, "OWNER-OPEN", 1, true) ~= nil,
		string.format("idler target %s-%s, note %s", tostring(idler.target.lo), tostring(idler.target.hi), tostring(idler.note))
end)

test("first_rebirth_row_in_online_days", function()
	-- the day is the type's own online days: the MVT's u over its onlineH (the regular plays 2 h a day, so u = 28 h is day 14)
	local b = base()
	local row = rowById("first_rebirth.regular")
	local w = Model.rebirthWorthIt(b.K, b.g, b.st, b.a, "regular", 1)
	local onlineH = Model.schedule(b.K, "regular").onlineH
	note(string.format("day %.4g = %.4g h / %g h", row.predicted, w.u, onlineH))
	return row.unit == "day" and onlineH == 2 and row.predicted == w.u / onlineH, string.format("predicted %s, u %s, onlineH %s", tostring(row.predicted), tostring(w.u), tostring(onlineH))
end)

test("milestone_note_counts_rebirths_before", function()
	-- "N scheduled rebirths before arc 13" counts the rebirths that come first, not all of the run's
	local K, parts = base().K, {}
	for _, name in TYPE_NAMES do
		local m, before = basePred(name).milestones.arc13, 0
		for _, r in basePred(name).rebirths do
			if r.u < m.u - 1e-9 then before += 1 end
		end
		local row = rowById("arc13_cleared." .. name)
		if string.find(row.note, before .. " scheduled rebirths before arc 13", 1, true) == nil then return false, name .. ": want " .. before .. " in " .. row.note end
		table.insert(parts, name .. " " .. before .. "/" .. #basePred(name).rebirths)
	end
	note("before arc 13 / all: " .. table.concat(parts, ", "))
	return true
end)

test("forward_stays_skip_replay", function()
	-- stage 3 is first cleared in run 1 at 5.5 h, after a replay that re-cleared stage 2 at 5.1 h: its stay is 0.4 h, not the 5.3 h since
	-- the old run's clear of stage 2; the walls rows judge these stays, so a stay over the band's maximum fails the row
	local stages = {{band = 1}, {band = 1}, {band = 1}}
	local pred = {firstClear = {0.1, 0.2, 5.5}, clearsByRun = {[0] = {0.1, 0.2}, [1] = {5.0, 5.1, 5.5}}}
	local stays = Model.forwardStays(pred, stages)
	if not (absnear(stays[1], 0.1, 1e-12) and absnear(stays[2], 0.1, 1e-12) and absnear(stays[3], 0.4, 1e-12)) then return false, string.format("stays %s / %s / %s", tostring(stays[1]), tostring(stays[2]), tostring(stays[3])) end
	local K = Model.knobs()
	local function row(max)
		return Model.predictions(K, {stages = stages, preds = {regular = pred}, anchor = {tl = {wallMaxH = function() return max end}}}, {"walls.band1"})[1]
	end
	local ok, bad = row(0.5), row(0.3)
	return ok.status == "PASS" and absnear(ok.predicted, 0.4, 1e-12) and bad.status == "FAIL", string.format("max 0.5: %s %s; max 0.3: %s", ok.status, tostring(ok.predicted), bad.status)
end)

test("reward_rhythm_worst_band", function()
	-- the median and p90 rows judge the worst band and show the pooled value beside it
	for _, id in {"reward_rhythm_median", "reward_rhythm_p90"} do
		local row = rowById(id)
		local worst = 0
		for band = 1, 4 do worst = math.max(worst, row.byBand[band]) end
		if not (#row.byBand == 4 and row.predicted == worst and isNumber(row.pooled) and row.pooled <= worst + 1e-12) then return false, string.format("%s: predicted %s, worst band %s, pooled %s", id, tostring(row.predicted), worst, tostring(row.pooled)) end
	end
	return true
end)

test("judge_refuses_nan", function()
	local K = Model.knobs()
	local ok = pcall(milestoneRow, K, "idler", "final_arc", 0 / 0)
	return not ok, "a NaN prediction got a verdict"
end)

test("replay_row_extras_say_never", function()
	-- the JSON writer refuses infinity: a re-clear that does not happen is the string "never" in the row's extras
	local real = Model.replayRatios
	Model.replayRatios = function() return {byRebirth = {0.5, math.huge}, byRebirthCleared = {math.huge, 0.4}, curve = {}} end
	local ok, rows = pcall(Model.predictions, Model.knobs(), {preds = {regular = {}}}, {"replay_ratio"})
	Model.replayRatios = real
	if not ok then return false, tostring(rows) end
	local r = rows[1]
	return r.byRebirth[2] == "never" and r.byRebirth[1] == 0.5 and r.byRebirthCleared[1] == "never" and r.byRebirthCleared[2] == 0.4, "extras: " .. tostring(r.byRebirth[2]) .. " / " .. tostring(r.byRebirthCleared[1])
end)

-- 13. sensitivity and the spender package (P2.10b) --------------------------------------------------------------------------
-- predict(opts.extraRebirths = false) skips the rebirth 6-7 MVT passes (the sweep's speed); opts.capKey / package.capKey puts a VIP
-- offline cap on the schedule, the day's lumps and the rebirth context; Model.spenderPackage solves the spender; Model.sensitivity
-- moves each knob by +-10% with the threats fixed.

test("predict_extra_rebirths_off", function()
	-- the MVT passes for rebirths 6-7 are skipped: no verdict for them, no rebirth past the prestige, milestones unchanged when the
	-- base run took no extra rebirth (the casual, and the regular the spender and the sweep are built on)
	local b = base()
	local prestige, parts = b.K.rebirth.prestige, {}
	for _, typeName in {"casual", "regular"} do
		local full = basePred(typeName)
		local cheap = Model.predict(b.K, b.g, b.st, b.a, typeName, {extraRebirths = false})
		if full.extra[prestige + 1] == nil then return false, typeName .. ": the base run has no verdict for rebirth " .. (prestige + 1) .. ": the option would prove nothing" end
		if cheap.extra[prestige + 1] ~= nil then return false, typeName .. ": the MVT ran for rebirth " .. (prestige + 1) end
		if #cheap.rebirths > prestige then return false, typeName .. ": " .. #cheap.rebirths .. " rebirths" end
		if #full.rebirths == #cheap.rebirths then
			for _, m in MILESTONES do
				local x, y = full.milestones[m], cheap.milestones[m]
				if (x == nil) ~= (y == nil) or (x and not near(x.u, y.u, 1e-9)) then return false, typeName .. ": " .. m .. " differs with no extra rebirth to explain it" end
			end
		end
		table.insert(parts, string.format("%s %d/%d", typeName, #full.rebirths, #cheap.rebirths))
	end
	note("rebirths at base / without the extras: " .. table.concat(parts, ", "))
	return true
end)

test("offline_cap_key_path", function()
	-- the regular's 11 h gap pays 1 / 2 / 2.75 income-hours (free / VIP / VIP+), twice a day; the key reaches the schedule, the day's
	-- offline lump and the forward run (opts.capKey and package.capKey alike); an unknown key errors
	local K = Model.knobs()
	local free = Model.schedule(K, "regular")
	for key, pay in {vip = 2, vipPlus = 2.75} do
		local s = Model.schedule(K, "regular", nil, key)
		if not absnear(s.incomeHours - free.incomeHours, 2 * (pay - 1), 1e-9) then return false, string.format("%s: incomeHours %.6g vs free %.6g", key, s.incomeHours, free.incomeHours) end
		local lump
		for _, e in Model.dayEvents(K, s, 2) do
			if e.kind == "offline" then lump = e.incomeMin end
		end
		if not (lump and absnear(lump, pay * 60, 1e-9)) then return false, string.format("%s: day 2 offline lump %s min, want %g", key, tostring(lump), pay * 60) end
	end
	if pcall(Model.schedule, K, "regular", nil, "gold") then return false, "an unknown cap key was accepted" end
	local b = base()
	local plain = Model.predict(b.K, b.g, b.st, b.a, "casual", {extraRebirths = false})
	local viaOpts = Model.predict(b.K, b.g, b.st, b.a, "casual", {extraRebirths = false, capKey = "vip"})
	local viaPackage = Model.predict(b.K, b.g, b.st, b.a, "casual", {extraRebirths = false, package = {capKey = "vip"}})
	local ok, why = noLater(plain, viaOpts)
	if not ok then return false, "opts.capKey: " .. why end
	for _, m in MILESTONES do
		local x, y = viaOpts.milestones[m], viaPackage.milestones[m]
		if (x == nil) ~= (y == nil) or (x and x.u ~= y.u) then return false, m .. " differs between opts.capKey and package.capKey" end
	end
	return true
end)

test("graceful_artefact_tag", function()
	-- "online-hour artefact" is tagged only for a sub-day milestone whose halved run took no more online hours than the base run AND
	-- still ends inside day 1 (a slip to day 2, the casual's, is real);
	-- a halved run that took longer in online hours is a real slip, whatever the day count
	local K = Model.knobs()
	local onlineH = {active = 5, regular = 2, idler = 8.5, casual = 1 / 3}
	local function ms(u, h) return {u = u, dayF = u / h} end
	local base, slow = {}, {}
	for name, h in onlineH do
		base[name] = {milestones = {arc3 = ms(0.1 * h, h), arc13 = ms(2 * h, h), paradise = ms(3 * h, h), final = ms(4 * h, h)}}
		slow[name] = {milestones = {arc3 = ms(0.1 * h, h / 2), arc13 = ms(2 * h, h / 2), paradise = ms(3 * h, h / 2), final = ms(4 * h, h / 2)}}
	end
	-- the idler's arc 3 (sub-day) takes 0.95 online hours when halved against 0.85: a real slip. The regular's arc 13 (day 1 or more)
	-- takes the same online hours: not sub-day, so not an artefact either. The casual's arc 3 takes fewer online hours (0.25 against 0.3)
	-- but ends on day 1.5 against day 0.9: a real second day
	base.idler.milestones.arc3, slow.idler.milestones.arc3 = ms(0.85, onlineH.idler), ms(0.95, onlineH.idler / 2)
	base.casual.milestones.arc3, slow.casual.milestones.arc3 = ms(0.3, onlineH.casual), ms(0.25, onlineH.casual / 2)
	local real = Model.predict
	Model.predict = function(_, _, _, _, typeName) return slow[typeName] end
	local ok, rows = pcall(Model.predictions, K, {preds = base}, {"graceful_failure"})
	Model.predict = real
	if not ok then return false, tostring(rows) end
	local text = rows[1].note
	local want = {["idler arc3"] = false, ["casual arc3"] = false, ["active arc3"] = true, ["regular arc3"] = true, ["regular arc13"] = false}
	for label, tag in want do
		local from = string.find(text, label, 1, true)
		if not from then return false, label .. " is not in the note" end
		local part = string.sub(text, from, string.find(text, ", ", from, true) or #text)
		if (string.find(part, "online-hour artefact", 1, true) ~= nil) ~= tag then return false, string.format("%s: want tagged %s, got %q", label, tostring(tag), part) end
	end
	return true
end)

test("spender_inverse_round_trip", function()
	-- the SOLVED income (INFO: the real package is the pass at x2), run again from scratch: the exact-tier Mythical wait is 1.5 days (the middle of section 7's 1-2) and
	-- arc 13 comes at the regular's time over 2.5, the rebirths on the regular's days over 2.5 (the Mythical wait within 2%, arc 13 at or before the target: see the staircase note below)
	local b, pkg = base(), spenderOf().package
	local reg = basePred("regular")
	local sched = Model.schedule(b.K, "regular")
	local wait = Model.exactTierWait(b.g, "Mythical") / (sched.rolls.total + pkg.extraRollsPerDay)
	if not near(wait, 1.5, 0.02) then return false, string.format("Mythical wait %.4g days, want 1.5", wait) end
	if pkg.speedup ~= 2.5 then return false, "speedup " .. tostring(pkg.speedup) end
	local days = {}
	for k, r in reg.rebirths do days[k] = r.u / sched.onlineH / pkg.speedup end
	local run = Model.predict(b.K, b.g, b.st, b.a, "regular", {package = {incomeMult = pkg.solved.incomeMult, extraRollsPerDay = pkg.extraRollsPerDay}, rebirthDays = days})
	local x, y = run.milestones.arc13, reg.milestones.arc13
	if not (x and y) then return false, "arc 13 is never reached" end
	note(string.format("rolls +%.1f/category/day, income x%.3f, arc 13 on day %.2f against %.2f", pkg.extraRollsPerDay, pkg.solved.incomeMult, x.dayF, y.dayF))
	-- Ruling (controller): "at or before the target", not within 2%. Arc 13 is a staircase in income: it coincides with rebirth 4's due
	-- time, and the rebirth saving stops investing before a due rebirth, so no income value lands between 2.23x and 2.82x (the
	-- solve takes the fast side; spender_solve_is_minimal checks that a hair less income is later).
	return x.u * pkg.speedup <= y.u * (1 + 1e-9), string.format("spender arc 13 at %.4g h x 2.5 = %.4g h, after the regular's %.4g h", x.u, x.u * pkg.speedup, y.u)
end)

test("spender_solve_is_minimal", function()
	-- arc 13 is a staircase in the income multiplier (the rebirth saving stops investing before a due rebirth), so when no multiplier
	-- lands on the target the solve takes the fast side of the jump: arc 13 at or before the target, and a hair less income is later
	local b, pkg = base(), spenderOf().package
	local target = pkg.regularArc13U / pkg.speedup
	local function arc13(m)
		local p = Model.predict(b.K, b.g, b.st, b.a, "regular", {package = {incomeMult = m, extraRollsPerDay = pkg.extraRollsPerDay}, rebirthDays = pkg.rebirthDays, extraRebirths = false})
		return p.milestones.arc13 and p.milestones.arc13.u or math.huge
	end
	local solved = pkg.solved
	local at = arc13(solved.incomeMult)
	if not (at <= target * (1 + 1e-9)) then return false, string.format("arc 13 at %.4g h, after the %.4g h target", at, target) end
	if solved.cliff == nil then
		note("no jump: arc 13 within 0.2% of the target")
		return near(at, target, 0.002), string.format("arc 13 at %.4g h against %.4g h", at, target)
	end
	local just = arc13(solved.incomeMult * (1 - 5e-4))
	note(string.format("jump over %.4g h: %.4g h at income x%.4g, %.4g h a hair below", target, at, solved.incomeMult, just))
	return just > target, string.format("a hair less income still lands at %.4g h, before the %.4g h target: the solve is not minimal", just, target)
end)

test("spender_package_purchasable", function()
	-- the package the rows report is made of products: the 2x Beli pass at exactly x2, the rolls as Reroll x5 packs, rebirths on the
	-- regular's days / 2.5; the solved multiplier is INFO beside it, and a VIP variant never calls its residual a pass
	local b, sp = base(), spenderOf()
	local pkg, p = sp.package, sp.package.products
	if pkg.incomeMult ~= 2 or p.beliPass ~= 2 then return false, string.format("income x%s, pass x%s: want exactly 2", tostring(pkg.incomeMult), tostring(p.beliPass)) end
	if not (pkg.solved and pkg.solved.incomeMult ~= 2 and near(p.residualIncomeMult, pkg.solved.incomeMult / 2, 1e-12)) then return false, "the solved multiplier is not kept beside the pass" end
	if not (near(p.rerollX5PerDay, p.robuxRollsPerDay / 5, 1e-12) and near(p.rerollX5PerWeek, 7 * p.rerollX5PerDay, 1e-12) and near(p.robuxRollsPerDay, 4 * pkg.extraRollsPerDay, 1e-12)) then return false, "Reroll x5 arithmetic" end
	local R = Model.schedule(b.K, "regular").rolls.total
	if not near(p.supplyMultiple, (R + pkg.extraRollsPerDay) / R, 1e-12) then return false, "supplyMultiple " .. tostring(p.supplyMultiple) end
	-- the row's speed-ups are the real package's prediction, per milestone, with every one outside 2-3x flagged
	local row, reg, sped = rowFromList("spender_speed"), basePred("regular").milestones, sp.pred.milestones
	local lo, hi = b.K.checks.spenderSpeed[1], b.K.checks.spenderSpeed[2]
	local outside = {}
	for _, m in MILESTONES do
		local want = reg[m].u / sped[m].u
		if not near(row.speedups[m], want, 1e-12) then return false, string.format("%s: row %s, run %s", m, tostring(row.speedups[m]), tostring(want)) end
		if want < lo or want > hi then table.insert(outside, m) end
	end
	if table.concat(row.outside, ",") ~= table.concat(outside, ",") then return false, "outside: " .. table.concat(row.outside, ",") .. " against " .. table.concat(outside, ",") end
	if not near(row.predicted, row.speedups.arc13, 1e-12) then return false, "predicted is not the arc-13 speed-up" end
	note("outside 2-3x: " .. table.concat(outside, ","))
	return string.find(row.note, "Reroll x5", 1, true) ~= nil and string.find(row.note, "no product supplies", 1, true) ~= nil, "the note lacks the products or the solve: " .. row.note
end)

test("sensitivity_shape", function()
	-- the brief's paths are listed (7 of them supply items); every one has {minus, plus} (numbers, math.huge for a milestone that
	-- appears or disappears) and is a real knob; nominal.g moves nothing: exactly 0 (a second leak check)
	local want = {"weights.Legendary", "weights.Mythical", "weights.Secret", "hardPity.Legendary", "hardPity.Mythical", "hardPity.Secret",
		"luck.strength", "prices.upgradeL1Min", "prices.upgradeMaxMin", "prices.rebirthMin", "training.k", "rebirth.mult", "rebirth.paradiseMult",
		"rebirth.creditsPer", "sources.fishCastSec", "sources.offlineRate", "sources.storyFirstMin", "sources.bossFirstMin", "ladder.Legendary",
		"ladder.Mythical", "nominal.g"}
	local listed, supply = {}, 0
	for _, path in Model.SENSITIVE_KNOBS do
		listed[path] = true
		if string.sub(path, 1, 7) == "supply." then supply += 1 end
	end
	for _, path in want do
		if not listed[path] then return false, path .. " is not in SENSITIVE_KNOBS" end
	end
	if supply ~= 7 or #Model.SENSITIVE_KNOBS ~= #want + 7 then return false, string.format("%d paths, %d supply knobs: want %d and 7", #Model.SENSITIVE_KNOBS, supply, #want + 7) end
	local result, K = sensitivityOf(), Model.knobs()
	for _, path in Model.SENSITIVE_KNOBS do
		local r = result[path]
		if not (r and type(r.minus) == "number" and type(r.plus) == "number" and r.minus >= 0 and r.plus >= 0) then return false, path .. " has no {minus, plus}" end
		Model.setKnob(K, path, 1, {owner = true}) -- errors on a path that is not a knob
	end
	local k = result["training.k"] -- the climb's own rate certainly moves milestones: a sweep that changes nothing proves nothing
	if not (k.minus > 0 and k.plus > 0) then return false, string.format("training.k moves %s / %s: the knob was not changed", tostring(k.minus), tostring(k.plus)) end
	local g = result["nominal.g"]
	return g.minus == 0 and g.plus == 0, string.format("nominal.g moves %s / %s", tostring(g.minus), tostring(g.plus))
end)

test("spender_walls_use_forward_stays", function()
	-- the regular's stage 3 first clears at 5.5 h after a replay re-cleared stage 2 at 5.1 h: a 0.4 h stay (5.3 h since the old run's
	-- clear of stage 2). The spender's, at 2.3 h after a replay to 2.1 h, is 0.2 h: half. Measured from the previous first clear it would be 2.2 h (0.4).
	local K = Model.knobs()
	local stages = {{band = 1}, {band = 1}, {band = 1}}
	local reg = {firstClear = {0.1, 0.2, 5.5}, clearsByRun = {[0] = {0.1, 0.2}, [1] = {5.0, 5.1, 5.5}}}
	local function row(stage3)
		local sp = {firstClear = {0.05, 0.1, stage3}, clearsByRun = {[0] = {0.05, 0.1}, [1] = {2.0, 2.1, stage3}}}
		return Model.predictions(K, {stages = stages, preds = {regular = reg}, spender = {package = {extraRollsPerDay = 1, incomeMult = 2, speedup = 2.5}, pred = sp}}, {"walls.spender"})[1]
	end
	local half, slow = row(2.3), row(2.4) -- 0.3 h against 0.4 h is 0.75: outside 0.35-0.65
	if not (half.status == "PASS" and absnear(half.predicted, 0.5, 1e-9)) then return false, string.format("half: %s %s", half.status, tostring(half.predicted)) end
	return slow.status == "FAIL" and absnear(slow.predicted, 0.75, 1e-9), string.format("slow: %s %s", slow.status, tostring(slow.predicted))
end)

test("spender_rows_filled", function()
	local speed, wall, myth = rowFromList("spender_speed"), rowFromList("walls.spender"), rowFromList("spender_mythical")
	local lo, hi = base().K.checks.spenderSpeed[1], base().K.checks.spenderSpeed[2]
	if speed.status ~= "INFO" or speed.predicted == nil or speed.predicted < lo or speed.predicted > hi then return false, string.format("spender_speed %s %s, want INFO inside %g-%g", speed.status, tostring(speed.predicted), lo, hi) end
	if myth.status ~= "BY-CONSTRUCTION" or myth.predicted == nil or not near(myth.predicted, 1.5, 0.02) then return false, string.format("spender_mythical %s %s", myth.status, tostring(myth.predicted)) end
	if wall.predicted == nil and not wall.never then return false, "walls.spender has no value" end
	note(string.format("speed %.3g, Mythical every %.3g days, walls %s %s", speed.predicted, myth.predicted, wall.status, tostring(wall.predicted)))
	return true
end)

test("error_containment_row", function()
	local row, result = rowFromList("error_containment"), sensitivityOf()
	local worst = 0
	for _, path in Model.SENSITIVE_KNOBS do
		worst = math.max(worst, result[path].minus, result[path].plus)
	end
	if worst == math.huge then
		-- a milestone that appears or disappears is "never", reported as a FAIL with no number
		if not (row.never and row.status == "FAIL" and row.predicted == nil) then return false, "a vanishing milestone is not reported as never: " .. row.status end
	else
		local limit = base().K.checks.errorMaxShift
		if not (row.predicted == worst and row.status == (if worst <= limit * (1 + 1e-9) then "PASS" else "FAIL")) then return false, string.format("row %s %s, largest shift %.4g", tostring(row.predicted), row.status, worst) end
	end
	note(string.format("largest shift %.3g, %s", worst, row.status))
	return true
end)

test("no_pending_rows", function()
	-- P2.11 fills leak_test, the last pending row: none is left, and the leak row passes (g moves no milestone)
	local pending = {}
	for _, row in rowList() do
		if row.status == "PENDING" then table.insert(pending, row.id) end
	end
	table.sort(pending)
	if #pending > 0 then return false, "pending: " .. table.concat(pending, ",") end
	local leak = rowFromList("leak_test")
	return leak.status == "PASS" and leak.predicted == 0, string.format("leak_test %s %s", leak.status, tostring(leak.predicted))
end)

test("spender_vip_text_pass_exceeds", function()
	-- a VIP cap brings the solve under the pass (residual below 1): the note says the pass alone exceeds the solve, and never calls the
	-- residual something "no product supplies"
	local sp = spenderOf()
	local pkg = table.clone(sp.package)
	pkg.capKey, pkg.products, pkg.solved = "vip", table.clone(pkg.products), table.clone(pkg.solved)
	pkg.products.residualIncomeMult, pkg.solved.incomeMult = 0.893, 1.786
	local row = Model.predictions(base().K, {preds = rowCtx().preds, spender = {package = pkg, pred = sp.pred}}, {"spender_speed"})[1]
	return string.find(row.note, "the pass alone exceeds the solve", 1, true) ~= nil and string.find(row.note, "no product supplies", 1, true) == nil, row.note
end)

test("spender_unreached_reported", function()
	-- a synthetic regular that clears arc 13 at 0.5 h: no income multiplier up to x64 brings the spender to 0.2 h, so the solve reports
	-- unreached (x64 kept, no cliff) instead of erroring, and the row's note says so
	local b, reg = base(), basePred("regular")
	local ctx = {gacha = b.g, stages = b.st, anchor = b.a, preds = {regular = {milestones = {arc13 = {u = 0.5}}, rebirths = reg.rebirths}},
		schedules = {regular = Model.schedule(b.K, "regular")}}
	local pkg, pred = Model.spenderPackage(b.K, ctx)
	local s = pkg.solved
	if not (s.unreached == true and s.incomeMult == 64 and s.cliff == nil and not s.floored) then
		return false, string.format("unreached %s, income x%s, cliff %s", tostring(s.unreached), tostring(s.incomeMult), tostring(s.cliff))
	end
	ctx.spender = {package = pkg, pred = pred}
	local row = Model.predictions(b.K, ctx, {"spender_speed"})[1]
	return string.find(row.note, "UNREACHED", 1, true) ~= nil and row.package.solved.unreached == true, row.note
end)

-- 14. Model.run, the consistency flags, scenarios, g invariance (P2.11) ----------------------------------------------------------
-- Two runs with the sweep off, at g = 1.8 and g = 2.2 (k solved in each). Both carry one scenario (a scenario is a whole re-solved run,
-- so the other five run in the report path only), so the leak test covers the scenario output too. The g = 2.2 run is the base out of
-- the flag tests: g is cosmetic, so any g is the base.
local SCENARIO_SUBSET = {"no first-clear on replay"}
local runCache = {}
local function runOut(g)
	if not runCache[g] then
		local K = Model.knobs()
		Model.setKnob(K, "nominal.g", g)
		runCache[g] = Model.run(K, StoryArcs, {sensitivity = false, scenarios = SCENARIO_SUBSET})
	end
	return runCache[g]
end

-- true when Model.NOMINAL_PATHS lists the leaf path: "*" is one or more segments, and a listed path covers everything under it
local function nominalPath(path)
	for _, p in Model.NOMINAL_PATHS do
		local pattern = "^" .. string.gsub(string.gsub(p, "%.", "%%."), "%*", ".+") .. "$"
		if string.match(path, pattern) or string.sub(path, 1, #p + 1) == p .. "." then return true end
	end
	return false
end

-- every leaf of a and b outside NOMINAL_PATHS, compared with == (a function or a missing key is a difference); a row of a rows list
-- is named by its id, as NOMINAL_PATHS addresses it. The first 5 differences go to acc.
local function diffLeaves(a, b, path, acc)
	if #acc >= 5 or nominalPath(path) then return end
	if type(a) ~= "table" or type(b) ~= "table" then
		if a ~= b or type(a) == "function" then table.insert(acc, string.format("%s: %s vs %s", path, tostring(a), tostring(b))) end
		return
	end
	local byId = path == "predictions" or string.match(path, "%.rows$") ~= nil
	local keys = {}
	for k in a do keys[k] = true end
	for k in b do keys[k] = true end
	for k in keys do
		local row = a[k] or b[k]
		local name = if byId and type(row) == "table" and row.id then row.id else tostring(k)
		diffLeaves(a[k], b[k], if path == "" then name else path .. "." .. name, acc)
	end
end

local function flagOf(flags, id)
	for _, f in flags do
		if f.id == id then return f end
	end
	return nil
end

test("g_invariance_outputs_identical", function()
	-- section 3's leak test: g is cosmetic, so outside the nominal paths (Beli prices and rewards, the income display, the knob itself
	-- and two Beli-display rows) the whole output is identical for g = 1.8 and g = 2.2
	local a, b = runOut(1.8), runOut(2.2)
	if a.knobs.nominal.g ~= 1.8 or b.knobs.nominal.g ~= 2.2 then return false, "the runs did not use their g" end
	if a.prices[5].upgrade[1].beli == b.prices[5].upgrade[1].beli then return false, "Beli prices do not move with g: the two runs are not different" end
	local acc = {}
	diffLeaves(a, b, "", acc)
	note(string.format("k %.6g, %d rows, %d flags, %d scenario", b.knobs.training.k, #b.predictions, #b.flags, #b.scenarios))
	return #acc == 0, table.concat(acc, "; ")
end)

test("flag_active_speed_mechanism", function()
	-- the active made the regular (a type is its schedule PLUS its targets, which set its rebirth due times) is as fast as the regular:
	-- the flag reports a ratio of 1 (against 14/4 = 3.5), income and roll ratios of exactly 1, and the inverse on the active-only sources:
	-- a multiplier, or impossible over 50x. The arc-13 targets stay the active's: they are the flag's 3.5x, not part of the rebirth schedule.
	local b = base()
	local K = Model.knobs()
	Model.setKnob(K, "training.k", 0.072)
	K.types.active = table.clone(K.types.regular)
	-- copying only the schedule gives 0.864: the active's own rebirth 4 (day 12.97) lands just before arc 13 (the rebirth staircase)
	for key, perType in K.targets do
		if key ~= "arc13" then perType.active = perType.regular end
	end
	local ctx = {gacha = b.g, stages = b.st, anchor = b.a, preds = {active = Model.predict(K, b.g, b.st, b.a, "active"), regular = basePred("regular")},
		schedules = {active = Model.schedule(K, "active"), regular = Model.schedule(K, "regular")}}
	local f = flagOf(Model.flags(K, {}, ctx), "active_speed")
	if not f then return false, "no active_speed flag" end
	local n = f.numbers
	note(string.format("ratio %s, x %s, %s", tostring(n.ratioPredicted), tostring(n.x), f.severity))
	if not (type(n.ratioPredicted) == "number" and absnear(n.ratioPredicted, 1, 1e-6)) then return false, "ratioPredicted " .. tostring(n.ratioPredicted) end
	if not (near(n.ratioTarget, 3.5, 1e-12) and near(n.incomeHoursRatio, 1, 1e-12) and near(n.rollsRatio, 1, 1e-12)) then
		return false, string.format("target %s, income %s, rolls %s", tostring(n.ratioTarget), tostring(n.incomeHoursRatio), tostring(n.rollsRatio))
	end
	if (f.severity == "impossible") ~= (type(n.x) ~= "number") then return false, f.severity .. " with x " .. tostring(n.x) end
	return table.find(f.targets, "arc13_cleared.active") ~= nil and table.find(f.targets, "arc13_cleared.regular") ~= nil, "targets " .. table.concat(f.targets, ",")
end)

test("flag_mvt_mechanism", function()
	-- a x10 rebirth is worth it at the first affordable point ("immediately", impossible against a finite target). A x1.01 rebirth with
	-- no credits and no rolls is still worth it, after the level-40 training max-out (about day 14.5): r_now falls to the rolls alone, so
	-- any positive value wins ("at" about day 15). A rebirth worth less than nothing (x0.99, nothing kept, no replay pay)
	-- never is (impossible). x1.00 with nothing at all never is either: past the max-out it re-maxes within the cycle (F_R(u + c) =
	-- F0(u + c)), which passed (a) r_cycle > r_now alone (F0's curvature: "at" day 20) but has no (b) gain over not rebirthing.
	-- The text says why a verdict is degenerate: a pure power law has no time scale
	local b = base()
	local function verdict(setup)
		local K = Model.knobs()
		Model.setKnob(K, "training.k", 0.072)
		setup(K.rebirth)
		local w = Model.rebirthWorthIt(K, b.g, b.st, b.a, "regular", 1)
		return w, flagOf(Model.flags(K, {}, {gacha = b.g, stages = b.st, mvt = {regular = {w}}}), "rebirth_mvt")
	end
	local wBig, fBig = verdict(function(rb) rb.mult = 10 end)
	local wSmall, fSmall = verdict(function(rb) rb.mult, rb.creditsPer, rb.creditBoost, rb.rollsPer = 1.01, 0, 0, 0 end)
	local wNone, fNone = verdict(function(rb) rb.mult, rb.creditsPer, rb.creditBoost, rb.rollsPer, rb.replayFirstClear, rb.keepT1Frac = 0.99, 0, 0, 0, false, 0 end)
	local wZero, fZero = verdict(function(rb) rb.mult, rb.creditsPer, rb.creditBoost, rb.rollsPer, rb.replayFirstClear, rb.keepT1Frac = 1, 0, 0, 0, false, 0 end)
	note(string.format("x10: %s, x1.01: %s day %s, x0.99: %s, x1.00: %s", wBig.verdict, wSmall.verdict, tostring(wSmall.day), wNone.verdict, wZero.verdict))
	if wBig.verdict ~= "immediately" or wNone.verdict ~= "never" or wZero.verdict ~= "never" then
		return false, string.format("verdicts %s, %s and %s, want immediately, never and never", wBig.verdict, wNone.verdict, wZero.verdict)
	end
	-- the day is the MVT's 0.25-h grid held one online day, labelled as a whole day: +-1 day
	if not (wSmall.verdict == "at" and math.abs(wSmall.day - 15) <= 1) then return false, string.format("x1.01: %s day %s, want at about day 15", wSmall.verdict, tostring(wSmall.day)) end
	for _, f in {fBig, fNone, fZero} do
		if not (f and f.severity == "impossible" and string.find(f.text, "time scale", 1, true)) then return false, "flag " .. (if f then f.severity .. ": " .. f.text else "missing") end
	end
	-- an "at" verdict is not degenerate: with no failing first_rebirth row in the context there is nothing to flag
	return fSmall == nil, "x1.01 flagged " .. (if fSmall then fSmall.severity else "")
end)

test("flag_training_saturation_mechanism", function()
	-- five levels a line max out early: every line is maxed before tau(93)
	local K, st, g = anchorKnobs(function(K) K.prices.upgradeMaxLevel = 5 end)
	local a = Model.anchorTimeline(K, g, st)
	local f = flagOf(Model.flags(K, {}, {gacha = g, stages = st, anchor = a}), "training_saturation")
	if not f then return false, "no training_saturation flag" end
	note(string.format("all lines maxed at %.3g h, tau(93) %.3g h", f.numbers.u, f.numbers.tau93))
	return f.numbers.u < a.tl.tau[#st], string.format("maxed at %s h", tostring(f.numbers.u))
end)

test("flag_owner_fixed_not_proposed", function()
	-- an inverse that would move an owner-fixed knob is reported (ownerFixed), never proposed; no proposal sets an owner-fixed knob
	local out, K = runOut(2.2), Model.knobs()
	local idler = flagOf(out.flags, "idler_vs_regular")
	if idler and not (idler.ownerFixed == true and idler.proposal == nil) then return false, "idler_vs_regular is proposed or not owner-fixed" end
	for _, f in out.flags do
		if f.ownerFixed and f.proposal ~= nil then return false, f.id .. " is owner-fixed with a proposal" end
		for path in (f.proposal and f.proposal.set) or {} do
			local ok = pcall(Model.setKnob, K, path, 1)
			if not ok then return false, f.id .. " proposes " .. path end
		end
	end
	note(if idler then string.format("idler_vs_regular: AFK pay %s for day %s", tostring(idler.numbers.afkPayNeeded), tostring(idler.numbers.targetDay)) else "no idler_vs_regular flag")
	return true
end)

test("every_fail_row_flagged", function()
	-- every FAIL row is named by a flag; every flag is well formed and names real rows
	local out, ids = runOut(2.2), {}
	for _, id in Model.ROW_IDS do ids[id] = true end
	for _, id in Model.REFERENCE_IDS do ids[id] = true end
	local severities, covered, fails = {impossible = true, conflict = true, warning = true}, {}, 0
	for _, f in out.flags do
		if not (type(f.id) == "string" and severities[f.severity] and type(f.text) == "string" and type(f.numbers) == "table" and type(f.targets) == "table" and #f.targets > 0) then
			return false, "malformed flag " .. tostring(f.id)
		end
		for _, id in f.targets do
			if not ids[id] then return false, f.id .. " names no row " .. tostring(id) end
			covered[id] = true
		end
	end
	for _, row in out.predictions do
		if row.status == "FAIL" then
			fails += 1
			if not covered[row.id] then return false, "FAIL row " .. row.id .. " has no flag" end
		end
	end
	note(string.format("%d FAIL rows, %d flags", fails, #out.flags))
	return fails > 0, "no FAIL row to check"
end)

test("scenarios_reported", function()
	-- each scenario run reports its 20 milestone rows, the rebirth values per type and its flag ids, with the anchor's passes
	local out = runOut(2.2)
	if #out.scenarios ~= #SCENARIO_SUBSET then return false, #out.scenarios .. " scenarios, want " .. #SCENARIO_SUBSET end
	for i, sc in out.scenarios do
		if sc.name ~= SCENARIO_SUBSET[i] then return false, "scenario " .. i .. " is " .. tostring(sc.name) end
		local want = {}
		for _, prefix in {"arc3_cleared", "first_rebirth", "arc13_cleared", "prestige5_paradise", "final_arc"} do
			for _, t in TYPE_NAMES do want[prefix .. "." .. t] = true end
		end
		if #sc.rows ~= 20 then return false, sc.name .. ": " .. #sc.rows .. " rows" end
		for _, row in sc.rows do
			if not want[row.id] then return false, sc.name .. ": row " .. row.id end
			want[row.id] = nil
		end
		for _, t in TYPE_NAMES do
			local v = sc.rebirthValues[t]
			if type(v) ~= "table" or v[1] == nil then return false, sc.name .. ": no rebirth values for " .. t end
			for _, field in {"legacy", "shop", "keptT1", "rolls", "replayRewards"} do
				if not isNumber(v[1][field]) then return false, sc.name .. ": " .. t .. " value[1]." .. field .. " = " .. tostring(v[1][field]) end
			end
		end
		if type(sc.flags) ~= "table" or type(sc.passes) ~= "number" or type(sc.converged) ~= "boolean" or not isNumber(sc.k) then return false, sc.name .. ": flags, passes, converged or k missing" end
		note(string.format("%s: k %.4g, %d passes, %d flags", sc.name, sc.k, sc.passes, #sc.flags))
	end
	return true
end)

-- 14. P5.0: rebirth momentum and the offline rate per VIP tier ------------------------------------------------------------------

test("momentum_shortens_replay", function()
	-- M = 4 against M = 1 on the base anchor's threats, with replayFirstClear off so a replay clear pays nothing: rebirth 1's replay
	-- ratio (the same run 0 in both, so the same denominator) falls to at most 0.75x, and every earned jump at a time point inside a
	-- replay (current < frontier) is exactly that point's lumps, so offline, crew and streak pay are never scaled
	local b = base()
	local function run(M)
		local K = anchorKnobs(function(K)
			Model.setKnob(K, "rebirth.momentum", M)
			Model.setKnob(K, "rebirth.replayFirstClear", false)
		end)
		local p = Model.predict(K, b.g, b.st, b.a, "regular", {extraRebirths = false})
		return K, p, Model.replayRatios(K, b.g, b.st, b.a, "regular", {pred = p})
	end
	local _, _, r1 = run(1)
	local K, p, r4 = run(4)
	local a, c = r1.byRebirth[1], r4.byRebirth[1]
	if not (isNumber(a) and isNumber(c)) then return false, string.format("rebirth 1 ratio: M = 1 %s, M = 4 %s", tostring(a), tostring(c)) end
	if c > 0.75 * a then return false, string.format("rebirth 1 ratio %.4g at M = 4 against %.4g at M = 1", c, a) end
	local sched, s, lumps, offline = Model.schedule(K, "regular"), p.samples, 0, 0
	for i = 2, #s do
		local pre, post = s[i - 1], s[i]
		if pre.pre and not post.pre and pre.u == post.u and pre.run == post.run and pre.run >= 1 and pre.current < pre.frontier then
			local eff, want, kinds = Model.shopEffects(K, p.rebirths[pre.run].after.st.owned), 0, 0
			local day = math.floor(pre.u / sched.onlineH) + 1
			for d = math.max(1, day - 1), day + 1 do
				for _, e in Model.dayEvents(K, sched, d) do
					if math.abs(e.u - pre.u) < 1e-9 then
						want += e.incomeMin * eff.incomeMult * (if e.kind == "offline" then eff.jobMult elseif e.kind == "crew" then eff.crewMult else 1)
						kinds += 1
						if e.kind == "offline" then offline += 1 end
					end
				end
			end
			if not absnear(post.earned - pre.earned, want, 1e-9 * math.max(1, want)) then
				return false, string.format("u %.6g h (run %d, stage %d < record %d): earned jumps %.9g, the lumps there pay %.9g", pre.u, pre.run, pre.current, pre.frontier, post.earned - pre.earned, want)
			end
			lumps += kinds
		end
	end
	note(string.format("rebirth 1 replay ratio %.3f -> %.3f; %d lumps (%d offline) inside replays paid unscaled", a, c, lumps, offline))
	return offline > 0, "no offline lump fell inside a replay: the check saw nothing"
end)

test("offline_rate_per_tier", function()
	-- a table offlineRate pays each tier its own rate up to its own cap (free 0.5 x 4 h, VIP 0.6 x 8 h, VIP+ 0.75 x 12 h), through the
	-- schedule and the day's offline lump too; a tier the table lacks errors
	local K = Model.knobs()
	Model.setKnob(K, "sources.offlineRate", {free = 0.5, vip = 0.6, vipPlus = 0.75}, {owner = true})
	for _, c in {{10, nil, 2.0}, {2, "free", 1.0}, {10, "vip", 4.8}, {6, "vip", 3.6}, {20, "vipPlus", 9.0}, {11, "vipPlus", 8.25}, {0, "vip", 0}} do
		local got = Model.offlinePay(K, c[1], c[2])
		if not absnear(got, c[3], 1e-12) then return false, string.format("offlinePay(%g, %s) = %.12g, want %g", c[1], tostring(c[2]), got, c[3]) end
	end
	local free = Model.schedule(K, "regular") -- the regular's 11 h gap, twice a day
	for key, pay in {vip = 4.8, vipPlus = 8.25} do
		local sc = Model.schedule(K, "regular", nil, key)
		if not absnear(sc.incomeHours - free.incomeHours, 2 * (pay - 2), 1e-9) then return false, string.format("%s: incomeHours %.6g vs free %.6g", key, sc.incomeHours, free.incomeHours) end
		local lump
		for _, e in Model.dayEvents(K, sc, 2) do
			if e.kind == "offline" then lump = e.incomeMin end
		end
		if not (lump and absnear(lump, pay * 60, 1e-9)) then return false, string.format("%s: day 2 offline lump %s min, want %g", key, tostring(lump), pay * 60) end
	end
	Model.setKnob(K, "sources.offlineRate", {free = 0.5}, {owner = true})
	return not pcall(Model.offlinePay, K, 5, "vip"), "a tier missing from the rate table was accepted"
end)

test("wall_skipped_when_replay_never_regains", function()
	-- a stage whose wall starts after a replay lock has no wall when that run never regains F(t_k-) before the stage's own target
	-- (it errored before: the one-week design's tight rebirths at M = 1 hit it), and a wall from the regain when the run does regain it
	local b = base()
	local function point(u, run, current, lnm)
		return {u = u, lnm = lnm, lnBuild = 0, N = {Fruit = 0, Style = 0, Weapon = 0, Bloodline = 0}, run = run, current = current, tiers = 3, tr = Model.newTraining(b.K)}
	end
	local one = {index = 1, arc = 1, id = 1, name = "one", isBoss = false, band = 1, newWorld = false}
	local two = {index = 2, arc = 1, id = 2, name = "two", isBoss = false, band = 1, newWorld = false}
	local tl = {tau = {[0] = 0, [1] = 1, [2] = 3}, replayWindows = {{from = 1, to = 2}}}
	local function traj(lastLnm)
		return {samples = {point(0, 0, 0, 0), point(1, 1, 0, 0), point(2.5, 1, 1, lastLnm)}, firstClear = {[1] = {u = 1, s = 1, run = 0}},
			rebirthAt = {[1] = {u = 1, F = 10, after = {owned = {}}}}}
	end
	local never = Model.anchor(b.K, b.g, {one, two}, tl, traj(5), {0.1, 20})
	if not never[1] or never[2] then return false, string.format("never regained: stage 1 wall %s, stage 2 wall %s", tostring(never[1] ~= nil), tostring(never[2] ~= nil)) end
	local back = Model.anchor(b.K, b.g, {one, two}, tl, traj(10), {0.1, 20})
	return back[2] ~= nil and absnear(back[2].arrivalU, 2.5, 1e-12) and absnear(back[2].wallH, 0.5, 1e-12), "regained at 2.5 h: arrival " .. tostring(back[2] and back[2].arrivalU)
end)

-- 15. P5.0b: skip below the record, record-based rebirth credits ----------------------------------------------------------------

test("skip_replay_costs_no_time", function()
	-- keepTraining 1 keeps the run's power through rebirth 1, so every old stage with P >= 2x its threat (lnm >= threat + 0.5 ln 2)
	-- is re-cleared at one instant with skip, and one fight (minStageMin) apart without it
	local b = base()
	local function run(skip)
		local K = anchorKnobs(function(K)
			Model.setKnob(K, "rebirth.keepTraining", 1)
			Model.setKnob(K, "rebirth.replayFirstClear", false)
			Model.setKnob(K, "rebirth.skipMargin", skip)
		end)
		return K, Model.predict(K, b.g, b.st, b.a, "regular", {extraRebirths = false})
	end
	local K, on = run(2)
	local _, off = run(false)
	local r = on.rebirths[1]
	local lnm = Model.powerLog(K, b.g, r.after.st).lnm
	local n = 0
	while n < r.frontier and b.a.threats[n + 1] and b.a.threats[n + 1] + 0.5 * math.log(2) <= lnm do n += 1 end
	if n < 10 then return false, string.format("only %d stages are skippable after rebirth 1 (record %d)", n, r.frontier) end
	local c1, c0 = on.clearsByRun[1], off.clearsByRun[1]
	local minStage = K.timeline.minStageMin / 60
	for s = 1, n do
		if not (c1[s] and c1[s] == c1[1]) then return false, string.format("skip: stage %d at %s, stage 1 at %s", s, tostring(c1[s]), tostring(c1[1])) end
	end
	if c1[1] - r.u >= minStage then return false, string.format("skip: the replay starts %.4g h after the rebirth", c1[1] - r.u) end
	local spread = c0[n] - c0[1]
	if spread < (n - 1) * minStage - 1e-9 then return false, string.format("no skip: stages 1-%d re-cleared within %.4g h, want >= %d fights", n, spread, n - 1) end
	note(string.format("%d stages skipped at once; %.0f min of fights without skip", n, spread * 60))
	return true
end)

test("credits_only_from_new_records", function()
	-- creditsPerNewStage: credits = per stage x stages beyond the record held when the run began; a replay to the same record pays 0
	local K, _, g = anchorKnobs(function(K) Model.setKnob(K, "rebirth.creditsPerNewStage", 3) end)
	local function reborn(st, frontier)
		st.frontier, st.current = frontier, frontier
		return Model.applyRebirth(K, st, Model.rebirthContext(K, g, st, "regular"))
	end
	local paid = {}
	local st = Model.newState(K)
	for i, f in {20, 20, 25} do
		local value
		st, value = reborn(st, f)
		paid[i] = value.credits
	end
	if paid[1] ~= 60 or paid[2] ~= 0 or paid[3] ~= 15 then return false, string.format("credits %s/%s/%s, want 60/0/15", tostring(paid[1]), tostring(paid[2]), tostring(paid[3])) end
	return st.runRecord == 25, "runRecord " .. tostring(st.runRecord) .. " after a rebirth at record 25"
end)

test("keep_training_never_lowers_power", function()
	-- P5.0c (owner): with keepTraining 1 a rebirth keeps every line at its level, even with T2/T3 closed again by the tier unlocks
	-- (the old re-spend poured the kept minutes into T1 alone), and KeepT1Upgrades is then worth nothing
	local K, _, g = anchorKnobs(function(K)
		Model.setKnob(K, "rebirth.keepTraining", 1)
		Model.setKnob(K, "training.tierUnlocks", true)
	end)
	local st = Model.newState(K)
	Model.spend(K, st.tr, 3000, 3)
	for _, levels in {{1, 1}, {7.5, 3}} do -- an uneven state too: T1 ahead of T2/T3
		local ctx = Model.rebirthContext(K, g, st, "regular")
		if ctx.keptT1Gain ~= 0 then return false, "keptT1Gain " .. ctx.keptT1Gain .. " with all training kept" end
		local new = Model.applyRebirth(K, st, ctx)
		if Model.trainingLogOf(K, new.tr) < Model.trainingLogOf(K, st.tr) - 1e-12 then return false, "the rebirth lowered training power" end
		for i, line in new.tr.lines do
			if line.level ~= st.tr.lines[i].level then return false, "line " .. i .. " went from " .. st.tr.lines[i].level .. " to " .. line.level end
		end
		for _, line in st.tr.lines do line.level = if line.tier == 1 then line.level + levels[1] else line.level + levels[2] end
	end
	return true
end)

table.sort(failed)
if #failed == 0 then
	table.insert(out, "ALL PASSED")
else
	table.insert(out, #failed .. " FAILED: " .. table.concat(failed, ", "))
end
return table.concat(out, "\n")
