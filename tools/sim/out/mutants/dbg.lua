local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", 0.068116)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local a = Model.anchorTimeline(K, g, st)
local out = {}
local function add(...) table.insert(out, string.format(...)) end
local p = Model.predict(K, g, st, a, "regular")
for k = 1, 5 do
	local ar, fr = a.traj.rebirthAt[k], p.rebirths[k]
	add("k%d anchor u %.3f F %.5f front %d replayH %.3f | fwd u %.3f F %.5f front %d", k, ar.u, ar.F, ar.before.frontier, a.replayH[k], fr.u, fr.F, fr.frontier)
	-- forward regain time
	local reg
	for _, x in p.samples do if x.run == k and x.u >= fr.u and x.lnm >= fr.F then reg = x.u; break end end
	local regA
	for _, x in a.traj.samples do if x.run == k and x.u >= ar.u and x.lnm >= ar.F then regA = x.u; break end end
	add("   regain fwd %.3f h after, anchor %.3f h after; fwd lnm at +1h %.5f anchor %.5f", (reg or 0/0) - fr.u, (regA or 0/0) - ar.u, (function() for _, x in p.samples do if x.run == k and x.u >= fr.u + 1 then return x.lnm end end end)(), a.traj.at(ar.u + 1, k).lnm)
	-- invested/earned compare
	local function fAt(u) local best; for _, x in p.samples do if x.u <= u then best = x end end return best end
	local x = fAt(fr.u + 1)
	add("   +1h fwd earned %.1f invested %.1f held %.1f cur %d; anchor earned %.1f invested %.1f cur %d", x.earned, x.invested, x.held, x.current, a.traj.at(ar.u+1,k).earned, a.traj.at(ar.u+1,k).invested, a.traj.at(ar.u+1,k).current)
end
-- held max for idler: where
local pi = Model.predict(K, g, st, a, "idler")
local best, bu = -1, nil
for _, x in pi.samples do if x.held > best then best, bu = x.held, x end end
add("idler max held %.1f min at u %.2f run %d current %d pre %s", best, bu.u, bu.run, bu.current, tostring(bu.pre))
return table.concat(out, "\n")
