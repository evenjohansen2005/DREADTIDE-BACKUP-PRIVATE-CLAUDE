# Game bible 2: everything wrong

Each entry: what's wrong, where it is, and what it does to players.
Paths are relative to `src/ServerScriptService/Server/` unless written in full.
**Confirmed** = read in the code. **Likely** = strong evidence, not yet proven in a playtest.

## A. Exploits and data safety (fix before anything else)

1. **Unlimited upgrade levels.** *Confirmed.* `BuyUpgrade` trusts the `Category` the client sends and checks max level and price per category (`Actions/ActionUpgrades.lua:13-61`), but stats add levels up across all categories (`BuildCalculator.lua:181-190`). A cheater buys level 1 at base price under endless made-up categories.
2. **Honest players get the same bug.** *Confirmed.* The Upgrades page sends `"T1"` from its "buy best" button (`Client/Pages/PageUpgrades.lua:749`) and `"Combat"` and so on from the normal button (line 803). Auto-upgrade uses `"T1"` (`ServerMain.server.lua:584`). One upgrade can have two or three separate level tracks.
3. **Rebirth only keeps upgrades filed under "T1".** *Confirmed.* `Actions/ActionRebirth.lua:82-90`. Levels bought with the normal button are lost entirely, so what survives a rebirth depends on which button you happened to press.
4. **`CompleteTutorial` trusts the client.** *Confirmed.* +150K Beli and +5 of every reroll on demand, once per save (`Actions/ActionMisc.lua:72-90`).
5. **Every function in an action module is client-callable.** *Confirmed.* `ActionRouter.registerAll` (`ActionRouter.lua:21-27`). Any future helper added to an action file becomes an exploit.
6. **Robux purchases aren't safe.** *Confirmed.* No record of processed purchase IDs (so a purchase can be granted twice), and "granted" is reported to Roblox before the save is written (`MarketplaceHandler.lua:47-147`). A crash in between loses a paid item.

## B. Economy maths

7. **Income compounds, power adds.** Bosses multiply jobs by 1.42^B and fishing by 2^B, and job tiers are each x2.75. But damage is one additive % pile. Beli inflates to quadrillions with nothing to buy.
8. **Two different arc multipliers for income.** Jobs use 1.42^B (`Actions/ActionTrain.lua:150`), fishing uses 2^B (`BuildCalculator.lua:80`). At B=18: x553 against x262,144.
9. **Three job payout formulas.** Auto-cycle includes 1.42^B, the Claim button doesn't, and switching jobs pays neither multiplier nor event boost (`Actions/ActionTrain.lua:138-164`, `Actions/ActionJobs.lua:31-35, 82-85`). Waiting pays about 550x more than clicking Claim.
10. **Fishing beats jobs about 140x from minute one.** A cast averages about 71K Beli every 5s; Odd Jobs pays 1K per 10s. The whole Jobs system is pointless from the start.
11. **Only your best job matters.** All jobs last 10s and each tier pays exactly 2.75x the last (`Progression.lua:70-89`). The 17 other jobs are clutter.
12. **Offline earnings ignore the arc multiplier.** About 1/550 of online income late game (`ServerMain.server.lua:212-221`). The main "come back" reward is worthless for veterans. Its cap comment says "1 hour" but the code allows 10.
13. **Rewards that never scale die mid-game:** fights (no arc multiplier), dungeons, crew missions (100K-6.4M fixed), shop prices (5K-5M fixed), Beli products (50M Beli for Robux, when players hold quadrillions).
14. **Rebirth costs double; rewards add a fixed step.** Cost is 200M x 2^n Beli and 1M x 2^n Bounty, reward +20% Beli, +10% DMG (`Progression.lua:94-117`), halved after 10 rebirths. Each rebirth is worth less than the last.
15. **Bounty has no use** except as a rebirth gate, and the dungeon bounty skips your Bounty multiplier while fights don't (`Actions/ActionDungeon.lua:469`).
16. **Stats past their caps are wasted, and the UI shows the uncapped number.** Dodge caps at 55% and Defense at 75% in combat (`ReplicatedStorage/Shared/GameConstants.lua:11-13`), but Evasion Steps alone gives +80% dodge. Your Train page shows Dodge 110% and Defense 80%.
17. **Gacha matters less the longer you play.** Items add into the same pile as maxed upgrades: a Secret fruit doubles an early player's damage but adds about 7% late game. The Robux page loses its pull exactly when players have money to spend.
18. **The luck meter never resets.** The data file says it resets on Rare+ (`ReplicatedStorage/Data/Pools.lua:21-23`); the roll code says "NEVER resets". After 200 lifetime rolls, luck stays at x3 forever.
19. **Gamepasses are sold for gems,** and gems are 1 per minute played: 2x Beli is 3.3 hours, VIP+ is 20 hours (`Actions/ActionGemShop.lua:7-15`). That undercuts every Robux gamepass.
20. **"2x Beli" doesn't double fishing,** the biggest income source (fish use FishMult, not BeliMult), despite saying "Doubles all income sources".
21. **Physical training gives +2 flat damage per level.** About 168 damage at level 85. A whole page and the main idle loop contribute very little.
22. **Boss fights are long and their danger is hidden.** At arc 18: boss 2.0M HP and 1.2K damage, you 5.9K damage and 26.4K HP, so roughly 150 manual turns. *Corrected 2026-10-24:* bosses are not harmless. A hidden timer raises their damage from round 15 (x1.15) to x3.5 at round 40, plus +5% per round after 20 (`ServerStorage/CombatResolver.lua:1049-1067`). Long fights end in sudden deaths the player can't see coming. Details: `06-combat-review.md` (C4).
23. **About 3 in 4 new players lose their first fight.** *Measured:* the real `CombatResolver` was run 1,000 times per play style with a new save's stats (60 DMG, 520 HP) against Marine Grunt (800 HP, 45 DMG). Results: auto 21% wins, Jab-only 22%, Brace-then-Jab 26%, about 12-14 turns each, and the winners finish at about 2% HP. Tutorial step 1 is "Win your first fight" and locks the other tabs until you do (`Client/Tutorial.lua`). The "early-arc HP floors" that probably prevented this were removed: `_ArcIndex` is still attached (`Actions/ActionFight.lua:135`) but nothing reads it. A login repair (`ServerMain.server.lua:331-345`) then auto-completes steps 1, 2 and 4 next session, so a returning player's tutorial silently skips itself, including the first roll.

