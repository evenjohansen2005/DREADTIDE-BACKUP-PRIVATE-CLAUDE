local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", 0.068116)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local a = Model.anchorTimeline(K, g, st)
local t = os.clock()
local p = Model.predict(K, g, st, a, "regular", {gates = {93,93,93,93,93}})
local dt = os.clock() - t
return string.format("gate93 predict: %.3fs, %d samples, uEnd %.1f -> %.2f us/sample", dt, #p.samples, p.uEnd, dt / #p.samples * 1e6)
