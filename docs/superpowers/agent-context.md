> Start here: `docs/superpowers/STATE.md` (one-page status and owner decisions) and `docs/superpowers/phase5-codemap.md` (where each economy system lives in code).

# Agent context: read this before any task on Pirate Incremental

Every implementer, planner and reviewer reads this file first. It is the whole game in one page, plus the cross-system checklist reviewers must apply. Truth for numbers is always the code and data files named here; this page tells you where to look and what interacts with what. If something here disagrees with the code, the code wins and you report the difference.

## The game in brief

A 2D, UI-only, One Piece-inspired idle/incremental Roblox game. Loop: fight the story (18 arcs, 93 stages, turn-based, skills come from rolled items) → get stronger through idle income (jobs, fishing, crew, dungeons), upgrades, training/Haki, gear and rolls (gacha) → rebirth for permanent power. Paradise = arcs 1-13, New World = arcs 14-18 (behind Paradise Rebirth). Saves are wiped at relaunch. The owner's Studio account holds a large late-game save: tests never read or write it.

Read for depth: `CLAUDE.md`, `docs/STATUS.md`, `docs/game-bible/02-flaws.md` (known problems), `07-decisions.md` (owner decisions), the economy spec `docs/superpowers/specs/2026-10-25-economy-design.md`.

## Systems and where they live

| System | What it does | Code / data |
|---|---|---|
| Story fights | 18 arcs, 93 stages (3-10 per arc); first clear vs repeat rewards; bosses unlock the next arc, a job and crew; special stages (Grove Archipelago boss `NoWinRounds`, phases, regen, execution timers) | `Data/StoryArcs.lua`, `Actions/ActionFight.lua`, `ServerStorage/CombatResolver.lua` |
| Combat | turn-based; skills (308) with damage %, cooldowns, statuses; crit 1.75x (cap 65%), dodge cap 55%, defense cap 75% via def/(def+100); speed only decides who opens and lowers dodge if the enemy is faster; boss rage escalation by round | `CombatResolver.lua`, `Shared/GameConstants.lua`, `Data/Skills.lua` |
| Jobs | best unlocked job pays every 10 s; one job per boss | `Data/Progression.lua` Jobs, `Actions/ActionJobs.lua`, `ActionTrain.TrainingSync` |
| Fishing | casts on a cooldown (3-5 s); catch table incl. rerolls (Devil Fruit, Supply Crate), chests, gear; streaks; auto-fish gamepass | `BuildCalculator.rollFishCatch/grantFishCatch`, `Actions/ActionFishing.lua` |
| Crew | 10 members, 3 mission tiers (1/3/8 h), fee, Beli range, equip chance, rerolls; crew bonuses feed power and income | `Data/Crew.lua`, `Actions/ActionCrew.lua` |
| Dungeons | endless floors per dungeon, milestones every 10/25/..., gear drops by rarity, auto-salvage | `Data/Progression.lua` Dungeons, `Actions/ActionDungeon.lua` |
| Training / Haki | Physical level (XP curve 20000·L^1.75), Haki (Armament/Observation/Conqueror unlock at Physical 10/20/25) | `Actions/ActionTrain.lua`, `BuildCalculator` |
| Upgrades | T1 Foundation, T2 Advancement (6 arcs), T3 Mastery (15 arcs); cost base·growth^level | `Data/Progression.lua` Upgrades, `Actions/ActionUpgrades.lua` |
| Gear | 4 slots (Hat/Armor/Boots/Accessory); gear shop (restock), dungeon/fishing/crew/boss drops | `Data/Pools.lua` Equipment, `Actions/ActionShop.lua` |
| Gacha (rolls) | 4 categories (Fruit, Style, Weapon, Bloodline); rarity Common…Secret; luck meter; hard pity Legendary 50 / Mythical 200 / Secret 500 today; multi-roll 1/3/5/10 keeps the best; 2 stash slots (+1 gamepass) per category; roll equips immediately | `Data/Pools.lua`, `Actions/ActionReroll.lua`, `BuildCalculator.rollWithLuck` |
| Power | today: additive DMG/HP pools; spec target: Build × Training × Legacy | `BuildCalculator.applyBuildBonuses` |
| **Rebirth** | see the next section; it interacts with almost everything | `Actions/ActionRebirth.lua`, `Data/Progression.lua` RebirthRules |
| **Rebirth Shop** | spends rebirth credits on permanent perks and stacking boosts (next section) | `Actions/ActionRebirthShop.lua`, `BuildCalculator` (rebirth shop block) |
| Paradise Rebirth | one-time, no reset: +15% DMG/HP, opens arcs 14-18 | `ActionRebirth.lua`, `Progression.ParadiseRebirthRules` |
| Daily / playtime / challenges | 7-day streak (rolls per category + Beli), playtime tiers, 5 daily challenges (rolls + BP XP) | `Actions/ActionDaily.lua`, `Data/Progression.lua` |
| Battle Pass | 30 tiers, XP from jobs, fights, dungeons, rolls, streak, challenges; free + premium tracks | `Data/LiveContent.lua`, `EventService.lua`, `Actions/ActionMisc.lua` |
| Gems | 1 per minute online; gem shop (rerolls, skips, today also game passes) | `ServerTick.lua` (gem tick), `Actions/ActionGemShop.lua` |
| Robux | products (rerolls, Beli pack, bundles, Skip Tier) and game passes (AutoFish, Extra Stash Slot, 2x Beli, Fast Bloodline Timer, +1 Crew Slot, VIP, VIP+, BP Premium) | `Data/Monetization.lua`, `MarketplaceHandler.lua` |
| Offline / return gift | 25% of best job, capped 4/8/12 h (free/VIP/VIP+); return gift after 2+ days away | `ServerTick.onLogin` |
| Events | timed multipliers (Beli x3, Haki XP x2, …); some defined but unused | `Data/LiveContent.lua`, `EventService.lua` |
| Achievements, leaderboard, Index (new), friend boost (new), Determination (new) | | see spec |

