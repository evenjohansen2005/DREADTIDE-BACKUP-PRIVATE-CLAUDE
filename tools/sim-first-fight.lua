local RS, SSS, SS = game:GetService('ReplicatedStorage'), game:GetService('ServerScriptService'), game:GetService('ServerStorage')
local PD = require(RS.Data.DataIndex)
local BC = require(SSS.Server.BuildCalculator)
local CR = require(SS.CombatResolver)
local function newStats()
  local state = PD.CreateState()
  BC.applyBuildBonuses(state, PD)
  local ps = state.Stats
  ps.HakiArmament, ps.HakiObservation, ps.HakiConqueror = 0,0,0
  ps._ConsecutiveLosses, ps._ActivePassives, ps._RebirthCount = 0, {}, 0
  ps._SkillDMGMult, ps._CritDamageMult, ps._VitalityShieldPct, ps._ConquerorAuraChance, ps._FruitPassiveMult = 1,1.75,0,0,1
  return ps
end
local stage
for i, arc in ipairs(PD.StoryArcs) do if i==1 then for _, s in ipairs(arc.Stages) do if s.Id==1 then stage=s end end end end
local function run(policy, n)
  local wins, rounds, hpLeft = 0, 0, 0
  for _=1,n do
    local e = {} for k,v in pairs(stage) do e[k]=v end e._ArcIndex = 1
    local ps = newStats()
    local s = CR.initSession(ps, {"Jab","Brace"}, e, PD.Skills)
    local t = 0
    while s.Status == "Ongoing" and s.Round < 200 do
      t += 1
      local pick = nil
      if policy == "jab" then pick = "Jab" elseif policy == "brace1st" then pick = (t==1 or t==6) and "Brace" or "Jab" end
      CR.processTurn(s, pick, PD.Skills)
    end
    if s.Status == "Won" then wins += 1; hpLeft += s.PlayerHP / s.PlayerMaxHP end
    rounds += s.Round
  end
  return string.format('%-9s win %5.1f%%  avg rounds %.1f  avg HP left on win %.0f%%', policy, wins/n*100, rounds/n, wins>0 and hpLeft/wins*100 or 0)
end
local ps = newStats()
return string.format('new save: DMG %d HP %d Speed %d | enemy %s HP %d DMG %d Speed %d\n', ps.Damage, ps.MaxHP, ps.Speed, stage.Name, stage.HP, stage.Damage, stage.Speed)
  .. run('auto', 1000)..'\n'..run('jab', 1000)..'\n'..run('brace1st', 1000)
