-- Data integrity: every name one table refers to must exist in the table it points at.
-- Run: bash tools/run.sh execute_luau tests/data-integrity.lua   (reads the real data modules)
local PD = require(game.ReplicatedStorage.Data.DataIndex)
local function names(list) local s = {} for _, x in ipairs(list or {}) do if x.Name then s[x.Name] = true end end return s end
local equip, crew, skills = names(PD.Equipment), names(PD.Crew), names(PD.Skills)
local items = {}
for _, pool in ipairs({PD.Bloodlines, PD.Fruits, PD.Styles, PD.Weapons}) do for n in pairs(names(pool)) do items[n] = true end end
local arcs, bosses, enemies = {}, {}, {}
for _, a in ipairs(PD.StoryArcs) do
	arcs[a.Arc] = true
	for _, st in ipairs(a.Stages) do enemies[st.Name] = true if st.IsBoss then bosses[st.Name] = true end end
end
local problems = {}
local function bad(msg) table.insert(problems, msg) end

for _, a in ipairs(PD.StoryArcs) do
	for _, st in ipairs(a.Stages) do
		for _, d in ipairs(st.DropTable or {}) do if not equip[d.ItemName] then bad(('stage %s / %s drops unknown item "%s"'):format(a.Arc, st.Name, d.ItemName)) end end
		if st.CrewUnlock and not crew[st.CrewUnlock] then bad(('stage %s unlocks unknown crew "%s"'):format(st.Name, st.CrewUnlock)) end
		if st.IsBoss and st.DropTable then
			for _, d in ipairs(st.DropTable) do if not equip['Enchanted ' .. d.ItemName] then bad(('boss %s: no "Enchanted %s" for the 2%% enchanted drop'):format(st.Name, d.ItemName)) end end
		end
	end
end
for _, j in ipairs(PD.Jobs or {}) do if j.UnlockArc and not arcs[j.UnlockArc] then bad(('job %s unlocks from unknown arc "%s"'):format(j.Name, j.UnlockArc)) end end
for _, d in ipairs(PD.Dungeons or {}) do
	if not arcs[d.Arc] then bad(('dungeon %s belongs to unknown arc "%s"'):format(d.Name, d.Arc)) end
	if d.UnlockBoss and not bosses[d.UnlockBoss] then bad(('dungeon %s unlock boss "%s" is not a boss'):format(d.Name, d.UnlockBoss)) end
	for _, it in ipairs(d.Pool or {}) do if not equip[it] then bad(('dungeon %s drops unknown item "%s"'):format(d.Name, it)) end end
	for _, e in ipairs(d.EnemyPool or {}) do if not enemies[e] then bad(('dungeon %s enemy "%s" is not a story enemy'):format(d.Name, e)) end end
end
for _, g in ipairs(PD.RebirthRules.ArcGates or {}) do if not arcs[g] then bad('rebirth gate unknown arc "' .. g .. '"') end end
for _, g in ipairs(PD.ParadiseRebirthRules.NeedAllArcs or {}) do if not arcs[g] then bad('paradise rebirth needs unknown arc "' .. g .. '"') end end
for _, c in ipairs(PD.Crew) do if c.UnlockBoss and not bosses[c.UnlockBoss] then bad(('crew %s unlock boss "%s" is not a boss'):format(c.Name, c.UnlockBoss)) end end
for _, s in ipairs(PD.Skills) do
	if (s.SourceType == 'Style' or s.SourceType == 'Fruit' or s.SourceType == 'Weapon') and not items[s.SourceName] then bad(('skill %s comes from unknown %s "%s"'):format(s.Name, s.SourceType, s.SourceName)) end
end
for _, n in ipairs({'Deep Sea Rod', "Captain's Compass", 'Sea King Scale Armor', "Angler's Trophy"}) do if not equip[n] then bad('fishing chest drop unknown item "' .. n .. '"') end end
local ds = {}
for _, a in ipairs(PD.StoryArcs) do ds[a.Arc] = true end
for k in pairs(PD.DefaultState and PD.DefaultState.State and PD.DefaultState.State.Story.Progress or {}) do if not ds[k] then bad('new-save progress lists unknown arc "' .. k .. '"') end end
for _, e in ipairs(PD.Equipment) do if e.Source and not ({Store = 1, Dungeon = 1, Story = 1, Fishing = 1, Boss = 1, Crew = 1})[e.Source] then bad(('item %s has unusual Source "%s"'):format(e.Name, tostring(e.Source))) end end

-- problem list first, then the pass/fail footer the runner (tools/tests/run-all.sh) reads
return (#problems == 0 and '' or (table.concat(problems, '\n') .. '\n')) .. (#problems == 0 and 'ALL PASSED' or (#problems .. ' FAILED'))
