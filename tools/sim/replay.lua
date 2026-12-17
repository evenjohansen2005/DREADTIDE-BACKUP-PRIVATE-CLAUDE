-- Golden replay: one fixed, scripted session from a fresh save, driven through the real action handlers (tools/sim/stubs.lua)
-- and ServerMain's own login + Heartbeat economy code (ServerTick.onLogin / step / refreshShop, which ServerMain calls), with
-- Rng.seed(12345) and a virtual Clock. Replay.run() returns the state hash that tools/tests/replay_golden.lua compares with
-- tools/tests/golden/replay.txt.
-- Any change in game behaviour that the session touches changes the hash; a refactor must leave it identical.
-- Module only (require("../sim/replay")); run it through the test: bash tools/run.sh execute_luau tests/replay_golden.lua Server
--
-- Time: the virtual clock starts at T0 = 2026-04-02 01:20:00 UTC, 4 h before the welcome_event window ends (EndTime
-- 1775107200; the date in LiveContent's comment, March 30, is wrong). The event reward is claimed in the first hour, inside
-- the window; everything after +4 h is outside it. The clock moves STEP = 5 s before every action (5 s also clears the
-- fishing cooldown), plus explicit idle waits ({wait = s}) for the crew mission (1 h) and the next daily streak (23 h,
-- which crosses UTC midnight at +81600 s). Every virtual second runs one Heartbeat (the playtime / day reset / gem tick /
-- auto-fish / auto-upgrade work, and the shop refresh every 300 s), as a live server would for a connected player.
-- Systems the session touches: story fights, jobs (auto-job and StartJob / ClaimJob), the event reward, rolls, fishing,
-- upgrades, crew, daily streak / playtime / tasks, Haki training, the gem shop, Battle Pass free claims, the dungeon
-- (InitDungeon, InitDungeonFight, DungeonTakeTurn, RetreatDungeon), offline pay, auto-fish, auto-upgrade, Rebirth, the Rebirth Shop.
-- Fights: {fight = "next"} = InitFight on Story.CurrentArc / CurrentStage (the client's Fight button), then TakeTurn
-- with no SkillName (CombatResolver picks, the "auto" policy of tools/sim/combat.lua) until the fight ends, max 150 turns.
-- {dungeon = "turns"} = DungeonTakeTurn with no SkillName until the floor's fight ends, max 150 turns.
-- Set up by hand (the only state edits that are not handler or ServerMain code), see SETUPS below:
--   relog:                LastLogoutTime = now - 3 h, Daily.LastLoginTime = now - 3 days, then the login code runs again
--                         (offline pay and the return gift; the in-memory save is kept, there is no DataStore round trip)
--   auto_on / auto_check_off: Gamepasses.AutoFish = true and RebirthShop.AutoUpgrade = true for 180 virtual seconds of
--                         Heartbeat, then back to nil / false
--   rebirth_requirements: Story.Progress["Fishman Fortress"].BossCleared = true (the rebirth-1 arc gate),
--                         Stats.Beli = max(Beli, 200000000), Stats.Bounty = max(Bounty, 1000000) (the rebirth-1 costs)
--   grant_swordsman:      only if the session has not beaten Captain Ironaxe (arc 1 boss) by then: adds "Swordsman" to
--                         Inventory.CrewOwned exactly as that boss's first clear does (ActionFight CrewUnlock)
--   check_event / check_haki / check_bp / check_dungeon / check_shop: no state edit, only a check. claimEventReward,
--                         claimBattlePassFree, InitDungeonFight and BuyRebirthShopItem return without a toast when they refuse,
--                         so must() cannot see it; the check looks at the state they should have changed.
-- relog, auto_check_off and the check_* setups fail the test if what they set up did not happen (like must() actions).
-- Hashed: the state before the rebirth setup (which comes before the dungeon and the Rebirth Shop purchase, so those show only
-- in the final state and the events), the final state, and the events sent to the stub player.

local Stubs = require("./stubs")
local ServerTick = require(game:GetService("ServerScriptService"):WaitForChild("Server"):WaitForChild("ServerTick"))

local Replay = {}
Replay.SEED = 12345
Replay.T0 = 1775092800 -- 4 h before the welcome_event window ends (LiveContent EndTime 1775107200)
Replay.T0_TEXT = "2026-04-02 01:20:00 UTC"
Replay.STEP = 5
Replay.UID = -4242 -- no real player has this id, so Players lookups in handlers find nobody (same in Lune)
Replay.MAX_TURNS = 150

local SETUPS = {
	rebirth_requirements = function(state)
		state.Story.Progress["Fishman Fortress"] = state.Story.Progress["Fishman Fortress"] or {HighestStageCleared = 0, BossCleared = false}
		state.Story.Progress["Fishman Fortress"].BossCleared = true
		state.Stats.Beli = math.max(state.Stats.Beli, 200000000)
		state.Stats.Bounty = math.max(state.Stats.Bounty, 1000000)
		return "rebirth requirements set"
	end,
	grant_swordsman = function(state)
		for _, n in ipairs(state.Inventory.CrewOwned) do
			if n == "Swordsman" then return "Swordsman already owned (arc 1 boss beaten)" end
		end
		table.insert(state.Inventory.CrewOwned, "Swordsman")
		return "Swordsman granted (arc 1 boss not beaten)"
	end,
	check_event = function(state)
		local at = state.ClaimedEvents and state.ClaimedEvents.welcome_event
		return "event: welcome_event claimed" .. (at and (" at +" .. (at - Replay.T0) .. " s") or ""), at ~= nil
	end,
	-- two 5 s syncs of Armament training must add Armament XP (the note carries the Physical level that unlocked it)
	check_haki = function(state)
		local h = state.Haki or {}
		local xp = (h.ArmamentXP or 0) + (h.Armament or 0) * 20000
		return string.format("Haki: Physical Lv %d, Armament Lv %d + %d XP after 2 syncs", state.Training.PhysicalLevel or 0,
			h.Armament or 0, h.ArmamentXP or 0), h.TrainingType == "Armament" and xp > 0
	end,
	check_bp = function(state)
		local v = state.BattlePassClaimed and state.BattlePassClaimed[1]
		return "Battle Pass tier 1 free reward claimed (BattlePassClaimed[1] = " .. tostring(v) .. ", tier " .. tostring(state.BattlePassTier) .. ")",
			type(v) == "number" and v % 2 == 1
	end,
	check_dungeon = function(state)
		local c = state.Combat or {}
		return "dungeon fight started", c.IsDungeon == true and c.Active == true
	end,
	check_shop = function(state)
		return "Rebirth Shop: EternalStrength " .. tostring(state.RebirthShop.EternalStrength), state.RebirthShop.EternalStrength == 1
	end,
	-- A relog without the DataStore round trip: the in-memory save gets a last logout 3 h ago and a last login 3 days
	-- ago, then the login code runs again, so offline pay (capped at 4 h) and the return gift (48 h+ absent) both pay.
	relog = function(state, ctx)
		local now = ctx.clock.now()
		state.LastLogoutTime = now - 3 * 3600
		state.Daily.LastLoginTime = now - 3 * 86400
		ctx.login()
		local gift, off = state._returnGift, state._offlinePayload
		local ok = type(gift) == "table" and (gift.Beli or 0) > 0 and type(off) == "table" and (off.beliEarned or 0) > 0
			and (off.xpEarned or 0) > 0
		return string.format("relog: return gift %s Beli + %s rerolls each, offline %s Beli + %s XP",
			tostring(gift and gift.Beli), tostring(gift and gift.Rerolls), tostring(off and off.beliEarned),
			tostring(off and off.xpEarned)), ok
	end,
	-- The Heartbeat's auto-fish and auto-upgrade only run for owners of the AutoFish gamepass and the AutoUpgrade rebirth
	-- perk: turn both flags on for a few virtual minutes, then check both fired and turn them off again.
	auto_on = function(state, ctx)
		state.Gamepasses = state.Gamepasses or {}
		state.Gamepasses.AutoFish = true
		state.RebirthShop.AutoUpgrade = true
		ctx.marks.fish = state.FishCaught or 0
		ctx.marks.upgrades = 0
		for _, cat in pairs(state.Upgrades) do for _, lvl in pairs(cat) do ctx.marks.upgrades += lvl end end
		return "Gamepasses.AutoFish and RebirthShop.AutoUpgrade on"
	end,
	auto_check_off = function(state, ctx)
		local levels = 0
		for _, cat in pairs(state.Upgrades) do for _, lvl in pairs(cat) do levels += lvl end end
		local fished, bought = (state.FishCaught or 0) - ctx.marks.fish, levels - ctx.marks.upgrades
		state.Gamepasses.AutoFish = nil
		state.RebirthShop.AutoUpgrade = false
		return string.format("auto window: %d auto-fish catches, %d auto-upgrade levels; both off again", fished, bought),
			fished > 0 and bought > 0
	end,
}

local function sync(dt) return {Type = "TrainingSync", DeltaTime = dt} end
local function fish() return {Type = "GoFishing"} end
local function buy(name, count) return {Type = "BuyUpgrade", UpgradeName = name, Count = count or 1} end
local function roll(cat, count) return {Type = "Reroll", Category = cat, Count = count or 1} end
local FIGHT = {fight = "next"}
-- must(action): the session is only meaningful if this action goes through (no handler error, no RED toast);
-- Replay.run lists any that did not in res.mustFailed, and the test fails on them
local MUST = {}
local function must(action) MUST[action] = true; return action end

-- The session. Each entry is an action table (dispatched like a client action), {fight = "next"}, {wait = seconds},
-- {setup = name} or {snapshot = name}.
local SCRIPT = {
	-- day 1, first minutes: job, first rolls in all four categories, daily streak, fishing, first upgrades
	{Type = "StartJob", JobName = "Odd Jobs"}, sync(5),
	roll("Bloodline"), roll("Fruit"),
	must({Type = "ClaimDailyStreak"}),
	roll("Style"), roll("Weapon"),
	fish(), sync(5), fish(), fish(), sync(5), fish(), fish(),
	buy("Combat Manual"), buy("Iron Will"), buy("Dock Ledger"), sync(5),
	-- arc 1 fights, with training, fishing and upgrades in between
	FIGHT, sync(5), fish(), FIGHT,
	buy("Combat Manual", 3), buy("Iron Will", 3), FIGHT, sync(5), fish(), fish(),
	FIGHT, FIGHT,
	{Type = "ClaimDailyTask", TaskIdx = 1}, {Type = "ClaimDailyTask", TaskIdx = 2}, {Type = "ClaimDailyTask", TaskIdx = 3},
	{Type = "ClaimDailyTask", TaskIdx = 4}, {Type = "ClaimDailyTask", TaskIdx = 5},
	sync(5), buy("Defense Training", 2), buy("Evasion Steps"),
	FIGHT, sync(5), FIGHT, sync(5), FIGHT,
	-- multi-roll
	must(roll("Bloodline", 3)),
	-- first hour (inside the welcome_event window): the event reward, then a job claimed 15 s after it started. ClaimJob sets
	-- Jobs.Active = false (the auto-job would stop for the rest of the session), so StartJob follows it.
	must({Type = "claimEventReward", EventId = "welcome_event"}), {setup = "check_event"},
	must({Type = "StartJob", JobName = "Odd Jobs"}), fish(), fish(), must({Type = "ClaimJob"}),
	must({Type = "StartJob", JobName = "Odd Jobs"}),
	-- crew mission: equip, deploy, 1 h away, collect
	{setup = "grant_swordsman"},
	must({Type = "EquipCrew", Slot = 1, CrewName = "Swordsman"}),
	must({Type = "DeployCrewMission", CrewName = "Swordsman", Tier = 1}),
	{wait = 3600},
	sync(3600),
	must({Type = "CollectCrewMission", CrewName = "Swordsman"}),
	-- playtime rewards (tier 3 needs 90 min, not reached yet: a rejection), more rolls and fights
	must({Type = "ClaimPlaytimeReward", Tier = 1}), must({Type = "ClaimPlaytimeReward", Tier = 2}), {Type = "ClaimPlaytimeReward", Tier = 3},
	roll("Fruit", 3), roll("Style"), roll("Weapon"),
	fish(), sync(5), FIGHT, sync(5), FIGHT,
	-- 23 h later (past UTC midnight): day 2 streak, playtime and daily tasks of the new day
	{wait = 82800},
	-- TrainingSync caps DeltaTime at the time since the last sync + 1 s, so the 3600 s sync only counts as the first one
	-- after the wait. Armament is unlocked by then (Physical Lv 10); two syncs of Armament training, then back to Physical.
	sync(3600),
	must({Type = "SwitchTraining", TrainingType = "Armament"}), sync(5), sync(5), {setup = "check_haki"},
	must({Type = "SwitchTraining", TrainingType = "Physical"}),
	-- gem shop (a reroll pack, a game pass, Skip Tier for Battle Pass tier 1) and the first free Battle Pass reward
	must({Type = "BuyWithGems", Category = "Product", Item = "Fruit Reroll x1"}),
	must({Type = "BuyWithGems", Category = "Gamepass", Item = "Extra Stash Slot"}),
	must({Type = "BuyWithGems", Category = "Product", Item = "Skip Tier"}),
	must({Type = "claimBattlePassFree", Tier = 1}), {setup = "check_bp"},
	must({Type = "ClaimDailyStreak"}),
	must({Type = "ClaimPlaytimeReward", Tier = 1}),
	sync(5), fish(), fish(), fish(), sync(5),
	{Type = "ClaimDailyTask", TaskIdx = 1}, {Type = "ClaimDailyTask", TaskIdx = 2}, {Type = "ClaimDailyTask", TaskIdx = 3},
	{Type = "ClaimDailyTask", TaskIdx = 4}, {Type = "ClaimDailyTask", TaskIdx = 5},
	-- relog through the login code (offline pay + return gift), then 3 minutes of auto-fish and auto-upgrade
	{setup = "relog"},
	{setup = "auto_on"}, {wait = 180}, {setup = "auto_check_off"},
	buy("Combat Manual", "max"), FIGHT, sync(5), FIGHT,
	-- rebirth
	{snapshot = "pre_rebirth"},
	{setup = "rebirth_requirements"},
	-- one dungeon floor (the arc gate set above also opens the dungeon), then the retreat the simulated client would not send after a loss
	must({Type = "InitDungeon", DungeonId = "FishmanFortressDepths"}),
	must({Type = "InitDungeonFight"}), {setup = "check_dungeon"},
	{dungeon = "turns"},
	must({Type = "RetreatDungeon"}),
	must({Type = "Rebirth"}),
	-- after the rebirth: 10 credits (rebirth 1) buy the first EternalStrength
	must({Type = "BuyRebirthShopItem", Item = "EternalStrength"}), {setup = "check_shop"},
	{Type = "StartJob", JobName = "Odd Jobs"}, sync(5), sync(5),
	roll("Weapon"), roll("Style", 3), fish(), FIGHT, sync(5),
	{Type = "ClaimDailyStreak"},
}

-- ── canonical serialization and hash ─────────────────────────────────────────
-- Sorted keys (numbers first, numerically; then strings, bytewise), one "path=value" line per leaf. Numbers: integers
-- with |n| < 2^53 exactly (%d, so timestamps and Beli are pinned to the unit), other numbers as %.6g (absorbs float
-- noise in fractions), nan/inf spelled out, -0 as 0. Strings in quotes verbatim, booleans as true/false, empty tables as
-- {}. Number keys are written exactly (%.17g) so distinct keys never merge. Functions are skipped. No other key is
-- skipped: every field in the state comes from handler or ServerMain code fed by the virtual Clock and the seeded Rng, so
-- none is non-deterministic (checked: two runs in one playtest and runs in separate playtests give the same hash).
local function fmtNum(n)
	if n ~= n then return "nan" end
	if n == math.huge then return "inf" end
	if n == -math.huge then return "-inf" end
	if n == 0 then return "0" end
	if n == math.floor(n) and math.abs(n) < 2 ^ 53 then return string.format("%d", n) end
	return string.format("%.6g", n)
end

local function keyLess(a, b)
	local ta, tb = type(a), type(b)
	if ta ~= tb then return ta < tb end -- "number" < "string"
	return a < b
end

function Replay.canonical(root)
	local lines = {}
	local visiting = {}
	local function walk(v, path)
		local tv = type(v)
		if tv == "function" then return end
		if tv == "table" then
			if visiting[v] then table.insert(lines, path .. "=<cycle>"); return end
			local keys = {}
			for k, val in pairs(v) do
				local tk = type(k)
				if tk ~= "string" and tk ~= "number" then error("canonical: unsupported key type " .. tk .. " at " .. path) end
				if type(val) ~= "function" then table.insert(keys, k) end
			end
			if #keys == 0 then table.insert(lines, path .. "={}"); return end
			table.sort(keys, keyLess)
			visiting[v] = true
			for _, k in ipairs(keys) do
				local kp = type(k) == "number" and (path .. "[" .. string.format("%.17g", k) .. "]")
					or (path == "" and k or (path .. "." .. k))
				walk(v[k], kp)
			end
			visiting[v] = nil
		elseif tv == "number" then
			table.insert(lines, path .. "=" .. fmtNum(v))
		elseif tv == "string" then
			table.insert(lines, path .. '="' .. v .. '"')
		elseif tv == "boolean" then
			table.insert(lines, path .. "=" .. tostring(v))
		else
			table.insert(lines, path .. "=<" .. tv .. ">")
		end
	end
	walk(root, "")
	return table.concat(lines, "\n")
end

-- Two 32-bit lanes, FNV-1a and djb2-xor, as 16 hex digits. Exact in doubles: 16777619 = 2^24 + 403.
function Replay.hash(s)
	local h1, h2 = 2166136261, 5381
	for i = 1, #s do
		local b = string.byte(s, i)
		h1 = bit32.bxor(h1, b)
		h1 = (bit32.lshift(h1, 24) + h1 * 403) % 4294967296
		h2 = bit32.bxor((h2 * 33) % 4294967296, b)
	end
	return string.format("%08x%08x", h1, h2)
end

-- ── human summary ────────────────────────────────────────────────────────────
local function summarize(s)
	local r = s.Rerolls or {}
	local arcs = 0
	for _, p in pairs(s.Story.Progress) do if p.BossCleared then arcs += 1 end end
	local prog = s.Story.Progress[s.Story.CurrentArc] or {}
	return string.format("Beli %d, Bounty %d, rerolls Bloodline %d / Fruit %d / Style %d / Weapon %d, rebirths %d, "
		.. "arc %s stage %d (highest cleared %d, arcs cleared %d), Physical Lv %d, wins %d, rolls %d",
		s.Stats.Beli, s.Stats.Bounty, r.Bloodline or 0, r.Fruit or 0, r.Style or 0, r.Weapon or 0, s.Stats.Rebirths or 0,
		tostring(s.Story.CurrentArc), s.Story.CurrentStage or 0, prog.HighestStageCleared or 0, arcs,
		s.Training.PhysicalLevel or 0, s.TotalWins or 0, s.TotalRolls or 0)
end

-- ── the run ──────────────────────────────────────────────────────────────────
-- Sets the virtual Clock and seeds Rng; the caller must call Stubs.restore() afterwards (also after an error).
function Replay.run()
	Stubs.reset()
	Stubs.modules.Rng.seed(Replay.SEED)
	local clock = Stubs.virtualClock(Replay.T0)
	local services = Stubs.services()
	local player = Stubs.player(Replay.UID)
	local state = services.PrototypeData.CreateState()

	-- ServerMain's login: RF_LoadData for a save that DataService.load returned (here a fresh CreateState()), from setState on.
	-- The gamepass check is a stand-in doing what MarketplaceHandler.checkGamepasses does for a player who owns no gamepass
	-- (state.Gamepasses = state.Gamepasses or {}) without calling MarketplaceService; the rest of RF_LoadData only touches
	-- Instances, the leaderboard and analytics.
	local Clock = Stubs.modules.Clock
	local function login()
		services.DataService.setState(player.UserId, state)
		if not services.DataService.isDevMode() then
			state.Gamepasses = state.Gamepasses or {}
			services.BuildCalculator.applyBuildBonuses(state, services.PrototypeData)
		end
		local now = Clock.now()
		ServerTick.onLogin(state, ServerTick.awaySeconds(state, now), {player = player, services = services, now = now})
	end
	login()
	-- ServerMain's Heartbeat for this one connected player: ServerTick.step(state, 1, ctx) every second and
	-- ServerTick.refreshShop every 300 s, timed from the end of the first login (auto-save and leaderstats do not touch the state)
	local shopTimer = 0
	local function advance(seconds)
		for _ = 1, seconds do
			clock.advance(1)
			local tickCtx = {player = player, services = services, now = Clock.now()}
			ServerTick.step(state, 1, tickCtx)
			shopTimer += 1
			if shopTimer >= 300 then
				shopTimer = 0
				ServerTick.refreshShop(state, tickCtx)
			end
		end
	end

	local res = {actions = 0, errors = {}, rejected = {}, mustFailed = {}, counts = {}, notes = {}, fights = {}, snapshots = {}}
	local function act(action)
		advance(Replay.STEP)
		res.actions += 1
		res.counts[action.Type] = (res.counts[action.Type] or 0) + 1
		local before = #Stubs.events
		local ok, err = Stubs.dispatch(state, action, player, services)
		local label = "#" .. res.actions .. " " .. tostring(action.Type)
		if not ok then table.insert(res.errors, label .. ": " .. tostring(err)) end
		local red = nil
		for i = before + 1, #Stubs.events do
			local e = Stubs.events[i]
			if e.remote == "RE_Toast" and type(e.payload) == "table" and e.payload.Color == "RED" then red = e.payload.Text; break end
		end
		if red then table.insert(res.rejected, label .. ": " .. tostring(red)) end
		if MUST[action] and (red or not ok) then table.insert(res.mustFailed, label .. ": " .. tostring(red or err)) end
	end
	local function fight()
		local arc, stageId = state.Story.CurrentArc, state.Story.CurrentStage
		act({Type = "InitFight", Arc = arc, StageId = stageId})
		if not (state.Combat and state.Combat.Active) then
			table.insert(res.fights, arc .. " " .. stageId .. ": not started"); return
		end
		local turns = 0
		while state.Combat.Active and turns < Replay.MAX_TURNS do
			act({Type = "TakeTurn", SkillIndex = 1})
			turns += 1
		end
		local status = state.Combat.Session and state.Combat.Session.Status or "?"
		if state.Combat.Active then act({Type = "FleeCombat"}); status = status .. " (fled)" end
		table.insert(res.fights, arc .. " " .. stageId .. ": " .. status .. " in " .. turns)
	end

	-- DungeonTakeTurn with no SkillName until the floor's fight ends (the client's auto-fight loop, minus its timing)
	local function dungeonFight()
		local turns = 0
		while state.Combat and state.Combat.Active and state.Combat.IsDungeon and turns < Replay.MAX_TURNS do
			act({Type = "DungeonTakeTurn"})
			turns += 1
		end
		local floor = state.Combat and state.Combat.DungeonFloor or "?"
		local status = state.Combat and state.Combat.Session and state.Combat.Session.Status or "?"
		table.insert(res.fights, "dungeon floor " .. tostring(floor) .. ": " .. status .. " in " .. turns)
	end

	local ctx = {clock = clock, login = login, marks = {}}
	for _, step in ipairs(SCRIPT) do
		if step.Type then act(step)
		elseif step.fight then fight()
		elseif step.dungeon then dungeonFight()
		elseif step.wait then advance(step.wait)
		elseif step.setup then
			-- a setup that returns false as its second value did not do what the session needs (counted like a must())
			local note, ok = SETUPS[step.setup](state, ctx)
			table.insert(res.notes, note)
			if ok == false then table.insert(res.mustFailed, "setup " .. step.setup .. ": " .. note) end
		elseif step.snapshot then
			res.snapshots[step.snapshot] = {canonical = Replay.canonical(state), summary = summarize(state)}
		end
	end

	-- Events sent to the stub player only (remote name, plus the text for toasts), in order. Broadcasts (FireAllClients)
	-- and messages to real players in the server (Rebirth's first-rebirth toast loops over Players:GetPlayers()) are
	-- left out: their count depends on who is connected.
	local eventLines = {}
	for _, e in ipairs(Stubs.events) do
		if e.target and e.target.UserId == Replay.UID then
			if e.remote == "RE_Toast" and type(e.payload) == "table" then
				table.insert(eventLines, e.remote .. " " .. tostring(e.payload.Text))
			else
				table.insert(eventLines, e.remote)
			end
		end
	end

	local pre = res.snapshots.pre_rebirth
	res.canonical = "==== pre_rebirth ====\n" .. pre.canonical .. "\n==== final ====\n" .. Replay.canonical(state)
		.. "\n==== events to the stub player ====\n" .. table.concat(eventLines, "\n")
	res.hash = Replay.hash(res.canonical)
	res.endTime = clock.now()
	res.summary = table.concat({
		string.format("session: %d actions (%d answered with a RED toast: refusals and lost fights; %d handler errors), "
			.. "seed %d, start %s (%d), %d s per action, end +%d s; hashed: %d lines (%d of them events to the stub player)",
			res.actions, #res.rejected, #res.errors, Replay.SEED, Replay.T0_TEXT, Replay.T0, Replay.STEP,
			res.endTime - Replay.T0, #string.split(res.canonical, "\n"), #eventLines),
		"pre-rebirth: " .. pre.summary,
		"final: " .. summarize(state),
		"fights: " .. table.concat(res.fights, "; "),
		"setup: " .. table.concat(res.notes, "; "),
	}, "\n")
	res.state = state
	return res
end

return Replay
