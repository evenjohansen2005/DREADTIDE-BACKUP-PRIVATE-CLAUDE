-- Rewards.lua
-- THE single choke point for currency changes (economy spec section 8.5): every Beli, Gems, Bounty, RebirthCredits and Rerolls.<Kind> grant or spend
-- in src/ServerScriptService goes through Rewards.grant / Rewards.spend. Later phase-5 steps add fractional Beli,
-- the AFK cap and analytics events here, so no call site needs to change again.
-- Today it is plumbing only: the caller passes the FINAL amount and this does exactly that addition or subtraction.
-- No rounding, flooring, capping or multiplying in here.
--   source: short label of where the change came from (e.g. "fight", "job"); ctx: optional, unused for now.

local Rewards = {}

local FIELD = { -- currency -> { table on state, key in it }
	Beli   = { "Stats", "Beli" },
	Bounty = { "Stats", "Bounty" },
	Gems   = { "Currency", "Gems" },
	RebirthCredits = { "Currency", "RebirthCredits" },
	["Rerolls.Fruit"]     = { "Rerolls", "Fruit" },
	["Rerolls.Style"]     = { "Rerolls", "Style" },
	["Rerolls.Weapon"]    = { "Rerolls", "Weapon" },
	["Rerolls.Bloodline"] = { "Rerolls", "Bloodline" },
}

local function holder(state, currency)
	local f = FIELD[currency]
	if not f then error("Rewards: unknown currency " .. tostring(currency), 3) end
	return state[f[1]], f[2]
end

function Rewards.grant(state, currency, amount, source, ctx)
	local t, k = holder(state, currency)
	t[k] = (t[k] or 0) + amount
end

-- Returns false and changes nothing when the balance is below amount.
function Rewards.spend(state, currency, amount, source, ctx)
	local t, k = holder(state, currency)
	if (t[k] or 0) < amount then return false end
	t[k] = (t[k] or 0) - amount
	return true
end

return Rewards
