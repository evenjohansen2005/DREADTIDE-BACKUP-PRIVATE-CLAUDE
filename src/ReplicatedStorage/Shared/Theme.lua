-- Theme (ModuleScript — ReplicatedStorage/Shared)
-- Extracted from UIBuilder.lua: THEME colors, PAGE_ACCENT map, color helpers.

local Theme = {}

-- Palette: docs/game-bible/10-visual-design.md. Ocean navy base (never pure black), few accents with one meaning each.
Theme.THEME = {
	BG = Color3.fromRGB(12, 20, 36),
	SHELL = Color3.fromRGB(18, 30, 52),
	PANEL = Color3.fromRGB(26, 42, 70),
	CARD = Color3.fromRGB(34, 54, 88),
	CARD_ALT = Color3.fromRGB(44, 68, 108),
	BORDER = Color3.fromRGB(70, 100, 145),
	NAV_RAIL = Color3.fromRGB(16, 26, 46),
	TAB_IDLE = Color3.fromRGB(30, 48, 78),
	TAB_ACTIVE = Color3.fromRGB(52, 80, 124),
	SURFACE_RAISED = Color3.fromRGB(64, 96, 146),
	TEXT = Color3.fromRGB(238, 242, 248),
	SUB = Color3.fromRGB(168, 184, 210),
	WHITE = Color3.fromRGB(246, 248, 252),
	SOFT = Color3.fromRGB(200, 212, 230),
	MUTED = Color3.fromRGB(128, 146, 176),
	-- Accents: GOLD = brand/primary/Beli, RED = fight/danger, TEAL = sea/info, GREEN = success, AMBER = warning
	GOLD = Color3.fromRGB(255, 196, 64),
	RED = Color3.fromRGB(232, 58, 64),
	GREEN = Color3.fromRGB(70, 210, 120),
	BLUE = Color3.fromRGB(60, 150, 255),
	PURPLE = Color3.fromRGB(175, 90, 255),
	TEAL = Color3.fromRGB(40, 200, 210),
	CYAN = Color3.fromRGB(80, 180, 240),
	AMBER = Color3.fromRGB(255, 150, 40),
	PINK = Color3.fromRGB(240, 90, 170),
	TAN = Color3.fromRGB(230, 200, 150),
	ORANGE = Color3.fromRGB(255, 140, 50),
	SEA = Color3.fromRGB(40, 200, 210),
	CRIMSON = Color3.fromRGB(232, 58, 64),
	PARCHMENT = Color3.fromRGB(244, 232, 204),
	INK = Color3.fromRGB(42, 30, 20),
	-- Rarity colors are only used for rarity. Secret's base is near-white; applyRarityShimmer makes it prismatic.
	RARITY = {
		Common = Color3.fromRGB(170, 178, 190),
		Uncommon = Color3.fromRGB(80, 215, 110),
		Rare = Color3.fromRGB(60, 150, 255),
		Epic = Color3.fromRGB(175, 90, 255),
		Legendary = Color3.fromRGB(255, 180, 40),
		Mythical = Color3.fromRGB(255, 60, 110),
		Secret = Color3.fromRGB(245, 245, 255),
	},
}

local THEME = Theme.THEME

-- Three accent families so color carries meaning: fight = RED, rewards/economy = GOLD, everything else = TEAL (sea)
Theme.PAGE_ACCENT = {
	Fight = THEME.RED,
	Dungeon = THEME.RED,
	Home = THEME.GOLD,
	Hub = THEME.GOLD,
	Jobs = THEME.GOLD,
	Upgrades = THEME.GOLD,
	Rerolls = THEME.GOLD,
	Shop = THEME.GOLD,
	Robux = THEME.GOLD,
	Rewards = THEME.GOLD,
	Daily = THEME.GOLD,
	BattlePass = THEME.GOLD,
	Achievements = THEME.GOLD,
	Events = THEME.GOLD,
	Rebirth = THEME.GOLD,
	Leaderboard = THEME.GOLD,
	Train = THEME.TEAL,
	Skills = THEME.TEAL,
	Equipment = THEME.TEAL,
	Loadout = THEME.TEAL,
	Crew = THEME.TEAL,
	Fishing = THEME.TEAL,
	Story = THEME.TEAL,
	Settings = THEME.TEAL,
}

function Theme.tint(base, accent, alpha)
	return base:Lerp(accent, alpha or 0)
end

function Theme.boldTint(base, accent, alpha)
	return base:Lerp(accent, math.max(alpha or 0, 0.12))
end

function Theme.vividTint(base, accent, alpha)
	local bright = accent:Lerp(Color3.fromRGB(255, 255, 255), 0.15)
	return base:Lerp(bright, math.min((alpha or 0) * 1.4, 0.50))
end

function Theme.colorLuma(color)
	return (color.R * 0.299) + (color.G * 0.587) + (color.B * 0.114)
end

function Theme.adaptiveTint(accent, alpha)
	local luma = Theme.colorLuma(accent)
	return (alpha or 0.12) * (0.50 / math.max(luma, 0.05))
