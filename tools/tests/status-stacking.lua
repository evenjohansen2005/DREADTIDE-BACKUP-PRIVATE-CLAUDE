-- Probes how statuses stack and tick, using made-up skills fed straight into the real CombatResolver.
-- Run: bash tools/run.sh execute_luau tests/status-stacking.lua
local CR = require(game.ServerStorage.CombatResolver)
local SKILLS = {
	{Name = "Burn2", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {{Type = "Burn", Target = "enemy", Turns = 2}}},
	{Name = "Burn5", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {{Type = "Burn", Target = "enemy", Turns = 5}}},
	{Name = "Dodge30", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {{Type = "DodgeUp", Target = "self", Turns = 3, Value = 30}}},
	{Name = "Expose", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {{Type = "Exposed", Target = "enemy", Turns = 3}}},
	{Name = "Cleanse", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {{Type = "Cleanse", Target = "self", Value = 2}}},
	{Name = "Regen", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {{Type = "Regeneration", Target = "self", Turns = 3}}},
	{Name = "Wait", Tag = "UTILITY", DamagePercent = 0, Cooldown = 0, Effects = {}},
}
local function stats() return {Damage = 100, MaxHP = 1000, Speed = 200, CritChance = 0, DodgeChance = 0, AntiDodge = 0, Defense = 0, CritBonus = 0, AntiDodgeBonus = 0} end
local function list(t) local o = {} for _, e in ipairs(t) do table.insert(o, e.Type .. (e.Turns and ('(' .. e.Turns .. 't)') or '') .. (e.DamagePerTurn and ('/' .. e.DamagePerTurn) or '') .. (e.Value and ('=' .. e.Value) or '')) end return table.concat(o, ' ') end
local out = {}
local function run(title, picks, enemy, ps)
	table.insert(out, '== ' .. title)
	local names = {} for _, s in ipairs(SKILLS) do table.insert(names, s.Name) end
	local s = CR.initSession(ps or stats(), names, enemy or {Name = 'Dummy', HP = 1e9, Damage = 0, Speed = 1}, SKILLS)
	for i, pick in ipairs(picks) do
		local hpBefore = s.EnemyHP
		CR.processTurn(s, pick, SKILLS)
		table.insert(out, string.format('round %d: used %-8s enemy lost %4d | enemy debuffs: %s | your buffs: %s | your HP %d', i, pick, hpBefore - s.EnemyHP, list(s.EnemyDebuffs), list(s.PlayerBuffs), s.PlayerHP))
	end
end
run('Burn 2t then Burn 5t (do they merge or stack?)', {'Burn2', 'Burn5', 'Wait', 'Wait', 'Wait', 'Wait', 'Wait', 'Wait'})
run('Same burn 3 rounds in a row (how many stacks?)', {'Burn5', 'Burn5', 'Burn5', 'Wait', 'Wait'})
run('DodgeUp 30 used twice (does dodge add up?)', {'Dodge30', 'Dodge30', 'Wait'})
run('Expose the enemy, then Cleanse (whose debuffs get removed?)', {'Expose', 'Cleanse', 'Wait'})
run('Poisoned by enemy, then Cleanse (does it remove YOUR poison?)', {'Wait', 'Cleanse', 'Wait'},
	{Name = 'Poisoner', HP = 1e9, Damage = 10, Speed = 1, Pattern = {{Name = 'Venom', DamageMult = 1, Effect = {Type = 'PlayerPoison', Turns = 5, DamagePerTurn = 50}}}})
run('Regeneration used 3 times (does healing stack?)', {'Regen', 'Regen', 'Regen', 'Wait'},
	{Name = 'Hitter', HP = 1e9, Damage = 200, Speed = 1})
-- the traces use the real (random) combat damage, so end on a fixed line the runner (tools/tests/run-all.sh) can pin
return table.concat(out, '\n') .. '\nPROBE ONLY: no pass/fail verdict'
