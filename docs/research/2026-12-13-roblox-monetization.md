# How money is made on Roblox in 2025-2026, and what players buy

Research date: 13 December 2026. Written for a UI-only idle/incremental pirate-anime gacha game that has not launched yet.

## How to read this file

Every claim is tagged with where it comes from:

- **[Roblox]** = Roblox itself states it (Creator Hub docs, DevForum staff posts, newsroom, financial results).
- **[Roblox API]** = raw data I pulled from Roblox's own public catalogue on 13 Dec 2026 (pass and product names and prices, the Top Earning chart). The prices are facts; any grouping or counting I did on top of them is mine.
- **[Third party]** = numbers or claims from press, analysts, academics or blogs. Weaker sources are marked "weak".
- **[Inference]** = my own reasoning. Not a fact.
- **Not found** = I looked and could not find it.

Two limits on this research:

1. The web-search budget ran out part-way through. Everything after that came from opening known pages directly (Roblox docs, DevForum threads, Roblox's public API). Questions 2, 6 and 7 suffered most. Where a claim comes only from a search-result summary and I did not open the page, I say so.
2. I did not play any of the games. "How offers are presented" comes from product names and descriptions in the catalogue, not from seeing the screens.

## Summary

A Roblox game earns mostly from game passes (one-time) and developer products (repeatable); the developer generally keeps 70% of the Robux, and 10,000 Robux cash out at $38, so a 199-Robux sale is worth about $0.53. Around that sit smaller streams: Creator Rewards (5 Robux per day per qualifying spender who plays 10 minutes, plus 35% of a new or returning user's first $100), Roblox Plus bonuses, subscriptions, private servers, and rewarded video ads (13+ viewers only, expected by Roblox to be a few percent of earnings). In 2026 Roblox added a lot of plumbing that changes how shops work: an automatic personalised Shop, items sold outside the game, Roblox-funded discounts, pass free trials, and Managed Pricing (regional pricing plus automatic price tests). Across 20 top-earning games I pulled from Roblox's catalogue today, nearly every one sells currency packs, gift versions of its items, a cheap starter pack, timer skips, a VIP pass, storage slots and some form of luck; server-wide luck is rare (3 of 20). Three quarters of all prices end in 9, and 99, 199, 399, 49, 149, 249 and 499 are the most shared price points. The rules have tightened: anything random that can be bought with Robux, directly or through a bought currency, needs every outcome and its numeric odds shown before purchase, luck boosts must update the displayed odds live, and such items must be hidden or replaced for players in Australia, Belgium, the Netherlands, the UK (under 18) and Brazil (under 18 or not age-verified). Roblox's docs also forbid fake discounts, restarting countdown timers and "act now" pressure. I found no hard data on payer conversion by genre, on whether server-wide purchases outsell selfish ones, or on when first purchases happen.

---

## 1. The ways a Roblox experience earns

### 1.1 Selling things for Robux

- **Passes and developer products.** Creators "generally earn 70% of anything they sell in Robux in their game." **[Roblox]** https://create.roblox.com/docs/production/earn-on-roblox (page as of Dec 2026)
- Passes are one-time purchases; developer products are repeatable (currency, consumables). Developer product price can be 1 to 1 billion Robux. Roblox keeps no per-player purchase history for developer products, so the game must save what it granted. **[Roblox]** https://create.roblox.com/docs/production/monetization/developer-products (Dec 2026)
- **Subscriptions (in-game, monthly).** Priced in local currency ($2.99, $4.99, $7.99, $9.99 or $14.99) or in Robux (49 or more). Robux subscriptions pay 70% every month. Local-currency subscriptions pay 70% in month one and 100% after (Roblox's example: a $5 subscription earns 350 Robux in month one, 500 after). One tier only; no Bronze/Silver/Gold. Benefits must be honoured for the whole term. Robux subscriptions cannot be refunded. **[Roblox]** https://create.roblox.com/docs/production/monetization/subscriptions (Dec 2026)
- **Private servers.** Optional monthly Robux fee; developer gets 70%. Since 3 Dec 2026 a game can prompt the purchase in-game. Roblox Plus subscribers get paid private servers free, and the developer is paid up to 100 Robux per qualifying Plus subscriber per month instead. Cannot be combined with paid access. **[Roblox]** https://devforum.roblox.com/t/offer-private-servers-right-inside-your-game/5014427 (3 Dec 2026); https://create.roblox.com/docs/production/monetization/private-servers
- **Paid access.** One-time fee to enter, in Robux or local currency; "up to 90%" on real-money sales. **[Roblox]** https://create.roblox.com/docs/production/earn-on-roblox. Detailed share tiers: not found (the paid-access docs page returned 404).
- **Robux transfers (gifting Robux between players).** A game can prompt a transfer of 10-500 Robux; the recipient gets 90%, the game 10%, Roblox 0%. Only Roblox Plus subscribers can send. Transfer limits for 2-step-verified accounts: 5,000 Robux a day, 10,000 a month. **[Roblox]** https://devforum.roblox.com/t/update-on-roblox-plus-transfers-and-community-gifting/4637912 (15 May 2026, updated to 4 Dec 2026); https://create.roblox.com/docs/production/monetization/roblox-plus
- **Cross-game sales of passes and products are disabled** from 30 May 2026. **[Roblox]** https://create.roblox.com/docs/production/monetization/developer-products

### 1.2 Cashing out: DevEx, the new Wallet, and what you actually keep

- **DevEx rate:** 10,000 Robux = $38, so $0.0038 per Robux. Minimum 30,000 earned Robux, age 13+. **[Roblox]** https://create.roblox.com/docs/production/earn-on-roblox (Dec 2026)
- The rate was raised 8.5% (from $0.0035) at RDC in September 2025. **[Roblox, reported]** https://www.businesswire.com/news/home/20250905587466/en (5 Sep 2025, seen in search results); **[Third party]** https://www.techtimes.com/articles/326712/20260904/roblox-creator-economy-paid-444m-non-tech-communities-bookings-now-falling.htm (4 Sep 2026)
- **A 42% higher rate ($0.0054 per Robux)** applies from 8 June 2026 to spend by age-checked US players aged 18+ in eligible games. Roblox ties it to games "utilizing R15 avatars" and frames it as a reward for "novel games". **[Roblox]** https://about.roblox.com/newsroom/2026/04/roblox-fuels-high-fidelity-games-over-18-players-increases-qualifying-devex-rate-42 (30 Apr 2026); rate figure confirmed in https://devforum.roblox.com/t/introducing-roblox-wallet-and-card-get-paid-faster/4865505. **[Third party]** https://www.tubefilter.com/2026/05/01/roblox-hikes-developer-earnings-by-42-but-only-if-they-make-games-aimed-at-adults/ (1 May 2026)
- **Roblox Wallet** started rolling out on 3 Dec 2026 to US creators aged 18+ who are sole proprietors (no groups or LLCs yet). It pays cleared earnings in USD every business day at the same rates ("$0.0038 per Robux, or $0.0054 on eligible US 18+ sales"). Roblox says: "We'll transition away from DevEx in mid-2027 in the US." International and 13+ access are planned for 2027. **[Roblox]** https://devforum.roblox.com/t/introducing-roblox-wallet-and-card-get-paid-faster/4865505 (11 Sep 2026, updated 3 Dec 2026)
- **What share of a player's dollar reaches the developer.** A player pays about $0.0125 per Robux (roughly 1,000 Robux for $10). **[Third party]** TechTimes, 4 Sep 2026 (link above). TechTimes calls the creator share "about 30 cents per dollar", but that ignores the 30% marketplace cut. **[Inference]** With the cut: 0.70 x $0.0038 / $0.0125 = about **21 cents per dollar** of Robux spent in your game at the standard rate, or about 30 cents on eligible US 18+ spend. TechSpot's "roughly a quarter" is in the same range (seen in search summary only).
- **[Inference] Worked examples at the standard rate:** a 99-Robux sale = $0.26; 199 Robux = $0.53; 399 Robux = $1.06; 1,999 Robux = $5.32. To earn $1,000 a month you need about 376,000 Robux of sales, for example about 1,890 sales at 199 Robux.

### 1.3 Engagement-based money: Creator Rewards (replaced Premium Payouts)

- Engagement-Based Payouts (the old "Premium Payouts") and the Creator Affiliate programme ended on 24 July 2025 and were replaced by **Creator Rewards**. **[Roblox]** https://devforum.roblox.com/t/introducing-creator-rewards-earn-more-by-growing-the-community/3777628 (24 Jun 2025); https://create.roblox.com/docs/creator-rewards (Dec 2026)
- **Daily Engagement Reward:** 5 Robux per "Active Spender" per day, if they spend 10+ minutes in your game and it is one of the first three games they open that day. No extra for more time. An Active Spender is someone who spent at least $9.99 on Robux or subscriptions in the last 60 days. **[Roblox]** same two links
- **Audience Expansion Reward:** 35% of the first $100 a new or returning user (away 60+ days) spends anywhere on Roblox in their first 60 days, if they came through your share link, or through a direct link or name search with your game as their first session of the day, and played 10+ minutes. Your game must average 100+ DAU. **[Roblox]** https://create.roblox.com/docs/creator-rewards
- Rewards are held for 60 days before they count as earned. **[Roblox]** same link
- Some small developers said their income fell after the switch. **[Third party, anecdote]** https://devforum.roblox.com/t/shorten-the-hold-period-of-engagement-payouts-or-restore-the-old-premium-payouts-system/3956591 (seen in search summary)
- **[Inference]** An idle game that people open first thing each day and leave running for 10 minutes fits the Daily Engagement Reward well: one qualifying spender who checks in daily is worth up to about 150 Robux a month before they buy anything.

### 1.4 Roblox Plus (replaced Premium on 30 April 2026)

- $4.99 a month; replaced the three Premium tiers. **[Third party]** https://tubefilter.com/2026/04/13/roblox-plus-creator-payouts (13 Apr 2026)
- Subscribers get 10% off eligible in-game purchases for two months, then 20%. Roblox pays for the discount; the creator earns the same as on a full-price sale. Prices must be read live from MarketplaceService, not hard-coded. **[Roblox]** https://create.roblox.com/docs/production/monetization/roblox-plus (Dec 2026)
- A game that shows the Plus sign-up prompt earns up to 750 Robux per new subscriber (250 a month for three months, 60-day hold). **[Roblox]** same link
- "Plus Days" (3-7 Dec 2026) gave non-subscribers a free temporary Plus with 10% off, funded by Roblox. **[Roblox]** https://devforum.roblox.com/t/introducing-plus-days-december-3-7/5012637 (2 Dec 2026)

### 1.5 Ads

- **Rewarded video.** Open to any public, unrestricted game with 2,000+ unique monthly visitors; creator must be 13+, ID-verified, with 2-step verification, and the maturity questionnaire approved. **[Roblox]** https://create.roblox.com/docs/production/promotion/rewarded-video-ads (Dec 2026); https://devforum.roblox.com/t/rewarded-video-ads-are-now-available-to-all-ads-eligible-creators/4063278 (11 Nov 2025, updated 18 Feb 2026)
- Rules: the player must choose to watch; the reward must be stated before; the reward must be a developer product you normally sell for Robux; it "must not be randomized items", must not be Robux, and must not inflate currency or unbalance the economy; you cannot force an ad as a progress gate. **[Roblox]** rewarded-video-ads docs page above
- **Only users 13 and older see rewarded ads.** **[Roblox]** https://devforum.roblox.com/t/more-creators-can-now-use-rewarded-video-ads/3838678 (24 Jul 2025). The March 2026 advertising policy repeats it: "Rewarded Advertising formats will not be allowed for under 13". **[Roblox]** https://devforum.roblox.com/t/new-advertising-policies-standards/4527365 (20 Mar 2026)
- **Typical earnings:** Roblox said "In the first few months we expect Rewarded Video to make up to 3% of your earnings as we scale", with a longer-run aim of 5-10% from all ad products. It publishes no rate per view. **[Roblox]** https://devforum.roblox.com/t/more-creators-can-now-use-rewarded-video-ads/3838678 (24 Jul 2025). Third-party guesses of $5-15 per 1,000 views exist but are **weak** (rolearn.dev, seen in search summary only).
- Since 4 May 2026 home-made rewarded ad systems are banned; only Roblox's native format is allowed. **[Roblox]** https://devforum.roblox.com/t/new-advertising-policies-standards/4527365
- **Immersive ads (billboards, portals).** Same 2,000-visitor and ID rules. Ads sit on 3D block parts between 8x4.5 and 32x18 studs, or on a 3D portal model; payment depends on the ad filling part of the 3D view. Paid on the 25th of the following month. **[Roblox]** https://create.roblox.com/docs/production/monetization/immersive-ads (Dec 2026). **[Inference]** A UI-only game has no 3D world for these, so billboards and portals are effectively unavailable; the docs do not mention any 2D placement.
- **Pre-roll video ads** ("coming soon", announced at RDC 11 Sep 2026): short skippable ads while a game loads, no code needed, revenue shared, not shown to Plus subscribers. **[Roblox]** https://devforum.roblox.com/t/rdc26-what-we-announced/4865880 (11 Sep 2026). Share and rates: not found.
- **Buying ads to earn.** Roblox says over 1,200 games ran "Earnings" campaigns, and nearly two in three games that reinvested up to 4% of earnings got back more than they spent. The footnote limits this to games with ARPU of 6 Robux or more in the first half of 2026. **[Roblox]** https://devforum.roblox.com/t/ads-manager-rdc-recap-earnings-roas-reporting-incrementality/4909790 (2 Oct 2026)

### 1.6 New in 2025-2026: shop plumbing and pricing tools

- **Shop (automatic personalised storefront).** Roblox builds a Shop from your passes and products and published it to players automatically on 7 July 2026. It has personalised "Top Picks", categories and search. An optional global Shop button sits by the top bar (off by default); `MarketplaceService:OpenShop()` opens it from your own UI. Developer products created after 7 July 2026 default to "Not Listed". Only result quoted: Steal a Brainrot saw "over 5% increase in Robux spend per user". **[Roblox]** https://devforum.roblox.com/t/introducing-shop-a-personalized-in-game-storefront/4701505 (24 Jun 2026, updated to 22 Sep 2026)
- **Items sold outside the game.** Listed passes and products can appear on the game's details page, the home page, search results and the page shown after someone buys Robux. Developer products need a correct `ProcessReceipt`. **[Roblox]** https://devforum.roblox.com/t/players-can-now-find-in-game-items-outside-your-game/4888425 (22 Sep 2026)
- Passes promoted on the Buy Robux page must cost more than 49 and less than 801 Robux, need a thumbnail, and "can't grant paid random items". **[Roblox]** https://create.roblox.com/docs/production/monetization/passes (Dec 2026)
- **Roblox-funded discounts** on passes and developer products, shown in the Shop with a banner and notification; the creator is paid on the full price. No results published. **[Roblox]** https://devforum.roblox.com/t/roblox-provided-discounts-on-in-game-items/4861443 (9 Sep 2026)
- **Pass free trials.** A player can try a pass for one session (minimum one hour), once per pass, started from the Shop. Off by default for new passes. No conversion numbers published. **[Roblox]** https://devforum.roblox.com/t/introducing-pass-free-trials/4995943 (18 Nov 2026, updated 2 Dec 2026)
- **Refund webhook.** Roblox can now notify you when a purchase is refunded or charged back. Pass ownership is revoked automatically; for developer products "you have to remove the benefits from the player's save data" yourself. **[Roblox]** https://devforum.roblox.com/t/new-transaction-refunded-webhook-notifies-when-a-purchase-is-cancelled/4890339 (23 Sep 2026)
- **Regional pricing.** Roblox sets lower prices in lower-income regions from your default price, never more than 70% below it. On by default for passes, opt-in for developer products, always on for Robux subscriptions. **[Roblox]** https://create.roblox.com/docs/production/monetization/regional-pricing (Dec 2026). Launched for passes in April 2025: https://about.roblox.com/newsroom/2025/04/roblox-launches-regional-pricing-for-in-experience-items
- **Managed Pricing** (15 June 2026) merges regional pricing and price optimization. New games and new items are enrolled automatically, with per-item opt-out. It runs a price test at least every 90 days (a small group sees different prices for about three weeks) and only keeps a new price if total revenue went up. Roblox's claimed results: regional pricing gave "a 4-10% average increase in overall Robux spend" and 43-52% more pass purchases in discounted regions (top 2,500 games, Jan-Dec 2025); price optimization grew eligible creators' earnings 4% on average; Slap Battles saw over 15%. Full benefits need enough sales volume; no number given. **[Roblox]** https://devforum.roblox.com/t/managed-pricing-one-system-for-better-pricing-and-earnings-growth/4684738 (15 Jun 2026)
- The older price-optimization tool required 60,000 transactions in 30 days. **[Roblox, older]** https://devforum.roblox.com/t/introducing-price-optimization-find-the-best-prices-for-in-experience-items-and-passes/3186081 (2024; seen in search summary). The current threshold: not found.
- **Discovery now weighs monetization.** Roblox says Home recommendations reward games with strong retention and games "where players find value in their purchases"; a game with strong retention should work on monetization next, one with weak retention on core gameplay. No thresholds given. **[Roblox]** https://devforum.roblox.com/t/boost-your-discovery-by-building-games-people-want-to-play/4779042 (6 Aug 2026)
- **2D support** (late 2026): orthographic camera, animated images, sprite-sheet import, UI blur and gradients. **[Roblox]** https://devforum.roblox.com/t/rdc26-what-we-announced/4865880 (11 Sep 2026)

### 1.7 The size of the pie right now

- Roblox Q3 2026: bookings $1.7 billion, **down 12%** year on year; daily active users 138 million, down 9%; monthly unique payers about 30 million, **down 16%**; bookings per payer up 5%. Roblox blames comparison with the 2025 surge. **[Third party reporting Roblox results]** https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/ (29 Oct 2026)
- Creators earned about $1.7 billion through DevEx in the 12 months to June 2026, up about 50%. **[Roblox]** https://devforum.roblox.com/t/rdc26-what-we-announced/4865880
- Over 42,000 creators are in DevEx; the median one received about $1,500 in those 12 months. **[Roblox]** https://about.roblox.com/newsroom/2026/09/global-impact-of-creation-on-roblox (Sep 2026)
- The top 10 creators averaged $65.7 million, the top 100 $10.8 million, the top 1,000 $1.4 million. **[Third party, press coverage of RDC figures; seen in search summary]** https://www.dexerto.com/roblox/robloxs-top-creators-average-65-7-million-a-year-but-most-make-far-less-3408675/ ; https://www.ibtimes.co.uk/roblox-top-creators-devex-payouts-2026-1819403
- "85% of developers earn under $100 a month" is quoted by TechTimes from rolearn.dev with no method. **[Third party, weak]**

---

## 2. Benchmarks

### 2.1 What Roblox's own dashboard shows

- Definitions: conversion rate = "Percent of daily active users who are also paying users"; ARPPU = average revenue per paying user; ARPDAU = average revenue per daily active user. **[Roblox]** https://create.roblox.com/docs/production/analytics/monetization (Dec 2026)
- The dashboard compares your ARPPU, ARPDAU and conversion rate with "games with similar players" (or your genre, or all games) and shows the **50th to 90th percentile range**. Comparison games need at least 100 DAU. **[Roblox]** https://create.roblox.com/docs/production/analytics/analytics-dashboard (Dec 2026)
- Roblox does not publish those benchmark numbers anywhere public. You only see them once your own game has data. **Public genre benchmarks for payer conversion, ARPPU or ARPDAU (simulator, incremental, anime, gacha): not found.**
- Roblox's reading of the numbers: high conversion with low ARPPU means players buy one thing and stop; high ARPPU with low ARPDAU means revenue comes from a small group. It suggests "welcome offers and discounts for first-time buyers" to lift conversion and a range of price points to lift ARPDAU. **[Roblox]** monetization analytics page above

### 2.2 Third-party numbers

- **GameAnalytics 2025 Roblox report** (games using the GameAnalytics SDK, data Jan 2023 to Jul 2025; page updated 24 Aug 2026). **[Third party]** https://www.gameanalytics.com/reports/2025-roblox-report
  - Game-level ARPPU per day, by the game's average session length (25th / 50th / 75th / 90th percentile): 7-12 minute sessions $0.45 / $0.77 / $1.28 / $1.87; 13-18 minutes $0.78 / $1.21 / $1.94 / $3.30; 25+ minutes $1.70 / $2.12 / $2.82 / $6.40.
  - Day-1 retention median: 6.2% (4-6 minute sessions), 7.9% (7-12), 10.2% (13-18), 11.5% (19-24), 10.8% (25+). Top 10% of 25+ minute games: 18.9%.
  - Day-7 retention median: 0.9% to 1.8%. Top 10% of 25+ minute games: 5.9%.
  - The report gives no payer conversion rate, no ARPDAU and no genre split.
- **Platform-wide ratio:** about 30 million monthly payers against 138 million daily users in Q3 2026 (GamesBeat link above). **[Inference]** This mixes a monthly count with a daily one, so it is not a conversion rate, but it shows paying is common across Roblox as a whole; a single game sees a small slice of it.
- **Older derived figure:** about 1.5% of daily users paid on a given day in 2021 (678,000 daily payers over 45.5 million DAU, from Roblox's 10-K). **[Third party, old]** https://naavik.co/digest/roblox-developer-unit-economics/ (24 Jul 2022)
- **[Inference] Rough platform average payout:** $1.7 billion a year to creators over roughly 130-140 million daily users is about 3-4 US cents per daily user per day, across all games, heavily skewed to the top. A new game should expect less until proven otherwise.
- **Starter packs:** Roblox's starter-pack guide reportedly cites "industry benchmarks of 2-10% on average" revenue gain. I saw this only in a search summary; the page (https://create.roblox.com/docs/production/game-design/starter-pack-design) now redirects to an index and I could not read it.

---

## 3. What actually sells in the top games

### 3.1 Method

- **[Roblox API]** On 13 Dec 2026 I pulled Roblox's public Top Earning chart and, for 20 games on or recently on it, every pass and developer product marked for sale, with default (non-regional) prices.
  - Chart: https://apis.roblox.com/explore-api/v1/get-sort-content?sortId=top-earning (same list as https://www.roblox.com/charts)
  - Passes: `https://apis.roblox.com/game-passes/v1/universes/{universeId}/game-passes?passView=Full&pageSize=100`
  - Products: `https://apis.roblox.com/developer-products/v2/universes/{universeId}/developerproducts?limit=100`
- Caveats: "for sale" in the catalogue does not prove the item is on screen today (old seasonal bundles stay listed); durations and odds are only known when the description says so; Grow a Garden has more than 1,500 products and I read the first 1,500.
- Top Earning chart positions that day (US, desktop): 1 Adopt Me, 2 RIVALS, 3 Blox Fruits, 4 Anime Pixel Legends, 5 Anime Adventures, 7 Fisch, 8 Anime Crusaders X, 11 Pet Simulator 99, 12 Super Power Training Simulator, 18 Toilet Tower Defense, 21 Sol's RNG, 24 Anime Reborn, 25 Steal An Egg, 27 Bee Swarm Simulator, 34 Anime Champions X, 43 Anime Card Clash, 45 Roll a Username, 80 Steal a Brainrot. Grow a Garden and Anime Vanguards (now "Vanguards: Embers of Justice", about 1,400 players) were not in the top 93.

### 3.2 Game by game (all prices in Robux, **[Roblox API]**, 13 Dec 2026)

**Anime Pixel Legends** (universe 10774764208; turn-based anime gacha RPG, created 5 Nov 2026, #4 top earning, about 570,000 players online). The closest comparison I found to a turn-based anime gacha game.
- Passes: Skip Summon Animation 99; Instant Crest Roll 99; 2x Speed (battle speed) 149; Bigger Bag 149; More Pet Storage 149; VIP 199 ("+25% gems from playing, a daily gift of 500 gems, and a gold VIP tag next to your name in chat and in raids"); 2x Drops 399.
- Paid gems: 300 for 79; 900 for 199; 2,000 for 399; 5,500 for 999. Paid gems buy a "PAID x10 summon (100x luck)".
- Bundles: Starter Bundle 99 ("One per account"); Hero 499; Legend 1,499; Tempest 1,599; Abyssal Frost 1,999.
- Small conveniences: Skip Incubation 28; Revive 49; Guild Boss Reset 100; capsule tokens 49 / 399 for 10.
- Skins 399 and 599. Every pass, bundle and skin has a matching "Gift" product at the same price.
- Whole catalogue: 45 items, median price 399, top price 1,999.

**Roll a Username** (universe 10777301850; genre "Simulation / Idle", created 17 Nov 2026, #45 top earning with only about 2,800 players online). An idle RNG game with offline earnings, an upgrade tree and prestige: structurally close to the planned game.
- Server luck, each "Everyone in your server gets N x luck for 15 minutes": 2x 49; 4x 99; 8x 199; 16x 399; "+15 min of 16x Server Luck" 299.
- Permanent boosts: 2x Luck, 2x Money, 2x Speed, +1 Roll, Auto Merge at 149 each; 3x versions 299; Secret Finder 349; VIP 399 (badge over head and on leaderboards, x1.25 luck); Universal Game Pass 1,999 ("Every permanent item in the shop, now and in the future").
- Consumables: 15-minute potions 5 to 25; luck tickets 15 (x100) to 399 (x10,000); guaranteed-rarity tickets 19 / 59 / 199.
- Time skips priced by the player's own earning rate: "15 minutes of money" 29; 30 minutes 49; 1 hour 89; 10 hours 699. "2x Offline Money" 9.
- Starter Pack 29: "One time only, during your first hour". Pro Pack 399; Dev Pack 1,499; Admin Pack 499 ("Only during Admin Abuse").
- Quest skips 9 / 19 / 39 / 79; "Buy All" upgrade-tree buttons 29 to 249; extra daily spin 25; donations 10 to 1,000 ("You don't get an item for it").
- Median price 99.

**Sol's RNG** (universe 5361032378; #21 top earning, about 44,000 online).
- Passes: Merchant Teleporter 40; Starter Pack 49; Invisible Gear 80; Quick Roll 100 ("roll instant (skip rolling animation)"); VIP 249 (x1.2 final luck, x1.2 quest reward, VIP tag); VIP+ 350 (auto item collection, chat tag, leaderboard title); RNG Premium Pass Season X 499.
- Seasonal and update packages in steps: 150 / 250 / 450 / 750, or 199 / 499 / 799, or 299 / 499 / 799. Some descriptions print the odds of contents, for example "x8 Potion of Bound (40.5%)".
- Nearly every item has a "[Gift]" twin. Donations 10 to 10,000. Products named "Reroll [AD]", "Quick Roll [AD]" and "Double Auto Ingredient [AD]" exist, which look like rewarded-ad rewards. **[Inference]**

**Pet Simulator 99** (universe 3317771874; #11 top earning, about 85,000 online).
- Passes: Auto Farm 175; Lucky (+200% egg luck) 275; Auto Tap 350; +15 Pets 375; VIP 400; +15 Eggs 625; Daycare Slots 625; Ultra Lucky (+500%) 800; Magic Eggs 1,200; Super Shiny Hunter 1,600; Super Drops 2,400; Double Stars 2,400; Huge Hunter 3,250.
- Starter Pack 79, Expert Starter Pack 399, Ultimate Starter Pack 799 ("Incredible one-time deal!").
- "Zone N Offer" products tied to progress, from 4 to 1,690 Robux, several marked "Zone offer price test arm" at different prices for the same zone (Zone 45: 15, 29 and 99). **[Inference]** The studio shows an offer when a player reaches a zone and A/B tests its price.
- Exclusive egg packs from 100 up to 32,000 (400 eggs). "The Forever Pack" in 13 steps from 50 to 8,000, each with a "(Discounted!)" twin.

**Steal a Brainrot** (universe 7709344486; #80 top earning, about 115,000 online; the biggest hit of late 2025).
- Passes: 2x Money 299; VIP 375; Admin Commands 7,999.
- Server luck: 2x 249; 4x 999; 8x 2,999 (duration not in the catalogue). Fuse-machine luck 4x 499, 6x 999, 8x 1,999.
- Lucky blocks (random): Mythic 175; Brainrot God 399; Secret 1,499; +3 Secret 4,497; +8 Secret 11,992.
- Wheel spins 99 / 199 for 3 / 499 for 10, with "DISCOUNT" single spins at 49.
- Timer skips per egg 19 / 49 / 99 / 199; "Craft Now" 49 to 299; "Reveal Now" 199; "Recover" 49 to 499.
- Cash packs 59 / 379 / 659 / 1,249 / 2,499; Starter Pack 189; gear 199 to 999. Most items have "[GIFT]" twins.

**Blox Fruits** (universe 994732206; #3 top earning, about 444,000 online; the pirate-anime reference point).
- Passes: Fast Boats 350; 2x Boss Drops 350; 2x Mastery 450; 2x Money 450; Dark Blade 1,200; Fruit Notifier 2,700.
- **Permanent fruits sold directly, not by chance:** Rocket 50, Spin 75, Bomb 220, Flame 550, Ice 750, Light 1,100, Rubber 1,200, Magma 1,300, Quake 1,500, Buddha 1,650, Phoenix 2,000, Dough 2,400, Kitsune 4,000, Dragon 5,000.
- Random Fruit 900; Change Race (Random) 90; +1 Fruit Storage 400; EXP boosts 25 (15 minutes), 99 (1 hour), 450 (6 hours), 850 (12 hours), 1,499 (24 hours); fragments 75 to 1,499; stat reset 75; aura colours 88 to 499. Passes have "[GIFT]" twins.

**Anime Card Clash** (universe 6682487255; roll-cards incremental simulator, #43 top earning).
- Passes: VIP 399; Battlepass 449-450; +1 Battle Speed 599; 25% Exploration Speed Reduction 799.
- Server items: +1 Server Luck 149; +10 Server Luck 1,189; Server Restock 549; Personal Restock 149.
- "Instant Roll" packs: 50 cards 49; 5,000 for 190; 100,000 for 1,359; 250,000 for 2,129.
- "Finish Now" for four training buildings 249 each; exploration speed-ups 39 (1 hour) to 339 (12 hours); luck jugs from 9.
- Milestone offers: "5 Million Roll Threshold Bundle" 1,500 up to "1.5 Billion Roll Threshold Bundle" 9,889 ("Special offer for reaching 1,500,000,000 lifetime rolls. One purchase per account").
- Whale bundles: 19 different bundles at 2,895 and 31 at 8,698. Starter Bundle 129. 118 of 285 products are gift versions.

**Anime Champions X** (universe 10778033190; created 20 Nov 2026, #34 top earning).
- Passes: Auto Attack 65; Lucky (2x summon luck) 99; Extra Storage 149; 2x Battle XP 299; VIP 349 ("10% off every summon, and a gold [VIP] tag in chat"); 2x Gold 399; Season Premium Pass 399-499; Mega Storage 499; Shiny Hunter 999; Super Lucky 2,499.
- Starter Pack 99 ("One per player"); one-per-player bundles at 199 and 499; gems 99 / 399 / 999 / 2,499; season tier skips from 79 for one to 1,179 for 24.

**Trait rerolls in the anime tower-defence games** (the nearest thing to "reroll packs"):
- Anime Crusaders X: Trait Reroll 49; x10 449 (8% cheaper each); x50 1,799 (27% cheaper); x100 2,999 (39% cheaper). VIP 299 ("20% Off Summons"); Shiny Hunter 1,299; Unit Storage +100 for 99.
- Anime Adventures: Trait Reroll 129; x10 999 (23% cheaper); x50 4,500 (30% cheaper). Starter Bundle 999.
- Anime Reborn: 10 Trait Rerolls 999; 200 for 11,999.
- Percentages are my arithmetic. **[Inference]**

**Grow a Garden** (universe 7436755782; 1,408 products read; the biggest hit of mid-2025).
- No passes for sale. Everything is a developer product: Starter Pack 99; Restock Shop 79; Auto Restock 79; Expand Garden 99; extra pet slots 249 / 399 / 799 / 1,699; "START X1 PARTY" 199; Season Pass 749.
- About 150 different "Skip ..." products: skip quest 49-99, skip crafting 39, skip incubator by rarity 29 / 149 / 299, "Skip All" 230 to 1,699.
- Egg and crate packs in 1 / 3 / 10 steps (149 / 429 / 1,249; 199 / 575 / 1,699). Most common prices: 199, 149, 179, 1,699, 119.
- Third-party context: the seed shop "rotates every 5 minutes"; no prices or revenue given. **[Third party, weak]** https://www.maxpowergaming.co/post/inside-the-monetization-playbook-of-roblox-s-biggest-hit (24 Jul 2025). It reportedly made $12 million in May 2025. **[Third party, seen in search summary]** https://www.calcalistech.com/ctechnews/article/dj4lxef8r

**Super Power Training Simulator** (universe 767752328; a 2018 training simulator, #12 top earning).
- Starter Packs at 9, 19 and 49. Timed VIP sold as products: 1 week 400, 1 month 800, 3 months 1,500. Token packs 100 to 5,000 with "x2 for VIP". Passes 799 and 1,599. Every product has a "Gift" twin.

**Steal An Egg** (universe 10563114921; created 25 Jul 2026, about 1.08 million online, #25 top earning).
- Passes: X2 Money 299; X2 Growth Speed 467. "Sample Packs" at 1 Robux. "Instant Hatch" priced by time left: 9 (up to 15 minutes), 39 (2 hours), 99 (4 hours), 299 (12 hours). Limited eggs 99 / 249 for 3 / 799 for 10 / 3,499 for 50. Luck boosts 49 / 99 / 199. Dragon Pass 1,999. Advent "day missed" catch-ups 19 to 129.

### 3.3 Which item types appear in nearly every top game

**[Roblox API + my counting]** Out of the 20 games (keyword matching on names and descriptions, so treat as approximate):

| Item type | Games selling it |
|---|---|
| Currency packs | 20 / 20 |
| Gift versions of items | 18 / 20 |
| Seasonal or limited bundles | 17 / 20 |
| Timer skips / instant / "finish now" | 16 / 20 |
| Starter pack or starter bundle | 15 / 20 |
| Random items for Robux (eggs, crates, spins) | 15 / 20 |
| Cosmetics, titles, name tags, skins | 15 / 20 |
| VIP pass | 14 / 20 |
| Luck (permanent or timed, personal) | 14 / 20 |
| Storage / slots | 14 / 20 |
| 2x money / XP / drops | 12 / 20 |
| Rerolls (trait, quest, shop) | 11 / 20 |
| Season or battle pass | 9 / 20 |
| Auto features (auto farm, auto roll) | 6 / 20 |
| Revive / continue | 5 / 20 |
| Server-wide luck or restock | 3 / 20 |
| Donations | 3 / 20 |

Trading: Anime Pixel Legends and Roll a Username advertise trading and an auction house in their descriptions. I did not check the others.

### 3.4 How offers are worded

**[Roblox API]** Phrases found in live product descriptions: "One per account", "One per player", "One time only, during your first hour", "Limited to 50 players!", "Only during Admin Abuse", "Incredible one-time deal!", "(Discounted!)", "DISCOUNT", "(90% Discount)", "[Black Friday]", "RESTOCK".

**[Inference]** Several of these sit close to what Roblox's guidelines now call unfair (permanent "discounted" twins, very short windows). See section 5.2.

---

## 4. Price points

### 4.1 Which prices are common

**[Roblox API + my counting]** 5,454 for-sale items across the 20 games:

- **75% of prices end in 9** (4,080 items); 15% end in 0; 5% end in 5.
- Price points used by the most games: **99 and 199** (17 of 20 games each); **399** (16); **49, 149, 249, 499** (15 each); **299, 799** (14); **999, 1,499** (13); 699 (12); 599, 1,999 (11).
- Median price per game runs from 99 (Roll a Username) and 199-249 (Steal a Brainrot, Steal An Egg, Grow a Garden) through 350-499 (Sol's RNG, Blox Fruits, Anime Pixel Legends, Pet Simulator 99, Anime Champions X) to 800-1,999 (the older anime tower-defence games).

### 4.2 Why these numbers

- An authoritative explanation: not found.
- **[Roblox]** One hard anchor: passes promoted on the Buy Robux page must cost more than 49 and less than 801 Robux. https://create.roblox.com/docs/production/monetization/passes
- **[Inference]** Players buy Robux in fixed packs (about 1,000 Robux for $10 per TechTimes), so prices just under a round number feel like "less than one pack", and the 9-ending is ordinary shop pricing. The clustering at 49-499 suggests most games aim their everyday items at what a player has left from a small Robux purchase.

### 4.3 First-purchase offers

**[Roblox API]** Starter pack prices: Stand-out cheap ones are Super Power Training Simulator (9, 19, 49), Roll a Username (29), Sol's RNG (49), Pet Simulator 99 (79), Adopt Me (89). Then Anime Pixel Legends, Anime Champions X, Grow a Garden, Fisch, Anime Reborn's "Rising Star Bundle" (all 99), Anime Card Clash (129), Steal a Brainrot (189), Toilet Tower Defense (299). The older anime tower-defence games charge 999. Steal An Egg has "Sample Packs" at 1 Robux.

**[Inference]** The newer the game, the cheaper its first offer; 12 of the 16 starter offers I found cost 129 or less.

### 4.4 Bundles and ladders

**[Roblox API]**
- Three to five steps is the norm: Sol's RNG 150 / 250 / 450 / 750; Anime Pixel Legends 99 / 499 / 1,499 / 1,999; Steal a Brainrot cash 59 / 379 / 659 / 1,249 / 2,499; egg packs x1 / x3 / x10 at about 1 / 2.5-3 / 8 times the single price.
- Bulk discount on rerolls: 8-23% off for 10, 27-30% off for 50, about 39% off for 100 (section 3.2).
- Server luck ladders: 49 / 99 / 199 / 399 for 2x / 4x / 8x / 16x over 15 minutes (Roll a Username); 249 / 999 / 2,999 for 2x / 4x / 8x (Steal a Brainrot); 149 for +1 and 1,189 for +10 (Anime Card Clash).
- Timer skips are priced by time remaining, starting under 30 Robux (Steal An Egg 9 to 299; Grow a Garden incubators 29 / 149 / 299; Steal a Brainrot 19 to 199).
- VIP: 199 (Anime Pixel Legends), 229 (Toilet Tower Defense), 249 (Sol's RNG), 299 (Anime Adventures, Anime Crusaders X, Anime Reborn, Vanguards), 349 (Anime Champions X), 375 (Steal a Brainrot), 399 (Anime Card Clash, Roll a Username), 400 (Pet Simulator 99), 480 (Adopt Me).
- Battle or season pass: 399-499 in the newer games (Anime Champions X, Sol's RNG, Anime Card Clash), 749-799 in Grow a Garden and the anime tower-defence games, 1,999 in Steal An Egg. Tier skips from 39-100 each.
- Storage: +50 or +100 unit slots for 99-149; Blox Fruits +1 fruit storage 400; Grow a Garden pet slots rising 249 / 399 / 799 / 1,699.
- Skip-animation or quick-roll pass: 99 (Anime Pixel Legends), 100 (Sol's RNG).

### 4.5 Developer data on what converts

- Published developer conversion data by price: **not found.**
- **[Roblox API + Inference]** Pet Simulator 99 runs price-test arms on its progress offers (same zone offered at 15, 29 and 99). That shows a top studio tests prices; it does not show which price won.
- **[Roblox]** Managed Pricing will run such tests for you, typically three weeks, and only keeps a price that raises total revenue (section 1.6).
- **[Roblox]** Lower regional prices raised pass purchases 43-52% in discounted regions (section 1.6).

---

## 5. Roblox rules that limit monetization

### 5.1 Paid random items (the gacha rule)

- **What counts.** Any item bought with Robux, "directly or indirectly", that gives a random outcome. Indirect includes in-game currency, keys, "re-roll tokens" and spin tickets bought with Robux. Named types: capsule items (eggs, chests, wheels), enhancement items, combination items, and **probability modifiers: luck boosts, pity systems, rate-up scrolls**. A bundle that contains one random item is treated as a random item as a whole. **[Roblox]** https://create.roblox.com/docs/production/monetization/paid-random-items (Dec 2026); https://devforum.roblox.com/t/clarifying-requirements-for-paid-random-items/4654622 (26 May 2026)
- **What is exempt.** Randomness reached only through play or earned currency: a chest that "can only be opened through gameplay or earned currency" is not covered. **[Roblox]** DevForum post above
- **Odds disclosure.** Before purchase, show every possible outcome and its "actual numerical odds", as percentages that add up to 100% (rounding allowed with a disclaimer). A long list can sit behind a button labelled "Info" or "Details"; a bare (i) icon is not enough. If a player can only get an outcome once, the remaining odds must update for that player. **[Roblox]** paid-random-items page
- **Luck boosts.** Their effect must be stated numerically before purchase, and while one is active the displayed odds must update live to the player's true odds. **[Roblox]** same page and DevForum post
- **No empty outcomes.** "There cannot be an outcome where the user simply loses their payment." **[Roblox]** DevForum post, 26 May 2026
- **Country restrictions.** The game must call `PolicyService:GetPolicyInfoForPlayerAsync()` and check `ArePaidRandomItemsRestricted`. For restricted players you must hide or remove the item, or offer a non-random alternative (an earnable path, a fixed disclosed order, or a direct purchase), or block the purchase. A separate flag, `IsPaidItemTradingAllowed`, governs trading of paid items. Roblox says not to hard-code countries because the list is set centrally and changes. **[Roblox]** paid-random-items page; DevForum post
- **Which countries.** Roblox's 26 May 2026 post names Australia, Belgium, the Netherlands, the United Kingdom and Brazil as regulated markets to test. Australia: all users, since 20 Sep 2024. **[Roblox]** https://devforum.roblox.com/t/update-on-paid-random-items-restriction-for-australian-users/3153602 (10 Sep 2024). UK: under-18s, since August 2024. **[Third party, community wiki, seen in search summary]** Brazil: under-18s from 17 Mar 2026 and unverified adults from 31 Mar 2026 (quoted in a search summary as a Roblox announcement; I could not open the Roblox page, which returned 403). The law behind it is Brazil's Digital ECA. **[Third party]** https://www.pocketgamer.biz/brazil-bans-loot-boxes-for-under-18s-in-online-child-safety-measure
- **Why it tightened in 2026.** Roblox rewrote the policy to meet South Korea's odds-disclosure law and applied it worldwide. **[Third party]** https://www.techtimes.com/articles/319148/20260626/koreas-loot-box-rules-push-roblox-disclose-item-odds-worldwide.htm (26 Jun 2026)
- **Enforcement.** A moderation notice, possible removal of the game and account suspension; appeals are reviewed by a human. If a game declares paid random items in the questionnaire but does not use the API, it becomes unavailable to the affected users. **[Roblox]** DevForum posts above
- **Ads and promotion.** Rewarded-ad rewards "must not be randomized items"; passes promoted on the Buy Robux page cannot grant paid random items. **[Roblox]** sections 1.5 and 1.6

### 5.2 Misleading or pressuring purchase prompts

All quotes **[Roblox]** https://create.roblox.com/docs/production/monetization (Dec 2026), under "Presenting products" and "Promoting to global audiences":

- "if you offer discounts, they must be genuine and fair"
- "A discount is not genuine if an item is always "on sale" for the same amount of Robux."
- "A discount is not fair if it's only offered for a very short time, pressuring users to make a purchase as quickly as possible."
- "Users must never be misled, confused, or pressured into purchases in ways they did not intend"
- "Don't claim that a subscription or item is almost out of stock or only available for a short time if it isn't true."
- "Don't use a countdown timer that isn't accurate or automatically restarts for the same item."
- A "deal of the day" shown every login that never stops being available is called "a false sense of urgency".
- "avoid using pushy or urgent messages when interacting with minors". Wording to avoid: "GET IT NOW", "LAST CHANCE, ACT NOW", "BUY BEFORE IT'S GONE!". Suggested instead: "View Item", "See Price", "Open Shop".
- "all developers need to be transparent with any chance-based monetization and use these mechanics responsibly."

Also **[Roblox]** Community Standards (https://about.roblox.com/en-au/community-standards, 2026): prohibited are "Deceptive, sensational, duplicative, or otherwise misleading content or metadata" used to drive monetization, and "removing functionality for buyers without proper notice".

When these presentation rules were added to the docs: not found.

### 5.3 Under-13s and advertising

- No rewarded ads for under-13s, including developer products given as ad rewards. Ads may not be personalised for under-18s. Third-party ad SDKs are banned. **[Roblox]** https://devforum.roblox.com/t/new-advertising-policies-standards/4527365 (20 Mar 2026); Community Standards
- A specific rule on how to present purchases to under-13s, beyond the "minors" wording above: not found.
- Roblox says in-game passes are part of the game and "may not be considered advertising content". **[Roblox, via search summary of its advertising FAQ]**

### 5.4 Maturity ratings and age tiers

- Minimal or Mild games are eligible for "Roblox Kids (ages 5-8) and Roblox Select (ages 9-15)". Moderate games reach Select and standard Roblox (16+). Unrated games are restricted for everyone. **[Roblox]** https://create.roblox.com/docs/production/promotion/content-maturity (Dec 2026)
- Selling randomized rewards is a yes/no questionnaire answer, not a rating by itself; the gambling category "does not apply to paid random items". Playable gambling is banned outright. **[Roblox]** same page; Community Standards
- What Kids and Select accounts are allowed to spend, or see in a shop: not found.

### 5.5 Refunds

- Roblox's help centre says it generally cannot refund in-game items, with exceptions for unauthorised purchases through its "permissive refund policy" for parents. **[Roblox, help centre, via search summary]** https://en.help.roblox.com/hc/en-us/articles/203312650
- Refunds and chargebacks do happen through Customer Service, and since 23 Sep 2026 you can be notified and are expected to remove developer-product benefits yourself. **[Roblox]** section 1.6. Whether the Robux is always taken back from the developer: the post does not say plainly; not confirmed.
- Deleting an active Robux subscription refunds all subscribers in full. **[Roblox]** subscriptions page

### 5.6 Pay-to-win, donations, off-platform

- A Roblox rule against selling power ("pay to win"): **not found.** All 20 games above sell power, luck or speed.
- Donations are allowed only if "it is clear to the user that they receive nothing in return". **[Roblox]** Community Standards
- No sending players off Roblox to buy things; no off-platform sale of in-game items. **[Roblox]** Community Standards

### 5.7 Lawsuits and regulators, 2025-2026

- **State attorneys general.** Roblox settled with Alabama, Nevada and West Virginia in April 2026 and with Mississippi and South Dakota by July 2026, and accrued $140 million for settlements in the first nine months of 2026. These are about child safety (age checks, chat), not spending. **[Roblox SEC filings and state press releases, via search summary]** https://www.sec.gov/Archives/edgar/data/0001315098/000162828026068253/rblx-20260930.htm ; https://ago.wv.gov/article/west-virginia-reaches-11-million-settlement-roblox-prompts-major-child-safety-overhaul
- A settlement or court order that changed Roblox's monetization rules: **not found.**
- **FTC complaint (May 2026)** by Fairplay, the National Center on Sexual Exploitation and others asks the FTC to investigate Roblox's design, including loot boxes, countdown timers, scarcity marketing and layered currencies. It cites Grow a Garden's restock timers and Blade Ball crates. **[Third party, advocacy]** Senate testimony of 17 Nov 2026: https://www.judiciary.senate.gov/imo/media/doc/7ee48461-d814-439c-b127-18439c1095b1/2026-11-17-PM_Testimony_James_ed7bc575-5003-475f-b4bf-6b9a58f4204b.pdf
- **US Senate hearing, 17 Nov 2026:** "Roblox and Online Gaming: Digital Playgrounds Endangering America's Children". The same testimony mentions about 80 consolidated federal lawsuits and a Canadian class action over "manipulative designs that encourage spending and compulsive use". **[Third party]** same PDF
- **University of Sydney study (17 May 2026)** found deceptive or misleading purchases in 14 of 15 popular Roblox games: fake reference prices, daily "sales" that never end, countdown timers, prompts to spend after losing. It calls for a regulator probe. **[Third party, academic]** https://www.sydney.edu.au/news-opinion/news/2026/05/17/inside-the-pay-to-play-world-of-roblox-targeting-children-.html
- Roblox's April 2026 Terms of Use reportedly require creators to comply with laws "governing loot boxes, dark patterns, or other potentially addictive features". **[Third party quote in a DevForum thread, via search summary; not verified against the Terms]** https://devforum.roblox.com/t/updates-to-the-roblox-terms-of-use-april-2026/4548394
- **[Inference]** The direction is one way: more disclosure, more age and country gating, less tolerance for urgency tricks. Designs that depend on those tricks carry the most risk of a forced rewrite.

---

## 6. Server-wide and social purchases

### 6.1 Do they sell better than selfish purchases?

- **Evidence that server-wide boosts or gifts outsell personal purchases: not found.** No Roblox statement, developer postmortem or dataset I could reach compares them. (This is one of the questions the search cut-off hurt.)
- **[Roblox API + my counting]** What the catalogues show instead:
  - **Gifting is close to universal:** 18 of 20 games sell gift versions, usually an exact twin of each pass and bundle at the same price. In Anime Card Clash 118 of 285 products are gifts; in Vanguards 331 of 735.
  - **Server-wide luck is rare among top earners:** 3 of 20 (Steal a Brainrot, Anime Card Clash, Roll a Username). Grow a Garden sells "START X1 PARTY" for 199, which may be server-wide; unverified.
  - Donations: 3 of 20.
- **[Inference]** If server-wide boosts were clearly the better seller, more of the top 20 would carry them. They look like a useful extra in RNG-style games rather than a must-have. Gift twins look like the must-have, and they cost almost nothing to add.
- **[Roblox]** Gifting has to be built as your own developer product that grants the item to another player; Roblox's own tools cover only Robux transfers (10-500 Robux, Plus subscribers only). Section 1.1.
- **[Roblox]** Server luck is a probability modifier under the paid random items policy if it affects anything a player can buy with Robux: its effect must be stated numerically and the shown odds must update while it runs. Section 5.1. **[Inference]** It also changes odds for players in restricted countries; how Roblox treats a boost one player buys that alters a restricted player's free rolls: not found.

### 6.2 How do games without a visible avatar show off purchases?

- A confirmed UI-only game among the top earners: not found, so this is pieced together from catalogue descriptions. **[Roblox API]**
  - **Chat and name tags:** "a gold VIP tag next to your name in chat and in raids" (Anime Pixel Legends); "a gold [VIP] tag in chat" (Anime Champions X); "VIP Tag", "[VIP+]: Chat Tag" (Sol's RNG); rainbow name tag (the anime tower-defence games); animated name tag in a bundle (Anime Card Clash).
  - **Leaderboard titles:** "VIP+ Leaderboard Title", "Prodigy" title in the 49-Robux starter pack (Sol's RNG); VIP badge "on the leaderboards" (Roll a Username).
  - **Profile dressing:** a profile banner for 99 (Anime Reborn); card skins and frames (Anime Card Clash, Vanguards); "Vanity" name styles, one "Limited to 50 players" (Roll a Username).
  - **Showing your collection:** "Display All Units" passes at 349-699 (the anime tower-defence games).
  - **Shared moments:** a world boss "that every server fights together", guilds, trading and an auction house (Anime Pixel Legends' description).
- **[Third party]** Naavik observed in July 2025 that hit Roblox games take "mechanics that usually live in menus or idle timers" and rebuild them "as walkable, showable, social experiences". https://naavik.co/digest/predicting-the-next-big-hits-on-roblox/ (6 Jul 2025)
- **[Inference]** For a UI-only game the places other players can see a purchase are: chat (tags, coloured names, roll announcements), the rankings page (titles, frames, badges), a server feed ("X activated 2x server luck for everyone"), a profile card, and trades or gifts. The Naavik point cuts the other way: being UI-only removes the strongest show-off surface Roblox has, so these need to be built on purpose.

---

## 7. Timing of first purchases

- **Data on when first purchases happen (first session, day 2, after first prestige): not found.** No Roblox figure or developer postmortem with a distribution. (Also hurt by the search cut-off.)
- **[Roblox]** A starter pack is an offer a new user sees "within the first few minutes after joining an experience". https://create.roblox.com/docs/production/game-design/monetization-foundations (Dec 2026)
- **[Roblox]** But not on the very first loading screen: a starter pack there is inappropriate "the very first time" a player loads the game, though it "could" fit in later sessions. Offers belong at natural pauses, and must leave time for the "buy Robux" flow. Do not stack modals. https://create.roblox.com/docs/production/game-design/contextual-purchases (Dec 2026)
- **[Roblox]** A good shop is "integrated", "contextual" and "inviting"; opening it should not disrupt play. Monetization-foundations page above.
- **[Roblox]** For low conversion, check for expensive items, poor shop visibility and unappealing content; consider "welcome offers and discounts for first-time buyers". https://create.roblox.com/docs/production/analytics/monetization
- **[Roblox]** Fix retention first: a game with low retention should work on core gameplay, one with strong retention on monetization. https://devforum.roblox.com/t/boost-your-discovery-by-building-games-people-want-to-play/4779042 (6 Aug 2026)
- **[Roblox API]** What top games do: Roll a Username's 29-Robux starter pack is "One time only, during your first hour"; Pet Simulator 99 fires priced offers at zone milestones from zone 15 onward; Anime Card Clash fires one-per-account bundles at lifetime-roll milestones; one-per-player bundles are standard in the new anime games.
- **[Third party]** Median day-1 retention on Roblox is around 6-11% and median day-7 about 1-2% (GameAnalytics, section 2.2).
- **[Inference]** With nine in ten new players gone by the next day, a game that hides its shop until day 2 never shows it to most players. The pattern in the data is a very cheap one-time offer early in session one (after the first few rolls, not before the player has played), then new offers at progress milestones. Rebirth is a natural milestone for an offer; I found no evidence either way that it is where first purchases cluster.

---

## What this means for a UI-only idle gacha game

Everything in this section is **[Inference]** built on the facts above.

**The planned items against the field**

| Planned | What the top 20 do | Note |
|---|---|---|
| VIP pass | 14 of 20; 199-480, most 249-399 | Bundle a visible chat tag and ranking title into it; that is what the others do. |
| Reroll packs | Rerolls in 11 of 20; singles 49-129, x10 at 8-23% off | This is a paid random item. Odds screen, live odds, country gating are mandatory (see below). |
| Server luck, about 199 for 15 minutes | 3 of 20. The one idle RNG game sells 2x for 49, 4x for 99, 8x for 199, 16x for 399, all 15 minutes | 199 as the only tier is the price that game charges for 8x. A ladder starting at 49 matches the nearest comparison. Steal a Brainrot charges 249 for 2x but has a hundred times the audience. |
| Third roll-stash slot | Storage in 14 of 20; +50/+100 slots for 99-149 | A single slot is a small thing; 99-149 is the going rate. |
| "Finish now" timers | 16 of 20; priced by time left, from 9 to 299 | Cheap and scaled. Grow a Garden has about 150 of them. |
| Battle pass | 9 of 20; 399-499 in new games | Roblox's own guide: about a month long, about ten tiers to start, a week's rest between seasons. |

**Missing from the plan, present almost everywhere**

1. **Gift versions of every pass and pack** (18 of 20). Same price, separate developer product.
2. **A cheap one-time starter pack** (15 of 20; new games charge 29-99) shown in the first session.
3. **Currency packs in three to five steps** (20 of 20).
4. **A skip-animation / quick-roll pass** at about 99-100 (Sol's RNG, Anime Pixel Legends). For a game where rolling is the core action this is the most direct convenience sale.
5. **Permanent 2x passes** (12 of 20) for income, XP or drops at 149-450, and **auto features** at 65-350.
6. **Time-skip currency priced by the player's own earn rate** ("1 hour of money" 89, "2x offline money" 9): made for idle games.
7. **Progress-triggered one-time offers** (Pet Simulator 99 zones, Anime Card Clash roll thresholds). Rebirth and arc completion are the obvious triggers.
8. **Direct purchase of a specific fruit** as Blox Fruits does (50 to 5,000 Robux). It also doubles as the compliant non-random alternative for players in restricted countries.

**Compliance work the gacha forces**

- If rerolls can be bought with Robux, or with a currency or pack bought with Robux, the Rerolls page needs: a full outcome list with percentages adding to 100% reachable from a labelled "Details" button; odds that change on screen when VIP luck, a luck potion, server luck or pity is active; no outcome worth nothing; a `PolicyService` check that hides or swaps the paid route for players in Australia, Belgium, the Netherlands, the UK (under 18) and Brazil.
- Keeping free, earned rerolls strictly separate from bought ones is what keeps the free path outside the policy.
- Rewarded ads cannot pay out a random reroll and cannot be shown to under-13s. A fixed reward (a known amount of currency, a timer skip) fits the rule.
- No "50% off" tag that is always there, no timer that resets for the same offer, no "LAST CHANCE" wording. A real limited offer with an accurate clock is allowed.
- Read prices live from MarketplaceService everywhere in the UI. Plus discounts, Roblox-funded discounts, regional prices and price tests all change what each player pays, and new games are enrolled in Managed Pricing automatically.
- Save every developer-product grant so it can be reversed on a refund.

**Platform features that suit a UI-only game**

- The Shop button and `OpenShop()` give a second storefront for free, and Listed items can sell from the game's page before a player even joins. Listing passes and non-random products there is free reach. Random items cannot be promoted on the Buy Robux page.
- Pass free trials fit a VIP or auto-roll pass: one session of use, then it is taken away.
- A Roblox Plus sign-up prompt pays up to 750 Robux per new subscriber, which is more than most single sales.
- Daily Engagement Rewards pay for exactly the daily check-in habit an idle game creates, but only if the player stays 10 minutes and your game is among the first three they open.
- Billboard and portal ads need a 3D world. Rewarded video and the coming pre-roll ads are the only ad income open to a UI-only game, and Roblox itself expects ads to be a few percent of earnings.
- The 42% higher payout rate is tied to R15 avatars and "novel" games; a game with no avatar probably does not qualify.

**Revenue reality**

- About 21 cents of each dollar spent reaches the developer. A 199-Robux sale is $0.53.
- The platform shrank in 2026 (payers down 16%), the median DevEx creator made $1,500 in a year, and the top 10 took about 39% of all payouts.
- Yet a turn-based anime gacha RPG five weeks old sits at #4 on Top Earning with 45 products, nothing above 1,999 Robux and passes at 99-399; and a 2,800-player idle RNG game is at #45 with a median price of 99. Low prices and a short, clear catalogue are working right now in this exact niche.

---

## Open questions I could not answer

1. **Payer conversion, ARPPU and ARPDAU by genre.** Roblox shows them only inside the dashboard of a live game with 100+ DAU. No public source found.
2. **Whether server-wide boosts or gifts convert better than personal purchases.** No data found. The catalogue shows prevalence, not sales.
3. **When first purchases happen** (session one, day 2, after prestige). No distribution found.
4. **How UI-only Roblox games perform and show off purchases.** I did not find a confirmed UI-only game among the top earners; whether Anime Card Clash or Roll a Username are effectively UI-only needs someone to play them.
5. **Rewarded video rates** (Robux per completed view). Roblox publishes none; its in-product forecaster needs a live game.
6. **What Roblox Kids (5-8) and Roblox Select (9-15) accounts can buy or see**, and how spending limits work there.
7. **The exact, current list of restricted countries and ages** for paid random items. Roblox says it changes centrally; the Brazil dates come from a search summary, the UK date from a community wiki.
8. **Whether server luck bought by one player is a compliance problem** when it changes the odds for a restricted player in the same server.
9. **Whether a refund always removes the Robux from the developer's balance.**
10. **Whether a UI-only game can qualify for the $0.0054 US 18+ rate.**
11. **The starter-pack design page** (reported "2-10%" revenue gain) and the paid-access share tiers: pages unreachable today.
12. **Actual sales volumes per item** in any game. Catalogues show what is offered and at what price, never what sells most.
13. **Pre-roll ad revenue share and start date.**
14. **Durations** of Steal a Brainrot's and Anime Card Clash's server luck, and what Grow a Garden's "START X1 PARTY" does.
15. A Roblox statement that "timers and appointment mechanics tend to frustrate Roblox users" appeared in one search summary of the monetization docs; I could not find that sentence when I re-read the page, so treat it as unconfirmed.
