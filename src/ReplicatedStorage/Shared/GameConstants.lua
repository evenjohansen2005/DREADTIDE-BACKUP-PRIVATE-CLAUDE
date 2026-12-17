-- GameConstants (ModuleScript — ReplicatedStorage/Shared)
-- Shared constants extracted from CombatResolver, UIBuilder, GameServer.

local Economy = require(script.Parent:WaitForChild("Economy"))

local GameConstants = {}

-- ══════════════════════════════════════════════
-- COMBAT CONSTANTS (from CombatResolver.lua)
-- ══════════════════════════════════════════════
GameConstants.MAX_ROUNDS   = 999
-- the caps live in Economy.K.caps; these names stay for the files that already read them
GameConstants.CRIT_MULT    = Economy.K.caps.critMult
GameConstants.CRIT_CAP     = Economy.K.caps.crit      -- max crit chance
GameConstants.DODGE_CAP    = Economy.K.caps.dodge     -- max net dodge
GameConstants.DEFENSE_CAP  = Economy.K.caps.defense   -- max damage reduction

-- DoT damage as % of attacker's base Damage (snapshotted on application)
GameConstants.DOT_RATE = {Burn = 0.35, Bleed = 0.30, Poison = 0.08}

-- ══════════════════════════════════════════════
-- ASSET IDS (from UIBuilder.lua)
-- ══════════════════════════════════════════════
GameConstants.LOGO_IMAGE = "rbxassetid://78533891005367"
GameConstants.MUSIC_TRACKS = {
	"rbxassetid://106628806067882",  -- King of the Pirate (One Piece Lofi)
	"rbxassetid://77799837126623",   -- Share the World (One Piece OP 11 Lofi)
}

-- ══════════════════════════════════════════════
-- SEASON (from GameServer.lua)
-- ══════════════════════════════════════════════
GameConstants.SEASON_NUMBER = 1

-- ══════════════════════════════════════════════
-- PLATFORM DETECTION (from UIBuilder.lua)
-- Safe to share; server never calls these.
-- Detects phones (touch-only, small viewport).
-- Tablets (>700px or keyboard) behave like PC.
-- ══════════════════════════════════════════════
local _isPhoneDetected = false
pcall(function()
	local UIS = game:GetService("UserInputService")
	local cam = workspace.CurrentCamera
	if UIS.TouchEnabled and not UIS.KeyboardEnabled then
		if cam and math.min(cam.ViewportSize.X, cam.ViewportSize.Y) < 700 then
			_isPhoneDetected = true
		end
	end
end)
GameConstants.IS_PHONE = _isPhoneDetected

function GameConstants.rSize(pcVal, mobileVal)
	if _isPhoneDetected then return mobileVal end
	return pcVal
end

GameConstants.DEBUG_RESET_TUTORIAL = false

return GameConstants