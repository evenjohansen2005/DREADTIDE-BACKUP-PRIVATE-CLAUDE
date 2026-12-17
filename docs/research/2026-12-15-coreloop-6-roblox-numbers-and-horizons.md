# Coreloop-6: Roblox numbers and time horizons (research, written 2026-12-14 ~19:10 UTC by machine clock)

Answers questions 2 (which time horizon is real on Roblox) and 9 (phones) from `2026-12-14-brainstorm-20a-the-questions-before-the-research.md`.
The owner's question: "is 30 days even a reasonable goal for a roblox game?"

How to read the labels:
- **OFFICIAL**: Roblox documentation, Roblox newsroom, Roblox SEC filings or shareholder letters, or Roblox's public API.
- **ANALYST**: a named third party with a described dataset (GameAnalytics, Dubit, Max Power Gaming, Bleecker Street).
- **TRACKER**: a third-party player-count site (RoTrends, RoWatcher). Useful, but methods aren't published and pages often disagree.
- Every claim is also marked **SEEN IN SEVERAL SOURCES / ONE SOURCE / MY GUESS**, as the brief asks.

---

## 0. The answer in five lines

1. **Day 30 is now a real target, because Roblox made it one.** Since 15 June 2026 the home-page recommender ("Recommended for You", RFY) scores every game on three windows: day 1, days 2-7 and **days 8-28**. Before that it looked at 7 days. OFFICIAL, SEEN IN SEVERAL SOURCES (docs, FAQ, newsroom, DevForum announcement).
2. **The first 3 minutes come before day 30 in the order the recommender reads them.** It reads first-session signals first (play-through from the tile, then bounce under 60 s and at 61-180 s), then day 1, then days 2-7, then days 8-28. Roblox's own FAQ says a strong day 8-28 is "very unlikely" when day 1 and days 2-7 are poor. OFFICIAL.
3. **Return rates on Roblox are far lower than on mobile games.** Hit-level games (sessions of 19+ minutes) have a median D1 of about 11%, D7 of about 1.6-1.8% and D30 of about 0.5%; the top 10% reach about 19% / 5-6% / 1.4%. ANALYST (GameAnalytics 2025), ONE SOURCE for the exact figures. Roblox's own docs use a D1 example band of 12.4% (median) to 24.1% (top 10%). OFFICIAL, but labelled illustrative.
4. **Hits in our family rise in 2-5 months and lose about 90% within a year.** Grow a Garden went from launch to about 22M concurrent players in 3 months, and 18 months later it has about 18K online. The games that lasted (Bee Swarm, Pet Sim 99, Fisch, Blox Fruits, Adopt Me) are collection-plus-trading-plus-constant-updates games. SEEN IN SEVERAL SOURCES.
5. **Phones dominate.** 80% of daily users were on mobile in 2024 (OFFICIAL). On Roblox's own example phone, the area not covered by the notch or Roblox's top bar is **733 x 313** units (OFFICIAL API doc). A page drawn at 1600 x 900 with 22 px text shrinks to about 7-8 px text on that phone, below Roblox's own recommended minimum text size of 9 (MY CALCULATION from official numbers).

---

## 1. Return rates and session length

