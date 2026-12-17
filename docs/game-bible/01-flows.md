# Game bible 1: every flow in and out

How every resource enters and leaves a player's save, with amounts and the code that does it.
Paths are relative to `src/ServerScriptService/Server/` unless written in full.
Read on 2026-10-24 from the baseline commit plus step 1 (step 1 changed no economy code).

"Bosses cleared" (B) appears everywhere below: it counts every arc whose boss is beaten, including Grove Archipelago's scripted fight. B runs from 0 to 18.

---

## 1. Damage and HP (your combat power)

Recalculated from scratch by `BuildCalculator.applyBuildBonuses` after almost every action.

```
Damage = FLAT x (1 + DMG_PILE)        MaxHP = FLAT_HP x (1 + HP_PILE)
```

**FLAT damage** (starts at 50, `DefaultState.lua:17`)
| Source | Amount | Where |
|---|---|---|
| Physical training level | +2 per level above 1 | `BuildCalculator.lua:112` |
| Armament Haki | +3 per level (+0.5% crit) | `BuildCalculator.lua:121` |
| Conqueror Haki | +5 per level | `BuildCalculator.lua:129` |
| Equipment flat bonuses (legacy items only) | varies | `BuildCalculator.lua:292` |

**FLAT HP** (starts at 500): Physical +15/level, Conqueror +25/level, legacy equipment.

**DMG_PILE**: one additive sum. Every source below adds into the same number.
| Source | Amount | Where |
|---|---|---|
| Bloodline, Style, Fruit, Weapon (active) | +0.06 to +1.80 each, by rarity | `Pools.lua` |
| Equipment, 4 slots | +0.04 to about +0.58 each | `Pools.lua:286+` |
| Upgrades: Combat Manual / Battle Hardening / Open Waters Mastery / Haki Reinforcement | 0.04 / 0.06 / 0.08 / 0.06 per level, 40-50 levels each | `Progression.lua:23-53` |
| Rebirths | +0.10 each, half value after 10 | `BuildCalculator.lua:311-320` |
| Rebirth shop Eternal Strength | +0.05 x up to 20 | `BuildCalculator.lua:358` |
| Crew (e.g. Swordsman) | +0.10 | `Crew.lua` |
| Paradise Rebirth | +0.15 | `BuildCalculator.lua:392` |

HP_PILE is the same idea with the HP versions of each source.

**What this means:** maxed upgrades alone add about +11 to the pile. A Secret fruit adds +1.56. Early game the fruit doubles your damage; late game it adds about 7%.

**Per hit in combat** (`ServerStorage/CombatResolver.lua:632-760`):
`hit = Damage x skill% x (1 - enemyDR)`, crit x1.75 (crit chance capped at 65%), enemyDR = def/(def+100) capped at 75%.
**Incoming:** `enemy.Damage x move mult x (1 - your Defense%)`, Defense capped at 75%, dodge capped at 55%.

---

## 2. Beli

### Sources (16)
| Source | Formula | Scales with B? | Where |
|---|---|---|---|
| Jobs, automatic (while online) | job reward x BeliMult x **1.42^B** x event, every 10s | yes, 1.42^B | `Actions/ActionTrain.lua:138-164` |
| Jobs, manual Claim button | job reward x BeliMult x event | **no** | `Actions/ActionJobs.lua:82-85` |
| Jobs, paid when switching job | job reward x BeliMult | **no** | `Actions/ActionJobs.lua:31-33` |
| Fishing (manual, 5s cooldown) | fish value x FishMult x **2^B** x streak (up to x2) | yes, 2^B | `BuildCalculator.lua:72-101`, `Actions/ActionFishing.lua` |
| Auto-fish (gamepass, every 5s) | same as fishing, separate copy of the code | yes, 2^B | `ServerMain.server.lua:512-566` |
| Story fights | max(stage reward, 10% of best job) x win streak (up to x1.5) x BeliMult | no | `Actions/ActionFight.lua:214-229` |
| Dungeon floors | base x (1 + 0.15 x floor) x milestone x BeliMult | no | `Actions/ActionDungeon.lua:465` |
| Crew missions | 100K-6.4M fixed range x BeliMult | no | `Actions/ActionCrew.lua:136-140` |
| Offline earnings | best job / 10 x BeliMult x 25% x seconds (cap 4h, VIP 8h, VIP+ 12h) | **no** | `ServerMain.server.lua:189-235` |
| Return gift (away 2+ days) | 20K-200K x **1.42^B**, max 4 per 28 days | yes | `ServerMain.server.lua:141-185` |
| Daily streak / playtime tiers | job-based x multiplier | partly | `Actions/ActionDaily.lua` |
| Tutorial complete | 150,000 once | no | `Actions/ActionMisc.lua:84` |
| Achievements | parsed from reward text | no | `AchievementChecker.lua:108` |
| Events, battle pass | fixed amounts | no | `Actions/ActionEvents.lua`, `Actions/ActionMisc.lua:131-147` |
| Robux products | 50K-50M | no | `MarketplaceHandler.lua:69-94` |
| Gem shop Beli pack | fixed | no | `Actions/ActionGemShop.lua:91` |

