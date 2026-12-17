# Economy Overhaul, Phase 5: Economy module and server rewrite (lean, one-week design)

> **For implementer agents.** Read `docs/superpowers/agent-context.md`, `docs/superpowers/STATE.md`, then `docs/superpowers/phase5-codemap.md` (line numbers approximate; re-grep). Spec: `docs/superpowers/specs/2026-10-25-economy-design.md` ("§n"). **STATE.md's owner decisions override the spec:** one-week game, offline 50%, rebirth keeps training, record-based points, New World after 3 rebirths, no momentum (dropped by P5.0c).
> Numbers: `tools/sim/designs/week.json` first, then spec §14, then `.superpowers/sdd/2026-10-25-economy-overhaul/task-P5.0c-report.md`. Phase 5 builds rules; phase 6 tunes values. Never tune here.

**Goal:** every reward, price, enemy and power number on the server reads one pure module, `Economy`, built to the confirmed design; the simulator runs the new rules; one stamped run is compared with the paper model.

**Already done (don't re-plan):** Rewards choke point + `rewards_guard`; server-decided first clears once per save (`Story.BestStageEver`, `Combat.PaysFirst`); New World server gate; `run-lune.sh --only/--changed`; simulator `--knobs`.

## Global rules (every task)

- **Lean process.** One implementer per task; only REVIEW tasks get a reviewer (Opus). At most **one fix round** per task; findings come back in one batch; minors are parked as one ledger line each (`.superpowers/sdd/2026-10-25-economy-overhaul/progress.md`).
- **Golden replay** = suite `parity` vs `tools/tests/golden/replay.txt` (pin today `b257897f662dea39`). **Plumbing steps** (refactors, lookup maps, moved constants) prove themselves with an **unchanged** pin and are committed alone. **Design steps** re-pin **once per task**, in its last commit, with the commit-message line `Golden re-pin <old> -> <new>: <reason>` (same line in the ledger). A re-pin without a reason is a review blocker.
- **Tests.** `bash tools/tests/run-lune.sh --changed` while working; full `bash tools/tests/run-lune.sh` (0 FAIL) at task end, summary pasted in the report. A moved line that breaks a `tools/sim/lune/mutate.luau` find string: retarget it with the same effect; never delete a mutant without a stated reason.
- **Live safety.** Never read or write the owner's real save (fresh `CreateState()`, no DataStore/web calls). No live publish, no merge to master; the controller merges task branches into `economy-overhaul`. No Studio (the owner's playtest is the Studio check).
- **Server authority.** No amount, flag or duration from the client. Every currency write goes through `Rewards`.
- **Report** `task-5.x-report.md` in the ledger folder: status, commit, tests, re-pin line, parked minors, defects closed by number.
- **Paper-only knobs.** 5.1 makes `progression_run.luau` print and stamp `paper-only: <paths>` for each week.json knob the game code doesn't read yet (realism gap 1). Each later task deletes its knobs from that list; it is empty after 5.5.
- **Model tier.** Sonnet for mechanical tasks; Opus for 5.2, 5.3, 5.6 and the three reviews.

Paths: `SS` = `src/ServerScriptService/Server`, `RS` = `src/ReplicatedStorage`, `CL` = `src/StarterPlayer/StarterPlayerScripts/Client`.

## Order (parallel inside a wave, each task in its own worktree from `economy-overhaul`)

| wave | tasks | after merge |
|---|---|---|
| 1 | 5.1 | |
| 2 | 5.2a, 5.4a | |
| 3 | 5.2b, 5.4b | REVIEW A (5.2), REVIEW B (5.4) |
| 4 | 5.3, 5.6 | |
| 5 | 5.5a, 5.5b | REVIEW C (5.6 + 5.5b Robux parts) |
| 6 | 5.7, 5.8a | |
| 7 | 5.8b | owner playtest |

Hot spots: `BuildCalculator.lua` (5.2 owns `applyBuildBonuses` + helpers; 5.4b owns `rollFishCatch`/`grantFishCatch`); `ActionFight.lua` (5.3 owns enemy setup + turn limit; 5.4b owns win-block amounts). The controller merges in wave order.

---

## 5.1 Economy module (Sonnet, ~1.5 h)

**Files.** New `RS/Shared/Economy.lua`, `tools/tests/economy_rules.luau`. Changed `tools/tests/run-lune.sh` (suite + `CHANGED_TABLE` row: Economy.lua runs everything), `tools/sim/progression_run.luau` (paper-only print).

