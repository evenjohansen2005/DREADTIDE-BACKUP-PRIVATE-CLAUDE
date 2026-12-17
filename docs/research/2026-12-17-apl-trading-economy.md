# Anime Pixel Legends: trading and the player economy (research, 2026-12-17)

Follow-up to `2026-12-13-anime-pixel-legends.md` and `apl/systems.md` (which already hold the summon odds, pity, the 8 game passes, the
product prices and a first note on the Auction House). This file adds trading, values, scams, dupes, rule changes and what players say.
Nothing here repeats those files except where a fact changed.

## How it was looked at, and how far to trust it
- About 20 web searches and 15 pages read through a summarising tool on 2026-12-17, plus the game's own Roblox description read through the public
  games API the same day (`games.roblox.com/v1/games?universeIds=10774764208`). YouTube: one title and view count read through oEmbed; no video watched.
- NOT read: the official Discord (#update-log, trading channels), Reddit (searches found no threads about this game), X, the Fandom wiki (it answered
  402 to every fetch). The game was not played.
- SOURCE QUALITY WARNING: almost every game-specific page is a fan or guide site that appeared in the last five weeks, many with the look of machine-written
  SEO pages (same phrases across sites, two dates on one page, numbers that contradict each other). Where they agree I write the fact plainly with the
  source; where they disagree I give both sides. Tags: [OFFICIAL] = the developer's own text; [n sources] = number of independent fan pages that say it;
  [UNVERIFIED] = one fan page only, or a page with internal contradictions.

## Sources (short names used below)
- [RBX] Roblox game description via API, read 2026-12-17 (developer text; also: 1,129,387 playing, 196.1M visits, 134,968 favourites, updated 2026-12-16).
- [DBW] animepixellegendsdatabase.wiki/trading (fan wiki, read 2026-12-17; cites Beebom 12-08, Eurogamer 12-09).
- [DBU] animepixellegendsdb.wiki/updates (fan update log, "verified December 14, 2026").
- [FAN-S] search-result summaries of the Fandom Update_Log and Trading pages (the pages themselves returned 402; seen only as snippets).
- [GNS] grindnstrat.com/anime-pixel-legends-auction-house-guide (2026-12-08).
- [BGG] bloxgg.org/games/anime-pixel-legends/trading-and-auction-guide (updated 2026-12-07).
- [AXV] axeetech.com/anime-pixel-legends-value-list (2026-12-08, byline 12-16). [AXR] axeetech.com/anime-pixel-legends-review.
- [OZV] ofzenandcomputing.com/anime-pixel-legends-trading-value-list-roblox (2026-12-15, Update 3.2).
- [APV] animepixellegendsvalues.com (fan value site with a listings board, values changed 2026-12-16, read 2026-12-17).
- [RBR] rosenberryrooms.com auction-house flip guide (2026-12-11). [ATH-G] allthings.how gems page (updated 2026-12-09).
- [DEV] dev.to post "Trading, Auction House and Guilds: The Social Layer of Anime Pixel Legends" (2026-12-16).
- [PRO] animepixellegends.pro/gear/anime-pixel-legends-dupe (updated 2026-12-11).
- [YT-D] YouTube "Anime Pixel Legends Has a SERIOUS Dupe Problem Right Now..." by Marchanized (6,422 views on 12-17; upload date not read).
- [YT-S] YouTube "[NEW] Anime Pixel Legends Spawner Script / NO KEY, SPAWN ITEMS, DUPE GEMS", MakuScripts, 2026-12-14 (from `apl/videos.md`).
- [RMT] real-money sellers: u4gm.com (sells gems 1M-1000M, "Comfort Trade" delivery), u7buy.com, ggwtb.com, virtgold.com, plus an eBay listing seen
  as a search result.

## 1. Can players trade? What, how, since when, with what limits
- YES, two ways, and both are on the developer's own description: "Trade with friends or sell in the Auction House" [RBX, OFFICIAL]. Also "Challenge
  other players to live duels" [RBX]; whether duels carry wagers is not published [DBW].
- WHEN: trading, the Auction House and duels arrived with Update 3 (late November / early December 2026), about three weeks after launch on 2026-11-05
  [anime-pixel-legends.com update log; DBU dates the Auction House to Update 3.1 on 2026-11-29; FAN-S says 2026-11-28]. So the game launched with NO
  trading and added it once it had players (mine, from those dates).
- DIRECT TRADE (a trade window between two players in the same server):
  - Both players online at once, no offline delivery [DBW]. Server size is 24 [AXV], so you trade with whoever is in your server.
  - Level gate: level 15 at first, raised to level 25 in the 2026-12-07 QoL patch, aimed at alt accounts used to move gear [DBW][DBU, 2 sources].
    Reseller sites say level 50 [RMT, UNVERIFIED]; that is probably the Auction House gate confused with trading.
  - Added 2026-12-06/07: you can inspect the other player's items inside the trade window [DBU][DBW].
  - No trade fee or cooldown has been published for direct trades [GNS][DBW].
