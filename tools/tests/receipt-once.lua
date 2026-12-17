local MPS, Players = game:GetService('MarketplaceService'), game:GetService('Players')
local p = Players:GetPlayers()[1]
_G.__testPurchaseId = _G.__testPurchaseId or ('test-' .. os.time())
return tostring(MPS.ProcessReceipt({PlayerId = p.UserId, ProductId = 3559401562, PurchaseId = _G.__testPurchaseId, CurrencySpent = 0, PlaceIdWherePurchased = game.PlaceId}))
