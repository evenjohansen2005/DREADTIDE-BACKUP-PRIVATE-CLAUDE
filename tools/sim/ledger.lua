-- Simulator ledger (phase 4, P4.3): records every balance change of a simulated player with its source, so that per player and
-- currency start + income - spend = final. A change no source accounts for is an error (the engine fails the run); the sign
-- and exactness rules only raise findings. Pure: no game module, no IO, no @lune. It reads save-shaped tables.
--
--   Ledger.CURRENCIES    the 8 ledger currencies, each {name, path = {table, key}}: Beli, Bounty, Gems, Credits (RebirthCredits)
--                        and Rerolls.Bloodline / .Fruit / .Style / .Weapon. Battle Pass XP is NOT a ledger currency (the tier cap
--                        zeroes it; the trace follows BP tiers). Haki/XP are not currencies either.
--   Ledger.PERIODS       {{firstDay, lastDay}, ...}: day 1, 2-7, 8-14, 15-28, 29-56, 57+;  Ledger.period(day) -> index
--   Ledger.LABEL_OF      action type -> label. TakeTurn is NOT in it: the engine supplies one of "fight:first", "fight:repeat",
--                        "fight:boss", "fight:repeatFlag" from state.Combat before the call, and errors if none matches
--                        (record also errors on "TakeTurn" as an unknown label).
--                        The labels "step", "login", "logout", "saveRoundTrip" and "refreshShop" are not actions: the engine
--                        uses them for ServerTick.step, ServerTick.onLogin, PlayerRemoving, the DataService round trip and
--                        ServerTick.refreshShop.
--   Ledger.SOURCE_RULES  label -> how a change is attributed (see RULES below); Ledger.SIGNS the sign rules
--   Ledger.new(state) -> L      L:tag(day, segment, band?)      L:snap(state) -> Snap   (band = the frontier arc band 1..4, kept until the next tag that gives one)
--   L:record(label, before, after, state, mid?, ctx?)
--       Attributes after - before. With `mid` (the snapshot after the handler, before AchievementChecker) the label's rule
--       takes mid - before and "achievement" takes after - mid. Errors on an unknown label, on a nonzero change where the
--       label requires 0, and on any change the rule leaves unattributed; nothing is recorded when it errors.
--       ctx = {jobPay = number?, newMission = boolean?}: facts the engine knows for the exact rules.
--       Returns the attributed parts {{source, currency, amount}, ...} (achievement included); the engine feeds income24 from them.
--       Sign and exactness violations append to the findings (one entry per rule/source/currency with a count).
--   L:verify(state) -> true | false, field     no balance changed since the last record (the engine calls it before every wrapped call)
--   L:check(state) -> ok, message              start + income - spend = balance per currency: exact while every balance and
--                                              every sum stays below 2^53, relative 1e-12 above; NaN or negative fails by name
--   L:summary() -> {start, final, rows = {{period, band, segment, source, currency, amount}}, firstAbove2p53?, findings}
local Ledger = {}
Ledger.__index = Ledger

local TWO53 = 2 ^ 53
local REL_TOL = 1e-12

local REROLL_CATEGORIES = {"Bloodline", "Fruit", "Style", "Weapon"}
local CURRENCIES = {
	{name = "Beli", path = {"Stats", "Beli"}},
	{name = "Bounty", path = {"Stats", "Bounty"}},
	{name = "Gems", path = {"Currency", "Gems"}},
	{name = "Credits", path = {"Currency", "RebirthCredits"}},
}
local REROLL_NAMES = {}
for _, cat in REROLL_CATEGORIES do
	table.insert(CURRENCIES, {name = "Rerolls." .. cat, path = {"Rerolls", cat}})
	table.insert(REROLL_NAMES, "Rerolls." .. cat)
end
Ledger.CURRENCIES = CURRENCIES

local PERIODS = {{1, 1}, {2, 7}, {8, 14}, {15, 28}, {29, 56}, {57, math.huge}}
Ledger.PERIODS = PERIODS
function Ledger.period(day)
	for i, p in PERIODS do
		if day <= p[2] then return i end
	end
	return #PERIODS
end