## Rebirth: what it keeps, resets and gives (read before modelling anything about rebirth)

- **Gate:** clear the arc gate for rebirth N (`RebirthRules.ArcGates`, escalating Fishman Fortress → … → Great Prison) + Beli and Bounty thresholds (today 200M·2^N Beli, 1M·2^N Bounty; checked, not deducted).
- **Keeps:** all rolled items (active, both stash slots, inventories), gear and equipped gear, skills and skill slots, crew (owned, equipped, slots, 4th-slot pass), dungeon deepest floors, rerolls, pity and hard-pity counters, gems, rebirth credits, game passes, Battle Pass (XP, tier, claims, premium), daily state, achievements, lifetime totals, settings, the Paradise flag, the Rebirth Shop itself.
- **Keeps partly:** Foundation (T1) upgrades: 25% of each level, floored (`floor(level × 0.25)`), by default; **100% with the KeepT1Upgrades perk** (ActionRebirth.lua ~87-96). The 25% rule exists only in the code; the spec says nothing about it.
- **Resets:** Beli, Bounty, story progress (back to East Blue), jobs, Physical and Haki levels, T2/T3 upgrades (including the Rebirth Credit Boost upgrade) and the rest of T1.
- **Also lost:** all held Beli. The gate's Beli is checked, not deducted, but the wipe clears it anyway.
  - The whole state is wiped (ActionRebirth.lua:112), and only Crew.Equipped, Crew.UnlockedSlots, the 4th-slot flag and Dungeon.DeepestFloor come back (:132-135). Active crew missions and their rewards are lost.
  - Also lost: the active dungeon run (`Dungeon.ActiveRun` with its AccumulatedBeli/Bounty/Drops/Rerolls), the Bloodline timer (`state.Timers`) and fishing state.
  - The gear shop state (`state.Shop`) is kept.
- **Gives:**
  - Rebirth count +1. Today that is +10% DMG/HP, +20% Beli, +15% Bounty and +25% XP per rebirth, halved after 10. The spec target is ×1.3 power per rebirth up to the prestige the New World needs, then credits only.
  - **Rebirth credits = 10 × (new rebirth number) + `_RebirthCreditBoost`**, which is +5 from the T2 upgrade "Rebirth Credit Boost" if it was bought in that run (ActionRebirth.lua ~99-102).
  - **+5 rerolls in every category** (ActionRebirth.lua ~137-140; the code comment there says +1, the code adds 5), plus 1 more with RerollFortune.
  - **First clears pay once per save (since d040de3).** `Story.Progress` resets on rebirth, but `Story.BestStageEver` survives it; ActionFight pays first-clear rewards only when `Combat.PaysFirst` (not cleared this run AND global stage index > BestStageEver). The client's `Repeat` flag is ignored. New World arcs (14-18) are refused server-side without `ParadiseRebirth`.
  - **Phase-5 design (owner, 2026-10-26): rebirth will KEEP training** and give points only from new records; see `docs/superpowers/STATE.md`. Today's code still wipes training until phase 5 changes it.
- **Credits under the new spec:** §6 says credits come from "each rebirth". §14 says "after that [prestige 5], credits only (10 × rebirth number)". Phase 2 reads both together: credits on every rebirth, and after prestige 5 credits are the only reward (no further power multiplier).
- **Rebirth Shop** (`ActionRebirthShop.lua`), paid in credits:
  - One-time perks: GemPack 50 (+150 gems), JobEfficiency1 50 (jobs 10% faster; NOT wired today), VeteranInstinct 75 (start fights Focused 1 turn), LuckyFisher 75 (+3 fish luck), BountyHunter 100 (+15% Bounty), FishAutoCast 100 (−1 s fish cooldown), JobEfficiency2 150 (25% faster; needs JE1; NOT wired), CrewMaster 200 (crew 25% faster; NOT wired), KeepT1Upgrades 250, RerollFortune 250 (+1 of each reroll per rebirth), HakiProdigy 300 (+25% Haki XP), AutoUpgrade 400 (auto-buys the cheapest upgrade every second).
  - Stacking boosts, max 20 each, cost base + level·step: EternalStrength 10+15n (+5% DMG), EternalVitality 15+15n (+5% HP), BeliMastery 15+10n (+5% Beli), XPMastery 15+10n (+5% XP), CriticalEye 20+15n (+1% crit), DodgeMastery 20+15n (+1% dodge), AntiDodgeMastery 20+15n (+2 anti-dodge), SpeedDemon 15+10n (+3 speed), DefenseWall 20+15n (+2% defense).
