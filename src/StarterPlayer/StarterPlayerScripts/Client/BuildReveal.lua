-- BuildReveal.lua (ModuleScript — StarterPlayerScripts/Client)
-- New-player identity reveal: the best item of the starting build, shown on the gacha reveal stage (RevealStage.lua)
-- before the game UI appears. Common/Uncommon go straight to the stage; Rare+ get a shortened build-up.
-- Tap to skip (after 1.5s), SET SAIL or tap again to close; it also closes by itself after a hold.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local SFX = require(script.Parent:WaitForChild("SFX"))
local Stage = require(script.Parent:WaitForChild("RevealStage"))

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local BuildReveal = {}

local function getItemFromPool(name, pool)
	if not name or not pool then return nil end
	for _, item in ipairs(pool) do
		if item.Name == name then return item end
	end
	return nil
end

local CATEGORY_FALLBACK = {
	Bloodline = "Determines your base power and abilities",
	Fruit = "Grants unique combat skills",
	Style = "Shapes your attack techniques",
	Weapon = "Enhances your combat damage",
}
-- sounds kept from the old reveal: Critical on the hit, Fanfare for the top tiers, Purchase/Success for low rolls
local SOUNDS = {
	Common = {reveal = "Purchase", celebrate = "Success"},
	Uncommon = {reveal = "Purchase", celebrate = "Success"},
	Rare = {build = "Whoosh", reveal = "Critical"},
	Epic = {build = "Whoosh", reveal = "Critical"},
	Legendary = {build = "Whoosh", reveal = "Critical", celebrate = "Fanfare"},
	Mythical = {build = "RareRoll", reveal = "Critical", celebrate = "Fanfare"},
	Secret = {build = "RareRoll", reveal = "Critical", celebrate = "Fanfare"},
}
local HOLD = 3.2 -- seconds the stage stays up before closing itself

function BuildReveal.show(refs, State)
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then return end
	local RRANK = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7}
	local bestName, bestRar, bestRank = "Unknown", "Common", 0
	local bestCategory, bestItem = "Bloodline", nil
	local _slots = {
		{"Bloodline", State.Build.Active.Bloodline, PrototypeData.Bloodlines},
		{"Fruit",     State.Build.Active.Fruit,     PrototypeData.Fruits},
		{"Style",     State.Build.Active.Style,     PrototypeData.Styles},
		{"Weapon",    State.Build.Active.Weapon,    PrototypeData.Weapons},
	}
	for _, _sl in ipairs(_slots) do
		if _sl[2] and _sl[2] ~= "" then
			local _item = getItemFromPool(_sl[2], _sl[3])
			local _r = _item and _item.Rarity or "Common"
			local _rk = RRANK[_r] or 0
			if _rk > bestRank then
				bestName, bestRar, bestRank = _sl[2], _r, _rk
				bestCategory, bestItem = _sl[1], _item
			end
		end
	end
	local item = bestItem or {Name = bestName, Rarity = bestRar}
	if not item.EffectText or item.EffectText == "" then
		-- keep the pool entry untouched; show the category blurb instead
		local copy = {}
		for k, v in pairs(item) do copy[k] = v end
		copy.EffectText = CATEGORY_FALLBACK[bestCategory] or ""
		item = copy
	end

	-- Play Transition sound when the reveal curtain appears
	SFX.play("Transition")

	local S
	local function close()
		if S then S:close(0.35) end
	end
	local ok, err = pcall(function()
		S = Stage.play({
			gui = gui, z = 200, name = "BuildRevealOverlay", rarity = bestRar, cat = bestCategory, item = item,
			heading = "YOUR STARTING " .. (Stage.CAT_LABEL[bestCategory] or "BUILD"),
			sfx = SOUNDS[bestRar], instant = bestRank <= 2, buildScale = 0.6, skipAfter = 1.5,
			buttons = {{text = "SET SAIL", style = "gold", big = true, onClick = close, name = "SetSail"}},
			onBackground = close,
			onRevealed = function()
				task.delay(HOLD, function() if S and S:live() then close() end end)
			end,
		})
	end)
	if not ok then
		warn("[BuildReveal] " .. tostring(err))
		if S then S:destroy() end
		local stray = gui:FindFirstChild("BuildRevealOverlay")
		if stray then stray:Destroy() end
	end
end

return BuildReveal