- AUCTION HOUSE (a global market, priced in ordinary Gems; under the More menu):
  - Level gate: level 50 [GNS][BGG][RBR][OZV, 4+ sources]. One log says level 100 at the 11-29 launch [DBU, UNVERIFIED].
  - Buy Now or bid; each bid +10% (later +10/+20/+30% buttons); late bids extend the timer ("15 s anti-snipe") [GNS][DBU][RBR].
  - Fees: a listing fee by rarity (500 gems low / 2,500 Mythic / 5,000 Limited / 10,000 Secret [GNS]) plus a cut of the sale. The cut is reported as 2%
    [GNS], 10% [AXV, "reported once"] or "2% listing fee, 10% tax" [DBU]. Treat as: listing fee by rarity + a sales tax between 2 and 10% (UNVERIFIED which).
  - Unsold items come back automatically; winnings and returns arrive by Auction Mail (added in Update 3.2, 2026-12-02) [BGG][DBU][DBW].
  - Filter "Buyable", sort by newest; listings refresh unevenly so old pages hide deals [DBU][RBR].
- WHAT CAN BE TRADED (sources disagree on heroes; everything else agrees):
  - Pets (with their rolls, stars and shiny flag), gear, unhatched eggs and Beast Eggs, Elemental Keys, Mythic Tokens, pet capsule tokens, loot bags,
    skins (tradeable from Update 3.1) [GNS][DBU][BGG, 3 sources].
  - GAME PASSES AS VOUCHERS: buy a pass as a gift to yourself, it becomes a tradeable Voucher; vouchers sell on the Auction House [BGG][DEV][OZV]. The shop
    has a GIFT button on every pass and bundle since 2026-11-17 [DBW; also in `apl/systems.md`]. This is the bridge between Robux and the gem market.
  - HEROES: "Fighters can't be traded" [GNS]; but other pages say duplicate Secret units CAN be traded if never equipped ("leave it unequipped in your
    bag... as soon as you use/equip it, it can no longer be traded") [BGG], and value lists price heroes (Absolute Despair, Soul King, "six Ichigo units
    at 12 million") [OZV][RBR][AXV]. My reading (mine, UNVERIFIED): heroes enter the bag as an item that can be traded until first used, then bind.
  - Paid gems: only from Robux and only for the PAID x10 summon [ATH-G]; no source says they trade. Ordinary gems move only as Auction House payment.
- ITEM LOCK (2026-12-07): lock a pet or gear so it cannot be sold, salvaged, bulk-sold, auctioned, traded or donated to the guild treasury [DBU][DBW].

## 2. What has value and why; value lists
- Currency of value is ordinary Gems ("Blue Gems"), not Robux [OZV][APV]. Every value list is in gems.
- No official value list: "The developer has never published a value list or set an official trade rate" [OZV]; same in [AXV][APV]; no official
  Trello as of 2026-12-10 [DEV].
- Who keeps lists: fan/SEO sites. [APV] is the closest to a real community list: a "value team" (one named member), a trade calculator, a listings board
  (123 active listings, 137 posted and 119 offers in 30 days, i.e. tiny next to a game with ~1M playing). [AXV] gives up on market prices and scores by
  average pull cost (Rare 2,251 / Epic 17,333 / Legendary 52,000 / Mythic 7.5M gems per exact hero).
- Top of the lists (gems, community asking prices, 12-15 to 12-16) [OZV][APV]:
  - Golden Dragon Cannon (gear) 300-350M (APV: 302.7M) - the most valuable thing in the game is a piece of GEAR, not a hero.
  - Absolute Despair (Secret hero; 0.001% guild-boss drop) 160-180M; Wish Dragon (pet, ~1 in 100,000 eggs) 132-180M; Heavenly Dragon Mantle 96M;
    Cloud Lotus Throne 89-150M; Mad Clown Scythe 67M; Devilbreaker 66M; Soul King 50-80M; 2x DROPS voucher 20-25M; Time Emperor skin 18-20M;
    Ten-Tails pet 15-18M.
- WHY things have value (from the lists and guides):
  1. Drop rarity from a specific boss or mode (Absolute Despair from the guild boss; Secret gear from Abyss raids; Beast Eggs from the hourly Boss Rush)
     [OZV][BGG].
  2. Per-copy rolls: "two pieces of the same tier can trade far apart... check the number on the card"; gear has stat tiers D-S and pets roll their own
     values [APV][AXV]. So every copy is a slightly different item.
  3. Upgrade level: Limit Break (Update 3.2, 2026-12-02) takes gear from +5 to +10 by eating duplicate copies, so a +10 piece embodies many copies and
     sells for more; duplicates of good gear became valuable as fuel [DBU][APV].
  4. Shiny: 1% on any hatch, +10% to the pet's boosts, own colours; a shiny of a popular pet sells, an unpopular one does not [RBR][rosenberryrooms/
     beatcop shiny guides, 3 sources]. Fusing a shiny into another pet loses the shiny (a "shiny fuse warning" was added 12-02) [DBU].
  5. Tiers: gear rarities Legendary / Mythic / LIMITED / Secret / Divine [APV]. "Limited" is a gear tier with its own listing fee (5,000) [GNS]; what
     makes it limited (event? time-boxed?) is not published (UNVERIFIED).
  6. Meta and patch days: demand follows the tier lists and new modes (Abyss Raid, Elemental Rush) [OZV].
  7. Gamepass vouchers: a 399 R$ 2x DROPS pass trades at 20-25M gems [OZV] - this sets a de-facto Robux-to-gem rate (mine: ~55,000 gems per Robux).