### Sinks (4)
| Sink | Cost | Where |
|---|---|---|
| Upgrades | BaseCost x GrowthRate^level (5K x 1.45^n and so on) | `Actions/ActionUpgrades.lua:49` |
| Equipment shop | fixed by rarity: 5K to 5M | `BuildCalculator.lua:41`, `Actions/ActionShop.lua` |
| Shop refresh | 50K x 1.42^B | `Actions/ActionShop.lua:39` |
| Crew mission fee | 2K-25K fixed | `Actions/ActionCrew.lua:91` |
| (Auto-upgrade perk spends on upgrades) | | `ServerMain.server.lua:574-610` |

### Income at a glance
- **New player, minute 1:** a fishing cast averages about 71K Beli (weights in `BuildCalculator.lua:82-90`). That's about 850K per minute. Odd Jobs pays 1K per 10 seconds (6K per minute). **Fishing is about 140x better than jobs from second one.**
- **Your save (B = 18):** fishing x262,144, auto-jobs x553. Fights, dungeons, crew missions and offline earnings don't scale with B, so they're worth almost nothing next to them.

---

## 3. Bounty

| Source | Formula | Where |
|---|---|---|
| Story fights | stage bounty x BountyMult | `Actions/ActionFight.lua:231` |
| Dungeon floors | base x (1 + 0.20 x floor) x milestone (**no BountyMult**) | `Actions/ActionDungeon.lua:469` |
| Passive while online | 2/sec x BountyMult, cap 50,000/day | `Actions/ActionTrain.lua:127-136` |

**Sinks: none.** Bounty only gates rebirth (1M x 2^rebirths) and Paradise Rebirth (50M), and rebirth resets it to 0.

---

## 4. Rerolls (Bloodline, Fruit, Style, Weapon)

### Sources
| Source | Amount | Where |
|---|---|---|
| New save | Bloodline 2, Fruit 1 | `DefaultState.lua:46` |
| Bloodline timer | +1 Bloodline every 30 min online (15 with gamepass) | `Actions/ActionTrain.lua:118-125` |
| Boss first clears | listed per boss (1-5 of chosen types) | `StoryArcs.lua`, parsed at `Actions/ActionFight.lua:240` |
| Fishing | Devil Fruit catch (+1 Fruit), Supply Crate (+1 Style/Weapon), Treasure Chest (+1 random) | `Actions/ActionFishing.lua:45-58` |
| Dungeon milestones | +1 | `Actions/ActionDungeon.lua:520` |
| Crew long missions | +1 of a set type | `Actions/ActionCrew.lua:163-166` |
| Daily tasks | 1-3 of every type per task, 5 tasks a day | `Progression.lua:186-205` |
| Daily streak | 1-7 of every type | `Progression.lua:161-169` |
| Playtime tiers | up to 3 of every type | `Progression.lua:175-180` |
| Return gift | 1-3 of every type | `ServerMain.server.lua:162-178` |
| Rebirth | **+5 of every type** (comment says +1), +1 more with Reroll Fortune | `Actions/ActionRebirth.lua:134-137` |
| Tutorial complete | +5 of every type | `Actions/ActionMisc.lua:85-88` |
| Promo codes | 2-50 of every type | `Monetization.lua:42-48` |
| Achievements, events, battle pass | various | see section 2 |
| Robux | 5 / 10 / 25 per pack | `MarketplaceHandler.lua:67-108` |
| Gems | 5 of a type for 50 gems | `Actions/ActionGemShop.lua:83` |

