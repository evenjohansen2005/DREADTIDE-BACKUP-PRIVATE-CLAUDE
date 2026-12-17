# Roblox discovery and analytics in 2025-2026: how it works and what numbers a game must hit

Research date: 13 December 2026. Sources are Roblox's own pages first, then third parties.

**How to read this file.** Every claim is tagged:

- **[Roblox]** = Roblox itself says it (Creator Hub docs, DevForum staff announcements, newsroom, shareholder letter).
- **[Third party]** = a number from someone else (analytics vendors, press, trackers, individual developers). Vendor blogs that sell marketing services are marked **weak**.
- **[Inference]** = my own reasoning. Not a fact.
- **Not found** = I looked and could not find it.

Caveat on method: pages were read through an automated page reader, so before betting money on a single figure, open the link and check it. The web-search allowance ran out near the end, so a last search for RDC 2026 talk recaps was not done.

## Summary

Roblox's Home page drives most plays, and its main row, "Recommended for You" (RFY), was rebuilt on 15 June 2026. It now judges a game over 28 days instead of 7, and its four most important signals are: how many people who see the tile start playing (play-through rate), how many leave in the first 60 seconds or first 3 minutes (first-play bounce), how many separate days each player comes back, and minutes played per player (capped at 60 a day). Only players who found the game through RFY itself count; players bought with ads or sent by YouTubers do not count, though they help the game get tested in the first place. Roblox publishes no "good" retention number. The best outside data (GameAnalytics, 500+ large games) puts the median at about 10% of new players returning the next day, 1.6% after a week and 0.5% after a month, with the top 10% at roughly 16%, 4% and 2%. The single biggest practical finding for a new game in late 2026 is a gate called "Kids and Select": a newly published game is only shown to age-checked players aged 16+ until it collects 100 plays from "highly engaged" players within 60 days, and roughly a third of age-checked users are under 13. For a UI-only idle game the risks are a weak tile click rate, first-minute bounce, having no play-with-friends signal, and the 60-minute playtime cap, which removes the usual idle-game advantage of very long sessions.

---

## 1. How the Home / recommendation algorithm picks games

### What Roblox says

- **Two stages.** "Retrieval" picks a pool of candidate games for each player; "ranking" orders them. A staff video says retrieval narrows millions of games to a few tens of thousands per user, and ranking narrows those to roughly 150-200 games in RFY. [Roblox] https://create.roblox.com/docs/videos/how-home-recommendations-ads-actually-work (30 Oct 2025)
- **Getting into the pool needs very few plays, from any source** (ads, search, friends, shared links). The number is described as "extremely low"; no figure is given. [Roblox] https://create.roblox.com/docs/en-us/discovery-faq (page updated 11 Dec 2026)
- **Ranking only counts players who came from RFY.** Engagement, spending and retention of players first acquired from ads, curation, friends, search or social media are not counted, even if they later return through Home. [Roblox] https://create.roblox.com/docs/en-us/discovery (updated 11 Dec 2026)
- **Explore, then expand.** Roblox shows a game to a small group first; if they engage and spend well it shows it to more similar players. [Roblox] same page.
- **The signals, as of 15 June 2026.** [Roblox] https://create.roblox.com/docs/en-us/discovery and https://devforum.roblox.com/t/recommended-for-you-algorithm-improvements-that-better-value-long-term-retention/4684575 (15 Jun 2026)
  - *Most important:* play-through rate (share of people who see the tile in RFY and play); first-play bounce rate, a negative signal measured in two buckets, under 60 seconds and 61-180 seconds; play days per user; playtime per user, **capped at 60 minutes per user, per game, per day**.
  - *Important:* intentional co-play days per user (days a player joins friends by join, invite or private server, not matchmaking); qualified play sessions per user (meaningful sessions, not accidental clicks); spend days per user; Robux spent per user.
  - Each is measured for Day 1, Days 2-7 and Days 8-28, and as an **average per user**, not a total, so a small game is not punished for being small.
