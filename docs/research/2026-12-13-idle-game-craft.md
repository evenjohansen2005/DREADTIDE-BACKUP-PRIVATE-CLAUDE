# Idle-game craft, and whether a UI-only game can work on Roblox

Research date: 13 December 2026. All sources were read on that date; each source's own date is given after its link.

How to read this file. Every claim is tagged:

- **[FACT]** = a number or statement published by the source named.
- **[OPINION]** = a developer's or writer's view. Blog and tracker-site articles are marked "weak".
- **[INFERENCE]** = my own reasoning from the facts. Not something a source said.
- **not found** = I looked and could not find it. I have not guessed.

Limits of this research. The web-search allowance ran out part-way through, so the later part relied on pages I could open directly. Several good sources refused to load (GamesBeat interview with the Grow a Garden developer, PC Gamer article bodies, SlideShare decks for two of the three Kongregate talks, Fandom wikis, the Melvor Idle Wikipedia page). Roblox player counts come from third-party trackers (RoWatcher, RoTrends, Bloxodes) that disagree with each other; treat them as rough.

## Summary

Successful idle games start with one action and one number, give the first upgrade within seconds and the first automation within about a minute, and reveal new systems one at a time as rewards. Costs grow exponentially while income grows more slowly, so the player always hits a wall, and prestige is the tool that breaks it. Mobile idle games are played in many short sessions (about 5 a day, about 8 minutes each) and their designers remove failure almost completely; the research I found says early experiences should be as easy as possible. On Roblox, the big "idle" hits of 2025-2026 (Grow a Garden, Steal a Brainrot, Pet Simulator 99, Fish It, Sol's RNG, Bee Swarm Simulator) all put the idle loop inside a shared 3D place where avatars stand next to each other. I found no UI-only Roblox game anywhere near the top charts: the closest examples I could verify sit at roughly 100 to 300 concurrent players, with one incremental that peaked at 3,000 to 8,700. Roblox's own guidance says players want their avatars to be seen and that single-player games "find it harder to build and retain an audience". A UI-only idle game is therefore a bet against the platform's habits. It can still be a good small game, but only if the first three minutes are flawless, the first fight cannot be lost, pages unlock one by one, and other players are made visible inside the menus.

---

## 1. The first five minutes of a successful idle game

### What the classic games do

**Cookie Clicker**
- [FACT] The player clicks one big cookie for 1 cookie per click. The first building (Cursor) costs 15 cookies and makes 0.1 per second; the second (Grandma) costs 100 and makes 1 per second; then Farm 1,100, Mine 12,000, Factory 130,000. Each repeat purchase costs 15% more. https://cookieclicker.wiki.gg/wiki/Building (wiki, undated) and https://en.wikipedia.org/wiki/Cookie_Clicker (read 13 Dec 2026)
- [INFERENCE] So the first purchase comes after 15 clicks (about 10 seconds) and the first real automation (a Grandma) inside the first one to two minutes.
- [OPINION] "The initial 5 minutes of play showers the player in feel-good moments"; rewards then thin out along an exponential curve. https://gamedeveloper.com/design/the-recipe-behind-cookie-clicker (28 Oct 2013, developer blog)
- [FACT] Later systems are gated by progress: sugar lumps appear after 1 billion cookies baked and take 24 hours to form; they unlock minigames. Players reach billions "quickly" and eventually 10^72. https://en.wikipedia.org/wiki/Cookie_Clicker

**AdVenture Capitalist**
- [FACT] "The player starts out on Earth with a single investment: a lemonade stand." Tapping it earns money; hiring a manager makes it run by itself, "even when offline". A second world unlocks at 100 trillion dollars. https://en.wikipedia.org/wiki/AdVenture_Capitalist (read 13 Dec 2026)
- [FACT] The lemonade stand's cost grows 7% per purchase; with 10 stands the next costs about 7.87 while income is 16.7 per second, so early purchases come seconds apart. Income doubles at 25 and 50 owned. https://gamedeveloper.com/design/the-math-of-idle-games-part-i (13 Oct 2016, by the game's mobile producer)

**Clicker Heroes** (the closest classic to "idle game with boss fights")
- [FACT] The player clicks a monster, earns gold, and hires heroes who "automatically damage the monster". Ten kills clear a level. From level 5, every fifth level is a boss with a timer. Prestige ("Ascension") arrives after level 100. https://en.wikipedia.org/wiki/Clicker_Heroes (read 13 Dec 2026)

**Egg, Inc.**
- [FACT] One big red button releases chickens; money buys research. Trucks arrive with gifts every few minutes and drones fly past to be tapped. https://en.wikipedia.org/wiki/Egg,_Inc. (read 13 Dec 2026)
- [FACT, weak source] The game always shows a list of three missions, and prestige only becomes available when a mission offers soul eggs as its reward. https://www.levelwinner.com/egg-inc-ultimate-guide-tips-tricks-running-egg-empire/ and https://www.touchtapplay.com/egg-inc-how-to-prestige/ (fan guides, seen as search summaries only)

