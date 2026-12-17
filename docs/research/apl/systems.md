# Anime Pixel Legends (Roblox): the systems around the fight (brief 059, lane B, text sources)

Written 2026-12-15 (machine date, `date`: Tue Dec 15 05:33 UTC 2026). Research only; nothing built. Videos and frames are brief 058's lane and were not opened here.

## How this was done (repeat it the same way)
- About 20 web searches (game name + generic words: wiki, codes, guide, raid, tower, botted, reddit, duel, leaderboard, offline rewards, update log, Misfits) and about 25 pages read through a summarising fetch tool.
- Roblox's own public, no-login web APIs, read with `curl` on 2026-12-15 about 05:35 UTC (THE STRONGEST SOURCE in this file, marked **[API]**):
  - `apis.roblox.com/universes/v1/places/127888232241302/universe` -> universe 10774764208
  - `games.roblox.com/v1/games?universeIds=10774764208` (description, playing, visits, favourites, created, updated, max players, genre)
  - `games.roblox.com/v1/games/votes?universeIds=10774764208` (likes/dislikes)
  - `apis.roblox.com/game-passes/v1/universes/10774764208/game-passes?passView=Full&pageSize=100` (all 8 passes with price and the developer's own text)
  - `apis.roblox.com/developer-products/v2/universes/10774764208/developerproducts?limit=100` (all 38 products with price and text)
  - `groups.roblox.com/v1/groups/52278791` (the group), `users.roblox.com/v1/users/10751598093` (group owner)
  - the same `games` and `votes` calls for five other big games, for comparison (section 7).
- X posts read with dates through `api.fxtwitter.com/<user>/status/<id>`; YouTube titles through YouTube's oEmbed.
- NOT done: playing the game, the developer's Discord (where the full update log lives; guides say it is the only place), YouTube comments, any login. Reddit's search returned nothing usable (blocked / no threads found); no Reddit thread about this game was found. No fandom wiki or Trello was found; the closest thing to a wiki is game.guide's database pages.
- Source quality: guide sites copy each other and many look machine-written (beatcopgame, rosenberryrooms, ofzenandcomputing, roonby). Numbers that appear on only one site are marked **[1 source]**. Where sites conflict, both values are given. "(mine)" marks my own arithmetic or reading.

### Source key (date = page date as shown)
- [API] Roblox public APIs, read 2026-12-15 05:35 UTC.
- [ATH-U] allthings.how, "Units and Upgrades Guide", upd. 2026-12-04: https://allthings.how/anime-pixel-legends-units-and-upgrades-guide-roblox/
- [ATH-M] allthings.how, "How Infinite Mode and Story Mode Work", upd. 2026-12-04: https://allthings.how/anime-pixel-legends-guide-how-infinite-mode-and-story-mode-work/
- [PG] Pocket Gamer beginner guide, 2026-12-10: https://www.pocketgamer.com/roblox/anime-pixel-legends-beginners-guide/
- [AXB] AxeeTech beginner guide, upd. 2026-12-11 (data as of 12-08): https://axeetech.com/anime-pixel-legends-beginner-guide/
- [AXR] AxeeTech review, upd. 2026-12-11: https://axeetech.com/anime-pixel-legends-review/
- [AXU] AxeeTech update timeline, upd. 2026-12-11: https://axeetech.com/anime-pixel-legends-updates/
- [BB] Beebom tier list, upd. 2026-12-08: https://beebom.com/anime-pixel-legends-tier-list/
- [U4] U4GM blog "Update 3.2", 2026-12-10 (a site that sells game items/accounts): https://www.u4gm.com/anime-pixel-legends/blog-anime-pixel-legends-update-3.2-best-epic-healers-awakening-changes-and-soul-king-meta
- [GG-F] game.guide fighters database, no date: https://www.game.guide/anime-pixel-legends/fighters
- [GG-S] game.guide stat calculator, no date: https://www.game.guide/anime-pixel-legends/stat-calculator
- [GG-B] game.guide bosses, no date: https://www.game.guide/anime-pixel-legends/bosses
- [GS-AH] grindnstrat auction house / guild guide, 2026-12-08: https://grindnstrat.com/anime-pixel-legends-auction-house-guide/
- [GS-ST] grindnstrat story guide, 2026-12-08: https://grindnstrat.com/anime-pixel-legends-story-guide/
- [GGG] games.gg "how to get gems", 2026-12-08, upd. 12-12: https://games.gg/roblox/guides/how-to-get-gems-in-anime-pixel-legends/
- [TH] tryhardguides codes, upd. 2026-12-07: https://tryhardguides.com/anime-pixel-legends-codes/
- [OZ-C] ofzenandcomputing crests, 2026-12-11: https://www.ofzenandcomputing.com/all-anime-pixel-legends-crests/
- [KK] kakao.gg bot article, 2026-12-10: https://www.kakao.gg/en/games/roblox/anime-pixel-legends-hit-696686-concurrent-players-what-sparked-the-roblox-bot
- [RW] rowatcher, read 2026-12-15: https://rowatcher.com/games/10774764208/anime-pixel-legends
- [RT] rotrends, read 2026-12-15: https://www.rotrends.com/game/10774764208/Anime-Pixel-Legends
- [SB] secretblox, updated 2026-12-15 05:00 UTC: https://secretblox.com/games/anime-pixel-legends
- [BX] bloxodes, read 2026-12-15: https://bloxodes.com/stats/games/anime-pixel-legends-10774764208
- [X-*] X posts (dates from fxtwitter): KreekCraft https://x.com/KreekCraft/status/2130316733789422064 ; IDK Stats https://x.com/IDKStats/status/2130022665243226412 , /2130312849369215463 , /2130561688051331241 , /2130977506035745128 , /2131306857176383990 ; RoUtility https://x.com/RoUtilityNews/status/2131181199137644830
- [DF] Roblox DevForum "Actioning Against Bot Accounts On Roblox" (Roblox staff, 2026-08-19, update 2026-11-23): https://devforum.roblox.com/t/actioning-against-bot-accounts-on-roblox/4820656
- [OWN] our earlier file `docs/research/2026-12-13-anime-pixel-legends.md` (owner's screenshot of 2026-12-13).
- **[SHOT-nn] the owner's own 10 screenshots of 2026-12-15, `docs/research/apl/owner-shots/` (read `READ.md` there). GROUND TRUTH: where a text source disagrees, the screenshot wins and the conflict is noted.** I looked at 02, 06, 07 and 08 myself; the rest is from READ.md.

## What the owner's screenshots settle or overturn (read this first)
- Summon odds (all fighters): 3* 79.98%, 4* 15%, 5* 5%, 6* 0.02%; "EVERY FIGHTER IN A RARITY IS EQUALLY LIKELY" [SHOT-07]. Matches [ATH-U][AXB].
- PAID x10 (800 premium gems) odds: ??? 0.001%, ??? Secret 0.1%, Mythic 1%, Legendary 20%, Epic 35%, Rare 43.899% [SHOT-07]. So the guide claim "Secret 0.002% / Divine 0.0001%" [GG-F] is for normal pulls only, and the developer's "100x luck" product text [API] is really 50x for Mythic (1% vs 0.02%) (mine).
- Pity: "GUARANTEED MYTHIC 10 / 5,000" and "ONE PITY FOR EVERY BANNER - SAVE IT FOR THE MYTHIC YOU WANT! ANY MYTHIC RESETS IT" [SHOT-06]. So pity is 5,000 PULLS (the "5,000 Gems" reading in [ATH-M] is wrong), shared, and reset by any Mythic.
- Banner shape NOW: one STANDARD tab with a FEATURED MYTHIC that changes every 20 minutes ("never the same one twice in a row", "NEXT UP" preview, "NEW PICK IN 4:18"), plus an ALL FIGHTERS list; a FREE x10 button; "LUCK: NORMAL" selector; AUTO SUMMON (repeats last summon); the skip-animation pass is advertised on the summon screen [SHOT-06]. The limited banners in the guides (Golden Age, Clover Rivals) are no longer visible here (mine: Clover Rivals ended about 12-12 [GG-F]).
- Featured card shows the hero's awakened form ("AWAKENS INTO: ALL-CREATION DEVIL") and its team-up partner ("BROTHERS OF THE FLAME") [SHOT-06].
- Duplicates: +1 grade (+8% HP/ATK) up to +5, THEN extra dupes become 20 / 30 / 40 gems; awakening adds a star [SHOT-07]. Matches [GG-S].
- Awakening: level 60, cost shown 10,000 gems for a 5* (Legendary) hero, preview "HP & ATK x1.2, LEVEL CAP 80" [SHOT-08]. Matches [GG-S][GG-F].
- Team: slots BACK L, BACK R, FRONT R, FRONT L; 4 saved team presets plus a separate PVP team; filters by class/type; "OWNED 9/90" [SHOT-08]. Each hero: class (e.g. Healer), HP, ATK, PWR, one PASSIVE and one SPECIAL [SHOT-08].
- Idle income: "IDLE: 576 gems/hour from your best infinite wave (10), up to 48h" ; welcome-back screen after 31h 10m paid 17,952 gems, 1,496 ore, 84 crest tokens, 1 pet egg [SHOT-01]. This replaces the guide claim that offline income scales with the best STORY stage [GGG]: it is the best INFINITE wave.
- AUTO vs MANUAL: "AUTO: ultimates and items fire on their own. MANUAL: tap a fighter's card for its ultimate and the items above it" [SHOT-10]; cards show "TAP: ULT!" [SHOT-09]. No other fight input (owner).
- Speed: a 2x button sits on the fight screen of a level-3 account [SHOT-02]; whether it works without the pass is not shown. The pass text says the pass "unlocks 2x and 3x" [API]; Pocket Gamer says 2x is free [PG]. Still unresolved.
- On a loss inside a wave: two heroes at 0 HP in a boss wave and the run goes on [SHOT-10]; heroes heal mid-fight (owner). The full-wipe rule (back to wave 1) is from guides only.
- Boss wave: "BOSS WAVE!", boss about 5x a normal enemy's HP (5,037 vs about 900) [SHOT-05]; "BOSS IN 3" countdown and "BEST 11" on the wave plate [SHOT-02].
- World boss: "WORLD BOSS DEFEATED - NEXT IN 25:24" at the owner's clock 06:35 [SHOT-02/06 taskbar]. (mine: if his clock is UTC+1, the next spawn is 06:00 UTC, which fits game.guide's 00/06/12/18 UTC schedule [GG-B]; and the boss was killed, not escaped, in that window.)
- Social on the fight screen: the Roblox player list (names) is open on the right, PLAYERS 17, FRIENDS +0% [SHOT-02].

---

## 1. Combat rules

**What the fight is.** Four heroes on your side fight waves of enemies on their own; the player handles everything around the fight [ATH-U][ATH-M]. Roblox files it as "RPG > Turn-based RPG" [API], but every guide describes a TIMER-based fight, not strict turns: each hero basic-attacks on its own attack-speed clock (example: Crimson Lioness hits 89% ATK every 1.33 s [GG-S]; Soul King attack speed 0.76, healers 0.70 [U4]), builds energy, and fires its special when the energy bar is full [ATH-U]. Only Beebom's glossary says "Stun: enemy loses its turn" [BB]. (mine: the fight is real-time with attack timers, like an ATB/idle auto-battler; "turn-based" is the genre tag only.)

**Auto and manual.** Official description: "Auto or manual battles: fire your ultimates yourself" [API]. Guides disagree on the controls [AXB]. Stage screen has an Auto toggle and a Leave Stage button; Gear and Heroes can be opened mid-stage [ATH-M]. AUTO fires ultimates and item abilities on its own; MANUAL only lets you tap a card to fire that hero's ultimate and items; nothing else is controllable [SHOT-09][SHOT-10]. How auto picks targets or timing: NOT FOUND anywhere.

**Speed.** 1x and Pause shown [ATH-U]. Game pass "2x SPEED" (149 R$) "Unlocks 2x and 3x battle speed ... everywhere except raids (they keep their own speed)" [API]. (Pocket Gamer says 2x is free and 3x costs 149 [PG]; the developer's own pass text contradicts that, so [API] wins.)

**Team and positions.** 4 slots in two rows: Back Left, Back Right, Front Right, Front Left [ATH-U]. Tanks/fighters front, ranged/healers back [AXB]. New summons wait in reserve; swapping a hero mid-run restarts the current wave but keeps the wave number ("TEAM UPDATED! RESTARTING THE WAVE.") [ATH-M].

**Roles.** DPS / Support / Tank in tier lists [BB]; the database uses Ranged, Tank, Fighter, Healer, Support [GG-F]. A role scales base stats, e.g. DPS = 0.85x HP and 1.2x ATK for its rarity [search snippet of game.guide, 1 source].

**Stats.** ATK, Max HP, Defense, Attack Speed, Crit, Dodge, Lifesteal, Healing, Energy Gain, Special Damage [BB]; crest list also has Speed and Special [OZ-C]. Hero cards show HP, ATK, Speed and a crit or dodge % [GG-S]. Base crit is 5% for 1.5x damage [GG-S, 1 source]. Example: Soul King (Divine) 1,628 HP, 310 ATK, 0.76 attack speed, 30% crit (base form) [U4].
Stat stacking [GG-S, 1 source]: all % bonuses (gear, crest, pet passive, hero passive, team-up, grade, bond) are ADDED and applied once. Awakening x1.2 HP and ATK. Each duplicate ("grade") +8% HP/ATK up to +5 (=40%). Bond 0-10, +10% at 10. Crest 10-30% ATK. Team-up 30-70%.

**Elements.** Fire, Water, Nature, Light, Dark [GG-F]. Fire > Nature > Water > Fire; Light and Dark counter each other [ATH-M][AXB]. Size of the bonus: NOT FOUND.

**Skills.** Each hero: a basic attack, a special (AOE or single-target tag, a banner names it when it fires) [ATH-M], and passives [BB]. Gear of Epic+ rarity carries its own passive, and some gear has an active "item ability" that first fires 25 s into a fight, then every 25 s [AXB, 1 source]. Pets fire team abilities on fixed timers of about 10-16.5 s (e.g. Ten-Tails: 300% team ATK to all enemies) [BB]. Team-ups: a bonus when two named heroes share a team (e.g. "PROMISE OF THE WIZARD KING" for the two Clover Rivals banner heroes) [ATH-M].

**Status effects** [BB, mostly 1 source]: Burn, Bleed (DoT); Stun; Slow; Weaken; Flatten (takes more damage); Armor Break (does not stack [AXB]); Seal (blocks energy and specials); Blind; Haste; Might (+damage); Guard (-damage taken); Shield/Barrier; Dodge and counter; Lifesteal and regen; Time Stop (Soul King); execute of non-bosses at low HP (Bald Hero; reportedly fails on bosses [AXB]); revive once per wave (several heroes and gear); energy drain.
Many heroes have "first attack each wave hits harder" or "ATK grows each hit" [BB].

**Stage and wave structure.**
- Story stages: 3 waves each, last stage of a chapter is a boss [GS-ST]; stage 1-3 ends in an "Elite Wave" [ATH-M]. 3 stars for a clean clear (bonus items and gems), 2 for a messy one [ATH-M]; the exact star rule NOT FOUND.
- Infinite: endless waves, a boss every 5th wave (5, 10, 15, 20, 25, 30 named: Shadow Blood Blossom Demon, Shadow Goddess of Light / Shadow Bankai Captain (sources disagree on wave 10), Shadow Lightning Avenger, Shadow Archmage of Ruin with minions, Shadow Flame Pirate, Shadow Mega Rocket Punk) [ATH-U][ATH-M]. All named bosses are "Shadow" versions of playable heroes (mine, from the names).
- Wipe rule: whole team dead -> back to Wave 1, keeping levels, gear and heroes; screen text "BACK TO WAVE 1 - AWAKEN, SUMMON OR EQUIP GEAR TO GET STRONGER" [ATH-M][ATH-U].

**Bosses.** A purple break bar before big attacks [ATH-U]. Raid bosses enrage +15% damage every 10 s, charge a nuke at 18 s then every 26 s, raise a 10 s shield at 20% HP [GG-B, 1 source]. Boss Rush beasts: +30% damage at 50% HP, +15% every 10 s after 75 s [GG-B][AXB]. Secret boss "Golden Sky Emperor": gauge broken by damage, stun or freeze; a team-wide hit [AXB].

**Difficulty walls (as reported).** Wave 20 boss wipes a starter team with +1 gear [ATH-M]. Squad near level 24 clears wave 10; high 20s needs about level 29 [ATH-U]. Recommended power climbs: secret boss 7,489; raid Normal 20,000 [GG-B] or 60,000 [AXB] (conflict); Boss Rush 41,500-59,500 [AXB]; raid Nightmare 69,000, Abyss 135,000 [GG-B]; Elemental Rush about 350,000 [GG-B]. Story Hard about level 85-105, Nightmare 100-114 [GS-ST].

## 2. Units

- **Count:** "90+ heroes" [API description]; 89 in game.guide's database [GG-F].
- **Rarities (names and stars):** Rare (3*), Epic (4*), Legendary (5*), Mythic (6*), Secret (8*), Divine (9*) [ATH-U][beatcopgame snippet]. "Limited" is a banner label, not a rarity [GG-F]. Database count: Divine 1 (Soul King), Secret 4, Mythic 15, Legendary 25, Epic 26, rest Rare [GG-F].
- **Starting heroes:** Flame Pirate, Tide Witch, Pink Brawler, Jungle Boy [ATH-M][AXB]; a free first pull [PG].
- **Summon cost:** 100 gems x1, 1,000 x10, 5,000 x50; a PAID x10 costs 800 paid gems [ATH-M]. Paid gems give "100x luck" on PAID x10 summons (developer's product text) [API]; the in-game odds show Mythic 1% (50x the normal 0.02%), Secret 0.1%, ??? 0.001% [SHOT-07].
- **Rates (standard pool):** Rare 79.98%, Epic 15%, Legendary 5%, Mythic 0.02% [ATH-U][AXB]. Other figures: per-fighter Legendary 0.2%, Epic 0.58% [GG-F] (mine: these look like per-hero rates, not per-rarity). Secret 0.002% shared (1 in 150,000 per Secret hero), Divine 0.0001% [GG-F]. A 0.1% "Secret" figure circulating on guide sites is a RAID drop rate, not a summon rate [summon-rate search results].
- **Pity:** 5,000 pulls, one counter for every banner, reset by any Mythic [SHOT-06] (confirms [ATH-U]; overturns "5,000 Gems" in [ATH-M]). Pity does not cover Secrets [GG-F]; Mythic and Secret counters separate and survive banner end [search snippet, 1 source]. Crest rolls: Secret crest guaranteed at 10,000 rolls (added Update 1) [OZ-C, 1 source].
- **Banners (now, per [SHOT-06]):** one Standard tab whose Featured Mythic changes every 20 minutes. **Earlier, per guides:** Standard + one Limited at the same price. Limited so far: Golden Age (ended 2026-11-27), Clover Rivals (to about 2026-12-12) [GG-F]. Some limited heroes are no longer obtainable [GG-F]. 11 Mythics rotate in the standard pool [GG-F].
- **Other ways to get heroes:** 10 Mythic Tokens craft any Mythic [ATH-U]; guild boss drops Absolute Despair (Secret) at 0.001% [GG-F]; raid medals for Mythic awakenings [GG-B]. Heroes CANNOT be traded [GS-AH].
- **Levels:** XP from wave clears goes to the 4 equipped heroes only [ATH-M]. XP Scrolls Small 300 / Medium 1,500 / Large 6,000 [ATH-U]. Cap 60, raised to 80 by awakening [GG-S].
- **Awakening:** at level 60; cost 5,000 gems (Epic) / 10,000 (Legendary) [GG-F][U4]; Mythics need Awakening Medals (raids, or crafted from ore) [ATH-M][GG-F]. Awakening turns the hero into a new named form (Hero Hunter -> Cosmic Fear Monster; Sky Dragon Slayer -> Dragon Force Slayer; Surgeon Pirate -> Room Surgeon) and upgrades passive and active skills [ATH-U][U4][PG]. Some Secrets are "born awakened" [GG-S].
- **Duplicates:** "grade" +1 to +5, +8% HP/ATK each [GG-S, 1 source]; guides conflict on whether awakening needs duplicates [AXB].
- **Bond:** per hero, levels 0-10; rewards gems, crest tokens, pet eggs, titles, borders [PG]; +10% stats at 10 [GG-S].
- **Gear:** 2 slots per hero (accessory, armor) [ATH-U]. Rarities Common/Epic/Legendary/Mythic/Secret/Divine pieces [ATH-U][GG-B]. Stat tier D-S (S needs a 90%+ roll) [ATH-U]. Enhance +1 to +5 with gems [ATH-M][GG-F]. Blacksmith: Reforge (reroll stats for Ore, with AUTO), Craft from chapter fragments (Common 15 / Epic 50 / Legendary 150), Mythic craft [ATH-U][ATH-M]. Gear sets per chapter and per raid; set bonuses exist [GG-B]. Auto-sell grid; bag 250 slots (500 with pass) [API].
- **Crests (the "trait reroll"):** one per hero; each roll costs 1 Crest Token and REPLACES the current crest. 14 crests: Common 88.9%, Epic 10%, Legendary 1%, Mythic 0.1%, Secret 0.001% [OZ-C]. Pass "INSTANT CREST ROLL": roll hundreds at once, best kept [API].
- **Food (Kitchen):** food buffs ATK, Energy etc., stacks x5, lasts 5 hours, survives between dungeons [PG, 1 source]; ingredients (noodles, soy glaze) drop from bosses [ATH-M].
- **Pets:** eggs (Rare/story/beast), capsules (paid tokens), hatch odds shown before hatching, incubation timers (paid skip 28 R$), shinies, skins, 100 pet slots (200 with pass) [ATH-U][API]. Pets have rarities Rare to Divine, stats and a timed team ability [BB]. Pets CAN be traded [GS-AH].

## 3. Game modes (Play menu: INFINITE, RAIDS, BOSS RUSH, ELEMENTAL RUSH, CONTINUE STORY [ATH-M])

| Mode | Shape | Gives | Source |
|---|---|---|---|
| Story | 2 worlds, 13 chapters x 5 stages = 65 stages, 3 waves each; anime-parody chapters (Wisteria Shrine, Leaf Village, Marine Fortress ...). Normal / Hard (2x) / Nightmare (3x) / Abyss (4x) | gems on 3-star, gear, chapter fragments, Ore; 3 stars on every stage of a map = that map's pet egg (once); offline income scales with highest story stage | [GS-ST][ATH-M][GGG] |
| Infinite | endless waves, boss every 5th, wipe = wave 1 | team XP, player XP, gems, Ore, crest tokens, scrolls, eggs, ingredients; 0.1% Elemental Key per wave | [ATH-M][AXB][GG-B] |
| Secret boss (Golden Sky Emperor) | 0.5% chance at the start of a wave; choose FIGHT! or IGNORE | 500 gems + 30% treasure; own gear set incl. a Divine piece | [ATH-U][GG-B] (spawn rate 1 source) |
| Raids (Gun Devil, Siege Golem, Twin Devils) | solo or co-op up to 4; Normal / Nightmare / Abyss (boss lv 60 / 93 / 107) | 200 / 600 / 1,500 gems, guaranteed medals (Mythic awakening), Epic-to-Secret gear | [GG-B][AXB] |
| Boss Rush ("Tailed Beast Rush") | 10 beasts in a row (lv 72-92), wipe ends run, once every 60 min | 200-1,000 gems each; full clear about 7,650 gems + Beast Egg (sum conflict, 5,150) | [GG-B][AXB] |
| Elemental Rush | 5 bosses lv 121; needs an Elemental Key; team may contain only the counter element; healing halved; 3 wins/day | Mythic/Secret set pieces | [GG-B] (1 source) |
| World Boss (Abyssal Devil) | ONE boss shared by every server, 35B HP, 60 min at 00/06/12/18 UTC; damage leaderboard | loot bags by damage tier (500K -> 1 bag ... 250M -> 5 bags), top 10 extra bags; escape = keep 50% | [GG-B] (schedule/HP 1 source; [AXB] says "not published"); the owner's "NEXT IN 25:24" at 06:35 his time fits the 6-hour schedule [SHOT-02] |
| Guild Boss (Spiral Nemesis) | 3 tiers, 3 tries/day of 60 s (paid reset 100 R$) | gems, ore, crest/guild tokens, eggs, gear; 0.001% Absolute Despair | [GS-AH][API] |
| Live duels (PvP) | "Challenge other players to live duels"; a separate saved PVP team exists | NOT FOUND (rules, rewards, ranking unknown; "live" per the description, no text source explains it) | [API] description; [SHOT-08]; [U4] says added in Update 3 |
| Offline / AFK | gems/hour set by best INFINITE wave (576/h at wave 10), cap 48 h; also ore, crest tokens, pet egg | 31 h away = 17,952 gems, 1,496 ore, 84 crest, 1 egg | [SHOT-01] (overturns [GGG]'s "story stage") |
| Events | Roblox event card counting down to the next update, "Notify Me" [OWN]; limited banners | | |
Tower mode: none found in any source.

## 4. The loop

- **First 10 minutes (from guides; brief 058 has the video):** the first screen is a fight already running [OWN]; four starter heroes; a free pull [PG]; login day 1 = 500 gems, Index "own 5" = 500 gems, join the FAIRSGAMES group = +900 paid gems (in-game prompt) [ATH-M]; first story chapter (5 short stages) and Infinite waves 1-20; summon button bottom right [ATH-M]. Guide checklist: redeem codes, join group, bulk summon, set front/back rows, 3-star chapter 1, push Infinite, fill gear slots, hatch a pet [AXB].
- **First hour:** hit the wave-20 wall, learn swap / gear / reforge / crests, awaken nothing yet (level 60) [ATH-M]. Codes unlock by level: 15, 30, 40, 50, 55 [TH] - the big ones (100k-450k gems each) need level 40-55, i.e. after hours of play (mine).
- **A week in:** awaken at 60 (Epic 5k / Legendary 10k gems), raids for medals and gear, Boss Rush hourly, Elemental Rush 3/day, guild boss 3/day, world boss 4 windows/day, Auction House at level 50, bond to 10, chase Mythic/Secret via pity, tokens and crests [GG-B][GS-AH][PG].
- **Reasons to return:** daily quests (Clear 15 Waves, Defeat 50 Enemies, Use 10 Specials, Defeat 2 Bosses, Summon 5 Times; each a Gem Bag, all = bag + 800 gems) [ATH-U]; login calendar (day 1 = 500, day 3 = 2,000; missing a day resets the streak) [GGG]; offline rewards [API]; food lasting 5 h [PG]; egg incubation timers [API]; hourly Boss Rush, 4 world-boss windows, daily tries; weekly guild quests; limited banners with end dates [GG-F]; codes released at player-count milestones (20KCCU, 40KCCU, 50KCCU, 60KCCU, 100KCCU, 150KCCU, 200KCCU, 310KCCU) and after bugs/maintenance (Sorryreset!, MAINT, SORRY4BUGS) [TH]; update countdown with "Notify Me" [OWN]; VIP daily 500 gems [API].
- **Update cadence:** created 2026-11-05 [API]. Codes RELEASE, UPDATE2, UPDATE3!, QOLUPDATE (12-01), Sorryreset! (12-03), MAINT (12-05) [AXU][TH]. "UPDATE 3 IS LIVE" [API]; fan label "3.2" [BB][U4]. Last Roblox "updated" stamp 2026-12-13 05:50 UTC [API]; bloxodes logs place updates on 12-12 (three) and 12-13 [BX]. Pass/product creation dates show new monetisation every few days: 11-08, 11-09, 11-10, 11-11, 11-17 (gifts), 11-18, 11-27, 11-29 [API]. (mine: about one numbered update every 10-14 days plus hotfixes several times a week.) Full update log: only on Discord, not read.

## 5. The social layer

- **On screen:** "PLAYERS 16" (server count), "FRIENDS +0%" boost, World Boss clock, GUILD button [OWN]. Friend boost: +5% per friend, max +20% [GGG, 1 source]. Server size 24 [API].
- **Chat:** VIP gets "a gold VIP tag next to your name in chat and in raids" [API] - so chat and raid lobbies show names.
- **Co-op:** raids up to 4 players; one paid revive brings everyone back in co-op [API][GG-B].
- **Leaderboards:** world-boss damage board (top 10 rewarded) [GG-B]; any other leaderboard NOT FOUND.
- **Guilds:** create for 3,000 gems; 51 members at start, grows to guild level 10; treasury donations (1k/10k/100k gems); guild chest costs 1,000,000 gems from the treasury; weekly quests (e.g. 7,500 enemies, 600 summons, 900 waves) 300 gems each; guild shop for guild tokens (Elemental Key, Mythic Token 150 tokens ...); guild boss [GS-AH][PG].
- **Trading:** direct trades of pets, gear, eggs, unused items; heroes not tradeable [GS-AH]. Direct trading has its own account-level requirement [U4].
- **Auction House:** level 50; 2 listings (4 with VIP); 1/2/3 h; +10% minimum raise, late bids extend; 2% fee; listing fee 500 / 2,500 (Mythic) / 5,000 (Limited) / 10,000 (Secret) gems [GS-AH]. Rare Abyss drops list at 100k-190k gems [GGG].
- **Flex:** star ratings on cards [OWN]; titles and borders from Bond [PG]; skins (paid) [API]; VIP tag [API]; shinies [API].
- **Gifting:** every pass and bundle can be bought as a gift for another player via a GIFT button in the shop [API].
- **Outside the game:** Discord (codes, update log, bug reports) [API description][TH]; Roblox group FairsGames, 565,318 members [API].

## 6. Money (all prices from the Roblox API, 2026-12-15) [API]

**Game passes (8):** 2x DROPS 399 (double every equipment drop chance: story, raids, secret boss); SKIP SUMMON ANIMATION 99 (a Mythic still plays its cutscene); 2x SPEED 149 (2x and 3x speed, not in raids); VIP 199 (+25% gems, 500 gems a day, gold tag in chat and raids; Pocket Gamer's "1,000 a day" is wrong per the pass text); INSTANT CREST ROLL 99; BIGGER BAG 149 (+250 gear slots); MORE PET STORAGE 149 (+100 pet slots); HATCH ALL (NOT for sale now). Sum of the 7 on sale: 1,243 R$.

**Developer products (38):**
- Paid gems: 300 for 79; 900 for 199; 2,000 for 399; 5,500 for 999 (text: "paid gems for RANIME" - a leftover name, mine). Paid gems are for PAID x10 summons at "100x luck".
- Bundles: Starter 99 (500 paid + 5,000 gems + 60 ore + 5 crest tokens, once per account); Hero 499 (2,800 paid + 20,000 gems + 250 ore + 15 crest); Legend 1,499 (9,000 paid + 60,000 + 800 ore + 40 crest); Tempest 1,599 (18,000 paid + 120,000 gems + 30,000 ore + 500 crest + White Cloak skin + 5 capsule tokens); Abyssal Frost 1,999 (18,000 paid + 150,000 gems + 30,000 ore + 500 crest + 5 Frost skins + 5 capsule tokens).
- Skins: White Cloak 599 (Tempest Slime); Frost skins 399 each (Absolute Despair, Devil's Footprints, Anti-Magic Swordsman, Sorcerer King, Crimson Lioness).
- Pet capsule tokens: 1 for 49, 10 for 399. Skip Incubation 28.
- Revive 49 (whole team, full HP and energy, Boss Rush or raid, up to 3 per run; one revive saves everyone in co-op). Guild Boss Reset 100.
- Gift versions of every pass, bundle and skin at the same price (17 products).
- **Free:** the whole game, all modes; gems from play and idle (up to 48 h) [SHOT-01], a FREE x10 summon button [SHOT-06], codes (one source sums 1.4-1.6 million gems from current codes [GGG][AXB]), login, group join (+900 paid gems), quests, guild, Auction House sales to other players. Whether 2x speed is free: unresolved (see top). Guides all say no pass is needed to progress [PG][AXB][AXR].
- Paid x10 odds vs normal (Mythic 1% vs 0.02%, Secret 0.1% vs 0.002%) [SHOT-07]: the paid currency buys 50x better odds, not only more pulls (mine).
- Earning rank #6 on Roblox's Top Earning chart, 2026-12-03 to 12-15 [RT].

## 7. The numbers

**Now [API, 2026-12-15 05:35 UTC]:** 838,143 playing; 145,944,662 visits; 109,110 favourites; 137,509 likes / 9,688 dislikes (93.4%); max 24 per server; created 2026-11-05 05:55 UTC; updated 2026-12-13 05:50 UTC; genre RPG > Turn-based RPG; group FairsGames (565,318 members). Group owner account "misfitsbsthree" (display "ben", verified badge, account created 2026-03-30) [API].

**Concurrent players over time (dated):**
| Date (UTC) | Playing | Source |
|---|---|---|
| 2026-12-03 | 12,629 (889,473 visits) | code tracker quoting the API, via [AXR] |
| 12-06 to 12-07 (24 h avg) | about 52,000 | ObbyScout via [KK] |
| 12-07 19:32 | "reportedly 200K" | [X-IDKStats] |
| 12-08 | 400,436 -> 437,006 -> 458,738 (14.7-15.8M visits) | [AXR] three API checks |
| 12-08 14:45 | "over 500,000", 3rd largest game | [X-IDKStats] |
| 12-08 to 12-09 (24 h avg) | about 426,000 | [KK] |
| 12-09 07:14 | "over 600,000", fighting for #1 | [X-IDKStats] |
| 12-10 02:22 | 696,686 (41,102,891 visits) | [KK] from the API |
| 12-11 00:16 | 1,100,000 | [X-RoUtility] |
| 12-11 08:35 | "nearly 1.4 million" | [X-IDKStats] |
| all-time peak | 1,533,711 (date not given; Dec 2026) | [SB]; rowatcher/rotrends say 1.5M |
| 12-12 updates | 24 h averages 1.2-1.3M before -> about 655K in the 48 h after (-47 to -50%) | [BX] |
| 12-13 | 723,383 (120.9M visits) | [OWN] |
| 12-15 05:35 | 838,143; 24 h peak 916.7K; 7-day average 763,830; 14-day average 398.7K | [API][BX][RT] |
Charts: #1 Top Playing Now 12-05 to 12-15; #1 Up-and-Coming 12-07 to 12-10; #1 Trending in RPG; 4.83% of all Roblox players [RT].

**The botting accusation.**
- AGAINST the count: IDK Stats (12-07: "unusually high player count raises questions"; 12-08: "botted to over 500,000"; 12-10: "Misfits Gaming appears to have acquired [it], the Roblox game botted to nearly 1 million"; 12-11: "botted to nearly 1.4 million. When will this end?") [X-IDKStats]. KreekCraft, 2026-12-08 15:01 UTC: "There's like 30,000 real players. This might be the most botted Roblox game of all time." (910 likes) [X-KreekCraft]; also a KreekCraft short titled "they cheated.. 💔" and a ChloeGames video "Roblox Has a 1.5 MILLION Player Botting Problem..." (titles only; video content is brief 058's). Evidence cited: a jump from about 12.6K (12-03) to 200K (12-07) and 1.5M (about 12-11), and screenshots of servers full of default avatars [KK]. Nobody published a method for the "30,000" figure.
- FOR the count / not proven: RoUtility: accusation "has not been confirmed" [X-RoUtility]. kakao.gg: default avatars can be new real accounts, auto-battle and offline rewards explain idle players, screenshots are a few servers, no public bot-detection data; "the share of automated accounts ... remain[s] unverified" [KK]. No Roblox statement naming the game found; Roblox's platform-wide bot enforcement (8/2026, update 11/23) says counts may drop as bots are removed, names no games [DF].
- Ratios compared with big games (mine, all from [API] on 2026-12-15): favourites per visit APL 0.075% vs Grow a Garden 0.032%, Steal a Brainrot 0.040%, Sol's RNG 0.046%, Fisch 0.072%; votes per visit APL 0.101% vs 0.024-0.068%. So the lifetime engagement ratios are NOT abnormal; they do not show bots. Rotrends' 7-day favourites per 1,000 visits is 0.62, down 74% and 49th percentile [RT].
- Other facts that bear on it (neutral, mine): a halving of the average right after the 12-12 updates [BX] fits a bot purge, a server/update problem, or a fall-off equally; no source explains it. The group owner's username begins "misfits" [API], which matches the acquisition claim but proves nothing more. Codes named after player-count milestones (up to 310KCCU) [TH] mean the developer celebrated each jump publicly.
- VERDICT: OPEN. Real players: at least tens of thousands (even the harshest critic). The 0.8-1.5M figure is unverified.

## 8. What players praise and complain about

Very few first-hand player quotes exist in text. No Reddit or forum thread was found; the only collected opinions are AxeeTech's summary of YouTube comments [AXR], which gives paraphrases, not links to the comments.
- Praise: one player "pulled two Secret heroes from code Gems alone"; it "runs well in the background" and pays offline rewards, so it works as an idle game; the Auction House lets you buy from players instead of summoning; guides call it free and generous with codes [AXR][AXB]. Like ratio 93.4% [API] (97.4% on 12-08 [AXR]) - the ratio fell as the count grew.
- Complaints: the summon-animation skip is paid (named "main complaint" by several); harsh summon luck ("spent 10 million Gems without getting a Secret"); guides push alt accounts to move items; drop rates, crest effects and unlock levels are not shown in-game; the Discord link is hidden on accounts set under 16 [AXR]. Codes reset/bug compensation (Sorryreset!, SORRY4BUGS, JUSTICEFORCRYUX!) [TH] shows at least one progress reset and bugs (mine). On X, the main complaint is the botting itself [X-*].

## 9. Plain lists (facts only)

**What this game does that ours does not yet** (ours as described in the brief: a one-screen pirate idle game with fishing, fruit rerolls, upgrades, daily page, about 250 drawn items):
- A fight running on the first screen; team of 4 in front/back positions; elements with a counter cycle; status effects as a large shared vocabulary.
- A hero gacha: 90 collectible heroes, 6 rarities with star counts, standard + limited banners with end dates, pity, paid "100x luck" summons.
- Hero levels, awakening into a new named form, duplicates as grade, bond levels.
- Gear with 2 slots, stat tiers D-S, reforge, crafting from fragments, gear sets; per-hero crest reroll with published odds.
- Pets with eggs, incubation timers, shinies, skins.
- Many modes: 65-stage story in 4 difficulties, infinite waves, secret boss, 3 raids x 3 difficulties, hourly boss rush, elemental rush, a world boss shared by all servers on a fixed schedule, guild boss, live duels, offline rewards.
- Multiplayer: co-op raids, guilds with treasury/chest/shop/quests, direct trading, an Auction House, gift purchases, friend boost, server player count on screen, chat tag.
- Money: 7 passes, 38 products incl. bundles, skins, revives, capsule tokens, gifts.
- Codes tied to player-count milestones; update countdown with "Notify Me"; numbered updates every 1-2 weeks.

**What ours has that this game does not** (from the sources read; "not found" means no source mentions it):
- A fishing page: not found.
- A pirate theme and an original setting; APL heroes are unnamed parodies of existing anime characters (Rubber Pirate, Soul King, Bald Hero ...) [BB].
- Fruit rerolls as the reroll theme (APL's reroll is crests and gear).
- About 250 pieces drawn in one pixel style by us; APL's art described as flat pixel art with small sprites [OWN].
- An upgrades page as a separate incremental layer: not found as such (APL upgrades are per hero/gear).
- A one-screen layout: APL also has a main fight screen with menus over it [OWN]; no difference proven.