- **What changed in June 2026.** The window went from 7 to 28 days. The old "qualified play-through rate" (QPTR) was removed because short-term signals let eye-catching thumbnails push out games with lasting value. [Roblox] https://about.roblox.com/newsroom/2026/06/optimizing-discovery-great-games-reach-millions-players-roblox (15 Jun 2026)
- **Play-through rate is "one of the 20 plus signals"**; the top four are the ones to focus on. A weak Day 1 and Day 2-7 makes a strong Day 8-28 unlikely, because players who leave early drag later averages toward zero. No numeric weights were given. [Roblox] https://create.roblox.com/docs/videos/recommended-for-you-algorithm-q-a (18 Jun 2026)
- **New games do not wait 28 days.** Signals arrive in stages: first session (play-through, bounce), Day 1, Days 2-7, Days 8-28. [Roblox] discovery FAQ, link above.
- **Genre is not a ranking factor.** The system learns from behaviour and shows a game to people who like similar games. Wrong genre tags cause bounces, which hurt. [Roblox] discovery FAQ.
- **Ads do not change organic ranking**, in either direction. [Roblox] https://create.roblox.com/docs/production/promotion/ads-manager (updated 11 Dec 2026)
- **A custom thumbnail is required** to get any Home impressions; the default one makes a game ineligible. [Roblox] discovery page.
- **Reduced exposure** applies to games that lead with giveaways, have misleading names/images, or copy existing games. A dashboard banner tells you if you are affected. [Roblox] discovery page and FAQ.
- **Other 2026 changes.** "Today's Picks" was renamed "Standout Games" (hand-picked novel games, with a nomination form). Gameplay video now plays on Home tiles. Ads are mixed into RFY as labelled tiles. "Not interested" taps are now used. Staff said weighting will become personalised per user, so there is no single global formula. [Roblox] https://devforum.roblox.com/t/how-we-are-improving-home-this-year/4502571 (9 Mar 2026, updated to 29 Jul 2026)
- **Q3 2026:** Roblox added age-group data to the weighting, and said "about 40% of the weekly RFY top 100 games ranked by impressions were created in the last three months." [Roblox] Q3 2026 shareholder letter, https://www.sec.gov/Archives/edgar/data/0001315098/000162828026068235/ex991-q32026earningsshar.htm (29 Oct 2026)
- **"90% of platform traffic begins on Home."** [Roblox] https://devforum.roblox.com/t/ads-manager-updates-acquire-new-users-continuous-campaigns-and-more/3862159 (5 Aug 2025)
- **Measurement changed on 12 Oct 2026**: impressions are logged more reliably, so play-through rate looks a little lower for everyone. Compare before/after with care. [Roblox] https://devforum.roblox.com/t/improved-discovery-measurement-in-creator-analytics/4930122 (12 Oct 2026)

### The "Kids and Select" gate (new in 2026, affects every new game)

- Accounts are now split by age: **Kids (5-8)**, **Select (9-15)**, and standard (16+). Kids and Select accounts only see games in a reviewed catalog. [Roblox] https://create.roblox.com/docs/en-us/production/publishing/kids-and-select (updated 11 Dec 2026); global launch 16 Jun 2026, https://about.roblox.com/newsroom/2026/06/age-based-roblox-kids-and-select-accounts-now-globally-available
- A new game starts in a **trial phase, visible only to age-checked users 16+**. To reach under-16s it needs: creator account in good standing with age/ID check and 2-step login; a full content questionnaire with a Minimal, Mild or Moderate rating; a one-time refundable fee (1,000 Robux per the June announcement) or two months of Roblox Plus/Premium; and **100 unique plays by "highly engaged", age-checked users within 60 days**. [Roblox] same docs page.
- "Highly engaged" means the player meets rules on account age, time in your game, and having bought something anywhere on Roblox in the last 60 days. They do not need to spend in your game. [Roblox] same page.
- The bar has fallen: 500, then 250 (19 Aug 2026), then 100 (announced for November 2026; the docs dated 11 Dec 2026 say 100). To stay in, 25. [Roblox] https://devforum.roblox.com/t/highly-engaged-player-threshold-drops-to-250/4820164 and https://devforum.roblox.com/t/making-publishing-easier-our-vision-and-whats-coming/4865780 (11 Sep 2026)
- Shortcut: a refundable 50,000 Robux "expedited review". There is also an ad campaign type aimed at reaching the threshold. [Roblox] Kids and Select docs; https://devforum.roblox.com/t/roblox-kids-and-select-global-launch-upcoming-updates-to-eligibility-ads-manager-and-expedited-review/4685717 (16 Jun 2026)
- One developer of an idle anime-collection game reported tile views going from 110-565 a day to 9,978 on the day after qualifying. [Third party, one anecdote] https://devforum.roblox.com/t/home-recommendations-barely-show-my-game-and-only-1-of-viewers-play-it-what-am-i-doing-wrong-with-my-thumbnails/5029450 (12 Dec 2026)