-- action type -> label (the table of the plan's Ledger section)
local LABEL_OF = {
	TrainingSync = "sync", StartJob = "jobSwitch", GoFishing = "fish",
	DungeonTakeTurn = "dungeon", RetreatDungeon = "dungeon", FleeDungeon = "dungeon",
	ClaimJob = "claimJob", RefreshShop = "shopRefreshPaid", RedeemCode = "code", -- RefreshShop is the paid manual refresh; ServerTick's free one is "refreshShop" (zero)
	DeployCrewMission = "crewFee", CollectCrewMission = "crew",
	ClaimDailyStreak = "streak", ClaimPlaytimeReward = "playtime", ClaimDailyTask = "challenge",
	claimBattlePass = "battlePass", claimBattlePassFree = "battlePass", claimBattlePassPremium = "battlePass", CompleteTutorial = "tutorial",
	claimEventReward = "eventReward", ClaimEventReward = "eventReward", -- ActionMisc's name and ActionEvents' (the router limit's) name
	Reroll = "roll",
	BuyUpgrade = "upgrade", BuyShopItem = "gearShop", BuyWithGems = "gemShop", BuyRebirthShopItem = "rebirthShop",
	Rebirth = "rebirth", ["p:purchase"] = "robux",
}
for _, t in {"InitFight", "FleeCombat", "InitDungeon", "InitDungeonFight", "ToggleAutoFight", "EquipItem", "EquipCrew", "EquipSkill",
	"SwitchTraining", "StoreStash", "SwapStash", "ParadiseRebirth"} do
	LABEL_OF[t] = "none"
end
Ledger.LABEL_OF = LABEL_OF

-- RULES. A rule is one of
--   {zero = true}           the change must be 0 in every currency
--   {source = s}            every currency's change goes to source s
--   {by = {[currency] = s}} those currencies go to their sources; any other nonzero change is unattributed
--   {split = function(a, ctx)}   a.d = the remaining change per currency; a.take(source, currency, amount) moves `amount` of it to a
--                           source, a.rest(source, currency) moves what is left of that currency. Whatever is left when the
--                           rule returns is unattributed (an error).
local ZERO = {zero = true}

local function stepSplit(a, before, mid, state)
	a.rest("gemTick", "Gems")
	if mid.fishCaught > before.fishCaught then
		a.take("autoFish", "Beli", (state.Fishing and state.Fishing.LastCatchBeli) or 0)
		for _, name in REROLL_NAMES do a.rest("autoFish", name) end
	end
	a.rest("autoUpgrade", "Beli")
end

-- the return gift is told apart by table identity: a stale _returnGift from an earlier session is the same table (ServerTick header defect)
local function loginSplit(a, before, mid)
	local gift = mid.gift
	if gift ~= nil and gift ~= before.gift then
		a.take("returnGift", "Beli", gift.Beli or 0)
		for _, name in REROLL_NAMES do a.take("returnGift", name, gift.Rerolls or 0) end
	end
	a.rest("offline", "Beli")
end

local SOURCE_RULES = {
	step = {split = stepSplit},
	login = {split = loginSplit},
	logout = ZERO, saveRoundTrip = ZERO, refreshShop = ZERO, none = ZERO,
	sync = {by = {Beli = "job", Bounty = "passiveBounty", ["Rerolls.Bloodline"] = "bloodlineTimer"}},
	jobSwitch = {by = {Beli = "jobSwitch"}},
	fish = {source = "fishing"},
	["fight:first"] = {source = "fightFirst"}, ["fight:repeat"] = {source = "fightRepeat"},
	["fight:boss"] = {source = "fightBoss"}, ["fight:repeatFlag"] = {source = "fightRepeatFlag"},
	dungeon = {source = "dungeon"}, crewFee = {source = "crewFee"}, crew = {source = "crew"},
	streak = {source = "streak"}, playtime = {source = "playtime"}, challenge = {source = "challenge"},
	battlePass = {source = "battlePass"}, tutorial = {source = "tutorial"}, eventReward = {source = "eventReward"},
	claimJob = {source = "jobs"}, shopRefreshPaid = {source = "shopRefreshPaid"}, code = {source = "code"},
	roll = {source = "roll"}, upgrade = {source = "upgrade"}, gearShop = {source = "gearShop"}, gemShop = {source = "gemShop"},
	rebirthShop = {source = "rebirthShop"}, robux = {source = "robux"},
	rebirth = {by = {Beli = "rebirthWipe", Bounty = "rebirthWipe", Credits = "rebirth",
		["Rerolls.Bloodline"] = "rebirth", ["Rerolls.Fruit"] = "rebirth", ["Rerolls.Style"] = "rebirth", ["Rerolls.Weapon"] = "rebirth"}},
}
Ledger.SOURCE_RULES = SOURCE_RULES

local function set(list)
	local s = {}
	for _, v in list do s[v] = true end
	return s
end
-- a violation is a finding, not a failure. autoUpgrade is also 0 unless RebirthShop.AutoUpgrade (checked in record).
Ledger.SIGNS = {
	income = set({"gemTick", "autoFish", "returnGift", "offline", "job", "passiveBounty", "bloodlineTimer", "jobSwitch", "fishing",
		"fightFirst", "fightRepeat", "fightBoss", "fightRepeatFlag", "dungeon", "crew", "streak", "playtime", "challenge",
		"battlePass", "tutorial", "eventReward", "robux", "achievement", "rebirth", "jobs", "code"}),
	spend = set({"crewFee", "upgrade", "gearShop", "roll", "autoUpgrade", "rebirthWipe", "shopRefreshPaid"}),
	-- sources that are a sink in one currency only (what they buy comes in): gem shop Gems <= 0; Rebirth Shop Credits <= 0
	-- (GemPack pays +150 Gems)
	outOnly = {gemShop = "Gems", rebirthShop = "Credits"},
}
local SIGNS = Ledger.SIGNS

local function read(state, c)
	local t = state[c.path[1]]
	local v = t and t[c.path[2]]
	if v == nil then return 0 end
	return v
end

function Ledger.new(state)
	local self = setmetatable({
		day = 1, segment = "active", band = 1,
		start = {}, last = {}, rows = {}, findings = {}, findingIndex = {},
		maxSeen = {}, absSum = {}, firstAbove2p53 = nil,
	}, Ledger)
	for _, c in CURRENCIES do
		local v = read(state, c)
		self.start[c.name], self.last[c.name] = v, v
		self.maxSeen[c.name], self.absSum[c.name] = math.abs(v), 0
	end
	return self
end

function Ledger:tag(day, segment, band)
	self.day, self.segment, self.band = day, segment, band or self.band
end

-- snap and verify read the 8 CURRENCIES fields directly (the hot path: several calls per simulated second); read(state, c) is the
-- same lookup, and ledger_math checks that both stay in step with CURRENCIES
local function field(t, key)
	local v = t and t[key]
	if v == nil then return 0 end
	return v
end

function Ledger:snap(state)
	local st, cu, rr = state.Stats, state.Currency, state.Rerolls
	return {gift = state._returnGift, fishCaught = state.FishCaught or 0,
		Beli = field(st, "Beli"), Bounty = field(st, "Bounty"), Gems = field(cu, "Gems"), Credits = field(cu, "RebirthCredits"),
		["Rerolls.Bloodline"] = field(rr, "Bloodline"), ["Rerolls.Fruit"] = field(rr, "Fruit"), ["Rerolls.Style"] = field(rr, "Style"),
		["Rerolls.Weapon"] = field(rr, "Weapon")}
end

function Ledger:_finding(rule, label, source, currency, amount, detail)
	local key = rule .. "|" .. source .. "|" .. currency
	local f = self.findingIndex[key]
	if f then f.count += 1; return end
	f = {rule = rule, label = label, source = source, currency = currency, amount = amount, detail = detail,
		day = self.day, segment = self.segment, count = 1}
	self.findingIndex[key] = f
	table.insert(self.findings, f)
end

function Ledger:record(label, before, after, state, mid, ctx)
	local rule = SOURCE_RULES[label]
	if not rule then error("ledger: unknown label " .. tostring(label)) end
	mid = mid or after
	local d, achievement = {}, {}
	for _, c in CURRENCIES do
		local n = c.name
		d[n], achievement[n] = mid[n] - before[n], after[n] - mid[n]
	end

	local parts = {} -- {source, currency, amount}
	local a = {d = d}
	function a.take(source, name, amount)
		if amount ~= 0 then
			d[name] -= amount
			table.insert(parts, {source, name, amount})
		end
	end
	function a.rest(source, name) a.take(source, name, d[name]) end
	if rule.zero then
		for _, c in CURRENCIES do
			if d[c.name] ~= 0 then error(string.format("ledger: %s must not change %s (changed by %s)", label, c.name, tostring(d[c.name]))) end
		end
	elseif rule.source then
		for _, c in CURRENCIES do a.rest(rule.source, c.name) end
	elseif rule.by then
		for name, source in rule.by do a.rest(source, name) end
	else
		rule.split(a, before, mid, state)
	end
	for _, c in CURRENCIES do
		if d[c.name] ~= 0 then error(string.format("ledger: %s left %s of %s unattributed", label, tostring(d[c.name]), c.name)) end
		local x = achievement[c.name]
		if x ~= 0 then table.insert(parts, {"achievement", c.name, x}) end
	end

	-- nothing below can fail: the record is applied whole
	local period = Ledger.period(self.day)
	local perk = state.RebirthShop and state.RebirthShop.AutoUpgrade
	if label == "crewFee" and (ctx == nil or ctx.newMission == nil) then
		self:_finding("ctxMissing", label, label, "-", 0, "crewFee recorded without ctx.newMission: the exact rule could not run")
	elseif label == "sync" and (ctx == nil or ctx.jobPay == nil) then
		self:_finding("ctxMissing", label, label, "-", 0, "sync recorded without ctx.jobPay: the exact rule could not run")
	end
	for _, part in parts do
		local source, currency, amount = part[1], part[2], part[3]
		local key = period .. "|" .. self.band .. "|" .. self.segment .. "|" .. source .. "|" .. currency
		local row = self.rows[key]
		if not row then
			row = {period = period, band = self.band, segment = self.segment, source = source, currency = currency, amount = 0}
			self.rows[key] = row
		end
		row.amount += amount
		self.absSum[currency] += math.abs(amount)
		if (SIGNS.income[source] and amount < 0) or (SIGNS.spend[source] and amount > 0)
			or (SIGNS.outOnly[source] == currency and amount > 0) then
			self:_finding("sign", label, source, currency, amount, "wrong sign")
		end
		if source == "autoUpgrade" and not perk then
			self:_finding("autoUpgradeWithoutPerk", label, source, currency, amount, "autoUpgrade spent without RebirthShop.AutoUpgrade")
		end
		if source == "job" and currency == "Beli" and ctx and ctx.jobPay ~= nil and amount ~= ctx.jobPay then
			self:_finding("jobPay", label, source, currency, amount, "job pay " .. tostring(amount) .. " is not " .. tostring(ctx.jobPay))
		end
		if source == "crewFee" and ctx and ctx.newMission == false then
			self:_finding("crewFeeWithoutMission", label, source, currency, amount, "fee taken without a new Crew.Missions entry")
		end
	end
	for _, c in CURRENCIES do
		local v = after[c.name]
		self.last[c.name] = v
		if math.abs(v) > self.maxSeen[c.name] then self.maxSeen[c.name] = math.abs(v) end
		if math.abs(v) >= TWO53 and not self.firstAbove2p53 then
			self.firstAbove2p53 = {label = label, day = self.day, segment = self.segment, currency = c.name, value = v}
			self:_finding("numberRange", label, "balance", c.name, v, "balance reached 2^53")
		end
	end
	return parts
end

function Ledger:verify(state)
	local last, st, cu, rr = self.last, state.Stats, state.Currency, state.Rerolls
	-- in CURRENCIES order, so a mismatch names the same field
	if field(st, "Beli") ~= last.Beli then return false, "Beli" end
	if field(st, "Bounty") ~= last.Bounty then return false, "Bounty" end
	if field(cu, "Gems") ~= last.Gems then return false, "Gems" end
	if field(cu, "RebirthCredits") ~= last.Credits then return false, "Credits" end
	if field(rr, "Bloodline") ~= last["Rerolls.Bloodline"] then return false, "Rerolls.Bloodline" end
	if field(rr, "Fruit") ~= last["Rerolls.Fruit"] then return false, "Rerolls.Fruit" end
	if field(rr, "Style") ~= last["Rerolls.Style"] then return false, "Rerolls.Style" end
	if field(rr, "Weapon") ~= last["Rerolls.Weapon"] then return false, "Rerolls.Weapon" end
	return true
end

function Ledger:check(state)
	local actual = {}
	for _, c in CURRENCIES do
		local v = read(state, c)
		if v ~= v then return false, "NaN in " .. c.name end
		if v < 0 then return false, "negative " .. c.name end
		actual[c.name] = v
	end
	local net = {}
	for _, row in self.rows do net[row.currency] = (net[row.currency] or 0) + row.amount end
	for _, c in CURRENCIES do
		local n = c.name
		local expected = self.start[n] + (net[n] or 0)
		local scale = math.max(self.maxSeen[n], self.absSum[n], math.abs(expected))
		local tol = if scale >= TWO53 then REL_TOL * scale else 0
		if not (math.abs(expected - actual[n]) <= tol) then
			return false, string.format("%s: start %s + net %s = %s, balance %s", n, tostring(self.start[n]), tostring(net[n] or 0), tostring(expected), tostring(actual[n]))
		end
	end
	return true, "balanced"
end

function Ledger:summary()
	local rows = {}
	for _, row in self.rows do table.insert(rows, row) end
	table.sort(rows, function(x, y)
		if x.period ~= y.period then return x.period < y.period end
		if x.band ~= y.band then return x.band < y.band end
		if x.segment ~= y.segment then return x.segment < y.segment end
		if x.source ~= y.source then return x.source < y.source end
		return x.currency < y.currency
	end)
	local start, final = {}, {}
	for _, c in CURRENCIES do start[c.name], final[c.name] = self.start[c.name], self.last[c.name] end
	return {start = start, final = final, rows = rows, firstAbove2p53 = self.firstAbove2p53, findings = self.findings}
end

return Ledger
