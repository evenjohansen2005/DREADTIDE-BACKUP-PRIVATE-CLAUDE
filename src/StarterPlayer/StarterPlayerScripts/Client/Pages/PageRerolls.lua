-- PageRerolls.lua (ModuleScript -- StarterPlayerScripts/Client/Pages)
-- Rerolls / gacha page: three-column (20/60/20) layout with hero altar, roll controls, stash, and drop rates.

local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local PrototypeData = require(ReplicatedStorage:WaitForChild("Data"):WaitForChild("DataIndex"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))
local GameConstants = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameConstants"))
local IS_PHONE = GameConstants.IS_PHONE

local THEME = Theme.THEME
local FONT = Theme.FONT
local PAGE_ACCENT = Theme.PAGE_ACCENT
local tint = Theme.tint
local rarityColor = Utils.rarityColor
local deepFind = Utils.deepFind
local cleanText = Utils.cleanText
local create = Utils.create
local clearChildren = Utils.clearChildren
local freezeCanvas = Utils.freezeCanvas
local unfreezeCanvas = Utils.unfreezeCanvas
local makeFrame = UIComponents.makeFrame
local makeCard = UIComponents.makeCard
local makeLabel = UIComponents.makeLabel
local makeButton = UIComponents.makeButton
local addCorner = UIComponents.addCorner
local addStroke = UIComponents.addStroke
local addDropShadow = UIComponents.addDropShadow

local player = Players.LocalPlayer
local _lastRerollsSig = ""

-- Optional Animations import
local _Animations
pcall(function() _Animations = require(script.Parent.Parent:WaitForChild("Animations")) end)

local RerollsView = require(script.Parent.Parent:WaitForChild("RerollsView"))

local PageRerolls = {}

function PageRerolls.refresh(ctx)
	local State = ctx.State
	local UIState = ctx.UIState
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Rerolls

	-- ── Signature check ────────────────────────────────────────
	local newRerollsSig = tostring(State.Rerolls and State.Rerolls.Bloodline)
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Fruit)
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Style)
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Weapon)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Bloodline)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Fruit)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Style)
		.. "|" .. tostring(State.Build and State.Build.Active and State.Build.Active.Weapon)
		.. "|" .. tostring(State.Build and State.Build.Stored and State.Build.Stored.Bloodline)
		.. "|" .. tostring(State.Build and State.Build.Stored and State.Build.Stored.Fruit)
		.. "|" .. tostring(State.Build and State.Build.Stored and State.Build.Stored.Style)
		.. "|" .. tostring(State.Build and State.Build.Stored and State.Build.Stored.Weapon)
		.. "|" .. tostring(State.Pity and State.Pity.Bloodline)
		.. "|" .. tostring(State.Pity and State.Pity.Fruit)
		.. "|" .. tostring(State.Pity and State.Pity.Style)
		.. "|" .. tostring(State.Pity and State.Pity.Weapon)
		.. "|" .. tostring(State.Flags and State.Flags.FirstRollDone)
		.. "|" .. tostring(ctx.getRerollCategory())
		.. "|" .. tostring(State.Build and State.Build.Stored2 and State.Build.Stored2.Bloodline)
		.. "|" .. tostring(State.Build and State.Build.Stored2 and State.Build.Stored2.Fruit)
		.. "|" .. tostring(State.Build and State.Build.Stored2 and State.Build.Stored2.Style)
		.. "|" .. tostring(State.Build and State.Build.Stored2 and State.Build.Stored2.Weapon)
		.. "|" .. tostring(State.HardPity and State.HardPity.Bloodline and State.HardPity.Bloodline.Legendary)
		.. "|" .. tostring(State.HardPity and State.HardPity.Fruit and State.HardPity.Fruit.Legendary)
		.. "|" .. tostring(State.HardPity and State.HardPity.Style and State.HardPity.Style.Legendary)
		.. "|" .. tostring(State.HardPity and State.HardPity.Weapon and State.HardPity.Weapon.Legendary)
	if newRerollsSig == _lastRerollsSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastRerollsSig = newRerollsSig

	_live.rerollsScrollY = (page and page.CanvasPosition and page.CanvasPosition.Y) or (_live.rerollsScrollY or 0)
	clearChildren(page)
	-- redesigned page (board Rerolls.dc.html)
	return RerollsView.build(ctx, page)
end

return PageRerolls
