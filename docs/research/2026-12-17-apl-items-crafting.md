# Anime Pixel Legends (APL): items, materials, crafting, rerolls, currencies, summons, luck

Written 2026-12-17. Follows `2026-12-13-anime-pixel-legends.md` (player counts, bot question, first screen) and
`2026-12-14-anime-pixel-legends-art.md` (looks, buttons, summon result grid). Neither is repeated here.

## How this was found, and how much to trust it
About 20 web searches and 20 pages read through a summarising tool. The game was not played. FairsGames publishes
almost no numbers (one review: "drop rates, crest effects and mode unlock levels are not published anywhere we could
find"), so nearly every number below comes from fan or SEO guide sites written 2026-12-04 to 2026-12-16, often copying
each other. Where two sites agree I say so. Where they disagree I give both. Treat every number as **[fan-reported]**
unless marked otherwise. The Fandom wiki exists (anime-pixel-legends.fandom.com, with Update Log and Trading pages) but
returned HTTP 402 to the fetch tool, so it was not read. No Reddit threads came up in any search; the complaints section
uses review pages, guide-site asides and YouTube titles, which is thin.

Timeline (anime-pixel.wiki/updates, fan site): launch 2026-11-05 (Story chapter 1 Wisteria Shrine, summons, codes);
2026-11-09 passes; 2026-11-18 2x Drops pass; Update 2 2026-11-22 (pets, Beast Eggs); Update 3 2026-12-01 (90+ heroes,
Abyss raids, World Boss, Boss Rush, Secret Boss, Elemental Rush, Infinite, Guild Boss and Shop, Trading, Auction House,
Duels, Instant Crest Roll pass); Update 3.2 2026-12-07 (Epic healer awakenings, more codes); QoL patch 2026-12-07
(item locking, auction cooldown fix); Auction House rebuild announced 2026-12-14, no date.

## 1. Currencies and what each buys

| Currency | Bought with Robux? | Buys | Comes from |
|---|---|---|---|
| **Blue Gems** (the main one) | Indirectly | Summons (100 per pull at Normal Luck), Awakening (3,000 / 5,000 / 10,000 by rarity), gear upgrades +0 to +5 (40, 100, 160 ... about 2,400 total for a Legendary), Auction House buying and listing fees | Wave clears, Story first clears, raids (Normal 200, Nightmare 600, Abyss about 1,500 per clear), daily quests (5 quests each give a Gem Bag, all 5 add 800), login streak, codes (one site: 1.6M across seven level-gated codes), Guild Quest Board (25,000 per 1 h run or 120,000 + 500 Ore + 15 Guild Tokens per 4 h run), duplicate heroes past +5 (20 / 30 / 40 Gems), Auto-Sell and salvage, Fighter Index and Hero Bond milestones, offline rewards, selling on the Auction House |
| **Pink Gems** ("Paid Gems") | Yes, only | One thing: the Paid x10 summon (800 Pink per x10) at much higher odds. Cannot awaken, cannot be traded, cannot be mixed with Blue in a trade | Robux packs, 79 R$ for 300 up to 999 R$ for 5,500 (Sportskeeda, consistent across 2 sites) |
| **Ore** | No (Guild Shop packs) | Blacksmith: reforge gear stats (50 per roll Legendary, 450 per roll Secret; 4 for a Common), craft the Awakening Medal (650), "+10 enhancements" | Wave drops (e.g. "+258 GEMS +1 ORE" on a wave banner, seen in the art file), Infinite AFK, salvage (Common gives 1, Limited 100), codes (350,000 total), World Boss bags, Guild Quest Board, Guild Shop |
| **Crest Tokens** | No (Instant Crest Roll pass only speeds it) | One crest roll each | Enemy kills (1 token at 20%), Boss Rush stage 1 (100 per clear), Tailed Beast Rush (10 per full clear), World Boss bags (20 per bag), Guild Shop, codes (about 4,050), Bond level 10 |
| **Mythic Tokens** | No | 10 craft any standard Mythic hero at the Blacksmith ("Mythic Craft" tab) | Duplicate Mythic heroes past +5 give 1 each |
| **Guild Tokens** | No | Guild Shop: Pet Egg 20 each, Ore packs, progression bags, upgrade materials, Crest Tokens | Guild daily check-in, Guild Boss (+10 daily), 4 h Quest Board runs (15) |
| **Chapter fragments** (e.g. Demon Horn Fragments, Wisteria Shrine) | No | Craft that chapter's gear: Common 15, Epic 50, Legendary 150 | Enemies of that Story chapter |
| **Elemental Keys** | No, but tradeable | Entry to Elemental Rush (5 elemental bosses, 3 wins a day) | 0.1% per Infinite wave |

No "gold" or soft coin exists. One premium currency for everything, plus one Robux-only currency for one button.

## 2. Items and materials: where they drop, what they do

**Heroes** (90+). Rarities and stars: Rare 3, Epic 4, Legendary 5, Mythic 6, Secret 8 ("One Form"), Divine (rainbow,
one unit: Soul King). Upgrades:
- Level from passive wave XP and XP Scrolls (Small 300, Medium 1,500, Large 6,000 XP; from bosses and raids).
- Duplicates: +1 Grade each (+8% HP and ATK), cap +5 (+40%), shown as an orange "+4" badge. Past +5 they turn into
  Gems or, for Mythics, 1 Mythic Token.
- **Awakening** at Lv 60: raises cap to Lv 80, x1.2 HP and ATK, a new name and form, sometimes a changed skill (one
  special goes single-target to AOE; another gains ARMOR BREAK). Cost Rare 3,000 Gems, Epic 5,000, Legendary 10,000
  (consistent across 4 sites). Mythics need a hero-named **Awakening Medal** instead: crafted for 650 Ore for some, or a
  guaranteed drop from a named raid (Twin Devils Normal clear: 2 medals, for Wind Spirit Mage and Anti-Magic Swordsman;
  Siege Golem: 2 medals for Pure-White Devil). Secret and Divine cannot awaken. 85 of 90 heroes awaken. No refund seen.
- Heroes CAN be sold on the Auction House (value lists price Soul King at 50M to 80M Gems) though one site says heroes
  cannot be traded directly. **[conflict]**

**Gear.** 2 slots per hero, 8 per team. Rarities Common, Epic, Legendary, Mythic, Limited, Secret (plus "Divine gear"
made auctionable 2026-12-06). Each copy rolls a **grade** from its stat total as a share of max: X 100%, S 90%+, A 70%+,
B 45%+, C 20%+, D under 20%. Epic and up carry a passive (e.g. 25% bleed on hit); some raid gear has Active Abilities.
- Sources: Story maps (each map lists its drops on the stage screen; World 2 maps each have 2 Mythic drops and 1 Secret
  weapon), raids (Normal: Secret 0.01%, Mythic/Limited 0.1%; Nightmare 0.02% / 0.2%; Abyss 0.03% / 0.3%, X-tier
  0.001%; Gun Devil Normal 75% Epic / 24.9% Legendary / 0.1% Mythic, Nightmare 25 / 74.5 / 0.5), World Boss bags (one
  gear piece per bag plus Gems, Ore, Crest Tokens), Secret Boss (a random boss with an "Always fight him (Auto)" toggle).
  Each raid has its own named set and a "chase" Secret piece (Twin Devils: Secret Scythe; Siege Golem: 3 Legendaries,
  a Mythic Katana, Secret Staff).
- Crafting: chapter fragments (above), Mythic Tokens.
- Upgrade +0 to +5 with Gems, +10% stats per level.
- **Limit Break** +5 to +10: one exact duplicate per step (5 total), always succeeds; locked items cannot be fed.
- **Stat overcap** (3.2): each 10% over a stat cap becomes +1% ATK or HP, max +10%.
- Salvage refunds Gems and Ore. Auto-Sell by rarity, never sells Limited, Secret, crafted, gifted or X-grade items.
- Item lock (2026-12-07): locked items cannot be sold, salvaged, fed, auctioned, traded, or put in the guild treasury.
- Bag 250 slots, 500 with a 149 R$ pass.

**Crests.** One per hero, rolled with Crest Tokens. 14 crests: 3 Common (88.89% combined), 3 Epic (9.99%), 3 Legendary
(0.99%), 3 Mythic (0.099%), 2 Secret (0.001%). Common is one stat (+8% Speed, +10% ATK, +15% HP); Secret is six stats
(e.g. +50% HP, +25% ATK, +25% Special, +15% DEF, +15% Speed, +20% Energy). Named after anime moves (Sharingan, Water
Breathing, Perfect Susanoo).

**Pets.** One per team (also in PvP). Each hatch rolls rarity, then a **roll grade** of 75% to 125% of the listed
passive, then a separate **1% Shiny** (+10% and own colours). Pet Egg odds: Rare 66.49, Epic 22, Legendary 11, Mythic
0.5, Secret 0.01, Divine 0.001. Eggs: 0.2% per Infinite wave, one free for clearing (or 3-starring) every stage of a
Story map, Guild Shop (20 tokens), Beast Eggs from Boss Rush / Tailed Beast bosses (about 1 per hour at 80-90K power;
Ten-Tails at 0.5%). Eggs are tradeable unhatched. Storage 100, 200 with a pass.

**Food** (Kitchen, under Heroes > Upgrade). 10 dishes from ingredients that drop in Story, Infinite, raids and Quest
Board. Examples: Onigiri (2 Rice, 1 Nori, 1 Salted Plum) +3% HP; Taiyaki (3 Wheat, 2 Red Beans, 1 Egg) +10% Gems;
Cosmic Parfait (4 Star Milk, 3 Galaxy Berries, 3 Star Sugar) +15% ATK, +15% HP, +10% SPD, +25% Gems. Cook, then eat from
the Food Bag. One buff at a time; 1 hour each, up to 5 eaten = 5 hours, stats do not stack.

**Other:** Pet capsules for skins, hero skins (tradeable), a "2x Drops Voucher" (tradeable item, valued 20M-25M Gems
on one value list; not found in any shop list) **[unverified]**, XP Scrolls, Gem Bags.

**Tavern / Guild Quest Board:** idle heroes go on timed missions; matching element or role tags raises success and
rewards; board rerolls replace weak quests; "Auto-Pick Best Party". VIP adds a 4th slot. This is how bench heroes earn.

## 3. Rerolls

| What | Costs | Odds | Pity | Notes |
|---|---|---|---|---|
| Hero summon | 100 Blue Gems (Normal) | Rare 79.978, Epic 15, Leg 5, Mythic 0.02, Secret 0.002, Divine 0.0001 % | Mythic at 5,000 points, **shared across all banners**, reset by any Mythic | No discount on x10 / x50. Standard banner features a new Mythic every 20 minutes |
| Gear stats (Reforge) | Ore: 50 Legendary, 450 Secret | Not published | 500th reforge guarantees S (about 25,000 / 225,000 Ore) | Keeps level and upgrades. Auto-Reforge until target grade |
| Crest | 1 Crest Token | Table above | Secret guaranteed at 10,000 tokens | Replaces the old crest, token spent either way. Auto-Roll / Auto-Skip until chosen rarity; Instant Crest Roll pass (99 R$) rolls many and keeps the best |
| Quest Board | Not stated | - | - | Rerolls the offered quests |
| Pets | No reroll found: new hatches only | - | - | Grade and shiny fixed at hatch |

## 4. Luck

Luck exists in exactly one place: **the summon button**. You pick a Luck tier and pay more per pull for better odds:

| Tier | Cost x1 | Mythic | Secret | Divine | Pity points per pull |
|---|---|---|---|---|---|
| Normal | 100 Blue | 0.02% | 0.002% | 0.0001% | 1 (inferred) |
| Gold | 2,000 Blue | 0.15% | 0.015% | 0.0002% | 5 |
| Diamond | 20,000 Blue | 0.5% | 0.05% | 0.0005% | 15 |
| Paid x10 | 800 Pink per x10 | 1% | 0.1% | 0.001% | none shown |

(animepixel.wiki, data checked 2026-12-15.) Guides all say: stay on Normal, Gold and Diamond are worse per gem
(20 times the price for 7.5 times the Mythic odds). Luck does not touch crests, reforges, pets or drops. No pass changes
odds. Drop-side boosts exist but are not called luck: 2x Drops pass (doubles equipment drop chance in Story, raids,
Secret Boss), VIP (+25% Gems, 500 daily gems; 199 R$), food (+10% / +25% Gems), Roblox friends in server (+5% Gems
each, max +20%).

Passes (fan wiki, 2026-12-09): 2x Drops 399, VIP 199, 2x Speed 149, Bigger Bag 149, More Pet Storage 149, Skip Summon
Animation 99, Instant Crest Roll 99, Hatch All (off sale). About 1,243 R$ for all.

## 5. Trading and the market (why items move)
- Direct trade window from account Lv 25 (raised from 15 in early December), Auction House from Lv 50 (one site said
  100 at first). Paid in Blue Gems only.
- Fees **[conflicting]**: 2% listing fee and 10% sales tax on one site; 2,500 Gems per listing on another. Since
  2026-12-06: 1 listing at a time (2 or 4 with VIP on one site), 15 or 30 minute auctions, 15 minute cooldown that
  (since 12-07) starts only after a sale or return. Buy Now or bid.
- What moves: gear (biggest margins), pets (roll grade 115%+ and Shinies sell at a premium), eggs, heroes, skins, the
  drop voucher, Elemental Keys. Top values on one list (2026-12-15): a gear piece 300M-350M Gems, a hero 160M-180M, a pet
  150M-180M, Soul King 50M-80M, Beast Egg 200K-300K, Pet Egg 30K-35K.
- Why people trade: hero summon odds are so low that buying a Secret is cheaper than pulling for it ("players with bad
  summon luck said they wished they had bought a Secret hero directly"); raid gear is rare per raid, so people fill
  missing slots by buying; grades and shinies make every copy different, so there is always a "better one" to buy.
- Problems: the Auction House broke under load within a week of launch (rebuild announced 2026-12-14, the developer
  blamed Roblox limits); a YouTube video "Anime Pixel Legends Has a SERIOUS Dupe Problem Right Now..." (Marchanized,
  about 2026-12-12) on item duplication; suspected bot sniping of new listings and staged alt-account sales
  **[unconfirmed]**; Gems sold off-platform for real money (about 0.4-1 PHP per thousand) and DM scams.

## 6. Complaints and praise (thin; no Reddit found)
Praise: runs in the background and pays offline rewards; codes are generous (someone pulled two Secrets from code Gems);
97% like rate on 30,000 votes (2026-12-08); easy to read.
Complaints: Secret and Divine odds "abysmally low" (one player: 10M Gems, no Secret); paying 99 R$ to skip the summon
animation was "several players' main complaint"; guides push second accounts to move items; no official odds or drop
tables; the Auction House failures and dupes; "AI SLOP" (YouTube, 3 Champ, about 2026-12-14) about the art.
My reading (mine): the 0.0001% Divine and 0.002% Secret are the numbers that make the market. Huge code gem drops
(1.6M Gems) against 100-Gem pulls mean free players pull thousands of times, so the dupe-to-token and dupe-to-Gem
conversions matter more than the first pull.

## 7. A new player's first hour and first week (fan beginner plan, 2026-12-13, build UPD3)
First hour: redeem the codes the account level allows (CCU codes unlock at Lv 30-55, so most wait); summon on Normal;
keep two named starter heroes; Story on Auto-Next (lose = drop back one stage); give gear to the damage dealer; Auto-Sell
Commons; first Ore only on the main carry's weapon and accessory; claim Fighter Index milestones (8 and 16 heroes); cook
Taiyaki (+10% Gems); join a guild; hit the World Boss; roll first Crest Tokens on the carry.
Week one: Day 1 keep 5 Taiyaki running; Day 2 awaken a Legendary (10,000 Gems); Lv 60 opens raids; Day 3 farm Twin
Devils for Awakening Medals; set Secret Boss to auto; save pity for a featured Mythic; Lv 25 trading, Lv 50 Auction
House. Late: Abyss raids (Lv 107 on one site) for 0.03% Secret gear; reforge and limit-break with 5 duplicates.
So: items mean "power for my carry" from minute one, and "something to sell" from the second or third day.

## 8. What we should copy, adapt or avoid (pirate game, bosses that drop their own materials)

**Copy**
1. **Every boss has its own named material and its own short drop list**, shown on the stage screen, plus one "chase"
   piece. APL does this per Story chapter (Demon Horn Fragments craft that chapter's gear at 15 / 50 / 150) and per raid
   (named set + chase Secret). With many bosses planned this scales: each new boss = one material + 3-5 recipes + 1
   chase drop. A player always knows which boss to farm for which item.
2. **A pity on every reroll, printed**: summon 5,000, reforge 500 (S guaranteed), crest 10,000. Plus Auto-Roll "until
   rarity X". Bad luck has a ceiling, and the ceiling is a goal.
3. **Duplicates are never wasted**: +1 grade to +5, then a token; 10 tokens craft the hero you want. Gear dupes limit-
   break +5 to +10. This is the cleanest "turn junk into a choice" loop in the game.
4. **Grade per copy** (D to X for gear, 75-125% for pets, 1% Shiny). It makes every drop a lottery ticket and every
   copy tradeable. Use it on weapons and on fruits.
5. **Item lock + Auto-Sell that never sells good things**. They added lock in week 5 after people lost items; ship it
   on day one.
6. **Food as a timed buff from boss ingredients** fits a pirate galley: one buff at a time, eat 5 for 5 hours.

**Adapt**
7. **Luck tiers on the summon button**: APL's Gold / Diamond tiers are bad value and guides tell everyone to ignore
   them. For us: one luck stat that touches chests AND fruit / crew rerolls, raised by things you earn (food, crew,
   events), not a pricier button. Pay for more rolls, not secretly better ones.
8. **Two gem colours**: APL's paid Pink Gems can only buy one button and cannot be traded, which keeps the market
   clean of real money. Copy the "paid currency cannot be traded" rule; skip the second colour if one tradeable earned
   currency plus Robux packs is enough.
9. **Bench heroes on timed missions (Tavern)** = our idle crew sailing on voyages for materials.
10. **Medal per hero from a named raid** = a boss drops the "awakening" item for a specific fruit or crew member. Makes
    a boss worth farming for one person and worthless to another, which is exactly what creates trades.

**Avoid**
11. **Selling the summon-animation skip.** Their most-named complaint. Make the reveal good and skippable for free.
12. **Shipping trading before the market can hold it.** Their Auction House broke in a week, dupes followed, guides
    pushed alt accounts. Launch with direct trade + lock + logs; add the auction later, server-side, with listing limits.
13. **Odds so low the market replaces the gacha** (0.0001% Divine). Fine for headlines, but it turns most play into
    "farm gems to buy from others". Keep chase odds findable by playing.
14. **No published drop tables.** Players complain; fan sites fill the gap with wrong numbers. Print odds in game.
15. **One currency for everything** (summons, upgrades, awakening, market) means every system competes with the
    summon button. Give crafting its own materials (like their Ore and fragments) so bosses, not the shop, feed forging.

## Sources (read 2026-12-17; dates are the pages' own)
- allthings.how units and upgrades (updated 2026-12-04): https://allthings.how/anime-pixel-legends-units-and-upgrades-guide-roblox/
- animepixellegends.com gems farming (2026-12-10, UPD 3.2): https://animepixellegends.com/gems-farming-guide
- ofzenandcomputing gear upgrade (2026-12-11): https://www.ofzenandcomputing.com/how-to-upgrade-gear
- rosenberryrooms crests (2026-12-11): https://www.rosenberryrooms.com/all-anime-pixel-legends-crests
- animepixel.wiki rarity and luck (2026-12-10, checked 12-15): https://animepixel.wiki/heroes/rarity
- animepixel.wiki awakening (2026-12-16): https://animepixel.wiki/awakening
- animepixel.wiki beginner guide (2026-12-13): https://animepixel.wiki/beginner-guide
- bloxwaypoint trading and guilds (2026-12-16): https://bloxwaypoint.com/anime-pixel-legends/trading-guilds/
- rosenberryrooms value list (2026-12-15): https://www.rosenberryrooms.com/anime-pixel-legends-trading-value-list-roblox
- rosenberryrooms auction house (2026-12-11): https://www.rosenberryrooms.com/anime-pixel-legends-auction-house-guide-items-earn-gems/
- animepixellegendsdb.wiki raids and modes (2026-12-14/16): https://animepixellegendsdb.wiki/raids-and-modes
- animepixellegendsdb.wiki gamepasses (2026-12-09): https://animepixellegendsdb.wiki/gamepasses
- anime-pixel.wiki update history: https://anime-pixel.wiki/updates/
- PocketGamer food guide (Dec 14): https://www.pocketgamer.com/roblox/anime-pixel-legends-best-food-guide/
- Sportskeeda paid gems and passes (search snippets only): https://www.sportskeeda.com/roblox-news/what-paid-gems-anime-pixel-legends
- Pet odds (search snippets, several sites): https://allthings.how/anime-pixel-legends-how-to-get-and-hatch-pet-eggs-pet-tiers-and-odds/
- axeetech review (2026-12-11): https://axeetech.com/anime-pixel-legends-review/
- Gear search snippets (pixellegends.org, gameboost, roonby), awakening snippets (bo3.gg, pixellegends.org), auction
  snippets (animepixellegendsdatabase.wiki) as summarised by the search tool.
- YouTube (titles via oEmbed): "Anime Pixel Legends Has a SERIOUS Dupe Problem Right Now..." (Marchanized)
  https://www.youtube.com/watch?v=NaK21JrvhLA ; "THIS ROBLOX GAME IS AI SLOP! (ANIME PIXEL LEGENDS)" (3 Champ)
  https://www.youtube.com/watch?v=NweeIfMlV0o
- Not read: Fandom wiki (HTTP 402), Reddit (no threads found), developer Discord.
