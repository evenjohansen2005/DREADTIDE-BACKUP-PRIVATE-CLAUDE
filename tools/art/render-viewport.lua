local Players = game:GetService("Players")
local lp = Players.LocalPlayer
local pg = lp:WaitForChild("PlayerGui")
for _, g in ipairs(pg:GetChildren()) do if g:IsA("ScreenGui") and g.Name ~= "MockCapture" then g.Enabled = false end end
pcall(function() game:GetService("StarterGui"):SetCoreGuiEnabled(Enum.CoreGuiType.All, false) end)
local old = pg:FindFirstChild("MockCapture"); if old then old:Destroy() end
local NAME, YAW, PITCH, FOV, PAD = "__NAME__", __YAW__, __PITCH__, __FOV__, __PAD__
local g = Instance.new("ScreenGui"); g.Name = "MockCapture"; g.IgnoreGuiInset = true; g.DisplayOrder = 1000; g.ResetOnSpawn = false
local bg = Instance.new("Frame"); bg.Size = UDim2.fromScale(1,1); bg.BackgroundColor3 = Color3.fromRGB(255,0,255); bg.BorderSizePixel = 0; bg.Parent = g
local vf = Instance.new("ViewportFrame"); vf.AnchorPoint = Vector2.new(0.5,0.5); vf.Position = UDim2.fromScale(0.5,0.55); vf.Size = UDim2.fromOffset(620,620)
vf.BackgroundTransparency = 1
vf.Ambient = Color3.fromRGB(125,128,150); vf.LightColor = Color3.fromRGB(255,246,232); vf.LightDirection = Vector3.new(-0.6,-1,-0.9)
vf.Parent = bg
local wm = Instance.new("WorldModel"); wm.Parent = vf
local src
if NAME == "Avatar" then
  local ch = lp.Character; ch.Archivable = true
  local an = ch:FindFirstChild("Animate"); if an then an.Disabled = true end
  local hum = ch:FindFirstChildOfClass("Humanoid")
  for _, t in ipairs(hum:FindFirstChildOfClass("Animator"):GetPlayingAnimationTracks()) do t:Stop(0) end
  ch.HumanoidRootPart.Anchored = true
  local saved = {}
  local poseT = {}
  local function rot(n, x, y, z) for _, j in ipairs(ch:GetDescendants()) do if (j:IsA("Motor6D") or j:IsA("AnimationConstraint")) and j.Name == n then poseT[j] = CFrame.Angles(math.rad(x), math.rad(y), math.rad(z)) end end end
  if "__POSE__" == "guard" then
    rot("RightShoulder", 75, 0, -10); rot("RightElbow", 85, 0, 0); rot("LeftShoulder", 95, 0, 15); rot("LeftElbow", 95, 0, 0)
    rot("RightHip", -12, 0, 6); rot("LeftHip", 18, 0, -6); rot("RightKnee", 8, 0, 0); rot("LeftKnee", 14, 0, 0)
    rot("Waist", 0, 18, 0); rot("Neck", 0, -14, 0)
  elseif "__POSE__" == "punch" then
    rot("RightShoulder", 90, 0, 0); rot("LeftShoulder", 60, 0, 25); rot("LeftElbow", 110, 0, 0)
    rot("RightHip", -25, 0, 0); rot("LeftHip", 25, 0, 0); rot("LeftKnee", 20, 0, 0); rot("Waist", 0, -25, 0)
  end
  local conn = game:GetService("RunService").Stepped:Connect(function() for j, t in pairs(poseT) do j.Transform = t end end)
  task.wait(0.6)
  src = ch:Clone()
  conn:Disconnect()
  ch.HumanoidRootPart.Anchored = false
  if an then an.Disabled = false end
  for _, p in ipairs(src:GetDescendants()) do if p:IsA("JointInstance") or p:IsA("Constraint") then p:Destroy() elseif p:IsA("BasePart") then p.Anchored = true end end
else src = game.ReplicatedStorage.DesignAssets:FindFirstChild(NAME) end
local m = src:Clone(); m.Parent = wm
for _, s in ipairs(m:GetDescendants()) do if s:IsA("Script") or s:IsA("LocalScript") then s:Destroy() end end
for _, x in ipairs(m:GetDescendants()) do if x:IsA("BillboardGui") or x:IsA("SurfaceGui") then x:Destroy() end end
local rigInfo = ""
if NAME == "Avatar" then
  local hum = m:FindFirstChildOfClass("Humanoid"); rigInfo = tostring(hum and hum.RigType)
  for _, j in ipairs(m:GetDescendants()) do if j:IsA("Motor6D") then j.Transform = CFrame.new() end end
  local function rot(n, x, y, z) for _, j in ipairs(m:GetDescendants()) do if j:IsA("Motor6D") and j.Name == n then j.C0 = j.C0 * CFrame.Angles(math.rad(x), math.rad(y), math.rad(z)) end end end
  if "__POSE__" == "guard" then
    rot("RightShoulder", 75, 0, -10); rot("RightElbow", 85, 0, 0); rot("LeftShoulder", 95, 0, 15); rot("LeftElbow", 95, 0, 0)
    rot("RightHip", -12, 0, 6); rot("LeftHip", 18, 0, -6); rot("RightKnee", 8, 0, 0); rot("LeftKnee", 14, 0, 0)
    rot("Waist", 0, 18, 0); rot("Neck", 0, -14, 0)
  elseif "__POSE__" == "punch" then
    rot("RightShoulder", 90, 0, 0); rot("LeftShoulder", 60, 0, 25); rot("LeftElbow", 110, 0, 0)
    rot("RightHip", -25, 0, 0); rot("LeftHip", 25, 0, 0); rot("LeftKnee", 20, 0, 0); rot("Waist", 0, -25, 0)
  end
end
local cf, size = m:GetBoundingBox()
m:PivotTo(CFrame.Angles(0, math.rad(YAW), 0) * (cf:Inverse() * m:GetPivot()))
cf, size = m:GetBoundingBox()
local r = size.Magnitude / 2
local dist = r / math.tan(math.rad(FOV/2)) * PAD
local cam = Instance.new("Camera"); cam.FieldOfView = FOV; cam.Parent = vf; vf.CurrentCamera = cam
local dir = (CFrame.Angles(math.rad(-PITCH), 0, 0) * Vector3.new(0, 0, 1))
cam.CFrame = CFrame.lookAt(cf.Position + dir * dist, cf.Position)
g.Parent = pg
task.wait(1.5)
return NAME .. " " .. rigInfo .. " size " .. tostring(size)
