local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", 0.068116)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local a = Model.anchorTimeline(K, g, st)
local out = {}
local function add(...) table.insert(out, string.format(...)) end
local p = Model.predict(K, g, st, a, "idler")
for _, x in p.samples do if (x.u > 8.3 and x.u < 9.1) or (x.u > 16.8 and x.u < 17.6) then add("u %.10f pre %s lnm %.4f held %.1f inv %.1f earned %.1f cur %d", x.u, tostring(x.pre), x.lnm, x.held, x.invested, x.earned, x.current) end end
return table.concat(out, "\n")
