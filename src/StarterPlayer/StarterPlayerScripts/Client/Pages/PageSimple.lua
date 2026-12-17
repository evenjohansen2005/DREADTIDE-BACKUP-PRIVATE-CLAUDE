-- PageSimple.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Simple placeholder page renderer extracted from UIBuilder.lua lines 1740-1760.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Theme = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Theme"))
local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local UIComponents = require(script.Parent.Parent:WaitForChild("UIComponents"))
local Navigation = require(script.Parent.Parent:WaitForChild("Navigation"))

local THEME = Theme.THEME
local FONT = Theme.FONT
local tint = Theme.tint
local clearChildren = Utils.clearChildren
local freezeCanvas = Utils.freezeCanvas
local unfreezeCanvas = Utils.unfreezeCanvas
local makeCard = UIComponents.makeCard
local makeLabel = UIComponents.makeLabel
local addCorner = UIComponents.addCorner

local PageSimple = {}

function PageSimple.refresh(ctx, pageName, titleText, subText, lines, color)
	local refs = ctx.refs
	local page = refs.Pages[pageName]
	local savedScroll = page.CanvasPosition
	freezeCanvas(page)
	clearChildren(page)
	Navigation.buildPageHeader(page, titleText, subText, pageName)
	local accent = color or THEME.SOFT
	local card = makeCard(page, tint(THEME.CARD, accent, 0.10), 8)
	card.Position = UDim2.new(0, 0, 0, 80)
	card.Size = UDim2.new(1, 0, 0, 360)
	local head = makeLabel(card, titleText, 22, accent, FONT.DISPLAY)
	head.Position = UDim2.new(0, 12, 0, 12)
	head.Size = UDim2.new(1, -24, 0, 26)
	local y = 50
	for _, line in ipairs(lines) do
		local row = makeCard(card, tint(THEME.CARD_ALT, accent, 0.08), 6)
		row.Position = UDim2.new(0, 10, 0, y)
		row.Size = UDim2.new(1, -20, 0, 36)
		local t = makeLabel(row, line, 14, THEME.SOFT, FONT.BODY)
		t.Position = UDim2.new(0, 10, 0, 0)
		t.Size = UDim2.new(1, -20, 1, 0)
		y += 42
	end

	unfreezeCanvas(page)
end

return PageSimple