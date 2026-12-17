-- Run during a playtest (Server): sends the same fake receipt twice, like a Roblox retry.
local MPS, Players = game:GetService('MarketplaceService'), game:GetService('Players')
local DS = require(game.ServerScriptService.Server.DataService)
local p = Players:GetPlayers()[1]
local st = DS.getState(p.UserId)
local before = st.Rerolls.Bloodline
local rcpt = {PlayerId = p.UserId, ProductId = 3559401562, PurchaseId = 'test-' .. os.time(), CurrencySpent = 0, PlaceIdWherePurchased = game.PlaceId}
local r1 = MPS.ProcessReceipt(rcpt)
local after1 = st.Rerolls.Bloodline
local r2 = MPS.ProcessReceipt(rcpt)
local after2 = st.Rerolls.Bloodline
return string.format('call 1: %s (+%d bloodline)\ncall 2 same PurchaseId: %s (+%d more)\n%s',
  tostring(r1), after1 - before, tostring(r2), after2 - after1,
  (after1 > before and after2 == after1) and 'PASS granted once, retry did not double-grant' or 'FAIL')
