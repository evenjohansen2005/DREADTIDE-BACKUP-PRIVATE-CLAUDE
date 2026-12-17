-- Self-check for the broken-mechanics fixes (2026-10-24). Run in a playtest: run.sh execute_luau tests/mechanics-fixes.lua Server
local RS, SSS, SS = game:GetService('ReplicatedStorage'), game:GetService('ServerScriptService'), game:GetService('ServerStorage')
local PD = require(RS.Data.DataIndex)
local BC = require(SSS.Server.BuildCalculator)
local CR = require(SS.CombatResolver)
local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end

-- Cleanse removes YOUR debuffs and leaves the enemy's debuffs alone
local SK = {
	{Name = 'Expose', Tag = 'UTILITY', DamagePercent = 0, Cooldown = 0, Effects = {{Type = 'Exposed', Target = 'enemy', Turns = 3}}},
	{Name = 'Cleanse', Tag = 'UTILITY', DamagePercent = 0, Cooldown = 0, Effects = {{Type = 'Cleanse', Target = 'self', Value = 2}}},
}
local ps = {Damage = 100, MaxHP = 1000, Speed = 200, CritChance = 0, DodgeChance = 0, AntiDodge = 0, Defense = 0, CritBonus = 0, AntiDodgeBonus = 0}
local enemy = {Name = 'Poisoner', HP = 1e9, Damage = 10, Speed = 1, Pattern = {{Name = 'Venom', DamageMult = 1, Effect = {Type = 'PlayerPoison', Turns = 5, DamagePerTurn = 50}}}}
local s = CR.initSession(ps, {'Expose', 'Cleanse'}, enemy, SK)
CR.processTurn(s, 'Expose', SK) -- you expose it, it poisons you
local poisoned = false
for _, e in ipairs(s.PlayerDebuffs) do if e.Type == 'PlayerPoison' then poisoned = true end end
CR.processTurn(s, 'Cleanse', SK)
local stillPoisoned, stillExposed = 0, false
for _, e in ipairs(s.PlayerDebuffs) do if e.Type == 'PlayerPoison' then stillPoisoned += 1 end end
for _, e in ipairs(s.EnemyDebuffs) do if e.Type == 'Exposed' then stillExposed = true end end
check('poison was applied before cleansing', poisoned)
check('cleanse removed the poison present before it (a new one may land the same round)', stillPoisoned <= 1)
check("cleanse kept your Exposed on the enemy", stillExposed)

-- Passives: bloodline always on; fruit while one of its skills is equipped; awakened via base skills
local st = PD.CreateState()
st.Build.Active.Bloodline = 'Dark Age Legacy'
check('bloodline passive active (Rocks Era Power)', BC.getActivePassives(st, PD).RocksEraPower == true)
st.Build.Active.Fruit = 'Phoenix Fruit: Awakened'
check('fruit passive off without its skills', BC.getActivePassives(st, PD).PhoenixRegen == nil)
st.Skills.Equipped = {'Jab', 'Phoenix Strike'} -- a base Phoenix Fruit skill
check('awakened fruit passive on via a base skill', BC.getActivePassives(st, PD).PhoenixRegen == true)
st.Skills.Equipped = {'Jab', 'World Shaker'} -- Tremor Fruit skill, not owned
check('unowned skill gives no passive', BC.getActivePassives(st, PD).TremorAura == nil)

-- Skill names are unique; renamed skills resolve to their real owners
local seen, dup = {}, nil
for _, sd in ipairs(PD.Skills) do if seen[sd.Name] then dup = sd.Name end seen[sd.Name] = true end
check('no duplicate skill names', dup == nil)
local sg = PD.CreateState(); sg.Build.Active.Fruit = 'Sun God Fruit'
check('Sun God can use Drums of Liberation, not Darkness Liberation', BC.canUseSkill(sg, 'Drums of Liberation', PD) and not BC.canUseSkill(sg, 'Liberation', PD))

-- Cook boost speeds training while active, then expires
local ck = PD.CreateState(); BC.applyBuildBonuses(ck, PD)
local base = BC.getXPPerSecond(ck)
ck.Training._MissionXPBoost, ck.Training._MissionXPBoostUntil = 1.5, os.time() + 60
check('Cook boost x1.5 applies', math.abs(BC.getXPPerSecond(ck) - base * 1.5) < 0.01)
ck.Training._MissionXPBoostUntil = os.time() - 1
check('Cook boost expires', math.abs(BC.getXPPerSecond(ck) - base) < 0.01)

-- Fishing: one shared rule set
local fs = PD.CreateState(); fs.Fishing.Streak = 5
BC.grantFishCatch(fs, {Name = 'Old Boot', Beli = 0})
check('Old Boot costs 3 streak (5 -> 2)', fs.Fishing.Streak == 2)
local b0 = fs.Stats.Beli
BC.grantFishCatch(fs, {Name = 'Small Fish', Beli = 1000})
check('fish pays Beli with streak bonus (streak 3 -> x1.15)', fs.Stats.Beli - b0 == 1150 and fs.FishCaught == 2 and fs.Daily.TaskProgress.FishCasts == 2)

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
