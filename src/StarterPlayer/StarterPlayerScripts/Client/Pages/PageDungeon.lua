-- PageDungeon.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Dungeon lobby: rebuilds on run/selection/record changes; drawing lives in DungeonView.
-- A live dungeon fight hands off to the Fight page (PageFight renders CombatView with isDungeon).

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local DungeonView = require(script.Parent.Parent:WaitForChild("DungeonView"))

local clearChildren = Utils.clearChildren

local RARITY_ORDER = {"Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"}

local PageDungeon = {}
local _lastDungeonSig = ""

function PageDungeon.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Dungeon
	if not page then return end

	-- Signature-based rebuild skipping
	DungeonView.select(ctx)
	local dungeonState = State.Dungeon or {}
	local run = dungeonState.ActiveRun
	local deepest = type(dungeonState.DeepestFloor) == "table" and dungeonState.DeepestFloor or {}
	local deepSum, unlockedCount = 0, 0
	for _, d in ipairs(PrototypeData.Dungeons or {}) do
		deepSum += deepest[d.Id] or 0
		local p = State.Story and State.Story.Progress and State.Story.Progress[d.Arc]
		if p and p.BossCleared then unlockedCount += 1 end
	end
	local rerolls = 0
	for _, n in pairs(run and run.AccumulatedRerolls or {}) do rerolls += n end
	local newSig = tostring(run and run.DungeonId or "none")
		.. "|" .. tostring(run and run.Floor or 0)
		.. "|" .. tostring(run and #(run.AccumulatedDrops or {}) or 0)
		.. "|" .. tostring(run and run.AccumulatedBeli or 0)
		.. "|" .. tostring(run and run.AutoFight or false)
		.. "|" .. tostring(rerolls)
		.. "|" .. tostring(State.Combat and State.Combat.Active or false)
		.. "|" .. tostring(State.Combat and State.Combat.IsDungeon or false)
		.. "|" .. tostring(_live._selectedDungeon or "")
		.. "|" .. tostring(State.Flags and State.Flags.UnlockTier or 0)
		.. "|" .. tostring(deepSum) .. "|" .. tostring(unlockedCount)
		.. "|" .. tostring(State.Economy and State.Economy._BeliMult or 1)
	for _, _r in ipairs(RARITY_ORDER) do
		newSig = newSig .. ((dungeonState.AutoSalvage or {})[_r] and "1" or "0")
	end
	if newSig == _lastDungeonSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastDungeonSig = newSig

	clearChildren(page)
	page.ScrollingEnabled = false
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasSize = UDim2.new()
	page.CanvasPosition = Vector2.zero

	-- Combat redirect: a live dungeon floor belongs on the Fight page
	if State.Combat and State.Combat.Active and State.Combat.IsDungeon then
		ctx.setCurrentPage("Fight")
		if refs.Pages and refs.Pages.Fight then
			for _, pg in pairs(refs.Pages) do
				if pg and pg.Parent then
					pg.Visible = false
				end
			end
			refs.Pages.Fight.Visible = true
		end
		if refs.RefreshCurrent then
			refs.RefreshCurrent()
		end
		return
	end

	-- redesigned page (board Dungeon.dc.html)
	return DungeonView.build(ctx, page, {refresh = function() PageDungeon.refresh(ctx) end})
end

return PageDungeon
