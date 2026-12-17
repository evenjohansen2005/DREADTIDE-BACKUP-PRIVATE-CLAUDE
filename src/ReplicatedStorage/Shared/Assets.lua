-- Assets.lua: image ids for the redesign (renders made in Studio, uploaded with the MCP upload_image tool).
-- Page art ids that already existed stay in their pages; new art goes here so every page shares one id.

local Assets = {
	Icon = {
		Beli = "rbxassetid://85497318552698",
		Gem = "rbxassetid://115672057851869",
		Dice = "rbxassetid://105911719178417",
		Home = "rbxassetid://82286985781152",
		Fight = "rbxassetid://106720128874476",
		Jobs = "rbxassetid://80970109685146",
		Train = "rbxassetid://126876466393260",
		Fish = "rbxassetid://125579518467624",
		Daily = "rbxassetid://80345393701519",
		Timer = "rbxassetid://72615107565407",
		FlameFruit = "rbxassetid://126972285292211",
		Cog = "rbxassetid://97245888634670",
		Map = "rbxassetid://116064752836416",
		Skull = "rbxassetid://75068708108391",
		Pass = "rbxassetid://134128816093353",
		Upgrade = "rbxassetid://122044749569666",
		Hat = "rbxassetid://112245197145495",
		Armor = "rbxassetid://99531372728994",
		Boots = "rbxassetid://72511622111093",
		Accessory = "rbxassetid://138381606734570",
		Scroll = "rbxassetid://138571679405354",
		Key = "rbxassetid://90757015099985",
		Crate = "rbxassetid://110990151457965",
		Rebirth = "rbxassetid://119950447644724",
		Trophy = "rbxassetid://94267112355816",
		Premium = "rbxassetid://95563196354460",
		Credit = "rbxassetid://99239597253101", -- rebirth credit coin
		Observation = "rbxassetid://116163712613459",
		Armament = "rbxassetid://107648390245839",
		Conqueror = "rbxassetid://119343647917347",
		Rod = "rbxassetid://74475066783554",
	},
	Fx = {
		Rays = "rbxassetid://120472744149287", -- white light rays, alpha fades out from the centre; tint with ImageColor3
	},
	Art = {
		Home = "rbxassetid://92657257734725",
		Fight = "rbxassetid://88501523389507",
		Jobs = "rbxassetid://102197542902031",
		Train = "rbxassetid://124770840168507",
		Crew = "rbxassetid://139567644900251",
		Ship = "rbxassetid://137785307996829",
	},
	-- Parchment sea charts (tools/art/sea-chart.py); island centres live in SeaChart.lua
	Chart = {
		["East Blue"] = "rbxassetid://103736158817433",
		["Grand Line"] = "rbxassetid://74254406636407",
		["New World"] = "rbxassetid://135825833597585",
	},
	-- Photo round 1 (docs/redesign/photo-prompts.md, art in docs/redesign/art/v2): island arrival per arc
	-- Quiet Shore is uploaded mirrored so its mansion clears Home's wanted poster
	Island = {
		["East Blue Dawn"] = "rbxassetid://108307293681673",
		["Clown Harbor"] = "rbxassetid://83269116887932",
		["Quiet Shore"] = "rbxassetid://94192771609923",
		["Sea Restaurant"] = "rbxassetid://139880922854838",
		["Fishman Fortress"] = "rbxassetid://84061725978629",
		["Execution Port"] = "rbxassetid://101826776806442",
	},
	-- Fight arenas; the floor sits low in these, so CombatView scales them up from the bottom
	Arena = {
		Harbour = "rbxassetid://73166525761936",
		Deck = "rbxassetid://78940306927653",
		Marine = "rbxassetid://112019735700177",
		Throne = "rbxassetid://111426722377128",
	},
	-- Rerolls shrine per roll type, and the two rare-reveal bursts
	Shrine = {
		Fruit = "rbxassetid://88031531069544",
		Style = "rbxassetid://90143709113765",
		Weapon = "rbxassetid://116018767031274",
		Bloodline = "rbxassetid://127524702485054",
	},
	Reveal = {
		Mythical = "rbxassetid://130195761158348",
		Secret = "rbxassetid://85543236318448",
	},
	-- Devil Fruit renders by name ("Split Fruit" / "Ice Fruit: Awakened" -> Split / Ice); Flame uses Icon.FlameFruit.
	-- Magma, Darkness, Sun God and Tremor are generated but not rendered yet.
	Fruit = {
		Barrier = "rbxassetid://107907812046057", Bomb = "rbxassetid://104770060727980", Bubble = "rbxassetid://109805122517571",
		DesertKing = "rbxassetid://103937302433771", Flower = "rbxassetid://72157264841105", Gravity = "rbxassetid://119310509343799",
		Heaven = "rbxassetid://111445192888169", Ice = "rbxassetid://119400944941558", Leopard = "rbxassetid://77995474789645",
		Lightning = "rbxassetid://87512555581766", Mochi = "rbxassetid://126755431649873", Munch = "rbxassetid://88977198752848",
		Phoenix = "rbxassetid://139526991554727", Poison = "rbxassetid://96192767839363", Portal = "rbxassetid://85914264416271",
		Repel = "rbxassetid://106173732310366", Room = "rbxassetid://76139717656599", Sand = "rbxassetid://113303483642007",
		Shadow = "rbxassetid://96464311509088", Slip = "rbxassetid://94430274685810", Slow = "rbxassetid://84290909184760",
		Smoke = "rbxassetid://77852054783326", Snow = "rbxassetid://125209372568091", Split = "rbxassetid://133396003553166",
		Spring = "rbxassetid://132322402783390", Flame = "rbxassetid://126972285292211",
	},
	-- Crew renders by crew Name (several double as Grunt figures)
	Crew = {
		Navigator = "rbxassetid://98949371827585", Swordsman = "rbxassetid://90253680086286", Cook = "rbxassetid://96426334416170",
		Sniper = "rbxassetid://120188670277761", ["Marine Captain"] = "rbxassetid://75527082074204", Doctor = "rbxassetid://95775593166729",
		Archaeologist = "rbxassetid://72330288914109", Shipwright = "rbxassetid://140242624872218", Surgeon = "rbxassetid://80187453434381",
		["Knight of the Sea"] = "rbxassetid://75824284870026",
	},
	-- Fishing catches by catch name
	Fish = {
		["Old Boot"] = "rbxassetid://101743049287888", ["Reef Fish"] = "rbxassetid://109159037776298",
		["Big Fish"] = "rbxassetid://109417638824023", ["Golden Fish"] = "rbxassetid://131658587916546",
	},
	-- Stand-in figures for non-boss enemies, picked by name keywords in CombatView
	Grunt = {
		Marine = "rbxassetid://75527082074204",
		Sword = "rbxassetid://90253680086286",
		Gunner = "rbxassetid://120188670277761",
		Brute = "rbxassetid://140242624872218",
		Pirate = "rbxassetid://75824284870026",
	},
	-- Boss render per story arc (Studio renders; stand-ins until bosses are modelled by hand)
	Boss = {
		["East Blue Dawn"] = "rbxassetid://138137620067396",
		["Clown Harbor"] = "rbxassetid://101994030137638",
		["Quiet Shore"] = "rbxassetid://76430318257409",
		["Sea Restaurant"] = "rbxassetid://105591829505374",
		["Fishman Fortress"] = "rbxassetid://112846450986379",
		["Execution Port"] = "rbxassetid://75871834820245",
		["Frozen Kingdom"] = "rbxassetid://135983230304315",
		["Desert Kingdom"] = "rbxassetid://113301120761178",
		["Sky Island"] = "rbxassetid://117533175117875",
		["Shipwright City"] = "rbxassetid://120735727622176",
		["Ghost Ship"] = "rbxassetid://88870086955436",
		["Grove Archipelago"] = "rbxassetid://140339815030921",
		["Great Prison / Navy HQ"] = "rbxassetid://105828819784602",
		["Undersea Kingdom"] = "rbxassetid://74112514780961",
		["Hazard Island"] = "rbxassetid://90271767007517",
		["String Kingdom"] = "rbxassetid://72502126953345",
		["Sweet Kingdom"] = "rbxassetid://132560413014022",
		["Samurai Country"] = "rbxassetid://127090444711581",
	},
}

return Assets
