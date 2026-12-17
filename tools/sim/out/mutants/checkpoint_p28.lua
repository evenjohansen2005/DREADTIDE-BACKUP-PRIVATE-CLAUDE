-- temporary: P2.8 checkpoint-1 findings at base (solved k). git-ignored, not committed.
local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs()
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local k = Model.solveK(K, g, st)
local a = Model.anchorTimeline(K, g, st)
local A = Model.anchor(K, g, st, a.tl, a.traj, a.threats)
local tl = a.tl
local out = {}
local function p(...) table.insert(out, string.format(...)) end
p("k = %.6f, converged %s in %d passes", k, tostring(a.converged), a.passes)
for kk, w in tl.replayWindows do p("rebirth %d at %.4f h (day %.2f), replay to %.4f h (%.3f h)", kk, w.from, w.from / 2, w.to, w.to - w.from) end
p("paradiseU %.4f h", tl.paradiseU)
for _, f in tl.flags do p("flag %s %s", f.id, f.text) end
local function ratio(x, w) return if x == math.huge then math.huge else x / w end
local function fmt(x) return if x == math.huge then "inf" elseif x == nil then "-" else string.format("%.3f", x) end
p("s\tarc\trole\tband\twallMin\tstayMin\tmaxMin\tM\tlnM\tr\trTrain\tcheck\ttrainOnly/w\tP90/w\tdet/w\tdetP90/w")
local rows = {}
for s, x in A do table.insert(rows, s) end
table.sort(rows)
local nCheckFail, nTO, nTO90, nDet90, nDet, nOverMax, nStayOver, nFlat, bosses = 0, 0, 0, 0, 0, 0, 0, 0, 0
local list = {}
for _, s in rows do
	local x, stg = A[s], st[s]
	local maxH = tl.wallMaxH(stg.band)
	local to, to90 = ratio(x.trainOnlyWallH, x.wallH), ratio(x.trainOnlyWallP90H, x.wallH)
	local d, d90 = x.detWallH and ratio(x.detWallH, x.wallH), x.detWallP90H and ratio(x.detWallP90H, x.wallH)
	if not x.trainCheck then nCheckFail += 1 end
	if to > 2 then nTO += 1 end
	if to90 > 2 then nTO90 += 1 end
	if stg.isBoss then bosses += 1; if d90 > 2 then nDet90 += 1 end; if d > 2 then nDet += 1 end end
	if x.wallH > maxH + 1e-9 then nOverMax += 1 end
	if tl.stay[s] > maxH + 1e-9 then nStayOver += 1 end
	if math.log(x.M) <= 1e-9 then nFlat += 1 end
	p("%d\t%d\t%s\t%d\t%.2f\t%.2f\t%.1f\t%.4g\t%.4f\t%.4f\t%.4f\t%s\t%s\t%s\t%s\t%s", s, stg.arc, tl.role[s], stg.band, x.wallH * 60, tl.stay[s] * 60, maxH * 60,
		x.M, math.log(x.M), x.r, x.rTrain, tostring(x.trainCheck), fmt(to), fmt(to90), fmt(d), fmt(d90))
	table.insert(list, {s = s, to = to, to90 = to90, d90 = d90, arc = stg.arc, role = tl.role[s], wallMin = x.wallH * 60, ratioCheck = x.rTrain * 2 * x.wallH / math.log(x.M)})
end
p("walls %d (bosses %d); trainCheck false %d; trainOnly > 2x %d; trainOnly P90 > 2x %d; det > 2x %d bosses; det P90 > 2x %d bosses; wallH > band max %d; stay > band max %d; flat ln M <= 1e-9: %d",
	#rows, bosses, nCheckFail, nTO, nTO90, nDet, nDet90, nOverMax, nStayOver, nFlat)
-- by arc
local arcs = {}
for _, r in list do
	local e = arcs[r.arc] or {n = 0, to = 0, to90 = 0, d90 = 0, fail = 0, fail90 = 0, chk = 0, minM = math.huge, maxM = 0}
	e.n += 1
	e.to, e.to90 = math.max(e.to, r.to), math.max(e.to90, r.to90)
	if r.d90 then e.d90 = math.max(e.d90, r.d90) end
	if r.to > 2 then e.fail += 1 end
	if r.to90 > 2 then e.fail90 += 1 end
	if A[r.s].trainCheck == false then e.chk += 1 end
	e.minM, e.maxM = math.min(e.minM, A[r.s].M), math.max(e.maxM, A[r.s].M)
	arcs[r.arc] = e
end
p("arc\tn\tM range\tmax trainOnly/w\tmax P90/w\tboss detP90/w\t#>2x\t#P90>2x\t#checkFail")
for arc = 1, 18 do
	local e = arcs[arc]
	if e then p("%d\t%d\t%.3g-%.3g\t%s\t%s\t%s\t%d\t%d\t%d", arc, e.n, e.minM, e.maxM, fmt(e.to), fmt(e.to90), fmt(e.d90), e.fail, e.fail90, e.chk) end
end
table.sort(list, function(x, y) if x.to90 ~= y.to90 then return x.to90 > y.to90 end return x.to > y.to end)
p("worst 10 by P90 training-only wall / target:")
for i = 1, 10 do local r = list[i]; p("  stage %d (arc %d, %s, %.1f min): trainOnly %s, P90 %s, detP90 %s, rTrain/(lnM/2w) %.3f", r.s, r.arc, r.role, r.wallMin, fmt(r.to), fmt(r.to90), fmt(r.d90), r.ratioCheck) end
table.sort(list, function(x, y) return x.to > y.to end)
p("worst 10 by training-only wall / target:")
for i = 1, 10 do local r = list[i]; p("  stage %d (arc %d, %s, %.1f min): trainOnly %s, P90 %s", r.s, r.arc, r.role, r.wallMin, fmt(r.to), fmt(r.to90)) end
-- training saturation at a few arrivals
for _, s in {40, 68, 69, 80, 93} do
	local arr = a.traj.at(tl.tau[s - 1])
	local lv = {}
	for _, line in arr.tr.lines do table.insert(lv, string.format("%.1f", line.level)) end
	p("arrival of stage %d: run %d, lines {%s}, lnTrain %.3f", s, arr.run, table.concat(lv, " "), arr.lnTrain)
end
return table.concat(out, "\n")