**Interfaces** (pure: no state writes, no `os.time`/`math.random`).
- `Economy.K`: a literal knob table, each value commented with its source:
  - nominal: `I0 = 5` Beli/s, `g = 2.6` (§14).
  - `rebirth`: `mult 1.3`, `prestige 3`, `paradiseMult 1.15`, `skipMargin 2`, `pointsPerNewStage 4`, `rerollsPerCategory 5` (week.json; rerolls from today's code); `gates = {33, 49, 67}` minimum best-ever global stage for rebirths 1-3 (P5.0c, PROVISIONAL); `gateNewFloors 10` and `floorsPerRecord 5` (PROVISIONAL).
  - `offline`: free 0.5 / 4 h, vip 0.6 / 8 h, vipPlus 0.75 / 12 h; `afkPay 1` (week.json).
  - `timeOnlyCap` per UTC day: gems 30, Bloodline rolls 2, BP XP 12000 = 1 tier (§14, PROVISIONAL).
  - `sources` (seconds of income): fish cast 4, stage first 180 / repeat 20, boss first 900, floor `60·(1+0.05·floor)`, crew 1/3/8 h → 720/2400/4320, daily streak N×600 (§14).
  - `prices` (minutes): upgrade L1 0.5 to max ~180; gear Common 5, Uncommon 10, Rare 20, Epic 40, Legendary 90, Mythical 180; restock 600 s; Beli pack 120 (§14).
  - `rarityBudget` 1.00/1.08/1.17/1.30/1.45/1.62/1.85; `gearBudget` 1.00/1.04/1.08/1.12/1.18/1.25 (§4 endpoints; middle steps PROVISIONAL).
  - `caps` crit 0.65, critMult 1.75, dodge 0.55, defense 0.75; `maxRounds 40` (PROVISIONAL).
  - `gacha`: weights 44/28/17.5/8/2.0/0.45/0.05 per category; hard pity Legendary 50, Mythical 260, Secret 3000; luck `1 + 2·(dry/hardPity)^2`; 10 gems per roll (§14).
  - `determination` +4%/loss, +8% per quarter of target, cap +50%; `start` dmg 25, hp 250, crit 0.05, speed 100; `onboarding` (§14 first session); `bands` wall targets 5 min / 20 min / 1 session / 0.5 day (week.json); `rebirthShop` (filled in 5.5b).
- `stageIndex(arcIdx, stageId) -> 1..93`, `arcOf(index)`; `arcProgress(state)` = global index of the highest stage cleared this run, 0 on a fresh run (replaces 7 inline boss counts).
- `income(p) -> Beli/s` = `I0·g^(arc-1)`, log-interpolated by stage inside the arc. `price(minutes, p) = roundPrice(minutes·60·income(p))`; `roundPrice` keeps 2 significant digits, minimum 10.
- `rarityBudget(r)`, `gearBudget(r)`, `capStat(name, v)`, `defenseReduction(def) = min(def/(def+100), caps.defense)`, `power(stats)` = EDPS·EHP per §4.
- `legacy(rebirths, paradise) = mult^min(n, prestige) · (paradise and 1.15 or 1)`; `offlinePay(rate, awaySec, tier)`; `timeOnlyRemaining(state, kind, day)`; `determination(losses, stuckSec, targetSec)`.
- Stubs filled later: `stageThreat`/`floorThreat` (5.3), `jobRate`/`incomeMults` (5.4a), `upgradeCost`/`bestUpgrade` (5.5b), `rollWeights`/`itemOdds` (5.6).

**Tests `economy_rules.luau`:** `income_monotone` (1..93); `income_leak_g` (price/income ratios identical at g 1.8 and 2.2); `round_price_2sig` (`roundPrice(12345) == 12000`), `min_shown_10`; `below_1e15` (24 h income and max prices at stage 93); `budget_ladder_strict` (all-Mythical/all-Epic = 2.41 ±0.01); `caps_hold` (`defenseReduction(1e9) == 0.75`); `legacy_stops_at_prestige` (`legacy(5) == legacy(3)`); `offline_rates` (free, 10 h away = `0.5·4 h`); `determination_matches_model` (5 points = `Model.determination` within 1e-9); `knobs_match_week` (every mirrored week.json key equal).

**Closes:** none (foundation). **Golden:** unchanged. **Sim/ledger:** the paper-only print only. **Done:** green, pin unchanged, `paper-only:` lists every week.json knob.

## 5.2 Power (Opus; REVIEW A after 5.2b)

### 5.2a Combat math, caps, lookup map (~2 h)

**Files.** `SS/BuildCalculator.lua` (`_applySkillSynergies` ~l.515, `_applyCrewBonuses`), `src/ServerStorage/CombatResolver.lua` (defense ~l.660/736/819, dodge ~l.825-840, crew regen), `RS/Shared/GameConstants.lua` (caps alias `Economy.K.caps`), new `tools/tests/power_rules.luau`.

**Steps.**
1. **Plumbing commit, pin unchanged:** a name→skill map built once at module load replaces the 308-skill scan per slot in `_applySkillSynergies`. Report `applyBuildBonuses` time before/after (target ~2x).
2. Caps in one place: CombatResolver and BuildCalculator read `Economy.capStat`; state stores the capped values the pages show.
3. Defense = `Economy.defenseReduction(def)`, not linear `Defense/100` (12).
4. Effective dodge = `capStat(dodge) − attacker.AntiDodge`, floor 0, both directions; never the defender's own anti-dodge (11, 17). Speed penalty unchanged.
5. Crew regen caps HP at the boosted MaxHP, not base (35).

**Tests (`power_rules.luau`):** `synergy_map_same` (50 seeded builds equal the old scan, kept as a test-only reference); `defense_formula` (def 100 → 0.5; 1e6 → 0.75); `dodge_reads_enemy_antidodge` (0.30 vs enemy 0.10 → 0.20 over 10k seeded attacks ±1%; own anti-dodge no effect); `regen_respects_boosted_hp`; `pages_show_capped` (state Dodge ≤ 0.55).

**Closes:** 11, 12, 17, 35; 9 "caps only in combat". **Golden:** re-pin at the end (defense/dodge formula).

### 5.2b Build × Training × Legacy (~3 h)

**Files.** `SS/BuildCalculator.lua` (`applyBuildBonuses` l.545; training l.221, Haki l.230, build l.247, upgrades l.274, equipment l.393, `_applyRebirthAndFinal` l.416), `SS/DataService.lua` (~l.203 strip), `tools/tests/power_rules.luau`.

**Rules.**
- `Damage = start.dmg · Build · Training · Legacy` (HP the same). Secondary stats stay additive inside caps.
- **Build (rarity ladder):** each rolled slot contributes power `rarityBudget(r)`, split by the item's authored DMG share `s = dmg/(dmg+hp)`: DMG ×`budget^s`, HP ×`budget^(1−s)`; slots multiply. Gear the same with `gearBudget`, and **every gear stat counts** (CritBonus, SpeedBonus, AntiDodgeBonus, inside caps). Skills and passives unchanged; measured-power outliers go to the content review.
- **Training** compounds per level `(1+k)`, reproducing `tools/sim/model.lua`'s training rule (read `Model.tierChain` and how lnTrain is formed); Physical and Haki follow the model's form.
- **Legacy** = `Economy.legacy`. Remove the halving after 10 and the additive per-rebirth Beli/XP/Bounty/HP (income is the curve).
- Rebirth Shop DMG/HP stacks become separate `(1+0.05n)` multipliers (as the model does); secondary stacks stay additive.
- Delete dead `_StaminaMult` and `_EquipLuck` (and the DataService strip). `_JobSpeedMult`/`_CrewSpeedMult` are wired in 5.5b.

**Corrections (2026-12-06, from the 5.2 brainstorm; PROVISIONAL, each one line to change; reasons in the ledger):**
- The rarity budget is **per axis**, as `tools/sim/model.lua` and §4 have it: DMG ×`budget^(2s)`, HP ×`budget^(2(1−s))`. The wording above (`budget^s`, `budget^(1−s)`) gives half the model's log-power per slot. "Stat power" in the tests = `sqrt(dmgMult·hpMult)`. Put the split in a shared pure `Economy.itemMults` so client cards can show it (5.8a).
- `Economy.K.gearBudget` takes the model's geometric ladder `1.25^((i−1)/5)`; the rounded middle steps fail a parity test.
- Physical and Haki compound per level at today's first-level size (Physical DMG 1.04 / HP 1.03, Armament DMG 1.06, Conqueror DMG 1.10 / HP 1.05) as knobs in `Economy.K.training`.
- The base stays `DefaultState` 50/500 here. **5.3 flips it to `K.start` (25/250, crit 5%) in the same commit as the enemy table** (Marine Grunt is HP 800 / DMG 45 today; 25/250 before the new enemies makes fight 1 unwinnable). So "fight 1 won 100%" is reported as measured here and enforced by 5.3.
- Crew DMG/HP become their own multiplier `(1 + sum)`. `applyBuildBonuses` returns the unrounded DMG and HP multipliers for the parity test.
- Not removed: the upgrade rows Rebirth Boost, Equipment Luck, Crew Stamina (dead, but `tools/sim/fightmodel.lua`'s fit lists them); `RebirthRules.Multipliers` (5.5a and the client still read it).

**Tests (+`power_rules.luau`):** `rarity_order_by_construction` (each item's stat power = its budget within 1e-9); `build_spread` (all-Mythical/all-Epic 2.41); `gear_stats_count` (+5% crit gear → +0.05 up to cap); `power_matches_model` (3 states, ln power = model within 1e-6); `legacy_no_halving`; `upgrade_compounds` (Combat Manual L10 = 1.04^10).

**Closes:** 9 "gear stats ignored", "half after 10", "unused multipliers" (Stamina, EquipLuck); §10 "item power ignores rarity order". **Golden:** re-pin (power formula). **Sim:** `Behavior.powerAlpha`/`_levelMap` unchanged; `FightModel.features` must still run (`progression_smoke` green). **Done:** green; `applyBuildBonuses` ≥ 1.5x faster than before 5.2a; fight 1 won 100% on a day-1 smoke run (owner: fight 1 can never be lost; report it).

**REVIEW A (Opus, 5.2a + 5.2b diff):** agent-context checklist 1, 4 and 7; the model-parity test is real, not tautological; no client-supplied stat; caps identical in pages and fights.

## 5.3 Enemies, Determination, round limit (Opus, ~3 h)

**Files.** New `tools/sim/stage_table.luau` and generated `RS/Data/StageThreat.lua`; `RS/Shared/Economy.lua`; `SS/Actions/ActionFight.lua` (`InitFight` enemy setup ~l.27-132, `TakeTurn` l.147); `SS/Actions/ActionDungeon.lua` (`InitDungeonFight` l.270-313, delete `ARC_SCALING`); `src/ServerStorage/CombatResolver.lua` (hidden "easier after 5 losses" ~l.356, removed); `SS/ServerTick.lua`; `RS/Data/DefaultState.lua` (`Story.Wall`); new `tools/tests/enemy_rules.luau`.

**Interfaces.**
- `stage_table.luau --knobs tools/sim/designs/week.json --owner-override [--print]` runs `Model.anchorTimeline` + `Model.threats` and writes `StageThreat.lua` (header: knob hash, "generated, do not edit"; one threat per global stage). `--print` shows stage, role, threat, first/repeat reward, target time (§8.11).
- `Economy.stageThreat(i)` reads the table. `Economy.floorThreat(dungeonId, floor)` continues the same curve from the dungeon's entry stage at `1/floorsPerStage` stages per floor (knob, PROVISIONAL 2), extrapolating past stage 93 at the last arc's mean log-slope: smooth and endless.
- Enemy stats keep the authored ratio `ρ = hp/dmg` with `HP·DMG = threat`: `HP = sqrt(threat·ρ)`, `DMG = sqrt(threat/ρ)`; speed and mechanics as authored. Special stages (NoWinRounds, phases, execution timers; listed in `Economy.K.specialStages`) keep authored stats.
- **Determination:** `Story.Wall = {Key, Losses, OnlineSec}` set on the first boss loss; `ServerTick.step` adds online seconds while set; `Economy.determination` multiplies player DMG/HP against that boss; reset on kill; the fight result carries `Determination` for the chip.
- **Round limit:** `TakeTurn` ends at `K.maxRounds` as a loss (NoWinRounds stages: a win) (13, 37).

**Tests `enemy_rules.luau`:** `table_matches_model` (93 rows = `Model.threats` within 1e-9); `no_uneven_jumps` (neighbour ratios inside the model's bounds); `floor_threat_smooth_endless` (floors 1..500 strictly increasing, no step above the max stage step); `hp_dmg_product`; `specials_untouched`; `determination_zero_before_target`, `determination_cap_050`, `determination_resets_on_kill`; `round_limit_ends` (heal-forever build vs boss → loss at round 40); `fight1_always_won` (owner rule: fight 1 can NEVER be lost. 2,000 seeded fight-1s at `K.start`: 100% won in 3-4 turns, the player ends with some HP lost; plus a worst-case check: the enemy hits every turn with max damage and every player hit misses or rolls minimum, and the player still wins).

**Closes:** 13, 37; §10 "boss threat grows unevenly", dungeon comments vs code. **Golden:** re-pin (anchored enemies). **Sim:** none removed from paper-only; FightModel refit is phase 6 (note holdout drift). **Done:** green; first 10 and last 5 table rows in the report.

## 5.4 Income on server time (Sonnet; REVIEW B after 5.4b)

### 5.4a Job pay, offline, time-only cap, client trust (~3 h)

**Files.** `SS/ServerTick.lua` (`step` l.271, `onLogin` l.37), `SS/ServerMain.server.lua` (real `dt` from `Clock.now()` deltas, never a literal 1), `SS/Actions/ActionTrain.lua` (TrainingSync l.11), `SS/Actions/ActionJobs.lua`, `SS/ActionRouter.lua`, `SS/DataService.lua`, `RS/Data/DefaultState.lua`, `tools/tests/timestep.lua`, `tools/tests/known-failures.txt`, `tools/tests/run-lune.sh` (timestep becomes `check`), new `tools/tests/income_rules.luau`.

**Rules.**
- **One job formula:** `Economy.jobRate(state) = income(arcProgress) · incomeMults(state, source)`. `incomeMults` is the single helper for BeliMult, the 2x pass, events and JE1/JE2 (wired in 5.5b). Pay is continuous in `ServerTick.step` by `dt`, AFK included; Beli is fractional internally. `StartJob`'s switch payout and `ClaimJob` call the same function.
- **Training/Haki XP** accrue in `ServerTick.step` by server `dt`. TrainingSync keeps only the training-type switch and ignores `DeltaTime` (2, 3; a NaN guard stays in the router). Pay no longer needs syncs (20, 21, 25); a lost auto-run also clears `Combat.IsDungeon` (25). Passive Bounty is removed.
- Per-call counters become second accumulators: Bloodline timer, gem tick, auto-fish, auto-upgrade (1, 30). A long step across UTC midnight books each side to its own day (8).
- **Offline** = `Economy.offlinePay(jobRate without events, away, tier)`, capped in seconds, not `Reward×3600` (28). `_offlinePayload`/`_returnGift` are cleared after the client acknowledges them and never saved (4).
- **Time-only cap:** playtime gems, Bloodline timer rolls and auto-job BP XP go through `Economy.timeOnlyRemaining`; action rewards are uncapped.
- Gem progress is saved (22); a playtime tier is claimable once per UTC day across rejoins (24); `Training.XPPerSecond` has one meaning, the server rate (5).

**Tests:** `timestep.lua`: the 6 pinned failures pass; the pin is removed and the passive-Bounty case deleted with the feature. `income_rules.luau`: `step_3600x1_eq_1x3600` (Beli, XP, gems, Bloodline; rel 1e-9); `sync_deltatime_ignored` (1e9, −5, NaN change nothing); `pay_continues_in_dungeon`; `offline_free_4h_50`, `offline_vip_8h_60`, `offline_vipplus_12h_75`; `time_only_cap_30_gems`; `midnight_split`; `gem_progress_saved`; `payload_not_saved`; `one_job_formula` (switch, ClaimJob and step pay equal for equal seconds); `xp_carry_long_step`, `observation_conqueror_step`, `fast_bloodline_step`, `mults_not_one` (10).

**Closes:** 1, 2, 3, 4, 5 (server), 8, 10, 20, 21, 22, 24, 25, 28, 30; 9 "three job formulas", "client-sync income"; §10 "AFK-scaled rewards", "offline ignores arc/events", "payouts round down". **Golden:** re-pin (server-time pay). **Sim:** `progression.lua` stops relying on TrainingSync for pay; `ledger.lua` `LABEL_OF` gains `job:tick`, `offline`, `timeOnly:*`. Paper-only: remove `sources.offlineRate`, `sources.offlineCapH`, `sources.afkPay`. **Done:** green, timestep unpinned, a 2-day smoke ledger balances.

### 5.4b Sources through Economy (~2.5 h)

**Files.** `SS/BuildCalculator.lua` (`rollFishCatch` l.136, `grantFishCatch` l.169), `SS/Actions/ActionFishing.lua`, `SS/Actions/ActionFight.lua` (win-block amounts only), `SS/Actions/ActionDungeon.lua` (`onDungeonFightEnd`, `getMilestone`), `SS/Actions/ActionCrew.lua`, `SS/Actions/ActionDaily.lua`, `SS/EventService.lua`, `RS/Data/Progression.lua`, new `tools/tests/sources_rules.luau`.

**Rules.** Every amount = `seconds · Economy.income(p) · incomeMults(state, source)` with `K.sources`:
- **Fishing:** the catch table is rescaled to a 4 s mean, a ≥10x catch ~1 in 300 and ≥50x ~1 in 3,000; mults and events apply; `2^arcs` is gone.
- **Story** first 180 s, repeat 20 s; boss first 900 s plus Bounty.
- **Dungeon floor** `60·(1+0.05·floor)` s; Bounty uses `_BountyMult`; Giant Kingdom reachable (arc name fixed); `dungeon_weekend` read.
- **Crew** 720/2400/4320 s; fee after the already-deployed check (27); Sniper RerollReward added; crew equipment can drop from missions.
- **Daily streak** day N: N rolls per category + N×600 s. **BP XP:** action amounts unchanged.

**Tests `sources_rules.luau`:** `fish_mean_4s` (10k seeded casts ±3%), `fish_jackpot_rates` (±30%); `stage_first_180_repeat_20`, `boss_900`, `floor_formula`, `crew_durations`, `daily_day_n`; `no_side_source_above_job` (fishing EV/s ≤ job rate at stages 1, 40, 93); `mults_uniform` (2x pass doubles every source); `leak_g` (seconds identical at g 1.8/2.2); `dungeon_bounty_mult`, `giant_kingdom_reachable`, `crew_fee_after_check`.

**Closes:** 27; 9 "fishing ignores multipliers"; §10 dungeon and crew bullets. **Golden:** re-pin (source amounts). **Sim:** ledger labels for renamed sources; `Behavior.fishEV` reads the new table. **Done:** green.

**REVIEW B (Opus, 5.4a + 5.4b):** checklist 2, 3, 5 and 8: AFK vs offline vs active, the cap, events, every timer time-step safe, no client amount anywhere.

## 5.5 Rebirth and prices (Sonnet; 5.5b's Robux parts go to REVIEW C)

### 5.5a Rebirth, records, skip (~3 h)

**Files.** `SS/Actions/ActionRebirth.lua` (`Rebirth` l.10, `ParadiseRebirth` l.190), `RS/Data/Progression.lua` (`RebirthRules`, `ParadiseRebirthRules`, T2 upgrade list), `SS/Actions/ActionFight.lua` (new `SkipStages`, records), `SS/Actions/ActionDungeon.lua` (depth records), `SS/ActionRouter.lua` (register `SkipStages`), `RS/Data/DefaultState.lua` (`Rebirth.PendingPoints`, `Rebirth.RecordsSince`), new `tools/tests/rebirth_rules.luau`.

**Rules.**
- **Keeps** everything kept today plus Training, Physical, Haki, **all** upgrade tiers, crew missions in flight (7) and Bounty (PROVISIONAL). An active dungeon run is settled (Accumulated rewards granted) before the reset (7).
- **Resets** Beli and `Story.Progress`; jobs follow the story; `BestStageEver` is kept. T2/T3 unlocks count best-ever bosses, not the current run.
- **Gives** `Economy.legacy` (x1.3 up to prestige 3, then credits only), +5 rerolls per category (+1 RerollFortune), and banked points: `PendingPoints` +4 per new best-ever stage and +4 per `floorsPerRecord` new deepest floors (summed over dungeons). Remove `10×N` credits, `NeedBeli`/`NeedBounty` and the T2 "Rebirth Credit Boost" upgrade; clean up the parked `{Currency=..}`/`{Rerolls=..}` wrappers.
- **Gate:** rebirth n needs best-ever ≥ `gates[n]` and ≥ 1 new record since the last rebirth; past gate 3 or the story cap, `gateNewFloors` new deepest floors.
- **Paradise Rebirth** needs the arc-13 boss and ≥ 3 rebirths; the 50M Bounty check goes (PROVISIONAL).
- **Skip:** `SkipStages {UpTo}` clears stages in order while `index ≤ BestStageEver` and `Economy.power(player) ≥ skipMargin · stageThreat(index)`, then stops. Each skipped stage pays the repeat reward (20 s), never first clear, and sets the flags a win sets (boss, job unlock). Below the margin the player fights normally.

**Tests `rebirth_rules.luau`:** `keeps_training_exactly` (every line level and XP); `resets_beli_story`, `best_stage_kept`, `rerolls_plus5`, `legacy_x13_to_3`; `points_only_new_records` (replaying 1..40 after a rebirth adds 0; stage 41 adds 4); `floor_points`; `gate_refuses_below`; `skip_loop_exploit_dead` (rebirth → skip → rebirth refused, 0 points); `skip_needs_2x`, `skip_pays_repeat_only`, `skip_boss_unlocks_job`; `crew_missions_survive`, `dungeon_run_settled`, `paradise_needs_3`.

**Closes:** 7; 9 "half after 10" (rest); §10 rebirth bullets. **Golden:** re-pin (rebirth rules). **Sim:** `ledger.lua` maps `SkipStages` to `fight:repeat`; behaviour is taught in 5.8b. Paper-only: remove `rebirth.*`. **Done:** green; 2-day smoke ledger balances.

### 5.5b Prices and shops (~2 h)

**Files.** `SS/Actions/ActionUpgrades.lua` (l.50/58), `SS/BuildCalculator.lua` (`generateShopSlots` ~l.795, `SHOP_RARITY_PRICE`), `SS/Actions/ActionShop.lua`, `SS/ServerTick.lua` (per-player restock, AutoUpgrade l.318-350), `SS/Actions/ActionRebirthShop.lua`, `SS/Actions/ActionGemShop.lua`, `SS/MarketplaceHandler.lua`, `RS/Data/Monetization.lua`, `SS/Actions/ActionMisc.lua` (BP premium), new `tools/tests/prices_rules.luau`.

**Rules.**
- **Upgrades:** `Economy.upgradeCost(line, level, p)` in income-minutes, L1 0.5 min to max ~180 min, the same growth as `Model.tierChain`. `Economy.bestUpgrade(state)` (most power per Beli) drives the page highlight and AutoUpgrade.
- **Gear shop:** `price(gearMin[r], p)`; per-player restock every 600 s in `ServerTick.step` (6).
- **Rebirth Shop** prices move into `Economy.K.rebirthShop`: GemPack, JE1, VeteranInstinct, LuckyFisher 50; BountyHunter, FishAutoCast 60; JE2 100; RerollFortune, CrewMaster, HakiProdigy 150; AutoUpgrade 200; **KeepT1Upgrades removed**; stacks unchanged. Wire JE1/JE2 (job pay ×1.10/×1.25 via `incomeMults`) and CrewMaster (mission time ×0.75). AutoUpgrade gets an on/off toggle (33).
- **Robux/gems:** Beli pack = `price(120, p)`; gems cannot buy game passes (pass entries removed; 32, 34); gem Skip Tier refused at MaxTier and auto-claims; the VIP/VIP+ XP claim is removed from the Monetization text (PROVISIONAL: removed, not built); BP Premium bought mid-session applies at once (19).

**Tests `prices_rules.luau`:** `upgrade_cost_matches_model` (3 levels, 1e-9 before rounding), `price_rises_with_level`; `gear_prices_minutes`, `restock_per_player`; `rebirth_shop_prices`, `no_keep_t1`, `je_wired`, `crewmaster_wired`, `autoupgrade_toggle_off_spends_nothing`, `best_value_highlight`; `gems_no_passes`, `skip_tier_capped`, `beli_pack_2h`, `bp_premium_immediate`.

**Closes:** 6, 19, 32, 33, 34; 9 "gem Skip Tier", "VIP XP", "JobEfficiency/CrewMaster unused"; §10 "highlight picks cheapest". **Golden:** re-pin (prices). **Sim:** `Behavior.cheapestUpgrade` → `Economy.bestUpgrade` (gap 4, buy order); the gem policy loses passes. Paper-only must now be empty. **Done:** green; `paper-only:` prints nothing.

## 5.6 Gacha (Opus, ~3 h; REVIEW C)

**Files.** `RS/Shared/Economy.lua` (`rollWeights`, `itemOdds`), `SS/BuildCalculator.lua` (`getLuckLevel` l.698, `rollWithLuck` l.717), `SS/Actions/ActionReroll.lua` (pity l.79-135), `RS/Data/Pools.lua` (`RarityRates`/`LuckLevels` go; weights in `K.gacha[cat]`), `SS/ServerMain.server.lua` (policy lookup at join), `SS/Actions/ActionMisc.lua` (`RedeemCode` deleted), `CL/RerollsView.lua`, `CL/RobuxView.lua` (odds panel), `tools/sim/lune/rbx.luau` (`PolicyService:GetPolicyInfoForPlayerAsync` stub → `{ArePaidRandomItemsRestricted = false}`, settable per test), new `tools/tests/gacha_rules.luau`.

**Rules.**
- Weights per category (all four start at the §14 base). Per-category `dry[tier]` counters drive luck `1 + 2·(dry/hardPity)^2` on Legendary/Mythical/Secret, then the table is renormalised.
- **Reset rule:** a hit resets its own tier and every lower tier. Counters survive rebirth (PROVISIONAL).
- **Hard pity** 50/260/3000, never downgrading a natural higher roll (18); a multi-roll counts N.
- `itemOdds(cat, dry)` gives per-item percentages summing to exactly 100.00 (largest remainder at 0.01); the server rolls from the same weights.
- **Paid rolls** (gem rolls, Robux reroll products) show `itemOdds` with current luck before every purchase. The server refuses paid rolls when `ArePaidRandomItemsRestricted` (cached at join; a failed call counts as restricted). Free rolls are unaffected.
- Promo codes deleted: `RedeemCode`, TESTING/GAMBLE/FERNA (23, 26).

**Tests `gacha_rules.luau`:** `weights_sum_100`, `luck_formula`, `reset_rule`, `pity_exact_50_260_3000`, `pity_never_downgrades`, `multi_counts_n`; `odds_sum_exact_100`, `odds_equal_roll_weights`; `wait_matches_model` (exact mean Mythical wait = `Model.gacha` within 1e-6); `restricted_blocks_paid_only`, `policy_error_is_restricted`, `redeem_code_gone`; `client_shows_odds_before_paid` (static check: RerollsView/RobuxView call `Economy.itemOdds` on the paid path).

**Closes:** 18, 23, 26; 9 "luck never resets", "one shared table", "Mythical quarter boost", "paid random items without odds". **Golden:** re-pin (gacha rules). **Sim:** `rbx.luau` PolicyService stub; behaviour and ledger unchanged. **Done:** green.

**REVIEW C (Opus, 5.6 + 5.5b's MarketplaceHandler, Monetization, gem shop and BP premium changes):** Roblox paid-random-item policy (per-item odds before purchase, regional block), receipt idempotence unchanged, no pass buyable with gems, checklist 2 and 3.

## 5.7 Onboarding (Sonnet, ~1.5 h)

**Files.** `SS/Actions/ActionMisc.lua` (`CompleteTutorial` l.75 grants nothing), `SS/Actions/ActionFight.lua`, `ActionUpgrades.lua`, `ActionReroll.lua`, `ActionFishing.lua` (first-action rewards), `RS/Data/DefaultState.lua` (`Onboarding = {Done = {}, FunnelStep = 0}`), `SS/AnalyticsService.lua` (`funnelStep(player, state, step, name)`), `CL/Tutorial.lua` (Skip button), `tools/sim/lune/rbx.luau` (AnalyticsService stub recording `LogOnboardingFunnelStepEvent(player, step, stepName)`), new `tools/tests/onboarding_rules.luau`.

**Rules.**
- §14 values from `K.onboarding`: fight 1 pays 100 Beli; the first upgrade costs 60 Beli for +20% DMG; first fish 40 Beli; first boss 1,500 Beli with an "Income x2.6" toast built from `g`.
- First Fruit roll guaranteed Rare+, first Style/Weapon/Bloodline Uncommon+; ~10 rolls from actions in the first 10 min.
- Rewards attach to first actions (server flags `Onboarding.Done[...]`). The tutorial is skippable and pays nothing, which removes the client-trusted grant.
- **Funnel steps,** once each and in order, via Roblox `AnalyticsService:LogOnboardingFunnelStepEvent`: 1 joined, 2 first hit, 3 first fight won, 4 first upgrade, 5 first fish, 6 first roll, 7 first new skill used, 8 first boss, 9 arc 1 done. Economy/progression events stay deferred.

**Tests `onboarding_rules.luau`:** `tutorial_grants_nothing`; `skip_equals_play` (same actions give the same currency with or without the tutorial); `first_rewards_once`; `first_fruit_rare_plus`; `funnel_once_in_order`; `fight1_pays_100`.

**Closes:** 15 (start crit 5% removes determinism); §10 "client-trusted CompleteTutorial", "custom-only analytics" (funnel part). **Golden:** re-pin (onboarding values). **Sim:** the behaviour's tutorial step stops expecting the 150K grant. **Done:** green.

## 5.8 Close-out

### 5.8a Client pages and remaining defects (Sonnet, ~3 h)

**Files.** The ~25 client sites in `phase5-codemap.md` "Client pages that copy server formulas": `CL/TickLoop.lua`, `LiveUpdaters`, `JobsView`, `ShopView`, `UpgradesView`, `FishingView`, `DailyView`, `CrewView`, `DungeonView`, `RerollsView`, `RobuxView`, `RebirthView`, `Pages/PageRebirth`, `PageHome`, `PageHub`. Also: `CL/Pages/PageFight.lua` and SeaChart (stop sending `Repeat`; show "first clear" only when `index > BestStageEver`); `PageStory` comment (arcs 14-18); `ActionMisc` router key `claimEventReward` (29); `RS/Data/LiveContent.lua` event-window comment dates (36); the Determination chip on the fight screen; the rebirth page (record bar, points banked, gate progress).

**Rules.** Every displayed number comes from `Economy` or server state; no economic constant stays in a client file; TickLoop's Haki curve becomes the server's (5, client half).

**Tests.** `no_raw_time` `client_has_no_economy_constants` passes: remove both pins from `known-failures.txt`, and seed its file list with the spec's 15 files plus FishingView's weight table and UpgradesView `costOf`. New `tools/tests/client_rules.luau`: `no_repeat_flag_sent`.

**Closes:** 5 (client), 29, 36; 9 "~25 client copies", "TickLoop Haki curve". **Golden:** unchanged (client only). **Also:** update `agent-context.md` and `phase5-codemap.md` (rebirth, power, income). **Done:** green; no pinned no_raw_time failure left.

### 5.8b Simulator, full run, playtest checklist (Sonnet, ~3 h + ~20 min wall-clock run)

**Files.** `tools/sim/behavior.lua`, `tools/sim/players/*.lua`, `tools/sim/ledger.lua`, `tools/sim/progression.lua`, `tools/sim/progression_run.luau`, `tools/tests/behavior_rules.luau`, `tools/tests/progression_smoke.luau`.

**Teach the simulator (realism gaps 1-2):** (a) a records counter in `Behavior.mem` (new best stages and floors since the last rebirth); (b) a `rebirthPolicy` profile field, default: rebirth when the gate allows until prestige 3, then Paradise, then the New World; after the story cap, rebirth when the floor gate is met; (c) call `SkipStages` after every rebirth; (d) `P:_fightLabel` books `fight:repeat` from `BestStageEver`; (e) no Beli reserve for the gate; (f) buy order follows `Economy.bestUpgrade`. Paper-only stays empty. Gaps 3-6 go to phase 6 (listed in the report).

**Tests.** `behavior_rules`: `rebirth_policy_gate`, `skip_after_rebirth`, `no_beli_reserve`. `progression_smoke` `fast_paths_exact` still green; 2-day ledger balances.

**Full run** (predictions written into the report BEFORE the run):
1. Re-run the paper model at week.json with the code's knob values and copy its milestone table (arc 3, first rebirth, arc 13, Paradise, final; per type).
2. `progression_run.luau --knobs tools/sim/designs/week.json --owner-override --keys regular,active,idler,casual --n 50 --shard i/4` on 4 parallel shards, horizon covering casual's predicted final (~16 days; add `--days` if the runner lacks it), then `--assemble`.
3. Leak test: regular, n 20, 7 days, at g 1.8 and 2.2; milestones agree within noise.
4. Report every row: paper vs sim median/p10/p90, ratio, FLAG when > 25% apart. No tuning in phase 5; flags go to phase 6. Stamp commit, knob hash, CPU time.

**Owner playtest checklist** (in the report; the owner runs it on a fresh test account, never the real save): 1 fight 1 won in 3-4 turns; 2 the first upgrade affordable straight after; 3 first Fruit roll Rare+; 4 first boss in ~10 min with the "Income x2.6" toast; 5 skip the tutorial and get the same rewards by playing; 6 away 10 min: the Welcome Back card shows 50% and doesn't reappear; 7 at the first gate: rebirth, then Skip back to the record; training kept, points match the record bar; 8 the paid-roll screen shows per-item odds summing to 100%; 9 no game passes in the gem shop; 10 the Determination chip appears after a wall's target time; 11 a long boss fight ends at the round limit; 12 displayed stats never exceed caps.

**Closes:** realism gaps 1-2. **Golden:** unchanged (sim only). **Done:** green, run stamped, comparison table and checklist in the report.

---

## Defect map (PHASE-5 DEFECT LIST 1-37)

| # | defect | where | # | defect | where |
|---|---|---|---|---|---|
| 1 | time-step per-call logic | 5.4a | 20 | router drops syncs | 5.4a |
| 2 | TrainingSync DeltaTime exploit | 5.4a | 21 | dungeon runs earn no job pay | 5.4a |
| 3 | NaN DeltaTime | 5.4a | 22 | gem progress reset on save | 5.4a |
| 4 | offline payload never cleared | 5.4a | 23 | promo codes live | 5.6 |
| 5 | XPPerSecond two meanings | 5.4a + 5.8a | 24 | double playtime claim | 5.4a |
| 6 | server-wide shop timer | 5.5b | 25 | lost auto-run leaves IsDungeon | 5.4a |
| 7 | rebirth loses crew missions / dungeon run | 5.5a | 26 | promo codes after rebirth | 5.6 |
| 8 | midnight split | 5.4a | 27 | crew fee before check | 5.4b |
| 9 | spec §10 bundle | Repeat flag and New World gate **FIXED** (d040de3); rest in 5.2-5.8a as listed | 28 | offline Reward×3600 cap | 5.4a |
| 10 | untested time-step paths | 5.4a | 29 | claimEventReward key | 5.8a |
| 11 | dodge ignores enemy anti-dodge | 5.2a | 30 | Heartbeat drift | 5.4a |
| 12 | linear defense | 5.2a | 31 | `__skip__` skips the turn | fight/dungeon bug pass (out of scope) |
| 13 | no round limit | 5.3 | 32 | gem +1 Crew Slot grants nothing | 5.5b |
| 14 | AUTO never fires utility skills | fight/dungeon bug pass (out of scope) | 33 | AutoUpgrade no off switch | 5.5b |
| 15 | deterministic starter fights | 5.7 (start crit 5%) | 34 | gem pass re-buy / Skip Tier cap | 5.5b |
| 16 | phase bosses lack enrage | fight/dungeon bug pass (out of scope) | 35 | crew regen caps at base HP | 5.2a |
| 17 | ScalingAntiDodge no-op | 5.2a | 36 | LiveContent date comments | 5.8a |
| 18 | pity downgrades natural rolls | 5.6 | 37 | heal > damage never loses | 5.3 |
| 19 | BP Premium mid-session | 5.5b | | | |

## Budget and risk

Agent-hours: 5.1 1.5 (Sonnet); 5.2a 2, 5.2b 3, 5.3 3 (Opus); 5.4a 3, 5.4b 2.5, 5.5a 3, 5.5b 2 (Sonnet); 5.6 3 (Opus); 5.7 1.5, 5.8a 3, 5.8b 3 (Sonnet); reviews A/B/C 1 each (Opus); fix rounds ~3 (at most 1 per task, expect ~4). **Total ~37 agent-hours, ~15 h wall-clock at 2 in parallel.**

Riskiest: **5.4a** (pay moves off the client sync onto server time; touches the live loop and the client's prediction); **5.2b/5.3** (power and threat must reproduce `model.lua` exactly or every wall moves); **5.5a** (skip + records = exploit surface); **5.6** (odds display and regional policy = platform-policy exposure).

## Owner decisions still open (provisional calls in force until the owner overrules)

1. Skip margin about 2x the stage threat, otherwise a normal fight (PROVISIONAL, STATE).
2. Offline caps free 4 h, VIP 60% / 8 h, VIP+ 75% / 12 h (PROVISIONAL; free 50% confirmed).
3. Daily cap on time-only rewards for everyone: 30 gems, 2 Bloodline rolls, 1 BP tier (PROVISIONAL, §14 values).
4. Pace: regular story end ~day 7, Paradise ~day 4, first rebirth worth it after ~1.5-2 h of play (PROVISIONAL).
5. Onboarding funnel events un-deferred (PROVISIONAL).
6. Leaderboard on deepest floor + lifetime points, never rebirth count (proposal, not explicitly confirmed; not built in phase 5).
7. Momentum: STATE lists it PROVISIONAL; P5.0c showed no effect with kept training, so this plan drops it. Confirm the drop.
8. Planner calls (each a knob or one line): Bounty kept through rebirth; Paradise's 50M Bounty check dropped; gates at stages 33/49/67, then 10 new floors; 4 points per 5 new floors; pity counters kept through rebirth; round limit 40 counts as a loss; offline excludes events; the VIP XP claim removed, not built; the Rebirth Credit Boost upgrade removed; gear budget middle steps.
9. Values (points, gates, shop prices) are tuned in phase 6, per STATE.