### Third-party and developer reports

- Several developers reported 65-80% drops in Home impressions around the April-June 2026 test and launch. Unconfirmed by staff. [Third party] replies in the 15 Jun 2026 DevForum thread above.

---

## 2. Benchmarks: what counts as good, average, poor

### What Roblox says

- **Roblox publishes no target numbers** for D1/D7/D30 retention (share of new players who come back 1, 7, 30 days after first play), session time, play-through rate or payer conversion. [Roblox] https://create.roblox.com/docs/en-us/production/analytics/retention and https://create.roblox.com/docs/en-us/production/analytics/monetization (both updated 11 Dec 2026)
- The dashboard compares you with a set of other games and shows the 10th, 50th and 90th percentile. You can pick "similar experiences" (games your players also play) or "genre". Benchmarks do not affect the algorithm, and your comparison group changes as your game grows. [Roblox] https://create.roblox.com/docs/cloud/guides/analytics/benchmarks ; https://devforum.roblox.com/t/analytics-view-retention-by-acquisition-source-and-select-your-benchmark-set/4010157 (16 Oct 2025)
- The benchmark API docs show an example of D1 retention p50 = 0.30 and p90 = 0.45, but the page says these values are **illustrative**, so do not treat them as real. [Roblox] benchmarks page above.
- Retention can be split by where players came from. Roblox's example: players from external links retained far worse than players from Home, so a retention drop may just be a change in traffic mix. [Roblox] same Oct 2025 post.
- Payer conversion is defined as the share of daily active users who buy something that day. [Roblox] monetization page.
- A/B tests ("Experiments") need roughly 1,000+ daily players to give useful results. [Roblox] https://create.roblox.com/docs/production/experiments (updated 11 Dec 2026)

### Third-party numbers

**GameAnalytics 2026 Roblox report** (500+ games each with over 1 million monthly players, Aug 2025-Jul 2026; this is the strongest outside data, but it covers only big games that use their tool). https://www.gameanalytics.com/reports/2026-roblox-report (updated 1 Sep 2026); summary at https://gamedevreports.substack.com/p/gameanalytics-key-roblox-and-roblox (25 Sep 2026)

| Per game | Bottom quarter | Median | Top quarter | Top 10% | Top 5% | Top 1% |
|---|---|---|---|---|---|---|
| D1 retention | 8.4% | 10.3% | 12.9% | 15.9% | 18.0% | 22.2% |
| D7 retention | 1.0% | 1.6% | 2.5% | 3.9% | not given | 9.1% |
| D30 retention | 0.3% | 0.5% | 0.9% | 2.0% | not given | 4.7% |
| Session length (min) | 7.3 | 9.8 | 12.0 | 14.7 | 16.6 | 21.1 |
| Sessions per player per day | 1.34 | 1.56 | 2.07 | 3.22 | 4.06 | 8.30 |
| Revenue per paying user per day (USD) | 0.32 | 0.70 | 1.25 | 2.33 | 4.80 | 55.31 |

- **Payer conversion: 3.80%** of tracked players paid anything in the period (4.2% two years earlier). [Third party] same report. Note this is "paid at all in the period", a looser measure than Roblox's daily definition.
- The report says top session counts are linked to offline progress and timers (idle mechanics), and that outstanding D30 is held almost only by big brands or games with heavy persistent progression. [Third party] same report.
- **GameAnalytics 2025 report, by session length** (2025 data): games averaging 19-24 minute sessions had median D1 11.5%, D7 1.6%, D30 0.46%; top 10% D1 18.2%, D7 5.2%. Games with 0-3 minute sessions had median D1 4.3%, D7 0.4%. [Third party] https://www.gameanalytics.com/reports/2025-roblox-report (updated 24 Aug 2026)
- Newzoo, quoted second-hand: about 1.25% of daily users buy on a given day. I could not open the original. [Third party, low confidence]
- **Play-through rate and bounce, from individual developers** (anecdotes, not benchmarks):
  - A game with about 840,000 daily RFY viewers: play-through 1.48-1.70%; bounce under 60 s 13.7%; bounce 61-180 s about 21%; Day 1 playtime 12.8 min per user; Days 2-7 play days 0.41 per user; Days 8-28 play days 0.81 per user. https://devforum.roblox.com/t/home-recommendations-dropped-by-72-after-a-two-day-ban/5009621 (30 Nov 2026)
  - A new idle anime-collection game: play-through about 1%, while its dashboard showed 2-5% for similar games; D1 3-5%, D7 under 1.5%, sessions about 22 minutes. https://devforum.roblox.com/t/home-recommendations-barely-show-my-game-and-only-1-of-viewers-play-it-what-am-i-doing-wrong-with-my-thumbnails/5029450 (12 Dec 2026)