- No serial numbers found anywhere.

## 3. Scams, dupes, bans and rule changes
- Timeline of rule changes (fan logs, dates as given):
  - 11-05 launch: no trading. 11-17: shop gifting. 11-29 (Update 3.1): Auction House, tradeable skins [DBU].
  - 12-02 (Update 3.2): Auction Mail, Buyable filter, rarity-based listing fees, +10/20/30% bids, shiny fuse warning, Limit Break [DBU].
  - 12-04: "Patched Boss Rush & Secret Boss extra Beast Egg exploits" [DBU].
  - 12-06: Auction House cut to 1 active listing, 15-minute cooldown, 15 or 30 minute durations, 3-hour option removed (from 2 listings / 1-3 h at
    launch [GNS]); Divine gear now auctionable; trade-window inspect; fix for "vanishing mail claims" [DBU][FAN-S][DBW].
  - 12-07: direct trading level 15 -> 25 (against alts); item lock; codes get level gates (lv 30-55) - the same anti-alt logic [DBU][DBW].
  - 12-08: FairsGames announced permanent in-game and Discord bans for impersonator Discord servers running fake Robux giveaways and RMT/cross-trading
    [DBW][DBU, 2 sources, both fan pages quoting the Discord].
  - 12-12: mail notification for listing events [FAN-S].
  - 12-14: developers said a COMPLETE Auction House rework is coming because Roblox could not handle the number of auctions posted at once [FAN-S,
    1 source, UNVERIFIED]. This matches the 12-06 limits (mine).
- Cross-trading (items for Robux or real money) is against the game's rules and bannable [APV][DBW][AXV]. It happens anyway: gem sellers list
  1M-1000M gems with "Comfort Trade" delivery, and a guide quotes off-market rates of "0.4 to 1 PHP per thousand gems" [RMT][RBR].
- Dupes (UNVERIFIED): a fan page says Soul King was duplicated, "870+ copies tracked on single accounts", "severe inflation", via "server desyncs"; it
  names no date, no developer action and no source [PRO]. A YouTube video "...Has a SERIOUS Dupe Problem Right Now..." exists [YT-D]. "Dupe gems /
  spawn items" scripts are advertised on YouTube and script sites; at least one is called a scam in its own comments [YT-S][rscripts]. The 12-04
  Beast Egg exploit patch is the only confirmed exploit fix I found. No rollback or wipe for trading was found; the "Sorryreset!" compensation code
  (about 12-03) points to some reset, cause not found.
- Scam patterns named by guides: trust trades ("gift me a gamepass first"), DMs offering doubled gems, fake Robux giveaways, moving deals to Discord,
  asking for cookies or 2FA codes; Roblox offers no trade reversal [BGG][DBW][OZV][RBR]. Also: players suspect alts stage sales and bots snipe new
  listings within seconds [RBR, UNVERIFIED].
- Alts are the economy's main pressure: guides openly recommend alt accounts to farm and move items to a main; the developer answered with level gates
  on trading and codes [AXR][DBW].

## 4. The store and money (additions to `apl/systems.md`)
- Prices in `apl/systems.md` still stand (7 passes 99-399 R$, paid-gem packs 79-999 R$, bundles 99-1,999 R$). New: paid-gem packs give DOUBLE on the
  first purchase of each size [ATH-G]. VIP daily gift is 500 (pass text) or 1,000 (guides); [API] in systems.md wins: 500.
- Every pass and bundle can be gifted, and a gift-to-self becomes a tradeable voucher [BGG][DBW]. Mine: this turns every Robux purchase into something
  a free player can earn with gems, and turns gems into a way to "buy" passes; it also gives the developer revenue from players who only sell.
