-- Behaviour rules (phase 4, P4.5): what a simulated player does with its turn. The rules copy what the live client lets a player
-- do; choices the plan makes are marked "R:" (Ruling). Profiles (players/*.lua, P4.6) are data; the session loop (P4.6) calls
-- these functions at its decision points. Every action goes through P:act (./progression) and advances P.t by the spacing.
-- Plain Luau: no @lune, no file IO; requires only literal relative paths.
--
--   Behavior.CONST                     = Progression.CONST (the cadence table)
--   Behavior.ACTIONS                   every action type the behaviour can send (each has a Ledger.LABEL_OF entry, except TakeTurn,
--                                      which the engine labels from state.Combat)
--   Behavior.fishEV(casts, castSec) -> {evPerCast, ratio, noStreakRatio}
--   Behavior.tutorialStep(state) -> 1..5     Behavior.tutorial(p, tEnd) -> actions
--   Behavior.storyFight(p, t0?) -> actions, won      one frontier fight; t0 = the InitFight time (default P.t + actionGapSec)
--   Behavior.claims(p, profile)  Behavior.equip(p)  Behavior.training(p)  Behavior.rolls(p, profile, limit?)  -> actions
--   Behavior.trainingTarget(state) -> "Physical" | "Armament" | "Observation" | "Conqueror"
--   Behavior.gemStats(p, profile) -> stats   Behavior.gemValue(p, profile, item, stats?) -> hours   Behavior.gems(p, profile, stats?)
--   Behavior.reserve(p, profile) -> Beli     Behavior.upgrades(p, profile)  Behavior.gearShop(p, profile)  -> actions
--   Behavior.shopCtx(p) -> ctx               Behavior.rebirthShop(p) -> actions      (both read p.profile)
--   Behavior.tierFor(remainingOnlineSec, nextGapSec, missions) -> tier?   Behavior.crew(p, profile, remainingOnlineSec, nextGapSec)
--   Behavior.frontier(p) -> {arc, arcName, stageId, g, blocked?}   Behavior.fightAllowed(p) -> bool   Behavior.stuckSec(p) -> s
--   Behavior.rebirth(p, profile) -> bool
--
-- Activities and the session loop (P4.6; they fill the trace, see the phase-4 plan's Trace):
--   Behavior.fight(p, arcName, stageId, repeatFlag?, t0?) -> {n, won?, rounds?, hpLeftFrac?, endT?}   any story fight: InitFight
--       (t0, default P.t + actionGapSec), TakeTurn {SkillIndex = 1} storyFirstTurnSec after it, then every storyTurnSec (a rate-limited turn is resent and not
--       counted as a round), FleeCombat after 200 rounds, then fightGapSec. won = nil: InitFight refused or the fight was cut
--       off by a logout. Fills trace.firstFight, fights, stages, arcs, good, firsts and P.gains.
--   Behavior.dungeonPick(session) -> skillName | "__skip__" | nil    the client's auto-fight pick (CombatView ~727-738)
--   Behavior.dungeonRun(p, untilT) -> floors     Behavior.fishBlock(p, untilT)
--   Behavior.activeLoop(p, profile, activeEnd, nextGapSec)   decisions and activities until activeEnd; nextGapSec = activeEnd to
--       the next login (no collection happens while AFK, so crew tiers fit the active time left, else that plus the gap)
--   Behavior.markFirsts(p)  Behavior.daySnapshot(p, d)  Behavior.efficiency(p, frontier, beliPerSec, d) -> {best, worst, n}?
--   Behavior.logoutHooks(p) -> {tm, hooks24, hooks4}
-- Trace choices (R:): firstCrew = the first mission deployed; firstSkill = the first skill outside the starting Jab/Brace
-- equipped; firstDungeon = the first run started; stages[].arrive = the first attempt at the stage in the run; replay = the
-- stage was first-cleared in an earlier run; fights[] counts every story fight (frontier, replays, repeat flag); good moments
-- (spec §7 rhythm): a first clear, a Legendary+ roll, and one per decision that bought an upgrade level or started a new job;
-- session gains = first clears + upgrade levels bought + rolls (Pity steps).
--
-- Memory (Behavior.mem(p) = p.beh): lastBy (time of the last accepted action per type), losses[stageKey], lastLoss {key, t, power},
-- arriveKey/arriveAct (frontier arrival, active seconds), gemRR (reroll-pack round robin), crewCollected, and the run's start
-- (rebirths); preRebirthT1 (levels and alpha just before the run's Rebirth) survives the drop. The rest is dropped whenever Stats.Rebirths changes, whoever sent the Rebirth: missions, runs and
-- stage losses are gone with the wipe (agent-context "Also lost"), so the behaviour never acts on the old state.
-- P4.6 adds farmWins[stageKey] and stageRec[g] (dropped with the run), bestPrev/bestRun (the best g first-cleared in earlier runs
-- and in this one), refusedAt (an InitFight refusal: the frontier waits retryMinSec), robuxOnce/robuxDay (spender package).
-- Profile fields read: typeName, horizonDays, plannedRebirths (default K.rebirth.prestige), rolls, gemPolicy ("value" | "rollsOnly"), rebirthStuckMin, saveForAutoUpgrade
-- (idlerAuto: hold every credit until AutoUpgrade is bought, then follow Model.shopBuy).
local Model = require("./model")
local Progression = require("./progression")
local Fight = require("./fight")
local FightModel = require("./fightmodel")
local Rng = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rng"))

local Behavior = {}
local CONST = Progression.CONST
Behavior.CONST = CONST

-- the knobs are the env's (p.env.K, p.env.gacha: Progression.newEnv's opts.knobs, default Model.knobs())

Behavior.ACTIONS = {
	"InitFight", "TakeTurn", "FleeCombat", "BuyUpgrade", "StartJob", "Reroll", "CompleteTutorial",
	"ClaimDailyStreak", "ClaimPlaytimeReward", "ClaimDailyTask", "claimBattlePassFree", "claimBattlePassPremium",
	"CollectCrewMission", "ParadiseRebirth", "EquipItem", "EquipCrew", "EquipSkill", "SwitchTraining", "StoreStash", "SwapStash",
	"BuyWithGems", "BuyShopItem", "BuyRebirthShopItem", "DeployCrewMission", "Rebirth",
	"GoFishing", "InitDungeon", "ToggleAutoFight", "InitDungeonFight", "DungeonTakeTurn", "RetreatDungeon", -- P4.6 activities
}

local ROLL_ORDER = {"Fruit", "Style", "Weapon", "Bloodline"}       -- rolls: round robin
local PACK_ORDER = {"Bloodline", "Fruit", "Style", "Weapon"}       -- gem reroll packs: round robin
local SLOTS = {"Hat", "Armor", "Boots", "Accessory"}
-- ActionGemShop's server prices (GEM_PASS_PRICES / GEM_PROD_PRICES are local there) and pass state keys
local GEM_PASS = {["Auto Fish"] = 78, ["Extra Stash Slot"] = 100, ["2x Beli"] = 198, ["Fast Bloodline Timer"] = 198,
	["+1 Crew Slot"] = 398, ["VIP"] = 598, ["VIP+"] = 1198}
local PASS_KEY = {["Auto Fish"] = "AutoFish", ["+1 Crew Slot"] = "ExtraCrewSlot", ["2x Beli"] = "DoubleBeli",
	["Fast Bloodline Timer"] = "FastBloodlineTimer", ["Extra Stash Slot"] = "ExtraStashSlot", ["VIP"] = "VIP", ["VIP+"] = "VIPPlus"}
local GEM_PROD = {["Bloodline Reroll x1"] = 50, ["Fruit Reroll x1"] = 50, ["Style Reroll x1"] = 50, ["Weapon Reroll x1"] = 50,
	["Skip Tier"] = 50, ["Small Beli Pack"] = 100}
local PASS_NAMES = {}
for name in GEM_PASS do table.insert(PASS_NAMES, name) end
table.sort(PASS_NAMES)
local ROLL_BELI = 5000000 -- R: a roll is worth the gem shop's own rate (100 gems = 50M Beli, 50 gems = 5 rolls)
local BELI_MULT_SOURCES = {"job", "jobSwitch", "fightFirst", "fightRepeat", "fightBoss", "fightRepeatFlag", "dungeon", "crew",
	"streak", "playtime", "offline"} -- the income _BeliMult scales (fishing ignores it, BuildCalculator ~442)

local function services(p) return p.env.services.PrototypeData, p.env.services.BuildCalculator end

local function deepCopy(t)
	if type(t) ~= "table" then return t end
	local c = {}
	for k, v in t do c[deepCopy(k)] = deepCopy(v) end
	return c
end

-- ── fishing chain ────────────────────────────────────────────────────────────────────────────────────────────────────────
-- Today's catch table at arc 0, luck 0, _FishMult 1 (copied from BuildCalculator.rollFishCatch, manual cast weights 3/3)
local CATCH = {
	{name = "Old Boot", beli = 0, w = 120}, {name = "Small Fish", beli = 10000, w = 380}, {name = "Reef Fish", beli = 50000, w = 180},
	{name = "Big Fish", beli = 200000, w = 90}, {name = "Golden Fish", beli = 1000000, w = 25}, {name = "Supply Crate", beli = 0, w = 6},
	{name = "Treasure Chest", beli = 500000, w = 3}, {name = "Devil Fruit", beli = 0, w = 3},
}
local CATCH_W = 0
for _, c in CATCH do CATCH_W += c.w end

-- The exact streak chain from streak 0 (grantFishCatch: +1 per non-boot catch, -3 per Old Boot, floor 0; the bonus
-- 1 + min(0.05 s, 1) uses the streak after the catch). evPerCast = mean Beli per cast over `casts` casts; ratio = its rate at one
-- cast per castSec against Odd Jobs' 1,000 Beli per 2 SYNC; noStreakRatio = the same with no streak bonus.
function Behavior.fishEV(casts, castSec)
	local bootP = CATCH[1].w / CATCH_W
	local function gain(s2) -- expected Beli of the non-boot catches landing on streak s2
		local bonus = 1 + math.min(0.05 * s2, 1)
		local sum = 0
		for i = 2, #CATCH do sum += CATCH[i].w * math.floor(CATCH[i].beli * bonus) end
		return sum / CATCH_W
	end
	local dist, total = {[0] = 1}, 0
	for k = 1, casts do
		local nxt = {}
		for s = 0, k - 1 do
			local q = dist[s]
			if q and q > 0 then
				local down = math.max(0, s - 3)
				nxt[down] = (nxt[down] or 0) + q * bootP
				nxt[s + 1] = (nxt[s + 1] or 0) + q * (1 - bootP)
				total += q * gain(s + 1)
			end
		end
		dist = nxt
	end
	local plain = 0
	for _, c in CATCH do plain += c.w * c.beli end
	plain /= CATCH_W
	local job = 1000 / (2 * CONST.SYNC)
	local ev = total / casts
	return {evPerCast = ev, ratio = ev / castSec / job, noStreakRatio = plain / castSec / job}
end

-- ── memory, sending ──────────────────────────────────────────────────────────────────────────────────────────────────────
local function arcsCleared(s)
	local n = 0
	for _, prog in s.Story.Progress do if prog.BossCleared then n += 1 end end
	return n
end

-- every upgrade's level in one pass: levels[name] = BuildCalculator.getUpgradeLevel(s, name) for every name (the same sum, over
-- the same categories in the same pairs order), or nil for 0. The hot loops read it instead of one getUpgradeLevel per line.
-- Behavior._levelMap: progression_smoke's fast_paths_exact swaps in the one-getUpgradeLevel-per-line reference and compares traces.
local function levelMap(s)
	local levels = {}
	for _, catData in pairs(s.Upgrades or {}) do
		if type(catData) == "table" then
			for name, lvl in pairs(catData) do
				if type(lvl) == "number" then levels[name] = (levels[name] or 0) + lvl end
			end
		end
	end
	return levels
end
Behavior._levelMap = levelMap

local function upgradeLevels(p)
	local PD = services(p)
	local lv, levels = {}, Behavior._levelMap(p.state)
	for _, u in PD.Upgrades do lv[u.Name] = levels[u.Name] or 0 end
	return lv
end

local function ledgerTotal(p, sources, currency)
	local want, sum = {}, 0
	for _, s in sources do want[s] = true end
	for _, row in p.ledger.rows do
		if want[row.source] and row.currency == currency then sum += row.amount end
	end
	return sum
end

function Behavior.mem(p)
	local m = p.beh
	if not m then
		m = {lastBy = {}, gemRR = 1, crewCollected = 0}
		p.beh = m
	end
	local rebirths = p.state.Stats.Rebirths or 0
	if m.runRebirths ~= rebirths then -- a new run (or the first call): drop what the wipe took
		m.runRebirths = rebirths
		m.losses, m.lastLoss, m.arriveKey, m.arriveAct = {}, nil, nil, nil
		m.farmWins, m.stageRec = {}, {}
		m.bestPrev, m.bestRun = math.max(m.bestPrev or 0, m.bestRun or 0), 0
	end
	return m
end
local mem = Behavior.mem
local recordRoll -- (p, category, pityBefore, hardBefore), defined with the rolls
local function hardOf(s, c) -- the hard-pity counters before a roll, copied (the handler updates the table in place)
	local h = s.HardPity and s.HardPity[c]
	return {L = (h and h.Legendary) or 0, M = (h and h.Mythical) or 0, S = (h and h.Secret) or 0}
end

-- one action at t (default P.t + actionGapSec), after the action's own router cooldown; a rate-limited send (a sync took the
-- global slot) is resent resendSec later. Returns ok, err.
local function send(p, action, t)
	local m = p.beh
	t = t or p.t + CONST.actionGapSec
	local cd, last = p.env.limits.cooldowns[action.Type], m.lastBy[action.Type]
	if cd and last then t = math.max(t, last + cd) end
	for _ = 1, 10 do
		local ok, err = p:act(t, action)
		if err ~= "rate_limited" then
			if err ~= "offline" then m.lastBy[action.Type] = t end
			return ok, err
		end
		p.trace.counts.resent += 1
		t += CONST.resendSec
	end
	error("send: " .. action.Type .. " rate limited 10 times in a row")
end

-- ── power, frontier, stuck ───────────────────────────────────────────────────────────────────────────────────────────────
local function power(s) return (s.Stats.Damage or 0) * (s.Stats.MaxHP or 0) end

-- Damage * MaxHP of a copy after BuildCalculator.applyBuildBonuses; edit(copy) changes it first
local function powerOf(p, edit)
	local PD, BC = services(p)
	local c = deepCopy(p.state)
	if edit then edit(c) end
	BC.applyBuildBonuses(c, PD)
	return power(c)
end

function Behavior.frontier(p)
	local PD = services(p)
	local s = p.state
	local name, stageId = s.Story.CurrentArc, s.Story.CurrentStage
	local arcs, g, idx = PD.StoryArcs, 0, nil
	for i, arc in arcs do
		if arc.Arc == name then idx = i; break end
		g += #arc.Stages
	end
	local f = {arc = idx, arcName = name, stageId = stageId, g = g + stageId, key = name .. ":" .. tostring(stageId)}
	local paradiseIdx
	for i, arc in arcs do if arc.Arc == PD.ParadiseRebirthRules.NeedBossArc then paradiseIdx = i end end
	local final = s.Story.Progress[arcs[#arcs].Arc]
	if final and final.BossCleared then
		f.blocked = "final"
	elseif idx and paradiseIdx and idx > paradiseIdx and not s.ParadiseRebirth then
		f.blocked = "paradise" -- PageStory's gate on the New World arcs
	end
	return f
end

-- active seconds since arriving at the frontier stage in this run, counted once there is a loss there or the frontier is blocked
function Behavior.stuckSec(p)
	local m, f = mem(p), Behavior.frontier(p)
	if m.arriveKey ~= f.key then m.arriveKey, m.arriveAct = f.key, p.activeSec end
	if f.blocked or (m.losses[f.key] or 0) > 0 then return p.activeSec - m.arriveAct end
	return 0
end

function Behavior.fightAllowed(p)
	local m, f = mem(p), Behavior.frontier(p)
	if f.blocked then return false end
	local loss = m.lastLoss
	if not loss or loss.key ~= f.key then return true end -- the first attempt at a stage at once
	local dt = p.t - loss.t
	if dt >= CONST.retryMaxSec then return true end
	return dt >= CONST.retryMinSec and power(p.state) > loss.power
end

-- "arc:stage" -> the Fight.stages() entry {g, arcIndex, stageId, isBoss, role, ...}
local stageIndex
local function stageOf(arcName, stageId)
	if not stageIndex then
		stageIndex = {}
		local arcs = require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("DataIndex")).StoryArcs
		for _, st in Fight.stages() do stageIndex[arcs[st.arcIndex].Arc .. ":" .. st.stageId] = st end
	end
	return stageIndex[arcName .. ":" .. tostring(stageId)] or error("fight: unknown stage " .. tostring(arcName) .. " " .. tostring(stageId))
end

-- a good moment (spec §7 rhythm), during active play only
local function good(p)
	if p.segment == "active" then table.insert(p.trace.good, {act = p.activeSec, arc = Behavior.frontier(p).arc}) end
end

local MAX_ROUNDS = 200
-- any story fight (see the header); repeatFlag sends Repeat = true (a replay of a cleared stage, or the §10 exploit on an
-- uncleared one)
function Behavior.fight(p, arcName, stageId, repeatFlag, t0)
	local m, s, tr = mem(p), p.state, p.trace
	local st = stageOf(arcName, stageId)
	local prog0 = s.Story.Progress[arcName]
	local hsc0, boss0 = (prog0 and prog0.HighestStageCleared) or 0, prog0 ~= nil and prog0.BossCleared == true
	local res = {n = 1}
	send(p, {Type = "InitFight", Arc = arcName, StageId = stageId}, t0) -- the server ignores a client Repeat flag (§10 closed), so the sim never sends one
	if not (s == p.state and s.Combat and s.Combat.Active and not s.Combat.IsDungeon) then return res end -- refused
	local rec -- the stage's record in this run, while it is not cleared yet
	if hsc0 < stageId then
		rec = m.stageRec[st.g]
		if not rec then
			rec = {run = s.Stats.Rebirths or 0, g = st.g, arrive = p:tm(), attempts = 0, losses = 0, replay = st.g <= m.bestPrev}
			m.stageRec[st.g] = rec
		end
		rec.attempts += 1
	end
	local rounds = 0
	while s == p.state and p.online and s.Combat.Active and rounds < MAX_ROUNDS do
		local wait = if (s.Combat.Session.Round or 0) == 0 then CONST.storyFirstTurnSec else CONST.storyTurnSec
		if send(p, {Type = "TakeTurn", SkillIndex = 1}, p.t + wait) then rounds += 1 end
		res.n += 1
	end
	if s == p.state and p.online and s.Combat.Active then
		send(p, {Type = "FleeCombat"})
		res.n += 1
	end
	if s ~= p.state or s.Combat.Active then return res end -- cut off (logout, rejoin): no result
	local sess = s.Combat.Session
	local status = sess and sess.Status
	res.won = status == "Won" or status == "CutsceneEnd" -- CutsceneEnd: Grove Archipelago's no-win boss clears the arc
	res.rounds, res.endT = rounds, p.t
	res.hpLeftFrac = if sess and (sess.PlayerMaxHP or 0) > 0 then math.max(0, sess.PlayerHP or 0) / sess.PlayerMaxHP else 0
	tr.firstFight = tr.firstFight or {won = res.won, rounds = rounds, hpLeftFrac = res.hpLeftFrac}
	local fk = tostring(st.g)
	local fs = tr.fights[fk] or {attempts = 0, wins = 0, roundsWin = 0, roundsLoss = 0}
	tr.fights[fk] = fs
	fs.attempts += 1
	if res.won then
		fs.wins += 1
		fs.roundsWin += rounds
	else
		fs.roundsLoss += rounds
		if rec then rec.losses += 1 end
	end
	local prog = s.Story.Progress[arcName]
	local bossNow = prog ~= nil and prog.BossCleared == true and not boss0
	if rec and prog and ((prog.HighestStageCleared or 0) > hsc0 or bossNow) then -- first clear in this run
		rec.clear = p:tm()
		table.insert(tr.stages, rec)
		m.stageRec[st.g] = nil
		m.bestRun = math.max(m.bestRun, st.g)
		p.gains = (p.gains or 0) + 1
		good(p)
	end
	if bossNow and not tr.arcs[tostring(st.arcIndex)] then tr.arcs[tostring(st.arcIndex)] = p:tm() end
	Behavior.markFirsts(p)
	p:advanceTo(p.t + CONST.fightGapSec)
	return res
end

-- One fight at the frontier (the Fight button), through Behavior.fight. Records a loss for the retry rule. won = nil when
-- InitFight was refused (the caller must not call again at once: it waits like a retry) or the fight was cut off by a logout.
-- repeatFlag: the minmaxer's repeatFarm (Repeat = true on the uncleared frontier stage).
function Behavior.storyFight(p, t0, repeatFlag)
	local m = mem(p)
	local f = Behavior.frontier(p)
	Behavior.stuckSec(p) -- registers the arrival
	local r = Behavior.fight(p, f.arcName, f.stageId, repeatFlag, t0)
	if r.won == nil then return r.n, nil end
	if r.won then
		m.lastLoss = nil
	else
		m.losses[f.key] = (m.losses[f.key] or 0) + 1
		m.lastLoss = {key = f.key, t = r.endT, power = power(p.state)}
	end
	return r.n, r.won
end

-- ── tutorial ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
-- the client's Tutorial.getTutorialStep with the intro seen (5 = done)
function Behavior.tutorialStep(state)
	local f = state.Flags or {}
	if f.TutorialComplete then return 5 end
	if not f.FirstFightWon then return 1 end
	if not f.FirstUpgradeDone then return 2 end
	if not f.FirstJobDone then return 3 end
	if not f.FirstRollDone then return 4 end
	return 5
end

local function cheapestUpgrade(p)
	local PD = services(p)
	local s, arcs = p.state, arcsCleared(p.state)
	local levels = Behavior._levelMap(s)
	local best, bestCost
	for _, upg in PD.Upgrades do
		local tier = upg.UnlockTier or 1
		if tier == 1 or (tier == 2 and arcs >= 6) or (tier == 3 and arcs >= 15) then -- ActionUpgrades' tier gate
			local lvl = levels[upg.Name] or 0
			if lvl < upg.MaxLevel then
				local cost = math.floor(upg.BaseCost * (upg.GrowthRate ^ lvl))
				if not best or cost < bestCost or (cost == bestCost and upg.Name < best.Name) then best, bestCost = upg, cost end
			end
		end
	end
	return best, bestCost
end

-- R: a tutorial-following new player: fight 1 until won (each retry fightGapSec after the loss), the cheapest upgrade level,
-- Odd Jobs, a Fruit roll, then CompleteTutorial; nothing else meanwhile. Stops at tEnd or when offline.
function Behavior.tutorial(p, tEnd)
	mem(p)
	local s, n, nextFight = p.state, 0, nil
	while not (s.Flags and s.Flags.TutorialComplete) and p.t < tEnd and p.online do
		local step = Behavior.tutorialStep(s)
		if step == 1 then
			local k = Behavior.storyFight(p, nextFight)
			n += k
			nextFight = p.t -- fight() already waited fightGapSec after the result
		elseif step == 2 then
			local upg = cheapestUpgrade(p)
			send(p, {Type = "BuyUpgrade", UpgradeName = upg.Name, Count = 1})
			n += 1
			if not s.Flags.FirstUpgradeDone then break end -- unaffordable: the player has to earn first
		elseif step == 3 then
			send(p, {Type = "StartJob", JobName = "Odd Jobs"})
			n += 1
		elseif step == 4 then
			local pity0, hard0 = (s.Pity and s.Pity.Fruit) or 0, hardOf(s, "Fruit")
			send(p, {Type = "Reroll", Category = "Fruit", Count = 1})
			n += 1
			if ((s.Pity and s.Pity.Fruit) or 0) > pity0 then recordRoll(p, "Fruit", pity0, hard0) end
			if not s.Flags.FirstRollDone then break end
		else
			send(p, {Type = "CompleteTutorial"})
			n += 1
			if not s.Flags.TutorialComplete then break end
		end
	end
	return n
end

-- ── claims ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
local function now(p) return CONST.T0 + math.floor(p.t) end

local function paradiseEligible(p)
	local PD = services(p)
	local s, pr = p.state, PD.ParadiseRebirthRules
	if s.ParadiseRebirth then return false end
	local boss = s.Story.Progress[pr.NeedBossArc]
	if not (boss and boss.BossCleared) then return false end
	for _, arc in pr.NeedAllArcs do
		local prog = s.Story.Progress[arc]
		if not (prog and prog.BossCleared) then return false end
	end
	return (s.Stats.Bounty or 0) >= pr.NeedBounty
end

function Behavior.claims(p, profile)
	mem(p)
	local PD, BC = services(p)
	local s, n = p.state, 0
	local function go(action) send(p, action); n += 1 end
	s.Daily = s.Daily or {}
	local d = s.Daily
	if now(p) - (d.StreakClaimedTime or 0) >= 82800 then go({Type = "ClaimDailyStreak"}) end
	for i, tier in PD.PlaytimeTiers do
		local claimed = d.ClaimedTiers and (d.ClaimedTiers[i] or d.ClaimedTiers[tostring(i)])
		if (d.PlaytimeSeconds or 0) >= tier.Seconds and not claimed then go({Type = "ClaimPlaytimeReward", Tier = i}) end
	end
	for i, task in PD.getDailyTasks(math.floor(now(p) / 86400)) do
		local prog = (d.TaskProgress and d.TaskProgress[task.Key]) or 0
		local claimed = d.TaskClaimed and (d.TaskClaimed[tostring(i)] or d.TaskClaimed[i])
		if prog >= task.Need and not claimed then go({Type = "ClaimDailyTask", TaskIdx = i}) end
	end
	local bp = PD.BattlePass
	local function claimedBits(tier)
		local c = s.BattlePassClaimed or {}
		local v = c[tier] or c[tostring(tier)] or 0
		return if v > 3 then 3 else v
	end
	for tier = 1, math.min(s.BattlePassTier or 0, bp.MaxTier or 30) do
		if claimedBits(tier) % 2 < 1 then go({Type = "claimBattlePassFree", Tier = tier}) end
		if s.BattlePassPremium and claimedBits(tier) < 2 then go({Type = "claimBattlePassPremium", Tier = tier}) end
	end
	local back = {}
	for name, mission in (s.Crew and s.Crew.Missions) or {} do
		if mission.EndTime <= now(p) then table.insert(back, name) end
	end
	table.sort(back)
	for _, name in back do
		go({Type = "CollectCrewMission", CrewName = name})
		if not s.Crew.Missions[name] then mem(p).crewCollected += 1 end
	end
	if paradiseEligible(p) then go({Type = "ParadiseRebirth"}) end
	local job = BC.getBestUnlockedJob(s, PD)
	if job and (s.Jobs and s.Jobs.Active) ~= job.Name then go({Type = "StartJob", JobName = job.Name}) end
	return n
end

-- ── equip, training ──────────────────────────────────────────────────────────────────────────────────────────────────────
local itemByName = setmetatable({}, {__mode = "k"}) -- PD -> name -> the first PD.Equipment entry (a hot-loop lookup)
local function itemDef(PD, name)
	local map = itemByName[PD]
	if not map then
		map = {}
		for _, eq in PD.Equipment do if map[eq.Name] == nil then map[eq.Name] = eq end end
		itemByName[PD] = map
	end
	return map[name]
end
-- the stats _applyEquipmentBonuses counts for power
local function gearScore(item)
	local b = item.Bonuses or {}
	return (b.DMGMult or item.DMGMult or 0) + (b.HPMult or item.HPMult or 0)
end
local function better(PD, a, b) -- a strictly ahead of b: score, then rarity, then name
	if b == nil then return true end
	local sa, sb = gearScore(a), gearScore(b)
	if sa ~= sb then return sa > sb end
	local rank = {Common = 1, Uncommon = 2, Rare = 3, Epic = 4, Legendary = 5, Mythical = 6, Secret = 7}
	local ra, rb = rank[a.Rarity] or 0, rank[b.Rarity] or 0
	if ra ~= rb then return ra > rb end
	return a.Name < b.Name
end

local function bestOwned(PD, s, slot)
	local best
	for _, name in s.Inventory.EquipmentOwned or {} do
		local item = itemDef(PD, name)
		if item and item.Slot == slot and better(PD, item, best) then best = item end
	end
	return best
end

-- EquipItem per slot (best owned by score, rarity, name); EquipCrew into free slots by EquipCrew's own test (slot <=
-- UnlockedSlots, or slot 4 with HasRobuxFourthSlot: the gem "+1 Crew Slot" sets neither, defect note 14); EquipSkill into empty
-- slots up to UnlockedSlots, usable skills by DamagePercent descending (autoEquipBestSkills' order), ties by name.
function Behavior.equip(p)
	mem(p)
	local PD, BC = services(p)
	local s, n = p.state, 0
	for _, slot in SLOTS do
		local best = bestOwned(PD, s, slot)
		if best and s.Equipment.Equipped[slot] ~= best.Name then
			send(p, {Type = "EquipItem", ItemName = best.Name})
			n += 1
		end
	end
	local crew = s.Crew
	local equipped = {}
	for slot = 1, 4 do if crew.Equipped[slot] then equipped[crew.Equipped[slot]] = true end end
	local owned = {}
	for _, name in s.Inventory.CrewOwned or {} do owned[name] = true end
	local waiting = {}
	for _, member in PD.Crew do
		if owned[member.Name] and not equipped[member.Name] then table.insert(waiting, member.Name) end
	end
	local wi = 1
	for slot = 1, 4 do
		if wi > #waiting then break end
		local usable = slot <= (crew.UnlockedSlots or 1) or (slot == 4 and crew.HasRobuxFourthSlot)
		if usable and not crew.Equipped[slot] then
			send(p, {Type = "EquipCrew", Slot = slot, CrewName = waiting[wi]})
			n += 1
			wi += 1
		end
	end
	local skills = s.Skills
	local empty = false -- the 308-skill scan below only matters when a slot is free
	for slot = 1, skills.UnlockedSlots or 3 do if not skills.Equipped[slot] then empty = true end end
	if not empty then return n end
	local taken, candidates = {}, {}
	for slot = 1, 6 do if skills.Equipped[slot] then taken[skills.Equipped[slot]] = true end end
	for _, sd in PD.Skills do
		if not taken[sd.Name] and BC.canUseSkillDef(s, sd) then
			taken[sd.Name] = true
			table.insert(candidates, sd)
		end
	end
	table.sort(candidates, function(a, b)
		local da, db = a.DamagePercent or 0, b.DamagePercent or 0
		if da ~= db then return da > db end
		return a.Name < b.Name
	end)
	local ci = 1
	for slot = 1, skills.UnlockedSlots or 3 do
		if ci > #candidates then break end
		if not skills.Equipped[slot] then
			send(p, {Type = "EquipSkill", Slot = slot, SkillName = candidates[ci].Name})
			n += 1
			ci += 1
		end
	end
	return n
end

-- R: Physical while PhysicalLevel < 25 (Observation and Conqueror unlock at 20 and 25); then the unlocked Haki with the lowest
-- level, ties Armament, Observation, Conqueror
function Behavior.trainingTarget(state)
	if (state.Training.PhysicalLevel or 1) < 25 then return "Physical" end
	local h, best, bestLv = state.Haki or {}, "Physical", math.huge
	for _, kind in {"Armament", "Observation", "Conqueror"} do
		if h[kind .. "Unlocked"] and (h[kind] or 0) < bestLv then best, bestLv = kind, h[kind] or 0 end
	end
	return best
end

function Behavior.training(p)
	mem(p)
	local target = Behavior.trainingTarget(p.state)
	if ((p.state.Haki and p.state.Haki.TrainingType) or "Physical") == target then return 0 end
	send(p, {Type = "SwitchTraining", TrainingType = target})
	return 1
end

-- ── rolls: keep the best by rarity rank, stash slot 1 only ───────────────────────────────────────────────────────────────
local rankCache = setmetatable({}, {__mode = "k"})
local function rankOf(p, cat, name)
	if name == nil then return 0 end
	local PD, BC = services(p)
	local byCat = rankCache[PD]
	if not byCat then
		byCat = {}
		for c, poolFn in BC.POOLS do
			local m = {}
			for _, item in poolFn(PD) do m[item.Name] = BC.RARITY_RANK[item.Rarity] or 0 end
			byCat[c] = m
		end
		rankCache[PD] = byCat
	end
	return byCat[cat][name] or 0
end

-- trace.rolls[category] gets {act, rank (Common 1 .. Secret 7), pityBefore, hardPity = {L, M, S} before}; a Count = 1 roll always
-- lands in Build.Active. A Legendary+ result is a good moment.
recordRoll = function(p, c, pity0, hard0)
	local rank = rankOf(p, c, p.state.Build.Active[c])
	local list = p.trace.rolls[c] or {}
	p.trace.rolls[c] = list
	table.insert(list, {act = p.activeSec, rank = rank, pityBefore = pity0, hardPity = hard0})
	if rank >= 5 then good(p) end
end

-- R: single rolls, categories round robin. Per roll: StoreStash when Active outranks Stored or Stored is empty; Reroll; SwapStash
-- when Stored outranks the new Active. limit = the most rolls this call (nil = every reroll held).
function Behavior.rolls(p, profile, limit)
	mem(p)
	if profile.rolls == false then return 0 end
	local s, n, rolled = p.state, 0, 0
	while true do
		local any = false
		for _, c in ROLL_ORDER do
			if (s.Rerolls[c] or 0) > 0 and (not limit or rolled < limit) and p.online then
				local active, stored = s.Build.Active[c], s.Build.Stored[c]
				if active ~= nil and (stored == nil or rankOf(p, c, active) > rankOf(p, c, stored)) then
					send(p, {Type = "StoreStash", Category = c})
					n += 1
				end
				local before, pity0, hard0 = s.Rerolls[c], (s.Pity and s.Pity[c]) or 0, hardOf(s, c)
				send(p, {Type = "Reroll", Category = c, Count = 1})
				n += 1
				rolled += 1
				if ((s.Pity and s.Pity[c]) or 0) > pity0 then recordRoll(p, c, pity0, hard0) end
				if s.Build.Stored[c] ~= nil and rankOf(p, c, s.Build.Stored[c]) > rankOf(p, c, s.Build.Active[c]) then
					send(p, {Type = "SwapStash", Category = c})
					n += 1
				end
				if s.Rerolls[c] == before then return n end -- refused: stop rather than spin
				any = true
			end
		end
		if not any then return n end
	end
end

-- ── gems ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
-- The inputs of the gem value rule, from the player's own state: I (Beli per online hour, last 24 online hours), F (mean Beli per
-- manual cast), cooldown, onlineH (the type's schedule), fishH (fishing hours on the last day with an activity record, else the
-- schedule's active hours), beliMultPerDay, crewSlotBeliPerDay, vipBeliPerDay, vipPlusBeliPerDay.
function Behavior.gemStats(p, profile)
	local PD, BC = services(p)
	local s, sched = p.state, Model.schedule(p.env.K, profile.typeName)
	local st = {I = p.income24:perHour(), cooldown = (s.Fishing and s.Fishing._Cooldown) or 5, onlineH = sched.onlineH}
	local casts = 0
	for _, c in p.trace.fishing.byName do casts += c end
	-- byName counts manual and auto-fish catches (P4.6), so F divides both sources' Beli by both casts
	st.F = if casts > 0 then ledgerTotal(p, {"fishing", "autoFish"}, "Beli") / casts
		else Behavior.fishEV(360, 5).evPerCast * 2 ^ arcsCleared(s)
	local day = p.firstLoginT and math.floor((p.t - p.firstLoginT) / 86400) + 1 or 1
	local act = p.trace.activity[tostring(day)] or p.trace.activity[tostring(day - 1)]
	st.fishH = if act then (act.fish or 0) / 3600 else sched.activeH
	-- Beli per day from _BeliMult sources: their rate over the window (offline pay is booked at login) x online hours
	local buckets, hours = p.income24:_window()
	local sum = 0
	for _, b in buckets do for _, src in BELI_MULT_SOURCES do sum += b[src] or 0 end end
	st.beliMultPerDay = (if hours > 0 then sum / hours else 0) * sched.onlineH
	-- VIP / VIP+: the extra capped offline pay per day (ServerTick.onLogin: 25% of the best job, time cap, 3600-cycle cap)
	local job = BC.getBestUnlockedJob(s, PD)
	local gp = s.Gamepasses or {}
	local function pay(capSec)
		if not job then return 0 end
		local secs = math.min(sched.gapH * 3600, capSec)
		local mult = (s.Economy and s.Economy._BeliMult) or 1
		return math.min(job.Reward / (job.Duration or 10) * mult * 0.25 * secs, job.Reward * 3600)
	end
	local cur = if gp.VIPPlus then 43200 elseif gp.VIP then 28800 else 14400
	st.vipBeliPerDay = sched.gaps * math.max(0, pay(28800) - pay(cur))
	st.vipPlusBeliPerDay = sched.gaps * math.max(0, pay(43200) - pay(cur))
	-- +1 Crew Slot: mean crew Beli per mission x one member's missions per day, when an owned member has no slot
	local m = mem(p)
	local slots = (s.Crew.UnlockedSlots or 1) + (if s.Crew.HasRobuxFourthSlot then 1 else 0)
	local days = if p.firstLoginT then math.max(1, (p.t - p.firstLoginT) / 86400) else 1
	local equipped = 0
	for slot = 1, 4 do if s.Crew.Equipped[slot] then equipped += 1 end end
	st.crewSlotBeliPerDay = 0
	if #(s.Inventory.CrewOwned or {}) > slots and m.crewCollected > 0 and equipped > 0 then
		local perMission = ledgerTotal(p, {"crew"}, "Beli") / m.crewCollected
		st.crewSlotBeliPerDay = perMission * m.crewCollected / days / equipped
	end
	return st
end

local function rewardValue(rw, st, R)
	if not rw then return 0 end
	local rolls = (rw.BloodlineRerolls or 0) + (rw.FruitRerolls or 0) + (rw.StyleRerolls or 0) + (rw.WeaponRerolls or 0)
	return (rw.Beli or 0) / st.I + rolls * R
end

-- An item's value in hours of current income I (controller ruling): an owned pass is 0; passes over one day; a roll is
-- R = 5,000,000 / I hours (0 when profile.rolls is false); Skip Tier is 0 at the max tier.
function Behavior.gemValue(p, profile, item, st)
	local PD = services(p)
	st = st or Behavior.gemStats(p, profile)
	local s, I = p.state, st.I
	if not (I > 0) then return 0 end -- no income scale yet
	local key = PASS_KEY[item]
	if key and (s.Gamepasses or {})[key] then return 0 end
	local R = if profile.rolls == false then 0 else ROLL_BELI / I
	if item == "Small Beli Pack" then return 50000000 / I end
	if string.match(item, " Reroll x1$") then return 5 * R end
	if item == "Skip Tier" then
		local bp, tier = PD.BattlePass, s.BattlePassTier or 0
		if tier >= (bp.MaxTier or 30) then return 0 end
		local data = bp.Tiers[tier + 1]
		return rewardValue(data[2], st, R) + (if s.BattlePassPremium then rewardValue(data[3], st, R) else 0)
	end
	if item == "Auto Fish" then return st.F * 3600 / st.cooldown * math.max(0, st.onlineH - st.fishH) / I end
	if item == "2x Beli" then return st.beliMultPerDay / I end
	if item == "VIP" then return st.vipBeliPerDay / I end
	if item == "VIP+" then return st.vipPlusBeliPerDay / I end
	-- valued as the gem shop presents it, though it grants nothing (defect note 14): a real player buys it unaware
	if item == "+1 Crew Slot" then return st.crewSlotBeliPerDay / I end
	if item == "Fast Bloodline Timer" then return 2 * st.onlineH * R end
	if item == "Extra Stash Slot" then return 0 end -- the behaviour uses stash slot 1 only
	error("gemValue: unknown item " .. tostring(item))
end

-- Buy the affordable item with the largest value per gem, again and again, never one worth 0. Ties: reroll packs (round robin
-- Bloodline, Fruit, Style, Weapon), Skip Tier, the Beli pack, passes by name. rollsOnly: reroll packs only.
function Behavior.gems(p, profile, st)
	local m = mem(p)
	st = st or Behavior.gemStats(p, profile)
	local s, n = p.state, 0
	while p.online do
		local order = {}
		for i = 0, 3 do table.insert(order, PACK_ORDER[(m.gemRR - 1 + i) % 4 + 1] .. " Reroll x1") end
		if profile.gemPolicy ~= "rollsOnly" then
			table.insert(order, "Skip Tier")
			table.insert(order, "Small Beli Pack")
			for _, name in PASS_NAMES do table.insert(order, name) end
		end
		local gems, best, bestRatio = s.Currency.Gems or 0, nil, 0
		for _, item in order do
			local price = GEM_PASS[item] or GEM_PROD[item]
			if price <= gems then
				local ratio = Behavior.gemValue(p, profile, item, st) / price
				if ratio > 0 and ratio > bestRatio * (1 + 1e-9) then best, bestRatio = item, ratio end
			end
		end
		if not best then return n end
		send(p, {Type = "BuyWithGems", Item = best, Category = if GEM_PASS[best] then "Gamepass" else "Product"})
		n += 1
		if (s.Currency.Gems or 0) == gems then return n end -- refused: stop rather than spin
		local cat = string.match(best, "^(%w+) Reroll x1$")
		if cat then m.gemRR = table.find(PACK_ORDER, cat) % 4 + 1 end
	end
	return n
end

local function isPowerLine(u)
	local e = u.EffectPerLevel or {}
	return e.Stat == "DMGMult" or e.Stat == "HPMult" or e.Stat2 == "DMGMult" or e.Stat2 == "HPMult"
end

local function powerAlpha(p)
	-- alpha = 0.5 d ln(Damage x MaxHP) / d ln(power-upgrade Beli), the model's training-line slope (Ruling, 2026-10-25). The
	-- base is the Beli invested in the power lines' current levels (the T1/T2/T3 lines with DMGMult or HPMult; kept levels
	-- included, as the model's T is every minute invested); the probe spends 1% more on the cheapest open power level, again
	-- and again, the last level prorated by its cost. 0 when nothing is invested in them.
	local PD, BC = services(p)
	local s = p.state
	local alpha, spent = 0, 0
	for _, u in PD.Upgrades do
		if isPowerLine(u) then
			for l = 0, BC.getUpgradeLevel(s, u.Name) - 1 do spent += math.floor(u.BaseCost * u.GrowthRate ^ l) end
		end
	end
	if spent > 0 then
		local arcs = arcsCleared(s)
		local c = deepCopy(s)
		local function cheapestPower()
			local best, bestCost
			local levels = Behavior._levelMap(c)
			for _, u in PD.Upgrades do
				local tier = u.UnlockTier or 1
				local lvl = levels[u.Name] or 0
				if isPowerLine(u) and lvl < u.MaxLevel and (tier == 1 or (tier == 2 and arcs >= 6) or (tier == 3 and arcs >= 15)) then
					local cost = math.floor(u.BaseCost * (u.GrowthRate ^ lvl))
					if not best or cost < bestCost or (cost == bestCost and u.Name < best.Name) then best, bestCost = u, cost end
				end
			end
			return best, bestCost
		end
		local function lnP(st)
			local x = deepCopy(st)
			BC.applyBuildBonuses(x, PD)
			return math.log(power(x))
		end
		local budget, gain = 0.01 * spent, 0
		while budget > 0 do
			local u, cost = cheapestPower()
			if not u then break end
			local before = lnP(c)
			BC.setUpgradeLevel(c, u, BC.getUpgradeLevel(c, u.Name) + 1)
			local step = lnP(c) - before
			if cost > budget then gain += step * budget / cost; break end
			gain += step
			budget -= cost
		end
		alpha = 0.5 * gain / math.log(1.01)
	end
	return alpha
end

-- ── rebirth, reserve ─────────────────────────────────────────────────────────────────────────────────────────────────────
local function gateCleared(p)
	local PD = services(p)
	local s, rules = p.state, PD.RebirthRules
	local arc = rules.ArcGates[math.min((s.Stats.Rebirths or 0) + 1, #rules.ArcGates)]
	local prog = s.Story.Progress[arc]
	return prog ~= nil and prog.BossCleared == true
end

local function needBeli(p)
	local PD = services(p)
	return PD.RebirthRules.NeedBeli * 2 ^ (p.state.Stats.Rebirths or 0)
end

local function stuckEnough(p, profile) return Behavior.stuckSec(p) >= (profile.rebirthStuckMin or 30) * 60 end

-- RebirthRules.NeedBeli x 2^rebirths once the gate arc is cleared and the player is stuck >= rebirthStuckMin, else 0
function Behavior.reserve(p, profile)
	mem(p)
	if gateCleared(p) and stuckEnough(p, profile) then return needBeli(p) end
	return 0
end

function Behavior.rebirth(p, profile)
	mem(p)
	local PD = services(p)
	local s = p.state
	local bounty = PD.RebirthRules.NeedBounty * 2 ^ (s.Stats.Rebirths or 0)
	if not (gateCleared(p) and s.Stats.Beli >= needBeli(p) and (s.Stats.Bounty or 0) >= bounty and stuckEnough(p, profile)) then
		return false
	end
	local before = s.Stats.Rebirths or 0
	-- the run's levels (keptT1Gain) and alpha, taken before the wipe: Model.rebirthContext reads the state before the rebirth
	local levels, alpha = upgradeLevels(p), powerAlpha(p)
	send(p, {Type = "Rebirth"})
	local m = mem(p) -- drops the run's memory when the count moved
	if (s.Stats.Rebirths or 0) > before then m.preRebirthT1 = {rebirths = s.Stats.Rebirths, levels = levels, alpha = alpha} end
	return (s.Stats.Rebirths or 0) > before
end

-- ── upgrades, gear shop ──────────────────────────────────────────────────────────────────────────────────────────────────
-- BuyUpgrade Count = 1 on the cheapest next level of the unlocked tiers (ties by name), while Beli - reserve covers it
function Behavior.upgrades(p, profile)
	mem(p)
	local _, BC = services(p)
	local s, n = p.state, 0
	local reserve = Behavior.reserve(p, profile)
	while p.online do
		local upg, cost = cheapestUpgrade(p)
		if not upg or s.Stats.Beli - reserve < cost then return n end
		local lvl = BC.getUpgradeLevel(s, upg.Name)
		send(p, {Type = "BuyUpgrade", UpgradeName = upg.Name, Count = 1})
		n += 1
		if BC.getUpgradeLevel(s, upg.Name) == lvl then return n end
	end
	return n
end

-- BuyShopItem for any slot item better (by score) than the best owned one in its slot, not owned yet and affordable above the
-- reserve; then equip
function Behavior.gearShop(p, profile)
	mem(p)
	local PD = services(p)
	local s, n = p.state, 0
	local reserve = Behavior.reserve(p, profile)
	for i, slot in (s.Shop and s.Shop.Slots) or {} do
		local item = itemDef(PD, slot.Name)
		if not slot.Sold and item and not table.find(s.Inventory.EquipmentOwned or {}, item.Name) then
			local best = bestOwned(PD, s, item.Slot)
			if gearScore(item) > (if best then gearScore(best) else 0) and s.Stats.Beli - reserve >= slot.Price then
				send(p, {Type = "BuyShopItem", SlotIndex = i})
				n += 1
			end
		end
	end
	return n + Behavior.equip(p)
end

-- ── Rebirth Shop by Model.shopBuy ────────────────────────────────────────────────────────────────────────────────────────
local function ownedSet(shop)
	local owned = {}
	for name, v in shop or {} do
		if v == true then owned[name] = 1 elseif type(v) == "number" and v > 0 then owned[name] = v end
	end
	return owned
end

-- The paper model's shopBuy ctx, field by field like Model.rebirthContext, from the player's own state (controller ruling).
-- P = Damage x MaxHP after applyBuildBonuses on a deep copy. Every log-power is per axis (ln m, P = m^2), the unit of shopBuy.
function Behavior.shopCtx(p)
	local m = mem(p)
	local K, GACHA = p.env.K, p.env.gacha
	local PD, BC = services(p)
	local profile = p.profile or error("shopCtx: p.profile is not set", 2)
	local s = p.state
	local P = powerOf(p)
	local pre = m.preRebirthT1
	if pre and pre.rebirths ~= (s.Stats.Rebirths or 0) then pre = nil end
	-- alpha from the state before this run's Rebirth, as Model.rebirthContext takes it (reviewer fix 1); else the current state
	local alpha = if pre then pre.alpha else powerAlpha(p)
	-- rollValue: one more roll in every category, build plus gear; N_c = rolls made (the luck meter Pity counts every roll and
	-- never resets) + rerolls held
	local N, plus, sum, cats = {}, {}, 0, 0
	for cat in K.firstRoll do
		N[cat] = ((s.Pity and s.Pity[cat]) or 0) + ((s.Rerolls and s.Rerolls[cat]) or 0)
		plus[cat] = N[cat] + 1
		sum += N[cat]
		cats += 1
	end
	local mean = sum / cats
	local rollValue = if profile.rolls == false then 0 -- a player who never rolls gains nothing from GemPack or RerollFortune
		else (Model.buildLog(K, GACHA, plus) + Model.gearLog(K, GACHA, mean + 1)) - (Model.buildLog(K, GACHA, N) + Model.gearLog(K, GACHA, mean))
	-- keptT1Gain = 0.5 ln(P_B / P_A) at the run's T1 levels L, as the model takes them from the state before the rebirth: L =
	-- the levels recorded just before this run's Rebirth, else (no rebirth yet) the current ones. P_B has the T1 lines whole at L,
	-- P_A at floor(0.25 L) (ActionRebirth ~87-96); everything else is the current state.
	local L = if pre then pre.levels else nil
	local function t1At(frac)
		return function(x)
			for _, u in PD.Upgrades do
				if (u.UnlockTier or 1) == 1 then
					local lvl = if L then L[u.Name] or 0 else BC.getUpgradeLevel(x, u.Name)
					BC.setUpgradeLevel(x, u, math.floor(lvl * frac))
				end
			end
		end
	end
	local keptT1Gain = 0.5 * math.log(powerOf(p, t1At(1)) / powerOf(p, t1At(0.25)))
	return {
		alpha = alpha, rollValue = rollValue, keptT1Gain = keptT1Gain, shares = p.income24:shares(),
		-- Ruling (2026-10-25): the rebirths still planned, as the model's max(0, prestige - rebirths after this one); the
		-- profile's prestige target, K.rebirth.prestige (5) at base. This decision follows the rebirth, so the count includes it.
		remainingRebirths = math.max(0, (profile.plannedRebirths or K.rebirth.prestige) - (s.Stats.Rebirths or 0)),
	}
end

-- Model.shopBuy on shopCtx, the difference to the owned set sent as BuyRebirthShopItem by name then level. saveForAutoUpgrade
-- (idlerAuto): hold every credit until AutoUpgrade is bought (400), then the shopBuy rule from the next decision on.
function Behavior.rebirthShop(p)
	mem(p)
	local K = p.env.K
	local profile = p.profile or error("rebirthShop: p.profile is not set", 2)
	local s = p.state
	local credits = (s.Currency and s.Currency.RebirthCredits) or 0
	if credits < 10 then return 0 end
	if profile.saveForAutoUpgrade and s.RebirthShop.AutoUpgrade ~= true then
		if credits < K.rebirthShop.AutoUpgrade.cost then return 0 end
		send(p, {Type = "BuyRebirthShopItem", Item = "AutoUpgrade"})
		return 1
	end
	local owned = ownedSet(s.RebirthShop)
	local affordable = false -- shopCtx copies the state several times: skip it when nothing can be bought
	for name, item in K.rebirthShop do
		local level = owned[name] or 0
		if level < item.max and item.cost + level * item.step <= credits and (not item.requires or owned[item.requires]) then affordable = true end
	end
	if not affordable then return 0 end
	local bought = Model.shopBuy(K, credits, owned, Behavior.shopCtx(p))
	local names, n = {}, 0
	for name in bought do table.insert(names, name) end
	table.sort(names)
	for _, name in names do
		for _ = (owned[name] or 0) + 1, bought[name] do
			send(p, {Type = "BuyRebirthShopItem", Item = name})
			n += 1
		end
	end
	return n
end

-- ── crew ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
-- the longest tier whose duration fits the time left online; else the longest that fits it plus the next gap (collected at the
-- next login); else nil. missions = the member's mission list ({Tier, Duration}).
function Behavior.tierFor(remainingOnlineSec, nextGapSec, missions)
	local function longest(time)
		local best
		for _, mission in missions do
			if mission.Duration <= time and (not best or mission.Duration > best.Duration) then best = mission end
		end
		return best and best.Tier
	end
	return longest(remainingOnlineSec) or longest(remainingOnlineSec + nextGapSec)
end

function Behavior.crew(p, profile, remainingOnlineSec, nextGapSec)
	mem(p)
	local PD = services(p)
	local s, n = p.state, 0
	local reserve = Behavior.reserve(p, profile)
	for slot = 1, 4 do
		local name = s.Crew.Equipped[slot]
		if name and not (s.Crew.Missions and s.Crew.Missions[name]) then
			for _, member in PD.Crew do
				if member.Name == name then
					local tier = Behavior.tierFor(remainingOnlineSec, nextGapSec, member.Missions or {})
					local mission
					for _, ms in member.Missions or {} do if ms.Tier == tier then mission = ms end end
					if mission and s.Stats.Beli - reserve >= (mission.Cost or 0) then
						send(p, {Type = "DeployCrewMission", CrewName = name, Tier = tier})
						n += 1
					end
					break
				end
			end
		end
	end
	return n
end

-- ── activities (P4.6) ────────────────────────────────────────────────────────────────────────────────────────────────────
-- the definition the client reads for a skill name: the first one in PD.Skills (GameHelpers.getSkillData)
local skillDef
local function skillOf(name)
	if not skillDef then
		skillDef = {}
		for _, sd in require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("DataIndex")).Skills do
			if skillDef[sd.Name] == nil then skillDef[sd.Name] = sd end
		end
	end
	return skillDef[name]
end

-- CombatView's dungeon auto-fight (~727-738; PageFight's copy is dead code): the ready skill with the highest DamagePercent (strictly higher wins, SkillNames order),
-- "__skip__" when every skill is on cooldown, nil when the session has no skill (the client then sends nothing)
function Behavior.dungeonPick(session)
	local names, best, bestPct = session.SkillNames or {}, nil, nil
	for _, name in names do
		local sd = skillOf(name)
		if sd and ((session.Cooldowns and session.Cooldowns[name]) or 0) == 0 and (best == nil or (sd.DamagePercent or 0) > bestPct) then
			best, bestPct = name, sd.DamagePercent or 0
		end
	end
	if best then return best end
	return if #names > 0 then "__skip__" else nil
end

local function newestDungeon(p)
	local PD = services(p)
	local s, best, bestIdx = p.state, nil, 0
	for _, d in PD.Dungeons do
		local prog = s.Story.Progress[d.Arc]
		if prog and prog.BossCleared then
			for i, arc in PD.StoryArcs do
				if arc.Arc == d.Arc and i > bestIdx then best, bestIdx = d, i end
			end
		end
	end
	return best
end

-- InitDungeon on the newest unlocked dungeon, ToggleAutoFight, then floors at CombatView's auto-fight cadence (dungeonFirstTurnSec at round 0, then dungeonTurnSec or skipTurnSec). A loss sends
-- nothing more (the client's post-loss state keeps syncs off, P4.4); otherwise RetreatDungeon after the floor that ends past
-- untilT or dungeonMaxMin. Returns the floors fought (0: the run did not start).
function Behavior.dungeonRun(p, untilT)
	mem(p)
	local s = p.state
	local d = newestDungeon(p)
	if not d then return 0 end
	send(p, {Type = "InitDungeon", DungeonId = d.Id})
	if not (s == p.state and s.Dungeon and s.Dungeon.ActiveRun) then return 0 end
	p.trace.firsts.firstDungeon = p.trace.firsts.firstDungeon or p:tm()
	p.sessionDungeons = (p.sessionDungeons or 0) + 1
	local start, floors, t = p.t, 0, nil
	send(p, {Type = "ToggleAutoFight"})
	while s == p.state and p.online do
		send(p, {Type = "InitDungeonFight"}, t)
		if not (s == p.state and s.Combat and s.Combat.Active and s.Combat.IsDungeon) then
			if s == p.state and s.Dungeon.ActiveRun then send(p, {Type = "RetreatDungeon"}) end -- refused floor: leave the run
			break
		end
		floors += 1
		while s == p.state and p.online and s.Combat.Active do
			local pick = Behavior.dungeonPick(s.Combat.Session)
			if not pick then break end
			local round = s.Combat.Session.Round or 0
			local wait = if round == 0 then CONST.dungeonFirstTurnSec elseif pick == "__skip__" then CONST.skipTurnSec else CONST.dungeonTurnSec
			send(p, {Type = "DungeonTakeTurn", SkillName = pick}, p.t + wait)
		end
		if not (s == p.state and p.online) or s.Combat.Active then break end
		if s.Combat.Session.Status ~= "Won" then break end -- lost: the run is over and the client sends nothing more
		if p.t >= untilT or p.t - start >= CONST.dungeonMaxMin * 60 then
			send(p, {Type = "RetreatDungeon"})
			break
		end
		t = p.t + CONST.dungeonFloorGapSec
	end
	return floors
end

-- GoFishing every Fishing._Cooldown + castReactionSec until untilT (send resends a rate-limited cast resendSec later); with
-- Auto Fish on, the player waits (auto-fish shares the cooldown). Fills trace.fishing (byName: every catch, manualByName: casts only; arc0 while no boss is cleared).
function Behavior.fishBlock(p, untilT)
	local m, fishing = mem(p), p.trace.fishing
	local s = p.state
	local arc0, a0 = arcsCleared(s) == 0, p.activeSec
	if not ((s.Gamepasses or {}).AutoFish and (s.Fishing or {}).AutoFishEnabled ~= false) then
		while p.online do
			s = p.state
			local last, t = m.lastBy.GoFishing, p.t + CONST.actionGapSec
			if last then t = math.max(t, last + ((s.Fishing and s.Fishing._Cooldown) or 5) + CONST.castReactionSec) end
			if t > untilT then break end
			local caught = s.FishCaught or 0
			send(p, {Type = "GoFishing"}, t)
			if s == p.state and (s.FishCaught or 0) > caught then
				local name = s.Fishing.LastCatch
				fishing.byName[name] = (fishing.byName[name] or 0) + 1
				fishing.manualByName[name] = (fishing.manualByName[name] or 0) + 1
				if arc0 then
					fishing.arc0.casts += 1
					fishing.arc0.beli += s.Fishing.LastCatchBeli or 0
				end
			end
		end
	end
	if untilT > p.t then p:advanceTo(untilT) end
	if arc0 then fishing.arc0.sec += p.activeSec - a0 end
end

-- ── session loop (P4.6) ──────────────────────────────────────────────────────────────────────────────────────────────────
local function taskOpen(p, key)
	local PD = services(p)
	local d = p.state.Daily or {}
	for i, task in PD.getDailyTasks(math.floor(now(p) / 86400)) do
		if task.Key == key then
			local claimed = d.TaskClaimed and (d.TaskClaimed[tostring(i)] or d.TaskClaimed[i])
			return ((d.TaskProgress and d.TaskProgress[key]) or 0) < task.Need and not claimed
		end
	end
	return false
end

-- the highest stage first-cleared in this run, and the boss of the highest arc cleared: arcName, stageId (nil when none)
local function highestCleared(p, bossOnly)
	local PD = services(p)
	local name, id
	for _, arc in PD.StoryArcs do
		local prog = p.state.Story.Progress[arc.Arc]
		if bossOnly and prog and prog.BossCleared then
			for _, st in arc.Stages do if st.IsBoss then name, id = arc.Arc, st.Id end end
		elseif not bossOnly and prog and (prog.HighestStageCleared or 0) > 0 then
			name, id = arc.Arc, math.min(prog.HighestStageCleared, #arc.Stages)
		end
	end
	return name, id
end

-- the frontier waits on Bounty: Paradise's 50M, or the rebirth's Bounty when the player wants to rebirth
local function bountyGate(p, profile, f)
	local PD = services(p)
	local s = p.state
	local bounty = s.Stats.Bounty or 0
	if f.blocked == "paradise" and bounty < PD.ParadiseRebirthRules.NeedBounty then return true end
	return gateCleared(p) and stuckEnough(p, profile) and bounty < PD.RebirthRules.NeedBounty * 2 ^ (s.Stats.Rebirths or 0)
end

local function purchases(p, profile)
	local pur = profile.purchases
	if not (pur and p.online) then return end
	local m = mem(p)
	if not m.robuxOnce then
		m.robuxOnce = true
		for _, item in pur.once do p:purchase(p.t + CONST.actionGapSec, item[1], item[2]) end
	end
	local day = p:_day()
	if m.robuxDay ~= day then
		m.robuxDay = day
		for _, item in pur.daily do p:purchase(p.t + CONST.actionGapSec, item[1], item[2]) end
	end
end

local function levelSum(p)
	local PD = services(p)
	local n, levels = 0, Behavior._levelMap(p.state)
	for _, u in PD.Upgrades do n += levels[u.Name] or 0 end
	return n
end

local function pitySum(s)
	local n = 0
	for _, c in ROLL_ORDER do n += (s.Pity and s.Pity[c]) or 0 end
	return n
end

-- one decision: claims -> equip -> training -> spender purchases -> gems -> rolls -> rebirth shop -> rebirth -> upgrades ->
-- gear shop -> crew
local function decide(p, profile, remainingOnlineSec, nextGapSec)
	local s, tr = p.state, p.trace
	local job0 = s.Jobs and s.Jobs.Active
	Behavior.claims(p, profile)
	local newJob = job0 ~= nil and (s.Jobs and s.Jobs.Active) ~= job0
	Behavior.equip(p)
	Behavior.training(p)
	purchases(p, profile)
	if (s.Currency.Gems or 0) >= 50 then Behavior.gems(p, profile) end -- 50: the cheapest gem item
	local pity0 = pitySum(s)
	Behavior.rolls(p, profile)
	local rolled = pitySum(s) - pity0
	Behavior.rebirthShop(p)
	local fg = Behavior.frontier(p).g
	if Behavior.rebirth(p, profile) then
		table.insert(tr.rebirths, {tm = p:tm(), frontierG = fg, credits = s.Currency.RebirthCredits or 0})
	end
	local lv0 = levelSum(p)
	Behavior.upgrades(p, profile)
	local bought = levelSum(p) - lv0
	Behavior.gearShop(p, profile)
	Behavior.crew(p, profile, remainingOnlineSec, nextGapSec)
	p.gains = (p.gains or 0) + rolled + math.max(0, bought)
	if bought > 0 or newJob then good(p) end
	Behavior.markFirsts(p)
end

-- one activity, the first that applies (the plan's order); returns its kind for trace.activity
local function activity(p, profile, activeEnd)
	local m = mem(p)
	local f = Behavior.frontier(p)
	local untilT = activeEnd - CONST.noNewActivitySec
	if Behavior.fightAllowed(p) and not (m.refusedAt and p.t - m.refusedAt < CONST.retryMinSec) then
		local _, won = Behavior.storyFight(p, nil) -- profile.repeatFarm is now a plain fight: the server decides first clears
		if won == nil then m.refusedAt = p.t end -- refused (or cut off): not again at once
		local seg = p.segmentRow
		if won ~= nil and seg and not seg.firstFight then seg.firstFight = {damage = p.state.Stats.Damage, maxHP = p.state.Stats.MaxHP} end
		return "fight"
	end
	local dungeon = newestDungeon(p) ~= nil
	if dungeon and ((p.sessionDungeons or 0) < (profile.dungeonRunsPerSession or 0) or taskOpen(p, "DungeonFloors")) then
		if Behavior.dungeonRun(p, untilT) > 0 then return "dungeon" end
	elseif taskOpen(p, "StoryFights") then
		local arcName, stageId = highestCleared(p, false)
		if arcName and Behavior.fight(p, arcName, stageId, true).won ~= nil then return "fight" end
	elseif bountyGate(p, profile, f) then
		if dungeon then
			if Behavior.dungeonRun(p, untilT) > 0 then return "dungeon" end
		else
			local arcName, stageId = highestCleared(p, true)
			if arcName and Behavior.fight(p, arcName, stageId, true).won ~= nil then return "fight" end
		end
	end
	-- dungeonFirst replaces only this fishing fallback (brief: "a dungeon run replaces every fishing block")
	if profile.dungeonFirst and dungeon and Behavior.dungeonRun(p, untilT) > 0 then return "dungeon" end
	Behavior.fishBlock(p, p.t + CONST.fishBlockSec)
	return "fish"
end

function Behavior.activeLoop(p, profile, activeEnd, nextGapSec)
	mem(p)
	local stop = activeEnd - CONST.noNewActivitySec -- no activity starts after this; a running one finishes
	local act0, day = p.activeSec, p:_day()
	local spent = {fish = 0, fight = 0, dungeon = 0}
	local function tutorialDone() return p.state.Flags and p.state.Flags.TutorialComplete end
	while p.t < stop do
		if not p.online then
			p:advanceTo(math.min(stop, p.t + CONST.REJOIN_GAP)) -- inside an AFK rejoin's gap
		else
			local a0 = p.activeSec
			if not tutorialDone() then
				Behavior.tutorial(p, stop)
				spent.fight += p.activeSec - a0
			else
				decide(p, profile, activeEnd - p.t, nextGapSec)
			end
			if p.t < stop and p.online then
				a0 = p.activeSec
				local kind = activity(p, profile, activeEnd)
				spent[kind] += p.activeSec - a0
			end
		end
	end
	-- R: the player sets up for the coming AFK and gap time (claims, spending, crew) before going idle
	if p.online and tutorialDone() then decide(p, profile, math.max(0, activeEnd - p.t), nextGapSec) end
	if p.t < activeEnd then p:advanceTo(activeEnd) end
	local key = tostring(day)
	local a = p.trace.activity[key] or {fish = 0, fight = 0, dungeon = 0, idle = 0}
	p.trace.activity[key] = a
	a.fish += spent.fish
	a.fight += spent.fight
	a.dungeon += spent.dungeon
	a.idle += (p.activeSec - act0) - spent.fish - spent.fight - spent.dungeon
end

-- ── firsts, day rows, logout hooks (P4.6) ────────────────────────────────────────────────────────────────────────────────
local FIRST_FLAGS = {firstWin = "FirstFightWon", firstUpgrade = "FirstUpgradeDone", firstJob = "FirstJobDone",
	firstRoll = "FirstRollDone", tutorialDone = "TutorialComplete"}
local START_SKILLS = {Jab = true, Brace = true} -- DefaultState's Skills.Equipped

function Behavior.markFirsts(p)
	local PD = services(p)
	local s, f = p.state, p.trace.firsts
	local function mark(key, cond) if not f[key] and cond then f[key] = p:tm() end end
	for key, flag in FIRST_FLAGS do mark(key, s.Flags and s.Flags[flag]) end
	mark("firstFish", (s.FishCaught or 0) > 0)
	if not f.firstSkill then
		for slot = 1, 6 do
			local name = s.Skills.Equipped[slot]
			if name and not START_SKILLS[name] then mark("firstSkill", true) end
		end
	end
	mark("firstBoss", arcsCleared(s) > 0)
	mark("firstCrew", s.Crew and s.Crew.Missions and next(s.Crew.Missions) ~= nil)
	mark("firstRebirth", (s.Stats.Rebirths or 0) >= 1)
	mark("paradise", s.ParadiseRebirth)
	local final = s.Story.Progress[PD.StoryArcs[#PD.StoryArcs].Arc]
	mark("final", final and final.BossCleared)
	mark("bpTier30", (s.BattlePassTier or 0) >= 30)
	local x3 = true
	for _, c in ROLL_ORDER do if ((s.Pity and s.Pity[c]) or 0) < 200 then x3 = false end end
	mark("allLuckX3", x3)
	mark("autoUpgrade", s.RebirthShop and s.RebirthShop.AutoUpgrade == true)
end

local function luckOf(PD, pity)
	local mult = 1
	for _, lv in PD.LuckLevels do if pity >= lv.Threshold and lv.Multiplier > mult then mult = lv.Multiplier end end
	return mult
end

local function tierOpen(u, arcs)
	local tier = u.UnlockTier or 1
	return tier == 1 or (tier == 2 and arcs >= 6) or (tier == 3 and arcs >= 15)
end

-- the gear-shop slots worth buying for power: unsold, not owned, better by score than the best owned item of the slot
local function betterShopItems(p)
	local PD = services(p)
	local s, list = p.state, {}
	for _, slot in (s.Shop and s.Shop.Slots) or {} do
		local item = itemDef(PD, slot.Name)
		if not slot.Sold and item and not table.find(s.Inventory.EquipmentOwned or {}, item.Name) then
			local best = bestOwned(PD, s, item.Slot)
			if gearScore(item) > (if best then gearScore(best) else 0) then table.insert(list, {item = item, price = slot.Price}) end
		end
	end
	return list
end

-- §7 efficiency spread: for each next upgrade level and each better gear-shop item, dx = the power feature x at the frontier
-- after the purchase (on a deep copy) - x now; efficiency = dx / (price / beliPerSec). nil at the special stage or a blocked
-- frontier. FightModel.features reseeds the game's Rng (its header); daySnapshot reseeds the player's stream after every day
-- row, sample or not.
function Behavior.efficiency(p, f, beliPerSec, d)
	local st = Fight.stages()[f.g]
	if f.blocked or not st or st.role == "special" then return nil end
	local PD, BC = services(p)
	local s = p.state
	local function x(edit)
		local c = deepCopy(s)
		if edit then edit(c) end
		return FightModel.features(Fight.prepare(c, f.g), nil, {precision = "scan"}).x
	end
	local x0 = x()
	local best, worst, n = nil, nil, 0
	local function try(dx, price)
		if dx > 0 and price > 0 then
			local e = dx / (price / beliPerSec)
			n += 1
			best = if best then math.max(best, e) else e
			worst = if worst then math.min(worst, e) else e
		end
	end
	local arcs = arcsCleared(s)
	for _, u in PD.Upgrades do
		local lvl = BC.getUpgradeLevel(s, u.Name)
		if tierOpen(u, arcs) and lvl < u.MaxLevel then
			try(x(function(c) BC.setUpgradeLevel(c, u, lvl + 1) end) - x0, math.floor(u.BaseCost * u.GrowthRate ^ lvl))
		end
	end
	for _, b in betterShopItems(p) do
		try(x(function(c)
			c.Inventory.EquipmentOwned = c.Inventory.EquipmentOwned or {}
			table.insert(c.Inventory.EquipmentOwned, b.item.Name)
			c.Equipment.Equipped[b.item.Slot] = b.item.Name
		end) - x0, b.price)
	end
	return {best = best, worst = worst, n = n}
end

-- the days[d] row at the day's first logout; onlineSec, activeSec and incomeBeli are the change since the previous row
function Behavior.daySnapshot(p, d)
	local PD, BC = services(p)
	local s, tr = p.state, p.trace
	local f = Behavior.frontier(p)
	local last = p.dayLast or {on = 0, act = 0, inc = 0}
	p.dayLast = {on = p.onlineSec, act = p.activeSec, inc = p.incomeBeli}
	local pity, luck = {}, {}
	for i, c in PACK_ORDER do -- Bloodline, Fruit, Style, Weapon
		pity[i] = (s.Pity and s.Pity[c]) or 0
		luck[i] = luckOf(PD, pity[i])
	end
	local row = {d = d, arc = f.arc, g = f.g, beli = s.Stats.Beli, bounty = s.Stats.Bounty or 0, gems = s.Currency.Gems or 0,
		credits = s.Currency.RebirthCredits or 0, rebirths = s.Stats.Rebirths or 0, physical = s.Training.PhysicalLevel or 1,
		damage = s.Stats.Damage, maxHP = s.Stats.MaxHP, bpTier = s.BattlePassTier or 0, pity = pity, luck = luck,
		onlineSec = p.onlineSec - last.on, activeSec = p.activeSec - last.act, incomeBeli = p.incomeBeli - last.inc,
		maxedAll = cheapestUpgrade(p) == nil}
	-- the largest price on show: the next level of every open upgrade line and the gear shop's slots
	local arcs, price = arcsCleared(s), 0
	for _, u in PD.Upgrades do
		local lvl = BC.getUpgradeLevel(s, u.Name)
		if tierOpen(u, arcs) and lvl < u.MaxLevel then price = math.max(price, math.floor(u.BaseCost * u.GrowthRate ^ lvl)) end
	end
	for _, slot in (s.Shop and s.Shop.Slots) or {} do price = math.max(price, slot.Price or 0) end
	tr.maxima.price = math.max(tr.maxima.price, price)
	-- the sample runs on days 1, 1 + effEvery, ... and for players with index <= effMaxIndex (runPlayer's opts; default every
	-- day, every player)
	local sample = (d - 1) % (p.effEvery or 1) == 0 and (tr.index or 1) <= (p.effMaxIndex or math.huge)
	if sample and row.onlineSec > 0 and row.incomeBeli > 0 then row.eff = Behavior.efficiency(p, f, row.incomeBeli / row.onlineSec, d) end
	-- the player's game stream gets a per-player, per-day seed (seed + 1e9 d, above every seed range of the plan) at every day
	-- row, so the draws after it do not depend on whether the sample ran (it reseeds the global Rng)
	Rng.seed(tr.seed + 1e9 * d)
	table.insert(tr.days, row)
	table.insert(tr.logouts, Behavior.logoutHooks(p))
end

-- the reasons to come back that fall due within 24 h and 4 h of now (a free Bloodline roll never does: its timer only runs
-- during syncs)
function Behavior.logoutHooks(p)
	local PD = services(p)
	local s, t = p.state, now(p)
	local gp, bp = s.Gamepasses or {}, PD.BattlePass
	local crewDue = math.huge
	for _, mission in (s.Crew and s.Crew.Missions) or {} do crewDue = math.min(crewDue, mission.EndTime - t) end
	local due = {
		crewDue,
		if gp.VIPPlus then 43200 elseif gp.VIP then 28800 else 14400, -- the offline cap is full
		((s.Daily and s.Daily.StreakClaimedTime) or 0) + 82800 - t, -- the streak is claimable
		86400 - t % 86400, -- UTC midnight: new challenges
	}
	local bpNear = (s.BattlePassTier or 0) < (bp.MaxTier or 30) and (s.BattlePassXP or 0) >= 0.8 * (bp.XPPerTier or 12000)
	local function count(window)
		local n = if bpNear then 1 else 0
		for _, sec in due do if sec <= window then n += 1 end end
		return n
	end
	return {tm = p:tm(), hooks24 = count(86400), hooks4 = count(14400)}
end

return Behavior