### 1a. Official Roblox definitions and what Roblox shows (OFFICIAL)
- D1 = share of new users who return on the day after their first day. D7 = return on day 8 (Day 7). D30 = return on day 31 (Day 30). Source: [Retention docs](https://create.roblox.com/docs/production/analytics/retention).
- The Creator Dashboard shows each metric against "similar experiences" as a band from the 50th to the 90th percentile. The example in Roblox's analytics docs is a D1 band of **12.4% (median) to 24.1% (top 10%)**. Developers warn that this example is illustrative, not a platform figure ([Roblox analytics docs](https://create.roblox.com/docs/production/analytics); warning at [earnaldo blog](https://earnaldo.com/blog/roblox-day-1-day-7-retention)). Roblox publishes **no** platform-wide D1/D7/D30 numbers. Real benchmarks are only visible in the dashboard once a game has 100+ DAU. ONE SOURCE for the band.
- Roblox's update-cadence advice: small updates every 2-4 weeks, bigger ones every 2-3 months ([Retention docs](https://create.roblox.com/docs/production/analytics/retention)). OFFICIAL.
- Onboarding advice: get players to the fun "ideally in 5 minutes or less" ([Retention docs](https://create.roblox.com/docs/production/analytics/retention)). "New players typically decide their interest in a game within minutes" ([Onboarding docs](https://create.roblox.com/docs/production/game-design/onboarding), last updated 2026-12-14). OFFICIAL.

### 1b. GameAnalytics 2025 Roblox Benchmark Report (ANALYST, ONE SOURCE, but large)
Dataset: thousands of Roblox games using GameAnalytics, each with 1M+ MAU, covering about 47% of engagement in games on the platform. Game-level figures are from 2025; platform trends run Jan 2023 to Jul 2025. Page marked updated 24 Aug 2026. [Web page](https://www.gameanalytics.com/reports/2025-roblox-report); [PDF copy](https://investgame.net/wp-content/uploads/2025/09/2025-Roblox-Benchmark-Report.pdf).

Games are grouped by average session length. Each cell is median / 75th percentile / 90th percentile.

| Avg session | D1 | D7 | D30 | Sessions/day | ARPPU $/day |
|---|---|---|---|---|---|
| 0-3 min | 4.3 / 7.4 / 9.3% | 0.4 / 1.0 / 1.8% | 0.13 / 0.31 / 0.62% | 1.3 / 2 / 3 | 0.48 / 1.09 / 1.74 |
| 7-12 min | 7.9 / 9.8 / 11.6% | 0.9 / 1.5 / 2.0% | 0.24 / 0.45 / 0.75% | 1 / 1 / 1.8 | 0.77 / 1.28 / 1.87 |
| 13-18 min | 10.2 / 12.2 / 15.0% | 1.2 / 1.8 / 2.7% | 0.34 / 0.56 / 1.02% | 1 / 1.6 / 2.1 | 1.21 / 1.94 / 3.30 |
| 19-24 min | 11.5 / 13.6 / 18.2% | 1.6 / 2.8 / 5.2% | 0.46 / 0.80 / 1.44% | 1.8 / 2.2 / 3 | 1.71 / 2.61 / 3.42 |
| 25+ min | 10.8 / 12.3 / 18.9% | 1.8 / 2.9 / 5.9% | 0.50 / 1.20 / 1.45% | 2.2 / 3 / 3.8 | 2.12 / 2.82 / 6.40 |

Platform-wide (2025): median session **6.6 min** (75th percentile 14.5, 90th 26.4). Daily playtime per user: median **16.8 min** (34.6 / 64.9). Sessions per day: median **2.0** (3.5 / 6.0).

The report's own summary: "Casual Users leave the experience in under 2 minutes, while Core Users average 37 minutes per session." "Hits emerge at 19+ minutes." Half of players visit at least twice a day. Its advice is to "design for bursts: make sure a 3-7 minute session has a clear goal" plus "while you were away" rewards.

Caution: GameAnalytics D1 figures sit below Roblox's illustrative band, probably because the two define or sample retention differently. Compare against the same source's numbers only. MY GUESS on the cause.

### 1c. Session length of named games in our family (TRACKER, ONE SOURCE; RoTrends' "naive" estimate; pulled 2026-12-14)
Pet Simulator 99: about 46 min. Fisch: 32 min. Sol's RNG: 29 min. Adopt Me: 28 min. Bee Swarm Simulator: 25 min. Grow a Garden: 22 min. Blox Fruits: 21 min. 99 Nights in the Forest: 16 min. Steal a Brainrot: 10 min.
The long-lived idle/RNG/collection games sit at 25-45 min. That matches GameAnalytics' "hits are 19+ min".

### 1d. Platform-level time (OFFICIAL)
- 138M DAU in Q3 2026, who "spend an average of 2.7 hours on Roblox per day" ([Earn on Roblox](https://create.roblox.com/docs/production/earn-on-roblox), footnote "Data reflect Q3 2026"). Q3 2026: nearly 34 billion hours ([Q3 2026 shareholder letter](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)).
- A single player spreads those 2.7 hours over several games. Per-game playtime is much smaller (GameAnalytics median 16.8 min/day).

### 1e. AFK: an official limit the design must respect
- Roblox's API doc says: **"Roblox automatically disconnects players that have been idle for at least 20 minutes."** The `Player.Idled` event fires after about 2 minutes of idleness, then every 30 s ([Player API](https://create.roblox.com/docs/reference/engine/classes/Player)). OFFICIAL.
- So hours of AFK play only happen if the player gives some input at least every 20 minutes. Players do this with taps, auto-clickers or a phone left on. The owner's observation that players stay for hours can stand, but our loop should **give a reason to touch the screen at least every 10-20 minutes** (a call-back alert, a ready reveal). That reason is the bridge between lean-back and lean-forward play in question 3. MY GUESS on the design consequence.
- The recommender counts **at most 60 minutes of playtime per user, per game, per day** (see section 2). Beyond one hour, extra AFK time does nothing for home recommendations. It may still help concurrent-player charts and server population (MY GUESS: charts are named as a retrieval booster, but their exact formula is not documented).

---

## 2. What Roblox's home recommendations are documented to use (OFFICIAL, SEEN IN SEVERAL SOURCES)

Sources: [Discovery docs](https://create.roblox.com/docs/discovery), [Discovery FAQ](https://create.roblox.com/docs/discovery-faq), [Roblox newsroom, 15 Jun 2026](https://about.roblox.com/newsroom/2026/06/optimizing-discovery-great-games-reach-millions-players-roblox), [DevForum announcement, 15 Jun 2026](https://devforum.roblox.com/t/recommended-for-you-algorithm-improvements-that-better-value-long-term-retention/4684575).

**The RFY signals by priority, verbatim from the docs table:**

| Priority | Signal | Window |
|---|---|---|
| Most important | Play through rate (plays after seeing the tile in RFY) | first session |
| Most important | First play bounce rate (**negative**) | "< 60 seconds" and "61-180 seconds" |
| Most important | Play days per user | Day 1, Day 2-7, Day 8-28 |
| Most important | Playtime per user, "maximum of 60 minutes per user, per game, per day" | Day 1, Day 2-7, Day 8-28 |
| Important | Intentional co-play days per user (friends join, invites, private servers) | same three windows |
| Important | Qualified play sessions per user (filters "accidental clicks or quick bounces") | same |
| Important | Spend days per user | same |
| Important | Robux spent per user | same |

How the system works:
- **Per user, not totals.** "Calculated as averages per user, not total values", so small games are not disadvantaged.
- **Only RFY players count.** The signals use only players who joined organically from the RFY sort. Players from ads, search, friends and social media don't count toward ranking, although those sources can speed up "retrieval" (being considered at all).
- **Order of reading.** "Playthrough rate and bounce rate capture the first session; then Day 1 signals (playtime, play days, Robux spend, co-play); then Day 2-7; then Day 8-28. Early signals kick in immediately." The windows are judged "both separately and combined". "It's very unlikely a game has a strong Day 8-28 signal if Day 1 and Day 2-7 are poor."
- **Testing.** It "tests your game daily". There is "no penalty for games that did not perform well at first", because the window moves: fix onboarding and it re-tests. The explore/expand logic: a spike of new users is tested, and if that cohort engages and monetizes, the game is shown to more similar cohorts.
- **Retention or money.** Games strong in only retention *or* only monetization still get impressions. The FAQ advises improving monetization only after retention is strong.
- **No genre bonus.** "Genre and gameplay type are not explicit ranking factors."
- **The tile.** A custom thumbnail is *required* to be eligible. Icon and thumbnail click-through is not listed as its own ranking signal, but it is effectively measured through play-through rate. Thumbnail personalization tests 2+ thumbnails and gives each player segment its winner. In Roblox's testing it raised qualified play-through by an average of +8.5% and up to +50% ([Thumbnails docs](https://create.roblox.com/docs/production/publishing/thumbnails)). Metadata that doesn't match the gameplay is "not recommended" and leads to bounces.
- **Saturday.** Home traffic has weekly seasonality that "usually peaks on Saturday" (Discovery docs).
- **New games get through.** In Q3 2026, "about 40% of the weekly RFY top 100 games ranked by impressions were created in the last three months". Roblox also added age-cohort data to the weighting ([Q3 2026 letter](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)). OFFICIAL.
- **2D support.** The same Q3 2026 letter says Roblox is "broadening the 2D capabilities of our engine": orthographic camera, animated image containers, UI blur, text shadows. OFFICIAL, directly relevant to a UI-only game.

**Another official time window: Creator Rewards.** Roblox pays the creator **5 Robux per day** for each "Active Spender" (spent $9.99+ in the last 60 days) who plays **10+ minutes** in the game that day, **only if the game is one of the first three experiences that user opens that day** ([Creator Rewards docs](https://create.roblox.com/docs/creator-rewards)). OFFICIAL. Two daily targets follow from this: 10 minutes a day, and being a habit game that players open first.

---

## 3. The life of a hit in this family

### 3a. Live numbers today (OFFICIAL Roblox games API, taken 2026-12-14 19:05 UTC, a Monday) with all-time peaks (TRACKER: RoTrends)

| Game (created) | Family | Playing now | All-time peak CCU | Now as % of peak |
|---|---|---|---|---|
| Grow a Garden (2025-03-25) | tycoon/collection | 18,427 | 22.3M | 0.08% |
| Steal a Brainrot (2025-05-16) | tycoon/collection | 108,806 | 25.8M | 0.4% |
| 99 Nights in the Forest (2025-03-04) | survival | 174,180 | 14.1M | 1.2% |
| Fisch (2024-03-13) | fishing/collection | 137,353 | 1.26M | 11% |
| Pet Simulator 99 (released Dec 2023; universe 2022) | incremental/RNG/pets | 65,480 | 481K | 14% |
| Sol's RNG (2023-12-03) | RNG | 40,727 | 187K | 22% |
| Bee Swarm Simulator (2018-03-21) | incremental/collection | 91,993 | 265K | 35% |
| Blox Fruits (2019-01-16) | action RPG (pirate/fruit) | 218,639 | 2.78M | 8% |
| Adopt Me! (2017-07-14) | pets/trading | ~334K | 2.06M | 16% |

Peaks come from RoTrends. Its tracking may start after some games' real peaks (MY GUESS; for example, Sol's RNG's early-2024 peak may be missing). Peak figures for Grow a Garden and Steal a Brainrot match the press (see 3b).

### 3b. How fast hits rise
- **Grow a Garden:** launched 25 Mar 2025, about 5M CCU by 17 May, about 11M by 31 May, 21.3-21.6M on 21 Jun 2025. That is **about 3 months from launch to peak**. SEEN IN SEVERAL SOURCES ([PocketGamer.biz](https://www.pocketgamer.biz/robloxs-grow-a-garden-hits-industry-record-213m-concurrent-users-surpassing-pubg-fortnite-and-more), [PC Gamer](https://www.pcgamer.com/games/survival-crafting/a-roblox-farming-game-made-by-a-teenager-in-like-three-days-had-8-9-million-players-online-at-the-same-time-steam-peaked-at-11-5-million-across-all-games-on-the-same-day), [Fortune](https://www.fortune.com/2025/07/30/roblox-video-game-grow-a-garden-viral-summer-hit)).
- **Steal a Brainrot:** created 16 May 2025, 24.1M in Sep and 25M+ in Oct 2025, so **about 4-5 months** ([PocketGamer.biz](https://www.pocketgamer.biz/robloxs-steal-a-brainrot-becomes-first-game-to-surpass-25m-concurrent-users)). SEEN IN SEVERAL SOURCES.

### 3c. How fast they fall
- **Max Power Gaming** (ANALYST, data from Rolimon's; 28 games that reached 1M+ CCU; compares the Sep 2026 average with each game's best month): **median decline 90.9%**. 16 of 28 fell 90%+. Of the 20 games whose best month was 6+ months earlier, only 5 still averaged 100K+. Grow a Garden fell from about a 2.2M monthly average (Jul 2025) to about 22K (−99%). Dead Rails went from 652K to 15K. Slime RNG went from 147K (May 2026) to about 500 four months later. Blox Fruits is −69% from its Dec 2024 best month but still about 291K. [Article](https://www.maxpowergaming.co/post/the-million-player-curse-why-roblox-s-biggest-hits-struggle-to-last). ONE SOURCE, consistent with the live API snapshot above.
- **Dubit** (ANALYST, top 20 by monthly visits, Jul 2024 to Dec 2025): after RFY went global in **March 2025**, the median time a game stays in the top 20 fell from **14 to 7 months**. 13 of the 20 top games of Jul 2024 had dropped out by Dec 2025. The seven that stayed: Brookhaven, Blox Fruits, Adopt Me, The Strongest Battlegrounds, Murder Mystery 2, Catalog Avatar Creator, Dress To Impress. [Article, 7 Feb 2026](https://dubit.io/blog/roblox-top-20-rfy). ONE SOURCE.
- **Bleecker Street** (ANALYST, panel of 6.7M accounts via badge timestamps): a 2026 hit (Steal an Egg) was at **19% of its peak weekly new users 7 weeks after the peak**, faster than the median decay of hits since 2022. [Report](https://www.bleeckerstreetresearch.com/research/rblx). ONE SOURCE.
- **RoWatcher** (TRACKER, no dataset given): about 80% of games that peaked in the top 50 during 2024 were outside the top 200 by early 2026. Simulators and tycoons have "the steepest decline", "core loop exhaustion within 5-10 hours of play". [Article](https://rowatcher.com/news/one-year-on-the-charts-what-really-happens-after-a-roblox-game-goes-viral). ONE SOURCE, weak.

### 3d. What kept the long-lived ones alive (SEEN IN SEVERAL SOURCES, but the causes are interpretation)
- **Bee Swarm (8 years), Pet Sim 99 (3 years), Adopt Me (9 years), Blox Fruits (7 years), Fisch (2.5 years):** all have a huge collection with rarity tiers, trading or showing off rare items, a steady stream of updates and events, and a goal that is always "one more tier". Max Power Gaming: Blox Fruits lasts because "there's always another level to reach or area to explore"; Adopt Me because "there's another pet to collect or a trade to make". RoWatcher: weekly or biweekly updates and a calendar of seasonal events are "the strongest single predictor of 12-month survival". The titles in today's API data (FISCHMAS, Christmas RNG event, DAY 14 gift) show events running right now.
- **Why this conflicts with our launch plan (MY GUESS):** every long-lived game in this family keeps itself alive with **regular updates**. The owner does not want planned updates. A game that is "complete at launch" fits the curve of the 90%-decline group. The way to soften that without live-ops staff is automated, pre-built variety: a calendar of timed sea events and rotating "luck" weathers already in the build, plus a collection deep enough for 10+ hours. Sol's RNG's biomes and weathers are this kind of built-in variety.

---

## 4. The first session: how long, and how fast players leave

- **Official:** Roblox measures bounce at under 60 s and at 61-180 s, and both count against the game in recommendations (Discovery docs). The "New User First Session Retention" chart shows the share of new users still playing X minutes after joining. Roblox's own example (illustrative) is "still playing after 5 minutes declined from 56% to 42%" ([DevForum, 26 Mar 2024](https://devforum.roblox.com/t/analytics-new-user-first-session-retention-new-and-returning-users/2890832)). Roblox's staff funnel example (a farming game) has fewer than 3% completing the final onboarding step ([DevForum: funnel events](https://devforum.roblox.com/t/improving-onboarding-through-funnel-events/3064458)). OFFICIAL, but examples, not benchmarks. Roblox publishes **no** platform figure for the share of players who leave in the first 30 s or 60 s.
- **Analyst:** "Casual Users leave the experience in under 2 minutes". The bottom-quartile session is about 2-4 minutes, the core user about 37 minutes (GameAnalytics). For the 0-3 minute bucket: "if you can turn those first 180 seconds into something fun, rewarding, and clear, the rest of the metrics will start" to follow. ONE SOURCE.
- **Typical first session (MY GUESS from the above):** a median new player gives a game about 2-6 minutes. A player who stays past about 5 minutes is likely to play a 20-40 minute session in this family.
- **First 30 seconds:** no measured public number exists. Loading time, the first screen and a first reward inside about 30-60 s are the only levers before the <60 s bounce mark. MY GUESS.

---

## 5. Devices, ages, and what that means for an all-interface game

### 5a. Devices
- **2024 (OFFICIAL, Roblox annual report via [PocketGamer.biz, 23 Apr 2025](http://www.pocketgamer.biz/80-of-roblox-users-are-on-mobile-contributing-46-of-robux-revenue/)):** DAUs were 80% mobile, 17% PC, 3% console. App stores took 46% of revenue.
- **FY2025 (OFFICIAL, 10-K filed 11 Feb 2026):** 29% of revenue came through the Apple App Store and 15% through Google Play. 82% of DAUs were outside the US and Canada. The 10-K's device split is in a pie chart image I could not read. [10-K text](https://www.boardroomalpha.com/sec/rblx-10-k-2026-02-11-0001315098-26-000024).
- **GameAnalytics 2025 (ANALYST):** 48% of players use **both PC and mobile**, PC-only is about 38-45% (varies by year), mobile-only is 7-10%, console about 2%. This doesn't contradict the 80% figure: most "mobile" players also play on PC.
- **Phone vs tablet split: not public.** Roblox's API groups "most tablet/mobile/handheld devices" into one `ViewportDisplaySize.Small` category ([Cross-platform docs](https://create.roblox.com/docs/projects/cross-platform)).

### 5b. Ages (OFFICIAL, age-checked DAUs only)
- Q4 2025 (week to 31 Jan 2026): 35% under 13, 38% aged 13-17, 27% 18+ ([Q4 2025 letter](https://s27.q4cdn.com/984876518/files/doc_financials/2025/q4/Q4-2025-Shareholder-Letter.pdf)).
- Q3 2026 (week to 30 Sep 2026): **34% under 13, 37% aged 13-17, 29% 18+**. 64% of global DAUs are age-checked. In the US, 18+ players "monetize 50%+ above" under-18s ([Q3 2026 letter](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)).
- **Our family specifically:** there is no public age split per genre. Simulators, pets, RNG and fishing games are widely believed to skew toward the under-13 and 13-17 groups. MY GUESS. Roblox now uses age-cohort data in RFY, so the audience a game retains well will shape who it gets shown to (OFFICIAL that age cohorts are used; MY GUESS on the effect).

### 5c. Screen facts (OFFICIAL API docs)
- Roblox's own phone example: the full screen is 851 x 392 units. The device-safe area (no notch) is 733 x 334. The area that is **also clear of Roblox's top bar** (`CoreUISafeInsets`) is **733 x 313**. The top bar band is 58 units tall ([GuiService.GetInsetArea](https://create.roblox.com/docs/reference/engine/classes/GuiService)). Don't hardcode 58: read `GuiService.TopbarInset` (DevForum advice; the old top bar was 36).
- `ScreenInsets.CoreUISafeInsets` "is recommended for any ScreenGui" with interactive content ([ScreenInsets](https://create.roblox.com/docs/reference/engine/enums/ScreenInsets)).
- Text: "no values lower than 9 be used for MinTextSize… otherwise text may not be readable" ([UITextSizeConstraint](https://create.roblox.com/docs/reference/engine/classes/UITextSizeConstraint)). Players can set a larger preferred text size (`GuiService.PreferredTextSize`: Medium, Large, Larger, Largest), and Roblox asks UI to respect it ([Adaptive design](https://create.roblox.com/docs/production/publishing/adaptive-design)).
- Orientation: the default on phones is landscape. `ScreenOrientation` also allows `Portrait` and `Sensor` ([ScreenOrientation](https://create.roblox.com/docs/reference/engine/enums/ScreenOrientation)). Roblox's adaptive-design guidance: on small screens, collapse less important buttons into menus and condense portrait layouts.
- Touch targets: **Roblox gives no official minimum.** Roblox's own jump button is 70 px on phones and 120 px on tablets (community-measured in Studio's emulator, [DevForum](https://devforum.roblox.com/t/tutorial-how-to-tell-if-a-player-is-on-tablet-or-phone/4654699)). Google's general rule is 48 dp (about 9 mm) with 8 dp gaps ([Android accessibility](https://support.google.com/accessibility/android/answer/7101858?hl=en)). ONE SOURCE each.

### 5d. What this means for our pages (MY CALCULATION / MY GUESS)
- Fitting a 1600 x 900 design into 733 x 313 means a scale of about 0.35 (height-bound). 22 px text becomes about 7.7 units and a 60 px button becomes about 21 units. **Both fail on a phone.** Every page needs a phone layout designed first: at least about 14-16 units for body text, about 20+ for numbers that matter, and tap targets of about 44-48 units or more with gaps, inside the 733 x 313 core-safe area.
- **Practical page budget on a phone:** one hero scene plus 2-4 big buttons. The fishing reveal (one big moment, one big button) already fits. The text-heavy fight page that was rejected is exactly what dies on a phone.
- **Landscape is the default** and the cheaper choice for cinematic scenes. Portrait is possible but means every page must be rebuilt. Pick one and design for it. MY GUESS: landscape, with a 16:9-ish scene that tolerates cropping to about 21:9 (wide phones) and about 4:3 (tablets).
- Leave the top 58 units and the corners clear for Roblox's own buttons. In a UI-only game there are no default movement thumbsticks, but the menu and chat buttons remain.

---

## 6. Money: what is public

- **Platform (OFFICIAL):**
  - Q3 2026: bookings $1.7B, 138M DAU, about 34B hours. Bookings per hour of play is about **$0.05** (MY CALCULATION).
  - Average monthly unique payers: **30M in Q3 2026** (down 16% year on year), **35.8M in Q3 2025** ([Q3 2025 letter](https://s27.q4cdn.com/984876518/files/doc_financials/2025/q3/Q3-2025-Shareholder-Letter.pdf)). Roblox reports DAU, not MAU, so a true platform payer share can't be computed. Monthly payers equal about 22% of *daily* users, which overstates the share of all players who pay (MY CALCULATION).
- **Inside a game (ANALYST, GameAnalytics):**
  - Platform ARPPU is median **$0.72 per paying user per day**, 75th percentile $3.00, 90th $9.91.
  - "Median payers spend less than $1, while the top 5% are now over $20 per day."
  - The 19+ minute (hit) tier has a 95th-percentile ARPPU of $27/day.
  - "90% monthly repurchase rate platform-wide".
  - The report gives **no** payer conversion or ARPDAU. Roblox's dashboard shows conversion (payers as a % of DAU) against benchmarks, but Roblox publishes no number ([Monetization analytics docs](https://create.roblox.com/docs/production/analytics/monetization)). No public "revenue per visit" benchmark was found.
- **What the creator keeps (OFFICIAL):**
  - Creators "generally earn 70% of anything they sell in Robux in their game".
  - DevEx pays **10,000 Robux = $38** ([Earn on Roblox](https://create.roblox.com/docs/production/earn-on-roblox)). The median DevEx creator received $1,550 in 2025 (same page).
  - Roughly **$0.20 of each $1** a player spends in our game reaches the owner as cash, assuming about $0.0125 per Robux at purchase (MY CALCULATION; bundle prices vary).
  - Creator Rewards: 5 Robux (about $0.019) per active spender per day at 10+ min, if the game is among their first three of the day (OFFICIAL).
- **Money and discovery are linked:** spend days and Robux per user are "Important" RFY signals in all three windows (OFFICIAL). Spread small purchases across many days rather than one big buy. The docs say not to push money before retention is strong.

---

## 7. The horizon we should design for (MY VIEW, labelled)

**Is day 30 a sensible target? Yes, but as the fourth gate, not the first.** Since June 2026 Roblox scores days 8-28 directly, so a game with nothing to do on day 20 is now punished in home recommendations. The owner's instinct is not mobile-game habit; it is literally in the algorithm now. But the recommender reads the windows in order, and a game only reaches the day 8-28 test with players who passed the earlier gates.

The order of what matters:
1. **The tile and the first 60 seconds** (play-through rate, bounce under 60 s). One icon and thumbnail that tell the truth plus an instant wow. For us: no loading wall, a cinematic first scene, and a first reveal inside about 30 s.
2. **Minutes 1-3, then the first 10-20 minutes** (bounce at 61-180 s, day-1 playtime). The median player gives us 2-6 minutes. Our target: about 20-30+ minutes in the first session, the threshold where GameAnalytics' hit tier starts, and the 10-minute Creator Rewards mark. Fishing's cast, reveal, second luck and collection book is the right shape for this.
3. **Coming back the same day and the next day** (day-1 play days, 2+ sessions a day). Hits average 2-3 sessions a day. "While you were away" hauls, timers staggered at minutes, hours and the next day, and a reason to tap at least every 20 minutes (Roblox kicks idle players at 20).
4. **Days 2-7 then 8-28** (play days per user). This is where breadth, collection tiers, prestige and pre-built timed events must carry the game without new updates. Realistic numbers for a good game: D7 about 2-5%, D30 about 0.5-1.5% (GameAnalytics hit tier). These are small percentages of a large flow. Don't expect mobile-style 10%+ D30.
5. **Months 2-12** (the lifecycle). Every lasting game in this family updates often. A game "complete at launch" should expect the 90% decline unless it carries a calendar of pre-built events and a collection deep enough for 10+ hours. The decision belongs to the owner. MY GUESS: some form of scheduled, pre-built rotation is the cheapest substitute for live updates.

**What to build at launch (MY GUESS):** enough content and variety for **about 10-15 hours across about 2-4 weeks of 20-40 minute sessions**. That means 28 days of reasons to return for a player who plays daily, built so it unlocks over time rather than being consumed on day 1. More content than that matters less than the first 3 minutes. Less than that fails the day 8-28 window. Prestige layers matter because they are the cheapest way to turn hours 5-15 into a new reason to return.

**Phones decide everything visual:** design every page at 733 x 313 first, then scale up.

---

## How to repeat this research
1. Official recommender: fetch `https://create.roblox.com/docs/discovery.md` and `https://create.roblox.com/docs/discovery-faq.md` (raw markdown works with `curl -sL`). Grep for "60 minutes", "Day 8-28", "bounce".
2. Live player counts (official API, no key): `curl -s "https://games.roblox.com/v1/games?universeIds=7436755782,7709344486,5361032378,5750914919,3317771874,994732206,601130232,7326934954"`. Universe ids: Grow a Garden, Steal a Brainrot, Sol's RNG, Fisch, Pet Sim 99, Blox Fruits, Bee Swarm, 99 Nights. Adopt Me is 383310974.
3. Peaks and estimated session length: `curl -sL -A "Mozilla/5.0" https://rotrends.com/experience/<universeId>`, then search the page for `alltime_peak_ccu` and `est_avg_session_duration_naive` (seconds). Rolimon's blocks scripts with Cloudflare.
4. GameAnalytics report PDF: download the investgame.net copy linked above, run `pdftotext -layout`, and search for "D1" and "ARPPU".
5. Shareholder letters: `s27.q4cdn.com/984876518/files/...` (links above). Search for "age-checked", "unique payers", "Hours".
6. API facts: `https://create.roblox.com/docs/reference/engine/classes/GuiService.md` (GetInsetArea), `.../classes/Player.md` (Idled, 20-minute disconnect), `.../classes/UITextSizeConstraint.md` (min 9).
7. Search engine queries used (no project or person names): "Roblox discovery recommendation signals", "Roblox hit games lifecycle decline analysis", "Grow a Garden peak timeline", "Roblox DAU by device", "Roblox age-checked DAU split", "Roblox payer conversion benchmark".

## Not found / still unknown
- Official platform D1, D7 and D30 numbers, and any per-genre benchmark (only visible in a live game's dashboard).
- Phone vs tablet share, and the 2025 device split (it's in an image in the 10-K).
- Age split for simulator, RNG and idle games specifically.
- Measured first-30-second exit rates for any Roblox game, and any data on games that are only interface (handed to coreloop-8).
- Payer conversion benchmarks and revenue per visit.
