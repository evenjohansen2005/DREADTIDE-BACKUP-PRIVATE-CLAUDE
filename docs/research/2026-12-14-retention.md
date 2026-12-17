**OWNER CORRECTION (entry 74, 2026-12-14 18:24 UTC): "AFK games are real, I can afk on a game for HOURS and not get kicked." Every statement below about a 20-minute idle kick is a source's claim, UNTESTED, and is NOT a design limit. Design for AFK over hours.**

# Why players stay in idle games: retention research (2026-12-14, brief 008, reader seat)

How: about 20 web searches, 10 pages read via a summariser. Not done: playing games, full GDC slides, paywalled papers ("Daily Pests" read as abstract only). Strength: Roblox figures from GameAnalytics and Roblox docs (good); idle-genre figures thin; design claims mostly developer essays (medium to weak).

## The numbers (what "good" looks like)
- **Roblox (GameAnalytics 2025, by average session length):** median D1 is 8 to 11% for games with 13+ minute sessions; top 10% is 15 to 19%. D7 median 1.2 to 1.8%, top 10% 5 to 6%. D30 median 0.3 to 0.5%, top 10% about 1.4%. Games with 0 to 3 minute sessions sit at 4% D1. Retention plateaus at 19 to 25+ minute sessions.
- **Mobile idle (for contrast):** an idle publisher targets 40% D1 and 20% D7; all-genre mobile median is 22 / 4 / 0.7%. Roblox returns are about a quarter of mobile's.
- **Session length:** median Roblox session 6.6 min; casual users leave in under 2; core users average 37. Daily playtime median 17 min.

## Mechanism table

| Mechanism | Evidence | In a pirate UI-only game | Risk |
|---|---|---|---|
| First fun inside 2 to 5 min | Roblox docs: fun within 5 min, players "decide within minutes"; GA: casual users gone in 2 min; one simulator raised D1 by removing its tutorial | Intro film then a fight/cast running, first rare inside 60 s | A long cinematic IS the menu he wants to avoid; must be skippable |
| Session length 19+ min | GA: D1 roughly doubles from 0-3 min to 19-24 min games | First session ends at the first prestige, about 20 min in | Padding a session with waits | [WITHDRAWN as a design limit: owner entry 74, AFK for hours is real]
| Overlapping timers | Staggered clocks (20 min / 5 h / 2 days) let players succeed at some while neglecting others; AFK Arena caps chest and bounties at 12 h so two sessions a day pay | 3 min stage, 20 min voyage, 12 h harbour haul, daily, weekly | Too many clocks reads as a to-do list | [WITHDRAWN as a design limit: owner entry 74, AFK for hours is real]
| Offline progress with a cap | AFK Arena 12 h; Egg, Inc. tells you the cap and sells more; Clicker Heroes has no cap | Ship keeps sailing; haul fills to 12 h; a knob | A cap you can buy past is a pay wall on the return |
| Return screen shows gains, not chores | Essay: welcome back with growth, not "a list of everything that's gone wrong" | One haul chest that bursts open, distance sailed, best catch | A 15 s film every return becomes a wait |
| Roblox idle kick | Roblox disconnects after 20 min without input; developers cannot turn it off; AFK games teleport players every ~15 min or players use autoclickers | Any "leave it running" mode needs a rejoin-teleport or a reason to click under 20 min | Losing the player mid-night silently | [WITHDRAWN as a design limit: owner entry 74, AFK for hours is real]
| Events on a server clock | Reference game: world boss every 6 h (00/06/12/18 UTC), 35B HP shared by EVERY server; Sol's RNG server-wide luck moon after a countdown | Ghost ship / sea king every 6 h, everyone hits one HP bar | Fixed UTC times miss some regions' evenings |
| Global announcements | Sol's RNG: whole server notified for ultra-rare rolls; rare auras are the way to show off | Server banner plus sound for a mythic catch or numbered blade | Spam if the threshold is too low |
| Daily that waits | Hearthstone banks 3 quests, 1 reroll; raising weekly demands made players play less and call it "a chore"; 178-player study: dailies felt as motivation, FOMO or "obligation" | 3 bounties that stack, no streak | Streak with a reset |
| Update cadence | Roblox docs: small updates every 2-4 weeks, big ones every 2-3 months; D30 is driven by updates and social; Grow a Garden spiked from 0.7M to 1M+ on Saturday updates | A Notify-Me event card counting down; each update one new sea or boss | Weekly cadence burns out: Grow a Garden apologised for "repetitive weekly events"; PS99 fans petitioned against weekly |
| Prestige | Kongregate math: prestige gives the "ladder climbing" boost; one dev's first prestige at 25-35 min, would cut it to 15-20; no published norm | First "new voyage" reset ending session one | Reset feels like loss if anything visible goes |
| Events as second layer | Gold & Goblins ($100M): 10-40 min events reusing the core loop, new balance, leaderboard, beatable free | A storm week: same fishing/fights, new palette, new table | Events that need new mechanics each time cost too much to make |