**Idle Miner Tycoon**
- [FACT] The first test version had no in-app purchases, no social features, no long-term goals and no cloud save, and still got Day-1 retention of 63% to 81% (most games: about 40%). The whole loop (mine, transport, sell, upgrade) is visible on one screen. https://www.gameanalytics.com/blog/making-a-hit-idle-game-eight-lessons-from-kolibri-games (talk by Kolibri's business-development director; page updated 26 Feb 2025)

**Candy Box, Kittens Game, Universal Paperclips**
- [OPINION, developer] "In Candy Box you start with a single button and end with an rpg system, inventory and world map." (developer of Kittens Game). "You're learning a thing … and then they introduce a whole new system" (Frank Lantz, Universal Paperclips). The paper calls this "progressively disclosing more aspects of the system". https://par.nsf.gov/servlets/purl/10174274 (peer-reviewed interviews with six idle-game designers, CHI PLAY, Oct 2019)

### What current Roblox games do in the first minutes

- [FACT] **Grow a Garden**: the player starts with two dirt plots, a shovel and 20 coins. A top-bar button teleports them to the seed stall; two carrot seeds cost 10 each; a carrot shows a countdown such as "7.6s"; two carrots sell for 62. So the money triples in the first loop. https://allthings.how/how-to-play-grow-a-garden-beginners/ (guide, updated 7 Nov 2026)
- [FACT, weak source] **Steal a Brainrot**: 100 starting cash, a first character costing 25 from a conveyor belt, then walk to a "Collect" pad. https://allthings.how/?p=3029 (guide, seen as search summary). [FACT] "The player starts with a base … and a small amount of currency"; characters "passively generate income over time". https://en.wikipedia.org/wiki/Steal_a_Brainrot (read 13 Dec 2026)
- [FACT] **Sol's RNG**: the "Roll button sits at the bottom of the screen and is available the moment you load". Auto-roll sits next to it. https://allthings.how/sol-s-rng-on-roblox-how-to-play-full-guide/ (guide, updated 1 Sep 2026)
- [FACT, weak source] **Pet Simulator 99**: the starter egg is free and gives two pets, which then break coin piles by themselves; the first rebirth is in Area 25 and costs 750k. https://progameguides.com/roblox/how-to-get-rebirth-in-pet-simulator-99/ and https://dungeonpath.com/posts/pet-simulator-99/beginner-guide/ (guides, seen as search summaries; pages would not load)

### Summary table

| | First 10 seconds | First minute | First five minutes |
|---|---|---|---|
| Cookie Clicker | Click, number goes up | First building bought | Several building types; first automation running |
| AdVenture Capitalist | Tap the one business | Buy more of it, seconds apart | Second business; manager (automation) |
| Clicker Heroes | Click a monster, it dies | First hero hired | First boss at level 5 |
| Grow a Garden | Told where the shop is | Seeds planted; crop ready in under 10 s | First sale triples money |
| Sol's RNG | Press Roll | Several rolls, first rarer result | Auto-roll on |

[INFERENCE] The pattern is the same everywhere: one action and one number visible at the start; first purchase inside 10 to 30 seconds; first thing that earns by itself inside one to two minutes; never more than one or two systems on screen at the start. A published "time to first big-number moment" in seconds: not found.

---

## 2. Pacing maths in plain words

