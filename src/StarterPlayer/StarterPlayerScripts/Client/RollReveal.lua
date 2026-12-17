-- RollReveal.lua (ModuleScript -- StarterPlayerScripts/Client)
-- The gacha reveal after a roll (redesign boards Reveal.dc.html + ChooseSlot.dc.html).
-- Called from StateWatcher when a rarity toast arrives while _live.pendingRollAnim is set.
--   Common / Uncommon : a card pops over the Rerolls page, page stays live (spam rolling is never blocked)
--   Rare and up        : black beat -> build-up (longer and louder per rarity) -> flash -> reveal stage
--   Mythical           : red Haki lightning frames + Mythical burst art; Secret: heartbeat, prismatic cracks, Secret art
-- Click / SKIP / R skips the build-up. On the reveal: CHOOSE A SLOT (ChooseSlot.lua), ROLL AGAIN / R, or click to close.
-- Visuals live in RevealStage.lua.

local TweenService = game:GetService("TweenService")
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SFX = require(script.Parent:WaitForChild("SFX"))
local Stage = require(script.Parent:WaitForChild("RevealStage"))
local ChooseSlot = require(script.Parent:WaitForChild("ChooseSlot"))

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local RollReveal = {}

-- SFX hooks per rarity (build-up start, reveal hit, celebration 0.2s later)
local SOUNDS = {
	Rare = {build = "Whoosh", reveal = "Critical"},
	Epic = {build = "Whoosh", reveal = "Critical", celebrate = "Fanfare"},
	Legendary = {build = "RareRoll", reveal = "Critical", celebrate = "Fanfare"},
	Mythical = {build = "RareRoll", reveal = "Critical", celebrate = "Fanfare"},
	Secret = {build = "RareRoll", reveal = "Critical", celebrate = "Fanfare"},
}
local MUSIC_DUCK = {Legendary = 0.15, Mythical = 0, Secret = 0.15}

