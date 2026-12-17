# Economy Overhaul, Phase 2: Paper model (exact tasks)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Every task's implementer and reviewer reads `docs/superpowers/agent-context.md` first.** It covers the whole game, what a rebirth keeps, resets and gives (including the full Rebirth Shop), and the cross-system checklist reviewers apply.

**Goal:** `tools/sim/model.lua`, a closed-form (expected-value) model. It turns the spec's targets into per-stage target times and anchored threats, predicts every section-7 target for every player type from the knobs alone, and reports which target combinations cannot all hold. Checkpoint 1 then puts those trade-offs to the owner before anything is built on them.

**Architecture:** One pure Luau module, `model.lua`: a knob table plus pure functions. It uses no Roblox objects, no Lune APIs, no `Clock` and no `Rng`, because it computes exact expectations and never draws a random number. Lune runs it through `tools/sim/lune/run.luau` (phase 1 Task 8). A thin Lune-only runner writes stamped JSON and a generated summary under `tools/sim/out/`. The tests live in one plain-Luau file, `tools/tests/model_math.lua`, which also runs unchanged in Studio. A mutation runner proves that each formula family's test has teeth. `stubs.lua` and `replay.lua` are not used here; they serve the phase-4 simulator.

Rebirth has one shared implementation, `Model.applyRebirth`, so that the anchor trajectory, the predictions, the MVT and the replay ratio cannot drift apart.

**Tech Stack:** Luau, Lune 0.10.5, bash, git.

**Spec:** `docs/superpowers/specs/2026-10-25-economy-design.md` (v5); "§n" below is its section n. **Main plan:** `docs/superpowers/plans/2026-10-25-economy-overhaul.md`. This file replaces the main plan's "Phase 2 (deliverables)" block with exact tasks. That block's line "run in Edit via `loadstring`" is superseded by the owner's 2026-10-25 decision that big runs use Lune. The independent review of this plan's first draft is `.superpowers/sdd/2026-10-25-economy-overhaul/phase2-plan-review.md`; every must-fix and should-fix from it is applied below.

**Commands used below** (from the repo root, Git Bash):
- `lune` means `/c/Users/silje/Tools/lune/lune.exe`.
- The model tests run with `lune run tools/sim/lune/run.luau tools/tests/model_math.lua`. `model_math.lua` returns its whole output as one string, and `run.luau` prints it. `run.luau` exits 0 even when tests fail, so the verdict is the last line (`ALL PASSED` / `N FAILED`).
- All Lune-side checks together run with `bash tools/tests/run-lune.sh` (created in P2.1). It changes to the repo root first, because `rt.runFile` resolves paths against the working directory.
- In PowerShell, the model tests are `& 'C:\Users\silje\Tools\lune\lune.exe' run tools/sim/lune/run.luau tools/tests/model_math.lua`.

## Global Constraints

- The main plan's Global Constraints apply unchanged (`docs/superpowers/plans/2026-10-25-economy-overhaul.md`, "Global Constraints").
- Phase 2 adds these:
  - **No game code changes.** Nothing under `src/` is edited. Everything is under `tools/`; the last task also touches `.gitignore` and `docs/STATUS.md`.
  - **`model.lua` is pure.** Its inputs are a knob table and the StoryArcs data table, which the caller passes in. It reads no files, no time and no randomness. It uses no `game`, no `require` of game modules and no `@lune/*`.
  - **Citations.** Every knob cites its spec section, or a code file when the spec is silent and the code is the authority (what a rebirth keeps, the Rebirth Shop), in a source comment. Every choice the spec leaves open is marked `-- Ruling:` with the same one-line reason as in this plan.
  - **Owner-fixed knobs** (`K.ownerFixed`) cannot be changed by proposals or overrides. They are AFK pay = 1× the job (§2/§3), the offline rate and caps (§3/§7), and the wall bands (§2/§7). `setKnob` refuses them unless it is called with `{owner = true}`, which only the sensitivity analysis does. `model_run.luau` refuses them unless `--owner-override` is given, and P2.13 never gives it.
  - **Log space.** The model works in log space (ln of the per-axis power multiplier). It exponentiates only for display.
  - **Tests.**
    - They print PASS/FAIL lines ending in `ALL PASSED` or `N FAILED`, returned as one string (the `tools/tests/rng.lua` convention).
    - Lune is the authority in phase 2. `run-all.sh` stays the Studio runner and also picks up `model_math.lua`, because that file is plain Luau. If Studio's `execute_luau` time limit cuts it off, pin it in `known-failures.txt` with that reason.
    - Lune-only scripts use the `.luau` extension so that run-all's `*.lua` glob skips them.
  - **Commits** use explicit pathspecs, because other phase tasks may run in parallel.
  - **Stamps.** Every model output is stamped with the full knob table and the git commit. Checkpoint outputs are produced from a clean tree; files under `tools/sim/out` don't count as dirty.

## Review Focus

