-- ActionMisc.lua
-- Handles: SetUIFlag, toggleMusic, toggleSFX, SaveSettings,
--          RedeemCode, CompleteTutorial, claimEventReward,
--          claimBattlePass, SkipTier, RequestLeaderboard

local Rewards = require(script.Parent.Parent:WaitForChild("Rewards"))
local Clock = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Clock"))
local ActionMisc = {}

-- ── SET UI FLAG ───────────────────────────────────────────
function ActionMisc.SetUIFlag(state, action, player, services)
	-- Persist one-time UI tutorial/seen flags so they don't repeat across sessions
	state.UIFlags = state.UIFlags or {}
	if action.Flag then state.UIFlags[action.Flag] = true end
end

-- ── TOGGLE MUSIC ──────────────────────────────────────────
function ActionMisc.toggleMusic(state, action, player, services)
	state.MusicEnabled = not state.MusicEnabled
end

-- ── TOGGLE SFX ────────────────────────────────────────────
function ActionMisc.toggleSFX(state, action, player, services)
	state.SFXEnabled = not state.SFXEnabled
end

-- ── SAVE SETTINGS ─────────────────────────────────────────
function ActionMisc.SaveSettings(state, action, player, services)
	state.Settings = state.Settings or {}
	if action.ConfirmRebirth ~= nil         then state.Settings.ConfirmRebirth         = action.ConfirmRebirth         end
	if action.RerollConfirmThreshold ~= nil then state.Settings.RerollConfirmThreshold = action.RerollConfirmThreshold end
end

-- ── REDEEM CODE ───────────────────────────────────────────
function ActionMisc.RedeemCode(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast
	local RE_StateUpdate = services.RE_StateUpdate

	local code = (action.Code or ""):upper():gsub("%s+", "")
	if code == "" then
		RE_Toast:FireClient(player, {Text = "Enter a code first.", Color = "MUTED"})
		RE_StateUpdate:FireClient(player, state); state._handledUpdate = true; return
	end
	local codeData = nil
	for _, c in ipairs(PrototypeData.PromoCodes or {}) do
		if c.Code == code then codeData = c; break end
	end
	if not codeData then
		RE_Toast:FireClient(player, {Text = "Invalid code.", Color = "RED"})
		RE_StateUpdate:FireClient(player, state); state._handledUpdate = true; return
	end
	state.RedeemedCodes = state.RedeemedCodes or {}
	if state.RedeemedCodes[code] then
		RE_Toast:FireClient(player, {Text = "Already redeemed.", Color = "MUTED"})
		RE_StateUpdate:FireClient(player, state); state._handledUpdate = true; return
	end
	if codeData.Reward.Type == "AllRerolls" then
		local amt = codeData.Reward.Amount or 1
		state.Rerolls = state.Rerolls or {}
		Rewards.grant(state, "Rerolls.Bloodline", amt, "misc")
		Rewards.grant(state, "Rerolls.Fruit", amt, "misc")
		Rewards.grant(state, "Rerolls.Style", amt, "misc")
		Rewards.grant(state, "Rerolls.Weapon", amt, "misc")
		RE_Toast:FireClient(player, {Text = "Code redeemed! +" .. amt .. " of each reroll.", Color = "TEAL"})
	end
	state.RedeemedCodes[code] = true
	services.DataService.setState(player.UserId, state)
	RE_StateUpdate:FireClient(player, state)
	state._handledUpdate = true
	return
end

-- ── COMPLETE TUTORIAL ─────────────────────────────────────
function ActionMisc.CompleteTutorial(state, action, player, services)
	local RE_Toast = services.RE_Toast

	state.Flags = state.Flags or {}
	if state.Flags.TutorialComplete then return end
	-- Pay out only if the four steps really happened (the client just reports "done")
	local f = state.Flags
	if not (f.FirstFightWon and f.FirstUpgradeDone and f.FirstJobDone and f.FirstRollDone) then return end
	-- TutorialComplete: the 8-step tutorial finished (separate from IntroSeen)
	state.Flags.TutorialComplete = true
	state.Flags.IntroSeen = true
	state.Flags.FirstFightWon = true
	state.Flags.FirstRollDone = true
	state.Rerolls = state.Rerolls or {Bloodline = 0, Fruit = 0, Style = 0, Weapon = 0}
	Rewards.grant(state, "Beli", 150000, "intro")
	Rewards.grant(state, "Rerolls.Bloodline", 5, "misc")
	Rewards.grant(state, "Rerolls.Fruit", 5, "misc")
	Rewards.grant(state, "Rerolls.Style", 5, "misc")
	Rewards.grant(state, "Rerolls.Weapon", 5, "misc")
	RE_Toast:FireClient(player, {Text = "Tutorial Complete! +150K Beli & +5 of every Reroll!", Color = "GOLD"})
end

-- ── RESET TUTORIAL (debug only) ───────────────────────────
function ActionMisc.ResetTutorial(state, action, player, services)
	local GameConstants = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("GameConstants"))
	if not GameConstants.DEBUG_RESET_TUTORIAL then return end

	state.Flags = state.Flags or {}
	state.Flags.FirstFightWon = false
	state.Flags.FirstRollDone = false
	state.Flags.FirstUpgradeDone = false
	state.Flags.FirstJobDone = false
	state.Flags.TutorialComplete = false
	state.Flags.IntroSeen = false
	state.Flags.FirstRoll = nil

	-- Clear training so step 2 triggers properly
	if state.Training then
		state.Training.XPPerSecond = 0
		state.Training.Type = nil
	end
	-- Clear jobs so step 3 triggers properly
	if state.Jobs then
		state.Jobs.Active = nil
	end
