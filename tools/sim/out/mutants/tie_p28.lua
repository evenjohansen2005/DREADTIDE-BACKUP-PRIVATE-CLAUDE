-- temporary: does any stage arrive exactly at a rebirth (tau(s-1) == rebirthU[k]) at base or in a scenario? git-ignored.
local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local out = {}
local runs = {{name = "base", set = {}}}
for _, sc in Model.knobs().scenarios do table.insert(runs, sc) end
for _, sc in runs do
	local K = Model.knobs()
	for path, v in sc.set do Model.setKnob(K, path, v) end
	local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
	local ok, err = pcall(function()
		Model.solveK(K, g, st)
		local a = Model.anchorTimeline(K, g, st)
		local A = Model.anchor(K, g, st, a.tl, a.traj, a.threats)
		local ties, n, fail, fail90, det90 = {}, 0, 0, 0, 0
		for s, x in A do
			n += 1
			for kk, u in a.tl.rebirthU do
				if a.tl.tau[s - 1] == u then table.insert(ties, s .. "@" .. kk) end
			end
			if x.trainOnlyWallH > 2 * x.wallH then fail += 1 end
			if x.trainOnlyWallP90H > 2 * x.wallH then fail90 += 1 end
			if x.detWallP90H and x.detWallP90H > 2 * x.wallH then det90 += 1 end
		end
		table.insert(out, string.format("%-26s k %.6f conv %s: %d walls, trainOnly>2x %d, P90>2x %d, bossDetP90>2x %d, ties {%s}", sc.name, K.training.k, tostring(a.converged), n, fail, fail90, det90, table.concat(ties, " ")))
	end)
	if not ok then table.insert(out, sc.name .. " ERROR " .. tostring(err)) end
end
return table.concat(out, "\n")
