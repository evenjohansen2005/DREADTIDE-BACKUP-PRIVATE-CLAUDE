-- PageRobux.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Premium shop: rebuilds on passes, gems, first-purchase bonus or tab changes; drawing lives in RobuxView.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local RobuxView = require(script.Parent.Parent:WaitForChild("RobuxView"))

local clearChildren = Utils.clearChildren

local PageRobux = {}
local _lastRobuxSig = ""

function PageRobux.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live
	local page = refs.Pages.Robux

	-- Signature-based rebuild skipping (pass flags spelled out: tostring of the table never changed)
	local subPage = _live._robuxSubPage or "robux"
	local gp = State.Gamepasses or {}
	local passSig = ""
	for _, k in ipairs({"AutoFish", "ExtraCrewSlot", "DoubleBeli", "FastBloodlineTimer", "ExtraStashSlot", "VIP", "VIPPlus"}) do
		passSig = passSig .. (gp[k] and "1" or "0")
	end
	local newSig = passSig
		.. "|" .. tostring(State.BattlePassPremium or false)
		.. "|" .. tostring(State.FirstPurchaseBonus or false)
		.. "|" .. subPage
		.. "|" .. tostring(_live._robuxGroup or "passes")
		.. "|" .. tostring(State.Currency and State.Currency.Gems or 0)
	if newSig == _lastRobuxSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastRobuxSig = newSig

	-- keep a half-typed promo code across rebuilds
	local existingInput = page:FindFirstChild("PromoCodeInput", true)
	if existingInput then _live.promoCodeText = existingInput.Text end

	clearChildren(page)
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasSize = UDim2.new()
	page.CanvasPosition = Vector2.zero
	-- redesigned page (board Store.dc.html)
	return RobuxView.build(ctx, page)
end

return PageRobux
