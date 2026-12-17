local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs()
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local t0 = os.clock()
local k = Model.solveK(K, g, st)
local a = Model.anchorTimeline(K, g, st)
local out = {string.format("k = %.6f (solve+anchor %.1fs), converged %s", k, os.clock() - t0, tostring(a.converged))}
local function add(...) table.insert(out, string.format(...)) end
for _, f in a.tl.flags do add("flag %s %s", f.id, f.text) end
for kk, r in a.traj.rebirthAt do add("anchor rebirth %d u %.3f frontier %d", kk, r.u, r.before.frontier) end
local function tgt(t) if not t then return "-" end if t.about then return "~" .. t.about end if t.lo then return t.lo .. "-" .. t.hi end local m = t.max return "<= " .. (m.onlineH and (m.onlineH .. " onlineH") or m.sessions and (m.sessions .. " session") or (m.days .. " days")) end
for _, name in Model.TYPES do
	local t1 = os.clock()
	local p = Model.predict(K, g, st, a, name)
	local dt = os.clock() - t1
	add("== %s (predict %.2fs, onlineH %.4g, uEnd %.2f)", name, dt, p.onlineH, p.uEnd)
	for _, m in {"arc3", "arc13", "paradise", "final"} do
		local x = p.milestones[m]
		local tk = if m == "paradise" then "paradise" else m
		add("  %-8s %s  target %s", m, x and string.format("u %.3f h, day %d (%.3f)", x.u, x.day, x.dayF) or "never", tgt(K.targets[tk][name]))
	end
	for _, r in p.rebirths do add("  rebirth %d: u %.3f h day %d (%.2f), frontier %d (arc %d), current %d, credits %d spent %d bought %s", r.k, r.u, r.day, r.u / p.onlineH, r.frontier, st[r.frontier].arc, r.current, r.value.credits, r.value.spent, (function() local s = {} for n, l in r.value.bought do table.insert(s, n .. "+" .. l) end table.sort(s) return table.concat(s, ",") end)()) end
	for kk, w in p.extra do add("  extra MVT k=%d: %s %s", kk, w.verdict, w.u and string.format("u %.2f day %d arc %d", w.u, w.day, w.arc) or "") end
	add("  beliHeldMaxH %.3f h (day income %.3f h)", p.beliHeldMaxH, Model.schedule(K, name).totalIncomeHours)
	local t2 = os.clock()
	local rr = Model.replayRatios(K, g, st, a, name, {pred = p})
	local parts = {}
	for kk = 1, 7 do if rr.byRebirth[kk] then table.insert(parts, string.format("k%d %.3f/F %.3f/cl %.3f", kk, rr.byRebirth[kk], rr.byRebirthF[kk], rr.byRebirthCleared[kk])) end end
	add("  replay (stage/F/cleared): %s  (%.2fs)", table.concat(parts, "; "), os.clock() - t2)
	parts = {}
	for _, c in rr.curve do table.insert(parts, string.format("a%d %.3f", c.arc, c.ratio)) end
	add("  curve: %s; crossArc %s", table.concat(parts, ", "), tostring(rr.crossArc))
	for kk = 1, 7 do
		local t3 = os.clock()
		local w = Model.rebirthWorthIt(K, g, st, a, name, kk)
		add("  MVT k=%d: %s %s (%.2fs)%s", kk, w.verdict, w.u and string.format("u %.2f h, day %d (%.2f), arc %d stage %d, rNow %.4g rCycle %.4g", w.u, w.day, w.u / p.onlineH, w.arc, w.stage, w.rNow, w.rCycle) or "", os.clock() - t3, w.reason and (" " .. w.reason) or "")
	end
end
add("total %.1fs", os.clock() - t0)
return table.concat(out, "\n")
