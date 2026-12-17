local skip={CoreGui=true,CorePackages=true,PluginGuiService=true,PluginDebugService=true,RobloxPluginGuiService=true}
local o={}
for _,s in ipairs(game:GetDescendants()) do
  if s:IsA('LuaSourceContainer') and not skip[s:GetFullName():match('^[^.]+')] then table.insert(o, s:GetFullName()..'|'..#s.Source) end
end
return table.concat(o,'\n')