## Section-3 guesses
1. Second-monitor living screen: **wrong as stated.** The 20 min idle kick ends it; offline progress carries the night, not the open window. [WITHDRAWN as a design limit: owner entry 74, AFK for hours is real]
2. Colour-and-sound code: **unproven.**
3. Away recap: **confirmed in direction** (gains first); a 15 s film each return is **unproven**.
4. Overlapping clocks: **confirmed**; "two above 80%" unproven; 12 h is the sourced long clock.
5. Wall with one arrow: **confirmed** (reference game does it); "80% filled" unproven.
6. Ownership: **confirmed** for collections and show-off; ladders unproven.
7. Being seen, gift luck to server: **confirmed** (co-play bonuses, friends boost, server luck events).
8. Daily new sea event, weekly boss: **half wrong.** Clocked events yes; daily/weekly new content burned out Grow a Garden and PS99.
9. One skill page: **unproven.**  10. Screenshot test: **unproven.**
11. Never take, print odds, no fake urgency: **confirmed.**
12. Sameness bores: **confirmed.**
13. Fight within 60 s: **confirmed.**
14. Real numbers: **answered above.**

## Ten strongest findings
1. Roblox D1 is about 10%, D7 1.5%, D30 0.4% (median); top 10% about double. Mobile idle figures do not apply.
2. Session length is the biggest lever: 19-24 min games double D1 over 0-3 min games.
3. The 20 min idle kick cannot be disabled. [WITHDRAWN as a design limit: owner entry 74, AFK for hours is real]
4. Players decide in 2 to 5 minutes.
5. Roblox: D1 = core loop and first session, D7 = progression, D30 = updates and social.
6. A 12 h offline cap pays two visits a day without punishing a missed one.
7. The reference game's big event: one world boss every 6 h, HP shared by every server.
8. Dailies that bank missed quests feel fair; raising demands made players play less.
9. Updates every 2-4 weeks, big ones every 2-3 months; weekly burned out two top games.
10. Events reusing the core loop with new balance and a leaderboard carried a $100M idle game for five years.

## Five popular things that backfire with teenagers
1. Login streaks that reset to zero (FOMO and "obligation"; loss aversion; paid streak savers).
2. Countdown offers and limited-time shops (false urgency; named in the Sydney and German consumer studies; regulator attention).
3. Paid random rewards for under-15s (Australia restricted loot boxes for them in 2024; children's own accounts call it gambling).
4. Weekly content treadmills (repetitive events, burnout, petitions against weekly updates).
5. Raising daily/weekly demands to drive engagement (Hearthstone 2024: played less, "a chore").

## Links
- https://www.gameanalytics.com/cn/reports/2025-roblox-report
- https://create.roblox.com/docs/production/analytics/retention
- https://create.roblox.com/docs/production/game-design/onboarding
- https://devforum.roblox.com/t/learn-more-about-first-time-user-experience-onboarding/2621940
- https://devforum.roblox.com/t/disable-afk-kicking/1794615 [WITHDRAWN as a design limit: owner entry 74, AFK for hours is real]
- https://create.roblox.com/docs/production/promotion/experience-events
- https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game
- https://appagent.com/?p=61637
- https://ericguan.substack.com/p/idle-game-design-principles
- https://gamedeveloper.com/design/flexible-time-session-design-in-afk-arena
- https://www.pocketgamer.biz/egg-inc-idle-games-gold-standard/
- https://www.gamerefinery.com/keep-your-players-in-game-with-appointment-mechanics/
- https://gamesbrief.com/?p=11267
- https://gamedeveloper.com/design/the-math-of-idle-games-part-iii
- https://dev.to/tanishpaul1106/aura-data-and-prestige-designing-the-economy-of-doomscroll-2077-293f
- https://www.pocketgamer.biz/deconstructing-a-100m-idle-game-what-5-years-of-gold-and-goblins-reveals-about-live-ops-and-retention/
- https://outof.games/news/9981-the-best-daily-quests-know-when-to-leave-you-alone/
- https://research-portal.uu.nl/en/publications/daily-quests-or-daily-pests-the-benefits-and-pitfalls-of-engageme/
- https://smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/
- https://www.sydney.edu.au/news-opinion/news/2026/05/17/inside-the-pay-to-play-world-of-roblox-targeting-children-.html
- https://www.vzbv.de/sites/default/files/2025-04/25-03-11_Paper_vzbv_Manipulative_design_unfair_practices_online_games.pdf
- https://www.gamedeveloper.com/design/16-reasons-why-players-are-leaving-your-game
- https://holdtoreset.com/pet-simulator-99-updates-will-release-more-often
- https://www.change.org/p/demand-pet-simulator-99-for-a-return-of-3-week-interval-updates
- https://widgets.sportskeeda.com/roblox-news/is-grow-garden-dying
- https://www.nme.com/news/gaming-news/roblox-grow-a-garden-major-changes-coming-update-cooking-3884432
- https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/
- https://www.game.guide/anime-pixel-legends/bosses
- https://allthings.how/anime-pixel-legends-guide-how-infinite-mode-and-story-mode-work/