- Battle pass: NOT in the game. A 2026-12-11 in-game poll: 86% voted Yes to a "free + paid Robux track" [DBU].
- Creator contest 12-05 to 2027-01-05 with 20,000 Robux prizes, requires group membership [DBU] (marketing, not store).
- Pay-to-win verdict from players and guides: mostly "no pass needed to progress, passes save time" [AXR][PG via search]; the one complaint that
  recurs is that the summon-animation skip is sold (99 R$) [AXR, players 12-05 to 12-08; also `apl/said.md`]. The PAID x10 at 50x Mythic odds and the
  2x DROPS pass (doubles gear drop chance, and gear is the most valuable traded class) are the real pay-for-power levers (mine).

## 5. What players love and hate about trading and the economy
- LOVE: "You can buy instead of gamble" - after bad summon luck, buying a Secret from another player is the way out [AXR]; flipping on the Auction
  House as a gem income ("gear bought for 500 resold near 50,000") [RBR]; huge code gem drops ("two Secret heroes from code gems alone") [AXR];
  shinies and rolls give collectors something to hunt [shiny guides]. On camera, players in a full server ask others for trades ("Trade me some good
  cards, please", `apl/fight-anatomy.md`).
- HATE: brutal summon luck ("10 million gems without a Secret") [AXR]; alts and bots flooding the market [AXR][RBR]; scams and fake servers [DBW];
  dupe talk and fear of inflation [PRO][YT-D]; an Auction House that had to be throttled to 1 listing at a time and is being rebuilt [FAN-S]; drop
  rates, fees and unlock levels not shown in game, so everyone relies on contradicting fan sites [AXR, and this file].
- Reddit: no threads found by search (2026-12-17). Discord not read. So the "hate" list is from guides and comment summaries, not from a forum.

## 6. What WE should copy, adapt or avoid (mine; for a pirate auto-battler where bosses drop their own materials and weapons, fruits come from chests and rolls)

COPY
1. TRADING LATER, NOT AT LAUNCH. APL launched with none and added it after three weeks with a level gate. We can ship without trading, design every item
   as if it will trade, and open trading once we see the numbers. Gate it by level (and account age), and raise the gate when alts show up.
2. EVERY COPY IS DIFFERENT. Rolled stats (D-S tier), a shiny flag and an upgrade level make two copies of the same drop worth different amounts. For us:
   a boss weapon rolls its stats, can be a rare "tide-touched"/shiny variant, and has an upgrade level. That alone creates a market.
3. DUPLICATES ARE FUEL. Limit Break eats copies, so the 20th copy of a weapon still has a buyer. Our forge/enchant should consume boss materials and
   duplicate weapons, so every boss stays worth farming and every drop has a price.
4. THE MOST VALUABLE THING IS A BOSS DROP. In APL the top item is a gear piece and the top hero comes from the guild boss at 0.001%. Our bosses dropping
   their own named weapons and materials is exactly this; give each big boss one very rare named drop.
5. ITEM LOCK, IN-WINDOW INSPECT, AUCTION MAIL, ANTI-SNIPE. Cheap to build, all added within a week of trading going live because players needed them.

ADAPT
6. Vouchers: a gifted pass becoming a tradeable item is the cleverest bridge in the game (free players earn passes, payers fund the market). Consider
   it, but only for cosmetics and convenience passes, never for a power pass like 2x DROPS.
7. Market currency: APL uses the same Gems for summons, awakening and the market, so every gem source floods prices. Give the market its own sink-heavy
   flow: listing fee by rarity + a sales tax that destroys currency (APL's 2-10%), and keep paid currency out of trades (APL does this).
8. Fruits (our rolls) vs heroes: APL's heroes seem to be tradeable only until first used. A fruit that binds once eaten/equipped keeps the roll as the
   main source and stops the market replacing the roll button. Weapons and materials can trade freely.

AVOID
9. A market that cannot scale: APL had to cut to one listing per player and is rebuilding it (Roblox MemoryStore/DataStore limits, mine). Design the
   market for Roblox limits from day one (paged, per-category shards, short listings) or start with direct trades plus a simple board.
10. Hidden rules: drop rates, fees and gates not shown in game sent players to dozens of contradicting fan sites. Show odds, fees and the tax on screen.
11. Alts and cross-trading: free gems/codes without level gates fed alt farms; RMT sellers already move "1000M gems". Level/age gates, per-day trade
    limits for new accounts and a trade log for rollbacks from launch, not after the problem.
12. No published values: there is no in-game price history. Showing the last sale prices of an item inside the trade window would take away most
    scams and the need for value sites.
