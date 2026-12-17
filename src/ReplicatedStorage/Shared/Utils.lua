-- Utils (ModuleScript — ReplicatedStorage/Shared)
-- Shared utility functions extracted from UIBuilder, GameServer, CombatResolver.

local Utils = {}

-- ══════════════════════════════════════════════
-- NUMBER / TIME FORMATTING
-- ══════════════════════════════════════════════
function Utils.fmt(n)
	if n >= 1e15 then
		return string.format("%.2fQ", n / 1e15)
	elseif n >= 1e12 then
		return string.format("%.2fT", n / 1e12)
	elseif n >= 1e9 then
		return string.format("%.2fB", n / 1e9)
	elseif n >= 999500 then
		return string.format("%.1fM", n / 1e6)
	elseif n >= 1e3 then
		return string.format("%.1fK", n / 1e3)
	end
	return tostring(math.floor(n))
end

function Utils.fmtTime(seconds)
	seconds = math.max(0, math.floor(seconds or 0))
	local m = math.floor(seconds / 60)
	local s = seconds % 60
	return string.format("%02d:%02d", m, s)
end

function Utils.fmtEta(totalSec)
	totalSec = math.ceil(math.max(0, totalSec or 0))
	if totalSec < 60 then return totalSec .. "s" end
	local m = math.floor(totalSec / 60)
	local s = totalSec % 60
	if s == 0 then return m .. "m" end
	return m .. "m " .. s .. "s"
end

-- ══════════════════════════════════════════════
-- RARITY COLOR (lazy-loads Theme to avoid circular deps)
-- ══════════════════════════════════════════════
local Theme -- lazy loaded
function Utils.rarityColor(rarity)
	if not Theme then Theme = require(script.Parent:WaitForChild("Theme")) end
	return Theme.THEME.RARITY[rarity] or Theme.THEME.WHITE
end

-- ══════════════════════════════════════════════
-- SEARCH / FIND
-- ══════════════════════════════════════════════
function Utils.deepFind(list, name)
	for _, item in ipairs(list) do
		if item.Name == name then
			return item
		end
	end
	return nil
end

function Utils.findInPool(pool, name)
	for _, item in ipairs(pool) do
		if item.Name == name then return item end
	end
	return nil
end

-- ══════════════════════════════════════════════
-- INSTANCE HELPERS
-- ══════════════════════════════════════════════
function Utils.clearChildren(parent)
	for _, child in ipairs(parent:GetChildren()) do
		if not child:GetAttribute("Persistent") then
			child:Destroy()
		end
	end
end

function Utils.freezeCanvas(scrollFrame)
	scrollFrame.AutomaticCanvasSize = Enum.AutomaticSize.None
	scrollFrame.CanvasSize = UDim2.new(0, 0, 0, scrollFrame.AbsoluteCanvasSize.Y)
end

function Utils.unfreezeCanvas(scrollFrame)
	if scrollFrame and scrollFrame.Parent then
		scrollFrame.AutomaticCanvasSize = Enum.AutomaticSize.Y
		scrollFrame.CanvasSize = UDim2.new(0, 0, 0, 0)
	end
end

function Utils.create(className, props)
	local obj = Instance.new(className)
	for k, v in pairs(props) do
		obj[k] = v
	end
	return obj
end

-- ══════════════════════════════════════════════
-- TEXT
-- ══════════════════════════════════════════════
function Utils.cleanText(text)
	text = tostring(text or "")
	text = text:gsub("\226\128\162", " - ")
	text = text:gsub("\226\152\160", "Boss ")
	text = text:gsub("\240\159\142\178 ", "")
	return text
end

-- ══════════════════════════════════════════════
-- TABLE UTILITIES
-- ══════════════════════════════════════════════
function Utils.deepCopy(t)
	if type(t) ~= "table" then return t end
	local c = {}
	for k, v in pairs(t) do c[k] = Utils.deepCopy(v) end
	return c
end

function Utils.mergeDefaults(default, saved)
	for k, v in pairs(default) do
		if saved[k] == nil then
			saved[k] = Utils.deepCopy(v)
		elseif type(v) == "table" and type(saved[k]) == "table" then
			Utils.mergeDefaults(v, saved[k])
		end
	end
end

return Utils