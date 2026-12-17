# Economy Overhaul, Phase 3: Measurement (exact tasks)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Every task's implementer and reviewer reads `docs/superpowers/agent-context.md` first.** It covers the whole game, what a rebirth keeps, resets and gives (including the full Rebirth Shop), and the cross-system checklist reviewers apply.
>
> **Revision 2 (2026-10-25):** the independent plan review's 10 Must, 12 Should and every Minor item are applied, with the controller's rulings.

**Goal:** Measure today's combat in Lune. Phase 3 delivers two things:
- a stand-in fight model (`tools/sim/fightmodel.lua`) that the phase-4 simulator calls instead of a real story fight, plus a confidence flag that says when it must not;
- measured power (`tools/sim/itempower.lua`) for every rolled item, gear item, crew member and Rebirth Shop stat stack, every boss as "effectively N × its stats" (with a per-mechanic breakdown), the rarity-order violations list, the §4 budget flags and the auto-blind list.

Both write stamped JSON for checkpoint 2.

**Architecture:** Three plain-Luau modules sit in `tools/sim/`:
- `fight.lua`: the real fight, set up exactly as `ActionFight.InitFight` sets it up, on a fresh `CreateState()` player;
- `fightmodel.lua`: analytic power features computed with the code's own formulas, a penalized logistic fit with per-stage intercepts, holdout validation on prediction-selected cells, and the phase-4 `predict` interface;
- `itempower.lua`: bisection over real fights, with common random numbers and a shared enemy dither.

Runners (`*_run.luau`) do all file IO, git calls and stamping. The modules never touch files, so Studio's bundler can inline them for the one parity spot-check (P3.8).

**Tech Stack:** Luau, Lune 0.10.5, bash, git; Studio once (P3.8).

**Spec:** `docs/superpowers/specs/2026-10-25-economy-design.md`; "§n" below means its section n. It is binding. Read §4 (power, speed, measured power, budgets, rarity order), §5 (ladder), §7 (fight length), §8 items 7-8 and §11 (statistics).
- Main plan: `docs/superpowers/plans/2026-10-25-economy-overhaul.md`. This file replaces its "Phase 3: Measurement" block. That block lists Studio tools; the owner's 2026-10-25 decision supersedes it: all runs use Lune, and Studio does one spot-check.
- Format and conventions: `docs/superpowers/plans/2026-10-25-economy-phase2.md`.

**Measured throughput** (2026-10-25, this machine: 4 cores, one Lune process). Every fight was built from a fresh `CreateState()`, set up like InitFight, and resolved with the resolver's own pick:

| fight | fights | time | fights/s | rounds/s | result |
|---|---|---|---|---|---|
| arc 1 stage 1, starter build | 2,000 | 1.07 s | **1,871** | 22,773 | win 21.2%, 12.2 rounds (equals phase 1's parity line) |
| arc 9 boss, strong starter | 1,000 | 0.59 s | 1,686 | 22,019 | 13.1 rounds |
| setup only (CreateState + applyBuildBonuses + passives) | 2,000 | 0.35 s | 5,749 | | |

- **Cost model:** one fight ≈ 0.174 ms + 0.0296 ms × rounds.
- **Fights at itempower's 50% match points are longer.** The review measured 11.5 rounds (early normal), 19.6 (mid boss) and 20.9 (late normal), so 0.5-0.8 ms each. Itempower budgets use 0.65 ms; the fight model uses 0.53 ms.
- **The literal loadout scan** ("every skill for which `canUseSkill` is true", O(N²) over 308 skills) costs 5.43 ms, 10× a fight. One pass with `canUseSkillDef` costs 0.093 ms (Must 3).
- **Consequence:** setup is a third of a real fight, so the stand-in model mostly saves noise, not time, unless phase 4 caches the prepared fighter (`predictPrepared`). P3.9 measures the speedup.

**Commands** (run from the worktree root, Git Bash):
- `lune` means `/c/Users/silje/Tools/lune/lune.exe`.
- Run a test with `lune run tools/sim/lune/run.luau tools/tests/<file>.luau`. `run.luau` exits 0 even when tests fail, so the verdict is the last line.
- Run all Lune checks with `bash tools/tests/run-lune.sh`.

## Global Constraints

- The main plan's Global Constraints apply, and so do phase 2's Lune conventions:
  - agent-context first;
  - commits with explicit pathspecs;
  - Lune-only scripts use `.luau`;
  - stamps are taken from a clean tree, where `tools/sim/out` does not count as dirty.
- **Branch and merge** (controller ruling).
  - Phase 3 runs in a git worktree on branch `economy-phase3`, cut from `economy-overhaul`, while phase 2 continues on `economy-overhaul`. P3.1 is the first commit there.
  - `mutate.luau` entries without `file`/`test` default to `tools/sim/model.lua` / `tools/tests/model_math.lua`, so phase-2 entries need no change.
  - When the controller merges `economy-phase3` back, it takes the union of the MUTANTS entries, the `run-lune.sh` checks, the `.gitignore` lines and the `docs/STATUS.md` item-11 lines. It merges with a merge commit (no squash, no rebase), so the commits named in the stamps stay reachable.
- **No game code changes.** Nothing under `src/` is created or edited. Write no temp file there, because Rojo syncs it.
  - Game bugs found go to "Notes for the phase-5 defect list" at the end of this plan. They are never fixed here.
- **The owner's save is untouched.** Every measured fight builds its player with `DataIndex.CreateState()` through `Fight.newState(spec)`, a fresh one per fight (ruling, as `tools/sim/combat.lua` does). Nothing in phase 3 calls DataService, DataStore or ServerTick.
- **Lune runs everything.** Phase 1 proved parity ("win 21.2% | rounds avg 12.2 (min 11, max 13) | HP left on win 2%"). Studio is used once, in P3.8.
- **Modules are plain Luau.** `fight.lua`, `fightmodel.lua` and `itempower.lua` use no `@lune/*` and no file IO. Their only relative requires are literal ones (`require("./fight")`).
  - `stamp.luau`, the `*_run.luau` runners and `checkpoint2.luau` do the IO and the git calls.
- **Randomness.**
  - Fight randomness comes only from the game's `Rng`, seeded per fight with `Rng.seed(seed)` from the seed table below.
  - Build sampling, level jitter, holdout targets and the enemy dither use their own `Random.new(seed)`, so they never shift fight seeds. Uniform draws are `lo + (hi − lo)·rng:NextNumber()`, because the shim implements only the no-argument `NextNumber`.
  - Every runner ends with `Rng.reset()`.
- **Fight policy and round cap.**
  - The player's move is the resolver's own pick, `CombatResolver.processTurn(session, nil, PD.Skills)`, as in combat.lua and the AUTO button (controller ruling).
  - Skills that never fire under it are listed as auto-blind (P3.6), not measured. A manual-pick policy is out of scope.
  - Fights are capped at 200 rounds. A capped fight counts as a loss and is counted separately.
- **§4 is the yardstick:**
  - power is EDPS × EHP;
  - "Speed is not a damage multiplier": it is "a separate threshold check". So itempower's reference enemies have Speed = 1, which makes m speed-free, and each item's speed is reported as a separate column;
  - measured power is "the plain damage multiplier that gives the same win rate", found "by bisection over CombatResolver runs";
  - **ruling on "the same win rate and fight length":** the bisection matches the win rate; fight length is reported per cell and flagged (`different_length`) when it differs by more than ×1.25, because one multiplier cannot match two statistics;
  - "items far from their rarity budget are flagged" (the budget flags in P3.6);
  - the item ladder is Common 1.00, Uncommon 1.08, Rare 1.17, Epic 1.30, Legendary 1.45, Mythical 1.62, Secret 1.85;
  - the gear ladder runs from Common 1.00 to Mythical 1.25, interpolated geometrically as in phase 2: 1.0456, 1.0934, 1.1433, 1.1954.
  - **Where the code computes differently from §4, the features follow the code**, because phase 3 measures today's game (player defense is linear; see defect note 2).
- **§11 statistics.**
  - Fitting and bisection use common random numbers: the same seed list for every compared setting.
  - Itempower and boss cells also share a per-fight enemy dither (HP and Damage × e^δ, δ ~ U(−0.10, 0.10)) across the item, the reference and every bisection step (Must 1). The fight model is never dithered, because it predicts real fights.
  - The holdout uses fresh seeds, fresh builds, jittered levels and a post-rebirth family.
  - Sample sizes come from stated binomial standard errors.
  - Predictions are written before the checkpoint runs (`checkpoint2-predictions.json`).
  - Every output is stamped with the commit and the settings, including `dither`.
  - Bounds are written here before any data. A result that misses a bound is reported, never fixed by loosening the bound.
- **Tests.**
  - Every phase-3 test is a Lune-only `.luau` file under `tools/tests/`. It returns one string whose last line is exactly `ALL PASSED`, `<N> FAILED: <names sorted>` or `ERROR: <msg>`.
  - Each test is an entry in `tools/tests/run-lune.sh`.
  - Each test file has 2-3 mutants in `tools/sim/lune/mutate.luau` that must turn it red. A mutant's `find` and `replace` strings are written by the implementer against their own code; the plan fixes each mutant's intent and the test it must kill.
  - The P3.8 golden check is exempt from the mutant rule: it compares other modules' outputs line by line, so any change to them turns it red by construction, and those modules carry their own mutants.

## Review Focus

1. **Shared enemy tables.** `CombatResolver.initSession`/`processTurn` write into the enemy table they are given:
   - the consecutive-loss damage cut (~361);
   - the phase `StatsBoost` and `Pattern` (~956-960);
   - `_enrageDMGBoost` (~1069).

   A runner that hands it a StoryArcs table changes every later fight. Expected: StoryArcs data is byte-identical after any number of fights. Test `enemy_copy_isolated` (P3.1).
2. **Stalemates.** An enemy that heals faster than the player hurts it, against a player it can't kill. `TakeTurn` has no round limit. Expected: the runner stops at the cap, counts a loss and reports the capped count. Test `round_cap_counts_loss` (P3.1).
3. **Degenerate loadouts.** For example: only 0-damage or multi-hit skills are usable; 6 slots hold only 2 usable skills; Fruit and Weapon are "None". Expected: at least one skill is equipped (Punch is always usable), R ≥ 0.75, and no feature is NaN. Tests `loadout_never_empty` (P3.1) and `features_finite_edge_cases` (P3.2).
4. **A stale or off-support model.** Phase 5 rewrites CombatResolver, BuildCalculator and StoryArcs, and phase-4 players can carry levels the fit never saw. Expected: a model fitted on older sources is never confident (`"source_changed"`), and neither is a build outside `FIT_SUPPORT` (`"unseen_system:<name>"`). Tests `predict_stale_source` and `predict_confidence_rules` (P3.4).
5. **Power far outside the fitted range.** For example, a late build replaying arc 1 (one-shot kills, K < 1), or an early build at arc 18. Expected:
   - the features stay finite;
   - a saturated prediction (pWin ≤ 0.005 or ≥ 0.995) is confident;
   - a non-saturated prediction outside the role's fitted x range is not confident.

   Tests `features_one_shot` (P3.2) and `predict_out_of_range_rule` (P3.4).

## Shared definitions (all tasks use these)

**Stages and roles** (`Fight.stages()`, `Fight.role(stageData)`).
- The 93 stages are listed in story order as `{g, arcIndex, stageId, name, isBoss, role, data}`.
  - `g` is phase 2's stage index.
  - `data` is the StoryArcs table itself, and it is never written.
  - Maps keyed by `g` use string keys (`"26"`) both in JSON and in memory.
- **special:** the stage has `NoWinRounds`. This is g = 58 only, which ends in `CutsceneEnd`. Stage 65 has the same name and is a normal stage, so roles are keyed by (arc, Id), never by name.
- **mechanic** (the "mechanic boss"): `IsBoss` plus any field of M = {Phases, RegenPct, RegenFlat, ExecutionTimer, GasField, BirdCage, LogiaResistance, ShadowStealPenalty, EnergySteriods, DyingBlaze, ScalingAntiDodge, PlayerMissChance}. These are g = 26, 30, 37, 43, 49, 55, 68, 73, 78, 83, 88, 93 (12 stages).
- **boss:** every other `IsBoss`, g = 6, 10, 13, 16, 22 (5 stages). g 13 has a NoDodge move but no M field, so it stays a boss.
- **normal:** the other 75.
- Ruling (controller): the role is a split by fit quality, named "mechanic" so it never collides with the paper model's walls, where every boss is a wall.

**Spec: the build and stats input.** `Fight.newState(spec)` starts from `CreateState()`. Absent fields keep the default state.

```lua
Spec = {
  build = {Bloodline = "Civilian", Fruit = "None", Style = "Brawler", Weapon = "None"}, -- "None": empty Fruit/Weapon
  gear = {},            -- {Hat=, Armor=, Boots=, Accessory=}: Pools.Equipment names (slot must match item.Slot)
  crew = {},            -- up to 4 distinct Crew names in slots 1..n; Crew.UnlockedSlots raised to n
  physical = 1,         -- Training.PhysicalLevel
  haki = {Armament = 0, Observation = 0, Conqueror = 0}, -- a level > 0 also sets Haki.<Name>Unlocked = true
  upgrades = {},        -- [name] = level, written to Upgrades["T" .. UnlockTier] (Progression.Upgrades)
  rebirths = 0, paradise = false,
  shop = {},            -- RebirthShop: stacks as numbers, perks as true
  skills = nil,         -- nil: Fight.loadout(state); else these names in this order
}
```

- Unknown names error with the category and the name, e.g. `Fight.newState: unknown Fruit 'Nope Fruit'`.
- `newState` applies the spec, runs `applyBuildBonuses` (which sets UnlockedSlots), writes `Skills.Equipped = spec.skills or Fight.loadout(state)`, and returns the state.

**Loadout rule** (`Fight.loadout(state) -> {string}`).
- **Candidates, built in one pass** over `PD.Skills` with `BuildCalculator.canUseSkillDef(state, sd)` (Must 3). A name is a candidate when any of its definitions is usable, which is exactly `canUseSkill(name)`. The name's DamagePercent and Cooldown come from `Utils.deepFind(PD.Skills, name)`, the definition the resolver uses. Punch is always a candidate.
- **The pick order:**
  1. **The filler:** the highest-DamagePercent candidate with Cooldown 0 (ties broken by name).
  2. **Then:** every other candidate with DamagePercent > 0 and Cooldown > 0, by DamagePercent descending (ties broken by name), until UnlockedSlots is full.
- Ruling: the resolver's pick fires the highest-DamagePercent ready skill, so it would never use a second 0-cooldown skill, a 0-damage utility skill or a `_MultiHit` skill (whose DamagePercent is 0). The rule equips only skills the pick uses.
- `Fight.batch` computes the loadout once per spec and passes it as `skills` to every fight. Each fight still gets a fresh `CreateState()`.

**Fight types.**
- `Fighter = {state, ps, skills, skillDefs, stage, g, arcIndex, stageId, role, lossCount}`, where:
  - `ps` is `state.Stats` with InitFight's fields set;
  - `skillDefs[i] = Utils.deepFind(PD.Skills, skills[i])`;
  - `lossCount` comes from `Story.ConsecutiveLosses["<arc name>:<stageId>"]`.
- `FightResult = {status = "Won"|"Lost"|"CutsceneEnd"|"Capped", won, rounds, hpLeftFrac}`. `won` is Won or CutsceneEnd (as combat.lua). `hpLeftFrac = max(0, PlayerHP)/PlayerMaxHP`.
- `BatchResult = {n, wins, capped, roundsWinSum, roundsLossSum, hpLeftWinSum, skills}`.

**Seeds** (fixed; the ranges are disjoint):

| use | per fight j = 1..n | other generators |
|---|---|---|
| combat.lua anchor | `Rng.seed(1)` once, before 1,000 fights | none |
| fit cells (CRN: the same list in every cell) | `Rng.seed(1,000,000 + j)` | builds `Random.new(11 + 1000·roleIndex)`, one `sampleBuilds` call per role (roleIndex: normal 0, boss 1, mechanic 2; P3.4 ruling) |
| holdout cells (fresh) | `Rng.seed(2,000,000 + j)` | builds `Random.new(22 + 1000·roleIndex)`, one `sampleBuilds` call per role; level jitter `Random.new(24)`; targets t `Random.new(23)` |
| post-rebirth holdout family | `Rng.seed(2,000,000 + j)` | the role's first holdout builds (its own holdout call, `sampleBuilds(22 + 1000·roleIndex, n_role)`); Δ `Random.new(25)`; targets t `Random.new(27)` |
| itempower cells (CRN: item and reference share the list), and the dither-sensitivity re-runs | `Rng.seed(3,000,000 + j)` | none |
| repeatability re-measure (`rep:` keys) | `Rng.seed(4,000,000 + j)` | dither `Random.new(8,000,000 + j)` (ditherBase 8,000,000), so seLn includes the dither-sample component |
| bosses and ablations | `Rng.seed(5,000,000 + j)` | none |
| parity spot-check (P3.8) | `Rng.seed(6,000,000 + j)` | builds `Random.new(99)` |
| enemy dither (itempower, bosses, ablations, parity measure line, sensitivity re-runs) | `Random.new(7,000,000 + j)`: δ₁ then δ₂ | none |
| `loadout_one_pass_matches_canuseskill` test builds | none | `Random.new(31)` |
| features' status measurement (`FightModel.MEASURE`: statusMult, incomingMult; P3.2 fix rounds 1-4) | `Rng.seed(9,000,000 + k)`, k = 1, 2, … in blocks of 8 from 16 until both ratio SEs ≤ 3% (`precision = "scan"`) or ≤ 1% (`"cell"`), cap 256; one family for every input (common random numbers) | none |

**Features** (`FightModel.features(fighter, stage?, opts?) -> Feat`). `stage` defaults to `fighter.stage.data`; `opts = {enemyScale = f, damageMult = m, closedForm = false, precision = "scan"}`. Missing ps fields take the game defaults (0; `_CritDamageMult` 1.75). Each formula is the code's own (CombatResolver line numbers are approximate). The formulas below are the closed-form layer; the measured layer (statusMult, incomingMult) follows them.
- **edps** = ps.Damage · m · R · S · C · A · (1 + DD) · (1 − DR) · (1 − L) · (1 − Miss) + **counter**:
  - **counter** (the Observation Lv 15+ counter, ~848-853) = ps.Damage · m · (obs ≥ 20 ? 1.5 : obs ≥ 15 ? 1.3 : 0) · dodgeEff · enemyActs, outside DR, L, A, DD and crit.
  - The static item passives (P3.2 ruling) enter as coded: PerfectCut adds 0.5 to the crit mult (~740, ~756); RocksEraPower ×(1 + 0.03·rebirths) on single hits (~649) and on the session max HP (~348-354, cut back to the base MaxHP when crew regen is active, ~461); MagmaSuperiority lowers enemy defense ×max(0.10, 1 − 0.15·fpm) on single hits (~655-659); ThunderCycle gives single hits a crit chance of c + (1 − c)/4 (Ruling, ~751-754); SandArmor adds 8 defense (~818); Unyielding multiplies enemy hits by 0.95 (~814); DesertDrain heals 0.10·fpm of the single-hit edps (Ruling, ~765-769). `_MultiHit` turns (Rm, the third value of `rotation`) skip the single-hit bonuses (~725-747).
  - **R** comes from `FightModel.rotation(skillDefs, floor(ps.CooldownReduction or 0))`, which returns `R, picked = {[name] = count}, Rm` (Rm = the multi-hit share of R): the mean of the turn damage % / 100 over 20 turns, replaying processTurn's order:
    1. Each cooldown above 0 drops by 1 + CDR, floored at 0.
    2. Pick the ready skill with the highest DamagePercent; the first in equipped order wins ties; 0% skills are candidates with value 0, as in `effDmg > bestEff` with bestEff = −1.
    3. If nothing is ready, use Punch (100).
    4. Set the picked skill's cooldown.

    A turn's % is DamagePercent, except `_MultiHit` = Hits × DamagePerHit and `_ScalingFinisher` = BasePct. Conditions and statuses are ignored, with a code comment of the form `shortcut: <limit>, <when to upgrade>`.
  - **S** = `ps._SkillDMGMult` if it is above 1, else 1 (~637).
  - **C** = 1 + c·(`ps._CritDamageMult` − 1), with c = min(0.65, (CritChance + CritBonus)/100) (~662).
  - **A** (Armament, ~667-673): 1 if a = 0; else (1.05 + 0.05·⌊a/5⌋) × (a ≥ 5 ? 1 + 0.5·min(0.10·⌊a/5⌋, 0.25) : 1), where a = HakiArmament.
  - **DD** (Conqueror, ~367-369): min(0.05 + 0.05·⌊q/5⌋, 0.30) when q > 0, else 0.
  - **DR** = min(0.75, d/(d + 100)), with d = stage.Defense or 0 (~660).
  - **L** = 0 when a ≥ 15, else stage.LogiaResistance or 0 (~699-702).
  - **Miss** = stage.PlayerMissChance or 0 (~558).
- **ehp** = ps.MaxHP / ((1 − dodgeEff)·(1 − defPct)):
  - defPct = min(0.75, max(0, Defense/100)): the code's linear rule (~819); defect note 2.
  - The dodge chain (~825-840), as coded:
    1. d0 = min(0.55, DodgeChance/100).
    2. ad = AntiDodge/100, the player's own stat (defect note 1).
    3. adb = min(AntiDodgeBonus/100, 0.30).
    4. net = clamp(d0 − max(0, ad − adb), 0, 0.55).
    5. With sE = stage.Speed or 10 and sP = ps.Speed or 10 (the code's defaults at ~833): if sE > sP, net = max(0, net − min(0.005·(sE − sP), 0.15)).
    6. total = min(0.55, net + min(0.02·HakiObservation, 0.40)).
    7. dodgeEff = total·(1 − noDodgeShare), where noDodgeShare is the share of Pattern moves with NoDodge (0 without a pattern).
- **The enemy:**
  - red = min(0.05·⌊lossCount/5⌋, 0.15) when lossCount ≥ 5, else 0 (~357).
  - hpE = HP·f·(1 − red).
  - enemyActs = (1 − `ps._ConquerorAuraChance`)·(1 − 0.15·[ConquerorPresence]): the chance the enemy is not made to skip its turn (~436-447; the aura is rolled only when Presence did not fire, so P(skip) = 0.15 + 0.85·aura).
  - dpsE = Damage·f·(1 − red)·mean(Pattern DamageMult)·enemyActs, where a missing DamageMult or a missing pattern counts as 1.0.
- **Regen and hazards** (Should 10; decided now, before any fit; the stage's top-level fields only):
  - regen = ((RegenPct or 0)·hpE + (RegenFlat or 0))·(1 − 0.5·[AbsoluteHeat]) per round (~491; AbsoluteHeat halves a Burning enemy's regen, ~492, and Burn is taken as always up: a late Magma Fist build's uptime is 95%);
  - hazard = (ExecutionTimer or 0) + (GasField and GasField.DmgPctPerRound or 0)·MaxHP + (BirdCage and (BirdCage.DmgPct or 0.05)·MaxHP/(BirdCage.EveryNTurns or 5) or 0) per round (~483, ~1006, ~1015). Hazards ignore dodge and defense.
- **Player sustain** (decided now, before any fit). fpm = `ps._FruitPassiveMult or 1` (BuildCalculator ~456), and [P] = 1 when passive P is in `ps._ActivePassives`:
  - heal = MaxHP·(CombatRegenPct + 0.03·fpm·[SunGodPassive] + 0.05·fpm·[PhoenixRegen] + 0.02·[SolarVitality]) per round. These are CombatResolver ~416-428 (passive heals) and ~458-462 (crew regen; `CombatRegenPct` from BuildCalculator ~374/382).
  - barrier = MaxHP·(`_VitalityShieldPct` + 0.10·[OceanShield]). This is the starting barrier (CombatResolver ~323-337; `_VitalityShield` from BuildCalculator ~463). It absorbs post-mitigation enemy hits (~858-863), so it adds to Sv's numerator.
- **The measured layer** (P3.2 fix rounds 1-2). statusMult and incomingMult are measured with the resolver itself (`FightModel.MEASURE`) and capture what the closed forms leave out: the build's own statuses and ConditionBonus, Tempo, Focused, DoTs, enemy Weakened and Stun, skill barriers, heals and self-damage, the non-static passives, Conqueror's opening stun and round aura, and the dodge-streak penalty.
  - The dummy fight: the stage copied with HP 1e12 and its regen, hazards, IsBoss, EnergySteriods and NoWinRounds removed; the player with its real stats, held at half its max HP each round (a 1e12 player would wreck the MaxHP-scaled skill barriers and heals); fights of 20 rounds seeded `Rng.seed(9,000,000 + k)`.
  - statusMult = max(realized damage per round / edps, 0.01) (the floor: P3.4 fix round 1, a build that deals nothing to the dummy, such as the starting kit at g69, would give K = inf); incomingMult = max(realized net HP loss per round / (dpsE·(1 − dodgeEff)·(1 − defPct)·Unyielding), 0.01).
  - K is adaptive: blocks of 8 seeds from 16 until both ratio SEs are ≤ the tier's target (cap 256). **Two precision tiers** (`opts.precision`, P3.2 fix round 4):
    - `"scan"` (the default): SE ≤ **3%**. Used for rung scans (choosing a cell's rung, outcome-blind) and phase 4's relative purchase comparisons.
    - `"cell"`: SE ≤ **1%**. Used for every fit cell and holdout cell actually evaluated.
    - Measured on 128 late items (g 69) against the same seeds run to 256: the cell tier's shared offset is −0.2% on statusMult (the scan tier's is +1.2%) and −0.5% on incomingMult; against a fresh-base 256-seed re-measure, |Δx| is median 0.005, p90 0.008 (scan: 0.010, 0.018).
    - Every input uses the same seed family on purpose: the noise is then mostly common to the builds at a stage, which the per-stage intercepts absorb. Per-input seed blocks removed the shared offset but tripled the build-to-build |Δx| at p90 (0.028 against 0.008 for the cell tier).
  - **Cache: exact on the measurement's inputs** — the tier, the measured player (the `FightModel.KEY_FIELDS` of the prepared ps: every `playerStats` field CombatResolver reads, a list a test re-greps; Damage × m, the loss count, closed-form sustain zeroed), the skill names in order, the whole dummy enemy (the stage's content, so the stage id and any override stage), MEASURE and the two closed forms the SE is scaled by. Non-combat Stats fields (Beli, Bounty, Arc, Rebirths, `_RebirthCreditBoost`) are not keyed. Why not coarser: the ratios depend on levels through the enemy's on-hit effects, the dodge, crit and defense caps and the HP state; across levels of one build composition the spreads reached 23.5% (statusMult) and 230% (incomingMult).
  - The cache is cleared when it would pass `FightModel.CACHE_MAX` = 20,000 entries; `cacheStats()` returns hits, misses, dummy fights and clears.
  - **Features are not pure.** They run dummy fights that reseed the game's Rng, and they fill the module cache. **Interface rule** for P3.3, P3.4 and phase 4: call `Rng.seed` after `features` and before any fight you mean to reproduce (`Fight.run` with `opts.seed` does).
  - `opts.closedForm = true` sets both multipliers to 1 (the decomposition alone).
- **Derived:**
  - K = hpE / max(edps·statusMult − regen, 0.01·edps·statusMult): the player's turns to kill, with regen ≥ edps treated as a 100× longer fight;
  - incoming = dpsE·(1 − dodgeEff)·(1 − defPct)·incomingMult + hazard, and incoming′ = max(incoming − heal, 0.01·incoming);
  - Sv = (ps.MaxHP + barrier) / incoming′: the enemy's turns to kill;
  - **x = ln Sv − ln K** (the §4 power ratio, ln of EDPS·EHP over HP·DPS, extended by regen, hazards and sustain);
  - lnK = ln K and lnS = ln Sv;
  - opener = 1 when ps.Speed ≥ stage.Speed (both default 100 here, ~259) or `_ActivePassives.LightningSpeed`, else 0.
- `Feat = {x, lnK, lnS, opener, edps, ehp, hpE, dpsE, regen, hazard, heal, barrier, enemyActs, R, picked, statusMult, incomingMult}` (edps includes the counter).

**Model and prediction.** The model is fitted per role. With σ the logistic function:
- **Win:** logit P(win) = a_g + b·x + c·lnK + d·opener.
  - Fit by Newton's method on the binomial log-likelihood, with an L2 penalty 0.5·λ·Σθ² (λ = 0.01) on every parameter. The penalty keeps the fit finite under separation.
  - Stop when the full Newton step's max |Δθ| < 1e-8, or after 50 iterations (converged = false). Steps are damped by halving, and a NaN step never converges.
  - A column constant within a role (for example, opener) is dropped from that role's fit and recorded as `droppedColumns` (P3.3 fix round 1). P3.4 treats a value of it that the role never saw as off-support.
- **Turns:**
  - ln(mean rounds of wins) = β0_g + β1·lnK;
  - ln(mean rounds of losses) = γ0_g + γ1·lnS.

  Both are weighted least squares on cell means (cells with at least 5 such fights), with per-stage intercepts. A stage without data takes the role's weighted mean intercept.
- Stored as:

  ```lua
  Model = {stamp, sourceHash, stale, support = FIT_SUPPORT, roles = {[role] = {usable, verdict, coef = {x, lnK, opener}, se = {...},
           intercept = {[g] = a}, turns = {win = {slope, intercept = {[g]}, meanIntercept}, loss = {slope, intercept = {[g]}, meanIntercept}},
           xRange = {lo, hi}, droppedColumns, constants, holdout = {...}}}, flaggedStages = {[g] = reason}, flaggedItems = {[name] = {cells, bad, p0, pValue}}}
  ```

- `Pred = {pWin, turns, turnsWin, turnsLoss, confident, reason?, role, x}`, where:
  - turnsWin = exp(β0_g + β1·lnK) and turnsLoss = exp(γ0_g + γ1·lnS), each clamped to [1, 200];
  - turns = pWin·turnsWin + (1 − pWin)·turnsLoss.

**Holdout metrics** (Must 4, Should 2).
- **Cell selection.** For each holdout (build, stage), take the rung r whose fitted p̂ is closest to a target t ~ U(0.1, 0.9) drawn from `Random.new(23)` (ties go to the smaller r). This selects on the prediction, never on the outcome.
- **The post-rebirth family.** The role's first holdout builds (normal 4, boss 16, mechanic 8, from the role's own `sampleBuilds(22 + 1000·roleIndex, n_role)` call) also get one cell per stage from `FightModel.rebirthHybridSpec(r, Δ, parts)`:
  - rebirths, Paradise and the shop come from rung min(50, r + Δ), with Δ = 8 + ⌊23·u⌋ (8..30) and u from `Random.new(25)`, one draw per (build, stage) in cell order;
  - everything else comes from rung r, with no level jitter;
  - r is picked by `pickRung` with t from `Random.new(27)`.

  These 476 cells (95,200 fights) join the A/B split and the role metrics like every other holdout cell. Their own maeUnflagged (`maeRebirthFamily`) must also meet the role's maeUnflagged bound, or the role's verdict is FAIL (fixed before data, so a family-only misfit cannot hide in a pooled PASS).
- **Per cell** c (n = 200):
  - err = p̂ − w;
  - se = sqrt(max(p̂(1 − p̂), 1/n)/n);
  - the cell is bad when |err| > 0.10 + 2·se;
  - a **transition cell** has p̂ ∈ [0.05, 0.95]; the other cells are **saturated**.
- **The A/B split.** Cells are ordered by (g, family with "main" before "rebirth", build index). Odd positions are half A, which sets the flags; even positions are half B, which measures the error.
- **Stage flag** (from A transition cells):
  - reason "holdout": at least 25% of the stage's A transition cells are bad, or |mean err| > 0.08;
  - reason "no_coverage": its fit cells fill fewer than 4 bins, or contain no win or no loss.
- **Item flag** (from A transition cells, pooled over roles, excluding flagged stages). A rolled item, gear item or crew member is flagged when all of these hold:
  - it is in at least 8 A cells;
  - at least 3 of them are bad;
  - the one-sided binomial test P(X ≥ bad; nCells, p0) < α, where:
    - α = 0.01 for rolled items and gear, and 0.001 for crew members: α is scaled down by cell share, because a crew member sits in about 10× more cells (≈ 2 of 10 members per build, against about 1/43 for a rolled item);
    - p0 is the mean over the item's A cells of the pooled A bad rate of each cell's role. Keeping p0 as a mean is conservative: the tail of a sum of unequal Bernoulli trials is at most the binomial tail at the mean probability for thresholds above the mean (Hoeffding 1956).
- **Role metrics, on B:**
  - maeUnflagged: the mean |err| over transition cells at unflagged stages with no flagged item;
  - maeAll: the mean |err| over all transition cells;
  - maeSaturated: the mean |err| over saturated cells at unflagged stages with no flagged item;
  - flaggedShare: the share of transition cells excluded from maeUnflagged;
  - calibration: the largest |mean p̂ − mean w| over 10 equal p̂-bins on [0.05, 0.95] that hold at least 10 cells; when fewer than 5 of the 10 bins qualify (the boss role), use 5 equal bins instead;
  - turnsMAE: the mean relative error of turnsWin over cells with at least 30 wins.
- **Verdict:** PASS when every metric is within the bounds below. `usable = verdict == "PASS"`.

**Bounds** (`FightModel.BOUNDS`; written before any fit, never loosened):

| role | maeUnflagged | maeSaturated | flaggedShare | calibration | turnsMAE |
|---|---|---|---|---|---|
| normal | 0.04 | 0.02 | 0.15 | 0.08 | 0.15 |
| boss | 0.05 | 0.02 | 0.20 | 0.08 | 0.15 |
| mechanic | 0.06 | 0.02 | 0.30 | 0.10 | 0.20 |

- **Why the MAE bounds:** with n = 200 and p̂ uniform on [0.1, 0.9], binomial noise alone gives a mean |err| of 0.8 × E[√(p(1 − p))]/√200 ≈ 0.8 × 0.44/14.14 ≈ 0.025. The bounds therefore leave 0.015-0.035 for model error, inside the transition where it matters.
- **Why maeSaturated:** a saturated cell of a well-fitted model has |err| ≈ 0 to 0.01.
- **Why the flaggedShare caps:**
  - A build carries about 9 flaggable items: 4 rolled, 3 gear (4 slots × 0.75) and 2 crew (uniform 0..4).
  - The binomial test flags a noise-only item with probability ≤ α. With α = 0.01 for all 9 items, a build sits in a noise-flagged cell with probability ≤ 1 − 0.99⁹ = 8.6%. Crew's α = 0.001 lowers that to 1 − 0.99⁷·0.999² ≈ 7.0%; the caps use the conservative 8.6%.
  - Noise flags a normal stage (6 A cells, at least 2 bad at a 5% bad rate) with probability 1 − 0.95⁶ − 6·0.05·0.95⁵ = 3.3%.
  - So noise costs at most about 12%. The caps of 15/20/30% leave about 3/8/18 points for genuine misprediction. Mechanic stages also lose cells to stage flags.

**Contexts: the itempower reference builds** (`ItemPower.CONTEXTS` and `ItemPower.ENEMIES`, produced in P3.5). Every context has the reference items: Bloodline Civilian, Style Brawler, Fruit None, Weapon None, no gear, no crew.

| context | player | normal enemy | boss enemy |
|---|---|---|---|
| early | physical 5; upgrades Combat Manual 10, Iron Will 10, Skill Scroll I 1 | g 3 Marine Swordsman | g 22 Shark Captain |
| mid | physical 20; haki Armament 8, Observation 5; Combat Manual 25, Iron Will 25, Defense Training 10, Precision Training 10, Skill Scroll I 1, Battle Hardening 15, Endurance Training 15, Skill Scroll II 1; rebirths 2 | g 18 Fishman Grunt | g 22 |
| late | physical 35; haki 16/12/8; Combat Manual 40, Iron Will 40, Defense Training 20, Precision Training 20, Skill Scroll I 1, Battle Hardening 30, Endurance Training 30, Skill Amplifier 10, Skill Scroll II 1, Open Waters Mastery 10, Haki Reinforcement 10, Skill Scroll III 1; rebirths 5; paradise; shop EternalStrength 5, EternalVitality 5 | g 69 Fishman Guard | g 22 |

- The reference enemies are plain (no M field, no move extras). `ItemPower.refStage(g)` returns a shallow copy with **Speed = 1** (Must 2): the player always opens and takes no dodge penalty, so m is speed-free. The enemies are rescaled and dithered per cell, so only their shape matters.
- Bosses in `measureBoss` keep their real speed; the real and plain copies share it.
- Ruling: these recipes are chosen to span today's additive pools from small to large. The real progression is phase 4's to measure.

**Rung ladder: the fit sampler** (`FightModel.rungSpec(r, parts)`, r = 0..50):

| field | value at rung r |
|---|---|
| physical | 1 + r |
| Combat Manual, Iron Will | min(40, r) |
| Precision Training, Defense Training, Evasion Steps, Sprint Practice | min(40, ⌊0.8r⌋) |
| Battle Hardening, Endurance Training | min(40, max(0, r − 10)) |
| Skill Amplifier, Devil Fruit Mastery | min(40, max(0, r − 10)) |
| Open Waters Mastery, Haki Reinforcement | min(50, max(0, 2(r − 25))) |
| Critical Mastery, Conqueror's Aura, Rebirth Boost | min(10, max(0, r − 30)) |
| Vitality Shield | min(15, max(0, r − 30)) |
| Skill Scroll I / II / III | 1 when r ≥ 4 / 14 / 28 |
| Armament, Observation, Conqueror | min(25, max(0, r − 9)), min(20, max(0, r − 19)), min(25, max(0, r − 24)) |
| rebirths, paradise | min(12, ⌊r/4⌋); r ≥ 35 |
| shop | EternalStrength = EternalVitality = min(20, 2·rebirths); CriticalEye = DodgeMastery = DefenseWall = SpeedDemon = AntiDodgeMastery = min(20, ⌊5·rebirths/3⌋); VeteranInstinct when rebirths ≥ 3 |

- `parts` comes from `FightModel.sampleBuilds(genSeed, count)` → `{build, gear, crew, stratum, kit?}`. The sampler is **stratified** (P3.3 fix rounds 1-2, controller rulings). The original uniform pool draw made about half of all rolled items Epic or better, so rung-0 builds sat far above the early stages: g1, g2, g3 and g7 had no fit cell. A base-rate draw then stripped the Mythical/Secret items that carry every modelled passive. So:
  - **Main stratum** (5/8): each category is uniform over its pool, the original draw. Each gear slot is filled with p = 0.75; the crew count is uniform over 0..4.
  - **Starter stratum** (3/8 of every call's builds, spread evenly: build i when ⌊3i/8⌋ > ⌊3(i − 1)/8⌋, so 3/9/4/15/9 of 8/24/12/40/24):
    - Rolled items are Common or Uncommon, drawn by today's base rates (`Pools.RarityRates`), then a uniform item of that rarity.
    - Each gear slot is filled with p = 0.25; the crew count is uniform over 0..1.
    - It carries the early coverage alone.
  - **The kit:** the first starter build of each call is the game's own starting kit, `CreateState().Build.Active` (Civilian, Brawler, Fruit and Weapon "None"), with no gear and no crew. It appears exactly once per call.
    - Why: rolled Common/Uncommon items never go below x = 0.92 at g1, while the kit reaches x = 0.25.
  - **Both strata:**
    - Fruit and Weapon are "None" with p = 1/(pool size + 1).
    - Gear items are uniform within their slot; crew members are distinct and uniform.
    - The draw order per build is: per category (None?, [rarity,] item), then per slot (filled?, item), then the crew count and members.
    - A rolled build that repeats an earlier build of the call (the kit included) is drawn again, so a role's builds have no exact duplicates. The duplicate key sorts the crew, because crew order is functionally irrelevant (P3.4 ruling; it changes no build of seeds 11, 22, 1011, 1022, 2011 or 2022 up to the sizes used).
  - **Call `sampleBuilds` once per role:** fit `sampleBuilds(11 + 1000·roleIndex, n_role)` and holdout `sampleBuilds(22 + 1000·roleIndex, n_role)`, with roleIndex 0 normal, 1 boss, 2 mechanic (P3.4 ruling). The 3/8 split and the single kit then hold for every role and holdout size.
    - Each role has its own seed, so the roles' builds differ (P3.4 ruling: distinct rolled items in the fit go from 62 to 97, and Legendary+ from 21 to 40, at the same compute). `fit_coverage_early` stays on seed 11, normal's seed.
    - Builds are replaced, not added, so cell counts and scan cost are unchanged.
- **Every level reaches its cap by r = 50:** each upgrade's MaxLevel, shop stacks 20, haki 25/20/25, physical 51, rebirths 12.
- **`FightModel.FIT_SUPPORT`** = rungSpec(50)'s combat-affecting fields, which are exactly those caps, plus crew 4. A combat-affecting upgrade is one whose stat is DMGMult, HPMult, CritChance, DodgeChance, AntiDodge, Speed, Defense, SkillDMG, FruitPassive, ConquerorAura, CritDamageMult, VitalityShield, RebirthBoost or SkillSlot. Every one of them is in the ladder.
- **Holdout jitter** (`FightModel.jitterSpec(spec, rng)`): every numeric ladder level is multiplied by U(0.5, 1.5), rounded, and clamped to [lowest, FIT_SUPPORT value]; physical stays ≥ 1, and booleans are unchanged. The factors are drawn once per holdout build (`Random.new(24)`) and reused across its rungs, so the holdout tests off-ladder combinations of systems.
- The ladder exercises every fight-power system: Physical, all three Haki, every T1/T2/T3 combat upgrade, rebirth multipliers (past 10, so the halving runs) and Rebirth Boost, Paradise, the Rebirth Shop stat stacks and VeteranInstinct, gear, up to 4 crew, and every item.

**Sample sizes and compute budget** (Should 1):

| batch | size | fights | time |
|---|---|---|---|
| fit cells | per stage, 8 builds (normal) or 24 (boss, mechanic); per build, one cell per x-bin of width 0.25: 12 bins over [−1.5, 1.5) for normal, 18 over [−1.5, 3.0) for boss and mechanic; 40 fights per cell | ≤ 581,760 (normal 288,000, boss 86,400, mechanic 207,360) | ≤ 5.1 min at 0.53 ms |
| fit features, rung scan (`"scan"`) | 1,008 build-stage pairs × 51 rungs plus one re-read per x-bin, ≈ 64k calls at 12% hits | dummy fights | ≈ 21 min single at 22.7 ms per miss; **≈ 7 min on 3 shards** |
| fit features, cells (`"cell"`) | one call per fit cell: 14,544 cells (7,200 normal, 2,160 boss, 5,184 mechanic) | dummy fights | ≈ 38 min single at 158 ms; **≈ 13 min on 3 shards** |
| holdout cells | normal 12 builds × 75 stages, boss 40 × 5, mechanic 24 × 12, plus the post-rebirth family (476 cells); one prediction-selected rung each; 200 fights per cell | 372,800 | 3.3 min |
| holdout features, rung scan (`"scan"`) | 1,864 holdout cells × 51 rungs ≈ 95k calls (pickRung needs p̂ at every rung) | dummy fights | ≈ 36 min single; **≈ 12 min on 3 shards** |
| holdout features, cells (`"cell"`) | one call per holdout cell: 1,864 | dummy fights | ≈ 5 min single; ≈ 2 min on 3 shards |
| itempower | 388 keys × 6 cells = 2,328 cells × ≤ 4,400 (findBand ≤ 800 + W_item 300 + 2 endpoints and ≤ 9 midpoints at n = 300); a widened cell adds ≤ 12 × 300 (2 new endpoints and ≤ 10 midpoints); budgeted at an 8% widened share | ≈ 10.9 M | ≈ 2 h single at 0.65 ms; **≈ 40 min on 3 shards** |
| repeatability | 20 keys × 6 cells × ≤ 4,400 | ≤ 528,000 | ≈ 2 min on 3 shards |
| dither sensitivity | the 20 repeat keys × 6 cells at dither 0.05 and 0.20 | ≈ 1.06 M | ≈ 4 min on 3 shards |
| bosses | 17 × ~5,800 | ~99,000 | ≈ 1 min |
| per-field boss ablation | 37 fields × ~4,800 | ~178,000 | ≈ 2 min |

- **Total:** ≈ 13.7 M fights, about 55-60 min of wall time with 3 itempower shards, plus the features: P3.3 ≈ 64 min single (scan 21, cells 38, fights 5.1), **≈ 21 min on 3 shards**; P3.4 ≈ 44 min single, **≈ 15 min on 3 shards**.
- **P3.3 and P3.4 shard their feature scans over 3 processes**, like itempower, and merge the results in worklist order. Feature costs are per uncached call, measured on a P3.3-like rung sweep (scan 22.7 ms; cell 158 ms, the fix-round-1 measurement at SE 1%); late builds alone cost 12 ms and 124 ms.
- Statistical basis (§11):
  - **Holdout:** SE ≤ 0.035 per cell at p = 0.5, the worst case.
  - **Itempower:** the review measured slopes dW/d ln m ≈ 2.6-4.3 at the match point (so b ≈ 10-17 per unit of x).
    - At n = 300, SE(W) = 0.029, so SE(ln m) ≈ 0.0408/(2.6-4.3) = 0.010-0.016 per cell, before the CRN gain.
    - Over a context's 2 cells that is ≤ 0.011, and over an item's 6 cells ≤ 0.007.
    - The target is ≤ 0.02, below half the smallest item ladder step (ln 1.08 = 0.077).
    - The dither flattens slopes somewhat, which is why n stays 300; n = 150 also meets the target on this arithmetic (see Smaller options).
    - The repeatability re-measure checks it empirically.
    - Gear steps (ln 1.0456 = 0.045) are resolved to about one step, and the summary says so.

---

### Task P3.1: The real fight runner (`fight.lua`) and the generalized mutation runner

**Files:**
- Create: `tools/sim/fight.lua`, `tools/tests/fight_sim.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `fight_sim`)

**Interfaces:**
- Consumes: `DataIndex` (CreateState, StoryArcs, Skills, pools), `BuildCalculator` (applyBuildBonuses, canUseSkill, **canUseSkillDef**, getActivePassives), `CombatResolver`, `Rng`, `Utils.deepFind`, and in the test also `tools/sim/stubs.lua` and `Actions/ActionFight`.
- Produces:
  - `Fight.stages(): {Stage}` and `Fight.role(stageData): "normal"|"boss"|"mechanic"|"special"`.
  - `Fight.newState(spec): state` and `Fight.loadout(state): {string}` (one pass, per the loadout rule).
  - `Fight.prepare(state, g): Fighter`. It mirrors `ActionFight.InitFight` lines 81-118:
    - it runs applyBuildBonuses;
    - it filters `Equipped[1..UnlockedSlots]` through canUseSkill and errors if none are left;
    - it sets HakiArmament, HakiObservation, HakiConqueror, CritBonus, AntiDodgeBonus, Speed, `_ConsecutiveLosses`, `_ActivePassives` (getActivePassives), `_RebirthCount`, `_SkillDMGMult`, `_CritDamageMult`, `_VitalityShieldPct`, `_ConquerorAuraChance`, `_FruitPassiveMult` and `_VeteranInstinct`.
  - `Fight.run(fighter, opts?): FightResult`, with `opts = {seed?, damageMult = 1, enemyScale = 1, jitter? = {hp, damage}, stage? (a replacement stage table), maxRounds = 200}`. Each fight:
    1. takes a shallow copy of `ps` (Damage × m) and a shallow copy of the stage (HP × f × jitter.hp, Damage × f × jitter.damage; `_ArcIndex` set, as InitFight does);
    2. calls `Rng.seed(seed)` if a seed is given, and otherwise draws from the current stream (phase 4 seeds per player);
    3. calls `initSession`, then `processTurn(session, nil, PD.Skills)` while the status is Ongoing and the round is below maxRounds; "Capped" means the cap was hit.
  - `Fight.batch(spec, g, seeds, opts?): BatchResult`, with `opts = {damageMult, enemyScale, stage, maxRounds, dither = 0, ditherBase = 7,000,000}`:
    - the loadout is computed once (`spec.skills` or the loadout of one `newState(spec)`);
    - for the k-th seed: `newState(spec with skills)`, then `prepare`, then `run`; when dither > 0, `rng = Random.new(ditherBase + k)` gives δ₁ and δ₂ = dither·(2·rng:NextNumber() − 1), in that order, and jitter = {e^δ₁, e^δ₂}.
  - The generalized `mutate.luau`:
    - Entries gain `file` (default `tools/sim/model.lua`) and `test` (default `tools/tests/model_math.lua`); `find` must occur exactly once in its own file.
    - Step 1 runs every distinct test on the real code and requires `ALL PASSED` from all of them.
    - In a written mutant, `require("./` is rewritten to `require("../../`, so sibling requires reach the real `tools/sim` files.
    - The test receives `"../sim/out/mutants/<name>"`, as now. Every phase-2 entry keeps working unchanged.

- [ ] **Step 1: Write the failing tests** in `tools/tests/fight_sim.luau`:
  - **Header and helpers.** The module loads with `local p = ...; local Fight = if type(p) == "string" then require(p) else require("../sim/fight")`. The `test`/`near` helpers and the return convention are the same as in `model_math.lua`.
  - `fight_reproduces_combat_lua`:
    - Setup: `Rng.seed(1)` once, then 1,000 fights of `Fight.newState({skills = {"Jab", "Brace"}})`, `prepare(state, 1)` and `run(fighter, {maxRounds = 300})`.
    - Assertion: formatted with combat.lua's format string, the result is exactly `win 21.2% | rounds avg 12.2 (min 11, max 13) | HP left on win 2%`.
  - `prepare_mirrors_initfight`:
    - The spec: build Amazon Blood / Flame Fruit / Brawler / Triple Katana; gear Hat "Battered Cap"; crew {"Doctor"}; physical 12; haki 6/3/0; upgrades Combat Manual 5, Skill Scroll I 1, Skill Amplifier 3, Critical Mastery 2, Vitality Shield 2, Conqueror's Aura 1, Devil Fruit Mastery 4; rebirths 2; shop VeteranInstinct, CriticalEye 3.
    - Its state gets `Story.Progress["Clown Harbor"].HighestStageCleared = 2` and `Story.ConsecutiveLosses["Clown Harbor:3"] = 6`.
    - Two deep copies: one goes through `ActionFight.InitFight` (Stubs.services(), Stubs.player(9001), `{Arc = "Clown Harbor", StageId = 3}`), the other through `Fight.prepare(copy, 9)`.
    - Assertions:
      - every field listed under `prepare`, plus Damage, MaxHP, CritChance, DodgeChance, AntiDodge, Defense, CombatRegenPct and CooldownReduction, is equal on `session.PlayerStats` and `fighter.ps`;
      - the `_ActivePassives` key sets are equal;
      - `session.SkillNames` equals `fighter.skills`;
      - InitFight's `session.EnemyHP` = 1805 (1900 × 0.95).
  - `loadout_rule`:
    - the default state (3 slots) gives `{"Jab", "Street Barrage", "Low Sweep"}`;
    - with Skill Scroll I (4 slots) the result is the same 3 skills (Punch is a second filler, and Brace deals no damage);
    - Fruit "Flame Fruit" with 4 slots gives `{"Jab", "Burning Will", "Inferno", "Flame Fist"}`;
    - with 6 slots (Scrolls I-III) it gives that list plus `"Street Barrage", "Low Sweep"`.
    - These names and values are from Skills.lua as of this plan (the review re-verified them). If the data has changed, recompute them and say so in the commit.
  - `loadout_one_pass_matches_canuseskill`: for 20 builds with one uniform random item per category (`Random.new(31)`), the one-pass candidate set equals `{name : canUseSkill(state, name)}` over every skill name.
  - `loadout_never_empty`: for each of the 30 Styles (Fruit and Weapon "None", 3 slots):
    - the loadout has at least one skill and at most UnlockedSlots;
    - the first skill has Cooldown 0;
    - no listed skill has DamagePercent 0.
  - `enemy_copy_isolated`:
    1. Deep-snapshot the StoryArcs table of g = 30 (The Tin King, Phases).
    2. Run 50 fights from the spec `{physical = 30}` with `damageMult = 20`, `Story.ConsecutiveLosses["Frozen Kingdom:4"] = 5` and seeds 1..50 (phases and enrage fire).
    3. Assert the table deep-equals the snapshot, with no `_enrageDMGBoost`, `_phaseDMGBoost` or `_ArcIndex` key.
  - `round_cap_counts_loss`: `opts.stage = {Name = "Stalemate", HP = 1e9, Damage = 1, Speed = 1, RegenPct = 1.0, IsBoss = false}` with maxRounds 50 gives status "Capped", won = false and rounds = 50.
  - `newstate_unknown_item_errors`: a Fruit "Nope Fruit" errors with a message containing `Nope Fruit`; an upgrade "Nope Upgrade" errors with `Nope Upgrade`.
  - `batch_seeded_reproducible`:
    - `batch({}, 5, seeds 1..100)` run twice gives identical tables;
    - wins equals the count from 100 separate `run(prepare(newState({}), 5), {seed = j})`;
    - with `dither = 0.10`, two runs are identical and the k-th fight's jitter equals the one computed from `Random.new(7,000,000 + k)`.
  - `damage_mult_monotone_aggregate` (Must 10): spec `{skills = {"Jab", "Brace"}}` at g = 1 with seeds 1..300 gives wins(m = 1.0) ≤ wins(1.25) ≤ wins(1.5) and wins(1.5) > wins(1.0). The review measured 60, 300, 300.
  - `roles_count`:
    - normal 75;
    - boss = {6, 10, 13, 16, 22};
    - mechanic = {26, 30, 37, 43, 49, 55, 68, 73, 78, 83, 88, 93};
    - special = {58};
    - g = 65 is normal.
- [ ] **Step 2:** Run `lune run tools/sim/lune/run.luau tools/tests/fight_sim.luau`. Expected: `ERROR:` (the module is missing).
- [ ] **Step 3: Implement** `fight.lua`, then generalize `mutate.luau` and add its mutants:
  - `fight_shared_enemy`: `run` passes the stage table itself instead of the copy. Kills `enemy_copy_isolated`.
  - `prepare_drops_veteran`: `_VeteranInstinct` is always false. Kills `prepare_mirrors_initfight`.
  - `loadout_keeps_second_filler`: the filler-only exclusion is dropped. Kills `loadout_rule`.

  Add `check fight_sim run tools/sim/lune/run.luau tools/tests/fight_sim.luau` to `run-lune.sh`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all entries PASS, including every phase-2 mutant and the 3 new ones.
- [ ] **Step 5:** Commit `git add tools/sim/fight.lua tools/tests/fight_sim.luau tools/sim/lune/mutate.luau tools/tests/run-lune.sh && git commit -m "Phase 3: real fight runner mirroring InitFight; mutation runner covers any module"`.

### Task P3.2: Power features

**Files:**
- Create: `tools/sim/fightmodel.lua`, `tools/tests/fightmodel_math.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `fightmodel_math`)

**Interfaces:**
- Consumes: `Fight` (P3.1) through `require("./fight")`.
- Produces: `FightModel.rotation(skillDefs, cdr, horizon = 20): R, picked, Rm` and `FightModel.features(fighter, stage?, opts?): Feat`, exactly as in Shared definitions. Features never write into the fighter or the stage, but they are not pure: they run dummy fights that reseed the global Rng and fill a bounded cache. Interface rule: a caller must call `Rng.seed` after calling features and before any fight it means to reproduce.

- [ ] **Step 1: Write the failing tests** (the module loads as in P3.1, defaulting to `../sim/fightmodel`):
  - `rotation_default_loadout`:
    - {Jab, Street Barrage, Low Sweep} gives R = 1.355 exactly (20 turns: 4×215 + 6×125 + 10×110 = 2710), with picked {Street Barrage = 4, Low Sweep = 6, Jab = 10};
    - {Jab, Brace} gives 1.10, with picked Brace = 0;
    - {Brace} gives 0.75 (Brace, then 3 Punch turns, repeating);
    - {Thousand Cuts} gives 1.34 (270% every 5th turn, Punch otherwise).
  - `features_default_vs_grunt`: on `prepare(newState({}), 1)`:
    - R = 1.355;
    - `ps._SkillDMGMult` = 1.10 (3 Style skills, the synergy);
    - edps = 89.43;
    - ehp = 520, hpE = 800, dpsE = 45, regen = 0, hazard = 0;
    - x = ln(89.43·520/36000) = 0.256007 (abs 1e-5);
    - K = 8.94554;
    - opener = 1.
  - `edps_multipliers`:
    - The fighter is built from plain tables: ps {Damage 1000, CritChance 20, CritBonus 10, `_CritDamageMult` 2.0, `_SkillDMGMult` 1.5, HakiArmament 10, HakiConqueror 5} with skillDefs {Punch}.
    - The stage is {HP 1, Damage 1, Defense 25, LogiaResistance 0.3, PlayerMissChance 0.1}.
    - Expected: edps = 1000·1.5·1.3·1.265·1.10·0.8·0.7·0.9 = 1367.5662 (rel 1e-9).
  - `ehp_follows_code_dodge_rule`:
    - The fighter is ps {MaxHP 1000, DodgeChance 30, AntiDodge 10, AntiDodgeBonus 0, Speed 100, Defense 20, HakiObservation 5}; the stage has Speed 110 and no pattern.
    - Expected: ehp = 1000/(0.75·0.80) = 1666.667.
    - With a 2-move pattern where one move has NoDodge: ehp = 1000/(0.875·0.80) = 1428.571 (rel 1e-9).
    - A stage without Speed uses the code's default of 10 in step 5, so there is no penalty against ps.Speed 100.
  - `features_hazards_and_regen`:
    - The fighter is ps {Damage 1000, MaxHP 1000} with skillDefs {Punch}; the stage is {HP 10000, Damage 100, Speed 100, RegenPct 0.02, ExecutionTimer 50, GasField = {DmgPctPerRound = 0.03}, BirdCage = {DmgPct = 0.05, EveryNTurns = 5}}.
    - Expected: regen = 200; K = 10000/800 = 12.5; hazard = 50 + 30 + 10 = 90; Sv = 1000/190; x = ln((1000/190)/12.5) (abs 1e-9).
    - With RegenPct 0.2 (regen 2000 ≥ edps): K = 10000/10 = 1000.
  - `features_player_sustain`:
    - The fighter is ps {MaxHP 1000, CombatRegenPct 0.02, `_VitalityShieldPct` 0.05, `_ConquerorAuraChance` 0.05}; the stage is {Damage 100, Speed 100}.
    - Expected: enemyActs = 0.95, dpsE = 95, heal = 20, barrier = 50, incoming′ = 95 − 20 = 75, Sv = 1050/75 = 14.
    - With `_ActivePassives` {PhoenixRegen = true} and `_FruitPassiveMult` 1.2: heal = 1000·(0.02 + 0.06) = 80.
  - `features_pattern_mean`: DamageMults {1.0, 1.2, 1.5} give dpsE = Damage × 1.233333.
  - `features_consecutive_losses`: lossCount 10 gives hpE and dpsE × 0.90; lossCount 4 gives × 1.
  - `features_scale_opts`: x(f = 2, m = 3) = x + ln 3 − 2 ln 2 (abs 1e-12) on a stage without regen or hazards.
  - `features_finite_edge_cases`: skillDefs {Brace}, Fruit and Weapon "None", stage Defense 0: every Feat field is finite and R = 0.75.
  - `features_one_shot`: ps.Damage 1e7 against g = 1 gives K < 1, lnK < 0, and every field finite.
- [ ] **Step 2:** Run the test. Expected: `ERROR:` (the module is missing).
- [ ] **Step 3: Implement** `rotation` and `features`. Add the mutants:
  - `defense_ratio_formula`: the player's defPct becomes Defense/(Defense + 100). Kills `ehp_follows_code_dodge_rule`.
  - `rotation_cd_off_by_one`: the picked skill's cooldown is set to Cooldown − 1. Kills `rotation_default_loadout`.
  - `pattern_first_move_only`: dpsE uses only the first move's DamageMult. Kills `features_pattern_mean`.
  - `heal_ignored`: incoming′ = incoming. Kills `features_player_sustain`.

  Add `check fightmodel_math run tools/sim/lune/run.luau tools/tests/fightmodel_math.luau` to `run-lune.sh`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `git add tools/sim/fightmodel.lua tools/tests/fightmodel_math.luau tools/sim/lune/mutate.luau tools/tests/run-lune.sh && git commit -m "Phase 3: fight model power features from the code's own formulas"`.

### Task P3.3: The fit: sampler, support, cell design, logistic and turns fits

**Files:**
- Modify: `tools/sim/fightmodel.lua`, `tools/tests/fightmodel_math.luau`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Consumes: `Fight.newState`, `Fight.prepare`, `Fight.stages`, and `FightModel.features`.
- Produces:
  - `FightModel.sampleBuilds(genSeed, count): {{build, gear, crew}}` and `FightModel.rungSpec(r, parts): Spec`, per the ladder table.
  - `FightModel.FIT_SUPPORT` and `FightModel.jitterSpec(spec, rng): Spec`, per Shared definitions.
  - `FightModel.rebirthHybridSpec(r, delta, parts): Spec` = rungSpec(r, parts) with rebirths, paradise and every shop field taken from rungSpec(min(50, r + delta), parts).
  - `FightModel.BIN_HI = {normal = 1.5, boss = 3.0, mechanic = 3.0}`.
  - `FightModel.selectCells(xByRung: {[r] = x}, hi): {{r, bin}}`: for each bin [−1.5 + 0.25k, −1.25 + 0.25k) below `hi` (k = 0..11 for normal, 0..17 for boss and mechanic), the smallest r whose x falls in it; empty bins are skipped.
  - `FightModel.designCells(role, builds): {Cell}`, where `Cell = {g, b, r, bin, feat, items = {names}}`.
    - It prepares one fighter per (b, r) at the role's first stage, then computes `features(fighter, stageData)` for every stage of the role. A fresh state's lossCount is 0, so the stage doesn't change the fighter.
    - `items` holds the cell's rolled items, gear and crew names.
  - `FightModel.fitLogistic(rows, lambda = 0.01): {a = {[g]}, coef = {x, lnK, opener}, se, droppedColumns, iterations, converged}`, with `rows = {{g, x, lnK, opener, wins, n}}`.
    - The Newton step is damped by step-halving, and the stop rule reads the full Newton step. A NaN step never converges, and a converged θ is asserted finite.
    - A shared column constant over the rows (for example, opener within a role) is dropped: its coef is 0, its se is nil, and it is named in `droppedColumns`. P3.4 treats a value of a dropped column that the role never saw as off-support (fix round 1).
  - `FightModel.fitTurns(rows): {slope, intercept = {[g]}}`, with `rows = {{g, z, y, w}}` (y = ln of mean rounds, z = lnK or lnS, w = the fight count). The slope is the within-stage weighted regression; intercept_g = ȳ_g − slope·z̄_g.

- [ ] **Step 1: Write the failing tests** (append):
  - `rung_spec_values`:
    - rungSpec(0): physical 1, no upgrade levels, no haki, rebirths 0.
    - rungSpec(30): Combat Manual and Iron Will 30; Precision, Defense, Evasion and Sprint Practice 24; Battle Hardening and Endurance 20; Skill Amplifier and Devil Fruit Mastery 20; Open Waters and Haki Reinforcement 10; Critical Mastery, Conqueror's Aura, Rebirth Boost and Vitality Shield 0; Scrolls I-III; Armament 21, Observation 11, Conqueror 6; rebirths 7; paradise false; EternalStrength and EternalVitality 14; CriticalEye 11; VeteranInstinct.
    - rungSpec(50) is every cap: Combat Manual 40; Precision and Sprint Practice 40; Battle Hardening 40; Skill Amplifier and Devil Fruit Mastery 40; Open Waters and Haki Reinforcement 50; Critical Mastery, Conqueror's Aura and Rebirth Boost 10; Vitality Shield 15; haki 25/20/25; rebirths 12; paradise; EternalStrength 20; CriticalEye 20.
  - `sample_builds_deterministic`: `sampleBuilds(11, 5)` twice is identical; every name exists in its pool, is "None", or is an empty gear slot; crew lists have distinct names and lengths in 0..4. Over `sampleBuilds(11, 500)` every crew count 0..4 occurs.
  - `fit_support_matches_ladder`: FIT_SUPPORT equals rungSpec(50)'s combat fields, plus crew = 4; every combat-affecting upgrade in `Progression.Upgrades` is present at its MaxLevel; every shop stack is at 20.
  - `hybrid_rebirth_spec`:
    - rebirthHybridSpec(10, 20, parts): rebirths 7, paradise false, EternalStrength 14, CriticalEye 11, VeteranInstinct, with Combat Manual 10 and Armament 1 (from rung 10);
    - rebirthHybridSpec(20, 30, parts): rebirths 12 and paradise (rung 50).
  - `jitter_spec_clamped`: over 200 draws of `jitterSpec(rungSpec(30, parts), Random.new(24))`, every level lies in [lowest, FIT_SUPPORT value]; physical ≥ 1; booleans are unchanged; at least one level differs from the unjittered spec.
  - `select_cells_bins`:
    - xByRung = {−1.7, −1.4, −1.3, −0.6, 0.1, 0.12, 1.45, 1.6, 2.9} at r = 0..8 with hi = 1.5 gives {(1, bin 0), (3, bin 3), (4, bin 6), (6, bin 11)};
    - with hi = 3.0 it adds (7, bin 12) and (8, bin 17);
    - a non-monotone list keeps the smallest r per bin.
  - `fit_recovers_synthetic`:
    - Data: 3 groups with a = {−0.5, 0, 0.7}, coef {x = 3, lnK = −0.4, opener = 0.3}; 600 rows with x ~ U(−3, 3), lnK ~ U(0, 3) and opener ∈ {0, 1}; binomial n = 200, all from `Random.new(5)`.
    - Assertions: converged; |b − 3| < 0.15; every other parameter within 0.2.
  - `fit_separation_finite`: one group where every row is all wins gives converged = true and finite parameters.
  - `turns_fit_within_stage`: with y = β0_g + 0.9·z exactly (β0 = {0.2, 1.1}), slope = 0.9 (1e-9) and the intercepts are exact.
  - Fix round 1:
    - `sample_builds_strata` (fix round 2):
      - for call sizes 8/24/12/40, ⌊3n/8⌋ builds are starters, and exactly one build, the first starter, is the kit;
      - starters hold only Common/Uncommon items and at most 1 crew;
      - in the main stratum, each category's rarity shares and its None share match a uniform pool draw within 3 SE.
    - `role_builds_no_duplicates` (fix round 2): no two builds of one call are identical, for (11, 8), (11, 24), (22, 12), (22, 40) and (22, 24).
    - `fit_coverage_early`: over the first 8 fit builds at rungs 0..14, every normal stage g1-g9 fills at least 4 bins, and g6 has a scan-selected cell whose 40 fit fights are a transition.
    - `fit_nan_never_converges`; `fit_drops_constant_column`.
- [ ] **Step 2:** Run the test. Expected: the 9 new tests FAIL.
- [ ] **Step 3: Implement** the functions. Add the mutants:
  - `fit_drops_ridge`: λ = 0. Kills `fit_separation_finite`.
  - `select_cells_largest_rung`: the largest r per bin is picked. Kills `select_cells_bins`.
  - `rung_amplifier_offset`: Skill Amplifier uses r − 12 (rungSpec(30) gives 18, not 20). Kills `rung_spec_values`.
  - `starter_any_rarity` (fix round 2): starters draw from every rarity. Kills `sample_builds_strata`.
  - `kit_every_starter` (fix round 2): every starter is the kit. Kills `role_builds_no_duplicates`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `git add tools/sim/fightmodel.lua tools/tests/fightmodel_math.luau tools/sim/lune/mutate.luau && git commit -m "Phase 3: fight model sampler, fit support, cell design, penalized logistic and turns fits"`.

### Task P3.4: Validation, flags and the phase-4 interface

**Files:**
- Modify: `tools/sim/fightmodel.lua`, `tools/tests/fightmodel_math.luau`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Consumes: the P3.3 fits, and `Fight.prepare` (for `predict`).
- Produces. **This is the interface phase 4 calls:**
  - `FightModel.BOUNDS` (the bounds table).
  - `FightModel.pickRung(pByRung: {[r] = p̂}, t): r`: the closest |p̂ − t|; ties go to the smaller r.
  - `FightModel.holdoutMetrics(cells, fitCoverage): {flaggedStages, flaggedItems, roles = {[role] = {maeAll, maeUnflagged, maeSaturated, maeRebirthFamily, flaggedShare, calibration, turnsMAE, verdict, usable}}}`, where `cells = {{g, role, family = "main"|"rebirth", items = {{name, kind = "rolled"|"gear"|"crew"}}, pHat, turnsWinPred, wins, n, roundsWinMean}}`. The transition and saturated split, the A/B split, the flag rules (including the binomial item test) and the verdict are as in Shared definitions.
    - Implemented (P3.4): each cell also carries `b`, its build index, which the A/B order needs. `fitCoverage = {[g] = {bins, wins, losses}}`: the x-bins the stage's fit cells fill and their fit wins and losses; a stage missing from it is `no_coverage`. P3.7 passes every fitted stage of the roles.
    - Helpers for P3.7 (fix round 1): `FightModel.itemList(parts)` gives a build's `{name, kind}` items; `FightModel.SEEDS = {fit = 11, holdout = 22, roleStride = 1000}`, `FightModel.ROLE_INDEX` and `FightModel.roleSeed(kind, roleIndex)` give the per-role build seeds. `pickRung` scans every rung: bisection is ruled out, because p̂ is not monotone in r (a Skill Scroll rung can equip a self-damaging skill and drop x by up to 3.5).
    - Rulings where the definitions are silent (P3.4; the controller may overrule): p0's role bad rates use the same population as the item test (A transition cells at unflagged stages); calibration uses every B transition cell of the role and turnsMAE every B cell with at least 30 wins (the definitions exclude flags only from maeUnflagged and maeSaturated); a metric over no cells is nil and not scored, except maeUnflagged, without which the verdict is FAIL.
  - `FightModel.SOURCE_FILES`: CombatResolver.lua, BuildCalculator.lua, Actions/ActionFight.lua, Shared/GameConstants.lua, Shared/Utils.lua, Shared/Rng.lua (P3.4 fix round 1: CombatResolver and fight.lua require it), Data/{DataIndex, StoryArcs, Pools, Skills, Progression, Crew, DefaultState}.lua, tools/sim/fight.lua and tools/sim/fightmodel.lua, all as repo-relative paths.
  - `FightModel.sourceHash(texts: {string}): string`:
    - every text has CRLF normalized to LF first;
    - then FNV-1a 32 over the texts joined with "\0", as 8 lowercase hex digits;
    - the multiply is exact 32-bit (h·16777619 split as h·2^24 + h·403, each part reduced mod 2^32), because h·16777619 can exceed 2^53.
  - `FightModel.fromJson(tbl, currentHash): Model` sets `stale = tbl.sourceHash ~= currentHash`.
  - `FightModel.predictPrepared(model, fighter): Pred`. It always returns pWin, turns, turnsWin, turnsLoss, role and x. It computes x at the **"cell"** precision tier, the tier the model is fitted on (scan x runs ≈ +0.013 above cell x, which would bias absolute pWin by ≈ +0.03-0.06 in transition cells); P3.9 reports its cost per uncached call. The confidence checks run in this order, and the first that applies sets `confident = false` and its reason:
    1. `stale` → "source_changed";
    2. role special → "special_stage", with pWin = 0.5 and turns = NoWinRounds;
       - 2b (P3.4 fix round 1): x, lnK, lnS or η not finite → "nonfinite_features"; pWin is made finite (0 when lnK = +inf, else 0.5 for a NaN η) and the turns NaN counts as the 200 cap.
    3. role not usable → "role_failed_bound";
    4. flagged stage → "stage_flagged";
       - 4b (P3.4 ruling): a stage without a fit intercept (no fit data) → "stage_no_fit". It predicts from the role's mean intercept: the plain mean of the win intercepts, and the turns models' weighted `meanIntercept` (now returned by `fitTurns`, the plan's turns fallback). A stage that has a win intercept but no turns intercept takes `meanIntercept` and stays confident.
    5. any active item, gear or crew member flagged → `"item_flagged:<first name in sorted order>"`;
    6. a combat field above its `model.support` value, or a crew count above 4 → `"unseen_system:<field>"`. Fields: `physical`, `rebirths`, `crew`, `haki.<name>`, `shop.<name>`, `upgrades.<name>`, checked in that order (names sorted);
       - 6b (P3.4 ruling): a column the role's fit dropped as constant (`droppedColumns`) whose value differs from the one the fit saw → `"unseen_value:<column>"`. `fitLogistic` now returns that value in `constants = {[column] = value}`; each role stores `droppedColumns` and `constants`.
    7. x outside the role's xRange (`{lo, hi}`) with pWin ∈ (0.005, 0.995) → "outside_fit_range".

    Otherwise `confident = true`.
  - `FightModel.predict(model, state, g): Pred` = `predictPrepared(model, Fight.prepare(state, g))`. Like InitFight, it runs applyBuildBonuses on `state`.
  - **Phase-4 usage**, to be quoted in the phase-4 plan:

    ```lua
    local fighter = Fight.prepare(state, g)
    local pred = FightModel.predictPrepared(model, fighter) -- reseeds the global Rng (features run dummy fights)
    local seed = playerRng:NextInteger(1, 2^31 - 1)           -- the player's own Random, never the global stream
    local won = if pred.confident then Random.new(seed):NextNumber() < pred.pWin else Fight.run(fighter, {seed = seed}).won
    ```

    Never draw an outcome from the global `Rng` after `predictPrepared`: after a cache miss it is left in the same state for every input (40 different builds gave the same next draw).

  - **Phase-4 notes** (Should 8):
    - the model covers story stages only; dungeon fights always run for real;
    - a cached fighter must refresh `lossCount` and `ps._ConsecutiveLosses` on every fight, because the consecutive-loss cut changes after each loss.

- [ ] **Step 1: Write the failing tests** (append):
  - `predict_formula`: on a hand-written model with a_g = 0.2, coef {x = 2.5, lnK = −0.3, opener = 0.4}, turns slopes 1 and intercepts 0:
    - pWin = σ(0.2 + 2.5x − 0.3 lnK + 0.4 op) exactly;
    - turnsWin = K and turnsLoss = Sv (clamped);
    - turns is the p-mixture.
  - `predict_confidence_rules`: each of the 7 reasons (9 with 4b and 6b) triggers alone and in the stated order. The unseen case is a state with rebirths 15, giving `"unseen_system:rebirths"`. A fully clean case is confident with reason nil.
  - `predict_out_of_range_rule`: with xRange {−1.5, 1.5}:
    - x = 5 with pWin 0.9999 is confident;
    - x = 2 with pWin 0.9 is not ("outside_fit_range");
    - x = −4 with pWin 0.001 is confident.
  - `predict_stale_source`: `fromJson` with a different hash makes every prediction `"source_changed"`; the same hash makes `stale` false.
  - `pick_rung_by_prediction`: pByRung {0.01, 0.2, 0.5, 0.97} at r = 0..3 gives r = 2 for t = 0.45 and r = 1 for t = 0.3. The exact tie pByRung {0.25, 0.5} with t = 0.375 gives r = 0.
  - `holdout_metrics_synthetic`. On hand-made cells:
    - a cell with p̂ 0.50, w 0.62, n 200 is not bad (0.12 < 0.10 + 2·0.0354);
    - p̂ 0.50, w 0.68 is bad;
    - a cell with p̂ 0.99 counts only in maeSaturated;
    - a saturated cell (p̂ 0.99, w 0.90) at a flagged stage does not count in maeSaturated;
    - a stage whose A transition cells are 2 bad out of 4 is flagged;
    - a rolled item with 3 bad of its 8 A cells is flagged at p0 = 0.05 (P = 0.005789 < 0.01) and not at p0 = 0.10 (P = 0.038092);
    - a crew member with the same 3 of 8 at p0 = 0.05 is not flagged (0.005789 > 0.001);
    - an item with 2 bad of 8 is never flagged;
    - a role whose B cells qualify in only 3 of the 10 calibration bins is scored on 5 bins;
    - maeUnflagged, maeSaturated, flaggedShare and the verdicts equal hand-computed values.
  - `holdout_split_ab`: a stage that is bad only in B cells is not flagged, and its B cells still count in maeUnflagged.
  - `source_hash_vectors`: `sourceHash({"a"})` = "e40c292c"; `sourceHash({"foobar"})` = "bf9cf968"; `{"ab", "c"}` ≠ `{"a", "bc"}`; `{"x\r\ny"}` = `{"x\ny"}`.
- [ ] **Step 2:** Run the test. Expected: the 8 new tests FAIL.
- [ ] **Step 3: Implement** the functions. Add the mutants:
  - `predict_ignores_item_flags`: kills `predict_confidence_rules`.
  - `item_flag_no_binomial`: the binomial test is skipped. Kills `holdout_metrics_synthetic`, because the p0 = 0.10 item gets flagged.
  - `hash_float_multiply`: a plain `h * 16777619 % 2^32`. Kills `source_hash_vectors`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `git add tools/sim/fightmodel.lua tools/tests/fightmodel_math.luau tools/sim/lune/mutate.luau && git commit -m "Phase 3: fight model holdout metrics, flags, support check and predict interface"`.

### Task P3.5: Measured power core: contexts, dithered bisection, cells, bosses

**Files:**
- Create: `tools/sim/itempower.lua`, `tools/tests/itempower_math.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `itempower_math`)

**Interfaces:**
- Consumes: `Fight.batch` and `Fight.stages`; `FightModel.features` (for the starting enemy scale and the bracket centre).
- Produces:
  - `ItemPower.CONTEXTS`, `ItemPower.ENEMIES = {early = {normal = 3, boss = 22}, mid = {normal = 18, boss = 22}, late = {normal = 69, boss = 22}}` and `ItemPower.refStage(g)` (a copy with Speed = 1), per Shared definitions (Should 5).
  - `ItemPower.bisect(evalFn, target, lnLo, lnHi, tol = 0.02, maxSteps, widen?): {lnValue, lnLo, lnHi, wLo, wHi, steps, evals, converged, reason?}`.
    - `evalFn(lnv)` must be increasing.
    - **Invariant:** wLo < target ≤ wHi.
    1. Evaluate both endpoints. If the target lies outside them, widen once to `widen = {lo, hi}`. If it still lies outside, return converged = false with reason "outside".
    2. Halve at the midpoint: wMid < target sets lo, otherwise hi.
    3. Stop when the width ≤ tol (converged) or after maxSteps.
    - lnValue = the bracket midpoint. **Convergence proof:** the invariant holds and lnHi − lnLo ≤ tol, so a crossing of the target lies inside a ≤ 2% bracket.
  - `ItemPower.findBand(evalW, lnStart, halfWidth, band = {0.35, 0.65}, maxSteps = 8): {lnf, w, inBand}`: a coarse bisection on a decreasing W. Out of band after maxSteps, it keeps the point with W closest to 0.5 and sets inBand = false. For an increasing W, pass 1 − W; the band is symmetric.
  - `ItemPower.measureCell(itemSpec, refSpec, g, opts): Cell`, with `opts = {n = 300, n1 = 100, seedBase = 3,000,000, dither = 0.10, halfWidth = ln 8, tol = 0.02, maxSteps = 9, widen = {ln(1/16), ln 4096}, maxStepsWide = 10}`. The fights use `refStage(g)` with the dither. A widened cell costs ≤ 12 × 300 more fights: 2 new endpoints plus ≤ 10 midpoints, since ln 65536 = 11.1 halves to ≤ 0.02 in 10 steps.
    1. The enemy scale f: `findBand` on W_item(f), using n1 seeds, starting at f0 = exp(x/2) of the item fighter at refStage(g), within [f0/8, f0·8].
    2. W_item(f) with n seeds (its turns are recorded).
    3. **The bracket** (Should 1): centred on the features' predicted ln m̂ = x_item − x_ref (both at refStage(g), the same f), ± ln 2. `bisect` on ln m of W_ref(m, f), with the same seeds, the same dither and target W_item. On "outside", widen to `opts.widen`.
    4. turnsRef: the mean rounds at the final hi evaluation.

    `Cell = {f, inBand, wItem, m, lnPred, lnLo, lnHi, steps, evals, fights, converged, widened, quantized, reason?, turnsItem, turnsRef}`. `quantized` is true when turnsItem or turnsRef is below 5: the cell is then close to the integer-turn steps the dither smooths, and its m is less reliable.
  - `ItemPower.plainCopy(stage): table` (Must 6): a shallow copy without the M fields, ShadowReclaimTarget and NoWinRounds, with each Pattern move reduced to `{Type, Name, DamageMult}`. **When the original had Phases, `Phases = {}`**: it is truthy, so there is no ≤30% enrage (CombatResolver ~774), and it is empty, so there is no phase shift.
  - `ItemPower.measureBoss(g, opts): BossCell`.
    - The context comes from the band: g ≤ 22 early, 23-68 mid, 69-93 late; the reference items are used; the boss keeps its real speed; the real and plain copies share the dither.
    1. `findBand` on the player's damage multiplier (n1 = 100, start ln m = −x, within [ln 1/64, ln 4096]) against the real boss, passing 1 − W.
    2. W_real and turnsReal (n = 400).
    3. `bisect` on ln f ∈ [ln 1/16, ln 64] (≤ 9 steps) with evalFn = 1 − W_plain(f) and target 1 − W_real, so N = f.
    4. **Per-field ablation** (Should 3), for each M field the boss has plus "moveExtras" (its move Effect, WeakenedChance, NoDodge, DefensePenetration and MultiHit):
       - W_field against plainCopy with that one field restored (for Phases, the real Phases; for ShadowStealPenalty, together with ShadowReclaimTarget; for moveExtras, the original Pattern), at the same m and with n = 400;
       - N_field = the plain scale f matching W_field.

    `BossCell = {g, name, N, lnLo, lnHi, converged, m, wReal, turnsReal, turnsTarget = {10, 20}, turnsInTarget, turnsPlain, fields = {[field] = {N, converged}}}`.
    - **N multiplies both HP and Damage**, so the boss's power product is N² × the plain boss's.
    - Field Ns do not multiply to N, because mechanics interact. Both are reported.

- [ ] **Step 1: Write the failing tests:**
  - `bisect_monotone_exact`: evalFn = σ(3(lnv − ln 2.5)), target 0.5 and bracket [ln 0.25, ln 128] give converged, steps = 9, width ≤ 0.02, |lnValue − ln 2.5| ≤ 0.01 and wLo < 0.5 ≤ wHi.
  - `bisect_step_function`: evalFn = ⌊300·σ(3(lnv − ln 2.5))⌋/300 gives converged, with the crossing inside [lnLo, lnHi].
  - `bisect_outside_bracket`: an evalFn capped at 0.99 with target 0.999 gives converged = false and reason "outside", after one widening.
  - `bisect_invariant_holds`: a non-monotone evalFn (a sawtooth plus a trend) still gives converged with wLo < target ≤ wHi.
  - `plain_copy_strips_mechanics`:
    - plainCopy(g 93) has no DyingBlaze or ScalingAntiDodge; its Phases is an empty table; it keeps HP 2000000, Damage 1200, Speed 180, Defense 50 and IsBoss; every move has only Type, Name and DamageMult;
    - plainCopy(g 6) has no Phases key;
    - the original tables are unchanged (deep-equal to snapshots).
  - `measure_reference_item_is_one`: the item spec equals the mid context's reference (n = 300, g = 18). Expected: converged, lnLo ≤ 0, |ln m| ≤ 0.03. This is exact under CRN and the shared dither at m = 1.
  - `pure_damage_gear_exact`: gear Hat "Battered Cap" (+4% DMG) in the early context at g = 3, n = 300. The early Damage is ⌊58·1.60⌋ = 92 without it and ⌊58·1.64⌋ = 95 with it, so m* = 95/92. Expected: converged and ln m ∈ [ln m* − 0.03, ln m* + 0.01], which excludes m = 1.
  - `dither_smooths_quantized_cell` (Must 1): the same item at the early boss cell (g = 22, fully deterministic without the dither). Expected: converged and ln m ∈ [ln m* − 0.03, ln m* + 0.01]. The review's probe gave m = 1.0337.
  - `measure_plain_boss_n_near_one`: g = 6 (Captain Ironaxe: no M field, no move extras, so plainCopy fights identically) with n = 100 gives converged, lnLo ≤ 0 and |ln N| ≤ 0.05.
  - `boss_ablation_fields`: measureBoss(26) with n = 100 has exactly the fields {LogiaResistance, moveExtras}, each converged, and turnsInTarget = (10 ≤ turnsReal ≤ 20).
- [ ] **Step 2:** Run the test. Expected: `ERROR:` (the module is missing).
- [ ] **Step 3: Implement.** Add the mutants:
  - `bisect_no_endpoint_check`: kills `bisect_outside_bracket`.
  - `plain_copy_drops_phases`: plainCopy deletes Phases instead of emptying it. Kills `plain_copy_strips_mechanics`.
  - `ref_ignores_damage_mult`: the reference batches drop `damageMult`. Kills `measure_reference_item_is_one`, because the bracket never contains the target.

  Add `check itempower_math run tools/sim/lune/run.luau tools/tests/itempower_math.luau` to `run-lune.sh`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS. The integration tests take about 16,000 fights, about 10 s.
- [ ] **Step 5:** Commit `git add tools/sim/itempower.lua tools/tests/itempower_math.luau tools/sim/lune/mutate.luau tools/tests/run-lune.sh && git commit -m "Phase 3: measured power core: dithered CRN bisection with proven brackets, bosses with per-field ablation"`.

### Task P3.6: Catalog, aggregation, violations, budgets, auto-blind

**Files:**
- Modify: `tools/sim/itempower.lua`, `tools/tests/itempower_math.luau`, `tools/sim/lune/mutate.luau`

**Interfaces:**
- Consumes: `measureCell`, CONTEXTS, ENEMIES (P3.5); `Fight.loadout`, `Fight.newState`, `FightModel.rotation`.
- Produces:
  - `ItemPower.LADDER` and `ItemPower.GEAR_LADDER`, per Global Constraints.
  - `ItemPower.catalog(): {Entry}`, with `Entry = {key, category, name, rarity?, slot?, statsOnly, ignoredStats, speed, lightningSpeed}`. The categories:
    - **Fruit, Style, Weapon, Bloodline:** every pool item.
    - **Gear:** every Pools.Equipment item, with its slot. `ignoredStats` lists the item's Bonuses fields among CritBonus, SpeedBonus, AntiDodgeBonus, DodgeBonus and DefenseBonus, which `_applyEquipmentBonuses` ignores today.
    - **Crew:** the 10 members.
    - **Shop:** EternalStrength, EternalVitality, CriticalEye, DodgeMastery, DefenseWall, SpeedDemon and AntiDodgeMastery, each +5 levels over the context, plus VeteranInstinct.
    - **Stats-only arms** (`statsOnly = true`, key suffix `#stats`): every Fruit and Weapon with the reference loadout, so the item is active but its skills and passive are not equipped.
    - No Haki-skill entries (Must 7): under CRN they measure exactly 1 when appended and below 1 when they displace a damage skill, so they are listed as auto-blind instead.
    - `speed` is the item's SpeedBonus (SpeedDemon+5: 15); `lightningSpeed` is true for the LightningSpeed passive. Both are reported, never folded into m.
    - Keys look like `"Fruit:Flame Fruit"`, `"Fruit:Flame Fruit#stats"` and `"Shop:CriticalEye+5"`.
  - `ItemPower.entrySpec(entry, contextName): Spec`. The reference spec is the context itself; crew goes in slot 1.
  - `ItemPower.autoBlindFrom(ownSkills, loadout, picked): {blind = {names}, allBlind}`: a skill is blind when it is not in the loadout or has `picked[name] == 0`.
  - `ItemPower.autoBlind(entry, contextName): {blind, allBlind}` (Must 7, static): the item's own skills (SourceName == item) against `Fight.loadout(newState(entrySpec))` and `FightModel.rotation` of that loadout.
    - `ItemPower.HAKI_BLIND = {"Armament Guard", "Observation Read"}` (DamagePercent 0, never equipped by the loadout rule).
  - `ItemPower.aggregate(records, seLn): {Item}`, with `Item = {key, category, slot?, name, rarity?, cells, contextM = {early, mid, late}, m, skillShare?, vsRarityMedian?, vsBudget?, autoBlindSkills = {[ctx] = {names}}, speed, lightningSpeed, flags}`:
    - m = exp(mean ln m over the cells); contextM = the geometric mean of each context's 2 cells (Should 11);
    - skillShare = m_full/m_stats;
    - vsRarityMedian = m / the median of its group and rarity, for groups of at least 3 items;
    - **vsBudget** (Must 8) = m / (median m of the group's Common items × LADDER[rarity]). Gear uses GEAR_LADDER, anchored on the pooled median of Common gear across all four slots, because Armor has a single Common item;
    - the flags:
      - `high_outlier` (vsRarityMedian > 1.25) and `low_outlier` (< 0.80);
      - `over_budget` / `under_budget` when |ln vsBudget| > ln 1.08 (gear: ln 1.0456);
      - `different_length`: |ln(turnsItem/turnsRef)| > ln 1.25 in at least half its cells;
      - `ignored_stats`;
      - `auto_blind`: none of its own skills fires in any of its contexts;
      - `quantized`: at least one of its cells is quantized.
  - `ItemPower.violations(items, seLn): {list, ruleSummary}`. The groups are Fruit, Style, Weapon, Bloodline, Gear:Hat, Gear:Armor, Gear:Boots and Gear:Accessory; stats-only arms are excluded.
    - **list:** every item weaker than any item of a lower rarity in its group: `{group, item, rarity, m, maxLower = {name, rarity, m}, gapLn, significant = gapLn > 2·√2·seLn, robust}`. `robust` (Should 11) means the violation also holds in at least 2 of 3 contextM values against the same maxLower item.
    - **ruleSummary:** per adjacent rarity pair, `{group, hi, lo, minHi, maxLo, holds = minHi.m > maxLo.m}` (§4's rule).
  - `ItemPower.ladderTable(items): {{group, rarity, count, median, ratioToCommon, ladder}}`.
  - `ItemPower.repeatability(pairs): {sdLn, seLn = sdLn/√2, items}`, where each pair is one item's item-level (ln m, ln m′), measured with disjoint seeds (Should 6).

- [ ] **Step 1: Write the failing tests** (append):
  - `catalog_counts`: Fruit 42, Style 30, Weapon 29, Bloodline 29, Gear 169, Crew 10, Shop 8, stats arms 71; 388 keys, all unique; no Haki-skill key.
  - `entry_spec_swaps`:
    - Gear "Battered Cap" goes into gear.Hat;
    - Crew "Doctor" goes into crew[1];
    - `Fruit:Flame Fruit#stats` has build.Fruit = "Flame Fruit" and skills = the context's reference loadout, with no Flame Fruit skill;
    - `Shop:SpeedDemon+5` in the late context has shop.SpeedDemon = 5 and speed = 15.
  - `auto_blind_static`:
    - autoBlindFrom({A, B}, {X, A}, {X = 10, A = 0}) gives blind {A, B} and allBlind = true;
    - Style Brawler, early context: blind = {"Brace"}, allBlind = false;
    - Weapon Triple Katana, mid context (5 slots): blind = {"Thousand Cuts"}, allBlind = false.
  - `geo_mean_cells`: cells with m {2, 8} give 4.
  - `violations_rule`. Group Fruit: Common {B 2.0}, Uncommon {A 1.2}, Rare {D 1.5}, Epic {E 2.5}, with seLn 0.01.
    - The list is exactly {A < B, D < B}, both significant. D violates only against a non-adjacent rarity.
    - E has no violation.
  - `violation_robustness`: Common B contextM {1.2, 1.2, 1.1}; Uncommon A {1.0, 1.1, 1.3} and E {0.9, 1.3, 1.15}. Both violate in the geometric mean (1.1266 and 1.1040 < 1.1658). A is robust (holds early and mid); E is not (holds early only).
  - `rule_summary_adjacent`: on the `violations_rule` data, Uncommon/Common holds = false, Rare/Uncommon holds = true and Epic/Rare holds = true.
  - `ladder_table`: medians Common 1.0, Rare 2.0 give ratioToCommon 2.0 and ladder 1.17.
  - `vs_rarity_median_flags`: Epic {1.0, 1.0, 1.4, 0.7} gives 1.4 → high_outlier and 0.7 → low_outlier; a rarity with 2 items gets no flags.
  - `vs_budget_flags`:
    - group Common median 1.0: Epic m 1.30 gives vsBudget 1.0 and no flag; Epic 1.45 gives over_budget (ln(1.45/1.30) = 0.109 > 0.077); Rare 1.05 gives under_budget (−0.108);
    - gear with Common items Hat {0.9, 1.0}, Armor {1.2}, Boots {1.0, 1.1}: the pooled Common median is 1.0 (not Armor's 1.2), so Rare 1.15 gives over_budget (ln(1.15/1.0934) = 0.0505 > 0.0446) and Rare 1.10 gives no flag.
  - `quantized_flag`: an item whose cells have turnsItem {4, 12} and turnsRef {6, 12} is flagged `quantized`; {6, 12} and {6, 12} is not.
  - `repeatability_se`: Δ ln m = {0.02, −0.02, 0.04, −0.04} gives sdLn = 0.036515 (sample SD) and seLn = 0.025820.
  - `itempower_speed_neutral` (Must 2): `Shop:SpeedDemon+5` measured in all 6 cells with n = 100 has |ln m| ≤ 0.03 in every cell.
- [ ] **Step 2:** Run the test. Expected: the 13 new tests FAIL.
- [ ] **Step 3: Implement.** Add the mutants:
  - `violations_adjacent_only`: kills `violations_rule`, because D is missed.
  - `geo_mean_arithmetic`: kills `geo_mean_cells`.
  - `ref_stage_keeps_speed`: refStage keeps the enemy's real Speed. Kills `itempower_speed_neutral`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `git add tools/sim/itempower.lua tools/tests/itempower_math.luau tools/sim/lune/mutate.luau && git commit -m "Phase 3: item catalog, aggregation, rarity-order violations, budget flags, auto-blind list"`.

### Task P3.7: Runners, stamps, predictions, sharding, the output test

**Files:**
- Create: `tools/sim/lune/stamp.luau`, `tools/sim/fightmodel_run.luau`, `tools/sim/itempower_run.luau`, `tools/tests/phase3_out.luau`
- Modify: `tools/tests/run-lune.sh` (add `phase3_out`), `tools/sim/lune/mutate.luau`, `.gitignore` (add `tools/sim/out/*.jsonl`, `tools/sim/out/fightmodel-test*`, `tools/sim/out/itempower-test*` and `tools/sim/out/test-predictions.json`)

**Interfaces:**
- Consumes: everything above.
- Produces:
  - `Stamp.make(settings): {commit, dirty, dateUtc, lune = "0.10.5", settings, sourceHash}`. Git is called the same way as in phase 2's `model_run.luau` (`process.exec`, no shell, with `":(exclude)tools/sim/out"`). `sourceHash` hashes `FightModel.SOURCE_FILES` read with `@lune/fs`.
  - `lune run tools/sim/lune/run.luau tools/sim/fightmodel_run.luau [--out name] [--smoke]`:
    1. Design and run the fit cells (GEN 11 + 1000·roleIndex, one `sampleBuilds` call per role; bins up to `BIN_HI[role]`).
    2. Fit each role.
    3. Design the holdout: builds from GEN 22 + 1000·roleIndex (one `sampleBuilds` call per role), level jitter from `Random.new(24)`; per (build, stage), `pickRung` over the jittered rungs with the fitted p̂ and t from `Random.new(23)`. Add the post-rebirth family (`rebirthHybridSpec`, Δ from `Random.new(25)`, t from `Random.new(27)`). Then run it all.
    4. Compute the metrics and flags, and build the Model (with `support = FIT_SUPPORT`).
    5. Measure throughput: 2,000 real fights at g = 1; 20,000 `predictPrepared` calls; 2,000 `predict` calls.
    6. Write `tools/sim/out/fightmodel-<name>.json`: the Model plus `settings`, `coverage = {[g] = cells per bin}` and `throughput = {fightsPerSec, predictPerSec, predictPreparedPerSec}`.
    7. Print a digest of at most 12 lines, including each role's maeRebirthFamily.
    - `--smoke`: 2 stages per role, 2 builds, n_fit 10, n_hold 20.
  - `lune run tools/sim/lune/run.luau tools/sim/itempower_run.luau [--out name] [--shard i/n] [--assemble] [--predict --fightmodel <json>] [--dither-sensitivity] [--smoke] [--n 300] [--repeat 20]`.
    - **`--predict`** (Should 7, run before any measurement) writes the stamped `tools/sim/out/<name>-predictions.json` directly, so P3.9 gets `checkpoint2-predictions.json`:
      - per item, the feature-predicted ln m (the mean of lnPred = x_item − x_ref over its cells);
      - the expected seLn = sqrt(2·0.25/n)/(b/4)/√cells, with b being the fitted x-coefficient of the cell enemy's role.
    - **The worklist:** the catalog keys in sorted order, then `boss:<g>` for the 17 non-special bosses (each record includes its ablation fields), then `rep:<key>` for the catalog keys at positions 1 + 19k, k = 0..19 (Should 6; ditherBase 8,000,000), then, with `--dither-sensitivity`, `sens05:<key>` and `sens20:<key>` for the same 20 keys (the item seeds at dither 0.05 and 0.20).
    - Shard i takes the worklist positions p with (p − 1) % n = i − 1.
    - It appends one JSON line per finished key to `tools/sim/out/itempower-<name>.shard<i>.jsonl`, and skips keys already present (resume). A truncated last line (a crash) is dropped and its key re-measured (Should 12). Seeds depend only on the key and the cell, never on the order.
    - `--assemble` merges every shard of `<name>`:
      1. Check that each worklist key appears exactly once.
      2. Re-measure each non-converged key once, with n × 2 and the wide bracket.
      3. Write `itempower-<name>.json` = `{stamp (settings include dither, n, seeds, contexts, enemies), items, autoBlind = {items with ≥ 1 blind skill, plus HAKI_BLIND}, bosses, violations, ruleSummary, ladder, repeatability, ditherSensitivity = {["0.05"] = {key → ln m}, ["0.20"] = {...}, medianAbsDelta = {["0.05"], ["0.20"]}}, convergence = {measured, converged, retried, widenedShare, quantizedShare, failed = {keys}}}`, with records in worklist order.
    - The assemble digest prints widenedShare and quantizedShare.
    - `--smoke`: 2 keys per category plus their stats arms; contexts {mid}; enemy normal; n 40, n1 20; bosses {6, 26} (26 brings its 2 ablation fields); 2 repeat keys; `--dither-sensitivity` on those 2.

- **Note (P3.3 fix round 2):** the starting kit wins 40/40 at g1 because `Fight.loadout` equips the resolver-used default skills (Jab, Street Barrage, Low Sweep). The phase-1 parity line ("win 21.2%") uses skills {Jab, Brace}. So g1 has no loss for any reachable build, and its `no_coverage` flag is expected.

- [ ] **Step 1: Write the failing test** `tools/tests/phase3_out.luau`.
  - It runs through `run.luau` (`check phase3_out run tools/sim/lune/run.luau tools/tests/phase3_out.luau`).
  - It runs each runner as a child: `process.exec(LUNE, {"run", "tools/sim/lune/run.luau", runner, ...})`, with the repo root as the working directory and every output path relative to the repo root. LUNE comes from the environment or the default path.
  - An optional argument is the path of an itempower runner relative to `tools/tests/`, with ".lua" appended (for mutants). The default is `tools/sim/itempower_run.luau`.
  - Tests:
    - `out_fightmodel_sections`: the keys stamp, settings, roles (normal, boss, mechanic, each with verdict, usable, coef, intercept, xRange and holdout including maeSaturated), support, flaggedStages, flaggedItems, coverage, throughput and sourceHash are present; the bounds in settings equal `FightModel.BOUNDS`.
    - `out_itempower_sections`:
      - every item has a boolean `converged`, contextM, vsBudget (where it has a rarity), speed and autoBlindSkills;
      - every boss has `fields` and turnsInTarget;
      - autoBlind includes both HAKI_BLIND names;
      - settings.dither = 0.10;
      - ditherSensitivity holds both widths for the 2 smoke repeat keys;
      - convergence has widenedShare and quantizedShare, and failed is a list.
    - `out_predictions_written`: `--predict` writes one prediction per catalog key, with finite lnPred and seLn.
    - `out_stamp`: commit matches `^%x+$` with 40 characters; dirty is a boolean; dateUtc is ISO-8601 Z; settings holds the seed table and every n.
    - `out_numbers_finite`: no NaN or infinity in any of the JSON files.
    - `out_shards_assemble_equal`: smoke as `--shard 1/2` and `2/2` and then `--assemble` gives the same keys, in worklist order, and identical m values as one unsharded smoke run.
    - `out_resume_skips_done`: re-running a finished shard measures 0 keys.
    - `out_resume_truncated_line`: after truncating a shard's last line mid-record, a re-run measures exactly that one key.
    - The test deletes its `*-test*` and `.jsonl` files at the end.
- [ ] **Step 2:** Run it. Expected: FAIL (the runners are missing).
- [ ] **Step 3: Implement.** Add the mutants (file `tools/sim/itempower_run.luau`, test `phase3_out.luau`):
  - `assemble_drops_last_shard`: kills `out_shards_assemble_equal`.
  - `resume_ignores_done`: kills `out_resume_skips_done`.

  Add the `phase3_out` entry and the `.gitignore` lines.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS. phase3_out takes about 1-2 minutes.
- [ ] **Step 5:** Commit `git add tools/sim/lune/stamp.luau tools/sim/fightmodel_run.luau tools/sim/itempower_run.luau tools/tests/phase3_out.luau tools/tests/run-lune.sh tools/sim/lune/mutate.luau .gitignore && git commit -m "Phase 3: stamped runners, recorded predictions, resumable shards"`.

### Task P3.8: Studio parity spot-check (small, final before the checkpoint)

**Files:**
- Create: `tools/sim/lune/phase3_parity.lua` (plain Luau: it runs in Lune and in Studio), `tools/tests/golden/phase3_parity.txt`, `tools/sim/out/phase3-parity-studio.txt` (Studio's output, committed)
- Modify: `tools/tests/run-lune.sh` (add `phase3_parity`: `run tools/sim/lune/run.luau tools/sim/lune/phase3_parity.lua check`)

**Interfaces:**
- Consumes: Fight, FightModel and ItemPower through `require("../fight")` and its siblings. Studio's `bundle-lua.js` inlines nested relative requires.
- Produces: the lines below. In `check` mode (Lune only) the script compares its own lines with the golden file and returns `PASS line<i>` / `FAIL line<i>: <got>` per line, then `ALL PASSED` or `<N> FAILED: <names sorted>`. It is exempt from mutants (Global Constraints).

- [ ] **Step 1: Write the script.** It prints exactly these lines:
  1. `anchor: ` followed by the combat.lua result: `Rng.seed(1)` once; 1,000 fresh-state fights of the spec `{skills = {"Jab", "Brace"}}` at g = 1 with maxRounds 300. It must read `anchor: win 21.2% | rounds avg 12.2 (min 11, max 13) | HP left on win 2%`.
  2. Three cells, each with seeds 6,000,000 + j (j = 1..200), undithered, printed as `cell <id>: x=%.6f scale=%.6f wins=%d/200 roundsWin=%d roundsLoss=%d capped=%d`:
     - (a) the mid context with Fruit "Flame Fruit" at g = 18 (the real stage), enemyScale = exp(x/2);
     - (b) the late context at g = 73 (mechanic: Phases + EnergySteriods), damageMult = exp(−x);
     - (c) `rungSpec(20, sampleBuilds(99, 1)[1])` at g = 42 (ExecutionTimer), unscaled.
  3. `measure: m=%.6f lnLo=%.6f lnHi=%.6f steps=%d converged=%s`: `measureCell` of `Fruit:Flame Fruit`, mid context, g = 18, n = 60, n1 = 40 (refStage, dither 0.10).
- [ ] **Step 2:** Run it in Lune (`lune run tools/sim/lune/run.luau tools/sim/lune/phase3_parity.lua`) and write its output to `tools/tests/golden/phase3_parity.txt`. Line 1 must equal the phase-1 anchor exactly; if it does not, stop and investigate before pinning.
- [ ] **Step 3: Studio** (only when no other Studio run is in flight):
  1. Start a playtest.
  2. Run `bash tools/run.sh execute_luau sim/lune/phase3_parity.lua Server`.
  3. Stop the playtest.
  4. Save the output to `tools/sim/out/phase3-parity-studio.txt`.

  Expected: byte-identical to the golden file (all 5 lines).
  - On any difference: stop and report to the controller. The suspect is a Lune shim (`rbx.luau`; re-run `parity.luau`). Do not re-pin the golden file to match Studio unless Lune is shown to be wrong.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: `PASS phase3_parity`.
- [ ] **Step 5:** Commit `git add tools/sim/lune/phase3_parity.lua tools/tests/golden/phase3_parity.txt tools/tests/run-lune.sh tools/sim/out/phase3-parity-studio.txt && git commit -m "Phase 3: Lune vs Studio parity spot-check of fights, features and one measurement"`.

### Task P3.9: Checkpoint 2: full runs, page data, summary

**Files:**
- Create: `tools/sim/checkpoint2.luau`
- Create (outputs, committed): `tools/sim/out/fightmodel-checkpoint2.json`, `tools/sim/out/checkpoint2-predictions.json`, `tools/sim/out/itempower-checkpoint2.json`, `tools/sim/out/checkpoint2.json`, `tools/sim/out/checkpoint2-summary.md`
- Modify: `docs/STATUS.md` (one line in item 11)

**Interfaces:**
- Consumes: everything above.
- Produces the checkpoint-2 inputs. The controller builds the owner's page from `checkpoint2.json` and writes the chat summary from `checkpoint2-summary.md`. This task publishes nothing.
- **Notes from the P3.4 review** (report them in the summary; nothing is changed for them):
  - **A/B build parity.** The split orders cells by (g, family, build index), and every stage has the same builds, so a stage's A half is almost always the odd builds and its B half the even builds. Flags are set on one set of builds and the error is measured on the other, which is a fixed split by build, not a random one per stage.
  - **lossCount 0 only.** Every fit and holdout fighter is a fresh state, so lossCount is 0 and the consecutive-loss cut (lossCount ≥ 5: enemy HP and damage −5% to −15%) is never covered by the fit. Phase-4 players with 5+ losses at a stage are predicted outside what the fit saw.
- `checkpoint2.json` = `{stamp, sources = {fightmodel, predictions, itempower = {file, stamp}}, fightmodel = {roles (metrics, verdicts), flaggedStages, flaggedItems, throughput}, items (compact: key, category, slot, rarity, m, contextM, cells (6 values), skillShare, vsBudget, speed, lightningSpeed, flags), autoBlind, bosses (N, fields, turnsReal, turnsInTarget), violations (robust and significant first, then by gapLn), ruleSummary, ladder, repeatability, ditherSensitivity, convergence (widenedShare, quantizedShare), predictionsVsResults = {per item lnPred, lnM, Δ; correlation; median |Δ|}, provenVsStatistical, parity = {identical, golden, studio}}`.

- [ ] **Step 1:** Check that `git status` is clean in the worktree, then run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 2:** Run `lune run tools/sim/lune/run.luau tools/sim/fightmodel_run.luau --out checkpoint2` (about 9-11 min). Read the digest.
  - **Expected:** every role PASS, including the post-rebirth family's maeUnflagged meeting the role's bound.
  - **A role that FAILs:** do not change the features, the bounds or the sizes in this task. The role is already marked unusable (phase 4 runs real fights there). Continue, and make the summary's first line say so with the numbers.
  - **Sanity check** (reported, not asserted): for 20 holdout builds at 3 stages per role, count how often pWin decreases from one rung to the next (expected 0).
- [ ] **Step 3: Record the predictions** before any measurement: `lune run tools/sim/lune/run.luau tools/sim/itempower_run.luau --out checkpoint2 --predict --fightmodel tools/sim/out/fightmodel-checkpoint2.json` writes `tools/sim/out/checkpoint2-predictions.json` directly.
- [ ] **Step 4: Measured power** (about 45 min on 3 cores):

  ```bash
  for i in 1 2 3; do lune run tools/sim/lune/run.luau tools/sim/itempower_run.luau --out checkpoint2 --shard $i/3 --repeat 20 --dither-sensitivity & done; wait
  lune run tools/sim/lune/run.luau tools/sim/itempower_run.luau --out checkpoint2 --assemble
  ```

  - **Required:** `convergence.failed` is empty after the retry. Otherwise stop and report the keys to the controller (the brief requires convergence for every item).
  - **Report** from the digest: widenedShare (budgeted at 8%; above 15%, say how much the run overran) and quantizedShare.
  - **Report** the dither sensitivity: the median |ln m(0.05) − ln m(0.10)| and |ln m(0.20) − ln m(0.10)| over the 20 repeat keys, against seLn.
  - **Sanity checks** (stop and investigate on any miss):
    - `Style:Brawler` and `Bloodline:Civilian` (the reference items) have m ∈ [0.97, 1.03] in every cell;
    - `Shop:SpeedDemon+5` has |ln m| ≤ 0.03 in every cell;
    - the plain bosses g = 6, 10, 16, 22 have N ∈ [0.95, 1.05];
    - both early cells of `Gear:Battered Cap` have ln m within [ln(95/92) − 0.03, ln(95/92) + 0.01].
  - **Report:** `repeatability.seLn`. The target is ≤ 0.02. If it is larger, the summary says so; significance already uses the measured SE.
- [ ] **Step 5:** Run `lune run tools/sim/lune/run.luau tools/sim/checkpoint2.luau --out checkpoint2`. It writes `checkpoint2.json`, with parity read from the golden file and `phase3-parity-studio.txt`.
- [ ] **Step 6: Write** `tools/sim/out/checkpoint2-summary.md`: plain language, at most about one page, numbers copied from the JSON.
  - (a) **The fight model:**
    - each role's verdict, maeUnflagged, maeSaturated, flaggedShare and turnsMAE, plus the post-rebirth family's maeUnflagged;
    - the flagged stages and items, with the share of phase-4 fights that will run for real;
    - the speedup: predictPrepared/s and predict/s against real fights/s.
  - (b) **Item power:**
    - per category, today's measured rarity medians (Common = 1.00) next to the ladder 1.00/1.08/1.17/1.30/1.45/1.62/1.85;
    - the count of robust and significant violations, and the 10 largest;
    - §4's adjacent rule per group (holds or fails);
    - the over- and under-budget lists (the content-review input);
    - the items with `ignored_stats`, `different_length` or outlier flags;
    - the speed column, listed apart from m;
    - the skill share of fruits and weapons;
    - predictions against results: which items' skills or passives moved m far from the features' estimate.
  - (c) **Bosses:**
    - N per boss, sorted (stated as N² of power);
    - the largest per-field N for each boss (the mechanics that add the most);
    - turnsReal against §7's 10-20 turns.
  - (d) **Caveats:**
    - the auto-blind list: under the resolver's own pick (the AUTO button) these skills never fire, so their items are understated for manual players;
    - item values depend on today's additive pools (contextM differs);
    - gear order is resolved only to about one gear step;
    - m is speed-free by construction;
    - the dither sensitivity, and the items flagged `quantized`.
  - (e) **Proven and statistical**, in one line: proven by construction are the bisection brackets, the CRN identities (reference items, SpeedDemon, plain bosses) and Lune/Studio parity; statistical (with SE) are the m values, holdout MAEs and violation significance.
  - (f) **Parity:** Lune and Studio identical or not.
  - (g) **The defects found** (the notes below), as one line each.
  - (h) **The file paths.**
- [ ] **Step 7: Verify.**
  - Pick five numbers in the summary at random and find each one in the JSON; fix any mismatch.
  - All four stamps show the same clean commit with `dirty = false`.
- [ ] **Step 8:** Add one line to `docs/STATUS.md` item 11: "phase 3 done, checkpoint 2 pending", with the summary path.
- [ ] **Step 9:** Commit `git add tools/sim/checkpoint2.luau tools/sim/out/fightmodel-checkpoint2.json tools/sim/out/checkpoint2-predictions.json tools/sim/out/itempower-checkpoint2.json tools/sim/out/checkpoint2.json tools/sim/out/checkpoint2-summary.md docs/STATUS.md && git commit -m "Checkpoint 2: validated fight model, measured item and boss power, rarity-order and budget lists"`.

---

## Notes for the phase-5 defect list (found while reading; not fixed in phase 3)

1. **Dodge reads the wrong anti-dodge** (CombatResolver ~826-832).
   - `antiDodge` is the player's own `playerStats.AntiDodge`, so the player's anti-dodge lowers the player's own dodge. That stat comes from Observation's +1 per level, item and crew AntiDodgeBonus, and the shop's AntiDodgeMastery.
   - The enemy AntiDodge on 55 stages and `ScalingAntiDodgeBonus` are never read in hit resolution.
   - `session.PlayerAntiDodgeBonus` (from Observation Read) is never read.
   - `Stats.AntiDodgeBonus` is never set by BuildCalculator.
   - The measurement will show anti-dodge items and stacks below ×1.
2. **Player defense has three different definitions.**
   - The code uses Defense/100, linear and capped at 75% (~819).
   - Spec §4 says def/(def + 100).
   - DefaultState's comment says "cap 60%".
3. **Fights have no round limit.** `TakeTurn` never stops, and MAX_ROUNDS is used only by the legacy `resolve`. A stalemate never ends. ActionFight's "Draw" branch is unreachable, because nothing sets Draw.
4. **The resolver's own pick values skills by DamagePercent.**
   - `_MultiHit` skills have DamagePercent 0 (for example Thousand Cuts and Gatling), so they never fire while a damage skill is ready.
   - Neither do utility skills (Brace, Armament Guard, Observation Read).
   - This is what the AUTO button gives.
5. `_applySkillSynergies` counts slots 1-6 whatever UnlockedSlots is, and it takes the first skill definition that matches a shared name.
6. The speed-difference defaults (`Speed or 10`, ~833) disagree with the opener default (`or 100`, ~259).
7. **`initSession` and `processTurn` write into the enemy table they are given.** InitFight passes a shallow copy, but the copy shares the Pattern and Phases subtables. That is safe today only because those are never written.
8. Equipment's CritBonus, SpeedBonus, AntiDodgeBonus, DodgeBonus and DefenseBonus are ignored (already in spec §10). The `ignored_stats` flag lists the affected gear.
9. **Starter fights against patterned enemies are fully deterministic** (crit 0, dodge 0). A loss repeats exactly until the build changes.
10. **Phase bosses never get the ≤30% HP enrage** (CombatResolver ~774 requires `not session.PhasesData`).
11. **ScalingAntiDodge is a no-op**, as a consequence of note 1.
12. **Crew regen wipes RocksEraPower's HP bonus.** RocksEraPower raises the session's max HP by 3% per rebirth (~348-354), but crew regen caps HP at the base `playerStats.MaxHP` (~458-461), so from round 1 the extra HP is gone for any build with crew regen.
13. **Some items heal more per round than the enemy deals.** The dummy fight found builds whose net HP loss per round is negative (skill heals and regeneration above the landed damage); that is why incomingMult is floored at 0.01 of the closed form.

## Smaller options considered (not built)

- Fold `fight.lua` into `fightmodel.lua` (one fewer file; the real-fight runner then lives inside the model module).
- n = 150 per bisection evaluation instead of 300: the review's slopes give SE(ln m) ≤ 0.022 per cell and ≤ 0.009 per item, inside the 0.02 target, and it halves itempower time (≈ 20 min on 3 shards). Not taken, because the dither flattens slopes by an amount not yet measured.
- Measure items in one context instead of three (−67% itempower compute; it loses the contextM robustness rule).
- Reuse one prepared fighter per batch instead of a fresh `CreateState()` per fight (about −30% fight time; the ruling stands).
- Dedupe gear with identical Bonuses (fewer gear measurements; it adds a key-mapping step).
- Skip the stats-only arms (−18% itempower compute; it loses the skills-and-passive share that survives phase 5's stat reset).
- Drop the per-field boss ablation (−178k fights; it loses "which mechanic adds the most").

## Self-review

1. **Spec coverage.**
   - §4 power scalar: P3.2.
   - §4 "speed is a separate threshold check": refStage Speed = 1, the speed column, `itempower_speed_neutral` (P3.5/P3.6).
   - §4 measured power by bisection, with the length ruling: P3.5/P3.6.
   - §4 bosses "effectively N×": P3.5, stated as N², with the ablation.
   - §4 budget flags and rarity order rule: P3.6.
   - §5 ladder: P3.6.
   - §7 boss turns 10-20: BossCell.turnsInTarget.
   - §8 item 7 fightmodel (logistic, validated on fresh fights, bad predictions fall back): P3.3/P3.4/P3.9.
   - §8 item 8 itempower: P3.5/P3.6.
   - §11 CRN, dither, fresh holdout, stated confidence, predictions before the run, stamps, proven against statistical: seed table, Bounds, P3.7, P3.9.
   - The phase-4 interface: P3.4. Studio parity: P3.8.
   - Cross-system checklist: the ladder covers every combat upgrade, all Haki, Physical, rebirths past 10 and Rebirth Boost, Paradise, the shop stacks, VeteranInstinct, up to 4 crew and every item; FIT_SUPPORT catches the rest.
2. **Step scan.** Every test step names its tests and values. Code steps give signatures, and algorithms appear only where the tests don't determine them (rotation order, bisection invariant, holdout selection, binomial flag, hash multiply). The mutants state their intent and the test they kill.
3. **Type consistency.** These names are used identically across tasks: `Spec`, `Fighter`, `Feat` (with `picked`, `regen`, `hazard`, `heal`, `barrier`, `enemyActs`), `Model` (`support`), `Pred`, `Cell` (`lnPred`, `widened`, `quantized`), `BossCell` (`fields`), `BIN_HI`, `rebirthHybridSpec`, `Entry`, `Item` (`contextM`, `vsBudget`, `autoBlindSkills`), roles normal/boss/mechanic/special, the stage index `g` (string keys in maps), `FightModel.BOUNDS`, `FIT_SUPPORT` and `SOURCE_FILES`.
4. **Review Focus.** Each of the 5 lines has its test in its owning task.
5. **Proportion.** The plan holds signatures, values and tests. No function body is written out, except the formulas the code itself fixes.

## Open questions for the reviewer

1. **Normal-stage bins stay [−1.5, 1.5).** A normal stage with a mechanic (regen, an execution timer, a miss chance) whose 50% point sits beyond x = 1.5, even after the regen and hazard features, gets fit cells that are all losses. It is flagged `no_coverage` and runs for real in phase 4. Boss and mechanic stages now reach 3.0.
2. **The sustain, regen and hazard features are first-order averages:**
   - heals are not capped at MaxHP;
   - the barrier is counted once and ignores hazards;
   - the aura skip ignores stun immunity;
   - gas fields that appear only in phases are left out.

   They are fixed before the fit by design, so a misfit shows up as flags, not as feature changes. Does any of them look wrong enough to change now?
3. **Resolved (review round 3):** the post-rebirth family is pooled into the role metrics and must also meet the role's maeUnflagged bound on its own.
4. **FIT_SUPPORT caps** (rebirths 12, physical 51, haki 25/20/25). Phase-4 players beyond them get `unseen_system` and run for real. Long-lived simulated players may cross rebirth 12; is that the intended trade-off?
5. **The crew α of 0.001** is a fixed tenfold cut by cell share, not computed per item. Gear items sit in slightly fewer cells than rolled items but keep α = 0.01.
