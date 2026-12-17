local which = ...
local Model = require(which)
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", 0.068116)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local a = Model.anchorTimeline(K, g, st)
local out = {}
for _, name in Model.TYPES do
	for k = 1, 6 do
		local t = os.clock()
		local w = Model.rebirthWorthIt(K, g, st, a, name, k)
		table.insert(out, string.format("%s k%d %s %s (%.1fs)", name, k, w.verdict, w.u and string.format("u %.2f day %d arc %d", w.u, w.day, w.arc) or "", os.clock() - t))
	end
end
return table.concat(out, "\n")
