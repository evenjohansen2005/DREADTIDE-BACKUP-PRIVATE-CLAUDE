-- ActionSkills.lua
-- Handles: EquipSkill

local ActionSkills = {}

-- ── EQUIP SKILL ───────────────────────────────────────────
function ActionSkills.EquipSkill(state, action, player, services)
	local RE_Toast = services.RE_Toast

	if type(action.Slot) ~= "number" then return end
	if action.SkillName ~= nil and type(action.SkillName) ~= "string" then return end
	local slot, skillName = action.Slot, action.SkillName
	if skillName and not services.BuildCalculator.canUseSkill(state, skillName, services.PrototypeData) then
		RE_Toast:FireClient(player, {Text = skillName .. " doesn't belong to your current build.", Color = "RED"}); return
	end
	if slot and slot >= 1 and slot <= (state.Skills.UnlockedSlots or 4) then
		-- Prevent equipping the same skill into multiple slots
		if skillName then
			for i, s in pairs(state.Skills.Equipped) do
				if s == skillName and i ~= slot then
					RE_Toast:FireClient(player, {Text = skillName .. " is already in Slot " .. i .. "!", Color = "RED"}); return
				end
			end
		end
		state.Skills.Equipped[slot] = skillName
		RE_Toast:FireClient(player, {Text = skillName and ("Equipped: " .. skillName) or "Slot " .. slot .. " cleared", Color = "BLUE"})
	end
end

return ActionSkills