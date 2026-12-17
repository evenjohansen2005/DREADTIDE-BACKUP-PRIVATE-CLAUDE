-- PrototypeData.lua (ModuleScript — ReplicatedStorage)
-- Backward-compatibility shim: redirects to Data/DataIndex.
-- This allows old code that does WaitForChild("PrototypeData") to still work.
return require(script.Parent:WaitForChild("Data"):WaitForChild("DataIndex"))