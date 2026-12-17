local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs()
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local t0 = os.clock()
Model.solveK(K, g, st)
local a = Model.anchorTimeline(K, g, st)
local out = {string.format("k %.6f", K.training.k)}
local function add(...) table.insert(out, string.format(...)) end
for _, name in Model.TYPES do
	local p = Model.predict(K, g, st, a, name)
	local q = Model.predict(K, g, st, a, name, {noRebirth = true})
	local m = p.milestones
	add("== %s: arc3 %.3f arc13 %.3f paradise %s final %s | noRebirth arc13 %s; extras taken %d; flags %d", name, m.arc3.dayF, m.arc13.dayF,
		m.paradise and string.format("%.3f", m.paradise.dayF) or "-", m.final and string.format("%.3f", m.final.dayF) or "-",
		q.milestones.arc13 and string.format("%.3f", q.milestones.arc13.dayF) or "never", #p.rebirths - K.rebirth.prestige, #p.flags)
	for _, r in p.rebirths do add("  rebirth %d day %.2f frontier %d", r.k, r.u / p.onlineH, r.frontier) end
	for k = 1, 7 do
		local w = Model.rebirthWorthIt(K, g, st, a, name, k)
		add("  MVT k=%d: %s %s", k, w.verdict, w.u and string.format("day %.2f (u %.2f) arc %d stage %d rNow %.4g rCycle %.4g", w.u / p.onlineH, w.u, w.arc, w.stage, w.rNow, w.rCycle) or (w.reason or ""))
	end
	if name == "regular" then
		for _, u in {28, 28.25, 40} do
			local x; for _, y in q.samples do if y.u <= u + 1e-9 and not y.pre then x = y end end
			add("  noRebirth regular at %g h: held %.0f invested %.0f current %d", u, x.held, x.invested, x.current)
		end
	end
end
add("total %.1fs", os.clock() - t0)
return table.concat(out, "\n")
