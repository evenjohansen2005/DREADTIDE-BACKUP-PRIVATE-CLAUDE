for _, d in ipairs(game:GetService('Players').LocalPlayer.PlayerGui:GetDescendants()) do
  if d:IsA('TextLabel') or d:IsA('TextButton') then local n = d.Text:match('^BLOODLINE %((%d+)%)') if n then return n end end
end
return 'not found'