- **Marketing blogs (weak):** some claim simulator D1 of 25-35% is "good" and 45-50% "excellent" (devmaxx, rolearn, bloxg). These are 2-3 times the GameAnalytics figures, give no method, and I would not plan on them.

### By genre

Not found. No source I could open gave real retention numbers split by simulator / incremental / tycoon / anime. The genre view exists only inside your own dashboard.

### My reading

[Inference] A working scale for D1: under 8% poor, about 10% average, 13% good, 16%+ strong. For D7: under 1% poor, 1.6% average, 2.5% good, 4%+ strong. For D30: 0.5% average, 2% strong. For tile play-through: 1% looks low and 2-5% looks normal, but that rests on two anecdotes.

---

## 3. The first session

### What Roblox says

- Onboarding (also called FTUE, first-time user experience) is "the first few minutes". Three goals: teach the essentials and the core loop (the repeated action that drives progress), **get to the fun quickly**, and **leave players wanting more** by showing short, mid and long-term goals and ending on a designed moment of joy. [Roblox] https://create.roblox.com/docs/production/game-design/onboarding (updated 11 Dec 2026)
- "Aim to get users to the fun quickly, ideally within 5 minutes." [Roblox] retention page (link in section 2).
- Leaving within 60 seconds, or within 61-180 seconds, is now a top negative ranking signal. Staff named confusing onboarding and crashes as causes. [Roblox] Q&A video, 18 Jun 2026 (link in section 1).
- Use low early level thresholds so players level up fast; give enough starter currency to enjoy things but not so much that there is nothing to earn. [Roblox] onboarding page.
- Three techniques: visual cues (highlight the button, dim the rest; pictures need no translation and suit young readers and small screens); just-in-time tutorials that appear when a feature is first met instead of one long fixed tutorial; timed hints that appear only for stuck players (example: most players find a button within 10 seconds, so a highlight shows at 11). [Roblox] https://create.roblox.com/docs/production/game-design/onboarding-techniques (updated 11 Dec 2026)
- **Funnel events** are the measuring tool. Log each onboarding step with `AnalyticsService:LogOnboardingFunnelStepEvent(player, stepNumber, stepName)`; start it on player join; log from the server only. The dashboard shows the percentage lost between steps (Roblox's example shows 70% lost between step 1 and step 2). Up to 10 funnels; a repeatable version exists for shop flows. Breakdowns by age, gender, device and three custom fields. [Roblox] https://create.roblox.com/docs/production/analytics/funnel-events (updated 11 Dec 2026)
- Roblox says onboarding is "often where most users are lost". [Roblox] same page.

### Third-party

- Dubit (a Roblox studio that sells development services, so weak): a new game has "about 30 seconds" to win a player. No data given. https://dubit.io/library/what-makes-a-new-roblox-game-take-off (16 Sep 2026)

### Not found

Real drop-off curves for the first 30 seconds to 5 minutes from named successful games. A final search for RDC 2026 talk recaps could not be run.

---

## 4. Icons and thumbnails

### What Roblox says

- **Thumbnail personalization** is the built-in test tool. Upload 2-5 thumbnails; the system shows each to random players, then gives most views to the winner for each player group (a "multi-armed bandit", meaning it shifts traffic to winners automatically). Roblox's test showed +8.5% average on the old QPTR measure, up to +50%. [Roblox] https://create.roblox.com/docs/en-us/production/publishing/thumbnails (updated 11 Dec 2026)
- A staff post reported +12% average and up to +56%, across 8,000+ games, and gave five tips: do not restart a test within 7 days; keep several thumbnails active; show new content; make the variants clearly different (different gameplay, characters, motivation); expect a dip when impressions surge. [Roblox] https://devforum.roblox.com/t/5-tips-from-roblox-staff-to-get-the-most-out-of-thumbnail-personalization/3471689 (13 Feb 2025)
- Since July 2025 a new test keeps most traffic on your current winner. [Roblox] https://devforum.roblox.com/t/thumbnail-personalization-now-remembers-your-existing-winning-thumbnails/3793665 (1 Jul 2025)
- **Icons cannot be tested.** One icon per language. A staff member said there is no icon performance graph. [Roblox] https://create.roblox.com/docs/en-us/production/publishing/experience-icons (updated 11 Dec 2026); staff reply in https://devforum.roblox.com/t/boost-your-discovery-with-the-improved-recommended-for-you-algorithm-and-analytics-for-creators/3587441 (31 Mar 2025)
- Icon rules: square, 512x512 or larger, must stay clear when shrunk to about 150x150, show what the player will actually find, use colour to signal tone, avoid unclear symbols. Thumbnails: 16:9 at 1920x1080, real gameplay, keep key content away from the bottom edge. [Roblox] icon and thumbnail pages above.
- **Video on Home tiles (2026).** Games with gameplay video saw up to +39% playtime in RFY tests (May-Jul 2026); in Standout Games, +47% quality plays. Limit 3 uploads a month; must be real gameplay with in-game UI; no voice-over, no promo text. Thumbnail page says videos are not shown on Xbox, PlayStation or VR. [Roblox] "How we are improving Home" thread (link in section 1); thumbnails page.
- In sponsored tiles, the 16:9 format gave an estimated +57% quality play-through rate. [Roblox] 5 Aug 2025 Ads Manager post (link in section 1).

### Third-party

- Typical click rates: Roblox publishes none. One developer: 9.4% of tile viewers opened the game page and about 1% played; ad click rate 2.6-5.6%; about 22% of ad clickers played. [Third party, one anecdote] 12 Dec 2026 thread above.
- An opinion piece argues thumbnail tests on small games have too little traffic to trust. [Third party, weak] https://rowatcher.com/news/why-roblox-thumbnail-a-b-testing-fails-before-it-starts

### Not found

Any measured evidence on what icon designs (faces, text, colours) win clicks.

---

## 5. How new games get their first players in 2026

### What Roblox says

- **Ads Manager.** The "Plays" goal is the one for new games. You set a budget and Roblox bids for you; no minimum budget is stated; first-time card users are charged 5 USD up front. Up to 10 thumbnails per campaign. Placement: sponsored tiles on Home (now mixed into RFY) and in search. [Roblox] Ads Manager docs (link in section 1).
- **Cost per play**: average 0.008 USD for Plays campaigns (about 8 USD per 1,000 plays). [Roblox] 5 Aug 2025 post. "Over 71% cheaper" after engine improvements. [Roblox] https://devforum.roblox.com/t/ads-for-creators-rdc-recap-and-what%E2%80%99s-next/3929106 (10 Sep 2025). **No newer average was found for 2026.**
- Ads bring extra players: in 21 studied campaigns, a median 14% lift in play sessions and 10% in players retained at day 7. "Highly retentive games now get better ad distribution." [Roblox] https://devforum.roblox.com/t/ads-manager-rdc-recap-earnings-roas-reporting-incrementality/4909790 (2 Oct 2026)
- More than 70% of the top 100 games by Robux spent ran ads in Q3 2026. [Roblox] Q3 2026 shareholder letter. The five newest games to reach the top 20 by earnings all started with ads. [Roblox] 10 Sep 2025 post.
- Staff advice: start with a small budget; "if the retention is terrible, then you should probably improve your game before you spend more money on ads." They mention a popular 2025 game that spent under 100 USD on ads before Home picked it up. [Roblox] Oct 2025 video (link in section 1).
- **Search** is moving from exact title matching to understanding intent (for example "food games"). Copycat names and images rank lower. [Roblox] discovery page.
- **Standout Games** favours novel games; copies or reskins of popular games are "a hard sell"; a gameplay video is strongly encouraged. [Roblox] https://create.roblox.com/docs/en-us/creator-programs/standout-games
- **Update cadence.** Roblox's guidance: small updates every 2-4 weeks, larger ones every 2-3 months; elsewhere "weekly to monthly" depending on team size. The algorithm re-tests games daily, and updates matter through their effect on the signals. [Roblox] retention page; https://create.roblox.com/docs/en-us/production/game-design/liveops-essentials ; discovery FAQ.
- **Old games can regrow**: a low number of plays from any source restarts testing. [Roblox] discovery FAQ.

### Third-party

- **Creator marketing prices (all from vendors selling the service, weak):** short-video clip campaigns about 0.83-1.46 USD per 1,000 views (https://contentrewards.com/articles/how-to-promote-a-roblox-game, Nov 2026); small creators 50-150 USD a video, mid-size 200-800 USD, large 1,000-5,000 USD (https://bloxg.com/statistics/roblox-marketing-statistics-2026).
- **Weekly updates:** Grow a Garden released events and exclusive items weekly, timed to Saturdays, and players had to be online to claim them; its developers later said keeping weekly updates fresh was hard. [Third party] https://en.wikipedia.org/wiki/Grow_a_Garden

### Not found

- Whether weekly updates beat fortnightly ones on any measured outcome.
- Any data on the effect of redeem codes.
- Any Roblox statement on relaunching as a brand-new experience versus updating the existing one.

### Wipe/relaunch: my reading

[Inference] Roblox's statements point to the choice mattering little to the algorithm itself: ranking uses per-user averages from recent RFY players, old games can regrow, and 40% of the top-100 RFY games are under three months old. What differs is practical. Keeping the existing experience keeps its favourites, followers, like ratio and any Kids and Select progress or status. A brand-new experience starts the 16+ trial and the 100-play requirement from zero but drops any poor like ratio. Either way, the first RFY players after relaunch set the early signals, so the first-session experience must be ready before traffic arrives. This is reasoning, not something Roblox has confirmed.

---

## 6. Audience facts

### What Roblox says (Q3 2026 shareholder letter, 29 Oct 2026, link in section 1)

- 138 million daily users (down 9% on a year earlier, up 12% on the previous quarter); nearly 34 billion hours; 30 million monthly paying users.
- **Age, among users who completed an age check: 34% under 13, 37% aged 13-17, 29% aged 18+.** 64% of daily users have age-checked. In the US, 18+ is 37%. These are Roblox's estimates.
- Fast growth in India (+37%), Japan (+33%), Saudi Arabia (+30%), France (+12%), Germany (+13%).
- Device split: **not disclosed by Roblox** in anything I found.

### Third-party

- Regional daily users, Q3 2026: US and Canada 24M, Europe 32M, Asia-Pacific 42M, rest of world 40M. From a small outlet, not checked against Roblox's tables. [Third party, low confidence] https://www.gamingamigos.com/post/roblox-q3-2026
- **Devices, two conflicting pictures:**
  - GameAnalytics (players in 17,000+ games using its tool, Aug 2025-Jul 2026): 44% use both mobile and PC, 40.8% PC only, 11.6% mobile only, 3.7% touch a console at all. [Third party] 2026 report above.
  - Compilations citing Statista/Backlinko: about 80% of sessions on mobile, 17% desktop, 3% console (Dec 2024 data). [Third party, older, not verified]
  - [Inference] Both can be partly true: most players own a phone and a PC, and phones take most sessions. Phone-vs-tablet split: not found.
- **Session lengths** (GameAnalytics 2026): the median player's session is 7.3 minutes; median total daily play 22.4 minutes; median player has 3 sessions a day; the top 10% play over 2 hours a day.
- Grow a Garden's developer said about 35% of its players are under 13. [Third party] Wikipedia page above.
- A full top-countries ranking: not found.

### What Roblox's UI guidance says

- Pick font sizes readable on phones, avoid thin or decorative fonts, test on real devices at the smallest size, use high contrast, scale element sizes (not only positions) with the screen. No pixel numbers are given for text or touch targets. [Roblox] https://create.roblox.com/docs/en-us/production/publishing/adaptive-design (updated 11 Dec 2026)
- Orientation is the developer's choice (`ScreenOrientation` setting); "support landscape and portrait if the game supports both." [Roblox] https://create.roblox.com/docs/input/mobile and the page above.
- Pictures and highlights beat text for young players and small screens. [Roblox] onboarding techniques page.

---

## 7. Top idle / incremental / simulator / "brainrot" games, 2025-2026

Concurrent players (CCU) means people in the game at the same moment. Figures are from trackers and press, not Roblox, unless marked.

- **Steal a Brainrot** (released 16 May 2025). Buy or steal meme characters that earn money over time, with "rebirth" (prestige). Peaks: 5M (Jul 2025), 20M (Aug), 24M (13 Sep), **25.4M (Oct 2025)**, the record for any Roblox game. Averaged about 1M in Sep 2025. In Nov 2026: about 67,000 average, 944,000 peak. https://en.wikipedia.org/wiki/Steal_a_Brainrot ; https://rostats.io/charts/2026-11
- **Grow a Garden** (released 26 Mar 2025). Idle farming where crops grow while you are offline. First version built in about three days; had about 1,000 concurrent players when a studio bought in (Apr 2025). Peaks: 5M (18 May), 16M (14 Jun), 21.3M (21 Jun), **22.3M (23 Aug 2025)**. Over 35 billion visits by May 2026. https://en.wikipedia.org/wiki/Grow_a_Garden
- **Steal An Egg and Collect Rare Pets**: top game in Nov 2026, about 794,000 average, 7.6M peak that month (rostats); Wikipedia lists an all-time peak of 14.25M. https://rostats.io/charts/2026-11 ; https://en.wikipedia.org/wiki/List_of_Roblox_games
- **99 Nights in the Forest** (survival, not idle, shown for scale): 14.2M peak; about 161,000 average in Nov 2026.
- **Throw Food For Animals**: went from about 13,000 to 234,000 average and set a 2.47M record in the week of 19 Nov 2026. https://rblxstat.com/blog/roblox-updates-and-records-2026-11-19
- Other collection/luck/simulator games, Nov 2026 averages (rostats): Break and Steal an Egg 83,000 (657,000 peak); Fisch 70,000; Fish It! 66,000; Anime Crusaders X 63,000; Pet Simulator 99 59,000; Sol's RNG 39,000; Blox Fruits (pirate anime, action) 276,000.
- Smaller clicker games in a third-party catalogue show hundreds to low thousands of concurrent players. [Third party, weak] https://rbxtcg.com/en/guides/incremental-idle
- **[Roblox]** "Break and Steal an Egg" and "Huss Valley" were "created almost entirely with AI" and reached the top 20 by concurrent players in Q3 2026. Q3 2026 shareholder letter.

[Inference] The ceiling for idle-style games is the highest on the platform (22-25M), but those peaks came from synchronised live events and fell fast: Steal a Brainrot is at under 0.3% of its peak a year later. The steady level for a successful game in this family is tens of thousands concurrent. Every one of these hits is a 3D world with avatars and other players visible. **I found no example of a 2D, UI-only game in the top charts.** That is an absence in what I searched, not proof it cannot work.

---

## What this means for a UI-only idle game

Everything in this list is inference built on the facts above.

1. **Plan for the Kids and Select gate before launch.** Until the game has 100 plays from highly engaged, age-checked players in 60 days, under-16s cannot see it. Budget for the 1,000 Robux fee (or Plus/Premium), complete the full content questionnaire, and consider a small "Plays" or "Engagement" ad campaign to reach the bar. Expect early retention numbers to come from 16+ players only.
2. **Check gacha rules against the rating.** Rerolls bought with Robux, or with currency bought with Robux, count as "paid random items": odds must be shown before purchase and some players must be blocked from them (https://create.roblox.com/docs/production/monetization/paid-random-items). How this affects the Minimal/Mild/Moderate rating needed for Kids and Select: not checked, see open questions.
3. **The first 60 seconds and first 3 minutes are scored directly.** A UI-only game has no world to wander in, so the first screen must give a tap, a reward and a visible number going up within seconds. Avoid long loading, intro text walls, or a forced multi-screen tutorial. Log an onboarding funnel from the moment the player joins.
4. **Tile click rate is a top signal and a likely weak spot.** Thumbnails must show real gameplay, and this game's real gameplay is menus. Upload 4-5 clearly different thumbnails, plus a gameplay video, and let personalization choose. The icon cannot be tested, so pick it carefully and check it at 150x150.
5. **Idle time does not earn algorithm credit past 60 minutes a day.** Play days per user is what counts. Design for many short return visits (offline earnings to collect, daily rewards, timers, a rebirth goal for tomorrow) over one long AFK session.
6. **Days 2-7 and 8-28 now matter as much as day 1.** Jobs, Fishing, Crew, Rebirth and the Battle Pass are the tools for this. Show the long-term goals during the first session, as Roblox advises.
7. **Co-play is a signal this game currently scores zero on.** It is in the second tier, so it is not fatal, but a light reason to join a friend (crew bonuses when a friend is in the same server, gifting, co-op boss) would add a signal most UI games lack.
8. **Spend days per user is a signal too.** Many small repeat purchases and a first-purchase offer fit the algorithm better than one large pass. Roblox itself recommends welcome offers for first-time buyers.
9. **Set realistic targets.** D1 13%+, D7 2.5%+, D30 0.9%+ would put the game in the top quarter of large games by GameAnalytics' figures; 16% / 4% / 2% is top 10%. A new idle game posted this week had D1 of 3-5% despite 22-minute sessions, which shows long sessions alone do not bring players back.
10. **Ad traffic gets you tested but never counts in ranking.** Use small ad spends (tens of dollars) to get the first plays and to test thumbnails, and fix retention before spending more. The same goes for YouTube/TikTok traffic.
11. **Design for a phone first, with pictures over words.** About a third of age-checked users are under 13, growth is strongest in non-English markets, and Roblox says visuals need no translation. Large buttons, few words, high contrast. Portrait is allowed, but Home tile video and thumbnails are 16:9, and many players are on PC, so the layout must also work in landscape.
12. **Do not copy a hit's name or art.** Lookalike names and images are pushed down in search and recommendations, and Standout Games rejects reskins. A UI-only pirate idle game is at least different, which may help a Standout Games nomination.
13. **Use the built-in tools from day one:** onboarding funnel, retention split by source (so ad traffic does not hide what RFY players do), the Home Recommendations tab, and Experiments once there are about 1,000 daily players.

## Open questions I could not answer

1. The relative weights of the signals. Roblox published a chart on 15 Jun 2026, but it is an image and its values did not come through.
2. Real benchmark numbers by genre (simulator, incremental, tycoon, anime). Only visible inside a game's own dashboard.
3. Whether Roblox's own dashboard retention figures match GameAnalytics' definition. If they differ, the targets above need adjusting once real data exists.
4. Whether AFK or idle time counts as playtime, and whether offline progress is treated differently. Not addressed by Roblox anywhere I found.
5. Whether a relaunch as a new experience is treated differently from updating the existing one. Not addressed by Roblox.
6. How a paid gacha affects the content rating and Kids and Select eligibility.
7. Whether the 100-play threshold is confirmed live. The docs say 100; forum posts conflict on the exact start date (19 Nov 2026 appears in a post header).
8. Roblox's official device split (phone / tablet / PC / console) and a top-countries ranking.
9. Typical tile click-through and play-through rates across many games. Only two developer anecdotes found.
10. Current (2026) average cost per play for ads. The latest Roblox figure is from August 2025.
11. Whether weekly updates measurably beat slower cadences, and any data on redeem codes.
12. Whether any 2D, UI-only game has reached meaningful scale on Roblox.
13. What was said at RDC 2026 sessions on discovery and first sessions. The search allowance ran out before this could be checked.

## What was looked at and how to repeat it

- Done on 13 December 2026 by web search and by opening each page linked above. No project name, person name or email was used in any search or URL.
- Order of work: (1) Roblox Creator Hub docs: discovery, discovery FAQ, retention, monetization, funnel events, onboarding, onboarding techniques, thumbnails, experience icons, Ads Manager, Kids and Select, experiments, benchmarks API, adaptive design, the two video transcripts. (2) DevForum announcements, found by searching for "Recommended For You algorithm", "Home recommendations", "thumbnail personalization", "Ads Manager cost per play", "Highly Engaged Player threshold". (3) Roblox newsroom post of 15 Jun 2026 and the Q3 2026 shareholder letter on sec.gov. (4) GameAnalytics 2025 and 2026 Roblox reports. (5) Trackers (rostats.io, rblxstat.com) and Wikipedia for player counts. (6) Two DevForum help threads for developer-reported numbers.
- To repeat: open the Creator Hub pages first (they showed "last updated 11 Dec 2026"), then check the DevForum Announcements category for anything newer on "discovery", "analytics" or "Kids and Select".
- Pages that would not open: the shareholder letter PDF (the sec.gov HTML copy worked), one vendor blog on retention, and two press articles on the mobile share of hours.
