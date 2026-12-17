> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Economy overhaul: design (Pirate Incremental)

Status: agreed with the owner in brainstorming, 2026-10-25; revised 2026-10-25 with four question loops, data checks, web research on Roblox policy and discovery, the code survey, and base numbers (sections 2-14). Saves are wiped at relaunch, so nothing here needs a save migration. Compensation for old players is decided after this ships (owner: not part of this work).

## 1. Goal

Replace the current economy, where every system scales on its own formula, with one rule set that hits written pacing targets for several player types. Numbers are tuned by a progression simulator that runs the real game code, not by hand.

Why: the current numbers are the main reason players quit (owner). Known problems (docs/game-bible/02-flaws.md B.7-B.21): income compounds while power adds, so Beli inflates to quadrillions with nothing to buy; fishing out-earns jobs about 140x from minute one; offline pay ignores the arc; rewards that never scale die mid-game; each rebirth is worth less than the last; Bounty has no use; stats past caps are wasted; gacha matters less the longer you play; the luck meter never resets; gems buy game passes.

## 2. Decisions (owner, 2026-10-25)

- **Player types, not one player.** Active, regular (1-2 h/day), AFK idler (online but idle), casual (10-30 min/day, mostly offline), spender (any behaviour plus Robux).
- **Money buys speed and better rolls.** Free players can reach everything, just slower. More monetization is planned later, outside this spec.
- **Rebirth model: mixed.** Paradise (arcs 1-13) is beatable in one run without rebirthing. Rebirth is optional but must feel like a real buff every time, never "rebirth every few minutes". The New World (arcs 14-18) needs Paradise Rebirth plus about prestige 5 plus a lot of resources. All exact numbers are open to change.
- **Bounty comes only from fighting** (story, bosses, dungeons). Passive Bounty is removed.
- **Rolls are the big lever.** A top build (Mythical/Secret) is roughly 2-3x a mid build (Rare/Epic) at every stage.
- **Rarity pace (regular free player):** Legendary a few times a day across all categories; Mythical about weekly **per category** (fruit, style, weapon, bloodline: about 4 a week overall); Secret a few times in a lifetime and carries the long chase. Spenders: Mythical every 1-2 days per category.
- **Walls grow with the game:** arcs 1-3 minutes, arcs 4-9 about a session, arcs 10-13 up to a day, New World a few days. Spenders about half.
- **Secret pity exists but is very high** (months of regular play).
- **Approach A, curve-first rules,** chosen over patching each system or a spreadsheet model.
- **AFK earns income and training, plus a capped trickle.** Staying online beats offline through job income and training XP. Gems, Bloodline rolls and Battle Pass XP from AFK time share a small daily cap, so idlers feel some gacha progress but never out-roll active players. (Round 2, 2026-10-25.)
- **Visible catch-up at walls ("Determination").** Each loss to a boss and time spent stuck at it build a visible, capped bonus against that boss; it resets when the boss dies. It bounds every wall even if a number is off. (Round 2.)
- **After the prestige the New World needs, rebirths pay into the Rebirth Shop** (credits for its perks and stacking boosts) instead of more raw power multiplier, so numbers stay in range. (Round 2.)
- **Friend boost (co-play):** a bonus to income and Bounty while a friend is in the same server (start near +10%), counted in the speed budget. Feeds Roblox's co-play recommendation signal. (Round 3.)
- **Index (codex):** a permanent record of every item a player has ever pulled, with set-completion rewards paid through `Economy`. Gives roll-and-replace a long-term collection goal. (Round 3.)
- **No fake near-misses** in reveals or wheels. Honest progress (pity 194/200) is shown instead. (Round 3.)
- **Big numbers are part of the fantasy.** Beli climbs from single digits per second to billions per hour and trillions in late prices; damage climbs from about 25 per hit to millions. Displayed with 3 significant digits and K/M/B/T. (Round 4.)
- **The tutorial is skippable and never pays.** Rewards are attached to the actions (first win, first upgrade, first roll, first boss), so a player who skips the tips gets exactly the same rewards by playing. This also removes the client-trusted CompleteTutorial grant. (Round 4.)
- **Starter pack:** a one-time, low-price Robux pack offered after the first boss. Contents and value are in section 14; the Robux price is set by the owner on Roblox. (Round 4.)

## 3. The value curve (income and prices)

Each arc `a` has an income rate `I(a) = I0 * g^(a-1)`: what a normal player earns per second online at that point. Progress inside an arc may interpolate between `I(a)` and `I(a+1)` by stage. `I0` and `g` are knobs (start near g = 2).

Every reward and every price is written as a duration of `I(a)` at the player's current arc, never as a raw number:

| Source | Worth |
|---|---|
| Job, online (AFK or active) | 1x I(a), continuously (AFK included: this and training XP are what AFK time earns, plus the capped trickle in section 2). Each boss unlocks the next job, and that job is the arc's income step. Only the best job pays (already true today, now explicit). |
| Offline | 25% of the job rate, capped at 4h free, 8h VIP, 12h VIP+. |
| Fishing (active) | Each cast averages 3-5 s of job income, with rare big catches, rerolls and gear. Job + active fishing = 1.5-2x idle. |
| Story stage | First clear 2-5 min of income; repeat clears much less. |
| Boss | First clear 10-20 min of income, plus Bounty and the next job. |
| Dungeon floor | About 1 min of income times a depth bonus, plus gear drops. |
| Crew mission | 1 h mission about 10-15 min of income; 8 h about 1-1.5 h. Never beats being online. |