end

-- ── CLAIM EVENT REWARD ────────────────────────────────────
function ActionMisc.claimEventReward(state, action, player, services)
	local PrototypeData = services.PrototypeData
	local EventService = services.EventService
	local RE_Toast = services.RE_Toast

	if type(action.EventId) ~= "string" then return end
	if not EventService.isEventActive(action.EventId, PrototypeData) then return end
	local ev = PrototypeData.Events and PrototypeData.Events[action.EventId]
	if not ev or not ev.Reward then return end
	if not state.ClaimedEvents then state.ClaimedEvents = {} end
	if state.ClaimedEvents[action.EventId] then return end
	-- Grant reward
	local rw = ev.Reward
	if rw.Beli then Rewards.grant(state, "Beli", rw.Beli, "battle_pass") end
	if rw.BloodlineRerolls then Rewards.grant(state, "Rerolls.Bloodline", rw.BloodlineRerolls, "misc") end
	if rw.StyleRerolls then Rewards.grant(state, "Rerolls.Style", rw.StyleRerolls, "misc") end
	if rw.FruitRerolls then Rewards.grant(state, "Rerolls.Fruit", rw.FruitRerolls, "misc") end
	if rw.WeaponRerolls then Rewards.grant(state, "Rerolls.Weapon", rw.WeaponRerolls, "misc") end
	state.ClaimedEvents[action.EventId] = Clock.now()
	RE_Toast:FireClient(player, {Text = "Event reward claimed!", Color = "GOLD"})
end

-- ── CLAIM BATTLE PASS TIER REWARD (shared helper) ─────────
local function _bpGrantReward(state, rw)
	if not rw then return end
	if rw.Beli then Rewards.grant(state, "Beli", rw.Beli, "battle_pass") end
	if rw.BloodlineRerolls then Rewards.grant(state, "Rerolls.Bloodline", rw.BloodlineRerolls, "misc") end
	if rw.StyleRerolls then Rewards.grant(state, "Rerolls.Style", rw.StyleRerolls, "misc") end
	if rw.FruitRerolls then Rewards.grant(state, "Rerolls.Fruit", rw.FruitRerolls, "misc") end
	if rw.WeaponRerolls then Rewards.grant(state, "Rerolls.Weapon", rw.WeaponRerolls, "misc") end
end

-- Legacy combined claim (kept for backwards compat)
function ActionMisc.claimBattlePass(state, action, player, services)
	local bp = services.PrototypeData.BattlePass
	if type(action.Tier) ~= "number" then return end
	local tier = math.floor(action.Tier)
	if not bp or tier < 1 or tier > (bp.MaxTier or 30) then return end
	if tier > (state.BattlePassTier or 0) then return end
	state.BattlePassClaimed = state.BattlePassClaimed or {}
	if state.BattlePassClaimed[tier] then return end
	local tierData = bp.Tiers and bp.Tiers[tier]
	if not tierData then return end
	_bpGrantReward(state, tierData[2])
	if state.BattlePassPremium then _bpGrantReward(state, tierData[3]) end
	state.BattlePassClaimed[tier] = Clock.now()
end