-- Latest server state, read straight off the StateUpdate remote (show() isn't handed State).
-- The rarity toast fires before the state push, so at show() time this is the pre-roll state.
local stateCache
task.spawn(function()
	local remotes = ReplicatedStorage:WaitForChild("Remotes", 30)
	local re = remotes and remotes:WaitForChild("StateUpdate", 15)
	if re then
		re.OnClientEvent:Connect(function(s) if type(s) == "table" then stateCache = s end end)
	end
end)

-- ======================================
-- HELPERS
-- ======================================

local function getMusicSound(refs)
	if not refs then return nil end
	local m = refs.Music
	if not m then return nil end
	-- refs.Music might be a table {Sound=instance} or a Frame containing a Sound
	if typeof(m) == "Instance" then
		return m:FindFirstChildOfClass("Sound")
	elseif type(m) == "table" and m.Sound then
		local snd = m.Sound
		if typeof(snd) == "Instance" then return snd end
	end
	return nil
end

local duck = {}
local function duckMusic(refs, target)
	local snd = getMusicSound(refs)
	if not snd then return end
	if not duck.snd then duck.snd, duck.vol = snd, snd.Volume end
	TweenService:Create(snd, TweenInfo.new(0.3), {Volume = target}):Play()
end
local function restoreMusic(UIState)
	if not duck.snd then return end
	local vol = (UIState and UIState.MusicEnabled == false) and 0 or duck.vol
	TweenService:Create(duck.snd, TweenInfo.new(0.5), {Volume = vol}):Play()
	duck.snd, duck.vol = nil, nil
end

-- the open reveal / pop / slot picker; a new roll or a close tears all of it down
local cur = {}
local token = 0

local function closeAll(fade)
	for _, k in ipairs({"stage", "pop", "choose"}) do
		local s = cur[k]
		if s then
			if fade then s:close(0.2) else s:destroy() end
			cur[k] = nil
		end
	end
	if cur.keys then cur.keys:Disconnect(); cur.keys = nil end
end

-- fire an action once the previous one has been answered (FireAction drops calls while one is pending)
local function fire(refs, _live, t)
	if not (refs and refs.FireAction) then return end
	task.spawn(function()
		local t0 = os.clock()
		while _live.actionPending and os.clock() - t0 < 2 do task.wait(0.05) end
		refs.FireAction(t)
	end)
end

-- ======================================
-- ENTRY POINT
-- ======================================

function RollReveal.show(rarity, _revealColorUnused, itemName, _live, refs, CURRENT_REROLL_CATEGORY, UIState, State)
	-- Update roll streak counter (BAD LUCK STREAK system)
	if not _live.rollStreak then _live.rollStreak = {} end
	if not _live.rollHistory then _live.rollHistory = {} end
	local _scat = CURRENT_REROLL_CATEGORY
	if rarity == "Common" then
		_live.rollStreak[_scat] = (_live.rollStreak[_scat] or 0) + 1
	else
		_live.rollStreak[_scat] = 0
	end
	if not _live.rollHistory[_scat] then _live.rollHistory[_scat] = {} end
	table.insert(_live.rollHistory[_scat], 1, rarity)
	if #_live.rollHistory[_scat] > 5 then table.remove(_live.rollHistory[_scat]) end

	-- Store latest rarity for external consumers
	_live.lastRollRarity = rarity

	-- Find the UI root
	local gui = playerGui:FindFirstChild("PirateOdysseyUI")
	if not gui then _live.rollRevealActive = nil; return end

	-- a new roll replaces whatever reveal is still up
	closeAll(false)
	token += 1
	local myToken = token

	local spec = Stage.SPEC[rarity] or Stage.SPEC.Common
	local cat = CURRENT_REROLL_CATEGORY or "Bloodline"
	local item = Stage.findItem(cat, itemName) or {Name = itemName or "???", Rarity = rarity}
	local function getState() return State or stateCache end
	local before = getState()
	local replaced = before and before.Build and before.Build.Active and Stage.findItem(cat, before.Build.Active[cat])
	-- multi-roll: the server keeps the best of N; RerollsView clamps N to the rolls you had
	local multi = _live.multiRollCount or 1
	local had = before and before.Rerolls and before.Rerolls[cat]
	if had and had > 0 then multi = math.min(multi, had) end

	-- hand control back to the Rerolls page: clear the block flag and rebuild it now
	local function finish()
		if myToken ~= token then return end
		closeAll(true)
		restoreMusic(UIState)
		_live.rollRevealActive = nil
		if refs and refs.RefreshCurrent then refs.RefreshCurrent(true) end
	end
	-- close, rebuild the page (fresh refs.RollNow), roll again
	local function rollAgain()
		if myToken ~= token then return end
		finish()
		if refs and refs.RollNow then refs.RollNow() end
	end

	local function listenKeys(onKey)
		if cur.keys then cur.keys:Disconnect() end
		cur.keys = UserInputService.InputBegan:Connect(function(input, processed)
			if processed or myToken ~= token then return end
			onKey(input.KeyCode)
		end)
	end

	local function openChoose()
		if myToken ~= token or cur.choose then return end
		-- hold page refreshes while choosing so nothing rebuilds underneath
		_live.rollRevealActive = true
		if cur.stage then cur.stage:close(0.2); cur.stage = nil end
		if cur.pop then cur.pop:destroy(); cur.pop = nil end
		SFX.play("Click")
		cur.choose = ChooseSlot.open({
			gui = gui, z = 101, cat = cat, item = item, rarity = rarity, replaced = replaced,
			getState = getState,
			act = function(t) fire(refs, _live, t) end,
			onDone = function() cur.choose = nil; finish() end,
			onRollAgain = function() cur.choose = nil; rollAgain() end,
		})
		listenKeys(function(key)
			local cs = cur.choose
			if not cs then return end
			if key == Enum.KeyCode.R then
				cur.choose = nil; cs:close(0.15); rollAgain()
			elseif key == Enum.KeyCode.Escape then
				cur.choose = nil; cs:close(0.15); finish()
			elseif key == Enum.KeyCode.Return or key == Enum.KeyCode.KeypadEnter then
				cs.confirm()
			end
		end)
	end

	if spec.mode == "pop" then
		-- low roll: no overlay, the page keeps working (R / ROLL go straight through)
		_live.rollRevealActive = nil
		SFX.play("Click")
		cur.pop = Stage.pop({
			gui = gui, z = 100, rarity = rarity, cat = cat, item = item, multi = multi,
			onKeep = openChoose,
			onRollAgain = function()
				if cur.pop then cur.pop:close(0.12); cur.pop = nil end
				if refs and refs.RollNow then refs.RollNow() end
			end,
		})
		-- the state push normally rebuilds the page; this catches the case where it landed while the flag was still set
		task.delay(0.35, function()
			if myToken == token and not cur.choose and refs and refs.RefreshCurrent then refs.RefreshCurrent(true) end
		end)
		return
	end

	-- cinematic
	if MUSIC_DUCK[rarity] then duckMusic(refs, MUSIC_DUCK[rarity]) end
	local heading = "NEW " .. (Stage.CAT_LABEL[cat] or "ITEM")
	if multi > 1 then heading = "BEST OF " .. multi .. "  ·  " .. heading end
	local ok, err = pcall(function()
		cur.stage = Stage.play({
			gui = gui, z = 100, name = "RollRevealOverlay", rarity = rarity, cat = cat, item = item, heading = heading,
			sfx = SOUNDS[rarity],
			banner = rarity == "Secret" and (player.DisplayName .. " found the " .. item.Name .. "!") or nil,
			buttons = {
				{text = "CHOOSE A SLOT", style = "gold", big = true, onClick = openChoose, name = "ChooseSlot"},
				{text = "ROLL AGAIN", style = "dark", key = "R", onClick = rollAgain, name = "RollAgain"},
			},
			onBackground = finish,
		})
	end)
	if not ok then
		warn("[RollReveal] Animation error: " .. tostring(err))
		finish()
		return
	end
	-- R: skip the build-up, then roll again. Esc: skip, then close.
	listenKeys(function(key)
		local s = cur.stage
		if not s then return end
		if key == Enum.KeyCode.R then
			if s.phase ~= "reveal" then s.skip() else rollAgain() end
		elseif key == Enum.KeyCode.Escape or key == Enum.KeyCode.Space then
			if s.phase ~= "reveal" then s.skip() elseif key == Enum.KeyCode.Escape then finish() end
		elseif key == Enum.KeyCode.Return or key == Enum.KeyCode.KeypadEnter then
			if s.phase ~= "reveal" then s.skip() else openChoose() end
		end
	end)
end

return RollReveal