- **Shop effects in code** (BuildCalculator ~468-499):
  - The stacks add into dmgBonus, hpBonus and upgBeliMult, and into crit, dodge, anti-dodge, speed and defense.
  - BountyHunter, LuckyFisher, HakiProdigy and FishAutoCast are applied.
  - JobEfficiency1/2 and CrewMaster set `_JobSpeedMult` / `_CrewSpeedMult`, which nothing reads, so they are not wired.
  - The phase-2 model treats the stat stacks as separate multipliers (1 + 0.05n). It counts BeliMastery as all income, and counts JE/CrewMaster only behind a `wired` flag. Phase 5 decides the real rules.
- **Consequence for any model:** the value of a rebirth = legacy multiplier + shop purchases (credits spent in a sensible order) + kept T1 upgrades (25% or 100%) + 5-6 rerolls per category (build power) + faster replay because build, gear, skills, crew and pity are kept. A model that treats rebirth as "multiplier minus a full wipe" is wrong.

## Mechanics that change model results

- **Upgrade tiers.** The T1 power lines are Combat Manual (DMGMult +0.04/level) and Iron Will (HPMult +0.04/level). T1 also holds Evasion, Precision, Sprint, Defense Training, Pushup, Training Manual, Haki Focus, Dock Ledger, Lucky Hook, Fisherman's Eye, Quick Reel, Bounty Poster Printer and Skill Scroll I (`Progression.lua` Upgrades). T2 opens at 6 arcs cleared and T3 at 15, counted on the current run's `BossCleared` (ServerTick AutoUpgrade block, Progression comment).
- **Crew concurrency.** Each equipped member can run one mission (`Crew.Missions[crewName]`; the member must be equipped), and each mission costs a Beli fee (`missionDef.Cost`, ActionCrew.lua ~60-105). Slots are 1 + Crew Permit level (T3, max 3; capped at 4, BuildCalculator ~331), plus the Robux 4th slot.
- **Fishing cooldown.** It is 5 s, −1 per Quick Reel level (T1, max 2) and −1 for FishAutoCast, with a 3 s floor (`math.max(3, 5 − upgFishCooldown)`, BuildCalculator ~454/494).
- **AFK playtime.** Playtime accrues whenever the player is connected, AFK included, and gems tick 1 per 60 s of it (ServerTick ~288). Neither is capped today. Spec §2/§3 cap AFK gems, Bloodline rolls and BP XP. Whether AFK time counts toward playtime rolls is an open owner question; phase 2 defaults to active time only.
- **A roll always replaces the active item** in its category (`Build.Active[cat] = result.Name`, ActionReroll.lua ~148-150). Keeping the old item takes a manual STORE to a stash slot first. The owner's planned choose-the-slot flow is in spec §12, out of scope; the phase-2 model assumes the best item is kept.
- **AutoUpgrade** (Rebirth Shop, 400 credits) buys the cheapest affordable upgrade every second while the player is connected (ServerTick ~318-335). It is the only way an AFK player spends Beli; without it, an idler's AFK income sits unspent until they act.

## Cross-system checklist (every reviewer applies it; every planner and implementer checks their work against it)

When a change, plan or model touches a number, ask for each item: does it affect this, and is it accounted for?

1. **Rebirth:** kept vs reset vs given (above), credits and the Rebirth Shop, kept T1 upgrades, rerolls per rebirth, Paradise Rebirth, the arc gates.
2. **Gacha:** roll supply from every source (daily, challenges, playtime, BP, fishing, dungeon milestones, crew, rebirth, Bloodline timer, gems, Robux), luck, pity, multi-roll, stash slots, the per-category difference.
3. **Money:** game passes (2x Beli, AutoFish, VIP offline caps, Extra Stash, Crew Slot, Fast Bloodline), Robux products and bundles, gem shop, first-purchase bonus.
4. **Multipliers:** events, crew bonuses, gear stats (all of them), upgrades, Haki, Physical, rebirth boosts, Rebirth Shop stacks, Paradise, friend boost (new), Determination (new), caps (crit/dodge/defense).
5. **Time:** online vs AFK vs offline, the AFK cap (new), day resets (UTC), cooldowns, timers that must be time-step safe (`tools/tests/timestep.lua` lists the known failures).
6. **Player types:** active, regular, AFK idler, casual, spender, min-maxer: does the change shift one type unfairly?
7. **Edges:** fresh save, first session, special stages, max levels, empty pools, very large numbers (< 1e15), rounding.
8. **Live safety:** the owner's save untouched; no live behaviour change unless the task says so; server authority (never trust client amounts).

If an item applies and the work doesn't account for it, that is a finding (Important if it changes a conclusion or a number).
