# THE "VAULTS": what they are, and the best 10 items for us
Written 2026-12-17 ~07:40 UTC by the 311-G research helper (Opus 5.5, medium). Owner entry 310: "there are like HUGE vaults online for roblox games that you can learn from. Unsure what they contain."
Found with web search (queries below) and GitHub search; pages marked (seen) were confirmed by a search result or a fetch, (not opened) were not read in full today.

## What the word "vault" can mean (MINE, from what turned up)
1. **GDC Vault** (gdcvault.com): the recorded talks of the Game Developers Conference since ~1997; thousands of talks and slides, a part of them free without a membership. The real "huge vault" of game design and production knowledge.
2. **Roblox Creator Hub docs** (create.roblox.com/docs, also as markdown on GitHub: Roblox/creator-docs, CC-BY-4.0): Roblox's own design guides (onboarding/FTUE, retention KPIs D1/D7/D30, monetization, LiveOps, analytics funnels).
3. **Roblox DevForum** (devforum.roblox.com): staff posts + "Community Resources" (open modules, UI kits, tutorials). Large, uneven quality.
4. **Uncopylocked / open-source Roblox places and the Creator Store**: games and models anyone can open in Studio. Useful only at the port stage (LATER, entry 113); not checked today.
5. **Game UI Database** (gameuidatabase.com, Edd Coates): 55,000+ screenshots and 1,700+ videos from 1,341 games, filterable by SCREEN TYPE, HUD element, colour (2.0, 2024). For a UI-only game this is the most directly useful vault. The site refused this container's fetch (403); facts from press coverage.
6. **Obsidian vaults on GitHub**: personal knowledge bases shared as markdown. The game-design ones found are small and dated (shawngraham/obsidian-game-design-vault, ~19 stars, 2022): not worth reading.
7. **Awesome-lists** on GitHub (the GitHub version of a vault): Roobyx/awesome-game-design (737, CC-BY), hzoo/awesome-gametalks (1,194), ellisonleao/magictools (18,060).

## The best 10 items (ranked for OUR problems: the loop gap, the reveal, game feel, retention)
| # | item | why for us | link |
|---|---|---|---|
| 1 | Roblox Creator Docs: Onboarding (FTUE) + Onboarding techniques | Roblox's own definition of success: D1 retention + onboarding goals met; contextual tutorials get players to the fun faster; test starting values with Experiments. Our first 60 s must hook (his request that testers log every moment they would leave) | https://create.roblox.com/docs/production/game-design/onboarding , https://create.roblox.com/docs/en-us/production/game-design/onboarding-techniques (seen) |
| 2 | DevForum staff post: "Improving Onboarding through Funnel Events" | a step-by-step drop-off method (log each onboarding step, find where players quit, fix, repeat): the same method our tester logs need | https://devforum.roblox.com/t/improving-onboarding-through-funnel-events/3064458 (seen) |
| 3 | Roblox Creator Docs: "Recommended strategies" (KPI definitions) | the numbers Roblox ranks by (D1/D7/D30, session time, conversion); tells our testers what to measure | https://create.roblox.com/docs/get-started/strategies (seen) |
| 4 | GDC Vault: "Juice It or Lose It" (Jonasson & Purho, GDC Europe 2012) + the counterpoint "Don't Juice It or Lose It" (Folmer Kelly) | the classic on game feel, and its limit (juice that buries the game); already cited in docs/research/2026-12-14-game-feel.md, so read the counterpoint next | search "juice it or lose it" on gdcvault.com (not opened) |
| 5 | GDC Vault: Travis Day, "Rewards in Video Games" (Blizzard: WoW, Diablo 3) | when rewards guide players and when they harm the experience; straight to our chest/loot chain and "surprise, not predictable payouts" (DOPAMINE.md) | https://gdcvault.com/play/1023948 (seen, listing) |
| 6 | GDC Vault: Microtalks "Retention Tips for Free-to-Play Genres" | short retention tips per genre (RPG, card battle, builder): ideas for the loop around the fight | https://gdcvault.com/play/1020594/Microtalks-Retention-Tips-for-Free (seen, listing) |
| 7 | GDC Vault: Scott Rigby, "Tools of Engagement" + "Intrinsic and Extrinsic Player Motivation" | data from thousands of players on which reward structures keep people, and how extrinsic rewards can kill long-term play: the guard rail for "make tons of Robux" without exploiting young players | https://gdcvault.com/play/1013770 , https://www.gdcvault.com/play/1015985 (seen, listings) |
| 8 | GDC Vault: Nicholas Lovell, "The Sticky Science of New" (free) | F2P retention is a DESIGN problem before a production problem: matches weakness 1 (no loop) | https://gdcvault.com/play/1019769/The-Sticky-Science-of-New (seen, listing) |
| 9 | Game UI Database: filter "loot / reward / results / inventory" screens and videos | hundreds of real reward and results screens to compare our chest reveal and HUD against, with video of the motion | https://www.gameuidatabase.com/ (403 from here; open it in a normal browser) |
| 10 | awesome-gamedev-agent-skills `roblox-simulator-economy` skill + its Lune calculator | the simulator/idle economy maths (cost curves, rebirth pacing, paid-egg odds) as a runnable check, for when the loop around the fight is built | https://github.com/gamedev-skills/awesome-gamedev-agent-skills (README seen) |

## How to repeat
WebSearch queries used: "GDC Vault free talks game feel juice retention free-to-play reward design"; "Roblox DevForum community resources best game design retention onboarding guide"; "game design vault obsidian github OR Game UI Database"; "gameuidatabase.com Game UI Database screenshots filter screen type". GitHub: `gh api -X GET search/repositories -f q='awesome game design stars:>500' -f sort=stars`.

## Not checked
GDC talks were NOT watched (listings only; some GDC Vault pages carry wrong titles in search results, check each page). Uncopylocked Roblox places, the Creator Store and DevForum Community Resources were not browsed (LATER). Game UI Database blocked this container.
