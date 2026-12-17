-- PageTrain.lua (ModuleScript — StarterPlayerScripts/Client/Pages)
-- Training page: rebuilds on level, unlock or track changes; drawing lives in TrainView (live XP text via LiveUpdaters).

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Utils = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Utils"))
local TrainView = require(script.Parent.Parent:WaitForChild("TrainView"))

local clearChildren = Utils.clearChildren

local _lastTrainUnlockSig = ""

local PageTrain = {}

function PageTrain.refresh(ctx)
	local State = ctx.State
	local refs = ctx.refs
	local page = refs.Pages.Train

	-- Guard: ensure sub-tables exist (can be nil briefly after rebirth full-state replace)
	State.Training = State.Training or {PhysicalLevel=1, PhysicalXP=0, PhysicalXPToNext=20000, XPPerSecond=0}
	State.Haki = State.Haki or {}
	State.Flags = State.Flags or {}
	-- Signature check: skip full rebuild if nothing relevant changed
	local _hakiSt = State.Haki
	local newTrainSig = tostring(State.Training.PhysicalLevel or 0)
		.. "|" .. tostring(_hakiSt.Armament or 0)
		.. "|" .. tostring(_hakiSt.Observation or 0)
		.. "|" .. tostring(_hakiSt.Conqueror or 0)
		.. "|" .. tostring(_hakiSt.ArmamentUnlocked or false)
		.. "|" .. tostring(_hakiSt.ObservationUnlocked or false)
		.. "|" .. tostring(_hakiSt.ConquerorUnlocked or false)
		.. "|" .. tostring(_hakiSt.TrainingType or "Physical")
	if newTrainSig == _lastTrainUnlockSig and page and #page:GetChildren() > 0 then
		return false
	end
	_lastTrainUnlockSig = newTrainSig

	-- Tutorial: mark training visited on first page open
	if not State.Flags.FirstTrainDone and refs.FireAction then
		refs.FireAction({Type = "SwitchTraining", TrainingType = _hakiSt.TrainingType or "Physical"})
	end

	clearChildren(page)
	-- redesigned page (board Train.dc.html)
	return TrainView.build(ctx, page)
end

return PageTrain
