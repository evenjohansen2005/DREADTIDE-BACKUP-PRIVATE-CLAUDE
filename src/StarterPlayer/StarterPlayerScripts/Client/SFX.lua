-- SFX.lua (ModuleScript — StarterPlayerScripts/Client)
-- Sound effects system with 12 sounds.

local SFX = {}

local SFX_ENABLED = true
local sounds = {}

-- Sounds that get pitch variation to prevent repetitive fatigue.
-- Each play randomizes pitch between 0.95 and 1.05.
local PITCH_VARY = {
	Click = true,
	Whoosh = true,
	Coin = true,
}

function SFX.play(name)
	if not SFX_ENABLED then return end
	local s = sounds[name]
	if s then
		-- Apply subtle pitch variation for repetitive sounds
		if PITCH_VARY[name] then
			s.PlaybackSpeed = 0.95 + math.random() * 0.10 -- range: 0.95–1.05
		end
		s:Play()
	end
end

function SFX.init(parent)
	-- Format: {Name, AssetId, Volume}
	-- Volume tiers:
	--   0.3  = subtle    (Transition)
	--   0.4  = light     (Click)
	--   0.5  = medium    (Damage)
	--   0.6  = prominent (Purchase)
	--   0.7  = impactful (Critical)
	local defs = {
		{"Transition", "rbxassetid://80739006181926",  0.3},  -- page swap / navigation
		{"Click",      "rbxassetid://109439703653606", 0.4},  -- UI click / button tap
		{"Damage",     "rbxassetid://138637983416785", 0.5},  -- taking damage / defeat
		{"Critical",   "rbxassetid://108799362972143", 0.7},  -- critical event / level up / rare
		{"Purchase",   "rbxassetid://134952684776633", 0.6},  -- Robux purchase confirmed
		{"Success",    "rbxassetid://103516326607012", 0.5},   -- generic success / completion (achievement bell)
		{"Whoosh",     "rbxassetid://137081214744553", 0.25},  -- swoosh / page swap transition
		{"RareRoll",   "rbxassetid://3406813517", 0.65},  -- rare gacha reveal (power up)
		{"Coin",       "rbxassetid://1169806635", 0.4},   -- currency gain / coin drop
		{"Equip",      "rbxassetid://80636916996187", 0.45},  -- equip item / slot change (sword equip)
		{"Error",      "rbxassetid://134189051248016", 0.35},  -- error / invalid action / cooldown
		{"Fanfare",    "rbxassetid://5153735602", 0.6},   -- tutorial finish / arc finish / rebirth
	}
	for _, d in ipairs(defs) do
		if d[2] ~= "rbxassetid://0" then
			local s = Instance.new("Sound")
			s.Name = "SFX_" .. d[1]
			s.SoundId = d[2]
			s.Volume = d[3]
			s.Parent = parent
			sounds[d[1]] = s
		end
	end
end

function SFX.setEnabled(enabled)
	SFX_ENABLED = enabled
end

function SFX.isEnabled()
	return SFX_ENABLED
end

return SFX