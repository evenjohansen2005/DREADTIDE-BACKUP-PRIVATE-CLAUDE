-- PageSettings.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Settings: rebuilds when a setting changes from outside (server sync); drawing lives in SettingsView.
-- Also rendered by UIMain's settings modal through a sub-context whose refs carry CloseSettings.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local SFX = require(script.Parent.Parent:WaitForChild("SFX"))
local SettingsView = require(script.Parent.Parent:WaitForChild("SettingsView"))

local clearChildren = Utils.clearChildren

local PageSettings = {}

-- Module-level mutable state for signature-based rebuild skipping
local _lastSettingsSig = ""

function PageSettings.refresh(ctx)
	local State = ctx.State
	local UIState = ctx.UIState
	local refs = ctx.refs
	local page = refs.Pages.Settings

	-- Signature check: skip full rebuild if nothing relevant changed
	local newSettingsSig = tostring(UIState.MusicEnabled)
		.. "|" .. tostring(SFX.isEnabled())
		.. "|" .. tostring(UIState.ConfirmRebirth)
		.. "|" .. tostring(UIState.RerollConfirmThreshold or "Never")
		.. "|" .. tostring(State.SaveVersion or 1)
	if newSettingsSig == _lastSettingsSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastSettingsSig = newSettingsSig

	clearChildren(page)
	-- redesigned dialog (board Settings.dc.html); a full-screen modal host passes designH 720 via refs.SettingsDesignH
	return SettingsView.build(ctx, page, {onClose = refs.CloseSettings, designH = refs.SettingsDesignH})
end

return PageSettings
