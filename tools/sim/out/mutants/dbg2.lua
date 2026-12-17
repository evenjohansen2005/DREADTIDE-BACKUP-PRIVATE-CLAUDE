local Model = require("../../model")
local StoryArcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))
local K = Model.knobs(); Model.setKnob(K, "training.k", 0.068116)
local st, g = Model.stages(StoryArcs, K), Model.gacha(K)
local a = Model.anchorTimeline(K, g, st)
local out = {}
local function add(...) table.insert(out, string.format(...)) end
local p = Model.predict(K, g, st, a, "regular")
local function comp(pw) return string.format("lnm %.4f train %.4f build %.4f gear %.4f leg %.4f shop %.4f", pw.lnm, pw.lnTrain, pw.lnBuild, pw.lnGear, pw.lnLegacy, pw.lnShop) end
local fr, ar = p.rebirths[1], a.traj.rebirthAt[1]
add("fwd after  %s N %.3f", comp(Model.powerLog(K, g, fr.after.st)), fr.after.st.N.Fruit)
add("anch after %s N %.3f", comp(Model.powerLog(K, g, ar.after)), ar.after.N.Fruit)
add("fwd before %s held %.1f", comp(Model.powerLog(K, g, (function() return fr.after.st end)())), fr.after.st.held)
local s = a.traj.at(9, 1)
add("anchor at 9: lnm %.4f train %.4f build %.4f gear %.4f leg %.4f shop %.4f", s.lnm, s.lnTrain, s.lnBuild, s.lnGear, s.lnLegacy, s.lnShop)
for _, x in p.samples do if x.u >= 8 and x.u <= 9.02 and not x.pre and (math.abs(x.u*60 - math.floor(x.u*60+0.5)) < 1e-6) and math.floor(x.u*60+0.5) % 6 == 0 then add("fwd u %.3f lnm %.4f cur %d earned %.1f inv %.1f held %.1f", x.u, x.lnm, x.current, x.earned, x.invested, x.held) end end
for _, x in a.traj.samples do if x.u >= 8 and x.u <= 9.02 and x.run == 1 and math.floor(x.u*60+0.5) % 6 == 0 then add("anc u %.3f lnm %.4f cur %d earned %.1f inv %.1f", x.u, x.lnm, x.current, x.earned, x.invested) end end
add("anchor before invested %.1f earned %.1f held %.1f trmin %.1f | after trmin %.1f", ar.before.invested, ar.before.earned, ar.before.held, ar.before.tr.minutes, ar.after.tr.minutes)
local fb = p.rebirths[1]
add("fwd after invested %.1f earned %.1f trmin %.1f", fb.after.st.invested, fb.after.st.earned, fb.after.st.tr.minutes)
for _, x in a.traj.samples do if x.run == 1 and math.abs(x.u - 8.3) < 1e-6 then add("anchor 8.3 trmin %.1f lnTrain %.4f", x.tr.minutes, x.lnTrain); local lv = {} for _, l in x.tr.lines do table.insert(lv, string.format("%.2f", l.level)) end add("  levels %s", table.concat(lv, " ")) break end end
local lv = {} for _, l in fb.after.st.tr.lines do table.insert(lv, string.format("%.2f", l.level)) end add("fwd after levels %s", table.concat(lv, " "))
local lv2 = {} for _, l in ar.after.tr.lines do table.insert(lv2, string.format("%.2f", l.level)) end add("anc after levels %s", table.concat(lv2, " "))
return table.concat(out, "\n")