Prices on the same scale: upgrade levels from a few minutes up to hours at max level; gear shop items 10-60 min by rarity; rebirth cost in hours; Robux Beli packs about 2 h of income at the player's arc.

All arc-scaled rewards read one function (`Economy.income(arcProgress)`), so no system keeps its own multiplier (today: jobs 1.42^B, fishing 2^B, fights none).

**The unit of progress is the stage, not the arc.** Arcs have 3 to 10 stages, so `arcProgress` is a stage index (the arc number is derived from it), and every curve is defined per stage.

**AFK-scaled sources are capped.** Today gems (1 per minute online), the Bloodline timer (+1 roll per 30 min online) and auto-job Battle Pass XP (75 per 10 s, enough to finish the whole pass in about 13 hours of AFK) all grow with idle hours. Under the new rule they count toward one daily AFK cap; past it, only income and training continue.

**Beli is kept fractional internally** and rounded only for display, so small early rewards don't lose up to 10% to rounding on every payout.

**Income is computed on server time.** Job payouts move from the client-driven TrainingSync into `ServerTick` (section 8), so a player on a laggy phone earns exactly what a player on a fast PC earns.

**The growth factor g is cosmetic.** Because every reward and price is a duration of income, `g` only changes how big the displayed numbers are, never the real economy. It is chosen for feel within the number range. This gives a free leak test: the simulator run with g = 1.8 and g = 2.2 must give identical milestones; any difference means some code still uses a raw number.

**Stable core, surprise layers.** Job income is the predictable core. Fishing jackpots, crits, rare drops and rolls are surprise layers with target jackpot rates (section 7), because rewards that are better than expected are what feel good, and fully predictable rewards stop registering.

## 4. Power: Build x Training x Legacy

Damage and HP = base x **Build** x **Training** x **Legacy**. Secondary stats (crit, dodge, defense, speed, anti-dodge) stay additive inside their combat caps.

