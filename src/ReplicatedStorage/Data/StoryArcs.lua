-- StoryArcs.lua (ModuleScript — ReplicatedStorage/Data)
-- All 17 story arcs (Arcs 1-12 + New World Arcs 13-17).
-- Extracted from PrototypeData.lua (Phase 2 architecture split).
-- FIX: Arcs 13-17 were detached in the original file (inside the Crew table);
-- they are now properly merged into the StoryArcs table.

local StoryArcs = {}

StoryArcs.Arcs = {
	{
		Arc = "East Blue Dawn", Color = "Tan",
		ArcIntro = "The story begins in a small coastal town, where a young pirate captain has been locked in a cage by a corrupt Marine Commander with an axe for a hand. This is where a wandering swordsman is found — and the rookie crew begins.",
		Stages = {
			{Id=1, Name="Marine Grunt",    HP=800,  Damage=45,  Speed=85,  RecommendedDamage=120, RecommendedHP=705, IsBoss=false,
				FirstClear="400 Beli, 200 Bounty",  Repeat="150 Beli, 60 Bounty"},
			{Id=2, Name="Commander's Son", HP=1100, Damage=55, Speed=88,
				RecommendedDamage=120, RecommendedHP=705,
				FirstClear="700 Beli, 500 Bounty",
				Repeat="280 Beli, 120 Bounty",
				IsBoss=false,
				Pattern={{Type="Physical", DamageMult=1.0, Name="Threat"}, {Type="Physical", DamageMult=1.2, Name="Marine Slash"}},
				Drops="None"},
			{Id=3, Name="Marine Swordsman",HP=1400, Damage=65, Speed=92,  RecommendedDamage=120, RecommendedHP=705, IsBoss=false,
				FirstClear="1100 Beli, 900 Bounty", Repeat="450 Beli, 200 Bounty"},
			{Id=4, Name="Iron Mace Captain", HP=1700, Damage=75, Speed=94, AntiDodge=4,
				RecommendedDamage=120, RecommendedHP=705,
				FirstClear="1800 Beli, 1500 Bounty",
				Repeat="700 Beli, 350 Bounty",
				IsBoss=false,
				DropTable={{ItemName="Iron Mace", Chance=0.20}},
				Pattern={{Type="Physical", DamageMult=1.2, Name="Mace Swing"}, {Type="Physical", DamageMult=1.0, Name="Club Crush"}, {Type="Physical", DamageMult=1.5, Name="Iron Will Slam"}},
				Drops="Weapon | Iron Mace (20%)"},
			{Id=5, Name="Marine Officer",  HP=2000, Damage=85, Speed=97,  RecommendedDamage=120, RecommendedHP=705, IsBoss=false,
				FirstClear="2800 Beli, 2500 Bounty", Repeat="1100 Beli, 600 Bounty"},
			{Id=6, Name="Captain Ironaxe", HP=3200,  Damage=48, Speed=100, AntiDodge=4, RecommendedDamage=120, RecommendedHP=705, IsBoss=true, Portrait="rbxassetid://77727461177694",
				BossIntro="A brutal Marine Commander who replaced his hand with a giant axe as a symbol of his power. He terrorized a small coastal town until the day a young pirate captain arrived.",
				FirstClear="6000 Beli, 12000 Bounty, Style Reroll, Weapon Reroll",
				Repeat="2500 Beli, 4000 Bounty",
				Drops="Armor | Commander's Coat 12%, Accessory | Ironaxe Edge 8%",
				DropTable={{ItemName="Commander's Coat", Chance=0.12}, {ItemName="Ironaxe Edge", Chance=0.08}},
				CrewUnlock="Swordsman",
				Pattern={
					{Type="Normal", DamageMult=1.0, Name="Iron Fist"},
					{Type="Normal", DamageMult=1.2, Name="Axe Blow"},
					{Type="Heavy",  DamageMult=1.5, Name="Iron Edge Crash"},
					{Type="Normal", DamageMult=1.0, Name="Iron Fist"},
					{Type="Normal", DamageMult=1.2, Name="Axe Blow"},
					{Type="Heavy",  DamageMult=1.7, Name="Command Strike"},
				}},
		},
	},
	{
		Arc = "Clown Harbor", Color = "Amber",
		ArcIntro = "A port town terrorized by a clown pirate captain and his circus crew. A cunning navigator joins the crew here — under false pretenses. The clown's sliced-up body makes him immune to blade attacks, but he bleeds all the same.",
		Stages = {
			{Id=1, Name="Clown Pirate", HP=1100,  Damage=60, Speed=90, RecommendedDamage=136, RecommendedHP=809, IsBoss=false,
				FirstClear="1500 Beli, 1800 Bounty", Repeat="600 Beli, 500 Bounty"},
			{Id=2, Name="Beast Tamer & Lion", HP=1500, Damage=70, Speed=92,
				RecommendedDamage=136, RecommendedHP=809,
				FirstClear="2500 Beli, 3500 Bounty",
				Repeat="1000 Beli, 900 Bounty",
				IsBoss=false,
				Pattern={{Type="Physical", DamageMult=1.0, Name="Lion Pounce"}, {Type="Physical", DamageMult=1.3, Name="Lion Charge"}, {Type="Physical", DamageMult=0.8, Name="Tamer Whip"}, {Type="Physical", DamageMult=1.5, Name="Beast Frenzy"}},
				Drops="None"},
			{Id=3, Name="Acrobat Swordsman", HP=1900, Damage=80, Speed=96, AntiDodge=4,
				RecommendedDamage=136, RecommendedHP=809,
				FirstClear="4000 Beli, 6000 Bounty",
				Repeat="1600 Beli, 1600 Bounty",
				IsBoss=false,
				DropTable={{ItemName="Cutlass", Chance=0.18}},
				Pattern={{Type="Physical", DamageMult=1.1, Name="Top Spin"}, {Type="Physical", DamageMult=0.9, Name="Unicycle Strike"}, {Type="Physical", DamageMult=1.4, Name="Flaming Top"}, {Type="Physical", DamageMult=1.5, Name="Final Spin"}},
				Drops="Weapon | Cutlass (18%)"},
			{Id=4, Name="The Clown",        HP=4000, Damage=65, Speed=98, AntiDodge=4, RecommendedDamage=136, RecommendedHP=809, IsBoss=true,
				BossIntro="The Split Fruit lets this clown pirate split his body apart — blades pass right through him. A former apprentice on the most legendary pirate crew in history, now the self-proclaimed king of the Rookie Seas.",
				FirstClear="10000 Beli, 28000 Bounty, Style Reroll, Weapon Reroll",
				Repeat="4000 Beli, 9000 Bounty",
				Drops="Armor | Jester Cape 10%",
				DropTable={{ItemName="Jester Cape", Chance=0.10}},
				CrewUnlock="Navigator",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Knife Toss"},
					{Type="Physical", DamageMult=1.3, Name="Clown Slice"},
					{Type="Physical", DamageMult=0.8, Name="Split Cannon"},
					{Type="Evasion",  DamageMult=0,   Name="Split Escape"},
					{Type="Physical", DamageMult=1.5, Name="Clown Rush"},
				}},
		},
	},
	{
		Arc = "Quiet Shore", Color = "Green",
		ArcIntro = "A quiet village hiding a deadly secret — the beloved butler is actually a pirate assassin known as the Black Cat, who spent three years disguised, planning to fake his own death. A brave sniper joins the fight here.",
		Stages = {
			{Id=1, Name="Black Cat's Crew",        HP=1400, Damage=70,  Speed=94, RecommendedDamage=148, RecommendedHP=896, IsBoss=false,
				FirstClear="2000 Beli, 3000 Bounty", Repeat="800 Beli, 1000 Bounty"},
			{Id=2, Name="The Hypnotist", HP=1900, Damage=85, Speed=98, RecommendedDamage=148, RecommendedHP=896, IsBoss=false,
				FirstClear="3500 Beli, 6000 Bounty", Repeat="1400 Beli, 2000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Circle Toss"},
					{Type="Physical", DamageMult=1.2, Name="Hypno Pocket Watch"},
					{Type="Buff",     DamageMult=0,   Name="Hypnosis"},
					{Type="Physical", DamageMult=1.5, Name="Pendulum Strike"},
				}},
			{Id=3, Name="The Black Cat",        HP=5000, Damage=88, Speed=106, AntiDodge=8, RecommendedDamage=148, RecommendedHP=896, IsBoss=true,
				BossIntro="The Black Cat hid his power behind the identity of a humble butler for three years. His 'Hundred Slash' — a blur of 100 slashes — strikes before the eye can follow. He cannot be dodged.",
				FirstClear="15000 Beli, 40000 Bounty, Weapon Reroll, Style Reroll",
				Repeat="6000 Beli, 13000 Bounty",
				Drops="Hat | Shadow Cape 12%",
				DropTable={{ItemName="Shadow Cape", Chance=0.12}},
				CrewUnlock="Sniper",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Cat Claws"},
					{Type="Physical", DamageMult=0.6, Name="Hundred Slash", NoDodge=true},
					{Type="Physical", DamageMult=1.0, Name="Cat Claws"},
					{Type="Buff",     DamageMult=0,   Name="Butler's Calm"},
					{Type="Heavy",    DamageMult=1.8, Name="Sudden Strike"},
				}},
		},
	},
	{
		Arc = "Sea Restaurant", Color = "Blue",
		ArcIntro = "A sea restaurant on the Great Sea's edge, under siege by an armored pirate's 5,000-strong armada. The best cook on the seas is here — but first, survive the Armored Pirate and his battlefield-grade weapons.",
		Stages = {
			{Id=1, Name="Armada First Mate",       HP=1900, Damage=85, Speed=98, RecommendedDamage=194, RecommendedHP=1070, IsBoss=false,
				FirstClear="5000 Beli, 8000 Bounty", Repeat="2000 Beli, 2500 Bounty"},
			{Id=2, Name="Shield Commander",     HP=2600, Damage=95, Speed=100, RecommendedDamage=194, RecommendedHP=1070, IsBoss=false,
				FirstClear="9000 Beli, 16000 Bounty", Repeat="3600 Beli, 5000 Bounty",
				Drops="Accessory | Shield Commander's Guard 18%",
				DropTable={{ItemName="Shield Commander's Guard", Chance=0.18}}},
			{Id=3, Name="The Armored Pirate", HP=6800, Damage=78, Speed=104, AntiDodge=8, RecommendedDamage=194, RecommendedHP=1070, IsBoss=true,
				BossIntro="The self-titled king of the Rookie Seas leads 5,000 men and 50 ships. His golden battle armor is impenetrable and his MH5 gas dissolves everything it touches.",
				FirstClear="22000 Beli, 70000 Bounty, Style Reroll, Fruit Reroll, Weapon Reroll",
				Repeat="9000 Beli, 22000 Bounty",
				Drops="Armor | Armored Plate 8%",
				DropTable={{ItemName="Armored Plate", Chance=0.08}},
				CrewUnlock="Cook",
				Pattern={
					{Type="Normal", DamageMult=1.0, Name="Armored Strike"},
					{Type="Poison", DamageMult=0.4, Name="MH5 Poison Gas"},
					{Type="Normal", DamageMult=1.2, Name="Spike Shield"},
					{Type="Heavy",  DamageMult=1.5, Name="Pearl Barrage"},
					{Type="Poison", DamageMult=0.4, Name="MH5 Poison Gas"},
					{Type="Heavy",  DamageMult=1.8, Name="Great Sea Special"},
				}},
		},
	},
	{
		Arc = "Fishman Fortress", Color = "Teal",
		ArcIntro = "The navigator's village has been enslaved for years by a shark captain, who believes humans are inferior by nature. The Fishman Fortress is the stronghold. Defeating the shark captain is the first real wall — this fight defines whether your build is ready for the Great Sea.",
		Stages = {
			{Id=1, Name="Fishman Grunts", HP=2200, Damage=90, Speed=98,
				RecommendedDamage=226, RecommendedHP=1198,
				FirstClear="12000 Beli, 18000 Bounty",
				Repeat="5000 Beli, 6000 Bounty",
				IsBoss=false,
				Pattern={{Type="Physical", DamageMult=1.0, Name="Fishman Punch"}, {Type="Physical", DamageMult=1.3, Name="Water Shot"}},
				Drops="None"},
			{Id=2, Name="Fishman Grunt", HP=2800, Damage=100, Speed=100, RecommendedDamage=226, RecommendedHP=1198, IsBoss=false,
				FirstClear="18000 Beli, 28000 Bounty",  Repeat="7500 Beli, 9000 Bounty"},
			{Id=3, Name="Fishman Sniper", HP=3200, Damage=90, Speed=102,
				RecommendedDamage=226, RecommendedHP=1198,
				FirstClear="26000 Beli, 42000 Bounty",
				Repeat="11000 Beli, 14000 Bounty",
				IsBoss=false,
				DropTable={{ItemName="Marine Boots", Chance=0.16}},
				Pattern={{Type="Physical", DamageMult=0.8, Name="Water Spray"}, {Type="Physical", DamageMult=0.8, Name="Water Spray"}, {Type="Physical", DamageMult=1.6, Name="Pressurized Shot"}, {Type="Physical", DamageMult=0.8, Name="Water Spray"}, {Type="Physical", DamageMult=2.0, Name="Tidal Burst"}},
				Drops="Boots | Marine Boots (16%)"},
			{Id=4, Name="Six-Arm Swordsman",      HP=3800, Damage=110, Speed=104, AntiDodge=10, RecommendedDamage=226, RecommendedHP=1198, IsBoss=false,
				FirstClear="38000 Beli, 62000 Bounty", Repeat="16000 Beli, 21000 Bounty"},
			{Id=5, Name="Fishman Martial Artist",      HP=4200, Damage=120, Speed=106, RecommendedDamage=226, RecommendedHP=1198, IsBoss=false,
				FirstClear="55000 Beli, 90000 Bounty", Repeat="23000 Beli, 30000 Bounty",
				Drops="Boots | Fishman Scale 20%",
				DropTable={{ItemName="Fishman Scale", Chance=0.20}}},
			{Id=6, Name="Shark Captain",       HP=10000, Damage=95, Speed=108, AntiDodge=12, RecommendedDamage=226, RecommendedHP=1198, IsBoss=true,
				BossIntro="The shark captain enslaved the navigator's village for years. His shark teeth regenerate endlessly and his iron saw noseplug tears through stone. He believes no human can ever match a fishman's strength.",
				FirstClear="120000 Beli, 250000 Bounty, Bloodline Reroll, Fruit Reroll",
				Repeat="50000 Beli, 80000 Bounty",
				Drops="Accessory | Shark Saw Blade 8%, Boots | Fishman Scale 15%",
				DropTable={{ItemName="Shark Saw Blade", Chance=0.08}, {ItemName="Fishman Scale", Chance=0.15}},
				Pattern={
					{Type="Normal", DamageMult=1.0, Name="Shark Saw"},
					{Type="Normal", DamageMult=1.1, Name="Drill Nose"},
					{Type="Heavy",  DamageMult=1.3, Name="Tooth Shower"},
					{Type="Evasion", DamageMult=0,  Name="Shark Dive"},
					{Type="Normal", DamageMult=1.0, Name="Shark Saw"},
					{Type="Heavy",  DamageMult=1.8, Name="Shark Torpedo"},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 5 — EXECUTION PORT (Rookie Seas Finale)
	-- Rookie Seas' final arc. The Smoke Marine's Elemental resistance introduces
	-- the first build-requirement boss: Armament Haki Lv15+.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Execution Port", Color = "Blue",
		ArcIntro = "The town where the most legendary pirate was born and executed. Every crew bound for the Great Sea passes through this port. The Smoke Marine's Elemental body is your first taste of what makes Great Sea enemies different — normal strikes pass right through him.",
		Stages = {
			{Id=1, Name="Marine Sergeant",   HP=3200,   Damage=100, Speed=102, RecommendedDamage=269,  RecommendedHP=1343,  IsBoss=false,
				FirstClear="12000 Beli, 20000 Bounty", Repeat="5000 Beli, 7000 Bounty"},
			{Id=2, Name="Marine Lieutenant", HP=4200,  Damage=115, Speed=106, RecommendedDamage=269,  RecommendedHP=1343,  IsBoss=false,
				FirstClear="22000 Beli, 35000 Bounty", Repeat="9000 Beli, 12000 Bounty"},
			{Id=3, Name="Marine Swordswoman",           HP=5200,  Damage=130, Speed=110, AntiDodge=10, RecommendedDamage=269, RecommendedHP=1343, IsBoss=false,
				FirstClear="40000 Beli, 65000 Bounty", Repeat="17000 Beli, 22000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Saber Slash"},
					{Type="Physical", DamageMult=1.3, Name="Quick Draw"},
					{Type="Physical", DamageMult=1.0, Name="Saber Slash"},
					{Type="Heavy",    DamageMult=1.8, Name="Marine Justice"},
				}},
			{Id=4, Name="The Smoke Marine",    HP=12000, Damage=100, Speed=112, AntiDodge=14, Defense=10, RecommendedDamage=269, RecommendedHP=1343, IsBoss=true,
				BossIntro="A Marine officer who ate the Smoke Fruit — his body is literal smoke. Ordinary strikes pass through him. Only Armament Haki-enhanced attacks can truly reach him.",
				LogiaResistance=0.20,
				FirstClear="50000 Beli, 150000 Bounty, Bloodline Reroll, Style Reroll, Weapon Reroll",
				Repeat="20000 Beli, 50000 Bounty",
				Drops="Accessory | Marine's Jutte 15%",
				DropTable={{ItemName="Marine's Jutte", Chance=0.15}},
				CrewUnlock="Marine Captain",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="White Smoke Fist"},
					{Type="Physical", DamageMult=0,   Name="Smoke Net", Effect={Type="Slow", Turns=2}},
					{Type="Heavy",    DamageMult=1.8, Name="Smoke Launcher"},
					{Type="Physical", DamageMult=1.2, Name="White Blow"},
					{Type="Physical", DamageMult=1.0, Name="Jitte Strike"},
					{Type="Heavy",    DamageMult=2.0, Name="Elemental Discharge"},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 6 — FROZEN KINGDOM (First Great Sea Arc)
	-- The Tin King introduces the phase-shift mechanic: at 50% HP he
	-- transforms, boosting stats and swapping to a deadlier pattern.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Frozen Kingdom", Color = "White",
		ArcIntro = "A snow-covered kingdom sealed from the world by its greedy king, the Tin King, who hoarded all doctors. A young reindeer doctor who ate the Human-Human Fruit lives here. The Tin King fights in phases: survive his transformation.",
		Stages = {
			{Id=1, Name="Frozen Kingdom Soldier", HP=5500,  Damage=130, Speed=108, RecommendedDamage=313, RecommendedHP=1575,  IsBoss=false,
				FirstClear="18000 Beli, 30000 Bounty", Repeat="7000 Beli, 10000 Bounty"},
			{Id=2, Name="Chess & Frizzy Hair",   HP=7500,  Damage=155, Speed=112, RecommendedDamage=313, RecommendedHP=1575, IsBoss=false,
				FirstClear="32000 Beli, 55000 Bounty", Repeat="13000 Beli, 18000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Chessboard Strike"},
					{Type="Physical", DamageMult=1.3, Name="Frizzy Hair Throw"},
					{Type="Physical", DamageMult=1.0, Name="Chessboard Strike"},
					{Type="Heavy",    DamageMult=1.8, Name="Frozen Kingdom Combo"},
				}},
			{Id=3, Name="Bison Guard",               HP=9000,  Damage=170, Speed=114, Defense=5, RecommendedDamage=313, RecommendedHP=1575, IsBoss=false,
				FirstClear="60000 Beli, 100000 Bounty", Repeat="25000 Beli, 35000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Bison Charge"},
					{Type="Physical", DamageMult=1.0, Name="Iron Bull"},
					{Type="Heavy",    DamageMult=2.0, Name="Mammoth Beast Crush"},
					{Type="Physical", DamageMult=1.0, Name="Iron Bull"},
				}},
			{Id=4, Name="The Tin King",                HP=22000, Damage=135, Speed=108, AntiDodge=14, Defense=10, RecommendedDamage=313, RecommendedHP=1575, IsBoss=true,
				BossIntro="The King of the Frozen Kingdom who hoarded all doctors and ruled through fear. His Munch Munch Fruit lets him eat anything — mid-fight he'll swallow a cannonball and transform into something far more dangerous.",
				FirstClear="120000 Beli, 500000 Bounty, Bloodline Reroll, Fruit Reroll",
				Repeat="50000 Beli, 180000 Bounty",
				Drops="Accessory | Frozen Kingdom Medal 12%",
				DropTable={{ItemName="Frozen Kingdom Medal", Chance=0.12}},
				CrewUnlock="Doctor",
				Pattern={
					{Type="Heavy",    DamageMult=1.5, Name="Munch Munch Cannon"},
					{Type="Physical", DamageMult=0.3, Name="Frog Form"},
					{Type="Physical", DamageMult=1.2, Name="Munch Rush"},
					{Type="Physical", DamageMult=1.0, Name="Big Eat",    Effect={Type="PlayerExposed", Value=0.15, Turns=1}},
				},
				Phases={
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE TIN KING SWALLOWS A CANNONBALL \xe2\x80\x94 MUNCH MUNCH TRANSFORMATION!",
						StatsBoost  = {DMGMult=1.15, AntiDodge=35, Speed=116},
						HPRestore   = 0,
						Pattern={
							{Type="Heavy",    DamageMult=1.5, Name="Tin King Punk"},
							{Type="Physical", DamageMult=1.2, Name="Munch Factory"},
							{Type="Heavy",    DamageMult=1.8, Name="Tin King House"},
							{Type="Physical", DamageMult=0.4, Name="Munch Rain", MultiHit=3},
						},
					},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 7 — DESERT KINGDOM (First Warlord Boss)
	-- The Sand Warlord is a 3-phase boss: Weakened debuffs (P1),
	-- Healing Denial on Desert Blade (P2), Poison DoT (P3).
	-- Designed for players with 2+ Rookie Seas Rebirths.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Desert Kingdom", Color = "Gold",
		ArcIntro = "A desert kingdom on the brink of civil war, manipulated by a Warlord from the shadows. The Sand Warlord's sand body cannot be touched without Haki or water — and his poison hook steals the moisture from your very wounds.",
		Stages = {
			{Id=1, Name="Desert Syndicate Agent Pair", HP=8000,   Damage=160, Speed=110, RecommendedDamage=406,   RecommendedHP=1807,  IsBoss=false,
				FirstClear="40000 Beli, 80000 Bounty", Repeat="16000 Beli, 28000 Bounty"},
			{Id=2, Name="Syndicate Agent No.5 & Partner",             HP=7000,  Damage=145, Speed=112, RecommendedDamage=406,  RecommendedHP=1807,  IsBoss=false,
				FirstClear="70000 Beli, 130000 Bounty", Repeat="28000 Beli, 46000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Firecracker Punch"},
					{Type="Heavy",    DamageMult=2.0, Name="Kilo Pressure"},
					{Type="Physical", DamageMult=1.2, Name="Bomb Spin"},
					{Type="Heavy",    DamageMult=1.5, Name="10 Kilo Slam"},
				}},
			{Id=3, Name="Syndicate Agent No.3 & Partner",            HP=8500,  Damage=155, Speed=114, RecommendedDamage=406,  RecommendedHP=1807, IsBoss=false,
				FirstClear="110000 Beli, 210000 Bounty", Repeat="45000 Beli, 75000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Candle Wall"},
					{Type="Physical", DamageMult=1.2, Name="Colors Trap",   Effect={Type="Slow", Turns=2}},
					{Type="Heavy",    DamageMult=1.8, Name="Candle Champion"},
					{Type="Physical", DamageMult=1.0, Name="Colors Trap",   Effect={Type="Slow", Turns=2}},
				}},
			{Id=4, Name="Syndicate Agent No.2",                    HP=9500,  Damage=175, Speed=116, RecommendedDamage=406,  RecommendedHP=1807, IsBoss=false,
				FirstClear="175000 Beli, 340000 Bounty", Repeat="70000 Beli, 120000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Swansong Kick"},
					{Type="Physical", DamageMult=1.3, Name="Ballet Kenpo"},
					{Type="Heavy",    DamageMult=2.0, Name="Ballet Kenpo: Finger Bullet"},
					{Type="Physical", DamageMult=1.1, Name="Swansong Kick"},
				}},
			{Id=5, Name="The Blade Man",                    HP=8000,  Damage=150, Speed=114, AntiDodge=12, RecommendedDamage=406,  RecommendedHP=1807, IsBoss=false,
				LogiaResistance=0.50,
				FirstClear="280000 Beli, 550000 Bounty", Repeat="112000 Beli, 195000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Infinite Calibur"},
					{Type="Heavy",    DamageMult=1.8, Name="Blade Rush"},
					{Type="Physical", DamageMult=1.2, Name="Steel Body Slam"},
					{Type="Heavy",    DamageMult=2.0, Name="Infinity One Calibur"},
				}},
			{Id=6, Name="The Archaeologist",        HP=9000,  Damage=155, Speed=112, RecommendedDamage=406,  RecommendedHP=1807, IsBoss=false,
				FirstClear="420000 Beli, 820000 Bounty", Repeat="168000 Beli, 290000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Eight Bloom Slap"},
					{Type="Physical", DamageMult=1.2, Name="Thirty Bloom"},
					{Type="Heavy",    DamageMult=1.8, Name="Hundred Bloom Wing"},
					{Type="Physical", DamageMult=1.3, Name="Eight Bloom Slap"},
				}},
			{Id=7, Name="The Sand Warlord",                       HP=30000, Damage=140, Speed=112, AntiDodge=18, Defense=15, RecommendedDamage=406, RecommendedHP=1807, IsBoss=true,
				BossIntro="One of the Seven Warlords of the Sea. His Sand Fruit turns his body into sand — and his right hand into a desiccating poison hook that steals all moisture from living things. He denies healing.",
				CrewUnlock="Archaeologist",
				FirstClear="500000 Beli, 2000000 Bounty, 2x Bloodline Reroll, Fruit Reroll",
				Repeat="200000 Beli, 700000 Bounty",
				Drops="Armor | Desert Syndicate Cloak 10%",
				DropTable={{ItemName="Desert Syndicate Cloak", Chance=0.10}},
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Desert Sword"},
					{Type="Physical", DamageMult=0,   Name="Sables",       Effect={Type="PlayerWeakened", Value=0.20, Turns=2}},
					{Type="Physical", DamageMult=1.4, Name="Ground Secco"},
					{Type="Heavy",    DamageMult=1.8, Name="Desert Blade"},
				},
				Phases={
					{
						HPThreshold = 0.60,
						LogMessage  = "\xe2\x9a\xa0 THE SAND WARLORD \xe2\x80\x94 PHASE 2: His sand trap tightens. Healing is now denied!",
						StatsBoost  = nil,
						HPRestore   = 0,
						Pattern={
							{Type="Physical", DamageMult=1.2, Name="Desert Sword"},
							{Type="Physical", DamageMult=0,   Name="Sables",         Effect={Type="PlayerWeakened", Value=0.20, Turns=2}},
							{Type="Physical", DamageMult=1.4, Name="Ground Secco"},
							{Type="Physical", DamageMult=0,   Name="Quicksand Trap", Effect={Type="PlayerExposed",  Value=0.20, Turns=2}},
							{Type="Heavy",    DamageMult=1.8, Name="Desert Blade",   Effect={Type="PlayerHealDenied", Turns=3}},
						},
					},
					{
						HPThreshold = 0.30,
						LogMessage  = "\xe2\x9a\xa0 THE SAND WARLORD \xe2\x80\x94 PHASE 3: The Poison Hook emerges. You are POISONED!",
						StatsBoost  = nil,
						HPRestore   = 0,
						Pattern={
							{Type="Physical", DamageMult=1.2, Name="Desert Sword"},
							{Type="Physical", DamageMult=0,   Name="Sables"},
							{Type="Heavy",    DamageMult=1.8, Name="Desert Blade", Effect={Type="PlayerHealDenied", Turns=3}},
							{Type="Physical", DamageMult=0,   Name="Sables",       Effect={Type="PlayerWeakened",   Value=0.20, Turns=2}},
							{Type="Heavy",    DamageMult=1.5, Name="Poison Hook",   Effect={Type="PlayerPoison",     DamagePerTurn=250, Turns=4}},
						},
					},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 8 — SKY ISLAND (The God's Domain)
	-- The Thunder God introduces player stun (Volt Tackle) and Elemental resistance.
	-- Stage 5 Ohm adds an ExecutionTimer (barbed wire, 500/round).
	-- The Thunder God's Raigo is the most dangerous telegraphed move in the game.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Sky Island", Color = "Yellow",
		ArcIntro = "An island in the sky, ruled by a tyrant who calls himself God. His Lightning Fruit makes him literal lightning — and his Mantra (Observation Haki) means he sees your moves before you make them. Raigo, his ultimate, will erase you if you let him charge it.",
		Stages = {
			{Id=1, Name="White Berets",       HP=14000,  Damage=180, Speed=110, RecommendedDamage=530,  RecommendedHP=2135, IsBoss=false,
				FirstClear="90000 Beli, 180000 Bounty", Repeat="36000 Beli, 63000 Bounty"},
			{Id=2, Name="Sky Warriors",  HP=18000,  Damage=210, Speed=112, RecommendedDamage=530,  RecommendedHP=2135, IsBoss=false,
				FirstClear="160000 Beli, 320000 Bounty", Repeat="64000 Beli, 112000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="War Cry Strike"},
					{Type="Physical", DamageMult=1.2, Name="Sky Dial Shot"},
					{Type="Heavy",    DamageMult=2.0, Name="Ancient City's Will"},
					{Type="Physical", DamageMult=1.0, Name="War Cry Strike"},
				}},
			{Id=3, Name="Sky Lancer",              HP=22000,  Damage=240, Speed=114, AntiDodge=0, RecommendedDamage=530,  RecommendedHP=2135, IsBoss=false,
				FirstClear="260000 Beli, 520000 Bounty", Repeat="104000 Beli, 182000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Sky Lance"},
					{Type="Physical", DamageMult=1.3, Name="Ordeal of String"},
					{Type="Heavy",    DamageMult=2.2, Name="Lance Barrage"},
					{Type="Physical", DamageMult=1.0, Name="Sky Lance"},
				}},
			{Id=4, Name="Sky Priest",            HP=18000,  Damage=200, Speed=112, RecommendedDamage=530,  RecommendedHP=2135, IsBoss=false,
				FirstClear="390000 Beli, 780000 Bounty", Repeat="156000 Beli, 273000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Swamp Cloud"},
					{Type="Physical", DamageMult=0,   Name="Ordeal of Swamp", Effect={Type="Slow", Turns=3}},
					{Type="Heavy",    DamageMult=2.0, Name="Swamp Trap"},
					{Type="Physical", DamageMult=1.2, Name="Sky Priest Slash"},
				}},
			{Id=5, Name="Iron Priest",                HP=22000, Damage=230, Speed=114, RecommendedDamage=530, RecommendedHP=2135, IsBoss=false,
				-- Ordeal of Iron: barbed wire deals flat damage to player each round
				ExecutionTimer=150,
				FirstClear="620000 Beli, 1240000 Bounty", Repeat="248000 Beli, 434000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Iron Whip"},
					{Type="Physical", DamageMult=1.3, Name="Barbed Lash"},
					{Type="Heavy",    DamageMult=2.5, Name="Ordeal of Iron"},
					{Type="Physical", DamageMult=1.0, Name="Iron Whip"},
				}},
			{Id=6, Name="The Thunder God",               HP=48000, Damage=220, Speed=112, AntiDodge=0, Defense=0, RecommendedDamage=530, RecommendedHP=2135, IsBoss=true,
				BossIntro="The self-proclaimed God of Sky Island wields the Lightning Fruit — he IS lightning. His Mantra (Observation Haki) means he sees your next move before you make it. His final attack, Raigo, calls down divine thunder.",
				-- Lightning Elemental: 50% damage reduction from non-Haki, non-Rubber, non-Lightning attacks
				LogiaResistance=0.50,
				FirstClear="2000000 Beli, 8000000 Bounty, 2x Fruit Reroll, Style Reroll",
				Repeat="800000 Beli, 3000000 Bounty",
				Drops="Accessory | Gold Mantra 8%",
				DropTable={{ItemName="Gold Mantra", Chance=0.08}},
				Pattern={
					{Type="Heavy",    DamageMult=2.0, Name="Divine Thunder"},
					{Type="Physical", DamageMult=1.2, Name="Volt Tackle", Effect={Type="PlayerStun",  Turns=1}},
					{Type="Physical", DamageMult=0.9, Name="Lightning Burn",        Effect={Type="PlayerBurn",  DamagePerTurn=160, Turns=3}},
					{Type="Heavy",    DamageMult=2.5, Name="Thunder Judgment"},
					{Type="Physical", DamageMult=1.5, Name="200M Volt Strike"},
					{Type="Heavy",    DamageMult=3.5, Name="Raigo"},
					{Type="Heavy",    DamageMult=2.0, Name="Divine Thunder"},
				},
				Phases={
					-- Phase 2 at 50% HP: The Thunder God's Mantra activates fully, stats spike
					-- Observation Haki previews "Raigo" one round before it fires — that IS the warning.
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa1 THE THUNDER GOD \xe2\x80\x94 MANTRA ACTIVATED: He sees your every move. Raigo is coming.",
						StatsBoost  = {DMGMult=1.25, AntiDodge=50, Speed=175},
						HPRestore   = 0,
						Pattern={
							{Type="Heavy",    DamageMult=2.2, Name="Divine Thunder"},
							{Type="Physical", DamageMult=1.2, Name="Volt Tackle",    Effect={Type="PlayerStun", Turns=1}},
							{Type="Heavy",    DamageMult=2.8, Name="Thunder Judgment"},
							{Type="Physical", DamageMult=1.5, Name="200M Volt Strike"},
							{Type="Heavy",    DamageMult=4.0, Name="RAIGO \xe2\x80\x94 FINAL VERSE"},
						},
					},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 9 — WATER 7 / ENIES LOBBY
	-- The Leopard Assassin introduces HP restoration on phase change and
	-- the Shockwave Fist: a move that bypasses 50% of player defense.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Shipwright City", Color = "Teal",
		ArcIntro = "Your crew fights to reclaim the Archaeologist from the World Government. CP9 are the finest assassins alive — masters of Cipher Arts whose every footstep could crack stone. The Leopard Assassin is their masterpiece. He chose to become a weapon, and he has three forms.",
		Stages = {
			{Id=1, Name="Door Agent",    HP=26000,  Damage=240, Speed=110, RecommendedDamage=726,  RecommendedHP=2865, IsBoss=false,
				-- Air Door: Door-Door Fruit creates pockets in space — 30% flat miss on player attacks
				PlayerMissChance=0.30,
				FirstClear="900000 Beli, 1800000 Bounty", Repeat="360000 Beli, 630000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Air Door Slam"},
					{Type="Physical", DamageMult=1.3, Name="Iron Stance"},
					{Type="Heavy",    DamageMult=2.2, Name="Door Stomp"},
					{Type="Physical", DamageMult=1.0, Name="Air Door Slam"},
				}},
			{Id=2, Name="Giraffe Agent",     HP=32000,  Damage=280, Speed=112, RecommendedDamage=726,  RecommendedHP=2865, IsBoss=false,
				FirstClear="1250000 Beli, 2500000 Bounty", Repeat="500000 Beli, 875000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Wind Blade"},
					{Type="Physical", DamageMult=1.3, Name="Giraffe Kick"},
					{Type="Heavy",    DamageMult=1.8, Name="Wind Blade Storm", Effect={Type="PlayerExposed", Value=0.20, Turns=3}},
					{Type="Heavy",    DamageMult=2.0, Name="Four-Sword Style"},
				}},
			{Id=3, Name="Wolf Agent",    HP=35000,  Damage=260, Speed=112, RegenPct=0.03, RecommendedDamage=726, RecommendedHP=2865, IsBoss=false,
				-- Flash Step: every 3rd attack applies Slow 1T (represented as 3rd move in pattern)
				FirstClear="1500000 Beli, 3000000 Bounty", Repeat="600000 Beli, 1050000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Iron Fist Style"},
					{Type="Physical", DamageMult=1.2, Name="Iron Fist Style"},
					{Type="Physical", DamageMult=1.0, Name="Flash Step",          Effect={Type="Slow", Turns=1}},
					{Type="Heavy",    DamageMult=1.5, Name="Iron Claw Wolf"},
				}},
			{Id=4, Name="Hair Agent", HP=40000,  Damage=300, Speed=114, RecommendedDamage=726, RecommendedHP=2865, IsBoss=false,
				FirstClear="2000000 Beli, 4000000 Bounty", Repeat="800000 Beli, 1400000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Iron Fist Style"},
					{Type="Physical", DamageMult=1.2, Name="Life Return Strike"},
					{Type="Physical", DamageMult=1.0, Name="Hair Rope"},
					{Type="Heavy",    DamageMult=1.8, Name="Iron Fist Wolf"},
				}},
			{Id=5, Name="Owl Agent",  HP=44000,  Damage=330, Speed=116, RecommendedDamage=726, RecommendedHP=2865, IsBoss=false,
				-- Ultra-high attack rate: 6-move cycle with average 1.37x multiplier
				FirstClear="2750000 Beli, 5500000 Bounty", Repeat="1100000 Beli, 1925000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Flash Punch"},
					{Type="Physical", DamageMult=1.0, Name="Flash Kick"},
					{Type="Physical", DamageMult=1.4, Name="Gatling"},
					{Type="Physical", DamageMult=1.2, Name="Flash Strike"},
					{Type="Heavy",    DamageMult=1.6, Name="Coup de Voing"},
					{Type="Physical", DamageMult=1.2, Name="Spin Kick"},
				}},
			{Id=6, Name="The Leopard Assassin", HP=68000, Damage=260, Speed=112, AntiDodge=0, Defense=40, RecommendedDamage=726, RecommendedHP=2865, IsBoss=true,
				BossIntro="An assassin who dedicated his entire existence to becoming the perfect killing machine. No warmth. No hesitation. The Leopard Assassin is their masterpiece — and he has three forms. Shockwave Palm bypasses your defense.",
				CrewUnlock="Shipwright",
				FirstClear="8000000 Beli, 30000000 Bounty, 3x Bloodline Reroll, 2x Fruit Reroll",
				Repeat="3000000 Beli, 10000000 Bounty",
				Drops="Accessory | Cipher Agent Badge 8%",
				DropTable={{ItemName="Cipher Agent Badge", Chance=0.08}},
				-- Phase 1 (100%–65%): Human form — fast precise strikes
				Pattern={
					{Type="Physical", DamageMult=1.3, Name="Wind Blade"},
					{Type="Physical", DamageMult=1.1, Name="Finger Bullet"},
					{Type="Buff",     DamageMult=0,   Name="Iron Guard", Effect={Type="DefenseUp", Value=15, Turns=3}},
					{Type="Physical", DamageMult=1.4, Name="Flash Burst"},
					{Type="Physical", DamageMult=1.2, Name="Sky Step Kick"},
					{Type="Physical", DamageMult=1.1, Name="Finger Bullet"},
				},
				Phases={
					-- Phase 2 at 65% HP: Hybrid Leopard form — gains Shockwave Fist + HP restore (Ferocity Shield)
					{
						HPThreshold = 0.65,
						LogMessage  = "\xe2\x9a\xa0 THE LEOPARD ASSASSIN \xe2\x80\x94 HYBRID FORM: Shockwave Palm unlocked! His Beast form awakens \xe2\x80\x94 he surges with power!",
						StatsBoost  = {DMGMult=1.25, Speed=162, AntiDodge=42},
						HPRestore   = 0.25,
						Pattern={
							{Type="Physical", DamageMult=1.3, Name="Wind Blade"},
							{Type="Heavy",    DamageMult=2.8, Name="Shockwave Palm", DefensePenetration=0.50},
							{Type="Physical", DamageMult=1.4, Name="Flash Burst"},
							{Type="Physical", DamageMult=1.1, Name="Finger Bullet"},
							{Type="Heavy",    DamageMult=2.8, Name="Shockwave Palm", DefensePenetration=0.50},
						},
					},
					-- Phase 3 at 30% HP: Full Leopard form — maximum danger, highest consistent DPS
					{
						HPThreshold = 0.30,
						LogMessage  = "\xe2\x9a\xa0 THE LEOPARD ASSASSIN \xe2\x80\x94 FULL LEOPARD: Absolute predator mode. Conqueror's Haki is your only lifeline.",
						StatsBoost  = {DMGMult=1.20},
						Pattern={
							{Type="Heavy",    DamageMult=1.8, Name="Predator Pounce"},
							{Type="Heavy",    DamageMult=2.8, Name="Shockwave Palm",      DefensePenetration=0.50},
							{Type="Heavy",    DamageMult=3.0, Name="Killing Claw"},
							{Type="Heavy",    DamageMult=2.8, Name="Shockwave Palm",      DefensePenetration=0.50},
						},
					},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 10 — THRILLER BARK
	-- The Shadow Warlord introduces Shadow Steal: -15% FinalDMG until
	-- 5K reclaim damage is dealt, then +10% bonus activates.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Ghost Ship", Color = "Purple",
		ArcIntro = "The largest ship in the world — a ghost island crewed by the undead. The Shadow Warlord steals shadows to animate corpses and power himself. He will steal yours at the start of every fight. Your damage is diminished until you reclaim what is yours.",
		Stages = {
			{Id=1, Name="Zombie Generals",       HP=42000,  Damage=310, Speed=110, RecommendedDamage=1001,  RecommendedHP=3726, IsBoss=false,
				FirstClear="2500000 Beli, 5000000 Bounty", Repeat="1000000 Beli, 1750000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Zombie Slash"},
					{Type="Physical", DamageMult=1.2, Name="Graveyard Rush"},
					{Type="Heavy",    DamageMult=2.0, Name="Undead Barrage"},
					{Type="Physical", DamageMult=1.0, Name="Zombie Slash"},
				}},
			{Id=2, Name="Zombie Soldiers Horde", HP=55000,  Damage=350, Speed=112, RecommendedDamage=1001, RecommendedHP=3726, IsBoss=false,
				FirstClear="4000000 Beli, 8000000 Bounty", Repeat="1600000 Beli, 2800000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Horde Slash"},
					{Type="Physical", DamageMult=1.3, Name="Mass Charge"},
					{Type="Physical", DamageMult=1.0, Name="Horde Slash"},
					{Type="Heavy",    DamageMult=2.2, Name="Undead Wave"},
				}},
			{Id=3, Name="Mad Doctor & Zombie Maid",  HP=60000, Damage=320, Speed=112, RecommendedDamage=1001, RecommendedHP=3726, IsBoss=false,
				-- The mad doctor's formula continuously regenerates the zombie maid: 5% per round
				RegenPct=0.05,
				FirstClear="6000000 Beli, 12000000 Bounty", Repeat="2400000 Beli, 4200000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Zombie Plates"},
					{Type="Physical", DamageMult=1.2, Name="Doctor's Formula", Effect={Type="PlayerDemoralized", Value=0.20, Turns=3}},
					{Type="Physical", DamageMult=1.0, Name="Zombie Plates"},
					{Type="Heavy",    DamageMult=2.0, Name="Surgical Strike"},
				}},
			{Id=4, Name="The Ghost Princess",                HP=50000, Damage=360, Speed=114, RecommendedDamage=1001, RecommendedHP=3726, IsBoss=false,
				FirstClear="10000000 Beli, 20000000 Bounty", Repeat="4000000 Beli, 7000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Mini Hollows"},
					{Type="Physical", DamageMult=0,   Name="Negative Hollow", Effect={Type="PlayerDemoralized", Value=0.20, Turns=3}},
					{Type="Physical", DamageMult=1.3, Name="Ghost Bomb"},
					{Type="Heavy",    DamageMult=2.0, Name="Super Hollow"},
				}},
			{Id=5, Name="Invisible Hunter",               HP=65000, Damage=400, Speed=116, RecommendedDamage=1001, RecommendedHP=3726, IsBoss=false,
				-- Invisibility: 30% flat miss chance on all player attacks
				PlayerMissChance=0.30,
				FirstClear="14000000 Beli, 28000000 Bounty", Repeat="5600000 Beli, 9800000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Invisible Strike"},
					{Type="Physical", DamageMult=1.3, Name="Surprise Attack", Effect={Type="PlayerBleed", DamagePerTurn=150, Turns=4}},
					{Type="Heavy",    DamageMult=2.2, Name="Gravity Cannon"},
					{Type="Physical", DamageMult=1.0, Name="Invisible Strike"},
				}},
			{Id=6, Name="The Shadow Warlord",           HP=95000, Damage=300, Speed=112, AntiDodge=0, Defense=25, RecommendedDamage=1001, RecommendedHP=3726, IsBoss=true,
				BossIntro="One of the Seven Warlords, wielder of the Shadow Fruit. Thousands of stolen shadows fuel his undead army. He will take yours at the start of this fight — your damage will suffer until you reclaim it.",
				CrewUnlock="Surgeon",
				FirstClear="20000000 Beli, 80000000 Bounty, 3x Fruit Reroll, 2x Bloodline Reroll",
				Repeat="8000000 Beli, 30000000 Bounty",
				Drops="Accessory | Ghost Ship Sickle 8%",
				DropTable={{ItemName="Ghost Ship Sickle", Chance=0.08}},
				-- Shadow Steal: at fight start, -15% FinalDMG until 5K cumulative reclaim damage dealt
				ShadowStealPenalty  = 0.15,
				ShadowReclaimTarget = 10000,
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Shadow Double"},
					{Type="Physical", DamageMult=1.5, Name="Shadow Soldiers Rush"},
					{Type="Buff",     DamageMult=0,   Name="Iron Guard", Effect={Type="DefenseUp", Value=15, Turns=3}},
					{Type="Physical", DamageMult=1.2, Name="Shadow Bat"},
					{Type="Physical", DamageMult=1.0, Name="Shadow Double"},
				},
				Phases={
					-- Phase 2 at 50%: SHADOW ASGARD — 1,000 shadows absorbed, massive stat boost
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE SHADOW WARLORD \xe2\x80\x94 SHADOW ASGARD: 1,000 shadows devoured! His body becomes limitless!",
						StatsBoost  = {DMGMult=1.25, Speed=148, AntiDodge=38},
						Pattern={
							{Type="Physical", DamageMult=1.0, Name="Shadow Double Giant"},
							{Type="Heavy",    DamageMult=2.5, Name="Shadow Double Giant Slam"},
							{Type="Heavy",    DamageMult=1.0, Name="Brick Bat",        Effect={Type="PlayerBleed", DamagePerTurn=200, Turns=4}},
							{Type="Heavy",    DamageMult=2.0, Name="Giant Zombie Control"},
						},
					},
					-- Phase 3 at 30%: Kage Kage Giant — his final devastating form
					{
						HPThreshold = 0.30,
						LogMessage  = "\xe2\x9a\xa0 THE SHADOW WARLORD \xe2\x80\x94 SHADOW GIANT: Absolute largest form. One hit ends this.",
						StatsBoost  = {DMGMult=1.20},
						Pattern={
							{Type="Heavy",    DamageMult=2.0, Name="Giant Zombie Control"},
							{Type="Heavy",    DamageMult=3.5, Name="Gigant Shadow Fist"},
							{Type="Heavy",    DamageMult=1.0, Name="Brick Bat",          Effect={Type="PlayerBleed", DamagePerTurn=300, Turns=4}},
							{Type="Heavy",    DamageMult=3.5, Name="Gigant Shadow Fist"},
						},
					},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 11 — GROVE ARCHIPELAGO (NO-WIN ARC)
	-- The player cannot defeat The Light Admiral — at full
	-- power. After 5 rounds, a Warlord intervenes.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Grove Archipelago", Color = "Orange",
		ArcIntro = "The last stop before the New World. Celestial Dragons treat humans as livestock. But none of that matters — the Light Admiral is here. The man who IS light itself. You cannot win this fight. Survive until rescue arrives.",
		Stages = {
			{Id=1, Name="Celestial Dragon Guards", HP=70000,  Damage=380, Speed=112, RecommendedDamage=1385,  RecommendedHP=4681, IsBoss=false,
				FirstClear="7500000 Beli, 15000000 Bounty", Repeat="3000000 Beli, 5250000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Marine Strike"},
					{Type="Physical", DamageMult=1.2, Name="Marine Rifle Barrage"},
					{Type="Heavy",    DamageMult=2.0, Name="Pacifista Beam"},
					{Type="Physical", DamageMult=1.0, Name="Marine Strike"},
				}},
			{Id=2, Name="Navy Sumo Guard",               HP=90000,  Damage=430, Speed=114, AntiDodge=20, Defense=0, RecommendedDamage=1385, RecommendedHP=4681, IsBoss=false,
				FirstClear="12500000 Beli, 25000000 Bounty", Repeat="5000000 Beli, 8750000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Sumo Slam"},
					{Type="Heavy",    DamageMult=2.0, Name="Giant Axe Slam"},
					{Type="Physical", DamageMult=1.3, Name="Sumo Slam"},
					{Type="Heavy",    DamageMult=2.5, Name="Pacifista Reinforcement"},
				}},
			-- The Light Admiral: no-win encounter. Player attacks deal 0 damage for 5 rounds, then a Warlord appears.
			{Id=3, Name="The Light Admiral",          HP=999999999, Damage=420, Speed=160, AntiDodge=60, Defense=60, RecommendedDamage=0, RecommendedHP=0, IsBoss=true,
				BossIntro="The Light Admiral. He IS light. Literally unkillable at your current power. Survive ten rounds and a Warlord will intervene.",
				NoWinRounds=10,
				FirstClear="0 Beli, 0 Bounty",
				Repeat="0 Beli, 0 Bounty",
				Pattern={
					{Type="Heavy",    DamageMult=2.5, Name="Light Barrage",      Effect={Type="PlayerBurn", DamagePerTurn=350, Turns=3}},
					{Type="Physical", DamageMult=1.5, Name="Laser Beam"},
					{Type="Buff",     DamageMult=0,   Name="Iron Guard", Effect={Type="DefenseUp", Value=15, Turns=3}},
					{Type="Heavy",    DamageMult=3.0, Name="Light Reflection",   Effect={Type="PlayerBurn", DamagePerTurn=350, Turns=3}},
					{Type="Physical", DamageMult=1.8, Name="Laser Barrage"},
					{Type="Heavy",    DamageMult=2.5, Name="Light Barrage",      Effect={Type="PlayerBurn", DamagePerTurn=350, Turns=3}},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════
	-- ARC 12 — IMPEL DOWN / MARINEFORD (GAUNTLET ARC)
	-- 10 sequential encounters representing the chaos of the
	-- Summit War. The Magma Admiral is the arc boss — no Logia resistance
	-- (Haki 17 bypasses). Most devastating DoT in the East Blue era.
	-- ══════════════════════════════════════════════════════════
	{
		Arc = "Great Prison / Navy HQ", Color = "Red",
		ArcIntro = "The Summit War at Navy HQ. The entire world's military might versus the mightiest pirate crew. Ten encounters stand between you and the Magma Admiral — each one representing a moment in the war's chaos. You cannot stop. You cannot rest.",
		Stages = {
			{Id=1,  Name="Great Prison Blugori",    HP=65000,  Damage=360, Speed=112, RecommendedDamage=1500, RecommendedHP=5200,  IsBoss=false,
				FirstClear="4000000 Beli, 8000000 Bounty", Repeat="1600000 Beli, 2800000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Blugori Slash"},
					{Type="Physical", DamageMult=1.2, Name="Blugori Strike"},
					{Type="Heavy",    DamageMult=2.0, Name="Prison Barrage"},
					{Type="Physical", DamageMult=1.0, Name="Blugori Slash"},
				}},
			{Id=2,  Name="The Poison Warden",       HP=75000, Damage=400, Speed=112, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				-- Full Poison stack: heavy DoT that makes this a race against time
				FirstClear="12500000 Beli, 25000000 Bounty", Repeat="5000000 Beli, 8750000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Hydra Strike"},
					{Type="Physical", DamageMult=0,   Name="Venom Road",    Effect={Type="PlayerPoison", DamagePerTurn=300, Turns=6}},
					{Type="Heavy",    DamageMult=2.0, Name="Venom Demon"},
					{Type="Physical", DamageMult=1.0, Name="Hydra Strike"},
				}},
			{Id=3,  Name="Dark Emperor's Crew",       HP=85000, Damage=430, Speed=114, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				FirstClear="15000000 Beli, 30000000 Bounty", Repeat="6000000 Beli, 10500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Crew Barrage"},
					{Type="Physical", DamageMult=1.2, Name="Shadow Blade"},
					{Type="Heavy",    DamageMult=2.2, Name="Dark Crew Strike"},
					{Type="Physical", DamageMult=1.3, Name="Dark Sniper Shot"},
				}},
			{Id=4,  Name="The Quake Emperor (Damaged)",  HP=75000, Damage=380, Speed=112, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				-- Story beat: The Quake Emperor tests the player's resolve — fights moderately, player survives easily
				FirstClear="10000000 Beli, 20000000 Bounty", Repeat="4000000 Beli, 7000000 Bounty",
				Pattern={
					{Type="Heavy",    DamageMult=2.0, Name="Seismic Wave"},
					{Type="Physical", DamageMult=1.0, Name="Naginata Strike"},
					{Type="Physical", DamageMult=1.2, Name="Tremor Fist"},
					{Type="Heavy",    DamageMult=1.8, Name="Seismic Wave"},
				}},
			{Id=5,  Name="The Golden Admiral", HP=100000, Damage=480, Speed=114, Defense=20, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				FirstClear="20000000 Beli, 40000000 Bounty", Repeat="8000000 Beli, 14000000 Bounty",
				Pattern={
					{Type="Heavy",    DamageMult=2.0, Name="Golden Buddha Shockwave"},
					{Type="Physical", DamageMult=1.3, Name="Giant Punch"},
					{Type="Heavy",    DamageMult=2.5, Name="Golden Buddha Slam"},
					{Type="Physical", DamageMult=1.0, Name="Marine Command"},
				}},
			{Id=6,  Name="The Ice Admiral",        HP=110000, Damage=520, Speed=116, Defense=20, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				FirstClear="17500000 Beli, 35000000 Bounty", Repeat="7000000 Beli, 12250000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Ice Age",        Effect={Type="PlayerBurn", DamagePerTurn=160, Turns=3}},
					{Type="Physical", DamageMult=1.0, Name="Pheasant Beak", Effect={Type="PlayerStun", Turns=1}},
					{Type="Heavy",    DamageMult=2.5, Name="Ice Time",       Effect={Type="PlayerBurn", DamagePerTurn=160, Turns=3}},
					{Type="Physical", DamageMult=1.5, Name="Ice Ball"},
				}},
			{Id=7,  Name="The Light Admiral",        HP=120000, Damage=560, Speed=118, Defense=20, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				FirstClear="20000000 Beli, 40000000 Bounty", Repeat="8000000 Beli, 14000000 Bounty",
				Pattern={
					{Type="Heavy",    DamageMult=2.2, Name="Light Barrage",    Effect={Type="PlayerBurn", DamagePerTurn=200, Turns=3}},
					{Type="Physical", DamageMult=1.5, Name="Laser Kick"},
					{Type="Heavy",    DamageMult=3.0, Name="Light Reflection", Effect={Type="PlayerBurn", DamagePerTurn=200, Turns=3}},
					{Type="Physical", DamageMult=1.8, Name="Speed of Light"},
				}},
			{Id=8,  Name="The String Warlord", HP=85000, Damage=450, Speed=114, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				-- Brief engagement — leaves before full confrontation (lore). Warm-up for Arc 15.
				FirstClear="12500000 Beli, 25000000 Bounty", Repeat="5000000 Beli, 8750000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="String Shot"},
					{Type="Physical", DamageMult=1.3, Name="Overheat"},
					{Type="Heavy",    DamageMult=2.2, Name="Athlete"},
					{Type="Physical", DamageMult=1.5, Name="String Blade"},
				}},
			{Id=9,  Name="The Phoenix Commander",     HP=110000, Damage=480, Speed=114, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=false,
				-- The Phoenix Commander's flames — passive 4% HP regen each round
				RegenPct=0.04,
				FirstClear="10000000 Beli, 20000000 Bounty", Repeat="4000000 Beli, 7000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Phoenix Kick"},
					{Type="Physical", DamageMult=1.3, Name="Blue Flame Talon", Effect={Type="PlayerBurn", DamagePerTurn=180, Turns=3}},
					{Type="Heavy",    DamageMult=2.5, Name="Phoenix Dive"},
					{Type="Physical", DamageMult=1.2, Name="Phoenix Kick"},
				}},
			{Id=10, Name="The Magma Admiral",  HP=160000, Damage=420, Speed=116, AntiDodge=0, Defense=35, RecommendedDamage=1500, RecommendedHP=5200, IsBoss=true,
				BossIntro="The Magma Admiral — Fleet Admiral of the Navy. His magma burns hotter than any fire. His absolute justice leaves no room for mercy. He is the most devastating force in the pre-New World era.",
				-- Magma Elemental: Haki 17 bypasses — no Logia resistance at this point
				LogiaResistance=0,
				FirstClear="80000000 Beli, 200000000 Bounty, Mythical Reroll",
				Repeat="30000000 Beli, 80000000 Bounty",
				Drops="Armor | Great War Veteran Cape 6%",
				DropTable={{ItemName="Great War Veteran Cape", Chance=0.06}},
				-- The Magma Admiral's 6-move pattern: Great Eruption (0x) telegraphs Magma Fist (3.0x), Absolute Justice telegraphed by Obs Haki preview
				Pattern={
					{Type="Heavy",    DamageMult=2.2, Name="Meteor Volcano",    Effect={Type="PlayerBurn", DamagePerTurn=280, Turns=4}},
					{Type="Physical", DamageMult=1.5, Name="Lava Hound",           Effect={Type="PlayerBurn", DamagePerTurn=280, Turns=2}},
					{Type="Buff",     DamageMult=0,   Name="Fortress Stance", Effect={Type="DefenseUp", Value=25, Turns=2}},
					{Type="Physical", DamageMult=1.3, Name="Hound Blaze"},
					{Type="Physical", DamageMult=0,   Name="Great Eruption"},
					{Type="Heavy",    DamageMult=3.0, Name="Magma Fist"},
					{Type="Heavy",    DamageMult=3.5, Name="Absolute Justice", NoDodge=true},
				},
				Phases={
					-- Phase 2 at 50%: The Magma Admiral enters full power — stats spike, burns intensify
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE MAGMA ADMIRAL \xe2\x80\x94 ABSOLUTE JUSTICE ACTIVATED: There is no mercy. No escape.",
						StatsBoost  = {DMGMult=1.30, AntiDodge=60, Speed=160},
						Pattern={
							{Type="Heavy",    DamageMult=2.5, Name="Meteor Volcano",    Effect={Type="PlayerBurn", DamagePerTurn=360, Turns=4}},
							{Type="Physical", DamageMult=1.5, Name="Lava Hound",           Effect={Type="PlayerBurn", DamagePerTurn=360, Turns=2}},
							{Type="Physical", DamageMult=0,   Name="Great Eruption"},
							{Type="Heavy",    DamageMult=3.5, Name="Magma Fist"},
							{Type="Heavy",    DamageMult=4.0, Name="Absolute Justice", NoDodge=true},
						},
					},
				}},
		},
	},

	-- ══════════════════════════════════════════════════════════════
	-- NEW WORLD ARCS (13-17)
	-- FIX: These were detached in the original PrototypeData.lua
	-- (placed inside the Crew table instead of StoryArcs).
	-- Now properly merged into the StoryArcs list.
	-- ══════════════════════════════════════════════════════════════

	-- ─────────────────────────────────────────────────────
	-- ARC 13 — FISHMAN ISLAND (New World Arc 1)
	-- First New World arc. Hody Jones uses Energy Steroids: each dose stacks +30% DMG,
	-- but every 4th turn triggers violent recoil (self-damage) — high risk/reward combat.
	-- ─────────────────────────────────────────────────────
	{
		Arc = "Undersea Kingdom", Color = "Cyan",
		ArcIntro = "Ten thousand meters beneath the ocean surface, an underwater kingdom seethes with rage. The Steroid Shark and his radical fishman crew have taken the throne by force \xe2\x80\x94 and every dose of Energy Steroids makes them more dangerous, and more self-destructive.",
		Stages = {
			{Id=1, Name="Fishman Guard",    HP=95000,  Damage=400,  Speed=155, AntiDodge=30, RecommendedDamage=5000,  RecommendedHP=5000,
				FirstClear="15000000 Beli, 30000000 Bounty", Repeat="6000000 Beli, 10500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Shark Bite"},
					{Type="Physical", DamageMult=1.3, Name="Current Strike"},
					{Type="Heavy",    DamageMult=1.8, Name="Seafist Strike"},
				}},
			{Id=2, Name="Fishman Elite",    HP=125000,  Damage=460,  Speed=158, AntiDodge=35, RecommendedDamage=6500,  RecommendedHP=6000,
				FirstClear="25000000 Beli, 50000000 Bounty", Repeat="10000000 Beli, 17500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Coral Blade"},
					{Type="Heavy",    DamageMult=2.0, Name="Ten Thousand Volt Tact"},
					{Type="Physical", DamageMult=1.5, Name="Seafist Judo"},
				}},
			{Id=3, Name="Squid Warrior",      HP=140000,  Damage=500,  Speed=155, AntiDodge=38, RecommendedDamage=7000,  RecommendedHP=6500,
				FirstClear="45000000 Beli, 90000000 Bounty", Repeat="18000000 Beli, 31500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Dry-Up"},
					{Type="Physical", DamageMult=1.3, Name="Squid Knife"},
					{Type="Heavy",    DamageMult=2.2, Name="Squid Ink Barrage"},
				}},
			{Id=4, Name="Blowfish Fighter",  HP=155000, Damage=580,  Speed=158, AntiDodge=42, RecommendedDamage=8000, RecommendedHP=7000,
				FirstClear="60000000 Beli, 120000000 Bounty", Repeat="24000000 Beli, 42000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Seafist Strike"},
					{Type="Physical", DamageMult=1.5, Name="Poison Spine"},
					{Type="Heavy",    DamageMult=2.5, Name="Blowfish Spin"},
				}},
			{Id=5, Name="The Steroid Shark",        HP=400000, Damage=320, Speed=165, AntiDodge=60, Defense=40, RecommendedDamage=12000, RecommendedHP=8000, IsBoss=true,
				BossIntro="Captain of the radical fishman crew. A Fishman who hates humans with irrational, burning rage. His Energy Steroids grant monstrous power \xe2\x80\x94 but every pill costs a piece of his life.",
				EnergySteriods={StackDMGBonus=0.30, RecoilPct=0.08, EveryNTurns=4},
				FirstClear="150000000 Beli, 300000000 Bounty, Fruit Reroll x2",
				Repeat="60000000 Beli, 105000000 Bounty",
				Drops="Accessory | Undersea Kingdom Pearl 8%",
				DropTable={{ItemName="Undersea Kingdom Pearl", Chance=0.08}},
				CrewUnlock="Knight of the Sea",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Water Shot"},
					{Type="Heavy",    DamageMult=2.0, Name="Shark Brick Fist"},
					{Type="Buff",     DamageMult=0,   Name="Fortress Stance", Effect={Type="DefenseUp", Value=25, Turns=2}},
					{Type="Physical", DamageMult=1.3, Name="Octopus Slash"},
					{Type="Physical", DamageMult=1.5, Name="Steroid Rush",   Effect={Type="PlayerExposed", Value=0.20, Turns=2}},
					{Type="Heavy",    DamageMult=2.8, Name="Sea Giant Slam", NoDodge=true},
				},
				Phases={
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE STEROID SHARK \xe2\x80\x94 STEROID OVERDOSE! His veins bulge and his power becomes monstrous!",
						StatsBoost  = {DMGMult=1.40, AntiDodge=68, Speed=170},
						Pattern={
							{Type="Physical", DamageMult=1.5, Name="Water Shot Barrage"},
							{Type="Heavy",    DamageMult=2.5, Name="Steroid-Enhanced Shark Brick Fist"},
							{Type="Physical", DamageMult=1.8, Name="Overdose Slash"},
							{Type="Heavy",    DamageMult=3.5, Name="Final Steroid Burst", NoDodge=true, Effect={Type="PlayerExposed", Value=0.25, Turns=2}},
						},
					},
				}},
		},
	},

	-- ─────────────────────────────────────────────────────
	-- ARC 14 — PUNK HAZARD
	-- Caesar Clown uses GasField: player loses 0.3% MaxHP/round to poison gas.
	-- Phase 2: gas concentration doubles to 0.6% MaxHP/round.
	-- ─────────────────────────────────────────────────────
	{
		Arc = "Hazard Island", Color = "Red",
		ArcIntro = "A government-sealed island split between fire and ice \xe2\x80\x94 a mad scientist playground. A mad gas scientist has been poisoning children and creating monstrous weapons in secret. His gas hangs in the air like a slow death.",
		Stages = {
			{Id=1, Name="Centaur Patrol",    HP=140000,  Damage=530,   Speed=158, AntiDodge=42, RecommendedDamage=7000,  RecommendedHP=7000,
				FirstClear="65000000 Beli, 130000000 Bounty", Repeat="26000000 Beli, 45500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Centaur Trample"},
					{Type="Physical", DamageMult=1.3, Name="Lance Charge"},
					{Type="Heavy",    DamageMult=2.0, Name="Stampede"},
				}},
			{Id=2, Name="Toxic Slime",   HP=190000,  Damage=580,  Speed=148, AntiDodge=25, RecommendedDamage=9000,  RecommendedHP=7500,
				GasField={DmgPctPerRound=0.003},
				FirstClear="100000000 Beli, 200000000 Bounty", Repeat="40000000 Beli, 70000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Candy Slime"},
					{Type="Physical", DamageMult=1.5, Name="Poison Spray",   Effect={Type="PlayerPoison", DamagePerTurn=350, Turns=3}},
					{Type="Heavy",    DamageMult=2.2, Name="Toxic Explosion"},
				}},
			{Id=3, Name="Haki Commander",             HP=250000,  Damage=650,  Speed=165, AntiDodge=52, RecommendedDamage=11000,  RecommendedHP=8500,
				FirstClear="150000000 Beli, 300000000 Bounty", Repeat="60000000 Beli, 105000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Bamboo Haki"},
					{Type="Physical", DamageMult=1.0, Name="Iron Body"},
					{Type="Heavy",    DamageMult=2.5, Name="Black Bamboo"},
					{Type="Physical", DamageMult=1.5, Name="Full Body Haki"},
				}},
			{Id=4, Name="Snow Harpy",   HP=210000,  Damage=600,  Speed=168, AntiDodge=48, RecommendedDamage=9500,  RecommendedHP=8000,
				LogiaResistance=0.20,
				GasField={DmgPctPerRound=0.003},
				FirstClear="175000000 Beli, 350000000 Bounty", Repeat="70000000 Beli, 122500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Snow Bird"},
					{Type="Physical", DamageMult=1.3, Name="Ice Talon"},
					{Type="Heavy",    DamageMult=2.0, Name="Blizzard"},
					{Type="Physical", DamageMult=1.5, Name="Eternal Winter", Effect={Type="PlayerSlow", Turns=2}},
				}},
			{Id=5, Name="The Gas Scientist",      HP=350000, Damage=380,  Speed=158, AntiDodge=65, Defense=25, RecommendedDamage=14000, RecommendedHP=9000, IsBoss=true,
				BossIntro="A genius and a fraud. The Gas Scientist built weapons of mass destruction on this island under government protection. His Gas Fruit fills every battlefield with invisible death.",
				LogiaResistance=0.20,
				GasField={DmgPctPerRound=0.003},
				FirstClear="350000000 Beli, 700000000 Bounty, Bloodline Reroll x3",
				Repeat="140000000 Beli, 245000000 Bounty",
				Drops="Armor | Hazard Island Suit 6%",
				DropTable={{ItemName="Hazard Island Suit", Chance=0.06}},
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Gas Ignition"},
					{Type="Heavy",    DamageMult=2.5, Name="Death Cloud",     Effect={Type="PlayerPoison", DamagePerTurn=500, Turns=4}},
					{Type="Buff",     DamageMult=0,   Name="Fortress Stance", Effect={Type="DefenseUp", Value=25, Turns=2}},
					{Type="Physical", DamageMult=1.3, Name="Gasp"},
					{Type="Physical", DamageMult=0,   Name="Gas Fill"},
					{Type="Heavy",    DamageMult=3.5, Name="KYP Missile",   NoDodge=true},
				},
				Phases={
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE GAS SCIENTIST \xe2\x80\x94 GAS CONCENTRATION CRITICAL! The entire arena becomes a gas chamber!",
						StatsBoost  = {DMGMult=1.35, AntiDodge=70, Speed=162},
						GasField    = {DmgPctPerRound=0.006},
						Pattern={
							{Type="Heavy",    DamageMult=3.0, Name="Deadly Death Cloud", Effect={Type="PlayerPoison", DamagePerTurn=750, Turns=5}},
							{Type="Physical", DamageMult=1.5, Name="Gas Vacuum"},
							{Type="Physical", DamageMult=0,   Name="Total Vaporization"},
							{Type="Heavy",    DamageMult=4.0, Name="KYP Overdrive",    NoDodge=true},
						},
					},
				}},
		},
	},

	-- ─────────────────────────────────────────────────────
	-- ARC 15 — STRING KINGDOM
	-- The String Warlord BirdCage: player takes 5% MaxHP every 5 turns (P1), every 3 turns (P2).
	-- ScalingAntiDodge: strings read every movement, AntiDodge +5/round cap 80.
	-- ─────────────────────────────────────────────────────
	{
		Arc = "String Kingdom", Color = "Pink",
		ArcIntro = "A kingdom built on lies. The String Warlord's threads hold everything together \xe2\x80\x94 and once the Wire Dome activates, there is no running. The strings close in. The clock ticks. You either win fast or die slowly.",
		Stages = {
			{Id=1, Name="Gladiator",         HP=250000,  Damage=850,  Speed=162, AntiDodge=48, RecommendedDamage=12000,  RecommendedHP=10000,
				FirstClear="100000000 Beli, 200000000 Bounty", Repeat="40000000 Beli, 70000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Colosseum Slash"},
					{Type="Physical", DamageMult=1.3, Name="Arena Shield Bash"},
					{Type="Heavy",    DamageMult=2.2, Name="Final Blow"},
				}},
			{Id=2, Name="Stone Titan",              HP=380000,  Damage=1000,  Speed=155, AntiDodge=55, RecommendedDamage=16000, RecommendedHP=12000,
				LogiaResistance=0.25,
				FirstClear="200000000 Beli, 400000000 Bounty", Repeat="80000000 Beli, 140000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Stone Spire"},
					{Type="Heavy",    DamageMult=2.5, Name="Giant Stone Arm"},
					{Type="Physical", DamageMult=1.5, Name="Rock Prison"},
					{Type="Heavy",    DamageMult=3.0, Name="Mountain Crush",  NoDodge=true},
				}},
			{Id=3, Name="Sticky Commander",            HP=330000,  Damage=920,  Speed=148, AntiDodge=52, RecommendedDamage=14000, RecommendedHP=11000,
				LogiaResistance=0.20,
				FirstClear="175000000 Beli, 350000000 Bounty", Repeat="70000000 Beli, 122500000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Mucus Trap"},
					{Type="Physical", DamageMult=1.3, Name="Sticky Bomb"},
					{Type="Heavy",    DamageMult=2.5, Name="Sticky Explosion"},
					{Type="Physical", DamageMult=1.5, Name="Mucus Clone",     Effect={Type="PlayerWeakened", Value=0.35, Turns=2}},
				}},
			{Id=4, Name="Flag Commander",          HP=460000, Damage=1050,  Speed=162, AntiDodge=58, RecommendedDamage=18000, RecommendedHP=13000,
				FirstClear="300000000 Beli, 600000000 Bounty", Repeat="120000000 Beli, 210000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.2, Name="Flag Wave"},
					{Type="Physical", DamageMult=1.5, Name="Serpent Blade"},
					{Type="Heavy",    DamageMult=2.8, Name="Flag Burial"},
					{Type="Physical", DamageMult=1.3, Name="Ripple Flag",     Effect={Type="PlayerExposed", Value=0.20, Turns=2}},
				}},
			{Id=5, Name="The String Warlord", HP=500000, Damage=750, Speed=170, AntiDodge=72, Defense=35, RecommendedDamage=25000, RecommendedHP=15000, IsBoss=true,
				BossIntro="The Heavenly Demon. The String Warlord rules with strings and smiles. Once his Wire Dome activates, the entire kingdom becomes a killing machine \xe2\x80\x94 every second you delay brings the walls closer.",
				BirdCage={DmgPct=0.05, EveryNTurns=5},
				ScalingAntiDodge={PerRound=5, Cap=80},
				FirstClear="800000000 Beli, 1600000000 Bounty, Fruit Reroll x3, Style Reroll x3",
				Repeat="320000000 Beli, 560000000 Bounty",
				Drops="Armor | String King Cloak 5%",
				DropTable={{ItemName="String King Cloak", Chance=0.05}},
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="String Bullet"},
					{Type="Heavy",    DamageMult=2.5, Name="God Thread"},
					{Type="Buff",     DamageMult=0,   Name="Armor Harden", Effect={Type="DefenseUp", Value=10, Turns=999}},
					{Type="Physical", DamageMult=1.5, Name="Overheat"},
					{Type="Physical", DamageMult=1.3, Name="Athlete",          Effect={Type="PlayerWeakened", Value=0.30, Turns=2}},
					{Type="Heavy",    DamageMult=3.5, Name="Five Color Thread",        NoDodge=true},
				},
				Phases={
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 BIRDCAGE ACCELERATES! The strings contract faster \xe2\x80\x94 no time left!",
						StatsBoost  = {DMGMult=1.25, AntiDodge=78, Speed=175},
						BirdCage    = {DmgPct=0.05, EveryNTurns=3},
						Pattern={
							{Type="Heavy",    DamageMult=3.0, Name="16 Holy Bullets"},
							{Type="Physical", DamageMult=2.0, Name="Parasite"},
							{Type="Heavy",    DamageMult=4.0, Name="Gods Descent",     NoDodge=true},
							{Type="Physical", DamageMult=1.8, Name="Eternal White",    Effect={Type="PlayerWeakened", Value=0.40, Turns=3}},
						},
					},
				}},
		},
	},

	-- ─────────────────────────────────────────────────────
	-- ARC 16 — WHOLE CAKE ISLAND
	-- Big Mom: EnergySteriods (soul power surges every 4 turns) + ScalingAntiDodge (+5/round cap 85).
	-- ─────────────────────────────────────────────────────
	{
		Arc = "Sweet Kingdom", Color = "Pink",
		ArcIntro = "The Soul Empress's crew hold this island in a sea of cake and fear. The Soul Empress can steal souls with a scream. When her hunger strikes, not even her own crew can stop her.",
		Stages = {
			{Id=1, Name="Sweet Commander",   HP=420000,  Damage=1150,  Speed=162, AntiDodge=58, RecommendedDamage=20000,   RecommendedHP=14000,
				FirstClear="300000000 Beli, 600000000 Bounty", Repeat="120000000 Beli, 210000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Sweet Slash"},
					{Type="Physical", DamageMult=1.3, Name="Candy Armor"},
					{Type="Heavy",    DamageMult=2.5, Name="Cream Shot"},
				}},
			{Id=2, Name="The Biscuit Commander", HP=600000,  Damage=1350, Speed=160, AntiDodge=62, RecommendedDamage=28000,   RecommendedHP=16000,
				FirstClear="600000000 Beli, 1200000000 Bounty", Repeat="240000000 Beli, 420000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Biscuit Warrior"},
					{Type="Heavy",    DamageMult=2.5, Name="Pretzel"},
					{Type="Physical", DamageMult=1.5, Name="Hard Biscuit Shield"},
					{Type="Heavy",    DamageMult=3.0, Name="Cracker Club",       NoDodge=true},
				}},
			{Id=3, Name="The Juice Commander",HP=520000,  Damage=1250, Speed=165, AntiDodge=60, RecommendedDamage=24000,   RecommendedHP=15000,
				FirstClear="500000000 Beli, 1000000000 Bounty", Repeat="200000000 Beli, 350000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Wring"},
					{Type="Physical", DamageMult=1.5, Name="Juice Blade",        Effect={Type="PlayerWeakened", Value=0.30, Turns=2}},
					{Type="Heavy",    DamageMult=2.8, Name="Smoothie Drain"},
				}},
			{Id=4, Name="The Mochi Commander",HP=750000,  Damage=1500, Speed=175, AntiDodge=75, RecommendedDamage=32000,  RecommendedHP=18000,
				FirstClear="1000000000 Beli, 2000000000 Bounty", Repeat="400000000 Beli, 700000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Observation Jab"},
					{Type="Heavy",    DamageMult=2.5, Name="Kaki"},
					{Type="Physical", DamageMult=1.8, Name="Mirror Mochi"},
					{Type="Heavy",    DamageMult=3.5, Name="Mochi Thrust",       NoDodge=true},
					{Type="Physical", DamageMult=1.3, Name="Slicing Mochi",     Effect={Type="PlayerExposed", Value=0.25, Turns=2}},
				}},
			{Id=5, Name="The Soul Empress", HP=700000, Damage=1050, Speed=168, AntiDodge=72, Defense=50, RecommendedDamage=40000, RecommendedHP=22000, IsBoss=true,
				BossIntro="The Soul Empress. One of the four Emperors of the Sea. She commands souls, homies, and the seas themselves. Her voice can stop hearts. When her hunger strikes, not even her crew can stand before her.",
				EnergySteriods={StackDMGBonus=0.25, RecoilPct=0.06, EveryNTurns=4},
				ScalingAntiDodge={PerRound=5, Cap=85},
				FirstClear="3000000000 Beli, 6000000000 Bounty, Weapon Reroll x3, Fruit Reroll x3",
				Repeat="1200000000 Beli, 2100000000 Bounty",
				Drops="Hat | Sweet Domain Crown 4%",
				DropTable={{ItemName="Sweet Domain Crown", Chance=0.04}},
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Soul Demand"},
					{Type="Heavy",    DamageMult=2.5, Name="Croquembouche"},
					{Type="Buff",     DamageMult=0,   Name="Armor Harden", Effect={Type="DefenseUp", Value=10, Turns=999}},
					{Type="Physical", DamageMult=1.5, Name="Heavenly Fire"},
					{Type="Physical", DamageMult=1.3, Name="Soul Steal",         Effect={Type="PlayerWeakened", Value=0.35, Turns=3}},
					{Type="Heavy",    DamageMult=4.0, Name="Ocean Shatter",              NoDodge=true},
				},
				Phases={
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE SOUL EMPRESS \xe2\x80\x94 HUNGER RAMPAGE! Her soul explodes with unstoppable rage!",
						StatsBoost  = {DMGMult=1.50, AntiDodge=80, Speed=172},
						Pattern={
							{Type="Heavy",    DamageMult=3.0, Name="Empress Rampage"},
							{Type="Physical", DamageMult=2.0, Name="Soul Scream",        Effect={Type="PlayerStun", Turns=1}},
							{Type="Heavy",    DamageMult=4.5, Name="Ocean Shatter Overdrive",    NoDodge=true},
							{Type="Physical", DamageMult=1.8, Name="Imperial Strike"},
						},
					},
				}},
		},
	},

	-- ─────────────────────────────────────────────────────
	-- ARC 17 — SAMURAI COUNTRY
	-- The Dragon Emperor: DyingBlaze (+10% ATK/turn at sub-20% HP) + ScalingAntiDodge (+5/round cap 90).
	-- Thunder Club: 40% chance to Weaken player for 1 turn (40% reduced player DMG).
	-- P2 Dragon form: same mechanics, elevated stats and pattern.
	-- ─────────────────────────────────────────────────────
	{
		Arc = "Samurai Country", Color = "Red",
		ArcIntro = "A country of samurai sealed from the world by the Dragon Emperor and a treacherous shogun. On the roof of Demon Island, the final battle of the New World begins. The Dragon Emperor \xe2\x80\x94 strongest creature alive. He cannot be killed. He can only be broken.",
		Stages = {
			{Id=1, Name="Beast Pirate",      HP=650000,  Damage=1700, Speed=162, AntiDodge=58, RecommendedDamage=30000,  RecommendedHP=20000,
				FirstClear="800000000 Beli, 1600000000 Bounty", Repeat="320000000 Beli, 560000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Beast Slash"},
					{Type="Physical", DamageMult=1.3, Name="Demon Island Rush"},
					{Type="Heavy",    DamageMult=2.2, Name="Beast Rampage"},
				}},
			{Id=2, Name="The Plague General",  HP=1000000, Damage=2000, Speed=158, AntiDodge=65, RecommendedDamage=42000, RecommendedHP=24000,
				EnergySteriods={StackDMGBonus=0.20, RecoilPct=0.05, EveryNTurns=4},
				FirstClear="1500000000 Beli, 3000000000 Bounty", Repeat="600000000 Beli, 1050000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Snake Neck Strike"},
					{Type="Physical", DamageMult=1.3, Name="Plague Arrow",       Effect={Type="PlayerPoison", DamagePerTurn=2500, Turns=3}},
					{Type="Heavy",    DamageMult=2.5, Name="Zap Shoot"},
					{Type="Physical", DamageMult=1.5, Name="Ice Oni",            Effect={Type="PlayerStun", Turns=1}},
				}},
			{Id=3, Name="The Drought General",  HP=850000, Damage=1850, Speed=162, AntiDodge=62, RecommendedDamage=36000, RecommendedHP=22000,
				FirstClear="1200000000 Beli, 2400000000 Bounty", Repeat="480000000 Beli, 840000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Mammoth Rampage"},
					{Type="Heavy",    DamageMult=2.5, Name="Mammoth Stomp"},
					{Type="Physical", DamageMult=1.5, Name="Trunk Swing"},
					{Type="Heavy",    DamageMult=3.0, Name="Drought Stomp",      NoDodge=true},
				}},
			{Id=4, Name="The Wildfire General", HP=1200000, Damage=2200, Speed=172, AntiDodge=68, RecommendedDamage=50000, RecommendedHP=26000,
				FirstClear="2500000000 Beli, 5000000000 Bounty", Repeat="1000000000 Beli, 1750000000 Bounty",
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Tempest"},
					{Type="Physical", DamageMult=1.5, Name="Anther",             Effect={Type="PlayerBurn", DamagePerTurn=3000, Turns=3}},
					{Type="Heavy",    DamageMult=2.8, Name="Imperial Barrier"},
					{Type="Heavy",    DamageMult=3.5, Name="Imperial Flames",    NoDodge=true, Effect={Type="PlayerBurn", DamagePerTurn=5000, Turns=4}},
				}},
			{Id=5, Name="The Dragon Emperor", HP=2000000, Damage=1200, Speed=180, AntiDodge=78, Defense=50, RecommendedDamage=60000, RecommendedHP=32000, IsBoss=true,
				BossIntro="The Dragon Emperor. Governor-General of the Beast Pirates. He has lived through a hundred battles and never been killed. If you cannot make him feel something \xe2\x80\x94 you cannot win. This is the pinnacle of the New World.",
				DyingBlaze={HPThresholdPct=0.20, ATKPerTurn=0.10},
				ScalingAntiDodge={PerRound=5, Cap=90},
				FirstClear="8000000000 Beli, 16000000000 Bounty, Weapon Reroll x5, Bloodline Reroll x5, Fruit Reroll x5",
				Repeat="3200000000 Beli, 5600000000 Bounty",
				Drops="Accessory | Dragon Emperor Scale 3%",
				DropTable={{ItemName="Dragon Emperor Scale", Chance=0.03}},
				Pattern={
					{Type="Physical", DamageMult=1.0, Name="Thunder Strike"},
					{Type="Heavy",    DamageMult=3.5, Name="Thunder Club",      WeakenedChance=0.40, WeakenedValue=0.40, WeakenedTurns=1},
					{Type="Buff",     DamageMult=0,   Name="Armor Harden", Effect={Type="DefenseUp", Value=10, Turns=999}},
					{Type="Physical", DamageMult=1.5, Name="Dragon Meteor Strike"},
					{Type="Physical", DamageMult=1.3, Name="Dragon Breath",        Effect={Type="PlayerBurn", DamagePerTurn=3000, Turns=3}},
					{Type="Heavy",    DamageMult=4.0, Name="Dragon Emperor Cannon",       NoDodge=true},
				},
				Phases={
					{
						HPThreshold = 0.50,
						LogMessage  = "\xe2\x9a\xa0 THE DRAGON EMPEROR \xe2\x80\x94 DRAGON FORM! The sky itself darkens as he transforms!",
						StatsBoost  = {DMGMult=1.30, AntiDodge=84, Speed=185},
						Pattern={
							{Type="Heavy",    DamageMult=4.0, Name="Thunder Club Dragon", WeakenedChance=0.55, WeakenedValue=0.45, WeakenedTurns=1},
							{Type="Physical", DamageMult=2.0, Name="Dragon Breath",        Effect={Type="PlayerBurn", DamagePerTurn=3000, Turns=4}},
							{Type="Heavy",    DamageMult=5.0, Name="World Destroyer",       NoDodge=true},
							{Type="Physical", DamageMult=1.5, Name="Dragon Fruit Crush"},
						},
					},
				}},
		},
	},
}

return StoryArcs