## C. Broken or dead features

24. **The Cook's XP boost does nothing.** It's written to the save (`Actions/ActionCrew.lua:170-173`) and never read anywhere.
25. **Auto-fish and manual fishing have drifted apart:** an Old Boot resets the streak to 0 versus -3, and auto-fish never drops chest equipment (`ServerMain.server.lua:530-545` against `Actions/ActionFishing.lua:36-71`).
26. **Crew missions hand out endgame gear at any point**, including from the Elbaf dungeon, which isn't reachable (`Actions/ActionCrew.lua:143-158`).
27. **There's a dungeon for an arc that doesn't exist** (Giant Kingdom, `Progression.lua:331-346`).
28. **Collected bloodlines, fruits, styles and weapons can't be re-equipped.** The only equip action is for gear (`Actions/ActionEquip.lua`). Your collection is display-only.
29. **Rolling auto-replaces your active item,** even with something worse. Multi-rolls spend N rerolls for one result.
30. **Jobs only pay while the client sends `TrainingSync`** (every 5s), and pay one cycle at most per sync, so lag loses income.

41. **Analytics are never collected.** `AnalyticsService.lua` has 30 logging functions, A/B buckets and batching, but no file requires it. No funnel, economy or combat data has ever been recorded.
42. **Achievements and Events have server logic but no page.** Their pages (`PageAchievements`, `PageEvents`) were removed from navigation, along with `PageHub`, `PageStory` and `PageSimple`. None of them is in `NAV_ORDER` (`Client/UIMain.client.lua:141`), so they're never built: about 110 KB of dead UI. Achievement rewards are still granted silently.
43. **The "Free bloodline roll" Home reminder likely never shows.** It checks for the timer at 0 (`Client/Pages/PageHome.lua:247`), but the server resets the timer to 30 minutes at the same moment it grants the roll (`Actions/ActionTrain.lua:118-124`). *Likely.*
44. **Navigation leftovers disagree.** The tier-unlock comments describe Train unlocking at step 2 and drawer gating; the code no longer gates the drawer, and the tutorial step 2 points to Upgrades, which lives in the More drawer (`Client/Navigation.lua:766-789`, `Client/Tutorial.lua`).

45. **Statuses stack without limit** (each use adds a separate copy; DoTs add up). See `06-combat-review.md` S1-S4.
46. **Cleanse is backwards** in 12 skills: it removes your own debuffs from the enemy and never cleanses you (06 S5).
47. **All 5 Mythical/Secret bloodline passives never activate** (06 S6).
48. **Exploit, fixed 2026-10-24:** any skill could be equipped by name, along with its passive (06 S8).
49. **Observation Haki bypasses the dodge-chain penalty** (+40% added after the penalty), and regular enemies have no rage timer, so sustain builds can stall them (06 S9).
50. Crew text mismatches: Navigator (fishing), Marine Captain (all Haki XP) (06 S11).

## D. Content and text that disagree with the code

31. Paradise Rebirth says "all 12 arcs" but leaves out Grove Archipelago; it says the New World is "Arcs 13-17", but there are 5 New World arcs, numbered 14-18 (`Progression.lua:139-155`).
32. `StoryArcs.lua` says "All 17 story arcs"; there are 18.
33. Arc 5 pays 120K Beli on first clear and arc 6 pays 50K.
34. Robux products are named "x1" but give 5 (`ReplicatedStorage/Data/Monetization.lua`).
35. The rebirth comment says "+1 reroll each", but the code gives +5.
36. The leaderboard season says "Arcs 1-5" while players are on arc 18.
37. Public codes (TESTING, FERNA, GAMBLE) give 15-50 rerolls each, with 10,000 uses.

## E. Presentation (from playtests, see `../page-plan.md`)

38. Button text is washed out game-wide (`UIComponents.makeButton` gradient).
39. Text is too small, everything is dark card-on-card, there's no One Piece identity, and 18 pages compete for attention.
40. The best system, 308 skills with combos, is invisible. Fights read as a stat sheet.

## Not yet checked
- Skill balance across the 308 skills (planned deep-dive; the table is in `data/skills.csv`).
- The daily, battle pass and achievement reward code paths, beyond the amounts in `data/`.
- Phone layout with Roblox's own buttons on screen.