- **Build** = rolled items (fruit, style, weapon, bloodline) + gear. Every item has a **power budget set by its rarity** and spends it on its own mix of stats and skills. Budgets are a per-slot multiplier ladder, multiplied across the four rolled slots: Common 1.00, Uncommon 1.08, Rare 1.17, Epic 1.30, Legendary 1.45, Mythical 1.62, Secret 1.85. A mid build (all Epic) to a top build (all Mythical) is about 2.4x; all Secret about 3.6x. One slot from Epic to Mythical is +25%, from Rare to Mythical +38%. (Round 4 correction: the earlier "+40% per slot" and "2.5x for all four" contradicted each other, since 1.4^4 = 3.8.) Gear counts less: per gear slot Common 1.00 up to Mythical 1.25. Content can be added, removed or renamed later without rebalancing: a new item takes its rarity's budget.
- **Training** = upgrades, Haki, Physical. Bought with Beli, so it grows along the income curve and roughly keeps pace with enemies. Grinding moves you forward slowly; rolls give the jumps. **Upgrade levels compound:** each level multiplies its stat by (1 + k) instead of adding k, so later levels stay meaningful (additive percentages shrink as more are bought). With level costs growing by r per level, power from an upgrade grows as a power law of Beli spent, with exponent ln(1 + k) / ln(r), which the analytic model uses directly.
- **Legacy** = rebirths and Paradise Rebirth. Each rebirth up to the prestige the New World needs is a fixed multiplier (start near x1.3), so rebirth 5 feels as good as rebirth 1. After that prestige, rebirths pay into the Rebirth Shop (credits) instead of more multiplier; the shop's stacking boosts have max levels, so power and numbers stay bounded. The "halved after 10 rebirths" rule goes.
- **Enemies are anchored per stage, not chained.** Chaining ("each arc is e times the last") compounds errors: a 10% mistake in `e` is about 5x off by arc 18. Instead, each stage's threat is set from the target timeline: the analytic model computes the regular player's expected power at the moment that stage should fall, and the threat is that power times a wall margin for the stage's role. An error in one stage stays in that stage. Today's bosses grow very unevenly (x1.04 to x3.27 per arc), which is a wall generator; anchoring replaces it.
- **Special stages are listed, not generated:** survival and cutscene stages (for example the Grove Archipelago boss with `NoWinRounds`) and other mechanic-driven fights are excluded from the generic threat rule and set by hand.
- **Determination (visible catch-up):** a bonus against the current wall boss that grows with each loss and with time stuck, capped, reset on kill. It replaces today's hidden "easier after 5 losses" rule. **It only starts building after the wall has lasted its target length**, so normal walls (where spending helps) are untouched and only the extreme tail is rescued. Its cap and growth are knobs, and the p90 wall target is checked with it on.
- **Wall formula:** if a boss needs M times the power the player had on arrival, and log-power grows at rate r per hour (training plus the average roll jump), the wall lasts about `ln(M) / r`. So each boss's margin is set as `M = exp(r x targetWallTime)`.
- **Training alone clears every wall within 2x its target:** `r_train >= ln(M) / (2 x targetWallTime)`. Rolls make walls shorter but are never required. This is the free-player fairness rule and the reason p90 walls stay bounded even for unlucky rollers.
- **Rebirth timing from the marginal value theorem:** rebirth is worth it when the current growth rate drops below the average growth rate over a full rebirth cycle. The analytic model uses this to predict where the first rebirth becomes worth it.
- **Honest caps:** nothing sells levels past Dodge 55% / Defense 75%, and pages show capped values. Caps move from CombatResolver-only into `Economy`, so BuildCalculator, pages and fights all apply the same caps.
- **Power is one scalar: effective damage x effective HP.** A duel is won when `EDPS_player x EHP_player > HP_enemy x DPS_enemy` (each side must kill the other first). `EDPS = Damage x skillRotationFactor x (1 + critChance x (critMult - 1))`, where the rotation factor comes from the equipped skills' damage percents and cooldowns. **Speed is not a damage multiplier** (checked in CombatResolver): it only decides who strikes first and, when the enemy is faster, lowers the player's dodge by 0.5% per point up to 15%. So speed is a separate threshold check, not part of the product; `EHP = MaxHP / (1 - dodge) / (1 - defenseReduction)`, with `defenseReduction = def/(def+100)` capped at 0.75 and dodge capped at 0.55. Arc difficulty scales the enemy's `HP x DPS` product by `e` per arc; how that product splits between HP and damage is a separate feel choice per enemy role (grunt, elite, boss).
- **Bosses have a second check: the damage race.** The boss rage timer (made visible, per the owner's combat decisions) sets a maximum fight length `T`, so the player also needs `EDPS >= bossHP / T`. Fight length is therefore a design target (section 7), not an accident.
- **Measured power, not assumed power.** Skills and passives (burn, bleed, regen, stun) don't show up in Damage/HP. Each item's real power is measured: put it in a reference build against reference enemies, then find the plain damage multiplier that gives the same win rate and fight length (bisection over CombatResolver runs). Items far from their rarity budget are flagged; that list is handed to the content review. Bosses get the same treatment ("effectively 1.4x its stats").
- **Gear stats all count.** Equipment's CritBonus, SpeedBonus and AntiDodgeBonus are currently ignored by BuildCalculator; under the budget rule every stat on an item counts.
- **Rarity order rule:** the weakest item of a rarity is always stronger (measured power) than the strongest item of the rarity below. Today it isn't: the weakest Mythical fruit (DMG+HP 0.57) is weaker than a good Epic (0.90), and Legendary fruits range 0.62 to 2.41, so a Mythical pull can be a downgrade.
- **Build spread, not build share:** "rolls are the big lever" is measured as the gap between builds at the same point in the game: at every stage a top build is about 2.4x a mid build. (Round 4 correction: the earlier "build is at least 40% of log-power" contradicts the overall climb, where training must carry most of the roughly 100,000x damage growth across the game.)
- **Best-value highlight:** the Upgrades page highlights the purchase with the most power per Beli (computed by `Economy`), not the cheapest level. Real players mostly buy what the UI highlights, so the highlight is a balancing lever; simulated players use the same rule.

## 5. Drop rates, luck and pity

- **Reroll supply first.** The simulator measures rolls per day per player type and per category (daily streak, challenges, playtime, Battle Pass, fishing, dungeon milestones, rebirths, the Bloodline timer, Robux, gems, the capped AFK trickle). Rarity weights are then set backwards from the section-2 rarity pace, per category.
- **Luck is bad-luck protection.** Each category (Fruit, Style, Weapon, Bloodline) keeps its own dry-streak counter; luck climbs while no Legendary+ lands and resets when one does. Fixes the luck meter that never resets.
- **Hard pity:** Legendary at 50 dry rolls; Mythical at about 1.5x the expected wait (an unlucky regular player gets one within about 10 days); Secret very high (months). Every Secret gets a server-wide announcement.
- **Reset rule:** a hit resets the counters of its own tier and every lower tier (a Mythical resets the Mythical and Legendary counters; a Secret resets all).
- **Renormalisation is explicit:** luck multiplies the top tiers' weights and the table is renormalised, so the lower tiers shrink. The displayed odds come from the same `Economy` function the server rolls with.
- **Per-pool rate tables are allowed.** Today all four pools share one table; the reroll supply differs per category (the Bloodline timer, fishing's Fruit and Style/Weapon drops), so each category may get its own weights to hit the same time-based targets.
- **Exact distributions on paper.** With rising luck plus hard pity, the true wait is computed exactly as a Markov chain over dry-streak length (mean, p10, p90, chance of waiting more than X days). The simulator must match it.
- **Multi-roll** counts as N rolls for odds and pity.
- **Server-wide moments:** the simulator reports Mythical and Secret announcements per server per day at several server sizes (the "someone just pulled a Secret" moment depends on population, not on one player). Announcements are rate-limited and merged ("X pulled 3 Secrets!") so a big multi-roll can't spam the server.
- **Paid random items follow Roblox policy.** Rerolls bought with Robux, or with gems bought with Robux, are paid random items, and so are luck and pity boosts. Before any such purchase the player sees every possible outcome (per item, not per rarity) with its real odds as a percentage, summing to exactly 100%, including their current luck; a details popup is allowed only with a descriptive label. Where a country restricts paid random items, those purchases are blocked or replaced with a guaranteed purchase (exact Roblox API to be confirmed in the engine reference). The odds shown and the server roll come from the same `Economy` function.
- **Index:** the first time a player pulls an item it is recorded permanently (rolls, gear, fishing, dungeons). Set completion (for example all Legendary fruits) pays rewards through `Economy`.
- **Active play must supply a real share of rolls and gear.** The paper estimate of income-hours per day (active about 11, regular about 5.5, casual about 1.6) makes active only about 2x faster than regular from income alone, while the target is about 3.4x. The gap has to come from things only active play produces: first-clear rewards, dungeon gear, and rolls from fishing and dungeons. The analytic model (section 9) confirms or rejects this before the simulator is built.
- **Same ladder everywhere:** gear from dungeons, fishing and the gear shop uses the same rarity ladder and timing, so Mythical gear is about as rare as a Mythical roll.

## 6. Currencies

| Currency | Earned from | Spent on |
|---|---|---|
| Beli | jobs, fishing, fights, dungeons, crew | upgrades, gear shop, rebirth cost |
| Bounty | fighting only | rebirth and New World gates, leaderboard, wanted poster |
| Gems | small free trickle (playtime, daily, achievements), Robux | rerolls, timer skips, cosmetics. Never game passes |
| Rebirth credits | each rebirth | permanent perks (Rebirth Shop) |
| Rerolls (4 kinds) | daily, Battle Pass, milestones, fishing, Robux, gems | rolling |

## 7. Targets (simulator pass/fail)

Pace, free players, median. Entries marked (guess) were filled in by Claude and accepted as a first set.

| Milestone | Active | Regular | AFK idler | Casual |
|---|---|---|---|---|
| Arc 3 cleared | first hour | first session | day 1 | day 2 (guess) |
| First rebirth worth it | day 1-2 | day 3-5, arc 6-8 | day 5 | week 2 (guess) |
| Arc 13 cleared | day 4 | day 12-16 | day 20 | week 6-8 (guess) |
| Prestige 5 + Paradise Rebirth | day 5 | day 18-20 | day 28 | - |
| Final arc cleared | about 1 week | about 3-4 weeks | about 5 weeks (guess) | about 3 months (guess) |

- Spenders: the same behaviour reaches each milestone 2-3x faster.
- Walls (regular, longest time stuck): arcs 1-3 at most 5 min, arcs 4-9 at most one session, arcs 10-13 at most a day, New World at most 3 days. Spenders about half.
- First minutes: at least 90% of new players win fight 1, in 3-4 turns, losing some HP; first roll guaranteed Rare+; first boss within about 8 min.
- Rolls (regular free): Legendary 2-5 a day across all categories; Mythical every 5-9 days per category; Secret pity at several months. Spenders: Mythical every 1-2 days per category. An AFK idler never rolls more per day than an active player with the same online time.
- Economy health: every 20-min casual session gives at least one visible gain (stage, upgrade or roll); active play earns 1.5-2x idle; no side source pays more than the job; offline exactly 25% of online; a regular player never holds more than about a day of income with nothing worth buying.
- Fight length (guess): arc 1 normal fights 3-4 turns; later normal fights 4-8 turns; bosses 10-20 turns, always ending before the rage bar's peak for a player who meets the wall's power check.
- Replay ratio (guess): after a rebirth, reaching the previous best arc takes at most 25% of the time the previous run took to get there. The first rebirth crosses this line around arc 6-8 for a regular player.
- Reward rhythm (guess): in an active session, the median gap between good moments (stage cleared, upgrade bought, Legendary+ roll, boss down, new job) is at most 3 minutes, and the p90 gap at most 10 minutes. Arcs 1-3: at most 1 minute median.
- Graceful failure: if every player type plays half as much as assumed, each milestone stretches by at most 2.5x (not exponentially).
- Number range: every Beli, Bounty and price stays below 1e15 (whole numbers stop being exact near 9e15; today's game is already at 5.9e15). Every reward shown to a player is at least 10. Prices are rounded to 2 significant digits.
- Onboarding: the first session (fight 1, first fish, first upgrade, first boss) uses hand-set values in `Economy` that blend into the curve by the end of arc 1.
- Dominant strategies: no single-activity or exploit strategy found by the min-maxer bot (section 8) beats the regular player's pace by more than 1.5x at the same play time.
- Error containment: changing any single knob by 10% moves no milestone by more than 20%.
- Efficiency spread: at any point, the best available purchase gives at most about 3x the power per minute of income of the worst one (no must-buy, no dead purchases).
- Build spread: at every stage, a top build (all Mythical) is 2-3x a mid build (all Epic) in measured power (section 4).
- Speed budget: each paid item's speed value is measured; a spender with the standard package lands at 2-3x, and no single item supplies most of it.
- Walls with Determination: no p90 wall exceeds 2x its target with Determination on.

- Onboarding (simulator times, and real drop-off from funnel analytics): first hit within 10 s, first fight won within 40 s, first upgrade within 2 min, first roll (guaranteed Rare+ fruit) within 3 min, first new skill used within 4 min, first boss within 8-10 min, and a new system unlocked every 2-3 min for the first 20 min (unlock order lives in `Economy`).
- Return hooks: at every logout a player has at least 2 reasons to return due within 24 h (crew mission done, offline cap full, daily streak, new challenges, a Battle Pass tier nearly full, a free Bloodline roll), and a regular player has one due within 4 h.
- Jackpot rates (guess): a catch worth at least 10x a normal catch about once per 15 min of active fishing; similar target rates for crits and rare drops, set per source.
- Leak test: milestones identical (within noise) for g = 1.8 and g = 2.2.
- Training-only clearability: every wall clearable by training alone within 2x its target time.

Measured as median plus p10/p90 per type. The run passes when every median is inside its target and no p90 wall is more than 2x the target. Targets marked (guess) are a first set the owner accepted; the analytic model may show some combinations are impossible, in which case the trade-off goes back to the owner before tuning.

## 8. Components

1. **`ReplicatedStorage/Shared/Economy.lua` (new):** the knobs (I0, g, e, rarity budgets, rebirth multiplier, pity points, luck curve, offline rate and caps, source durations, onboarding values, stat caps) and pure functions: `arcProgress(state)` (replaces the boss count recomputed inline in 7 places today), `income(arcProgress)`, `price(minutes, arcProgress)`, `rarityBudget(rarity)`, `stageThreat(stageIndex)` (anchored, section 4), `determination(losses, stuckSeconds, targetSeconds)`, `afkCapRemaining(state)`, `friendBoost(friendsInServer)`, `unlockStage(system)`, `itemOdds(category, luckState)` (per-item odds for display and purchase screens), `indexReward(set)`, `power(stats)` (EDPS x EHP), `rollWeights(category, luckState)`, `capStat(name, value)`, `roundPrice(n)`. No game state, no side effects. Read by server actions, client pages and the simulator. This is the only place economic numbers live.
2. **`ReplicatedStorage/Shared/Clock.lua` (new):** `Clock.now()` returns `os.time()` in the live game; the simulator sets a virtual time. All economy code reads time through it.
3. **`ReplicatedStorage/Shared/Rng.lua` (new):** one injectable random source (`Rng.next()`, `Rng.int(a, b)`) wrapping `Random`. The live game seeds from time; the simulator seeds per player. Economy and gacha code uses it instead of `math.random` or unseeded `Random.new()`.
4. **`ServerScriptService/Server/ServerTick.lua` (new):** the per-second economy work currently inside ServerMain's Heartbeat (playtime, gem tick, day reset, auto-fish, auto-upgrade, shop refresh) and inside RF_LoadData (offline earnings, return gift), extracted into `ServerTick.step(state, dt, ctx)`, `ServerTick.onLogin(state, awaySeconds, ctx)` and `ServerTick.refreshShop(...)` (the 300 s shop timer stays in ServerMain; a simulator calls `refreshShop` itself). As built in phase 1. ServerMain calls them; the simulator calls them with large `dt`.
5. **Server rewrite:** every reward and price site calls `Economy`. Sites (survey 2026-10-25): job payouts in ActionTrain (TrainingSync) and ActionJobs (ClaimJob, StartJob switch); fishing in BuildCalculator `rollFishCatch`/`grantFishCatch` and ActionFishing; fights in ActionFight; dungeons in ActionDungeon (InitDungeonFight scaling, onDungeonFightEnd rewards, rollDungeonDrop); crew in ActionCrew; offline and return gift in ServerTick; daily, playtime and challenges in ActionDaily; Battle Pass XP in EventService and LiveContent; passive Bounty removed from ActionTrain; prices in ActionUpgrades, ActionShop, ActionRebirth, ActionRebirthShop, ActionGemShop, MarketplaceHandler; gacha in ActionReroll and BuildCalculator `rollWithLuck`/`getLuckLevel`; power assembly in BuildCalculator `applyBuildBonuses` and helpers; enemy stats generated from `Economy.enemyThreat` times each enemy's authored shape (StoryArcs keeps relative HP/damage/speed and mechanics, not magnitudes).
6. **Client pages read `Economy`** for every number they display. About 25 client sites copy server formulas today (JobsView, FishingView, ShopView, UpgradesView, RebirthView, PageHub, PageHome, PageRebirth, RobuxView, DungeonView, CrewView, DailyView, RerollsView, TickLoop, LiveUpdaters); one already disagrees with the server (TickLoop's Haki XP curve). After the rewrite no client file contains an economic constant.
7. **Simulator** (`tools/sim/`, runs in Lune via `tools/sim/lune/run.luau` (owner decision 2026-10-25; parity with Studio proven), with Studio playtests as spot-checks):
   - `stubs.lua`: fake `services` (RE_* remotes record events instead of sending; DataService, LeaderboardService, Analytics and EventService are no-ops or recorders; `task.spawn` runs inline) and a fake player. Same pattern as `tools/tests/phase0-exploits.lua`.
   - `progression.lua`: the runner. Event-driven: a priority queue of decision times per simulated player; between decisions it advances `Clock` and calls `ServerTick.step` with the elapsed time. Output is returned in chunks (execute_luau returns a string), so runs are resumable by player batch and seed.
   - `players/*.lua`: active, regular, AFK idler, casual, spender, and a min-maxer bot. Each defines a daily schedule (session count and lengths, online-idle vs offline, skipped days), activity mix (fishing, fights, dungeons), purchase rule, rebirth rule, and for spenders a weekly Robux budget. The min-maxer tries single-activity and exploit strategies (fishing only, dungeons only, instant rebirths, never rolling) and reports the best.
   - `fightmodel.lua`: the stand-in fight model. Fits win chance and turns as functions of the power ratio (and build features where they matter) from batches of real CombatResolver fights; validated on fresh fights it was not fitted on. Builds or bosses it predicts badly fall back to real fights.
   - `itempower.lua`: measured power per item and per boss (section 4).
   - `model.lua`: the analytic model. Closed-form predictions for every section-7 target from the knobs alone (income curve, upgrade cost sums, power growth vs enemy growth, exact drop-wait distributions). Runs first; its predictions are written down before every simulator run.
   - `metrics.lua`: turns a run into section-7 metrics per type (median, p10, p90), income share per source, Beli held vs prices, reward-rhythm gaps (from recorded events), announcements per server per day.
   - `ledger`: every balance change in a simulated run is recorded with its source; start + income - spending must equal the final balance for every player and currency, or the run fails (catches code that creates or destroys money).
   - `tune.lua`: two-speed search. The analytic model searches broadly; the simulator checks the best candidates and measures the model's error per target, which becomes a correction factor for the next model search (multi-fidelity). Also: knob search against the targets (objective: sum of squared log-errors, with ranges as hinges), the knob-influence table (how much each knob moves each target; redundant knobs merged, unreachable targets flagged, fragile spots reported), and the robustness runs (behaviour scripts changed by 30%, play time halved).
   - Speed budget: the same spender run repeated with each paid item removed, giving each item's share of the spender speed-up.
   - Error containment: every knob moved by +10% and -10%, milestone shifts reported.
   - `out/`: CSV per run, stamped with the knob values and git commit.
8. **Tests** (`tools/tests/`, same PASS/FAIL convention as the existing tests):
   - `economy_rules.lua`: provable rules (no side source out-earns the job, offline exactly 25%, prices only rise with level and arc, higher rarity means a bigger budget, nothing sold past a cap, all values below 1e15, every shown reward at least 10).
   - `timestep.lua`: for every timed system, 3,600 one-second steps equal one 3,600-second step (within rounding). Today's job auto-cycle fails this (it pays at most one cycle per call).
   - `no_raw_time.lua`: fails if `os.time`, `tick()` or `math.random` appear in economy code outside `Clock`/`Rng`, and if a client file contains a copied economic constant.
9. **Onboarding, retention and discovery:**
   - Roblox's Home recommendations reportedly weigh play-through rate, first-play bounce, play days per user and playtime per user, measured over day 1, days 2-7 and days 8-28, plus co-play and spend (sources disagree on the exact 2026 list; the Creator Dashboard's Home Recommendations tab is the authority). The economy drives most of these: bounce (first two minutes), play days (return hooks), playtime (reward rhythm), days 8-28 (arcs about 8-18 for a regular player), spend. The simulator's quit model is weighted hardest on days 8-28.
   - Analytics switch from custom-only events to Roblox's built-in onboarding funnel events (every first-session step), economy events (every Beli and gem source and sink) and progression events, which feed Creator Dashboard reports; the simulator's player types are refit to these after relaunch.
   - Goal-gradient bars: every chase shows a progress bar (pity to the guaranteed Mythical, next Battle Pass tier, the upgrade being saved for, Determination).
   - Desire-moment events (first wall, first Legendary seen, first loss to a boss) are emitted so a later offer system can react; offers themselves are out of scope.
   - Paid items show their effect within seconds of purchase; value per Robux is stated in hours of income or rolls, and bigger packs are better per Robux.
10. **Determination** on the fight screen: a visible bar or chip against the current wall boss, server-computed through `Economy.determination`.
11. **Stage table tool:** prints every stage's generated threat, rewards and target time, so the numbers are always readable even though they are computed live.
12. **Owner playtest jump:** a Studio-only command that loads a simulator snapshot (for example "regular player, day 6, arc 8, at the wall") into the playtest player's state, so the owner can feel any point of the curve in seconds.
13. **Report page:** each tuning round is published as a page with charts (each type's journey over days against the targets, walls, roll luck over time, income by source) plus a short summary in chat.

## 9. Order of work

1. **Foundations:** Clock, Rng, ServerTick extraction, stubs, the time-step and raw-time tests. No numbers change; the live game must behave exactly as before.
2. **Analytic model first, built backwards from the targets:** from the target timeline it computes the regular player's power at each stage's target time (inverse design), anchors stage threats on it, then predicts every other target for every player type and reports which target combinations are impossible. Conflicts go to the owner before anything is built on them.
3. **Fight model and measured power:** fit and validate the stand-in fight model; measure items and bosses.
4. **Baseline:** the simulator on the current game, unchanged. It must reproduce known facts (about 3 in 4 new players lose fight 1; fishing about 140x jobs early; luck stuck at x3 for veterans) and agree with the analytic model where the model applies. Its report also shows where old players hit walls.
5. **Economy module + server rewrite** behind the knobs, including the defect list in section 10.
6. **Tune:** run, compare to targets, adjust knobs, repeat. Same seeds while tuning; fresh seeds for the final check. Predictions written before each run; each round reported to the owner.
7. **Client pages** read `Economy`.
8. **Verify:** all tests pass, the final run on fresh seeds passes section 7, and the owner playtests key points with the snapshot jump.

## 10. Defects the rewrite must remove (survey 2026-10-25)

- Job auto-cycle pays at most one cycle per sync; ClaimJob skips the arc multiplier; StartJob's switch payout skips arc and event multipliers, JobsCompleted and BP XP.
- Fishing ignores `_BeliMult`, DoubleBeli and events, and scales with 2^arcs while jobs use 1.42^arcs.
- Story fights: the client-supplied `Repeat` flag lets an uncleared stage pay its first-clear Beli and Bounty forever without counting as cleared. First-clear status must be decided by the server alone. Fights give no training XP and no event multiplier.
- Dungeon Bounty skips `_BountyMult`; Giant Kingdom is unreachable (arc "Elbaf" doesn't exist); dungeon comments disagree with the code; the `dungeon_weekend` event is never read.
- Crew: `_StaminaMult` and `_CrewSpeedMult` are computed but never used; Sniper's short and medium missions have RerollChance but no RerollReward; crew equipment can only come from Source "Dungeon".
- Offline earnings ignore the arc multiplier and events.
- Computed but unused: `_JobSpeedMult` (Job Efficiency I/II do nothing), `_EquipLuck`, the `welcome_event`, `reroll_fest` LuckBoost.
- Equipment CritBonus, SpeedBonus and AntiDodgeBonus are ignored.
- Caps live only in CombatResolver; pages show uncapped stats.
- Rebirth: the "half after 10 rebirths" rule; additive DMG/HP that shrinks in value.
- Paradise Rebirth does not gate New World arcs on the server.
- Gacha: one shared rate table; luck never resets and survives rebirth; Mythical gets only a quarter of the luck boost.
- Gem Skip Tier ignores MaxTier and doesn't auto-claim; gems buy game passes.
- VIP / VIP+ XP bonuses advertised in Monetization.lua are not implemented.
- About 25 client copies of server formulas; TickLoop's Haki XP curve disagrees with the server.
- AFK-scaled rewards: gems (1 per minute online), the Bloodline timer and auto-job Battle Pass XP (the whole pass in about 13 hours of AFK).
- Client trust: the `Repeat` flag (above) and TrainingSync's client-supplied `DeltaTime` (clamped by the server, but still client input). A client-trust audit checks that every economic action computes its amounts on the server.
- Item power ignores rarity order (weakest Mythical fruit below a good Epic).
- Paid random items (Robux rerolls and packs, gem rerolls) show no per-item odds at purchase: a Roblox policy violation.
- Analytics send only custom events; no funnel, economy or progression events.
- Job income depends on client sync calls, so network quality changes earnings.
- Boss threat grows unevenly between arcs (x1.04 to x3.27), creating random walls.
- The Upgrades highlight picks the cheapest level, not the best value.
- Every payout rounds down, losing up to 10% on small early rewards.

## 11. Statistics hygiene

- Hundreds of simulated players per type; the batch size is raised until p10 moves by less than a few percent between two batches with different seeds.
- Common random numbers while tuning (the same seeds for every knob setting), fresh seeds for the final check, so the economy is not tuned to one lucky set of dice.
- Each run's predictions (from the analytic model) are recorded before the run; each result is stamped with the knob values and commit, so nothing can be cherry-picked and every result can be reproduced.
- The report says which rules are proven (by construction or by the analytic model) and which are statistical, with their confidence.
- Simulated players may quit (a quit chance that rises with wall length and with gaps without a good moment), but only to compare setups. No real retention numbers are claimed until live analytics exist.

## 12. Out of scope

- Fight and dungeon bug pass (roadmap step 2), except what the simulator needs to run fights and the first-clear exploit above.
- Content review: deleting, renaming or redesigning items, skills and fruits (roadmap step 4). Measured item power (section 4) is handed to it as input.
- New monetization products and the offer system (the economy only emits desire-moment events), store discount labels, compensation for old players.
- The roll flow change (choose a slot before replacing): tracked in STATUS for the rolling session.

## 13. Risks

- **Simulator realism:** behaviour scripts are guesses. Mitigation: robustness runs, the graceful-failure target, and refitting the scripts to live analytics after relaunch.
- **Fight cost:** real fights are slow in bulk. Mitigation: the validated stand-in fight model; real fights only where it predicts badly.
- **Studio limits:** `execute_luau` returns a string and has a time limit. Mitigation: resumable batches by player group and seed, output in chunks. If Studio is too slow, the simulator core stays free of Roblox objects (all Roblox access goes through stubs) so it can later run in a standalone Luau runtime.
- **Studio module caching:** run in a Server datamodel during a playtest, or load pure modules from source, so the simulator always runs current code.
- **Exponential sensitivity of walls:** upgrades with rising costs and fixed effects make wall length exponentially sensitive to enemy steps. Mitigation: work in log space, choose upgrade growth and enemy steps together, and treat any knob with a huge influence on a wall as a design problem.
- **Compounding errors:** chained growth turns a 10% error into about 5x by the end. Mitigation: stage threats anchored on the target timeline (errors stay local), Determination as a hard bound on walls, and the error-containment target (any single knob +/-10% moves no milestone more than 20%).
- **Precision:** numbers near 9e15 lose whole-number precision. Mitigation: the number-range target and its test.

## 14. Base numbers (starting point, round 4)

These are the first values the analytic model starts from. The model and the simulator move them; every change is reported. Values marked "nominal" only set how big numbers look (section 3: the real economy is invariant to them).

**Nominal scale**
- Income at the start: 5 Beli/s (Odd Jobs pays 50 per 10 s). Growth g = 2.6 per arc (nominal): about 230/s at arc 5, 27K/s at arc 10, 480K/s at arc 13, 57M/s at arc 18 (about 200B per hour). Late prices and rebirth costs reach the trillions; every value stays below 1e15.
- Display: 3 significant digits, suffixes K, M, B, T.

**Player and first enemy**
- Start: Damage 25, Max HP 250, crit 5% at x1.75, dodge 0, speed 100.
- Marine Grunt (fight 1): HP 80, damage 30 per turn, speed 90. The player opens, wins in 3-4 turns at about 55-70% HP; win rate at least 95%.
- Climb across the game for a regular player: damage per hit about 25 to 2.5M, HP about 250 to 25M (x100,000 each). Starting split of that climb at the final arc: training about x2,000, build about x6, legacy about x4.3 (1.3^5 x 1.15 Paradise), gear about x2.
- Boss HP = the player's expected effective damage per turn at the boss's target time x the target turns (10-20). The final boss lands around 40-60M HP.

**First session (onboarding values)**
- Fight 1 pays 100 Beli. The first upgrade costs 60 Beli (affordable straight after) and gives +20% damage.
- First fish pays 40 Beli. The first boss pays 1,500 Beli and unlocks the next job, announced as "Income x2.6".
- First Fruit roll guaranteed Rare+; first Style, Weapon and Bloodline rolls guaranteed Uncommon+.
- About 10 rolls arrive in the first 10 minutes, all from actions (section 2).

**Prices, in minutes of current income**
- Upgrade level 1: 0.5 min; max level: about 3 h.
- Gear shop: Common 5, Uncommon 10, Rare 20, Epic 40, Legendary 90, Mythical 180 min. Restock: 10 min.
- Rebirth: about 6 h of income at the gate arc, plus the Bounty gate.

**Income sources**
- Fishing: average cast 4 s of job income; a catch worth 10x or more about 1 in 300 casts; 50x or more about 1 in 3,000.
- Story stage: first clear 3 min, repeat 20 s. Boss: first clear 15 min plus Bounty.
- Dungeon floor: 1 min x (1 + 0.05 x floor).
- Crew: 1 h / 3 h / 8 h missions pay 12 min / 40 min / 1.2 h.
- Offline: 25%, capped at 4 h / 8 h VIP / 12 h VIP+.
- Daily streak: day N gives N rolls in each category and N x 10 min of income; day 7 adds 50 gems.

**Rolls (per category)**
- Base weights: Common 44, Uncommon 28, Rare 17.5, Epic 8, Legendary 2.0, Mythical 0.45, Secret 0.05 (sum 100).
- Hard pity: Legendary 50, Mythical 260 (about 10 days at regular supply), Secret 3,000 (about 4 months).
- Luck: Legendary, Mythical and Secret weights times 1 + 2 x (dry / hardPity)^2 (up to x3 near pity), reset per the reset rule.
- Supply for a regular player, per category per day: streak about 4, challenges up to 11, playtime up to 6, Battle Pass about 2, fishing and dungeons about 2 (active), AFK trickle up to 1, gems about 2.5. About 25 in total, which gives a Mythical about every 7-9 days per category and 2-3 Legendaries a day overall.

**Other systems**
- Gems: about 60-90 free per day for a regular player; AFK trickle cap 30 a day; 10 gems per roll.
- AFK daily cap: 30 gems, 2 Bloodline rolls, 1 Battle Pass tier.
- Determination: starts after the wall's target time; +4% per loss and +8% per further quarter of the target time; capped at +50%.
- Friend boost: +10% income and Bounty per friend in the server, at most +20%.
- Rebirth: x1.30 power per rebirth up to the prestige the New World needs (5), Paradise Rebirth x1.15; after that, credits only (10 x rebirth number). Replay ratio at most 25%.
- Battle Pass: 30 tiers per 28-day season; a regular player finishes the free track around day 22-25; challenges are the main XP source.

**Robux ladder** (values stated in hours of income or rolls; Robux prices set by the owner on Roblox)
- Starter Pack, about R$ 99, one-time, offered after the first boss and kept in the store for the first 7 days: 3 rolls in each category, one Fruit roll guaranteed Epic+ (a paid random item: odds shown before purchase), 150 gems, x2 income for 24 h, and a "Rookie Captain" title. Worth about 5x a normal pack per Robux.
- Steps of about R$ 49-99 (impulse), 199-399 (mid), 799-999 (large), 1,999+ (whale), each step about 20% more value per Robux than the one below.
