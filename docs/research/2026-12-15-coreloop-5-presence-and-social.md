> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Core loop 5: presence and social loops, play for its own sake (research reader, written 2026-12-14 19:05 UTC per `date -u`; file named 2026-12-15 as briefed)

**Question:** what keeps players PRESENT and playing for its own sake (not only for progress), and how a UI-only game can have it.
**Owner fact in force:** players can stay AFK for hours (owner entry 74). Nothing below treats an idle kick as a limit.

## How this was done, and how to repeat it
- Read first, not repeated here: `2026-12-14-retention.md` (D1/D7/D30, timers, world boss, announcements, dailies), `2026-12-13-r2-social-layer.md` (co-play signal, feed, inspect card, leagues, guilds, chat rules, trading flag, costs). Where this file touches the same ground it only adds what is new.
- About 25 web searches and 20 page reads, through a summarising fetch tool, so quotes should be checked at the link before money is spent on them. One academic PDF (CHI PLAY 2019) was read as extracted text.
- Generic search terms only (no project name, no person's name). No legal/IP research.
- To repeat: open the links in each section in order. Official Roblox pages are the "docs" links on create.roblox.com and help.roblox.com.
- Tags on every claim: **SEEN IN SEVERAL SOURCES**, **ONE SOURCE**, **MY GUESS**. "UNTESTED" marks non-official claims about Roblox rules.
- Not done: playing any game, measuring anything, reading paywalled papers. The Ducheneaut "Alone together?" paper was reached only through a 2006 blog summary.

## 1. Presence and social loops: what is documented to raise session length or concurrency

### 1a. What Roblox's own discovery rewards (new and important)
- **Playtime counts for discovery only up to 60 minutes per user, per game, per day.** Docs: "There is a maximum of 60 minutes per user, per game, per day." Playtime per user is an "Important" signal next to play days, play-through rate and first-play bounce. https://create.roblox.com/docs/discovery — **ONE SOURCE (official)**, repeated by a third-party blog.
- June 2026 algorithm change: signal windows widened from 7 to 28 days (D1, D2-7, D8-28); signals are playtime, play days, qualified play sessions, intentional co-play days, spend days, Robux spent. https://devforum.roblox.com/t/recommended-for-you-algorithm-improvements-that-better-value-long-term-retention/4684575 (staff, 2026-06-15) — **ONE SOURCE (official)**.
- **Meaning (MY GUESS):** hours of AFK do not buy more recommendation than the first hour does. They buy a full server list, a visible "playing now" count, a feeling that the game is alive, and Creator Rewards. What moves discovery past the first hour is coming back on more days (play days) and coming with friends (co-play). So the AFK hours should be spent making tomorrow's return and a friend's join more likely, not only filling a counter.
- Creator Rewards pay per Active Spender who plays 10+ minutes in a day, first three games only, nothing extra beyond 10 minutes. https://create.roblox.com/docs/creator-rewards — **ONE SOURCE (official)**.
- Roblox's Engagement Rewards package gives "Time" rewards (unlock after N seconds in game) and "Daily" streak rewards; time tracking "starts at 0 for each session". Docs suggest milestones like 10 min, 30 min, 1 hour; no retention effect is claimed. https://create.roblox.com/docs/resources/feature-packages/engagement-rewards — **ONE SOURCE (official)**.

### 1b. Timed server-wide events pull people in (the strongest documented lever for concurrency)
- 2025-08-23 "Admin Abuse war": two games ran admin events at the same time, promoted a week ahead on TikTok, X and Discord. Peaks: about 21.1 M and 20 M concurrent, against a usual "~1 million" each per day; Roblox total about 47.4 M, a platform record. https://www.tubefilter.com/2025/08/25/roblox-grow-garden-steal-brainrot-admin-war-record/amp/ ; https://www.pcgamer.com/games/sim/roblox-had-more-concurrent-players-than-the-entirety-of-steam-over-the-weekend-as-it-reeled-in-over-45-million-users — **SEEN IN SEVERAL SOURCES** (numbers differ slightly by outlet).
- Grow a Garden: "two hours before the scheduled release, over 7 million players had already logged in to wait" for an update; peaks "don't typically sustain". (search summaries of progameguides and others) — **SEEN IN SEVERAL SOURCES** for spikes; **ONE SOURCE** for the 7 M waiting.
- Fisch: an event "kept tens of thousands of players online consistently"; creator's rule: an event should add "a new challenge, feature, or exclusive gift and add more lore". https://devforum.roblox.com/t/creator-spotlight-woozynate-makes-a-splash-with-fisch/3269481 (Roblox spotlight, 2024-11-22) — **ONE SOURCE**.
- **Caveat:** these are spikes, not lasting retention (the retention file already found weekly treadmills burn out). Waiting in the game for an event start is itself presence. **MY GUESS:** a visible countdown inside the game is a reason to stay open, not only to come back.

### 1c. AFK modes and AFK reward ladders
- Fish It! (fishing game): an AFK auto-fishing mode is called "the single mechanic that explains" its success; all-time peak about 2.7 M concurrent; average session 77 minutes (aggregator figure). https://rowatcher.com/news/fish-it-reels-in-270k-players-inside-roblox-s-most-addictive-casual-game-of-2026 — **ONE SOURCE (weak aggregator)**; the "auto-fishing drove it" framing also in a search summary.
- "AFK World" is a genre standard in anime games on Roblox (Anime Defenders, Anime Showdown, Death Ball, Ink Game, Flashpoint). Patterns: payout every N minutes; a multiplier that grows with time spent (Flashpoint: 125% at 30 min up to 200% at 6 h, reset if you leave); a "Power Roll" every 6 hours (Ink Game); "Leave & Claim" button. Guide sites (sportskeeda, allthings.how, gamertweak) — **SEEN IN SEVERAL SOURCES** (all weak guide sites, exact rates unchecked).
- Developer opinion on playtime rewards: "effective for holding kids in your game for longer periods" but may not bring them back; another says they mainly help premium users "more inclined to afk", especially at 2+ hour tiers. https://devforum.roblox.com/t/how-effective-are-playtime-reward/3652644 (2025) — **ONE SOURCE (opinions, no numbers)**.
- Critique: a short-seller report (2024-10-08) says Roblox's engagement-based pay pushes developers toward AFK games; in its sample, sessions of 4.8 h+ were 0.6% of IDs but about 26% of hours; it names Sol's RNG among top "zombie" games. https://www.hindenburgresearch.com/roblox — **ONE SOURCE (hostile, disputed by Roblox)**. **MY GUESS:** keep AFK honest (a player who is away is "away", rewards stay modest), because AFK farming with alt accounts and macros is the documented abuse.
- Bot farming of cosmetics happens where AFK pays collectibles (Bongo Cat: a bot crackdown cut about half of reported players; Pet Sim 99: one user ran 10 accounts for 3 days). pcgamer and Hindenburg — **SEEN IN SEVERAL SOURCES**.

### 1d. Server luck (a purchase or event that benefits everyone)
- Slime RNG: events raise "Server Luck" for everyone in the server; a shop item "Server Luck (x2)" for 99 Robux; separate friend boost per online friend that fades when they leave. https://allthings.how/how-to-increase-luck-in-slime-rng-on-roblox/ — **ONE SOURCE (guide)**. A sold Roblox RNG template ships "x2 up to x1024 Server Luck ... Great for monetisation, live events" (builtbybit) — **ONE SOURCE**.
- Pet Simulator 99 luck boosts are personal; no server-wide paid boost found. — **ONE SOURCE (search summary)**.
- **Official rule that applies:** luck boosts are "paid random items"; their effect must be "numerically explained" before purchase, and the enhanced odds "dynamically updated when these items are active". https://create.roblox.com/docs/production/monetization/paid-random-items — **ONE SOURCE (official)**. The page says nothing about boosts that affect other players; how to show a server boost's new odds to restricted players is **UNTESTED**.

### 1e. Already covered elsewhere (do not redo)
Global announcements, friend boost, invite reward, inspect card, weekly leagues (+17% time at Duolingo), guilds, async duels, trading costs: see `2026-12-13-r2-social-layer.md`. World boss every 6 h, overlapping clocks: `2026-12-14-retention.md`.

## 2. Why people idle for hours, and what such games give them
- **Background play is a designed mode.** CHI PLAY 2019, interviews with six idle-game designers: "active withdrawal from the game comprises an essential part of gameplay"; play "shifts from the grand experience to the everyday background activity"; designers "consciously drive players away while simultaneously promising delayed gratification at a later time to invite them back"; the core is a "semi-random reward that is constant, but a bit unpredictable". Guidelines: design for plateaus that let players disengage; spend computation only when the player is present; never let the player reach a stuck state. Spiel et al., "It Started as a Joke": On the Design of Idle Games, https://par.nsf.gov/servlets/purl/10174274 — **ONE SOURCE (peer-reviewed)**. It cites Alharthi et al. for "foreground and background engagement" as the two modes of idle play — **SEEN IN SEVERAL SOURCES** (two papers).
- **The desktop-companion boom.** Bongo Cat (a cat that taps when you type, unlocks hats and cosmetics, free) hit 210,857 concurrent on Steam in Dec 2026; reviewers say it "barely asks anything of you" and sits in the corner while you work; IncrementalGames.net counts 422 idle releases in 2026. https://www.dlcompare.com/gaming-news/bongo-cat-hits-210k-players-as-idle-games-take-over-steam (2026-12-08) — **SEEN IN SEVERAL SOURCES** (pcgamer, gamesradar, windowscentral on its size). Its multiplayer shows up to 100 other players' cats on your screen. https://www.pcgamer.com/games/life-sim/bongo-cat-still-one-of-the-biggest-games-on-steam-gets-even-bigger-with-multiplayer-you-can-now-have-up-to-100-cats-on-your-screen-at-once-all-of-them-happily-bapping-away-as-their-owners-type — **ONE SOURCE**.
- **Low attention with rare high-attention spikes.** Cookie Clicker's golden cookie appears every 300 to 900 s (about 7.5 min mean) and stays 13 s; guides describe the loop as letting it run "in the background and occasionally checking back". https://cookieclicker.wiki.gg/wiki/Golden_Cookie ; https://www.mobygames.com/game/65478 — **SEEN IN SEVERAL SOURCES** (wiki facts). Whether a SOUND calls players back: not documented by its developer — **MY GUESS** it is the missing half for a second-screen game (the eye is elsewhere, the ear is free). See `2026-12-14-sound-hits-rolls-alerts.md` for sound work already done.
- **Second-screen reports are anecdotal:** players keep an idle game on a second monitor or a shrunk browser tab; it must keep running when another window has focus. itch.io, Steam forum, Tildes, gamerant (search summaries) — **SEEN IN SEVERAL SOURCES** (all anecdotal; no survey found).
- **What the AFK player gets (MY GUESS, from 1c and this section):** company (motion, sound, other people visible), a number that keeps moving, a chance of a rare thing happening while away, and a ceremony on return. The game must look good when glanced at for one second.
- Roblox parental controls can set a daily screen-time limit; once hit, the child "will no longer be able to use Roblox for the rest of the day". https://en.help.roblox.com/hc/articles/30428328969492 ; https://about.roblox.com/newsroom/2025/04/new-parental-controls-on-roblox — **SEEN IN SEVERAL SOURCES (official)**. **MY GUESS:** never punish leaving; a child cut off mid-voyage must not lose anything.

## 3. Play that is fun without progress
- **Skill minigame inside a calm loop.** Fisch: a bite starts a bar you hold/release to keep inside a moving box; each fish has a "Resilience" stat; optional "shake" buttons speed the catch. Inspired by Stardew Valley. Peaked near 470k after an event (spotlight) and later passed 1 M (wiki). Players have several end goals: "collecting fish, maximizing stats, or competing". Spotlight link above; https://roblox.fandom.com/wiki/Fisching/Fisch — **SEEN IN SEVERAL SOURCES**.
- **Same genre, opposite bet:** Fish It! went bigger with auto-fishing (1c). **MY GUESS:** the winning shape is both: auto by default, the skill game as an optional bonus for the player who is looking (better catch, not required catch).
- **Self-set goals and collection.** Idle designers say idle games are "safe places for exploration" without win/lose; players set goals themselves, even "never spend money" (CHI PLAY 2019 quoting earlier work) — **ONE SOURCE**. Collections and show-off as reasons to stay: confirmed in the retention file.
- **Cosmetics as the whole reward.** Bongo Cat's only rewards are hats, skins, emotes and it holds about 170k players on a 30-day average — **ONE SOURCE** for the average.
- **Chance games without betting: the official line.** Roblox: "Gambling is the practice of exchanging real world money, Robux, or in-game items of value for a game of chance"; Community Standards "prohibit playable gambling content, including simulated gambling ... betting, wagering, or casino-style mechanics ... interactive slot machines"; even an unplayable casino makes the game 13+ only. https://create.roblox.com/docs/production/promotion/content-maturity — **ONE SOURCE (official)**. **MY GUESS:** a tavern dice game where you stake doubloons is out. A free chance game (no stake, free roll, prize only) is not "exchanging items of value", but keep any casino look out of it. UNTESTED where the exact line sits.
- **Speed and score chasing.** No Roblox-specific evidence found this round. **MY GUESS:** a timed challenge (fastest boss kill with your current crew, best catch in 60 s) on a weekly board is cheap because it reuses the fight and fishing code.

## 4. How UI-only or 2D games show other players
- **"Alone together": audience, social presence, spectacle.** Ducheneaut et al. (CHI 2006, World of Warcraft logs): many players play alone among others; the appeal is explained by "an audience, a social presence and a spectacle". https://learn.microsoft.com/en-us/archive/blogs/port25/alone-together-and-a-little-economics (2006 summary); paper DOI https://dx.doi.org/10.1145/1124772.1124834 — **ONE SOURCE read** (the paper itself not reached). Mobile designer essay: players have private experiences beside others who "never invade one another's games"; competition "at a meta-level". https://gamedeveloper.com/design/why-gamers-love-to-play-alone-together (2014) — **ONE SOURCE (opinion)**. Together: **SEEN IN SEVERAL SOURCES** in direction.
- **Many small avatars on one screen.** Bongo Cat multiplayer: up to 100 cats tapping along on your screen as their owners type (1 above). — **ONE SOURCE**. This is the closest proven model for a "shared harbour picture" in an interface game.
- **Ghosts.** Real Racing 3 "Time Shifted Multiplayer" races a recorded copy of another player. https://www.gamedeveloper.com/game-platforms/analysis-asynchronicity-in-game-design — **ONE SOURCE (search summary)**. "Show traces of other plays" for phone games (UCI lecture slides, search summary) — **ONE SOURCE**.
- **Spectating.** Clash Royale's TV Royale shows replays of top matches, picked for excitement; clan members can watch each other live; a writer found watching on a phone "monotonous". millenium.org, redbull.com (2016-2019, search summaries) — **SEEN IN SEVERAL SOURCES**, but old.
- **Cross-server feed technical limits (official):** MessagingService messages max 1 kB; send limit 600 + 240 × players per server per minute; delivery is "best effort and not guaranteed", so a drop must never depend on the message arriving. https://create.roblox.com/docs/cloud-services/cross-server-messaging ; https://create.roblox.com/docs/reference/engine/classes/MessagingService — **SEEN IN SEVERAL SOURCES (official)**.
- Feed/strip/inspect card/reactions as designs: see `2026-12-13-r2-social-layer.md` sections 2-3.

## 5. Child safety and fairness limits (official docs only; anything else UNTESTED)
- **Odds disclosure:** paid random items must show "all possible outcomes and the actual numerical odds", as percentages summing to 100%, before purchase; also when bought indirectly (keys, reroll tokens, spin tickets bought with Robux-bought currency); a long list may sit behind an "Info"/"Details" button with text. Free earned random rewards need no disclosure. https://create.roblox.com/docs/production/monetization/paid-random-items ; https://create.roblox.com/docs/production/monetization/virtual-items — **SEEN IN SEVERAL SOURCES (official)**.
- **Luck boosts count as paid random items**: explain the effect numerically before purchase; show live updated odds while active (same pages) — official.
- **Restricted players** (`ArePaidRandomItemsRestricted`): must get a free earnable path, a fixed disclosed order, direct sale of outcomes, removal, a blocked purchase with a message, or be moved out of those areas (same pages) — official.
- **Trading:** if `IsPaidItemTradingAllowed` is false, the player must not be able to trade the outcome of a paid random item or other paid items (same pages) — official. Gifting is not mentioned on these pages — UNTESTED. A Sept 2026 DevForum thread "Update on Roblox Plus, Transfers, and Community Gifting" exists; content not read — UNTESTED.
- **Chat:** one-way creator announcements are developer-set text; player-written text that others see (crew names, signs) must be filtered and rate-limited to at least one minute per player; Quick Words are fixed approved phrases. https://create.roblox.com/docs/chat/guidelines — official. Whether a template line containing another player's display name counts as developer-set text: not stated on the page — UNTESTED.
- **Gambling:** staking anything of value on chance is prohibited (section 3) — official.
- **Screen time:** parents can set daily limits that end play for the day (section 2) — official.

## Ten strongest findings
1. Discovery counts playtime only up to 60 min per user per game per day; past that, play days and co-play matter (official).
2. Timed server-wide events are the largest documented concurrency lever: about 1 M to 20 M+ for one announced weekend event.
3. Idle play is a designed background mode: withdraw, then a promised reward invites the player back (CHI PLAY 2019).
4. An AFK auto mode is credited with the largest fishing game's growth (2.7 M peak); the skill-bar fishing game is smaller but alive.
5. "AFK World" ladders that grow with time and reset when you leave are a Roblox genre standard (guides).
6. Low attention with rare spikes: a golden cookie every 5 to 15 min for 13 s is the classic rhythm.
7. Players stay for an audience, presence and spectacle even when playing alone (WoW study).
8. A screen full of other players' tiny avatars works as an interface game (Bongo Cat, 100 cats, 210k players).
9. Staking items on chance is banned as simulated gambling; free chance games are the only kind allowed.
10. Server luck and luck boosts are paid random items: show the numbers before buying and live while active.

## Ideas for a UI-only pirate game (MY IDEAS, all labelled as mine, one line each)
1. MY IDEA: The Harbour Window: a living strip showing every ship in the server as a small sprite (sail colour, flag, best fruit glow) bobbing, firing, landing fish, like Bongo Cat's 100 cats.
2. MY IDEA: Lookout Bell: an optional sound (and tab title flash) when a rare sail, golden gull or sea king appears; the eye can be on YouTube, the ear brings them back.
3. MY IDEA: Golden Gull: a clickable bird crossing the screen every 5 to 15 minutes for about 13 s, granting a short frenzy; missing it costs nothing.
4. MY IDEA: Night Watch ladder: rewards for minutes aboard that grow in steps (10 m, 30 m, 1 h, 3 h, 6 h), shown as a lantern filling; keeps progress if you disconnect briefly, never resets to zero on a crash.
5. MY IDEA: Captain's log on return: one screen with what the ship did while you watched videos (best catch, fights won, who in the server saw your rare), gains first.
6. MY IDEA: Sea King on the clock: a whole-server bar every few hours with a visible countdown everyone waits for together; idle ships chip it, active players hit harder.
7. MY IDEA: Round the Bell: a server-wide "fair wind" hour bought by one player (Server Luck), the buyer's name and flag on the banner, odds shown before and during as the rules say.
8. MY IDEA: Auto-reel by default plus an optional skill reel: a Fisch-style bar that gives a better catch only when you are looking.
9. MY IDEA: Free Tavern Games: no-stake knucklebones or arm-wrestle against the crew, prize from the house, never a wager (gambling rule).
10. MY IDEA: Bottle messages: send a fixed Quick-Words-style message in a bottle that washes up on a random ship in the server (preset phrases only).
11. MY IDEA: Spectator spyglass: tap any ship in the harbour to watch its current fight or catch live for a few seconds, then cheer with a fixed emote.
12. MY IDEA: Ghost crews: when the server is quiet, fill the harbour with recorded voyages of other players (labelled as echoes), so it never looks empty.
13. MY IDEA: Bounty poster wall: today's wanted posters of real players in the server, set by the game for feats (biggest catch, fastest boss), not by players.
14. MY IDEA: Weekly regatta: a timed speed challenge (clear a set sea fastest with your crew) on a weekly board in brackets of similar players.
15. MY IDEA: Logbook of firsts: a self-set collection (every fish, every flag, every weather seen), with completion stamps and no power attached.
16. MY IDEA: Ship decoration: a captain's cabin or figurehead painted from collected dyes, shown in the harbour strip; pure cosmetic play for the idle hours.
17. MY IDEA: Convoy: two to four ships in a server sail as one convoy for a bonus that appears only while all are online (friend boost shaped as a fleet).
18. MY IDEA: Harbour weather that everyone shares (fog, storm, calm), changing on a clock, each with its own rare fish, so "what's the weather" is a reason to glance.
19. MY IDEA: Cheer the catch: when someone lands a rare, everyone in the server can tap a fixed cheer for a tiny shared bonus, so other people's luck pays you too.
20. MY IDEA: Away banner toggle: "Watching the horizon" mode that dims effects, lowers computation and plays only alert sounds, for the hours-long AFK player.

## Links (all opened or searched 2026-12-14)
- https://create.roblox.com/docs/discovery
- https://devforum.roblox.com/t/recommended-for-you-algorithm-improvements-that-better-value-long-term-retention/4684575
- https://create.roblox.com/docs/creator-rewards
- https://create.roblox.com/docs/resources/feature-packages/engagement-rewards
- https://devforum.roblox.com/t/how-effective-are-playtime-reward/3652644
- https://www.tubefilter.com/2025/08/25/roblox-grow-garden-steal-brainrot-admin-war-record/amp/
- https://www.pcgamer.com/games/sim/roblox-had-more-concurrent-players-than-the-entirety-of-steam-over-the-weekend-as-it-reeled-in-over-45-million-users
- https://devforum.roblox.com/t/creator-spotlight-woozynate-makes-a-splash-with-fisch/3269481
- https://roblox.fandom.com/wiki/Fisching/Fisch
- https://rowatcher.com/news/fish-it-reels-in-270k-players-inside-roblox-s-most-addictive-casual-game-of-2026
- https://www.sportskeeda.com/roblox-news/flashpoint-worlds-collide-afk-world-guide (403 on fetch; search summary only)
- https://allthings.how/anime-expeditions-afk-mode-in-roblox-how-the-afk-world-works/
- https://www.hindenburgresearch.com/roblox
- https://allthings.how/how-to-increase-luck-in-slime-rng-on-roblox/
- https://builtbybit.com/resources/premium-rng-template.115412/
- https://par.nsf.gov/servlets/purl/10174274
- https://cookieclicker.wiki.gg/wiki/Golden_Cookie
- https://www.mobygames.com/game/65478
- https://www.dlcompare.com/gaming-news/bongo-cat-hits-210k-players-as-idle-games-take-over-steam
- https://www.pcgamer.com/games/life-sim/bongo-cat-still-one-of-the-biggest-games-on-steam-gets-even-bigger-with-multiplayer-you-can-now-have-up-to-100-cats-on-your-screen-at-once-all-of-them-happily-bapping-away-as-their-owners-type
- https://learn.microsoft.com/en-us/archive/blogs/port25/alone-together-and-a-little-economics
- https://dx.doi.org/10.1145/1124772.1124834
- https://gamedeveloper.com/design/why-gamers-love-to-play-alone-together
- https://www.gamedeveloper.com/game-platforms/analysis-asynchronicity-in-game-design
- https://www.millenium.org/news/235211.html
- https://create.roblox.com/docs/cloud-services/cross-server-messaging
- https://create.roblox.com/docs/reference/engine/classes/MessagingService
- https://create.roblox.com/docs/production/monetization/paid-random-items
- https://create.roblox.com/docs/production/monetization/virtual-items
- https://create.roblox.com/docs/chat/guidelines
- https://create.roblox.com/docs/production/promotion/content-maturity
- https://en.help.roblox.com/hc/articles/30428328969492
- https://about.roblox.com/newsroom/2025/04/new-parental-controls-on-roblox

## Still not found
- Any measured before/after effect of a playtime ladder, server luck purchase, or spectating on session length.
- Whether a Roblox system message naming another player counts as developer-set text.
- The Sept 2026 "Community Gifting" thread's contents.
- Any survey of why people keep idle games on a second screen.