- **The special stage.** Arc 12 stage 3 (global stage 58, The Light Admiral, `NoWinRounds=10`) has no generated threat and no wall, and the clearability checks skip it. It still takes time (1 min), pays its boss reward (also on every replay) and is the arrival point of stage 59. Arc 13 stage 7 (global 65) has the same name and is a normal stage, so specials are keyed by (arc, Id), never by name.
- **Arcs of 3 and 10 stages.** Arcs 3, 4 and 12 have only 2 stages before the boss (arc 12's boss is the special stage); arc 13 has 10. The band edges fall at stages 13|14, 43|44 and 68|69. Neither the stage-to-arc mapping, the segment rule nor the replay lock may assume a fixed arc size.
- **Zero start and day 1.**
  - At u = 0, every training line is at level 0 and the roll count N = 0 (empty slots count as Common). First-roll floors apply only from N ≥ 1.
  - Day 1's first session earns only active-play income: no offline, crew or streak pay before the first gap.
  - Stage 1's margin uses τ(0) = 0.
  - None of this may produce log(0), a division by zero or a NaN; the JSON writer refuses NaN.
- **Pity on exactly the hard-pity roll, and multi-roll counting.**
  - The H-th roll is forced, so the wait is at most H. P(best ≥ Legendary after 50 rolls) = 1 exactly, and so is P(best ≥ any lower tier).
  - A 10-roll is 10 chain steps, so pity can land in the middle of a batch.
  - Fractional rolls per minute interpolate the best-rarity table; they are never rounded.
- **Rebirth edge cases.** All of these go through `Model.applyRebirth`:
  - credits paid on every rebirth, with the greedy shop buy;
  - kept T1 levels (floored);
  - +5 rolls per category;
  - re-paid first clears on the replay;
  - legacy capped at prestige 5, so rebirths 6-7 give credits only;
  - Paradise gives ×1.15 and resets nothing;
  - the New World stays locked until Paradise;
  - the replay lock keeps new-stage targets out of replay windows;
  - a rebirth scheduled inside the previous replay is moved and flagged;
  - the MVT's degenerate answers ("immediately", "never") are reported, not crashed on.

## Shared definitions (all tasks use these)

**Units.**
- **Power.** `m` is the per-axis multiplier: damage and HP are both multiplied by m, from Damage 25 and Max HP 250 (§14). The power scalar P = EDPS × EHP is proportional to m² (§4). The model stores ln m.
  - Ruling: margins M and growth rates r are both stated per axis, because ln(M)/r is unit-free only when M and r share a unit.
  - Single-stat items, such as a damage-only shop stack, add half their own ln to ln m, so they change ln P by exactly their ln.
- **Expected power** means E[ln m], the geometric mean, which the median §7 targets use.
  - The p90 wall rows instead use a p90-unlucky arrival: the p10 of the build, from the exact convolution of the four categories (P2.5). The build distribution is skewed, so E[ln m] is not its median there.
- **Income** is counted in income-minutes (minutes of current income). The rate I(a) = I0·g^(a−1) Beli/s steps at each boss (§3).
  - Ruling: there is no in-arc interpolation, because the job is the income and only bosses change the job; this also keeps g exactly cosmetic.
  - Shop income items (BeliMastery, JobEfficiency when wired) multiply the rate at which income-minutes are earned.
- **Clock and sessions.** u is the player type's online hours.
  - Each day has `gaps` sessions of sessionH online hours. Session j of day d starts at u = (d−1)·onlineH + (j−1)·sessionH. Each session plays its active minutes first, then its AFK minutes.
  - Offline pay and crew pay for the gap before a session are credited at the session's start. Day 1 gets none before its first gap.
  - The daily streak (day N of the 7-day cycle: N rolls per category and N × 10 min of income, §14) is credited at the first session of each day. Day 1's claim is credited at the end of its first session.
  - Rolls from active-scaled sources arrive evenly over active minutes; the AFK trickle arrives evenly over AFK minutes.
  - "Day N" means the end of day N.
  - Ruling: this replaces smoothing income over online time from u = 0, which overstated first-session income about 2.4× (review must-fix 7). Daily totals stay exact.
- **AFK minutes** earn income and the capped trickle (§2), but they never clear stages. Without the AutoUpgrade perk they never buy upgrades either: income earned while AFK is held as Beli and invested at the next active minute (ServerTick AutoUpgrade block; agent-context).

**Base knobs.** `Model.knobs()` returns a fresh deep copy of this table on every call:

```lua
{
  nominal  = {I0 = 5, g = 2.6},                                  -- §14 nominal scale; g is cosmetic (§3)
  player   = {damage = 25, hp = 250, critChance = 0.05, critMult = 1.75, critCap = 0.65, dodgeCap = 0.55, defCap = 0.75}, -- §14, §4
  ladder   = {Common = 1.00, Uncommon = 1.08, Rare = 1.17, Epic = 1.30, Legendary = 1.45, Mythical = 1.62, Secret = 1.85}, -- §4
  gear     = {slots = 4, top = 1.25},     -- §4 Common 1.00 .. Mythical 1.25; 4 slots = Pools.Equipment Hat/Armor/Boots/Accessory
  weights  = {Common = 44, Uncommon = 28, Rare = 17.5, Epic = 8, Legendary = 2.0, Mythical = 0.45, Secret = 0.05}, -- §14
  hardPity = {Legendary = 50, Mythical = 260, Secret = 3000},    -- §14
  luck     = {strength = 2, power = 2},                           -- §14: weight x (1 + 2 (dry/H)^2)
  firstRoll = {Fruit = "Rare", Style = "Uncommon", Weapon = "Uncommon", Bloodline = "Uncommon"}, -- §14
  firstSessionRolls = {count = 10, minutes = 10},                 -- §14 "about 10 rolls in the first 10 minutes"
  sources  = {afkPay = 1,                                          -- §3 AFK earns 1x the job (owner-fixed)
              storyFirstMin = 3, storyRepeatSec = 20, bossFirstMin = 15,                     -- §14
              dungeonFloorMin = 1, dungeonDepthBonus = 0.05, dungeonFloorPlayMin = 1,        -- §14; play time per floor: Ruling (one fight)
              crew = {{hours = 1, min = 12}, {hours = 3, min = 40}, {hours = 8, min = 72}},   -- §14
              fishCastSec = 4, fishCooldownSec = 5, fishCooldownFloorSec = 3,                -- §14; 5 s base, 3 s floor (BuildCalculator)
              jackpot10x = 1/300, jackpot50x = 1/3000,                                        -- §14
              offlineRate = 0.25, offlineCapH = {free = 4, vip = 8, vipPlus = 12},           -- §3, §14 (owner-fixed)
              streakMinPerDayN = 10, streakCycle = 7},                                        -- §14 day N gives N x 10 min
  prices   = {upgradeL1Min = 0.5, upgradeMaxMin = 180, upgradeMaxLevel = 40,                 -- §14; 40 levels: Ruling (today's MaxLevel)
              gearShopMin = {Common = 5, Uncommon = 10, Rare = 20, Epic = 40, Legendary = 90, Mythical = 180},
              restockMin = 10, rebirthMin = 360, robuxPackMin = 120},                         -- §14, §3 (Robux pack about 2 h)
  training = {linesPerAxis = 3, k = false, finalMult = 2000,      -- §14 split; k = false until solved (P2.7)
              lineTier = {1, 2, 3}, tierUnlockArc = {0, 6, 15}, tierUnlocks = false},          -- Progression.lua tiers; base: all open (Ruling)
  rebirth  = {mult = 1.30, prestige = 5, paradiseMult = 1.15,     -- §14, §2
              creditsPer = 10, creditBoost = 5, extraRebirths = 2,    -- ActionRebirth.lua: 10 x N + RebirthCreditBoost; §6 each rebirth
              rollsPer = 5, keepT1Frac = 0.25, t1LinesPerAxis = 1,    -- ActionRebirth.lua (+5 rerolls, 25% of T1 levels floored)
              replayFirstClear = true, keepTraining = false},         -- ActionFight.lua first-clear rule; keepTraining = scenario only
  rebirthShop = {...},                                             -- table below (ActionRebirthShop.lua)
  determination = {perLoss = 0.04, perQuarter = 0.08, cap = 0.50, lossesPerQuarter = 1, bossesOnly = true}, -- §14, §4
  timeline = {wallFill = 0.5, minStageMin = 1, firstBossMin = 8, newWorldLock = true, replayLock = true}, -- Rulings; 8 min = §7
  bands    = {{arcs = {1, 3}, wallMax = {min = 5}}, {arcs = {4, 9}, wallMax = {sessions = 1}},
              {arcs = {10, 13}, wallMax = {days = 1}}, {arcs = {14, 18}, wallMax = {days = 3}}},   -- §7 walls (owner-fixed)
  paradiseLastArc = 13,                                            -- §2 Paradise = arcs 1-13
  ownerFixed = {"sources.afkPay", "sources.offlineRate", "sources.offlineCapH", "bands"},
  types, supply, targets, checks, scenarios                       -- tables below
}
```

Rulings on the knobs:
- **Upgrade lines.** There are 3 lines per axis (damage, HP), identical in cost and effect. The level-n cost is c1·r^(n−1) minutes, with c1 = 0.5 and r = (180/0.5)^(1/39) ≈ 1.16291 (§14: level 1 costs 0.5 min, the max level about 3 h). Line 1 of each axis is the T1 line: Combat Manual and Iron Will in Progression.lua. Haki and Physical are folded into these lines.
  - Why: today's game has 3 damage/HP upgrade tiers, and §4 treats all of Training as one power law; phase 3 measures the split.
  - All lines are open from the start at base. The scenario `tier unlocks` opens T2 at 6 arcs cleared and T3 at 15, as the code does.
- **k.** k is solved so that the regular player's training multiplier at the final-arc target is ×2000 (§14 starting split). §14 gives the split but not k. `k = false` until then: a sentinel, because a nil key would make `setKnob("training.k")` fail.
- **Gear ladder.** Gear rarities interpolate geometrically: Uncommon 1.0456, Rare 1.0934, Epic 1.1433, Legendary 1.1954, Mythical 1.25. A Secret gear item counts as Mythical.
  - Why: §4 gives only the two ends, and Pools.Equipment has no Secret items.
- **Rebirth keeps what the code keeps.** The spec is silent on this, so ActionRebirth.lua is the authority. A rebirth:
  - resets story, job, Beli (all held Beli is lost), Bounty, Physical/Haki and every training level except the kept T1 levels: floor(keepT1Frac × level) on each T1 line, or the whole line with KeepT1Upgrades;
  - keeps build, gear, dry counters, credits and the shop;
  - pays credits = creditsPer × (new rebirth number) + creditBoost;
  - adds rollsPer rolls per category (+1 with RerollFortune);
  - re-pays first-clear rewards on the replay (`Story.Progress` resets; ActionFight first-clear rule).
- **creditBoost = 5.** Rebirth Credit Boost is a one-time T2 upgrade that is reset with T2. Every rebirth happens past arc 6 (T2 open), and its price is trivial there, so every rebirthing player re-buys it.
- **Credits are paid on every rebirth** (§6 "each rebirth"). Up to prestige 5, each rebirth is ×1.30. After that, rebirths 6-7 give credits only (§2/§14). They are predicted when the MVT says they are worth it (P2.9), but never scheduled in the anchor, because §7 names only prestige 5.
- **The rebirth cost (§14 "about 6 h of income")** is the next 360 income-minutes earned before a scheduled rebirth: saved instead of invested, then lost at the rebirth. It is priced in current income, which equals the gate-arc price because every type rebirths at its gate (P2.9).
- **keepTraining** (a fraction of invested minutes kept) is a scenario only. It is not the game's rule.
- **Events, the friend boost and crew power bonuses** are 0 in phase 2. Events are timed and optional; the friend boost belongs to the speed budget (§2, phase 6); crew power bonuses are measured with item power in phase 3.
- **Bounty gates** (for rebirth and the New World) are assumed met. Bounty comes only from fights, and its amounts depend on fight rewards that phase 5 sets from this model.
- **Determination** is a bonus against the boss on the power product (§2/§4), so it adds 0.5·ln(1 + det) to ln m, and only at bosses. Losses: one per completed quarter of the target beyond the target, so det = +12% per quarter, capped at +50%.
- **Timeline.** Bosses get wallFill = 0.5 of their band's maximum wall: §7's walls are "at most", so the median is half. Normal stages take at least 1 online minute (one fight). The scenario `wallFill 1` uses §2's wording ("about a session / up to a day / a few days").

**Rebirth Shop** (`K.rebirthShop`, copied from ActionRebirthShop.lua; effects per BuildCalculator's rebirth-shop block). Ruling for the rewrite: the stat stacks become separate multipliers (1 + 0.05n), where today they add into dmgBonus/hpBonus.

| item | cost | max | effect in model units | wired today |
|---|---|---|---|---|
| EternalStrength | 10 + 15n | 20 | damage × (1 + 0.05n) | yes |
| EternalVitality | 15 + 15n | 20 | HP × (1 + 0.05n) | yes |
| BeliMastery | 15 + 10n | 20 | all income × (1 + 0.05n) | yes |
| CriticalEye | 20 + 15n | 20 | crit +1%·n (cap 65%): EDPS × (1 + c(critMult−1)) | yes |
| DodgeMastery | 20 + 15n | 20 | dodge +1%·n (cap 55%): EHP × 1/(1−d) | yes |
| DefenseWall | 20 + 15n | 20 | defense +2n: EHP × (def+100)/100 (cap 75% reduction) | yes |
| XPMastery, AntiDodgeMastery, SpeedDemon | 15+10n, 20+15n, 15+10n | 20 | 0 (XP is folded into training; anti-dodge and speed are not in the power product, §4) | yes |
| GemPack | 50 | 1 | +150 gems = 15 rolls once (3.75 per category) | yes |
| JobEfficiency1 / JobEfficiency2 (needs JE1) | 50 / 150 | 1 | job-rate income (job, AFK, offline) × 1/0.9 / × 1/0.75 | **no** |
| CrewMaster | 200 | 1 | crew income × 1/0.75 | **no** |
| FishAutoCast | 100 | 1 | fish cooldown −1 s (floor 3 s) | yes |
| KeepT1Upgrades | 250 | 1 | keepT1Frac = 1 | yes |
| RerollFortune | 250 | 1 | +1 roll per category per rebirth | yes |
| AutoUpgrade | 400 | 1 | buys while AFK (idler) | yes |
| VeteranInstinct, LuckyFisher, BountyHunter, HakiProdigy | 75, 75, 100, 300 | 1 | 0 (not in the power product, or folded) | yes |

Unwired items have zero effect at base, because they do nothing today; the scenario `JobEfficiency wired` turns them on. Zero-value items are never bought.

**Player types** (`K.types`). Ruling: the schedules are chosen so that the income-hours match §5's paper estimates (active about 11, regular about 5.5, casual about 1.6). The idler is "online but idle" (§2).

| type | activeH/day | afkH/day | sessions (offline gaps)/day | derived onlineH, sessionH, gapH | income-h/day, §5 basis = active×1.8 + afk×1 + offline |
|---|---|---|---|---|---|
| active | 5 | 0 | 2 | 5, 2.5, 9.5 | 9 + 0 + 2 = **11.0** |
| regular | 2 | 0 | 2 | 2, 1, 11 | 3.6 + 0 + 2 = **5.6** |
| idler | 0.5 | 8 | 1 | 8.5, 8.5, 15.5 | 0.9 + 8 + 1 = **9.9** |
| casual | 1/3 | 0 | 1 | 1/3, 1/3, 23.67 | 0.6 + 0 + 1 = **1.6** |

Rulings on the schedules:
- **Active-play multiplier** = 1 + fishCastSec/fishCooldownSec = 1.8: a 4 s cast every 5 s (§14 and today's base cooldown), inside §3's 1.5-2× band. Fights and dungeons replace casts at the same rate.
  - At the 3 s floor (Quick Reel ×2 or FishAutoCast; BuildCalculator `math.max(3, 5 − upgFishCooldown)`) it would be 2.33. That code floor conflicts with §3's band and §7's no-side-source rule, and three rows report it.
- **Offline pay** per gap = min(gapH, cap) × 0.25 (§3), with equal gaps.
- **Extra income**, reported apart from the §5 basis:
  - Crew: one 8-h mission per gap of at least 8 h (1.2 h of income each), else a 3-h mission if the gap is at least 3 h. One crew slot; nothing while online. Today: one mission per equipped member, 1 slot plus Crew Permit and the Robux slot.
  - Streak: day N × 10 min, a 40 min/day average over the cycle.
- **Spender** = the regular schedule plus a package that P2.10b solves for (§14 leaves Robux prices to the owner). Ruling: the spender rebirths on the regular's rebirth days divided by the solved speed-up (2.5).

**Roll supply per category per day** (`K.supply`).
- Ruling: §14 gives only the regular player's numbers, so each source is scaled by the hours that produce it.
- Gems and playtime scale with active hours. AFK time contributes only the capped trickle (§2: AFK gems, Bloodline rolls and BP XP share one daily cap, so idlers never out-roll active players).
- Playtime accruing while AFK is not on §3's list of capped sources, so the owner may rule otherwise; active-only is the conservative default.

| source (rule) | active | regular | idler | casual |
|---|---|---|---|---|
| streak: day N gives N (§14), mean 4 | 4 | 4 | 4 | 4 |
| challenges: 11 × min(1, activeH/2) | 11 | 11 | 2.75 | 1.83 |
| playtime: 6 × min(1, activeH/3) | 6 | 4 | 1.0 | 0.67 |
| Battle Pass: 2 × min(1, activeH/2) | 2 | 2 | 0.5 | 0.33 |
| fishing + dungeons: 1 per active hour | 5 | 2 | 0.5 | 0.33 |
| AFK trickle: min(1, afkH/4) (§14 cap) | 0 | 0 | 1 | 0 |
| gems: 2.5 × min(1, activeH/2) | 2.5 | 2.5 | 0.625 | 0.42 |
| **total** | **30.5** | **25.5** | **10.375** | **7.58** |

Two more rulings on roll supply:
- All four categories use the same supply and the same rate table at base. §5 allows per-pool tables later, once the simulator measures supply per category; the Bloodline timer's per-category difference is folded into the trickle.
- Day 1 also gets the §14 first-session rolls: 10 rolls, 2.5 per category, evenly over the first 10 online minutes, for all types.

**Milestone targets** (`K.targets`, §7, in days):

| milestone | active | regular | idler | casual |
|---|---|---|---|---|
| arc 3 cleared (upper bound) | ≤ 1 online h | ≤ 1 session | ≤ day 1 | ≤ day 2 |
| first rebirth worth it | 1-2 | 3-5, arc 6-8 | 5 | 8-14 (week 2) |
| arc 13 cleared | 4 | 12-16 | 20 | 36-56 (weeks 6-8) |
| prestige 5 + Paradise | 5 | 18-20 | 28 | no target |
| final arc cleared | about 7 | 21-28 | about 35 | about 90 |

Rulings on the milestone targets:
- Anchor points are the midpoints of ranges.
- A single "day N" or "about N" passes within ±15%, because the owner accepted these as rough first values.
- "First hour", "first session", "day 1" and "day 2" for arc 3 are upper bounds.
- A month counts as 30 days, and week w covers days 7w−6..7w.

**Other numeric checks** (`K.checks`). P2.10a's rows test against these; each cites its section:

```lua
checks = {
  legendaryPerDay = {2, 5}, mythicalEveryDays = {5, 9}, secretPityMinDays = 90,   -- §7; "several months" >= 3 months: Ruling
  secretPer90DaysMax = 5, mythicalPityRatio = 1.5,                                 -- §2 "a few times in a lifetime": Ruling; §5
  spenderMythicalDays = {1, 2}, spenderSpeed = {2, 3}, spenderWallRatio = {0.35, 0.65}, -- §7; "about half": Ruling
  activeIdle = {1.5, 2}, beliHeldDays = 1, casualSessionMin = 20,                  -- §3, §7
  replayRatioMax = 0.25, replayCrossArc = {6, 8},                                  -- §7
  rhythmMedianMin = 3, rhythmP90Min = 10, rhythmArcs1to3Min = 1,                   -- §7
  gracefulMax = 2.5, maxValue = 1e15, minReward = 10,                              -- §7
  errorKnobStep = 0.10, errorMaxShift = 0.20, efficiencyMax = 3, buildSpread = {2, 3}, -- §7
  wallsDetMax = 2, trainOnlyMax = 2, jackpotEveryMin = 15,                         -- §7
  oneRunMaxFactor = 2,                                                             -- §2 Paradise in one run: Ruling (the 2x wall rule)
  finalBossHP = {40e6, 60e6}, bossTurns = {10, 20},                                -- §14
  climbSplit = {training = 2000, build = 6, legacy = 4.3, gear = 2, tolerance = 0.25}, -- §14
  aboutTolerance = 0.15,                                                           -- Ruling
}
```

**Scenarios** (`K.scenarios`). P2.11 re-solves k, re-anchors and re-predicts for each one:
1. `KeepT1Upgrades owned`: `rebirth.keepT1Frac = 1`.
2. `JobEfficiency wired`: the JE1, JE2 and CrewMaster `wired` flags set to true.
3. `no first-clear on replay`: `rebirth.replayFirstClear = false`.
4. `wallFill 1`: `timeline.wallFill = 1`.
5. `tier unlocks`: `training.tierUnlocks = true` (T2 at arc 6, T3 at arc 15).
6. `rebirth keeps training`: `rebirth.keepTraining = 1`. Not the game's rule.

---

### Task P2.1: Lune test harness, knobs, stage list

**Files:**
- Create: `tools/sim/model.lua`
- Create: `tools/tests/model_math.lua`
- Create: `tools/tests/run-lune.sh`

**Interfaces:**
- Produces:
  - `Model.knobs(): K`: the table above, including `rebirthShop`, `checks` and `scenarios`.
  - `Model.setKnob(K, path: string, value, opts?)`: dot path such as `"rebirth.keepT1Frac"` or `"rebirthShop.JobEfficiency1.wired"`. It errors with the path's name if a segment is unknown. It errors with "owner-fixed" if the path is in `K.ownerFixed` or under one of its entries, unless `opts.owner` is true.
  - `Model.stages(storyArcs, K): {Stage}`, where `Stage = {index, arc, id, name, isBoss, special: "survival"?, band: 1..4, newWorld: boolean}`, in story order.
    - Ruling: a stage is special when it has `NoWinRounds`. §4 lists survival/cutscene stages; bosses with special mechanics (Phases, GasField, BirdCage, ...) keep an anchored threat and are measured in phase 3.
  - `bash tools/tests/run-lune.sh`:
    - It first changes to the repo root (`cd "$(dirname "$0")/../.."`), honours `LUNE=<path>` and defaults to `/c/Users/silje/Tools/lune/lune.exe`.
    - It prints `PASS name` or `FAIL name: <last line>` per entry and exits 1 on any FAIL. Every entry passes when its last line is `ALL PASSED`.
    - The entries, each added by the task that creates it:
      - `model_math`: `lune run tools/sim/lune/run.luau tools/tests/model_math.lua` (P2.1);
      - `mutate`: `lune run tools/sim/lune/mutate.luau` (P2.2);
      - `model_out`: `lune run tools/tests/model_out.luau` (P2.12).
    - The last two run directly, like `parity.luau`, because they create their own `Rbx.runtime()`. The phase-1 `parity.luau` stays separate, because it guards the shims, which phase 2 does not change.
- Consumes: `tools/sim/lune/run.luau` and `rbx.luau` (relative `require`, `game:GetService("ReplicatedStorage").Data.StoryArcs`), and `src/ReplicatedStorage/Data/StoryArcs.lua` (read only).

- [ ] **Step 1: Write the failing test** `tools/tests/model_math.lua`.
  - Header: what the file is, the Lune and Studio run lines, and the optional mutant argument.
  - Model loading: `local modelPath = ...; local Model = if type(modelPath) == "string" then require(modelPath) else require("../sim/model")`. The literal require keeps `bundle-lua.js` able to inline it for Studio. StoryArcs comes from `require(game:GetService("ReplicatedStorage"):WaitForChild("Data"):WaitForChild("StoryArcs"))`.
  - Helper `test(name, fn)`: runs fn in `pcall`. fn returns `true`, or `false, detail`; an error is a FAIL that carries its message. Each test appends `PASS name` or `FAIL name: detail` to `out`. Helper `near(a, b, rel)`.
  - The file returns `table.concat(out, "\n") .. "\n" .. (fails == 0 and "ALL PASSED" or fails .. " FAILED")` as one string.
  - Tests:
    - `knobs_fresh_copy`: mutating one knobs() result leaves the next call unchanged.
    - `knobs_weights_sum_100`: the weights sum to exactly 100 (§14).
    - `knobs_ladder_section4`: the ladder equals §4's values, and gear.top = 1.25.
    - `knobs_shop_copied`: rebirthShop has the 21 items with the costs, steps and maxima in the table above; JE1, JE2 and CrewMaster have `wired = false`.
    - `setknob_unknown_errors`: `pcall(Model.setKnob, K, "rebirth.nope", 1)` is false, and the message contains `rebirth.nope`.
    - `setknob_owner_fixed_refused`: setting `sources.afkPay`, `sources.offlineCapH.free` or `bands` errors with "owner-fixed"; with `{owner = true}` it succeeds.
    - `setknob_k_sentinel`: `setKnob(K, "training.k", 0.07)` succeeds on a fresh K (`k = false`).
    - `stages_count`: 93 stages; per-arc counts {6,4,3,3,6,4,4,7,6,6,6,3,10,5,5,5,5,5}.
    - `stages_boss_last`: every arc has exactly one boss, its last stage (18 bosses).
    - `stages_special_listed`: the specials are exactly {58} (arc 12 Id 3); stage 65 (arc 13 Id 7, also "The Light Admiral") is not special.
    - `stages_bands`: band 1 = stages 1-13, band 2 = 14-43, band 3 = 44-68, band 4 = 69-93; newWorld exactly for 69-93.
- [ ] **Step 2:** Run `lune run tools/sim/lune/run.luau tools/tests/model_math.lua`. Expected: FAIL (error: `../sim/model` not found).
- [ ] **Step 3:** Implement `Model.knobs`, `Model.setKnob` and `Model.stages` in `tools/sim/model.lua`. Write the knob table with a §- or file-citation comment per line and the `-- Ruling:` lines listed above. Write `run-lune.sh` (header comment in the style of `run-all.sh`: usage, line format, exit code).
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: `PASS model_math`. Optional: `bash tools/run.sh execute_luau tests/model_math.lua Edit` (Studio) prints the same lines.
- [ ] **Step 5:** Commit `git add tools/sim/model.lua tools/tests/model_math.lua tools/tests/run-lune.sh && git commit -m "Paper model: knobs, stage list, Lune test harness"`.

### Task P2.2: Value curve: income, prices, rewards (plus the mutation runner)

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/tests/run-lune.sh` (add `mutate`), `.gitignore` (add `tools/sim/out/mutants/`)
- Create: `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - Income and prices:
    - `Model.income(K, arc): number`: Beli/s = I0·g^(arc−1).
    - `Model.roundPrice(n): number`: 2 significant digits, half up (§7).
    - `Model.priceBeli(K, minutes, arc): number` = roundPrice(minutes × 60 × income).
  - Upgrade costs:
    - `Model.upgradeShape(K): {c1, r, Lmax}`.
    - `Model.upgradeCost(K, level): minutes` = c1·r^(level−1).
    - `Model.costSum(c1, r, n): minutes`: the closed form c1(r^n − 1)/(r − 1), or c1·n when r = 1.
    - `Model.levelsFor(c1, r, minutes): number`: continuous inverse, ln(1 + minutes(r − 1)/c1)/ln r, or minutes/c1 when r = 1.
  - `Model.rewardMinutes(K, kind, arc): minutes`. kind is one of storyFirst, storyRepeat, bossFirst, dungeonFloor(floor), crew(hours), fishCast, streakDay(N). This is the only function that turns a reward into income-minutes; the trajectory and the predictions call it.
  - Tables:
    - `Model.priceTable(K): {[arc] = {upgrade = {[level] = {min, beli}}, gearShop = {[rarity] = {min, beli}}, restock, rebirth, robuxPack}}`.
    - `Model.rewardTable(K): {[arc] = {[kind] = {min, beli}}}`.
  - `lune run tools/sim/lune/mutate.luau`:
    1. Run model_math on the real model; it must return `ALL PASSED`, or the runner stops.
    2. For each entry `{name, find, replace, kills}` in its list, require `find` to occur exactly once in `tools/sim/model.lua`. Otherwise print `FAIL mutant_<name>: pattern matched N times`, which keeps the list honest as the code changes.
    3. Write the mutant to `tools/sim/out/mutants/<name>.lua`.
    4. Take the string returned by `rt.runFile("tools/tests/model_math.lua", "../sim/out/mutants/<name>")` in a fresh `Rbx.runtime()`.
    5. Print `PASS mutant_<name>` when that string has a line starting `FAIL <kills>` or the run errored, else `FAIL mutant_<name>: survived`. End with `ALL PASSED` / `N FAILED`.

- [ ] **Step 1: Write the failing tests** (append to `model_math.lua`):
  - `income_section14`: income(1) = 5. For arcs 5, 10, 13 and 18 the value equals 5·2.6^(a−1) (rel 1e-12) and is within 2% of §14's "230", "27K", "480K" and "57M" (exact: 228.49, 27,148, 477,145, 5.669e7).
  - `upgrade_shape`: r = 360^(1/39) ≈ 1.162910; upgradeCost(1) = 0.5; upgradeCost(40) = 180 (rel 1e-9).
  - `cost_sum_closed_form_equals_loop`: for (c1, r, n) ∈ {(0.5, 1.162910, 40), (2, 1.05, 7), (1, 1, 3), (0.5, 1.162910, 0)}, costSum equals the loop Σ_{i=1..n} c1·r^(i−1) (rel 1e-12). Base value: costSum(0.5, r, 40) ≈ 1281.8 min (21.4 h per line).
  - `levels_for_inverts_cost_sum`: levelsFor(c1, r, costSum(c1, r, n)) = n (abs 1e-9) for n = 0..40.
  - `round_price_2sig`: 12345 → 12000; 987 → 990; 99,500 → 100,000; 1.04e14 → 1.0e14; 10 → 10.
  - `price_and_reward_minutes_are_g_free`: for g ∈ {1.8, 2.2, 2.6}, priceBeli before rounding divided by (60·income(K, a)) equals the minutes, and rewardMinutes(K, kind, a) is the same for every g and every arc.
  - `price_table_range`: every Beli price in priceTable over arcs 1-18 is below 1e15, and every Beli reward in rewardTable is at least 10 (§7 number range). The base maximum is the rebirth at arc 18, ≈ 1.22e12; the base minimum is one cast, 4 s × 5 = 20.
- [ ] **Step 2:** Run model_math. Expected: the new tests FAIL (nil functions), `7 FAILED`.
- [ ] **Step 3:** Implement the functions above in `model.lua`. Then implement `mutate.luau` with its first entry, `cost_sum_minus_one`: drop the `- 1` in the closed form's `r^n - 1`; kills = `cost_sum_closed_form_equals_loop`. Add `mutate` to `run-lune.sh` and `tools/sim/out/mutants/` to `.gitignore`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: `PASS model_math`, `PASS mutate` (`PASS mutant_cost_sum_minus_one`).
- [ ] **Step 5:** Commit `git add tools/sim/model.lua tools/tests/model_math.lua tools/tests/run-lune.sh tools/sim/lune/mutate.luau .gitignore && git commit -m "Paper model: value curve, price and reward tables, mutation runner"`.

### Task P2.3: Gacha: exact wait chains and the best-rarity distribution

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.luck(K, d, H): number` = 1 + strength·(d/H)^power. The chain calls it; the test calls it directly.
  - `Model.tierChain(K, p, H, q, luckOn): {S = {[0..H] = P(wait > n)}, pmf = {[1..H]}, mean}`.
  - `Model.gacha(K): {Legendary = chain, Mythical = chain, Secret = chain, bracket = {Mythical = {lo, hi}, Legendary = {lo, hi}}, lowerShare = {[tier] = s′}}`. Each chain is the "this tier or better" wait.
  - `Model.waitStats(chain, rollsPerDay): {mean, p10, p50, p90, meanDays, p10Days, p50Days, p90Days, pOver = {[X] = P(wait > X days)}}` for X ∈ {1, 2, 5, 7, 10, 14, 30, 60, 90, 120}.
  - `Model.exactTierWait(gacha, tier): rolls` = 1/(1/mean_T+ − 1/mean_{next tier}+), the mean interval between pulls of exactly that tier.
  - `Model.bestAtLeast(K, gacha, category, N): {[tier] = P(best ≥ tier after N rolls)}`.
- Rulings on the gacha:
  - **Renormalisation.** Top tiers get exactly w·λ/100; the four lower tiers are scaled down together to fill the rest. Their conditional shares (w/97.5) therefore never change.
    - Why: each tier's chance then depends only on its own counter, so "×3 luck" is literally true and the exact chain is one-dimensional. §5 says only "renormalised so the lower tiers shrink".
  - **Counters.** Each tier has its own dry counter and its own hard pity; the §5 phrase "resets when Legendary+ lands" is read as describing the Legendary counter.
    - Why: §14's luck formula uses each tier's hardPity, and with one shared counter Mythical luck could never exceed ×1.07.
  - **Pity roll.** The roll is drawn normally and upgraded to the pity tier if it came out lower, so the H-th roll is guaranteed and higher tiers keep their natural chance on it.
  - **The fold.**
    - The Secret chain is exact. The Mythical and Legendary chains are exact in their own dry streak, with the higher tiers folded in at their exact long-run rate q.
    - The re-runs with the higher tier's luck at ×1 and ×3 are reported as a *bracket*, not a bound, because they leave out pity spikes.
    - The independent review's joint Monte Carlo (2M rolls, exact reset and pity rules) gave L+ 24.93 and M+ 127.4 against the folded 24.89 and 127.8. The fold error is therefore under 0.5%, and the report says so.
    - The phase-4 simulator measures the joint process.
  - **What targets count.** "X a day" and "every N days" targets count exact-tier pulls; pity targets count this-tier-or-better.
    - Why: the inventory shows exact tiers; the pity bar counts this-tier-or-better.
  - **Best is kept.** The best item a category has ever rolled is assumed kept. Today a roll replaces the active item, and keeping the old one needs a manual STORE (ActionReroll); the owner's planned choose-the-slot flow (§12) makes keeping the best the norm.
- Algorithm (the recurrence). For tier T: p = w_T/100, H = hardPity_T, λ(d) = `Model.luck(K, d, H)`, q = 0 for Secret, q = 1/mean(Secret) for Mythical, q = 1/mean(Mythical) for Legendary:

  ```
  h(d) = 1                          if d = H − 1          (the H-th roll is forced)
  h(d) = min(1, p·λ(d) + q)         otherwise             (λ ≡ 1 when luck is off)
  S(0) = 1;  S(n) = S(n−1)·(1 − h(n−1)),  n = 1..H        (S(n) = P(wait > n); S(H) = 0)
  pmf(n) = S(n−1)·h(n−1);  mean = Σ_{n=0}^{H−1} S(n)
  quantile(x) = min{n : 1 − S(n) ≥ x};  P(wait > X days) = S(⌊X·R⌋), or 0 when ⌊X·R⌋ ≥ H
  ```

  `bestAtLeast` (corrected):
  - For T ≥ Legendary: 1 − S_T(N), where S_T(N) = 0 for N ≥ H_T.
  - For T ≤ Epic: **1 − S_L(N)·(1 − s′_T)^N**, with s′_T = Σ_{T..Epic} w / Σ_{Common..Epic} w (Rare: 25.5/97.5 = 0.26154; Epic: 8/97.5 = 0.08205). This is exact under the renormalisation, because given no Legendary+, each roll's lower tier has its fixed conditional share.
  - For tiers up to the category's first-roll floor: 1 when N ≥ 1.
  - For N = 0: Common only. Fractional N interpolates linearly between ⌊N⌋ and ⌈N⌉.

- [ ] **Step 1: Write the failing tests:**
  - `chain_no_luck_no_pity_mean`: tierChain(K, 0.02, 10^6, 0, false).mean = 50 (abs 1e-6), which is 1/p.
  - `chain_pity_only_mean`: tierChain(K, 0.02, 50, 0, false).mean = (1 − 0.98^50)/0.02 = 31.7915 (rel 1e-9).
  - `chain_pmf_sums_to_one`: for each base tier, Σ pmf = 1 (abs 1e-12) and S is non-increasing.
  - `chain_pity_at_exactly_H`: at base, Legendary has S(50) = 0, pmf(50) = S(49) > 0 and #pmf = 50; the same holds for Mythical (260) and Secret (3000).
  - `chain_luck_at_pity`: Model.luck(K, 49, 50) = 1 + 2·(49/50)² = 2.9208, and Model.luck(K, 0, 50) = 1.
  - `chain_base_values`: regression against the prototype, which the independent review reproduced:

    | tier | mean (rolls) | p10 | p50 | p90 |
    |---|---|---|---|---|
    | Secret | 1368.4 | 210 | 1244 | 2864 |
    | Mythical+ | 127.8 | 21 | 119 | 260 |
    | Legendary+ | 24.89 | 4 | 23 | 50 |

    Means are checked to rel 0.5%, quantiles exactly. A mismatch means the recurrence differs from this plan's: stop and report; do not re-pin.
  - `chain_bracket`: the Mythical+ mean lies inside bracket.Mythical (119.3..130.6).
  - `wait_days`: waitStats(Mythical, 25.5).meanDays = mean/25.5 (5.01 days), and pOver[10] = S(255) = 0.1256 (abs 1e-4).
  - `exact_tier_wait`: exactTierWait(gacha, "Mythical") = 141.0 rolls (rel 0.5%), which is 5.53 days at 25.5.
  - `best_monotone`: bestAtLeast is non-decreasing in N (N = 0..400, step 0.5) and non-increasing in tier at every N.
  - `best_lower_tiers_exact`:
    - bestAtLeast(N = 50) is exactly 1 for every tier up to Legendary (pity).
    - At N = 10, P(≥ Rare) = 1 − S_L(10)·(1 − 0.26154)^10.
    - Fruit has P(≥ Rare | N = 1) = 1. Style has P(≥ Uncommon | N = 1) = 1 and P(≥ Rare | N = 1) < 1.
- [ ] **Step 2:** Run model_math. Expected: the new tests FAIL, `11 FAILED`.
- [ ] **Step 3:** Implement the functions exactly as the recurrence above. Add the mutant `luck_linear`: inside `Model.luck`, `^ power` becomes `^ 1`; kills = `chain_luck_at_pity`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS, mutant killed.
- [ ] **Step 5:** Commit `"Paper model: exact gacha wait chains, best-rarity distribution"` (explicit pathspecs as in P2.2).

### Task P2.4: Player types: sessions, income-hours, roll supply

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.offlinePay(K, gapH, capKey?): incomeHours` = min(gapH, cap) × offlineRate.
  - `Model.schedule(K, typeName, shop?): Sched`, with fields:
    - hours and layout: `activeH, afkH, onlineH, gaps, sessionH, gapH`;
    - `activeMult` = 1 + fishCastSec/cooldown, where the cooldown is 5 s at base, minus 1 with FishAutoCast, floored at 3 s;
    - income: `incomeHours` (§5 basis: active×activeMult + afk×afkPay + Σ offline), `crewHours`, `streakHoursAvg` (40/60), `totalIncomeHours`;
    - `rolls = {streak, challenges, playtime, battlePass, activeDrops, afkTrickle, gems, total}` per category per day, averaged;
    - `sessionStarts(day) = {u}` and `isActive(u): boolean`.
  - `Model.dayEvents(K, sched, day): {{u, incomeMin, rolls = {[category]}, kind}}`: the lump payments of a day. These are offline and crew pay at each session start after a gap, and the streak at the first session. Day 1 has none before its first gap, and its streak comes at the end of the first session.
  - `Model.TYPES = {"active", "regular", "idler", "casual"}`.

- [ ] **Step 1: Write the failing tests:**
  - `active_play_multiplier`: activeMult = 1.8, inside [1.5, 2] (§3). With FishAutoCast it is 2.0; with a cooldown of 1 s the floor gives 2.33.
  - `income_hours_match_section5`: incomeHours is 11.0 for active, 5.6 for regular and 1.6 for casual (abs 1e-9), each within ±10% of §5's 11, 5.5 and 1.6; idler = 9.9.
  - `offline_exactly_quarter_capped`: offlinePay(K, 2) = 0.5; offlinePay(K, 10) = 1.0; offlinePay(K, 10, "vip") = 2.0; offlinePay(K, 20, "vipPlus") = 3.0 (§3).
  - `extra_income_listed`: crewHours is 2.4 for active and regular, 1.2 for idler and casual; streakHoursAvg = 0.6667.
  - `supply_table`: rolls.total is 30.5, 25.5, 10.375 and 7.583 (abs 1e-3). The regular's items match §14 (streak 4, challenges 11, playtime 4 ≤ 6, BP 2, fishing+dungeons 2, gems 2.5), and the total is within ±10% of "about 25".
  - `afk_never_outrolls_active`: for every h ∈ {1, 2, 4, 8, 12}, a schedule with h AFK hours (activeH 0) gets no more rolls than one with h active hours (§2/§7).
  - `session_layout`: the regular's day 2 sessions start at u = 2 and u = 3. For the idler, isActive(8.5 + 0.4) is true and isActive(8.5 + 0.6) is false.
  - `day_events`:
    - The regular's day 1 has no event before u = 1 except the streak at u = 1⁻ (10 min, 1 roll per category).
    - At u = 1 there are offline 60 min and crew 72 min.
    - Day 2: offline + crew at u = 2 and u = 3, and the streak of 20 min and 2 rolls at u = 2.
    - Day 8 pays the day-1 streak again (cycle 7).
- [ ] **Step 2:** Run model_math. Expected: `8 FAILED` for the new tests.
- [ ] **Step 3:** Implement the functions. Add the mutant `offline_half`: offlineRate 0.25 becomes 0.5 inside `offlinePay`'s formula, not in the knob table; kills = `offline_exactly_quarter_capped`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: player sessions, income-hours, roll supply"`.

### Task P2.5: Power components: training, build, gear, legacy, Rebirth Shop

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - **Training:**
    - `Model.lineLog(K, level): number` = level·ln(1 + k): one line's ln multiplier on its axis (§4 compounding).
    - `Model.trainingLog(K, T): number`: the closed form for an even split from zero, ln m_T = n·lineLog(ℓ(T/(2n))), with ℓ(x) = min(Lmax, levelsFor(c1, r, x)). It errors with "training.k not solved" when k is false.
    - `Model.trainingExponent(K): number`: α = n·ln(1 + k)/ln r, per axis (§4).
  - **Training state:**
    - `Model.newTraining(K): tr` holds per-line continuous levels.
    - `Model.spend(K, tr, minutes, openTiers)` water-fills: it raises the lowest-level open lines together. This is §4's best-value rule, since every line has the same k and cost curve, and it is capped at Lmax.
    - `Model.trainingLogOf(K, tr)` = 0.5·Σ_lines lineLog(ℓ_line).
    - `Model.keptT1(K, tr): tr′` sets each T1 line to floor(keepT1Frac·ℓ) (keepT1Frac = 1 keeps the line whole) and every other line to 0. `tr′.minutes` is the kept cost, for reporting.
  - **Build:**
    - `Model.ladderLog(K, tier)`, `Model.gearLadderLog(K, tier)`.
    - `Model.buildLog(K, gacha, N: {[category] = rolls}): number` = Σ_c E[ln ladder(best_c)], with E[ln ladder(best)] = Σ_{T = Uncommon..Secret} (ln ℓ_T − ln ℓ_{T−1})·bestAtLeast(T).
    - `Model.buildLogQuantile(K, gacha, N, q): number`: an exact quantile of Σ_c ln ladder(best_c), by enumerating the four categories' best-tier distributions (7^4 = 2401 combinations). Its p10 is the p90-unlucky arrival build.
    - `Model.gearLog(K, gacha, Ngear): number`: 4 slots, each following the best-rarity curve at Ngear = the mean of the four categories' N (the average category), using the gear ladder and no first-roll floor. Ruling: §5 says gear uses "the same ladder and timing" as rolls, and gear-shop spending is not deducted in phase 2.
  - **Legacy:** `Model.legacyLog(K, rebirths, paradise): number` = min(rebirths, prestige)·ln 1.30 + (paradise and ln 1.15 or 0).
  - **Rebirth Shop:**
    - `Model.shopEffects(K, owned): {dmgLog, hpLog, incomeMult, jobMult, crewMult, fishCooldown, rollsPerRebirth, keepT1Frac, autoUpgrade, gemRolls}`. It counts only wired items.
    - `Model.shopBuy(K, credits, owned, ctx): owned′, creditsLeft`, with ctx = `{alpha, shares = {job, fish, crew}, rollValue, remainingRebirths, keptT1Gain}`. It is greedy: buy the affordable item with the largest Δ(per-axis ln m) per credit, repeatedly, and never one worth ≤ 0. Ties break by name.
      - Income items are worth α·ln(new income/old income), using the shares of income they touch (job, fish, crew).
      - Single-stat items are worth 0.5·Δln(stat).
      - GemPack is worth rollValue·3.75; RerollFortune rollValue·remainingRebirths; KeepT1Upgrades keptT1Gain (the extra kept log-power at the next rebirth).
      - Ruling: no saving up for expensive perks. This is §4's best-value rule; the `KeepT1Upgrades owned` scenario shows the saving alternative.

- [ ] **Step 1: Write the failing tests** (set `K.training.k = 0.08` for these):
  - `training_compounds_not_adds`: lineLog(K, 11) − lineLog(K, 10) = ln 1.08 exactly (§4), and trainingLog uses lineLog.
  - `training_local_slope_exact`: d ln m_T/d ln T = α·y/(1 + y) with y = (T/2n)(r − 1)/c1, to 1e-6 by central difference at T ∈ {10, 153, 902, 3000} min, all below the max-out cost.
  - `training_slope_near_alpha`: for y ≥ 49 (T ≥ 902.3 min) and below max-out, the slope is within 2% of α = 3·ln 1.08/ln 1.16291.
  - `more_minutes_never_lowers_power`: trainingLog is non-decreasing on a grid of T from 0 to twice the cost to max all lines; trainingLog(0) = 0; it saturates at n·Lmax·ln(1 + k).
  - `water_fill_matches_closed_form`: spending T in 37 uneven pieces through `spend` (all tiers open) gives trainingLogOf = trainingLog(K, T) (abs 1e-9). With only tier 1 open, all of it goes to the T1 lines.
  - `kept_t1_levels`: with T1 lines at 10.7 and other lines at 9, keptT1 gives T1 = floor(0.25·10.7) = 2 and others 0. With keepT1Frac = 1 it gives T1 = 10.7.
  - `build_ladder_ratios`:
    - all Mythical over all Epic = (1.62/1.30)^4 = 2.4115 (§4 "about 2.4x");
    - one slot from Epic to Mythical = 1.2462 ("+25%");
    - one slot from Rare to Mythical = 1.3846 ("+38%");
    - all Secret over all Epic = 4.1012.

    The ladder is binding; §4's "all Secret about 3.6x" does not follow from it and is reported in P2.13.
  - `higher_rarity_never_lowers_budget`: both ladders are strictly increasing up to Mythical, and gear Secret equals gear Mythical.
  - `build_monotone_in_rolls`: buildLog and gearLog are non-decreasing for N = 0..600 (step 0.25) in every category; buildLog(N = 0) = 0.
  - `build_quantile`: p10 ≤ E ≤ p90 at N = 5, 25 and 100. At N = 2, the quantile matches a brute-force enumeration of the joint distribution.
  - `legacy_values`: legacyLog(0, false) = 0; exp(legacyLog(5, false)) = 3.71293; exp(legacyLog(5, true)) = 4.26987 (§14 "about x4.3"); legacyLog(7, true) = legacyLog(5, true) (credits only after prestige 5).
  - `shop_effects_values`:
    - EternalStrength 3 gives dmgLog = ln 1.15. BeliMastery 2 gives incomeMult = 1.10.
    - CriticalEye 70 is capped at 65% crit. DodgeMastery 1 gives hpLog = ln(1/0.99). DefenseWall 1 gives hpLog = ln(1.02).
    - JobEfficiency1 owned but unwired gives jobMult = 1. FishAutoCast gives cooldown 4.
  - `shop_buy_greedy`:
    - With α = 1.4: 15 credits buy BeliMastery 1 (α·ln 1.05/15 beats EternalStrength's 0.5·ln 1.05/10 whenever α > 0.75), leaving 0. 10 credits buy EternalStrength 1.
    - Unwired JobEfficiency1 is never bought; JobEfficiency2 is refused without JE1; zero-value items are never bought; ties break by name.
- [ ] **Step 2:** Run model_math. Expected: `13 FAILED` for the new tests.
- [ ] **Step 3:** Implement the functions. Add the mutant `training_additive`: lineLog's level·ln(1 + k) becomes ln(1 + k·level); kills = `training_compounds_not_adds`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: training lines, build and gear ladders, legacy, Rebirth Shop"`.

### Task P2.6: Target timeline: per-stage target times, rebirth schedule, replay lock

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces: `Model.timeline(K, typeName, stages, replayH?): TL`. `replayH = {[k] = online hours}` is the replay length after rebirth k; it is absent in pass 0 and supplied by P2.7. TL has these fields:
  - `tau = {[0..93] = u}`: target first-clear time in online hours, τ(0) = 0.
  - `stay = {[s] = hours}`, `day = {[s]}`, `role = {[s] = "normal" | "boss" | "special"}`.
  - `anchors = {{stage, u, kind = "point" | "upper"}}`.
  - `rebirthU = {prestige values}`, possibly shifted; `replayWindows = {{from, to}}`; `paradiseU`.
  - `flags = {{id, stage?, text}}`.
  - `wallMaxH(band)`: band 1 = 5/60 h; band 2 = sessionH; band 3 = onlineH; band 4 = 3·onlineH.
- Algorithm:
  1. **Anchors:** stage 6 at firstBossMin (8 online min, the same for all types, §7); stage 13 as an upper bound; stage 68 at the arc-13 midpoint; stage 93 at the final midpoint. Days convert to online hours as day × onlineH.
  2. **Rebirth schedule:** `K.rebirth.prestige` rebirths are scheduled, for k = 1..prestige: none when prestige = 0, only t1 when prestige = 1. Rebirth 1 is at the first-rebirth midpoint t1, and t_k = t1 + (k − 1)(tP − t1)/prestige, so the last scheduled rebirth is one interval before the Paradise point tP. At base (prestige 5) the days are unchanged.
     - Ruling: the targets give only the first rebirth and prestige 5; even spacing is the neutral choice.
     - When replayH is given, a rebirth scheduled before the previous replay window ends moves to that window's end, and the flag `rebirth_inside_replay` is raised.
     - paradiseU = max(tP, the end of the last scheduled rebirth's replay window); if it moves, the flag `paradise_moved` is raised with the days.
  3. **Locks.** Frontier time is clock time minus the locked intervals. No new stage gets a τ inside a lock.
     - **New World lock:** no stage above 68 before Paradise.
     - **Replay lock** (`timeline.replayLock`): each window [t_k, t_k + replayH[k]] is locked.
     - An anchor point that falls inside a lock moves to the lock's end (flag `anchor_moved`, with the days).
     - Ruling (the anchoring choice): the anchor follows the rebirthing regular player, with replays locked. §2's "Paradise beatable in one run" is checked separately by the `paradise_one_run` row, not used for anchoring.
     - Ruling: the casual player has no Paradise target, so their Paradise point is placed at the regular's ratio, (19 − 14)/(24.5 − 14) of the way from arc 13 to the final arc: day 66.95.
  4. **Stays inside a segment**, measured in frontier time. Wanted stays: special stage = minStageMin; boss = wallFill × wallMaxH(band).
     - **Point segment of frontier length D:** if D ≥ Σ boss stays + n·minStage, bosses keep their stays and the n normal stages share the rest equally. Otherwise normals get minStage and the bosses share D − n·minStage in proportion to their wanted stays (flag `segment_tighter_than_walls`). If even that is ≤ 0, flag `segment_too_short`.
     - **Upper-bound segment:** normals get minStage and bosses their wanted stays; flag `anchor_missed` if the end lands after the bound.
  5. **Flags.** Any stay longer than its band's wallMaxH flags `wall_over_max`. Every band's normal-stage stay is reported for the `normal_stage_grind` flag (P2.11). Wall checks are pass/fail only for the regular, because §7 states walls for the regular.

- [ ] **Step 1: Write the failing tests** (without replayH unless stated):
  - `timeline_regular_anchors`: τ(6) = 8/60 h; τ(68) = 28 h (day 14 × 2 h); τ(93) = 49 h (day 24.5); τ(13) = 0.3 h (18 min, within "first session" = 1 h).
  - `timeline_band1_stays`: regular stages 1-5 stay 1.1 min each and stage 6 stays 2.5 min; stages 7-13 have normals at 1 min and bosses (10, 13) at 2.5 min.
  - `timeline_segment_rule`:
    - In the regular's segment 14-68, band-2 bosses stay 0.5 h, band-3 bosses (arcs 10, 11, 13) stay 1 h, stage 58 stays 1 min, and the 45 normals stay 28.911 min each.
    - In 69-93 (from 38 h to 49 h), normals stay 1 min, bosses stay 2.1333 h each, and a `segment_tighter_than_walls` flag is present.
  - `timeline_monotone`: τ is strictly increasing over 0..93 for every type, with and without replayH.
  - `timeline_three_stage_arcs`: in arcs 3, 4 and 12, the stays sum to τ(last) − τ(first − 1), with 2 normals plus the boss or special.
  - `timeline_nw_lock`: τ(69) − stay(69) = paradiseU for every type (regular: 38 h).
  - `timeline_rebirth_schedule`:
    - regular days {4, 7, 10, 13, 16} with Paradise at 19; active {1.5, 2.2, 2.9, 3.6, 4.3} with 5; idler {5, 9.6, 14.2, 18.8, 23.4} with 28; casual Paradise 66.952 (abs 1e-3);
    - with prestige = 1 the regular has the single rebirth {4}; with prestige = 0 it has none;
    - with replayH = {0, 0, 0, 0, 4 × 2} (4 regular days), paradiseU moves from day 19 to day 20 and `paradise_moved` is flagged.
  - `timeline_replay_lock`: with replayH = {2, 2, 2, 0, 0} (one regular day each for rebirths 1-3):
    - no new-stage τ lies strictly inside any replay window;
    - τ(68) and τ(93) still equal their anchors;
    - the 45 normals in 14-68 share 27.7 − 3 × 2 − 6.0167 = 15.683 h, i.e. 20.91 min each.
  - `timeline_rebirth_inside_replay`: with replayH = {8, 0, 0, 0, 0} (4 regular days), rebirth 2 moves from day 7 to day 8, the flag is present, and later rebirths keep their days if they are still after the windows.
  - `timeline_wall_over_max_flag`: with `K.timeline.wallFill = 3`, the regular's timeline has a `wall_over_max` flag on a boss. This checks the mechanism.
- [ ] **Step 2:** Run model_math. Expected: `10 FAILED` for the new tests.
- [ ] **Step 3:** Implement `Model.timeline` as specified. Add the mutant `boss_as_normal`: bosses' wanted stay becomes the normal stay; kills = `timeline_band1_stays`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: per-stage target timeline, rebirth schedule, replay lock"`.

### Task P2.7: `applyRebirth`, the anchor trajectory with its replay fixed point, solved k

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.newState(K): st` with fields `{tr, N = {[category]}, rebirths, paradise, credits, owned, held, earned, current, frontier, clearedThisRun}`.
  - `Model.powerLog(K, gacha, st): {lnm, lnTrain, lnBuild, lnGear, lnLegacy, lnShop}`. lnShop = 0.5·(dmgLog + hpLog) from shopEffects. Ngear = the mean of st.N over the four categories.
  - `Model.applyRebirth(K, st, ctx): st, value`. This is the **only** rebirth implementation; the trajectory, `predict`, the MVT's F_R and `replayRatios` all call it. In order:
    1. rebirths += 1;
    2. credits += creditsPer·rebirths + creditBoost;
    3. tr ← `keptT1` (or tr scaled by keepTraining in that scenario), using the **pre-rebirth** shop's KeepT1Upgrades;
    4. N_c += rollsPer (+1 if the **pre-rebirth** shop has RerollFortune). Steps 3-4 come before the buy because ActionRebirth reads the shop as it was before the rebirth;
    5. `shopBuy` (ctx gives α, shares, rollValue, remainingRebirths, keptT1Gain);
    6. held = 0, current = 0, clearedThisRun = {};
    7. legacy steps only while rebirths ≤ prestige (rebirths 6-7 are credits only).

    `value = {legacy, shop, keptT1, rolls}` in per-axis ln m. replayRewards is added by the caller, as re-paid first clears accrue.
  - `Model.anchorTrajectory(K, gacha, stages, tl, sched, threats?): Traj = {du, samples = {{u, lnm, lnTrain, lnBuild, lnGear, lnLegacy, lnShop, earned, invested, N, run, current}}, at(u), rebirthValue = {[k] = value}}`. It steps forward in du = 1/60 online hour (1 min). Each step does the following:
    - It earns active income (activeMult × incomeMult per active minute), AFK income (afkPay × jobMult) and the `dayEvents` lumps.
    - It pays first-clear rewards via `rewardMinutes`:
      - at τ(s) for a new frontier stage;
      - on a replay, when `replayFirstClear` is set, for each stage s re-cleared at the first u after the rebirth with lnm ≥ threatLog(s). The threats come from the previous pass; pass 0 has none, so its replays pay nothing.
    - It adds rolls (active sources over active minutes, trickle over AFK minutes, the first-session rolls).
    - It invests every income-minute through `spend`, except the 360 saved before each scheduled rebirth. Held Beli is lost at the rebirth.

    At each scheduled rebirth it calls `applyRebirth`. At Paradise: paradise = true, with no reset.
  - `Model.clearTime(lnAt: (Δ) -> number, threatLog, maxΔ, dt): Δ | math.huge`: the first Δ with lnAt(Δ) ≥ threatLog. It steps in dt from Δ = dt, then bisects inside the crossing step to 1e-9 h. This is the one solver for replays, walls (P2.8) and the replay ratio (P2.9).
  - `Model.threats(K, stages, tl, traj): {[s] = threatLog?}`, with F(u) = max_{v ≤ u} lnm(v), the regular player's frontier power, and **threatLog(s) = F(τ(s)⁻)**.
    - It is sampled before stage s's own first-clear reward is credited. This is the regular's expected power when the stage should fall (§4 anchoring).
    - Special stages get none.
  - `Model.dampedFixedPoint(step: (h) -> h, h0, tolH, maxPasses): {h, passes, converged, last}`: the iteration is h ← ½(h + step(h)), elementwise. It stops when max |Δh| < tolH, or after maxPasses with converged = false and the last pass's h and Δh reported.
  - `Model.anchorTimeline(K, gacha, stages): {tl, traj, threats, passes, converged}`: a damped fixed point on replayH.
    1. Pass 0: timeline without replayH, then the trajectory, then `threats`.
    2. step(replayH): rebuild the timeline with replayH, then the trajectory (with replay rewards) and the threats. Return replayH′[k] = `clearTime` of the post-rebirth trajectory against F(t_k⁻).
    3. The result is `dampedFixedPoint(step, 0, 1/60 h, 8)`: stop when every replayH moves by less than 1 min. Otherwise flag `anchor_not_converged`, with the last pass's replayH and Δ.
    4. Tie rule: a stage whose τ is exactly at a window's start belongs before the window. This prevents a stage flipping across a window between passes.
    - Why damped: a stage near a window edge can make the undamped iteration flip between two states (2-cycle); averaging the old and new values removes it.
  - `Model.solveK(K, gacha, stages): k`: bisection on k ∈ (0, 1) until exp(lnTrain) of the converged anchor at τ(93) = K.training.finalMult (2000). It sets `K.training.k` and returns k.
    - It asserts that lnTrain(τ93) is monotone in k over every (k, lnTrain) pair it evaluates in the bracket. Otherwise it errors with "solveK: lnTrain(τ93) not monotone in k" and the pairs, because bisection is meaningless on a non-monotone function.
    - Ruling: k is re-solved in each scenario, because the ×2000 split is the design intent, not k itself.
- Rulings on the trajectory:
  - All income goes to training except the rebirth saving; gear is modelled through the ladder.
  - Repeat-clear rewards (20 s per stage) are ignored, but first clears re-paid on replays are not.

- [ ] **Step 1: Write the failing tests** (`K.training.k = 0.072`, the review's estimate, except in `solve_k_hits_target`):
  - `trajectory_zero_start`: at u = 0, every line is at level 0, N = 0 and lnm = 0, with no NaN in any field.
  - `day1_first_session_income`: on the regular, earned(8 min⁻) = 8 × 1.8 + the first-clear rewards of stages 1-5 (5 × 3) = 29.4 income-minutes (abs 1e-6). There is no offline, crew or streak pay before the first gap.
  - `trajectory_income_accounting`: on the regular over day 2, the interval [a, b) = [2, 4) h, before rebirth 1. Session-start lumps count when they fall in [a, b), so u = 2 and u = 3 count and u = 4 does not. First clears count when their τ is in (a, b]. Δearned = 216 (active) + 2 × 60 (offline) + 2 × 72 (crew) + 20 (streak day 2) = 500, plus those first clears (abs 1e-6).
  - `trajectory_rebirth_gives_all`: right after the regular's rebirth 1 (day 4):
    - rebirths = 1 and credits earned = 15 (10·1 + boost 5); the greedy buy is BeliMastery 1, leaving 0 credits;
    - N_c has jumped by exactly 5 per category; the training state equals `keptT1` of the state just before; lnLegacy has stepped by ln 1.3; held = 0;
    - income is ×1.05 from then on.
  - `keep_t1_perk_keeps_line`: with keepT1Frac = 1, lnTrain right after rebirth 1 = 0.5·(lineLog(ℓ_dmgT1) + lineLog(ℓ_hpT1)) of the pre-rebirth T1 levels, exactly.
  - `credits_only_after_prestige`: applying a 6th rebirth to a prestige-5 state adds credits 10·6 + 5 = 65 and leaves lnLegacy unchanged.
  - `trajectory_replay_repays_first_clears`: with replayFirstClear = true, the replay after rebirth 1 re-pays 3 min per re-cleared normal stage and 15 min per boss. With false, it pays none.
  - `trajectory_monotone_between_rebirths`: lnm is non-decreasing inside each run.
  - `clear_time_constant_rate`: clearTime(Δ ↦ 0.3·Δ, 0.6, 100, 1/60) = 2 (rel 1e-6); clearTime(Δ ↦ 0, 1, 10, 1/60) = math.huge.
  - `threat_sampled_before_own_reward`: for every non-special s, threatLog(s) = the largest lnm over samples with u < τ(s), plus the pre-reward value at τ(s). For stage 6 it is strictly below lnm just after its 15-min reward.
  - `threat_nondecreasing`: threatLog is non-decreasing over the non-special stages.
  - `damped_fixed_point_converges`: a synthetic 2-cycle step(h) = 3 − h started at h0 = 1 would flip between 1 and 2 undamped; damped it reaches 1.5 (abs 1e-12) in ≤ 2 passes with converged = true. A contraction step(h) = 0.5·h + 1 converges to 2 within tolerance.
  - `anchor_fixed_point_converges`: at base, anchorTimeline either has converged = true with every replayH change under 1 min, or raised `anchor_not_converged` with the last pass's replayH and Δ reported. The test passes in both cases and prints which one happened.
  - `solve_k_hits_target`: after solveK, exp(lnTrain(τ(93))) = 2000 (rel 1e-3), 0 < k < 1, and the evaluated (k, lnTrain) pairs are monotone. The value is printed in the test's PASS line for the record (review estimate ≈ 0.072 before the rebirth fixes).
  - `trajectory_step_halving`: halving du changes lnm at τ of stages 6, 13, 68 and 93 by less than 1%.
- [ ] **Step 2:** Run model_math. Expected: `15 FAILED` for the new tests.
- [ ] **Step 3:** Implement the functions. Add the mutant `rebirth_drops_shop`: applyRebirth skips the credits and `shopBuy` step; kills = `trajectory_rebirth_gives_all`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: applyRebirth, anchor trajectory with replay fixed point, solved k"`.

### Task P2.8: Anchored threats, wall margins, clearability, Determination

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.wallTime(M, r): hours` = ln M/r. It returns 0 when M ≤ 1, and `math.huge` when r ≤ 0 and M > 1.
  - `Model.wallMargin(r, t): number` = exp(r·t) (§4).
  - `Model.trainCheck(rTrain, M, wallH): boolean` = rTrain ≥ ln M/(2·wallH) (§4 training-only rule).
  - `Model.determination(K, stuckH, targetH): number`. It is 0 while stuckH ≤ targetH; after that it is min(cap, q·(perQuarter + perLoss·lossesPerQuarter)), where q is the number of completed quarters of targetH beyond the target.
  - `Model.anchor(K, gacha, stages, tl, traj, threats): {[s] = A}`, where `A = {threatLog?, arrivalLog, M, r, wallH, rTrain, trainCheck, trainOnlyWallH, trainOnlyWallP90H, detWallH?, detWallP90H?}`.
- Consumes: `clearTime`, `threats` and the converged `anchorTimeline` from P2.7.
- Algorithm:
  1. Take the threats from P2.7: threatLog(s) = F(τ(s)⁻).
  2. arrivalLog = F(τ(s−1)); M = exp(threatLog − arrivalLog); wallH = τ(s) − τ(s−1); r = ln M/wallH. This is the role margin: threat = arrival power × M(s), with M(s) = exp(r × wall) for the stage's role. Ruling: no extra per-role factor until phase 3's fight model turns required power into enemy stats.
  3. rTrain = [lnTrain at arrival + Δincome − lnTrain at arrival]/wallH, with build, gear, legacy and shop frozen at arrival; trainCheck = `trainCheck(rTrain, M, wallH)`.
  4. trainOnlyWallH = clearTime of the frozen arrival non-training power plus training grown by income since arrival.
     - The P90 variant uses the p10 build (`buildLogQuantile`, q = 0.1) at arrival instead of E[ln].
     - Ruling: a stuck player postpones rebirth, so walls never cross a rebirth.
  5. Bosses only: detWallH is the same with 0.5·ln(1 + determination(K, Δ, wallH)) added (a bonus on the power product, §2/§4). detWallP90H is the same from the p10 arrival.

- [ ] **Step 1: Write the failing tests:**
  - `wall_inverse_round_trip`: for (M, r) ∈ {(3.7, 0.21), (1e6, 2.3), (1.0001, 0.5)}, wallMargin(r, wallTime(M, r)) = M (rel 1e-12) and wallTime(wallMargin(r, 1.7), r) = 1.7. Also wallTime(1, 0.3) = 0 and wallTime(2, 0) = math.huge.
  - `margin_times_arrival_is_threat`: arrivalLog + ln M = threatLog (abs 1e-12), and r·wallH = ln M for every non-special s, including stage 1 (τ(0) = 0, arrival lnm = 0).
  - `special_stage_excluded`: stage 58 has no threatLog and is absent from the wall and clearability lists; stage 59's arrival time is τ(58).
  - `anchor_no_flat_margins`: with `rebirth.prestige = 1` (one rebirth, whose replay fits before day 14), every non-special stage has ln M > 1e-9. That is, no new stage is anchored inside a replay.
  - `train_check_direction`: with r_train = 0.3 and M = exp(0.6), the exact training-only wall is 2 h (clearTime). trainCheck(0.3, exp(0.6), 1) is true (2 ≤ 2·1) and trainCheck(0.3, exp(0.6), 0.9) is false.
  - `determination_steps`: determination(K, 1, 1) = 0; determination(K, 1.25, 1) = 0.12; determination(K, 1.24, 1) = 0; determination(K, 3, 1) = 0.5 (cap) (§14).
  - `determination_bosses_only_half_log`: detWallH exists only for bosses. On a synthetic boss with frozen power, a +50% det moves lnAt by exactly 0.5·ln 1.5.
  - `p90_arrival_weaker`: for every non-special stage, trainOnlyWallP90H ≥ trainOnlyWallH.
- [ ] **Step 2:** Run model_math. Expected: `8 FAILED` for the new tests.
- [ ] **Step 3:** Implement the functions. Add the mutant `margin_divides`: exp(r·t) becomes exp(r/t); kills = `wall_inverse_round_trip`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: anchored stage threats, wall margins, clearability, Determination"`.

### Task P2.9: Forward predictions per type, MVT rebirth timing, replay ratio

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.predict(K, gacha, stages, anchor, typeName, opts?): Pred`, where `Pred = {firstClear = {[s] = u}, milestones = {arc3, arc13, paradise, final = {u, day}}, rebirths = {{u, frontier, value}}, samples, beliHeldMaxH}`. opts may override the schedule, supply, spender package (`opts.package`), rebirth days (`opts.rebirthDays`) or rebirth gates (`opts.gates = {5 stage indices}`).
  - `Model.mvt(lnF0: (u) -> number, lnFR: (uR, u) -> number, grid: {u}, runStart): {verdict, u?, rNow?, rCycle?}`: the pure core.
  - `Model.rebirthWorthIt(K, gacha, stages, anchor, typeName, k): {verdict = "at" | "immediately" | "never", u?, day?, arc?, rNow?, rCycle?, value?}`: builds lnF0 and lnFR (through `applyRebirth`) and calls `mvt`. k = 1..7; legacy applies only for k ≤ 5.
  - `Model.replayRatio(lnAfter: (Δ) -> number, threatLog, runLength, maxΔ, dt): ratio` = clearTime(lnAfter, threatLog, maxΔ, dt)/runLength.
  - `Model.replayRatios(K, gacha, stages, anchor, typeName): {byRebirth = {[k] = ratio}, curve = {{stage, ratio}}, crossArc?}`: uses `replayRatio`.
- The forward rule (threats fixed from the regular's anchor):
  1. **Steps.** Step in du = 1 online min with the type's own sessions, `dayEvents` and supply. The type earns as in P2.7.
  2. **AFK limits.** It invests only during active minutes unless AutoUpgrade is owned; income earned while AFK is held until then.
  3. **Clearing stages.** During active minutes only, the current stage advances while the next stage is unlocked (s ≤ 68 or paradise) and either special or threatLog ≤ lnm. Each clear uses minStageMin.
     - A clear pays first-clear via `rewardMinutes` when the stage is new this run: the frontier stage always, replayed stages when `replayFirstClear` is set.
  4. **Rebirths 1-5.** The type rebirths at its own scheduled time once its frontier has reached gate k, the regular's frontier stage at the regular's k-th rebirth. If the gate is not reached by then, the rebirth happens when it is. Every rebirth goes through `applyRebirth`.
  5. **Paradise** happens as soon as rebirths ≥ prestige and stage 68 is cleared in the current run.
  6. **Rebirths 6-7** (credits only) are taken only if `rebirthWorthIt(k = 6, then 7)` returns a time before the type's final target. This is decided in at most two extra prediction passes.
  7. **Spender.** It rebirths on the regular's days divided by the package speed-up (`opts.rebirthDays`).
  8. **beliHeldMaxH** is the largest stock of Beli, in hours of income, that is held after every line is maxed, or that an idler holds while AFK.
- MVT, a computed form of §4's rule:
  - r_now(u) = lnF0(u + 1) − lnF0(u), a 1-hour forward difference of the no-rebirth frontier.
  - r_cycle(u) = [lnF_R(u + c) − lnF0(u)]/c, where c = u − u_runStart (a cycle as long as the run just played). F_R is the frontier if the player rebirths at u, via `applyRebirth`, so credits, shop, kept T1, rolls and re-paid first clears are all included.
  - The grid has a point every 0.25 online h. It starts once the run has earned rebirthMin income-minutes, so the cost is affordable. The answer is the earliest grid point with r_cycle ≥ r_now. Ruling: gates are ignored, because "worth it" is a value question, and the arcs where it becomes worth it become the proposed gates.
  - Verdict "immediately" means it already holds at the first grid point and keeps holding; "never" means it does not hold before 3 × the type's final target.
- Replay ratio: (time from a rebirth to regaining its previous frontier stage) / (time the previous run took to reach that stage). `curve` evaluates a single rebirth at each boss of arcs 2-13, and `crossArc` is the first arc where the ratio is ≤ 0.25 (§7).

- [ ] **Step 1: Write the failing tests:**
  - `predict_regular_self_consistent`: with `rebirth.prestige = 0`, `rebirth.paradiseMult = 1` and `timeline.newWorldLock = false`, the anchor and the forward run see the same power: no rebirths, and no Paradise boost at different times. Under those knobs, the regular's predicted firstClear(s) equals τ(s) within one step for every non-special stage. This is the inverse-design check.
  - `predict_nw_lock`: at base, no type first-clears a stage above 68 before its Paradise time.
  - `predict_more_play_never_slower`: with threats fixed, the regular with activeH × 1.2 reaches every milestone no later than at base.
  - `predict_more_rolls_never_slower`: the same with supply × 1.2.
  - `predict_double_play_reported`: with activeH × 2, the milestone ratio is in (0, 1]. The value is reported, not asserted to be about 0.5, because offline pay and daily rolls don't scale with play time.
  - `predict_gate_waits`: with `opts.gates = {93, 93, 93, 93, 93}`, the regular does not rebirth before stage 93 is first cleared.
  - `idler_clears_only_when_active`: every idler firstClear u satisfies `isActive(u)`. Without AutoUpgrade, the idler's invested training does not grow during AFK minutes.
  - `extra_rebirths_only_if_worth`: a type takes rebirth 6 or 7 only if `rebirthWorthIt` for that k gives a time before its final target. The test forces "never" with `rebirth.creditsPer = 0`, `creditBoost = 0`, `rollsPer = 0` and `replayFirstClear = false`, so that a rebirth gives nothing, and checks that no 6th rebirth happens.
  - `spender_rebirth_days`: with `opts.rebirthDays` = the regular's days ÷ 2.5, the spender's rebirths happen on those days (or at its gate, if later).
  - `mvt_power_law_cases`: on `Model.mvt` with lnF0(u) = a·ln u, lnFR(uR, u) = ln 1.3 + a·ln(u − uR), grid u = 10..200 and runStart 0: a = 0.2 (below ln 1.3 = 0.2624) gives "immediately"; a = 0.5 gives "never".
  - `replay_ratio_power_law`: Model.replayRatio(Δ ↦ ln 1.3 + α·ln Δ, α·ln 50, 50, 1000, 1/60) = 1.3^(−1/α): 0.8395 for α = 1.5 and 0.1739 for α = 0.15 (rel 1%).
- [ ] **Step 2:** Run model_math. Expected: `11 FAILED` for the new tests.
- [ ] **Step 3:** Implement the functions. Add the mutant `replay_swapped`: inside `Model.replayRatio`, swap numerator and denominator; kills = `replay_ratio_power_law`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: per-type predictions, MVT rebirth timing, replay ratio"`.

### Task P2.10a: The target rows

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.ROW_IDS`: the 63 ids listed below (§7, §2's `paradise_one_run`, and the INFO row `training_only_clearability_p90`).
  - `Model.predictions(K, ctx): {Row}`, where `ctx = {gacha, stages, timelines, anchor, preds, schedules}` and `Row = {id, type?, target, predicted, unit, status, method, phase?}`. status is one of PASS, FAIL, NO-TARGET, BY-CONSTRUCTION, INFO, DEFERRED, or PENDING (filled by P2.10b).
- Rows. All rows use threats fixed from the base anchor; every "type" row uses that type's own prediction.
  - **Milestones.** `arc3_cleared.T`, `first_rebirth.T`, `arc13_cleared.T`, `prestige5_paradise.T` and `final_arc.T`, for T ∈ {active, regular, idler, casual}. These are 20 rows; `prestige5_paradise.casual` is NO-TARGET.
  - **One run** (§2): `paradise_one_run` predicts the regular with no rebirths (`rebirth.prestige = 0`). It passes if arc 13 is cleared by 2 × the arc-13 midpoint (day 28).
  - **Speed and walls:**
    - `spender_speed`: PENDING (P2.10b).
    - `walls.band1` to `walls.band4`: the regular's longest stay per band against its band maximum.
    - `walls.spender`: PENDING (P2.10b).
  - **First minutes:**
    - `first_fight_win`: DEFERRED to phase 3.
    - `first_roll_rare`: BY-CONSTRUCTION (`firstRoll.Fruit`).
    - `first_boss_time`: BY-CONSTRUCTION (anchor at 8 min).
  - **Rolls:**
    - `legendary_per_day`: 4·R·(1/mean_L+ − 1/mean_M+) for the regular, an exact-tier count against 2-5 (3.30).
    - `mythical_wait`: exactTierWait(Mythical)/R days, exact tier, against 5-9 (5.53).
    - `secret_pity`: H_S/R days, which must be ≥ 90 (117.6).
    - `spender_mythical`: PENDING (P2.10b).
    - `afk_rolls_le_active`: idler rolls ≤ active rolls at equal online time.
  - **Economy health:**
    - `casual_session_gain`: rolls plus affordable upgrade levels per 20-min casual session must be ≥ 1.
    - `active_vs_idle_income`: activeMult must be in [1.5, 2]. The row reports the value at a 5 s cooldown (1.8) and at the 3 s floor (2.33).
    - `no_side_source_above_job`: each source's pay per minute of its own play time must be ≤ 1× the job.
      - Fishing pays 0.8× at 5 s and 1.33× at 3 s.
      - Dungeons pay 1 + 0.05·floor per floor-minute, so this fails at any depth > 0 when a floor takes 1 min; the row reports the floor time needed.
    - `offline_quarter`: BY-CONSTRUCTION.
    - `beli_held`: the regular's beliHeldMaxH must be ≤ `sched.totalIncomeHours` (one day of income, 8.67 h for the regular).
  - **Fights and replays:**
    - `fight_length`: DEFERRED to phase 3.
    - `replay_ratio`: the regular's largest ratio must be ≤ 0.25.
    - `replay_cross_arc`: crossArc must be in 6-8.
  - **Reward rhythm.** Ruling: estimated from the merged event rate λ of stage clears, upgrade levels and Legendary+ rolls during the regular's active play. The median gap is ln 2/λ and the p90 gap is ln 10/λ; this is a rough Poisson estimate.
    - `reward_rhythm_median`: must be ≤ 3 min.
    - `reward_rhythm_p90`: must be ≤ 10 min.
    - `reward_rhythm_arcs1to3`: the median must be ≤ 1 min.
  - **Graceful failure and number range:**
    - `graceful_failure`: with every type's active and AFK hours halved, the largest milestone stretch must be ≤ 2.5.
    - `number_range_max`, `number_range_min_reward`: from P2.2's tables.
    - `price_rounding`: INFO. Rounding to 2 significant digits in Beli shifts prices by up to ±5% depending on g. The model never rounds inside its computations, so the leak test can't see it.
    - `onboarding_blend`: INFO. Each §14 hand-set value against the curve at its point: fight 1 = 100 vs 900, first upgrade 60 vs 150, first fish 40 vs 20, first boss 1,500 vs 4,500. Phase 5h does the blend.
  - **Deferred to later phases:** `dominant_strategies` (phase 4), `speed_budget` (phase 6), `onboarding_times` (phases 4/5h), `return_hooks` (phase 4).
  - **Model checks:**
    - `error_containment`: PENDING (P2.10b).
    - `efficiency_spread`: at the regular's four milestones, the best over the worst Δln m per income-minute among the next upgrade level and the gear-shop items above the slot's expected rarity, counting only positive values; it must be ≤ 3. Gear-shop rarities at or below the expected rarity are reported as dead purchases.
    - `build_spread`: (1.62/1.30)^4 must be in [2, 3] in budget terms; phase 3 measures it in practice.
    - `walls_determination`: the largest detWallP90H/wallH over bosses must be ≤ 2, from the p90-unlucky arrival.
    - `jackpot_rates`: fishCooldown/jackpot10x/60 minutes per 10× catch, which must be ≤ 15. It is 25 at 5 s and 15 at the 3 s floor; both are reported.
    - `leak_test`: filled by P2.11's g-invariance result.
    - `training_only_clearability`: every non-special stage must have trainOnlyWallH ≤ 2·wallH. This uses the regular player's normal arrival, which is what §4's rule is about.
    - `training_only_clearability_p90`: INFO. The same check from the p90-unlucky arrival (trainOnlyWallP90H), with the failing stages listed.

- [ ] **Step 1: Write the failing tests:**
  - `predictions_cover_ids`: the set of row ids equals `Model.ROW_IDS` (63), with no duplicates.
  - `deferred_rows_have_phase`: every DEFERRED row has a phase in {3, 4, 5, 6}.
  - `legendary_rate_exact_tier`: the `legendary_per_day` value = 4·25.5·(1/mean_L+ − 1/mean_M+) (rel 1e-12).
  - `mythical_wait_exact_tier`: the value = exactTierWait(Mythical)/25.5 = 5.53 days (rel 0.5%).
  - `fish_cooldown_range_reported`: active_vs_idle_income, no_side_source_above_job and jackpot_rates each carry values at 5 s and at 3 s (jackpot: 25 and 15).
  - `beli_held_threshold_is_day_income`: the `beli_held` target equals schedule("regular").totalIncomeHours.
  - `graceful_failure_monotone`: every halved-play milestone ratio is ≥ 1.
- [ ] **Step 2:** Run model_math. Expected: `7 FAILED` for the new tests.
- [ ] **Step 3:** Implement `Model.predictions`. Add the mutant `legendary_or_better`: the rate uses 1/mean_L+ alone; kills = `legendary_rate_exact_tier`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: target rows"`.

### Task P2.10b: Sensitivity and the spender package

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.SENSITIVE_KNOBS`:
    - gacha: weights.Legendary, weights.Mythical, weights.Secret, the 3 hardPity values, luck.strength;
    - prices: prices.upgradeL1Min, prices.upgradeMaxMin, prices.rebirthMin;
    - training and rebirth: training.k, rebirth.mult, rebirth.paradiseMult, rebirth.creditsPer;
    - sources: sources.fishCastSec, sources.offlineRate (owner-fixed, so perturbed with `{owner = true}` because this is analysis, not a proposal), sources.storyFirstMin, sources.bossFirstMin;
    - every supply item (7), ladder.Legendary, ladder.Mythical, and nominal.g.
  - `Model.sensitivity(K, ctx): {[path] = {minus, plus}}`: the largest relative milestone shift over the types at ×0.9 and ×1.1, with threats fixed.
  - `Model.spenderPackage(K, ctx): {extraRollsPerDay, incomeMult, speedup = 2.5}`:
    1. Extra rolls per category per day that make the exact-tier Mythical wait 1.5 days (the middle of §7's 1-2).
    2. Then, by bisection, the income multiplier that makes the spender's arc-13 time the regular's divided by 2.5, rebirthing on the regular's days ÷ 2.5.
  - It fills the PENDING rows:
    - `spender_speed` (INFO: the package);
    - `spender_mythical` (BY-CONSTRUCTION);
    - `walls.spender` (the spender's band walls over the regular's, which must be 0.35-0.65);
    - `error_containment` (the largest shift must be ≤ 0.20).

    The package is also expressed in real products where they exist: the 2x Beli pass is income ×2; Robux rerolls cover the extra rolls.

- [ ] **Step 1: Write the failing tests:**
  - `spender_inverse_round_trip`: with the solved package, the spender's exact-tier Mythical wait is 1.5 days and its arc-13 time is the regular's ÷ 2.5 (both rel 2%).
  - `sensitivity_shape`: every SENSITIVE_KNOBS path has {minus, plus}, and `nominal.g` moves nothing (exactly 0, a second leak check).
  - `no_pending_rows`: after P2.10b, no row is PENDING.
- [ ] **Step 2:** Run model_math. Expected: `3 FAILED` for the new tests.
- [ ] **Step 3:** Implement the functions. Add the mutant `spender_target_off`: the roll solve targets 2.0 days instead of 1.5; kills = `spender_inverse_round_trip`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Paper model: sensitivity, spender package"`.

### Task P2.11: `Model.run`, the consistency report, scenarios, g invariance

**Files:**
- Modify: `tools/sim/model.lua`, `tools/tests/model_math.lua`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Produces:
  - `Model.run(K, storyArcs, opts?): Out`. opts = `{sensitivity = true, scenarios = true}` by default; tests pass false for speed. It solves k on a copy of K when k is false.
  - Out includes `knobs, stages, types, prices, rewards, gacha, timelines, trajectory (the regular's samples every 15 online min), anchor, preds, rebirth, predictions, flags, sensitivity?, scenarios?`.
    - `rebirth` holds, per type: the schedule, MVT per k (1-7), the replay ratios, and `value = {[k] = {legacy, shop, keptT1, rolls, replayRewards}}` in per-axis ln m.
  - `Model.flags(K, out): {Flag}`, where `Flag = {id, severity = "impossible" | "conflict" | "warning", targets = {row ids}, numbers = {...}, text, proposal?, ownerFixed?}`.
  - `Model.NOMINAL_PATHS`: the only outputs allowed to depend on g: prices.*.beli, rewards.*.beli, knobs.nominal and the income display.
- Flag rules. Each one names its rows and numbers. Inverse solves are done by bisection on one scalar; an inverse that would change an owner-fixed knob is reported with `ownerFixed = true` and never as a proposal.
  - **Fallback.** Every FAIL row gets a flag (conflict) unless a specific rule below covers it.
  - `active_speed`: active against regular arc-13 speed (target 14/4 = 3.5), with the income-hours ratio and rolls ratio. The inverse is the multiplier x on active-only sources (the fishing share of activeMult, and fishing/dungeon rolls) that makes active's arc-13 time day 4. The flag is impossible if x > 50. This is the round-2 suspicion that active speed needs active-only roll and gear sources (§5).
  - `idler_vs_regular`: the inverse is the AFK pay rate that puts the idler's arc 13 at day 20. AFK pay is owner-fixed (§3: 1× the job), so this is reported only.
  - `rebirth_mvt`: α against the full per-rebirth value (rebirth.value). The flag is impossible when the regular's verdict for rebirth 1 is "never" or "immediately". The text explains that a pure power law has no time scale.
  - `normal_stage_grind` (conflict): the regular's normal-stage stay per band when it exceeds the 3-min rhythm median. It also reports the day the regular would reach arc 13 with 1-min normals and bosses at their maximum walls (review estimate ≈ day 6.5), which shows the conflict between §7's pace and its wall and rhythm targets.
  - `secret_frequency` (conflict): more than 5 Secrets expected across the 4 categories in the regular's first 90 days (model ≈ 6.7) against §2's "a few times in a lifetime".
  - Further rules:
    - `replay_ratio`;
    - `training_saturation` (all lines maxed before τ(93));
    - `wall_over_max`, `segment_too_short`, `rebirth_inside_replay` and `anchor_not_converged` (from the timelines and the anchor);
    - `train_only` (failing stages listed);
    - `climb_split`: training, build, legacy and gear at τ(93) against §14's ×2000, ×6, ×4.3 and ×2; a warning when any is off by more than 25%;
    - `final_boss_hp`: 25·m(τ93)·(1 + 0.05·0.75)·{10, 20} turns against §14's 40-60M;
    - `jackpot`, `spender_package` (numbers only), `error_containment` (the knobs over 20%), `graceful_failure`, `paradise_one_run`.
- Scenarios: for each `K.scenarios` entry, apply its `set` with `setKnob`, re-solve k, re-anchor, re-predict, and report the milestone rows, rebirth values and flag ids.

- [ ] **Step 1: Write the failing tests:**
  - `g_invariance_outputs_identical`: Model.run with g = 1.8 and with g = 2.2 (opts off). After NOMINAL_PATHS are removed, every remaining leaf is identical (`==`, recursive). This is §3's leak test and the testing-upgrades "g invariance".
  - `flag_active_speed_mechanism`: with `types.active` set equal to `types.regular`, `active_speed` is present and its numbers.ratioPredicted is within 5% of 1.
  - `flag_mvt_mechanism`: `rebirth.mult = 10` gives verdict "immediately"; with `rebirth.mult = 1.01`, `creditsPer = 0`, `creditBoost = 0` and `rollsPer = 0`, the verdict is "never".
  - `flag_training_saturation_mechanism`: `prices.upgradeMaxLevel = 5` produces `training_saturation`.
  - `flag_owner_fixed_not_proposed`: the `idler_vs_regular` flag, if present, has `ownerFixed = true` and no proposal.
  - `every_fail_row_flagged`: every FAIL row id appears in some flag's targets.
  - `scenarios_reported`: out.scenarios has one entry per K.scenarios item (6), each with 20 milestone rows, rebirth values and a flags list.
- [ ] **Step 2:** Run model_math. Expected: `7 FAILED` for the new tests.
- [ ] **Step 3:** Implement `Model.run`, `Model.flags` and the scenarios. Add the mutant `first_clear_arc1_beli`: `rewardMinutes` converts first clears through arc-1 Beli at the current arc's income (a g leak on a path that is live at base); kills = `g_invariance_outputs_identical`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS, with all 11 mutants killed: one per formula family (value curve, gacha, sessions, training, timeline, rebirth, walls, predictions, rows, spender, g leak).
- [ ] **Step 5:** Commit `"Paper model: Model.run, consistency flags, scenarios, g invariance"`.

### Task P2.12: Stamped output: JSON and a generated summary

**Files:**
- Create: `tools/sim/model_run.luau`, `tools/tests/model_out.luau`
- Modify: `tools/tests/run-lune.sh` (add `model_out`), `.gitignore` (add `tools/sim/out/model-test*`)

**Interfaces:**
- Produces: `lune run tools/sim/lune/run.luau tools/sim/model_run.luau [--knobs <file.json>] [--out <name>] [--no-sensitivity] [--owner-override]`.
  - **Knob overrides.** The knobs file is a flat object of dot paths to values, e.g. `{"rebirth.keepT1Frac": 1}`. It is applied with `setKnob`. An unknown path is an error, and so is an owner-fixed path without `--owner-override`.
  - It runs `Model.run(K, StoryArcs)`.
  - **Stamp:** `{commit = git rev-parse HEAD, dirty, dateUtc = os.date("!%Y-%m-%dT%H:%M:%SZ"), lune = "0.10.5", knobs = the full K after overrides and the solved k, overrides}`.
    - `dirty` = whether git status for `src` and `tools`, excluding `tools/sim/out`, is non-empty.
    - Git is called through `@lune/process` `process.exec`, with no shell, so the exclude pathspec is passed as a plain argument without quotes: `process.exec("git", {"status", "--porcelain", "--", "src", "tools", ":(exclude)tools/sim/out"})`.
  - **Files.** It writes `tools/sim/out/model-<name>.json` (pretty, via `@lune/serde`) and `tools/sim/out/model-<name>-summary.md`. The default name is the short commit, plus `-dirty` when the tree is dirty.
  - **Summary sections:**
    - Stamp;
    - Milestones per type (target, predicted, status);
    - Walls (the regular, per band, mean and p90 arrival, with training-only and Determination);
    - Gacha (per tier: mean, p10, p90 in rolls and days per type, rates per day, the fold bracket and the Monte Carlo agreement note);
    - Rebirth (schedule, MVT per k, replay, value breakdown);
    - Flags by severity, with numbers and proposals (owner-fixed inverses marked);
    - Deferred rows;
    - Scenarios.
  - It prints a digest of at most 12 lines: flags per severity, PASS/FAIL counts per type, and the 5 milestones per type.
  - Ruling: infinities are written as the string "inf". NaN aborts the write with the offending path, because JSON can't hold either, and a NaN is always a bug.

- [ ] **Step 1: Write the failing test** `tools/tests/model_out.luau`. It is Lune-only and run directly (`lune run tools/tests/model_out.luau`), like `parity.luau`. It prints PASS/FAIL lines and a footer. It does `local Rbx = require("../sim/lune/rbx")` and runs `Rbx.runtime().runFile("tools/sim/model_run.luau", "--out", "test", "--no-sensitivity")`.
  - `out_includes_sections`: the top-level keys include stamp, knobs, types, stages, gacha, prices, rewards, timelines, anchor, rebirth, predictions, flags and scenarios.
  - `out_stamp`: commit matches `^[0-9a-f]{40}$`, dateUtc is ISO-8601 Z, and stamp.knobs equals Model.knobs() except training.k, which is solved and a number.
  - `out_dirty_ignores_out_dir`: an untracked file under `tools/sim/out` does not make `dirty` true. The test creates and deletes one.
  - `out_overrides_applied`:
    - `{"nominal.g": 2.2}` gives stamp.knobs.nominal.g = 2.2;
    - `{"nominal.nope": 1}` errors and names the path;
    - `{"sources.afkPay": 0.5}` errors with "owner-fixed" without `--owner-override`.
  - `out_numbers_finite`: no number in the JSON is NaN or infinite.
  - `summary_lists_every_flag`: the summary contains every flag id.
  - The test deletes its `model-test*` files at the end.
- [ ] **Step 2:** Run `lune run tools/tests/model_out.luau`. Expected: FAIL (`model_run.luau` missing).
- [ ] **Step 3:** Implement `model_run.luau`. Add `model_out` to `run-lune.sh` and `tools/sim/out/model-test*` to `.gitignore`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: `PASS model_math`, `PASS mutate`, `PASS model_out`.
- [ ] **Step 5:** Commit `"Paper model: stamped JSON and generated summary under tools/sim/out"`.

### Task P2.13: Checkpoint 1 artifacts

**Files:**
- Create (outputs, committed): `tools/sim/out/model-checkpoint1-base.json` and its `-summary.md`; `tools/sim/out/checkpoint1-proposal.json`; `tools/sim/out/model-checkpoint1-proposal.json` and its `-summary.md`; `tools/sim/out/checkpoint1-summary.md`
- Modify: `docs/STATUS.md` (one line in item 11)

**Interfaces:**
- Consumes: everything above. It produces the checkpoint-1 inputs. The controller builds the owner's report page (Artifact, with charts) from the JSON and writes the chat summary from `checkpoint1-summary.md`; the owner does not open markdown files (STATUS.md). This task publishes nothing.

- [ ] **Step 1:** `git status` is clean. Run `bash tools/tests/run-lune.sh`; expected all PASS. If Studio is free (no playtest or other run in flight), also run `bash tools/tests/run-all.sh Edit`; expected baseline plus `PASS model_math`.
- [ ] **Step 2:** Run the base: `lune run tools/sim/lune/run.luau tools/sim/model_run.luau --out checkpoint1-base`. Sanity-check it against the prototype: Mythical+ mean ≈ 127.8 rolls, exact-tier Mythical wait ≈ 5.53 days at 25.5, Secret ≈ 1368 rolls, Legendary per day ≈ 3.3. Any difference is investigated before continuing.
- [ ] **Step 3:** Read the base flags. For each impossible or conflict flag, write one proposed change into `checkpoint1-proposal.json` as dot paths:
  - a knob, or a target in `K.targets` or `K.checks` when no knob can satisfy it;
  - never an owner-fixed knob (the runner refuses them, and P2.13 never passes `--owner-override`); such conflicts are listed for the owner instead;
  - preferably the flag's own inverse solve (e.g., the active-only source multiplier x).

  Run `--knobs tools/sim/out/checkpoint1-proposal.json --out checkpoint1-proposal`. Iterate at most 3 times, keeping the set that clears the most flags without adding new ones, and record each attempt's flag count in the summary.
- [ ] **Step 4:** Write `tools/sim/out/checkpoint1-summary.md`. Plain language, at most about one page, with numbers copied from the JSON:
  - (a) **What can't all be true at once:** one or two sentences per flag, with the numbers, including the rebirth value breakdown (legacy, shop, kept T1, rolls, replay rewards) behind the MVT verdict.
  - (b) **Proposed changes**, each written as "Provisional ruling: X from A to B, because C. Overrule by: D", with its effect from the proposal run. The scenario results (KeepT1 owned, JobEfficiency wired, no replay first clears, wallFill 1, tier unlocks, rebirth keeps training) count as evidence.
  - (c) **Owner-fixed conflicts:** what would have to change in an owner-fixed knob (AFK pay, offline rate, wall bands), stated as a question, not a proposal.
  - (d) **Spec text that contradicts itself:**
    - §4's "all Secret about 3.6x" against the ladder's 4.10x;
    - §14's "Mythical about every 7-9 days" and "2-3 Legendaries a day" against the model's 5.53 days and 3.3 a day;
    - §5's "Mythical pity at about 1.5× the expected wait" against 260/127.8 = 2.03×;
    - the code's 3 s fishing floor (BuildCalculator `math.max(3, 5 − upgFishCooldown)`; not in §14) against §3's 1.5-2× band and §7's no-side-source rule;
    - the fold bracket and its Monte Carlo agreement (under 0.5%).
  - (e) **What the paper model can't say yet:** the DEFERRED rows and their phases.
  - (f) **The file paths.**
- [ ] **Step 5:** Verify: pick five numbers in the summary at random and find each in the JSON; any mismatch is fixed. Both runs' stamps show the same clean commit, with dirty = false; files under `tools/sim/out` are excluded from that check.
- [ ] **Step 6:** Add one line to `docs/STATUS.md` item 11: phase 2 done, checkpoint 1 pending, and the summary path.
- [ ] **Step 7:** Commit `git add tools/sim/out/model-checkpoint1-* tools/sim/out/checkpoint1-* docs/STATUS.md && git commit -m "Checkpoint 1: paper model run, consistency report, proposed base numbers"`.
