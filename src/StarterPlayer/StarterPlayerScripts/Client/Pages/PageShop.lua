-- PageShop.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Gear shop: rebuilds only when stock, rerolls, restock time or Beli bucket changes; drawing lives in ShopView.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local ShopView = require(script.Parent.Parent:WaitForChild("ShopView"))

local clearChildren = Utils.clearChildren

-- Module-level mutable state for signature-based rebuild skipping
local _lastShopSig = ""

local PageShop = {}

function PageShop.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.Shop
	if not page then return end

	-- Signature check: skip full rebuild if nothing relevant changed
	local shopSlots = (State.Shop and State.Shop.Slots) or {}
	local slotSig = ""
	local beli = (State.Stats and State.Stats.Beli) or 0
	for i = 1, 6 do
		local s = shopSlots[i]
		-- affordability too, so BUY lights up the moment you can pay
		slotSig = slotSig .. "|" .. tostring(s and s.Name) .. tostring(s and s.Sold) .. tostring(s and s.Price and beli >= s.Price)
	end
	local newShopSig = tostring(math.floor((State.Stats and State.Stats.Beli or 0) / 10000))
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Bloodline)
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Fruit)
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Style)
		.. "|" .. tostring(State.Rerolls and State.Rerolls.Weapon)
		.. "|" .. tostring(State.Shop and State.Shop.RefreshTime)
		.. "|" .. tostring(State.Story and State.Story.CurrentArc)
		.. slotSig
	if newShopSig == _lastShopSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastShopSig = newShopSig

	clearChildren(page)
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasSize = UDim2.new()
	page.CanvasPosition = Vector2.zero
	-- redesigned page (board GearShop.dc.html)
	return ShopView.build(ctx, page)
end

return PageShop