- [FACT] The core trick: "costs grow exponentially while production grows at a linear or polynomial rate". Early on income beats cost, "eventually the costs become overwhelming". https://gamedeveloper.com/design/the-math-of-idle-games-part-i (13 Oct 2016)
- [FACT] Typical cost growth per purchase: 7% (AdVenture Capitalist lemonade), 10% (Derivative Clicker), 15% (Cookie Clicker). Same source; https://gamedeveloper.com/disciplines/the-math-of-idle-games-part-ii (14 Dec 2016); https://cookieclicker.wiki.gg/wiki/Building
- [OPINION, economy designer] People notice a 20% change but not a 1% change, so every upgrade must be a clear jump against the current baseline; hence exponential everything. Example tuning: +10% output per level, +15% cost per level. https://ericguan.substack.com/p/idle-game-design-principles (18 Jun 2025, blog)
- [FACT] Prestige gives "the ability to reset with a huge boost that gives a sense of power and progress" and brings numbers back to a manageable size. Prestige currency usually grows with a fractional power of earnings: to double it you must earn about 4 times more (Realm Grinder), 3 to 4 times (AdVenture Capitalist), 8 times (Cookie Clicker) or 128 times (Egg, Inc.). https://gamedeveloper.com/design/the-math-of-idle-games-part-iii (1 Feb 2017)
- [FACT] "Common rule of thumb is to reset when you would gain somewhere in the range of +50% to +200% prestige currency." If cycles are faster, players push the reset point higher; if slower, it "could get tiresome". https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507 (Kongregate talk, GDC Europe, Aug 2016)
- [OPINION, developer of Tap Titans] After prestige the early stages pass "with ease. And then when you hit a wall you start to think about what things you should be upgrading for your next run." https://par.nsf.gov/servlets/purl/10174274 (Oct 2019)
- [FACT] One game (Nonstop Knight) was praised for a "clever speed-up system to get through early, trivial content when prestiging". Quest for Progress slides, Aug 2016 (link above).
- **When should the first prestige happen?** A published target in minutes or hours: **not found.** Data points: the worked model in Math of Idle Games Part III shows one long prestige cycle starting at 120 minutes, but the author warns it is not a simulation of real players. The Cookie Clicker community recommends a first reset at 365 prestige levels (https://cookieclicker.wiki.gg/wiki/Ascension, undated), which by the game's formula means about 4.9 × 10^19 cookies, far beyond a first session. Pet Simulator 99 places the first rebirth at Area 25 (weak source above). [OPINION, blog] First session lasts 15 to 60 minutes, then check-ins drop to hourly, then a couple a day, then weekly (Guan, 2025).
- **Offline earnings.** [FACT] AdVenture Capitalist is credited with one of the first offline-earning systems. https://en.wikipedia.org/wiki/Incremental_game (read 13 Dec 2026). [FACT] Egg, Inc. caps offline earnings at 2 hours, tells the player so, and sells longer caps. https://www.pocketgamer.biz/egg-inc-idle-games-gold-standard/ (23 Aug 2016). [OPINION, Kongregate producer] "I think this was a mistake, I churned out myself largely because of this." Quest for Progress slides, Aug 2016. [FACT] Clicker Heroes has no offline cap (Math of Idle Games Part III). [FACT] Bee Swarm Simulator added a voucher letting some machines work 24 hours offline in its 2025 Christmas event. https://rowatcher.com/news/the-simulation-takeover-why-casual-sims-rule-roblox-in-2026 (tracker-site article, 2026, weak). A tested "best" cap length: not found.
- **Return timers.** [OPINION, blog] Give each resource its own clock: one that fills in 20 to 30 minutes, one that fills in about 5 hours, one that takes 2 days, so both frequent and occasional players have something waiting (Guan, 2025).
- **Big numbers.** [FACT] Games use short suffixes (1M, 1T), scientific notation, or long names. https://en.wikipedia.org/wiki/Incremental_game. Research showing which notation players prefer, or at what size numbers stop meaning anything: not found. [INFERENCE] Quadrillions are normal in this genre and are not the problem by themselves. The problem is when the player cannot feel a difference. Show three digits and a suffix, show the change ("×2.3", "+40%") more prominently than the total, and keep fight numbers (health, damage) on a smaller, separate scale that prestige resets.

---

## 3. Active versus idle; sessions; stickiness

**What keeps a session going**
- [FACT] Cookie Clicker's golden cookies appear at random and fade after several seconds. https://en.wikipedia.org/wiki/Cookie_Clicker. Egg, Inc. has drones and a gift truck "every few minutes". https://en.wikipedia.org/wiki/Egg,_Inc.
- [FACT] Sol's RNG scatters potions and coins on the ground that players in the same server compete for, has a short obstacle course that gives about 30% extra luck for one minute, and cycles day, night and weather that change the odds. https://allthings.how/sol-s-rng-on-roblox-how-to-play-full-guide/ (1 Sep 2026)
- [FACT] Grow a Garden's seed shop shows a restock countdown ("New seeds in 1m 52s"). https://allthings.how/how-to-play-grow-a-garden-beginners/ (7 Nov 2026)
- [OPINION, developer of Tap Titans] Designers alternate "periods of heavy clicking activity, and enforced idleness" to create ebb and flow. CHI PLAY paper, Oct 2019.

**What brings the player back**
- [OPINION, Kongregate] Idle games have "a natural energy system without the need for an energy currency"; "the longer you're away from the game, the greater your incentive to return." https://gamedeveloper.com/design/the-rise-of-games-you-mostly-don-t-play (3 Mar 2015, report of GDC talk)
- [FACT] Grow a Garden's crops keep growing "even while the player is offline", and weekly exclusive items must be claimed while online. https://en.wikipedia.org/wiki/Grow_a_Garden (read 13 Dec 2026)
- [FACT] AdVenture Capitalist has run events about once a week since October 2015, and "the events recycle". https://en.wikipedia.org/wiki/AdVenture_Capitalist
- [FACT] Idle Miner Tycoon's weekend "event mines" "would often double our revenue for a weekend". Kolibri article (2025).
- [OPINION, GameAnalytics] Daily, weekly and monthly rewards; timed economy; limited-time events; reminders only for meaningful moments. https://www.gameanalytics.com/blog/how-to-keep-players-engaged-and-coming-back-to-your-idle-game (updated 17 Mar 2025)

**Session numbers**
- [FACT] Mobile idle games: 5.3 sessions per day, 8 minutes average session, 18% stickiness (daily users divided by monthly users) against 10.5% for hyper-casual. Top quarter of idle games: Day-1 retention 39.4%, 21 minutes of play per day; top tenth: 45.6% and 35 minutes. Same GameAnalytics article (2025). Day-7 and Day-30 figures for idle games specifically: not found.
- [FACT] Idle Miner Tycoon: sessions of about ten minutes. Kolibri article (2025).
- [FACT] All mobile games, 2025 data: median Day-1 about 22%, Day-7 under 4%, Day-30 about 0.7%. https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game (summary of GameAnalytics 2026 benchmarks, early 2026; seen as search summary)
- [FACT] **Roblox is much lower.** Roblox games in 2025: median user plays 2.0 sessions a day of 6.6 minutes, 16.8 minutes in total. For games whose sessions average 7 to 12 minutes, median Day-1 retention is 7.9%, Day-7 0.9%, Day-30 0.24%; the top tenth reach 11.6%, 2.0% and 0.75%. For games with 19 to 24 minute sessions the median is 11.5% and the top tenth 18.2% on Day 1. https://www.gameanalytics.com/reports/2025-roblox-report (data Jan 2023 to Jul 2025; page updated 24 Aug 2026). Caveat: this covers games that use GameAnalytics' tool, not all of Roblox.
- [FACT] What Roblox's recommendation system counts (most important first): the rate at which people who see the game play it, first-play bounce (leaving in under 60 seconds, or in 61 to 180 seconds), number of days played (Day 1, Days 2-7, Days 8-28), and playtime per user "with a maximum of 60 minutes per user, per game, per day". Then: days played together with friends, meaningful sessions, days with spending, Robux spent. https://create.roblox.com/docs/discovery (read 13 Dec 2026) and https://about.roblox.com/newsroom/2026/06/optimizing-discovery-great-games-reach-millions-players-roblox (15 Jun 2026)
- [INFERENCE] For an idle game this is mostly good news: Roblox rewards coming back on many different days, which is exactly what offline gains and daily rewards produce, and time beyond 60 minutes a day is not counted, so all-day AFK sessions add nothing. The bad news is that the first 3 minutes are measured directly.

**Long-term retention curves for idle games:** not found beyond the statement that retention is "amazing" and that three of Kongregate's ten most-played games were idle games (Mar 2015 report above).

---

## 4. Too many systems

- [FACT] Progressive disclosure "defers advanced or rarely used features to a secondary screen" and improves learnability, efficiency and error rate; "designs that go beyond 2 disclosure levels typically have low usability". https://www.nngroup.com/articles/progressive-disclosure/ (3 Dec 2006, usability research group)
- [OPINION, developers] Successful idle games treat each new system as a story beat: "things start small, slow and simple but then become bigger, faster". Universal Paperclips changes its whole interface three times, once per act. CHI PLAY paper, Oct 2019.
- [FACT] Idle Miner Tycoon launched with almost nothing and added resources, a world map, expeditions, skill trees, event mines and a season pass across more than 160 roughly weekly updates. Kolibri article (2025).
- [FACT, weak source] AFK Arena opens features by campaign stage: for example the tower after stage 2-12, double speed at 2-16, the wishlist at 4-4. https://theriagames.com/afk-arena/guides/feature-unlock-requirements (fan guide, undated)
- [FACT] Roblox's own advice: "Lengthy, detailed tutorials are liable to bore users"; keep early level thresholds low; show short, mid and long-term goals; end onboarding with a deliberate moment of joy. https://create.roblox.com/docs/production/game-design/design-for-roblox and https://create.roblox.com/docs/production/game-design/onboarding (read 13 Dec 2026)
- [OPINION, Roblox forum] On a Roblox incremental in testing, a player did not notice the upgrade list could scroll; nobody got past the opening stage; a "How to Play" button was judged unnecessary because the loop was obvious. https://devforum.roblox.com/t/how-good-is-my-incremental/4693268 (19-24 Jun 2026)
- Measured evidence that feature overload lowers retention in idle games: **not found.** Everything above is practice and opinion, though it all points the same way.
- [INFERENCE] How the successful games layer 10+ systems: (1) one system at the start; (2) each new system is unlocked by a visible goal in the system before it; (3) each unlock is presented as a reward with its own moment; (4) locked systems are either hidden or shown as a locked tile with the requirement written on it; (5) at most one new system per session early on.

---

## 5. Roblox specifically

### The biggest idle, incremental and simulator games, 2025-2026

| Game | What it is | Player count (source, date) |
|---|---|---|
| Grow a Garden | Farming idle game; crops grow offline | Record 22.3 million concurrent on 23 Aug 2025; had about 1,000 concurrent in April 2025 when a studio bought in (Wikipedia, read 13 Dec 2026). Later fell out of the top 10 by Dec 2025 (Newzoo summary, 17 Apr 2026: https://gamedevreports.substack.com/p/newzoo-top-roblox-games-in-2025). About 89K in July 2026 (search summary of a guide site, weak) |
| Steal a Brainrot | Buy characters that earn passively; steal from other players; rebirth | Peak 25.4 million in Oct 2025; 12.8 million during a concert in Jan 2026 (Wikipedia, read 13 Dec 2026); about 151K in June 2026 (https://rowatcher.com/news/the-most-popular-roblox-games-right-now-ranked-by-live-players, June 2026) |
| Fish It! | Simplified fishing simulator | Peak 2.7 million in Dec 2025; 143K in June 2026 (RoWatcher, 2026); 91.4K (Bloxodes list, date uncertain, see below) |
| Pet Simulator 99 | Pets collect coins by themselves; eggs; zones; rebirth | About 78K in June 2026 (RoWatcher). Its predecessor peaked at 1.48 million (https://en.wikipedia.org/wiki/List_of_Roblox_games) |
| Bee Swarm Simulator | Bees follow the player and collect pollen; quests | 65K to 145K daily range (RoWatcher "Simulation Takeover", 2026); 93.1K (Bloxodes) |
| Sol's RNG | Press a button to roll for rare auras | Launched Dec 2023; about 38K to 44K concurrent; tracker peak 193K in Nov 2026 (https://rowatcher.com/games/5361032378/sol-s-rng-x-ado, read 13 Dec 2026). Other trackers give 156K (Apr 2026) and 187K |
| +1 Speed Keyboard Escape | Fast-cycle "+1" incremental obstacle game | About 307K in June 2026 (RoWatcher); 25.9K (Bloxodes) |

Bloxodes list: https://bloxodes.com/lists/top-trending-roblox-incremental-simulator-games. The page showed live counts when read on 13 Dec 2026, but a search summary dated it 4 April 2026, so its date is uncertain.

Peak for Pets Go, and for Sol's RNG at its early-2024 height: not found.

### How their first minutes work

See section 1 for Grow a Garden, Steal a Brainrot, Sol's RNG and Pet Simulator 99. In addition:

- [FACT] In Grow a Garden the Robux offers are present from the first shop visit but never block the player: a "Pass" button at the side, a "RESTOCK" button in the shop header, a Robux price next to the coin price on each seed (3 Robux for a carrot seed), a "Gift" button, and a "Harvest All" sign. https://allthings.how/how-to-play-grow-a-garden-beginners/ (7 Nov 2026)
- [FACT] In Steal a Brainrot, gear can be bought with in-game cash or Robux, and critics say "the best items are only available for cash". https://en.wikipedia.org/wiki/Steal_a_Brainrot
- [FACT] Bee Swarm Simulator: "bees follow players around, collect pollen to make honey"; quests and events keep players engaged. https://en.wikipedia.org/wiki/List_of_Roblox_games. A step-by-step of its first minutes: not found. Same for Fish It!.
- [OPINION, reviewers] Grow a Garden "appears more like a prototype than a finished game" (Kotaku) and is "a pretty standard AFK game" (PCGamesN); its simplicity was praised. Steal a Brainrot is "addictive" because of its "lack of complexity and straightforward gameplay loop" (Screen Rant). Both via Wikipedia pages above.
- [OPINION, weak] Games with no enemies and no way to fail are the fastest-growing kind; the leaders share "zero-skill entry with infinite depth". https://rowatcher.com/news/top-10-roblox-games-by-players-march-2026-data-breakdown and the "Simulation Takeover" article (2026, tracker site)

### Are any successful Roblox games UI-only?

Blunt answer: **I could not find one.** Every game in the table above takes place in a 3D map with a walking avatar. (That last point is from my own knowledge of these games plus the sources' descriptions of plots, bases, conveyor belts, islands and zones; no source states it as a list.)

The nearest cases:

- [FACT] **Sol's RNG** is the closest big success. The core action is one on-screen button. But it is wrapped in a 3D island shared by up to 20 players: auras are "visual cosmetic effects that surround a player's character", potions spawn on the ground for players to race for, there is a crafting workshop to walk to, and there are co-op boss raids for up to eight players. https://allthings.how/sol-s-rng-on-roblox-how-to-play-full-guide/ (1 Sep 2026); https://rowatcher.com/news/sol-s-rng-and-the-luck-based-game-craze-why-players-keep-rolling (after Mar 2026, weak)
- [FACT] In Sol's RNG the whole server is told when someone rolls something rarer than about 1 in 100 million; mid-tier rolls get a coloured server message and a cutscene; common rolls are silent. https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/ (guide, 2026, seen as search summary)
- [FACT] **Word Bomb** was named by a forum poster as "a fun and successful game which is only composed of GUIs". Its numbers: about 108.8 million visits since December 2018, but only about 126 concurrent players, with a tracker peak of 303 on 24 Jul 2026. https://rowatcher.com/games/953622098/word-bomb (read via search, Dec 2026). I did not verify that it is fully UI-only.
- [FACT] **Everything Upgrade Tree**, an incremental released 2 Nov 2024: 43.3 million visits, about 90 to 310 concurrent now, peak 3,000 (RoWatcher, Feb 2026) or 8,700 (RoTrends, undated). https://rowatcher.com/games/6749892429/everything-upgrade-tree and https://rotrends.com/game/6749892429. Whether it has no 3D world: not confirmed.
- A UI-only Roblox game with a sustained five-figure player count: **not found.**

### What Roblox and its developers say

- [FACT, Roblox documentation] "Users spend a lot of time and money on their avatars and typically want them to be seen by their friends and other users." "Encouraging social gameplay can also help with retention, as users can act as evergreen sources of content for each other." "For these reasons, single-player games often find it harder to build and retain an audience on Roblox." Also: "Most users play Roblox on mobile devices." https://create.roblox.com/docs/production/game-design/design-for-roblox (read 13 Dec 2026)
- [FACT, Roblox documentation] Avoid "individual server instances that keep friends apart". https://create.roblox.com/docs/get-started/strategies (read 13 Dec 2026)
- [OPINION, forum] "There is almost no such thing as a 'GUI Only' game that become successful" (seen as search summary of a forum reply). "It's pretty rare that any completed 2D games get popular… Still, it is possible." https://devforum.roblox.com/t/gui-based-game-idea/808583 (6 Oct 2020)
- [OPINION, forum] "People are on Roblox because they want a 3d game." Against: "There is little prohibiting you from including the social aspect into a 2D game." Also a technical warning: "Roblox's UI engine is meant for UI, which leads to it having a lot of limits" and "overall worse performance". https://devforum.roblox.com/t/2d-game-ideas-sharing/2929348 (14 Apr 2024)
- [OPINION, forum] For UI games: animations, many sounds ("a big deal"), two to four colours, achievements; think about "a young audience and multiplayer". One-player servers were recommended for UI-only games in this thread, which contradicts Roblox's own advice above. https://devforum.roblox.com/t/what-makes-a-good-ui-based-game/1562207 (23-25 Nov 2021)
- [OPINION, weak] RNG games are "extremely effective at short-term visibility" but "often experience high churn and fast replacement cycles"; a rare roll is "a shareable moment perfectly sized for TikTok, YouTube Shorts, and Discord". RoWatcher Sol's RNG article (2026).

### Why UI-only rarely works there

[INFERENCE] Four reasons, in order of weight:

1. **No audience for your luck.** In every hit above, the reward (a rare aura, a huge pet, a mutated crop) is seen by strangers standing next to you. A menu game has to rebuild that with feeds and announcements.
2. **The recommendation system counts days played with friends.** A game where friends cannot see each other gives them no reason to join each other.
3. **The first 60 and 180 seconds are scored.** Roblox players expect to move an avatar. A screen of menus has to explain itself faster than a world does.
4. **The store thumbnail must show the game truthfully**, and a menu is a harder picture to sell than a world.

---

## 6. Difficulty in an idle game with fights

- [FACT] Idle games are defined by "a low-pressure experience, characterized by the absence of failure states". https://en.wikipedia.org/wiki/Incremental_game (citing the 2015 Kongregate GDC talk)
- [OPINION, researchers and developers] In idle games players "tinker with a system, rather than encountering a confrontation that they can win or lose". CHI PLAY paper, Oct 2019.
- [FACT] Research on an online game with over 20,000 play sessions: "when difficulty was blindly assigned, the easiest games were most motivating"; players who barely won were the most motivated to continue. The authors conclude: "early game experiences should minimize difficulty and provide a moderate degree of novelty." https://hcii.cmu.edu/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games (11 May 2017) and paper summary https://repository.tudelft.nl/record/uuid:c8957097-737e-4587-9ec8-c42984c48957 (CHI 2017). Caveat: it was an educational game, not an idle game.
- [OPINION] "If the game offers an unfair and punishing first experience, the player will likely leave." https://www.gamedeveloper.com/design/16-reasons-why-players-are-leaving-your-game (8 Apr 2015, blog)
- [OPINION, weak] Steal a Brainrot "never punishes you too harshly. Lose your brainrot? Steal it back." (blog, Nov 2025, seen as search summary)
- [FACT] How Clicker Heroes handles fights: bosses appear only every fifth level, so four levels of sure wins come between each test, and the boss is a timer check on your automatic damage. https://en.wikipedia.org/wiki/Clicker_Heroes. What exactly happens on failure is not stated there; from my own knowledge the player simply returns to the previous level to keep earning, with no loss.
- [FACT] In Tap Titans a wall is the cue to plan the next prestige run (developer quote in section 2).
- Published data linking "lost the first fight" to a churn percentage in an idle or RPG game: **not found.** The only number I found is from gambling: a first session with wins on fewer than 15% of bets made players about 22% less likely to return next day (vendor data, seen as search summary; weak and from a different field).
- [INFERENCE] A first fight that three in four new players lose is far outside what this genre does. Nothing I read supports any loss at all in the first session. The safe pattern: the first several fights cannot be lost; they should look close (the "barely won" effect) but be fixed; the first real check comes only after the player owns at least one upgrade system; a loss costs nothing, shows the gap in plain numbers ("Your power 120, needed 200") and offers one button that leads to the page where power is gained.

---

## 7. Live operations on Roblox

- [FACT, Roblox documentation] "Aim for minor content updates every 1-2 weeks" and "major system updates every 2-3 months"; keep a 6 to 12 month roadmap; "scope updates to fit your team's capacity". https://create.roblox.com/docs/get-started/strategies (read 13 Dec 2026)
- [FACT, Roblox documentation] Release frequency "varies based on developers' capabilities, ranging from weekly to monthly". Regular releases should reuse existing systems (limited-time events, seasonal content); new systems go into major updates that may take "many months". Be realistic about how often the team can ship "without harming work-life balance". https://create.roblox.com/docs/production/game-design/liveops-essentials (read 13 Dec 2026)
- [FACT] Grow a Garden's events usually drop "early Saturday mornings" (for example Saturday 7 a.m. Pacific); stated reason: "With a younger crowd playing, kicking things off first thing on a Saturday just fits." https://www.iphoneincanada.ca/2025/07/18/what-time-does-grow-a-gardens-zen-update-go-live-on-july-19/ (18 Jul 2025). Each record came on an update day: 5 million on 18 May, 11.7 million on 31 May, 21.3 million on 21 June 2025, and the count fell to 7.6 million within an hour of that last peak. https://en.wikipedia.org/wiki/Grow_a_Garden
- [FACT] Weekly events proved too fast even for that team: players called events "rushed and not very inspired", and in July 2025 the developers formed two dedicated event teams. https://www.pcgamer.com/games/survival-crafting/robloxs-hot-gardening-game-gets-a-crack-squad-dedicated-to-new-events-after-players-kicked-up-over-old-ones-being-rushed-and-not-very-inspired (headline only; 2025) and Wikipedia.
- [FACT] Pet Simulator 99 updates on Saturdays at about 12:00 noon US Eastern. It moved from weekly to every two weeks for bigger updates, then back to weekly. https://allthings.how/pet-simulator-99-saturday-update-schedule/ (2026) and https://holdtoreset.com/pet-simulator-99-updates-will-release-more-often (seen as search summary)
- [FACT] Sol's RNG in early 2026: updates on 14 Feb and 28 Feb; a season pass running 28 Feb to 3 Apr (five weeks). RoWatcher game page (link in section 5).
- [FACT] Developers appear in servers during launches ("admin abuse" events) and hand out exclusive items; a staged "admin war" between two games on 23 Aug 2025 set records for both. Wikipedia pages for both games.
- [FACT] Bee Swarm Simulator's updates are "slower but substantial" and it still holds 65K to 145K daily. RoWatcher "Simulation Takeover" (2026, weak).
- [OPINION, weak] "Games that slow their update schedules lose players within weeks"; every top-10 game was running a seasonal event in March 2026. RoWatcher March 2026 article.
- [FACT, outside Roblox] Idle Miner Tycoon aimed for one update a week and rolled each out to 1%, 5%, 20%, then 100% of players over four days. AdVenture Capitalist recycles its weekly events. Sources in sections 1 and 3.
- Codes (free reward codes): evidence of how much they help, or how top games time them: **not found.**
- What a solo developer can sustain, as a measured fact: **not found.** [INFERENCE] From the above: a small Saturday update every one or two weeks built only from existing systems (a new boss, a new banner of rerolls, a recycled event), one new system every two to three months, and a set of four to six events that rotate.

---

## 8. Making a menu game feel like a place

- [FACT] Hearthstone's senior interface designer opened his talk with "our game is UI". https://gamedeveloper.com/design/video-designing-an-immersive-user-interface-for-i-hearthstone-i- (22 May 2015; talk given March 2015)
- [FACT] The team's central idea was a physical game box, opened at the start, with a board inside. The box gave everything wooden panels and trays "in a jewelry box or music box style". They judged a standard flat frame "a sure way" to break immersion. Motion carries the illusion: panels bounce and over-rotate, the shop rocks and drops onto the board, banners swing like wooden signs. Each board has clickable toys that took about a week of work per board. The setting (a tavern) is carried by folk-instrument music and character voice lines. https://hearthstone.wiki.gg/wiki/Design_and_development_of_Hearthstone (wiki citing the GDC 2015 talk and developer interviews; read 13 Dec 2026)
- [FACT] Diegetic interface means the interface is "part of the game world". Advice: show state through sound and picture instead of icons, and "use less text in your interfaces". https://unity.com/blog/games/how-to-immerse-your-players-through-effective-ui-and-game-design (25 Nov 2022, Unity designer)
- [OPINION, developers] Idle-game designers describe the system itself as the world the player explores ("like having a car in a garage … you're able to … tinker with it"). Universal Paperclips marks each act with a complete change of interface. CHI PLAY paper, Oct 2019.
- [OPINION, Roblox forum] For UI games on Roblox: have collected currency fly to the counter along a curved path instead of fading; add an animated background; commit to one colour palette; add sound to every interaction. https://devforum.roblox.com/t/how-good-is-my-incremental/4693268 (Jun 2026) and https://devforum.roblox.com/t/what-makes-a-good-ui-based-game/1562207 (Nov 2021)
- Melvor Idle and Balatro as examples: sources would not load or did not contain the detail. **not found.**
- [INFERENCE] For a pirate theme the Hearthstone lesson translates directly: pick one physical object or place that every page lives inside (a ship, a captain's desk, a sea chart) so that changing page feels like moving around it, and never show a bare flat panel.

---

## What this means for a 15-page UI-only idle game

All of this section is my inference.

1. **Start with one page.** Home with one action and one number. No tab bar with 15 icons. Fight opens after the first upgrade; Jobs or Train next; one new page per milestone, each as a reward with its own short moment. Locked pages show as a locked tile with the requirement on it, or not at all. Shop, Battle Pass and Rankings should not be in the first session's path, though a small non-blocking shop button is normal on Roblox.
2. **Target times:** first reward within 10 seconds of the screen appearing; first purchase within 30 seconds; first thing that earns by itself within 2 minutes; first new page within 3 minutes (inside Roblox's 180-second bounce window); first reroll with a guaranteed good result within 5 minutes.
3. **The first fight cannot be lost.** Nor the next several. Make them look close. Put the first real power check after the player has an upgrade system, and make a loss free, explained in numbers, with one button to the fix.
4. **Fights should work like Clicker Heroes bosses:** a check on power the player built elsewhere, appearing every few stages, with sure wins in between.
5. **First rebirth early.** With Roblox's median session at about 7 minutes and median Day-1 return near 8 to 11%, a rebirth that sits hours away will be seen by almost nobody. Aim for the end of the first session or the start of the second, and let the second run speed through the opening.
6. **Numbers:** keep exponential growth, since every upgrade must be a visible jump. Display three digits and a suffix; show multipliers and percentages more loudly than totals; keep fight numbers on a separate small scale; use rebirth to pull numbers back down.
7. **Build for days, not hours.** Offline earnings with a generous cap (the one strong opinion I found says 2 hours is too short), daily reward, timers of three lengths (about 30 minutes, about 5 hours, about 2 days). Roblox counts days played and ignores time past 60 minutes a day.
8. **Fake the crowd.** Server-wide feed of rare rerolls with tiered fanfare, as Sol's RNG does; other players' avatar portraits and crews visible on Home; a shared server event (a world boss everyone chips at); rankings that show friends first. Do not use one-player servers.
9. **One place, not fifteen screens.** Give every page a spot on a ship or map, with motion, sound and reacting characters.
10. **Live operations:** a small Saturday update every one to two weeks made from existing systems, a handful of rotating events, a new system every two to three months.
11. **Set expectations.** The verified ceiling for UI-only games on Roblox that I could find is in the hundreds to low thousands of concurrent players. A small avatar space (a ship deck where players stand and show off crew and auras) attached to the menus would move the game from the "no precedent" group into the Sol's RNG group, which has one.

## What was looked at, and how to repeat it

- Method: generic web searches (no project or person names), then opening each promising page and extracting dates, numbers and quotes. About 45 searches ran before the allowance ended; after that only direct page loads.
- Read in full or in large part: the three "Math of Idle Games" articles; the "Quest for Progress" slide deck; the CHI PLAY 2019 interview paper (downloaded as PDF and searched as text); the Kolibri Games lessons article; the GameAnalytics idle-game article and the GameAnalytics 2025 Roblox report; Roblox Creator Docs pages on designing for Roblox, onboarding, recommended strategies, LiveOps essentials and discovery; the Roblox newsroom post of 15 Jun 2026; Wikipedia pages for Cookie Clicker, AdVenture Capitalist, Clicker Heroes, Egg, Inc., Incremental game, Grow a Garden, Steal a Brainrot and List of Roblox games; five Roblox Developer Forum threads; RoWatcher, RoTrends and Bloxodes tracker pages; the Hearthstone design wiki page; the Unity and Nielsen Norman Group articles.
- Seen only as a search-engine summary (page itself not opened or would not load): the Egg, Inc. fan guides, the Pet Simulator 99 guides, the Steal a Brainrot money-loop guide, the Sol's RNG tier-list guide, the Word Bomb tracker page, the GameAnalytics 2026 mobile benchmark summary, the "GUI only" forum reply, the gambling first-session figure. These are marked in the text.
- Would not load: GamesBeat interview with the Grow a Garden developer (403), PC Gamer article bodies (cut off), two SlideShare decks, Fandom wikis (402), Medium posts (403), the Melvor Idle Wikipedia page (404).
- To repeat or extend: open the links above; for current player counts check the Roblox "Top Playing Now" chart and a tracker on the same day and note both; the open questions below are the list of what to search next.

## Open questions I could not answer

- Is there any UI-only Roblox game that has held 10,000 or more concurrent players? I found none, but trackers do not label games as UI-only, and my search allowance ran out.
- Whether Everything Upgrade Tree and Word Bomb are truly UI-only, and what their early-life peaks were.
- Peak player counts for Pets Go and for Sol's RNG in early 2024.
- A published figure for how long the first prestige should take, in minutes.
- Day-7 and Day-30 retention for idle games specifically, on mobile or on Roblox; Roblox retention broken down by genre.
- Any measured link between losing the first fight and quitting, in an idle or RPG game.
- Any measured effect of feature overload on retention in idle games.
- Whether codes measurably help Roblox games, and how top games schedule them.
- What cadence solo Roblox developers actually sustain (measured, not advised).
- What the Grow a Garden developer himself says about its first session (the interview would not load).
- First-minute walkthroughs for Fish It! and Bee Swarm Simulator.
- Retention and session figures from the 2015 and 2016 Kongregate GDC talks (slides would not load).
- How Melvor Idle and Balatro approach menu immersion, from their makers.
