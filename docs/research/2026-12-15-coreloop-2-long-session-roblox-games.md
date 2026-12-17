# Core loops of long-session Roblox games: idle, simulator, RNG, collection, fishing, garden, steal (2026-12-15, core-loop research, reader seat 2)

**Labels.** [S] = SEEN IN SEVERAL SOURCES. [1] = ONE SOURCE. [G] = MY GUESS. Anything about how Roblox itself behaves is UNTESTED unless marked [DOCS] (official Roblox docs or an official Roblox DevForum announcement).
**Owner fact (entry 74):** players can stay AFK for hours in these games. That is treated as true here. Third-party guides still repeat a "20-minute idle kick"; that is their claim, UNTESTED, and it is not used as a design limit.
**Not repeated from `2026-12-14-retention.md`:** the GameAnalytics D1/D7/D30 numbers, the update-cadence numbers, the Hearthstone daily-quest findings, Gold & Goblins, and the streak and loot-box warnings. This file covers the loops themselves.

## How this was done, and how to repeat it
- About 40 web searches and 20 pages read through a summariser (2026-12-14 UTC, by machine date). No game was played. No DevForum thread was read in full beyond the two linked below. No video was watched.
- Search pattern: "<game> gameplay loop / AFK / Robux / server luck / events / decline". Then wiki and Wikipedia pages, interviews (GamesBeat), tracker write-ups (RoWatcher), and official Roblox docs (discovery, Creator Rewards).
- Source quality: most per-game facts come from guide sites (allthings.how, Sportskeeda, Beebom, ProGameGuides). They are current but often disagree on numbers. Tracker sites (RoWatcher) give CCU numbers that conflict between listings, and their essays read like machine-written summaries, so their numbers are marked [1] at best. Wikipedia pages for Grow a Garden and Steal a Brainrot were the strongest single sources for records.
- To repeat: run the same searches with the game name. Check numbers on the official Roblox game page and the game's own Discord, because guide prices and timers change each update.

## The nine games (chosen across loop types)
| # | Game | Loop type | Scale (best figure found) |
|---|---|---|---|
| 1 | Grow a Garden | garden, offline growth | peak about 21.3 to 22.3M CCU, June to Aug 2025 [S] |
| 2 | Steal a Brainrot | buy/steal/defend tycoon | peak 24 to 25.4M CCU, Sept to Oct 2025 [S] |
| 3 | Sol's RNG | pure RNG aura rolling | peaks quoted from 40k to 193k; sources conflict [1 each] |
| 4 | Pet Simulator 99 | pet collection clicker | about 40k to 80k CCU through 2024-25 [1]; 46k cited [1] |
| 5 | Fisch | active fishing, collection | peak over 500k late 2024, then about 150k [1] |
| 6 | Fish It | fishing with built-in auto fish | peak 2.7M; over 1M average Dec 2025 [1] |
| 7 | Anime Vanguards | gacha tower defence, auto play | over 215k CCU after Sept 2024 launch; top-earning game in 10 days [S] |
| 8 | Bee Swarm Simulator | hive/pollen simulator, since 2018 | about 64k CCU; Beesmas 147k to 170k [1] |
| 9 | Adopt Me | pet raising, trading, roleplay | peak 1.6 to 1.92M (Wikipedia is inconsistent) [1] |

---

## Per-game sheets

