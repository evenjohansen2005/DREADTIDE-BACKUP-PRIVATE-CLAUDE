# 11. Money and live systems: Robux, gems, codes, Battle Pass, events, achievements, leaderboard, settings

Read in full (NOW): `ReplicatedStorage/Data/Monetization.lua` (69), `LiveContent.lua` (151), `MarketplaceHandler.lua` (179), `Actions/ActionGemShop.lua` (102), `Actions/ActionEvents.lua` (59), `Actions/ActionMisc.lua` (282), `AchievementChecker.lua` (123), `LeaderboardService.lua` (160; its last third skimmed). Catalogs: `catalogs/battlepass.md` (all 30 tiers), `catalogs/achievements.md`, `catalogs/events.md`. `AnalyticsService.lua` is listed at the end.

## 11.1 Robux gamepasses (`Monetization.Gamepasses`, ids in `GamepassIds`)
| Pass | Text | What the code does | Save key | Id |
|---|---|---|---|---|
| Auto Fish | "Automatically fishes while online." | the server casts for you every cooldown | `Gamepasses.AutoFish` | 1760873144 |
| +1 Crew Slot | "Unlock the 4th crew slot." | slot 4 usable | `ExtraCrewSlot`, `Crew.HasRobuxFourthSlot` | 1760615159 |
| 2x Beli | "Doubles all income sources." | `_BeliMult` x2 | `DoubleBeli` | 1760087245 |
| Fast Bloodline Timer | "Bloodline timer starts at 15min instead of 30min." | free roll every 900 s | `FastBloodlineTimer` | 1759943207 |
| Extra Stash Slot | "Unlock a second safe stash slot." | Safe Stash 2 | `ExtraStashSlot` | 1761215325 |
| VIP | "8h offline earnings cap (2x free), +10% XP, priority support." | only the 8 h cap; the XP bonus is not coded | `VIP` | 1766586543 |
| VIP+ | "12h offline earnings cap (3x free), +20% XP, all VIP perks." | only the 12 h cap | `VIPPlus` | 1764964463 |
| BattlePassPremium | (not in the list) | premium Battle Pass track | `BattlePassPremium` | 1767521326 |
Ownership is checked on every load (`checkGamepasses`) and on purchase (`PromptGamePassPurchaseFinished`).

## 11.2 Robux products (`ProductIds`, handled in `ProcessReceipt`)
| Product (internal name) | Shown as | Gives |
|---|---|---|
| Small Beli Pack | "Beli Pack (50M)": "50M Beli injection." | 50,000,000 Beli |
| Bloodline / Style / Weapon / Fruit Reroll x1 | "<Type> Reroll x5": "Five ... rerolls." | 5 rolls of that type (the internal name says x1) |
| Small Donation | | toast "Thank you for your support!" |
| Medium Donation | | toast "You're a legend! Thank you!" |
| Starter Bundle | | 5 Bloodline rolls, 5,000 Beli, the Auto Fish pass |
| Captain's Bundle | | 10 rolls of every type, the 2x Beli pass, the crew slot pass |
| Open Waters Bundle | | 25 rolls of every type and every pass (Auto Fish, crew slot, 2x Beli, Fast Bloodline Timer, Extra Stash Slot, VIP, VIP+) |
| SkipTier | "Skip Tier": "Skip one Battle Pass tier." | +1 Battle Pass tier and that tier's rewards claimed at once |
- **First purchase bonus** (once per save, any product): +5 rolls of every type and 50,000 Beli; toast "FIRST PURCHASE BONUS! +5 All Rerolls +50,000 Beli!".
- Each receipt id is remembered in `state.ProcessedReceipts` and the purchase is confirmed to Roblox only after the save succeeded.
- Robux prices are set on Roblox, not in the code.

