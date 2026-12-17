-- PageLeaderboard.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Rankings: rebuilds when the board data or the board tab change; drawing lives in LeaderboardView.
-- Data arrives on RE_LeaderboardData (StateWatcher caches it in _live.leaderboardData and refreshes this page).

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local LeaderboardView = require(script.Parent.Parent:WaitForChild("LeaderboardView"))

local clearChildren = Utils.clearChildren

local _lastLeaderboardSig = ""
local PageLeaderboard = {}

function PageLeaderboard.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local _live = ctx._live or {}
	local page = refs.Pages.Leaderboard

	local lbData = _live.leaderboardData
	_live.lbTab = _live.lbTab or "Bounty"

	-- Signature
	-- the board's refresh stamp stands for its content; your own numbers update in place (LeaderboardView.updateLive)
	local newSig = tostring(lbData and (lbData.Loading and "L" or lbData.NextRefreshAt)) .. "|" .. _live.lbTab
	if newSig == _lastLeaderboardSig and page and #page:GetChildren() > 0 then
		return false
	end

	-- Save scroll positions before clearing
	if _live._lbScrollRefs then
		for ci = 1, 3 do
			local sc = _live._lbScrollRefs[ci]
			if sc and sc.Parent then
				_live["lbScroll" .. ci] = sc.CanvasPosition.Y
			end
		end
	end

	_lastLeaderboardSig = newSig

	-- Request data if not loaded
	if not lbData then
		refs.FireLeaderboardRequest()
	end

	clearChildren(page)
	page.AutomaticCanvasSize = Enum.AutomaticSize.None
	page.CanvasSize = UDim2.new()
	page.CanvasPosition = Vector2.zero
	-- redesigned page (board Leaderboard.dc.html)
	return LeaderboardView.build(ctx, page)
end

return PageLeaderboard
