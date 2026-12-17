local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", tonumber((...)) or 0.068116)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local a = Model.anchorTimeline(K, g, st)
local out = {}
local function add(...) table.insert(out, string.format(...)) end
local p = Model.predict(K, g, st, a, "regular")
for s = 49, 60 do
	local fc = a.traj.firstClear[s]
	add("s%d tau %.4f (run %s) threat %s | fwd first %s run2 %s", s, a.tl.tau[s], fc and fc.run or "-", tostring(a.threats[s] and string.format("%.5f", a.threats[s])), tostring(p.firstClear[s] and string.format("%.4f", p.firstClear[s])), tostring(p.clearsByRun[2] and p.clearsByRun[2][s] and string.format("%.4f", p.clearsByRun[2][s])))
end
for _, w in a.tl.replayWindows do add("window %.4f-%.4f", w.from, w.to) end
-- forward lnm vs anchor lnm in run 2
for _, u in {17.0, 18.0, 19.0, 19.5, 19.9, 19.98} do
	local x
	for _, y in p.samples do if y.u <= u + 1e-9 and not y.pre then x = y end end
	add("u %.2f fwd lnm %.5f earned %.1f inv %.1f held %.1f cur %d | anc lnm %.5f earned %.1f inv %.1f cur %d", u, x.lnm, x.earned, x.invested, x.held, x.current, a.traj.at(u).lnm, a.traj.at(u).earned, a.traj.at(u).invested, a.traj.at(u).current)
end
return table.concat(out, "\n")