## 11.3 Gems (`Currency.Gems`)
- **Earned**: 1 per 60 s online (server tick); 150 once from the rebirth shop's Gem Pack. Nothing else.
- **Spent** (`BuyWithGems {Item, Category}`): **every gamepass can be bought with gems**: Auto Fish 78, Extra Stash Slot 100, 2x Beli 198, Fast Bloodline Timer 198, +1 Crew Slot 398, VIP 598, VIP+ 1,198 (2,768 gems for all = about 46 hours online). Products: 5 rolls of a type 50 gems; Skip Tier 50; 50M Beli 100.
- Texts: "Unknown item!", "<name> already owned!", "Need N gems! You have M.", "<name> unlocked with gems!", "+5 <Type> Rerolls!", "Battle Pass tier skipped!", "+50M Beli!".
- Owner decision 2026-10-24: gems stop buying gamepasses; gems buy rolls and cosmetics. Not changed in code yet.
- The gem Skip Tier does not stop at the top tier and does not claim the tier's rewards (known bug).

## 11.4 Promo codes (`RedeemCode {Code}`; upper-cased, spaces removed; once per save each)
RELEASE +2 of every roll type; BLADGUYS +2; TESTING +15; GAMBLE +15; FERNA +50. `MaxUses = 10000` is in the data and never counted. Texts: "Enter a code first.", "Invalid code.", "Already redeemed.", "Code redeemed! +N of each reroll."

## 11.5 Tutorial reward, settings, small actions (`ActionMisc`)
- `CompleteTutorial`: only if the four flags FirstFightWon, FirstUpgradeDone, FirstJobDone, FirstRollDone are all set; once; gives **150,000 Beli and +5 rolls of every type**; toast "Tutorial Complete! +150K Beli & +5 of every Reroll!".
- `SaveSettings {ConfirmRebirth, RerollConfirmThreshold}` writes `state.Settings`. `toggleMusic` / `toggleSFX` flip TOP-LEVEL `state.MusicEnabled` / `state.SFXEnabled` (not the ones inside `Settings`: the known mismatch).
- `SetUIFlag {Flag}` remembers one-time UI flags in `state.UIFlags`. `DismissTip {Page}` remembers `Flags.TipsSeen[page]`.
- `ResetTutorial` works only with `DEBUG_RESET_TUTORIAL`.
- `RequestLeaderboard` sends the cached boards.