end

function Theme.accentTextColor(color)
	if Theme.colorLuma(color) > 0.50 then
		return Color3.fromRGB(18, 20, 24)
	end
	return THEME.WHITE
end

-- Thematic Unicode icons for visual identity (pirate / game flavor)
-- Uses only chars known to render in Roblox Gotham fonts (no Misc Symbols range)
-- Page background art (ImageTransparency). PageWash under it is near-black,
-- so higher values sink the art into the dark.
Theme.BG_IMAGE_TRANSPARENCY = 0.10

Theme.ICON = {
	-- Build categories
	Bloodline = "♠",   -- spade suit (U+2660)
	Fruit     = "◆",   -- diamond (U+25C6)
	Style     = "★",   -- star (U+2605) — was ⚔, often tofu in Gotham
	Weapon    = "■",   -- filled square (U+25A0) — was ⚒, often tofu in Gotham

	-- Navigation & status
	Bounty    = "☆",   -- outlined star (U+2606) — was ☠, unreliable in Gotham
	Beli      = "●",   -- filled circle (U+25CF) — was ◉, not confirmed safe
	Fight     = "▲",   -- up triangle (U+25B2) — was ⚔, often tofu in Gotham
	Train     = "▼",   -- down triangle (U+25BC) — was ⚡, unreliable in Gotham
	Jobs      = "●",   -- filled circle (U+25CF) — was ◈, unreliable in Gotham
	Rerolls   = "◎",   -- double circle (U+25CE) — was ♻, often tofu in Gotham
	Crew      = "♣",   -- club suit (U+2663) — was ⚓, often tofu in Gotham
	Story     = "★",   -- star (U+2605)
	Daily     = "★",   -- star (U+2605) — was ☀, unreliable in Gotham
	Fishing   = "◇",   -- outlined diamond (U+25C7) — was ≈, confusing
	Dungeon   = "▽",   -- outlined down triangle (U+25BD)
	Boss      = "♦",   -- diamond suit (U+2666) — was ♛, unreliable in Gotham
	Lock      = "■",   -- filled square (U+25A0) — was ▣, not confirmed safe
	Check     = "+",   -- plus sign — was ✓, unreliable in Gotham
	Cross     = "x",   -- lowercase x — was ✕, unreliable in Gotham
	Arrow     = "→",   -- right arrow (U+2192)
	Streak    = "▲",   -- up triangle (U+25B2)
	Luck      = "♦",   -- diamond suit (U+2666)
	Divider   = "—",   -- em dash (U+2014)

	-- Drawer page icons
	Equipment    = "□",   -- outlined square (U+25A1) — was ⚒, often tofu
	Upgrades     = "▲",   -- up triangle (U+25B2)
	Skills       = "◆",   -- diamond (U+25C6)
	Loadout      = "□",   -- outlined square (U+25A1) — was ⚒, often tofu
	Rewards      = "★",   -- star (U+2605) — was ☀, unreliable in Gotham
	Shop         = "●",   -- filled circle (U+25CF) — was ◉, not confirmed safe
	Rebirth      = "◎",   -- double circle (U+25CE) — was ♻, often tofu
	Leaderboard  = "★",   -- star (U+2605)
	Robux        = "♦",   -- diamond suit (U+2666)
	Settings     = "●",   -- filled circle (U+25CF) — was ⚙, often tofu in Gotham
	Achievements = "★",   -- star (U+2605) — was ✓, unreliable in Gotham
	Events       = "▲",   -- up triangle (U+25B2) — was ⚡, unreliable
	BattlePass   = "☆",   -- outlined star (U+2606) — was ☠, unreliable
}

Theme.FONT = {
	TITLE = Enum.Font.LuckiestGuy,         -- Page titles, reveals, damage numbers, boss names (24px+, with stroke)
	DISPLAY = Enum.Font.BuilderSansExtraBold, -- Big emphasis text, buttons
	HEADING = Enum.Font.BuilderSansBold,   -- Card titles, nav labels
	BODY = Enum.Font.BuilderSansMedium,    -- Body text (never below 14px)
	MONO = Enum.Font.BuilderSansBold,      -- Numbers, stats, timers
}

Theme.SPACING = {
	xs = 4,
	sm = 8,
	md = 12,
	lg = 16,
	xl = 24,
	xxl = 32,
}

-- Visual hierarchy helpers: stronger accent tints for highlighted/active variants
function Theme.highlightTint(base, accent, alpha)
	local bright = accent:Lerp(Color3.fromRGB(255, 255, 255), 0.22)
	return base:Lerp(bright, math.min((alpha or 0) * 1.6, 0.55))
end

-- Darker bottom gradient for text readability on hero cards
function Theme.heroBottomTint(base, factor)
	return base:Lerp(Color3.fromRGB(4, 6, 12), factor or 0.40)
end

Theme.TYPE_SCALE = {
	caption = 14,
	small = 14,
	body = 14,
	title4 = 16,
	title3 = 18,
	title2 = 24,
	title1 = 32,
	display = 40,
}

return Theme