### Sink
Rolling: 1, 3, 5 or 10 at once. You keep **only the best** of the batch, and it **replaces your active item**. `Actions/ActionReroll.lua:186-190`

### Odds
Base rates: Common 53.9 / Uncommon 25 / Rare 14 / Epic 5 / Legendary 1.5 / Mythical 0.5 / Secret 0.1 (`Pools.lua:10`).
Luck meter: x1.5 at 40 rolls, x2 at 80, x2.5 at 130, x3 at 200. **It never resets** (`Actions/ActionReroll.lua`, "NEVER resets").
Hard pity per category: Legendary at 50, Mythical at 200, Secret at 500 rolls.

---

## 5. Gems
| Source | Amount | Where |
|---|---|---|
| Playtime | 1 per minute online | `ServerMain.server.lua:486-492` |
| Rebirth shop Gem Pack | 150 once | `Actions/ActionRebirthShop.lua:66` |

**Sink (gem shop):** every Robux gamepass (78-1,198 gems), rerolls (50 for 5), Battle Pass tier skip (50), Beli pack (100). `Actions/ActionGemShop.lua:7-22`

---

## 6. Rebirth credits
Earned: 10 x rebirth number, +5 with an upgrade (`Actions/ActionRebirth.lua:99-101`).
Spent: 12 one-time perks (50-400) and 9 stackable boosts (10-15 credits plus 10-15 more each time, max 20) in `Actions/ActionRebirthShop.lua`.

---

## 7. XP (Physical and Haki)
| Track | Rate | Level cost | Where |
|---|---|---|---|
| Physical | 1,000/sec x XPMult | 20,000 x level^1.75 | `BuildCalculator.lua:566-571`, `Actions/ActionTrain.lua:36` |
| Armament / Observation / Conqueror | 1,000/sec x HakiXPMult (only the one you're training) | 20,000 x L x (L+1) | `Actions/ActionTrain.lua:40-79` |
| Offline | 25% of Physical rate | | `ServerMain.server.lua:222-232` |

Haki unlocks at Physical 10, 20 and 25. XPMult comes from upgrades, rebirths (+0.25 each), the rebirth shop and crew.

---

## 8. Equipment (169 items, 4 slots)
| Source | Rule | Where |
|---|---|---|
| Story stage drops | per-stage chance, first clear only; plus a 2% "Enchanted" chance on every boss kill | `Actions/ActionFight.lua:252-287` |
| Dungeon floors | 3% + 0.05% per floor (max 10%), rarer deeper | `Actions/ActionDungeon.lua:478-495` |
| Equipment shop | random Store items, rarity capped by your arc | `BuildCalculator.lua:675+` |
| Crew missions | 15-85% chance, from **every** Story and Dungeon item in the game | `Actions/ActionCrew.lua:143-158` |
| Fishing Treasure Chest | 5%, one of 4 items | `Actions/ActionFishing.lua:59-71` |

---

## 9. Battle Pass XP
30 tiers, 12,000 XP each (`LiveContent.lua:104-105`). Sources: fight win 120, automatic job 75, manual job 15, each reroll 25, daily tasks 150-400 (`EventService.lua:33`).

---

## 10. How it all connects

```
             +-----------------------------------------------+
             |  BOSSES CLEARED (B)  multiplies most income   |
             +---------------+------------------+------------+
                             | 1.42^B           | 2^B
                             v                  v
  Jobs (auto) ---> BELI <--- Fishing ---> rerolls, gear
  Fights   ------>  |  <---- Dungeons ---> gear, rerolls
  Crew     ------>  |  <---- Offline, gifts, daily
                    v
              UPGRADES ----> DMG/HP pile ----> beat bosses ----> B goes up
                    ^                               |
  Rolls (rerolls) --+-- Bloodline/Fruit/Style/Weapon: pile % + SKILLS (moves)
  Training XP ------+-- flat damage/HP, Haki unlocks
  Bounty (fights, passive) ----> REBIRTH gate ----> credits, +% multipliers, reset
```

Everything feeds the damage pile, damage beats bosses, and bosses multiply income. But income compounds (x1.42 or x2 per boss) while damage only adds up (+% into one pile). That mismatch is the main thing that's broken.