-- Claim free reward for a tier (sets bit 1 in BattlePassClaimed[tier])
-- Values: 0/nil=unclaimed, 1=free, 2=premium, 3=both. Legacy timestamps (>3) treated as 3.
function ActionMisc.claimBattlePassFree(state, action, player, services)
	local bp = services.PrototypeData.BattlePass
	if type(action.Tier) ~= "number" then return end
	local tier = math.floor(action.Tier)
	if not bp or tier < 1 or tier > (bp.MaxTier or 30) then return end
	if tier > (state.BattlePassTier or 0) then return end
	state.BattlePassClaimed = state.BattlePassClaimed or {}
	local current = state.BattlePassClaimed[tier] or state.BattlePassClaimed[tostring(tier)] or 0
	if current > 3 then current = 3 end -- legacy timestamp = both claimed
	if current % 2 >= 1 then return end -- already free-claimed (bit 1 set)
	local tierData = bp.Tiers and bp.Tiers[tier]
	if not tierData then return end
	_bpGrantReward(state, tierData[2])
	state.BattlePassClaimed[tier] = current + 1
	-- Also set string key to handle serialization
	state.BattlePassClaimed[tostring(tier)] = current + 1
	warn("[BP] Free tier " .. tier .. " claimed for " .. player.Name)
end

-- Claim premium reward for a tier (sets bit 2 in BattlePassClaimed[tier])
function ActionMisc.claimBattlePassPremium(state, action, player, services)
	local bp = services.PrototypeData.BattlePass
	if type(action.Tier) ~= "number" then return end
	local tier = math.floor(action.Tier)
	if not bp or tier < 1 or tier > (bp.MaxTier or 30) then return end
	if tier > (state.BattlePassTier or 0) then return end
	if not state.BattlePassPremium then return end
	state.BattlePassClaimed = state.BattlePassClaimed or {}
	local current = state.BattlePassClaimed[tier] or state.BattlePassClaimed[tostring(tier)] or 0
	if current > 3 then current = 3 end -- legacy timestamp = both claimed
	if current >= 2 then return end -- already prem-claimed (bit 2 set: value is 2 or 3)
	local tierData = bp.Tiers and bp.Tiers[tier]
	if not tierData then return end
	_bpGrantReward(state, tierData[3])
	state.BattlePassClaimed[tier] = current + 2
	state.BattlePassClaimed[tostring(tier)] = current + 2
	warn("[BP] Premium tier " .. tier .. " claimed for " .. player.Name)
end

-- ── BUY BATTLE PASS PREMIUM ─────────────────────────────
function ActionMisc.BuyBattlePassPremium(state, action, player, services)
	local MarketplaceService = game:GetService("MarketplaceService")
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	if state.BattlePassPremium then
		RE_Toast:FireClient(player, {Text = "You already own the Premium Battle Pass!", Color = "MUTED"})
		state._handledUpdate = true
		return
	end

	local passId = PrototypeData.GamepassIds and PrototypeData.GamepassIds["BattlePassPremium"]
	if not passId or passId == 0 then
		RE_Toast:FireClient(player, {Text = "Battle Pass Premium not available yet.", Color = "RED"})
		state._handledUpdate = true
		return
	end

	MarketplaceService:PromptGamePassPurchase(player, passId)
	state._handledUpdate = true
end

-- ── SKIP BATTLE PASS TIER ─────────────────────────────────
function ActionMisc.SkipTier(state, action, player, services)
	local MarketplaceService = game:GetService("MarketplaceService")
	local PrototypeData = services.PrototypeData
	local RE_Toast = services.RE_Toast

	local bp = PrototypeData.BattlePass
	local maxTier = bp and bp.MaxTier or 30
	if (state.BattlePassTier or 0) >= maxTier then
		RE_Toast:FireClient(player, {Text = "Already at max tier!", Color = "MUTED"})
		state._handledUpdate = true
		return
	end

	local productId = PrototypeData.ProductIds and PrototypeData.ProductIds["SkipTier"]
	if not productId or productId == 0 then
		RE_Toast:FireClient(player, {Text = "Skip Tier not available yet.", Color = "RED"})
		state._handledUpdate = true
		return
	end

	MarketplaceService:PromptProductPurchase(player, productId)
	state._handledUpdate = true
end

-- ── REQUEST LEADERBOARD DATA ────────────────────────────
function ActionMisc.RequestLeaderboard(state, action, player, services)
	local LeaderboardService = services.LeaderboardService
	local RE_LeaderboardData = services.RE_LeaderboardData

	-- Fetch (or serve cached) top-10 for all three boards and fire to requesting client.
	-- Uses task.spawn so the DataStore awaits don't block the action handler.
	task.spawn(function()
		local lbData = LeaderboardService.fetch()
		RE_LeaderboardData:FireClient(player, lbData)
	end)
	state._handledUpdate = true
	return  -- skip default RE_StateUpdate; no state change here
end

-- ── DISMISS TIP (persist page tip seen state) ────────────
function ActionMisc.DismissTip(state, action, player, services)
	if type(action.Page) ~= "string" then return end
	state.Flags = state.Flags or {}
	state.Flags.TipsSeen = state.Flags.TipsSeen or {}
	state.Flags.TipsSeen[action.Page] = true
end

return ActionMisc