### 1. Grow a Garden (garden; offline growth)
- **Second:** walk the plot, plant, tap to harvest, sell. [S]
- **Minute:** the seed and gear shops restock every 5 minutes, so a rare seed may appear in any 5-minute window. [S] Stock trackers and Discord "stock notifier" bots exist because players watch these restocks. [S]
- **10 minutes:** weather events of a few minutes each, rolled at random and **server-wide**, give crops a chance at mutations that multiply sell value (e.g. Wet ×2). Mutations can stack in the first game. [S] Players cannot trigger weather themselves; admins can. [S]
- **Hour:** the egg shop restocks every 30 minutes. Pets come from eggs (paid random rewards). [S] Planting long-growth, high-value crops. [G]
- **Day:** crops keep growing while the player is offline, so a return shows a bigger garden. The studio lead called this "a novel concept for Roblox" (GamesBeat interview). [S]
- **Week:** weekly updates and events with exclusive items that "must be claimed while online" (Wikipedia). Updates landed on Saturdays and brought big CCU spikes. [S]
- **Most repeated action:** harvest and sell. [S]
- **What makes the next repeat different:** which seeds are in stock, which weather is active, which mutation a crop rolled. [S]
- **While waiting:** watch the shop timer, wait for weather, look at other plots, trade. [S for weather and shops, G for looking at plots]
- **Why stay in the server while AFK:** weather mutates the crops while they sit there. Whether mutations reach offline players is **not confirmed** by any source (searched). [1 on mutation-timing uncertainty] My reading: being present during rare weather is the AFK reason. [G]
- **Pull back tomorrow:** offline growth; weekly events; restock FOMO. [S]
- **Social:** plots side by side on one server; trading; real-money item trading outside Roblox (against Roblox terms) shows how valued rare items are. [S] Robux can be used to steal other players' crops (Wikipedia). [1]
- **Never-ending sink:** more exotic seeds, eggs, pets, garden space. Space ran out: players deleted gardens to make room. [1]
- **Robux:** skip waits, instant restock (egg shop restock for 90 Robux [1]), perks, stealing crops, egg bundles, season passes. Monetisation was called excessive by press and players. [S]
- **Decline:** CCU fell to 7.6M within an hour after the Summer Update peak (PocketGamer.biz via Wikipedia). [1] One tracker essay puts later CCU at about 43,000 after "exploit-driven trading issues" (99.8% down). [1] Opinion pieces cite pets overshadowing gardening, clutter and lag, menus too complex for new players, and Robux focus. [1] Bots: TD Cowen alleged bot inflation and then retracted the manipulation claim. [S]

### 2. Steal a Brainrot (buy, steal, defend)
- **Second:** run to the conveyor, buy a character that pays cash per second at your base; run to an enemy base, grab one, carry it home while slowed; hit a thief once to send a stolen character back. [S]
- **Minute:** "Collect" the cash piled up at your base slots; lock the base (a timed shield, 30 to 60 s by source; longer after rebirths). [S] Board countdowns above the belt: "Guaranteed Legendary in 02:47", "Guaranteed Mythic in 02:42". [1]
- **10 minutes:** rarer, pricier characters arrive on the belt; buy tools (slap, speed coil, traps). [S]
- **Hour:** rebirth resets for better stats and unlocks tool rows. [S] Index: collect 75% of Normal characters for "+0.5x Base Multi"; the index tracks 585 characters. [1]
- **Week:** developer-run "admin abuse" events at announced times (often Tuesday and Saturday by guide reports) give traits that multiply earnings "up to 7x" and event-only lucky blocks. [S] A mock "admin war" with Grow a Garden set both games' CCU records on 23 Aug 2025. [S]
- **Most repeated action:** collect cash / buy from belt; stealing is the spice. [S]
- **What makes the next repeat different:** which character rolls onto the belt; whether your base is raided; event traits. [S]
- **While waiting:** guard, steal, chat. [S]
- **AFK:** characters pay per second at the base [S]; offline earnings for this game are **not confirmed** (searched; similarly named games advertise it). Risk to an AFK base is theft, which is a reason to come back and check. [G]
- **Pull back tomorrow:** the scheduled admin events; the rebirth ladder; revenge. [S for events, G for revenge]
- **Social:** the whole game is other players: theft, defence, display. [S] A paid Admin Panel gamepass lets a buyer ragdoll, fly or control other players (prices quoted 1,999 to 7,499 Robux). [S]
- **Never-ending sink:** rarer characters, rebirths, index completion. [S]
- **Robux:** lucky blocks (about 175 / 599 / 2,399 Robux for Mythic / God / Secret; disabled in some regions under loot-box rules) [S], tools, Admin Panel. Polygon: "the best items are only available for cash." [1]

