local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", 0.072)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local t = os.clock()
local a = Model.anchorTimeline(K, g, st)
local out = {string.format("anchor %.2f", os.clock() - t)}
for _, name in Model.TYPES do
	t = os.clock()
	local p = Model.predict(K, g, st, a, name)
	local parts = {}
	for k, w in p.extra do table.insert(parts, k .. ":" .. w.verdict) end
	table.insert(out, string.format("%s %.2fs samples %d extra %s", name, os.clock() - t, #p.samples, table.concat(parts, ",")))
end
return table.concat(out, "\n")
