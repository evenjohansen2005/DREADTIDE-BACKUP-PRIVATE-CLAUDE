-- Self-check: skills can only be equipped and used when their style/fruit/weapon is active.
-- Run during a playtest: bash tools/run.sh execute_luau tests/skill-ownership.lua Server
local RS, SSS, SS = game:GetService('ReplicatedStorage'), game:GetService('ServerScriptService'), game:GetService('ServerStorage')
local PD = require(RS.Data.DataIndex)
local BC = require(SSS.Server.BuildCalculator)
local A = SSS.Server.Actions
local services = {PrototypeData = PD, BuildCalculator = BC, CombatResolver = require(SS.CombatResolver),
	RE_Toast = {FireClient = function() end}, RE_StateUpdate = {FireClient = function() end},
	EventService = {grantBPXP = function() end, getEventMultiplier = function() return 1 end}}
local player = {UserId = 1, Name = 'Test', DisplayName = 'Test'}
local out, fails = {}, 0
local function check(name, cond) if not cond then fails += 1 end table.insert(out, (cond and 'PASS ' or 'FAIL ') .. name) end
local Skills, Fight = require(A.ActionSkills), require(A.ActionFight)

local s = PD.CreateState() -- Civilian / Brawler / no fruit / no weapon
Skills.EquipSkill(s, {Slot = 3, SkillName = 'World Shaker'}, player, services) -- Tremor Fruit (Secret)
check('cannot equip a fruit skill you do not own', s.Skills.Equipped[3] == nil)
Skills.EquipSkill(s, {Slot = 3, SkillName = 'Street Barrage'}, player, services) -- Brawler
check('can equip a skill from your active style', s.Skills.Equipped[3] == 'Street Barrage')
s.Build.Active.Fruit = 'Tremor Fruit'
Skills.EquipSkill(s, {Slot = 3, SkillName = 'World Shaker'}, player, services)
check('can equip it once the fruit is active', s.Skills.Equipped[3] == 'World Shaker')
s.Build.Active.Fruit = 'Sun God Fruit'
check('Sun God uses its renamed skill (Drums of Liberation)', BC.canUseSkill(s, 'Drums of Liberation', PD))
s.Build.Active.Fruit = 'Magma Fruit: Awakened'
check('awakened fruit can use base fruit skills', BC.canUseSkill(s, 'Great Eruption', PD))

-- a skill that sneaks into the save (old exploit, or a swapped-out fruit) is ignored when the fight starts
local f = PD.CreateState()
f.Skills.Equipped = {'Jab', 'Brace', 'World Shaker'}
f.Story.Progress['East Blue Dawn'] = {HighestStageCleared = 0, BossCleared = false}
Fight.InitFight(f, {Arc = 'East Blue Dawn', StageId = 1}, player, services)
local names = f.Combat and f.Combat.Session and f.Combat.Session.SkillNames or {}
check('fight starts with only usable skills', #names == 2 and names[1] == 'Jab' and names[2] == 'Brace')

return table.concat(out, '\n') .. '\n' .. (fails == 0 and 'ALL PASSED' or (fails .. ' FAILED'))