### 3. Sol's RNG (pure RNG rolling)
- **Second:** press Roll (short cooldown); an aura of some rarity appears. [S] Biomes are **checked once per second, server-wide**; e.g. Windy 1 in 500 per second, 2 min; Hell 1 in 6,666, 666 s; Null 1 in 10,100. [S]
- **Minute:** a biome starts; its own auras become far likelier ("lowers the rarity of the auras tied to it", e.g. Abyssal Hunter 1 in 400M to 1 in 100M in Rainy). Day/Night also shift odds. [S]
- **10 minutes:** craft gear at the workshop from auras (Luck Glove +25%, Exo Gauntlet +100%); brew potions; a parkour course near spawn gives about +30% luck for one minute. [1]
- **Hour:** quest board holds 5 quests, 3 active, a new one each hour. [1] Merchants appear; storage fills. [S]
- **Day / era:** big "Era/Eon" updates add auras and biomes; boss raids with exclusive auras and a season pass. [S]
- **Most repeated action:** roll. [S]
- **What makes the next repeat different:** pure chance against an extreme ladder; rarest auras 1 in a billion and above get their own cutscene and music. [S]
- **While waiting:** auto roll runs; players chat, craft, or do other things. [S]
- **Why stay in the server AFK:** biome-exclusive odds only while the biome is live; rare biomes such as Dreamspace drop Heavenly Potions to people present at the start ("if you were in the server for the spawn"). [1] Auto Roll is free **if you join the studio's Roblox group**, and it rejoins every 20 minutes (guide claims, UNTESTED). [S]
- **Pull back tomorrow:** the collection; new era; quest board. [S]
- **Social:** rolls above about 1 in 100M send a message to the whole server; top tiers get cutscenes. [S on announcements, 1 on the exact threshold] Strange Controller / Biome Randomizer (crafted) change the biome **for the whole server**, with a server cooldown (10 or 20 min by source). [S] Rare pulls become TikTok/Discord clips. [1]
- **Never-ending sink:** rarer auras, potions consumed, crafting chains (Heavenly Potion II cost about 350,000 auras' worth of materials, criticised as punishing newcomers). [1]
- **Robux:** Quick Roll gamepass 100 Robux with a free 20-minute trial; premium pass; bundles. [S] Luck itself is mostly crafted, not sold. [1]
- **Clones:** most RNG games "spike and fade within months" [1]; Slime RNG lost popularity within a month: luck-only, no progression. [1]

### 4. Pet Simulator 99 (pet collection clicker)
- **Second:** pets break coins and chests in an area; tap to direct them. [S]
- **Minute:** hatch eggs (random pets, tiers Normal / Golden / Rainbow / Huge / Titanic / Gargantuan). Founder named the egg-opening the top UX priority. [1]
- **10 minutes:** unlock next area; ranks unlock more pet slots and enchant slots, which multiply everything. [S]
- **Hour:** rebirth (reset for permanent multipliers); AFK in the last area overnight with a Magnet enchant. [S]
- **Day / update:** updates roughly every two weeks, each with time-limited pets. [S] **Hype Egg:** log in within about 10 minutes of an update and stay 45 minutes, receive one egg per rank (Rank 42 gets 42). [S] This pulls the crowd online at one moment and keeps them 45 minutes. [G]
- **Most repeated action:** hatch. [S]
- **What makes the next repeat different:** a Huge drops at very low odds ("some players hatch millions of eggs before getting one"). [S]
- **While waiting:** auto-farm and auto-hatch run (Auto Hatch unlocks at Rebirth 2 with Clans and Huge hatching). [S] Trading Plaza with a 60-second auction board. [1]
- **AFK:** Auto Farm gamepass (pets keep breaking while you are elsewhere) [S]; overnight farming is standard advice. [S]
- **Pull back tomorrow:** update-time eggs, events, clan battles (seasonal, leaderboard, exclusive pets). [S]
- **Social:** trading plaza (Pro plaza needs 5 Huges and 1 Titanic); value lists (Cosmic Values, 125k+ Discord members); clans. [S] No source found for a Robux server-wide luck boost in this game (searched).
- **Never-ending sink:** endless eggs, enchant rerolls, Titanics; inflation: one update reportedly cut some pets' value 40% overnight. [1]
- **Robux:** Lucky 275, Ultra Lucky 800, Huge Hunter 3,250 (+6250% huge chance), Magic Eggs, Auto Farm; exclusive eggs about 400 each; rising-price "Forever Pack". Sells better odds on the core random outcome. [S] Fans petitioned against weekly updates (see retention file).

### 5. Fisch (active fishing, collection)
- **Second:** cast, wait, play a reel minigame (skill). [S]
- **Minute:** sell, appraise; mutations add 0.5× to 12× value. [S]
- **10 minutes:** weather, season and time of day change what bites; server events raise rare and mutation chances. [S]
- **Hour:** buy rods, travel to islands, fill each island's bestiary. [S]
- **Day / update:** admin events with event-only mutations; big world updates. [S]
- **Most repeated action:** cast and reel. [S]
- **What makes the next repeat different:** species by location/weather/time, mutation roll. [S]
- **While waiting:** chat, look at others' catches. [G]
- **AFK:** no built-in auto fish found; players use third-party macros to AFK. [S]
- **Social:** Aurora Totem (in-game currency) starts an event that gives every player on the server a luck boost (6× by one guide). [1] The Volcanic Bundle (799 Robux) includes a **32× Server Luck for one hour**. [1]
- **Robux:** bundles, convenience gear, tokens (100 Robux for 10), server luck. Backlash: "pay-to-fast", very low secret-fish odds make paid boosts feel necessary. [S]
- **Decline:** about 60 to 70% off the peak; monetisation complaints after a studio acquisition pushed players to Fish It (tracker essay). [1 each]

### 6. Fish It (fishing with a built-in AUTO button)
- **Second to hour:** the same cast-catch-sell loop as Fisch, but an **AUTO button** casts, waits, reels and repeats, on all devices. Author's own test: 100 to 200 fish per 30 minutes; overnight 8 h about 3,200 fish and 15 to 30 rares. [1]
- **What makes the next repeat different:** rarity tiers up to "Secret", mutations, luck potions (+30%), mutation potions (+40%). [1]
- **AFK:** sanctioned by the developer (built in). Guides still describe disconnects and workarounds (auto clickers, cloud phones), UNTESTED. [S]
- **Social:** Megalodon spawns in open ocean, ends when the first player catches it (a server race). [1] "Luck Totem group sessions" are a trend; server luck boosts in this game affect everyone on the server. [S]
- **Robux:** private server 100 Robux/month; server luck; merchant refresh (49 Robux by one source). [1 each]
- **Scale:** grew from about 50k average CCU (Aug 2025) to over 1M (Dec 2025), peak 2.7M. [1] My reading: AUTO built in plus a rival that angered its players. [G]

### 7. Anime Vanguards (gacha tower defence with autoplay)
- **Second:** place units on a lane, upgrade them, waves arrive. [S]
- **Minute:** a stage ends with gems and items; Infinite mode never ends (about 38 gems/min by one guide). [S]
- **10 minutes:** summon units from rotating banners with pity counts; shiny units at low odds; trait rerolls at an NPC. [S]
- **Hour:** autoplay team farms trait rerolls ("tens of thousands" accumulate without watching); Elemental Towers pay "forever". [S]
- **Day / update:** new banners, events, tournaments. [S]
- **Most repeated action:** run a stage (often on autoplay). [S]
- **What makes the next repeat different:** summon results and trait rolls. [S]
- **AFK:** a **Time Chamber** in the lobby pays gems for standing there with no time limit: about 10 gems / 2 min, 20 with VIP gamepass, 30 with VIP and Roblox Premium (one guide; another gives different multipliers). Works on phone. [S]
- **Pull back tomorrow:** banners, tier-list shifts. Tier-list culture drives return visits; risk is power creep and pay-to-win perception. [1]
- **Robux:** gacha summoning is the main revenue [1]; VIP doubles AFK gems. [S] Became Roblox's top-earning game within 10 days. [S]

### 8. Bee Swarm Simulator (hive simulator since March 2018)
- **Second:** bees gather pollen in a field while you walk. [S]
- **Minute:** walk back to the hive and convert pollen to honey. [S]
- **10 minutes:** fight field mobs; NPC bear quests ("collect 25 million Blue Pollen"). [S]
- **Hour:** hatch and feed bees (46 types, hive cap 50); "boosting" sessions stack timed buffs in one field. [1]
- **Day / season:** planters run for hours; Beesmas each December pulls CCU to 147k to 170k, double the baseline; 2025 added an **Offline Voucher** (planters and blender run up to 24 h while away). [1]
- **AFK:** the developer has repeatedly said macros for gathering are OK; top players run macros overnight. [S]
- **Social:** hive colour meta (Red/Blue/White) emerged from players; tier lists; wiki with 445k edits; group over 15M. [1]
- **Never-ending sink:** bee quality (gifted variants 1.5× stats), stickers (50 per hive), quest chains. [S]
- **Why it lasted:** slow, deep updates; never sold; no aggressive monetisation pivot. Slow cadence is the main complaint. [1]

### 9. Adopt Me (pet raising, trading)
- **Second / minute:** fulfil a pet's needs (tasks) to age it. [S]
- **Hour:** a pet ages through stages; 4 full-grown pets of a kind make a Neon; 4 Luminous Neons make a Mega Neon. [S]
- **Day / months:** a Mega Neon takes hundreds to over a thousand tasks (sources conflict: 826 to 1,280); one guide says a Mega Neon of one rare pet needs a minimum of 1,170 consecutive days. [S on scale, 1 on the 1,170 figure] Pet Pen ages pets passively, smaller progress while offline. [S]
- **Week:** Friday updates; seasonal events with eggs that later stop being sold, so old pets get rarer. [S]
- **Social:** trading is "the core long-term engagement driver"; Mega Neons are status. [1] Roleplay in houses. [G]
- **Never-ending sink:** neon chains; event eggs. [S]
- **Robux:** eggs and pets; trading value set by rarity of retired eggs. [S]

---

## Comparison table
| Game | Most repeated action | Variance source | Server-wide shared moment | Built-in AFK | Offline progress | Show-off / trade | Robux in the loop |
|---|---|---|---|---|---|---|---|
| Grow a Garden | harvest/sell | stock rolls, weather mutations | weather (all on server), admin events | no (not found) | yes, growth | plots seen, trading, steal | skip waits, restock, eggs, steal |
| Steal a Brainrot | collect/buy | belt rolls, events traits | admin abuse events | passive income at base | not confirmed | base, theft | lucky blocks, admin panel, tools |
| Sol's RNG | roll | odds to 1 in billions, biomes | biome per second, global roll announcement | Auto Roll (group join) | no (not found) | announcements, cutscenes | Quick Roll, passes |
| Pet Sim 99 | hatch | Huge odds, enchants | update-time Hype Egg, clan battles | Auto Farm/Hatch | inventory-capped (1 source) | trading plaza, value lists | luck passes, Huge Hunter, exclusive eggs |
| Fisch | cast/reel | species, mutations, weather | events, Aurora totem server luck | no (macros) | no | catches seen | bundles, 32× server luck |
| Fish It | cast (AUTO) | rarity, mutations | Megalodon race, server luck | AUTO button | no (not found) | catches | server luck, private server |
| Anime Vanguards | run stage | summons, traits | tournaments, events | autoplay + Time Chamber | no (not found) | tier lists, units | gacha, VIP ×2 AFK gems |
| Bee Swarm | gather/convert | bee hatches, gifted | Beesmas, honey days | macros allowed | Offline Voucher (24 h) | hive meta | items, passes (not found in detail) |
| Adopt Me | do pet tasks | egg hatches | events | Pet Pen | Pet Pen, reduced | Mega Neons, trading | eggs, pets |

## Patterns in nearly all of them
1. **One cheap, fast action with a random result, and a rarity ladder far beyond reach** (Huge, Secret, 1 in a billion, Mega Neon). The ladder never ends, so the next repeat always might be the one. [S, all nine]
2. **A modifier layer on top of the item** (mutations, traits, shiny/gifted, golden/rainbow): the same fish or crop can be worth 1× or 12×+. This multiplies variance without new content. [S, 7 of 9]
3. **Server-wide state on a clock or a per-second roll** (weather, biomes, events). It changes everyone's odds at once and is only worth anything if you are present. This is the strongest "stay in the server" reason found. [S, 6 of 9]
4. **Sanctioned AFK.** Either built in (Auto Roll, AUTO fishing, autoplay, Auto Farm, Time Chamber) or openly tolerated macros (Bee Swarm). [S, 8 of 9]
5. **Minute-scale countdowns you can see** (5-min restock, 30-min eggs, "Guaranteed Mythic in 02:42", biome timers, hourly quest board). [S, 5 of 9]
6. **Scheduled crowd moments** (weekly update day, admin abuse at announced times, update-time Hype Egg, Beesmas). CCU records were all set at these moments. [S]
7. **Rebirth / prestige or a resetting ladder** with a permanent multiplier as the long sink. [S, 4 of 9; replaced by collection depth in the others]
8. **Robux sells odds, speed or convenience on the core random outcome**, not new content. [S, all with data]
9. **Visible ownership**: plot, base, hive, garden, pet; and trading with fan-run value lists. [S]

## Rare but strong
- **Paying makes the whole server luckier** (Fisch 32× Server Luck for an hour; Fish It server luck; Sol's RNG crafted biome changers; Fisch Aurora Totem). The buyer becomes the server's hero; free players have a reason to stay where a buyer is. [S that it exists; G that it works socially]
- **Being present at a rare start pays a bonus** (Dreamspace potion only "if you were in the server for the spawn"). [1]
- **Play-time-gated update reward scaled by rank** (PS99 Hype Egg: be on within ~10 minutes of an update, play 45 minutes, one egg per rank). [S]
- **Guaranteed-rarity countdown on a public board** (Steal a Brainrot belt). Turns pure chance into a visible appointment. [1]
- **Auto mode unlocked by joining the Roblox group** (Sol's RNG). Grows the community the game can announce to. [S]
- **AFK reward multiplied by VIP and by Roblox Premium** (Anime Vanguards Time Chamber). [S]
- **Theft as variance** (Steal a Brainrot, Grow a Garden with Robux): your stuff can change because of another player. [S]
- **Index completion bonus** (+0.5× base multiplier at 75% of a tier). [1]
- **Offline voucher as an event reward** (Bee Swarm 24 h). [1]

## What killed or shrank games (documented)
| Game | What happened | Stated cause | Strength |
|---|---|---|---|
| Grow a Garden | 7.6M within an hour of a 21.3M peak; later about 43k by one tracker | peaks are event spikes; exploit-hit trading; clutter; pets over gardening; complex menus; Robux focus | [1] each |
| Garden Horizons | over 1M to about 23k in two weeks | copied Grow a Garden; updates stopped; team left; exploits | [S] |
| Slime RNG | gone within a month | luck only, no progression, unoriginal | [1] |
| The Forge | over 1M to a few thousand | repetitive RNG grind, exploiters farmed rare ores, paid private server backlash | [1] |
| Sailor Piece | hundreds of thousands, then fell | bots and auto-farming flooded the trading economy | [1] |
| Fisch | about 60 to 70% off the peak | monetisation complaints, repetitive new worlds; players moved to Fish It | [1] |
| Viral sims in general | about 80% of 2024 top-50 games were outside the top 200 by early 2026 | "core loops exhaust within 5 to 10 hours" | [1] |

Common thread: **a broken economy** (exploits, bots) kills trading games; **luck with nothing to build** dies in weeks; **monetisation that feels like it sells the core outcome** pushes players to a rival with the same loop. [S across the rows]

## What Roblox's own docs say (the only [DOCS] items here)
- Recommended For You signals include play-through rate, first-play bounce, play days per user, **playtime per user capped at 60 minutes per user per game per day**, qualified play sessions, co-play days, spend days and Robux per user. [DOCS] https://create.roblox.com/docs/discovery
- 2026 discovery update: retention measured over day 1, days 2 to 7 and days 8 to 28; co-play and spend are named as value. [DOCS]
- Creator Rewards (replaced engagement payouts 24 July 2025): pays 5 Robux per Active Spender who spends 10 minutes in the game that day, "no incremental awards beyond 10 minutes"; the FAQ says the old system let "experiences encouraging long, passive, or AFK sessions" take "a disproportionate share of earnings". [DOCS]
- So: hours of AFK do **not** raise payout or the discovery playtime signal past the caps. What hours of AFK do give is a full, living server and the chance that the player spends or returns. That last sentence is [G].

## What this means for a UI-only pirate idle game (my view, labelled [G] throughout)
1. **One repeat, one ladder.** Pick the single action (a cast, a raid, a roll of the sea) and give it a rarity ladder that reaches absurd odds. Every repeat must be able to be the big one.
2. **A modifier on every catch.** A fish, prize or crew member rolls a mutation/trait on top of its species. That is where variety comes from without new art per item.
3. **The sea changes for the whole server.** Weather and "sea states" rolled on a server clock that change odds for everyone at once, with a countdown on screen. This is the main reason to stay connected for hours; a UI-only game can show it as a big banner and a recoloured screen, which fits the "movie" bar.
4. **Being there at the start pays.** Give a small present to everyone in the server when a rare sea state begins. It turns AFK into "I was there".
5. **Built-in AUTO from day one.** Do not leave AFK to macros. Auto sailing/fishing for free, maybe unlocked by joining the group (Sol's RNG pattern). Paid multipliers on AFK income (VIP, Premium) are the Robux door.
6. **Visible countdowns at minute scale.** Harbour shop restock every few minutes, a "guaranteed legendary in 02:41" board, an hourly bounty board. Small reasons to look up.
7. **Shared luck you can buy.** A paid "fair winds for the whole server, one hour" with the buyer's name on the banner. Strongest social Robux pattern found; it also gives free players a reason to stay. Never sell the core outcome alone.
8. **Scheduled crowd moments.** One fixed weekly time (update or "admiral raid") plus an update-time gift scaled by rank for staying ~45 minutes.
9. **Show the rare thing to everyone.** Server-wide announcement above a high rarity threshold, with a unique ceremony for the top tier; ownership on display (ship, flag, trophy wall).
10. **Protect the economy before adding trading.** Every documented trading-game collapse here came from exploits, bots or inflation. Trade later, server-authoritative, and with a rarity ladder that can absorb power creep.
11. **Offline progress, capped and visible.** Garden-style "things grew while you were away" for the return; the online server state is the reason to stay, offline growth is the reason to come back. Keep them different.
12. **Do not be a pure roll.** Luck-only RNG games die in weeks; the survivors (Sol's RNG, Bee Swarm) add crafting, quests, raids and collection depth.

## Links
- https://gamesbeat.com/janzen-madsen-interview/
- https://en.wikipedia.org/wiki/Grow_a_Garden
- https://en.wikipedia.org/wiki/Steal_a_Brainrot
- https://www.pocketgamer.biz/robloxs-peak-concurrent-user-count-hits-record-474m-as-steal-a-brainrot-and-grow-a-garden-compete
- https://about.roblox.com/newsroom/2025/06/roblox-infrastructure-supporting-record-breaking-games
- https://www.sportskeeda.com/roblox-news/grow-garden-weather-events-guide
- https://www.ginx.tv/en/weather-events-grow-a-garden
- https://gameboost.com/blog/when-do-shops-restock-gag
- https://www.gamezebo.com/walkthroughs/grow-a-garden-pet-eggs/
- https://roonby.com/2026/01/13/grow-a-garden-is-losing-players-is-it-finally-dead/
- https://allthings.how/how-the-money-loop-works-in-steal-a-brainrot-belt-base-and-tool-shop/
- https://progameguides.com/roblox/all-steal-a-brainrot-events-weather-admin-and-spawnable-events-guide/
- https://driffle.com/blog/steal-a-brainrot-admin-abuse-guide/
- https://allthings.how/steal-a-brainrot-lucky-blocks-explained-costs-odds-and-best-drops
- https://beebom.com/steal-a-brainrot-admin-commands
- https://rblxguide.com/games/sols-rng/updates/biomes-guide
- https://allthings.how/sol-s-rng-on-roblox-how-to-play-full-guide/
- https://allthings.how/sol-s-rng-how-to-get-auto-roll-and-quick-roll-in-roblox/
- https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/
- https://techwiser.com/sols-rng-tools/
- https://rowatcher.com/news/sol-s-rng-and-the-luck-based-game-craze-why-players-keep-rolling
- https://rowatcher.com/news/pet-simulator-99-inside-roblox-s-most-aggressive-monetization-machine
- https://pet-simulator.fandom.com/wiki/Gamepasses_(Pet_Simulator_99)
- https://progameguides.com/roblox/all-pet-simulator-99-gamepasses-are-they-worth-it-roblox/
- https://www.ginx.tv/en/?p=62626 (Hype Egg)
- https://pocketgamer.com/roblox/pet-simulator-99-huge-pets/
- https://roblox.fandom.com/wiki/Fisching/Fisch
- https://beebom.com/all-fisch-mutations
- https://www.sportskeeda.com/roblox-news/is-fisch-volcanic-bundle-worth-buying
- https://beebom.com/how-get-aurora-totem-fisch
- https://www.ginx.tv/en/?p=71565 (Is Fisch dying)
- https://ofzenandcomputing.com/fish-it-afk-farming-guide/
- https://progameguides.com/roblox/fish-it-totems-guide-how-to-get-stats/
- https://rowatcher.com/news/the-simulation-takeover-why-casual-sims-rule-roblox-in-2026
- https://beebom.com/anime-vanguards-surpasses-blox-fruits-top-earning-roblox-game/
- https://allthings.how/anime-vanguards-trait-rerolls-guide-fastest-farming-order/
- https://itemlevel.net/anime-vanguards-best-early-methods-to-earn-gems/
- https://www.gamezebo.com/walkthroughs/anime-vanguards-afk/
- https://rowatcher.com/news/bee-swarm-simulator-how-one-developer-built-a-roblox-empire-that-won-t-quit
- https://dotesports.com/roblox/news/how-to-macro-in-bee-swarm-simulator
- https://progameguides.com/roblox/adopt-me-pet-ages-levels
- https://rowatcher.com/news/adopt-me-2026-roadmap-every-confirmed-feature-event-rumored-update
- https://rowatcher.com/news/one-year-on-the-charts-what-really-happens-after-a-roblox-game-goes-viral
- https://roonby.com/2026/07/10/9-roblox-games-that-are-big-and-flop-downfalls-of-the-most-popular-games/
- https://rowatcher.com/news/the-afk-revolution-how-idle-mechanics-conquered-roblox
- https://create.roblox.com/docs/discovery
- https://about.roblox.com/newsroom/2026/06/optimizing-discovery-great-games-reach-millions-players-roblox
- https://devforum.roblox.com/t/introducing-creator-rewards-earn-more-by-growing-the-community/3777628
- https://devforum.roblox.com/t/how-effective-are-playtime-reward/3652644