## 11.6 Battle Pass (`LiveContent.BattlePass`)
- Season 1 "Rookie Voyage", 30 tiers, 12,000 XP per tier. `SeasonEndTime = 1777699200` (the comment says April 30, 2026; it is in the past and nothing ends a season).
- **XP sources found in code**: story fight won 120; dungeon floor cleared 150; job paid by itself 75; job claimed by hand 15; each roll spent 25; daily streak claim 100 + 25 x day; daily challenges 150 / 250 / 400. Premium owners get +25% XP.
- **Rewards**: each tier has a free and a premium reward of Beli and rolls (catalog). Design comment: "front-loaded, reroll-dominant, milestone spikes at 5/10/15/20/25/30. Premium = 2.5-3x free. Tier 1 premium is MASSIVE impulse hook." Tier 1: free 200,000 Beli + 1 roll of every type; premium 5 rolls of every type. Tier 5: free 1,000,000 Beli + 2 of every type; premium 3,000,000 Beli + 3 of every type.
- Claiming: `claimBattlePassFree {Tier}` and `claimBattlePassPremium {Tier}` (premium owners only); `BattlePassClaimed[tier]` holds 1 = free claimed, 2 = premium, 3 = both (old saves hold a timestamp = both). `claimBattlePass` is the old combined claim. `BuyBattlePassPremium` opens the Roblox purchase ("You already own the Premium Battle Pass!", "Battle Pass Premium not available yet."). `SkipTier` opens the Robux product ("Already at max tier!", "Skip Tier not available yet." because the id is stored under "SkipTier" while the product list says "Skip Tier").
- No third stash slot or any item is given by the pass today (the owner's decision mentions a Battle Pass stash slot as planned).

## 11.7 Events (`LiveContent.Events`, 5 defined; "times are placeholder")
| Key | Name | Text | Multiplier | Claim reward | Active? |
|---|---|---|---|---|---|
| welcome_event | Welcome Aboard! | "Celebrate the launch of Pirate Incremental! All Beli rewards doubled." | Beli x2 (never read: only "beli_boost" is asked for) | 5,000 Beli + 1 roll of every type | 23-30 March 2026 |
| haki_boost | Haki Awakening | "The will of the sea surges! Haki XP gain doubled for a limited time." | Haki XP x2 (read in TrainingSync) | 10,000 Beli | times 0 = never |
| beli_boost | Beli Rush | "The markets are booming! All Beli rewards tripled." | Beli x3 (read on job pay) | 25,000 Beli | never |
| dungeon_weekend | Dungeon Frenzy | "Dungeon drop rates increased! Clear the depths for rare loot." | DungeonDropRate x1.5 (never read) | 15,000 Beli + 2 Weapon rolls | never |
| reroll_fest | Festival of Fate | "The spirits smile upon you! Rare+ rates boosted for all rerolls." | LuckBoost 1 (never read) | 3 rolls of every type | never |
`ClaimEventReward {EventId}` (and an older `claimEventReward`): only while active, once ("Unknown event.", "Event not active!", "Already claimed!", "Event reward claimed: <name>!"). The Events page exists in code and is not reachable.

## 11.8 Achievements (20; checked after every action; `AchievementChecker`)
Combat: First Blood (win 1 fight, 500 Beli), Veteran Fighter (10 wins, 2,000), Battle Hardened (100 wins, 10,000), Boss Slayer (first boss, 1,000), Arc Conqueror (clear a whole arc, 5,000 Beli + 1 Bloodline roll).
Progression: Getting Stronger (first upgrade, 500), Growing Power (Physical 10, 2,000), Peak Condition (Physical 50, 15,000), Haki Awakening (unlock any Haki, 3,000), Born Again (first rebirth, 10,000).
Collection: Fate Spinner (first roll, 500), Lucky Find (an ACTIVE build item is Rare or better, 2,000), Golden Discovery (an active item is Legendary or Mythical, 10,000; Secret is not in the check), Fully Equipped (all four gear slots, 3,000), Full Crew (four crew equipped, 5,000).
Economy: Pocket Change (10,000 Beli earned in total, 1,000), Wealthy Pirate (100,000, 5,000), Millionaire (1,000,000, 25,000), Working Pirate (first job, 500), Angler (first fish, 500).
Rewards are fixed numbers from the start of the game (a new player earns 1,000,000 Beli from about a dozen fishing casts). Toast "Achievement: <name>!". The Achievements page exists in code and is not reachable.

## 11.9 Leaderboard (`LeaderboardService`)
Three ordered stores per season: `LB_Bounty_S1`, `LB_Rebirths_S1`, `LB_Stages_S1` (stages = number of fully cleared arcs), plus `PlayerDisplayNames_v1`. Top 50 of each, refreshed by one background loop every 180 s; a player's values are written on join, after bosses, after a rebirth and on leaving, only when they changed. A missing name shows as "Pirate". `Monetization.CurrentSeason`: number 1, "Rookie Season", theme "Arcs 1-5: Romance Dawn → Loguetown", start "2026-03-21".

## 11.10 Analytics (`AnalyticsService.lua`, 553 lines; function list added when it is read)
Called from: `onPlayerJoin`, `onPlayerLeave`, `logReroll`, `logStageClear`, `logStageFail`, `logRebirth`.
Skimmed 2026-12-08: it wraps Roblox `AnalyticsService:LogCustomEvent`; events are queued and flushed every 5 s, at most 100 a minute, at most 20 keys each; a session record per player (join time, action count, Beli and Bounty earned) with a heartbeat every 300 s; three example A/B tests exist and are all disabled (`first_roll_rarity`: control vs Rare on every first roll of a type; `return_gift_amount`: control vs double; `shop_refresh_cost`: 50k / 25k / free), bucket = UserId mod bucket count. Helper groups: progression (stage clear, stage fail, arc clear, rebirth, Paradise Rebirth), economy (Beli earned, Beli spent), and more below line 355 (not read line by line). The header still says "Pirate Odyssey Incremental". Connected to the game since 2026-10-25 (`services.Analytics`).
